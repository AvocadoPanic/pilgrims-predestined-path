import { describe, it, expect } from 'vitest';
import { FULL, TIER_BUDGETS, bigScreenScaleFor, budgetFor, countsFor, pixelRatioFor, snapToTexel } from './budgets.js';
import { SCENERY_BUDGET, MIST_BUDGET } from './scenery.js';

describe('TIER_BUDGETS: what each tier spends (D-03)', () => {
  it('keeps 35% of the grass and half the trees on Low, all of them on High', () => {
    expect(TIER_BUDGETS.high.grass).toBe(1);
    expect(TIER_BUDGETS.high.trees).toBe(1);
    expect(TIER_BUDGETS.low.grass).toBe(0.35);
    expect(TIER_BUDGETS.low.trees).toBe(0.5);
  });

  it('draws bloom on High and none on Low', () => {
    expect(TIER_BUDGETS.high.bloom).toBe(true);
    expect(TIER_BUDGETS.low.bloom).toBe(false);
    expect(TIER_BUDGETS.high.bloomMips).toBe(3);
    expect(TIER_BUDGETS.low.bloomMips).toBe(0);
  });

  it('gives the sun shadow 2048 texels on High and 1024 on Low, updated every second frame', () => {
    expect(TIER_BUDGETS.high.shadowSize).toBe(2048);
    expect(TIER_BUDGETS.low.shadowSize).toBe(1024);
    expect(TIER_BUDGETS.high.shadowEvery).toBe(2);
    expect(TIER_BUDGETS.low.shadowEvery).toBe(2);
  });

  it('reflects the sky in the pond on High and draws a flat disc on Low', () => {
    expect(TIER_BUDGETS.high.pond).toBe('water');
    expect(TIER_BUDGETS.low.pond).toBe('disc');
  });

  it('draws 60% of the rain on Low and all of it on High', () => {
    expect(TIER_BUDGETS.high.rain).toBe(1);
    expect(TIER_BUDGETS.low.rain).toBe(0.6);
    expect(countsFor('high').rain).toBe(FULL.rain);
    expect(countsFor('low').rain).toBe(1920);
  });

  it('caps the pixel ratio at 1.5 on a coarse pointer on both tiers and at 2 on a fine pointer on High', () => {
    expect(TIER_BUDGETS.high.maxPixelRatio).toEqual({ coarse: 1.5, fine: 2 });
    expect(TIER_BUDGETS.low.maxPixelRatio.coarse).toBe(1.5);
    expect(TIER_BUDGETS.low.maxPixelRatio.fine).toBeLessThanOrEqual(1.5);
  });

  it('reads Classic and anything unknown as High', () => {
    expect(budgetFor('low')).toBe(TIER_BUDGETS.low);
    expect(budgetFor('high')).toBe(TIER_BUDGETS.high);
    expect(budgetFor('classic')).toBe(TIER_BUDGETS.high);
    expect(budgetFor(undefined)).toBe(TIER_BUDGETS.high);
  });

  it('is the one source of the scenery counts (scenery.js reads the same numbers)', () => {
    expect(SCENERY_BUDGET.high).toEqual({ grass: FULL.grass, trees: FULL.trees, rocks: FULL.rocks });
    expect(SCENERY_BUDGET.low).toEqual({ grass: Math.round(FULL.grass * 0.35), trees: Math.round(FULL.trees * 0.5), rocks: Math.round(FULL.rocks * 0.5) });
    expect(MIST_BUDGET).toEqual({ high: TIER_BUDGETS.high.mist, low: TIER_BUDGETS.low.mist });
  });

  it('asks for fewer of everything on Low than on High', () => {
    const h = countsFor('high');
    const l = countsFor('low');
    for (const k of ['grass', 'trees', 'rocks', 'rain', 'mist']) expect(l[k]).toBeLessThan(h[k]);
    expect(TIER_BUDGETS.low.shadowSize).toBeLessThan(TIER_BUDGETS.high.shadowSize);
  });
});

describe('pixelRatioFor: the cap on the pixel ratio', () => {
  it('caps High at 1.5 on a coarse pointer and at 2 on a fine one', () => {
    expect(pixelRatioFor('high', 3, true)).toBe(1.5);
    expect(pixelRatioFor('high', 3, false)).toBe(2);
  });

  it('keeps the device ratio when it is under the cap and never goes under 1', () => {
    expect(pixelRatioFor('low', 1, false)).toBe(1);
    expect(pixelRatioFor('high', 1.25, true)).toBe(1.25);
    expect(pixelRatioFor('high', 0.5, false)).toBe(1);
  });

  it('caps Low at 1.5 on every pointer', () => {
    expect(pixelRatioFor('low', 3, true)).toBe(1.5);
    expect(pixelRatioFor('low', 3, false)).toBe(1.5);
  });

  it('reads a ratio that is not a positive number as 1', () => {
    for (const bad of [undefined, null, NaN, 0, -2, '2', Infinity]) expect(pixelRatioFor('high', bad, false)).toBe(1);
  });
});

describe('bigScreenScaleFor: a big drawing buffer is drawn a little smaller', () => {
  it('draws up to 1.5 million pixels in full and anything beyond at 85% across', () => {
    expect(bigScreenScaleFor('high', 1280 * 720)).toBe(1);
    expect(bigScreenScaleFor('high', 1500000)).toBe(1);
    expect(bigScreenScaleFor('high', 1920 * 1080)).toBe(0.85);
    expect(bigScreenScaleFor('high', 3840 * 2160)).toBe(0.85);
  });

  it('leaves a phone alone on Low (390 x 844 at ratio 1.5 is 0.74 million pixels)', () => {
    expect(bigScreenScaleFor('low', 585 * 1266)).toBe(1);
  });

  it('reads a pixel count that is not a number as 1', () => {
    for (const bad of [undefined, null, NaN, '3000000', Infinity]) expect(bigScreenScaleFor('high', bad)).toBe(1);
  });
});

describe('snapToTexel: the shadow follows the view in whole texels', () => {
  const OFFSET = { x: -6, y: 14, z: 8 };
  const TEXEL = 40 / 2048;

  // the coordinates of a point along the light's sideways and upward axes, as three's lookAt orients the shadow camera
  const axes = (offset) => {
    const len = Math.hypot(offset.x, offset.y, offset.z);
    const z = { x: offset.x / len, y: offset.y / len, z: offset.z / len };
    const xr = { x: z.z, y: 0, z: -z.x };
    const xl = Math.hypot(xr.x, xr.z);
    const x = { x: xr.x / xl, y: 0, z: xr.z / xl };
    const y = { x: z.y * x.z - z.z * x.y, y: z.z * x.x - z.x * x.z, z: z.x * x.y - z.y * x.x };
    return { x, y, z };
  };
  const along = (p, a) => p.x * a.x + p.y * a.y + p.z * a.z;

  it('lands every point on a whole number of texels along both light axes', () => {
    const b = axes(OFFSET);
    for (const p of [{ x: 3.14159, y: 0, z: -7.7 }, { x: -12.3, y: 0.4, z: 20.01 }, { x: 0, y: 0, z: 0 }, { x: 55.5, y: 0, z: -41.2 }]) {
      const s = snapToTexel(p, OFFSET, TEXEL);
      for (const a of [b.x, b.y]) {
        const n = along(s, a) / TEXEL;
        expect(Math.abs(n - Math.round(n))).toBeLessThan(1e-6);
      }
    }
  });

  it('moves a point by under a texel in each light axis and keeps its distance along the light', () => {
    const b = axes(OFFSET);
    const p = { x: 3.14159, y: 0, z: -7.7 };
    const s = snapToTexel(p, OFFSET, TEXEL);
    expect(Math.abs(along(s, b.x) - along(p, b.x))).toBeLessThanOrEqual(TEXEL / 2 + 1e-9);
    expect(Math.abs(along(s, b.y) - along(p, b.y))).toBeLessThanOrEqual(TEXEL / 2 + 1e-9);
    expect(along(s, b.z)).toBeCloseTo(along(p, b.z), 9);
  });

  it('is the same point for two points inside one texel, and does not creep when applied twice', () => {
    const base = snapToTexel({ x: 1.0001, y: 0, z: 2.0001 }, OFFSET, TEXEL);
    const bx = axes(OFFSET);
    // two points a third of a texel either side of a grid point, along the light's sideways and upward axes
    const near = (kx, ky) => ({ x: base.x + (bx.x.x * kx + bx.y.x * ky) * TEXEL, y: base.y + (bx.x.y * kx + bx.y.y * ky) * TEXEL, z: base.z + (bx.x.z * kx + bx.y.z * ky) * TEXEL });
    const a = snapToTexel(near(0.3, -0.3), OFFSET, TEXEL);
    const b = snapToTexel(near(-0.3, 0.3), OFFSET, TEXEL);
    expect(a.x).toBeCloseTo(base.x, 9);
    expect(b.x).toBeCloseTo(base.x, 9);
    expect(b.z).toBeCloseTo(a.z, 9);
    const again = snapToTexel(a, OFFSET, TEXEL);
    expect(again.x).toBeCloseTo(a.x, 9);
    expect(again.y).toBeCloseTo(a.y, 9);
    expect(again.z).toBeCloseTo(a.z, 9);
  });

  it('leaves a point alone for a texel size that is not positive, and writes into the object it is given', () => {
    const p = { x: 1.23, y: 4.56, z: 7.89 };
    expect(snapToTexel(p, OFFSET, 0)).toEqual(p);
    const out = { x: 0, y: 0, z: 0 };
    expect(snapToTexel(p, OFFSET, TEXEL, out)).toBe(out);
  });
});
