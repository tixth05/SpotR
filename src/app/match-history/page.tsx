"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { getUserCompletedMatches } from "@/lib/rooms";
import { getUserMatchOutcome } from "@/lib/users";
import RecentMatchCard from "@/components/RecentMatchCard";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import BackButton from "@/components/ui/BackButton";
import type { CompletedMatch } from "@/lib/types";

type MatchHistoryTab = "all" | "wins" | "losses";

import { GuestUpgradeGuard } from "@/components/auth/GuestUpgradeGuard";

export default function MatchHistoryPage() {
  return (
    <GuestUpgradeGuard featureName="Match History">
      <Suspense fallback={<MatchHistoryLoading />}>
        <MatchHistoryContent />
      </Suspense>
    </GuestUpgradeGuard>
  );
}

function MatchHistoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [matches, setMatches] = useState<CompletedMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeTab, setActiveTab] = useState<MatchHistoryTab>("all");

  useEffect(() => {
    const filter = searchParams?.get("filter");
    if (filter === "wins") setActiveTab("wins");
    else if (filter === "losses") setActiveTab("losses");
    else setActiveTab("all");
  }, [searchParams]);

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const fetchMatches = async () => {
      try {
        const data = await getUserCompletedMatches(user.uid);
        setMatches(data);
        setLoadError(false);
      } catch (err) {
        console.error('MATCH_HISTORY_ERROR:', err);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [user?.uid, showToast]);

  // Synchronize and recalculate stats client-side securely
  useEffect(() => {
    if (!user?.uid) return;
    const syncStats = async () => {
      try {
        const { recalculateUserStats } = await import("@/lib/rooms");
        await recalculateUserStats(user.uid);
      } catch (err) {
        console.error("STATS_SYNC_ERROR: Failed to sync user stats", err);
      }
    };
    syncStats();
  }, [user?.uid]);

  if (loading) return <MatchHistoryLoading />;

  if (loadError) {
    return (
      <div className="page-enter max-w-[1600px] mx-auto min-h-screen bg-navy p-6">
        <BackButton href="/dashboard" label="Dashboard" />
        <ErrorState
          title="Couldn't Load Match History"
          message="We had trouble fetching your matches. Please try again."
          onRetry={() => {
            setLoading(true);
            setLoadError(false);
            if (user?.uid) {
              getUserCompletedMatches(user.uid)
                .then((data) => setMatches(data))
                .catch(() => setLoadError(true))
                .finally(() => setLoading(false));
            }
          }}
          icon="📋"
        />
      </div>
    );
  }

  if (!matches || matches.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy">
        <h2 className="text-xl text-white">No match history found.</h2>
      </div>
    );
  }

  const uid = user?.uid;

  const filteredMatches = matches.filter((match) => {
    if (activeTab === "wins") return getUserMatchOutcome(match, uid) === "WIN";
    if (activeTab === "losses") return getUserMatchOutcome(match, uid) === "LOSS";
    return true;
  });

  const tabs: { id: MatchHistoryTab; label: string }[] = [
    { id: "all", label: "All" },
    { id: "wins", label: "Wins" },
    { id: "losses", label: "Losses" },
  ];

  return (
    <div className="page-enter max-w-[1600px] mx-auto min-h-screen space-y-4 bg-navy p-6">
      <BackButton href="/dashboard" label="Dashboard" />
      <div className="flex rounded-xl border border-white/10 bg-card p-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? "bg-accent text-navy"
                  : "text-muted hover:bg-white/5 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredMatches.length > 0 ? (
        filteredMatches.map((match, idx) => (
          <div
            key={match.code || idx}
            onClick={() => router.push(`/summary/${match.code}`)}
            style={{ animationDelay: `${idx * 50}ms` }}
            className="card-enter cursor-pointer rounded-xl border border-transparent transition-colors hover:border-[rgba(0,255,135,0.4)]"
          >
            <RecentMatchCard match={match} uid={uid} />
            <p className="mt-2 text-right text-sm font-semibold text-accent">
              View details →
            </p>
          </div>
        ))
      ) : (
        <div className="rounded-xl border border-white/10 bg-card p-6 text-center">
          <p className="text-sm text-muted">No matches in this tab.</p>
        </div>
      )}
    </div>
  );
}

function MatchHistoryLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy space-y-4">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-6 w-48" />
    </div>
  );
}
