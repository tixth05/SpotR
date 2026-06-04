"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { BackButton } from "@/components/layout/BackButton";
import { StepIndicator } from "@/components/create/StepIndicator";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/TextInput";
import { CREATE_SPORTS, type Sport, sportLabel } from "@/lib/types";
import { COURTS_BY_SPORT_AND_CITY } from "@/lib/courts";
import {
  createRoom,
  createUniqueRoomCode,
  startMatch,
} from "@/lib/rooms";
import { isFirebaseConfigured, database } from "@/lib/firebase";
import { ref, get, runTransaction } from "firebase/database";
import { openWhatsAppShare, joinRoomMessage } from "@/lib/whatsapp";
import { useToast } from "@/hooks/useToast";
import { useAuth } from "@/hooks/useAuth";

// Utility to normalize generic keys (city, sport)
const normalizeKey = (str: string) =>
  str.toLowerCase().replace(/[^a-z0-9]/g, '');

// Utility to normalize court name and provide display name
const normalizeCourt = (name: string) => {
  const trimmed = name.trim();
  const key = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const displayName = trimmed
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  return { key, displayName };
};
import { getUserProfile } from "@/lib/users";

const VENUE_KEYWORDS = [
  'court', 'courts', 'arena', 'arenas',
  'turf', 'ground', 'grounds', 'club',
  'academy', 'complex', 'stadium', 'centre',
  'center', 'hall', 'park', 'sports',
  'indoor', 'outdoor', 'facility', 'zone',
  'field', 'pitch'
];

function stripVenueKeywords(name: string): string {
  let result = name
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  VENUE_KEYWORDS.forEach((keyword) => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    result = result.replace(regex, '');
  });

  return result
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function isSameCourt(a: string, b: string): boolean {
  const normA = a.toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '');
  const normB = b.toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '');

  if (normA === normB) return true;

  const strippedA = stripVenueKeywords(a);
  const strippedB = stripVenueKeywords(b);

  if (strippedA === strippedB && strippedA.length >= 3) return true;

  if (strippedA.length >= 4 && strippedB.length >= 4) {
    if (strippedA.includes(strippedB) || strippedB.includes(strippedA)) {
      return true;
    }
  }

  return false;
}

const saveCourt = async (city: string, sport: string, courtName: string) => {
  if (!courtName || courtName.trim().length < 2) return;

  const { key, displayName } = normalizeCourt(courtName);
  if (!key || key.length < 2) return;

  const cityKey = normalizeKey(city);
  const sportKey = normalizeKey(sport);

  const courtRef = ref(database, `courtSuggestions/${cityKey}/${sportKey}/${key}`);
  await runTransaction(courtRef, (current) => {
    if (current === null) {
      return {
        name: displayName,
        count: 1,
        city,
        sport,
        lastUsed: Date.now(),
      };
    }
    return {
      ...current,
      count: current.count + 1,
      lastUsed: Date.now(),
    };
  });
};

type Step = 1 | 2 | 3;




export function CreateRoomFlow() {
  const [city, setCity] = useState("");
  const router = useRouter();
  const { showToast } = useToast();
  const { user, profile, isGuest, loading: authLoading } = useAuth();
  const [step, setStep] = useState<Step>(1);
  const [sport, setSport] = useState<Sport | null>(null);
  const [name, setName] = useState("");
  const [courtName, setCourtName] = useState("");
  const [courtSearch, setCourtSearch] = useState("");
  const [showCourtOptions, setShowCourtOptions] = useState(false);
  
  const [nameError, setNameError] = useState("");
  const [courtNameError, setCourtNameError] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");
  const [fuzzyMatch, setFuzzyMatch] = useState<string | null>(null);

  // State for court suggestions
  const [courtSuggestions, setCourtSuggestions] = useState<string[]>([]);
  const [courtLoading, setCourtLoading] = useState(false);

// Load suggestions from Firebase
const loadSuggestions = async () => {
  if (!city || !sport) return;
  setCourtLoading(true);
  try {
    const cityKey = normalizeKey(city);
    const sportKey = normalizeKey(sportLabel(sport));
    const snap = await get(ref(database, `courtSuggestions/${cityKey}/${sportKey}`));
    if (snap.exists()) {
      const data = snap.val() as Record<string, { name: string; count: number; lastUsed: number }>;
      const sorted = Object.values(data)
        .sort((a, b) => b.count - a.count)
        .slice(0, 7)
        .map(item => item.name);
      setCourtSuggestions(sorted);
    } else {
      setCourtSuggestions([]);
    }
  } catch (e) {
    console.error(e);
    setCourtSuggestions([]);
  } finally {
    setCourtLoading(false);
  }
};
const checkFuzzyMatch = (input: string) => {
  if (!input || input.length < 3) {
    setFuzzyMatch(null);
    return;
  }

  const match = courtSuggestions.find(s =>
    isSameCourt(input, s) &&
    s.toLowerCase().trim() !== input.toLowerCase().trim()
  );

  setFuzzyMatch(match || null);
};

  // Effect to fetch suggestions when search changes
  useEffect(() => {
  if (step === 2 && city && sport) {
    loadSuggestions();
  }
}, [step, city, sport]);

  useEffect(() => {
    if (authLoading) return;
    if (isGuest) {
      router.replace("/login");
      return;
    }
    if (!user) {
      router.replace("/login");
      return;
    }
    if (profile?.name && !name) {
      setName(profile.name);
    }
  }, [authLoading, isGuest, user, profile, name, router]);

  // Set city from user profile if available
  useEffect(() => {
    if (profile?.city) {
      setCity(profile.city);
    }
  }, [profile]);

  const selectSport = (s: Sport) => {
    setSport(s);
    setTimeout(() => setStep(2), 200);
  };

  const submitName = async () => {
    if (!name.trim()) {
      setNameError("Please enter your name");
      return;
    }
    if (!courtSearch.trim() && !courtName.trim()) {
      setCourtNameError("Please enter the court name");
      return;
    }
    setNameError("");
    setCourtNameError("");
    if (!sport || !user) return;

    if (!isFirebaseConfigured()) {
      setFirebaseError(
        "Firebase is not set up yet. Add your keys to .env.local to create rooms."
      );
      return;
    }

    setLoading(true);
    setFirebaseError("");
    const finalCourtName = courtName || courtSearch;
    try {
      const roomCode = await createUniqueRoomCode();
      await createRoom(roomCode, sport, name.trim(), user.uid, finalCourtName.trim());
      await saveCourt(city, sportLabel(sport), finalCourtName.trim());
      setCode(roomCode);
      setStep(3);
      showToast("Room created!", "success");
    } catch {
      setFirebaseError("Could not create room. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Filtered suggestions for dropdown
  const filteredCourts = courtSuggestions.filter((court) =>
    court.toLowerCase().includes(courtSearch.trim().toLowerCase())
  );

  const selectCourt = (court: string) => {
    setCourtNameError("");
    setShowCourtOptions(false);
    setCourtName(court);
    setCourtSearch(court);
  };

  const shareWhatsApp = () => {
    openWhatsAppShare(joinRoomMessage(code));
  };

  const enterCourt = async () => {
    if (!code) return;
    setLoading(true);
    try {
      await startMatch(code);
      router.push(`/match/${code}`);
    } catch {
      setFirebaseError("Could not start match. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell maxWidth="max-w-2xl" className="page-enter">
      <header className="mb-8 flex w-full items-center gap-4">
        <BackButton href="/" />
        <h1 className="text-xl font-bold">Create Match</h1>
      </header>

      <article className="w-full rounded-2xl bg-card p-6 shadow-xl">
        <StepIndicator step={step} />

        {firebaseError && (
          <p className="mb-4 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {firebaseError}
          </p>
        )}

        {step === 1 && (
          <section className="animate-slide-in">
            <h2 className="mb-4 text-center text-lg font-semibold">
              Choose sport
            </h2>
            <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4">
              {CREATE_SPORTS.map((s) => {
                const active = sport === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectSport(s.id)}
                    className={`relative rounded-2xl border-2 bg-navy/40 p-5 text-left transition-all duration-200 active:scale-95 ${
                      active
                        ? "border-accent ring-2 ring-accent/20 animate-card-select"
                        : "border-white/10 hover:border-white/20"
                    }`}
                  >
                    {active && (
                      <span className="absolute right-3 top-3 text-accent">
                        ✓
                      </span>
                    )}
                    <span className="mb-2 block text-3xl">{s.emoji}</span>
                    <span className="font-semibold text-white">{s.label}</span>
                  </button>
                );
              })}
            </ul>
          </section>
        )}

        {step === 2 && (
          <section className="animate-slide-in">
            <h2 className="mb-4 text-center text-lg font-semibold">
              Enter match details
            </h2>
            <span className="mb-1.5 block text-sm text-muted">Your name</span>
            <TextInput
              placeholder="Your name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameError("");
              }}
              error={nameError}
              autoFocus
            />
            <span className="mb-1.5 mt-4 block text-sm text-muted">
              Court name
            </span>
              <div className="relative">
              <input
                className={`w-full rounded-2xl border bg-navy/50 px-4 py-3 text-white outline-none transition-all duration-200 placeholder:text-muted focus:ring-2 ${courtNameError ? "border-red-500 focus:ring-red-500/30" : "border-white/10 focus:ring-accent/30"}`}
                placeholder="Search or enter court name"
                value={courtSearch}
                onFocus={() => setShowCourtOptions(true)}
                onChange={(e) => {
                  setCourtSearch(e.target.value);
                  setCourtName("");
                  setCourtNameError("");
                  setShowCourtOptions(true);
                  checkFuzzyMatch(e.target.value);
                }}
                required
              />
              {showCourtOptions && filteredCourts.length > 0 && (
                <ul className="absolute z-20 mt-2 max-h-56 w-full overflow-y-auto rounded-2xl border border-white/10 bg-card p-2 shadow-xl">
                  {filteredCourts.map((court) => (
                    <li key={court}>
                      <button
                        type="button"
                        className="w-full rounded-xl px-3 py-2 text-left text-sm text-white hover:bg-white/5"
                        onClick={() => selectCourt(court)}
                      >
                        {court}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {courtNameError ? (
                <p className="mt-1.5 text-sm text-red-400">{courtNameError}</p>
              ) : null}
              {fuzzyMatch && (
                <div className="mt-2 flex items-center justify-between rounded-md bg-[#00FF87]/10 p-2 border border-[#00FF87]/30 text-sm text-muted">
                  <span>
                    Did you mean <strong className="text-white">{fuzzyMatch}</strong>?
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCourtName(fuzzyMatch);
                        setCourtSearch(fuzzyMatch);
                        setFuzzyMatch(null);
                        setShowCourtOptions(false);
                      }}
                      className="px-2 py-1 bg-[#00FF87] text-black rounded"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setFuzzyMatch(null)}
                      className="text-accent underline"
                    >
                      No
                    </button>
                  </div>
                </div>
              )}
            </div>
            <Button
              className="mt-6"
              fullWidth
              onClick={submitName}
              disabled={loading}
            >
              {loading ? "Creating..." : "Continue"}
            </Button>
          </section>
        )}

        {step === 3 && (
          <section className="animate-slide-in text-center">
            <h2 className="mb-2 text-lg font-semibold text-muted">
              Room created
            </h2>
            <p className="font-mono text-6xl font-bold text-accent tracking-widest">
              {code}
            </p>
            <Button
              variant="secondary"
              className="mt-6"
              fullWidth
              onClick={shareWhatsApp}
            >
              Share with players
            </Button>
            <Button
              className="mt-3"
              fullWidth
              onClick={enterCourt}
              disabled={loading}
            >
              I&apos;m ready
            </Button>
          </section>
        )}
      </article>
    </PageShell>
  );
}
