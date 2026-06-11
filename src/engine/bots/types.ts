import { PublicGameState, PlayerPrivateState } from '../types';
import { Rng } from '../rng';

/**
 * Bot decision layer types.
 * A BotPolicy is a pure function from a bot's view of the game to an action,
 * so policies stay testable and can be upgraded (random → heuristic) without
 * touching the driver or the UI.
 */

export type BotAction =
  | { type: 'nominate'; targetId: string }
  | { type: 'vote'; vote: 'approve' | 'disapprove' }
  | { type: 'presidentDiscard'; cardIndex: number }
  | { type: 'councilDiscard'; cardIndex: number }
  | { type: 'proposeVeto' }
  | { type: 'respondVeto'; accept: boolean }
  | { type: 'investigate'; targetId: string }
  | { type: 'specialElection'; targetId: string }
  | { type: 'policyPeek' }
  | { type: 'execute'; targetId: string };

export interface BotView {
  botId: string;
  publicState: PublicGameState;
  /** Unused by the random policy; reserved for the heuristic upgrade. */
  privateState: PlayerPrivateState;
  legal: {
    /** Eligible council nominees (ELECTION_NOMINATION only). */
    nominees: string[];
    /** Legal investigation targets (INVESTIGATE power only). */
    investigatable: string[];
    /** Alive players other than the president (special election / execution). */
    targets: string[];
    /** 3 for president, 2 for council. */
    handSize: number;
    /** Veto unlocked and not already proposed this legislative session. */
    canProposeVeto: boolean;
  };
}

export type BotPolicy = (view: BotView, rng: Rng) => BotAction;
