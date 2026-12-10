import { axe as run } from 'vitest-axe';

/**
 * axe with the rules jsdom cannot judge (colour contrast needs real layout) turned off.
 * jsdom reports navigator.vendor "Apple", so Floating UI gives its hidden focus guards
 * role="button" (its deliberate VoiceOver/Safari workaround). axe flags them as unnamed
 * commands; that is a property of the environment, not of our markup, so the role is lifted
 * for the duration of the scan only.
 */
export const axe = async (el: Element) => {
  const guards = [...el.ownerDocument.querySelectorAll('[data-floating-ui-focus-guard][role="button"]')];
  guards.forEach((g) => g.removeAttribute('role'));
  try {
    return await run(el, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  } finally {
    guards.forEach((g) => g.setAttribute('role', 'button'));
  }
};
