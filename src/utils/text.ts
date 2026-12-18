/** Lowercase and strip accents so "espana" finds "España". */
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

/** Index ranges of `query` inside `text` (accent- and case-insensitive), for highlighting. */
export function matchRanges(text: string, query: string): [number, number][] {
  const q = fold(query.trim());
  if (!q) return [];
  // Folding can change length (combining marks removed): map folded index → original index.
  const map: number[] = [];
  let folded = '';
  for (let i = 0; i < text.length; i++) {
    const f = fold(text[i]);
    for (let k = 0; k < f.length; k++) map.push(i);
    folded += f;
  }
  const ranges: [number, number][] = [];
  let at = folded.indexOf(q);
  while (at !== -1) {
    const start = map[at];
    const end = map[at + q.length - 1] + 1;
    ranges.push([start, end]);
    at = folded.indexOf(q, at + q.length);
  }
  return ranges;
}
