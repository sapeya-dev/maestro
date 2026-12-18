import { useCallback, useState } from 'react';

export interface VirtualRange {
  readonly startIndex: number;
  readonly endIndex: number;
  readonly totalHeight: number;
  readonly offsetTop: number;
  readonly onScroll: (scrollTop: number) => void;
}

/**
 * Lightweight fixed-height windowing hook for large feeds and lists (#42).
 * Keeps DOM size bounded and computes spacer offsets for smooth scroll restoration.
 */
export function useVirtualList(
  itemCount: number,
  itemHeight: number,
  viewportHeight: number,
  overscan = 3,
): VirtualRange {
  const [scrollTop, setScrollTop] = useState(0);

  const onScroll = useCallback((nextTop: number) => {
    setScrollTop(Math.max(0, nextTop));
  }, []);

  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(viewportHeight / itemHeight) + overscan * 2;
  const endIndex = Math.min(itemCount, startIndex + visibleCount);

  return {
    startIndex,
    endIndex,
    totalHeight: itemCount * itemHeight,
    offsetTop: startIndex * itemHeight,
    onScroll,
  };
}
