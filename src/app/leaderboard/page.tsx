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
  sport: string; // favorite sport
  eloRating: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  lastMatchPlayedAt: number;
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
  const officialName = officialNamesMap[`${sportKey}-${courtKey}`];
  if (officialName) return officialName;

  const counts: Record<string, number> = {};
  rawNames.forEach((name) => {
    const trimmed = name.trim();
    counts[trimmed] = (counts[trimmed] || 0) + 1;
  });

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
  const [allEntries, setAllEntries] = useState<PlayerRow[]>([]);
  const [courts, setCourts] = useState<CourtRow[]>([]);
  const [cityFilter, setCityFilter] = useState("all");
  const [sportFilter, setSportFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);

  // Pagination limits
  const [playersLimit, setPlayersLimit] = useState(10);
  const [activeLimit, setActiveLimit] = useState(10);

  // Fetch all leaderboard entries once
  const fetchLeaderboardData = async () => {
    if (!isFirebaseConfigured()) return;
    setLoading(true);
    try {
      const snap = await get(ref(db, "leaderboard"));
      if (!snap.exists()) {
        setAllEntries([]);
        setError(null);
        return;
      }

      const data = snap.val() as Record<string, any>;
      const list: PlayerRow[] = Object.entries(data)
        .map(([uid, p]) => {
          const matchesPlayed = Number(p.matchesPlayed || 0);
          const wins = Number(p.wins || 0);
          const losses = Number(p.losses || 0);
          return {
            uid,
            name: p.name || "",
            city: p.city || "",
            sport: p.sport || "",
            eloRating: typeof p.eloRating === "number" ? p.eloRating : 1000,
            matchesPlayed,
            wins,
            losses,
            winRate: typeof p.winRate === "number" ? p.winRate : 0,
            lastMatchPlayedAt: Number(p.lastMatchPlayedAt || 0),
          };
        })
        // Data quality fixes: Exclude broken records
        .filter((p) => {
          const isValid =
            p.uid &&
            p.name &&
            p.name !== "Anonymous" &&
            p.name.trim() !== "";
          if (!isValid && process.env.NODE_ENV === "development") {
            console.warn("Skipping broken leaderboard entry:", p);
          }
          return isValid;
        });

      // Filter duplicates by UID
      const seen = new Set<string>();
      const uniqueList = list.filter((p) => {
        if (seen.has(p.uid)) {
          if (process.env.NODE_ENV === "development") {
            console.warn("Skipping duplicate leaderboard entry for UID:", p.uid);
          }
          return false;
        }
        seen.add(p.uid);
        return true;
      });

      setAllEntries(uniqueList);
      setError(null);
    } catch (err) {
      console.error("Leaderboard fetch error:", err);
      setAllEntries([]);
      setError("Failed to load leaderboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboardData();
  }, []);

  // Fetch courts dynamically when courts tab is active
  const fetchTopCourts = async () => {
    if (!isFirebaseConfigured()) return;

    setLoading(true);

    try {
      const [snap, suggestionsSnap] = await Promise.all([
        get(ref(db, "matches")),
        get(ref(db, "courtSuggestions")),
      ]);

      if (!snap.exists()) {
        setCourts([]);
        return;
      }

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
    if (tab === "courts") {
      fetchTopCourts();
    }
  }, [tab]);

  // Derived memoized values
  // 1. Global top players for rank calculation (matchesPlayed >= 5)
  const globalTopPlayers = useMemo(() => {
    const eligible = allEntries.filter((p) => p.matchesPlayed >= 5);
    return eligible.sort((a, b) => {
      if (b.eloRating !== a.eloRating) return b.eloRating - a.eloRating;
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      return b.matchesPlayed - a.matchesPlayed;
    });
  }, [allEntries]);

  // 2. Global most active players for rank calculation (matchesPlayed >= 3)
  const globalMostActive = useMemo(() => {
    const eligible = allEntries.filter((p) => p.matchesPlayed >= 3);
    return eligible.sort((a, b) => {
      if (b.matchesPlayed !== a.matchesPlayed) {
        return b.matchesPlayed - a.matchesPlayed;
      }
      if (b.lastMatchPlayedAt !== a.lastMatchPlayedAt) {
        return b.lastMatchPlayedAt - a.lastMatchPlayedAt;
      }
      return b.winRate - a.winRate;
    });
  }, [allEntries]);

  // 3. User stats in allEntries for the rank card
  const myStats = useMemo(() => {
    if (!user?.uid) return null;
    return allEntries.find((p) => p.uid === user.uid) || null;
  }, [allEntries, user?.uid]);

  // 4. Dynamic Personal Rank and Eligibility status based on active tab
  const personalRankData = useMemo(() => {
    if (!user?.uid) {
      return { eligible: false, text: "Not Logged In", subtext: "" };
    }
    const matchesPlayed = myStats?.matchesPlayed ?? 0;
    if (tab === "players") {
      const isEligible = matchesPlayed >= 5;
      if (isEligible) {
        const idx = globalTopPlayers.findIndex((p) => p.uid === user.uid);
        return {
          eligible: true,
          text: idx !== -1 ? `#${idx + 1}` : "Not Ranked",
          subtext: "",
        };
      } else {
        return {
          eligible: false,
          text: "Not Eligible Yet",
          subtext: `${matchesPlayed} / 5 matches completed`,
        };
      }
    } else if (tab === "active") {
      const isEligible = matchesPlayed >= 3;
      if (isEligible) {
        const idx = globalMostActive.findIndex((p) => p.uid === user.uid);
        return {
          eligible: true,
          text: idx !== -1 ? `#${idx + 1}` : "Not Ranked",
          subtext: "",
        };
      } else {
        return {
          eligible: false,
          text: "Not Eligible Yet",
          subtext: `${matchesPlayed} / 3 matches completed`,
        };
      }
    }
    return { eligible: false, text: "", subtext: "" };
  }, [tab, user?.uid, myStats, globalTopPlayers, globalMostActive]);

  // 5. Top Players Filtered & Sorted (matchesPlayed >= 5)
  const filteredPlayersList = useMemo(() => {
    const eligible = allEntries.filter((p) => p.matchesPlayed >= 5);
    const sorted = eligible.sort((a, b) => {
      if (b.eloRating !== a.eloRating) return b.eloRating - a.eloRating;
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      return b.matchesPlayed - a.matchesPlayed;
    });
    return sorted.filter((p) => {
      const cityMatches =
        cityFilter === "all" ||
        normalizeKey(p.city) === normalizeKey(cityFilter);
      const sportMatches =
        sportFilter === "all" ||
        normalizeKey(p.sport) === normalizeKey(sportFilter);
      return cityMatches && sportMatches;
    });
  }, [allEntries, cityFilter, sportFilter]);

  const visiblePlayers = useMemo(() => {
    return filteredPlayersList.slice(0, playersLimit);
  }, [filteredPlayersList, playersLimit]);

  const showPlayersViewMore = filteredPlayersList.length > playersLimit;

  // 6. Most Active Filtered & Sorted (matchesPlayed >= 3)
  const filteredActiveList = useMemo(() => {
    const eligible = allEntries.filter((p) => p.matchesPlayed >= 3);
    const sorted = eligible.sort((a, b) => {
      if (b.matchesPlayed !== a.matchesPlayed) {
        return b.matchesPlayed - a.matchesPlayed;
      }
      if (b.lastMatchPlayedAt !== a.lastMatchPlayedAt) {
        return b.lastMatchPlayedAt - a.lastMatchPlayedAt;
      }
      return b.winRate - a.winRate;
    });
    return sorted.filter((p) => {
      const cityMatches =
        cityFilter === "all" ||
        normalizeKey(p.city) === normalizeKey(cityFilter);
      const sportMatches =
        sportFilter === "all" ||
        normalizeKey(p.sport) === normalizeKey(sportFilter);
      return cityMatches && sportMatches;
    });
  }, [allEntries, cityFilter, sportFilter]);

  const visibleActive = useMemo(() => {
    return filteredActiveList.slice(0, activeLimit);
  }, [filteredActiveList, activeLimit]);

  const showActiveViewMore = filteredActiveList.length > activeLimit;

  // 7. Courts Filtered
  const filteredCourts = useMemo(() => {
    return courts.filter((c) => {
      const cityMatches =
        cityFilter === "all" ||
        normalizeKey(c.city) === normalizeKey(cityFilter);
      const sportMatches =
        sportFilter === "all" ||
        c.sports.some((sport) => normalizeKey(sport) === normalizeKey(sportFilter));
      return cityMatches && sportMatches;
    });
  }, [courts, cityFilter, sportFilter]);

  // 8. City Options derived from active list or courts
  const cityOptions = useMemo(() => {
    const values =
      tab === "players"
        ? allEntries.filter((p) => p.matchesPlayed >= 5).map((p) => p.city)
        : tab === "active"
          ? allEntries.filter((p) => p.matchesPlayed >= 3).map((p) => p.city)
          : courts.map((c) => c.city);
    const formatted = values
      .map((v) => formatCityDisplayName(v))
      .filter((v): v is string => Boolean(v && v !== "—"));
    return Array.from(new Set(formatted)).sort();
  }, [allEntries, courts, tab]);

  const sportOptions = useMemo(() => {
    return SPORTS.map((s) => s.label);
  }, []);

  const resetFilters = (nextTab: Tab) => {
    setTab(nextTab);
    setCityFilter("all");
    setSportFilter("all");
    setPlayersLimit(10);
    setActiveLimit(10);
  };

  return (
    <div className="page-enter mx-auto max-w-[1600px] px-4 py-6">
      <BackButton href="/dashboard" label="Dashboard" />
      <h1 className="mb-4 text-2xl font-bold text-white">Leaderboard</h1>

      {/* Tabs */}
      <div className="mb-6 flex space-x-4">
        <button
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            tab === "players" ? "bg-accent text-navy" : "bg-card text-white hover:bg-white/5"
          }`}
          onClick={() => resetFilters("players")}
        >
          Top Players
        </button>
        <button
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            tab === "active" ? "bg-accent text-navy" : "bg-card text-white hover:bg-white/5"
          }`}
          onClick={() => resetFilters("active")}
        >
          Most Active
        </button>
        <button
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            tab === "courts" ? "bg-accent text-navy" : "bg-card text-white hover:bg-white/5"
          }`}
          onClick={() => resetFilters("courts")}
        >
          Top Courts
        </button>
      </div>

      {/* Filters */}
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
            fetchLeaderboardData();
            if (tab === "courts") fetchTopCourts();
          }}
          showHomeLink={false}
          icon="🏆"
        />
      )}

      {/* Personal Rank Card (dynamic rank based on the selected tab) */}
      {user && tab !== "courts" && !loading && !error && (
        <div className="mb-6 rounded-3xl border border-white/5 bg-card/60 p-5 shadow-lg backdrop-blur-md">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#00FF87]">Your Rank</span>
              <h2 className="font-heading text-3xl font-bold text-white mt-1">
                {personalRankData.text}
              </h2>
              {personalRankData.subtext && (
                <p className="text-xs text-muted mt-1">{personalRankData.subtext}</p>
              )}
            </div>
            {personalRankData.eligible && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:flex items-center gap-6 text-sm">
                {tab === "players" ? (
                  <>
                    <div>
                      <p className="text-muted">ELO</p>
                      <p className="font-semibold text-white mt-0.5">{myStats?.eloRating ?? 1000}</p>
                    </div>
                    <div>
                      <p className="text-muted">W/L</p>
                      <p className="font-semibold text-white mt-0.5">
                        {myStats ? `${myStats.wins}/${myStats.losses}` : "0/0"}
                      </p>
                    </div>
                  </>
                ) : (
                  <div>
                    <p className="text-muted">Matches Played</p>
                    <p className="font-semibold text-white mt-0.5">{myStats?.matchesPlayed ?? 0}</p>
                  </div>
                )}
                <div>
                  <p className="text-muted">Win Rate</p>
                  <p className="font-semibold text-white mt-0.5">{myStats?.winRate ?? 0}%</p>
                </div>
                <div>
                  <p className="text-muted">Favorite Sport</p>
                  <p className="font-semibold text-white mt-0.5">
                    {myStats?.sport ? sportLabel(myStats.sport as any) || myStats.sport : "—"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Top Players Tab content (original table layout preserved) */}
      {tab === "players" && !loading && !error && (
        filteredPlayersList.length === 0 ? (
          <EmptyState message="No players found with 5+ matches." />
        ) : (
          <div className="space-y-4">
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
                {visiblePlayers.map((p, idx) => (
                  <tr key={p.uid} className={`leaderboard-row ${p.uid === user?.uid ? "current-user-row" : ""}`}>
                    <td className="p-2">{rankLabel(idx + 1)}</td>
                    <td className="p-2 text-white font-semibold">{p.name}</td>
                    <td className="p-2 text-white">{p.city ? formatCityDisplayName(p.city) : "—"}</td>
                    <td className="p-2 text-white">
                      {p.sport ? sportLabel(p.sport as any) || p.sport : "—"}
                    </td>
                    <td className="p-2 font-bold text-green-400">{p.eloRating}</td>
                    <td className="p-2 text-white">{p.wins}/{p.losses}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {showPlayersViewMore && (
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => setPlayersLimit((prev) => prev + 10)}
                  className="rounded-xl border border-[#00FF87]/25 bg-card hover:bg-white/5 px-6 py-2.5 text-sm font-semibold text-[#00FF87] transition-all"
                >
                  View More
                </button>
              </div>
            )}
          </div>
        )
      )}

      {/* Most Active Tab content (original table layout preserved) */}
      {tab === "active" && !loading && !error && (
        filteredActiveList.length === 0 ? (
          <EmptyState message="No active players found with 3+ matches." />
        ) : (
          <div className="space-y-4">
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
                {visibleActive.map((p, idx) => (
                  <tr key={p.uid} className={`leaderboard-row ${p.uid === user?.uid ? "current-user-row" : ""}`}>
                    <td className="p-2">{rankLabel(idx + 1)}</td>
                    <td className="p-2 text-white font-semibold">{p.name}</td>
                    <td className="p-2 text-white">{p.city ? formatCityDisplayName(p.city) : "—"}</td>
                    <td className="p-2 text-white">{p.matchesPlayed}</td>
                    <td className="p-2 text-white">{p.winRate}%</td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {showActiveViewMore && (
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => setActiveLimit((prev) => prev + 10)}
                  className="rounded-xl border border-[#00FF87]/25 bg-card hover:bg-white/5 px-6 py-2.5 text-sm font-semibold text-[#00FF87] transition-all"
                >
                  View More
                </button>
              </div>
            )}
          </div>
        )
      )}

      {/* Top Courts Tab content */}
      {tab === "courts" && !loading && !error && (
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
                  <td className="p-2 text-white font-semibold">{c.court}</td>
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
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-card shadow-lg">
      <table className="w-full table-auto border-collapse">{children}</table>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-card p-10 text-center shadow-lg">
      <p className="text-lg text-muted">{message}</p>
    </div>
  );
}

function LoadingTable() {
  return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-card p-4 shadow-lg">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="h-10 animate-pulse rounded-xl bg-white/10" />
      ))}
    </div>
  );
}
