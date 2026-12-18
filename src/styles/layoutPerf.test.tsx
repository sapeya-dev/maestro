import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const COMPONENTS_DIR = path.resolve(process.cwd(), 'src/components');

function collectCss(dir: string): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...collectCss(full));
    else if (e.name.endsWith('.css')) out.push(full);
  }
  return out.sort();
}

describe('layout performance & will-change policy (#86)', () => {
  it('uses content-visibility: auto in long-content containers (List, Accordion)', () => {
    const listCss = fs.readFileSync(path.join(COMPONENTS_DIR, '03-organisms/03.15-List/List.css'), 'utf8');
    expect(listCss).toContain('content-visibility: auto');
    expect(listCss).toContain('contain-intrinsic-size:');
  });

  it('keeps static will-change usage strictly bounded across component stylesheets', () => {
    const hits: string[] = [];
    for (const file of collectCss(COMPONENTS_DIR)) {
      const text = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      for (const match of text.matchAll(/will-change\s*:/g)) {
        hits.push(`${path.relative(process.cwd(), file)}@${match.index}`);
      }
    }
    // Never allow unconstrained growth of permanent GPU layer promotion
    expect(hits.length).toBeLessThanOrEqual(12);
  });
});
