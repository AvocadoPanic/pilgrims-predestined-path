/* The layout switch (D-06): one store that answers 'phone', 'wide-full' or 'wide-compact' from two media
   queries. The snapshot is a plain string, so useSyncExternalStore never sees a new object for an unchanged
   layout. This module depends on no other module and touches no browser global; the caller hands in matchMedia. */

/* Wide means landscape and at least 700 CSS px across. Anything else is the phone layout, a tablet held upright
   and a square viewport included. */
export const WIDE_QUERY = '(orientation: landscape) and (min-width: 700px)';
/* A wide viewport under 540 CSS px high (a phone on its side) is compact density. */
export const SHORT_QUERY = '(max-height: 539.98px)';

/* What to use wherever the viewport cannot be asked: Node, the hook harness, renderToString. */
const NO_MEDIA = 'wide-full';

/* Closure variables only, so the methods can be passed around unbound (the three go straight to useSyncExternalStore). */
export function createLayoutStore({ matchMedia } = {}) {
  let wide = null;
  let short = null;
  try {
    if (matchMedia) {
      wide = matchMedia(WIDE_QUERY);
      short = matchMedia(SHORT_QUERY);
    }
  } catch {
    // matchMedia can throw in old or embedded browsers; the store then answers as if there were none, so the page still renders.
    wide = null;
    short = null;
  }

  if (!wide || !short) {
    const only = () => NO_MEDIA;
    return { subscribe: () => () => {}, getSnapshot: only, getServerSnapshot: only };
  }

  /* A list that cannot take listeners still answers getSnapshot; the layout is then read on each render only. */
  const canListen = typeof wide.addEventListener === 'function' && typeof short.addEventListener === 'function';

  return {
    subscribe(listener) {
      if (!canListen) return () => {};
      wide.addEventListener('change', listener);
      short.addEventListener('change', listener);
      return () => {
        wide.removeEventListener('change', listener);
        short.removeEventListener('change', listener);
      };
    },
    getSnapshot: () => (!wide.matches ? 'phone' : short.matches ? 'wide-compact' : 'wide-full'),
    getServerSnapshot: () => NO_MEDIA,
  };
}

/* ═══════════════════ MOTION PREFERENCE ═══════════════════ */
/* The motion switch (D-19, UI-SPEC "Motion" rule 5): 'full' or 'reduce', from one media query. Wherever the viewport
   cannot be asked (Node, the hook harness, renderToString) or the query fails, the answer is 'reduce', so every
   surface renders in its final state and nothing waits for a timer (rule 6). */
export const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const NO_MOTION = 'reduce';

export function createMotionStore({ matchMedia } = {}) {
  let list = null;
  try {
    if (matchMedia) list = matchMedia(REDUCED_QUERY);
  } catch {
    list = null;
  }

  if (!list) {
    const only = () => NO_MOTION;
    return { subscribe: () => () => {}, getSnapshot: only, getServerSnapshot: only };
  }

  const canListen = typeof list.addEventListener === 'function';

  return {
    subscribe(listener) {
      if (!canListen) return () => {};
      list.addEventListener('change', listener);
      return () => list.removeEventListener('change', listener);
    },
    getSnapshot: () => (list.matches ? 'reduce' : 'full'),
    getServerSnapshot: () => NO_MOTION,
  };
}
