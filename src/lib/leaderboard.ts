import { ref, set, get } from 'firebase/database';
import { getFirebaseDatabase } from '@/lib/firebase';
import type { UserProfile } from '@/lib/types';

export interface LeaderboardEntry {
  name: string;
  city: string;
  sport: string; // Cached favorite sport
  eloRating: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  lastMatchPlayedAt: number;
  updatedAt: number;
}

export async function updateLeaderboardEntry(uid: string): Promise<void> {
  try {
    const db = getFirebaseDatabase();
    const snap = await get(ref(db, `users/${uid}`));
    if (!snap.exists()) return;
    const user = snap.val() as UserProfile;

    // Calculate favorite sport from completed match history
    const { getUserCompletedMatches } = await import("./rooms");
    const matches = await getUserCompletedMatches(uid);
    const sportCounts: Record<string, number> = {};
    for (const match of matches) {
      if (match.sport) {
        sportCounts[match.sport] = (sportCounts[match.sport] || 0) + 1;
      }
    }
    let favoriteSport = "";
    let maxCount = 0;
    for (const [sport, count] of Object.entries(sportCounts)) {
      if (count > maxCount) {
        maxCount = count;
        favoriteSport = sport;
      }
    }

    const losses = typeof user.losses === 'number' ? user.losses : 0;
    const lastMatchPlayedAt = matches[0]?.endedAt || 0;

    const entry: LeaderboardEntry = {
      name: user.name || 'Anonymous',
      city: user.city || '',
      sport: favoriteSport || '',
      eloRating: typeof user.eloRating === 'number' ? user.eloRating : 1000,
      matchesPlayed: typeof user.matchesPlayed === 'number' ? user.matchesPlayed : 0,
      wins: typeof user.wins === 'number' ? user.wins : 0,
      losses,
      winRate: typeof user.winRate === 'number' ? user.winRate : 0,
      lastMatchPlayedAt,
      updatedAt: Date.now(),
    };
    await set(ref(db, `leaderboard/${uid}`), entry);
  } catch (err) {
    console.error('Leaderboard update error:', err);
  }
}
