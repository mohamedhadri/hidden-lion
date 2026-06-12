'use client';

import Image from 'next/image';
import { DoubleChevron, WheatSprig } from '@/components/art/Icons';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/fmt';
import type { Dictionary } from '@/i18n/dictionaries/ar';

type BoardDict = Dictionary['board'];

interface GameBoardProps {
  greenEnacted: number;
  redEnacted: number;
  electionTracker: number;
  drawPileCount?: number;
  vetoUnlocked?: boolean;
  playerCount?: number;
}

/**
 * GameBoard — two horizontal policy tracks + election tracker.
 * Styled to evoke the "Syrian Youth Assembly" board art from the v2 prototype.
 */
export function GameBoard({
  greenEnacted,
  redEnacted,
  electionTracker,
  playerCount = 8,
}: GameBoardProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--gap-stack)',
        width: '100%',
        maxWidth: 1100,
        margin: '0 auto',
      }}
    >
      <PolicyTrack type="thawra" count={greenEnacted} total={5} playerCount={playerCount} />
      <PolicyTrack type="nizam" count={redEnacted} total={6} playerCount={playerCount} />
      <ElectionTracker value={electionTracker} />
    </div>
  );
}

function nizamPowerLegend(playerCount: number, board: BoardDict): { slot: number; label: string }[] {
  const items: { slot: number; label: string }[] = [];
  for (let i = 0; i < 6; i++) {
    const label = nizamPowerAtSlot(playerCount, i, board);
    if (label) items.push({ slot: i + 1, label });
  }
  return items;
}

function nizamPowerAtSlot(playerCount: number, slotIdx: number, board: BoardDict): string {
  if (playerCount <= 6) {
    return ['', '', board.powerPeek, board.powerArrest, board.powerArrestVeto, ''][slotIdx] || '';
  }
  if (playerCount <= 8) {
    return ['', board.powerInvestigate, board.powerSpecial, board.powerArrest, board.powerArrestVeto, ''][slotIdx] || '';
  }
  return [board.powerInvestigate, board.powerInvestigate, board.powerSpecial, board.powerArrest, board.powerArrestVeto, ''][slotIdx] || '';
}

interface PolicyTrackProps {
  type: 'thawra' | 'nizam';
  count: number;
  total: number;
  playerCount: number;
}

function PolicyTrack({ type, count, total, playerCount }: PolicyTrackProps) {
  const { t } = useI18n();
  const isThawra = type === 'thawra';
  const title = isThawra ? t.board.thawraTitle : t.board.nizamTitle;
  const subtitle = isThawra ? t.board.thawraSubtitle : t.board.nizamSubtitle;
  const accent = isThawra ? 'var(--revolution)' : 'var(--regime)';
  const glow = isThawra ? 'var(--revolution-glow)' : 'var(--regime-glow)';
  const boardBg = isThawra ? 'var(--board-thawra)' : 'var(--board-nizam)';
  const boardBgDark = isThawra ? 'var(--board-thawra-deep)' : 'var(--board-nizam-deep)';
  const legend = !isThawra ? nizamPowerLegend(playerCount, t.board) : [];

  return (
    <div
      style={{
        position: 'relative',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.05))',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--r-card)',
        padding: 'var(--pad-card)',
        boxShadow: `var(--shadow-md), 0 0 32px ${glow}`,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          marginBottom: 12,
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
          <div className="h-display" style={{ fontSize: 'var(--board-title-fs)', fontWeight: 700, color: 'var(--text)' }}>
            {title}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 'var(--board-subtitle-fs)',
              color: 'var(--text-muted)',
              letterSpacing: 'var(--ls-chip)',
            }}
          >
            — {subtitle}
          </div>
        </div>
        <div className={`chip ${isThawra ? 'chip-revolution' : 'chip-regime'}`}>
          {count} / {total}
        </div>
      </div>

      {/* The board */}
      <div
        style={{
          position: 'relative',
          background: `linear-gradient(180deg, ${boardBg}, ${boardBgDark})`,
          border: `4px solid ${boardBgDark}`,
          borderRadius: 10,
          padding: 'var(--board-track-pad-y) var(--board-track-pad-x)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(255,255,255,0.08)',
        }}
      >
        {/* Top strip */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: 'var(--font-display)',
            fontSize: 13,
            fontWeight: 700,
            color: '#fff',
            marginBottom: 10,
            opacity: 0.92,
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <DoubleChevron />
            <span>{t.board.drawPile}</span>
          </div>
          <div
            className="desktop-only"
            style={{ fontFamily: 'var(--font-body)', fontSize: 10, letterSpacing: 'var(--ls-eyebrow)', opacity: 0.75 }}
          >
            {t.board.assembly}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>{t.board.discardPile}</span>
            <DoubleChevron flip />
          </div>
        </div>

        {/* Slot track */}
        <div
          style={{
            position: 'relative',
            background: '#fff',
            borderRadius: 6,
            padding: 'var(--board-track-pad-y) var(--board-track-pad-x) calc(var(--board-track-pad-y) + 12px)',
            display: 'flex',
            flexDirection: 'row-reverse',
            gap: 'var(--board-gap)',
            alignItems: 'stretch',
            minHeight: 'clamp(80px, 20vw, 130px)',
            boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.18)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 8,
              backgroundImage: `radial-gradient(color-mix(in srgb, ${boardBg} 20%, transparent) 1px, transparent 1px)`,
              backgroundSize: '10px 10px',
              borderRadius: 4,
              pointerEvents: 'none',
            }}
          />

          <div className="desktop-only" style={{ display: 'flex', alignItems: 'center' }}>
            <WheatSprig color={boardBg} />
          </div>

          {Array.from({ length: total }).map((_, i) => {
            const slotNumber = i + 1;
            const isFilled = slotNumber <= count;
            const isFinal = slotNumber === total;
            const powerTxt = !isThawra ? nizamPowerAtSlot(playerCount, slotNumber - 1, t.board) : '';

            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  minWidth: 0,
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isFilled ? (
                  <div
                    className="fade-up"
                    style={{
                      width: '88%',
                      aspectRatio: '3/4',
                      borderRadius: 6,
                      overflow: 'hidden',
                      boxShadow: `0 8px 20px rgba(0,0,0,0.4), 0 0 16px ${glow}`,
                      border: `2px solid ${boardBgDark}`,
                      position: 'relative',
                    }}
                  >
                    {isThawra ? (
                      <Image
                        src="/assets/card-thawra.webp"
                        alt=""
                        fill
                        sizes="120px"
                        style={{ objectFit: 'cover' }}
                      />
                    ) : (
                      // Nizam PNG is stored landscape; swap dimensions and
                      // rotate 90° to stand it upright inside the portrait slot.
                      <div
                        style={{
                          position: 'absolute',
                          width: '133%',
                          height: '75%',
                          left: '50%',
                          top: '50%',
                          transform: 'translate(-50%, -50%) rotate(90deg)',
                        }}
                      >
                        <Image
                          src="/assets/card-nizam.webp"
                          alt=""
                          fill
                          sizes="120px"
                          style={{ objectFit: 'cover' }}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      width: 'var(--board-slot)',
                      height: 'var(--board-slot)',
                      maxWidth: '100%',
                      borderRadius: '50%',
                      border: `2px solid ${boardBgDark}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--board-font)',
                      fontWeight: 700,
                      color: boardBgDark,
                      boxShadow: isFinal ? `0 0 0 3px color-mix(in srgb, ${accent} 33%, transparent)` : 'none',
                      position: 'relative',
                    }}
                  >
                    {slotNumber}
                    {isFinal && (
                      <div
                        style={{
                          position: 'absolute',
                          top: -10,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontFamily: 'var(--font-display)',
                          fontSize: 9,
                          color: isThawra ? '#0d4030' : '#5a1616',
                          background: '#fff',
                          padding: '1px 6px',
                          borderRadius: 99,
                          whiteSpace: 'nowrap',
                          border: `1px solid ${boardBgDark}`,
                          fontWeight: 700,
                        }}
                      >
                        {isThawra ? t.board.victory : t.board.dictatorship}
                      </div>
                    )}
                    {powerTxt && (
                      <div
                        className="desktop-only"
                        style={{
                          position: 'absolute',
                          bottom: -22,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontFamily: 'var(--font-body)',
                          fontSize: 9,
                          color: boardBgDark,
                          whiteSpace: 'nowrap',
                          fontWeight: 600,
                        }}
                      >
                        {powerTxt}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="desktop-only" style={{ display: 'flex', alignItems: 'center' }}>
            <WheatSprig color={boardBg} />
          </div>
        </div>

        {/* Mobile-only power legend (nizam track) */}
        {!isThawra && legend.length > 0 && (
          <div
            className="mobile-only"
            style={{
              marginTop: 10,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 6,
              justifyContent: 'center',
              fontFamily: 'var(--font-body)',
              fontSize: 10,
              color: '#fff',
              opacity: 0.92,
            }}
          >
            {legend.map(({ slot, label }) => (
              <span
                key={slot}
                style={{
                  padding: '3px 8px',
                  borderRadius: 99,
                  background: 'rgba(0,0,0,0.25)',
                  border: '1px solid rgba(255,255,255,0.18)',
                  whiteSpace: 'nowrap',
                }}
              >
                {slot} · {label}
              </span>
            ))}
          </div>
        )}

        {/* Bottom nameplate */}
        <div
          className="desktop-only"
          style={{
            marginTop: 10,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 10,
            fontFamily: 'var(--font-display)',
            fontSize: 12,
            fontWeight: 700,
            color: '#fff',
            opacity: 0.88,
            letterSpacing: 'var(--ls-chip)',
          }}
        >
          <DoubleChevron />
          <span>{isThawra ? t.board.thawraFooter : t.board.nizamFooter}</span>
          <DoubleChevron flip />
        </div>
      </div>
    </div>
  );
}

function ElectionTracker({ value }: { value: number }) {
  const { t } = useI18n();
  return (
    <div
      className="surface"
      style={{
        padding: 'var(--pad-card)',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="eyebrow">{t.board.chaosEyebrow}</div>
        <div className="h-display" style={{ fontSize: 'var(--board-title-fs)', marginTop: 2, color: 'var(--text)' }}>
          {value < 3 ? fmt(t.board.chaosCountdown, { count: 3 - value }) : t.board.chaosActive}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {[0, 1, 2].map((i) => {
          const on = i < value;
          return (
            <div
              key={i}
              style={{
                width: 26,
                height: 26,
                borderRadius: '50%',
                border: on ? 'none' : '1.5px solid var(--border-strong)',
                background: on
                  ? 'radial-gradient(circle at 35% 35%, #ff6a5c, var(--regime) 60%, var(--regime-dark) 100%)'
                  : 'rgba(255,255,255,0.03)',
                boxShadow: on ? '0 0 16px var(--regime-glow)' : 'none',
                transition: 'all 0.3s',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
