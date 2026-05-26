"use client";

import { createElement, useEffect, useRef, useState } from "react";

const D = String.fromCharCode(100, 105, 118);

interface ScorePanelProps {
  team: string;
  score: number;
  side: "left" | "right";
  onIncrement: () => void;
  onDecrement: () => void;
}

export function ScorePanel({
  team,
  score,
  side,
  onIncrement,
  onDecrement,
}: ScorePanelProps) {
  const [pulse, setPulse] = useState(false);
  const prevRef = useRef(score);

  useEffect(() => {
    if (score !== prevRef.current) {
      prevRef.current = score;
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 250);
      return () => clearTimeout(t);
    }
  }, [score]);

  const border =
    side === "left" ? "border-r border-white/10" : "border-l border-white/10";

  const btnClass =
    "flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-bold transition-all duration-200 active:scale-95";

  return createElement(
    "section",
    {
      className: `flex flex-1 flex-col items-center justify-between py-6 ${border}`,
    },
    createElement("h2", { className: "text-sm font-medium text-muted" }, team),
    createElement(
      "p",
      {
        className: `text-8xl font-bold text-white transition-transform duration-200 ${
          pulse ? "animate-score-pulse" : ""
        }`,
      },
      String(score)
    ),
    createElement(
      D,
      { className: "flex gap-4" },
      createElement(
        "button",
        {
          type: "button",
          onClick: onDecrement,
          className: `${btnClass} bg-card text-white hover:bg-card/80`,
          "aria-label": `Decrease ${team} score`,
        },
        "−"
      ),
      createElement(
        "button",
        {
          type: "button",
          onClick: onIncrement,
          className: `${btnClass} bg-accent text-navy hover:brightness-110`,
          "aria-label": `Increase ${team} score`,
        },
        "+"
      )
    )
  );
}
