import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { GoBackButton } from "@/components/ui/GoBackButton";

export const metadata: Metadata = {
  title: "Page Not Found — SpotR",
  description: "The page you're looking for doesn't exist.",
};

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] flex flex-col items-center justify-center px-4 py-16">

      {/* Logo */}
      <Link href="/" className="mb-12 block opacity-90 hover:opacity-100 transition-opacity">
        <Image
          src="/logo.png"
          alt="SpotR"
          width={180}
          height={60}
          className="logo-img h-9 w-auto"
          priority
        />
      </Link>

      {/* Illustration */}
      <div className="relative mb-8 select-none">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(0,255,135,0.08) 0%, transparent 70%)",
            transform: "scale(1.8)",
          }}
        />
        <Image
          src="/404-illustration.png"
          alt="Ball out of court — page not found"
          width={280}
          height={200}
          className="relative z-10"
          style={{ width: "clamp(180px, 38vw, 260px)", height: "auto" }}
          priority
        />
      </div>

      {/* Pill badge */}
      <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#00ff87]/25 bg-[#00ff87]/8 px-4 py-1.5">
        <span
          className="h-1.5 w-1.5 rounded-full bg-[#00ff87]"
          style={{ animation: "pulse 2s cubic-bezier(0.4,0,0.6,1) infinite" }}
        />
        <span className="text-xs font-bold uppercase tracking-widest text-[#00ff87]">
          Out of Bounds
        </span>
      </div>

      {/* Heading */}
      <h1 className="mb-3 text-center font-heading text-3xl font-bold text-white sm:text-[2.5rem] leading-tight">
        Page Not Found
      </h1>
      <p className="mb-10 max-w-[340px] text-center text-[#9BA8C0] text-sm leading-relaxed sm:text-base">
        Looks like this shot landed outside the court.
        <br className="hidden sm:block" />
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-[320px]">
        <Link
          href="/"
          className="w-full rounded-xl bg-[#00ff87] px-6 py-3 text-center text-sm font-bold text-[#0a0f1e] transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_0_24px_rgba(0,255,135,0.3)] active:scale-[0.98]"
        >
          Back to Home
        </Link>
        <GoBackButton />
      </div>

      {/* Decorative court line */}
      <div className="mt-16 flex items-center gap-4 opacity-[0.15]">
        <div className="h-px w-20 bg-white" />
        <div className="h-2 w-2 rounded-full border-2 border-white" />
        <div className="h-px w-20 bg-white" />
      </div>
    </div>
  );
}
