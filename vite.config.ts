/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

const external = [
  /^react($|\/)/,
  /^react-dom($|\/)/,
  /^gsap($|\/)/,
  /^@gsap\/react/,
  /^lucide-react/,
  /^@floating-ui\//,
];

// `vite build --mode lib` builds the package (dist/); the default build is the Showcase app.
export default defineConfig(({ mode }) => ({
  devtools: { apply: 'serve' },
  publicDir: mode === 'lib' ? false : 'public',
  plugins: [
    react(),
    mode === 'lib' &&
      dts({
        tsconfigPath: './tsconfig.app.json',
        entryRoot: 'src',
        include: ['src'],
        exclude: ['src/**/*.test.tsx', 'src/**/*.stories.tsx', 'src/test/**', 'src/showcase/**', 'src/main.tsx'],
        compilerOptions: { declarationMap: true },
      }),
  ],
  build:
    mode === 'lib'
      ? {
          outDir: 'dist',
          // Preserve native :dir(rtl) selectors (all browsers in browserslist support :dir()).
          cssTarget: ['chrome120', 'edge120', 'firefox120', 'safari17'],
          cssCodeSplit: false,
          sourcemap: true,
          lib: {
            entry: {
              maestro: resolve(import.meta.dirname, 'src/index.ts'),
              atoms: resolve(import.meta.dirname, 'src/components/01-atoms/index.ts'),
              molecules: resolve(import.meta.dirname, 'src/components/02-molecules/index.ts'),
              organisms: resolve(import.meta.dirname, 'src/components/03-organisms/index.ts'),
              i18n: resolve(import.meta.dirname, 'src/i18n/index.ts'),
              intl: resolve(import.meta.dirname, 'src/intl/index.ts'),
              validation: resolve(import.meta.dirname, 'src/validation/index.ts'),
              provider: resolve(import.meta.dirname, 'src/provider/index.ts'),
            },
            formats: ['es'],
            fileName: (_format, entryName) => `${entryName}.js`,
            cssFileName: 'maestro',
          },
          rolldownOptions: { external },
        }
      : { outDir: 'showcase-dist', cssTarget: ['chrome120', 'edge120', 'firefox120', 'safari17'] },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.tsx'],
    css: true,
    restoreMocks: true,
    testTimeout: 15_000,
  },
}));
