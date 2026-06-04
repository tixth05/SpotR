"use client";

import { useEffect, useState } from "react";
import { get, ref } from "firebase/database";
import { PageShell } from "@/components/layout/PageShell";
import BackButton from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { database, isFirebaseConfigured } from "@/lib/firebase";
import { sportLabel, type CompletedMatch, type OutEvent } from "@/lib/types";

function formatDuration(start: number, end: number) {
  const totalMinutes = Math.max(1, Math.round((end - start) / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return `${hours}h ${minutes}m`;
}

function formatMatchTime(event: OutEvent, match: CompletedMatch) {
  const seconds = Math.max(0, Math.round((event.timestamp - match.createdAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function SummaryScreen({ code }: { code: string }) {
  const [match, setMatch] = useState<CompletedMatch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }

    get(ref(database, `matches/${code}`))
      .then((snap) => {
        setMatch(snap.exists() ? (snap.val() as CompletedMatch) : null);
      })
      .finally(() => setLoading(false));
  }, [code]);

  if (loading) {
    return (
      <PageShell className="px-5 py-8">
        <Skeleton className="mx-auto mb-8 h-12 w-48" />
        <Skeleton className="h-32 w-full" />
      </PageShell>
    );
  }

  if (!match) {
    return (
      <PageShell className="flex flex-col items-center justify-center px-5 text-center">
        <BackButton href="/match-history" label="Match History" />
        <h1 className="font-heading text-3xl font-bold text-white">
          Match not found
        </h1>
        <Button href="/match-history" className="mt-6">
          Back to History
        </Button>
      </PageShell>
    );
  }

  const duration = formatDuration(match.createdAt, match.endedAt);
  const date = new Date(match.endedAt);
  const winner =
    match.scoreA > match.scoreB
      ? `${match.teamAName} wins`
      : match.scoreB > match.scoreA
        ? `${match.teamBName} wins`
        : "Draw";
  const outEvents = match.events ?? [];
  const shareText = encodeURIComponent(
    `SpotR Match Result: ${match.teamAName} ${match.scoreA} - ${match.scoreB} ${match.teamBName} at ${match.courtName || "the court"}`
  );

  return (
    <PageShell maxWidth="max-w-3xl" className="page-enter px-5 py-8 space-y-8">
      <BackButton href="/match-history" label="Match History" />
      <header className="rounded-3xl border border-border bg-card p-6 text-center">
        <p className="font-heading text-xl font-bold text-white">
          {sportLabel(match.sport)}
        </p>
        <p className="mt-2 text-sm text-muted">
          {match.courtName || "Court not specified"}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs text-muted">
          <span>
            {date.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
          <span>{date.toLocaleTimeString("en-IN")}</span>
          <span>{duration}</span>
        </div>
      </header>

      <section className="rounded-3xl border border-border bg-card p-6 text-center">
        <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr]">
          <p className="font-semibold text-white">{match.teamAName}</p>
          <div className="font-mono text-5xl font-bold tabular-nums text-accent">
            {match.scoreA}
            <span className="mx-4 text-muted">-</span>
            {match.scoreB}
          </div>
          <p className="font-semibold text-white">{match.teamBName}</p>
        </div>
        <div className="mx-auto mt-6 inline-flex rounded-full bg-accent/15 px-4 py-2 text-sm font-semibold text-accent">
          {winner}
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl font-bold text-white">Players</h2>
        <div className="mt-4 space-y-3">
          {(match.players ?? []).map((player, index) => {
            const isHost = Boolean(match.hostUid) && index === 0;
            return (
              <div
                key={`${player.name}-${player.joinedAt}`}
                className="flex items-center gap-3 rounded-2xl bg-navy/40 p-3"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-bold uppercase text-navy">
                  {player.name.charAt(0)}
                </span>
                <span className="font-semibold text-white">{player.name}</span>
                {isHost && (
                  <span className="ml-auto rounded-full border border-accent/30 px-2 py-0.5 text-xs font-semibold text-accent">
                    Host
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl font-bold text-white">Match Events</h2>
        {outEvents.length === 0 ? (
          <p className="mt-4 text-muted">No OUT calls recorded in this match</p>
        ) : (
          <ol className="mt-4 space-y-3">
            {outEvents.map((event, index) => (
              <li
                key={`${event.timestamp}-${index}`}
                className="flex items-center justify-between rounded-2xl bg-navy/40 p-3 text-sm"
              >
                <span className="font-semibold text-red-400">OUT</span>
                <span className="text-muted">
                  {formatMatchTime(event, match)} match time
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="rounded-3xl border border-border bg-card p-6">
        <h2 className="font-heading text-xl font-bold text-white">Court</h2>
        <p className="mt-4 text-white">
          📍 {match.courtName || "Court not specified"}
        </p>
        <p className="mt-2 text-sm text-muted">
          {date.toLocaleDateString("en-IN")} at {date.toLocaleTimeString("en-IN")}
        </p>
      </section>

      <footer className="grid gap-3 md:grid-cols-3">
        <a
          href={`https://wa.me/?text=${shareText}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-full items-center justify-center rounded-2xl border border-white/10 bg-card px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:border-white/20 active:scale-95"
        >
          Share Result
        </a>
        <Button href="/create" fullWidth>
          Play Again
        </Button>
        <Button href="/match-history" variant="outline" fullWidth>
          Back to History
        </Button>
      </footer>
    </PageShell>
  );
}
