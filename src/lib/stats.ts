import { GameOverReason } from '@/engine/types';

/**
 * Local game statistics, persisted per device in localStorage.
 * Versioned key so the schema can evolve without migration headaches.
 */

const KEY = 'hiddenLion.localStats.v1';
const HISTORY_CAP = 30;

export interface GameRecord {
  at: number;
  players: number;
  winner: 'revolution' | 'regime';
  reason: GameOverReason;
  lionName?: string;
}

export interface LocalStats {
  v: 1;
  totalGames: number;
  wins: { revolution: number; regime: number };
  reasons: Partial<Record<GameOverReason, number>>;
  /** Newest first, capped at HISTORY_CAP. */
  history: GameRecord[];
}

function emptyStats(): LocalStats {
  return { v: 1, totalGames: 0, wins: { revolution: 0, regime: 0 }, reasons: {}, history: [] };
}

export function loadStats(): LocalStats | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LocalStats;
    if (parsed?.v !== 1 || typeof parsed.totalGames !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

// --- external-store interface (for useSyncExternalStore consumers) ---
// getStatsSnapshot must be referentially stable between notifications,
// so the parsed value is cached and invalidated on every recordGame.

let snapshot: LocalStats | null | undefined;
const listeners = new Set<() => void>();

export function getStatsSnapshot(): LocalStats | null {
  if (snapshot === undefined) snapshot = loadStats();
  return snapshot;
}

export function getServerStatsSnapshot(): LocalStats | null {
  return null;
}

export function subscribeStats(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function recordGame(game: Omit<GameRecord, 'at'>): void {
  if (typeof window === 'undefined') return;
  try {
    const stats = loadStats() ?? emptyStats();
    stats.totalGames += 1;
    stats.wins[game.winner] += 1;
    stats.reasons[game.reason] = (stats.reasons[game.reason] ?? 0) + 1;
    stats.history.unshift({ ...game, at: Date.now() });
    stats.history = stats.history.slice(0, HISTORY_CAP);
    window.localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {
    // private mode / quota — stats are best-effort
  }
  snapshot = undefined;
  listeners.forEach((cb) => cb());
}
