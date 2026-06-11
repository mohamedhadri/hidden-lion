'use client';

import { useSound } from '@/hooks/useSound';
import { useI18n } from '@/i18n/client';

/**
 * Floating mute toggle, mounted via the game layouts so it stays visible
 * across every screen of a game session.
 */
export function MuteButton() {
  const { t } = useI18n();
  const { muted, toggleMute } = useSound();

  return (
    <button
      onClick={toggleMute}
      aria-label={muted ? t.mute.unmute : t.mute.mute}
      aria-pressed={muted}
      style={{
        position: 'fixed',
        top: 12,
        insetInlineEnd: 12,
        zIndex: 50,
        width: 40,
        height: 40,
        borderRadius: '50%',
        border: '1px solid var(--border-subtle)',
        background: 'var(--surface-glass)',
        color: 'var(--text)',
        fontSize: 18,
        lineHeight: 1,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      {muted ? '🔇' : '🔊'}
    </button>
  );
}
