"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { Button } from "@/components/ui/Button";

interface GuestUpgradeGuardProps {
  children: ReactNode;
  featureName?: string;
}

export function GuestUpgradeGuard({ children, featureName = "This feature" }: GuestUpgradeGuardProps) {
  const { user, isGuest, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && !isGuest) {
      router.push("/login");
    }
  }, [loading, user, isGuest, router]);

  if (loading) {
    return (
      <PageShell>
        <div className="flex h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-transparent" />
        </div>
      </PageShell>
    );
  }

  if (!user && !isGuest) {
    return null; // Redirecting to login
  }

  if (isGuest) {
    return (
      <PageShell maxWidth="max-w-md" className="page-enter">
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-2xl animate-fade-in my-8">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/10 text-3xl">
            🔒
          </div>
          <h2 className="font-heading text-2xl font-bold text-white mb-2">
            {featureName} requires a free account.
          </h2>
          <p className="text-sm text-muted mb-6">
            Register in seconds to permanently unlock complete access.
          </p>

          <div className="space-y-3 rounded-2xl bg-navy/50 p-5 border border-border/50 text-left text-sm mb-8">
            <p className="font-semibold text-white mb-1">Track:</p>
            <ul className="space-y-2 text-muted">
              <li className="flex items-center gap-2">
                <span className="text-accent">✓</span>
                <span>ELO Rating</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-accent">✓</span>
                <span>Match History</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-accent">✓</span>
                <span>Win/Loss Record</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="text-accent">✓</span>
                <span>Rankings</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <Button href="/signup" fullWidth>
              Create Free Account
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => router.back()}
            >
              Maybe Later
            </Button>
          </div>
        </div>
      </PageShell>
    );
  }

  return <>{children}</>;
}
