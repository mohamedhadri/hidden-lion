// ============================================
// الأسد الخفي (The Hidden Lion) - Game Types
// ============================================

// --- Enums ---

export enum Role {
  OPPOSITION = 'opposition',     // معارض للأسد
  LOYALIST = 'loyalist',         // موالي للأسد
  HIDDEN_LION = 'hidden_lion',   // الأسد الخفي (بشار)
}

export enum Party {
  REVOLUTION = 'revolution',     // ثورة
  REGIME = 'regime',             // نظام
}

export enum CardType {
  PEOPLES_DEMAND = 'peoples_demand',           // مطلب شعبي (green)
  OPPRESSIVE_MEASURE = 'oppressive_measure',   // إجراء قمعي (red)
}

export enum GamePhase {
  LOBBY = 'lobby',
  NIGHT = 'night',
  ELECTION_NOMINATION = 'election_nomination',
  ELECTION_VOTING = 'election_voting',
  LEGISLATIVE_PRESIDENT = 'legislative_president',
  LEGISLATIVE_COUNCIL = 'legislative_council',
  EXECUTIVE_ACTION = 'executive_action',
  VETO = 'veto',
  GAME_OVER = 'game_over',
}

export enum ExecutivePower {
  NONE = 'none',
  INVESTIGATE = 'investigate',           // التحقق من الولاء
  SPECIAL_ELECTION = 'special_election', // انتخابات طارئة
  POLICY_PEEK = 'policy_peek',           // الاطلاع على الأجندة
  EXECUTION = 'execution',              // الاعتقال
}

export enum GameOverReason {
  FIVE_GREEN = 'five_green',              // 5 مطالب شعبية
  SIX_RED = 'six_red',                    // 6 إجراءات قمعية
  LION_ARRESTED = 'lion_arrested',        // اعتقال الأسد الخفي
  LION_ELECTED = 'lion_elected',          // الأسد أصبح رئيس المجلس
}

// --- Player ---

export interface Player {
  id: string;
  name: string;
  role: Role;
  party: Party;
  isAlive: boolean;
  hasBeenInvestigated: boolean;
}

// --- Game State (Full - only on host/engine) ---

export interface FullGameState {
  phase: GamePhase;
  players: Player[];
  drawPile: CardType[];
  discardPile: CardType[];
  greenEnacted: number;        // مطالب شعبية enacted (0-5)
  redEnacted: number;          // إجراءات قمعية enacted (0-6)
  electionTracker: number;     // 0-3, resets on successful election
  presidentIndex: number;      // Index in players array
  councilCandidateId: string | null;
  prevPresidentId: string | null;
  prevCouncilId: string | null;
  votes: Record<string, 'approve' | 'disapprove'>;
  presidentCards: CardType[];  // Cards the president drew (during legislative)
  councilCards: CardType[];    // Cards passed to council
  vetoUnlocked: boolean;
  specialElectionPresidentIndex: number | null; // Track where to resume rotation
  winner: 'revolution' | 'regime' | null;
  winReason: GameOverReason | null;
  currentExecutivePower: ExecutivePower;
  playerCount: number;
}

// --- Public State (sent to all players) ---

export interface PublicGameState {
  phase: GamePhase;
  players: PublicPlayer[];
  greenEnacted: number;
  redEnacted: number;
  electionTracker: number;
  presidentId: string;
  councilCandidateId: string | null;
  prevPresidentId: string | null;
  prevCouncilId: string | null;
  vetoUnlocked: boolean;
  winner: 'revolution' | 'regime' | null;
  winReason: GameOverReason | null;
  currentExecutivePower: ExecutivePower;
  drawPileCount: number;
  votes: Record<string, 'approve' | 'disapprove'> | null; // null until revealed
  playerCount: number;
}

export interface PublicPlayer {
  id: string;
  name: string;
  isAlive: boolean;
}

// --- Private State (sent to individual player) ---

export interface PlayerPrivateState {
  role: Role;
  party: Party;
  allies: string[];       // Names of allies (for regime loyalists during night)
}

// --- Role Distribution Table ---

export const ROLE_DISTRIBUTION: Record<number, { opposition: number; loyalists: number }> = {
  5:  { opposition: 3, loyalists: 1 },
  6:  { opposition: 4, loyalists: 1 },
  7:  { opposition: 4, loyalists: 2 },
  8:  { opposition: 5, loyalists: 2 },
  9:  { opposition: 5, loyalists: 3 },
  10: { opposition: 6, loyalists: 3 },
};

// --- Executive Power Grid ---
// Maps [playerCountRange][redEnactedIndex] to power

export function getExecutivePower(playerCount: number, redEnacted: number): ExecutivePower {
  if (playerCount <= 6) {
    // 5-6 players
    switch (redEnacted) {
      case 1: return ExecutivePower.NONE;
      case 2: return ExecutivePower.NONE;
      case 3: return ExecutivePower.POLICY_PEEK;
      case 4: return ExecutivePower.EXECUTION;
      case 5: return ExecutivePower.EXECUTION; // + veto unlocked
      default: return ExecutivePower.NONE;
    }
  } else if (playerCount <= 8) {
    // 7-8 players
    switch (redEnacted) {
      case 1: return ExecutivePower.NONE;
      case 2: return ExecutivePower.INVESTIGATE;
      case 3: return ExecutivePower.SPECIAL_ELECTION;
      case 4: return ExecutivePower.EXECUTION;
      case 5: return ExecutivePower.EXECUTION; // + veto unlocked
      default: return ExecutivePower.NONE;
    }
  } else {
    // 9-10 players
    switch (redEnacted) {
      case 1: return ExecutivePower.INVESTIGATE;
      case 2: return ExecutivePower.INVESTIGATE;
      case 3: return ExecutivePower.SPECIAL_ELECTION;
      case 4: return ExecutivePower.EXECUTION;
      case 5: return ExecutivePower.EXECUTION; // + veto unlocked
      default: return ExecutivePower.NONE;
    }
  }
}
