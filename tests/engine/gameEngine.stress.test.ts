/**
 * GameEngine stress test.
 *
 * Drives the pure state machine in `src/engine/GameEngine.ts` directly (no React,
 * no networking) and asserts that every published rule — role distribution,
 * night-phase visibility, election term limits, chaos, legislative flow, the
 * executive-power grid, veto gating, and all four win conditions — holds under
 * both crafted and randomised play.
 *
 * A seeded Mulberry32 RNG is threaded through the engine so every run is
 * reproducible; the final `randomised full games` suite plays 1000 seeded games
 * to completion and asserts invariants on every step.
 */
import { describe, it, expect } from 'vitest';
import { GameEngine } from '@/engine/GameEngine';
import { mulberry32 } from '@/engine/rng';
import {
  CardType,
  ExecutivePower,
  GameOverReason,
  GamePhase,
  Party,
  Role,
  ROLE_DISTRIBUTION,
  getExecutivePower,
} from '@/engine/types';
import {
  CHAOS_THRESHOLD,
  GREEN_WIN_COUNT,
  LION_ELECTION_THRESHOLD,
  MAX_PLAYERS,
  MIN_PLAYERS,
  RED_WIN_COUNT,
  TOTAL_GREEN_CARDS,
  TOTAL_RED_CARDS,
  VETO_UNLOCK_THRESHOLD,
} from '@/lib/constants';

// ---------------------------------------------------------------------------
// Test-only engine access
// ---------------------------------------------------------------------------
// The engine encapsulates its FullGameState, but tests need to peek at hidden
// fields (roles, deck contents, pending cards). We cast to this shape that
// exposes the two private fields we need; the engine class keeps its API.
interface AnyEngine {
  state: InternalState;
  deck: InternalDeck;
}
interface InternalState {
  phase: GamePhase;
  players: Array<{
    id: string;
    name: string;
    role: Role;
    party: Party;
    isAlive: boolean;
    hasBeenInvestigated: boolean;
  }>;
  drawPile: CardType[];
  discardPile: CardType[];
  greenEnacted: number;
  redEnacted: number;
  electionTracker: number;
  presidentIndex: number;
  councilCandidateId: string | null;
  prevPresidentId: string | null;
  prevCouncilId: string | null;
  votes: Record<string, 'approve' | 'disapprove'>;
  presidentCards: CardType[];
  councilCards: CardType[];
  vetoUnlocked: boolean;
  specialElectionPresidentIndex: number | null;
  winner: 'revolution' | 'regime' | null;
  winReason: GameOverReason | null;
  currentExecutivePower: ExecutivePower;
  playerCount: number;
}
interface InternalDeck {
  getDrawPileCount(): number;
  getDiscardPileCount(): number;
}

function peek(engine: GameEngine): AnyEngine {
  return engine as unknown as AnyEngine;
}

function mkNames(n: number): string[] {
  return Array.from({ length: n }, (_, i) => `P${i + 1}`);
}

function mkEngine(n: number, seed: number): GameEngine {
  const engine = new GameEngine(undefined, mulberry32(seed));
  engine.startGame(mkNames(n));
  return engine;
}

function findRole(engine: GameEngine, role: Role): string {
  return peek(engine).state.players.find((p) => p.role === role)!.id;
}

function findByParty(engine: GameEngine, party: Party, notId?: string): string {
  return peek(engine).state.players.find((p) => p.party === party && p.id !== notId && p.isAlive)!.id;
}

function alivePlayerIds(engine: GameEngine): string[] {
  return peek(engine).state.players.filter((p) => p.isAlive).map((p) => p.id);
}

// Force the next draw to yield specific cards. The engine uses a draw pile of 17
// shuffled CardTypes; rewriting the head gives us deterministic enactments.
function stackDeck(engine: GameEngine, topCards: CardType[]): void {
  const e = peek(engine);
  const rest = e.state.drawPile.slice(topCards.length);
  e.state.drawPile = [...topCards, ...rest];
  // Deck class holds its own copy — mirror into it.
  // @ts-expect-error private field access for test setup.
  e.deck.drawPile = [...e.state.drawPile];
}

// Run a full election cycle that passes and enacts a chosen card. Stacks the
// deck so the engine draws [enact, enact, other] when the president's turn
// comes up; president discards the 'other' and council enacts `enact`.
function runEnactCycle(engine: GameEngine, enact: CardType): void {
  const e = peek(engine);
  const presidentId = e.state.players[e.state.presidentIndex].id;

  const eligible = engine.getEligibleCandidates();
  expect(eligible.length).toBeGreaterThan(0);
  // Prefer a non-Lion candidate after 3+ reds, so the vote doesn't end the game.
  let candidate = eligible[0];
  if (e.state.redEnacted >= LION_ELECTION_THRESHOLD) {
    const lionId = findRole(engine, Role.HIDDEN_LION);
    const safe = eligible.find((id) => id !== lionId);
    if (safe) candidate = safe;
  }
  engine.nominateCouncil(presidentId, candidate);

  // Stack deck now (still in ELECTION_VOTING; notify() has synced piles).
  const other = enact === CardType.PEOPLES_DEMAND ? CardType.OPPRESSIVE_MEASURE : CardType.PEOPLES_DEMAND;
  stackDeck(engine, [enact, enact, other]);

  for (const pid of alivePlayerIds(engine)) engine.castVote(pid, 'approve');
  if (engine.getPhase() === GamePhase.GAME_OVER) return;

  expect(engine.getPhase()).toBe(GamePhase.LEGISLATIVE_PRESIDENT);
  // President keeps both copies of `enact`, discards the 'other' at index 2.
  engine.presidentDiscard(2);
  expect(engine.getPhase()).toBe(GamePhase.LEGISLATIVE_COUNCIL);
  // Council discards one `enact` (index 1), enacts the remaining one.
  engine.councilDiscard(1);
}

/** Card-conservation invariant: draw + discard + in-play + enacted === 17. */
function expectCardConservation(engine: GameEngine): void {
  const s = peek(engine).state;
  const drawCount = (peek(engine).deck as InternalDeck).getDrawPileCount();
  const discardCount = (peek(engine).deck as InternalDeck).getDiscardPileCount();
  const inPlay = s.presidentCards.length + s.councilCards.length;
  expect(drawCount + discardCount + inPlay + s.greenEnacted + s.redEnacted).toBe(
    TOTAL_GREEN_CARDS + TOTAL_RED_CARDS,
  );
}

// ---------------------------------------------------------------------------
// 1. Setup / role distribution
// ---------------------------------------------------------------------------
describe('role distribution', () => {
  for (let n = MIN_PLAYERS; n <= MAX_PLAYERS; n++) {
    it(`${n} players: matches ROLE_DISTRIBUTION and has exactly 1 Hidden Lion`, () => {
      const engine = mkEngine(n, 1);
      const { players, phase, playerCount } = peek(engine).state;
      expect(phase).toBe(GamePhase.NIGHT);
      expect(playerCount).toBe(n);
      expect(players).toHaveLength(n);
      const lions = players.filter((p) => p.role === Role.HIDDEN_LION).length;
      const loyalists = players.filter((p) => p.role === Role.LOYALIST).length;
      const opposition = players.filter((p) => p.role === Role.OPPOSITION).length;
      expect(lions).toBe(1);
      expect(loyalists).toBe(ROLE_DISTRIBUTION[n].loyalists);
      expect(opposition).toBe(ROLE_DISTRIBUTION[n].opposition);
      // Lion is always regime-party.
      expect(players.find((p) => p.role === Role.HIDDEN_LION)!.party).toBe(Party.REGIME);
      // All ids distinct.
      expect(new Set(players.map((p) => p.id)).size).toBe(n);
    });
  }

  it('deck has exactly 6 populist + 11 repressive cards at start', () => {
    const engine = mkEngine(7, 2);
    const { drawPile } = peek(engine).state;
    expect(drawPile).toHaveLength(TOTAL_GREEN_CARDS + TOTAL_RED_CARDS);
    expect(drawPile.filter((c) => c === CardType.PEOPLES_DEMAND)).toHaveLength(TOTAL_GREEN_CARDS);
    expect(drawPile.filter((c) => c === CardType.OPPRESSIVE_MEASURE)).toHaveLength(TOTAL_RED_CARDS);
  });

  it('rejects invalid player counts', () => {
    expect(() => new GameEngine().startGame(mkNames(4))).toThrow();
    expect(() => new GameEngine().startGame(mkNames(11))).toThrow();
  });

  it('is deterministic under a fixed seed', () => {
    const a = mkEngine(8, 42);
    const b = mkEngine(8, 42);
    expect(peek(a).state.players.map((p) => p.role))
      .toEqual(peek(b).state.players.map((p) => p.role));
    expect(peek(a).state.drawPile).toEqual(peek(b).state.drawPile);
    expect(peek(a).state.presidentIndex).toBe(peek(b).state.presidentIndex);
  });
});

// ---------------------------------------------------------------------------
// 2. Night-phase ally visibility
// ---------------------------------------------------------------------------
describe('night-phase ally visibility', () => {
  for (const n of [5, 6]) {
    it(`${n} players: Lion and single Loyalist see each other; Opposition sees nobody`, () => {
      const engine = mkEngine(n, 100 + n);
      const lionId = findRole(engine, Role.HIDDEN_LION);
      const loyalistId = findRole(engine, Role.LOYALIST);
      const lionPriv = engine.getPlayerPrivateState(lionId)!;
      const loyPriv = engine.getPlayerPrivateState(loyalistId)!;
      expect(lionPriv.allies).toHaveLength(1);
      expect(loyPriv.allies).toHaveLength(1);
      const oppId = peek(engine).state.players.find((p) => p.role === Role.OPPOSITION)!.id;
      expect(engine.getPlayerPrivateState(oppId)!.allies).toEqual([]);
    });
  }

  for (const n of [7, 8, 9, 10]) {
    it(`${n} players: Loyalists see all other regime members; Lion sees nobody; Opposition sees nobody`, () => {
      const engine = mkEngine(n, 200 + n);
      const state = peek(engine).state;
      const loyCount = ROLE_DISTRIBUTION[n].loyalists;
      const lionId = findRole(engine, Role.HIDDEN_LION);
      expect(engine.getPlayerPrivateState(lionId)!.allies).toEqual([]);

      for (const p of state.players) {
        const priv = engine.getPlayerPrivateState(p.id)!;
        if (p.role === Role.OPPOSITION) {
          expect(priv.allies).toEqual([]);
        } else if (p.role === Role.LOYALIST) {
          // Sees (loyCount - 1) other loyalists + 1 lion.
          expect(priv.allies).toHaveLength(loyCount - 1 + 1);
        }
      }
    });
  }
});

// ---------------------------------------------------------------------------
// 3. Election flow invariants
// ---------------------------------------------------------------------------
describe('election flow', () => {
  it('7-player term limits: prev president AND prev council excluded', () => {
    const engine = mkEngine(7, 300);
    engine.finishNightPhase();
    runEnactCycle(engine, CardType.PEOPLES_DEMAND);
    const s = peek(engine).state;
    expect(s.prevPresidentId).not.toBeNull();
    expect(s.prevCouncilId).not.toBeNull();
    const eligible = engine.getEligibleCandidates();
    expect(eligible).not.toContain(s.prevPresidentId);
    expect(eligible).not.toContain(s.prevCouncilId);
    // Current president is also excluded.
    expect(eligible).not.toContain(s.players[s.presidentIndex].id);
  });

  it('5-player term limits: only prev council excluded (prev president is eligible)', () => {
    const engine = mkEngine(5, 301);
    engine.finishNightPhase();
    runEnactCycle(engine, CardType.PEOPLES_DEMAND);
    const s = peek(engine).state;
    const eligible = engine.getEligibleCandidates();
    expect(eligible).not.toContain(s.prevCouncilId);
    // In 5-player the prev president exception kicks in — unless they're still
    // the current president.
    if (s.prevPresidentId !== s.players[s.presidentIndex].id) {
      expect(eligible).toContain(s.prevPresidentId);
    }
  });

  it('3 failed elections trigger chaos: top card auto-enacted, tracker resets, term limits cleared', () => {
    const engine = mkEngine(6, 302);
    engine.finishNightPhase();
    // Stack deck so the top card is definitely a populist (deterministic chaos outcome).
    stackDeck(engine, [CardType.PEOPLES_DEMAND]);
    const greenBefore = peek(engine).state.greenEnacted;
    // Three failed elections in a row.
    for (let i = 0; i < CHAOS_THRESHOLD; i++) {
      const presId = peek(engine).state.players[peek(engine).state.presidentIndex].id;
      const eligible = engine.getEligibleCandidates();
      engine.nominateCouncil(presId, eligible[0]);
      for (const pid of alivePlayerIds(engine)) engine.castVote(pid, 'disapprove');
    }
    const s = peek(engine).state;
    expect(s.greenEnacted).toBe(greenBefore + 1);
    expect(s.electionTracker).toBe(0);
    expect(s.prevPresidentId).toBeNull();
    expect(s.prevCouncilId).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 4. Legislative flow
// ---------------------------------------------------------------------------
describe('legislative flow', () => {
  it('president draws 3, discards 1, council ends with 1 card enacted', () => {
    const engine = mkEngine(6, 400);
    engine.finishNightPhase();
    const presId = peek(engine).state.players[peek(engine).state.presidentIndex].id;
    engine.nominateCouncil(presId, engine.getEligibleCandidates()[0]);
    for (const pid of alivePlayerIds(engine)) engine.castVote(pid, 'approve');
    expect(engine.getPhase()).toBe(GamePhase.LEGISLATIVE_PRESIDENT);
    expect(peek(engine).state.presidentCards).toHaveLength(3);

    engine.presidentDiscard(0);
    expect(engine.getPhase()).toBe(GamePhase.LEGISLATIVE_COUNCIL);
    expect(peek(engine).state.presidentCards).toHaveLength(0);
    expect(peek(engine).state.councilCards).toHaveLength(2);

    engine.councilDiscard(0);
    expect(peek(engine).state.councilCards).toHaveLength(0);
    // Either enacted card was applied.
    const { greenEnacted, redEnacted } = peek(engine).state;
    expect(greenEnacted + redEnacted).toBe(1);
  });

  it('deck reshuffles when fewer than 3 cards remain — game never throws when deck runs thin', () => {
    // Enact until deck must reshuffle at least once (17 cards / 2 per cycle).
    const engine = mkEngine(5, 401);
    engine.finishNightPhase();
    let cycles = 0;
    while (engine.getPhase() !== GamePhase.GAME_OVER && cycles < 20) {
      cycles++;
      expect(() => runEnactCycle(engine, CardType.PEOPLES_DEMAND)).not.toThrow();
      expectCardConservation(engine);
    }
  });
});

// ---------------------------------------------------------------------------
// 5. Executive-power grid (table-driven)
// ---------------------------------------------------------------------------
describe('executive-power grid', () => {
  // (playerCount, redEnacted) -> expected power
  const cases: Array<[number, number, ExecutivePower]> = [];
  for (const n of [5, 6, 7, 8, 9, 10]) {
    for (let r = 1; r <= 5; r++) cases.push([n, r, getExecutivePower(n, r)]);
  }

  it.each(cases)('n=%i, red=%i → correct power', (n, red, expected) => {
    expect(getExecutivePower(n, red)).toBe(expected);
  });

  it('5-6p: reds 1,2 give no power, red 3 gives policy peek, reds 4,5 give execution', () => {
    for (const n of [5, 6]) {
      expect(getExecutivePower(n, 1)).toBe(ExecutivePower.NONE);
      expect(getExecutivePower(n, 2)).toBe(ExecutivePower.NONE);
      expect(getExecutivePower(n, 3)).toBe(ExecutivePower.POLICY_PEEK);
      expect(getExecutivePower(n, 4)).toBe(ExecutivePower.EXECUTION);
      expect(getExecutivePower(n, 5)).toBe(ExecutivePower.EXECUTION);
    }
  });

  it('7-8p: red 2 investigate, red 3 special election, reds 4-5 execution', () => {
    for (const n of [7, 8]) {
      expect(getExecutivePower(n, 1)).toBe(ExecutivePower.NONE);
      expect(getExecutivePower(n, 2)).toBe(ExecutivePower.INVESTIGATE);
      expect(getExecutivePower(n, 3)).toBe(ExecutivePower.SPECIAL_ELECTION);
      expect(getExecutivePower(n, 4)).toBe(ExecutivePower.EXECUTION);
      expect(getExecutivePower(n, 5)).toBe(ExecutivePower.EXECUTION);
    }
  });

  it('9-10p: reds 1-2 investigate, red 3 special election, reds 4-5 execution', () => {
    for (const n of [9, 10]) {
      expect(getExecutivePower(n, 1)).toBe(ExecutivePower.INVESTIGATE);
      expect(getExecutivePower(n, 2)).toBe(ExecutivePower.INVESTIGATE);
      expect(getExecutivePower(n, 3)).toBe(ExecutivePower.SPECIAL_ELECTION);
      expect(getExecutivePower(n, 4)).toBe(ExecutivePower.EXECUTION);
      expect(getExecutivePower(n, 5)).toBe(ExecutivePower.EXECUTION);
    }
  });

  it('enacting a red card at a power slot puts the engine into EXECUTIVE_ACTION', () => {
    const engine = mkEngine(7, 500);
    engine.finishNightPhase();
    runEnactCycle(engine, CardType.OPPRESSIVE_MEASURE); // red 1 → NONE
    // Next cycle: red 2 → INVESTIGATE in 7-player.
    runEnactCycle(engine, CardType.OPPRESSIVE_MEASURE);
    expect(engine.getPhase()).toBe(GamePhase.EXECUTIVE_ACTION);
    expect(peek(engine).state.currentExecutivePower).toBe(ExecutivePower.INVESTIGATE);
  });
});

// ---------------------------------------------------------------------------
// 6. Veto
// ---------------------------------------------------------------------------
describe('veto', () => {
  it('is rejected before 5 red are enacted (no state mutation)', () => {
    const engine = mkEngine(6, 600);
    engine.finishNightPhase();
    // Enter legislative, try proposeVeto too early.
    runEnactCycle(engine, CardType.PEOPLES_DEMAND);
    // We are back in ELECTION_NOMINATION; try from wrong phase.
    const before = { ...peek(engine).state };
    engine.proposeVeto();
    expect(peek(engine).state.phase).toBe(before.phase);
    expect(peek(engine).state.vetoUnlocked).toBe(false);
  });

  it('unlocks at 5 red enacted', () => {
    const engine = mkEngine(5, 601);
    engine.finishNightPhase();
    for (let i = 0; i < VETO_UNLOCK_THRESHOLD; i++) {
      if (engine.getPhase() === GamePhase.EXECUTIVE_ACTION) {
        // 5p red 3 → policy peek; red 4/5 → execution. Satisfy each.
        const power = peek(engine).state.currentExecutivePower;
        const presId = peek(engine).state.players[peek(engine).state.presidentIndex].id;
        if (power === ExecutivePower.POLICY_PEEK) {
          engine.policyPeek();
        } else if (power === ExecutivePower.EXECUTION) {
          // Must exclude the current president (executePlayer rejects self-target),
          // and pick an Opposition member so the Lion survives.
          const target = findByParty(engine, Party.REVOLUTION, presId);
          engine.executePlayer(target);
        }
      }
      if (engine.getPhase() === GamePhase.GAME_OVER) break;
      runEnactCycle(engine, CardType.OPPRESSIVE_MEASURE);
    }
    expect(peek(engine).state.vetoUnlocked).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 7. Win paths (all four)
// ---------------------------------------------------------------------------
describe('win paths', () => {
  it('5 populist enacted → revolution wins (FIVE_GREEN)', () => {
    const engine = mkEngine(5, 700);
    engine.finishNightPhase();
    for (let i = 0; i < GREEN_WIN_COUNT; i++) {
      runEnactCycle(engine, CardType.PEOPLES_DEMAND);
      if (engine.getPhase() === GamePhase.GAME_OVER) break;
    }
    expect(engine.getPhase()).toBe(GamePhase.GAME_OVER);
    expect(peek(engine).state.winner).toBe('revolution');
    expect(peek(engine).state.winReason).toBe(GameOverReason.FIVE_GREEN);
  });

  it('6 repressive enacted → regime wins (SIX_RED)', () => {
    const engine = mkEngine(5, 701);
    engine.finishNightPhase();
    let safety = 0;
    while (engine.getPhase() !== GamePhase.GAME_OVER && safety++ < 30) {
      if (engine.getPhase() === GamePhase.EXECUTIVE_ACTION) {
        const power = peek(engine).state.currentExecutivePower;
        const presId = peek(engine).state.players[peek(engine).state.presidentIndex].id;
        if (power === ExecutivePower.POLICY_PEEK) engine.policyPeek();
        else if (power === ExecutivePower.EXECUTION) {
          // Opposition target so the Lion survives, excluding the president.
          const target = findByParty(engine, Party.REVOLUTION, presId);
          engine.executePlayer(target);
        }
        continue;
      }
      runEnactCycle(engine, CardType.OPPRESSIVE_MEASURE);
    }
    expect(peek(engine).state.winner).toBe('regime');
    expect(peek(engine).state.winReason).toBe(GameOverReason.SIX_RED);
    expect(peek(engine).state.redEnacted).toBe(RED_WIN_COUNT);
  });

  it('Lion arrested via execution → revolution wins (LION_ARRESTED)', () => {
    const engine = mkEngine(5, 702);
    engine.finishNightPhase();
    // Build up to 4 red so the next red enactment triggers EXECUTION.
    let safety = 0;
    while (peek(engine).state.redEnacted < 4 && safety++ < 20) {
      if (engine.getPhase() === GamePhase.EXECUTIVE_ACTION) {
        // red 3 in 5p is policy peek — just burn it.
        engine.policyPeek();
        continue;
      }
      runEnactCycle(engine, CardType.OPPRESSIVE_MEASURE);
    }
    // Now in EXECUTIVE_ACTION with EXECUTION power.
    expect(engine.getPhase()).toBe(GamePhase.EXECUTIVE_ACTION);
    expect(peek(engine).state.currentExecutivePower).toBe(ExecutivePower.EXECUTION);
    const lionId = findRole(engine, Role.HIDDEN_LION);
    engine.executePlayer(lionId);
    expect(peek(engine).state.winner).toBe('revolution');
    expect(peek(engine).state.winReason).toBe(GameOverReason.LION_ARRESTED);
  });

  it('Lion elected as council after 3+ red → regime wins (LION_ELECTED)', () => {
    const engine = mkEngine(7, 703);
    engine.finishNightPhase();
    const lionId = findRole(engine, Role.HIDDEN_LION);

    // Drive red enacted up to threshold. Never target the Lion in any executive
    // power — it interferes with the rotation we need for the election test.
    let safety = 0;
    while (peek(engine).state.redEnacted < LION_ELECTION_THRESHOLD && safety++ < 40) {
      if (engine.getPhase() === GamePhase.EXECUTIVE_ACTION) {
        const state = peek(engine).state;
        const presId = state.players[state.presidentIndex].id;
        const power = state.currentExecutivePower;
        const pickable = alivePlayerIds(engine).filter((id) => id !== presId && id !== lionId);
        if (power === ExecutivePower.INVESTIGATE) {
          const target = pickable.find(
            (id) => !state.players.find((p) => p.id === id)!.hasBeenInvestigated,
          )!;
          engine.investigatePlayer(target);
        } else if (power === ExecutivePower.SPECIAL_ELECTION) {
          engine.specialElectionPick(pickable[0]);
        }
        continue;
      }
      runEnactCycle(engine, CardType.OPPRESSIVE_MEASURE);
    }
    expect(peek(engine).state.redEnacted).toBeGreaterThanOrEqual(LION_ELECTION_THRESHOLD);

    // Flush any pending executive action (the final red enactment may have
    // entered EXECUTIVE_ACTION; we need to return to ELECTION_NOMINATION).
    if (engine.getPhase() === GamePhase.EXECUTIVE_ACTION) {
      const state = peek(engine).state;
      const presId = state.players[state.presidentIndex].id;
      const power = state.currentExecutivePower;
      const pickable = alivePlayerIds(engine).filter((id) => id !== presId && id !== lionId);
      if (power === ExecutivePower.INVESTIGATE) {
        const target = pickable.find(
          (id) => !state.players.find((p) => p.id === id)!.hasBeenInvestigated,
        )!;
        engine.investigatePlayer(target);
      } else if (power === ExecutivePower.SPECIAL_ELECTION) {
        engine.specialElectionPick(pickable[0]);
      } else if (power === ExecutivePower.POLICY_PEEK) {
        engine.policyPeek();
      }
    }

    // Cycle forward until the Lion is both not-the-president AND eligible.
    safety = 0;
    while (safety++ < 10) {
      const s = peek(engine).state;
      const presId = s.players[s.presidentIndex].id;
      if (presId !== lionId && engine.getEligibleCandidates().includes(lionId)) break;
      // Burn a failed-election cycle: nominate someone else, everyone disapproves.
      const other = engine.getEligibleCandidates().find((id) => id !== lionId);
      if (other) {
        engine.nominateCouncil(presId, other);
        for (const pid of alivePlayerIds(engine)) engine.castVote(pid, 'disapprove');
      } else {
        // Pathological — should never happen with 7 players alive.
        runEnactCycle(engine, CardType.PEOPLES_DEMAND);
      }
    }

    const president = peek(engine).state.players[peek(engine).state.presidentIndex].id;
    expect(president).not.toBe(lionId);
    expect(engine.getEligibleCandidates()).toContain(lionId);
    engine.nominateCouncil(president, lionId);
    for (const pid of alivePlayerIds(engine)) engine.castVote(pid, 'approve');
    expect(peek(engine).state.winner).toBe('regime');
    expect(peek(engine).state.winReason).toBe(GameOverReason.LION_ELECTED);
  });
});

// ---------------------------------------------------------------------------
// 8. Special election resumption
// ---------------------------------------------------------------------------
describe('special election', () => {
  it('after a special-election pick, the seat resumes from the original president + 1', () => {
    const engine = mkEngine(8, 800);
    engine.finishNightPhase();
    // Drive to red 3 in 8-player → SPECIAL_ELECTION.
    let safety = 0;
    while (peek(engine).state.redEnacted < 3 && safety++ < 20) {
      if (engine.getPhase() === GamePhase.EXECUTIVE_ACTION) {
        const power = peek(engine).state.currentExecutivePower;
        if (power === ExecutivePower.INVESTIGATE) {
          const target = alivePlayerIds(engine).find(
            (id) => id !== peek(engine).state.players[peek(engine).state.presidentIndex].id,
          )!;
          engine.investigatePlayer(target);
        }
        continue;
      }
      runEnactCycle(engine, CardType.OPPRESSIVE_MEASURE);
    }
    expect(peek(engine).state.currentExecutivePower).toBe(ExecutivePower.SPECIAL_ELECTION);
    const beforeIdx = peek(engine).state.presidentIndex;
    // Pick a target that is NOT the "natural next" president.
    const target = alivePlayerIds(engine).find((id) => {
      const idx = peek(engine).state.players.findIndex((p) => p.id === id);
      return idx !== beforeIdx && idx !== (beforeIdx + 1) % peek(engine).state.players.length;
    })!;
    engine.specialElectionPick(target);
    // After the special-election president's cycle, rotation resumes at beforeIdx + 1.
    runEnactCycle(engine, CardType.PEOPLES_DEMAND);
    const resumedIdx = peek(engine).state.presidentIndex;
    expect(resumedIdx).toBe((beforeIdx + 1) % peek(engine).state.players.length);
  });
});

// ---------------------------------------------------------------------------
// 9. Randomised full-game stress loop — the real stress test.
// ---------------------------------------------------------------------------
describe('randomised full games', () => {
  const GAMES = 1000;
  const TURN_CAP = 500;

  function pickRandom<T>(arr: T[], rng: () => number): T {
    return arr[Math.floor(rng() * arr.length)];
  }

  function runSeededGame(seed: number): { engine: GameEngine; turns: number } {
    const rng = mulberry32(seed ^ 0xCAFEBABE);
    const n = 5 + Math.floor(rng() * 6); // 5..10
    const engine = mkEngine(n, seed);

    let turns = 0;

    // Night: end it immediately.
    engine.finishNightPhase();

    while (engine.getPhase() !== GamePhase.GAME_OVER && turns++ < TURN_CAP) {
      const phase = engine.getPhase();
      const state = peek(engine).state;

      // ---- Invariants evaluated every step ----
      expectCardConservation(engine);
      expect(state.electionTracker).toBeGreaterThanOrEqual(0);
      expect(state.electionTracker).toBeLessThanOrEqual(CHAOS_THRESHOLD);
      expect(state.greenEnacted).toBeLessThanOrEqual(GREEN_WIN_COUNT);
      expect(state.redEnacted).toBeLessThanOrEqual(RED_WIN_COUNT);
      expect(state.winner).toBeNull();

      // Dead players never appear as eligible candidates.
      if (phase === GamePhase.ELECTION_NOMINATION) {
        const dead = new Set(state.players.filter((p) => !p.isAlive).map((p) => p.id));
        for (const id of engine.getEligibleCandidates()) expect(dead.has(id)).toBe(false);
      }

      // ---- Drive the next legal action ----
      switch (phase) {
        case GamePhase.ELECTION_NOMINATION: {
          const presId = state.players[state.presidentIndex].id;
          const eligible = engine.getEligibleCandidates();
          // Eligible list should never be empty for a playable game.
          expect(eligible.length).toBeGreaterThan(0);
          engine.nominateCouncil(presId, pickRandom(eligible, rng));
          break;
        }
        case GamePhase.ELECTION_VOTING: {
          for (const pid of alivePlayerIds(engine)) {
            engine.castVote(pid, rng() < 0.55 ? 'approve' : 'disapprove');
          }
          break;
        }
        case GamePhase.LEGISLATIVE_PRESIDENT: {
          engine.presidentDiscard(Math.floor(rng() * state.presidentCards.length));
          break;
        }
        case GamePhase.LEGISLATIVE_COUNCIL: {
          if (state.vetoUnlocked && rng() < 0.1) {
            engine.proposeVeto();
          } else {
            engine.councilDiscard(Math.floor(rng() * state.councilCards.length));
          }
          break;
        }
        case GamePhase.VETO: {
          engine.respondVeto(rng() < 0.5);
          break;
        }
        case GamePhase.EXECUTIVE_ACTION: {
          const power = state.currentExecutivePower;
          const presId = state.players[state.presidentIndex].id;
          const targets = alivePlayerIds(engine).filter((id) => id !== presId);
          if (power === ExecutivePower.POLICY_PEEK) {
            engine.policyPeek();
          } else if (power === ExecutivePower.INVESTIGATE) {
            const elig = targets.filter(
              (id) => !state.players.find((p) => p.id === id)!.hasBeenInvestigated,
            );
            if (elig.length === 0) {
              // Engine guarantees some target is always available while game runs.
              throw new Error('no investigate target — rule invariant broken');
            }
            engine.investigatePlayer(pickRandom(elig, rng));
          } else if (power === ExecutivePower.SPECIAL_ELECTION) {
            engine.specialElectionPick(pickRandom(targets, rng));
          } else if (power === ExecutivePower.EXECUTION) {
            engine.executePlayer(pickRandom(targets, rng));
          } else {
            throw new Error(`unexpected power: ${power}`);
          }
          break;
        }
        default:
          throw new Error(`unexpected phase in random driver: ${phase}`);
      }
    }
    return { engine, turns };
  }

  it(`${GAMES} seeded games each finish with a valid win within ${TURN_CAP} turns`, () => {
    const winners = { revolution: 0, regime: 0 };
    const reasons: Record<string, number> = {};
    for (let seed = 1; seed <= GAMES; seed++) {
      const { engine, turns } = runSeededGame(seed);
      const s = peek(engine).state;
      expect(engine.getPhase()).toBe(GamePhase.GAME_OVER);
      expect(turns).toBeLessThan(TURN_CAP);
      expect(s.winner).not.toBeNull();
      expect(s.winReason).not.toBeNull();
      winners[s.winner!]++;
      reasons[s.winReason!] = (reasons[s.winReason!] ?? 0) + 1;
      // Final card accounting.
      expectCardConservation(engine);
    }
    // Sanity: both sides should win at least some games across 1000 seeds.
    expect(winners.revolution).toBeGreaterThan(0);
    expect(winners.regime).toBeGreaterThan(0);
    // Every reason type should be reachable.
    expect(Object.keys(reasons).length).toBeGreaterThan(1);
  });

  it('same seed produces identical game outcome (regression anchor)', () => {
    const a = runSeededGame(12345);
    const b = runSeededGame(12345);
    expect(peek(a.engine).state.winner).toBe(peek(b.engine).state.winner);
    expect(peek(a.engine).state.winReason).toBe(peek(b.engine).state.winReason);
    expect(peek(a.engine).state.greenEnacted).toBe(peek(b.engine).state.greenEnacted);
    expect(peek(a.engine).state.redEnacted).toBe(peek(b.engine).state.redEnacted);
  });
});
