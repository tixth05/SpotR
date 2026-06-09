"use client";

import { type ReactNode } from "react";

export function PageShell({
  children,
  className = "",
  centered = true,
  maxWidth = "max-w-[1600px]",
}: {
  children: ReactNode;
  className?: string;
  centered?: boolean;
  maxWidth?: string;
}) {
  return (
    <div className="min-h-screen bg-navy">
      <main
        className={`mx-auto w-full ${maxWidth} px-4 md:shadow-2xl md:shadow-black/50 ${
          centered
            ? "flex min-h-[calc(100vh-56px)] flex-col items-center justify-center py-8 md:py-12"
            : "min-h-[calc(100vh-56px)] py-4 md:py-8"
        }`}
      >
        <div className={`w-full animate-slide-in ${className}`}>{children}</div>
      </main>
    </div>
  );
}

