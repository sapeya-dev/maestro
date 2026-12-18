import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const COMPONENTS_DIR = path.resolve(process.cwd(), 'src/components');

function collectCssFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectCssFiles(full));
    } else if (entry.name.endsWith('.css')) {
      out.push(full);
    }
  }
  return out.sort();
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

describe('tokens-only styling enforcement (#68)', () => {
  const files = collectCssFiles(COMPONENTS_DIR);

  it('finds component stylesheets to audit', () => {
    expect(files.length).toBeGreaterThan(30);
  });

  it('bans raw colours, cubic-bezier, raw durations (> 1ms), global z-index numbers and raw shadows', () => {
    const violations: string[] = [];

    const rawColor = /(?:#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\s*\()/;
    const rawBezier = /\bcubic-bezier\s*\(/;
    const rawDuration = /(?<![\w-])(\d+(?:\.\d+)?)(m?s)\b/g;
    const rawZIndex = /\bz-index\s*:\s*(-?\d+)\b/g;
    const boxShadowProp = /\bbox-shadow\s*:\s*([^;]+)/;

    for (const file of files) {
      const rel = path.relative(process.cwd(), file);
      const lines = stripComments(fs.readFileSync(file, 'utf8')).split('\n');

      lines.forEach((line, idx) => {
        const lineNo = idx + 1;

        if (rawColor.test(line)) {
          violations.push(`${rel}:${lineNo} raw colour: ${line.trim()}`);
        }
        if (rawBezier.test(line)) {
          violations.push(`${rel}:${lineNo} raw cubic-bezier: ${line.trim()}`);
        }

        for (const match of line.matchAll(rawDuration)) {
          const val = Number.parseFloat(match[1]);
          const unit = match[2];
          const isAllowed = val === 0 || (unit === 'ms' && val === 1);
          if (!isAllowed) {
            violations.push(`${rel}:${lineNo} raw duration (${match[0]}): ${line.trim()}`);
          }
        }

        for (const match of line.matchAll(rawZIndex)) {
          const z = Number.parseInt(match[1], 10);
          if (z < -2 || z > 3) {
            violations.push(`${rel}:${lineNo} global raw z-index (${z}): ${line.trim()}`);
          }
        }

        const shadowMatch = boxShadowProp.exec(line);
        if (shadowMatch) {
          const val = shadowMatch[1].trim();
          const allowed =
            val === 'none' || val.startsWith('var(--shadow-') || val.startsWith('inset ') || val.startsWith('0 0 0 ');
          if (!allowed) {
            violations.push(`${rel}:${lineNo} forbidden box-shadow: ${line.trim()}`);
          }
        }
      });
    }

    expect(violations).toEqual([]);
  });
});
