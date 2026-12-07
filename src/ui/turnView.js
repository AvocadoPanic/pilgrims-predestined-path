/* ═══════════════════ TURN VIEW ═══════════════════ */
/* Pure turn derivations for the handoff and the wide turn-message cue (LAY-05, D-11 to D-13). This module imports
   nothing: everything it decides comes from the reducer's own events, so the handoff and the cue add no action and
   no event, and the recorded games and the seeded deck streams are untouched. */

/* How many turns have begun: the number of 'deal' and 'turn' events. A reshuffle does not count. The handoff's shown
   or dismissed state is keyed by this number. */
export function turnKey(events) {
  let n = 0;
  for (const e of events) if (e.type === 'deal' || e.type === 'turn') n += 1;
  return n;
}

/* Events that mean the turn's draw opened a question card (or closed one with a hop or a bonus). */
const CARD_EVENTS = ['wayside', 'trap', 'shortcut', 'bonus'];

/* The pilgrim the wide turn-message cue names, or null. Non-null only while the newest event is a 'turn' event and
   the turn before it opened a card: among the events since the previous 'deal' or 'turn' there is a wayside, trap,
   shortcut or bonus event, or a 'land' on a space whose type is not 'normal' (a named place, a landmark, a shortcut).
   A reshuffle between that turn's events and the turn event changes nothing. The id is that turn event's player,
   the reducer's new current pilgrim. spaces is the board (SPACES), passed in so this module imports nothing. */
export function passPrefixPlayer(events, spaces) {
  const last = events.length - 1;
  if (last < 0 || events[last].type !== 'turn') return null;
  for (let i = last - 1; i >= 0; i--) {
    const e = events[i];
    if (e.type === 'deal' || e.type === 'turn') break;
    if (CARD_EVENTS.includes(e.type)) return events[last].player;
    if (e.type === 'land' && spaces[e.at] && spaces[e.at].type !== 'normal') return events[last].player;
  }
  return null;
}

/* null, or { player, recap }: the handoff to show. Only in the phone layout and in wide compact density, only while
   a game is being played, and only until the turn with this key has been dismissed. */
export function handoffFor({ layout, phase, key, dismissedKey, player, recap }) {
  if (layout !== 'phone' && layout !== 'wide-compact') return null;
  if (phase !== 'play' || key === dismissedKey || !player) return null;
  return { player, recap: recap || null };
}

/* A guard that refuses taps for the first ms milliseconds after it is made, so the tap that ended the last turn
   cannot also dismiss the handoff that tap opened. now is a clock in milliseconds (performance.now in the app). */
export function createTapGuard({ now, ms = 400 }) {
  const start = now();
  return { accepts: () => now() - start >= ms };
}

/* The handoff's guard (user decision 2A, 2026-12-07): the ms window starts at the first frame the browser has
   painted with the handoff on screen, not when the dialog opens, because a cold first frame can come 260 to 350ms
   after the opening. raf is requestAnimationFrame and cancel is cancelAnimationFrame: a callback scheduled from a
   requestAnimationFrame callback runs at the start of the frame after the first painted one, so the guard is made
   there. Until then accepts() refuses every tap. Without raf (a test without a DOM) the guard starts at once.
   stop() cancels a pending start (call it when the handoff unmounts). started() tells whether the window began. */
export function createPaintedTapGuard({ now, raf, cancel, ms = 400 }) {
  let guard = null;
  let outer = null;
  let inner = null;
  const begin = () => {
    inner = null;
    guard = createTapGuard({ now, ms });
  };
  if (typeof raf === 'function') {
    outer = raf(() => {
      outer = null;
      inner = raf(begin);
    });
  } else {
    guard = createTapGuard({ now, ms });
  }
  return {
    started: () => guard !== null,
    accepts: () => guard !== null && guard.accepts(),
    stop: () => {
      if (typeof cancel === 'function') {
        if (outer !== null) cancel(outer);
        if (inner !== null) cancel(inner);
      }
      outer = null;
      inner = null;
    },
  };
}
