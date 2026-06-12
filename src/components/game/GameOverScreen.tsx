'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { GameOverReason, Role, PublicPlayer } from '@/engine/types';
import { getRoleImage } from '@/lib/assets';
import { RevolutionFist, HiddenLion } from '@/components/art/Icons';
import { useSound } from '@/hooks/useSound';
import { useI18n } from '@/i18n/client';

interface GameOverScreenProps {
  winner: 'revolution' | 'regime';
  reason: GameOverReason;
  allRoles: Record<string, Role>;
  players: PublicPlayer[];
  onPlayAgain: () => void;
  onExit: () => void;
}

export function GameOverScreen({
  winner,
  reason,
  allRoles,
  players,
  onPlayAgain,
  onExit,
}: GameOverScreenProps) {
  const revolutionWon = winner === 'revolution';
  const { play } = useSound();
  const { t } = useI18n();

  useEffect(() => {
    play(revolutionWon ? 'revolution-win' : 'regime-win');
    // play only once when the screen mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main
      style={{
        minHeight: '100dvh',
        padding: 'var(--pad-screen)',
        paddingBottom: 'max(var(--pad-screen), env(safe-area-inset-bottom))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--gap-stack)',
      }}
    >
      <div className="eyebrow fade-up">{t.gameOver.eyebrow}</div>
      <div
        className="h-display fade-up fade-up-1"
        style={{
          fontSize: 'clamp(56px, 10vw, 84px)',
          fontWeight: 700,
          textAlign: 'center',
          lineHeight: 1,
          color: revolutionWon ? 'var(--revolution)' : 'var(--regime)',
        }}
      >
        {revolutionWon ? t.gameOver.revolutionWon : t.gameOver.regimeWon}
      </div>

      <div className="fade-up fade-up-2" style={{ margin: '10px 0' }}>
        {revolutionWon ? (
          <RevolutionFist size={140} color="var(--revolution)" />
        ) : (
          <HiddenLion size={160} color="var(--gold)" />
        )}
      </div>

      <div
        className="fade-up fade-up-2"
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 17,
          color: 'var(--text-dim)',
          maxWidth: 'min(560px, 100%)',
          textAlign: 'center',
          lineHeight: 1.7,
        }}
      >
        {t.game.winReasons[reason]}
      </div>

      <div style={{ marginTop: 20, width: '100%', maxWidth: 820 }}>
        <div
          className="h-display"
          style={{ fontSize: 22, fontWeight: 700, marginBottom: 12, textAlign: 'center' }}
        >
          {t.gameOver.revealTitle}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(140px, 40vw, 160px), 1fr))',
            gap: 10,
          }}
        >
          {players.map((p, i) => {
            const role = allRoles[p.id];
            const isRegime = role === Role.HIDDEN_LION || role === Role.LOYALIST;
            const accent = role === Role.HIDDEN_LION
              ? 'var(--gold-bright)'
              : isRegime
                ? 'var(--regime-soft)'
                : 'var(--revolution)';

            return (
              <div
                key={p.id}
                className="fade-up"
                style={{
                  animationDelay: `${0.3 + i * 0.08}s`,
                  padding: '10px 12px',
                  background: isRegime ? 'rgba(192,57,43,0.1)' : 'rgba(46,204,113,0.08)',
                  border: `1px solid ${isRegime ? 'rgba(192,57,43,0.35)' : 'rgba(46,204,113,0.3)'}`,
                  borderRadius: 'var(--r-md)',
                  opacity: p.isAlive ? 1 : 0.6,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    overflow: 'hidden',
                    flexShrink: 0,
                    position: 'relative',
                    border: `1px solid ${accent}`,
                  }}
                >
                  <Image
                    src={getRoleImage(role)}
                    alt=""
                    fill
                    sizes="42px"
                    style={{ objectFit: 'cover' }}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 14,
                      fontWeight: 700,
                      textDecoration: p.isAlive ? 'none' : 'line-through',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {p.name}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-body)',
                      fontSize: 11,
                      color: accent,
                      marginTop: 2,
                    }}
                  >
                    {t.game.roles[role]}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn btn-primary" onClick={onPlayAgain}>
          {t.gameOver.playAgain}
        </button>
        <button className="btn btn-ghost" onClick={onExit}>
          {t.gameOver.home}
        </button>
      </div>
    </main>
  );
}
