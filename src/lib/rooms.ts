import { ref, set, get, update, push, onValue } from "firebase/database";
import { auth, getFirebaseDatabase, isFirebaseConfigured } from "./firebase";
import type { CompletedMatch, Room, Player, OutEvent, Sport } from "./types";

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
  courtName?: string
): Promise<void> {
  const room: Room = {
    sport,
    hostName,
    hostTeam: "A",
    courtName,
    hostUid,
    createdAt: Date.now(),
    status: "waiting",
    scoreA: 0,
    scoreB: 0,
    players: [{ name: hostName, joinedAt: Date.now() }],
    events: [],
  };
  await set(ref(getFirebaseDatabase(), `rooms/${code}`), room);

  if (hostUid) {
    const { saveUserRoom } = await import("./users");
    const currentUser = auth.currentUser?.uid;
    if (currentUser && currentUser === hostUid) {
      await saveUserRoom(hostUid, code, {
        sport,
        createdAt: room.createdAt,
        scoreA: 0,
        scoreB: 0,
        status: "waiting",
      });
    } else {
      console.warn(`Auth uid mismatch: cannot save userRoom for hostUid ${hostUid}`);
    }
  }
}

export async function getRoom(code: string): Promise<Room | null> {
  if (!isFirebaseConfigured()) return null;
  const snap = await get(ref(getFirebaseDatabase(), `rooms/${code}`));
  if (!snap.exists()) return null;
  return snap.val() as Room;
}

export async function addPlayer(code: string, name: string): Promise<void> {
  const roomRef = ref(getFirebaseDatabase(), `rooms/${code}`);
  const snap = await get(roomRef);
  if (!snap.exists()) throw new Error("Room not found");
  const room = snap.val() as Room;
  const players = room.players ?? [];
  const exists = players.some(
    (p) => p.name.toLowerCase() === name.toLowerCase()
  );
  if (!exists) {
    const player: Player = { name, joinedAt: Date.now() };
    await update(roomRef, { players: [...players, player] });
  }
}

export async function startMatch(code: string): Promise<void> {
  await update(ref(getFirebaseDatabase(), `rooms/${code}`), {
    status: "active",
  });
}

export async function endMatch(code: string): Promise<void> {
  const db = getFirebaseDatabase();
  const roomRef = ref(db, `rooms/${code}`);
  const snap = await get(roomRef);
  if (!snap.exists()) throw new Error("Room not found");

  const room = snap.val() as Room;
  const eventsSnap = await get(ref(db, `rooms/${code}/events`));
  const rawEvents = eventsSnap.exists() ? eventsSnap.val() : [];
  const events = Array.isArray(rawEvents)
    ? (rawEvents.filter(Boolean) as OutEvent[])
    : Object.values(rawEvents as Record<string, OutEvent>);

  const completedMatch: CompletedMatch = {
    code,
    sport: room.sport,
    courtName: room.courtName,
    teamAName: "Team A",
    teamBName: "Team B",
    scoreA: room.scoreA ?? 0,
    scoreB: room.scoreB ?? 0,
    hostUid: room.hostUid,
    createdAt: room.createdAt,
    endedAt: Date.now(),
    players: room.players ?? [],
    events,
  };

  await set(ref(db, `matches/${code}`), completedMatch);

  if (room.hostUid) {
    const historyRef = ref(db, `users/${room.hostUid}/matchHistory`);
    const historySnap = await get(historyRef);
    const current = historySnap.exists() ? historySnap.val() : [];
    const history = Array.isArray(current) ? current.filter(Boolean) : Object.values(current);
    const alreadySaved = history.includes(code);
    if (!alreadySaved) {
      await set(historyRef, [...history, code]);

      const userRef = ref(db, `users/${room.hostUid}`);
      const userSnap = await get(userRef);
      const userData = userSnap.exists()
        ? (userSnap.val() as {
            matchesPlayed?: number;
            wins?: number;
            eloRating?: number;
            eloHistory?: {
              elo: number;
              date: string;
              matchCode: string;
            }[];
          })
        : {};
      const previousMatches = userData.matchesPlayed ?? 0;
      const previousWins = userData.wins ?? 0;
      const previousElo = userData.eloRating ?? 1000;
      const hostTeam = room.hostTeam ?? "A";
      const teamAWon = completedMatch.scoreA > completedMatch.scoreB;
      const teamBWon = completedMatch.scoreB > completedMatch.scoreA;
      const hostWon =
        (hostTeam === "A" && teamAWon) || (hostTeam === "B" && teamBWon);
      const hostLost =
        (hostTeam === "A" && teamBWon) || (hostTeam === "B" && teamAWon);
      const matchesPlayed = previousMatches + 1;
      const wins = previousWins + (hostWon ? 1 : 0);
      const winRate = Math.round((wins / matchesPlayed) * 100);
      const eloRating = hostWon
        ? previousElo + 25
        : hostLost
          ? Math.max(0, previousElo - 20)
          : previousElo;

      await update(userRef, {
        matchesPlayed,
        wins,
        winRate,
        eloRating,
      });

      const rawEloHistory = userData.eloHistory ?? [];
      const eloHistory = Array.isArray(rawEloHistory)
        ? rawEloHistory.filter(Boolean)
        : Object.values(rawEloHistory);
      await set(ref(db, `users/${room.hostUid}/eloHistory`), [
        ...eloHistory,
        {
          elo: eloRating,
          date: new Date().toISOString(),
          matchCode: code,
        },
      ]);
    }
  }

  await update(roomRef, {
    status: "ended",
  });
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
  const historySnap = await get(ref(db, `users/${uid}/matchHistory`));
  if (!historySnap.exists()) return [];
  const raw = historySnap.val();
  const codes = Array.isArray(raw) ? raw.filter(Boolean) : Object.values(raw);
  const matches = await Promise.all(
    codes.map((code) => getCompletedMatch(String(code)))
  );
  return matches
    .filter((match): match is CompletedMatch => Boolean(match))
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
  await update(roomRef, { [key]: next });
}

export async function triggerOutEvent(
  code: string,
  triggeredBy: "hardware" | "manual" = "manual"
): Promise<void> {
  const eventsRef = ref(getFirebaseDatabase(), `rooms/${code}/events`);
  const event: OutEvent = {
    type: "OUT",
    timestamp: Date.now(),
    triggeredBy,
  };
  await push(eventsRef, event);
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
