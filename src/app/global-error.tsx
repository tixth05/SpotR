"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { logger } from "@/lib/logger";

// global-error.tsx must include <html><body> since it replaces the root layout
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    const refId = logger.critical({
      message: error.message || "Global Error Boundary Caught Exception",
      error: String(error),
      stack: error.stack,
    });
    if (refId) setReferenceId(refId);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: "#0a0f1e",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, sans-serif",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "2rem 1rem",
          textAlign: "center",
          boxSizing: "border-box",
        }}
      >
        {/* Logo */}
        <a href="/" style={{ display: "block", marginBottom: "3rem", opacity: 0.9 }}>
          <img
            src="/logo.png"
            alt="SpotR"
            style={{ height: 32, width: "auto" }}
          />
        </a>

        {/* Icon */}
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: "50%",
            border: "1px solid rgba(239,68,68,0.2)",
            background: "rgba(239,68,68,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2.25rem",
            marginBottom: "1.5rem",
          }}
        >
          🛑
        </div>

        {/* Badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            borderRadius: 999,
            border: "1px solid rgba(239,68,68,0.2)",
            background: "rgba(239,68,68,0.06)",
            padding: "0.375rem 1rem",
            marginBottom: "1.25rem",
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#ef4444",
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontSize: "0.7rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "#ef4444",
            }}
          >
            Critical Error
          </span>
        </div>

        <h1
          style={{
            fontSize: "clamp(1.5rem, 4vw, 2rem)",
            fontWeight: 700,
            color: "#ffffff",
            margin: "0 0 0.75rem",
            letterSpacing: "-0.02em",
          }}
        >
          A Critical Error Occurred
        </h1>
        <p
          style={{
            color: "#9BA8C0",
            fontSize: "0.95rem",
            lineHeight: 1.7,
            maxWidth: 360,
            margin: "0 auto 2.5rem",
          }}
        >
          The application encountered an unexpected problem and couldn&apos;t recover.
          Reloading should resolve it.
        </p>

        {/* Reference ID */}
        {referenceId && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.04)",
              padding: "0.625rem 1rem",
              marginBottom: "2rem",
            }}
          >
            <span style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9BA8C0" }}>
              Ref:
            </span>
            <span style={{ fontFamily: "monospace", fontSize: "0.8rem", fontWeight: 700, color: "#00ff87" }}>
              {referenceId}
            </span>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", width: "100%", maxWidth: 280 }}>
          <button
            onClick={() => reset()}
            style={{
              width: "100%",
              padding: "0.75rem 1.5rem",
              borderRadius: 12,
              background: "#00ff87",
              color: "#0a0f1e",
              fontWeight: 700,
              fontSize: "0.875rem",
              border: "none",
              cursor: "pointer",
              transition: "transform 0.15s, box-shadow 0.15s",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.transform = "scale(1.03)";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.transform = "scale(1)";
            }}
          >
            Reload Application
          </button>
          <a
            href="/"
            style={{
              width: "100%",
              padding: "0.75rem 1.5rem",
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.05)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.875rem",
              textDecoration: "none",
              boxSizing: "border-box",
              display: "block",
            }}
          >
            Back to Home
          </a>
        </div>

        {/* Decorative court line */}
        <div style={{ marginTop: "4rem", display: "flex", alignItems: "center", gap: "1rem", opacity: 0.12 }}>
          <div style={{ height: 1, width: 64, background: "white" }} />
          <div style={{ height: 8, width: 8, borderRadius: "50%", border: "2px solid white" }} />
          <div style={{ height: 1, width: 64, background: "white" }} />
        </div>
      </body>
    </html>
  );
}
