"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { get, ref } from "firebase/database";
import { database as db, isFirebaseConfigured } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import BackButton from "@/components/ui/BackButton";

type Tab = "players" | "active" | "courts";

interface PlayerRow {
  uid: string;
  name: string;
  city: string;
  sport: string;
  eloRating: number;
  matchesPlayed: number;
  wins: number;
  winRate: number;
}

interface ActiveRow {
  uid: string;
  name: string;
  city: string;
  sports: string[];
  matches: number;
  wins: number;
  winRate: number;
}

interface CourtRow {
  key: string;
  court: string;
  city: string;
  sport: string;
  sports: string[];
  count: number;
}

const normalizeFilter = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "");

const rankLabel = (rank: number) => {
  if (rank === 1) return "🥇";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return rank;
};

export default function Leaderboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("players");
  const [loading, setLoading] = useState(false);
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [activePlayers, setActivePlayers] = useState<ActiveRow[]>([]);
  const [courts, setCourts] = useState<CourtRow[]>([]);
  const [cityFilter, setCityFilter] = useState("all");
  const [sportFilter, setSportFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);

  const enrichWithNames = async (
    rows: Array<{ uid: string; matches: number; wins: number; sports: string[] }>
  ) => {
    const enriched = await Promise.all(
      rows.map(async (p) => {
        try {
          const [nameSnap, userSnap] = await Promise.all([
            get(ref(db, `users/${p.uid}/name`)),
            get(ref(db, `users/${p.uid}`)),
          ]);
          const userData = userSnap.exists() ? userSnap.val() : {};
          return {
            ...p,
            name: nameSnap.exists() ? nameSnap.val() : "Anonymous",
            city: userData.city || "Unknown",
          };
        } catch {
          return { ...p, name: "Anonymous", city: "Unknown" };
        }
      })
    );
    return enriched;
  };

  const fetchTopPlayers = async () => {
    if (!isFirebaseConfigured()) return;
    setLoading(true);
    try {
      const snap = await get(ref(db, "users"));
      if (!snap.exists()) {
        setPlayers([]);
        return;
      }

      const data = snap.val() as Record<string, any>;
      const list = Object.entries(data)
        .map(([uid, p]) => {
          const matchesPlayed = Number(p.matchesPlayed || 0);
          const wins = Number(p.wins || 0);
          return {
            uid,
            name: p.name || "Anonymous",
            city: p.city || "Unknown",
            sport: p.favouriteSport || p.favoriteSport || "Any",
            eloRating: typeof p.eloRating === "number" ? p.eloRating : 1000,
            matchesPlayed,
            wins,
            winRate: matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0,
          };
        })
        .sort((a, b) => b.eloRating - a.eloRating)
        .slice(0, 50);

      setPlayers(list);
      setError(null);
    } catch (err) {
      console.error("Leaderboard error:", err);
      setPlayers([]);
      setError("Failed to load top players");
    } finally {
      setLoading(false);
    }
  };

  const fetchMostActive = async () => {
    if (!isFirebaseConfigured()) return;
    setLoading(true);
    try {
      const snap = await get(ref(db, "matches"));
      if (!snap.exists()) {
        setActivePlayers([]);
        return;
      }

      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const all = snap.val() as Record<string, any>;
      const byHost: Record<
        string,
        { uid: string; matches: number; wins: number; sportMap: Record<string, number> }
      > = {};

      Object.values(all)
        .filter((m) => (m.endedAt || m.createdAt || 0) > weekAgo)
        .forEach((m) => {
          if (!m.hostUid) return;
          if (!byHost[m.hostUid]) {
            byHost[m.hostUid] = { uid: m.hostUid, matches: 0, wins: 0, sportMap: {} };
          }
          byHost[m.hostUid].matches += 1;
          if (Number(m.scoreA || 0) > Number(m.scoreB || 0)) {
            byHost[m.hostUid].wins += 1;
          }
          if (m.sport) {
            byHost[m.hostUid].sportMap[m.sport] =
              (byHost[m.hostUid].sportMap[m.sport] || 0) + 1;
          }
        });

      const enriched = await enrichWithNames(
        Object.values(byHost).map((p) => ({
          uid: p.uid,
          matches: p.matches,
          wins: p.wins,
          sports: Object.keys(p.sportMap),
        }))
      );
      const list = enriched
        .map((p) => ({
          ...p,
          winRate: p.matches > 0 ? Math.round((p.wins / p.matches) * 100) : 0,
        }))
        .sort((a, b) => b.matches - a.matches);

      setActivePlayers(list);
      setError(null);
    } catch (err) {
      console.error("Most active leaderboard error:", err);
      setActivePlayers([]);
      setError("Failed to load most active players");
    } finally {
      setLoading(false);
    }
  };

  const fetchTopCourts = async () => {
    if (!isFirebaseConfigured()) return;
    setLoading(true);
    try {
      const snap = await get(ref(db, "courtSuggestions"));
      if (!snap.exists()) {
        setCourts([]);
        return;
      }

      const raw = snap.val() as Record<string, Record<string, Record<string, any>>>;
      const grouped: Record<
        string,
        { court: string; city: string; count: number; sportMap: Record<string, number> }
      > = {};

      Object.entries(raw).forEach(([cityKey, sports]) => {
        Object.entries(sports || {}).forEach(([sportKey, courtMap]) => {
          Object.values(courtMap || {}).forEach((courtData) => {
            const court = courtData.name || "Unknown Court";
            const city = courtData.city || cityKey;
            const sport = courtData.sport || sportKey;
            const count = Number(courtData.count || 0);
            const key = `${normalizeFilter(city)}:${normalizeFilter(court)}`;

            if (!grouped[key]) {
              grouped[key] = { court, city, count: 0, sportMap: {} };
            }

            grouped[key].count += count;
            grouped[key].sportMap[sport] = (grouped[key].sportMap[sport] || 0) + count;
          });
        });
      });

      const list = Object.entries(grouped)
        .map(([key, info]) => {
          const sports = Object.entries(info.sportMap)
            .sort((a, b) => b[1] - a[1])
            .map(([sport]) => sport);
          return {
            key,
            court: info.court,
            city: info.city,
            sport: sports[0] || "Any",
            sports,
            count: info.count,
          };
        })
        .sort((a, b) => b.count - a.count);

      setCourts(list);
      setError(null);
    } catch (err) {
      console.error("Court leaderboard error:", err);
      setCourts([]);
      setError("Failed to load courts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "players") fetchTopPlayers();
    else if (tab === "active") fetchMostActive();
    else fetchTopCourts();
  }, [tab]);

  const cityOptions = useMemo(() => {
    const values =
      tab === "players"
        ? players.map((p) => p.city)
        : tab === "active"
          ? activePlayers.map((p) => p.city)
          : courts.map((c) => c.city);
    return Array.from(new Set(values.filter(Boolean))).sort();
  }, [activePlayers, courts, players, tab]);

  const sportOptions = useMemo(() => {
    const values =
      tab === "players"
        ? players.map((p) => p.sport)
        : tab === "active"
          ? activePlayers.flatMap((p) => p.sports)
        : tab === "courts"
          ? courts.flatMap((c) => c.sports)
          : [];
    return Array.from(new Set(values.filter(Boolean))).sort();
  }, [courts, players, tab]);

  const filteredPlayers = players.filter((p) => {
    const cityMatches = cityFilter === "all" || p.city === cityFilter;
    const sportMatches =
      sportFilter === "all" || normalizeFilter(p.sport) === normalizeFilter(sportFilter);
    return cityMatches && sportMatches;
  });

  const filteredActivePlayers = activePlayers.filter((p) => {
    const cityMatches = cityFilter === "all" || p.city === cityFilter;
    const sportMatches =
      sportFilter === "all" ||
      p.sports.some((sport) => normalizeFilter(sport) === normalizeFilter(sportFilter));
    return cityMatches && sportMatches;
  });

  const filteredCourts = courts.filter((c) => {
    const cityMatches = cityFilter === "all" || c.city === cityFilter;
    const sportMatches =
      sportFilter === "all" ||
      c.sports.some((sport) => normalizeFilter(sport) === normalizeFilter(sportFilter));
    return cityMatches && sportMatches;
  });

  const resetFilters = (nextTab: Tab) => {
    setTab(nextTab);
    setCityFilter("all");
    setSportFilter("all");
  };

  return (
    <div className="page-enter mx-auto max-w-4xl p-4">
      <BackButton href="/dashboard" label="Dashboard" />
      <h1 className="mb-4 text-2xl font-bold text-white">Leaderboard</h1>

      <div className="mb-6 flex space-x-4">
        <button
          className={`px-4 py-2 ${tab === "players" ? "bg-accent text-navy" : "bg-card text-white"}`}
          onClick={() => resetFilters("players")}
        >
          Top Players
        </button>
        <button
          className={`px-4 py-2 ${tab === "active" ? "bg-accent text-navy" : "bg-card text-white"}`}
          onClick={() => resetFilters("active")}
        >
          Most Active
        </button>
        <button
          className={`px-4 py-2 ${tab === "courts" ? "bg-accent text-navy" : "bg-card text-white"}`}
          onClick={() => resetFilters("courts")}
        >
          Top Courts
        </button>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <select
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-card px-4 py-2 text-sm text-white outline-none focus:border-accent"
        >
          <option value="all">All Cities</option>
          {cityOptions.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
        <select
          value={sportFilter}
          onChange={(e) => setSportFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-card px-4 py-2 text-sm text-white outline-none focus:border-accent"
        >
          <option value="all">All Sports</option>
          {sportOptions.map((sport) => (
            <option key={sport} value={sport}>
              {sport}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingTable />}
      {error && !loading && <p className="text-red-400">{error}</p>}

      {tab === "players" && !loading && (
        filteredPlayers.length === 0 ? (
          <EmptyState message="No players found for these filters." />
        ) : (
          <Table>
            <thead>
              <tr className="text-left text-muted">
                <th className="p-2">Rank</th>
                <th className="p-2">Player</th>
                <th className="p-2">City</th>
                <th className="p-2">Sport</th>
                <th className="p-2">ELO</th>
                <th className="p-2">W/L Record</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlayers.map((p, idx) => (
                <tr key={p.uid} className={`leaderboard-row ${p.uid === user?.uid ? "current-user-row" : ""}`}>
                  <td className="p-2">{rankLabel(idx + 1)}</td>
                  <td className="p-2 text-white">{p.name}</td>
                  <td className="p-2 text-white">{p.city}</td>
                  <td className="p-2 text-white">{p.sport}</td>
                  <td className="p-2 font-bold text-green-400">{p.eloRating}</td>
                  <td className="p-2 text-white">
                    {p.wins}/{Math.max(0, p.matchesPlayed - p.wins)}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )
      )}

      {tab === "active" && !loading && (
        filteredActivePlayers.length === 0 ? (
          <EmptyState message="No active players found this week." />
        ) : (
          <Table>
            <thead>
              <tr className="text-left text-muted">
                <th className="p-2">Rank</th>
                <th className="p-2">Player</th>
                <th className="p-2">City</th>
                <th className="p-2">Matches This Week</th>
                <th className="p-2">Win Rate</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivePlayers.map((p, idx) => (
                <tr key={p.uid} className={`leaderboard-row ${p.uid === user?.uid ? "current-user-row" : ""}`}>
                  <td className="p-2">{rankLabel(idx + 1)}</td>
                  <td className="p-2 text-white">{p.name}</td>
                  <td className="p-2 text-white">{p.city}</td>
                  <td className="p-2 text-white">{p.matches}</td>
                  <td className="p-2 text-white">{p.winRate}%</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )
      )}

      {tab === "courts" && !loading && (
        filteredCourts.length === 0 ? (
          <EmptyState message="No courts found for these filters." />
        ) : (
          <Table>
            <thead>
              <tr className="text-left text-muted">
                <th className="p-2">Rank</th>
                <th className="p-2">Court Name</th>
                <th className="p-2">City</th>
                <th className="p-2">Sport</th>
                <th className="p-2">Total Matches</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourts.map((c, idx) => (
                <tr key={c.key} className="leaderboard-row">
                  <td className="p-2">{rankLabel(idx + 1)}</td>
                  <td className="p-2 text-white">{c.court}</td>
                  <td className="p-2 text-white">{c.city}</td>
                  <td className="p-2 text-white">{c.sport}</td>
                  <td className="p-2 text-white">{c.count}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )
      )}
    </div>
  );
}

function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-card">
      <table className="w-full table-auto border-collapse">{children}</table>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-10 text-center">
      <p className="text-lg text-muted">{message}</p>
    </div>
  );
}

function LoadingTable() {
  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-card p-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-10 animate-pulse rounded-xl bg-white/10" />
      ))}
    </div>
  );
}
