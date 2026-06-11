'use client';

import { useState } from 'react';
import { PlayerPrivateState, Role } from '@/engine/types';
import { RoleCard } from './RoleCard';
import { CardBack } from './CardBack';
import { useSound } from '@/hooks/useSound';

interface NightPhaseProps {
  privateState: PlayerPrivateState | null;
  playerName: string;
  onContinue: () => void;
}

const ROLE_DESC: Record<Role, string> = {
  [Role.HIDDEN_LION]: 'أنت الأسد الخفي. اختبئ بين الثوار حتى تصل إلى رئاسة المجلس.',
  [Role.LOYALIST]: 'أنت موالٍ للنظام. تعرف بقية الموالين والأسد. مرّر الإجراءات القمعية واحمِ الأسد.',
  [Role.OPPOSITION]: 'أنت من الثوار. لا تعرف أحدًا. صوّت بحكمة، واكشف الأسد قبل وصوله إلى السلطة.',
};

/**
 * NightPhase — two-step identity reveal.
 * 1. Face-down card back prompt
 * 2. Flip to role card + allies chips + blurb.
 */
export function NightPhase({ privateState, playerName, onContinue }: NightPhaseProps) {
  const [revealed, setRevealed] = useState(false);
  const { play } = useSound();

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
      <div className="chip chip-gold fade-up">الاجتماع السري</div>
      <h2
        className="h-display fade-up fade-up-1"
        style={{ fontSize: 'var(--fs-display-lg)', fontWeight: 700, margin: 0, textAlign: 'center' }}
      >
        مرحبًا <span style={{ color: 'var(--gold-bright)' }}>{playerName}</span>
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
            تأكّد ألّا أحد ينظر، ثم اكشف هويّتك.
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
            aria-label="اكشف هويّتي"
          >
            <CardBack size="lg" />
          </button>
          <button
            className="btn btn-primary btn-lg fade-up fade-up-3"
            onClick={reveal}
          >
            اكشف هويّتي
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
            {ROLE_DESC[role]}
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
                    color: isLion ? '#f3b5af' : 'var(--gold)',
                    flexShrink: 0,
                  }}
                >
                  {isLion ? 'مواليوك يعرفونك' : 'حلفاؤك من النظام'}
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
              أخفِ وانتقل
            </button>
          </div>
        </>
      )}
    </main>
  );
}
