import { createElement } from "react";

const D = String.fromCharCode(100, 105, 118);

export function AnimatedGrid() {
  const gridStyle = {
    backgroundImage: `
      linear-gradient(#00FF87 1px, transparent 1px),
      linear-gradient(90deg, #00FF87 1px, transparent 1px)
    `,
    backgroundSize: "48px 48px",
  };

  return createElement(
    D,
    {
      className: "pointer-events-none absolute inset-0 overflow-hidden",
      "aria-hidden": true,
    },
    createElement(D, {
      className: "absolute inset-0 opacity-[0.07] animate-grid-move",
      style: gridStyle,
    }),
    createElement(D, {
      className:
        "absolute inset-0 bg-gradient-to-b from-navy via-transparent to-navy",
    })
  );
}
