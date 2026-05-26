export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`rounded-2xl bg-card/80 bg-gradient-to-r from-card via-white/5 to-card bg-[length:200%_100%] animate-shimmer ${className}`}
    />
  );
}
