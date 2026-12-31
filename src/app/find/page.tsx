"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { usernameValidation } from "@/schemas/signUpSchema";

export default function FindProfile() {
  const router = useRouter();
  return (
    <main className="page-center">
      <section className="panel w-full max-w-md space-y-6">
        <Search className="size-8 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight">Find a profile</h1>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get("username");
            const name = usernameValidation.safeParse(
              String(value).trim().replace(/^@/, ""),
            );
            if (!name.success) {
              toast.add({ title: name.error.issues[0].message, type: "error" });
              return;
            }
            router.push(`/u/${name.data}`);
          }}
        >
          <label htmlFor="username">Username</label>
          <Input
            id="username"
            name="username"
            placeholder="@username"
            autoCapitalize="none"
            required
          />
          <Button type="submit" className="w-full">
            Visit profile
          </Button>
        </form>
        <p className="text-sm text-muted-foreground">
          You can send a message without signing in.
        </p>
      </section>
    </main>
  );
}
