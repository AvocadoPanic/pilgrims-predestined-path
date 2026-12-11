/* What each graphics tier spends (D-03): one table the world reads every tier-dependent number from, so a value is tuned in
   one place. This module imports nothing and reads no browser global, so Vitest's node environment runs all of it.
   High draws bloom, shadows at 2048, all the grass and trees, a reflective pond and all the rain; Low draws no bloom,
   shadows at 1024, about 35% of the grass and half the trees, a flat glossy pond and 60% of the rain (the sketch's low
   setting). The fractions are shares of the full counts below, so scenery.js and the world cannot disagree about them.
   Classic is the SVG board and spends nothing here. */

/* The most the road holds of each thing (High draws all of it), and the number of rain streaks the world makes once. */
export const FULL = { grass: 22000, trees: 300, rocks: 90, rain: 3200 };

export const TIER_BUDGETS = {
  high: {
    // post: bloom on or off and how many blur levels it keeps (a quarter, an eighth and a sixteenth of the buffer across), the
    // samples of the buffer the scene is drawn into (the canvas itself cannot be anti-aliased behind a post chain) and its
    // format ('half' is RGBA16F, 'packed' is R11G11B10F, half the memory)
    bloom: true,
    bloomMips: 3,
    msaa: 0,
    hdr: 'packed',
    // the one sun shadow: its size in texels, how many frames between updates, and how far (world units) it reaches from
    // the view's focus to each side
    shadowSize: 2048,
    shadowEvery: 2,
    shadowReach: 20,
    // the share of the full grass, trees, rocks and rain streaks drawn and the banks of mist
    grass: 1,
    trees: 1,
    rocks: 1,
    rain: 1,
    mist: 5,
    // the pond: 'water' reflects the sky (a second render of the scene at pondSize), 'disc' is a flat glossy disc
    pond: 'water',
    pondSize: 256,
    // the pixel ratio caps, by pointer (a coarse pointer is a phone or a tablet, which draws less)
    maxPixelRatio: { coarse: 1.5, fine: 2 },
    // a drawing buffer of more than bigScreenPixels is drawn at bigScreenScale of its size across (1920 x 1080 on a screen of ratio 1
    // is 2.07 million): on the yardstick GPU the frames of a full 1080p buffer missed 30 frames per second too often
    bigScreenPixels: 1500000,
    bigScreenScale: 0.85,
  },
  low: {
    bloom: false,
    bloomMips: 0,
    msaa: 0,
    hdr: 'half',
    shadowSize: 1024,
    shadowEvery: 2,
    shadowReach: 20,
    grass: 0.35,
    trees: 0.5,
    rocks: 0.5,
    rain: 0.6,
    mist: 3,
    pond: 'disc',
    pondSize: 0,
    maxPixelRatio: { coarse: 1.5, fine: 1.5 },
    bigScreenPixels: 1500000,
    bigScreenScale: 0.85,
  },
};

/* The budget of a tier: Low's for 'low', High's for anything else (Classic never asks). */
export const budgetFor = (tier) => (tier === 'low' ? TIER_BUDGETS.low : TIER_BUDGETS.high);

/* How many of each thing a tier draws, as whole numbers. */
export const countsFor = (tier) => {
  const b = budgetFor(tier);
  return {
    grass: Math.round(FULL.grass * b.grass),
    trees: Math.round(FULL.trees * b.trees),
    rocks: Math.round(FULL.rocks * b.rocks),
    rain: Math.round(FULL.rain * b.rain),
    mist: b.mist,
  };
};

/* The pixel ratio a tier draws at on a screen of the given device pixel ratio: the device's own ratio, capped (1.5 on a
   coarse pointer, 2 or 1.5 on a fine one by tier), and never below 1 or a number that is not one. */
export function pixelRatioFor(tier, devicePixelRatio, coarse) {
  const cap = budgetFor(tier).maxPixelRatio[coarse === true ? 'coarse' : 'fine'];
  const dpr = typeof devicePixelRatio === 'number' && Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  return Math.max(1, Math.min(dpr, cap));
}

/* The share of its size across a drawing buffer of `pixels` pixels (the screen's own, before the safety net lowers anything) is
   drawn at: 1 up to the tier's bigScreenPixels and bigScreenScale beyond. */
export function bigScreenScaleFor(tier, pixels) {
  const b = budgetFor(tier);
  return typeof pixels === 'number' && Number.isFinite(pixels) && pixels > b.bigScreenPixels ? b.bigScreenScale : 1;
}

/* The light's sideways, upward and backward axes (x, y and z), written into scratch objects of this module so the call that
   places the shadow, which runs in the frame loop, allocates nothing. */
const BX = { x: 0, y: 0, z: 0 };
const BY = { x: 0, y: 0, z: 0 };
const BZ = { x: 0, y: 0, z: 0 };

/* The basis of a directional light's shadow camera for a light standing at offset from its target (world up is +y): z points from
   the target back to the light, as three's lookAt makes it, x is up cross z, y is z cross x. */
function lightBasis(offset) {
  const len = Math.hypot(offset.x, offset.y, offset.z) || 1;
  BZ.x = offset.x / len;
  BZ.y = offset.y / len;
  BZ.z = offset.z / len;
  // up cross z, with up = (0, 1, 0)
  let xx = BZ.z;
  let xz = -BZ.x;
  const xl = Math.hypot(xx, xz) || 1;
  xx /= xl;
  xz /= xl;
  BX.x = xx;
  BX.y = 0;
  BX.z = xz;
  BY.x = BZ.y * BX.z - BZ.z * BX.y;
  BY.y = BZ.z * BX.x - BZ.x * BX.z;
  BY.z = BZ.x * BX.y - BZ.y * BX.x;
}

/* Moves a point (the shadow's target) to the nearest place on the shadow map's texel grid: its coordinates along the
   light's own sideways and upward axes become whole multiples of texel, its distance along the light's axis is kept. A
   shadow that follows the view in steps of whole texels does not shimmer. offset is where the light stands relative to the
   target, texel the size of one texel of the map in world units. Writes into out (a new object when none is given). */
export function snapToTexel(point, offset, texel, out = { x: 0, y: 0, z: 0 }) {
  if (!(texel > 0)) {
    out.x = point.x;
    out.y = point.y;
    out.z = point.z;
    return out;
  }
  lightBasis(offset);
  const px = point.x * BX.x + point.y * BX.y + point.z * BX.z;
  const py = point.x * BY.x + point.y * BY.y + point.z * BY.z;
  const dx = Math.round(px / texel) * texel - px;
  const dy = Math.round(py / texel) * texel - py;
  out.x = point.x + BX.x * dx + BY.x * dy;
  out.y = point.y + BX.y * dx + BY.y * dy;
  out.z = point.z + BX.z * dx + BY.z * dy;
  return out;
}
