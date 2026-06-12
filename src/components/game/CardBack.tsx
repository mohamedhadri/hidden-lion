'use client';

import { useI18n } from '@/i18n/client';

type Size = 'sm' | 'md' | 'lg';

function dims(size: Size) {
  return size === 'lg' ? { w: 300, h: 440 } : size === 'md' ? { w: 220, h: 320 } : { w: 150, h: 220 };
}

/**
 * CardBack — the face-down identity card. A gold keyhole motif signals
 * "hidden identity" without using the Hidden Lion portrait (which lives on
 * the RoleCard reveal) and without any political or religious symbolism.
 */
export function CardBack({ size = 'lg' }: { size?: Size }) {
  const { t } = useI18n();
  const { w, h } = dims(size);
  const medallion = w * 0.44;

  return (
    <div
      style={{
        width: w,
        height: h,
        background: 'radial-gradient(ellipse at center, #1a1d3a 0%, #05070f 80%)',
        border: '1px solid rgba(212,168,67,0.5)',
        borderRadius: 20,
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(0,0,0,0.7), 0 0 40px rgba(212,168,67,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* concentric rings + radial spokes */}
      <svg
        width="92%"
        height="92%"
        viewBox="0 0 200 200"
        style={{ position: 'absolute', inset: '4%', opacity: 0.9 }}
      >
        <circle cx="100" cy="100" r="94" fill="none" stroke="rgba(212,168,67,0.4)" strokeWidth="0.6" />
        <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(212,168,67,0.25)" strokeWidth="0.5" />
        <circle cx="100" cy="100" r="66" fill="none" stroke="rgba(212,168,67,0.5)" strokeWidth="0.6" />
        <g transform="translate(100 100)" stroke="rgba(212,168,67,0.55)" strokeWidth="0.5" fill="none">
          {Array.from({ length: 24 }).map((_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const r0 = 58;
            const r1 = 66;
            return (
              <line
                key={i}
                x1={Math.cos(a) * r0}
                y1={Math.sin(a) * r0}
                x2={Math.cos(a) * r1}
                y2={Math.sin(a) * r1}
              />
            );
          })}
        </g>
      </svg>

      {/* Center: gold seal with keyhole (hidden identity) */}
      <svg
        width={medallion}
        height={medallion}
        viewBox="0 0 100 100"
        style={{ position: 'relative', filter: 'drop-shadow(0 0 20px rgba(212,168,67,0.5))' }}
      >
        <defs>
          <radialGradient id="sealGold" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#f4c964" />
            <stop offset="55%" stopColor="#d4a843" />
            <stop offset="100%" stopColor="#7a5716" />
          </radialGradient>
        </defs>

        <g transform="translate(50 50)">
          {/* scalloped outer medallion */}
          <g>
            {Array.from({ length: 16 }).map((_, i) => {
              const a = (i / 16) * Math.PI * 2;
              return (
                <circle
                  key={i}
                  cx={Math.cos(a) * 34}
                  cy={Math.sin(a) * 34}
                  r="4"
                  fill="url(#sealGold)"
                  opacity="0.85"
                />
              );
            })}
          </g>
          <circle r="32" fill="url(#sealGold)" stroke="#7a5716" strokeWidth="0.8" />
          <circle r="28" fill="none" stroke="rgba(5,7,15,0.55)" strokeWidth="0.8" />
          <circle r="24" fill="#05070f" />

          {/* Keyhole: circle + trapezoid */}
          <g transform="translate(0 -2)">
            <circle r="6.5" fill="#f4c964" />
            <path
              d="M -3.2 4 L 3.2 4 L 4.8 15 L -4.8 15 Z"
              fill="#f4c964"
            />
          </g>
        </g>
      </svg>

      {/* Top label */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: 'var(--font-body)',
          fontSize: 10,
          color: 'rgba(212,168,67,0.7)',
          letterSpacing: 'var(--ls-eyebrow)',
        }}
      >
        {t.cardBack.top}
      </div>

      {/* Bottom label */}
      <div
        style={{
          position: 'absolute',
          bottom: 22,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: 'var(--font-body)',
          fontSize: 10,
          color: 'rgba(212,168,67,0.55)',
          letterSpacing: 'var(--ls-eyebrow)',
        }}
      >
        {t.cardBack.bottom}
      </div>
    </div>
  );
}
