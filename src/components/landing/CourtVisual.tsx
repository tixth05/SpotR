'use client';
import { useEffect, useState } from 'react';

export default function CourtVisual() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setTick(t => t + 1);
    }, 50);
    return () => clearInterval(id);
  }, []);

  // Full animation cycle = 100 ticks = 5 seconds
  const t = tick % 100;

  // Ball travels from bottom-left (near side)
  // across net to top-right (far side) 
  // then lands OUTSIDE the right boundary
  
  // Phase 0-35: ball travels from near side to net
  // Phase 35-55: ball crosses net arc (bouncing up)
  // Phase 55-70: ball descends on far side
  // Phase 70-100: OUT detected, hold

  const getBallPosition = () => {
    if (t < 35) {
      // Near side: starts bottom center, moves to net
      const p = t / 35;
      const x = 250 + p * 80;   // 250 → 330
      const y = 200 + p * (-65); // 200 → 135
      return { x, y, size: 8 - p * 2, visible: true };
    } else if (t < 55) {
      // Arc over net — highest point mid-air
      const p = (t - 35) / 20;
      const x = 330 + p * 90;   // 330 → 420
      // parabolic arc: goes up then comes down
      const arcY = -30 * Math.sin(p * Math.PI);
      const y = 135 + p * (-40) + arcY; // 135 → 95 + arc
      return { x, y, size: 6 - p * 1.5, visible: true };
    } else if (t < 70) {
      // Descending on far side — outside boundary
      const p = (t - 55) / 15;
      const x = 420 + p * 30;   // 420 → 450 (outside boundary ~435)
      const y = 95 + p * 35;    // 95 → 130
      return { x, y, size: 5, visible: true };
    } else {
      // Landed outside — stays at impact point
      return { x: 450, y: 130, size: 5, visible: true };
    }
  };

  const ball = getBallPosition();
  const isOut = t >= 65;
  const showAlert = t >= 70;
  const showImpact = t >= 65 && t < 72;

  // Trail points
  const trail = t > 5 ? [
    getBallAtTick(Math.max(0, t - 8)),
    getBallAtTick(Math.max(0, t - 5)),
    getBallAtTick(Math.max(0, t - 2)),
  ] : [];

  function getBallAtTick(tick: number) {
    const t2 = tick % 100;
    if (t2 < 35) {
      const p = t2 / 35;
      return { x: 250 + p * 80, y: 200 + p * (-65) };
    } else if (t2 < 55) {
      const p = (t2 - 35) / 20;
      const arcY = -30 * Math.sin(p * Math.PI);
      return { x: 330 + p * 90, y: 135 + p * (-40) + arcY };
    } else if (t2 < 70) {
      const p = (t2 - 55) / 15;
      return { x: 420 + p * 30, y: 95 + p * 35 };
    }
    return { x: 450, y: 130 };
  }

  return (
    <div style={{
      width: '100%',
      maxWidth: 500,
      background: '#0A0F1E',
      borderRadius: 20,
      padding: '14px 14px 12px',
      border: `1px solid ${showAlert 
        ? 'rgba(255,59,59,0.5)' 
        : '#1E2A3A'}`,
      transition: 'border-color 300ms, box-shadow 300ms',
      boxShadow: showAlert 
        ? '0 0 30px rgba(255,59,59,0.1)' 
        : 'none',
    }}>
      <style>{`
        @keyframes livePulse {
          0%,100%{opacity:1;transform:scale(1)}
          50%{opacity:0.3;transform:scale(0.6)}
        }
        @keyframes alertIn {
          0%{opacity:0;transform:translateY(6px)}
          100%{opacity:1;transform:translateY(0)}
        }
        @keyframes redBlink {
          0%,100%{opacity:1}50%{opacity:0.6}
        }
      `}</style>

      {/* Header */}
      <div style={{
        display:'flex',justifyContent:'space-between',
        alignItems:'center',marginBottom:10,
      }}>
        <span style={{
          color:'#00FF87',fontSize:10,fontWeight:700,
          letterSpacing:'0.1em',textTransform:'uppercase',
        }}>AI Detection</span>
        <div style={{display:'flex',alignItems:'center',gap:4}}>
          <div style={{
            width:6,height:6,borderRadius:'50%',
            background:'#FF3B3B',
            animation:'livePulse 1.2s ease infinite',
          }}/>
          <span style={{
            color:'#FF3B3B',fontSize:10,
            fontWeight:700,letterSpacing:'0.06em',
          }}>LIVE</span>
        </div>
      </div>

      {/* Court SVG */}
      <div style={{
        position:'relative',
        width:'100%',paddingBottom:'54%',
        marginBottom:10,
        borderRadius:12,
        overflow:'hidden',
        background:'#060D1A',
      }}>
        <svg
          viewBox="0 0 500 270"
          style={{
            position:'absolute',
            top:0,left:0,
            width:'100%',height:'100%',
          }}
        >
          <defs>
            <linearGradient id="cg" x1="0" y1="0" 
              x2="0" y2="1">
              <stop offset="0%" stopColor="#0A1E32"/>
              <stop offset="100%" stopColor="#071422"/>
            </linearGradient>
            <linearGradient id="outZone" 
              x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" 
                stopColor="#FF3B3B" stopOpacity="0"/>
              <stop offset="100%" 
                stopColor="#FF3B3B" stopOpacity="0.18"/>
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" 
                result="b"/>
              <feMerge>
                <feMergeNode in="b"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="softGlow">
              <feGaussianBlur stdDeviation="2" 
                result="b"/>
              <feMerge>
                <feMergeNode in="b"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Court floor */}
          <polygon
            points="60,255 440,255 390,25 110,25"
            fill="url(#cg)"
          />

          {/* ── COURT LINES ── */}

          {/* Outer boundary */}
          <polygon
            points="60,255 440,255 390,25 110,25"
            fill="none"
            stroke={isOut ? '#FF3B3B' : '#00CC66'}
            strokeWidth={isOut ? "2" : "1.5"}
            style={{
              filter: isOut
                ? 'drop-shadow(0 0 6px rgba(255,59,59,0.8))'
                : 'drop-shadow(0 0 4px rgba(0,204,102,0.5))',
              transition: 'stroke 400ms',
              animation: isOut 
                ? 'redBlink 0.8s ease infinite' 
                : 'none',
            }}
          />

          {/* Left doubles sideline */}
          <line x1="95" y1="255" x2="128" y2="25"
            stroke="#1A3A5C" strokeWidth="1"/>
          {/* Right doubles sideline */}
          <line x1="405" y1="255" x2="372" y2="25"
            stroke="#1A3A5C" strokeWidth="1"/>

          {/* Service line near (bottom half) */}
          <line x1="90" y1="195" x2="410" y2="195"
            stroke="#1A3A5C" strokeWidth="1"/>
          {/* Service line far (top half) */}
          <line x1="138" y1="90" x2="362" y2="90"
            stroke="#1A3A5C" strokeWidth="1"/>

          {/* Center line (T) */}
          <line x1="250" y1="25" x2="250" y2="255"
            stroke="#1A3A5C" strokeWidth="1"
            strokeDasharray="6 4"/>

          {/* ── NET ── */}
          {/* Net shadow */}
          <line x1="55" y1="143" x2="445" y2="143"
            stroke="#000" strokeWidth="6" 
            strokeOpacity="0.5"/>

          {/* Net post left */}
          <rect x="52" y="128" width="7" height="28"
            rx="2" fill="#2A4A70"/>
          {/* Net post right */}
          <rect x="441" y="128" width="7" height="28"
            rx="2" fill="#2A4A70"/>

          {/* Net band (white stripe) */}
          <line x1="52" y1="138" x2="449" y2="138"
            stroke="#FFFFFF" strokeWidth="2.5"
            strokeOpacity="0.7"/>

          {/* Net body */}
          <line x1="52" y1="142" x2="449" y2="142"
            stroke="#2A4A70" strokeWidth="2"/>

          {/* Net vertical strings */}
          {Array.from({length: 20}).map((_, i) => (
            <line key={i}
              x1={59 + i * 19.5} y1="134"
              x2={59 + i * 19.5} y2="152"
              stroke="#1A3A5C" strokeWidth="0.6"
            />
          ))}

          {/* Net center strap */}
          <rect x="247" y="130" width="6" height="22"
            rx="1" fill="#1A3A5C"/>

          {/* ── OUT ZONE ── */}
          {isOut && (
            <polygon
              points="400,255 440,255 390,25 370,25"
              fill="url(#outZone)"
            />
          )}

          {/* Right boundary red glow when OUT */}
          {isOut && (
            <line x1="440" y1="255" x2="390" y2="25"
              stroke="#FF3B3B" strokeWidth="2.5"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(255,59,59,1))',
                animation: 'redBlink 0.8s ease infinite',
              }}
            />
          )}

          {/* ── BALL TRAIL ── */}
          {trail.map((pt, i) => (
            <circle key={i}
              cx={pt.x} cy={pt.y}
              r={2 + i}
              fill="#00FF87"
              opacity={(i + 1) * 0.12}
            />
          ))}

          {/* ── ARC PATH ── */}
          {t > 10 && t < 80 && (
            <path
              d="M 250 200 Q 350 60 450 130"
              fill="none"
              stroke="rgba(0,255,135,0.15)"
              strokeWidth="1.5"
              strokeDasharray="5 3"
            />
          )}

          {/* ── BALL ── */}
          {ball.visible && (
            <g filter="url(#softGlow)">
              {/* Shadow */}
              <ellipse
                cx={ball.x}
                cy={ball.y + ball.size + 2}
                rx={ball.size * 0.8}
                ry={ball.size * 0.25}
                fill="#000"
                opacity="0.35"
              />
              {/* Ball */}
              <circle
                cx={ball.x}
                cy={ball.y}
                r={ball.size}
                fill={isOut ? '#FF5555' : '#00FF87'}
                style={{
                  filter: isOut
                    ? 'drop-shadow(0 0 8px rgba(255,59,59,0.9))'
                    : 'drop-shadow(0 0 6px rgba(0,255,135,0.8))',
                  transition: 'fill 0.3s ease',
                }}
              />
              {/* Highlight */}
              <circle
                cx={ball.x - ball.size * 0.3}
                cy={ball.y - ball.size * 0.3}
                r={ball.size * 0.35}
                fill="rgba(255,255,255,0.45)"
              />
            </g>
          )}

          {/* Impact rings */}
          {showImpact && (
            <>
              <circle cx="450" cy="130" r="5"
                fill="none" stroke="#FF3B3B"
                strokeWidth="2" opacity="0.8"
                style={{
                  transformOrigin:'450px 130px',
                  animation:'impactExpand 0.5s ease-out forwards',
                }}
              />
              <circle cx="450" cy="130" r="3"
                fill="none" stroke="#FF3B3B"
                strokeWidth="1.5" opacity="0.6"
              />
            </>
          )}

          {/* OUT label near ball */}
          {showAlert && (
            <g style={{
              animation:'alertIn 0.3s ease-out',
            }}>
              <rect
                x="425" y="110"
                width="40" height="16"
                rx="4"
                fill="#FF3B3B"
              />
              <text
                x="445" y="122"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="800"
                fill="white"
                fontFamily="system-ui,sans-serif"
                letterSpacing="0.04em"
              >✕ OUT</text>
            </g>
          )}

          <style>{`
            @keyframes impactExpand {
              0%{r:5;opacity:0.8}
              100%{r:20;opacity:0}
            }
          `}</style>
        </svg>
      </div>

      {/* Status bar */}
      {showAlert ? (
        <div style={{
          background:'linear-gradient(135deg,#B01010,#FF3B3B)',
          borderRadius:12,
          padding:'11px 14px',
          display:'flex',
          alignItems:'center',
          gap:10,
          animation:'alertIn 0.3s ease-out',
        }}>
          <div style={{
            width:32,height:32,borderRadius:8,
            background:'rgba(255,255,255,0.15)',
            display:'flex',alignItems:'center',
            justifyContent:'center',
            fontSize:15,flexShrink:0,
          }}>🚨</div>
          <div style={{flex:1}}>
            <div style={{
              color:'white',fontSize:13,
              fontWeight:800,marginBottom:1,
              letterSpacing:'0.01em',
            }}>OUT DETECTED</div>
            <div style={{
              color:'rgba(255,255,255,0.7)',
              fontSize:10,
            }}>Ball landed outside boundary</div>
          </div>
          <div style={{textAlign:'right'}}>
            <div style={{
              color:'rgba(255,255,255,0.5)',
              fontSize:8,marginBottom:1,
              textTransform:'uppercase',
              letterSpacing:'0.06em',
            }}>Confidence</div>
            <div style={{
              color:'#00FF87',fontSize:17,
              fontWeight:800,
            }}>97%</div>
          </div>
        </div>
      ) : (
        <div style={{
          background:'#141B2D',
          borderRadius:12,
          padding:'10px 14px',
          display:'flex',
          alignItems:'center',
          gap:8,
        }}>
          <div style={{
            width:6,height:6,borderRadius:'50%',
            background:'#00FF87',flexShrink:0,
            animation:'livePulse 1.5s ease infinite',
          }}/>
          <span style={{color:'#9BA8C0',fontSize:12}}>
            {t < 35 
              ? 'Tracking ball trajectory...'
              : t < 55
              ? 'Ball crossing net...'
              : 'Analysing landing position...'}
          </span>
        </div>
      )}
    </div>
  );
}
