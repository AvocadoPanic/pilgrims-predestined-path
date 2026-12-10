/* The finale of Glorification (D-08, UI-SPEC "Finale at Glorification"): a pure timeline from the moment the winning
   token arrives. The storm breaks, bars slide in, the light floods the road and the camera rises toward the city, and
   the end block comes up at 6.0 s. This module imports nothing and reads no browser global, so Node tests every number;
   the world applies the state (world.js) and the wrapper holds the clock (Board3D.jsx). */

/* Times in ms from the arrival. totalMs is when the last thing has settled (the end block's fade ends at 6.8 s) and maxMs
   the ceiling nothing may pass. A span is [from, to]. */
export const FINALE = {
  totalMs: 7000,
  maxMs: 8000,
  stormEndMs: 1000,
  barsInMs: [500, 1700],
  daylightMs: [1000, 4000],
  cameraMs: [500, 5500],
  endBlockAtMs: 6000,
  endFadeMs: 800,
};

const smoothstep = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/* How far through a [from, to] span the time is, 0 to 1 (a span of no length is 1 once it is reached). */
const through = (t, [from, to]) => (to > from ? (t - from) / (to - from) : t >= to ? 1 : 0);

/* What the finale shows at tMs after the arrival, every value 0 to 1, written into out (a new object when none is
   given) so a frame allocates nothing.
   rain: the share of the rain still falling (1 in the storm, 0 from stormEndMs); bars: how far the letterbox bars have slid
   in; daylight: how far the light has risen from where the storm left it to full day; cameraT: how far the camera has
   risen toward the city; endBlock: how far the end block has faded up. Nothing but rain ever falls. A time before the
   start, or no time, is the start. */
export function finaleState(tMs, out = {}) {
  const t = Number.isFinite(tMs) && tMs > 0 ? tMs : 0;
  out.rain = 1 - smoothstep(t / FINALE.stormEndMs);
  out.bars = smoothstep(through(t, FINALE.barsInMs));
  out.daylight = smoothstep(through(t, FINALE.daylightMs));
  out.cameraT = smoothstep(through(t, FINALE.cameraMs));
  out.endBlock = Math.min(1, Math.max(0, (t - FINALE.endBlockAtMs) / FINALE.endFadeMs));
  return out;
}

/* What the screen is doing about the finale (the App's view state, derived in render): 'none' while no game is won, or the
   win is still being shown (holding); 'playing' from the token's arrival until the timeline or a tap is over; 'done' after,
   and at once when there is no finale to play (the Classic board, which keeps Phase 6's rays, and reduced motion, which cuts
   to the lit scene). road is whether the 3D road is drawn, motion is 'full' or 'reduce', over is whether a tap or the
   timeline has ended it. */
export function finaleView({ phase, road, motion, over, holding }) {
  if (phase !== 'end') return 'none';
  if (road !== true || motion !== 'full' || over === true) return 'done';
  return holding === true ? 'none' : 'playing';
}
