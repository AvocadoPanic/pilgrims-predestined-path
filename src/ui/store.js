import { createLayoutStore } from './layoutStore.js';

/* The app's one layout store. Every browser global is guarded, so this module loads in Node, in the hook harness
   and under renderToString, where the store answers wide-full. */
export const layoutStore =
  typeof window !== 'undefined' && window.matchMedia
    ? createLayoutStore({ matchMedia: (q) => window.matchMedia(q) })
    : createLayoutStore();
