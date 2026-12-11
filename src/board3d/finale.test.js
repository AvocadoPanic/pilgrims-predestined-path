import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { FINALE, finaleState, finaleView } from './finale.js';

const KEYS = ['rain', 'bars', 'daylight', 'cameraT', 'endBlock'];

describe('FINALE (D-08, UI-SPEC "Finale at Glorification")', () => {
  it('holds the timeline of the spec, about 7 seconds and never more than 8', () => {
    expect(FINALE).toEqual({
      totalMs: 7000,
      maxMs: 8000,
      stormEndMs: 1000,
      barsInMs: [500, 1700],
      daylightMs: [1000, 4000],
      cameraMs: [500, 5500],
      endBlockAtMs: 6000,
      endFadeMs: 800,
    });
    expect(FINALE.totalMs).toBeLessThanOrEqual(FINALE.maxMs);
    expect(FINALE.endBlockAtMs + FINALE.endFadeMs).toBeLessThan(FINALE.maxMs);
  });
});

describe('finaleState', () => {
  it('starts in the storm: rain 1, nothing else begun', () => {
    const s = finaleState(0);
    expect(s).toEqual({ rain: 1, bars: 0, daylight: 0, cameraT: 0, endBlock: 0 });
  });

  it('has the rain gone at 1.0 s', () => {
    expect(finaleState(1000).rain).toBe(0);
    expect(finaleState(500).rain).toBeGreaterThan(0);
    expect(finaleState(500).rain).toBeLessThan(1);
  });

  it('slides the bars in over 0.5 to 1.7 s', () => {
    expect(finaleState(500).bars).toBe(0);
    expect(finaleState(1100).bars).toBeGreaterThan(0);
    expect(finaleState(1100).bars).toBeLessThan(1);
    expect(finaleState(1700).bars).toBe(1);
  });

  it('raises the daylight over 1.0 to 4.0 s', () => {
    expect(finaleState(1000).daylight).toBe(0);
    expect(finaleState(2500).daylight).toBeGreaterThan(0);
    expect(finaleState(2500).daylight).toBeLessThan(1);
    expect(finaleState(4000).daylight).toBe(1);
  });

  it('rises the camera over 0.5 to 5.5 s', () => {
    expect(finaleState(500).cameraT).toBe(0);
    expect(finaleState(3000).cameraT).toBeGreaterThan(0);
    expect(finaleState(3000).cameraT).toBeLessThan(1);
    expect(finaleState(5500).cameraT).toBe(1);
  });

  it('starts the end block at 6.0 s and has it whole by 6.8 s', () => {
    expect(finaleState(5999).endBlock).toBe(0);
    expect(finaleState(6000).endBlock).toBe(0);
    expect(finaleState(6100).endBlock).toBeGreaterThan(0);
    expect(finaleState(6400).endBlock).toBeGreaterThan(0);
    expect(finaleState(6400).endBlock).toBeLessThan(1);
    expect(finaleState(6800).endBlock).toBe(1);
  });

  it('equals the final state at 8 s and after', () => {
    const last = { rain: 0, bars: 1, daylight: 1, cameraT: 1, endBlock: 1 };
    expect(finaleState(8000)).toEqual(last);
    expect(finaleState(12000)).toEqual(last);
    expect(finaleState(1e9)).toEqual(last);
    expect(finaleState(FINALE.totalMs)).toEqual(last);
  });

  it('keeps every value between 0 and 1, never lets one fall (and never lets the rain rise), every 10 ms to 9 s', () => {
    let prev = finaleState(0);
    for (let t = 0; t <= 9000; t += 10) {
      const s = finaleState(t);
      for (const k of KEYS) {
        expect(s[k]).toBeGreaterThanOrEqual(0);
        expect(s[k]).toBeLessThanOrEqual(1);
        expect(Number.isFinite(s[k])).toBe(true);
      }
      expect(s.rain).toBeLessThanOrEqual(prev.rain);
      for (const k of ['bars', 'daylight', 'cameraT', 'endBlock']) expect(s[k]).toBeGreaterThanOrEqual(prev[k]);
      prev = { ...s };
    }
  });

  it('answers a time before the start, or no time at all, with the start', () => {
    const start = finaleState(0);
    expect(finaleState(-250)).toEqual(start);
    expect(finaleState(Number.NaN)).toEqual(start);
    expect(finaleState(undefined)).toEqual(start);
  });

  it('writes into the object it is given, so a frame allocates nothing', () => {
    const out = {};
    const back = finaleState(3000, out);
    expect(back).toBe(out);
    expect(out.cameraT).toBeGreaterThan(0);
    finaleState(0, out);
    expect(out.cameraT).toBe(0);
  });
});

describe('finaleView: what the screen does about the finale', () => {
  const base = { phase: 'end', road: true, motion: 'full', over: false, holding: false };

  it('is none while the game is still in play or on the setup screen', () => {
    expect(finaleView({ ...base, phase: 'play' })).toBe('none');
    expect(finaleView({ ...base, phase: 'setup' })).toBe('none');
  });

  it('waits (none) while the winning move is still being shown, then plays', () => {
    expect(finaleView({ ...base, holding: true })).toBe('none');
    expect(finaleView(base)).toBe('playing');
  });

  it('is done once a tap or the timeline has ended it, even in the middle of the winning move', () => {
    expect(finaleView({ ...base, over: true })).toBe('done');
    expect(finaleView({ ...base, over: true, holding: true })).toBe('done');
  });

  it('goes straight to done on the Classic board and under reduced motion', () => {
    expect(finaleView({ ...base, road: false })).toBe('done');
    expect(finaleView({ ...base, road: false, holding: true })).toBe('done');
    expect(finaleView({ ...base, motion: 'reduce' })).toBe('done');
    expect(finaleView({ ...base, motion: 'reduce', holding: true })).toBe('done');
  });
});

describe('the module stays pure', () => {
  it('imports nothing and reads no browser global', () => {
    const src = readFileSync(new URL('./finale.js', import.meta.url), 'utf8');
    expect(src).not.toMatch(/^\s*import\s/m);
    expect(src).not.toMatch(/\b(window|document|performance|navigator)\b/);
  });
});
