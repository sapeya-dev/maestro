import { axe as run } from 'vitest-axe';

/**
 * Runs axe-core with rules jsdom cannot evaluate (colour contrast needs real layout) disabled.
 * Settles any running GSAP timelines first so scans observe a deterministic DOM.
 *
 * jsdom reports navigator.vendor "Apple", so Floating UI gives its hidden focus guards
 * role="button" (its deliberate VoiceOver/Safari workaround). axe flags them as unnamed
 * commands; that is a property of the environment, not of our markup, so the role is lifted
 * for the duration of the scan only.
 */
export const axe = async (el: Element) => {
  window.__motionDone?.();
  const guards = [...el.ownerDocument.querySelectorAll('[data-floating-ui-focus-guard][role="button"]')];
  guards.forEach((g) => g.removeAttribute('role'));
  try {
    return await run(el, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  } finally {
    guards.forEach((g) => g.setAttribute('role', 'button'));
  }
};
