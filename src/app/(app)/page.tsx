"use client";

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
    <main className="flex min-h-[85vh] flex-col items-center justify-center bg-linear-to-b from-background to-muted/50 px-6 py-16">
      {/* Hero Section */}
      <section className="mb-12 max-w-3xl space-y-5 text-center">
        <span className="inline-block rounded-full border bg-muted px-4 py-1.5 text-sm text-muted-foreground">
          Express freely. Stay anonymous.
        </span>

        <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          Dive into the mystery world of{" "}
          <span className="text-primary">anonymous conversations</span>
        </h1>

        <p className="mx-auto max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
          Explore Mystery Message, where your identity remains a secret and
          every conversation begins with curiosity.
        </p>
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
        className="w-full max-w-[260px] sm:max-w-md"
      >
        <CarouselContent>
          {messages.map((message, index) => (
            <CarouselItem key={index}>
              <div className="p-2">
                <Card className="rounded-2xl border bg-card shadow-lg">
                  <CardContent className="flex min-h-52 flex-col justify-center gap-4 p-6">
                    <div className="flex items-center gap-3">
                      <div className="rounded-full bg-primary/10 p-3">
                        <MessageSquare className="size-5 text-primary" />
                      </div>

                      <div>
                        <h3 className="font-semibold">Anonymous Message</h3>
                        <p className="text-xs text-muted-foreground">
                          Identity hidden
                        </p>
                      </div>
                    </div>

                    <p className="text-lg leading-relaxed">{message}</p>
                  </CardContent>
                </Card>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious />
        <CarouselNext />
      </Carousel>

      <p className="mt-8 text-sm text-muted-foreground">
        Real thoughts. Hidden identities. Meaningful connections.
      </p>
    </main>
  );
};

export default Page;
