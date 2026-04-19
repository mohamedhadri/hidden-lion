import { Role, Party } from '@/engine/types';

/**
 * Maps roles and parties to their image asset paths.
 * Images are extracted from the original PDF game assets.
 */

/** Available character portrait variants per role */
const ROLE_IMAGES: Record<Role, string[]> = {
  [Role.HIDDEN_LION]: ['/images/characters/hidden-lion.png'],
  [Role.LOYALIST]: [
    '/images/characters/loyalist-1.png',
  ],
  [Role.OPPOSITION]: [
    '/images/characters/opposition-1.png',
    '/images/characters/opposition-2.png',
  ],
};

/** Get the character portrait image for a role (picks a random variant) */
export function getRoleImage(role: Role, variantIndex?: number): string {
  const variants = ROLE_IMAGES[role];
  if (variantIndex !== undefined) {
    return variants[variantIndex % variants.length];
  }
  return variants[0];
}

/** Get a specific variant for a player (deterministic based on player index) */
export function getRoleImageForPlayer(role: Role, playerIndex: number): string {
  const variants = ROLE_IMAGES[role];
  return variants[playerIndex % variants.length];
}

/** Get the party emblem image */
export function getPartyEmblem(party: Party): string {
  switch (party) {
    case Party.REVOLUTION:
      return '/images/emblems/revolution-dove.png';
    case Party.REGIME:
      return '/images/emblems/regime-skull.png';
  }
}

/** Get a fallback emoji if image fails to load */
export function getRoleEmoji(role: Role): string {
  switch (role) {
    case Role.HIDDEN_LION: return '🐷';
    case Role.LOYALIST: return '🐺';
    case Role.OPPOSITION: return '🕊️';
  }
}

/** Get party color class */
export function getPartyColorClass(party: Party): string {
  return party === Party.REVOLUTION
    ? 'text-revolution-accent'
    : 'text-regime-accent';
}

/** Get party background class */
export function getPartyBgClass(party: Party): string {
  return party === Party.REVOLUTION
    ? 'bg-revolution-primary/20 border-revolution-primary'
    : 'bg-regime-primary/20 border-regime-primary';
}
