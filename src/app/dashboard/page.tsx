"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { onValue, ref } from "firebase/database";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from "recharts";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { PageShell } from "@/components/layout/PageShell";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { getFirebaseDatabase, isFirebaseConfigured } from "@/lib/firebase";
import { getGreeting, getMatchResult, sportEmoji } from "@/lib/users";
import { getUserCompletedMatches } from "@/lib/rooms";
import { sportLabel, type CompletedMatch, type UserProfile } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, profile, loading, isGuest, isAuthenticated } = useAuth();
  
  const [liveProfile, setLiveProfile] = useState<UserProfile | null>(profile);
  const [matches, setMatches] = useState<CompletedMatch[]>([]);
  const [matchesLoading, setMatchesLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const redirectedRef = useRef(false);

  // Authentication check
  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated && !redirectedRef.current) {
      redirectedRef.current = true;
      if (isGuest || !user) {
        showToast("Please sign in to access your dashboard.", "info");
      }
      router.replace("/login");
    }
  }, [loading, isAuthenticated, isGuest, user, router, showToast]);

  // Sync profile hook
  useEffect(() => {
    setLiveProfile(profile);
  }, [profile]);

  // Hydration safety for Recharts
  useEffect(() => {
    setMounted(true);
  }, []);

  // Live database updates for profile stats
  useEffect(() => {
    if (!user || !isFirebaseConfigured()) return;
    const userRef = ref(getFirebaseDatabase(), `users/${user.uid}`);
    return onValue(userRef, (snap) => {
      setLiveProfile(snap.exists() ? (snap.val() as UserProfile) : null);
    });
  }, [user]);

  // Load matches
  useEffect(() => {
    if (!user) {
      setMatchesLoading(false);
      return;
    }

    getUserCompletedMatches(user.uid).then((completedMatches) => {
      setMatches(completedMatches);
      setMatchesLoading(false);
    });
  }, [user]);

  const firstName =
    liveProfile?.name?.split(" ")[0] ?? user?.email?.split("@")[0] ?? "Player";
  const winRate = liveProfile?.winRate ?? 0;
  const profileLoading = !liveProfile && Boolean(user);

  // Calculate ELO history chronologically
  const getEloHistoryData = () => {
    if (matches.length === 0) return [];
    
    // Sort matches ascending (oldest first) to simulate ELO forward in time
    const chronologicalMatches = [...matches].sort((a, b) => a.endedAt - b.endedAt);
    
    let currentElo = 1000;
    const history = [{
      name: "Start",
      ELO: 1000
    }];

    chronologicalMatches.forEach((match) => {
      const teamAWon = match.scoreA > match.scoreB;
      const teamBWon = match.scoreB > match.scoreA;
      
      // Host is always Team A
      if (teamAWon) {
        currentElo += 25;
      } else if (teamBWon) {
        currentElo = Math.max(0, currentElo - 20);
      }
      
      const dateStr = new Date(match.endedAt).toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });

      history.push({
        name: dateStr,
        ELO: currentElo
      });
    });

    // Return the last 10 points
    return history.slice(-10);
  };

  const eloChartData = getEloHistoryData();

  if (loading || !isAuthenticated) {
    return (
      <PageShell maxWidth="max-w-4xl" centered={false}>
        <div className="w-full space-y-6 py-8">
          <div className="flex flex-col items-center md:items-start space-y-2">
            <Skeleton className="h-10 w-64 rounded-xl" />
            <Skeleton className="h-4 w-40 rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-28 rounded-3xl" />
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell maxWidth="max-w-4xl" centered={false} className="py-8 space-y-8">
      {/* 1. Greeting Section */}
      <section className="text-center md:text-left space-y-1">
        <h1 className="font-syne text-[32px] md:text-[38px] font-bold text-white leading-tight">
          {getGreeting()}, {firstName}!
        </h1>
        <p className="text-sm text-muted">Ready for your next court battle?</p>
      </section>

      {/* 2. Stats Grid Row */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          emoji="🎮"
          label="Matches Played"
          value={liveProfile?.matchesPlayed ?? 0}
          loading={profileLoading}
        />
        <StatCard
          emoji="🏆"
          label="Wins"
          value={liveProfile?.wins ?? 0}
          loading={profileLoading}
        />
        <StatCard
          emoji="📊"
          label="Win Rate"
          value={`${winRate}%`}
          loading={profileLoading}
        />
        <StatCard
          emoji="⚡"
          label="ELO Rating"
          value={liveProfile?.eloRating ?? 1000}
          loading={profileLoading}
        />
      </section>

      {/* 3. ELO History Graph Card */}
      <section className="rounded-3xl border border-white/5 bg-card p-6 shadow-xl">
        <h2 className="font-syne text-lg font-bold text-white mb-6">
          ELO Rating History
        </h2>
        {mounted && matches.length >= 2 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={eloChartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorElo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00FF87" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#00FF87" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2A3A" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#8B95A8" 
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#8B95A8" 
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#141B2D",
                    border: "1px solid #1E2A3A",
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "12px",
                    fontFamily: "var(--font-syne), sans-serif",
                  }}
                  itemStyle={{ color: "#00FF87" }}
                  labelStyle={{ color: "#8B95A8" }}
                />
                <Line
                  type="monotone"
                  dataKey="ELO"
                  stroke="#00FF87"
                  strokeWidth={3}
                  activeDot={{ r: 6, stroke: "#141B2D", strokeWidth: 2 }}
                  dot={{ r: 4, stroke: "#00FF87", strokeWidth: 1 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-56 flex-col items-center justify-center rounded-2xl bg-navy/40 p-6 text-center border border-dashed border-white/5">
            <span className="text-3xl mb-3">📈</span>
            <p className="text-sm font-semibold text-muted max-w-sm leading-relaxed">
              Play at least 2 matches to see your ELO trend and rating progression!
            </p>
          </div>
        )}
      </section>

      {/* 4. Quick Action Buttons */}
      <section className="grid grid-cols-2 gap-4">
        <Button href="/create" fullWidth variant="primary">
          Create Match
        </Button>
        <Button href="/join" variant="outline" fullWidth>
          Join a Match
        </Button>
      </section>

      {/* 5. Recent Matches Section */}
      <section className="space-y-4">
        <h2 className="font-syne text-lg font-bold text-white">
          Recent Matches
        </h2>
        {matchesLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-3xl border border-white/5 bg-card p-10 text-center">
            <span className="text-4xl">👟</span>
            <p className="mt-3 text-sm text-muted">No matches played yet. Host a room to start!</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {matches.slice(0, 5).map((match) => (
              <RecentMatchCard key={match.code} match={match} />
            ))}
          </ul>
        )}
      </section>
    </PageShell>
  );
}

function StatCard({
  emoji,
  label,
  value,
  loading,
}: {
  emoji: string;
  label: string;
  value: string | number;
  loading?: boolean;
}) {
  if (loading) return <Skeleton className="h-28 rounded-3xl" />;
  return (
    <div className="rounded-3xl border border-white/5 bg-card p-5 text-center transition-all duration-300 hover:border-white/10">
      <span className="text-2xl block mb-2">{emoji}</span>
      <p className="font-mono text-2xl font-bold tabular-nums text-accent leading-none">
        {value}
      </p>
      <p className="text-xs text-muted mt-2 font-medium">{label}</p>
    </div>
  );
}

function RecentMatchCard({ match }: { match: CompletedMatch }) {
  const result = getMatchResult(match.scoreA, match.scoreB);
  const badgeColor =
    result === "WIN"
      ? "bg-accent/15 text-accent border border-accent/20"
      : result === "LOSS"
        ? "bg-red-500/15 text-red-400 border border-red-500/20"
        : "bg-white/10 text-muted border border-white/10";
  const badgeLabel =
    result === "WIN" ? "Win" : result === "LOSS" ? "Loss" : "Draw";

  return (
    <li className="rounded-3xl border border-white/5 bg-card p-5 transition-all duration-300 hover:border-white/10 hover:shadow-lg">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="font-semibold text-white flex items-center gap-1.5 text-sm">
            <span>{sportEmoji(match.sport)}</span> 
            <span>{sportLabel(match.sport)}</span>
          </p>
          <p className="text-xs text-muted">
            📍 {match.courtName || "Court not specified"}
          </p>
        </div>
        <div className="text-right space-y-1">
          <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${badgeColor}`}>
            {badgeLabel}
          </span>
          <p className="text-[10px] text-muted block">
            {new Date(match.endedAt).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              year: "numeric"
            })}
          </p>
        </div>
      </div>
      
      <div className="mt-4 flex items-center justify-between bg-navy/35 rounded-xl px-4 py-2 border border-white/5">
        <span className="text-xs font-semibold text-white">{match.teamAName}</span>
        <span className="font-mono text-sm font-bold text-accent">
          {match.scoreA} — {match.scoreB}
        </span>
        <span className="text-xs font-semibold text-white">{match.teamBName}</span>
      </div>
    </li>
  );
}
