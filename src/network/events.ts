import { CardType, ExecutivePower, GameOverReason, Party, PublicGameState, Role } from '@/engine/types';

// ============================================
// P2P Message Types
// ============================================

// --- Client → Host ---

export type ClientMessage =
  | { type: 'player-ready' }
  | { type: 'nominate-council'; targetId: string }
  | { type: 'cast-vote'; vote: 'approve' | 'disapprove' }
  | { type: 'president-discard'; cardIndex: number }
  | { type: 'council-discard'; cardIndex: number }
  | { type: 'investigate-player'; targetId: string }
  | { type: 'special-election-pick'; targetId: string }
  | { type: 'acknowledge-peek' }
  | { type: 'execute-player'; targetId: string }
  | { type: 'propose-veto' }
  | { type: 'respond-veto'; accept: boolean }
  | { type: 'chat-message'; message: string }
  | { type: 'finish-night' };

// --- Host → Client ---

export type HostMessage =
  // Broadcast to all
  | { type: 'game-state'; state: PublicGameState }
  | { type: 'vote-results'; votes: Record<string, 'approve' | 'disapprove'>; passed: boolean }
  | { type: 'policy-enacted'; cardType: CardType; greenCount: number; redCount: number }
  | { type: 'player-executed'; playerId: string; wasHiddenLion: boolean }
  | { type: 'election-tracker'; count: number; chaos: boolean }
  | { type: 'executive-power'; power: ExecutivePower }
  | { type: 'veto-proposed' }
  | { type: 'veto-response'; accepted: boolean }
  | {
      type: 'game-over';
      winner: 'revolution' | 'regime';
      reason: GameOverReason;
      allRoles: Record<string, Role>;
    }
  | { type: 'chat'; playerId: string; name: string; message: string }
  | { type: 'player-joined'; players: { id: string; name: string }[] }
  | { type: 'assigned-id'; playerId: string }
  // Private to specific player
  | { type: 'your-identity'; role: Role; party: Party; allies: string[] }
  | { type: 'president-cards'; cards: CardType[] }
  | { type: 'council-cards'; cards: CardType[] }
  | { type: 'investigation-result'; party: Party }
  | { type: 'policy-peek'; cards: CardType[] }
  | { type: 'nomination-request'; eligible: string[] }
  | { type: 'vote-request'; president: string; candidate: string }
  | { type: 'error'; message: string };

// ============================================
// Type Guards
// ============================================

/** Validate that incoming data looks like a ClientMessage */
export function isClientMessage(data: unknown): data is ClientMessage {
  return typeof data === 'object' && data !== null && 'type' in data
    && typeof (data as Record<string, unknown>).type === 'string';
}

/** Validate that incoming data looks like a HostMessage */
export function isHostMessage(data: unknown): data is HostMessage {
  return typeof data === 'object' && data !== null && 'type' in data
    && typeof (data as Record<string, unknown>).type === 'string';
}
