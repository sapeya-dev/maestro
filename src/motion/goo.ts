import { ensureMotion, isReduced, px, sec } from './register';

/**
 * Goo (metaball) primitive. One SVG filter per blur size, injected once into the document:
 *   feGaussianBlur (σ = --goo-blur) → feColorMatrix (alpha × 18 − 7: hard threshold, so blobs that
 *   touch merge with a liquid neck and edges stay crisp, never a gradient) → feComposite atop the
 *   SourceGraphic (inside the blob the original pixels are kept untouched).
 *
 * Rules (documented restrictions):
 * - Only shapes go in a goo layer (`.m-goo-layer`). Text and icons live outside it: the threshold
 *   eats thin strokes. Same-coloured blobs only (the neck takes the blurred colour).
 * - Applied only while a transition runs (`data-goo="on"` on the layer), so idle pages pay nothing.
 * - Intensity follows data-motion: expressive = full, subtle (default) = half blur / smaller ghost.
 * - Off under prefers-reduced-motion, data-reduced-motion="true", data-motion="none" (isReduced)
 *   and `data-goo="off"` on the element or an ancestor (opt-out).
 * - Same-document SVG filter referenced by url(#id): supported by Chrome, Firefox and Safari on
 *   HTML elements. The <svg> is 0×0 and not display:none (WebKit drops filters from hidden SVGs);
 *   the filter region is enlarged so blobs near the layer edge are not clipped.
 * - Works inside one layer only: blobs in different stacking contexts / portals cannot merge
 *   (this is why Menu submenus and Toasts do not use it).
 */
const NS = 'http://www.w3.org/2000/svg';

export function gooFilter(blur: number): string {
  const sd = Math.max(1, Math.round(blur));
  const id = `m-goo-${sd}`;
  if (typeof document === 'undefined' || document.getElementById(id)) return id;
  let host = document.getElementById('m-goo-defs') as SVGSVGElement | null;
  if (!host) {
    host = document.createElementNS(NS, 'svg');
    host.id = 'm-goo-defs';
    host.setAttribute('aria-hidden', 'true');
    host.setAttribute('width', '0');
    host.setAttribute('height', '0');
    host.style.cssText = 'position:absolute;inline-size:0;block-size:0;overflow:hidden;pointer-events:none';
    document.body.append(host);
  }
  const f = document.createElementNS(NS, 'filter');
  f.id = id;
  for (const [k, v] of Object.entries({
    x: '-50%',
    y: '-50%',
    width: '200%',
    height: '200%',
    'color-interpolation-filters': 'sRGB',
  }))
    f.setAttribute(k, v);
  const blurEl = document.createElementNS(NS, 'feGaussianBlur');
  blurEl.setAttribute('in', 'SourceGraphic');
  blurEl.setAttribute('stdDeviation', String(sd));
  blurEl.setAttribute('result', 'blur');
  const matrix = document.createElementNS(NS, 'feColorMatrix');
  matrix.setAttribute('in', 'blur');
  matrix.setAttribute('mode', 'matrix');
  matrix.setAttribute('values', '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7');
  matrix.setAttribute('result', 'goo');
  const comp = document.createElementNS(NS, 'feComposite');
  comp.setAttribute('in', 'SourceGraphic');
  comp.setAttribute('in2', 'goo');
  comp.setAttribute('operator', 'atop');
  f.append(blurEl, matrix, comp);
  host.append(f);
  return id;
}

/** Goo allowed on this element (motion level, reduced motion, opt-out). */
export function gooEnabled(el: Element | null | undefined): el is HTMLElement {
  if (!el || typeof window === 'undefined') return false;
  if (isReduced(el)) return false;
  return !el.closest('[data-goo="off"]');
}

/**
 * Intensity by motion level (M20): `expressive` = full blur and stretch; the default `subtle` uses
 * half the blur and a shorter, smaller ghost, so frequent controls only get a hint of liquid.
 */
export function gooIntensity(el: Element): number {
  return el.closest('[data-motion]')?.getAttribute('data-motion') === 'expressive' ? 1 : 0.5;
}

/** Turns the filter on for a layer (blur from its --goo-blur token). Returns the "off" switch. */
export function gooOn(layer: HTMLElement): () => void {
  const id = gooFilter((px('--goo-blur', layer) || 6) * gooIntensity(layer));
  layer.style.setProperty('--goo-filter', `url(#${id})`);
  layer.dataset.goo = 'on';
  return () => {
    delete layer.dataset.goo;
  };
}

interface TrailOptions {
  /** Where the blob was (layer-relative px). */
  from: { x: number; y: number; w: number; h: number };
  /** Element to copy for the ghost (same look as the moving blob). */
  blob: HTMLElement;
  duration?: number;
}

/**
 * Leaves a ghost of `blob` at its old place and lets it shrink while the real one moves away: in a
 * goo layer the two stay joined by a liquid neck that stretches and snaps (the "stretch & merge").
 */
export function gooTrail(layer: HTMLElement, { from, blob, duration }: TrailOptions) {
  if (!gooEnabled(layer)) return;
  const gsap = ensureMotion();
  const ghost = blob.cloneNode(false) as HTMLElement;
  ghost.removeAttribute('id');
  ghost.classList.add('m-goo-ghost');
  ghost.style.cssText += `;position:absolute;inset:auto;left:${from.x}px;top:${from.y}px;inline-size:${from.w}px;block-size:${from.h}px;translate:none;transition:none;margin:0`;
  layer.append(ghost);
  const off = gooOn(layer);
  const full = gooIntensity(layer) === 1;
  const d = duration ?? sec('--dur-expand-fluid', layer) * (full ? 1.25 : 1);
  gsap.to(ghost, {
    scale: full ? 0.15 : 0.5,
    duration: d,
    ease: 'm-fluid',
    onComplete: () => {
      ghost.remove();
      if (!layer.querySelector('.m-goo-ghost')) off();
    },
  });
}
