/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

const external = [/^react($|\/)/, /^react-dom($|\/)/, /^gsap($|\/)/, /^@gsap\/react/, /^lucide-react/, /^@floating-ui\//];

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
        exclude: ['src/**/*.test.tsx', 'src/test/**', 'src/showcase/**', 'src/main.tsx'],
      }),
  ],
  build:
    mode === 'lib'
      ? {
          outDir: 'dist',
          cssCodeSplit: false,
          sourcemap: true,
          lib: { entry: resolve(import.meta.dirname, 'src/index.ts'), formats: ['es'], fileName: 'maestro', cssFileName: 'maestro' },
          rolldownOptions: { external },
        }
      : { outDir: 'showcase-dist' },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.tsx'],
    css: true,
    restoreMocks: true,
    testTimeout: 15_000,
  },
}));
