"use client";

import { useEffect, useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { Confetti } from "@/components/summary/Confetti";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCompletedMatch } from "@/lib/rooms";
import { sportLabel, type CompletedMatch, type OutEvent } from "@/lib/types";
import { openWhatsAppShare, shareResultMessage } from "@/lib/whatsapp";
import { useAuth } from "@/hooks/useAuth";
import { isFirebaseConfigured } from "@/lib/firebase";

export function SummaryScreen({ code }: { code: string }) {
  const { user, isGuest, loading: authLoading } = useAuth();
  const [match, setMatch] = useState<CompletedMatch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }

    getCompletedMatch(code)
      .then(setMatch)
      .finally(() => setLoading(false));
  }, [code]);

  const durationMin = match
    ? Math.max(1, Math.round((match.endedAt - match.createdAt) / 60000))
    : 0;

  const resultText = match
    ? match.scoreA > match.scoreB
      ? `${match.teamAName} wins`
      : match.scoreB > match.scoreA
        ? `${match.teamBName} wins`
        : "Draw"
    : "";
  const outEvents = match?.events ?? [];

  const shareResult = () => {
    if (!match) return;
    openWhatsAppShare(
      shareResultMessage(
        code,
        match.scoreA,
        match.scoreB,
        sportLabel(match.sport),
        durationMin
      )
    );
  };

  if (loading || authLoading) {
    return (
      <PageShell className="px-5 py-8">
        <Skeleton className="mx-auto mb-8 h-12 w-48" />
        <Skeleton className="h-32 w-full" />
      </PageShell>
    );
  }

  if (!match) {
    return (
      <PageShell className="flex flex-col items-center justify-center px-5">
        <EmptyState emoji="📋" message="Match summary not available" />
        <Button href="/create" className="mt-6">
          Play Again
        </Button>
      </PageShell>
    );
  }

  if (isGuest || !user) {
    return (
      <PageShell className="px-5 py-8">
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-bold">Match Complete!</h1>
          <p className="mt-4 text-5xl font-bold text-white">
            {match.scoreA}
            <span className="mx-3 text-muted">—</span>
            {match.scoreB}
          </p>
        </header>

        <section className="relative mb-8 overflow-hidden rounded-2xl bg-card p-6 text-center">
          <div className="absolute inset-0 backdrop-blur-sm" />
          <div className="relative z-10">
            <p className="font-semibold text-white">
              Sign up to unlock full match summary, save your stats and track
              your ELO rating
            </p>
          </div>
        </section>

        <footer className="space-y-3 text-center">
          <Button fullWidth href="/signup">
            Create Free Account
          </Button>
          <Button fullWidth variant="outline" href="/login">
            Login
          </Button>
          <a href="/" className="block text-sm text-muted hover:text-white">
            Skip for now
          </a>
        </footer>
      </PageShell>
    );
  }

  return (
    <PageShell className="relative px-5 py-8">
      <Confetti />
      <div className="relative z-10 mb-6 rounded-2xl bg-accent/15 px-4 py-3 text-center text-sm font-semibold text-accent">
        Match saved to your profile ✓
      </div>

      <header className="relative z-10 mb-8 text-center">
        <h1 className="text-2xl font-bold">Match Complete</h1>
        <p className="mt-1 font-mono text-sm text-accent">{code}</p>
      </header>

      <section className="relative z-10 mb-8 rounded-2xl bg-card p-6 text-center">
        <p className="text-sm text-muted">
          {sportLabel(match.sport)} · {match.courtName || "Court not specified"}
        </p>
        <p className="mt-4 text-4xl font-bold text-white">
          {match.teamAName} {match.scoreA}
          <span className="mx-3 text-muted">—</span>
          {match.scoreB} {match.teamBName}
        </p>
        <p className="mt-4 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white">
          {resultText}
        </p>
        <p className="mt-4 text-sm text-muted">Duration · {durationMin} min</p>
      </section>

      <section className="relative z-10 mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
          OUT Events · {outEvents.length}
        </h2>
        <ul className="m-0 max-h-48 list-none space-y-2 overflow-y-auto p-0">
          {outEvents.length === 0 ? (
            <EmptyState emoji="✅" message="No OUT calls this match" />
          ) : (
            outEvents.map((ev: OutEvent, i) => (
              <li
                key={`${ev.timestamp}-${i}`}
                className="flex justify-between rounded-2xl bg-card px-4 py-2 text-sm"
              >
                <span className="font-medium text-red-400">OUT</span>
                <span className="text-muted">
                  {new Date(ev.timestamp).toLocaleTimeString()}
                </span>
              </li>
            ))
          )}
        </ul>
      </section>

      <footer className="relative z-10 space-y-3">
        <Button fullWidth variant="secondary" onClick={shareResult}>
          Share via WhatsApp
        </Button>
        <Button fullWidth href="/create">
          Play Again
        </Button>
        <Button fullWidth variant="outline" href="/dashboard">
          Go to Dashboard
        </Button>
      </footer>
    </PageShell>
  );
}
