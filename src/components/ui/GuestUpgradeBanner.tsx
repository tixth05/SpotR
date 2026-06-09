"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

export function GuestUpgradeBanner() {
  const { isGuest } = useAuth();

  if (!isGuest) return null;

  return (
    <div className="w-full bg-gradient-to-br from-orange-500/15 via-navy to-accent/5 border border-orange-500/30 rounded-3xl p-6 mb-6 shadow-2xl relative overflow-hidden animate-fade-in">
      <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-orange-500/10 blur-xl pointer-events-none" />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <span className="text-xl">👤</span>
            <span>Playing as Guest</span>
          </div>
          
          <div className="space-y-1.5 text-xs text-muted pl-7">
            <p className="font-semibold text-white/95 mb-1.5">Create an account to unlock:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 max-w-lg">
              <div className="flex items-center gap-2">
                <span className="text-accent">✓</span>
                <span>Host matches</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-accent">✓</span>
                <span>Personal dashboard</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-accent">✓</span>
                <span>Match history</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-accent">✓</span>
                <span>ELO tracking</span>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <span className="text-accent">✓</span>
                <span>Profile & rankings</span>
              </div>
            </div>
          </div>
        </div>

        <Link
          href="/signup"
          className="text-sm font-bold bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-2xl transition-all shadow-md shrink-0 text-center w-full md:w-auto h-fit active:scale-95"
        >
          Create Free Account
        </Link>
      </div>
    </div>
  );
}
