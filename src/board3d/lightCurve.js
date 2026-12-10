/* The light of the 3D road (D-05): a pure curve from the leading pilgrim to the sky. The road starts in the storm's gloom
   and lifts as the leader nears the city; full daylight comes only with Glorification. This module imports one constant
   from the board and nothing else, and reads no browser global, so Node runs all of it. The world applies the numbers
   (world.js); this file only says what they are. */
import { FINAL_IDX } from '../game/board.js';

export const DAYLIGHT_MIN = 0.08;
export const DAYLIGHT_SPAN = 0.42;
/* Bolts of lightning occur only at or below this daylight, which is leader 88 or lower. */
export const LIGHTNING_MAX_DAYLIGHT = 0.4;
/* A change in daylight is eased over this long (instant under reduced motion). */
export const EASE_MS = 2000;

/* The top of the leader curve: the daylight of leader 130 to 132. The spec ranges of sun, exposure and rain end here. */
const CURVE_TOP = DAYLIGHT_MIN + DAYLIGHT_SPAN;

/* The last leader index the curve has a value for (one short of Glorification). */
const LAST_LEADER = FINAL_IDX - 1;

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* The daylight for the highest space any pilgrim has reached this game. 0.08 at the start, 0.5 from space 130 on, and 1
   only when the game is won (won true). A leader outside the road is clamped and a bad number counts as the start. */
export function daylight(leader, won = false) {
  if (won === true) return 1;
  const n = Number.isFinite(leader) ? Math.min(LAST_LEADER, Math.max(0, leader)) : 0;
  return DAYLIGHT_MIN + DAYLIGHT_SPAN * smoothstep(0, 130, n);
}

/* The world's numbers for a daylight, written into out (a new object when none is given) so a frame that eases the light
   allocates nothing. Along the leader curve (0.08 to 0.5) the sun climbs from -2 to 14 degrees, the exposure from 0.55 to
   0.9 and the rain falls from 1 to 0.35; past the curve (the finale, up to 1) they carry on to flood the road, and the
   rain stops. fogDensity is the exponential fog density, cloudBrightness how light the overcast is (0 black, 1 white). */
export function lightState(d, out = {}) {
  const x = Number.isFinite(d) ? Math.min(1, Math.max(DAYLIGHT_MIN, d)) : DAYLIGHT_MIN;
  const u = (x - DAYLIGHT_MIN) / DAYLIGHT_SPAN;
  out.sunElevationDeg = -2 + 16 * u;
  out.exposure = 0.55 + 0.35 * u;
  out.fogDensity = 0.03 * Math.exp(-0.63 * u);
  out.cloudBrightness = 0.2 + 0.35 * u;
  out.rain = x <= CURVE_TOP ? 1 - 0.65 * u : (0.35 * (1 - x)) / (1 - CURVE_TOP);
  return out;
}

/* Whether lightning may strike at this daylight. Never in the finale, and never once the sky has lifted past 0.40. */
export function boltsAllowed(d, finale) {
  return d <= LIGHTNING_MAX_DAYLIGHT && finale !== true;
}
