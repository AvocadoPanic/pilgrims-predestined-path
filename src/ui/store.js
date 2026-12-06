import { createLayoutStore } from './layoutStore.js';
import { createWakeLock } from './wakeLock.js';
import { createSound } from './sound.js';
import { createSettingsStore } from './settingsStore.js';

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

/* The app's one sound store (D-20, D-21). With no window (Node, the hook harness, renderToString) or no Web Audio it
   reports 'none', makes no context, plays nothing and never reads the stored mute. The context itself is made only by
   unlock() from a tap. The mute is remembered on the device through the settings store (localStorage, ppp:sound). */
const AudioCtx = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : undefined;
export const soundStore = createSound({
  AudioCtx,
  settings: createSettingsStore(),
  doc: typeof document !== 'undefined' ? document : undefined,
});
