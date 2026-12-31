"use client";

import { useState } from "react";
import axios from "axios";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { messageSchema } from "@/schemas/messageSchema";

export default function MessageForm({ username }: { username: string }) {
  const [content, setContent] = useState("");
  const [ideas, setIdeas] = useState<string[]>([]);
  const [busy, setBusy] = useState("");

  async function send() {
    const parsed = messageSchema.safeParse({ content });
    if (!parsed.success) {
      toast.add({ title: parsed.error.issues[0].message, type: "error" });
      return;
    }
    setBusy("send");
    try {
      await axios.post("/api/send-message", { username, ...parsed.data });
      setContent("");
      toast.add({ title: "Message sent anonymously", type: "success" });
    } catch (error) {
      toast.add({
        type: "error",
        title:
          (axios.isAxiosError(error) && error.response?.data?.message) ||
          "Could not send your message. Please try again.",
      });
    } finally {
      setBusy("");
    }
  }

  async function suggest() {
    setBusy("ideas");
    try {
      const { data } = await axios.post("/api/suggest-messages", {});
      setIdeas(data.suggestions);
    } catch {
      toast.add({
        type: "error",
        title: "AI suggestions are unavailable. You can still write a message.",
      });
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          void send();
        }}
      >
        <label htmlFor="message" className="font-semibold">
          Anonymous message
        </label>
        <textarea
          id="message"
          className="block w-full rounded-xl border bg-background p-4 focus:outline-primary"
          rows={5}
          maxLength={300}
          placeholder="What would you like to say?"
          value={content}
          disabled={!!busy}
          onChange={(event) => setContent(event.target.value)}
          required
        />
        <p className="text-right text-sm text-muted-foreground">
          {content.length}/300 · 10 minimum
        </p>
        <Button className="w-full" type="submit" disabled={!!busy}>
          <Send />
          {busy === "send" ? "Sending…" : "Send anonymously"}
        </Button>
      </form>
      <div className="mt-5 space-y-2 border-t pt-5">
        <Button
          className="w-full text-primary"
          variant="outline"
          disabled={!!busy}
          onClick={suggest}
        >
          <Sparkles />
          {busy === "ideas" ? "Thinking…" : "Suggest messages with AI"}
        </Button>
        {ideas.map((idea, index) => (
          <button
            key={index}
            className="idea"
            disabled={!!busy}
            onClick={() => setContent(idea)}
          >
            {idea}
          </button>
        ))}
      </div>
    </>
  );
}
