"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { BackButton } from "@/components/layout/BackButton";
import { OtpInput } from "@/components/join/OtpInput";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/TextInput";
import { Skeleton } from "@/components/ui/Skeleton";
import { getRoom, addPlayer } from "@/lib/rooms";
import { isFirebaseConfigured } from "@/lib/firebase";
import { sportLabel, type Room } from "@/lib/types";
import { useToast } from "@/hooks/useToast";
import { useAuth } from "@/hooks/useAuth";
import { GuestUpgradeBanner } from "@/components/ui/GuestUpgradeBanner";

type Phase = "code" | "preview" | "name";

export function JoinRoomFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { user, profile, guestName } = useAuth();
  const [code, setCode] = useState(searchParams?.get("code") ?? "");
  const [shake, setShake] = useState(false);
  const [validating, setValidating] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [room, setRoom] = useState<Room | null>(null);
  const [phase, setPhase] = useState<Phase>("code");
  const [playerName, setPlayerName] = useState("");
  const [nameError, setNameError] = useState("");
  const [loading, setLoading] = useState(false);
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    const defaultName = profile?.name ?? guestName ?? "";
    if (defaultName && !playerName) setPlayerName(defaultName);
  }, [profile, guestName, playerName]);

  useEffect(() => {
    if (code.length !== 6) {
      setNotFound(false);
      setRoom(null);
      if (phase === "preview") setPhase("code");
      return;
    }

    const validate = async () => {
      if (!isFirebaseConfigured()) {
        setConfigError(
          "Firebase is not set up yet. Add your keys to .env.local to join rooms."
        );
        return;
      }
      setConfigError("");
      setValidating(true);
      setNotFound(false);
      try {
        const data = await getRoom(code);
        if (!data || data.status === "ended") {
          setNotFound(true);
          setShake(true);
          setRoom(null);
          setTimeout(() => setShake(false), 500);
        } else {
          setRoom(data);
          setPhase("preview");
        }
      } catch {
        setNotFound(true);
        setShake(true);
        setTimeout(() => setShake(false), 500);
      } finally {
        setValidating(false);
      }
    };

    validate();
  }, [code]);

  const confirmJoin = () => {
    setPhase("name");
  };

  const enterCourt = async () => {
    if (!playerName.trim()) {
      setNameError("Please enter your name");
      return;
    }
    setNameError("");
    setLoading(true);
    try {
      await addPlayer(code, playerName.trim(), user?.uid);
      showToast("Joined match!", "success");
      router.push(`/match/${code}`);
    } catch {
      setConfigError("Could not join room. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell maxWidth="max-w-2xl" className="page-enter">
      <header className="mb-8 flex w-full items-center gap-4">
        <BackButton href="/" />
        <h1 className="text-xl font-bold">Join Match</h1>
      </header>

      <GuestUpgradeBanner />

      {configError && (
        <p className="mb-4 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {configError}
        </p>
      )}

      {phase === "code" && (
        <section className="animate-slide-in">
          <OtpInput value={code} onChange={setCode} shake={shake} />
          {validating && (
            <ul className="mt-8 space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-12 w-3/4 mx-auto" />
            </ul>
          )}
          {notFound && (
            <p className="mt-4 text-center text-sm text-red-400">
              Room not found
            </p>
          )}
        </section>
      )}

      {phase === "preview" && room && (
        <section className="animate-slide-in rounded-2xl bg-card p-6 text-center">
          <p className="text-sm text-muted">Sport</p>
          <p className="mb-4 text-xl font-bold capitalize">
            {sportLabel(room.sport)}
          </p>
          <p className="text-sm text-muted">Host</p>
          <p className="mb-4 text-lg font-semibold">{room.hostName}</p>
          <p className="text-sm text-muted">Players</p>
          <p className="mb-6 text-lg font-semibold">
            {room.players?.length ?? 0} joined
          </p>
          <Button fullWidth onClick={confirmJoin}>
            Join Match
          </Button>
        </section>
      )}

      {phase === "name" && (
        <section className="animate-slide-in rounded-2xl bg-card p-6">
          <h2 className="mb-4 text-center text-lg font-semibold">
            Your name
          </h2>
          <TextInput
            placeholder="Your name"
            value={playerName}
            onChange={(e) => {
              setPlayerName(e.target.value);
              setNameError("");
            }}
            error={nameError}
            valid={playerName.trim().length > 0}
            autoFocus
          />
          <Button
            className="mt-6"
            fullWidth
            onClick={enterCourt}
            disabled={loading}
          >
            {loading ? "Joining..." : "Enter Court"}
          </Button>
        </section>
      )}
    </PageShell>
  );
}
