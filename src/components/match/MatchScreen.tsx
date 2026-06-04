"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { ScorePanel } from "@/components/match/ScorePanel";
import { OutBanner } from "@/components/match/OutBanner";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  subscribeRoom,
  subscribeEvents,
  updateScore,
  endMatch,
  triggerOutEvent,
} from "@/lib/rooms";
import { playOutBeep } from "@/lib/audio";
import type { Room, OutEvent } from "@/lib/types";
import { sportLabel } from "@/lib/types";
import { isFirebaseConfigured } from "@/lib/firebase";

type Tab = "replays" | "players";

export function MatchScreen({ code }: { code: string }) {
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [events, setEvents] = useState<OutEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("replays");
  const [showOut, setShowOut] = useState(false);
  const [error, setError] = useState("");
  const lastEventTs = useRef<number>(0);
  const eventsInitialized = useRef(false);
  const notFoundTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);
    const handler = () => {
      window.history.pushState(null, "", window.location.href);
    };
    window.addEventListener("popstate", handler);
    return () => window.removeEventListener("popstate", handler);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");
    setRoom(null);

    if (!isFirebaseConfigured()) {
      setError("Firebase is not configured. Add keys to .env.local.");
      setLoading(false);
      return;
    }
    const unsubRoom = subscribeRoom(code, (r) => {
      setRoom(r);
      setLoading(false);
      if (notFoundTimer.current) {
        clearTimeout(notFoundTimer.current);
        notFoundTimer.current = null;
      }
      if (!r) {
        notFoundTimer.current = setTimeout(() => {
          setError("This room no longer exists.");
        }, 3000);
        return;
      }
      setError("");
      if (r.status === "ended") router.replace(`/summary/${code}`);
    });
    const unsubEvents = subscribeEvents(code, setEvents);
    return () => {
      if (notFoundTimer.current) {
        clearTimeout(notFoundTimer.current);
        notFoundTimer.current = null;
      }
      unsubRoom();
      unsubEvents();
    };
  }, [code, router]);

  useEffect(() => {
    if (events.length === 0) return;
    const latest = events[0];
    if (!latest) return;
    if (!eventsInitialized.current) {
      eventsInitialized.current = true;
      lastEventTs.current = latest.timestamp;
      return;
    }
    if (latest.timestamp > lastEventTs.current) {
      lastEventTs.current = latest.timestamp;
      setShowOut(true);
      playOutBeep();
    }
  }, [events]);

  const dismissOut = useCallback(() => setShowOut(false), []);

  const handleScore = async (team: "A" | "B", delta: number) => {
    try {
      await updateScore(code, team, delta);
    } catch {
      setError("Could not update score. Check your connection.");
    }
  };

  const handleEndMatch = async () => {
    const confirmed = window.confirm("End this match?");
    if (!confirmed) return;

    try {
      await endMatch(code);
      router.push(`/summary/${code}`);
    } catch {
      setError("Could not end match. Please try again.");
    }
  };

  const handleLeaveMatch = () => {
    const confirmed = window.confirm(
      "Are you sure you want to leave this match?\nThe match will continue for other players."
    );
    if (confirmed) router.push("/dashboard");
  };

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

  if (loading || (!room && !error)) {
    return (
      <PageShell className="px-5 py-6">
        <Skeleton className="mb-4 h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </PageShell>
    );
  }

  if (error || !room) {
    return (
      <PageShell className="flex flex-col items-center justify-center px-5">
        <EmptyState emoji="😕" message={error || "Room not found"} />
        <Button href="/" variant="secondary" className="mt-6">
          Go home
        </Button>
      </PageShell>
    );
  }

  return (
    <PageShell className="flex min-h-screen flex-col">
      <OutBanner visible={showOut} onDismiss={dismissOut} />

      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <span className="block">
          <p className="font-mono text-sm text-accent">{code}</p>
          <p className="text-xs text-muted capitalize">
            {sportLabel(room.sport)}
          </p>
        </span>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleLeaveMatch} className="!py-2 !px-4 text-xs">
            Leave Match
          </Button>
          <Button variant="danger" onClick={handleEndMatch} className="!py-2 !px-4 text-xs">
            End Match
          </Button>
        </div>
      </header>

      <section className="flex flex-1 min-h-[280px]">
        <ScorePanel
          team="Team A"
          score={room.scoreA ?? 0}
          side="left"
          onIncrement={() => handleScore("A", 1)}
          onDecrement={() => handleScore("A", -1)}
        />
        <ScorePanel
          team="Team B"
          score={room.scoreB ?? 0}
          side="right"
          onIncrement={() => handleScore("B", 1)}
          onDecrement={() => handleScore("B", -1)}
        />
      </section>

      <nav className="flex border-t border-white/10">
        {(["replays", "players"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-sm font-semibold capitalize transition-all duration-200 active:scale-95 ${
              tab === t
                ? "text-accent border-b-2 border-accent"
                : "text-muted"
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      {process.env.NODE_ENV === "development" && (
        <p className="px-4 py-2 text-center">
          <button
            type="button"
            className="text-xs text-muted underline active:scale-95 transition-all duration-200"
            onClick={() => triggerOutEvent(code, "manual")}
          >
            Simulate OUT (dev)
          </button>
        </p>
      )}

      <section className="flex-1 overflow-y-auto px-4 py-4 max-h-[240px]">
        {tab === "replays" && (
          <ul className="space-y-3 list-none p-0 m-0">
            {events.length === 0 ? (
              <EmptyState emoji="🎬" message="No OUT events yet" />
            ) : (
              events.map((ev, i) => (
                <li
                  key={`${ev.timestamp}-${i}`}
                  className="flex items-center justify-between rounded-2xl bg-card px-4 py-3"
                >
                  <span className="block">
                    <p className="font-semibold text-red-400">OUT</p>
                    <p className="text-xs text-muted">
                      {formatTime(ev.timestamp)}
                    </p>
                  </span>
                  <button
                    type="button"
                    className="rounded-2xl bg-navy px-3 py-1.5 text-xs text-muted transition-all duration-200 active:scale-95"
                    onClick={() =>
                      alert("Replay coming soon")
                    }
                  >
                    Watch
                  </button>
                </li>
              ))
            )}
          </ul>
        )}

        {tab === "players" && (
          <ul className="space-y-2 list-none p-0 m-0">
            {(room.players ?? []).length === 0 ? (
              <EmptyState emoji="👥" message="No players yet" />
            ) : (
              room.players.map((p) => (
                <li
                  key={`${p.name}-${p.joinedAt}`}
                  className="rounded-2xl bg-card px-4 py-3 font-medium"
                >
                  {p.name}
                </li>
              ))
            )}
          </ul>
        )}
      </section>
    </PageShell>
  );
}
