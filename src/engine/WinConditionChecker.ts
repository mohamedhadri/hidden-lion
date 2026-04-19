import { FullGameState, GameOverReason, Role } from './types';
import { GREEN_WIN_COUNT, RED_WIN_COUNT, LION_ELECTION_THRESHOLD } from '@/lib/constants';

export interface WinResult {
  winner: 'revolution' | 'regime' | null;
  reason: GameOverReason | null;
}

/**
 * Checks all 4 win conditions after every state change.
 * Called by GameEngine after each action.
 */
export function checkWinConditions(state: FullGameState): WinResult {
  // 1. Revolution wins: 5 People's Demands enacted
  if (state.greenEnacted >= GREEN_WIN_COUNT) {
    return { winner: 'revolution', reason: GameOverReason.FIVE_GREEN };
  }

  // 2. Regime wins: 6 Oppressive Measures enacted
  if (state.redEnacted >= RED_WIN_COUNT) {
    return { winner: 'regime', reason: GameOverReason.SIX_RED };
  }

  // 3. Revolution wins: Hidden Lion arrested (checked during execution)
  // This is handled inline in GameEngine.executePlayer()

  // 4. Regime wins: Hidden Lion elected as Council President after 3+ reds
  // This is handled inline in GameEngine.resolveElection()

  return { winner: null, reason: null };
}

/**
 * Check if a player being elected as Council President would trigger a regime win.
 */
export function wouldLionElectionWin(
  candidateId: string,
  players: { id: string; role: Role }[],
  redEnacted: number,
): boolean {
  if (redEnacted < LION_ELECTION_THRESHOLD) return false;
  const candidate = players.find(p => p.id === candidateId);
  return candidate ? candidate.role === Role.HIDDEN_LION : false;
}
