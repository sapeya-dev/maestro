/**
 * motion/register.ts — the ONLY place GSAP plugins are registered (GUIDELINES B3.2).
 *
 * SSR safe (B3.3-9, B7): importing this module touches no window, document or gsap.* call.
 * `ensureMotion()` registers plugins and eases lazily and is only called from effects.
 */
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { CustomEase } from 'gsap/CustomEase';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Flip } from 'gsap/Flip';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';

let ready = false;

/** Flip (shared-element moves: Tabs indicator, SearchField). Call ensureMotion() first. */
export { Flip };

declare global {
  interface Window {
    /** Test hook (B3.3-10): jump every running timeline to its end state. */
    __motionDone?: () => void;
    /** Test hook: step GSAP globalTimeline forward by `deltaMs` milliseconds. */
    __motionAdvance?: (deltaMs: number) => void;
  }
}

export function ensureMotion(): typeof gsap {
  if (ready || typeof window === 'undefined') return gsap;
  ready = true;
  gsap.registerPlugin(useGSAP, CustomEase, DrawSVGPlugin, MorphSVGPlugin, Flip);
  CustomEase.create('m-out', '0.16,1,0.3,1');
  CustomEase.create('m-in', '0.7,0,0.84,0');
  CustomEase.create('m-in-out', '0.65,0,0.35,1');
  CustomEase.create('m-hero', '0.32,0.72,0,1');
  // Expand / collapse (t230u): = --ease-expand / --ease-collapse (Sidebar) and --ease-fluid (gooey, notch).
  CustomEase.create('m-expand', '0.65,0,0.35,1');
  CustomEase.create('m-fluid', '0.45,0,0.25,1');
  CustomEase.create('m-collapse-content', '0.7,0,0.84,0');
  gsap.defaults({ overwrite: 'auto', ease: 'm-out' });
  const allowTestHooks =
    import.meta.env?.MODE !== 'production' ||
    (typeof window !== 'undefined' && window.location.search.includes('motionTest=1'));
  if (allowTestHooks) {
    window.__motionDone = () => {
      gsap.globalTimeline.getChildren(true, true, true).forEach((t) => {
        t.progress(1);
      });
    };
    window.__motionAdvance = (deltaMs: number) => {
      gsap.globalTimeline.time(gsap.globalTimeline.time() + deltaMs / 1000);
    };
  }
  return gsap;
}

/** Bridge: CSS tokens are the single source of truth for time (B3.2). Returns seconds. */
export function sec(token: string, el?: Element | null): number {
  if (typeof window === 'undefined') return 0;
  const raw = getComputedStyle(el ?? document.documentElement)
    .getPropertyValue(token)
    .trim();
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return 0;
  return raw.endsWith('ms') ? n / 1000 : n;
}

/** Same token, in milliseconds (timers). */
export const ms = (token: string, el?: Element | null) => Math.round(sec(token, el) * 1000);

/** Reads a unitless numeric token such as --pop-scale. */
export function num(token: string, el?: Element | null): number {
  if (typeof window === 'undefined') return 0;
  return parseFloat(getComputedStyle(el ?? document.documentElement).getPropertyValue(token)) || 0;
}

/** Length token in px (for GSAP x/y values). */
export function px(token: string, el?: Element | null): number {
  if (typeof window === 'undefined') return 0;
  const target = el ?? document.documentElement;
  const raw = getComputedStyle(target).getPropertyValue(token).trim();
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return 0;
  if (raw.endsWith('rem')) return n * parseFloat(getComputedStyle(document.documentElement).fontSize);
  if (raw.endsWith('em')) return n * parseFloat(getComputedStyle(target).fontSize);
  return n;
}

export const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';
export const FULL_QUERY = '(prefers-reduced-motion: no-preference)';

/**
 * Reduced motion for an element: the OS setting, an app-level switch
 * (data-reduced-motion="true") or data-motion="none" on the element or an ancestor.
 */
export function isReduced(el?: Element | null): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia?.(REDUCE_QUERY).matches) return true;
  if (!el) return document.documentElement.dataset.reducedMotion === 'true';
  return Boolean(el.closest('[data-reduced-motion="true"], [data-motion="none"]'));
}

export type LazyGsapPlugin = 'Draggable' | 'InertiaPlugin' | 'SplitText';

const pluginCache = new Map<LazyGsapPlugin, Promise<unknown>>();

/**
 * Lazily loads optional heavy GSAP plugins (e.g. Draggable for Sheet/Reorder) on first use
 * and registers them with GSAP once, keeping initial entry chunks lean (#29).
 */
export function loadGsapPlugin(name: LazyGsapPlugin): Promise<unknown> {
  const existing = pluginCache.get(name);
  if (existing) return existing;

  const loader = (async () => {
    ensureMotion();
    if (name === 'Draggable') {
      const mod = await import('gsap/Draggable');
      gsap.registerPlugin(mod.Draggable);
      return mod.Draggable;
    }
    if (name === 'InertiaPlugin') {
      const mod = await import('gsap/InertiaPlugin');
      gsap.registerPlugin(mod.InertiaPlugin);
      return mod.InertiaPlugin;
    }
    const mod = await import('gsap/SplitText');
    gsap.registerPlugin(mod.SplitText);
    return mod.SplitText;
  })();

  pluginCache.set(name, loader);
  return loader;
}

export { gsap, useGSAP };
