'use client';

import { useState } from 'react';
import { PlayerPrivateState, Role } from '@/engine/types';
import { RoleCard } from './RoleCard';
import { CardBack } from './CardBack';
import { useSound } from '@/hooks/useSound';
import { useI18n } from '@/i18n/client';

interface NightPhaseProps {
  privateState: PlayerPrivateState | null;
  playerName: string;
  onContinue: () => void;
}

/**
 * NightPhase — two-step identity reveal.
 * 1. Face-down card back prompt
 * 2. Flip to role card + allies chips + blurb.
 */
export function NightPhase({ privateState, playerName, onContinue }: NightPhaseProps) {
  const [revealed, setRevealed] = useState(false);
  const { play } = useSound();
  const { t } = useI18n();

  if (!privateState) return null;

  const { role, allies } = privateState;
  const isLion = role === Role.HIDDEN_LION;

  const reveal = () => {
    play('card-flip');
    if (isLion) play('dramatic-reveal');
    setRevealed(true);
  };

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
      }}
    >
      <div className="chip chip-gold fade-up">{t.night.chip}</div>
      <h2
        className="h-display fade-up fade-up-1"
        style={{ fontSize: 'var(--fs-display-lg)', fontWeight: 700, margin: 0, textAlign: 'center' }}
      >
        {t.night.greeting} <span style={{ color: 'var(--gold-bright)' }}>{playerName}</span>
      </h2>

      {!revealed ? (
        <>
          <p
            className="fade-up fade-up-2"
            style={{
              color: 'var(--text-muted)',
              maxWidth: 'min(440px, 100%)',
              textAlign: 'center',
              lineHeight: 1.75,
              fontSize: 14,
            }}
          >
            {t.night.revealInstruction}
          </p>
          <button
            type="button"
            className="fade-up fade-up-2 breathe"
            onClick={reveal}
            style={{
              cursor: 'pointer',
              padding: 16,
              background: 'transparent',
              border: 'none',
              borderRadius: 'var(--r-card)',
            }}
            aria-label={t.night.revealBtn}
          >
            <CardBack size="lg" />
          </button>
          <button
            className="btn btn-primary btn-lg fade-up fade-up-3"
            onClick={reveal}
          >
            {t.night.revealBtn}
          </button>
        </>
      ) : (
        <>
          <div className="fade-up">
            <RoleCard role={role} size="lg" />
          </div>
          <p
            className="fade-up fade-up-1"
            style={{
              color: 'var(--text-dim)',
              maxWidth: 'min(440px, 100%)',
              textAlign: 'center',
              lineHeight: 1.75,
              fontSize: 15,
            }}
          >
            {t.night.roleDesc[role]}
          </p>
          {allies.length > 0 && (
            <div
              className="surface fade-up fade-up-2"
              style={{ padding: 'var(--pad-card)', maxWidth: 'min(460px, 100%)', width: '100%' }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 10,
                  rowGap: 8,
                }}
              >
                <div
                  className="eyebrow"
                  style={{
                    color: isLion ? 'var(--regime-soft)' : 'var(--gold)',
                    flexShrink: 0,
                  }}
                >
                  {isLion ? t.night.alliesLion : t.night.alliesLoyalist}
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 8,
                    flex: 1,
                    justifyContent: 'flex-end',
                    minWidth: 0,
                  }}
                >
                  {allies.map((name, i) => (
                    <div
                      key={i}
                      className="chip chip-regime"
                      style={{ padding: '6px 14px', fontSize: 13, fontWeight: 600 }}
                    >
                      {name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="sticky-cta-mobile">
            <button
              className="btn btn-primary btn-lg fade-up fade-up-3"
              onClick={() => {
                setRevealed(false);
                onContinue();
              }}
            >
              {t.night.continueBtn}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
