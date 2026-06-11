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

/** Arabic role names */
export const ROLE_NAMES = {
  opposition: 'معارض للأسد',
  loyalist: 'موالي للأسد',
  hidden_lion: 'الأسد الخفي',
} as const;

/** Arabic party names */
export const PARTY_NAMES = {
  revolution: 'الثورة',
  regime: 'النظام',
} as const;

/** Arabic phase names */
export const PHASE_NAMES = {
  lobby: 'الردهة',
  night: 'مرحلة الليل',
  election_nomination: 'مرحلة الترشيح',
  election_voting: 'مرحلة التصويت',
  legislative_president: 'الجلسة التشريعية - الرئيس',
  legislative_council: 'الجلسة التشريعية - المجلس',
  executive_action: 'الإجراء التنفيذي',
  veto: 'حق النقض',
  game_over: 'انتهت اللعبة',
} as const;

/** Arabic executive power names */
export const POWER_NAMES = {
  none: '',
  investigate: 'التحقق من الولاء',
  special_election: 'انتخابات طارئة',
  policy_peek: 'الاطلاع على الأجندة',
  execution: 'الاعتقال',
} as const;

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

/** Arabic win reason messages */
export const WIN_REASONS = {
  five_green: 'تم إقرار 5 مطالب شعبية — انتصرت الثورة!',
  six_red: 'تم فرض 6 إجراءات قمعية — انتصر النظام!',
  lion_arrested: 'تم اعتقال الأسد الخفي — انتصرت الثورة!',
  lion_elected: 'الأسد الخفي أصبح رئيس المجلس الوطني — انتصر النظام!',
} as const;
