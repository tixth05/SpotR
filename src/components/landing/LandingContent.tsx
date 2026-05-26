"use client";

import { AnimatedGrid } from "@/components/landing/AnimatedGrid";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";

const steps = [
  {
    emoji: "🎯",
    title: "Create a room",
    copy: "Pick your sport and get a code",
  },
  {
    emoji: "📲",
    title: "Share the code",
    copy: "Send via WhatsApp, friends join instantly",
  },
  {
    emoji: "🎥",
    title: "Mount your device",
    copy: "Point camera at the court",
  },
  {
    emoji: "✅",
    title: "Play",
    copy: "We call every OUT automatically",
  },
];

const features = [
  {
    emoji: "🎯",
    title: "Instant OUT Detection",
    copy: "AI calls every out in real time",
  },
  {
    emoji: "📹",
    title: "Match Replays",
    copy: "Review every disputed shot instantly",
  },
  {
    emoji: "📊",
    title: "Score Tracking",
    copy: "Live score updated for all players",
  },
  {
    emoji: "⚡",
    title: "ELO Ratings",
    copy: "Track your skill level across matches",
  },
];

export function LandingContent() {
  const { user, isGuest } = useAuth();
  const loggedIn = Boolean(user) || isGuest;

  return (
    <main className="bg-navy">
      <section className="relative">
        <AnimatedGrid />
        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-56px)] max-w-5xl flex-col items-center justify-center gap-6 px-4 text-center">
          <h1 className="font-syne text-[clamp(40px,6vw,72px)] font-extrabold leading-tight text-white">
            Never argue about <span className="text-accent">OUT</span> again.
          </h1>
          <p className="text-lg text-gray-600">
            AI-powered line detection for every court.
          </p>
          {loggedIn ? (
            <div className="mt-8 flex w-full max-w-sm flex-row items-center gap-4">
              <div className="flex-1">
                <Button href="/create" fullWidth>
                  Create Match
                </Button>
              </div>
              <div className="flex-1">
                <Button href="/join" variant="outline" fullWidth>
                  Join a Match
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-8 flex w-full max-w-sm flex-row items-center gap-4">
              <div className="flex-1">
                <Button href="/create" fullWidth>
                  Get Started
                </Button>
              </div>
              <div className="flex-1">
                <Button href="/join" variant="outline" fullWidth>
                  Join Match
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-center font-syne text-2xl font-bold text-white">
          How SpotR works
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {steps.map((step) => (
            <article key={step.title} className="rounded-2xl bg-card p-5">
              <span className="text-3xl">{step.emoji}</span>
              <h3 className="mt-3 font-semibold text-white">{step.title}</h3>
              <p className="mt-1 text-sm text-muted">{step.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-center font-syne text-2xl font-bold text-white">
          Features
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-2xl bg-card p-5">
              <span className="text-3xl">{feature.emoji}</span>
              <h3 className="mt-3 font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-1 text-sm text-muted">{feature.copy}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
