import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST = path.resolve(process.cwd(), 'dist');
const PKG = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));

const BUDGETS = [
  { file: 'maestro.js', maxGzipKb: 85 },
  { file: 'maestro.css', maxGzipKb: 40 },
];

let failed = false;

if (!Array.isArray(PKG.sideEffects) || !PKG.sideEffects.includes('**/*.css')) {
  console.error('FAIL: package.json must declare "sideEffects": ["**/*.css"] for tree-shaking.');
  failed = true;
}

for (const { file, maxGzipKb } of BUDGETS) {
  const full = path.join(DIST, file);
  if (!fs.existsSync(full)) {
    console.error(`FAIL: missing build artifact dist/${file}. Run pnpm build first.`);
    failed = true;
    continue;
  }
  const raw = fs.readFileSync(full);
  const gzip = zlib.gzipSync(raw, { level: 9 });
  const rawKb = (raw.length / 1024).toFixed(2);
  const gzipKb = gzip.length / 1024;
  const ok = gzipKb <= maxGzipKb;
  console.log(
    `${ok ? 'PASS' : 'FAIL'} dist/${file}: ${rawKb} kB raw | ${gzipKb.toFixed(2)} kB gzip (budget <= ${maxGzipKb} kB)`,
  );
  if (!ok) failed = true;
}

if (failed) process.exit(1);
