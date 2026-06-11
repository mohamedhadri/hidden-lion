import { Role, Party, CardType } from '@/engine/types';

/**
 * Maps roles, parties, and card types to their image asset paths.
 * Assets live under /public/assets/ — paths match the v2 prototype.
 */

const ROLE_IMAGES: Record<Role, string> = {
  [Role.HIDDEN_LION]: '/assets/hidden-lion.webp',
  [Role.LOYALIST]: '/assets/loyalist.webp',
  [Role.OPPOSITION]: '/assets/opposition.webp',
};

export function getRoleImage(role: Role): string {
  return ROLE_IMAGES[role];
}

export function getRoleImageForPlayer(role: Role): string {
  return ROLE_IMAGES[role];
}

export function getPartyEmblem(party: Party): string {
  return party === Party.REVOLUTION
    ? '/assets/revolution-dove.webp'
    : '/assets/regime-skull.webp';
}

export function getCardFace(card: CardType): string {
  return card === CardType.PEOPLES_DEMAND
    ? '/assets/card-thawra.webp'
    : '/assets/card-nizam.webp';
}

export function getBallotFace(vote: 'approve' | 'disapprove'): string {
  return vote === 'approve'
    ? '/assets/ballot-yes.webp'
    : '/assets/ballot-no.webp';
}

export function getAffiliationFace(party: Party): string {
  return party === Party.REVOLUTION
    ? '/assets/affil-thawra.webp'
    : '/assets/affil-nizam.webp';
}

export function getRoleEmoji(role: Role): string {
  switch (role) {
    case Role.HIDDEN_LION: return '🦁';
    case Role.LOYALIST: return '🐺';
    case Role.OPPOSITION: return '🕊️';
  }
}

export function getPartyColorClass(party: Party): string {
  return party === Party.REVOLUTION
    ? 'text-revolution-accent'
    : 'text-regime-accent';
}

export function getPartyBgClass(party: Party): string {
  return party === Party.REVOLUTION
    ? 'bg-revolution-primary/20 border-revolution-primary'
    : 'bg-regime-primary/20 border-regime-primary';
}
