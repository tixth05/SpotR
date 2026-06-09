"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { get, ref } from "firebase/database";
import { database as db, isFirebaseConfigured } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import BackButton from "@/components/ui/BackButton";
import { SPORTS, sportLabel } from "@/lib/types";
import { ErrorState } from "@/components/ui/ErrorState";
import {
  getNormalizedCourtKey,
  normalizeCourt,
  formatCityDisplayName,
  normalizeKey,
} from "@/lib/courtUtils";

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

function chooseCanonicalName(
  sportKey: string,
  courtKey: string,
  rawNames: string[],
  officialNamesMap: Record<string, string>
): string {
  // Priority 1: Official name from database (suggestions)
  const officialName = officialNamesMap[`${sportKey}-${courtKey}`];
  if (officialName) return officialName;

  // Count frequencies
  const counts: Record<string, number> = {};
  rawNames.forEach((name) => {
    const trimmed = name.trim();
    counts[trimmed] = (counts[trimmed] || 0) + 1;
  });

  // Find the most common name(s)
  let maxCount = 0;
  let candidates: string[] = [];
  Object.entries(counts).forEach(([name, count]) => {
    if (count > maxCount) {
      maxCount = count;
      candidates = [name];
    } else if (count === maxCount) {
      candidates.push(name);
    }
  });

  if (candidates.length === 1) {
    return candidates[0];
  }

  // Priority 3: First mixed-case or properly formatted name encountered among the candidates or rawNames
  const isTitleCaseOrMixed = (s: string) => {
    const cleaned = s.trim();
    if (cleaned.length === 0) return false;
    const hasLower = /[a-z]/.test(cleaned);
    const hasUpper = /[A-Z]/.test(cleaned);
    return hasLower && hasUpper;
  };

  for (const name of candidates) {
    if (isTitleCaseOrMixed(name)) {
      return name;
    }
  }

  for (const name of rawNames) {
    if (isTitleCaseOrMixed(name)) {
      return name;
    }
  }

  // Fallback: Title case formatting (similar to normalizeCourt)
  return normalizeCourt(candidates[0] || "").displayName;
}

function chooseCanonicalCity(cities: string[]): string {
  const validCities = cities
    .map(c => c ? c.trim() : "")
    .filter(c => {
      const norm = normalizeKey(c);
      return norm && norm !== "" && norm !== "—" && norm !== "unknown";
    });

  if (validCities.length === 0) return "—";

  const counts: Record<string, { count: number; original: string }> = {};
  validCities.forEach((city) => {
    const key = normalizeKey(city);
    if (!counts[key]) {
      counts[key] = { count: 0, original: city };
    }
    counts[key].count += 1;
  });

  const sorted = Object.values(counts).sort((a, b) => b.count - a.count);
  return formatCityDisplayName(sorted[0].original);
}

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
            city: userData.city ? formatCityDisplayName(userData.city) : "—",
          };
        } catch {
          return { ...p, name: "Anonymous", city: "—" };
        }
      })
    );
    return enriched;
  };

  const fetchTopPlayers = async () => {
    if (!isFirebaseConfigured()) return;
    setLoading(true);
    try {
    // fetchTopPlayers now reads from leaderboard instead of users
  const snap = await get(ref(db, "leaderboard"));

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
            city: p.city ? formatCityDisplayName(p.city) : "—",
            sport: p.sport ? sportLabel(p.sport as any) || p.sport : "—",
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
      // Fetch both matches and suggestions to resolve official names
      const [snap, suggestionsSnap] = await Promise.all([
        get(ref(db, "matches")),
        get(ref(db, "courtSuggestions")),
      ]);

      if (!snap.exists()) {
        setCourts([]);
        return;
      }

      // Build official names lookup map (sportKey-courtKey -> name)
      const officialNamesMap: Record<string, string> = {};
      if (suggestionsSnap.exists()) {
        const citiesData = suggestionsSnap.val();
        Object.keys(citiesData).forEach((cityKey) => {
          const sportsData = citiesData[cityKey];
          Object.keys(sportsData).forEach((sportKey) => {
            const courtsData = sportsData[sportKey];
            Object.keys(courtsData).forEach((courtKey) => {
              const courtObj = courtsData[courtKey];
              if (courtObj && courtObj.name) {
                const lookupKey = `${sportKey}-${courtKey}`;
                officialNamesMap[lookupKey] = courtObj.name;
              }
            });
          });
        });
      }

      const all = snap.val() as Record<string, any>;
      const groups: Record<
        string,
        {
          courtKey: string;
          sportKey: string;
          sport: string;
          count: number;
          occurrences: string[];
          cities: string[];
        }
      > = {};

      Object.values(all).forEach((m) => {
        if (!m.courtName) return;

        const sportKey = normalizeKey(m.sport || "");
        const courtKey = m.normalizedCourtName || getNormalizedCourtKey(m.courtName);

        const groupKey = `${sportKey}-${courtKey}`;

        if (!groups[groupKey]) {
          groups[groupKey] = {
            courtKey,
            sportKey,
            sport: m.sport || "—",
            count: 0,
            occurrences: [],
            cities: [],
          };
        }

        groups[groupKey].count += 1;
        groups[groupKey].occurrences.push(m.courtName);
        if (m.city) {
          groups[groupKey].cities.push(m.city);
        }
      });

      const list = Object.entries(groups).map(([groupKey, g]) => {
        const resolvedCourt = chooseCanonicalName(
          g.sportKey,
          g.courtKey,
          g.occurrences,
          officialNamesMap
        );

        const resolvedCity = chooseCanonicalCity(g.cities);
        const canonicalSport = sportLabel(g.sport);

        return {
          key: groupKey,
          court: resolvedCourt,
          city: resolvedCity,
          sport: canonicalSport,
          sports: [g.sport],
          count: g.count,
        };
      });

      list.sort((a, b) => b.count - a.count);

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
    const formatted = values
      .map((v) => formatCityDisplayName(v))
      .filter((v) => v && v !== "—");
    return Array.from(new Set(formatted)).sort();
  }, [activePlayers, courts, players, tab]);

  // Sport filter: always use canonical SPORTS list, never derive from data
  const sportOptions = useMemo(() => {
    return SPORTS.map((s) => s.label);
  }, []);

  const filteredPlayers = players.filter((p) => {
    const cityMatches =
      cityFilter === "all" ||
      normalizeKey(p.city) === normalizeKey(cityFilter);
    const sportMatches =
      sportFilter === "all" ||
      normalizeKey(p.sport) === normalizeKey(sportFilter);
    return cityMatches && sportMatches;
  });

  const filteredActivePlayers = activePlayers.filter((p) => {
    const cityMatches =
      cityFilter === "all" ||
      normalizeKey(p.city) === normalizeKey(cityFilter);
    const sportMatches =
      sportFilter === "all" ||
      p.sports.some((sport) => normalizeKey(sport) === normalizeKey(sportFilter));
    return cityMatches && sportMatches;
  });

  const filteredCourts = courts.filter((c) => {
    const cityMatches =
      cityFilter === "all" ||
      normalizeKey(c.city) === normalizeKey(cityFilter);
    const sportMatches =
      sportFilter === "all" ||
      c.sports.some((sport) => normalizeKey(sport) === normalizeKey(sportFilter));
    return cityMatches && sportMatches;
  });

  const resetFilters = (nextTab: Tab) => {
    setTab(nextTab);
    setCityFilter("all");
    setSportFilter("all");
  };

  return (
    <div className="page-enter mx-auto max-w-[1600px] px-4 py-6">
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
      {error && !loading && (
        <ErrorState
          title="Couldn't Load Leaderboard"
          message="We had trouble fetching this data. Please try again."
          onRetry={() => {
            if (tab === "players") fetchTopPlayers();
            else if (tab === "active") fetchMostActive();
            else fetchTopCourts();
          }}
          showHomeLink={false}
          icon="🏆"
        />
      )}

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
