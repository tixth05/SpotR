// Rewritten Header component without duplicate code
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { getInitial, getAvatarColor } from '@/lib/utils';
import { GetAppModal } from "@/components/ui/GetAppModal";
import { useAuth } from "@/hooks/useAuth";

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, isGuest, guestName, signOutUser, loading } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [appModalOpen, setAppModalOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const displayName = isGuest ? (guestName ? `${guestName} (Guest)` : "Guest") : (profile?.name?.split(" ")[0] ?? user?.email?.split("@")[0] ?? "Player");
  const avatarChar = getInitial(isGuest ? (guestName ?? "Guest") : (profile?.name ?? user?.email ?? ""));
  const avatarColor = getAvatarColor(isGuest ? (guestName ?? "Guest") : (profile?.name ?? user?.email ?? ""));

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close menu and dropdown on navigation changes
  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const handleLogout = async () => {
    await signOutUser();
    setDropdownOpen(false);
    setMenuOpen(false);
    router.push("/");
  };

  const loggedIn = Boolean(user) || isGuest;

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-50 h-14 border-b border-border bg-navy/95 backdrop-blur-md">
        <div className="relative mx-auto flex h-full max-w-[1600px] items-center px-4 w-full">

          {/* ── LEFT SLOT (mobile only) ───────────────────────────────── */}
          <div className="flex w-10 items-center md:hidden">
            {/* Logged-out: hamburger on the left */}
            {!loading && !loggedIn && (
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white transition-colors hover:bg-white/10"
                aria-label="Toggle Menu"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              </button>
            )}
          </div>

          {/* ── LOGO — absolutely centered on mobile, left-anchored on desktop ── */}
          {/* On mobile: position absolute so it's always centred regardless of side controls */}
          <Link
            href="/"
            className="
              absolute left-1/2 -translate-x-1/2
              md:static md:translate-x-0
              transition-opacity hover:opacity-90
              flex items-center
            "
            aria-label="SPOTR Home"
          >
            <Image
              src="/logo.png"
              alt="SPOTR"
              width={180}
              height={60}
              className="logo-img h-8 w-auto"
              priority
            />
          </Link>

          {/* ── DESKTOP CENTER NAV (logged-in) ──────────────────────── */}
          {loggedIn && !loading && (
            <nav className="hidden md:flex flex-1 items-center justify-center gap-6 text-sm font-semibold">
              {isGuest ? (
                <Link href="/leaderboard" className={`transition-colors hover:text-white ${pathname === "/leaderboard" ? "text-accent" : "text-muted"}`}>Leaderboard</Link>
              ) : (
                <Link href="/features" className={`transition-colors hover:text-white ${pathname === "/features" ? "text-accent" : "text-muted"}`}>Features</Link>
              )}
              <Link href="/support" className={`transition-colors hover:text-white ${pathname === "/support" ? "text-accent" : "text-muted"}`}>Support</Link>
              <Link href="/pricing" className={`transition-colors hover:text-white ${pathname === "/pricing" ? "text-accent" : "text-muted"}`}>Pricing</Link>
            </nav>
          )}

          {/* ── RIGHT SLOT ────────────────────────────────────────────── */}
          <div className="ml-auto flex items-center gap-3">

            {/* DESKTOP LOGGED-OUT: nav links */}
             {/* Changed this */}
            {!loggedIn && !loading && (
              <div className="hidden md:flex items-center gap-6">
                <Link href="/features" className="text-sm font-semibold text-muted transition-colors hover:text-white">Features</Link>
                <Link href="/leaderboard" className={`text-sm font-semibold transition-colors hover:text-white ${pathname === "/leaderboard" ? "text-accent" : "text-muted"}`}>Leaderboard</Link>
                <Link href="/pricing" className={`text-sm font-semibold transition-colors hover:text-white ${pathname === "/pricing" ? "text-accent" : "text-muted"}`}>Pricing</Link>
                <Link href="/login" className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/5">Login</Link>
                <Link href="/signup" className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-navy transition-all hover:brightness-110">Sign Up</Link>
              </div>
            )}

            {/* MOBILE LOGGED-OUT: Sign Up on the right */}
            {!loggedIn && !loading && (
              <Link
                href="/signup"
                className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-navy transition-all hover:brightness-110 md:hidden"
              >
                Sign Up
              </Link>
            )}

            {/* DESKTOP LOGGED-IN: Profile avatar + dropdown */}
            {loggedIn && !loading && (
              <div className="flex items-center gap-4">
                <div className="relative hidden md:block" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 rounded-xl px-2 py-1 transition-colors hover:bg-white/5"
                  >
                    <span className="text-sm text-muted">{displayName}</span>
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white uppercase"
                      style={{ backgroundColor: avatarColor }}
                    >
                      {avatarChar}
                    </span>
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl bg-card shadow-2xl border border-border transition-opacity duration-200">
                      {isGuest ? (
                        <>
                          <Link href="/signup" onClick={() => setDropdownOpen(false)} className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors">Create Account</Link>
                          <Link href="/leaderboard" onClick={() => setDropdownOpen(false)} className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors border-t border-border/50">Leaderboard</Link>
                        </>
                      ) : (
                        <>
                          <Link href="/profile" onClick={() => setDropdownOpen(false)} className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors">Profile</Link>
                          <Link href="/dashboard" onClick={() => setDropdownOpen(false)} className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors border-t border-border/50">Dashboard</Link>
                          <Link href="/leaderboard" onClick={() => setDropdownOpen(false)} className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors border-t border-border/50">Leaderboard</Link>
                          <Link href="/match-history" onClick={() => setDropdownOpen(false)} className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors border-t border-border/50">Match History</Link>
                        </>
                      )}
                      <div className="h-px bg-border" />
                      <button type="button" onClick={handleLogout} className="block w-full px-4 py-3 text-left text-sm text-red-400 hover:bg-white/5 transition-colors border-t border-border/50">Logout</button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* MOBILE LOGGED-IN: Hamburger on the right */}
            {loggedIn && !loading && (
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white transition-colors hover:bg-white/10 md:hidden"
                aria-label="Toggle Menu"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-6 w-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── MOBILE MENU BACKDROP ──────────────────────────────────────── */}
      {/* z-[60] so it sits ABOVE the header (z-50) and the page content */}
      <div
        className={`fixed inset-0 z-[60] bg-navy/85 backdrop-blur-md transition-opacity duration-300 md:hidden ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMenuOpen(false)}
      />

      {/* ── MOBILE MENU DRAWER ────────────────────────────────────────── */}
      <div
        className={`fixed bottom-0 top-0 z-[70] w-72 bg-card p-6 shadow-2xl transition-transform duration-300 ease-out md:hidden flex flex-col justify-between ${
          loggedIn
            ? `right-0 border-l border-border ${menuOpen ? "translate-x-0" : "translate-x-full"}`
            : `left-0 border-r border-border ${menuOpen ? "translate-x-0" : "-translate-x-full"}`
        }`}
      >
        <div className="space-y-6">
          {/* Drawer logo header */}
          <div className="flex items-center justify-between">
            <Image
              src="/logo.png"
              alt="SPOTR"
              width={180}
              height={60}
              className="logo-img h-8 w-auto"
            />
            <button
              onClick={() => setMenuOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-muted hover:text-white transition-colors"
              aria-label="Close menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Guest profile card or regular profile card at the top of drawer */}
          {loggedIn && !loading && (
            <div className="rounded-2xl bg-navy/60 p-4 border border-border/50 flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-full text-base font-bold text-white uppercase shrink-0"
                style={{ backgroundColor: avatarColor }}
              >
                {avatarChar}
              </span>
              <div className="overflow-hidden min-w-0">
                <p className="text-sm font-semibold text-white truncate">{displayName}</p>
                <p className="text-[10px] text-muted tracking-wider uppercase font-semibold">
                  {isGuest ? "Guest Player" : "Registered User"}
                </p>
              </div>
              {isGuest && (
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="ml-auto rounded-lg bg-orange-500 hover:bg-orange-600 px-3 py-1.5 text-[10px] font-bold text-white transition-all shadow-md shrink-0 text-center"
                >
                  Upgrade
                </Link>
              )}
            </div>
          )}

          {/* Drawer nav */}
          <nav className="flex flex-col gap-4">
            {loggedIn ? (
              <>
                <div className="flex flex-col gap-3 py-2">
                  <Link href="/dashboard" className={`text-base font-semibold transition-colors ${pathname === "/dashboard" ? "text-accent" : "text-white"}`}>{isGuest ? "🔒 Dashboard" : "Dashboard"}</Link>
                  <Link href="/match-history" className={`text-base font-semibold transition-colors ${pathname === "/match-history" ? "text-accent" : "text-white"}`}>{isGuest ? "🔒 Match History" : "Match History"}</Link>
                  <Link href="/create" className={`text-base font-semibold transition-colors ${pathname === "/create" ? "text-accent" : "text-white"}`}>{isGuest ? "🔒 Create Match" : "Create Match"}</Link>
                  <Link href="/join" className={`text-base font-semibold transition-colors ${pathname === "/join" ? "text-accent" : "text-white"}`}>Join Match</Link>
                  <Link href="/leaderboard" className={`text-base font-semibold transition-colors ${pathname === "/leaderboard" ? "text-accent" : "text-white"}`}>Leaderboard</Link>
                  <Link href="/pricing" className={`text-base font-semibold transition-colors ${pathname === "/pricing" ? "text-accent" : "text-white"}`}>Pricing</Link>
                </div>
                <div className="border-t border-border/50 my-2" />
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted font-mono">Account</p>
                  <Link href="/profile" className={`block text-base font-semibold transition-colors ${pathname === "/profile" ? "text-accent" : "text-white"}`}>{isGuest ? "🔒 Profile" : "Profile"}</Link>
                  <Link href="/support" className="block text-base font-semibold text-white transition-colors hover:text-accent">Support</Link>
                  <button onClick={handleLogout} className="block w-full text-left text-base font-semibold text-red-500 transition-colors hover:text-red-400 mt-2">Logout</button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-4">
                <Link href="/" className="text-base font-semibold text-white">Home</Link>
                <Link href="/create" className="text-base font-semibold text-white">Create Match</Link>
                <Link href="/join" className="text-base font-semibold text-white">Join Match</Link>
                <Link href="/leaderboard" className="text-base font-semibold text-white">Leaderboard</Link>
                <Link href="/#features" className="text-base font-semibold text-white">Features</Link>
                <Link href="/pricing" className="text-base font-semibold text-white">Pricing</Link>
                <div className="border-t border-border/50 my-2" />
                <Link href="/login" className="rounded-xl border border-white/20 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-white/5">Login</Link>
              </div>
            )}
          </nav>
        </div>

        {/* Get The App */}
        <div className="pt-6 border-t border-border/50">
          <button
            onClick={() => { setMenuOpen(false); setAppModalOpen(true); }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-95 shadow-md"
          >
            <span>Get the App</span>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Soon</span>
          </button>
        </div>
      </div>

      {/* Waitlist Modal */}
      <GetAppModal isOpen={appModalOpen} onClose={() => setAppModalOpen(false)} />
    </>
  );
}
