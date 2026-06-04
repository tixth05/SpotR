"use client";

import { PageShell } from "@/components/layout/PageShell";
import BackButton from "@/components/ui/BackButton";
import { Button } from "@/components/ui/Button";

export default function PricingPage() {
  return (
    <PageShell maxWidth="max-w-5xl" centered={true} className="page-enter py-8">
      <BackButton href="/" label="Home" />
      <div className="text-center space-y-4 mb-12">
        <h1 className="font-heading text-[36px] md:text-[44px] font-bold text-white leading-tight">
          Simple, transparent pricing
        </h1>
        <p className="text-muted text-base max-w-xl mx-auto">
          Choose the plan that fits your court frequency. Upgrade or downgrade anytime, right from your web browser.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 w-full">
        {/* FREE PLAN */}
        <div className="relative flex flex-col justify-between rounded-3xl border border-white/5 bg-card p-8 transition-all duration-300 hover:border-white/10 hover:shadow-xl hover:shadow-black/20">
          <div className="space-y-6">
            <div>
              <h3 className="font-heading text-xl font-bold text-white">FREE</h3>
              <p className="mt-1 text-xs text-muted">For casual weekend players</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-heading text-4xl font-bold text-white">₹0</span>
              <span className="text-sm text-muted">/ forever</span>
            </div>
            <div className="h-px bg-border/50" />
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> 5 matches per month
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Basic score tracking
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Match summary
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Join unlimited matches as guest
              </li>
            </ul>
          </div>
          <div className="pt-8">
            <Button variant="secondary" className="w-full text-sm py-2.5" disabled>
              Current Plan
            </Button>
          </div>
        </div>

        {/* PACK PLAN */}
        <div className="relative flex flex-col justify-between rounded-3xl border border-white/5 bg-card p-8 transition-all duration-300 hover:border-white/10 hover:shadow-xl hover:shadow-black/20">
          <div className="space-y-6">
            <div>
              <h3 className="font-heading text-xl font-bold text-white">PACK</h3>
              <p className="mt-1 text-xs text-muted">For regular court players</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-baseline gap-1">
                <span className="font-heading text-4xl font-bold text-white">₹49</span>
                <span className="text-sm text-muted">/ match</span>
              </div>
              <p className="text-xs text-accent font-mono">Buy 10 matches: ₹399 · Buy 20 matches: ₹699</p>
            </div>
            <div className="h-px bg-border/50" />
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex items-center gap-2.5 text-white">
                <span className="text-accent font-bold">✓</span> Everything in Free
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Instant replays
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Full match history
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> ELO rating tracking
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Leaderboard access
              </li>
            </ul>
          </div>
          <div className="pt-8">
            <Button variant="outline" className="w-full text-sm py-2.5">
              Coming Soon
            </Button>
          </div>
        </div>

        {/* PRO PLAN */}
        <div className="relative flex flex-col justify-between rounded-3xl border-2 border-accent bg-card p-8 shadow-2xl shadow-accent/5 transition-all duration-300 hover:shadow-accent/10">
          <div className="absolute right-6 top-0 -translate-y-1/2 rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-navy">
            Best Value
          </div>
          <div className="space-y-6">
            <div>
              <h3 className="font-heading text-xl font-bold text-white flex items-center gap-2">
                PRO 
              </h3>
              <p className="mt-1 text-xs text-muted">For hardcore tournament players</p>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-heading text-4xl font-bold text-white">₹149</span>
              <span className="text-sm text-muted">/ month</span>
            </div>
            <div className="h-px bg-border/50" />
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex items-center gap-2.5 text-white">
                <span className="text-accent font-bold">✓</span> Everything in Pack
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Unlimited matches
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Priority support
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Early app access
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Pro badge on leaderboard
              </li>
              <li className="flex items-center gap-2.5">
                <span className="text-accent font-bold">✓</span> Advanced stats
              </li>
            </ul>
          </div>
          <div className="pt-8">
            <Button variant="primary" className="w-full text-sm py-2.5">
              Coming Soon
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center space-y-2">
        <p className="text-sm text-muted max-w-lg mx-auto">
          🛡️ Payments processed securely on web. No app store fees — savings passed directly to you.
        </p>
      </div>
    </PageShell>
  );
}
