import { describe, it, expect } from 'vitest';
import { parseColor, flatten, luminance, ratio, pairRatio, failingPairs } from './contrast.js';
import { CONTRAST_PAIRS, FORBIDDEN_PAIRS } from './tokens.js';

// The LAY-04 math gate: every text color and its backdrop in the design contract is data in the tokens
// module, and this file fails the build when a pair computes under its minimum (D-17).
const round2 = (n) => Math.round(n * 100) / 100;
const pair = (id) => {
  const p = CONTRAST_PAIRS.find((x) => x.id === id);
  if (!p) throw new Error('no contrast pair named ' + id);
  return p;
};

// The ratios as the UI-SPEC "Contrast contract" table prints them, one per pair id. A pair added to the
// tokens module needs a row here, and a row here needs a pair, so the table and the data cannot drift apart.
// Four rows are not in the UI-SPEC table: the trapped line and the trap dot on the deck back (plan 06-16).
const PRINTED = {
  'text-on-bg': 16.27, 'text-on-surface': 15.17, 'text-on-low': 15.7, 'text-on-high': 14.2,
  'muted-on-bg': 6.03, 'muted-on-surface': 5.62, 'muted-on-low': 5.82, 'muted-on-high': 5.26,
  'accent-on-bg': 9, 'accent-on-surface': 8.39, 'accent-on-low': 8.68, 'accent-on-high': 7.85,
  'message-on-surface': 8.13, 'message-on-low': 8.42, 'message-on-high': 7.61,
  'muted-on-deck-back': 4.92, 'muted-on-correct-tint': 5.01, 'text-on-deck-back': 13.26,
  'accent-on-deck-back': 7.33, 'accent-on-selected-surface': 5.9, 'accent-on-selected-high': 5.41,
  'setback-on-surface': 6.42, 'setback-on-low': 6.64, 'setback-on-high': 6.01, 'setback-on-halo': 6.89,
  'stuck-on-surface': 7.99, 'stuck-on-low': 8.27, 'stuck-on-high': 7.48,
  'pilgrim-0-tint-on-high': 5.1, 'pilgrim-1-tint-on-high': 5, 'pilgrim-2-tint-on-high': 5.05, 'pilgrim-3-tint-on-high': 6.12,
  'cta-ink-on-gold-light': 8.6, 'cta-ink-on-gold-dark': 7.02,
  'text-on-card-face': 8.96,
  'text-on-pilgrim-0-field': 5.53, 'text-on-pilgrim-1-field': 5.55, 'text-on-pilgrim-2-field': 5.51, 'text-on-pilgrim-3-field': 5.59,
  'pilgrim-0-ink-on-fill': 5.44, 'pilgrim-1-ink-on-fill': 5.07, 'pilgrim-2-ink-on-fill': 4.72, 'pilgrim-3-ink-on-fill': 6.7,
  'text-on-halo': 16.27, 'muted-on-halo': 6.03, 'accent-on-halo': 9,
  'dot-orange-on-high': 5.77, 'dot-blue-on-high': 5.26, 'dot-green-on-high': 5.65,
  'dot-orange-on-deck-back': 5.39, 'dot-blue-on-deck-back': 4.91, 'dot-green-on-deck-back': 5.27,
};

// The only pairs allowed a 3:1 minimum: the trap dot, a non-text mark, in its three board colors, on the active
// standings row and on the deck back.
const NON_TEXT_MARKS = ['dot-blue-on-deck-back', 'dot-blue-on-high', 'dot-green-on-deck-back', 'dot-green-on-high', 'dot-orange-on-deck-back', 'dot-orange-on-high'];

describe('contrast contract (LAY-04)', () => {
  it('has at least 40 pairs with unique ids (Edge LAY-04 empty)', () => {
    expect(CONTRAST_PAIRS.length).toBeGreaterThanOrEqual(40);
    const ids = CONTRAST_PAIRS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('no pair is under its minimum', () => {
    expect(failingPairs(CONTRAST_PAIRS)).toEqual([]);
  });

  it('holds text at 4.5 and only the listed non-text marks at 3', () => {
    const below = CONTRAST_PAIRS.filter((p) => p.min !== 4.5);
    expect(below.map((p) => p.id).sort()).toEqual(NON_TEXT_MARKS);
    expect(below.map((p) => p.min)).toEqual([3, 3, 3, 3, 3, 3]);
  });

  it('reproduces the six ratios the plan names to two decimals', () => {
    expect(round2(pairRatio(pair('text-on-surface')))).toBe(15.17);
    expect(round2(pairRatio(pair('muted-on-high')))).toBe(5.26);
    expect(round2(pairRatio(pair('accent-on-selected-high')))).toBe(5.41);
    expect(round2(pairRatio(pair('pilgrim-2-tint-on-high')))).toBe(5.05);
    expect(round2(pairRatio(pair('text-on-pilgrim-2-field')))).toBe(5.51);
    expect(round2(pairRatio(pair('pilgrim-2-ink-on-fill')))).toBe(4.72);
  });

  it('reproduces every ratio the contract table prints', () => {
    const computed = Object.fromEntries(CONTRAST_PAIRS.map((p) => [p.id, round2(pairRatio(p))]));
    expect(computed).toEqual(PRINTED);
  });

  it('keeps the ruled-out pairs under 4.5', () => {
    expect(FORBIDDEN_PAIRS.map((p) => p.id).sort()).toEqual(['accent-on-pilgrim-0-field', 'muted-on-card-face', 'muted-on-pilgrim-0-field']);
    for (const p of FORBIDDEN_PAIRS) expect(pairRatio(p), p.id).toBeLessThan(4.5);
  });
});

describe('contrast gate edges', () => {
  const edge = { id: 'edge', fg: '#9a8a7a', bg: '#24141f' };
  const exact = pairRatio(edge);

  it('passes a pair at exactly its minimum and fails one a hundredth below (Edge LAY-04 adjacency)', () => {
    expect(failingPairs([{ ...edge, min: exact }])).toEqual([]);
    expect(failingPairs([{ ...edge, min: exact + 0.01 }])).toEqual([{ id: 'edge', ratio: exact, min: exact + 0.01 }]);
  });

  it('compares ratios unrounded', () => {
    // A minimum that prints the same as the ratio to two decimals but is a hair above it still fails.
    const min = exact + 0.0001;
    expect(round2(exact)).toBe(round2(min));
    expect(failingPairs([{ ...edge, min }]).map((f) => f.id)).toEqual(['edge']);
  });

  it('reports failing pairs sorted by id (Edge LAY-04 ordering)', () => {
    const bad = (id) => ({ id, fg: '#6a5a4a', bg: '#0a0608', min: 4.5 });
    expect(failingPairs([bad('b'), bad('c'), bad('a')]).map((f) => f.id)).toEqual(['a', 'b', 'c']);
  });

  it('throws on a pair it cannot judge instead of skipping it (Edge LAY-04 encoding)', () => {
    expect(() => failingPairs([{ id: 'x', fg: 'gold', bg: '#000000', min: 4.5 }])).toThrow('contrast: cannot parse color gold');
    expect(() => failingPairs([{ id: 'x', fg: '#ffffff', bg: '#000000' }])).toThrow('contrast: pair needs a minimum');
    expect(() => failingPairs([{ fg: '#ffffff', bg: '#000000', min: 4.5 }])).toThrow('contrast: pair needs an id');
    expect(() => failingPairs([{ id: 'x', fg: '#ffffff', bg: 'rgba(0,0,0,0.5)', min: 4.5 }])).toThrow('contrast: backdrop must be opaque');
  });
});

describe('contrast math', () => {
  it('parses 3-digit and 6-digit hex in either letter case (Edge LAY-04 encoding)', () => {
    expect(parseColor('#ABC')).toEqual(parseColor('#aabbcc'));
    expect(parseColor('#F0E6D3')).toEqual({ r: 240, g: 230, b: 211, a: 1 });
  });

  it('parses rgb() and rgba() with optional spaces', () => {
    expect(parseColor('rgb(10,6,8)')).toEqual({ r: 10, g: 6, b: 8, a: 1 });
    expect(parseColor('rgba(240, 230, 211, 0.15)')).toEqual({ r: 240, g: 230, b: 211, a: 0.15 });
    expect(parseColor('rgba(240, 230, 211, 0.15)').a).toBe(0.15);
  });

  it('refuses a color it cannot parse', () => {
    expect(() => parseColor('gold')).toThrow('contrast: cannot parse color gold');
    expect(() => parseColor('')).toThrow('contrast: cannot parse color');
    expect(() => parseColor('#abcd')).toThrow('contrast: cannot parse color #abcd');
    expect(() => parseColor('rgb(300,0,0)')).toThrow('contrast: cannot parse color');
    expect(() => parseColor('rgba(0,0,0,1.5)')).toThrow('contrast: cannot parse color');
    expect(() => parseColor(undefined)).toThrow('contrast: cannot parse color');
  });

  it('flattens an alpha color over its backdrop to the 8-bit pixel a screen shows', () => {
    expect(flatten('rgba(240,230,211,0.5)', '#000000')).toEqual({ r: 120, g: 115, b: 106, a: 1 });
    // Gold at 0.2 over SURFACE_HIGH is the #48311f the contract table prints.
    expect(flatten('rgba(218,165,32,0.2)', '#24141f')).toEqual(parseColor('#48311f'));
    expect(flatten('#daa520', '#24141f')).toEqual(parseColor('#daa520'));
  });

  it('resolves a tinted backdrop and an alpha foreground before taking the ratio', () => {
    const tinted = pairRatio({ fg: '#daa520', bg: { color: '#daa520', alpha: 0.2, over: '#24141f' } });
    expect(tinted).toBe(ratio('#daa520', '#48311f'));
    const faded = pairRatio({ fg: 'rgba(240,230,211,0.5)', bg: '#000000' });
    expect(faded).toBe(ratio({ r: 120, g: 115, b: 106 }, '#000000'));
  });

  it('computes WCAG luminance and ratio', () => {
    expect(luminance('#ffffff')).toBe(1);
    expect(luminance('#000000')).toBe(0);
    expect(round2(ratio('#ffffff', '#000000'))).toBe(21);
    expect(() => ratio('rgba(255,255,255,0.5)', '#000000')).toThrow('contrast: luminance color must be opaque');
  });

  it('gives the same ratio in either order (Edge LAY-04 ordering)', () => {
    const a = '#f0e6d3';
    const b = '#1a0e16';
    expect(ratio(a, b)).toBe(ratio(b, a));
  });
});
