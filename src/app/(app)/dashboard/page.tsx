"use client";

import type { Message } from "@/models/User.model";
import { useCallback, useEffect, useState } from "react";
import { toast } from "@/components/ui/toast";
import { useSession } from "next-auth/react";
import axios, { AxiosError } from "axios";
import { ApiResponse } from "@/types/ApiResponse";
import { User } from "next-auth";
import { Button } from "@/components/ui/button";
import { Switch } from "@base-ui/react";
import { Loader2, RefreshCcw, Copy } from "lucide-react";
import MessageCard from "@/components/MessageCard";

const Page = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);
  const baseUrl = typeof window === "undefined" ? "" : window.location.origin;

  const handleDeleteMessage = (messageId: string) => {
    setMessages((prevMessages) =>
      prevMessages.filter((message) => message._id.toString() !== messageId),
    );
  };

  const { data: session, status } = useSession();

  const [acceptMessages, setAcceptMessages] = useState(false);
  const fetchAcceptMessage = useCallback(async () => {
    setIsSwitchLoading(true);

    try {
      const response = await axios.get<ApiResponse>("/api/accept-messages");

      setAcceptMessages(response.data.isAcceptingMessages ?? false);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;

      toast.add({
        title: "Error",
        description:
          axiosError.response?.data.message ||
          "Failed to fetch message settings",
        type: "error",
      });
    } finally {
      setIsSwitchLoading(false);
    }
  }, []);

  const fetchMessages = useCallback(async (refresh: boolean = false) => {
    setIsLoading(true);

    try {
      const response = await axios.get<ApiResponse>("/api/get-messages");

      setMessages(response.data.messages ?? []);

      if (refresh) {
        toast.add({
          title: "Refreshed messages",
          description: "Showing latest messages",
        });
      }
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;

      toast.add({
        title: "Error",
        description:
          axiosError.response?.data.message || "Failed to fetch messages",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session?.user._id) return;

    const frame = requestAnimationFrame(() => {
      void fetchMessages();
      void fetchAcceptMessage();
    });
    return () => cancelAnimationFrame(frame);
  }, [session?.user._id, fetchMessages, fetchAcceptMessage]);

  const handleSwitchChange = async (checked: boolean) => {
    setIsSwitchLoading(true);

    try {
      const response = await axios.post<ApiResponse>("/api/accept-messages", {
        acceptMessages: checked,
      });

      setAcceptMessages(checked);

      toast.add({
        title: response.data.message,
      });
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;

      toast.add({
        title: "Error",
        description:
          axiosError.response?.data.message ||
          "Failed to update message settings",
        type: "error",
      });
    } finally {
      setIsSwitchLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">
          Please login to access your dashboard.
        </p>
      </div>
    );
  }

  const { username } = session.user as User;
  const profileUrl = baseUrl ? `${baseUrl}/u/${username}` : "";

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);

      toast.add({
        title: "URL copied",
        description: "Profile URL has been copied to clipboard",
      });
    } catch {
      toast.add({
        title: "Error",
        description: "Failed to copy profile URL",
        type: "error",
      });
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 md:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <h1 className="truncate text-lg font-bold tracking-tight sm:text-xl">
            @{username}
          </h1>
          <Button onClick={copyToClipboard} disabled={!profileUrl}>
            <Copy className="size-4" />
            Copy profile link
          </Button>
        </div>

        <div className="flex items-center gap-3 text-sm font-medium max-sm:w-full max-sm:justify-between">
          <span>Accept messages</span>
          <Switch.Root
            checked={acceptMessages}
            onCheckedChange={handleSwitchChange}
            disabled={isSwitchLoading}
            aria-label="Accept messages"
            className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-muted-foreground/30 transition-colors data-[checked]:bg-primary disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Switch.Thumb className="pointer-events-none block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform data-[checked]:translate-x-[22px]" />
          </Switch.Root>
        </div>
      </div>

      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Your messages
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            {messages.length} received
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => fetchMessages(true)}
          disabled={isLoading}
          className="gap-2"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCcw className="h-4 w-4" />
          )}
          Refresh
        </Button>
      </div>

      {messages.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {messages.map((message) => (
            <MessageCard
              key={message._id.toString()}
              message={message}
              onMessageDelete={handleDeleteMessage}
            />
          ))}
        </div>
      ) : (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 p-8 text-center">
          {isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          ) : (
            <>
              <h3 className="font-medium">No messages yet</h3>

              <p className="mt-2 text-sm text-muted-foreground">
                Share your unique link to start receiving messages.
              </p>
            </>
          )}
        </div>
      )}
    </main>
  );
};

export default Page;
