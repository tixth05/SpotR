"use client";

import Link from "next/link";

interface ErrorStateProps {
  /** Heading shown to the user. Defaults to "Unable to Load Data" */
  title?: string;
  /** Friendly one-liner below the heading */
  message?: string;
  /** Show a Retry button and call this when clicked */
  onRetry?: () => void;
  /** Show a Back Home link. Default true */
  showHomeLink?: boolean;
  /** Optional emoji/icon override */
  icon?: string;
}

/**
 * Reusable inline error state for pages where data loading fails.
 * Never exposes technical details. Suitable for Dashboard, Match History,
 * Leaderboard, Room details, etc.
 */
export function ErrorState({
  title = "Unable to Load Data",
  message = "We couldn't load this information right now. Please try again.",
  onRetry,
  showHomeLink = true,
  icon = "📡",
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      {/* Icon */}
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5 text-3xl select-none">
        {icon}
      </div>

      <h2 className="mb-2 font-heading text-xl font-bold text-white">
        {title}
      </h2>
      <p className="mb-8 max-w-xs text-sm text-[#9BA8C0] leading-relaxed">
        {message}
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-[260px]">
        {onRetry && (
          <button
            onClick={onRetry}
            className="w-full rounded-xl bg-[#00ff87] px-5 py-2.5 text-sm font-bold text-[#0a0f1e] transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_0_16px_rgba(0,255,135,0.25)] active:scale-[0.97]"
          >
            Try Again
          </button>
        )}
        {showHomeLink && (
          <Link
            href="/dashboard"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-center text-sm font-bold text-white transition-all duration-200 hover:bg-white/10 hover:scale-[1.03] active:scale-[0.97]"
          >
            Back Home
          </Link>
        )}
      </div>
    </div>
  );
}
