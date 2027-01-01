/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { type Plugin, defineConfig } from 'vite';

/** Adds the search description the hosted preview page needs. Preview build only. */
const previewMeta = (): Plugin => ({
  name: 'preview-meta',
  apply: (_config, { mode }) => mode === 'preview',
  transformIndexHtml: (html) =>
    html
      .replace('<title>React 19 App</title>', '<title>React 19 V1 preview</title>')
      .replace(
        '</title>',
        '</title>\n    <meta name="claude:search" content="A preview of a React 19 web app foundation with a sign-in page, a protected dashboard and a demo account. Light, plain placeholder styling with a top navigation bar." />',
      ),
});

// `vite build --mode preview` makes a self-contained build for the hosted
// preview: relative asset paths, hash routing and the in-page mock API.
export default defineConfig(({ mode }) => ({
  base: mode === 'preview' ? './' : '/',
  plugins: [react(), previewMeta()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    // Browser tests in e2e/ run with Playwright, not here.
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/main.tsx',
        'src/mocks/browser.ts',
        'src/**/*.test.{ts,tsx}',
        'src/vite-env.d.ts',
      ],
      // V1 asked for 80%. V2 raises the bar.
      thresholds: { lines: 95, functions: 95, branches: 88, statements: 95 },
    },
  },
}));
