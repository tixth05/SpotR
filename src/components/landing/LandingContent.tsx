"use client";

import ScrollyFeatures from "@/components/ScrollyFeatures";
import { AnimatedGrid } from "@/components/landing/AnimatedGrid";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";

export function LandingContent() {
  const { user, isGuest } = useAuth();
  const loggedIn = Boolean(user) || isGuest;

  return (
    <main className="bg-navy">
      <section className="relative">
        <AnimatedGrid />
        <div
          className="relative z-10 mx-auto flex min-h-[calc(100vh-56px)] max-w-5xl flex-col items-center justify-center gap-6 px-6 text-center"
          style={{ overflow: "visible" }}
        >
          <h1 className="font-syne text-[clamp(28px,6vw,72px)] font-extrabold leading-tight text-white">
            Play the Sport. We handle the{" "}
            <span className="text-accent">ARGUMENTS.</span>
          </h1>
          <p className="text-lg text-gray-600">
            AI-powered line detection for every court.
          </p>
          {loggedIn ? (
            <div className="mt-8 flex w-full max-w-sm flex-row items-center gap-4">
              <div className="flex-1">
                <Button href="/create" fullWidth>
                  Create Match
                </Button>
              </div>
              <div className="flex-1">
                <Button href="/join" variant="outline" fullWidth>
                  Join a Match
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-8 flex w-full max-w-sm flex-row items-center gap-4">
              <div className="flex-1">
                <Button href="/create" fullWidth>
                  Get Started
                </Button>
              </div>
              <div className="flex-1">
                <Button href="/join" variant="outline" fullWidth>
                  Join Match
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        id="how-it-works"
        style={{
          padding: "80px 0",
          background: "transparent",
        }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: "0 auto",
            padding: "0 48px",
          }}
        >
          <h2
            style={{
              textAlign: "center",
              fontSize: 36,
              fontWeight: 700,
              color: "white",
              marginBottom: 12,
            }}
          >
            How SpotR works
          </h2>
          <p
            style={{
              textAlign: "center",
              color: "#8892A4",
              fontSize: 16,
              marginBottom: 56,
            }}
          >
            Set up in 30 seconds. No hardware required.
          </p>

          <div
            className="how-it-works-top"
            style={{
              background: "#141B2D",
              borderRadius: 20,
              padding: "48px 56px",
              border: "1px solid #1E2A3A",
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 40,
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#00FF87",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 16,
                }}
              >
                Step 01
              </div>
              <h3
                style={{
                  fontSize: 32,
                  fontWeight: 700,
                  color: "white",
                  marginBottom: 16,
                  lineHeight: 1.2,
                }}
              >
                Create a room
              </h3>
              <p
                style={{
                  fontSize: 16,
                  color: "#8892A4",
                  lineHeight: 1.7,
                  maxWidth: 420,
                }}
              >
                Open SpotR, pick your sport - pickleball, tennis, badminton,
                cricket and more. A unique 6-digit room code is generated
                instantly. No setup, no configuration.
              </p>
            </div>
            <div
              style={{
                width: 280,
                height: 160,
                background: "#0A0F1E",
                borderRadius: 16,
                border: "1px solid #1E2A3A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  fontFamily: "monospace",
                  fontSize: 40,
                  fontWeight: 800,
                  color: "#00FF87",
                  letterSpacing: 6,
                }}
              >
                A7X9K2
              </div>
            </div>
          </div>

          <div
            className="how-it-works-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 16,
            }}
          >
            <div
              style={{
                background: "#141B2D",
                borderRadius: 20,
                padding: "36px 32px",
                border: "1px solid #1E2A3A",
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#00FF87",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Step 02
              </div>
              <h3
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "white",
                  marginBottom: 12,
                  lineHeight: 1.3,
                }}
              >
                Share the code
              </h3>
              <p
                style={{
                  fontSize: 14,
                  color: "#8892A4",
                  lineHeight: 1.7,
                }}
              >
                Send the code via WhatsApp. Anyone with the link joins
                instantly - no account needed.
              </p>
              <div
                style={{
                  marginTop: 24,
                  background: "#0A0F1E",
                  borderRadius: 12,
                  padding: "14px 16px",
                  border: "1px solid #1E2A3A",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "#25D366",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "white",
                    flexShrink: 0,
                  }}
                >
                  WA
                </div>
                <div>
                  <div
                    style={{
                      color: "white",
                      fontSize: 12,
                      fontWeight: 500,
                    }}
                  >
                    Join my SpotR match!
                  </div>
                  <div
                    style={{
                      color: "#8892A4",
                      fontSize: 11,
                      marginTop: 2,
                    }}
                  >
                    Code: A7X9K2
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#141B2D",
                borderRadius: 20,
                padding: "36px 32px",
                border: "1px solid #1E2A3A",
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#00FF87",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Step 03
              </div>
              <h3
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "white",
                  marginBottom: 12,
                  lineHeight: 1.3,
                }}
              >
                Mount your device
              </h3>
              <p
                style={{
                  fontSize: 14,
                  color: "#8892A4",
                  lineHeight: 1.7,
                }}
              >
                Place your phone on a stand pointing at the court. Tap the 4
                corner points to set boundaries.
              </p>
              <div
                style={{
                  marginTop: 24,
                  background: "#0A0F1E",
                  borderRadius: 12,
                  padding: 16,
                  border: "1px solid #1E2A3A",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 4,
                }}
              >
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    style={{
                      height: 40,
                      borderRadius: 6,
                      border: "1px dashed rgba(0,255,135,0.4)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "#00FF87",
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                background: "#141B2D",
                borderRadius: 20,
                padding: "36px 32px",
                border: "1px solid #1E2A3A",
                borderColor: "rgba(0,255,135,0.2)",
                boxShadow: "0 0 40px rgba(0,255,135,0.04)",
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#00FF87",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                Step 04
              </div>
              <h3
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "white",
                  marginBottom: 12,
                  lineHeight: 1.3,
                }}
              >
                Play - we handle the rest
              </h3>
              <p
                style={{
                  fontSize: 14,
                  color: "#8892A4",
                  lineHeight: 1.7,
                }}
              >
                SpotR tracks every shot. When the ball lands out, every player
                hears it instantly.
              </p>
              <div
                style={{
                  marginTop: 24,
                  background: "#0A0F1E",
                  borderRadius: 12,
                  padding: "14px 16px",
                  border: "1px solid rgba(255,59,59,0.3)",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#FF3B3B",
                    animation: "pulse 1.5s ease infinite",
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    color: "white",
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  OUT detected
                </div>
                <div
                  style={{
                    marginLeft: "auto",
                    color: "#8892A4",
                    fontSize: 11,
                  }}
                >
                  0.3s ago
                </div>
              </div>
            </div>
          </div>

          <style>{`
            @media (max-width: 768px) {
              .how-it-works-top {
                flex-direction: column !important;
              }
              .how-it-works-top > div:last-child {
                width: 100% !important;
              }
              .how-it-works-grid {
                grid-template-columns: 1fr !important;
              }
            }
          `}</style>
        </div>
      </section>

      <ScrollyFeatures />
    </main>
  );
}
