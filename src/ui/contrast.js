/* WCAG 2 contrast math for the LAY-04 and GFX-05 gate (Phase 6, D-17; Phase 6.1, worst case over the scene). This module depends on no other module.
   Colors are '#rgb', '#rrggbb', 'rgb(r,g,b)' or 'rgba(r,g,b,a)' strings, or objects already parsed by parseColor.
   Anything else throws: a color the gate cannot read must fail the test, never pass it. */

const HEX3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;
const HEX6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;
const RGB = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i;
const RGBA = /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d+(?:\.\d+)?|\.\d+)\s*\)$/i;

const fail = (what, value) => {
  throw new Error('contrast: ' + what + ' ' + (typeof value === 'string' ? value : JSON.stringify(value)));
};

/* '#abc', '#AABBCC', 'rgb(1, 2, 3)', 'rgba(1,2,3,0.5)' -> { r, g, b, a } with channels 0..255 and a 0..1. */
export function parseColor(str) {
  if (typeof str !== 'string') fail('cannot parse color', str);
  const s = str.trim();
  let m = HEX3.exec(s);
  if (m) return { r: parseInt(m[1] + m[1], 16), g: parseInt(m[2] + m[2], 16), b: parseInt(m[3] + m[3], 16), a: 1 };
  m = HEX6.exec(s);
  if (m) return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16), a: 1 };
  m = RGB.exec(s) || RGBA.exec(s);
  if (!m) fail('cannot parse color', str);
  const c = { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
  if (c.r > 255 || c.g > 255 || c.b > 255 || c.a > 1) fail('cannot parse color', str);
  return c;
}

/* A string is parsed; a parsed color passes through with a missing alpha read as 1. */
function toColor(c) {
  if (typeof c === 'string') return parseColor(c);
  const ok = (n) => typeof n === 'number' && n >= 0 && n <= 255;
  if (!c || !ok(c.r) || !ok(c.g) || !ok(c.b)) fail('cannot parse color', c);
  const a = c.a === undefined ? 1 : c.a;
  if (typeof a !== 'number' || !(a >= 0 && a <= 1)) fail('cannot parse color', c);
  return { r: c.r, g: c.g, b: c.b, a };
}

function opaque(c, what) {
  const v = toColor(c);
  if (v.a !== 1) fail(what + ' must be opaque, got', c);
  return v;
}

/* An alpha foreground over an opaque backdrop -> the opaque color a viewer sees: fg * a + bg * (1 - a) per channel,
   rounded to the 8-bit pixel a screen paints. The UI-SPEC contrast table was computed from those pixels (gold at
   0.2 over SURFACE_HIGH is #48311f, 5.41 against gold), so rounding here is what reproduces its figures. */
export function flatten(fg, bg) {
  const f = toColor(fg);
  const k = opaque(bg, 'backdrop');
  const mix = (x, y) => Math.round(x * f.a + y * (1 - f.a));
  return { r: mix(f.r, k.r), g: mix(f.g, k.g), b: mix(f.b, k.b), a: 1 };
}

/* WCAG relative luminance of an opaque color (sRGB linearized with the 0.04045 threshold). */
export function luminance(rgb) {
  const c = opaque(rgb, 'luminance color');
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

/* Contrast ratio of two opaque colors, lighter on top, so the order of the arguments does not matter. */
export function ratio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/* The two pixels the 3D scene can show behind a glass backing: a white lightning frame and black night. Light text is
   weakest over white and dark text over black, so a pair is judged as the lower ratio of the two (GFX-05). */
const SCENE_PIXELS = ['#ffffff', '#000000'];

/* A backdrop is a color (it must be opaque), or a tint { color, alpha, over } painted over another backdrop. over is
   a color, another tint (flattened from the inside out), or the string 'scene' for glass over whatever the scene shows. */
const isTint = (b) => b !== null && typeof b === 'object' && 'over' in b;

function overScene(b) {
  return isTint(b) && (b.over === 'scene' || overScene(b.over));
}

/* The opaque pixel a viewer sees for a backdrop, given the scene pixel behind any glass. Each tint is flattened over
   what lies under it with the 8-bit rounding of flatten(). */
function resolveBackdrop(b, pixel, id) {
  if (!isTint(b)) return opaque(b, 'backdrop');
  if (typeof b.alpha !== 'number' || !(b.alpha >= 0 && b.alpha <= 1)) fail('tint alpha must be 0 to 1 in', id);
  const tint = toColor(b.color);
  const under = b.over === 'scene' ? opaque(pixel, 'scene pixel') : resolveBackdrop(b.over, pixel, id);
  return flatten({ ...tint, a: tint.a * b.alpha }, under);
}

/* The ratio of a foreground on a backdrop. A backdrop with no scene under it is one pixel, as always. A backdrop over
   the scene is judged over a white pixel and over a black pixel, and the lower ratio is the answer. An alpha foreground
   is flattened over each resolved backdrop before the ratio is taken. */
export function worstCase(fg, bg, id = 'pair') {
  const pixels = overScene(bg) ? SCENE_PIXELS : [null];
  let lowest = Infinity;
  for (const pixel of pixels) {
    const backdrop = resolveBackdrop(bg, pixel, id);
    lowest = Math.min(lowest, ratio(flatten(fg, backdrop), backdrop));
  }
  return lowest;
}

/* One contract entry -> its ratio. bg is a color, or { color, alpha, over } for a tint painted over a backdrop, and
   over: 'scene' marks glass over the 3D scene, judged by worstCase. */
export function pairRatio(pair) {
  if (!pair || typeof pair !== 'object') fail('not a contrast pair', pair);
  return worstCase(pair.fg, pair.bg, pair.id);
}

/* The entries below their minimum, sorted by id so the report is stable. Ratios are compared unrounded.
   An entry without a numeric minimum throws: it would otherwise compare false and pass. */
export function failingPairs(pairs) {
  if (!Array.isArray(pairs)) fail('pairs must be a list, got', pairs);
  return pairs
    .map((p) => {
      if (!p || typeof p.id !== 'string' || p.id === '') fail('pair needs an id', p);
      if (typeof p.min !== 'number' || !Number.isFinite(p.min) || p.min <= 1) fail('pair needs a minimum above 1 in', p.id);
      return { id: p.id, ratio: pairRatio(p), min: p.min };
    })
    .filter((r) => r.ratio < r.min)
    .sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0));
}
