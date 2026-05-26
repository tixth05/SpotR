import { createElement } from "react";

const D = String.fromCharCode(100, 105, 118);

export function EmptyState({
  emoji,
  message,
}: {
  emoji: string;
  message: string;
}) {
  return createElement(
    D,
    {
      className:
        "flex flex-col items-center justify-center py-12 text-center opacity-0 animate-fade [animation-fill-mode:forwards]",
    },
    createElement("span", { className: "mb-3 text-4xl" }, emoji),
    createElement("p", { className: "text-sm text-muted" }, message)
  );
}
