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
