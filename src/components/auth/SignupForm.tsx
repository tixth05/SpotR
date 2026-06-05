"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, sendEmailVerification, User } from "firebase/auth";
import { ref, set } from "firebase/database";
import { auth, database, isFirebaseConfigured } from "@/lib/firebase";
import { CITIES, mapFirebaseAuthError } from "@/lib/users";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/Button";
import { updateLeaderboardEntry } from "@/lib/leaderboard";
function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function isValidMobile(v: string) {
  return /^[6-9]\d{9}$/.test(v);
}

function isValidPassword(v: string) {
  return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);
}

function passwordStrength(v: string): 0 | 1 | 2 | 3 {
  if (v.length < 8) return 0;
  let score = 0;
  if (/[A-Z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  if (v.length >= 12) score++;
  if (score <= 1) return 1;
  if (score <= 2) return 2;
  return 3;
}

const inputClass =
  "w-full rounded-xl border border-border bg-navy px-4 py-3 text-white outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent";

export function SignupForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [city, setCity] = useState("");
  const [gender, setGender] = useState<"Male" | "Female" | "Prefer not to say" | "">("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [verifyMode, setVerifyMode] = useState(false);
  const [createdUser, setCreatedUser] = useState<User | null>(null);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const nameValid = name.trim().length >= 2;
  const emailValid = isValidEmail(email);
  const mobileValid = isValidMobile(mobile);
  const cityValid = city.length > 0;
  const genderValid = gender.length > 0;
  const passwordValid = isValidPassword(password);
  const confirmValid = confirm === password && confirm.length > 0;
  const strength = passwordStrength(password);

  const canSubmit =
    nameValid &&
    emailValid &&
    mobileValid &&
    cityValid &&
    genderValid &&
    passwordValid &&
    confirmValid &&
    agreed &&
    !loading;

  // Poll for verification status when in verify mode
  useEffect(() => {
    if (!verifyMode || !createdUser) return;
    
    const interval = setInterval(async () => {
      await createdUser.reload();
      if (createdUser.emailVerified) {
        clearInterval(interval);
        showToast("Email verified! Welcome to SpotR 🎉", "success");
        router.push("/dashboard");
      }
    }, 3000);
    
    return () => clearInterval(interval);
  }, [verifyMode, createdUser, router, showToast]);

  // Countdown timer for resend button
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else {
      setResendDisabled(false);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    console.log('Firebase config check:', {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? 'loaded' : 'MISSING',
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ? 'loaded' : 'MISSING',
      databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ? 'loaded' : 'MISSING',
    });

    if (!isFirebaseConfigured()) {
      showToast("Firebase is not configured. Add keys to .env.local", "error");
      return;
    }

    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const user = cred.user;
      
      // Send verification email before changing UI or redirecting
      await sendEmailVerification(user);
      
      setCreatedUser(user);
      setVerifyMode(true);
      
      // Non-blocking async DB write
      const uid = user.uid;
      const cleanName = name.trim();
      set(ref(database, `users/${uid}`), {
        uid,
        name: cleanName,
        email,
        mobile,
        city,
        gender,
        createdAt: Date.now(),
        matchesPlayed: 0,
        wins: 0,
        eloRating: 1000,
      }).catch(err => {
        console.error("Failed to write to DB:", err);
      });
      await updateLeaderboardEntry(user.uid);
      
    } catch (err: unknown) {
      console.error('Signup error:', err);
      const code =
        err && typeof err === "object" && "code" in err
          ? String((err as { code: string }).code)
          : "";
      showToast(mapFirebaseAuthError(code), "error");
    } finally {
      setLoading(false);
    }
  };
  
  const handleResend = async () => {
    if (!createdUser || resendDisabled) return;
    try {
      await sendEmailVerification(createdUser);
      setResendDisabled(true);
      setCountdown(30);
      showToast("Verification email resent!", "success");
    } catch (err) {
      showToast("Could not resend email. Please wait.", "error");
    }
  };
  
  const handleWrongEmail = async () => {
    if (createdUser) {
      try {
        await createdUser.delete();
      } catch (err) {
        console.error('Failed to delete unverified user:', err);
      }
    }
    setCreatedUser(null);
    setVerifyMode(false);
  };

  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col items-center justify-center bg-navy px-4 py-16">
      <div className="mx-auto w-full max-w-md rounded-3xl bg-card p-8">
        <div className="mb-6 flex items-center">
          <Link href="/" className="text-2xl text-muted hover:text-white">
            ←
          </Link>
          <p className="flex-1 text-center text-sm font-semibold text-white">
            🏟️ SpotR
          </p>
          <span className="w-6" />
        </div>

        {verifyMode ? (
          <div className="text-center space-y-6">
            <div className="text-6xl mb-4">📧</div>
            <h1 className="font-heading text-[28px] font-bold text-white">
              Check your inbox(Spam too)!
            </h1>
            <p className="text-sm text-muted">
              We sent a verification link to {email}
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
                onClick={handleResend}
                disabled={resendDisabled}
              >
                {resendDisabled ? `Resend in ${countdown}s...` : "Resend email"}
              </Button>
              <button 
                type="button"
                onClick={handleWrongEmail}
                className="text-xs text-muted hover:text-white mt-4 block w-full"
              >
                Wrong email? Go back
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="font-heading text-[28px] font-bold text-white">
              Create your account
            </h1>
            <p className="mb-8 text-sm text-muted">Join players across India</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label="Full Name" valid={nameValid && name.length > 0}>
                <input
                  className={inputClass}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </Field>

              <Field label="Email" valid={emailValid && email.length > 0}>
                <input
                  type="email"
                  className={inputClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </Field>

              <Field label="Mobile Number" valid={mobileValid && mobile.length > 0}>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">
                    +91
                  </span>
                  <input
                    className={`${inputClass} pl-14`}
                    inputMode="numeric"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) =>
                      setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder=""
                  />
                </div>
              </Field>

              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">City</span>
                <select
                  className={`${inputClass} appearance-none`}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                >
                  <option value="">Select city</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm text-muted">Gender</span>
                <select
                  className={`${inputClass} appearance-none`}
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>

              <Field label="Password" valid={passwordValid && password.length > 0}>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    className={inputClass}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars, 1 letter, 1 number"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                    onClick={() => setShowPass(!showPass)}
                  >
                    {showPass ? "🙈" : "👁️"}
                  </button>
                </div>
                {password.length > 0 && (
                  <div className="mt-2 flex gap-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full ${
                          strength >= i
                            ? strength === 1
                              ? "bg-red-500"
                              : strength === 2
                                ? "bg-yellow-500"
                                : "bg-accent"
                            : "bg-border"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </Field>

              <Field label="Confirm Password" valid={confirmValid}>
                <div className="relative">
                  <input
                    type={showConfirm ? "text" : "password"}
                    className={inputClass}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Re-enter password"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? "🙈" : "👁️"}
                  </button>
                </div>
              </Field>

              <label className="flex items-start gap-2 text-sm text-muted">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 accent-accent"
                />
                <span>
                  I agree to the{" "}
                  <a
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline"
                  >
                    Terms &amp; Conditions
                  </a>{" "}
                  and{" "}
                  <a
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline"
                  >
                    Privacy Policy
                  </a>
                </span>
              </label>

              <Button type="submit" fullWidth disabled={!canSubmit}>
                {loading ? "Creating account..." : "Create Account"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-accent">
                Login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  valid,
  children,
}: {
  label: string;
  valid?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      <div className="relative">
        {children}
        {valid && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-accent">
            ✓
          </span>
        )}
      </div>
    </label>
  );
}
