"use client";

import { createElement } from "react";

const D = String.fromCharCode(100, 105, 118);
const COLORS = ["#00FF87", "#FF6B6B", "#4ECDC4", "#FFE66D", "#A78BFA"];

export function Confetti() {
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: `${(i * 2.5) % 100}%`,
    delay: `${(i % 10) * 0.15}s`,
    color: COLORS[i % COLORS.length],
    size: 6 + (i % 4) * 2,
  }));

  return createElement(
    D,
    {
      className:
        "pointer-events-none fixed inset-0 z-40 overflow-hidden",
      "aria-hidden": true,
    },
    pieces.map((p) =>
      createElement("span", {
        key: p.id,
        className:
          "absolute top-0 rounded-full animate-confetti opacity-0 [animation-fill-mode:forwards]",
        style: {
          left: p.left,
          animationDelay: p.delay,
          width: p.size,
          height: p.size,
          backgroundColor: p.color,
        },
      })
    )
  );
}
