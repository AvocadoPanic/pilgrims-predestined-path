import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  TIERS,
  DISCARD_FRAMES,
  WINDOW_FRAMES,
  SLOW_MEDIAN_MS,
  OUTLIER_MS,
  RESOLUTION_STEPS,
  pickTier,
  probeWebGL2,
  stepDown,
  createMeterState,
  meterStep,
  rollingMedian,
} from './tier.js';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8').replace(/\r/g, '');

const OK = { ok: true, software: false };
const SOFT = { ok: true, software: true };
const NO = { ok: false, software: false };

describe('the contract constants', () => {
  it('match the plan', () => {
    expect(TIERS).toEqual(['high', 'low', 'classic']);
    expect(DISCARD_FRAMES).toBe(30);
    expect(WINDOW_FRAMES).toBe(90);
    expect(SLOW_MEDIAN_MS).toBe(36);
    expect(OUTLIER_MS).toBe(250);
    expect(RESOLUTION_STEPS).toEqual([1, 0.75, 0.6]);
  });

  it('the module imports nothing and names no browser global', () => {
    const src = read('./tier.js');
    expect(/^\s*import\s/m.test(src)).toBe(false);
    expect(/\b(window|document|navigator|localStorage)\b/.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))).toBe(false);
  });
});

describe('pickTier (D-02)', () => {
  it('a stored classic is classic whatever the device is', () => {
    expect(pickTier({ choice: 'classic', probe: OK, signals: {} })).toBe('classic');
  });

  it('a stored high needs a context and then wins over every signal and a software renderer', () => {
    expect(pickTier({ choice: 'high', probe: OK, signals: { cores: 2, memory: 1, coarse: true } })).toBe('high');
    expect(pickTier({ choice: 'high', probe: SOFT, signals: {} })).toBe('high');
    expect(pickTier({ choice: 'high', probe: NO, signals: {} })).toBe('classic');
  });

  it('a stored low needs a context too', () => {
    expect(pickTier({ choice: 'low', probe: OK, signals: {} })).toBe('low');
    expect(pickTier({ choice: 'low', probe: NO, signals: {} })).toBe('classic');
  });

  it('auto with no usable context or a software renderer is classic', () => {
    expect(pickTier({ choice: 'auto', probe: NO, signals: {} })).toBe('classic');
    expect(pickTier({ choice: 'auto', probe: SOFT, signals: {} })).toBe('classic');
    expect(pickTier({ choice: 'auto', signals: {} })).toBe('classic');
  });

  it('auto starts low on four or fewer cores with a coarse pointer, or on 4 GB or less', () => {
    expect(pickTier({ choice: 'auto', probe: OK, signals: { cores: 4, coarse: true } })).toBe('low');
    expect(pickTier({ choice: 'auto', probe: OK, signals: { cores: 2, coarse: true } })).toBe('low');
    expect(pickTier({ choice: 'auto', probe: OK, signals: { memory: 4 } })).toBe('low');
    expect(pickTier({ choice: 'auto', probe: OK, signals: { memory: 2 } })).toBe('low');
  });

  it('auto stays high on a desktop class device', () => {
    expect(pickTier({ choice: 'auto', probe: OK, signals: { cores: 4, coarse: false } })).toBe('high');
    expect(pickTier({ choice: 'auto', probe: OK, signals: { cores: 8, coarse: true } })).toBe('high');
    expect(pickTier({ choice: 'auto', probe: OK, signals: { memory: 8 } })).toBe('high');
  });

  it('missing signals never lower the tier', () => {
    expect(pickTier({ choice: 'auto', probe: OK, signals: { cores: undefined, memory: undefined } })).toBe('high');
    expect(pickTier({ choice: 'auto', probe: OK, signals: {} })).toBe('high');
    expect(pickTier({ choice: 'auto', probe: OK })).toBe('high');
    expect(pickTier({ choice: 'auto', probe: OK, signals: { cores: 'many', memory: null, coarse: true } })).toBe('high');
    expect(pickTier({ choice: 'auto', probe: OK, signals: { cores: 4 } })).toBe('high');
  });

  it('an unknown choice reads as auto', () => {
    expect(pickTier({ choice: 'ultra', probe: OK, signals: { memory: 2 } })).toBe('low');
    expect(pickTier({ choice: undefined, probe: OK, signals: {} })).toBe('high');
  });
});

describe('probeWebGL2', () => {
  const factory = (getContext) => () => ({ getContext });

  it('a getContext that returns null is not ok', () => {
    expect(probeWebGL2({ createCanvas: factory(() => null), caveat: false })).toEqual({ ok: false, software: false });
  });

  it('a throwing getContext or factory is not ok and does not throw', () => {
    expect(probeWebGL2({ createCanvas: factory(() => { throw new Error('no'); }), caveat: true })).toEqual({ ok: false, software: false });
    expect(probeWebGL2({ createCanvas: () => { throw new Error('no document'); }, caveat: true })).toEqual({ ok: false, software: false });
    expect(probeWebGL2({})).toEqual({ ok: false, software: false });
  });

  it('a context is ok', () => {
    expect(probeWebGL2({ createCanvas: factory(() => ({})), caveat: false })).toEqual({ ok: true, software: false });
  });

  it('asks for webgl2 and passes failIfMajorPerformanceCaveat only when caveat is true', () => {
    const seen = [];
    const make = factory((kind, options) => {
      seen.push([kind, options]);
      return {};
    });
    probeWebGL2({ createCanvas: make, caveat: true });
    probeWebGL2({ createCanvas: make, caveat: false });
    expect(seen[0]).toEqual(['webgl2', { failIfMajorPerformanceCaveat: true }]);
    expect(seen[1][0]).toBe('webgl2');
    expect(seen[1][1].failIfMajorPerformanceCaveat).toBeUndefined();
  });

  it('names a software renderer and releases the probe context', () => {
    let lost = 0;
    const gl = {
      getExtension: (name) => (name === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 7 } : { loseContext: () => { lost += 1; } }),
      getParameter: () => 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)',
    };
    expect(probeWebGL2({ createCanvas: factory(() => gl), caveat: false })).toEqual({ ok: true, software: true });
    expect(lost).toBe(1);
    const hw = { ...gl, getParameter: () => 'ANGLE (Intel, Intel(R) HD Graphics 4600 Direct3D11 vs_5_0 ps_5_0, D3D11)' };
    expect(probeWebGL2({ createCanvas: factory(() => hw), caveat: false })).toEqual({ ok: true, software: false });
  });
});

describe('stepDown', () => {
  it('goes high to low to classic and stops there', () => {
    expect(stepDown('high')).toBe('low');
    expect(stepDown('low')).toBe('classic');
    expect(stepDown('classic')).toBe('classic');
  });
});

/* Feeds count frames of the same interval and returns the last non-none action seen (and how many acted). */
function feed(state, count, ms, opts) {
  const actions = [];
  for (let i = 0; i < count; i++) {
    const r = meterStep(state, ms, opts);
    if (r.action !== 'none') actions.push(r.action);
  }
  return actions;
}

/* A started meter past its discard and a fast probe: the next window is a 90 frame step-down window. */
function steady(res = 0) {
  const state = createMeterState(res);
  expect(feed(state, DISCARD_FRAMES, 16)).toEqual([]);
  expect(feed(state, WINDOW_FRAMES - DISCARD_FRAMES, 16)).toEqual([]);
  return state;
}

describe('meterStep (D-03)', () => {
  it('thirty discarded frames produce no action, however slow', () => {
    const state = createMeterState();
    expect(feed(state, DISCARD_FRAMES, 200)).toEqual([]);
  });

  it('after the discard, 60 slow frames are a slow probe and give a resolution step', () => {
    const state = createMeterState();
    feed(state, DISCARD_FRAMES, 50);
    expect(feed(state, 59, 50)).toEqual([]);
    expect(meterStep(state, 50).action).toBe('resolution');
    expect(RESOLUTION_STEPS[state.res]).toBe(0.75);
  });

  it('a fast probe gives nothing, and fast frames never act', () => {
    const state = createMeterState();
    expect(feed(state, 1000, 16)).toEqual([]);
    expect(state.res).toBe(0);
  });

  it('with the resolution already at 0.6 a slow probe gives a tier step', () => {
    const state = createMeterState(2);
    feed(state, DISCARD_FRAMES, 50);
    expect(feed(state, 60, 50)).toEqual(['tier']);
  });

  it('one slow window and one fast window give nothing', () => {
    const state = steady();
    expect(feed(state, WINDOW_FRAMES, 50)).toEqual([]);
    expect(feed(state, WINDOW_FRAMES, 16)).toEqual([]);
    expect(feed(state, WINDOW_FRAMES, 50)).toEqual([]);
    expect(feed(state, WINDOW_FRAMES, 16)).toEqual([]);
  });

  it('two consecutive slow windows after the probe give a resolution step, then the next pair another, then a tier', () => {
    const state = steady();
    expect(feed(state, WINDOW_FRAMES, 50)).toEqual([]);
    expect(feed(state, WINDOW_FRAMES, 50)).toEqual(['resolution']);
    expect(RESOLUTION_STEPS[state.res]).toBe(0.75);
    expect(feed(state, 2 * WINDOW_FRAMES, 50)).toEqual(['resolution']);
    expect(RESOLUTION_STEPS[state.res]).toBe(0.6);
    expect(feed(state, 2 * WINDOW_FRAMES, 50)).toEqual(['tier']);
    expect(state.res).toBe(2);
  });

  it('a median at the threshold is not slow', () => {
    const state = steady();
    expect(feed(state, 4 * WINDOW_FRAMES, SLOW_MEDIAN_MS)).toEqual([]);
  });

  it('judges a window by its median, not by a few slow frames', () => {
    const state = steady();
    for (let w = 0; w < 4; w++) {
      for (let i = 0; i < WINDOW_FRAMES; i++) {
        expect(meterStep(state, i < 20 ? 120 : 16).action).toBe('none');
      }
    }
  });

  it('a window holding one interval over 250 ms is ignored', () => {
    const state = steady();
    feed(state, WINDOW_FRAMES - 1, 50);
    expect(meterStep(state, OUTLIER_MS + 1).action).toBe('none');
    feed(state, WINDOW_FRAMES - 1, 50);
    expect(meterStep(state, OUTLIER_MS + 1).action).toBe('none');
    expect(feed(state, 3 * WINDOW_FRAMES, 16)).toEqual([]);
    // the ignored windows did not count as slow ones, so one real slow window is still not enough
    expect(feed(state, WINDOW_FRAMES, 50)).toEqual([]);
  });

  it('a window fed with hidden true or busy true is ignored', () => {
    const hiddenRun = steady();
    feed(hiddenRun, 40, 50);
    feed(hiddenRun, 1, 50, { hidden: true });
    feed(hiddenRun, 49, 50);
    expect(feed(hiddenRun, 2 * WINDOW_FRAMES - 1, 50)).toEqual(['resolution']);
    const busyRun = steady();
    expect(feed(busyRun, 5 * WINDOW_FRAMES, 50, { busy: true })).toEqual([]);
    expect(busyRun.res).toBe(0);
  });

  it('non-finite and negative intervals are ignored', () => {
    const state = steady();
    expect(feed(state, 400, Number.NaN)).toEqual([]);
    expect(feed(state, 400, -5)).toEqual([]);
  });

  it('a long fast run never produces an action of any kind', () => {
    const state = createMeterState();
    expect(feed(state, 5000, 10)).toEqual([]);
    expect(state.res).toBe(0);
  });
});

describe('rollingMedian', () => {
  it('is the median of the filled part and leaves the ring alone', () => {
    const ring = Float64Array.from([30, 10, 20, 99, 99]);
    expect(rollingMedian(ring, 3)).toBe(20);
    expect(rollingMedian(ring, 0)).toBe(0);
    expect(Array.from(ring)).toEqual([30, 10, 20, 99, 99]);
    expect(rollingMedian(Float64Array.from([10, 20, 30, 40]), 4)).toBe(25);
  });
});
