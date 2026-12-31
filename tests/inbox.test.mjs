import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import mongoose from "mongoose";

test("production registration, sessions and inbox ownership", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "mystery-test-"));
  const url = "http://127.0.0.1:39763";
  const uri =
    "mongodb://127.0.0.1:29763/inbox_" + randomBytes(6).toString("hex");
  const children = [];
  function start(cmd, args, env) {
    const child = spawn(cmd, args, { env, stdio: "ignore" });
    children.push(child);
    child.on("error", () => {});
    return child;
  }
  t.after(async () => {
    await mongoose.disconnect();
    for (const child of children.reverse()) {
      if (child.pid && child.exitCode === null && !child.signalCode) {
        const done = once(child, "exit");
        child.kill();
        await done;
      }
    }
    await rm(dir, { recursive: true, force: true });
  });
  const mongo = start("mongod", [
    "--dbpath",
    dir,
    "--bind_ip",
    "127.0.0.1",
    "--port",
    "29763",
    "--nounixsocket",
  ]);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 6000 });
  assert.ok(mongo.pid && mongo.exitCode === null);
  const users = mongoose.connection.collection("users");
  const app = start(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "39763",
    ],
    {
      ...process.env,
      NEXTAUTH_URL: url,
      NEXTAUTH_SECRET: randomBytes(32).toString("hex"),
      MONGODB_URI: uri,
      RESEND_API_KEY: "",
      OPENAI_API_KEY: "",
    },
  );
  for (let i = 0; i < 60; i++) {
    await delay(150);
    if (await fetch(url).catch(() => null)) break;
  }
  assert.equal(app.exitCode, null);
  async function call(
    path,
    status,
    body,
    cookie = "",
    method = body ? "POST" : "GET",
  ) {
    const r = await fetch(url + path, {
      method,
      redirect: "manual",
      headers: { cookie, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(r.status, status, path);
    return r;
  }
  assert.match(
    (await call("/dashboard", 307)).headers.get("location"),
    /\/sign-in$/,
  );
  await call("/api/get-messages", 401);
  await call("/api/send-message", 400, {
    username: "alice",
    content: "            ",
  });
  const password = randomBytes(16).toString("hex");
  async function register(username) {
    const email = username + "@example.invalid";
    // No mail credentials. Exercise delivery failure and read the local pending code.
    await call("/api/sign-up", 502, { username, email, password });
    const { verifyCode: code } = await users.findOne({ username });
    await call("/api/verify-code", 200, { username, code });
    await call("/api/verify-code", 400, { username, code });
    await call("/api/sign-up", 409, { username, email, password });
    const csrf = await call("/api/auth/csrf", 200);
    const { csrfToken } = await csrf.json();
    const cookie = csrf.headers
      .getSetCookie()
      .map((s) => s.split(";")[0])
      .join("; ");
    const login = await call(
      "/api/auth/callback/credentials",
      200,
      {
        identifier: username === "alice" ? email : username,
        password,
        csrfToken,
        json: "true",
      },
      cookie,
    );
    const token = login.headers
      .getSetCookie()
      .find((s) => s.startsWith("next-auth.session-token="));
    assert.ok(token, "session issued");
    return token.split(";")[0];
  }
  const alice = await register("alice"),
    bob = await register("bob");
  assert.match(
    (await call("/sign-in", 307, undefined, alice)).headers.get("location"),
    /\/dashboard$/,
  );
  const inbox = async () =>
    (await (await call("/api/get-messages", 200, undefined, alice)).json())
      .messages;
  assert.deepEqual(await inbox(), []);
  const msg = { username: "alice", content: "A message for Alice" };
  await call("/api/send-message", 200, msg);
  await call("/api/send-message", 200, { ...msg, content: "A second message" });
  const list = await inbox();
  assert.equal(list[0].content, "A second message");
  const path = "/api/delete-message/" + list[0]._id;
  await call(path, 401, undefined, "", "DELETE");
  await call(path, 404, undefined, bob, "DELETE");
  await call(path, 200, undefined, alice, "DELETE");
  assert.equal((await inbox()).length, 1);
  await call("/api/accept-messages", 400, { acceptMessages: "false" }, alice);
  const settings = await (
    await call("/api/accept-messages", 200, { acceptMessages: false }, alice)
  ).json();
  assert.deepEqual(Object.keys(settings).sort(), [
    "isAcceptingMessages",
    "message",
    "success",
  ]);
  assert.equal(
    (await (await call("/api/accept-messages", 200, undefined, alice)).json())
      .isAcceptingMessages,
    false,
  );
  await call("/api/send-message", 403, msg);
});
