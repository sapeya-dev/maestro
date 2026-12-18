import { fold } from '../../../utils/text';

/** Subsequence match. `null` when a character is missing. Ranges cover each run. */
export function fuzzy(text: string, query: string): { ranges: [number, number][] } | null {
  const needle = fold(query.trim());
  if (!needle) return { ranges: [] };
  const map: number[] = [];
  let folded = '';
  for (let i = 0; i < text.length; i += 1) {
    const piece = fold(text[i] ?? '');
    for (let k = 0; k < piece.length; k += 1) map.push(i);
    folded += piece;
  }
  const hits: number[] = [];
  let from = 0;
  for (const char of needle) {
    const at = folded.indexOf(char, from);
    if (at < 0) return null;
    hits.push(map[at] ?? at);
    from = at + 1;
  }
  const ranges: [number, number][] = [];
  let start = hits[0] ?? 0;
  let prev = start;
  for (const index of hits.slice(1)) {
    if (index === prev + 1) {
      prev = index;
      continue;
    }
    ranges.push([start, prev + 1]);
    start = prev = index;
  }
  ranges.push([start, prev + 1]);
  return { ranges };
}
