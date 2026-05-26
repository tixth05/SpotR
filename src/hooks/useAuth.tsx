"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signOut,
  type User,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { getUserProfile } from "@/lib/users";
import type { UserProfile } from "@/lib/types";

const GUEST_KEY = "pv_guest";
const GUEST_NAME_KEY = "pv_guest_name";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isGuest: boolean;
  guestName: string | null;
  isAuthenticated: boolean;
  signInGuest: (nickname: string) => void;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [guestName, setGuestName] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      return;
    }
    const p = await getUserProfile(user.uid);
    setProfile(p);
  }, [user]);

  useEffect(() => {
    const guest = localStorage.getItem(GUEST_KEY) === "true";
    const name = localStorage.getItem(GUEST_NAME_KEY);
    setIsGuest(guest);
    setGuestName(name);

    if (!isFirebaseConfigured()) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        localStorage.removeItem(GUEST_KEY);
        localStorage.removeItem(GUEST_NAME_KEY);
        setIsGuest(false);
        setGuestName(null);
        const p = await getUserProfile(u.uid);
        setProfile(p);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const signInGuest = (nickname: string) => {
    localStorage.setItem(GUEST_KEY, "true");
    localStorage.setItem(GUEST_NAME_KEY, nickname.trim());
    setIsGuest(true);
    setGuestName(nickname.trim());
  };

  const signOutUser = async () => {
    localStorage.removeItem(GUEST_KEY);
    localStorage.removeItem(GUEST_NAME_KEY);
    setIsGuest(false);
    setGuestName(null);
    setProfile(null);
    if (isFirebaseConfigured()) {
      await signOut(auth);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isGuest,
        guestName,
        isAuthenticated: Boolean(user),
        signInGuest,
        signOutUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
