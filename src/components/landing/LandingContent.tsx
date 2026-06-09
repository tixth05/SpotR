"use client";

import ScrollyFeatures from "@/components/ScrollyFeatures";
import { AnimatedGrid } from "@/components/landing/AnimatedGrid";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import CourtVisual from '@/components/landing/CourtVisual';

export function LandingContent() {
  const { user, isGuest } = useAuth();

  let primaryHref = "/create";
  let primaryLabel = "Create Match";
  let secondaryHref = "/join";
  let secondaryLabel = "Join Match";

  if (isGuest) {
    primaryHref = "/join";
    primaryLabel = "Join Match";
    secondaryHref = "/signup";
    secondaryLabel = "Create Account";
  } else if (!user) {
    primaryHref = "/create";
    primaryLabel = "Create Match";
    secondaryHref = "/join";
    secondaryLabel = "Join Match";
  } else {
    primaryHref = "/create";
    primaryLabel = "Create Match";
    secondaryHref = "/join";
    secondaryLabel = "Join Match";
  }

  return (
    <main className="bg-navy">
      <section className="relative">
        <AnimatedGrid />
        <div
          className="hero-grid relative z-10"
          style={{ overflow: "visible" }}
        >
          <div className="hero-copy">
            <h1 className="font-heading font-extrabold leading-tight text-white">
              Play the Sport. We handle the{" "}
              <span className="text-accent">ARGUMENTS.</span>
            </h1>
            <p className="hero-subheadline text-lg" style={{ color: "#9BA8C0" }}>
              Real-time dispute resolution for every sport.
            </p>
            <div className="hero-actions mt-8 flex w-full max-w-sm flex-row items-center gap-4">
              <div className="flex-1">
                <Button href={primaryHref} fullWidth>
                  {primaryLabel}
                </Button>
              </div>
              <div className="flex-1">
                <Button href={secondaryHref} variant="outline" fullWidth>
                  {secondaryLabel}
                </Button>
              </div>
            </div>
            <div className="md:hidden mt-4">
              <CourtVisual />
            </div>
            <div className="hero-trust-row">
              <span style={{ color: "#9BA8C0", fontSize: 13 }}>
                ✓ Free to start
              </span>
              <span className="hero-trust-separator" style={{ color: "#1E2A3A" }}>·</span>
              <span style={{ color: "#9BA8C0", fontSize: 13 }}>
                ✓ No download needed
              </span>
              <span className="hero-trust-separator" style={{ color: "#1E2A3A" }}>·</span>
              <span style={{ color: "#9BA8C0", fontSize: 13 }}>
                ✓ Works on any phone
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center justify-center">
            <CourtVisual />
          </div>
        </div>
        <style>{`
          .hero-grid {
            display: grid;
            grid-template-columns: 1.1fr 0.9fr;
            align-items: center;
            min-height: calc(100vh - 56px);
            max-width: 1600px;
            margin: 0 auto;
            padding: 0 48px;
            gap: 80px;
          }

          .hero-copy {
            text-align: left;
          }

          .hero-copy h1 {
            font-size: clamp(36px, 5vw, 72px);
          }

          .hero-copy > p {
            margin-top: 24px;
          }

          .hero-trust-row {
            display: flex;
            gap: 20px;
            align-items: center;
            flex-wrap: wrap;
            margin-top: 24px;
          }

          .hero-phone-column {
            display: flex;
            justify-content: center;
          }

          @media (max-width: 768px) {
            .hero-grid {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: calc(100vh - 56px);
              padding: 20px 20px 28px;
              gap: 0;
            }

            .hero-copy {
              text-align: center;
              width: 100%;
            }

            .hero-copy h1 {
              font-size: clamp(48px, 12vw, 56px);
              font-weight: 800;
              letter-spacing: -0.02em;
            }

            .hero-subheadline {
              color: #9BA8C0 !important;
              font-size: 15px !important;
              font-weight: 400;
              line-height: 1.6;
              margin-top: 14px;
            }

            .hero-actions {
              max-width: none;
              flex-direction: column;
              gap: 12px;
              margin-top: 18px;
            }

            .hero-actions > div {
              width: 100%;
            }

            .hero-trust-row {
              justify-content: center;
              gap: 8px 16px;
              margin-top: 16px;
            }

            .hero-trust-separator {
              display: none;
            }

            .hero-phone-column {
              display: none;
            }

          }
        `}</style>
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
            maxWidth: 1600,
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
              color: "#9BA8C0",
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
                  color: "#9BA8C0",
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
                  color: "#9BA8C0",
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
                      color: "#9BA8C0",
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
                  color: "#9BA8C0",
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
                  color: "#9BA8C0",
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
                    color: "#9BA8C0",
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

