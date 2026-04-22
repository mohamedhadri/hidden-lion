'use client';

import { useEffect, useState } from 'react';
import { CardBack } from './CardBack';

interface PassDeviceScreenProps {
  nextPlayerName: string;
  onReady: () => void;
}

/**
 * Shown between player turns in pass-and-play mode.
 */
export function PassDeviceScreen({ nextPlayerName, onReady }: PassDeviceScreenProps) {
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(60); } catch {}
    }
  }, [nextPlayerName]);

  return (
    <main
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--pad-screen)',
        paddingBottom: 'max(var(--pad-screen), env(safe-area-inset-bottom))',
        gap: 'var(--gap-stack)',
        background: 'var(--surface-overlay)',
      }}
    >
      <div className="chip chip-gold fade-up">اللعب المحلي</div>

      <div
        className="h-display fade-up fade-up-1"
        style={{ fontSize: 'var(--fs-display-md)', fontWeight: 600, color: 'var(--text-muted)' }}
      >
        مرّر الجهاز إلى
      </div>
      <div
        className="h-display fade-up fade-up-1"
        style={{
          fontSize: 'var(--fs-display-xl)',
          fontWeight: 800,
          color: 'var(--gold-bright)',
          textAlign: 'center',
          lineHeight: 1.1,
          wordBreak: 'break-word',
          maxWidth: '100%',
        }}
      >
        {nextPlayerName}
      </div>

      <div className="fade-up fade-up-2 breathe">
        <CardBack size="md" />
      </div>

      <div
        className="fade-up fade-up-2"
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 13,
          color: 'var(--text-muted)',
          maxWidth: 'min(420px, 100%)',
          textAlign: 'center',
          lineHeight: 1.7,
        }}
      >
        تأكّد أنّ لا أحد غيرك يرى الشاشة
      </div>

      <div className="sticky-cta-mobile">
        {!confirmed ? (
          <button
            className="btn btn-ghost btn-lg fade-up fade-up-3"
            onClick={() => setConfirmed(true)}
          >
            أنا {nextPlayerName} — الجهاز عندي
          </button>
        ) : (
          <button className="btn btn-primary btn-lg fade-up" onClick={onReady}>
            أنا مستعد — اعرض دوري
          </button>
        )}
      </div>
    </main>
  );
}
