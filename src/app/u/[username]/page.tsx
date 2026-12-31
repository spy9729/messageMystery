"use client";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { messageSchema } from "@/schemas/messageSchema";
import { usernameValidation } from "@/schemas/signUpSchema";

export default function Inbox() {
  const { username } = useParams<{ username: string }>();
  const [content, setContent] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState("");
  const [ideas, setIdeas] = useState([
    "What always makes you laugh?",
    "Where would you spend a free weekend?",
    "What song reminds you of home?",
  ]);
  if (!usernameValidation.safeParse(username).success)
    return <main className="p-10">Invalid inbox link.</main>;
  async function submit() {
    const parsed = messageSchema.safeParse({ content });
    if (!parsed.success) return setFeedback(parsed.error.issues[0].message);
    setBusy("send");
    setFeedback("");
    try {
      await axios.post("/api/send-message", { username, ...parsed.data });
      setContent("");
      setFeedback("Message sent anonymously.");
    } catch (e) {
      setFeedback(
        (axios.isAxiosError(e) && e.response?.data?.message) ||
          "Could not send. Please retry.",
      );
    } finally {
      setBusy("");
    }
  }
  async function suggest() {
    setBusy("ideas");
    setFeedback("");
    try {
      const { data } = await axios.post("/api/suggest-messages", {});
      setIdeas(data.suggestions);
    } catch {
      setFeedback(
        "New suggestions are unavailable. You can still send a message.",
      );
    } finally {
      setBusy("");
    }
  }
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-14 text-slate-900">
      <div className="mx-auto max-w-xl space-y-7">
        <Link className="font-bold text-violet-700" href="/">
          Mystery Message
        </Link>
        <h1 className="text-3xl font-bold wrap-anywhere">
          Send @{username} an anonymous message
        </h1>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label htmlFor="message">Your message</label>
          <textarea
            id="message"
            className="block w-full rounded-xl border bg-white p-4 focus:outline-violet-600"
            rows={5}
            maxLength={300}
            value={content}
            disabled={!!busy}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <div className="flex justify-between items-center">
            <span className="text-sm">{content.length}/300 · 10 minimum</span>
            <Button disabled={!!busy} type="submit">
              {busy === "send" ? "Sending…" : "Send anonymously"}
            </Button>
          </div>
          <p role="status">{feedback}</p>
        </form>
        <section className="space-y-3">
          <h2 className="font-semibold">Need an idea?</h2>
          {ideas.map((idea, i) => (
            <button
              key={i}
              disabled={!!busy}
              className="block rounded-xl border bg-white p-3 text-left w-full hover:border-violet-500"
              onClick={() => setContent(idea)}
            >
              {idea}
            </button>
          ))}
          <Button variant="outline" disabled={!!busy} onClick={suggest}>
            {busy === "ideas" ? "Loading…" : "More ideas"}
          </Button>
        </section>
        <Link className="block underline" href="/sign-up">
          Create your own inbox
        </Link>
      </div>
    </main>
  );
}
