// src/app/features/page.tsx
"use client";

import { PageShell } from "@/components/layout/PageShell";
import BackButton from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";

const features = [
  { title: "Live Scores", description: "Real‑time match updates", icon: "📊" },
  { title: "Match History", description: "Review past games", icon: "🕒" },
  { title: "Court Finder", description: "Find courts by sport & city", icon: "📍" },
  { title: "Team Management", description: "Create teams & track stats", icon: "👥" },
  { title: "Push Notifications", description: "Stay informed instantly", icon: "🔔" },
  { title: "Multi‑sport Support", description: "Pickleball, Cricket, Badminton…", icon: "🏅" },
];

export default function Features() {
  return (
    <PageShell maxWidth="max-w-4xl" className="page-enter p-8">
      <BackButton href="/" label="Home" />
      {/* Hero */}
      <section className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">Why SpotR?</h1>
        <p className="text-lg text-muted mb-6">
          All the tools you need to organise, play and track your court sports.
        </p>
        <Button href="/signup" className="bg-accent text-navy hover:brightness-110">Get Started</Button>
      </section>
      {/* Feature grid */}
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <div key={i} className="rounded-2xl bg-card p-6 shadow-xl text-center">
            <div className="text-3xl mb-3">{f.icon}</div>
            <h2 className="text-xl font-semibold text-white mb-2">{f.title}</h2>
            <p className="text-sm text-muted">{f.description}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
