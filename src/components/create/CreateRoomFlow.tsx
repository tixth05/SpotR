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
import { isFirebaseConfigured } from "@/lib/firebase";
import { openWhatsAppShare, joinRoomMessage } from "@/lib/whatsapp";
import { useToast } from "@/hooks/useToast";
import { useAuth } from "@/hooks/useAuth";
import { getUserProfile } from "@/lib/users";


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
  const [manualCourt, setManualCourt] = useState(false);
  const [nameError, setNameError] = useState("");
  const [courtNameError, setCourtNameError] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");

  // State for court suggestions
  const [courtSuggestions, setCourtSuggestions] = useState<string[]>([]);
  const [courtLoading, setCourtLoading] = useState(false);

  // Fetch suggestions from hardcoded data
  const fetchCourtSuggestions = async (query: string) => {
    if (!city || !sport) return;
    setCourtLoading(true);
    try {
      const sportLabelStr = sportLabel(sport);
      const courts = COURTS_BY_SPORT_AND_CITY[city]?.[sportLabelStr] ?? [];
      setCourtSuggestions(courts.slice(0, 10));
    } catch (e) {
      console.error(e);
    } finally {
      setCourtLoading(false);
    }
  };

  // Effect to fetch suggestions when search changes
  useEffect(() => {
    if (courtSearch.trim()) {
      fetchCourtSuggestions(courtSearch.trim());
    } else {
      setCourtSuggestions([]);
    }
  }, [courtSearch, sport, city]);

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
    if (!courtName.trim()) {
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
    try {
      const roomCode = await createUniqueRoomCode();
      await createRoom(roomCode, sport, name.trim(), user.uid, courtName.trim());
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
    if (court === "Other (enter manually)") {
      setManualCourt(true);
      setCourtName("");
      setCourtSearch(court);
      return;
    }
    setManualCourt(false);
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
    <PageShell maxWidth="max-w-2xl">
      <header className="mb-8 flex w-full items-center gap-4">
        <BackButton href="/dashboard" />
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
                        ? "border-accent ring-2 ring-accent/20"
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
            {manualCourt ? (
              <>
                <TextInput
                  placeholder="e.g. YMCA Court 1, Kankaria Sports Complex"
                  value={courtName}
                  onChange={(e) => {
                    setCourtName(e.target.value);
                    setCourtNameError("");
                  }}
                  error={courtNameError}
                  maxLength={40}
                  required
                />
                <button
                  type="button"
                  className="mt-2 text-xs text-accent underline"
                  onClick={() => {
                    setManualCourt(false);
                    setCourtName("");
                    setCourtSearch("");
                    setShowCourtOptions(true);
                  }}
                >
                  Choose from list
                </button>
              </>
            ) : (
              <div className="relative">
                <input
                  className={`w-full rounded-2xl border bg-navy/50 px-4 py-3 text-white outline-none transition-all duration-200 placeholder:text-muted focus:ring-2 ${
                    courtNameError
                      ? "border-red-500 focus:ring-red-500/30"
                      : "border-white/10 focus:ring-accent/30"
                  }`}
                  placeholder="Search court name"
                  value={courtSearch}
                  onFocus={() => setShowCourtOptions(true)}
                  onChange={(e) => {
                    setCourtSearch(e.target.value);
                    setCourtName("");
                    setCourtNameError("");
                    setShowCourtOptions(true);
                  }}
                  required
                />
                {showCourtOptions && (
                  <ul className="absolute z-20 mt-2 max-h-56 w-full overflow-y-auto rounded-2xl border border-white/10 bg-card p-2 shadow-xl">
                    {(filteredCourts.length > 0
                      ? [...filteredCourts, "Other (enter manually)"]
                      : ["Other (enter manually)"]
                    ).map((court) => (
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
                  <p className="mt-1.5 text-sm text-red-400">
                    {courtNameError}
                  </p>
                ) : null}
              </div>
            )}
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
