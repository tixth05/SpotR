// src/app/match-history/page.tsx
"use client";

// src/app/match-history/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { getUserCompletedMatches } from "@/lib/rooms";
import RecentMatchCard from "@/components/RecentMatchCard";
import { Skeleton } from "@/components/ui/Skeleton";
import type { CompletedMatch } from "@/lib/types";

export default function MatchHistoryPage() {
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
        <RecentMatchCard key={idx} match={match} />
      ))}
    </div>
  );
}
