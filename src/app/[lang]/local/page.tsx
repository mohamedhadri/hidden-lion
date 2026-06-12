'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ROLE_DISTRIBUTION } from '@/engine/types';
import { MIN_PLAYERS, MAX_PLAYERS } from '@/lib/constants';
import { pickBotNames } from '@/lib/botNames';
import type { LocalSeat } from '@/hooks/useLocalGame';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/fmt';
import { LocalStatsCard } from '@/components/LocalStatsCard';
import { LanguageToggle } from '@/components/LanguageToggle';

const DEFAULT_NAMES = ['إلفا', 'كارلا', 'خليل', 'أحمد', 'إيهاب', 'سلمى', '', '', '', ''];

export default function LocalSetupPage() {
  const router = useRouter();
  const { t, href } = useI18n();
  const [totalSeats, setTotalSeats] = useState(5);
  const [names, setNames] = useState<string[]>(DEFAULT_NAMES);
  const [error, setError] = useState('');

  const seatNames = names.slice(0, totalSeats);
  const humanCount = seatNames.filter((n) => n.trim()).length;
  const botCount = totalSeats - humanCount;
  const valid = humanCount >= 1;

  const startGame = () => {
    const humans = seatNames.map((n) => n.trim()).filter((n) => n.length > 0);
    if (humans.length < 1) {
      setError(t.setup.errorNoName);
      return;
    }
    if (new Set(humans).size !== humans.length) {
      setError(t.setup.errorDuplicate);
      return;
    }
    const botNames = pickBotNames(totalSeats - humans.length, humans);
    if (botNames.length < totalSeats - humans.length) {
      setError(t.setup.errorBotNames);
      return;
    }
    // Humans keep their entered order; bots fill the remaining seats.
    const seats: LocalSeat[] = [
      ...humans.map((name) => ({ name, isBot: false })),
      ...botNames.map((name) => ({ name, isBot: true })),
    ];
    sessionStorage.setItem('localSeats', JSON.stringify(seats));
    router.push(href('/local/play'));
  };

  const update = (i: number, v: string) => {
    const c = [...names];
    c[i] = v;
    setNames(c);
    setError('');
  };

  const dist = ROLE_DISTRIBUTION[totalSeats];

  return (
    <main
      style={{
        maxWidth: 760,
        margin: '0 auto',
        padding: 'var(--pad-screen)',
        paddingBottom: 'max(56px, env(safe-area-inset-bottom))',
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-7)' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => router.push(href('/'))}>
          {t.common.back}
        </button>
        <LanguageToggle />
      </div>

      <div className="fade-up">
        <div className="eyebrow">{t.setup.stage}</div>
        <h1 className="h-display" style={{ fontSize: 'clamp(28px, 8vw, 44px)', fontWeight: 700, margin: '10px 0 8px' }}>
          {t.setup.heading}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 15, margin: '0 0 4px' }}>
          {t.setup.description}
        </p>
      </div>

      <div className="hairline" style={{ margin: '24px 0 28px' }} />

      {/* Seat count selector */}
      <div className="fade-up" style={{ marginBottom: 20 }}>
        <div className="eyebrow" style={{ fontSize: 10, marginBottom: 10 }}>{t.setup.seatCount}</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => MIN_PLAYERS + i).map((n) => {
            const active = n === totalSeats;
            return (
              <button
                key={n}
                onClick={() => {
                  setTotalSeats(n);
                  setError('');
                }}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  border: `1.5px solid ${active ? 'var(--gold-bright)' : 'var(--border-subtle)'}`,
                  background: active ? 'rgba(212,168,67,0.15)' : 'var(--surface-glass)',
                  color: active ? 'var(--gold-bright)' : 'var(--text-dim)',
                  fontFamily: 'var(--font-display)',
                  fontSize: 18,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: active ? '0 0 16px rgba(212,168,67,0.25)' : 'none',
                  transition: 'all 0.2s',
                }}
              >
                {n}
              </button>
            );
          })}
        </div>
      </div>

      {/* Role distribution */}
      <div className="surface fade-up fade-up-1" style={{ padding: '20px 22px', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div className="eyebrow" style={{ fontSize: 10 }}>{t.setup.distribution}</div>
            <div className="h-display" style={{ fontSize: 24, marginTop: 4 }}>
              {fmt(t.setup.playerCount, { count: totalSeats })}
              {botCount > 0 && (
                <span style={{ fontSize: 14, color: 'var(--text-dim)', fontWeight: 500, marginInlineStart: 8 }}>
                  {fmt(t.setup.playerBreakdown, { humans: humanCount, bots: botCount })}
                </span>
              )}
            </div>
          </div>
          <div className={`chip ${valid ? 'chip-gold' : ''}`}>
            {valid ? t.setup.chipReady : t.setup.chipNeedName}
          </div>
        </div>
        {dist && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <FactionBadge count={dist.opposition} label={t.setup.factionRevolution} sub={t.setup.factionRevolutionSub} tone="revolution" img="/assets/opposition.webp" />
            <FactionBadge count={dist.loyalists} label={t.setup.factionLoyalist} sub={t.setup.factionLoyalistSub} tone="regime" img="/assets/loyalist.webp" />
            <FactionBadge count={1} label={t.setup.factionLion} sub={t.setup.factionLionSub} tone="gold" img="/assets/hidden-lion.webp" />
          </div>
        )}
      </div>

      {/* Player inputs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(180px, 44vw, 260px), 1fr))', gap: 10 }}>
        {seatNames.map((name, i) => {
          const active = !!name.trim();
          return (
            <div
              key={i}
              className="fade-up"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 14px',
                background: active ? 'var(--surface-glass-hi)' : 'var(--surface-glass)',
                border: `1px solid ${active ? 'var(--border-gold)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--r-md)',
                transition: 'all 0.2s',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: active ? 'linear-gradient(135deg, var(--gold-dim), var(--gold))' : 'var(--surface-glass)',
                  color: active ? '#1a1409' : 'var(--text-faint)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 15,
                  flexShrink: 0,
                  border: active ? 'none' : '1px solid var(--border-subtle)',
                }}
              >
                {i + 1}
              </div>
              <input
                value={name}
                onChange={(e) => update(i, e.target.value)}
                placeholder={fmt(t.setup.inputPlaceholder, { num: i + 1 })}
                maxLength={20}
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  fontFamily: 'var(--font-body)',
                  fontSize: 15,
                  color: 'var(--text)',
                  outline: 'none',
                  direction: 'rtl',
                }}
              />
            </div>
          );
        })}
      </div>

      {error && (
        <p style={{ color: 'var(--regime)', fontSize: 14, marginTop: 16, textAlign: 'center' }}>{error}</p>
      )}

      <button
        className="btn btn-primary btn-lg"
        disabled={!valid}
        onClick={startGame}
        style={{ width: '100%', marginTop: 32 }}
      >
        {valid
          ? botCount > 0
            ? fmt(t.setup.startWithBots, { humans: humanCount, bots: botCount })
            : fmt(t.setup.startAllHuman, { count: totalSeats })
          : t.setup.startDisabled}
      </button>

      <LocalStatsCard />
    </main>
  );
}

function FactionBadge({
  count,
  label,
  sub,
  tone,
  img,
}: {
  count: number;
  label: string;
  sub: string;
  tone: 'revolution' | 'regime' | 'gold';
  img: string;
}) {
  const toneStyles = {
    revolution: { color: 'var(--revolution)', bg: 'rgba(46,204,113,0.08)', border: 'rgba(46,204,113,0.3)' },
    regime: { color: 'var(--regime-soft)', bg: 'rgba(192,57,43,0.1)', border: 'rgba(192,57,43,0.35)' },
    gold: { color: 'var(--gold-bright)', bg: 'rgba(212,168,67,0.1)', border: 'rgba(212,168,67,0.4)' },
  }[tone];

  return (
    <div
      style={{
        padding: '12px 10px',
        borderRadius: 'var(--r-md)',
        background: toneStyles.bg,
        border: `1px solid ${toneStyles.border}`,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <div style={{ width: 40, height: 40, borderRadius: 10, overflow: 'hidden', position: 'relative', opacity: 0.92 }}>
        <Image src={img} alt="" fill sizes="40px" style={{ objectFit: 'cover' }} />
      </div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 26,
          fontWeight: 700,
          color: toneStyles.color,
          lineHeight: 1,
        }}
      >
        {count}
      </div>
      <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: 'var(--text-dim)' }}>{label}</div>
      <div
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 10,
          color: 'var(--text-muted)',
          letterSpacing: 'var(--ls-caps)',
        }}
      >
        {sub}
      </div>
    </div>
  );
}
