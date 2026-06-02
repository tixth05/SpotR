"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { GetAppModal } from "./ui/GetAppModal";

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, isGuest, guestName, signOutUser, loading } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [appModalOpen, setAppModalOpen] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  const displayName = profile?.name?.split(" ")[0] ?? guestName ?? user?.email?.split("@")[0] ?? "Player";
  const avatarChar = profile?.name
    ? profile.name[0]
    : guestName
      ? guestName[0]
      : "?";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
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
        <div className="relative mx-auto flex h-full max-w-6xl items-center justify-between px-4">
          
          {/* MOBILE LOGGED-OUT: Hamburger LEFT of Logo */}
          {!loading && !loggedIn && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white transition-colors hover:bg-white/10 md:hidden"
              aria-label="Toggle Menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
          )}

          {/* Logo (Left for desktop and logged in mobile) */}
          <Link
            href="/"
            className="font-heading text-lg font-bold text-white transition-opacity hover:opacity-90 flex items-center gap-1.5 absolute left-1/2 -translate-x-1/2 md:static md:left-0 md:transform-none"
          >
            🏟️ SpotR
          </Link>

          {/* DESKTOP LOGGED-IN: Center Nav */}
          {loggedIn && !loading && (
            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
              <Link href="/features" className={`transition-colors hover:text-white ${pathname === "/features" ? "text-accent" : "text-muted"}`}>Features</Link>
              <Link href="/support#contact" className={`transition-colors hover:text-white ${pathname === "/support" ? "text-accent" : "text-muted"}`}>Support</Link>
              <Link href="/pricing" className={`transition-colors hover:text-white ${pathname === "/pricing" ? "text-accent" : "text-muted"}`}>Pricing</Link>
            </nav>
          )}

          {/* RIGHT SIDE SECTION */}
          <div className="flex items-center gap-3">
            
            {/* DESKTOP LOGGED-OUT: Links Right */}
            {!loggedIn && !loading && (
              <div className="hidden md:flex items-center gap-6">
                <Link href="/#features" className="text-sm font-semibold text-muted transition-colors hover:text-white">
                  Features
                </Link>
                <Link href="/pricing" className={`text-sm font-semibold transition-colors hover:text-white ${pathname === "/pricing" ? "text-accent" : "text-muted"}`}>
                  Pricing
                </Link>
                <Link
                  href="/login"
                  className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/5"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-navy transition-all hover:brightness-110"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* DESKTOP LOGGED-IN: Profile avatar and dropdown */}
            {loggedIn && !loading && (
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 rounded-xl px-2 py-1 transition-colors hover:bg-white/5"
                >
                  <span className="text-sm text-muted">{displayName}</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-navy uppercase">
                    {avatarChar}
                  </span>
                </button>
                
                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl bg-card shadow-2xl border border-border transition-opacity duration-200">
                    <Link
                      href="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors"
                    >
                      Profile
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors border-t border-border/50"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/leaderboard"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors border-t border-border/50"
                    >
                      Leaderboard
                    </Link>
                    <Link
                      href="/match-history"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-3 text-sm text-white hover:bg-white/5 transition-colors border-t border-border/50"
                    >
                      Match History
                    </Link>
                    <div className="h-px bg-border" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full px-4 py-3 text-left text-sm text-red-400 hover:bg-white/5 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* MOBILE LOGGED-IN: Hamburger RIGHT of Header */}
            {loggedIn && !loading && (
               <button
                 onClick={() => setMenuOpen(!menuOpen)}
                 className="absolute right-0 flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-white transition-colors hover:bg-white/10 md:hidden"
                 aria-label="Toggle Menu"
               >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE MENU DRAWER OVERLAY */}
      {menuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-navy/80 backdrop-blur-sm md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* MOBILE MENU DRAWER */}
      <div
        className={`fixed bottom-0 top-0 z-50 w-72 bg-card border-border p-6 shadow-2xl transition-all duration-300 md:hidden flex flex-col justify-between ${
          loggedIn 
            ? `right-0 border-l ${menuOpen ? "translate-x-0" : "translate-x-full"}` 
            : `left-0 border-r ${menuOpen ? "translate-x-0" : "-translate-x-full"}`
        }`}
      >
        <div className="space-y-6">
          {/* Header in Drawer */}
          <div className="flex items-center justify-between">
            <span className="font-heading text-lg font-bold text-white">🏟️ SpotR</span>
            <button
              onClick={() => setMenuOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-muted hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* Drawer Content */}
          <nav className="flex flex-col gap-4">
            {loggedIn ? (
              // LOGGED IN HAMBURGER MENU
              <>
                {/* Top Section */}
                <div className="flex flex-col gap-3 py-2">
                  <Link
                  href="/dashboard"
                  className={`text-base font-semibold transition-colors ${pathname === "/dashboard" ? "text-accent" : "text-white"}`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/match-history"
                  className={`text-base font-semibold transition-colors ${pathname === "/match-history" ? "text-accent" : "text-white"}`}
                >
                  Match History
                </Link>
                <Link
                  href="/create"
                  className={`text-base font-semibold transition-colors ${pathname === "/create" ? "text-accent" : "text-white"}`}
                >
                  Create Match
                </Link>
                <Link
                  href="/join"
                  className={`text-base font-semibold transition-colors ${pathname === "/join" ? "text-accent" : "text-white"}`}
                >
                  Join Match
                </Link>
                <Link
                  href="/leaderboard"
                  className={`text-base font-semibold transition-colors ${pathname === "/leaderboard" ? "text-accent" : "text-white"}`}
                >
                  Leaderboard
                </Link>
                <Link
                  href="/pricing"
                  className={`text-base font-semibold transition-colors ${pathname === "/pricing" ? "text-accent" : "text-white"}`}
                >
                  Pricing
                </Link>
                </div>

                <div className="border-t border-border/50 my-2" />

                {/* Account Section */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted font-mono">Account</p>
                  <Link
                    href="/profile"
                    className={`block text-base font-semibold transition-colors ${pathname === "/profile" ? "text-accent" : "text-white"}`}
                  >
                    Profile
                  </Link>
                  <Link
                    href="/support#contact"
                    className="block text-base font-semibold text-white transition-colors hover:text-accent"
                  >
                    Support
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left text-base font-semibold text-red-500 transition-colors hover:text-red-400 mt-2"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              // LOGGED OUT HAMBURGER MENU
              <div className="flex flex-col gap-4">
                <Link href="/" className="text-base font-semibold text-white">
                  Home
                </Link>
                <Link href="/create" className="text-base font-semibold text-white">
                  Create Match
                </Link>
                <Link href="/join" className="text-base font-semibold text-white">
                  Join Match
                </Link>
                <Link href="/#features" className="text-base font-semibold text-white">
                  Features
                </Link>
                <Link href="/pricing" className="text-base font-semibold text-white">
                  Pricing
                </Link>
                
                <div className="border-t border-border/50 my-2" />
                
                <Link
                  href="/login"
                  className="rounded-xl border border-white/20 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-white/5"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="rounded-xl bg-accent py-2.5 text-center text-sm font-semibold text-navy transition-all hover:brightness-110"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>
        </div>

        {/* Get The App - Waitlist trigger at the bottom of both menus */}
        <div className="pt-6 border-t border-border/50">
          <button
            onClick={() => {
              setMenuOpen(false);
              setAppModalOpen(true);
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-95 shadow-md"
          >
            <span>Get the App</span>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Soon
            </span>
          </button>
        </div>
      </div>

      {/* Waitlist Modal */}
      <GetAppModal isOpen={appModalOpen} onClose={() => setAppModalOpen(false)} />
    </>
  );
}
