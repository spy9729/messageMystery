import Link from "next/link";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/models/User.model";
import { usernameValidation } from "@/schemas/signUpSchema";
import MessageForm from "./MessageForm";

export default async function Profile({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  let found = false;
  if (usernameValidation.safeParse(username).success) {
    await dbConnect();
    found = !!(await UserModel.exists({ username, isVerified: true }));
  }
  if (!found)
    return (
      <main className="page-center">
        <div className="panel space-y-5 text-center">
          <h1 className="text-2xl font-bold">Profile not found</h1>
          <Link href="/find" className="action">
            Try another username
          </Link>
        </div>
      </main>
    );
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10">
      <section className="panel">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-primary text-3xl font-bold text-white">
          {username[0].toUpperCase()}
        </div>
        <h1 className="mt-3 text-center text-3xl font-bold wrap-anywhere">
          @{username}
        </h1>
        <p className="mt-2 mb-7 text-center text-muted-foreground">
          Your name stays private.
        </p>
        <MessageForm key={username} username={username} />
      </section>
    </main>
  );
}
