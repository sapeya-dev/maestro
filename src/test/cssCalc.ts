import tokensCss from '../styles/tokens.css?raw';

/**
 * Tiny CSS length evaluator for tests (jsdom does not resolve var() or calc()). Handles
 * var(--x[, fallback]), calc(), max(), min(), + − * / and px / rem / unitless numbers; rem = 16px.
 * Token values come from styles/tokens.css, so the test checks the real numbers.
 */
const tokens = new Map<string, string>();
for (const m of tokensCss.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g))
  if (!tokens.has(m[1])) tokens.set(m[1], m[2].trim());

function resolve(expr: string, extra: Record<string, string>): string {
  let out = expr;
  for (let i = 0; i < 50 && out.includes('var('); i++) {
    out = out.replace(
      /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/g,
      (_, name: string, fb?: string) => extra[name] ?? tokens.get(name) ?? fb ?? 'NaN',
    );
  }
  return out;
}

export function cssPx(expr: string, extra: Record<string, string> = {}): number {
  const src = resolve(expr, extra);
  let i = 0;
  const ws = () => {
    while (src[i] === ' ') i++;
  };
  const num = (): number => {
    ws();
    const m = /^-?\d*\.?\d+(px|rem)?/.exec(src.slice(i));
    if (!m) throw new Error(`cssPx: cannot parse "${src.slice(i)}" in "${expr}"`);
    i += m[0].length;
    return parseFloat(m[0]) * (m[1] === 'rem' ? 16 : 1);
  };
  const call = (name: string): number => {
    const args: number[] = [];
    do {
      i++;
      args.push(sum());
      ws();
    } while (src[i] === ',');
    i++; // )
    return name === 'max' ? Math.max(...args) : name === 'min' ? Math.min(...args) : args[0];
  };
  const atom = (): number => {
    ws();
    const m = /^(calc|max|min)\(/.exec(src.slice(i));
    if (m) {
      i += m[1].length;
      return call(m[1]);
    }
    if (src[i] === '(') {
      i++;
      const v = sum();
      ws();
      i++;
      return v;
    }
    return num();
  };
  const prod = (): number => {
    let v = atom();
    for (ws(); src[i] === '*' || src[i] === '/'; ws()) {
      const op = src[i++];
      const r = atom();
      v = op === '*' ? v * r : v / r;
    }
    return v;
  };
  function sum(): number {
    let v = prod();
    for (ws(); (src[i] === '+' || src[i] === '-' || src[i] === '−') && src[i + 1] === ' '; ws()) {
      const op = src[i++];
      const r = prod();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  const v = sum();
  if (Number.isNaN(v)) throw new Error(`cssPx: unresolved value in "${expr}"`);
  return v;
}
