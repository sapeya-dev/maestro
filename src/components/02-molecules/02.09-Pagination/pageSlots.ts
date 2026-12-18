export type PageSlot = number | 'gap-start' | 'gap-end';

/** 1 … 4 5 [6] 7 8 … 20: first and last always, current ± siblings, gaps as ellipses. */
export function pageSlots(count: number, page: number, siblings = 1): PageSlot[] {
  const total = siblings * 2 + 5;
  if (count <= total) return Array.from({ length: count }, (_, i) => i + 1);
  const start = Math.max(2, Math.min(page - siblings, count - siblings * 2 - 2));
  const end = Math.min(count - 1, Math.max(page + siblings, siblings * 2 + 3));
  const mid = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  return [
    1,
    ...(start > 2 ? (['gap-start'] as const) : []),
    ...mid,
    ...(end < count - 1 ? (['gap-end'] as const) : []),
    count,
  ];
}
