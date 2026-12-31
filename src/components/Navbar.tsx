"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { User } from "next-auth";
import { Button } from "@/components/ui/button";

const Navbar = () => {
  const { data: session } = useSession();

  const user = session?.user as User | undefined;

  return (
    <nav className="bg-slate-900 text-white border-b border-slate-800 px-6 py-4">
      <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          Mystery<span className="text-violet-400">Message</span>
        </Link>

        {session ? (
          <div className="flex items-center gap-5">
            <span className="text-sm text-slate-300">
              Welcome,{" "}
              <span className="font-semibold text-white">
                {user?.username || user?.email}
              </span>
            </span>

            <Button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="px-5 py-2 text-sm font-medium rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              Logout
            </Button>
          </div>
        ) : (
          <Link
            href="/sign-in"
            className="px-6 py-2 text-sm font-medium rounded-lg bg-violet-600 hover:bg-violet-500 transition-colors"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
