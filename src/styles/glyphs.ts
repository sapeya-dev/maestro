/** Lista de glyphs disponibles. Debe coincidir con src/styles/glyphs.css */
export const glyphs = [
  'check',
  'minus',
  'plus',
  'close',
  'chevron-down',
  'chevron-up',
  'chevron-left',
  'chevron-right',
  'arrow-right',
  'search',
  'info',
  'warning',
  'eye',
  'eye-off',
  'copy',
  'external',
] as const;

export type Glyph = (typeof glyphs)[number];

/** Devuelve la referencia CSS lista para usar como valor de mask-image. */
export const glyphVar = (name: Glyph): string => `var(--glyph-${name})`;
