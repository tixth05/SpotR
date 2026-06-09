"use client";

import { useEffect, useRef, useState } from "react";
import { get, ref, update } from "firebase/database";
import { PageShell } from "@/components/layout/PageShell";
import BackButton from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { database, getFirebaseDatabase, isFirebaseConfigured } from "@/lib/firebase";
import { sportLabel, type CompletedMatch, type OutEvent } from "@/lib/types";
import { computePlayerSessionStats } from "@/lib/rooms";
import { useAuth } from "@/hooks/useAuth";
import { GuestUpgradeBanner } from "@/components/ui/GuestUpgradeBanner";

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

type SummaryTab = "scoreboard" | "matches" | "events";

export function SummaryScreen({ code }: { code: string }) {
  const [match, setMatch] = useState<CompletedMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<SummaryTab>("scoreboard");
  const { user, isGuest } = useAuth();
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(true);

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
      <PageShell maxWidth="max-w-[1600px]" className="px-5 py-8">
        <Skeleton className="mx-auto mb-8 h-12 w-48" />
        <Skeleton className="h-32 w-full" />
      </PageShell>
    );
  }

  if (!match) {
    return (
      <PageShell maxWidth="max-w-[1600px]" className="flex flex-col items-center justify-center px-5 text-center">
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

  // Check if it is a room session with sub-matches
  const isRoomSession = match.matches && match.matches.length > 0;

  const shareText = encodeURIComponent(
    isRoomSession
      ? `SpotR Session Result: ${match.sport} room ${code} finished at ${match.courtName || "the court"}!`
      : `SpotR Match Result: ${match.teamAName} ${match.scoreA} - ${match.scoreB} ${match.teamBName} at ${match.courtName || "the court"}`
  );

  const getEventBadgeStyles = (type: string) => {
    switch (type) {
      case "OUT":
        return "text-red-400 bg-red-500/10 border border-red-500/20";
      case "Fault":
        return "text-amber-400 bg-amber-500/10 border border-amber-500/20";
      case "Kitchen Violation":
        return "text-purple-400 bg-purple-500/10 border border-purple-500/20";
      case "Disputed Call":
        return "text-pink-400 bg-pink-500/10 border border-pink-500/20";
      default:
        return "text-sky-400 bg-sky-500/10 border border-sky-500/20";
    }
  };

  if (isRoomSession) {
    // ROOM SESSION RENDER BLOCK
    const subMatches = match.matches ?? [];
    const sessionEvents = match.events ?? [];
    const playerStatsList = Object.values(match.playerStats ?? {}).sort(
      (a, b) => b.wins - a.wins || b.pointsScored - a.pointsScored
    );

    return (
      <PageShell maxWidth="max-w-[1600px]" className="page-enter px-5 py-8 space-y-8">
        <BackButton href="/match-history" label="Match History" />
        
        <GuestUpgradeBanner />

        {isGuest && showUpgradePrompt && (
          <div className="rounded-3xl border border-accent/20 bg-gradient-to-br from-card to-accent/5 p-6 md:p-8 text-center space-y-4 shadow-2xl relative overflow-hidden animate-fade-in">
            {/* Ambient glows */}
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
            <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-2xl">
              🏆
            </div>
            <h2 className="font-heading text-2xl font-extrabold text-white">
              Match completed!
            </h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              You played this match as a guest. Create a free account to permanently save:
            </p>

            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto text-left text-sm py-2">
              <div className="flex items-center gap-2 text-white">
                <span className="text-green-400 font-bold">✓</span>
                <span>ELO Rating</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <span className="text-green-400 font-bold">✓</span>
                <span>Match history</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <span className="text-green-400 font-bold">✓</span>
                <span>Win/Loss record</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <span className="text-green-400 font-bold">✓</span>
                <span>Leaderboard ranking</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto pt-2">
              <Button href="/signup" className="flex-1">
                Create Free Account
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setShowUpgradePrompt(false)}
              >
                Maybe Later
              </Button>
            </div>
          </div>
        )}

        {/* Header Block */}
        <header className="rounded-3xl border border-border bg-card p-6 text-center space-y-2">
          <p className="font-heading text-xl font-bold text-white uppercase tracking-wider">
            {sportLabel(match.sport)} Session Summary
          </p>
          <p className="text-sm text-muted">
            📍 {match.courtName || "Court not specified"} {match.city ? `· ${match.city}` : ""}
          </p>
          <div className="flex flex-wrap justify-center gap-3 text-xs text-muted">
            <span>
              {date.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
            <span>{date.toLocaleTimeString("en-IN")}</span>
            <span>{duration}</span>
            <span>{subMatches.length} sub-matches</span>
          </div>
        </header>

        {/* Tab Selection */}
        <div className="flex rounded-xl border border-white/10 bg-card p-1">
          <button
            type="button"
            onClick={() => setActiveTab("scoreboard")}
            className={`flex-1 rounded-lg px-2 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === "scoreboard"
                ? "bg-accent text-navy"
                : "text-muted hover:text-white"
            }`}
          >
            Session Scoreboard
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("matches")}
            className={`flex-1 rounded-lg px-2 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === "matches"
                ? "bg-accent text-navy"
                : "text-muted hover:text-white"
            }`}
          >
            Sub-Matches ({subMatches.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("events")}
            className={`flex-1 rounded-lg px-2 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === "events"
                ? "bg-accent text-navy"
                : "text-muted hover:text-white"
            }`}
          >
            Events Log ({sessionEvents.length})
          </button>
        </div>

        {/* Scoreboard Tab Content */}
        {activeTab === "scoreboard" && (
          <section className="rounded-3xl border border-border bg-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-white">Leaderboard</h2>
            <div className="overflow-x-auto">
              <table className="w-full table-auto border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-muted font-bold text-xs uppercase">
                    <th className="pb-2">Player</th>
                    <th className="pb-2 text-center">Played</th>
                    <th className="pb-2 text-center">Wins</th>
                    <th className="pb-2 text-center">Losses</th>
                    <th className="pb-2 text-center">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {playerStatsList.map((p) => (
                    <tr key={p.name} className="border-b border-white/5">
                      <td className="py-3 font-medium text-white flex items-center gap-2">
                        {p.name}
                        {match.hostUid && p.name === match.players[0]?.name && (
                          <span className="text-[10px] bg-accent/15 text-accent border border-accent/20 rounded px-1.5 font-bold uppercase tracking-wider">
                            Host
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-center text-muted">{p.matchesPlayed}</td>
                      <td className="py-3 text-center text-green-400 font-bold">{p.wins}</td>
                      <td className="py-3 text-center text-red-400">{p.losses}</td>
                      <td className="py-3 text-center font-mono text-accent">{p.pointsScored}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Matches Tab Content */}
        {activeTab === "matches" && (
          <section className="space-y-4">
            {subMatches.map((m, idx) => (
              <div key={idx} className="rounded-3xl border border-border bg-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-muted uppercase tracking-wider">
                    Match {idx + 1}
                  </span>
                  <span className="text-xs text-muted">
                    {m.endedAt ? formatDuration(m.startedAt, m.endedAt) : ""}
                  </span>
                </div>

                <div className="grid items-center gap-4 md:grid-cols-[1fr_auto_1fr] text-center">
                  <div className="space-y-1">
                    <p className="font-semibold text-white">{m.teamA.join(" & ")}</p>
                    <span className="text-[10px] text-muted uppercase tracking-wide">Team A</span>
                  </div>
                  <div className="font-mono text-3xl font-bold tabular-nums text-accent">
                    {m.scoreA}
                    <span className="mx-3 text-muted">-</span>
                    {m.scoreB}
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-white">{m.teamB.join(" & ")}</p>
                    <span className="text-[10px] text-muted uppercase tracking-wide">Team B</span>
                  </div>
                </div>

                <div className="text-center">
                  <div className="inline-flex rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-accent">
                    {m.scoreA > m.scoreB
                      ? "Team A Wins"
                      : m.scoreB > m.scoreA
                      ? "Team B Wins"
                      : "Draw"}
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Events Tab Content */}
        {activeTab === "events" && (
          <section className="rounded-3xl border border-border bg-card p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-white">Court Events Timeline</h2>
            {sessionEvents.length === 0 ? (
              <p className="text-sm text-muted">No events recorded during this session.</p>
            ) : (
              <ol className="space-y-3 list-none p-0 m-0">
                {sessionEvents.map((ev, i) => (
                  <li
                    key={`${ev.timestamp}-${i}`}
                    className="rounded-2xl bg-navy/40 p-4 text-sm border border-white/5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded uppercase ${getEventBadgeStyles(ev.type)}`}>
                          {ev.type}
                        </span>
                        {ev.player && (
                          <span className="text-xs font-semibold text-white">
                            · {ev.player}
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-muted">
                        {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {ev.notes && (
                      <p className="text-xs text-muted italic pl-1 border-l border-white/10">
                        "{ev.notes}"
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        {/* Footer actions */}
        <footer className="grid gap-3 md:grid-cols-3">
          <a
            href={`https://wa.me/?text=${shareText}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center justify-center rounded-2xl border border-white/10 bg-card px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:border-white/20 active:scale-95"
          >
            Share Session Result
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

  // LEGACY SINGLE MATCH SUMMARY VIEW
  const winner =
    match.scoreA > match.scoreB
      ? `${match.teamAName} wins`
      : match.scoreB > match.scoreA
        ? `${match.teamBName} wins`
        : "Draw";
  const outEvents = match.events ?? [];

  return (
    <PageShell maxWidth="max-w-[1600px]" className="page-enter px-5 py-8 space-y-8">
      <BackButton href="/match-history" label="Match History" />

      <GuestUpgradeBanner />

      {isGuest && showUpgradePrompt && (
        <div className="rounded-3xl border border-accent/20 bg-gradient-to-br from-card to-accent/5 p-6 md:p-8 text-center space-y-4 shadow-2xl relative overflow-hidden animate-fade-in">
          {/* Ambient glows */}
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-orange-500/10 blur-3xl pointer-events-none" />

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-2xl">
            🏆
          </div>
          <h2 className="font-heading text-2xl font-extrabold text-white">
            Match completed!
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            You played this match as a guest. Create a free account to permanently save:
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto text-left text-sm py-2">
            <div className="flex items-center gap-2 text-white">
              <span className="text-green-400 font-bold">✓</span>
              <span>ELO Rating</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <span className="text-green-400 font-bold">✓</span>
              <span>Match history</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <span className="text-green-400 font-bold">✓</span>
              <span>Win/Loss record</span>
            </div>
            <div className="flex items-center gap-2 text-white">
              <span className="text-green-400 font-bold">✓</span>
              <span>Leaderboard ranking</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto pt-2">
            <Button href="/signup" className="flex-1">
              Create Free Account
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowUpgradePrompt(false)}
            >
              Maybe Later
            </Button>
          </div>
        </div>
      )}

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
          <p className="mt-4 text-muted">No events recorded in this match</p>
        ) : (
          <ol className="mt-4 space-y-3 list-none p-0 m-0">
            {outEvents.map((event, index) => (
              <li
                key={`${event.timestamp}-${index}`}
                className="rounded-2xl bg-navy/40 p-4 text-sm border border-white/5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${getEventBadgeStyles(event.type)}`}>
                      {event.type}
                    </span>
                    {event.player && (
                      <span className="text-xs font-semibold text-white">
                        · {event.player}
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-muted">
                    {formatMatchTime(event, match)} match time
                  </span>
                </div>
                {event.notes && (
                  <p className="text-xs text-muted italic pl-1 border-l border-white/10 mt-1">
                    "{event.notes}"
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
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
