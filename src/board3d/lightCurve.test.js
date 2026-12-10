import { describe, it, expect } from 'vitest';
import { daylight, lightState, boltsAllowed, DAYLIGHT_MIN, DAYLIGHT_SPAN, LIGHTNING_MAX_DAYLIGHT, EASE_MS } from './lightCurve.js';

/* The light curve is pure, so it runs in Node. The known answers are those of the UI-SPEC "Light follows the leader". */

describe('constants', () => {
  it('hold the spec values', () => {
    expect(DAYLIGHT_MIN).toBe(0.08);
    expect(DAYLIGHT_SPAN).toBe(0.42);
    expect(LIGHTNING_MAX_DAYLIGHT).toBe(0.4);
    expect(EASE_MS).toBe(2000);
  });
});

describe('daylight (D-05)', () => {
  const KNOWN = [
    [0, 0.08],
    [33, 0.147],
    [67, 0.3],
    [85, 0.384],
    [100, 0.443],
    [130, 0.5],
    [132, 0.5],
  ];
  for (const [leader, want] of KNOWN) {
    it(`gives ${want.toFixed(3)} for leader ${leader}`, () => {
      expect(daylight(leader)).toBeCloseTo(want, 3);
    });
  }

  it('is below 1 for every leader index 0 to 132 and never less than the one before', () => {
    let prev = -Infinity;
    for (let i = 0; i <= 132; i++) {
      const d = daylight(i);
      expect(d).toBeLessThan(1);
      expect(d).toBeGreaterThanOrEqual(prev);
      prev = d;
    }
  });

  it('is 1 only after the win', () => {
    expect(daylight(133, true)).toBe(1);
    expect(daylight(0, true)).toBe(1);
    expect(daylight(133)).toBeLessThan(1);
  });

  it('clamps a leader outside the road and survives a bad number', () => {
    expect(daylight(-5)).toBeCloseTo(0.08, 12);
    expect(daylight(500)).toBeCloseTo(0.5, 12);
    expect(daylight(Number.NaN)).toBeCloseTo(0.08, 12);
  });
});

describe('lightState', () => {
  it('rains hardest in the dark, 0.35 at the top of the curve and not at all in full daylight', () => {
    expect(lightState(0.08).rain).toBeCloseTo(1, 12);
    expect(lightState(0.5).rain).toBeCloseTo(0.35, 12);
    expect(lightState(1).rain).toBe(0);
  });

  it('keeps the spec ranges across the curve: sun -2 to 14 degrees, exposure 0.55 to 0.9', () => {
    const dark = lightState(0.08);
    const top = lightState(0.5);
    expect(dark.sunElevationDeg).toBeCloseTo(-2, 10);
    expect(top.sunElevationDeg).toBeCloseTo(14, 10);
    expect(dark.exposure).toBeCloseTo(0.55, 10);
    expect(top.exposure).toBeCloseTo(0.9, 10);
  });

  it('raises sun, exposure and cloud brightness and lowers the fog with daylight', () => {
    let prev = lightState(DAYLIGHT_MIN);
    for (let d = 0.1; d <= 1.0001; d += 0.05) {
      const s = lightState(Math.min(1, d));
      expect(s.sunElevationDeg).toBeGreaterThan(prev.sunElevationDeg);
      expect(s.exposure).toBeGreaterThan(prev.exposure);
      expect(s.cloudBrightness).toBeGreaterThan(prev.cloudBrightness);
      expect(s.fogDensity).toBeLessThan(prev.fogDensity);
      expect(s.rain).toBeLessThanOrEqual(prev.rain);
      prev = s;
    }
  });

  it('writes into the object it is given and returns it, so a frame allocates nothing', () => {
    const out = {};
    expect(lightState(0.3, out)).toBe(out);
    expect(out).toEqual(lightState(0.3));
  });

  it('is pure and keeps every value finite for any input', () => {
    expect(lightState(0.3)).toEqual(lightState(0.3));
    for (const d of [-1, 0, 0.08, 0.5, 1, 2, Number.NaN]) {
      for (const v of Object.values(lightState(d))) expect(Number.isFinite(v)).toBe(true);
    }
  });
});

describe('boltsAllowed (the lightning gate)', () => {
  it('allows bolts at or below 0.40 and refuses them above it', () => {
    expect(boltsAllowed(0.4, false)).toBe(true);
    expect(boltsAllowed(daylight(88), false)).toBe(true);
    expect(boltsAllowed(daylight(89), false)).toBe(false);
  });

  it('refuses bolts in the finale at any daylight', () => {
    expect(boltsAllowed(0.1, true)).toBe(false);
    expect(boltsAllowed(0.08, true)).toBe(false);
  });
});
