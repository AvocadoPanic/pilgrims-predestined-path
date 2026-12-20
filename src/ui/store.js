import { createLayoutStore, createMotionStore } from './layoutStore.js';
import { createPresenter } from './presenter.js';
import { MOTION } from './tokens.js';
import { BOARD_POINTS } from '../layout/boardPoints.js';
import { SPACES, FINAL_IDX } from '../game/board.js';
import { createWakeLock } from './wakeLock.js';
import { createSound } from './sound.js';
import { makeRng, SEEDS } from '../board3d/prng.js';
import { createSettingsStore } from './settingsStore.js';
import { createGraphicsStore } from './graphicsStore.js';
import { createTranslationStore } from './translationStore.js';
import { createLargeTextStore } from './largeTextStore.js';
import { createNamesStore } from './namesStore.js';
import { createOfflineNoteStore } from './offlineNoteStore.js';
import { createOnlineStore } from './onlineStore.js';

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
   unlock() from a tap. The mute is remembered on the device through the settings store (localStorage, ppp:sound). The
   storm's noise (plan 06.1-18) is filled from the seeded noise stream of the 3D road's generator, a pure module that
   imports no three. */
const AudioCtx = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : undefined;
export const soundStore = createSound({
  AudioCtx,
  settings: createSettingsStore(),
  doc: typeof document !== 'undefined' ? document : undefined,
  random: makeRng(SEEDS.noise),
});

/* The app's one Graphics choice (D-02): 'auto', 'high', 'low' or 'classic', kept on the device (localStorage, ppp:graphics).
   With no window (Node, the hook harness, renderToString) it has no storage and always reads 'auto'. */
export const graphicsStore = typeof window !== 'undefined' ? createGraphicsStore() : createGraphicsStore({ storage: null });

/* The app's one translation pick (D-09): 'bsb', 'kjv' or 'net', kept on the device (localStorage, ppp:translation).
   With no window (Node, the hook harness, renderToString) it has no storage and always reads the default. */
export const translationStore = typeof window !== 'undefined' ? createTranslationStore() : createTranslationStore({ storage: null });

/* The app's one big-type setting: on or off, kept on the device (localStorage, ppp:large). With no window (Node, the hook
   harness, renderToString) it has no storage and keeps the setting in memory only. */
export const largeTextStore = typeof window !== 'undefined' ? createLargeTextStore() : createLargeTextStore({ storage: null });

/* The pilgrim names typed on setup, kept on the device (localStorage, ppp:names). With no window (Node, the hook harness,
   renderToString) it has no storage and keeps the names in memory only. */
export const namesStore = typeof window !== 'undefined' ? createNamesStore() : createNamesStore({ storage: null });

/* Whether the one-time offline note has been shown on this device (ppp:offline-note, D-14). With no window (Node, the hook
   harness, renderToString) it has no storage and keeps the flag in memory only. */
export const offlineNoteStore = typeof window !== 'undefined' ? createOfflineNoteStore() : createOfflineNoteStore({ storage: null });

/* Whether the browser reports a connection (D-15). With no window (Node, the hook harness, renderToString) it always reads online. */
export const onlineStore =
  typeof window !== 'undefined'
    ? createOnlineStore({ win: window, nav: typeof navigator !== 'undefined' ? navigator : undefined })
    : createOnlineStore();

/* The app's one motion store (D-19, UI-SPEC "Motion" rule 5): 'full' or 'reduce' from prefers-reduced-motion. With no
   window or no matchMedia (Node, the hook harness, renderToString) it answers 'reduce'. */
export const motionStore =
  typeof window !== 'undefined' && window.matchMedia
    ? createMotionStore({ matchMedia: (q) => window.matchMedia(q) })
    : createMotionStore();

/* The app's one motion timeline (plan 06-21; plan 06-22 wires it into the screen). It reads the reducer's events and
   never changes the game. Flights are timed by the straight distance between two space centers in board units, and
   a quiz bonus steps over the plain spaces only, as bonusWalk counts them. Where motion is reduced every plan
   resolves at once with no timer. Its sound cues (plan 06-26) go to the sound store, which plays nothing before the
   first tap, while muted or while the tab is hidden. */
const boardDistance = (a, b) => {
  const p = BOARD_POINTS[a];
  const q = BOARD_POINTS[b];
  return p && q ? Math.hypot(q[0] - p[0], q[1] - p[1]) : 0;
};
const isPlain = (i) => SPACES[i] !== undefined && SPACES[i].type === 'normal' && SPACES[i].question !== true;
export const presenter = createPresenter({
  schedule: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h),
  timing: { ...MOTION, distance: boardDistance, isPlain, lastSpace: FINAL_IDX },
  isReduced: () => motionStore.getSnapshot() === 'reduce',
  onCue: (id) => soundStore.play(id),
});
