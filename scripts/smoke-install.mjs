#!/usr/bin/env node
/**
 * Install smoke test (#89): packs the built library, installs the tarball in a
 * temporary Vite + React app outside the repo, imports every public entry point
 * and builds it. Publishes nothing and needs no registry.
 *
 *   pnpm smoke:install
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

function run(cmd, args, cwd) {
  execFileSync(cmd, args, { cwd, stdio: 'inherit' });
}

const subpaths = Object.keys(pkg.exports).filter((key) => key !== './package.json' && key !== './styles.css');
const imports = subpaths.map((key, i) => {
  const spec = key === '.' ? pkg.name : pkg.name + key.slice(1);
  return `import * as entry${i} from '${spec}';\nconsole.log(Object.keys(entry${i}).length);`;
});

run('pnpm', ['build:lib'], ROOT);

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'maestro-smoke-'));
try {
  const packOut = execFileSync('pnpm', ['pack', '--pack-destination', work], { cwd: ROOT, encoding: 'utf8' });
  const tarball = fs.readdirSync(work).find((f) => f.endsWith('.tgz'));
  if (!tarball) throw new Error('pnpm pack produced no tarball:\n' + packOut);

  const app = path.join(work, 'app');
  fs.mkdirSync(path.join(app, 'src'), { recursive: true });
  fs.writeFileSync(
    path.join(app, 'package.json'),
    JSON.stringify({ name: 'maestro-smoke', private: true, type: 'module' }, null, 2),
  );
  fs.writeFileSync(
    path.join(app, 'vite.config.js'),
    "import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nexport default defineConfig({ plugins: [react()] });\n",
  );
  fs.writeFileSync(
    path.join(app, 'index.html'),
    '<!doctype html><div id="root"></div><script type="module" src="/src/main.jsx"></script>\n',
  );
  fs.writeFileSync(
    path.join(app, 'src', 'main.jsx'),
    [
      "import { createRoot } from 'react-dom/client';",
      `import '${pkg.name}/styles.css';`,
      ...imports,
      "import { Button } from '" + pkg.name + "';",
      "createRoot(document.getElementById('root')).render(<Button>Smoke</Button>);",
      '',
    ].join('\n'),
  );

  const react = pkg.peerDependencies?.react ?? '^19.0.0';
  run('pnpm', ['add', path.join(work, tarball), `react@${react}`, `react-dom@${react}`], app);
  run('pnpm', ['add', '-D', 'vite', '@vitejs/plugin-react'], app);
  run('pnpm', ['exec', 'vite', 'build'], app);

  const installed = JSON.parse(fs.readFileSync(path.join(app, 'node_modules', pkg.name, 'package.json'), 'utf8'));
  console.log(
    `PASS: installed ${installed.name}@${installed.version} from ${tarball}; ${subpaths.length} JS entry points and styles.css resolved; app built.`,
  );
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
