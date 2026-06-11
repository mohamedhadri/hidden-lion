// ============================================
// Game Constants
// ============================================

/** Minimum players to start a game */
export const MIN_PLAYERS = 5;

/** Maximum players in a game */
export const MAX_PLAYERS = 10;

/** Green cards needed to win (Revolution) */
export const GREEN_WIN_COUNT = 5;

/** Red cards needed to win (Regime) */
export const RED_WIN_COUNT = 6;

/** Total green cards in deck */
export const TOTAL_GREEN_CARDS = 6;

/** Total red cards in deck */
export const TOTAL_RED_CARDS = 11;

/** Cards president draws per legislative session */
export const PRESIDENT_DRAW_COUNT = 3;

/** Election failures before chaos */
export const CHAOS_THRESHOLD = 3;

/** Red cards needed before Hidden Lion can win via election */
export const LION_ELECTION_THRESHOLD = 3;

/** Red cards needed to unlock veto power */
export const VETO_UNLOCK_THRESHOLD = 5;

// Display names for roles/parties/phases/powers/win-reasons live in the
// locale dictionaries: src/i18n/dictionaries/{ar,en}.ts under `game.*`.

/** Timer urgency threshold in seconds */
export const TIMER_URGENCY_THRESHOLD = 10;

/** Delay before a bot performs a non-vote action (ms) — keeps play readable */
export const BOT_ACTION_DELAY_MS = 900;

/** Delay before each bot vote (ms) */
export const BOT_VOTE_DELAY_MS = 250;

/** Standardized animation durations (ms) */
export const ANIMATION_DURATIONS = {
  cardFlip: 500,
  voteReveal: 400,
  phaseTransition: 600,
  policyEnacted: 800,
} as const;

/** Night phase step timings (ms) */
export const NIGHT_PHASE_TIMINGS = {
  darkToReveal: 2000,
  revealToAllies: 5000,
  alliesToReady: 9000,
} as const;

