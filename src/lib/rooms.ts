import { ref, set, get, update, push, onValue } from "firebase/database";
import { auth, getFirebaseDatabase, isFirebaseConfigured } from "./firebase";
import { logger } from "./logger";
import { getNormalizedCourtKey } from "./courtUtils";
import type { CompletedMatch, Room, Player, OutEvent, Sport, SubMatch, UserProfile } from "./types";

/**
 * Computes how a named player performed across all completed sub-matches.
 * Returns matchesPlayed, wins, losses, and eloDelta.
 * Used by SummaryScreen to allow each guest to self-update their own user profile.
 */
export function computePlayerSessionStats(
  playerName: string,
  subMatches: SubMatch[]
): { matchesPlayed: number; wins: number; losses: number; eloDelta: number } {
  let matchesPlayed = 0;
  let wins = 0;
  let losses = 0;
  let eloDelta = 0;

  for (const m of subMatches) {
    const inTeamA = m.teamA.includes(playerName);
    const inTeamB = m.teamB.includes(playerName);
    if (!inTeamA && !inTeamB) continue;

    matchesPlayed++;
    const scoreA = m.scoreA ?? 0;
    const scoreB = m.scoreB ?? 0;
    const won =
      (inTeamA && scoreA > scoreB) || (inTeamB && scoreB > scoreA);
    const lost =
      (inTeamA && scoreB > scoreA) || (inTeamB && scoreA > scoreB);

    if (won) {
      wins++;
      eloDelta += 25;
    } else if (lost) {
      losses++;
      eloDelta -= 20;
    }
  }

  return { matchesPlayed, wins, losses, eloDelta };
}

export function generateRoomCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function roomExists(code: string): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  const snap = await get(ref(getFirebaseDatabase(), `rooms/${code}`));
  return snap.exists();
}

export async function createUniqueRoomCode(): Promise<string> {
  let code = generateRoomCode();
  let attempts = 0;
  while ((await roomExists(code)) && attempts < 20) {
    code = generateRoomCode();
    attempts++;
  }
  return code;
}

export async function createRoom(
  code: string,
  sport: Sport,
  hostName: string,
  hostUid?: string,
  courtName?: string,
  city?: string
): Promise<void> {
  const room: Room = {
    sport,
    hostName,
    hostTeam: "A",
    courtName,
    normalizedCourtName: courtName ? getNormalizedCourtKey(courtName) : undefined,
    city,
    hostUid,
    createdAt: Date.now(),
    status: "waiting",
    scoreA: 0,
    scoreB: 0,
    players: [{ name: hostName, joinedAt: Date.now(), uid: hostUid }],
    events: [],
  };


  await set(ref(getFirebaseDatabase(), `rooms/${code}`), room);

  if (hostUid) {
    const db = getFirebaseDatabase();
    // Write playerRooms index — host writes to their own node (auth.uid === hostUid enforced by rule)
    const playerRoomMetadata: any = {
      joinedAt: room.createdAt,
      sport: sport,
      role: "host",
    };
    if (city) playerRoomMetadata.city = city;
    if (courtName) {
      playerRoomMetadata.court = courtName;
      playerRoomMetadata.normalizedCourtName = getNormalizedCourtKey(courtName);
    }
    await set(ref(db, `playerRooms/${hostUid}/${code}`), playerRoomMetadata);

    // Also keep userRooms for legacy host-side room management
    const currentUser = auth.currentUser?.uid;
    if (currentUser && currentUser === hostUid) {
      const { saveUserRoom } = await import("./users");
      await saveUserRoom(hostUid, code, {
        sport,
        createdAt: room.createdAt,
        scoreA: 0,
        scoreB: 0,
        status: "waiting",
      });
    }
  }
}

export async function getRoom(code: string): Promise<Room | null> {
  if (!isFirebaseConfigured()) return null;
  const snap = await get(ref(getFirebaseDatabase(), `rooms/${code}`));
  if (!snap.exists()) return null;
  return snap.val() as Room;
}

export async function addPlayer(code: string, name: string, uid?: string): Promise<void> {
  const roomRef = ref(getFirebaseDatabase(), `rooms/${code}`);
  const snap = await get(roomRef);
  if (!snap.exists()) throw new Error("Room not found");
  const room = snap.val() as Room;
  const players = room.players ?? [];
  const exists = players.some(
    (p) => p.name.toLowerCase() === name.toLowerCase()
  );
  if (!exists) {
    const player: Player = { name, joinedAt: Date.now(), uid };
    
    await update(roomRef, { players: [...players, player] });

    if (uid) {
      const playerRoomRef = ref(getFirebaseDatabase(), `playerRooms/${uid}/${code}`);
      const metadata: any = {
        joinedAt: Date.now(),
        sport: room.sport,
        role: "player"
      };
      if (room.city) metadata.city = room.city;
      if (room.courtName) {
        metadata.court = room.courtName;
        metadata.normalizedCourtName = room.normalizedCourtName || getNormalizedCourtKey(room.courtName);
      }
      await set(playerRoomRef, metadata);
    }
  }
}

export async function startMatch(code: string): Promise<void> {
  // Compatibility wrapper - no-op as the lobby starts matches now
}

export async function startSubMatch(
  code: string,
  teamA: string[],
  teamB: string[],
  targetScore?: number
): Promise<void> {
  const db = getFirebaseDatabase();
  const roomRef = ref(db, `rooms/${code}`);
  const snap = await get(roomRef);
  if (!snap.exists()) throw new Error("Room not found");
  const room = snap.val() as Room;
  const currentIdx = room.currentMatchIndex !== undefined ? room.currentMatchIndex + 1 : 0;

  const subMatch: any = {
    index: currentIdx,
    teamA,
    teamB,
    scoreA: 0,
    scoreB: 0,
    startedAt: Date.now(),
    status: "active",
  };
  if (targetScore) subMatch.targetScore = targetScore;

  const updates: Record<string, any> = {
    status: "active",
    currentMatchIndex: currentIdx,
    scoreA: 0,
    scoreB: 0,
    events: null, // clear root events for new sub-match
    targetScore: targetScore || null,
  };
  updates[`matches/${currentIdx}`] = subMatch;

  await update(roomRef, updates);
}

export async function endSubMatch(code: string): Promise<void> {
  const db = getFirebaseDatabase();
  const roomRef = ref(db, `rooms/${code}`);
  const snap = await get(roomRef);
  if (!snap.exists()) throw new Error("Room not found");
  const room = snap.val() as Room;
  if (room.currentMatchIndex === undefined || room.currentMatchIndex < 0) return;

  const idx = room.currentMatchIndex;
  const subMatchRef = ref(db, `rooms/${code}/matches/${idx}`);
  const subMatchSnap = await get(subMatchRef);
  if (!subMatchSnap.exists()) return;
  const subMatch = subMatchSnap.val() as SubMatch;

  const eventsSnap = await get(ref(db, `rooms/${code}/events`));
  const rawEvents = eventsSnap.exists() ? eventsSnap.val() : [];
  const events = Array.isArray(rawEvents)
    ? (rawEvents.filter(Boolean) as OutEvent[])
    : Object.values(rawEvents as Record<string, OutEvent>);

  const endedAt = Date.now();
  const scoreA = room.scoreA ?? 0;
  const scoreB = room.scoreB ?? 0;

  // Calculate playerStats update
  const playerStats = room.playerStats ? { ...room.playerStats } : {};
  const updatePlayerStat = (name: string, won: boolean, points: number) => {
    if (!playerStats[name]) {
      playerStats[name] = {
        name,
        matchesPlayed: 0,
        wins: 0,
        losses: 0,
        pointsScored: 0,
      };
    }
    playerStats[name].matchesPlayed += 1;
    playerStats[name].pointsScored += points;
    playerStats[name].lastMatchPlayedAt = endedAt;
    if (won) {
      playerStats[name].wins += 1;
    } else {
      playerStats[name].losses += 1;
    }
  };

  const teamAWon = scoreA > scoreB;
  const teamBWon = scoreB > scoreA;

  subMatch.teamA.forEach((name) => updatePlayerStat(name, teamAWon, scoreA));
  subMatch.teamB.forEach((name) => updatePlayerStat(name, teamBWon, scoreB));

  const updates: Record<string, any> = {
    status: "between_matches",
    playerStats,
  };
  updates[`matches/${idx}/scoreA`] = scoreA;
  updates[`matches/${idx}/scoreB`] = scoreB;
  updates[`matches/${idx}/events`] = events;
  updates[`matches/${idx}/endedAt`] = endedAt;
  updates[`matches/${idx}/status`] = "ended";

  await update(roomRef, updates);
}

export async function endMatch(code: string): Promise<void> {
  // Compatibility wrapper for older calls
  await endSubMatch(code);
}

export async function endRoomSession(code: string): Promise<void> {
  const db = getFirebaseDatabase();
  const roomRef = ref(db, `rooms/${code}`);
  const snap = await get(roomRef);
  if (!snap.exists()) throw new Error("Room not found");
  const room = snap.val() as Room;

  // Ensure we end the active match if there's any active
  if (room.status === "active") {
    await endSubMatch(code);
    // Re-fetch room data after ending the sub-match
    const freshSnap = await get(roomRef);
    if (!freshSnap.exists()) return;
    Object.assign(room, freshSnap.val());
  }

  const subMatches = room.matches ? Object.values(room.matches) : [];

  let sessionMatchesPlayed = 0;
  let sessionWins = 0;
  let sessionLosses = 0;
  let eloDelta = 0;
  const hostName = room.hostName;

  subMatches.forEach((m) => {
    const playedInTeamA = m.teamA.includes(hostName);
    const playedInTeamB = m.teamB.includes(hostName);
    if (playedInTeamA || playedInTeamB) {
      sessionMatchesPlayed++;
      const hostTeam = playedInTeamA ? "A" : "B";
      const won = (hostTeam === "A" && m.scoreA > m.scoreB) || (hostTeam === "B" && m.scoreB > m.scoreA);
      const lost = (hostTeam === "A" && m.scoreB > m.scoreA) || (hostTeam === "B" && m.scoreA > m.scoreB);
      if (won) {
        sessionWins++;
        eloDelta += 25;
      } else if (lost) {
        sessionLosses++;
        eloDelta -= 20;
      }
    }
  });

  let allEventsCombined: OutEvent[] = [];
  subMatches.forEach((m) => {
    if (m.events) {
      allEventsCombined = [...allEventsCombined, ...m.events];
    }
  });

  const completedMatch: any = {
    code,
    sport: room.sport,
    city: room.city ?? "",
    teamAName: room.hostName,
    teamBName: "Opponents",
    scoreA: sessionWins,
    scoreB: sessionLosses,
    createdAt: room.createdAt,
    endedAt: Date.now(),
    players: room.players ?? [],
    events: allEventsCombined,
    matches: subMatches,
    playerStats: room.playerStats ?? {},
  };
  if (room.courtName) {
    completedMatch.courtName = room.courtName;
    completedMatch.normalizedCourtName = room.normalizedCourtName || getNormalizedCourtKey(room.courtName);
  }
  if (room.hostUid) completedMatch.hostUid = room.hostUid;

  try {
    await set(ref(db, `matches/${code}`), completedMatch);
  } catch (error) {
    logger.error({ message: "END_SESSION_ERROR: Write failed at matches/" + code, error });
    throw error;
  }

  // Note: Match History is now self-recorded immediately upon room join via the playerRooms index.
  // We no longer loop over uniqueUids to write into other users' matchHistory, eliminating Permission Denied errors.

  // Recalculate stats for the host immediately (permitted under $uid === auth.uid write rules)
  if (room.hostUid) {
    try {
      await recalculateUserStats(room.hostUid);
    } catch (error) {
      logger.error({ message: "END_SESSION_ERROR: Host stats recalculation failed", error });
      throw error;
    }
  }

  try {
    await update(roomRef, { status: "ended" });
  } catch (error) {
    logger.error({ message: "END_SESSION_ERROR: Write failed updating room status", error });
    throw error;
  }
}

export async function removePlayer(code: string, playerName: string): Promise<void> {
  const roomRef = ref(getFirebaseDatabase(), `rooms/${code}`);
  const snap = await get(roomRef);
  if (!snap.exists()) return;
  const room = snap.val() as Room;
  const players = room.players ?? [];
  const nextPlayers = players.filter((p) => p.name !== playerName);

  const updates: Record<string, any> = { players: nextPlayers };
  if (room.playerStats && room.playerStats[playerName]) {
    updates[`playerStats/${playerName}`] = null;
  }
  await update(roomRef, updates);
}

export async function getCompletedMatch(
  code: string
): Promise<CompletedMatch | null> {
  if (!isFirebaseConfigured()) return null;
  const snap = await get(ref(getFirebaseDatabase(), `matches/${code}`));
  if (!snap.exists()) return null;
  return snap.val() as CompletedMatch;
}

export async function getUserCompletedMatches(
  uid: string
): Promise<CompletedMatch[]> {
  if (!isFirebaseConfigured()) return [];
  const db = getFirebaseDatabase();
  const playerRoomsSnap = await get(ref(db, `playerRooms/${uid}`));
  if (!playerRoomsSnap.exists()) return [];
  
  const raw = playerRoomsSnap.val();
  const codes = Object.keys(raw);
  
  const matches = await Promise.all(
    codes.map((code) => getCompletedMatch(code))
  );
  
  return matches
    .filter((match): match is CompletedMatch => Boolean(match))
    .filter((match) => match.players?.some(p => p.uid === uid))
    .sort((a, b) => b.endedAt - a.endedAt);
}

export async function updateScore(
  code: string,
  team: "A" | "B",
  delta: number
): Promise<void> {
  const roomRef = ref(getFirebaseDatabase(), `rooms/${code}`);
  const snap = await get(roomRef);
  if (!snap.exists()) return;
  const room = snap.val() as Room;
  const key = team === "A" ? "scoreA" : "scoreB";
  const current = room[key] ?? 0;
  const next = Math.max(0, current + delta);

  const updates: Record<string, any> = { [key]: next };
  if (room.currentMatchIndex !== undefined && room.currentMatchIndex >= 0) {
    updates[`matches/${room.currentMatchIndex}/${key}`] = next;
  }

  await update(roomRef, updates);

  // Check for winning target score!
  if (room.targetScore && next >= room.targetScore) {
    await endSubMatch(code);
  }
}

export async function triggerMatchEvent(
  code: string,
  event: Omit<OutEvent, "timestamp">
): Promise<void> {
  const eventsRef = ref(getFirebaseDatabase(), `rooms/${code}/events`);
  const newEvent: OutEvent = {
    ...event,
    timestamp: Date.now(),
  };

  await push(eventsRef, newEvent);
}

export async function triggerOutEvent(
  code: string,
  triggeredBy: "hardware" | "manual" | "AI" = "manual"
): Promise<void> {
  await triggerMatchEvent(code, {
    type: "OUT",
    triggeredBy,
  });
}

export function subscribeRoom(
  code: string,
  callback: (room: Room | null) => void
): () => void {
  if (!isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }
  const roomRef = ref(getFirebaseDatabase(), `rooms/${code}`);
  return onValue(roomRef, (snap) => {
    callback(snap.exists() ? (snap.val() as Room) : null);
  });
}

export function subscribeEvents(
  code: string,
  callback: (events: OutEvent[]) => void
): () => void {
  if (!isFirebaseConfigured()) {
    callback([]);
    return () => {};
  }
  const eventsRef = ref(getFirebaseDatabase(), `rooms/${code}/events`);
  return onValue(eventsRef, (snap) => {
    if (!snap.exists()) {
      callback([]);
      return;
    }
    const raw = snap.val() as Record<string, OutEvent>;
    const events = Object.values(raw).sort(
      (a, b) => b.timestamp - a.timestamp
    );
    callback(events);
  });
}

export async function recalculateUserStats(uid: string): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const db = getFirebaseDatabase();

  const userRef = ref(db, `users/${uid}`);
  const userSnap = await get(userRef);
  if (!userSnap.exists()) return;
  const userData = userSnap.val() as UserProfile;

  const matches = await getUserCompletedMatches(uid);
  // Sort chronologically by endedAt ascending
  const sortedMatches = [...matches].sort((a, b) => a.endedAt - b.endedAt);

  let currentElo = 1000;
  const eloHistory: { elo: number; date: string; matchCode: string }[] = [];
  let totalMatchesPlayed = 0;
  let totalWins = 0;
  let totalLosses = 0;

  for (const match of sortedMatches) {
    const playerRecord = match.players?.find((p) => p.uid === uid);
    if (!playerRecord) continue;
    const playerName = playerRecord.name;

    let sessionMatchesPlayed = 0;
    let sessionWins = 0;
    let sessionLosses = 0;
    let sessionEloDelta = 0;

    const subMatches = match.matches ?? [];
    if (subMatches.length > 0) {
      for (const sm of subMatches) {
        // Map Team A names to UIDs using match.players mapping
        const teamAUids = (sm.teamA ?? [])
          .map((name) => match.players?.find((p) => p.name === name)?.uid)
          .filter((id): id is string => Boolean(id));

        // Map Team B names to UIDs using match.players mapping
        const teamBUids = (sm.teamB ?? [])
          .map((name) => match.players?.find((p) => p.name === name)?.uid)
          .filter((id): id is string => Boolean(id));

        // UID-based check
        const inTeamA = teamAUids.includes(uid);
        const inTeamB = teamBUids.includes(uid);

        if (inTeamA || inTeamB) {
          sessionMatchesPlayed++;
          const scoreMyTeam = inTeamA ? (sm.scoreA ?? 0) : (sm.scoreB ?? 0);
          const scoreOpponent = inTeamA ? (sm.scoreB ?? 0) : (sm.scoreA ?? 0);

          const won = scoreMyTeam > scoreOpponent;
          const lost = scoreMyTeam < scoreOpponent;

          if (won) {
            sessionWins++;
            sessionEloDelta += 25;
          } else if (lost) {
            sessionLosses++;
            sessionEloDelta -= 20;
          }
        }
      }
    } else if (match.playerStats && match.playerStats[playerName]) {
      const stats = match.playerStats[playerName];
      sessionMatchesPlayed = stats.matchesPlayed ?? 0;
      sessionWins = stats.wins ?? 0;
      sessionLosses = stats.losses ?? 0;
      sessionEloDelta = sessionWins * 25 - sessionLosses * 20;
    } else {
      const { getUserMatchOutcome } = await import("./users");
      const outcome = getUserMatchOutcome(match, uid);
      sessionMatchesPlayed = 1;
      if (outcome === "WIN") {
        sessionWins = 1;
        sessionEloDelta = 25;
      } else if (outcome === "LOSS") {
        sessionLosses = 1;
        sessionEloDelta = -20;
      }
    }

    totalMatchesPlayed += sessionMatchesPlayed;
    totalWins += sessionWins;
    totalLosses += sessionLosses;

    if (sessionMatchesPlayed > 0) {
      currentElo = Math.max(0, currentElo + sessionEloDelta);
      eloHistory.push({
        elo: currentElo,
        date: new Date(match.endedAt).toISOString(),
        matchCode: match.code,
      });
    }
  }

  const winRate = totalMatchesPlayed > 0 ? Math.round((totalWins / totalMatchesPlayed) * 100) : 0;

  const currentMatchesPlayed = userData.matchesPlayed ?? 0;
  const currentWins = userData.wins ?? 0;
  const currentLosses = (userData as any).losses ?? 0;
  const currentWinRate = userData.winRate ?? 0;
  const currentEloRating = userData.eloRating ?? 1000;
  const currentEloHistory = userData.eloHistory ?? [];

  const currentHistoryStr = JSON.stringify(currentEloHistory);
  const calculatedHistoryStr = JSON.stringify(eloHistory);

  if (
    currentMatchesPlayed !== totalMatchesPlayed ||
    currentWins !== totalWins ||
    currentLosses !== totalLosses ||
    currentWinRate !== winRate ||
    currentEloRating !== currentElo ||
    currentHistoryStr !== calculatedHistoryStr
  ) {
    await update(userRef, {
      matchesPlayed: totalMatchesPlayed,
      wins: totalWins,
      losses: totalLosses,
      winRate,
      eloRating: currentElo,
      eloHistory,
    });

    try {
      const { updateLeaderboardEntry } = await import("./leaderboard");
      await updateLeaderboardEntry(uid);
    } catch (error) {
      logger.error({ message: "LEADERBOARD_UPDATE_ERROR: Failed to update leaderboard entry", error });
    }
  }
}
