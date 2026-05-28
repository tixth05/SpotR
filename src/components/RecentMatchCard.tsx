// src/components/RecentMatchCard.tsx
"use client";

import { format } from "date-fns";
import { type CompletedMatch } from "@/lib/types";

interface RecentMatchCardProps {
  match: CompletedMatch;
}

export default function RecentMatchCard({ match }: RecentMatchCardProps) {
  const {
    sport,
    courtName,
    teamAName = "Team A",
    teamBName = "Team B",
    scoreA,
    scoreB,
    endedAt,
    createdAt,
  } = match;

  const result =
    scoreA > scoreB ? "win" : scoreA < scoreB ? "loss" : "draw";
  const badgeColor =
    result === "win"
      ? "bg-green-600"
      : result === "loss"
      ? "bg-red-600"
      : "bg-gray-600";

  const date = format(new Date(endedAt || createdAt), "PPP p");

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xl capitalize">{sport}</span>
        <span
          className={`px-2 py-0.5 text-xs rounded ${badgeColor} text-white capitalize`}
        >
          {result}
        </span>
      </div>
      <div className="text-sm text-muted mb-1">{courtName}</div>
      <div className="text-lg font-semibold mb-2">
        {teamAName} {scoreA} — {scoreB} {teamBName}
      </div>
      <div className="text-xs text-muted mb-3">{date}</div>
    </div>
  );
}
