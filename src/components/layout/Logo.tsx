import Link from "next/link";
import Image from "next/image";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`flex items-center transition-all duration-200 hover:opacity-90 ${className}`}
    >
      <Image
        src="/logo.png"
        alt="SPOTR"
        width={180}
        height={60}
        className="logo-img h-8 w-auto"
        priority
      />
    </Link>
  );
}
