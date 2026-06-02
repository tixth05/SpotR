"use client";

import { useEffect, useRef, useState } from "react";

const features = [
  {
    title: "Instant OUT Detection",
    description:
      "AI calls every disputed shot in real time. The moment the ball lands outside, every player's phone alerts simultaneously.",
    badge: {
      text: "Coming in App",
      bg: "#FF7F50",
      color: "#fff",
    },
    visual: "out",
  },
  {
    title: "Live Score Tracking",
    description:
      "Scores update instantly across all connected phones. Everyone sees the same score at the same time, always.",
    badge: {
      text: "Available Now",
      bg: "#00FF87",
      color: "#000",
    },
    visual: "score",
  },
  {
    title: "Match Replays",
    description:
      "Every disputed moment saved as an 8-second clip. Review it, share it, settle it for good.",
    badge: {
      text: "Coming in App",
      bg: "#FF7F50",
      color: "#fff",
    },
    visual: "replay",
  },
  {
    title: "ELO Rating System",
    description:
      "Your skill rating updates after every match. Track your progress over time and see where you stand.",
    badge: {
      text: "Available Now",
      bg: "#00FF87",
      color: "#000",
    },
    visual: "elo",
  },
  {
    title: "City Leaderboards",
    description:
      "See who is dominating courts in your city. Filter by sport. Compete with players near you.",
    badge: {
      text: "Available Now",
      bg: "#00FF87",
      color: "#000",
    },
    visual: "leaderboard",
  },
  {
    title: "Instant Room Sharing",
    description:
      "Create a match, get a 6-digit code, share via WhatsApp. Friends join in seconds - no download, no signup required.",
    badge: {
      text: "Available Now",
      bg: "#00FF87",
      color: "#000",
    },
    visual: "share",
  },
];

function PhoneVisual({ type }: { type: string }) {
  if (type === "out")
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            background: "#FF3B3B",
            borderRadius: 10,
            padding: "12px 20px",
            textAlign: "center",
            width: "100%",
            animation: "slideDown 2.5s ease infinite",
          }}
        >
          <div
            style={{
              color: "white",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            🚨 OUT!
          </div>

          <div
            style={{
              color: "rgba(255,255,255,0.8)",
              fontSize: 11,
            }}
          >
            Ball landed outside boundary
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 20,
            marginTop: 8,
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#9BA8C0", fontSize: 10 }}>Team A</div>

            <div
              style={{
                color: "white",
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1,
              }}
            >
              2
            </div>
          </div>

          <div style={{ color: "#9BA8C0", fontSize: 20 }}>-</div>

          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#9BA8C0", fontSize: 10 }}>Team B</div>

            <div
              style={{
                color: "#00FF87",
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1,
              }}
            >
              5
            </div>
          </div>
        </div>
      </div>
    );

  if (type === "score")
    return (
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 6,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#FF3B3B",
              animation: "pulse 1.5s ease infinite",
            }}
          />

          <div
            style={{
              color: "#FF3B3B",
              fontSize: 10,
              fontWeight: 600,
            }}
          >
            LIVE
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div>
            <div
              style={{
                color: "white",
                fontSize: 48,
                fontWeight: 800,
                lineHeight: 1,
              }}
            >
              11
            </div>

            <div
              style={{
                color: "#9BA8C0",
                fontSize: 10,
                marginTop: 4,
              }}
            >
              Team A
            </div>
          </div>

          <div style={{ color: "#1E2A3A", fontSize: 24 }}>:</div>

          <div>
            <div
              style={{
                color: "#00FF87",
                fontSize: 48,
                fontWeight: 800,
                lineHeight: 1,
              }}
            >
              9
            </div>

            <div
              style={{
                color: "#9BA8C0",
                fontSize: 10,
                marginTop: 4,
              }}
            >
              Team B
            </div>
          </div>
        </div>

        <div
          style={{
            color: "#9BA8C0",
            fontSize: 10,
            marginTop: 16,
          }}
        >
          Updated just now
        </div>
      </div>
    );

  if (type === "replay")
    return (
      <div>
        <div
          style={{
            color: "white",
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 12,
          }}
        >
          Match Events
        </div>

        {["12:34", "18:02", "31:15"].map((t, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "#0A0F1E",
              borderRadius: 8,
              padding: "8px 10px",
              marginBottom: 6,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span style={{ fontSize: 12 }}>🚨</span>

              <div>
                <div
                  style={{
                    color: "white",
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                >
                  OUT called
                </div>

                <div
                  style={{
                    color: "#9BA8C0",
                    fontSize: 9,
                  }}
                >
                  {t} into match
                </div>
              </div>
            </div>

            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "#00FF87",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "black",
                fontSize: 8,
                fontWeight: 700,
              }}
            >
              ▶
            </div>
          </div>
        ))}
      </div>
    );

  if (type === "elo")
    return (
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "#00FF87",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            fontWeight: 700,
            color: "black",
            margin: "0 auto 12px",
          }}
        >
          T
        </div>

        <div
          style={{
            color: "#9BA8C0",
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: 6,
          }}
        >
          ELO Rating
        </div>

        <div
          style={{
            color: "#00FF87",
            fontSize: 48,
            fontWeight: 800,
            lineHeight: 1,
          }}
        >
          1,247
        </div>

        <div
          style={{
            color: "#00FF87",
            fontSize: 11,
            marginTop: 8,
          }}
        >
          ↑ +25 after last match
        </div>
      </div>
    );

  if (type === "leaderboard")
    return (
      <div>
        <div
          style={{
            color: "white",
            fontSize: 12,
            fontWeight: 600,
            marginBottom: 10,
          }}
        >
          🏆 City Leaderboard
        </div>

        {[
          {
            rank: "🥇",
            name: "Rahul M.",
            elo: "1,450",
          },
          {
            rank: "🥈",
            name: "Priya S.",
            elo: "1,380",
          },
          {
            rank: "🥉",
            name: "Arjun K.",
            elo: "1,290",
          },
          {
            rank: "4",
            name: "You",
            elo: "1,247",
          },
        ].map((p, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: p.name === "You" ? "rgba(0,255,135,0.1)" : "#0A0F1E",
              border: p.name === "You" ? "1px solid rgba(0,255,135,0.3)" : "none",
              borderRadius: 8,
              padding: "7px 10px",
              marginBottom: 5,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span style={{ fontSize: 12 }}>{p.rank}</span>

              <div
                style={{
                  color: p.name === "You" ? "#00FF87" : "white",
                  fontSize: 11,
                  fontWeight: 500,
                }}
              >
                {p.name}
              </div>
            </div>

            <div
              style={{
                color: p.name === "You" ? "#00FF87" : "#9BA8C0",
                fontSize: 11,
              }}
            >
              {p.elo}
            </div>
          </div>
        ))}
      </div>
    );

  if (type === "share")
    return (
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            color: "#9BA8C0",
            fontSize: 10,
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: 10,
          }}
        >
          Match Code
        </div>

        <div
          style={{
            fontFamily: "monospace",
            fontSize: 36,
            fontWeight: 800,
            color: "#00FF87",
            letterSpacing: 6,
            marginBottom: 20,
          }}
        >
          A7X9K2
        </div>

        <div
          style={{
            background: "#25D366",
            color: "white",
            borderRadius: 10,
            padding: "10px 16px",
            fontSize: 12,
            fontWeight: 600,
            marginBottom: 12,
          }}
        >
          💬 Share via WhatsApp
        </div>

        <div
          style={{
            color: "#00FF87",
            fontSize: 11,
          }}
        >
          ✓ 3 players joined
        </div>
      </div>
    );

  return null;
}

export default function ScrollyFeatures() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [displayIdx, setDisplayIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observers = itemRefs.current.map((el) => {
      if (!el) return null;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-index"));
            if (idx >= 0 && idx < features.length) {
              setActiveIdx(idx);
            }
          }
        },
        {
          threshold: 0.6,
          rootMargin: "-20% 0px -20% 0px",
        }
      );

      observer.observe(el);
      return observer;
    });

    return () => observers.forEach((observer) => observer?.disconnect());
  }, []);

  useEffect(() => {
    setVisible(false);
    const timer = setTimeout(() => {
      setDisplayIdx(Math.min(activeIdx, features.length - 1));
      setVisible(true);
    }, 150);

    return () => clearTimeout(timer);
  }, [activeIdx]);

  useEffect(() => {
    const el = carouselRef.current;

    if (!el) return;

    const handler = () => {
      const idx = Math.round(el.scrollLeft / el.offsetWidth);
      setActiveIdx(idx);
    };

    el.addEventListener("scroll", handler, {
      passive: true,
    });

    return () => el.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    if (window.innerWidth > 768) return;
    const el = carouselRef.current;
    if (!el) return;
    let idx = 0;
    const id = setInterval(() => {
      idx = (idx + 1) % features.length;
      el.scrollTo({
        left: idx * (el.offsetWidth + 16),
        behavior: "smooth",
      });
      setActiveIdx(idx);
    }, 2500);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      style={{
        width: "100%",
        padding: "80px 0",
        background: "transparent",
        contain: "none",
      }}
    >
      <style>{`
        @keyframes slideDown {
          0%,100% {
            transform:translateY(-60px);
            opacity:0;
          }

          15%,75% {
            transform:translateY(0);
            opacity:1;
          }

          90% {
            transform:translateY(-60px);
            opacity:0;
          }
        }

        @keyframes pulse {
          0%,100% {
            opacity:1;
          }

          50% {
            opacity:0.3;
          }
        }

        .hide-sb::-webkit-scrollbar {
          display:none;
        }

        @media (max-width: 768px) {
          .scrolly-desktop {
            display:none !important;
          }

          .scrolly-mobile {
            display:block !important;
          }
        }
      `}</style>

      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "0 48px",
          contain: "none",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            fontSize: 38,
            fontWeight: 700,
            color: "white",
            marginBottom: 80,
          }}
        >
          Everything you need for a fair match
        </h2>

        <div
          className="scrolly-desktop"
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 380px",
            gap: 60,
            alignItems: "start",
          }}
        >
          <div style={{ minWidth: 0 }}>
            {features.map((feature, idx) => {
              const isActive = activeIdx === idx;
              return (
                <div
                  key={feature.title}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  data-index={idx}
                  onClick={() => setActiveIdx(idx)}
                  style={{
                    background: "#141B2D",
                    borderRadius: 20,
                    padding: 40,
                    border: `1px solid ${
                      isActive ? "rgba(0,255,135,0.4)" : "#1E2A3A"
                    }`,
                    marginBottom: 40,
                    minHeight: 280,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    cursor: "pointer",
                    transition: "border-color 300ms, opacity 300ms",
                    boxShadow: isActive
                      ? "0 0 40px rgba(0,255,135,0.06)"
                      : "none",
                    opacity: isActive ? 1 : 0.45,
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      alignSelf: "flex-start",
                      padding: "4px 12px",
                      borderRadius: 9999,
                      fontSize: 11,
                      fontWeight: 600,
                      marginBottom: 14,
                      background: feature.badge.bg,
                      color: feature.badge.color,
                    }}
                  >
                    {feature.badge.text}
                  </span>

                  <h3
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: "white",
                      lineHeight: 1.3,
                      marginBottom: 14,
                      margin: "0 0 14px 0",
                    }}
                  >
                    {feature.title}
                  </h3>

                  <p
                    style={{
                      fontSize: 15,
                      color: "#9BA8C0",
                      lineHeight: 1.75,
                      margin: 0,
                    }}
                  >
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div
            style={{
              position: "sticky",
              top: "calc(50vh - 260px)",
              height: 520,
              alignSelf: "flex-start",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <div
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
                  opacity: visible ? 1 : 0,
                  transition: "opacity 150ms ease",
                }}
              >
                <PhoneVisual
                  type={
                    features[Math.min(displayIdx, features.length - 1)]
                      ?.visual ?? "out"
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <div className="scrolly-mobile md:hidden" style={{ display: "none" }}>
          <div
            ref={carouselRef}
            className="hide-sb"
            style={{
              display: "flex",
              overflowX: "scroll",
              scrollSnapType: "x mandatory",
              WebkitOverflowScrolling: "touch",
              gap: 16,
              padding: "28px 6px 6px",
              paddingBottom: 16,
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {features.map((f, idx) => (
              <div
                key={idx}
                style={{
                  scrollSnapAlign: "center",
                  flexShrink: 0,
                  width: "calc(100vw - 64px)",
                  background: "#141B2D",
                  borderRadius: 24,
                  padding: 24,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    width: 160,
                    height: 320,
                    background: "#0A0F1E",
                    border: "2px solid #2A3A4A",
                    borderRadius: 28,
                    boxShadow: "0 0 0 5px #141B2D,0 0 0 7px #2A3A4A",
                    overflow: "hidden",
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: "28px 6px 6px",
                    marginBottom: 20,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: 60,
                      height: 18,
                      background: "#141B2D",
                      borderRadius: "0 0 12px 12px",
                    }}
                  />

                  <div
                    style={{
                      transform: "scale(0.72)",
                      transformOrigin: "top center",
                      width: "139%",
                      marginLeft: "-19.5%",
                    }}
                  >
                    <PhoneVisual type={f.visual} />
                  </div>
                </div>

                <h3
                  style={{
                    color: "white",
                    fontSize: 18,
                    fontWeight: 700,
                    textAlign: "center",
                    marginBottom: 8,
                  }}
                >
                  {f.title}
                </h3>

                <p
                  style={{
                    color: "#9BA8C0",
                    fontSize: 13,
                    textAlign: "center",
                    lineHeight: 1.6,
                    marginBottom: 12,
                  }}
                >
                  {f.description}
                </p>

                <span
                  style={{
                    background: f.badge.bg,
                    color: f.badge.color,
                    padding: "3px 12px",
                    borderRadius: 9999,
                    fontSize: 11,
                    fontWeight: 500,
                  }}
                >
                  {f.badge.text}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 6,
              marginTop: 16,
            }}
          >
            {features.map((_, i) => (
              <div
                key={i}
                style={{
                  height: 6,
                  borderRadius: 3,
                  background: activeIdx === i ? "#00FF87" : "#1E2A3A",
                  width: activeIdx === i ? 20 : 6,
                  transition: "all 300ms ease",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
