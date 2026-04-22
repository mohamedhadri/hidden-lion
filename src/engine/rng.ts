/**
 * Deterministic seeded RNG for tests and replayable games.
 *
 * The game engine, deck, and role assigner all accept an optional `rng: Rng`
 * argument and default to `Math.random` in production. Tests pass a seeded
 * Mulberry32 so the same seed produces the same shuffles and assignments.
 */
export type Rng = () => number;

/** Mulberry32 — small, fast, good distribution for game-state tests. */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const defaultRng: Rng = Math.random;
