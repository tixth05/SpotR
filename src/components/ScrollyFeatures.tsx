'use client';
import { useEffect, useRef, useState } from 'react';

const features = [
  {
    title: 'Instant OUT Detection',
    description: 'AI calls every disputed shot in real time. The moment the ball lands outside, every player\'s phone alerts simultaneously.',
    badge: { text: 'Coming in App', bg: '#FF7F50', color: '#fff' },
    visual: 'out',
  },
  {
    title: 'Live Score Tracking',
    description: 'Scores update instantly across all connected phones. Everyone sees the same score at the same time, always.',
    badge: { text: 'Available Now', bg: '#00FF87', color: '#000' },
    visual: 'score',
  },
  {
    title: 'Match Replays',
    description: 'Every disputed moment saved as an 8‑second clip. Review it, share it, settle it for good.',
    badge: { text: 'Coming in App', bg: '#FF7F50', color: '#fff' },
    visual: 'replay',
  },
  {
    title: 'ELO Rating System',
    description: 'Your skill rating updates after every match. Track your progress over time and see where you stand.',
    badge: { text: 'Available Now', bg: '#00FF87', color: '#000' },
    visual: 'elo',
  },
  {
    title: 'City Leaderboards',
    description: 'See who is dominating courts in your city. Filter by sport. Compete with players near you.',
    badge: { text: 'Available Now', bg: '#00FF87', color: '#000' },
    visual: 'leaderboard',
  },
  {
    title: 'Instant Room Sharing',
    description: 'Create a match, get a 6‑digit code, share via WhatsApp. Friends join in seconds — no download, no signup required.',
    badge: { text: 'Available Now', bg: '#00FF87', color: '#000' },
    visual: 'share',
  },
];

function PhoneVisual({ type }: { type: string }) {
  if (type === 'out') return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ background: '#FF3B3B', borderRadius: 10, padding: '12px 20px', textAlign: 'center', width: '100%', animation: 'slideDown 2.5s ease infinite' }}>
        <div style={{ color: 'white', fontSize: 20, fontWeight: 700 }}>🚨 OUT!</div>
        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11 }}>Ball landed outside boundary</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, marginTop: 8 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8892A4', fontSize: 10 }}>Team A</div>
          <div style={{ color: 'white', fontSize: 44, fontWeight: 800, lineHeight: 1 }}>2</div>
        </div>
        <div style={{ color: '#8892A4', fontSize: 20 }}>—</div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#8892A4', fontSize: 10 }}>Team B</div>
          <div style={{ color: '#00FF87', fontSize: 44, fontWeight: 800, lineHeight: 1 }}>5</div>
        </div>
      </div>
    </div>
  );

  if (type === 'score') return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, marginBottom: 16 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF3B3B', animation: 'pulse 1.5s ease infinite' }} />
        <div style={{ color: '#FF3B3B', fontSize: 10, fontWeight: 600 }}>LIVE</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <div>
          <div style={{ color: 'white', fontSize: 48, fontWeight: 800, lineHeight: 1 }}>11</div>
          <div style={{ color: '#8892A4', fontSize: 10, marginTop: 4 }}>Team A</div>
        </div>
        <div style={{ color: '#1E2A3A', fontSize: 24 }}>:</div>
        <div>
          <div style={{ color: '#00FF87', fontSize: 48, fontWeight: 800, lineHeight: 1 }}>9</div>
          <div style={{ color: '#8892A4', fontSize: 10, marginTop: 4 }}>Team B</div>
        </div>
      </div>
      <div style={{ color: '#8892A4', fontSize: 10, marginTop: 16 }}>Updated just now</div>
    </div>
  );

  if (type === 'replay') return (
    <div>
      <div style={{ color: 'white', fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Match Events</div>
      {['12:34', '18:02', '31:15'].map((t, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#0A0F1E', borderRadius: 8, padding: '8px 10px', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12 }}>🚨</span>
            <div>
              <div style={{ color: 'white', fontSize: 11, fontWeight: 500 }}>OUT called</div>
              <div style={{ color: '#8892A4', fontSize: 9 }}>{t} into match</div>
            </div>
          </div>
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#00FF87', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'black', fontSize: 8, fontWeight: 700 }}>▶</div>
        </div>
      ))}
    </div>
  );

  if (type === 'elo') return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#00FF87', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: 'black', margin: '0 auto 12px' }}>T</div>
      <div style={{ color: '#8892A4', fontSize: 10, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 }}>ELO Rating</div>
      <div style={{ color: '#00FF87', fontSize: 48, fontWeight: 800, lineHeight: 1 }}>1,247</div>
      <div style={{ color: '#00FF87', fontSize: 11, marginTop: 8 }}>↑ +25 after last match</div>
      <div style={{ height: 3, background: '#1E2A3A', borderRadius: 2, margin: '16px 0', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: '70%', background: '#00FF87', borderRadius: 2 }} />
      </div>
      <div style={{ color: '#8892A4', fontSize: 10 }}>Top 30% in your city</div>
    </div>
  );

  if (type === 'leaderboard') return (
    <div>
      <div style={{ color: 'white', fontSize: 12, fontWeight: 600, marginBottom: 10 }}>🏆 City Leaderboard</div>
      {[
        { rank: '🥇', name: 'Rahul M.', elo: '1,450', highlight: false },
        { rank: '🥈', name: 'Priya S.', elo: '1,380', highlight: false },
        { rank: '🥉', name: 'Arjun K.', elo: '1,290', highlight: false },
        { rank: '4', name: 'You', elo: '1,247', highlight: true },
      ].map((p, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: p.highlight ? 'rgba(0,255,135,0.1)' : '#0A0F1E', border: p.highlight ? '1px solid rgba(0,255,135,0.3)' : 'none', borderRadius: 8, padding: '7px 10px', marginBottom: 5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12 }}>{p.rank}</span>
            <div style={{ color: p.highlight ? '#00FF87' : 'white', fontSize: 11, fontWeight: 500 }}>{p.name}</div>
          </div>
          <div style={{ color: p.highlight ? '#00FF87' : '#8892A4', fontSize: 11 }}>{p.elo}</div>
        </div>
      ))}
    </div>
  );

  if (type === 'share') return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ color: '#8892A4', fontSize: 10, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 10 }}>Match Code</div>
      <div style={{ fontFamily: 'monospace', fontSize: 36, fontWeight: 800, color: '#00FF87', letterSpacing: 6, marginBottom: 20 }}>A7X9K2</div>
      <div style={{ background: '#25D366', color: 'white', borderRadius: 10, padding: '10px 16px', fontSize: 12, fontWeight: 600, marginBottom: 12 }}>💬 Share via WhatsApp</div>
      <div style={{ color: '#00FF87', fontSize: 11 }}>✓ 3 players joined</div>
    </div>
  );

  return null;
}

export default function ScrollyFeatures() {
  const [activeIdx, setActiveIdx] = useState(0);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observers = itemRefs.current.map((el, idx) => {
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveIdx(idx);
        },
        { threshold: 0.5, rootMargin: '-30% 0px -30% 0px' }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach(o => o?.disconnect());
  }, []);

  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return;
    const handler = () => {
      const idx = Math.round(el.scrollLeft / el.offsetWidth);
      setActiveIdx(idx);
    };
    el.addEventListener('scroll', handler, { passive: true });
    return () => el.removeEventListener('scroll', handler);
  }, []);

  const Phone = () => (
    <div style={{
      width: 260, height: 520,
      background: '#0A0F1E',
      border: '3px solid #2A3A4A',
      borderRadius: 40,
      boxShadow: '0 0 0 8px #141B2D, 0 0 0 10px #2A3A4A, 0 30px 80px rgba(0,0,0,0.6)',
      overflow: 'hidden',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      padding: '40px 16px 16px',
      transition: 'opacity 200ms ease',
    }}>
      <div style={{
        position: 'absolute', top: 0,
        left: '50%', transform: 'translateX(-50%)',
        width: 80, height: 24,
        background: '#141B2D',
        borderRadius: '0 0 16px 16px',
      }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <PhoneVisual type={features[activeIdx].visual} />
      </div>
    </div>
  );

  return (
    <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px' }}>
      <style>{`
        @keyframes slideDown {0%,100% {transform:translateY(-60px); opacity:0;}15%,75% {transform:translateY(0); opacity:1;}90% {transform:translateY(-60px); opacity:0;}}
        @keyframes pulse {0%,100% {opacity:1;}50% {opacity:0.3;}}
        .hide-sb::-webkit-scrollbar { display:none; }
      `}</style>

      <h2 style={{ textAlign: 'center', fontSize: 36, fontWeight: 700, color: 'white', marginBottom: 8 }}>Everything you need for a fair match</h2>
      <p style={{ textAlign: 'center', color: '#8892A4', fontSize: 16, marginBottom: 64 }}>Built for players who take their game seriously.</p>

      {/* DESKTOP */}
      <div className="hidden md:grid" style={{ gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
        {/* LEFT: text */}
        <div>
          {features.map((f, idx) => (
            <div key={idx} data-index={idx} ref={el => { itemRefs.current[idx] = el; }} style={{
              minHeight: '80vh',
              display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 32px 0 0',
              opacity: activeIdx === idx ? 1 : 0.35,
              transition: 'opacity 300ms ease',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                <h3 style={{ color: 'white', fontSize: 28, fontWeight: 700, margin: 0 }}>{f.title}</h3>
                <span style={{ background: f.badge.bg, color: f.badge.color, padding: '3px 12px', borderRadius: 9999, fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>{f.badge.text}</span>
              </div>
              <p style={{ color: '#8892A4', fontSize: 16, lineHeight: 1.7, margin: 0 }}>{f.description}</p>
            </div>
          ))}
        </div>
        {/* RIGHT: sticky phone */}
        <div style={{ position: 'sticky', top: '15vh', height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Phone />
        </div>
      </div>

      {/* MOBILE: carousel */}
      <div className="md:hidden">
        <div ref={carouselRef} className="hide-sb" style={{
          display: 'flex', overflowX: 'scroll', scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch', gap: 16, paddingBottom: 16,
          scrollbarWidth: 'none', msOverflowStyle: 'none',
        }}>
          {features.map((f, idx) => (
            <div key={idx} style={{
              scrollSnapAlign: 'center', flexShrink: 0, width: 'calc(100vw - 64px)', background: '#141B2D', borderRadius: 24, padding: 24,
              display: 'flex', flexDirection: 'column', alignItems: 'center',
            }}>
              <div style={{
                width: 160, height: 320, background: '#0A0F1E', border: '2px solid #2A3A4A', borderRadius: 28,
                boxShadow: '0 0 0 5px #141B2D,0 0 0 7px #2A3A4A', overflow: 'hidden', position: 'relative',
                display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '32px 12px 12px', marginBottom: 20,
              }}>
                <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: 60, height: 18, background: '#141B2D', borderRadius: '0 0 12px 12px' }} />
                <PhoneVisual type={f.visual} />
              </div>
              <h3 style={{ color: 'white', fontSize: 18, fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>{f.title}</h3>
              <p style={{ color: '#8892A4', fontSize: 13, textAlign: 'center', lineHeight: 1.6, marginBottom: 12 }}>{f.description}</p>
              <span style={{ background: f.badge.bg, color: f.badge.color, padding: '3px 12px', borderRadius: 9999, fontSize: 11, fontWeight: 500 }}>{f.badge.text}</span>
            </div>
          ))}
        </div>
        {/* Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 16 }}>
          {features.map((_, i) => (
            <div key={i} style={{ height: 6, borderRadius: 3, background: activeIdx === i ? '#00FF87' : '#1E2A3A', width: activeIdx === i ? 20 : 6, transition: 'all 300ms ease' }} />
          ))}
        </div>
      </div>
    </section>
  );
}
