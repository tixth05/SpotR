"use client";

import { useEffect, useState } from "react";
import { ref, get } from "firebase/database";
import { database as db, isFirebaseConfigured } from "@/lib/firebase";
import { sportEmoji } from "@/lib/users";

interface Player {
  uid: string;
  name: string;
  city: string;
  favouriteSport?: string;
  eloRating: number;
  matchesPlayed: number;
  wins: number;
  winRate: number;
}

export default function Leaderboard() {
  const [tab, setTab] = useState<"players" | "week" | "courts">("players");
  const [loading, setLoading] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [courts, setCourts] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchTopPlayers = async () => {
    if (!isFirebaseConfigured()) return;
    setLoading(true);
    try {
      const snap = await get(ref(db, "users"));

      if (!snap.exists()) {
        setPlayers([]);
        setLoading(false);
        return;
      }

      const data = snap.val() as Record<string, any>;
      const list = Object.entries(data).map(([id, p]) => ({
        uid: id,
        name: p.name || "Anonymous",
        city: p.city || "Unknown",
        favouriteSport: p.favouriteSport,
        eloRating: typeof p.eloRating === "number" ? p.eloRating : 1000,
        matchesPlayed: p.matchesPlayed || 0,
        wins: p.wins || 0,
        winRate:
          p.matchesPlayed > 0
            ? Math.round((p.wins / p.matchesPlayed) * 100)
            : 0,
      }));

      list.sort((a, b) => b.eloRating - a.eloRating);
      setPlayers(list);
      setError(null);
      setLoading(false);
    } catch (err) {
      console.error("Leaderboard error:", err);
      setPlayers([]);
      setError(null);
      setLoading(false);
    }
  };

  const fetchThisWeek = async () => {
    if (!isFirebaseConfigured()) return;
    setLoading(true);
    try {
      const snap = await get(ref(db, "matches"));
      if (!snap.exists()) {
        setMatches([]);
        return;
      }
      const now = Date.now();
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
      const all = snap.val() as Record<string, any>;
      const recent = Object.values(all).filter((m) => m.createdAt > weekAgo);
      const byHost: Record<string, number> = {};
      recent.forEach((m) => {
        const host = m.hostUid;
        byHost[host] = (byHost[host] || 0) + 1;
      });
      const list = Object.entries(byHost).map(([uid, count]) => ({
        uid,
        count,
      }));
      list.sort((a, b) => b.count - a.count);
      setMatches(list);
    } catch {
      setError("Failed to load this week data");
    } finally {
      setLoading(false);
    }
  };

  const fetchTopCourts = async () => {
    if (!isFirebaseConfigured()) return;
    setLoading(true);
    try {
      const snap = await get(ref(db, "matches"));
      if (!snap.exists()) {
        setCourts([]);
        return;
      }
      const all = snap.val() as Record<string, any>;
      const byCourt: Record<
        string,
        { count: number; sportMap: Record<string, number> }
      > = {};
      Object.values(all).forEach((m) => {
        const court = m.courtName || "Unknown";
        if (!byCourt[court]) {
          byCourt[court] = { count: 0, sportMap: {} };
        }
        byCourt[court].count++;
        const sport = m.sport as string;
        byCourt[court].sportMap[sport] =
          (byCourt[court].sportMap[sport] || 0) + 1;
      });
      const list = Object.entries(byCourt).map(([court, info]) => {
        const mostSport = Object.entries(info.sportMap).sort(
          (a, b) => b[1] - a[1]
        )[0][0];
        return { court, count: info.count, sport: mostSport };
      });
      list.sort((a, b) => b.count - a.count);
      setCourts(list);
    } catch {
      setError("Failed to load courts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "players") fetchTopPlayers();
    else if (tab === "week") fetchThisWeek();
    else if (tab === "courts") fetchTopCourts();
  }, [tab]);

  return (
    <div className="mx-auto max-w-4xl p-4">
      <h1 className="mb-4 text-2xl font-bold text-white">Leaderboard</h1>
      <div className="mb-6 flex space-x-4">
        <button
          className={`px-4 py-2 ${tab === "players" ? "bg-accent text-navy" : "bg-card text-white"}`}
          onClick={() => setTab("players")}
        >
          Top Players
        </button>
        <button
          className={`px-4 py-2 ${tab === "week" ? "bg-accent text-navy" : "bg-card text-white"}`}
          onClick={() => setTab("week")}
        >
          This Week
        </button>
        <button
          className={`px-4 py-2 ${tab === "courts" ? "bg-accent text-navy" : "bg-card text-white"}`}
          onClick={() => setTab("courts")}
        >
          Top Courts
        </button>
      </div>
      {loading && <p className="text-muted">Loading...</p>}
      {error && <p className="text-red-400">{error}</p>}

      {tab === "players" && (
        <div>
          {players.length === 0 && !loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-10 text-center">
              <span className="text-5xl">🏆</span>
              <p className="mt-4 text-lg text-muted">
                No players yet. Be the first on the leaderboard! 🏆
              </p>
            </div>
          ) : (
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="text-left text-muted">
                  <th className="p-2">#</th>
                  <th className="p-2">Player</th>
                  <th className="p-2">City</th>
                  <th className="p-2">Fav Sport</th>
                  <th className="p-2">ELO</th>
                  <th className="p-2">Matches</th>
                </tr>
              </thead>
              <tbody>
                {players.map((p, idx) => (
                  <tr
                    key={p.uid}
                    className={
                      idx === 0
                        ? "bg-green-900/30"
                        : idx === 1
                          ? "bg-green-800/20"
                          : idx === 2
                            ? "bg-green-700/20"
                            : ""
                    }
                  >
                    <td className="p-2">
                      {idx === 0
                        ? "🥇"
                        : idx === 1
                          ? "🥈"
                          : idx === 2
                            ? "🥉"
                            : idx + 1}
                    </td>
                    <td className="p-2 text-white">{p.name}</td>
                    <td className="p-2 text-white">{p.city}</td>
                    <td className="p-2 text-white">
                      {p.favouriteSport || "Any"}
                    </td>
                    <td className="p-2 font-bold text-green-400">
                      {p.eloRating}
                    </td>
                    <td className="p-2 text-white">{p.matchesPlayed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "week" && (
        <div>
          {matches.length === 0 && !loading ? (
            <p className="text-muted">No matches this week yet.</p>
          ) : (
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="text-left text-muted">
                  <th className="p-2">#</th>
                  <th className="p-2">Player</th>
                  <th className="p-2">Matches This Week</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((m, idx) => (
                  <tr
                    key={m.uid}
                    className={idx === 0 ? "bg-green-900/30" : ""}
                  >
                    <td className="p-2">
                      {idx === 0
                        ? "🥇"
                        : idx === 1
                          ? "🥈"
                          : idx === 2
                            ? "🥉"
                            : idx + 1}
                    </td>
                    <td className="p-2 text-white">{m.uid}</td>
                    <td className="p-2 text-white">{m.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "courts" && (
        <div>
          {courts.length === 0 && !loading ? (
            <p className="text-muted">
              No courts yet. Start playing to see your court here!
            </p>
          ) : (
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="text-left text-muted">
                  <th className="p-2">#</th>
                  <th className="p-2">Court</th>
                  <th className="p-2">Sport</th>
                  <th className="p-2">Matches</th>
                </tr>
              </thead>
              <tbody>
                {courts.map((c, idx) => (
                  <tr
                    key={c.court}
                    className={idx === 0 ? "bg-green-900/30" : ""}
                  >
                    <td className="p-2">
                      {idx === 0
                        ? "🥇"
                        : idx === 1
                          ? "🥈"
                          : idx === 2
                            ? "🥉"
                            : idx + 1}
                    </td>
                    <td className="p-2 text-white">{c.court}</td>
                    <td className="p-2 text-white">{sportEmoji(c.sport as any)}</td>
                    <td className="p-2 text-white">{c.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
