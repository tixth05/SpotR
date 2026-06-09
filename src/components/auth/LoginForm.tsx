"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { mapFirebaseAuthError } from "@/lib/users";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/Button";
import { AuthLogo } from "@/components/auth/AuthLogo";

const inputClass =
  "w-full rounded-xl border border-border bg-navy px-4 py-3 text-white outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent";

export function LoginForm() {
  const router = useRouter();
  const { signInGuest } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  
  const [guestModal, setGuestModal] = useState(false);
  const [guestNickname, setGuestNickname] = useState("");
  const [guestStep, setGuestStep] = useState<'nickname' | 'limitations'>('nickname');

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailValid || !password) return;

    if (!isFirebaseConfigured()) {
      showToast("Firebase is not configured. Add keys to .env.local", "error");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      showToast("Welcome back!", "success");
      router.push("/dashboard");
    } catch (err: unknown) {
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code: string }).code)
          : "";
      showToast(mapFirebaseAuthError(code), "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!resetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) return;
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetSent(true);
      setCountdown(60);
      showToast("Reset email sent! Check your inbox(Spam too).", "success");
    } catch {
      showToast("Could not send reset email. Check the address.", "error");
    } finally {
      setResetLoading(false);
    }
  };

  const handleNextStep = () => {
    if (!guestNickname.trim()) return;
    setGuestStep('limitations');
  };

  const handleFinishGuestFlow = (target: "/join" | "/signup") => {
    signInGuest(guestNickname.trim());
    showToast(`Playing as ${guestNickname.trim()}`, "info");
    setGuestModal(false);
    router.push(target);
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col items-center justify-center bg-navy px-4 py-16">
      <div className="mx-auto w-full max-w-md rounded-3xl bg-card p-8">
        <AuthLogo />


        {resetSent ? (
          <div className="text-center space-y-6">
            <h1 className="font-heading text-[28px] font-bold text-white">
              📧 Reset email sent!
            </h1>
            <p className="text-sm text-muted">
              Check your inbox at {resetEmail} for a password reset link.
            </p>
            <div className="space-y-3 mt-8">
              <Button 
                fullWidth 
                onClick={() => window.open('https://mail.google.com', '_blank')}
              >
                Open Gmail
              </Button>
              <Button 
                variant="outline" 
                fullWidth 
                onClick={handleReset}
                disabled={countdown > 0 || resetLoading}
              >
                {countdown > 0 ? `Resend in ${countdown}s...` : "Resend link"}
              </Button>
              <button 
                type="button"
                onClick={() => {
                  setResetSent(false);
                  setResetOpen(false);
                }}
                className="text-xs text-muted hover:text-white mt-4 block w-full"
              >
                Back to login
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="font-heading text-[28px] font-bold text-white">
              Welcome back 
            </h1>
            <p className="mb-8 text-sm text-muted">Sign in to SpotR</p>

            <form onSubmit={handleSignIn} className="space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Email</span>
                <input
                  type="email"
                  className={inputClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm text-muted">Password</span>
                  <button
                    type="button"
                    className="text-xs text-accent"
                    onClick={() => setResetOpen(!resetOpen)}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    className={inputClass}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                    onClick={() => setShowPass(!showPass)}
                  >
                    {showPass ? "🙈" : "👁️"}
                  </button>
                </div>
              </label>

              {resetOpen && (
                <div className="animate-slide-in rounded-xl border border-border bg-navy/50 p-4">
                  <input
                    type="email"
                    className={`${inputClass} mb-3`}
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="Enter your email"
                  />
                  <Button
                    type="button"
                    fullWidth
                    disabled={resetLoading}
                    onClick={handleReset}
                  >
                    {resetLoading ? "Sending..." : "Send Reset Email"}
                  </Button>
                </div>
              )}

              <Button type="submit" fullWidth disabled={loading || !emailValid || !password}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted">or</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <Button variant="outline" fullWidth onClick={() => { setGuestModal(true); setGuestStep('nickname'); }}>
              Join as Guest
            </Button>

            <p className="mt-6 text-center text-sm text-muted">
              Don&apos;t have an account?{" "}
              <Link href="/signup" className="font-semibold text-accent">
                Sign Up
              </Link>
            </p>
          </>
        )}
      </div>

      {guestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-sm rounded-2xl bg-card p-6 border border-border shadow-2xl animate-fade-in">
            {guestStep === 'nickname' ? (
              <>
                <h2 className="font-heading text-lg font-bold text-white mb-2">
                  Choose a nickname
                </h2>
                <p className="mb-4 text-sm text-muted">
                  Guests can join matches but cannot create rooms.
                </p>
                <input
                  className={inputClass}
                  value={guestNickname}
                  onChange={(e) => setGuestNickname(e.target.value)}
                  placeholder="Your nickname"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && guestNickname.trim()) {
                      handleNextStep();
                    }
                  }}
                />
                <div className="mt-4 flex gap-3">
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setGuestModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1"
                    disabled={!guestNickname.trim()}
                    onClick={handleNextStep}
                  >
                    Continue
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h2 className="font-heading text-lg font-bold text-white mb-2">
                  Playing as Guest
                </h2>
                <p className="text-sm text-muted mb-4">
                  Welcome, <span className="font-bold text-white">{guestNickname.trim()}</span>!
                </p>

                <div className="space-y-4 rounded-xl bg-navy/50 p-4 border border-border/50 text-sm mb-6">
                  <div>
                    <div className="flex items-center gap-2 text-green-400 font-semibold mb-1">
                      <span>✓</span>
                      <span>Join matches</span>
                    </div>
                    <div className="flex items-center gap-2 text-green-400 font-semibold">
                      <span>✓</span>
                      <span>View leaderboards</span>
                    </div>
                  </div>

                  <div className="border-t border-border/50 pt-3">
                    <p className="text-muted font-medium mb-2">Create an account to:</p>
                    <ul className="space-y-1.5 text-muted pl-1">
                      <li className="flex items-center gap-2">
                        <span className="text-accent">•</span>
                        <span>Track ELO</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-accent">•</span>
                        <span>Save match history</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-accent">•</span>
                        <span>Host matches</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="text-accent">•</span>
                        <span>Build your profile</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    fullWidth
                    onClick={() => handleFinishGuestFlow("/join")}
                  >
                    Join Match
                  </Button>
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => handleFinishGuestFlow("/signup")}
                  >
                    Create Free Account
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
