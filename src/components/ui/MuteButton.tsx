'use client';

import { useSound } from '@/hooks/useSound';

/**
 * Floating mute toggle, mounted via the game layouts so it stays visible
 * across every screen of a game session.
 */
export function MuteButton() {
  const { muted, toggleMute } = useSound();

  return (
    <button
      onClick={toggleMute}
      aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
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
