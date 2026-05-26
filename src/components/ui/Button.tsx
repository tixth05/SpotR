"use client";

import Link from "next/link";
import { type ButtonHTMLAttributes, type ReactNode } from "react";

type Variant = "primary" | "secondary" | "outline" | "danger" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  href?: string;
  children: ReactNode;
  fullWidth?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-navy font-semibold hover:brightness-110 active:scale-95",
  secondary:
    "bg-card text-white border border-white/10 hover:border-white/20 active:scale-95",
  outline:
    "border-2 border-white text-white bg-transparent hover:bg-white/5 active:scale-95",
  danger:
    "bg-red-600 text-white hover:bg-red-500 active:scale-95",
  ghost: "text-muted hover:text-white active:scale-95",
};

export function Button({
  variant = "primary",
  href,
  children,
  fullWidth,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const base = `inline-flex items-center justify-center rounded-2xl px-6 py-3 text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`;

  if (href) {
    return (
      <Link href={href} className={base}>
        {children}
      </Link>
    );
  }

  return (
    <button className={base} disabled={disabled} {...props}>
      {children}
    </button>
  );
}
