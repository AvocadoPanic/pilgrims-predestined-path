// Build of the moved notice for the old GitHub Pages address (Phase 8, plan 08-08, D-11 to D-14, D-23).
// The real vite.config.js and its KILL_SWITCH are untouched; this is a second, separate build into dist-moved.
import { defineConfig } from 'vite';
import { copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VitePWA } from 'vite-plugin-pwa';

const REPO = fileURLToPath(new URL('.', import.meta.url));
const MOVED = join(REPO, 'moved');
const OLD_BASE = '/pilgrims-predestined-path/';

// GitHub Pages answers a missing path with 404.html, so the same page is written under that name too.
function notFoundCopy() {
  let outDir = join(REPO, 'dist-moved');
  return {
    name: 'ppp-moved-404-copy',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      copyFileSync(join(outDir, 'index.html'), join(outDir, '404.html'));
    },
  };
}

export default defineConfig({
  root: MOVED,
  base: OLD_BASE,
  publicDir: join(REPO, 'public'),
  build: {
    outDir: join(REPO, 'dist-moved'),
    emptyOutDir: true,
    rollupOptions: { input: join(MOVED, 'index.html') },
  },
  plugins: [
    notFoundCopy(),
    // sw.js is built from moved/sw.js, the custom stub (D-12 as amended 2026-12-21). With strategies 'injectManifest' and no
    // injectionPoint the plugin builds the worker and returns before it injects any precache list
    // (node_modules/vite-plugin-pwa/dist/vite-build-BGK4YAIU.js:41). The plugin's built-in self-destroying option is left unset
    // on purpose: it deletes every cache on the origin. injectRegister false adds no register script, so a new visitor gets no worker.
    // The manifest keeps the old id and scope, so installed copies find this worker at the same URL (docs/PWA.md rule 1).
    VitePWA({
      strategies: 'injectManifest',
      srcDir: '.',
      filename: 'sw.js',
      injectRegister: false,
      injectManifest: { injectionPoint: undefined, rollupFormat: 'iife' },
      manifest: {
        id: OLD_BASE,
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
    }),
  ],
});
