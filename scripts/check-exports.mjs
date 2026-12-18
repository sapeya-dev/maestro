import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

let failed = false;

function assertExists(rel, label) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    console.error(`FAIL: missing ${label} -> ${rel}`);
    failed = true;
    return false;
  }
  console.log(`PASS: ${label} -> ${rel}`);
  return true;
}

for (const [subpath, target] of Object.entries(pkg.exports ?? {})) {
  if (typeof target === 'string') {
    assertExists(target, `exports["${subpath}"]`);
    continue;
  }
  if (target.types) {
    const ok = assertExists(target.types, `exports["${subpath}"].types`);
    if (ok) assertExists(`${target.types}.map`, `exports["${subpath}"].types.map`);
  }
  if (target.import) {
    assertExists(target.import, `exports["${subpath}"].import`);
  }
}

if (failed) process.exit(1);
