'use client';

import { useSyncExternalStore } from 'react';
import { subscribeStats, getStatsSnapshot, getServerStatsSnapshot } from '@/lib/stats';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/fmt';

/**
 * Compact device-record card for the local setup page.
 * Renders nothing until stats exist; the server snapshot is null, so SSR
 * and the first client paint agree (no hydration mismatch).
 */
export function LocalStatsCard() {
  const { t } = useI18n();
  const stats = useSyncExternalStore(subscribeStats, getStatsSnapshot, getServerStatsSnapshot);

  if (!stats || stats.totalGames === 0) return null;

  const { revolution, regime } = stats.wins;
  const total = revolution + regime;
  const revPct = total > 0 ? Math.round((revolution / total) * 100) : 50;

  return (
    <div className="surface fade-up" style={{ padding: '18px 22px', marginTop: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <div className="eyebrow" style={{ fontSize: 10 }}>{t.stats.title}</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color: 'var(--gold-bright)' }}>
          {stats.totalGames}
        </div>
      </div>

      {/* Two-tone win split bar */}
      <div
        style={{
          display: 'flex',
          height: 10,
          borderRadius: 99,
          overflow: 'hidden',
          border: '1px solid var(--border-subtle)',
          marginBottom: 8,
        }}
      >
        <div style={{ width: `${revPct}%`, background: 'var(--revolution)' }} />
        <div style={{ flex: 1, background: 'var(--regime)' }} />
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontFamily: 'var(--font-body)',
          fontSize: 12,
          color: 'var(--text-dim)',
        }}
      >
        <span style={{ color: 'var(--revolution)' }}>{t.stats.revolutionWins}: {revolution}</span>
        <span style={{ color: '#f3b5af' }}>{t.stats.regimeWins}: {regime}</span>
      </div>

      {stats.history.length > 0 && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {stats.history.slice(0, 3).map((g, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-body)',
                fontSize: 12,
                color: 'var(--text-muted)',
              }}
            >
              <span style={{ color: g.winner === 'revolution' ? 'var(--revolution)' : '#f3b5af' }}>
                {t.game.winReasons[g.reason]}
              </span>
              {g.lionName && <span>{fmt(t.stats.lionWas, { name: g.lionName })}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
