"use client";

import ScrollyFeatures from "@/components/ScrollyFeatures";
import { AnimatedGrid } from "@/components/landing/AnimatedGrid";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";

export function LandingContent() {
  const { user, isGuest } = useAuth();
  const loggedIn = Boolean(user) || isGuest;
  const primaryButtonLabel = loggedIn ? "Create Match" : "Get Started";
  const secondaryButtonLabel = loggedIn ? "Join a Match" : "Join Match";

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
            <MobileCourtVisualization />
            <div className="hero-actions mt-8 flex w-full max-w-sm flex-row items-center gap-4">
              <div className="flex-1">
                <Button href="/create" fullWidth>
                  {primaryButtonLabel}
                </Button>
              </div>
              <div className="flex-1">
                <Button href="/join" variant="outline" fullWidth>
                  {secondaryButtonLabel}
                </Button>
              </div>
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
          <div className="hero-phone-column">
            <HeroPhoneVisual />
          </div>
        </div>
        <style>{`
          @keyframes float {
            0%,100% { transform:translateY(0px); }
            50% { transform:translateY(-12px); }
          }

          @keyframes slideDown {
            0%,100% { transform:translateY(-20px); opacity:0; }
            15%,75% { transform:translateY(0); opacity:1; }
            90% { transform:translateY(-20px); opacity:0; }
          }

          @keyframes pulse {
            0%,100% { opacity:1; }
            50% { opacity:0.3; }
          }

          @keyframes trajectoryFade {
            0% { stroke-dashoffset: 160; opacity: 0; }
            35% { opacity: 1; }
            100% { stroke-dashoffset: 0; opacity: 1; }
          }

          @keyframes ballPop {
            0%, 45% { transform: scale(0); opacity: 0; }
            70% { transform: scale(1.16); opacity: 1; }
            100% { transform: scale(1); opacity: 1; }
          }

          @keyframes outPulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.82; }
          }

          @keyframes mobileCourtPath {
            0%, 10% { stroke-dashoffset: 220; opacity: 0; }
            18%, 78% { opacity: 1; }
            48%, 100% { stroke-dashoffset: 0; opacity: 1; }
          }

          @keyframes mobileBallTravel {
            0%, 10% {
              offset-distance: 0%;
              opacity: 0;
              transform: scale(0.7);
            }

            18% {
              opacity: 1;
            }

            48%, 78% {
              offset-distance: 100%;
              opacity: 1;
              transform: scale(1);
            }

            100% {
              offset-distance: 100%;
              opacity: 0;
              transform: scale(0.9);
            }
          }

          @keyframes mobileLandingPop {
            0%, 46% { opacity: 0; transform: scale(0.45); }
            54%, 84% { opacity: 1; transform: scale(1); }
            100% { opacity: 0; transform: scale(1.15); }
          }

          @keyframes mobileBoundaryFlash {
            0%, 52% { opacity: 0; }
            56%, 62%, 70%, 78% { opacity: 1; }
            59%, 66%, 74%, 100% { opacity: 0; }
          }

          @keyframes mobileOutBadge {
            0%, 60% { opacity: 0; transform: translateX(18px) scale(0.96); }
            68%, 88% { opacity: 1; transform: translateX(0) scale(1); }
            100% { opacity: 0; transform: translateX(0) scale(0.98); }
          }

          @keyframes mobileDecisionText {
            0%, 62% { opacity: 0.45; }
            72%, 92% { opacity: 1; }
            100% { opacity: 0.45; }
          }

          .hero-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            align-items: center;
            min-height: calc(100vh - 56px);
            max-width: 1100px;
            margin: 0 auto;
            padding: 0 48px;
            gap: 60px;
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

          .hero-phone {
            animation: float 4s ease-in-out infinite;
          }

          .hero-mobile-court {
            display: none;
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

            .hero-mobile-court {
              display: block;
              width: 100%;
              max-width: 420px;
              max-height: 260px;
              margin: 18px auto 0;
              padding: 12px;
              border: 1px solid rgba(0,255,135,0.18);
              border-radius: 18px;
              background: rgba(10,15,30,0.92);
              box-shadow:
                0 0 36px rgba(0,255,135,0.07),
                inset 0 1px 0 rgba(255,255,255,0.04);
            }

            .hero-court-trajectory {
              stroke-dasharray: 220;
              stroke-dashoffset: 220;
              animation: mobileCourtPath 4.8s ease-in-out infinite;
            }

            .hero-court-travel-ball {
              offset-path: path("M44 106 C102 28 184 30 264 52");
              offset-rotate: 0deg;
              transform-box: fill-box;
              transform-origin: center;
              animation: mobileBallTravel 4.8s ease-in-out infinite;
            }

            .hero-court-landing {
              transform-box: fill-box;
              transform-origin: center;
              animation: mobileLandingPop 4.8s ease-in-out infinite;
            }

            .hero-court-boundary-flash {
              animation: mobileBoundaryFlash 4.8s ease-in-out infinite;
            }

            .hero-court-out {
              transform-box: fill-box;
              transform-origin: center;
              animation: mobileOutBadge 4.8s ease-in-out infinite;
            }

            .hero-court-decision-text {
              animation: mobileDecisionText 4.8s ease-in-out infinite;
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
              margin-top: 18px;
            }

            .hero-trust-separator {
              display: none;
            }

            .hero-phone-column {
              display: none;
            }

          }

          @media (prefers-reduced-motion: reduce) {
            .hero-court-path,
            .hero-court-ball,
            .hero-court-out,
            .hero-court-trajectory,
            .hero-court-travel-ball,
            .hero-court-landing,
            .hero-court-boundary-flash,
            .hero-court-decision-text {
              animation: none;
              opacity: 1;
              stroke-dashoffset: 0;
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

function MobileCourtVisualization() {
  return (
    <div
      className="hero-mobile-court md:hidden"
      role="img"
      aria-label="AI decision visualization showing a ball landing outside the court boundary"
    >
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
          AI Decision
        </span>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B3B]" />
          <span className="text-[10px] font-semibold text-[#FF3B3B]">LIVE</span>
        </div>
      </div>

      <svg
        viewBox="0 0 320 154"
        className="block h-[154px] w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mobileCourtGlow" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#00FF87" stopOpacity="0.16" />
            <stop offset="60%" stopColor="#00FF87" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#FF3B3B" stopOpacity="0.08" />
          </linearGradient>
          <filter id="mobileBallGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect
          x="14"
          y="12"
          width="292"
          height="124"
          rx="14"
          fill="#0A0F1E"
          stroke="#1E2A3A"
          strokeWidth="1.5"
        />
        <rect
          x="28"
          y="24"
          width="244"
          height="100"
          rx="4"
          fill="url(#mobileCourtGlow)"
          stroke="#FFFFFF"
          strokeOpacity="0.58"
          strokeWidth="1.5"
        />
        <path d="M150 24V124" stroke="#FFFFFF" strokeOpacity="0.42" strokeWidth="1.25" />
        <path d="M28 74H272" stroke="#FFFFFF" strokeOpacity="0.34" strokeWidth="1.25" />
        <path d="M70 24V124" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" />
        <path d="M230 24V124" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" />
        <path d="M70 50H230" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" />
        <path d="M70 98H230" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1" />
        <path d="M28 24L272 124" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" />
        <path d="M272 24L28 124" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="1" />
        <path
          className="hero-court-boundary-flash"
          d="M272 24V124"
          stroke="#FF3B3B"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0"
          filter="url(#mobileBallGlow)"
        />
        <path
          className="hero-court-trajectory"
          d="M44 106 C102 28, 184 30, 264 52"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="7 7"
        />
        <circle
          className="hero-court-travel-ball"
          cx="0"
          cy="0"
          r="6"
          fill="#00FF87"
          filter="url(#mobileBallGlow)"
        />
        <circle
          className="hero-court-landing"
          cx="264"
          cy="52"
          r="7"
          fill="#00FF87"
          stroke="#0A0F1E"
          strokeWidth="3"
          filter="url(#mobileBallGlow)"
        />
        <g className="hero-court-out">
          <rect
            x="238"
            y="70"
            width="58"
            height="28"
            rx="9"
            fill="#FF3B3B"
            filter="url(#mobileBallGlow)"
          />
          <text
            x="267"
            y="88"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13"
            fontWeight="800"
          >
            OUT
          </text>
        </g>
      </svg>

      <p className="hero-court-decision-text mt-2 text-center text-[13px] leading-5 text-[#9BA8C0]">
        AI detected the ball landed{" "}
        <span className="font-semibold text-[#FF3B3B]">outside</span>.
      </p>
    </div>
  );
}

function HeroPhoneVisual() {
  return (
    <div
      className="hero-phone"
      style={{
        width: 260,
        height: 520,
        background: "#0D1320",
        border: "2px solid #2A3A4A",
        borderRadius: 44,
        boxShadow:
          "0 0 0 8px #141B2D, 0 0 0 10px #2A3A4A, 0 40px 100px rgba(0,0,0,0.7)",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: 90,
          height: 28,
          background: "#141B2D",
          borderRadius: "0 0 18px 18px",
          zIndex: 2,
        }}
      />

      <div
        style={{
          padding: "44px 18px 18px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
              padding: "0 4px",
            }}
          >
            <span style={{ color: "#8892A4", fontSize: 10 }}>
              SpotR Live
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#FF3B3B",
                  animation: "pulse 1.5s ease infinite",
                }}
              />
              <span
                style={{
                  color: "#FF3B3B",
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                LIVE
              </span>
            </div>
          </div>

          <div
            style={{
              background: "#0A0F1E",
              borderRadius: 12,
              padding: "14px 10px",
              marginBottom: 10,
              display: "flex",
              justifyContent: "space-around",
              alignItems: "center",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#9BA8C0", fontSize: 9, marginBottom: 2 }}>
                TEAM A
              </div>
              <div
                style={{
                  color: "white",
                  fontSize: 36,
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                7
              </div>
            </div>

            <div style={{ color: "#1E2A3A", fontSize: 16 }}>vs</div>

            <div style={{ textAlign: "center" }}>
              <div style={{ color: "#9BA8C0", fontSize: 9, marginBottom: 2 }}>
                TEAM B
              </div>
              <div
                style={{
                  color: "#00FF87",
                  fontSize: 36,
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                11
              </div>
            </div>
          </div>

          <div
            style={{
              background: "#FF3B3B",
              borderRadius: 10,
              padding: "10px 14px",
              marginBottom: 10,
              display: "flex",
              alignItems: "center",
              gap: 8,
              animation: "slideDown 3s ease infinite",
            }}
          >
            <span style={{ fontSize: 16 }}>🚨</span>
            <div>
              <div
                style={{
                  color: "white",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                OUT!
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.7)",
                  fontSize: 9,
                }}
              >
                Ball outside boundary
              </div>
            </div>
            <div
              style={{
                marginLeft: "auto",
                background: "rgba(255,255,255,0.2)",
                borderRadius: 6,
                padding: "3px 8px",
                color: "white",
                fontSize: 9,
              }}
            >
              0.3s ago
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 10px",
              background: "#0A0F1E",
              borderRadius: 10,
            }}
          >
            <div style={{ display: "flex" }}>
              {["T", "R", "A"].map((l, i) => (
                <div
                  key={i}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: ["#00FF87", "#534AB7", "#FF7F50"][i],
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 8,
                    fontWeight: 700,
                    color: "black",
                    marginLeft: i > 0 ? -6 : 0,
                    border: "1.5px solid #141B2D",
                  }}
                >
                  {l}
                </div>
              ))}
            </div>
            <span style={{ color: "#9BA8C0", fontSize: 10 }}>
              3 players watching
            </span>
            <div
              style={{
                marginLeft: "auto",
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#00FF87",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
