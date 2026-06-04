"use client";

import { createElement, useEffect, useState } from "react";

const D = String.fromCharCode(100, 105, 118);

interface OutBannerProps {
  visible: boolean;
  onDismiss: () => void;
}

export function OutBanner({ visible, onDismiss }: OutBannerProps) {
  const [phase, setPhase] = useState<"hidden" | "show" | "hide">("hidden");

  useEffect(() => {
    if (!visible) return;
    setPhase("show");
    const t = setTimeout(() => setPhase("hide"), 2700);
    const t2 = setTimeout(() => {
      setPhase("hidden");
      onDismiss();
    }, 3000);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [visible, onDismiss]);

  if (phase === "hidden") return null;

  return createElement(
    D,
    {
      className: `fixed left-0 right-0 top-14 z-50 mx-auto max-w-[480px] px-4 ${
        phase === "show" ? "animate-slide-down" : "animate-slide-up-out"
      }`,
    },
    createElement(
      D,
      {
        className:
          "out-bang rounded-2xl bg-red-600 px-4 py-3 text-center text-sm font-bold text-white shadow-lg",
      },
      "OUT! — Ball landed outside"
    )
  );
}
