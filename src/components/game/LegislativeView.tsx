'use client';

import { useState } from 'react';
import { CardType } from '@/engine/types';
import { PolicyCard } from './PolicyCard';
import { useSound } from '@/hooks/useSound';
import { useI18n } from '@/i18n/client';

interface PresidentViewProps {
  cards: CardType[];
  onDiscard: (cardIndex: number) => void;
}

export function PresidentLegislativeView({ cards, onDiscard }: PresidentViewProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const { play } = useSound();
  const { t } = useI18n();

  return (
    <div
      className="fade-up"
      style={{
        width: '100%',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        alignItems: 'center',
      }}
    >
      <div className="eyebrow">{t.legislative.eyebrow}</div>
      <div className="h-display" style={{ fontSize: 'var(--fs-display-md)', fontWeight: 700 }}>
        {t.legislative.presidentTitle}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 14,
          color: 'var(--text-muted)',
          maxWidth: 540,
          lineHeight: 1.7,
        }}
      >
        {t.legislative.presidentInstruction}
      </div>

      <div
        style={{
          display: 'flex',
          gap: 'clamp(8px, 2vw, 12px)',
          marginTop: 10,
          flexWrap: 'wrap',
          justifyContent: 'center',
          width: '100%',
          maxWidth: 700,
        }}
      >
        {cards.map((c, i) => (
          <PolicyCard
            key={i}
            type={c}
            size="md"
            perRow={cards.length}
            selected={selected === i}
            onClick={() => setSelected(i)}
          />
        ))}
      </div>

      <button
        className="btn btn-regime"
        disabled={selected === null}
        onClick={() => {
          if (selected === null) return;
          play('card-slide');
          onDiscard(selected);
        }}
        style={{ marginTop: 14 }}
      >
        {selected !== null ? t.legislative.discardBtn : t.legislative.pickCardBtn}
      </button>
    </div>
  );
}

interface CouncilViewProps {
  cards: CardType[];
  vetoUnlocked: boolean;
  onDiscard: (cardIndex: number) => void;
  onVeto: () => void;
}

export function CouncilLegislativeView({ cards, vetoUnlocked, onDiscard, onVeto }: CouncilViewProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const { play } = useSound();
  const { t } = useI18n();

  // onDiscard receives the index of the card to DISCARD;
  // the enacted card is the one NOT selected.
  const enactedIndex = selected !== null ? (selected === 0 ? 1 : 0) : null;

  return (
    <div
      className="fade-up"
      style={{
        width: '100%',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        alignItems: 'center',
      }}
    >
      <div className="eyebrow">{t.legislative.eyebrow}</div>
      <div className="h-display" style={{ fontSize: 'var(--fs-display-md)', fontWeight: 700 }}>
        {t.legislative.councilTitle}
      </div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 14,
          color: 'var(--text-muted)',
          maxWidth: 540,
          lineHeight: 1.7,
        }}
      >
        {t.legislative.councilInstruction}
      </div>

      <div
        style={{
          display: 'flex',
          gap: 'clamp(8px, 2vw, 12px)',
          marginTop: 10,
          flexWrap: 'wrap',
          justifyContent: 'center',
          width: '100%',
          maxWidth: 700,
        }}
      >
        {cards.map((c, i) => (
          <PolicyCard
            key={i}
            type={c}
            size="md"
            perRow={cards.length}
            selected={selected === i}
            onClick={() => setSelected(i)}
          />
        ))}
      </div>

      {selected !== null && enactedIndex !== null && (
        <div style={{ fontSize: 13, color: 'var(--text-dim)' }}>
          <span style={{ color: 'var(--regime)' }}>{t.legislative.discardLabel}</span>{' '}
          {cards[selected] === CardType.PEOPLES_DEMAND ? t.legislative.cardGreen : t.legislative.cardRed}
          {' · '}
          <span style={{ color: 'var(--revolution)' }}>{t.legislative.enactLabel}</span>{' '}
          {cards[enactedIndex] === CardType.PEOPLES_DEMAND ? t.legislative.cardGreen : t.legislative.cardRed}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          className="btn btn-primary"
          disabled={selected === null}
          onClick={() => {
            if (selected === null) return;
            play('card-slide');
            onDiscard(selected);
          }}
        >
          {t.legislative.enactBtn}
        </button>
        {vetoUnlocked && (
          <button className="btn btn-ghost" onClick={onVeto}>
            {t.legislative.vetoBtn}
          </button>
        )}
      </div>

      {vetoUnlocked && (
        <div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 480, lineHeight: 1.6 }}>
          {t.legislative.vetoHint}
        </div>
      )}
    </div>
  );
}

export function WaitingForLegislative() {
  const { t } = useI18n();

  return (
    <div style={{ textAlign: 'center', padding: '48px 0' }}>
      <div className="eyebrow">{t.legislative.eyebrow}</div>
      <div
        className="h-display pulse-glow"
        style={{ fontSize: 24, marginTop: 14, color: 'var(--text-muted)' }}
      >
        {t.legislative.waiting}
      </div>
    </div>
  );
}
