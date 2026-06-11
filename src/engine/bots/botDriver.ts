import { GameEngine } from '../GameEngine';
import { GamePhase, PublicGameState } from '../types';
import { Rng } from '../rng';
import { BotAction, BotPolicy, BotView } from './types';
import { randomPolicy } from './randomPolicy';

/**
 * Bot driver — pure, React-free orchestration core shared by the local-game
 * hook and the tests. One call resolves at most one bot action; the caller
 * loops (or re-fires an effect) until no bot has to act.
 */

export interface BotDriverCtx {
  /**
   * The engine allows the council to re-propose a veto after the president
   * rejects it; without this guard a bot council / bot president pair could
   * ping-pong forever.
   */
  vetoProposedThisSession: boolean;
}

export function createBotCtx(): BotDriverCtx {
  return { vetoProposedThisSession: false };
}

export interface BotMove {
  botId: string;
  action: BotAction;
}

/** A fresh legislative session begins — clear the veto guard. */
function syncCtxWithPhase(gs: PublicGameState, ctx: BotDriverCtx): void {
  if (gs.phase === GamePhase.ELECTION_NOMINATION || gs.phase === GamePhase.LEGISLATIVE_PRESIDENT) {
    ctx.vetoProposedThisSession = false;
  }
}

/** Which seat must act right now (null in phases the page drives itself). */
function currentActorId(engine: GameEngine, gs: PublicGameState, botIds: ReadonlySet<string>): string | null {
  switch (gs.phase) {
    case GamePhase.LOBBY:
    case GamePhase.NIGHT: // night acknowledgment is page-driven, single global call
    case GamePhase.GAME_OVER:
      return null;
    case GamePhase.ELECTION_NOMINATION:
    case GamePhase.LEGISLATIVE_PRESIDENT:
    case GamePhase.EXECUTIVE_ACTION:
    case GamePhase.VETO: // the president answers the veto proposal
      return gs.presidentId;
    case GamePhase.LEGISLATIVE_COUNCIL:
      return gs.councilCandidateId;
    case GamePhase.ELECTION_VOTING: {
      // One bot vote per call — the caller loops until none are pending.
      const pendingBots = engine.getPendingVoterIds().filter((id) => botIds.has(id));
      return pendingBots[0] ?? null;
    }
  }
}

/**
 * Cheap guard: does a bot have to act right now? Does NOT run the policy,
 * so it never consumes RNG.
 */
export function peekBotActor(engine: GameEngine, botIds: ReadonlySet<string>, ctx: BotDriverCtx): string | null {
  const gs = engine.getPublicState();
  syncCtxWithPhase(gs, ctx);
  const actorId = currentActorId(engine, gs, botIds);
  return actorId !== null && botIds.has(actorId) ? actorId : null;
}

/** Compute the next bot move, or null when no bot holds the action. */
export function nextBotMove(
  engine: GameEngine,
  botIds: ReadonlySet<string>,
  ctx: BotDriverCtx,
  rng: Rng,
  policy: BotPolicy = randomPolicy,
): BotMove | null {
  const actorId = peekBotActor(engine, botIds, ctx);
  if (!actorId) return null;

  const gs = engine.getPublicState();
  const privateState = engine.getPlayerPrivateState(actorId);
  if (!privateState) return null;

  const handSize =
    gs.phase === GamePhase.LEGISLATIVE_PRESIDENT
      ? engine.getPresidentCards().length
      : engine.getCouncilCards().length;

  const view: BotView = {
    botId: actorId,
    publicState: gs,
    privateState,
    legal: {
      nominees: gs.phase === GamePhase.ELECTION_NOMINATION ? engine.getEligibleCandidates() : [],
      investigatable: engine.getInvestigatableTargets(),
      targets: gs.players.filter((p) => p.isAlive && p.id !== gs.presidentId).map((p) => p.id),
      handSize,
      canProposeVeto: gs.vetoUnlocked && !ctx.vetoProposedThisSession,
    },
  };

  return { botId: actorId, action: policy(view, rng) };
}

/**
 * Apply a bot move to the engine. The return values of investigatePlayer and
 * policyPeek are deliberately dropped so bot-private information never
 * reaches React state.
 */
export function applyBotAction(engine: GameEngine, move: BotMove, ctx: BotDriverCtx): void {
  const { botId, action } = move;
  switch (action.type) {
    case 'nominate':
      engine.nominateCouncil(botId, action.targetId);
      break;
    case 'vote':
      engine.castVote(botId, action.vote);
      break;
    case 'presidentDiscard':
      engine.presidentDiscard(action.cardIndex);
      break;
    case 'councilDiscard':
      engine.councilDiscard(action.cardIndex);
      break;
    case 'proposeVeto':
      ctx.vetoProposedThisSession = true;
      engine.proposeVeto();
      break;
    case 'respondVeto':
      engine.respondVeto(action.accept);
      break;
    case 'investigate':
      engine.investigatePlayer(action.targetId);
      break;
    case 'specialElection':
      engine.specialElectionPick(action.targetId);
      break;
    case 'policyPeek':
      engine.policyPeek();
      break;
    case 'execute':
      engine.executePlayer(action.targetId);
      break;
  }
}
