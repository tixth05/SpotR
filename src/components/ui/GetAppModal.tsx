"use client";

import { useState } from "react";
import { ref, push } from "firebase/database";
import { database, isFirebaseConfigured } from "@/lib/firebase";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/Button";

interface GetAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GetAppModal({ isOpen, onClose }: GetAppModalProps) {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    if (!isFirebaseConfigured()) {
      showToast("Firebase is not configured.", "error");
      return;
    }

    setLoading(true);
    try {
      await push(ref(database, "waitlist"), {
        email: email.trim().toLowerCase(),
        createdAt: Date.now(),
      });
      setSuccess(true);
      showToast("Added to waitlist! 🎉", "success");
    } catch (err) {
      console.error(err);
      showToast("Could not join waitlist. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 p-4 backdrop-blur-sm">
      <div 
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-card p-8 shadow-2xl transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-muted transition-colors hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>

        {success ? (
          <div className="text-center space-y-4 py-4">
            <div className="text-5xl">🚀</div>
            <h2 className="font-heading text-2xl font-bold text-white">
              You're on the list!
            </h2>
            <p className="text-sm text-muted">
              We'll notify you at launch. Thank you for your support!
            </p>
            <div className="pt-4">
              <Button onClick={onClose} fullWidth>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <span className="inline-block rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-400">
                COMING SOON
              </span>
              <h2 className="mt-4 font-heading text-[28px] font-bold text-white leading-tight">
                SpotR App
              </h2>
              <p className="mt-2 text-sm text-accent font-semibold uppercase tracking-wider">
                Ball detection · Live OUT calls · Instant replays
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-border bg-navy px-4 py-3 text-white outline-none transition-all placeholder:text-muted focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </div>

              <Button type="submit" fullWidth disabled={loading}>
                {loading ? "Joining..." : "Notify me"}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
