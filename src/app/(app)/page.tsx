"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { MessageSquare } from "lucide-react";

const messages = [
  "What's something you've always wanted to tell me?",
  "You have a really amazing personality!",
  "What's your biggest dream in life?",
  "I've always admired your confidence.",
  "Someone secretly thinks you're awesome!",
];

const Page = () => {
  return (
    <main className="home flex flex-1 flex-col items-center justify-center gap-[clamp(1rem,3dvh,2.5rem)] px-4 py-4 text-center">
      {/* Hero Section */}
      <section className="max-w-3xl space-y-[clamp(.625rem,2dvh,1.25rem)]">
        <span className="hidden min-[400px]:inline-block rounded-full border bg-muted px-4 py-1.5 text-sm text-muted-foreground">
          Express freely. Stay anonymous.
        </span>

        <h1 className="text-[clamp(2rem,min(7vw,7dvh),3.75rem)] font-bold leading-tight tracking-tight text-balance">
          Your inbox for{" "}
          <span className="text-primary">anonymous conversations</span>
        </h1>

        <p className="mx-auto max-w-xl text-sm text-muted-foreground md:text-base">
          Share your link. Friends can send you a message without sharing their name.
        </p>
        <Link href="/sign-up" className="action">Create my inbox</Link>
      </section>

      <Carousel
        plugins={[
          Autoplay({
            delay: 3000,
            stopOnInteraction: false,
            stopOnMouseEnter: true,
          }),
        ]}
        opts={{
          loop: true,
        }}
        className="w-[min(28rem,calc(100vw-6.5rem))] text-left"
      >
        <CarouselContent>
          {messages.map((message, index) => (
            <CarouselItem key={index}>
              <div className="p-2">
                <Card className="rounded-2xl border bg-card py-0 shadow-md">
                  <CardContent className="flex min-h-40 flex-col justify-center gap-3 p-4 sm:p-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-primary/10 p-2">
                        <MessageSquare className="size-5 text-primary" />
                      </div>

                      <div>
                        <h3 className="font-semibold">Anonymous Message</h3>
                        <p className="text-xs text-muted-foreground">
                          Identity hidden
                        </p>
                      </div>
                    </div>

                    <p className="text-base leading-snug sm:text-lg">{message}</p>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious />
        <CarouselNext />
      </Carousel>

      <p className="text-sm text-muted-foreground max-[480px]:hidden">
        Real thoughts. Hidden identities. Meaningful connections.
      </p>
    </main>
  );
};

export default Page;
