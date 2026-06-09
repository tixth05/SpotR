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
  triggerOutEvent,
  triggerMatchEvent,
  endSubMatch,
  endRoomSession,
  removePlayer,
  startSubMatch,
} from "@/lib/rooms";
import { playOutBeep } from "@/lib/audio";
import type { Room, OutEvent, Player } from "@/lib/types";
import { sportLabel, SPORT_EVENTS } from "@/lib/types";
import { isFirebaseConfigured } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";

type Tab = "replays" | "players";

export function MatchScreen({ code }: { code: string }) {
  const router = useRouter();
  const { user } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [events, setEvents] = useState<OutEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("replays");
  const [showOut, setShowOut] = useState(false);
  const [error, setError] = useState("");
  const lastEventTs = useRef<number>(0);
  const eventsInitialized = useRef(false);
  const notFoundTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Teams Selection Modal State
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [teamA, setTeamA] = useState<string[]>([]);
  const [teamB, setTeamB] = useState<string[]>([]);
  const [targetScoreOpt, setTargetScoreOpt] = useState<string>("none");
  const [customTargetScore, setCustomTargetScore] = useState<string>("");

  // Court Event Modal State
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventType, setEventType] = useState<string>("OUT");
  const [eventNotes, setEventNotes] = useState<string>("");
  const [eventPlayer, setEventPlayer] = useState<string>("");

  const isHost = room && user && room.hostUid === user.uid;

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
      if (latest.type === "OUT") {
        setShowOut(true);
        playOutBeep();
      }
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

  const handleEndSubMatch = async () => {
    const confirmed = window.confirm("End this match?");
    if (!confirmed) return;

    try {
      await endSubMatch(code);
    } catch {
      setError("Could not end match. Please try again.");
    }
  };

  const handleEndRoomSession = async () => {
    if (!user || user.uid !== room?.hostUid) {
      alert("Only the host can end the room session.");
      return;
    }

    const confirmed = window.confirm("Are you sure you want to end the room session?\nELO, stats, and match summaries will be finalized and saved.");
    if (!confirmed) return;

    try {
      await endRoomSession(code);
      router.push(`/summary/${code}`);
    } catch (error: any) {
      setError(`Could not end room session: ${error?.code ? `\nError Code: ${error.code}` : ""} \n${error?.message || "Unknown error"}`);
    }
  };

  const handleLeaveMatch = () => {
    const confirmed = window.confirm(
      "Are you sure you want to leave this room?\nYou can rejoin using the room code if the session is still active."
    );
    if (confirmed) router.push("/dashboard");
  };

  const handleRemovePlayer = async (playerName: string) => {
    const confirmed = window.confirm(`Remove ${playerName} from the room?`);
    if (!confirmed) return;
    try {
      await removePlayer(code, playerName);
    } catch {
      setError("Failed to remove player.");
    }
  };

  const handleOpenTeamModal = () => {
    setTeamA([]);
    setTeamB([]);
    setTargetScoreOpt("none");
    setCustomTargetScore("");
    setShowTeamModal(true);
  };

  const handleAssignPlayer = (name: string, team: "A" | "B" | "bench") => {
    setTeamA((prev) => prev.filter((n) => n !== name));
    setTeamB((prev) => prev.filter((n) => n !== name));

    if (team === "A") {
      setTeamA((prev) => [...prev, name]);
    } else if (team === "B") {
      setTeamB((prev) => [...prev, name]);
    }
  };

  const handleRandomizeTeams = () => {
    if (!room) return;
    const allNames = room.players.map((p) => p.name);
    const shuffled = [...allNames].sort(() => Math.random() - 0.5);

    if (shuffled.length >= 4) {
      setTeamA(shuffled.slice(0, 2));
      setTeamB(shuffled.slice(2, 4));
    } else if (shuffled.length >= 2) {
      setTeamA([shuffled[0]]);
      setTeamB([shuffled[1]]);
    } else if (shuffled.length === 1) {
      setTeamA([shuffled[0]]);
      setTeamB([]);
    }
  };

  const handleStartSubMatch = async () => {
    if (teamA.length === 0 || teamB.length === 0) {
      alert("Each team must have at least one player.");
      return;
    }

    let target: number | undefined = undefined;
    if (targetScoreOpt !== "none") {
      target =
        targetScoreOpt === "custom"
          ? parseInt(customTargetScore)
          : parseInt(targetScoreOpt);
      if (isNaN(target) || target <= 0) {
        alert("Please enter a valid target score.");
        return;
      }
    }

    try {
      await startSubMatch(code, teamA, teamB, target);
      setShowTeamModal(false);
    } catch (err) {
      alert("Failed to start sub-match.");
    }
  };

  const handleOpenEventModal = () => {
    const sportEvs = SPORT_EVENTS[room?.sport || "pickleball"] || ["OUT", "Other"];
    setEventType(sportEvs[0] || "OUT");
    setEventNotes("");
    setEventPlayer("");
    setShowEventModal(true);
  };

  const handleLogEvent = async () => {
    try {
      const newEvent: any = {
        type: eventType,
        triggeredBy: "manual",
      };
      if (eventNotes.trim()) newEvent.notes = eventNotes.trim();
      if (eventPlayer) newEvent.player = eventPlayer;

      await triggerMatchEvent(code, newEvent);
      setShowEventModal(false);
    } catch (error: any) {
      console.error("Court event logging failed:", error);
      alert(`Failed to log court event:\n${error.message || error}`);
    }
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

  // Active Sub Match fields
  const activeSubMatch =
    room.matches && room.currentMatchIndex !== undefined
      ? room.matches[room.currentMatchIndex]
      : null;

  // Determine bench players dynamically (in room.players but not playing in active submatch)
  const activePlayers = activeSubMatch
    ? [...activeSubMatch.teamA, ...activeSubMatch.teamB]
    : [];
  const benchPlayers = (room.players ?? [])
    .map((p) => p.name)
    .filter((name) => !activePlayers.includes(name));

  // Find who played last
  const lastSubMatch =
    room.matches &&
    room.currentMatchIndex !== undefined &&
    room.currentMatchIndex >= 0
      ? room.matches[room.currentMatchIndex]
      : null;
  const playedLastNames = lastSubMatch
    ? [...lastSubMatch.teamA, ...lastSubMatch.teamB]
    : [];

  const getPlayerMatchCount = (name: string) => {
    if (!room.playerStats || !room.playerStats[name]) return 0;
    return room.playerStats[name].matchesPlayed;
  };

  return (
    <PageShell className="flex min-h-screen flex-col">
      <OutBanner visible={showOut} onDismiss={dismissOut} />

      {/* TOP HEADER */}
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <span className="block">
          <p className="font-mono text-sm text-accent">{code}</p>
          <p className="text-xs text-muted capitalize">
            {sportLabel(room.sport)} {room.courtName ? `· ${room.courtName}` : ""}
          </p>
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={handleLeaveMatch}
            className="!py-2 !px-4 text-xs"
          >
            Leave
          </Button>
          {room.status === "active" && isHost && (
            <Button
              variant="outline"
              onClick={handleOpenEventModal}
              className="!py-2 !px-4 text-xs"
            >
              Log Event
            </Button>
          )}
          {room.status === "active" && isHost && (
            <Button
              variant="danger"
              onClick={handleEndSubMatch}
              className="!py-2 !px-4 text-xs"
            >
              End Match
            </Button>
          )}
          {room.status === "between_matches" && isHost && (
            <Button
              variant="danger"
              onClick={handleEndRoomSession}
              className="!py-2 !px-4 text-xs"
            >
              End Session
            </Button>
          )}
        </div>
      </header>

      {/* 1. LOBBY STATE */}
      {room.status === "waiting" && (
        <section className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full space-y-6">
            <span className="text-5xl block animate-bounce">👋</span>
            <h2 className="font-heading text-2xl font-bold text-white">
              Waiting Lobby
            </h2>
            <p className="text-sm text-muted">
              Share code <strong className="text-accent">{code}</strong> with players to join.
            </p>

            <div className="rounded-2xl border border-white/5 bg-card p-4 space-y-3">
              <h3 className="text-xs font-bold text-muted uppercase tracking-wider text-left">
                Participants ({room.players?.length ?? 0})
              </h3>
              <ul className="space-y-2 list-none p-0 m-0 max-h-60 overflow-y-auto">
                {(room.players ?? []).map((p) => {
                  const isPlayerHost = room.hostUid && p.uid === room.hostUid;
                  return (
                    <li
                      key={p.name}
                      className="flex items-center justify-between rounded-xl bg-navy/40 px-3 py-2.5"
                    >
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="font-medium text-white">{p.name}</span>
                        {isPlayerHost && (
                          <span className="text-[10px] bg-accent/25 text-accent border border-accent/25 rounded px-1.5 font-semibold">
                            Host
                          </span>
                        )}
                      </span>
                      {isHost && !isPlayerHost && (
                        <button
                          type="button"
                          onClick={() => handleRemovePlayer(p.name)}
                          className="text-xs text-red-400 hover:text-red-300 font-semibold"
                        >
                          Remove
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {isHost ? (
              <Button onClick={handleOpenTeamModal} fullWidth variant="primary">
                Select Teams & Start Match
              </Button>
            ) : (
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-white/5 py-4 px-6 text-sm text-muted">
                <span className="animate-spin text-accent">⏳</span> Waiting for host to start match...
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. ACTIVE SCOREBOARD STATE */}
      {room.status === "active" && (
        <>
          <section className="flex flex-1 min-h-[280px]">
            <ScorePanel
              team={activeSubMatch ? activeSubMatch.teamA.join(" & ") : "Team A"}
              score={room.scoreA ?? 0}
              side="left"
              onIncrement={() => handleScore("A", 1)}
              onDecrement={() => handleScore("A", -1)}
            />
            <ScorePanel
              team={activeSubMatch ? activeSubMatch.teamB.join(" & ") : "Team B"}
              score={room.scoreB ?? 0}
              side="right"
              onIncrement={() => handleScore("B", 1)}
              onDecrement={() => handleScore("B", -1)}
            />
          </section>

          {room.targetScore && (
            <div className="text-center py-2 text-xs font-semibold text-accent uppercase tracking-wider bg-accent/5 border-y border-accent/10">
              🎯 First to {room.targetScore} wins!
            </div>
          )}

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

          <section className="flex-1 overflow-y-auto px-4 py-4 max-h-[240px]">
            {tab === "replays" && (
              <ul className="space-y-3 list-none p-0 m-0">
                {events.length === 0 ? (
                  <EmptyState emoji="🎬" message="No events recorded yet" />
                ) : (
                  events.map((ev, i) => {
                    const getEventColorClass = (type: string) => {
                      switch (type) {
                        case "OUT":
                          return "text-red-400 bg-red-500/10 border border-red-500/20";
                        case "Fault":
                        case "Service Fault":
                        case "Double Fault":
                        case "Foot Fault":
                          return "text-amber-400 bg-amber-500/10 border border-amber-500/20";
                        case "Kitchen Violation":
                        case "Net Touch":
                        case "Net Fault":
                        case "Double Bounce":
                        case "Double Hit":
                        case "Four Hits":
                        case "Offside":
                        case "Foul":
                        case "Yellow Card":
                        case "Red Card":
                        case "Penalty":
                        case "Corner":
                          return "text-purple-400 bg-purple-500/10 border border-purple-500/20";
                        case "Disputed Call":
                        case "Let Requested":
                        case "Replay Requested":
                          return "text-pink-400 bg-pink-500/10 border border-pink-500/20";
                        default:
                          return "text-sky-400 bg-sky-500/10 border border-sky-500/20";
                      }
                    };

                    const hasVideo = ev.triggeredBy === "hardware" || ev.triggeredBy === "AI";

                    return (
                      <li
                        key={`${ev.timestamp}-${i}`}
                        className="rounded-2xl bg-card px-4 py-3 border border-white/5"
                      >
                        <div className="flex items-center justify-between">
                          <div className="block space-y-1">
                            <span className="flex items-center gap-2 flex-wrap">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${getEventColorClass(ev.type)}`}>
                                {ev.type}
                              </span>
                              {ev.player && (
                                <span className="text-xs font-semibold text-white">
                                  · {ev.player}
                                </span>
                              )}
                            </span>
                            <span className="text-[10px] text-muted block">
                              {formatTime(ev.timestamp)}
                            </span>
                          </div>
                          {hasVideo && (
                            <button
                              type="button"
                              className="rounded-2xl bg-navy px-3 py-1.5 text-xs text-muted transition-all duration-200 active:scale-95 border border-white/5 hover:text-white"
                              onClick={() => alert("Replay coming soon")}
                            >
                              Watch
                            </button>
                          )}
                        </div>
                        {ev.notes && (
                          <p className="text-xs text-muted italic pl-1 mt-1 border-l border-white/10">
                            "{ev.notes}"
                          </p>
                        )}
                      </li>
                    );
                  })
                )}
              </ul>
            )}

            {tab === "players" && (
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-accent uppercase tracking-wider mb-2">
                    Team A
                  </h4>
                  <ul className="space-y-2 list-none p-0 m-0">
                    {activeSubMatch?.teamA.map((name) => (
                      <li
                        key={name}
                        className="rounded-2xl bg-card border border-[#00FF87]/20 px-4 py-3 font-medium text-white"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2">
                    Team B
                  </h4>
                  <ul className="space-y-2 list-none p-0 m-0">
                    {activeSubMatch?.teamB.map((name) => (
                      <li
                        key={name}
                        className="rounded-2xl bg-card border border-red-500/20 px-4 py-3 font-medium text-white"
                      >
                        {name}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-muted uppercase tracking-wider mb-2">
                    Bench / Waiting
                  </h4>
                  <ul className="space-y-2 list-none p-0 m-0">
                    {benchPlayers.map((name) => (
                      <li
                        key={name}
                        className="rounded-2xl bg-card/60 px-4 py-3 font-medium text-muted"
                      >
                        {name}
                      </li>
                    ))}
                    {benchPlayers.length === 0 && (
                      <li className="text-xs text-muted italic">
                        No players on bench
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* 3. BETWEEN MATCHES STATE */}
      {room.status === "between_matches" && (
        <section className="flex flex-1 flex-col p-6 space-y-6">
          {/* Last Match Winner Alert */}
          {lastSubMatch && (
            <div className="rounded-2xl border border-white/10 bg-card p-4 text-center space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                Match {lastSubMatch.index + 1} Result
              </p>
              <div className="flex items-center justify-center gap-4 text-lg font-bold text-white">
                <span>{lastSubMatch.teamA.join(" & ")}</span>
                <span className="font-mono text-accent">
                  {lastSubMatch.scoreA} — {lastSubMatch.scoreB}
                </span>
                <span>{lastSubMatch.teamB.join(" & ")}</span>
              </div>
              <div className="inline-block rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-accent">
                {lastSubMatch.scoreA > lastSubMatch.scoreB
                  ? `${lastSubMatch.teamA.join(" & ")} Won`
                  : lastSubMatch.scoreB > lastSubMatch.scoreA
                  ? `${lastSubMatch.teamB.join(" & ")} Won`
                  : "Draw"}
              </div>
            </div>
          )}

          {/* Session Leaderboard Scoreboard */}
          <div className="rounded-2xl border border-white/5 bg-card p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Session Leaderboard
              </h3>
              <span className="text-xs text-muted">
                {Object.keys(room.matches ?? {}).length} Matches Played
              </span>
            </div>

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
                  {(room.players ?? [])
                    .map((p) => {
                      const stats = room.playerStats?.[p.name] || {
                        matchesPlayed: 0,
                        wins: 0,
                        losses: 0,
                        pointsScored: 0,
                      };
                      return { name: p.name, ...stats };
                    })
                    .sort((a, b) => b.wins - a.wins || b.pointsScored - a.pointsScored)
                    .map((p) => (
                      <tr key={p.name} className="border-b border-white/5">
                        <td className="py-2.5 font-medium text-white flex items-center gap-2">
                          {p.name}
                          {isHost && p.name !== room.hostName && (
                            <button
                              type="button"
                              onClick={() => handleRemovePlayer(p.name)}
                              className="text-[10px] text-red-400 hover:underline"
                            >
                              Kick
                            </button>
                          )}
                        </td>
                        <td className="py-2.5 text-center text-muted">
                          {p.matchesPlayed}
                        </td>
                        <td className="py-2.5 text-center text-green-400 font-bold">
                          {p.wins}
                        </td>
                        <td className="py-2.5 text-center text-red-400">
                          {p.losses}
                        </td>
                        <td className="py-2.5 text-center font-mono text-accent">
                          {p.pointsScored}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action buttons */}
          {isHost ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Button onClick={handleOpenTeamModal} variant="primary" fullWidth>
                Start Next Match
              </Button>
              <Button onClick={handleEndRoomSession} variant="danger" fullWidth>
                Finalize & End Session
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-white/5 py-4 px-6 text-sm text-muted">
              <span className="animate-spin text-accent">⏳</span> Waiting for host to select teams for next match...
            </div>
          )}
        </section>
      )}

      {/* TEAM SELECTION OVERLAY MODAL */}
      {showTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-navy p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-xl font-bold text-white">
                Team Selection (Match {room.currentMatchIndex !== undefined ? room.currentMatchIndex + 2 : 1})
              </h3>
              <button
                type="button"
                className="text-muted hover:text-white"
                onClick={() => setShowTeamModal(false)}
              >
                ✕
              </button>
            </div>

            {/* Randomize button */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="!py-1.5 !px-3 text-xs"
                onClick={handleRandomizeTeams}
              >
                🔀 Randomize Teams
              </Button>
            </div>

            {/* Team Layout Preview */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-card border border-[#00FF87]/20 p-4 space-y-2">
                <span className="text-xs font-bold text-accent uppercase tracking-wider">
                  Team A ({teamA.length})
                </span>
                <ul className="space-y-1 list-none p-0 m-0 text-sm min-h-12">
                  {teamA.map((name) => (
                    <li key={name} className="font-medium text-white">
                      🙋‍♂️ {name}
                    </li>
                  ))}
                  {teamA.length === 0 && (
                    <li className="text-xs text-muted italic">Empty</li>
                  )}
                </ul>
              </div>
              <div className="rounded-2xl bg-card border border-red-500/20 p-4 space-y-2">
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                  Team B ({teamB.length})
                </span>
                <ul className="space-y-1 list-none p-0 m-0 text-sm min-h-12">
                  {teamB.map((name) => (
                    <li key={name} className="font-medium text-white">
                      🙋‍♂️ {name}
                    </li>
                  ))}
                  {teamB.length === 0 && (
                    <li className="text-xs text-muted italic">Empty</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Selection Selector for all players */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-muted uppercase tracking-wider">
                Select Lineups
              </h4>
              <ul className="space-y-2.5 list-none p-0 m-0 max-h-56 overflow-y-auto pr-1">
                {(room.players ?? []).map((p) => {
                  const currentTeam = teamA.includes(p.name)
                    ? "A"
                    : teamB.includes(p.name)
                    ? "B"
                    : "bench";
                  const lastPlayed = playedLastNames.includes(p.name);
                  const matchesCount = getPlayerMatchCount(p.name);

                  return (
                    <li
                      key={p.name}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-xl bg-card px-3 py-2 border border-white/5 gap-2"
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-white">{p.name}</span>
                        {lastPlayed && (
                          <span className="text-[9px] bg-white/10 text-muted rounded px-1">
                            Played Last
                          </span>
                        )}
                        <span className="text-[10px] text-muted font-medium">
                          ({matchesCount} {matchesCount === 1 ? "match" : "matches"})
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleAssignPlayer(p.name, "A")}
                          className={`rounded px-2.5 py-1 text-xs font-bold transition-all ${
                            currentTeam === "A"
                              ? "bg-accent text-navy"
                              : "bg-navy text-muted hover:text-white"
                          }`}
                        >
                          Team A
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAssignPlayer(p.name, "B")}
                          className={`rounded px-2.5 py-1 text-xs font-bold transition-all ${
                            currentTeam === "B"
                              ? "bg-red-500 text-white"
                              : "bg-navy text-muted hover:text-white"
                          }`}
                        >
                          Team B
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAssignPlayer(p.name, "bench")}
                          className={`rounded px-2.5 py-1 text-xs font-bold transition-all ${
                            currentTeam === "bench"
                              ? "bg-white/10 text-white"
                              : "bg-navy text-muted hover:text-white"
                          }`}
                        >
                          Bench
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Target Score Setting */}
            <div className="border-t border-white/10 pt-4 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                Target Score (Optional)
              </label>
              <div className="flex gap-2 items-center">
                <select
                  value={targetScoreOpt}
                  onChange={(e) => setTargetScoreOpt(e.target.value)}
                  className="flex-1 rounded-xl border border-white/10 bg-navy/50 px-3 py-2 text-sm text-white outline-none focus:border-accent"
                >
                  <option value="none">None (Manual match end)</option>
                  <option value="11">First to 11</option>
                  <option value="15">First to 15</option>
                  <option value="21">First to 21</option>
                  <option value="custom">Custom value...</option>
                </select>
                {targetScoreOpt === "custom" && (
                  <input
                    type="number"
                    value={customTargetScore}
                    onChange={(e) => setCustomTargetScore(e.target.value)}
                    placeholder="Enter score"
                    className="w-24 rounded-xl border border-white/10 bg-navy/50 px-3 py-2 text-sm text-white outline-none focus:border-accent text-center font-bold"
                  />
                )}
              </div>
            </div>

            {/* Submit */}
            <Button
              onClick={handleStartSubMatch}
              fullWidth
              variant="primary"
              disabled={teamA.length === 0 || teamB.length === 0}
            >
              Start Sub-Match
            </Button>
          </div>
        </div>
      )}

      {/* COURT EVENT LOGGING OVERLAY MODAL */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-navy p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-white">
                Log Court Event / Dispute
              </h3>
              <button
                type="button"
                className="text-muted hover:text-white"
                onClick={() => setShowEventModal(false)}
              >
                ✕
              </button>
            </div>

            {/* Event Type */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                Event Type
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-navy/50 px-3 py-2.5 text-sm text-white outline-none focus:border-accent"
              >
                {(SPORT_EVENTS[room.sport] || ["OUT", "Other"]).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Associated Player */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                Associated Player (Optional)
              </label>
              <select
                value={eventPlayer}
                onChange={(e) => setEventPlayer(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-navy/50 px-3 py-2.5 text-sm text-white outline-none focus:border-accent"
              >
                <option value="">None / General</option>
                {activePlayers.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                Notes / Context (Optional)
              </label>
              <textarea
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                placeholder="e.g., ball landed near left baseline, opponent called OUT, replay requested"
                rows={3}
                className="w-full rounded-xl border border-white/10 bg-navy/50 px-4 py-3 text-sm text-white outline-none focus:border-accent resize-none placeholder:text-muted"
              />
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                onClick={() => setShowEventModal(false)}
                variant="outline"
                fullWidth
              >
                Cancel
              </Button>
              <Button
                onClick={handleLogEvent}
                variant="primary"
                fullWidth
              >
                Log Event
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
