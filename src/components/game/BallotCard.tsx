'use client';

import Image from 'next/image';
import { getBallotFace } from '@/lib/assets';
import { useI18n } from '@/i18n/client';

type Size = 'sm' | 'md' | 'lg';

function dims(size: Size) {
  return size === 'lg' ? { w: 200, h: 280 } : size === 'md' ? { w: 150, h: 210 } : { w: 110, h: 154 };
}

interface BallotCardProps {
  vote: 'approve' | 'disapprove';
  size?: Size;
  selected?: boolean;
  onClick?: () => void;
  /** Cards expected per row; used to fluid-shrink on narrow viewports. */
  perRow?: number;
}

export function BallotCard({ vote, size = 'md', selected = false, onClick, perRow = 2 }: BallotCardProps) {
  const { t } = useI18n();
  const { w, h } = dims(size);
  const src = getBallotFace(vote);
  const accent = vote === 'approve' ? 'var(--revolution)' : 'var(--regime)';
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
      aria-label={vote === 'approve' ? t.voting.approve : t.voting.disapprove}
      style={{
        width: fluidWidth,
        aspectRatio,
        background: 'var(--card-frame)',
        // Concentric radii (14/11/10) and tuned gold alphas are card-art shades — not tokens.
        borderRadius: 14,
        padding: 8,
        position: 'relative',
        border: `1px solid ${selected ? accent : 'rgba(212,168,67,0.35)'}`,
        boxShadow: selected
          ? `0 0 0 3px color-mix(in srgb, ${accent} 27%, transparent), 0 12px 32px color-mix(in srgb, ${accent} 40%, transparent), 0 0 40px color-mix(in srgb, ${accent} 33%, transparent)`
          : '0 14px 32px rgba(0,0,0,0.55)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.22s cubic-bezier(.2,.8,.2,1)',
        transform: selected ? 'translateY(-6px)' : 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 4,
          borderRadius: 11,
          border: '1px solid rgba(212,168,67,0.2)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />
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
        <Image src={src} alt="" fill style={{ objectFit: 'cover' }} sizes={`${w}px`} />
      </div>
    </div>
  );
}
