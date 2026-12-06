import { createLayoutStore } from './layoutStore.js';
import { createWakeLock } from './wakeLock.js';

/* The app's one layout store. Every browser global is guarded, so this module loads in Node, in the hook harness
   and under renderToString, where the store answers wide-full. */
export const layoutStore =
  typeof window !== 'undefined' && window.matchMedia
    ? createLayoutStore({ matchMedia: (q) => window.matchMedia(q) })
    : createLayoutStore();

/* The app's one screen wake lock. Node 24 has a navigator with no wakeLock, so there it reports unsupported and
   every call does nothing. */
export const wake = createWakeLock({
  nav: typeof navigator !== 'undefined' ? navigator : undefined,
  doc: typeof document !== 'undefined' ? document : undefined,
});
