import { Player, Role, Party, ROLE_DISTRIBUTION } from './types';
import { Rng, defaultRng } from './rng';

/**
 * Assigns roles to players based on player count.
 * Always: 1 Hidden Lion + N Loyalists + M Opposition
 */
export function assignRoles(playerNames: string[], rng: Rng = defaultRng): Player[] {
  const count = playerNames.length;
  const distribution = ROLE_DISTRIBUTION[count];

  if (!distribution) {
    throw new Error(`Invalid player count: ${count}. Must be 5-10.`);
  }

  // Build the role pool
  const roles: { role: Role; party: Party }[] = [];

  // 1 Hidden Lion (always regime)
  roles.push({ role: Role.HIDDEN_LION, party: Party.REGIME });

  // N Loyalists (regime)
  for (let i = 0; i < distribution.loyalists; i++) {
    roles.push({ role: Role.LOYALIST, party: Party.REGIME });
  }

  // M Opposition (revolution)
  for (let i = 0; i < distribution.opposition; i++) {
    roles.push({ role: Role.OPPOSITION, party: Party.REVOLUTION });
  }

  // Shuffle roles
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }

  // Assign to players
  return playerNames.map((name, index) => ({
    id: `player-${index}`,
    name,
    role: roles[index].role,
    party: roles[index].party,
    isAlive: true,
    hasBeenInvestigated: false,
  }));
}

/**
 * Get allies for the night phase.
 * - 5-6 players: Hidden Lion and single loyalist see each other directly
 * - 7-10 players: Loyalists see each other AND know Hidden Lion; Hidden Lion sees no one
 * - Opposition sees no one
 */
export function getNightPhaseAllies(
  player: Player,
  allPlayers: Player[],
  playerCount: number,
): string[] {
  if (player.party === Party.REVOLUTION) {
    return []; // Opposition sees no allies
  }

  if (playerCount <= 6) {
    // 5-6 players: Hidden Lion and single loyalist see each other directly
    if (player.role === Role.HIDDEN_LION) {
      return allPlayers
        .filter(p => p.role === Role.LOYALIST)
        .map(p => p.name);
    }
    if (player.role === Role.LOYALIST) {
      return allPlayers
        .filter(p => p.role === Role.HIDDEN_LION)
        .map(p => p.name);
    }
  } else {
    // 7-10 players: Loyalists see each other AND know Hidden Lion
    if (player.role === Role.LOYALIST) {
      return allPlayers
        .filter(p => (p.role === Role.LOYALIST && p.id !== player.id) || p.role === Role.HIDDEN_LION)
        .map(p => p.name);
    }
    if (player.role === Role.HIDDEN_LION) {
      // Hidden Lion does NOT know who the loyalists are
      return [];
    }
  }

  return [];
}
