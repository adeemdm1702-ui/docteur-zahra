import React, { useEffect, useState } from 'react';

const AMBIENT_ORBS = [
  { id: 'orb-1', x: '12%', y: '18%', size: 6, color: 'rgba(32, 217, 208, 0.55)', factor: 22, delay: '0s', dur: '7.5s' },
  { id: 'orb-2', x: '84%', y: '14%', size: 8, color: 'rgba(207, 166, 232, 0.48)', factor: -18, delay: '1.1s', dur: '9s' },
  { id: 'orb-3', x: '72%', y: '68%', size: 5, color: 'rgba(32, 217, 208, 0.42)', factor: 15, delay: '2.3s', dur: '8.2s' },
  { id: 'orb-4', x: '24%', y: '76%', size: 7, color: 'rgba(135, 57, 165, 0.52)', factor: -24, delay: '0.6s', dur: '10s' },
  { id: 'orb-5', x: '52%', y: '30%', size: 4, color: 'rgba(220, 229, 236, 0.42)', factor: 12, delay: '1.8s', dur: '6.8s' },
  { id: 'orb-6', x: '38%', y: '54%', size: 6, color: 'rgba(207, 166, 232, 0.36)', factor: -14, delay: '3.1s', dur: '8.6s' },
  { id: 'orb-7', x: '90%', y: '48%', size: 5, color: 'rgba(8, 127, 131, 0.6)', factor: 20, delay: '0.4s', dur: '7.2s' },
  { id: 'orb-8', x: '8%', y: '46%', size: 4, color: 'rgba(207, 166, 232, 0.44)', factor: -16, delay: '2.7s', dur: '9.4s' },
];

/**
 * Lightweight desktop luminous cursor trail & mouse-reactive floating particles.
 * Respects reduced-motion and skips on touch/mobile devices for 60fps performance.
 */
export const LuxuryAtmosphere: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: -400, y: -400 });
  const [ring, setRing] = useState({ x: -400, y: -400 });
  const [norm, setNorm] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (isReduced || !isFinePointer) return;

    setEnabled(true);
    let raf = 0;
    let targetX = -400;
    let targetY = -400;
    let currentRingX = -400;
    let currentRingY = -400;
    let active = true;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setNorm({
        x: (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1,
        y: (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1,
      });
    };

    const tick = () => {
      if (!active) return;
      currentRingX += (targetX - currentRingX) * 0.14;
      currentRingY += (targetY - currentRingY) * 0.14;
      setSpotlight({ x: targetX, y: targetY });
      setRing({ x: currentRingX, y: currentRingY });
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      active = false;
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden no-print"
      aria-hidden="true"
    >
      {/* Subtle interactive floating glowing particles */}
      {AMBIENT_ORBS.map((orb) => (
        <span
          key={orb.id}
          className="absolute rounded-full animate-gentle-float opacity-35 dark:opacity-65"
          style={{
            left: orb.x,
            top: orb.y,
            width: orb.size,
            height: orb.size,
            backgroundColor: orb.color,
            boxShadow: `0 0 ${orb.size * 3.5}px ${orb.color}`,
            animationDelay: orb.delay,
            animationDuration: orb.dur,
            transform: `translate3d(${norm.x * orb.factor}px, ${norm.y * orb.factor}px, 0)`,
            transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      ))}

      {/* Large soft luminous turquoise + purple cursor aura */}
      <div
        className="absolute w-[440px] h-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.12] dark:opacity-[0.22]"
        style={{
          left: spotlight.x,
          top: spotlight.y,
          background:
            'radial-gradient(circle, rgba(32,217,208,0.45) 0%, rgba(135,57,165,0.28) 42%, transparent 72%)',
        }}
      />

      {/* Precision luminous trailing cursor ring */}
      <div
        className="absolute w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#20D9D0]/45 shadow-[0_0_16px_rgba(32,217,208,0.28)] opacity-60 dark:opacity-80"
        style={{
          left: ring.x,
          top: ring.y,
        }}
      />
    </div>
  );
};
