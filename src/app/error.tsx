"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { logger } from "@/lib/logger";
import { GoBackButton } from "@/components/ui/GoBackButton";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    const refId = logger.critical({
      message: error.message || "React Error Boundary Caught Exception",
      error: String(error),
      stack: error.stack,
    });
    if (refId) setReferenceId(refId);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 text-center">

      {/* Icon */}
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-red-500/20 bg-red-500/8">
        <span className="text-4xl select-none">🎯</span>
      </div>

      {/* Badge */}
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-400/25 bg-red-400/8 px-4 py-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
        <span className="text-xs font-bold uppercase tracking-widest text-red-400">
          Something Went Wrong
        </span>
      </div>

      <h2 className="mb-3 font-heading text-2xl font-bold text-white sm:text-3xl">
        Oops — We Hit a Snag
      </h2>
      <p className="mb-8 max-w-[340px] text-sm leading-relaxed text-[#9BA8C0] sm:text-base">
        Something unexpected happened while loading this page.
        <br className="hidden sm:block" />
        Try refreshing — it usually fixes it.
      </p>

      {/* Reference ID — dev/support trace only */}
      {referenceId && (
        <div className="mb-8 inline-flex items-center gap-2 rounded-xl border border-white/8 bg-white/4 px-4 py-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9BA8C0]">Ref:</span>
          <span className="font-mono text-xs font-bold text-[#00ff87]">{referenceId}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-[300px]">
        <button
          onClick={() => reset()}
          className="w-full rounded-xl bg-[#00ff87] px-6 py-3 text-sm font-bold text-[#0a0f1e] transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_0_20px_rgba(0,255,135,0.25)] active:scale-[0.98]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="w-full rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-center text-sm font-bold text-white transition-all duration-200 hover:bg-white/10 hover:scale-[1.03] active:scale-[0.98]"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
