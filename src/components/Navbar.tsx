"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { User } from "next-auth";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const { data: session } = useSession();

  const user = session?.user as User | undefined;

  return (
    <nav className="border-b bg-white/90 px-4 py-4">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-xl font-bold tracking-tight">
          Mystery<span className="text-primary">Message</span>
        </Link>

        <Link
          href="/find"
          className="ml-auto text-sm font-semibold text-primary hover:underline"
        >
          Find a profile
        </Link>
        {session ? (
          <div className="flex items-center gap-5">
            <span className="text-sm text-muted-foreground">
              Welcome,{" "}
              <span className="font-semibold text-foreground">
                {user?.username || user?.email}
              </span>
            </span>

            <Button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="px-4"
            >
              Sign out
            </Button>
          </div>
        ) : (
          <Link href="/sign-in" className="action text-sm">
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
