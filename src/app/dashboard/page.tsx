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
import { getUserCompletedMatches } from '@/lib/rooms';
import RecentMatchSummaryCard from '@/components/RecentMatchSummaryCard';
import { getGreeting, getMatchResult, sportEmoji } from "@/lib/users";
import { sportLabel, type CompletedMatch, type UserProfile } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, profile, loading, isGuest, isAuthenticated } = useAuth();
  
  const [liveProfile, setLiveProfile] = useState<UserProfile | null>(profile);
  const [mounted, setMounted] = useState(false);
  const redirectedRef = useRef(false);
// Recent matches state
const [recentMatches, setRecentMatches] = useState<CompletedMatch[]>([]);
const [recentLoading, setRecentLoading] = useState(true);
const [displayMatchesPlayed, setDisplayMatchesPlayed] = useState(0);
const [displayWins, setDisplayWins] = useState(0);
const [displayElo, setDisplayElo] = useState(0);

  // Fetch recent completed matches for the user
  useEffect(() => {
    if (!user?.uid) {
      setRecentLoading(false);
      setRecentMatches([]);
      return;
    }
    const fetchRecent = async () => {
      try {
        const data = await getUserCompletedMatches(user.uid);
        setRecentMatches(data.slice(0, 2));
      } catch (e) {
        console.error('Failed to fetch recent matches', e);
      } finally {
        setRecentLoading(false);
      }
    };
    fetchRecent();
  }, [user?.uid]);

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

  const firstName =
    liveProfile?.name?.split(" ")[0] ?? user?.email?.split("@")[0] ?? "Player";
  const winRate = liveProfile?.winRate ?? 0;
  const profileLoading = !liveProfile && Boolean(user);
  const matchesPlayed = liveProfile?.matchesPlayed ?? 0;
  const wins = liveProfile?.wins ?? 0;
  const eloRating = liveProfile?.eloRating ?? 1000;

  useEffect(() => {
    const animateCount = (target: number, setter: (value: number) => void) => {
      const duration = 800;
      const start = performance.now();
      const initial = 0;

      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(initial + (target - initial) * eased);
        setter(current);
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    };

    animateCount(matchesPlayed, setDisplayMatchesPlayed);
    animateCount(wins, setDisplayWins);
    animateCount(eloRating, setDisplayElo);
  }, [matchesPlayed, wins, eloRating]);

  const eloChartData =
    liveProfile?.eloHistory?.map((point, index) => ({
      match: index + 1,
      ELO: point.elo,
    })) ?? [];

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
    <PageShell maxWidth="max-w-4xl" centered={false} className="page-enter pt-4 pb-8 space-y-6">
      {/* 1. Greeting Section */}
      <section className="text-center md:text-left space-y-1">
        <h1 className="font-heading text-[32px] md:text-[38px] font-bold text-white leading-tight">
          {getGreeting()}, {firstName}!
        </h1>
        <p className="text-sm text-muted">Ready for your next court battle?</p>
      </section>

      {/* 2. Stats Grid Row */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          emoji="🎮"
          label="Matches Played"
          value={displayMatchesPlayed}
          loading={profileLoading}
          onClick={() => router.push('/match-history')}
          actionText="View all matches →"
        />
        <StatCard
          emoji="🏆"
          label="Wins"
          value={displayWins}
          loading={profileLoading}
          onClick={() => router.push('/match-history?filter=wins')}
          actionText="View won matches →"
        />
        <StatCard
          emoji="📊"
          label="Win Rate"
          value={`${winRate}%`}
          loading={profileLoading}
          onClick={() => router.push('/match-history?filter=losses')}
          actionText="See where to improve →"
        />
        <StatCard
          emoji="⚡"
          label="ELO Rating"
          value={displayElo}
          loading={profileLoading}
          onClick={() => {
            const el = document.getElementById('elo-graph');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          actionText="View rating history →"
        />
      </section>

      {/* 3. ELO History Graph Card */}
      <section id="elo-graph" className="rounded-3xl border border-white/5 bg-card p-6 shadow-xl">
        <h2 className="font-heading text-lg font-bold text-white mb-6">
          ELO Rating History
        </h2>
        {mounted && eloChartData.length >= 2 ? (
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
                  dataKey="match"
                  stroke="#9BA8C0" 
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="#9BA8C0" 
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
                    fontFamily: "var(--font-heading), sans-serif",
                  }}
                  itemStyle={{ color: "#00FF87" }}
                  labelStyle={{ color: "#9BA8C0" }}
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
              Play more matches to see your ELO trend
            </p>
          </div>
        )}
      </section>

      {/* Recent Matches Section */}
      <section className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-lg font-bold text-white">Recent Matches</h2>
          <a href="/match-history" className="text-sm text-[#00FF87] font-medium hover:underline">
            View all →
          </a>
        </div>
        {recentLoading ? (
          <ul className="space-y-4">
            {[1, 2].map((i) => (
              <li key={i}>
                <Skeleton className="h-28 rounded-3xl" />
              </li>
            ))}
          </ul>
        ) : recentMatches && recentMatches.length > 0 ? (
          <ul className="space-y-4">
            {recentMatches.map((match) => (
              <RecentMatchSummaryCard key={match.code} match={match} />
            ))}
          </ul>
        ) : (
          <div className="rounded-3xl border border-[#1E2A3A] bg-card p-5 text-center">
            <p className="text-muted mb-4">No matches yet. Your recent matches will appear here.</p>
            <Button href="/create" variant="primary">
              Create Match
            </Button>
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

    </PageShell>
  );
}

import styles from '@/components/StatCard.module.css';

function StatCard({
  emoji,
  label,
  value,
  loading,
  onClick,
  actionText,
}: {
  emoji: string;
  label: string;
  value: string | number;
  loading?: boolean;
  onClick?: () => void;
  actionText?: string;
}) {
  if (loading) return <Skeleton className="h-28 rounded-3xl" />;
  return (
    <div className={styles.statCard} onClick={onClick}>
      <span className={styles.emoji} role="img" aria-label="emoji">
        {emoji}
      </span>
      <p className={styles.value}>{value}</p>
      <p className={styles.label}>{label}</p>
      {actionText && (
        <p className={styles.actionText}>{actionText}</p>
      )}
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
