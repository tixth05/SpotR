"use client";

import {
  createElement,
  useRef,
  type KeyboardEvent,
  type ClipboardEvent,
} from "react";

const D = String.fromCharCode(100, 105, 118);

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  shake?: boolean;
}

export function OtpInput({ value, onChange, shake }: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(6, " ").split("").slice(0, 6);

  const setDigit = (index: number, char: string) => {
    const arr = value.padEnd(6, " ").split("").slice(0, 6);
    arr[index] = char;
    const next = arr.join("").replace(/ /g, "").slice(0, 6);
    onChange(next);
  };

  const focusAt = (i: number) => {
    refs.current[i]?.focus();
  };

  const handleKey = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]?.trim()) {
        setDigit(index, "");
      } else if (index > 0) {
        setDigit(index - 1, "");
        focusAt(index - 1);
      }
    } else if (/^\d$/.test(e.key)) {
      e.preventDefault();
      setDigit(index, e.key);
      if (index < 5) focusAt(index + 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(pasted);
    focusAt(Math.min(pasted.length, 5));
  };

  const inputs = digits.map((d, i) =>
    createElement("input", {
      key: i,
      ref: (el: HTMLInputElement | null) => {
        refs.current[i] = el;
      },
      type: "text",
      inputMode: "numeric",
      maxLength: 1,
      value: d.trim(),
      onClick: () => focusAt(i),
      onFocus: () => focusAt(i),
      onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => handleKey(i, e),
      onPaste: handlePaste,
      onChange: () => {},
      className: `h-14 w-11 rounded-2xl border-2 bg-card text-center text-2xl font-mono font-bold text-white outline-none transition-all duration-200 focus:border-accent focus:ring-2 focus:ring-accent/30 ${
        d.trim() ? "border-accent" : "border-white/10"
      }`,
    })
  );

  return createElement(
    D,
    {
      className: `flex justify-center gap-2 ${shake ? "animate-shake" : ""}`,
      role: "group",
      "aria-label": "Room code",
    },
    ...inputs
  );
}
