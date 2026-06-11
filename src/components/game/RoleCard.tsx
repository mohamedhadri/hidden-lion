'use client';

import Image from 'next/image';
import { Role } from '@/engine/types';
import { useI18n } from '@/i18n/client';

type Size = 'sm' | 'md' | 'lg';

function dims(size: Size) {
  return size === 'lg' ? { w: 300, h: 440 } : size === 'md' ? { w: 220, h: 320 } : { w: 150, h: 220 };
}

const ROLE_VISUALS: Record<Role, { portrait: string; accent: string; bg: string }> = {
  [Role.OPPOSITION]: {
    portrait: '/assets/opposition.webp',
    accent: 'var(--revolution)',
    bg: 'linear-gradient(160deg, #103d2e 0%, #072016 100%)',
  },
  [Role.LOYALIST]: {
    portrait: '/assets/loyalist.webp',
    accent: 'var(--regime)',
    bg: 'linear-gradient(160deg, #4a1a1a 0%, #1c0b0b 100%)',
  },
  [Role.HIDDEN_LION]: {
    portrait: '/assets/hidden-lion.webp',
    accent: 'var(--gold-bright)',
    bg: 'linear-gradient(160deg, #1c1508 0%, #05070f 100%)',
  },
};

interface RoleCardProps {
  role: Role;
  size?: Size;
}

export function RoleCard({ role, size = 'lg' }: RoleCardProps) {
  const { t } = useI18n();
  const { w, h } = dims(size);
  const meta = { ...ROLE_VISUALS[role], ...t.roleCard[role] };

  return (
    <div
      style={{
        width: w,
        height: h,
        background: meta.bg,
        border: '1px solid rgba(212,168,67,0.55)',
        borderRadius: 20,
        position: 'relative',
        overflow: 'hidden',
        boxShadow: `0 24px 60px rgba(0,0,0,0.65), 0 0 48px ${meta.accent}33`,
        display: 'flex',
        flexDirection: 'column',
        padding: 20,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 10,
          border: '1px solid rgba(212,168,67,0.25)',
          borderRadius: 14,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          textAlign: 'center',
          marginTop: 6,
          fontFamily: 'var(--font-body)',
          fontSize: 10,
          letterSpacing: '0.35em',
          color: 'var(--gold)',
        }}
      >
        {t.roleCard.identityLabel}
      </div>

      <div
        style={{
          margin: '16px auto 0',
          width: w * 0.52,
          height: w * 0.52,
          borderRadius: '50%',
          overflow: 'hidden',
          border: `2px solid ${meta.accent}`,
          boxShadow: `0 0 40px ${meta.accent}55, 0 0 80px ${meta.accent}22, inset 0 0 20px rgba(0,0,0,0.4)`,
          background: '#05070f',
          position: 'relative',
        }}
      >
        <Image src={meta.portrait} alt="" fill style={{ objectFit: 'cover' }} sizes={`${w * 0.52}px`} />
      </div>

      <div
        style={{
          textAlign: 'center',
          marginTop: 18,
          fontFamily: 'var(--font-display)',
          fontSize: w * 0.11,
          fontWeight: 800,
          color: 'var(--text)',
          letterSpacing: '0.01em',
          lineHeight: 1.1,
        }}
      >
        {meta.title}
      </div>

      <div
        style={{
          width: '50%',
          height: 1,
          background: `linear-gradient(90deg, transparent, ${meta.accent}, transparent)`,
          margin: '12px auto',
        }}
      />

      <div
        style={{
          textAlign: 'center',
          fontFamily: 'var(--font-body)',
          fontSize: 11,
          letterSpacing: '0.3em',
          color: meta.accent,
          fontWeight: 600,
        }}
      >
        {meta.team}
      </div>

      <div
        style={{
          textAlign: 'center',
          marginTop: 'auto',
          paddingBottom: 8,
          fontFamily: 'var(--font-body)',
          fontSize: w * 0.042,
          lineHeight: 1.6,
          color: 'var(--text-dim)',
          padding: '0 12px',
        }}
      >
        {meta.blurb}
      </div>
    </div>
  );
}
