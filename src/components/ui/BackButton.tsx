"use client";

import { useRouter } from "next/navigation";

interface BackButtonProps {
  href: string;
  label: string;
}

export default function BackButton({ href, label }: BackButtonProps) {
  const router = useRouter();

  return (
    <button
      className="app-back-button"
      onClick={() => router.push(href)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: "none",
        border: "none",
        color: "#9BA8C0",
        fontSize: 13,
        cursor: "pointer",
        padding: "0 0 20px 0",
        transition: "color 200ms, gap 200ms",
        fontFamily: "inherit",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = "#fff";
        e.currentTarget.style.gap = "10px";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = "#9BA8C0";
        e.currentTarget.style.gap = "6px";
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M10 3L5 8L10 13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </button>
  );
}
