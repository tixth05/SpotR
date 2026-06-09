import {
  ref,
  set,
  get,
  query,
  orderByChild,
  limitToLast,
} from "firebase/database";
import { getFirebaseDatabase, isFirebaseConfigured } from "./firebase";
import type { UserProfile, UserRoomSummary, Sport } from "./types";

export async function createUserProfile(
  uid: string,
  data: Omit<UserProfile, "createdAt" | "matchesPlayed" | "wins" | "eloRating">
): Promise<void> {
  const profile: UserProfile = {
    ...data,
    createdAt: Date.now(),
    matchesPlayed: 0,
    wins: 0,
    eloRating: 1000,
  };
  await set(ref(getFirebaseDatabase(), `users/${uid}`), profile);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!isFirebaseConfigured()) return null;
  const snap = await get(ref(getFirebaseDatabase(), `users/${uid}`));
  if (!snap.exists()) return null;
  return snap.val() as UserProfile;
}

export async function saveUserRoom(
  uid: string,
  code: string,
  data: Omit<UserRoomSummary, "code">
): Promise<void> {
  await set(ref(getFirebaseDatabase(), `userRooms/${uid}/${code}`), {
    code,
    ...data,
  });
}

export async function getRecentUserRooms(
  uid: string,
  limit = 5
): Promise<UserRoomSummary[]> {
  if (!isFirebaseConfigured()) return [];
  const roomsRef = query(
    ref(getFirebaseDatabase(), `userRooms/${uid}`),
    orderByChild("createdAt"),
    limitToLast(limit)
  );
  const snap = await get(roomsRef);
  if (!snap.exists()) return [];
  const rooms = Object.values(snap.val() as Record<string, UserRoomSummary>);
  return rooms.sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}

export function mapFirebaseAuthError(code: string): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already registered. Try logging in.";
    case "auth/weak-password":
      return "Please choose a stronger password.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a few minutes.";
    case "auth/network-request-failed":
      return "Connection failed. Check your internet.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export const CITIES = [
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Rajkot",
  "Gandhinagar",
  "Mumbai",
  "Pune",
  "Delhi",
  "Bangalore",
  "Chennai",
  "Hyderabad",
  "Kolkata",
  "Jaipur",
  "Other",
] as const;

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning ☀️";
  if (hour < 17) return "Good afternoon 🌤️";
  return "Good evening 🌙";
}

export function getMatchResult(
  scoreA: number,
  scoreB: number
): "WIN" | "LOSS" | "DRAW" {
  if (scoreA > scoreB) return "WIN";
  if (scoreA < scoreB) return "LOSS";
  return "DRAW";
}

export function getUserMatchOutcome(
  match: import("./types").CompletedMatch,
  uid?: string
): "WIN" | "LOSS" | "DRAW" {
  if (!uid) return "DRAW";

  if (match.playerStats && match.players) {
    const player = match.players.find((p) => p.uid === uid);
    if (player && match.playerStats[player.name]) {
      const stats = match.playerStats[player.name];
      if (stats.wins > stats.losses) return "WIN";
      if (stats.wins < stats.losses) return "LOSS";
      return "DRAW";
    }
  }

  if (match.hostUid === uid) {
    return match.scoreA > match.scoreB ? "WIN" : match.scoreA < match.scoreB ? "LOSS" : "DRAW";
  } else {
    return match.scoreB > match.scoreA ? "WIN" : match.scoreB < match.scoreA ? "LOSS" : "DRAW";
  }
}

export function sportEmoji(sport: Sport): string {
  const map: Record<Sport, string> = {
    pickleball: "🏓",
    cricket: "🏏",
    badminton: "🏸",
    lawn_tennis: "🎾",
    table_tennis: "🏓",
    squash: "🥅",
    volleyball: "🏐",
    football: "⚽",
  };
  return map[sport] ?? "🎾";
}
