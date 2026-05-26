import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-2 transition-all duration-200 hover:opacity-90 ${className}`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-lg">
        🏟️
      </span>
      <span className="text-lg font-bold text-white tracking-tight">
        SpotR
      </span>
    </Link>
  );
}
