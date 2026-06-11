import { ExecutivePower, GamePhase } from '../types';
import { Rng } from '../rng';
import { BotAction, BotPolicy } from './types';

/**
 * Random-legal-move policy — a direct port of the stress-test driver
 * (tests/engine/gameEngine.stress.test.ts), with the same probabilities:
 * approve 0.55, propose-veto 0.1, accept-veto 0.5.
 */

function pickRandom<T>(arr: T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}

export const randomPolicy: BotPolicy = (view, rng): BotAction => {
  const { publicState: gs, legal } = view;

  switch (gs.phase) {
    case GamePhase.ELECTION_NOMINATION:
      return { type: 'nominate', targetId: pickRandom(legal.nominees, rng) };

    case GamePhase.ELECTION_VOTING:
      return { type: 'vote', vote: rng() < 0.55 ? 'approve' : 'disapprove' };

    case GamePhase.LEGISLATIVE_PRESIDENT:
      return { type: 'presidentDiscard', cardIndex: Math.floor(rng() * legal.handSize) };

    case GamePhase.LEGISLATIVE_COUNCIL:
      if (legal.canProposeVeto && rng() < 0.1) {
        return { type: 'proposeVeto' };
      }
      return { type: 'councilDiscard', cardIndex: Math.floor(rng() * legal.handSize) };

    case GamePhase.VETO:
      return { type: 'respondVeto', accept: rng() < 0.5 };

    case GamePhase.EXECUTIVE_ACTION:
      switch (gs.currentExecutivePower) {
        case ExecutivePower.POLICY_PEEK:
          return { type: 'policyPeek' };
        case ExecutivePower.INVESTIGATE:
          if (legal.investigatable.length === 0) {
            // Engine guarantees a target exists while the game runs.
            throw new Error('randomPolicy: no investigate target — rule invariant broken');
          }
          return { type: 'investigate', targetId: pickRandom(legal.investigatable, rng) };
        case ExecutivePower.SPECIAL_ELECTION:
          return { type: 'specialElection', targetId: pickRandom(legal.targets, rng) };
        case ExecutivePower.EXECUTION:
          return { type: 'execute', targetId: pickRandom(legal.targets, rng) };
        default:
          throw new Error(`randomPolicy: unexpected power ${gs.currentExecutivePower}`);
      }

    default:
      throw new Error(`randomPolicy: no action for phase ${gs.phase}`);
  }
};
