/**
 * Tiny template interpolation for dictionary strings: fmt('Hi {name}', { name }).
 * Dictionaries must stay JSON-serializable (they cross the RSC boundary into
 * the client provider), so templates are plain strings, not functions.
 */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? ''));
}
