import Link from "next/link";
import { format } from "date-fns";

type MatchCardProps = {
  sport: string;
  courtName: string;
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  date: string; // ISO string
  duration: string; // e.g., "45m"
  outCalls: number;
  matchCode: string;
};

const sportEmojis: Record<string, string> = {
  soccer: "⚽",
  basketball: "🏀",
  tennis: "🎾",
  volleyball: "🏐",
  // fallback
  default: "🏟️",
};

export default function MatchCard({
  sport,
  courtName,
  teamAName,
  teamBName,
  scoreA,
  scoreB,
  date,
  duration,
  outCalls,
  matchCode,
}: MatchCardProps) {
  const emoji = sportEmojis[sport.toLowerCase()] ?? sportEmojis["default"];
  const result =
    scoreA > scoreB ? "win"
    : scoreA < scoreB ? "loss"
    : "draw";
  const badgeColor =
    result === "win" ? "bg-green-600"
    : result === "loss" ? "bg-red-600"
    : "bg-gray-600";

  const formattedDate = (() => {
    try {
      return format(new Date(date), "PPP p");
    } catch {
      return date;
    }
  })();

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xl">{emoji} {sport}</span>
        <span className={`px-2 py-0.5 text-xs rounded ${badgeColor} text-white capitalize`}>{result}</span>
      </div>
      <div className="text-sm text-muted mb-1">{courtName}</div>
      <div className="text-lg font-semibold mb-2">
        {teamAName} {scoreA} — {scoreB} {teamBName}
      </div>
      <div className="text-xs text-muted mb-3">
        {formattedDate} • {duration} • {outCalls} calls
      </div>
      <Link
        href={`/summary/${matchCode}`}
        className="inline-block rounded bg-accent px-3 py-1 text-xs font-medium text-navy transition-colors hover:brightness-110"
      >
        View Summary
      </Link>
    </div>
  );
}
