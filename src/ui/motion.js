/* The second half of the skip rule (D-19, UI-SPEC "Motion" rule 4; RESEARCH Pattern 4 and Pitfall 3): a tap on any
   enabled control first finishes every motion the browser is running, then acts. The presenter's own timeline is
   ended by presenter.skipAll(); this ends the CSS animations and transitions (the card flip, a camera glide, a token
   step) by jumping each to its end state.
   Only finite animations are finished: finish() throws on a looping one (the token pulse, the Glorification glow),
   so an animation whose end time is Infinity, or whose timing cannot be read, is left running. One animation that
   throws never stops the others, and a document with no getAnimations (or none at all, as in Node and the hook
   harness) does nothing. Imports nothing. */
export function finishAnimations(doc) {
  if (!doc || typeof doc.getAnimations !== 'function') return;
  let list;
  try {
    list = doc.getAnimations();
  } catch {
    return;
  }
  if (!list || typeof list[Symbol.iterator] !== 'function') return;
  for (const a of list) {
    try {
      if (!a || !a.effect || typeof a.effect.getComputedTiming !== 'function' || typeof a.finish !== 'function') continue;
      const end = a.effect.getComputedTiming().endTime;
      if (typeof end !== 'number' || !Number.isFinite(end)) continue;
      a.finish();
    } catch {
      /* one animation that cannot finish leaves the rest to finish */
    }
  }
}
