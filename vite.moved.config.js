// Build of the moved notice for the old GitHub Pages address (Phase 8, plan 08-08, D-11 to D-14, D-23).
// The real vite.config.js and its KILL_SWITCH are untouched; this is a second, separate build into dist-moved.
import { defineConfig } from 'vite';
import { copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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
  plugins: [notFoundCopy()],
});
