import { describe, it, expect } from 'vitest';
import { parseColor, ratio, pairRatio, failingPairs } from './contrast.js';
import { CONTRAST_PAIRS } from './tokens.js';

// The LAY-04 math gate: every text color and its backdrop in the design contract is data in the tokens
// module, and this file fails the build when a pair computes under its minimum (D-17).
const round2 = (n) => Math.round(n * 100) / 100;
const pair = (id) => {
  const p = CONTRAST_PAIRS.find((x) => x.id === id);
  if (!p) throw new Error('no contrast pair named ' + id);
  return p;
};

describe('contrast contract (LAY-04)', () => {
  it('has pairs to check (Edge LAY-04 empty)', () => {
    expect(CONTRAST_PAIRS.length).toBeGreaterThan(0);
  });

  it('no pair is under its minimum', () => {
    expect(failingPairs(CONTRAST_PAIRS)).toEqual([]);
  });

  it('reproduces the printed ratios to two decimals', () => {
    expect(round2(pairRatio(pair('text-on-surface')))).toBe(15.17);
    expect(round2(pairRatio(pair('muted-on-high')))).toBe(5.26);
  });
});

describe('contrast math', () => {
  it('refuses a color it cannot parse (Edge LAY-04 encoding)', () => {
    expect(() => parseColor('gold')).toThrow('contrast: cannot parse color gold');
    expect(() => parseColor('')).toThrow('contrast: cannot parse color');
  });

  it('gives the same ratio in either order (Edge LAY-04 ordering)', () => {
    const a = '#f0e6d3';
    const b = '#1a0e16';
    expect(ratio(a, b)).toBe(ratio(b, a));
    expect(round2(ratio('#ffffff', '#000000'))).toBe(21);
  });
});
