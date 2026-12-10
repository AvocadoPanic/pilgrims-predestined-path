import { describe, it, expect } from 'vitest';
import { parseColor, flatten, luminance, ratio, pairRatio, failingPairs, worstCase } from './contrast.js';
import { CONTRAST_PAIRS, FORBIDDEN_PAIRS, GLASS, TEXT, TEXT_MUTED, MESSAGE, ACCENT, TAG, ROW_TINT, RIGHT_ROW_TINT, RIGHT_ROW_BORDER, PICKED_ROW_TINT, PICKED_BORDER, SELECTED_ROW_TINT } from './tokens.js';

// The LAY-04 and GFX-05 math gate: every text color and its backdrop in the design contract is data in the tokens
// module, and this file fails the build when a pair computes under its minimum (D-17). A pair whose backdrop is glass
// over the scene is marked over: 'scene' and judged as the lower of its ratio over a white and over a black pixel.
const round2 = (n) => Math.round(n * 100) / 100;
const pair = (id) => {
  const p = CONTRAST_PAIRS.find((x) => x.id === id);
  if (!p) throw new Error('no contrast pair named ' + id);
  return p;
};

// The ratios as the 06.1 UI-SPEC "Contrast contract" table prints them, one per pair id. A pair added to the
// tokens module needs a row here, and a row here needs a pair, so the table and the data cannot drift apart.
// Rows not in the UI-SPEC table: the trap dots on the deck back (plan 06-16, recomputed on the new deck stop) and the
// picked-row column of the answer tags (plan 06.1-03, see the note on the picked rows below).
// The tag rows follow the table's order: answer, heresy, named error, common error, tradition; neutral, right, selected.
const PRINTED = {
  'tag-answer-on-neutral-scene': 8.36, 'tag-answer-on-right-scene': 7.29, 'tag-answer-on-selected-scene': 6.61,
  'tag-heresy-on-neutral-scene': 7.8, 'tag-heresy-on-right-scene': 7.16, 'tag-heresy-on-selected-scene': 6.23,
  'tag-error-on-neutral-scene': 8.26, 'tag-error-on-right-scene': 7.35, 'tag-error-on-selected-scene': 6.47,
  'tag-common-on-neutral-scene': 6.74, 'tag-common-on-right-scene': 5.92, 'tag-common-on-selected-scene': 5.1,
  'tag-tradition-on-neutral-scene': 8.15, 'tag-tradition-on-right-scene': 7.19, 'tag-tradition-on-selected-scene': 6.47,
  // The picked wrong row. The table prints 7.71, 6.99, 7.42, 6.00 and 7.46 for it, which only a red-tinted row
  // (about rgba(238,119,119,0.14)) reproduces. A picked wrong row is never red (UI-SPEC rule, ACC-06, ACC-08), so it
  // takes the warm neutral PICKED_ROW_TINT and these are the ratios that fill computes. All sit within 0.2 of the table.
  'tag-answer-on-picked-scene': 7.54, 'tag-heresy-on-picked-scene': 7.18, 'tag-error-on-picked-scene': 7.54,
  'tag-common-on-picked-scene': 6.01, 'tag-tradition-on-picked-scene': 7.37,
  'text-on-surface-scene': 12.47, 'text-on-low-scene': 14.62, 'text-on-high-scene': 11.06, 'text-on-card-scene': 14.73,
  'muted-on-surface-scene': 7.52, 'muted-on-low-scene': 8.82, 'muted-on-high-scene': 6.67, 'muted-on-card-scene': 8.88,
  'accent-on-surface-scene': 7.51, 'accent-on-low-scene': 8.81, 'accent-on-high-scene': 6.66, 'accent-on-card-scene': 8.87,
  'message-on-surface-scene': 6.39, 'message-on-low-scene': 7.5, 'message-on-high-scene': 5.67, 'message-on-card-scene': 7.55,
  'setback-on-surface-scene': 7.22, 'setback-on-low-scene': 8.47, 'setback-on-high-scene': 6.4, 'setback-on-card-scene': 8.53,
  'stuck-on-surface-scene': 6.28, 'stuck-on-low-scene': 7.36, 'stuck-on-high-scene': 5.57, 'stuck-on-card-scene': 7.42,
  'pilgrim-0-tint-on-high-scene': 5.04, 'pilgrim-1-tint-on-high-scene': 5.66, 'pilgrim-2-tint-on-high-scene': 5.93, 'pilgrim-3-tint-on-high-scene': 6.27,
  'accent-on-selected-surface-scene': 5.59, 'accent-on-selected-high-scene': 5, 'accent-on-selected-card-scene': 6.7,
  'muted-on-correct-tint-scene': 6.43,
  'text-on-bg': 17.06, 'muted-on-bg': 10.29, 'accent-on-bg': 10.28, 'setback-on-bg': 9.88, 'message-on-bg': 8.75, 'stuck-on-bg': 8.59,
  'text-on-halo': 17.02, 'muted-on-halo': 10.26, 'accent-on-halo': 10.25, 'setback-on-halo': 9.85,
  'text-on-deck-back': 13.82, 'muted-on-deck-back': 8.33, 'accent-on-deck-back': 8.33,
  'text-on-deck-ray': 10.02, 'accent-on-deck-ray': 6.04, 'muted-on-deck-ray': 6.04,
  // GOLD_BRIGHT, the deck's "Draw Card" label (plan 06.1-12): not a printed row of the table, computed on the same two backdrops.
  'gold-bright-on-deck-back': 12.12, 'gold-bright-on-deck-ray': 8.79,
  'text-on-card-face-scene': 6.97,
  'text-on-pilgrim-0-field': 5.79, 'text-on-pilgrim-1-field': 5.8, 'text-on-pilgrim-2-field': 5.76, 'text-on-pilgrim-3-field': 5.84,
  'pilgrim-0-ink-on-fill': 5.44, 'pilgrim-1-ink-on-fill': 5.07, 'pilgrim-2-ink-on-fill': 4.72, 'pilgrim-3-ink-on-fill': 6.7,
  'cta-ink-on-gold-light': 13.83, 'cta-ink-on-gold-mid': 9.5, 'cta-ink-on-gold-dark': 6.42,
  'dot-orange-on-high-scene': 4.3, 'dot-blue-on-high-scene': 3.92, 'dot-green-on-high-scene': 4.21,
  'dot-orange-on-deck-back': 5.37, 'dot-blue-on-deck-back': 4.89, 'dot-green-on-deck-back': 5.26,
  'focus-ring-on-ring-dark': 14.97, 'switch-on-high-scene': 6.67,
};

// The only pairs allowed a 3:1 minimum: the trap dot, a non-text mark, in its three board colors on the active
// standings row and on the deck back, the focus ring against its dark flank, and the switch border and knob.
const NON_TEXT_MARKS = [
  'dot-blue-on-deck-back', 'dot-blue-on-high-scene', 'dot-green-on-deck-back', 'dot-green-on-high-scene',
  'dot-orange-on-deck-back', 'dot-orange-on-high-scene', 'focus-ring-on-ring-dark', 'switch-on-high-scene',
];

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
    expect(below.map((p) => p.min)).toEqual(NON_TEXT_MARKS.map(() => 3));
  });

  it('reproduces six ratios named by id to two decimals', () => {
    expect(round2(pairRatio(pair('text-on-surface-scene')))).toBe(12.47);
    expect(round2(pairRatio(pair('muted-on-high-scene')))).toBe(6.67);
    expect(round2(pairRatio(pair('accent-on-selected-high-scene')))).toBe(5);
    expect(round2(pairRatio(pair('pilgrim-2-tint-on-high-scene')))).toBe(5.93);
    expect(round2(pairRatio(pair('text-on-pilgrim-2-field')))).toBe(5.76);
    expect(round2(pairRatio(pair('pilgrim-2-ink-on-fill')))).toBe(4.72);
  });

  it('marks every pair over a translucent backdrop with over: scene, and no opaque pair with it', () => {
    const scene = (b) => b !== null && typeof b === 'object' && 'over' in b && (b.over === 'scene' || scene(b.over));
    const marked = CONTRAST_PAIRS.filter((p) => scene(p.bg)).map((p) => p.id);
    expect(marked.length).toBeGreaterThanOrEqual(30);
    for (const id of marked) expect(id, id).toMatch(/-scene$/);
    for (const p of CONTRAST_PAIRS.filter((x) => /-scene$/.test(x.id))) expect(marked, p.id).toContain(p.id);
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

describe('answer tag chips on the reveal rows (D-15, GFX-05)', () => {
  const TAGS = ['answer', 'heresy', 'error', 'common', 'tradition'];
  const ROWS = ['neutral', 'right', 'picked', 'selected'];

  it('has one pair for each tag on each of the four rows, all judged over the scene with a 4.5 minimum', () => {
    const ids = TAGS.flatMap((t) => ROWS.map((r) => `tag-${t}-on-${r}-scene`));
    expect(ids).toHaveLength(20);
    for (const id of ids) {
      expect(pair(id).min, id).toBe(4.5);
      expect(pairRatio(pair(id)), id).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('reproduces the UI-SPEC table to two decimals for the neutral, right and selected rows (card base white-behind)', () => {
    const table = {
      answer: [8.36, 7.29, 6.61],
      heresy: [7.8, 7.16, 6.23],
      error: [8.26, 7.35, 6.47],
      common: [6.74, 5.92, 5.1],
      tradition: [8.15, 7.19, 6.47],
    };
    for (const [tag, [neutral, right, selected]] of Object.entries(table)) {
      expect(round2(pairRatio(pair(`tag-${tag}-on-neutral-scene`))), tag).toBe(neutral);
      expect(round2(pairRatio(pair(`tag-${tag}-on-right-scene`))), tag).toBe(right);
      expect(round2(pairRatio(pair(`tag-${tag}-on-selected-scene`))), tag).toBe(selected);
    }
  });

  it('keeps the picked row neutral, never red, and within 0.2 of the ratios the table prints for it', () => {
    const printed = { answer: 7.71, heresy: 6.99, error: 7.42, common: 6.0, tradition: 7.46 };
    for (const [tag, want] of Object.entries(printed)) {
      expect(Math.abs(pairRatio(pair(`tag-${tag}-on-picked-scene`)) - want), tag).toBeLessThan(0.2);
    }
    // The fill is a warm neutral (red, green and blue within 25 of each other) and so is the border.
    const channels = (css) => css.match(/\d+(?:\.\d+)?/g).slice(0, 3).map(Number);
    for (const css of [PICKED_ROW_TINT, PICKED_BORDER]) {
      const [r, g, b] = channels(css);
      expect(Math.max(r, g, b) - Math.min(r, g, b), css).toBeLessThanOrEqual(25);
    }
  });

  it('puts red on the Named heresy chip only, and uses the UI-SPEC green for the right row', () => {
    const red = (css) => {
      const [r, g, b] = css.match(/\d+(?:\.\d+)?/g).slice(0, 3).map(Number);
      return r > 150 && g < r * 0.5 && b < r * 0.55;
    };
    for (const tag of TAGS) {
      const parts = [TAG[tag].text, TAG[tag].fill, TAG[tag].border].filter((c) => c.startsWith('rgb'));
      expect(parts.some(red), tag).toBe(tag === 'heresy');
    }
    expect(TAG.heresy.text).toBe('#ffb3b8');
    expect([ROW_TINT, RIGHT_ROW_TINT, RIGHT_ROW_BORDER, PICKED_ROW_TINT, PICKED_BORDER, SELECTED_ROW_TINT]).toEqual([
      'rgba(255,255,255,0.04)', 'rgba(95,208,138,0.12)', '#5fd08a', 'rgba(243,235,221,0.08)', 'rgba(243,235,221,0.6)', 'rgba(217,180,106,0.18)',
    ]);
  });
});

describe('worst case over the scene (GFX-05)', () => {
  const glass = (alpha) => ({ color: 'rgb(12,10,16)', alpha, over: 'scene' });
  const over = (bg, pixel) => flatten({ ...parseColor(bg.color), a: bg.alpha }, pixel);

  it('rounds the UI-SPEC examples: TEXT on SURFACE, TEXT_MUTED on LOW and MESSAGE on HIGH', () => {
    expect(round2(worstCase(TEXT, GLASS.surface))).toBe(12.47);
    expect(round2(worstCase(TEXT_MUTED, GLASS.low))).toBe(8.82);
    expect(round2(worstCase(MESSAGE, GLASS.high))).toBe(5.67);
  });

  it('is the lower of the ratio over a white pixel and over a black pixel, and pairRatio agrees', () => {
    const bg = GLASS.high;
    const onWhite = ratio(flatten(TEXT_MUTED, over(bg, '#ffffff')), over(bg, '#ffffff'));
    const onBlack = ratio(flatten(TEXT_MUTED, over(bg, '#000000')), over(bg, '#000000'));
    expect(onWhite).toBeLessThan(onBlack);
    expect(worstCase(TEXT_MUTED, bg)).toBe(onWhite);
    expect(pairRatio({ fg: TEXT_MUTED, bg })).toBe(onWhite);
    // Dark text on a light glass is the other way round: black behind the backing is the worse pixel.
    const light = { color: 'rgb(243,235,221)', alpha: 0.6, over: 'scene' };
    const lw = ratio(flatten('#16120a', over(light, '#ffffff')), over(light, '#ffffff'));
    const lb = ratio(flatten('#16120a', over(light, '#000000')), over(light, '#000000'));
    expect(lb).toBeLessThan(lw);
    expect(worstCase('#16120a', light)).toBe(lb);
  });

  it('fails a TEXT_MUTED pair on 0.62 glass, the alpha of the sketch, and passes the same pair at 0.88', () => {
    const at = (alpha) => ({ id: 'muted-on-glass-' + alpha, fg: TEXT_MUTED, bg: glass(alpha), min: 4.5 });
    expect(worstCase(TEXT_MUTED, glass(0.62))).toBeLessThan(4.5);
    expect(failingPairs([at(0.62)]).map((f) => f.id)).toEqual(['muted-on-glass-0.62']);
    expect(failingPairs([at(0.88)])).toEqual([]);
  });

  it('flattens a nested tint from the inside out: ACCENT on gold 0.14 over SURFACE glass is 5.59', () => {
    const selected = { color: ACCENT, alpha: 0.14, over: GLASS.surface };
    expect(round2(worstCase(ACCENT, selected))).toBe(5.59);
  });

  it('keeps an opaque backdrop judged as one pixel and refuses a translucent one with no scene', () => {
    expect(worstCase('#ffffff', '#000000')).toBe(ratio('#ffffff', '#000000'));
    expect(() => worstCase('#ffffff', 'rgba(0,0,0,0.5)')).toThrow('contrast: backdrop must be opaque');
    expect(() => worstCase('#ffffff', { color: '#000000', alpha: 1.5, over: 'scene' })).toThrow('contrast: tint alpha must be 0 to 1');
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
