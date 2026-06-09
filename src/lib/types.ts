export type Sport = "pickleball" | "cricket" | "badminton" | "lawn_tennis" | "table_tennis" | "squash" | "volleyball" | "football";

export const SPORT_EVENTS: Record<Sport, string[]> = {
  pickleball: ["OUT", "Kitchen Violation", "Net Touch", "Foot Fault", "Double Bounce", "Replay Requested", "Disputed Call", "Other"],
  lawn_tennis: ["OUT", "Fault", "Double Fault", "Net Touch", "Replay Requested", "Disputed Call", "Other"],
  badminton: ["OUT", "Net Fault", "Service Fault", "Replay Requested", "Disputed Call", "Other"],
  cricket: ["OUT", "Wide", "No Ball", "Four", "Six", "Run Out", "LBW", "Catch", "Replay Requested", "Other"],
  football: ["Goal", "Offside", "Foul", "Yellow Card", "Red Card", "Penalty", "Corner", "Other"],
  table_tennis: ["OUT", "Net Touch", "Edge Ball", "Double Bounce", "Replay Requested", "Disputed Call", "Other"],
  squash: ["OUT", "Fault", "Let Requested", "Stroke Awarded", "Replay Requested", "Disputed Call", "Other"],
  volleyball: ["OUT", "Net Touch", "Foot Fault", "Double Hit", "Four Hits", "Replay Requested", "Disputed Call", "Other"],
};

export type RoomStatus = "waiting" | "active" | "between_matches" | "ended";

export interface Player {
  name: string;
  joinedAt: number;
  uid?: string;
}

export interface OutEvent {
  type: string; // OUT, Fault, Kitchen Violation, Disputed Call, Other
  timestamp: number;
  triggeredBy: "hardware" | "manual" | "AI";
  notes?: string;
  player?: string;
}

export interface SubMatch {
  index: number;
  teamA: string[];
  teamB: string[];
  scoreA: number;
  scoreB: number;
  targetScore?: number;
  startedAt: number;
  endedAt?: number;
  status: "active" | "ended";
  events?: OutEvent[];
}

export interface RoomPlayerStats {
  name: string;
  matchesPlayed: number;
  wins: number;
  losses: number;
  pointsScored: number;
  lastMatchPlayedAt?: number;
}

export interface Room {
  sport: Sport;
  hostName: string;
  hostTeam?: "A" | "B";
  courtName?: string;
  normalizedCourtName?: string;
  city?: string;
  hostUid?: string;
  createdAt: number;
  status: RoomStatus;
  scoreA: number;
  scoreB: number;
  players: Player[];
  events?: OutEvent[];
  currentMatchIndex?: number;
  targetScore?: number;
  matches?: Record<string, SubMatch>;
  playerStats?: Record<string, RoomPlayerStats>;
}

export interface CompletedMatch {
  code: string;
  sport: Sport;
  courtName?: string;
  normalizedCourtName?: string;
  city?: string;
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  hostUid?: string;
  createdAt: number;
  endedAt: number;
  players: Player[];
  events: OutEvent[];
  matches?: SubMatch[];
  playerStats?: Record<string, RoomPlayerStats>;
}

export interface UserProfile {
  name: string;
  email: string;
  mobile: string;
  city: string;
  createdAt: number;
  matchesPlayed: number;
  wins: number;
  losses?: number;
  winRate?: number;
  eloRating: number;
  avatarUrl?: string;
  gender?: "Male" | "Female" | "Prefer not to say";
  plan?: "Free" | "Pro";
  eloHistory?: {
    elo: number;
    date: string;
    matchCode: string;
  }[];
}

export interface UserRoomSummary {
  code: string;
  sport: Sport;
  createdAt: number;
  scoreA: number;
  scoreB: number;
  status: RoomStatus;
}

export const SPORTS: { id: Sport; label: string; emoji: string }[] = [
  { id: "pickleball", label: "Pickleball", emoji: "🏓" },
  { id: "cricket", label: "Cricket", emoji: "🏏" },
  { id: "badminton", label: "Badminton", emoji: "🏸" },
  { id: "lawn_tennis", label: "Lawn Tennis", emoji: "🎾" },
  { id: "table_tennis", label: "Table Tennis", emoji: "🏓" },
  { id: "squash", label: "Squash", emoji: "🥅" },
  { id: "volleyball", label: "Volleyball", emoji: "🏐" },
  { id: "football", label: "Football", emoji: "⚽" },
];

export const CREATE_SPORTS: { id: Sport; label: string; emoji: string }[] =
  SPORTS.filter((sport) =>
    ["pickleball", "cricket", "badminton", "lawn_tennis"].includes(sport.id)
  );

export function sportLabel(sport: string): string {
  if (!sport) return "";
  const norm = sport.toLowerCase().replace(/[^a-z0-9]/g, "");
  const found = SPORTS.find((s) => s.id.toLowerCase().replace(/[^a-z0-9]/g, "") === norm);
  if (found) return found.label;

  // Title case the raw string if not found
  return sport
    .toLowerCase()
    .split(/[_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

