export type Sport = "pickleball" | "cricket" | "badminton" | "lawn_tennis" | "table_tennis" | "squash" | "volleyball" | "football";

export type RoomStatus = "waiting" | "active" | "ended";

export interface Player {
  name: string;
  joinedAt: number;
}

export interface OutEvent {
  type: "OUT";
  timestamp: number;
  triggeredBy: "hardware" | "manual";
}

export interface Room {
  sport: Sport;
  hostName: string;
  hostTeam?: "A" | "B";
  courtName?: string;
  hostUid?: string;
  createdAt: number;
  status: RoomStatus;
  scoreA: number;
  scoreB: number;
  players: Player[];
  events?: OutEvent[];
}

export interface CompletedMatch {
  code: string;
  sport: Sport;
  courtName?: string;
  teamAName: string;
  teamBName: string;
  scoreA: number;
  scoreB: number;
  hostUid?: string;
  createdAt: number;
  endedAt: number;
  players: Player[];
  events: OutEvent[];
}

export interface UserProfile {
  name: string;
  email: string;
  mobile: string;
  city: string;
  createdAt: number;
  matchesPlayed: number;
  wins: number;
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

export function sportLabel(sport: Sport): string {
  return SPORTS.find((s) => s.id === sport)?.label ?? sport;
}
