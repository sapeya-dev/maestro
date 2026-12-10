import { axe as run } from 'vitest-axe';

/** axe with the rules jsdom cannot judge (colour contrast needs real layout) turned off. */
export const axe = (el: Element) => run(el, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
