"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { getUserCompletedMatches } from "@/lib/rooms";
import RecentMatchCard from "@/components/RecentMatchCard";
import { Skeleton } from "@/components/ui/Skeleton";
import type { CompletedMatch } from "@/lib/types";

export default function MatchHistoryPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [matches, setMatches] = useState<CompletedMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }
    const fetchMatches = async () => {
      try {
        const data = await getUserCompletedMatches(user.uid);
        setMatches(data);
      } catch (err) {
        console.error(err);
        showToast("Failed to load match history", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, [user?.uid]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy space-y-4">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-6 w-48" />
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

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-4 bg-navy min-h-screen">
      {matches.map((match, idx) => (
        <div
          key={match.code || idx}
          onClick={() => router.push(`/summary/${match.code}`)}
          className="cursor-pointer rounded-xl border border-transparent transition-colors hover:border-[rgba(0,255,135,0.4)]"
        >
          <RecentMatchCard match={match} />
          <p className="mt-2 text-right text-sm font-semibold text-accent">
            View details →
          </p>
        </div>
      ))}
    </div>
  );
}
