/**
 * Lee un token de tiempo definido en index.css (p. ej. --delay-spinner: 300ms)
 * y lo devuelve en milisegundos. Así CSS y JS comparten una única fuente de verdad.
 */
export function cssTime(name: string, fallbackMs: number): number {
  if (typeof document === 'undefined') return fallbackMs;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const value = parseFloat(raw);
  if (Number.isNaN(value)) return fallbackMs;
  if (raw.endsWith('ms')) return value;
  if (raw.endsWith('s')) return value * 1000;
  return fallbackMs;
}
