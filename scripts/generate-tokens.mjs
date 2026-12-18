import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCES = [path.join(ROOT, 'src/styles/palette.css'), path.join(ROOT, 'src/styles/tokens.css')];
const OUT_TS = path.join(ROOT, 'src/styles/tokens.generated.ts');
const OUT_JSON = path.join(ROOT, 'src/styles/tokens.dtcg.json');

function extractTokens() {
  const tokens = new Map();
  for (const file of SOURCES) {
    const css = fs.readFileSync(file, 'utf8');
    // Only capture base declarations before @media overrides
    const main = css.split('@media')[0] ?? css;
    for (const m of main.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
      tokens.set(m[1], m[2].trim());
    }
  }
  return new Map([...tokens.entries()].sort(([a], [b]) => a.localeCompare(b)));
}

function inferType(name, value) {
  if (name.startsWith('--dur-') || /^\d+(?:\.\d+)?m?s$/.test(value)) return 'duration';
  if (name.startsWith('--ease-') || value.startsWith('cubic-bezier')) return 'cubicBezier';
  if (name.startsWith('--z-')) return 'number';
  if (
    name.startsWith('--space-') ||
    name.startsWith('--radius-') ||
    name.startsWith('--measure-') ||
    name.startsWith('--fs-')
  )
    return 'dimension';
  if (
    value.startsWith('#') ||
    value.startsWith('light-dark(') ||
    value.startsWith('rgb(') ||
    value.startsWith('color-mix(')
  )
    return 'color';
  return 'other';
}

function buildOutputs() {
  const tokens = extractTokens();
  const names = [...tokens.keys()];

  const tsLines = [
    '// AUTO-GENERATED from src/styles/palette.css and src/styles/tokens.css — DO NOT EDIT BY HAND.',
    '// Run `pnpm tokens:gen` after updating CSS tokens.',
    '',
    'export const MAESTRO_TOKENS = [',
    ...names.map((n) => `  '${n}',`),
    '] as const;',
    '',
    'export type MaestroTokenName = (typeof MAESTRO_TOKENS)[number];',
    '',
    '/** Returns a typed CSS `var(--token)` reference for any public Maestro token. */',
    'export function tokenVar(name: MaestroTokenName): `var(${MaestroTokenName})` {',
    '  return `var(${name})`;',
    '}',
    '',
  ];

  const dtcg = {
    $description: 'AUTO-GENERATED W3C DTCG token export from Maestro palette.css and tokens.css. Do not edit by hand.',
  };
  for (const [name, value] of tokens.entries()) {
    const key = name.slice(2);
    dtcg[key] = { $type: inferType(name, value), $value: value };
  }

  return {
    ts: tsLines.join('\n'),
    json: `${JSON.stringify(dtcg, null, 2)}\n`,
    count: names.length,
  };
}

const checkOnly = process.argv.includes('--check');
const { ts, json, count } = buildOutputs();

if (checkOnly) {
  const currentTs = fs.existsSync(OUT_TS) ? fs.readFileSync(OUT_TS, 'utf8') : '';
  const currentJson = fs.existsSync(OUT_JSON) ? fs.readFileSync(OUT_JSON, 'utf8') : '';
  if (currentTs !== ts || currentJson !== json) {
    console.error('FAIL: Generated token files are out of sync. Run `pnpm tokens:gen`.');
    process.exit(1);
  }
  console.log(`PASS: ${count} generated tokens are up to date.`);
} else {
  fs.writeFileSync(OUT_TS, ts);
  fs.writeFileSync(OUT_JSON, json);
  console.log(`Generated ${count} tokens -> tokens.generated.ts & tokens.dtcg.json`);
}
