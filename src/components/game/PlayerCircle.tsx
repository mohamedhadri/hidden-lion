'use client';

import Image from 'next/image';
import { PublicPlayer } from '@/engine/types';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/fmt';

interface PlayerCircleProps {
  players: PublicPlayer[];
  presidentId: string;
  councilCandidateId: string | null;
  myPlayerId: string;
  votes?: Record<string, 'approve' | 'disapprove'> | null;
  showVotes?: boolean;
  onPlayerClick?: (playerId: string) => void;
  selectablePlayers?: string[];
  /** Legacy prop — kept for source compatibility, no longer used visually. */
  highlightColor?: 'green' | 'red' | 'gold';
  /** Optional hint line shown below the ring when the parent is in pick mode. */
  hint?: string;
}

/**
 * PlayerCircle — true circular arrangement with a center "طاولة السلطة" disk.
 * Visual states:
 *   - pickable  → bright gold ring + pulsing glow + pointer cursor
 *   - president → gold-bright ring + "الرئيس" badge (the nominator)
 *   - chancellor → crimson ring + "المجلس" badge
 *   - ineligible → striped bg + grayscale + 🚫 badge + "غير مؤهّل" label
 *   - dead → strikethrough name, heavy fade, 💀 tint
 */
export function PlayerCircle({
  players,
  presidentId,
  councilCandidateId,
  myPlayerId,
  votes,
  showVotes = false,
  onPlayerClick,
  selectablePlayers,
  hint,
}: PlayerCircleProps) {
  const { t } = useI18n();
  const n = players.length;
  const size = 440;
  const center = size / 2;
  const radius = 170;
  const seat = 88;

  // Distinguish the "pick a player" mode: whether a selectablePlayers array was passed.
  const pickMode = Array.isArray(selectablePlayers);

  return (
    <div style={{ width: '100%', maxWidth: 'var(--circle-canvas)', margin: '0 auto' }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 1',
        }}
      >
        {/* Center — طاولة السلطة */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '38%',
            aspectRatio: '1 / 1',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 40% 30%, #1e2a5c 0%, #0a0e1f 75%)',
            border: '1px solid var(--border-gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 4,
            boxShadow: '0 0 40px rgba(212,168,67,0.22), inset 0 0 40px rgba(0,0,0,0.6)',
          }}
        >
          <div
            style={{
              width: '44%',
              aspectRatio: '1 / 1',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '1px solid rgba(212,168,67,0.5)',
              boxShadow: '0 0 20px rgba(212,168,67,0.3)',
              position: 'relative',
            }}
          >
            <Image src="/assets/hidden-lion.webp" alt="" fill sizes="80px" style={{ objectFit: 'cover' }} />
          </div>
          <div
            className="h-display"
            style={{ fontSize: 13, letterSpacing: 'var(--ls-caps)', color: 'var(--gold-bright)', marginTop: 4 }}
          >
            {t.playerCircle.centerLabel}
          </div>
        </div>

        {players.map((p, i) => {
          const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
          const x = center + Math.cos(angle) * radius - seat / 2;
          const y = center + Math.sin(angle) * radius - seat / 2;

          const isPres = p.id === presidentId;
          const isChan = p.id === councilCandidateId;
          const isMe = p.id === myPlayerId;
          const isSelectable = selectablePlayers?.includes(p.id) ?? false;
          // Alive, not currently holding a role, but also not in the pick list → ineligible for this action.
          const isIneligible = pickMode && !isSelectable && !isPres && !isChan && p.isAlive;
          const canClick = !!onPlayerClick && isSelectable && p.isAlive;
          const vote = showVotes && votes ? votes[p.id] : undefined;

          // Pick visual bucket.
          const bg = !p.isAlive
            ? 'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0 4px, rgba(255,255,255,0.08) 4px 8px)'
            : isIneligible
              ? 'repeating-linear-gradient(-45deg, #1a1d2e 0 5px, #141727 5px 10px)'
              : 'linear-gradient(160deg, #1a2040, #0e142e)';

          const ringColor = isPres
            ? 'var(--gold-bright)'
            : isChan
              ? 'var(--regime)'
              : isSelectable
                ? 'var(--gold-bright)'
                : isIneligible
                  ? 'rgba(255,255,255,0.1)'
                  : 'var(--border-subtle)';

          const ringWidth = isSelectable ? 3 : 2;

          const ringGlow = isPres
            ? '0 0 24px rgba(244,201,100,0.55)'
            : isChan
              ? '0 0 24px rgba(192,57,43,0.5)'
              : isSelectable
                ? '0 0 24px rgba(244,201,100,0.7)'
                : isIneligible
                  ? 'none'
                  : '0 6px 18px rgba(0,0,0,0.45)';

          const opacity = !p.isAlive ? 0.3 : isIneligible ? 0.45 : 1;
          const filter = isIneligible ? 'grayscale(0.85)' : 'none';

          return (
            <button
              key={p.id}
              onClick={canClick ? () => onPlayerClick!(p.id) : undefined}
              disabled={!canClick}
              title={
                isIneligible
                  ? t.playerCircle.ineligibleTitle
                  : !p.isAlive
                    ? t.playerCircle.arrestedTitle
                    : canClick
                      ? fmt(t.playerCircle.nominateTitle, { name: p.name })
                      : undefined
              }
              className={isSelectable ? 'pulse-glow' : undefined}
              style={{
                position: 'absolute',
                left: `${(x / size) * 100}%`,
                top: `${(y / size) * 100}%`,
                width: `${(seat / size) * 100}%`,
                aspectRatio: '1 / 1',
                borderRadius: '50%',
                background: bg,
                border: `${ringWidth}px solid ${ringColor}`,
                boxShadow: ringGlow,
                cursor: canClick ? 'pointer' : 'not-allowed',
                opacity,
                filter,
                transition: 'all 0.2s cubic-bezier(.2,.8,.2,1)',
                transform: isSelectable ? 'scale(1.05)' : 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                color: 'var(--text)',
                padding: 6,
                fontWeight: 700,
                // Remove default button chrome
                appearance: 'none',
              }}
            >
              <div
                style={{
                  fontSize: 'clamp(11px, 3.2vw, 14px)',
                  lineHeight: 1.1,
                  textAlign: 'center',
                  textDecoration: !p.isAlive ? 'line-through' : 'none',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '100%',
                  padding: '0 4px',
                }}
              >
                {p.name}
                {isMe && (
                  <span style={{ fontSize: 9, color: 'var(--gold-bright)', marginInlineStart: 4, fontWeight: 500 }}>
                    {t.playerCircle.youSuffix}
                  </span>
                )}
              </div>
              {(isPres || isChan) && (
                <div
                  style={{
                    fontSize: 9,
                    fontFamily: 'var(--font-body)',
                    letterSpacing: 'var(--ls-chip)',
                    marginTop: 3,
                    color: isPres ? 'var(--gold-bright)' : 'var(--regime-soft)',
                  }}
                >
                  {isPres ? t.playerCircle.presidentBadge : t.playerCircle.councilBadge}
                </div>
              )}
              {isIneligible && (
                <div
                  style={{
                    fontSize: 9,
                    fontFamily: 'var(--font-body)',
                    color: 'rgba(255,255,255,0.6)',
                    marginTop: 3,
                    letterSpacing: 'var(--ls-chip)',
                  }}
                >
                  {t.playerCircle.ineligible}
                </div>
              )}

              {/* Ineligible stamp */}
              {isIneligible && (
                <div
                  style={{
                    position: 'absolute',
                    top: -8,
                    insetInlineEnd: -6,
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    background: 'rgba(10,14,31,0.92)',
                    border: '1.5px solid rgba(192,57,43,0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 13,
                    color: 'var(--regime)',
                  }}
                >
                  ✕
                </div>
              )}

              {/* Vote chip */}
              {vote && (
                <div
                  style={{
                    position: 'absolute',
                    top: -6,
                    insetInlineEnd: -6,
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: vote === 'approve' ? 'var(--revolution)' : 'var(--regime)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 800,
                    border: '2px solid var(--bg-0)',
                  }}
                >
                  {vote === 'approve' ? '✓' : '✗'}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend / hint */}
      {pickMode && (
        <div
          style={{
            marginTop: 18,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {hint && (
            <div
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 13,
                color: 'var(--text-dim)',
                textAlign: 'center',
                maxWidth: 440,
                lineHeight: 1.6,
              }}
            >
              {hint}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              justifyContent: 'center',
              fontFamily: 'var(--font-body)',
              fontSize: 11,
              color: 'var(--text-muted)',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 10px',
                borderRadius: 999,
                border: '1.5px solid var(--gold-bright)',
                background: 'rgba(244,201,100,0.08)',
                color: 'var(--gold-bright)',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: 'var(--gold-bright)',
                  boxShadow: '0 0 8px var(--gold-bright)',
                }}
              />
              {t.playerCircle.pickLegend}
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '3px 10px',
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.12)',
                background:
                  'repeating-linear-gradient(-45deg, rgba(26,29,46,0.9) 0 4px, rgba(20,23,39,0.9) 4px 8px)',
                color: 'var(--text-muted)',
              }}
            >
              <span style={{ color: 'var(--regime)', fontWeight: 800 }}>✕</span>
              {t.playerCircle.ineligible}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
