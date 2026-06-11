/**
 * Bot driver tests.
 *
 * Exercises the exact driver the UI uses (nextBotMove/applyBotAction) rather
 * than an inlined policy: full bot-vs-bot games to completion, determinism,
 * mixed human/bot seating, the veto no-loop guard, and the two engine queries
 * added for the bots.
 */
import { describe, it, expect } from 'vitest';
import { GameEngine } from '@/engine/GameEngine';
import { mulberry32 } from '@/engine/rng';
import {
  CardType,
  ExecutivePower,
  GameOverReason,
  GamePhase,
} from '@/engine/types';
import {
  createBotCtx,
  nextBotMove,
  applyBotAction,
  peekBotActor,
} from '@/engine/bots/botDriver';
import { BotPolicy } from '@/engine/bots/types';
import {
  CHAOS_THRESHOLD,
  GREEN_WIN_COUNT,
  RED_WIN_COUNT,
  TOTAL_GREEN_CARDS,
  TOTAL_RED_CARDS,
} from '@/lib/constants';

// --- test-only engine access (mirrors gameEngine.stress.test.ts) ---
interface AnyEngine {
  state: {
    phase: GamePhase;
    players: Array<{ id: string; isAlive: boolean; hasBeenInvestigated: boolean }>;
    drawPile: CardType[];
    discardPile: CardType[];
    presidentCards: CardType[];
    councilCards: CardType[];
    presidentIndex: number;
    greenEnacted: number;
    redEnacted: number;
    electionTracker: number;
    vetoUnlocked: boolean;
    winner: 'revolution' | 'regime' | null;
    winReason: GameOverReason | null;
  };
  deck: { drawPile: CardType[] };
}
function peek(engine: GameEngine): AnyEngine {
  return engine as unknown as AnyEngine;
}

function expectCardConservation(engine: GameEngine): void {
  const s = peek(engine).state;
  const total =
    s.drawPile.length +
    s.discardPile.length +
    s.presidentCards.length +
    s.councilCards.length +
    s.greenEnacted +
    s.redEnacted;
  expect(total).toBe(TOTAL_GREEN_CARDS + TOTAL_RED_CARDS);
}

function mkBotGame(n: number, seed: number): { engine: GameEngine; botIds: Set<string> } {
  const engine = new GameEngine(undefined, mulberry32(seed));
  engine.startGame(Array.from({ length: n }, (_, i) => `B${i + 1}`));
  const botIds = new Set(Array.from({ length: n }, (_, i) => `player-${i}`));
  return { engine, botIds };
}

function runBotGame(seed: number): { engine: GameEngine; turns: number } {
  const rng = mulberry32(seed ^ 0xb07b07);
  const n = 5 + Math.floor(rng() * 6); // 5..10
  const { engine, botIds } = mkBotGame(n, seed);
  const ctx = createBotCtx();

  engine.finishNightPhase();

  let turns = 0;
  const TURN_CAP = 600;
  while (engine.getPhase() !== GamePhase.GAME_OVER && turns++ < TURN_CAP) {
    expectCardConservation(engine);
    const s = peek(engine).state;
    expect(s.electionTracker).toBeGreaterThanOrEqual(0);
    expect(s.electionTracker).toBeLessThanOrEqual(CHAOS_THRESHOLD);
    expect(s.greenEnacted).toBeLessThanOrEqual(GREEN_WIN_COUNT);
    expect(s.redEnacted).toBeLessThanOrEqual(RED_WIN_COUNT);

    const move = nextBotMove(engine, botIds, ctx, rng);
    // In an all-bot game a move must exist for every non-terminal phase.
    expect(move).not.toBeNull();
    applyBotAction(engine, move!, ctx);
  }
  expect(turns).toBeLessThan(TURN_CAP);
  return { engine, turns };
}

describe('full bot-vs-bot games', () => {
  it('500 seeded games finish with a valid win', () => {
    const winners = { revolution: 0, regime: 0 };
    const reasons: Record<string, number> = {};
    for (let seed = 1; seed <= 500; seed++) {
      const { engine } = runBotGame(seed);
      const s = peek(engine).state;
      expect(engine.getPhase()).toBe(GamePhase.GAME_OVER);
      expect(s.winner).not.toBeNull();
      expect(s.winReason).not.toBeNull();
      winners[s.winner!]++;
      reasons[s.winReason!] = (reasons[s.winReason!] ?? 0) + 1;
      expectCardConservation(engine);
    }
    expect(winners.revolution).toBeGreaterThan(0);
    expect(winners.regime).toBeGreaterThan(0);
    expect(Object.keys(reasons).length).toBeGreaterThan(1);
  });

  it('same seed produces identical outcome (determinism)', () => {
    const a = runBotGame(4242);
    const b = runBotGame(4242);
    expect(peek(a.engine).state.winner).toBe(peek(b.engine).state.winner);
    expect(peek(a.engine).state.winReason).toBe(peek(b.engine).state.winReason);
    expect(a.turns).toBe(b.turns);
  });
});

describe('mixed human/bot games', () => {
  it('driver never acts for a human seat', () => {
    const rng = mulberry32(777);
    const engine = new GameEngine(undefined, mulberry32(777));
    engine.startGame(['H1', 'H2', 'B1', 'B2', 'B3', 'B4', 'B5']);
    // Seats 0 and 1 are human.
    const botIds = new Set(['player-2', 'player-3', 'player-4', 'player-5', 'player-6']);
    const humanIds = new Set(['player-0', 'player-1']);
    const ctx = createBotCtx();

    engine.finishNightPhase();

    let turns = 0;
    while (engine.getPhase() !== GamePhase.GAME_OVER && turns++ < 600) {
      const move = nextBotMove(engine, botIds, ctx, rng);
      if (move) {
        expect(humanIds.has(move.botId)).toBe(false);
        applyBotAction(engine, move, ctx);
        continue;
      }
      // No bot move → a human must act. Script the human's legal move.
      const phase = engine.getPhase();
      const s = peek(engine).state;
      const presId = s.players[s.presidentIndex].id;
      switch (phase) {
        case GamePhase.ELECTION_NOMINATION: {
          expect(humanIds.has(presId)).toBe(true);
          engine.nominateCouncil(presId, engine.getEligibleCandidates()[0]);
          break;
        }
        case GamePhase.ELECTION_VOTING: {
          const pendingHumans = engine.getPendingVoterIds().filter((id) => humanIds.has(id));
          expect(pendingHumans.length).toBeGreaterThan(0);
          engine.castVote(pendingHumans[0], rng() < 0.55 ? 'approve' : 'disapprove');
          break;
        }
        case GamePhase.LEGISLATIVE_PRESIDENT:
          engine.presidentDiscard(0);
          break;
        case GamePhase.LEGISLATIVE_COUNCIL:
          engine.councilDiscard(0);
          break;
        case GamePhase.VETO:
          engine.respondVeto(false);
          break;
        case GamePhase.EXECUTIVE_ACTION: {
          const targets = s.players.filter((p) => p.isAlive && p.id !== presId).map((p) => p.id);
          const power = engine.getPublicState().currentExecutivePower;
          if (power === ExecutivePower.POLICY_PEEK) engine.policyPeek();
          else if (power === ExecutivePower.INVESTIGATE) engine.investigatePlayer(engine.getInvestigatableTargets()[0]);
          else if (power === ExecutivePower.SPECIAL_ELECTION) engine.specialElectionPick(targets[0]);
          else engine.executePlayer(targets[0]);
          break;
        }
        default:
          throw new Error(`unexpected phase for human driver: ${phase}`);
      }
    }
    expect(engine.getPhase()).toBe(GamePhase.GAME_OVER);
  });
});

describe('veto no-loop guard', () => {
  it('a bot council does not re-propose veto after rejection', () => {
    const { engine, botIds } = mkBotGame(5, 99);
    const ctx = createBotCtx();
    engine.finishNightPhase();

    // Policies: council always proposes veto when allowed, president always rejects.
    const stubPolicy: BotPolicy = (view) => {
      const gs = view.publicState;
      if (gs.phase === GamePhase.LEGISLATIVE_COUNCIL && view.legal.canProposeVeto) {
        return { type: 'proposeVeto' };
      }
      if (gs.phase === GamePhase.VETO) {
        return { type: 'respondVeto', accept: false };
      }
      // Otherwise play like the random policy would, deterministically.
      switch (gs.phase) {
        case GamePhase.ELECTION_NOMINATION:
          return { type: 'nominate', targetId: view.legal.nominees[0] };
        case GamePhase.ELECTION_VOTING:
          return { type: 'vote', vote: 'approve' };
        case GamePhase.LEGISLATIVE_PRESIDENT:
          return { type: 'presidentDiscard', cardIndex: 0 };
        case GamePhase.LEGISLATIVE_COUNCIL:
          return { type: 'councilDiscard', cardIndex: 0 };
        case GamePhase.EXECUTIVE_ACTION:
          if (gs.currentExecutivePower === ExecutivePower.POLICY_PEEK) return { type: 'policyPeek' };
          if (gs.currentExecutivePower === ExecutivePower.INVESTIGATE)
            return { type: 'investigate', targetId: view.legal.investigatable[0] };
          if (gs.currentExecutivePower === ExecutivePower.SPECIAL_ELECTION)
            return { type: 'specialElection', targetId: view.legal.targets[0] };
          return { type: 'execute', targetId: view.legal.targets[0] };
        default:
          throw new Error(`stub policy: phase ${gs.phase}`);
      }
    };

    // Force veto-unlocked state.
    peek(engine).state.vetoUnlocked = true;

    const rng = mulberry32(99);
    const actionLog: string[] = [];
    let turns = 0;
    while (engine.getPhase() !== GamePhase.GAME_OVER && turns++ < 200) {
      const move = nextBotMove(engine, botIds, ctx, rng, stubPolicy);
      expect(move).not.toBeNull();
      actionLog.push(move!.action.type);
      applyBotAction(engine, move!, ctx);
    }

    // Every proposeVeto must be followed by respondVeto then a councilDiscard
    // (never an immediate second proposeVeto in the same session).
    for (let i = 0; i < actionLog.length - 2; i++) {
      if (actionLog[i] === 'proposeVeto') {
        expect(actionLog[i + 1]).toBe('respondVeto');
        expect(actionLog[i + 2]).not.toBe('proposeVeto');
      }
    }
    expect(actionLog.filter((a) => a === 'proposeVeto').length).toBeGreaterThan(0);
  });
});

describe('engine bot queries', () => {
  it('getPendingVoterIds is empty outside voting and shrinks per vote', () => {
    const { engine } = mkBotGame(5, 7);
    expect(engine.getPendingVoterIds()).toEqual([]);
    engine.finishNightPhase();
    expect(engine.getPendingVoterIds()).toEqual([]);

    const s = peek(engine).state;
    const presId = s.players[s.presidentIndex].id;
    engine.nominateCouncil(presId, engine.getEligibleCandidates()[0]);

    expect(engine.getPendingVoterIds().length).toBe(5);
    const first = engine.getPendingVoterIds()[0];
    engine.castVote(first, 'approve');
    expect(engine.getPendingVoterIds().length).toBe(4);
    expect(engine.getPendingVoterIds()).not.toContain(first);
  });

  it('getInvestigatableTargets excludes president, dead, and investigated players', () => {
    const { engine } = mkBotGame(9, 11);
    engine.finishNightPhase();

    // Outside EXECUTIVE_ACTION + INVESTIGATE → empty.
    expect(engine.getInvestigatableTargets()).toEqual([]);

    // Force the state: 9-player game at red 1 grants INVESTIGATE.
    const e = peek(engine);
    e.state.phase = GamePhase.EXECUTIVE_ACTION;
    (e.state as unknown as { currentExecutivePower: ExecutivePower }).currentExecutivePower =
      ExecutivePower.INVESTIGATE;

    const presId = e.state.players[e.state.presidentIndex].id;
    const targets = engine.getInvestigatableTargets();
    expect(targets).not.toContain(presId);
    expect(targets.length).toBe(8);

    // Kill one player and mark another investigated.
    const dead = e.state.players.find((p) => p.id !== presId)!;
    dead.isAlive = false;
    const investigated = e.state.players.find((p) => p.id !== presId && p.id !== dead.id)!;
    investigated.hasBeenInvestigated = true;

    const after = engine.getInvestigatableTargets();
    expect(after).not.toContain(dead.id);
    expect(after).not.toContain(investigated.id);
    expect(after.length).toBe(6);
  });

  it('peekBotActor returns null when a human holds the action', () => {
    const engine = new GameEngine(undefined, mulberry32(13));
    engine.startGame(['H1', 'B1', 'B2', 'B3', 'B4']);
    const botIds = new Set(['player-1', 'player-2', 'player-3', 'player-4']);
    const ctx = createBotCtx();
    engine.finishNightPhase();

    const presId = peek(engine).state.players[peek(engine).state.presidentIndex].id;
    const actor = peekBotActor(engine, botIds, ctx);
    if (presId === 'player-0') {
      expect(actor).toBeNull();
    } else {
      expect(actor).toBe(presId);
    }
  });
});
