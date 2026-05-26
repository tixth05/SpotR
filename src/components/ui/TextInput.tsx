"use client";

import { type InputHTMLAttributes, forwardRef } from "react";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  valid?: boolean;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  function TextInput({ error, valid, className = "", ...props }, ref) {
    const border = error
      ? "border-red-500 focus:ring-red-500/30"
      : valid
        ? "border-accent focus:ring-accent/30"
        : "border-white/10 focus:ring-accent/30";

    return (
      <label className="w-full block">
        <input
          ref={ref}
          className={`w-full rounded-2xl bg-navy/50 border px-4 py-3 text-white placeholder:text-muted outline-none focus:ring-2 transition-all duration-200 ${border} ${className}`}
          {...props}
        />
        {error ? <p className="mt-1.5 text-sm text-red-400">{error}</p> : null}
      </label>
    );
  }
);
