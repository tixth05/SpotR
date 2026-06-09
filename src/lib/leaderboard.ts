import { ref, set, get } from 'firebase/database';
import { getFirebaseDatabase } from '@/lib/firebase';
import type { UserProfile } from '@/lib/types';

export interface LeaderboardEntry {
  name: string;
  city: string;
  sport: string;
  eloRating: number;
  matchesPlayed: number;
  wins: number;
  winRate: number;
  updatedAt: number;
}

export async function updateLeaderboardEntry(uid: string): Promise<void> {
  try {
    const db = getFirebaseDatabase();
    const snap = await get(ref(db, `users/${uid}`));
    if (!snap.exists()) return;
    const user = snap.val() as UserProfile;
    const entry: LeaderboardEntry = {
      name: user.name || 'Anonymous',
      city: user.city || '',
      sport: (user as any).favoriteSport || (user as any).favouriteSport || '',
      eloRating: typeof user.eloRating === 'number' ? user.eloRating : 1000,
      matchesPlayed: typeof user.matchesPlayed === 'number' ? user.matchesPlayed : 0,
      wins: typeof user.wins === 'number' ? user.wins : 0,
      winRate:
        typeof user.matchesPlayed === 'number' && user.matchesPlayed > 0 && typeof user.wins === 'number'
          ? Math.round((user.wins / user.matchesPlayed) * 100)
          : 0,
      updatedAt: Date.now(),
    };
    await set(ref(db, `leaderboard/${uid}`), entry);
  } catch (err) {
    console.error('Leaderboard update error:', err);
  }
}
