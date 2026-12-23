import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { execSync } from 'node:child_process';

// Kill switch: see docs/PWA.md. Must stay false on main (the build test fails otherwise).
const KILL_SWITCH = false;

// The real build always uses '/'. PPP_BASE exists only so the e2e group can build a stand-in for an old installed copy (Phase 8, plan 08-08).
const BASE = process.env.PPP_BASE ?? '/';
if (!/^\/([A-Za-z0-9._-]+\/)*$/.test(BASE)) {
  throw new Error(`PPP_BASE must start and end with a slash and hold only letters, digits, dot, underscore or hyphen between them, got: ${BASE}`);
}

function buildId(command) {
  if (command === 'serve') return 'dev';
  let sha = (process.env.GITHUB_SHA || '').slice(0, 7);
  if (!sha) {
    try {
      sha = execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    } catch {
      sha = 'unknown';
    }
  }
  return `v ${sha} · ${new Date().toISOString().slice(0, 10)}`;
}

export default defineConfig(({ command }) => ({
  base: BASE,
  define: { __BUILD_ID__: JSON.stringify(buildId(command)) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      selfDestroying: KILL_SWITCH,
      // PWA-03: the two icons index.html links join the precache, so the tab icon and the home-screen icon load with the network off. Only files are added; the globs and every standing rule in docs/PWA.md are unchanged.
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: BASE,
        name: "The Pilgrim's Predestined Path",
        short_name: "Pilgrim's Path",
        description: 'A board game of Reformed theology for 2 to 4 players on one screen',
        theme_color: '#0a0608',
        background_color: '#0a0608',
        display: 'standalone',
        orientation: 'any',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // woff2 joins the precache so the self-hosted type works offline once loaded; the globs only add files (docs/PWA.md rules 1 and 3 kept).
      workbox: { cleanupOutdatedCaches: true, globPatterns: ['**/*.{js,css,html,woff2}'] },
    }),
  ],
  test: {
    include: ['src/**/*.test.{js,jsx}'],
  },
}));
