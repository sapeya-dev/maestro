/**
 * True when the element is laid out right-to-left, so horizontal arrow keys can be
 * mirrored to follow the visual direction (#119). Reads the computed style, which
 * covers dir set on any ancestor, the document or by MaestroProvider.
 */
export function isRtl(element: Element | null | undefined): boolean {
  if (!element || typeof getComputedStyle !== 'function') return false;
  return getComputedStyle(element).direction === 'rtl';
}
