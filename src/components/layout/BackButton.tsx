"use client";

import Link from "next/link";

export function BackButton({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-card text-white transition-all duration-200 hover:bg-card/80 active:scale-95"
      aria-label="Go back"
    >
      ←
    </Link>
  );
}
