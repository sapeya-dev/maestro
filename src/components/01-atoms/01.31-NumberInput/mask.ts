/**
 * Built-in mask patterns:
 * - `#` matches a digit (0-9)
 * - `A` matches a letter (A-Z, a-z)
 * - `*` matches an alphanumeric character
 * Any other character is treated as a literal separator.
 */
export const MASK_PATTERNS = {
  phoneEs: '### ### ###',
  phoneUs: '(###) ###-####',
  postalEs: '#####',
  postalUs: '#####-####',
  ibanEs: 'AA## #### #### #### #### ####',
} as const;

export type MaskPreset = keyof typeof MASK_PATTERNS;

function matchesToken(token: string, char: string): boolean {
  if (token === '#') return /^[0-9]$/.test(char);
  if (token === 'A') return /^[A-Za-z]$/.test(char);
  if (token === '*') return /^[A-Za-z0-9]$/.test(char);
  return false;
}

function isToken(char: string): boolean {
  return char === '#' || char === 'A' || char === '*';
}

/**
 * Applies a character mask to any input string (typed or pasted) without blocking paste.
 * Strips non-matching characters and inserts literal separators automatically.
 */
export function maskValue(raw: string, pattern: string): string {
  let result = '';
  let rawIndex = 0;

  for (let p = 0; p < pattern.length && rawIndex < raw.length; p += 1) {
    const token = pattern[p];
    if (!isToken(token)) {
      result += token;
      if (raw[rawIndex] === token) rawIndex += 1;
      continue;
    }
    while (rawIndex < raw.length && !matchesToken(token, raw[rawIndex])) {
      rawIndex += 1;
    }
    if (rawIndex >= raw.length) break;
    result += token === 'A' ? raw[rawIndex].toUpperCase() : raw[rawIndex];
    rawIndex += 1;
  }

  return result;
}
