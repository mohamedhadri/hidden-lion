/**
 * Thematic Arabic names for bot players in local mode.
 * Bot seats get a " 🤖" suffix at creation so every existing component
 * (pass screen, player circle, game over) shows bot identity without
 * extra plumbing.
 */
export const BOT_NAMES = [
  'أبو ليلى',
  'أم خالد',
  'وضّاح',
  'سُهى',
  'مازن',
  'رولا',
  'باسل',
  'هالة',
  'نذير',
  'فدوى',
  'غسّان',
  'جميلة',
] as const;

export const BOT_SUFFIX = ' 🤖';

/** Pick bot names that don't collide with the human names. */
export function pickBotNames(count: number, humanNames: string[]): string[] {
  const taken = new Set(humanNames.map((n) => n.trim()));
  return BOT_NAMES.filter((n) => !taken.has(n))
    .slice(0, count)
    .map((n) => n + BOT_SUFFIX);
}
