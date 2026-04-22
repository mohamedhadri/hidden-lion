'use client';

import Image from 'next/image';
import { Party } from '@/engine/types';
import { getAffiliationFace } from '@/lib/assets';

type Size = 'sm' | 'md' | 'lg';

function dims(size: Size) {
  return size === 'lg' ? { w: 240, h: 340 } : size === 'md' ? { w: 180, h: 260 } : { w: 130, h: 190 };
}

interface AffiliationCardProps {
  party: Party;
  size?: Size;
}

export function AffiliationCard({ party, size = 'md' }: AffiliationCardProps) {
  const { w, h } = dims(size);
  const src = getAffiliationFace(party);
  const accent = party === Party.REVOLUTION ? 'var(--revolution)' : 'var(--regime)';

  return (
    <div
      style={{
        width: w,
        height: h,
        background: '#0e1430',
        borderRadius: 14,
        padding: 8,
        position: 'relative',
        border: '1px solid rgba(212,168,67,0.35)',
        boxShadow: `0 14px 32px rgba(0,0,0,0.55), 0 0 40px ${accent}33`,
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
          background: '#f7efde',
          position: 'relative',
        }}
      >
        <Image src={src} alt="" fill style={{ objectFit: 'cover' }} sizes={`${w}px`} />
      </div>
    </div>
  );
}
