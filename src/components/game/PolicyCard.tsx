'use client';

import Image from 'next/image';
import { CardType } from '@/engine/types';
import { getCardFace } from '@/lib/assets';

type Size = 'sm' | 'md' | 'lg';

// Max sizes (desktop). On narrower viewports the card shrinks via CSS min().
function dims(size: Size) {
  return size === 'lg' ? { w: 220, h: 320 } : size === 'md' ? { w: 170, h: 248 } : { w: 120, h: 176 };
}

interface PolicyCardProps {
  type: CardType;
  size?: Size;
  selected?: boolean;
  onClick?: () => void;
  /**
   * Minimum number of cards the container expects per row; used to size the
   * card so all of them fit horizontally on narrow viewports. Default 3 (the
   * legislative session shows 3 cards).
   */
  perRow?: number;
}

/**
 * PolicyCard — real card artwork from the prototype with a dark matte frame.
 * Fluid width: caps at the desktop size, shrinks on mobile so `perRow` cards
 * always fit in one line without wrapping. The nizam PNG is stored landscape,
 * so its image plate is drawn in swapped dims + rotated 90° to stand upright.
 */
export function PolicyCard({ type, size = 'md', selected = false, onClick, perRow = 3 }: PolicyCardProps) {
  const { w, h } = dims(size);
  const src = getCardFace(type);
  const isNizam = type === CardType.OPPRESSIVE_MEASURE;
  const accent = type === CardType.PEOPLES_DEMAND ? 'var(--revolution)' : 'var(--regime)';

  // Fluid width: max(desktop size) but never more than (viewport / perRow minus gaps).
  // 32px side padding + 12px gaps between cards.
  const fluidWidth = `min(${w}px, calc((100vw - 48px) / ${perRow} - 12px))`;
  const aspectRatio = `${w} / ${h}`;

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? selected : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={{
        width: fluidWidth,
        aspectRatio,
        background: 'var(--card-frame)',
        // Concentric radii (14/11/10) and tuned gold alphas are card-art shades — not tokens.
        borderRadius: 14,
        padding: 6,
        position: 'relative',
        border: `1px solid ${selected ? accent : 'rgba(212,168,67,0.35)'}`,
        boxShadow: selected
          ? `0 0 0 3px color-mix(in srgb, ${accent} 27%, transparent), 0 12px 32px color-mix(in srgb, ${accent} 40%, transparent), 0 0 40px color-mix(in srgb, ${accent} 33%, transparent)`
          : '0 14px 32px rgba(0,0,0,0.55)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.22s cubic-bezier(.2,.8,.2,1)',
        transform: selected ? 'translateY(-6px)' : 'none',
        flexShrink: 0,
      }}
    >
      {/* inner gold hairline */}
      <div
        style={{
          position: 'absolute',
          inset: 3,
          borderRadius: 11,
          border: '1px solid rgba(212,168,67,0.2)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* image plate */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 10,
          overflow: 'hidden',
          background: 'var(--card-paper)',
          position: 'relative',
        }}
      >
        {isNizam ? (
          // Landscape-source PNG: swap inner dimensions (as % of outer) and
          // rotate 90° so the skull lands at the top and "إجراء قمعي" reads
          // horizontally, matching the thawra card.
          <div
            style={{
              position: 'absolute',
              width: `${(h / w) * 100}%`,
              height: `${(w / h) * 100}%`,
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%) rotate(90deg)',
            }}
          >
            <Image
              src={src}
              alt=""
              fill
              style={{ objectFit: 'cover' }}
              sizes={`${w}px`}
            />
          </div>
        ) : (
          <Image src={src} alt="" fill style={{ objectFit: 'cover' }} sizes={`${w}px`} />
        )}
      </div>
    </div>
  );
}
