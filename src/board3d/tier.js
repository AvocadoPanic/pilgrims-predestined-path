/* Which graphics tier a session draws, and when it steps down (D-02, D-03).
   This module imports nothing and reads no browser global. Every browser object it needs (a canvas factory, the device
   signals) is handed in, so Vitest's node environment runs all of it, the way settingsStore and sound are built.
   Tiers are 'high', 'low' and 'classic' (the Phase 6 SVG board). The pick happens once, on Start, before any chunk loads.
   During play a frame meter watches the intervals between frames: slow ones lower the render resolution first and then
   the tier, one step at a time, and the tier never goes back up inside a game. */

export const TIERS = ['high', 'low', 'classic'];

/* The first frames compile shaders, so they are thrown away. The first window after them is the start-up probe (60
   frames); every window after that is WINDOW_FRAMES long. A window is slow when its median interval is over
   SLOW_MEDIAN_MS (under about 28 fps). One interval over OUTLIER_MS means the tab was away, not that the device is slow. */
export const DISCARD_FRAMES = 30;
export const WINDOW_FRAMES = 90;
export const SLOW_MEDIAN_MS = 36;
export const OUTLIER_MS = 250;
/* Render resolution, as a share of the full pixel ratio. The first answer to slow frames. */
export const RESOLUTION_STEPS = [1, 0.75, 0.6];
/* Slow windows in a row (after the probe) before the meter acts. */
const SLOW_WINDOWS = 2;

/* Renderer names of software rasterizers. A context on one of these draws, but far too slowly for the scene. */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/* Can this device make a WebGL2 context, and is it a software one? createCanvas returns a fresh canvas-like object.
   With caveat true the context is requested with failIfMajorPerformanceCaveat, so browsers refuse a software
   rasterizer (null); with caveat false (a player who forced High or Low) any WebGL2 context passes. Never throws: a
   factory or a getContext that throws is simply not ok. The probe context is released straight away. */
export function probeWebGL2({ createCanvas, caveat } = {}) {
  try {
    const canvas = createCanvas();
    const options = caveat === true ? { failIfMajorPerformanceCaveat: true } : {};
    const gl = canvas.getContext('webgl2', options);
    if (!gl) return { ok: false, software: false };
    let software = false;
    try {
      const info = typeof gl.getExtension === 'function' ? gl.getExtension('WEBGL_debug_renderer_info') : null;
      if (info) software = SOFTWARE.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)));
    } catch {
      software = false;
    }
    try {
      const lose = typeof gl.getExtension === 'function' ? gl.getExtension('WEBGL_lose_context') : null;
      if (lose) lose.loseContext();
    } catch {
      // the probe context is garbage either way
    }
    return { ok: true, software };
  } catch {
    return { ok: false, software: false };
  }
}

const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);

/* The tier a session starts on. choice is the stored Graphics choice ('auto', 'high', 'low' or 'classic'; anything else
   reads as auto). probe is probeWebGL2's answer; signals is { cores, memory, coarse } and any of them may be missing.
   A stored tier wins over the pick but still needs a WebGL2 context. Auto goes to Classic on a refused or software
   context, to Low on a small phone class device (four or fewer cores on a coarse pointer, or 4 GB or less of memory),
   and to High otherwise. A missing signal never lowers the tier (D-02). */
export function pickTier({ choice, probe, signals } = {}) {
  if (choice === 'classic') return 'classic';
  if (!probe || probe.ok !== true) return 'classic';
  if (choice === 'high') return 'high';
  if (choice === 'low') return 'low';
  if (probe.software === true) return 'classic';
  const s = signals || {};
  if (isNumber(s.cores) && s.cores <= 4 && s.coarse === true) return 'low';
  if (isNumber(s.memory) && s.memory <= 4) return 'low';
  return 'high';
}

/* One tier down; Classic is the floor. */
export function stepDown(tier) {
  if (tier === 'high') return 'low';
  if (tier === 'low') return 'classic';
  return 'classic';
}

/* The median of the first n numbers of a typed array, sorting that part in place. */
function medianInPlace(buf, n) {
  if (n === 0) return 0;
  const part = buf.subarray(0, n);
  part.sort();
  const mid = n >> 1;
  return n % 2 === 1 ? part[mid] : (part[mid - 1] + part[mid]) / 2;
}

/* The median of a ring of recent intervals (count of them are filled), without touching the ring. Used for the
   data-frame-ms readout, so it is called a few times a second, never per frame. */
export function rollingMedian(ring, count) {
  const n = Math.min(count, ring.length);
  if (n === 0) return 0;
  return medianInPlace(Float64Array.from(ring.subarray ? ring.subarray(0, n) : ring.slice(0, n)), n);
}

/* The frame meter's state. resolution is the index into RESOLUTION_STEPS the world is drawing at. The state is mutated
   by meterStep and reused (a frame loop must not allocate), and so is the object meterStep returns. */
export function createMeterState(resolution = 0) {
  const state = {
    seen: 0,
    probed: false,
    n: 0,
    buf: new Float64Array(WINDOW_FRAMES),
    slow: 0,
    res: Math.max(0, Math.min(RESOLUTION_STEPS.length - 1, resolution | 0)),
    out: null,
  };
  state.out = { state, action: 'none' };
  return state;
}

/* The meter acts: one more resolution step, or, with the resolution already at its lowest, one tier down. */
function act(state) {
  state.slow = 0;
  state.n = 0;
  if (state.res < RESOLUTION_STEPS.length - 1) {
    state.res += 1;
    state.out.action = 'resolution';
  } else {
    state.out.action = 'tier';
  }
  return state.out;
}

/* Feeds one frame interval (ms). opts.hidden is true while the tab is hidden and opts.busy while a directed shot or
   the finale runs; a window holding such a frame, or any interval over OUTLIER_MS, is dropped, neither slow nor fast.
   Returns { state, action }: action is 'none', 'resolution' (draw at RESOLUTION_STEPS[state.res] from now on) or
   'tier' (step one tier down). Fast frames never produce an action that raises anything, so nothing ever steps up.
   A slow start-up probe acts at once; after that two slow windows in a row are needed. */
export function meterStep(state, intervalMs, opts) {
  const out = state.out;
  out.action = 'none';
  const hidden = opts !== undefined && opts !== null && opts.hidden === true;
  const busy = opts !== undefined && opts !== null && opts.busy === true;
  const bad = hidden || busy || !isNumber(intervalMs) || intervalMs < 0 || intervalMs > OUTLIER_MS;
  if (bad) {
    state.n = 0;
    return out;
  }
  if (state.seen < DISCARD_FRAMES) {
    state.seen += 1;
    return out;
  }
  state.buf[state.n] = intervalMs;
  state.n += 1;
  const need = state.probed ? WINDOW_FRAMES : WINDOW_FRAMES - DISCARD_FRAMES;
  if (state.n < need) return out;
  const median = medianInPlace(state.buf, state.n);
  state.n = 0;
  const slow = median > SLOW_MEDIAN_MS;
  if (!state.probed) {
    state.probed = true;
    return slow ? act(state) : out;
  }
  if (!slow) {
    state.slow = 0;
    return out;
  }
  state.slow += 1;
  return state.slow >= SLOW_WINDOWS ? act(state) : out;
}
