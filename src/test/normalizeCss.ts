/**
 * Collapses whitespace, strips comments, and normalizes attribute selector quotes
 * so CSS contract tests verify rules independently of Prettier formatting.
 */
export function normalizeCss(raw: string): string {
  return raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/=\s*'([^']*)'/g, '="$1"')
    .replace(/\s+/g, ' ')
    .trim();
}
