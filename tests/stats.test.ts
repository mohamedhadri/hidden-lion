import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadStats, recordGame } from '@/lib/stats';
import { GameOverReason } from '@/engine/types';

// Minimal localStorage stub for the node test environment.
function stubLocalStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  });
  return store;
}

describe('local stats', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns null without window (SSR-safe)', () => {
    expect(loadStats()).toBeNull();
    expect(() => recordGame({ players: 5, winner: 'revolution', reason: GameOverReason.FIVE_GREEN })).not.toThrow();
  });

  it('records games and accumulates wins/reasons', () => {
    stubLocalStorage();
    recordGame({ players: 5, winner: 'revolution', reason: GameOverReason.FIVE_GREEN, lionName: 'سُهى' });
    recordGame({ players: 7, winner: 'regime', reason: GameOverReason.SIX_RED });
    recordGame({ players: 7, winner: 'regime', reason: GameOverReason.LION_ELECTED });

    const stats = loadStats()!;
    expect(stats.totalGames).toBe(3);
    expect(stats.wins).toEqual({ revolution: 1, regime: 2 });
    expect(stats.reasons[GameOverReason.SIX_RED]).toBe(1);
    expect(stats.history[0].reason).toBe(GameOverReason.LION_ELECTED); // newest first
    expect(stats.history[2].lionName).toBe('سُهى');
  });

  it('caps history at 30 entries', () => {
    stubLocalStorage();
    for (let i = 0; i < 40; i++) {
      recordGame({ players: 5, winner: 'revolution', reason: GameOverReason.FIVE_GREEN });
    }
    const stats = loadStats()!;
    expect(stats.totalGames).toBe(40);
    expect(stats.history.length).toBe(30);
  });

  it('recovers from corrupt JSON', () => {
    const store = stubLocalStorage();
    store.set('hiddenLion.localStats.v1', '{not json');
    expect(loadStats()).toBeNull();
    recordGame({ players: 5, winner: 'regime', reason: GameOverReason.SIX_RED });
    expect(loadStats()!.totalGames).toBe(1);
  });
});
