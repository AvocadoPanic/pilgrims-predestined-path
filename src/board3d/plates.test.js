import { describe, it, expect } from 'vitest';
import { PLATE_SPACES, plateText, choosePlates, liftClear, overlaps } from './plates.js';
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX, FINAL_IDX } from '../game/board.js';
import { BOARD, SPACE_TEXT } from '../content/copy.js';
import { TEXT, TEXT_MUTED, ACCENT, SETBACK } from '../ui/tokens.js';

const rect = (x, y, w = 60, h = 20) => ({ x, y, w, h });
const cand = (i, x, y, inBoard = true, w = 60, h = 20) => ({ i, rect: rect(x, y, w, h), inBoard });

describe('PLATE_SPACES', () => {
  it('is space 0, the 6 named, the 3 trap, the 2 shortcut, the 7 landmark spaces and 133, ascending and without repeats', () => {
    const want = [0, ...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX, FINAL_IDX].sort((a, b) => a - b);
    expect(PLATE_SPACES).toEqual(want);
    expect(PLATE_SPACES).toHaveLength(1 + 6 + 3 + 2 + 7 + 1);
    expect(new Set(PLATE_SPACES).size).toBe(PLATE_SPACES.length);
  });
});

describe('plateText', () => {
  it('names START in SETBACK, with no icon', () => {
    expect(plateText(0)).toEqual({ text: BOARD.start, color: SETBACK, icon: null });
  });

  it('names a trap space on one line in TEXT', () => {
    expect(plateText(35)).toEqual({ text: 'Slough of Despond', color: TEXT, icon: null });
    expect(plateText(65).text).toBe('Dark Night of the Soul');
    expect(plateText(98).text).toBe('Valley of the Shadow');
  });

  it('names a landmark on one line in TEXT_MUTED, with no icon (icons are for named spaces only)', () => {
    expect(plateText(55)).toEqual({ text: 'Mount Sinai', color: TEXT_MUTED, icon: null });
    for (const i of LANDMARK_IDX) {
      expect(plateText(i).text).toBe(SPACE_TEXT.landmark[i].name.replace(/\n/g, ' '));
      expect(plateText(i).icon).toBeNull();
    }
  });

  it('names a shortcut in ACCENT', () => {
    expect(plateText(48)).toEqual({ text: 'The Narrow Way', color: ACCENT, icon: null });
    expect(plateText(85).color).toBe(ACCENT);
  });

  it('names Glorification with the board word, in ACCENT', () => {
    expect(plateText(133)).toEqual({ text: BOARD.glorification, color: ACCENT, icon: null });
  });

  it('gives a named space its name in TEXT and its icon', () => {
    expect(plateText(8)).toEqual({ text: 'Brother Adam', color: TEXT, icon: SPACE_TEXT.named[8].icon });
    for (const i of NAMED_IDX) {
      const p = plateText(i);
      expect(p.icon).toBeTruthy();
      expect(p.color).toBe(TEXT);
    }
  });

  it('has no newline in any plate text, and returns null for a space with no plate', () => {
    for (const i of PLATE_SPACES) expect(plateText(i).text).not.toContain('\n');
    expect(plateText(1)).toBeNull();
    expect(plateText(5)).toBeNull();
    expect(plateText(-1)).toBeNull();
    expect(plateText(134)).toBeNull();
    expect(plateText(Number.NaN)).toBeNull();
  });
});

describe('choosePlates', () => {
  it('returns an empty list when no candidate is in the board, and when there are no candidates', () => {
    expect(choosePlates({ active: 20, candidates: [cand(24, 0, 0, false), cand(17, 100, 0, false)] })).toEqual([]);
    expect(choosePlates({ active: 20, candidates: [] })).toEqual([]);
  });

  it('returns at most 4, and honors a smaller max', () => {
    const candidates = [8, 17, 24, 35, 42, 48, 55].map((i, k) => cand(i, k * 100, 0));
    expect(choosePlates({ active: 20, candidates })).toHaveLength(4);
    expect(choosePlates({ active: 20, candidates, max: 2 })).toHaveLength(2);
  });

  it('puts GLORIFICATION first when it is in the board, then START, then the active space', () => {
    const candidates = [cand(127, 0, 0), cand(133, 100, 0), cand(0, 200, 0), cand(118, 300, 0)];
    expect(choosePlates({ active: 127, candidates })[0]).toBe(133);
    expect(choosePlates({ active: 10, candidates: [cand(8, 0, 0), cand(0, 100, 0)] })).toEqual([0, 8]);
  });

  it('does not put GLORIFICATION or START first when it is outside the board', () => {
    const out = choosePlates({ active: 127, candidates: [cand(133, 0, 0, false), cand(127, 100, 0)] });
    expect(out).toEqual([127]);
  });

  it('takes the active space next when it is a plate space', () => {
    const candidates = [cand(24, 0, 0), cand(35, 100, 0), cand(42, 200, 0)];
    expect(choosePlates({ active: 35, candidates })[0]).toBe(35);
  });

  it('then takes the nearest plate spaces ahead, nearest first, and then those behind, nearest first', () => {
    const candidates = [cand(17, 0, 0), cand(24, 100, 0), cand(48, 200, 0), cand(55, 300, 0), cand(70, 400, 0), cand(8, 500, 0)];
    // active 40: ahead are 48, 55, 70 (distances 8, 15, 30); behind are 24, 17, 8 (distances 16, 23, 32)
    expect(choosePlates({ active: 40, candidates, max: 6 })).toEqual([48, 55, 70, 24, 17, 8]);
    expect(choosePlates({ active: 40, candidates })).toEqual([48, 55, 70, 24]);
  });

  it('drops a lower-priority candidate whose box overlaps one already chosen, and takes the next instead', () => {
    const candidates = [cand(133, 100, 100), cand(127, 130, 105), cand(118, 400, 100)];
    // 127 overlaps 133 (higher priority) and is dropped; 118 is clear
    expect(choosePlates({ active: 120, candidates })).toEqual([133, 118]);
  });

  it('keeps a candidate that only touches another at an edge', () => {
    const candidates = [cand(133, 0, 0, true, 60, 20), cand(127, 60, 0, true, 60, 20)];
    expect(choosePlates({ active: 120, candidates })).toEqual([133, 127]);
  });

  it('ignores the order the candidates came in, and a repeated index', () => {
    const a = [cand(48, 0, 0), cand(55, 100, 0), cand(24, 200, 0)];
    const b = [a[2], a[0], a[1], a[0]];
    expect(choosePlates({ active: 40, candidates: b })).toEqual(choosePlates({ active: 40, candidates: a }));
  });

  it('survives a missing or non-numeric active space (everything counts as ahead of the start)', () => {
    const candidates = [cand(24, 0, 0), cand(8, 100, 0)];
    expect(choosePlates({ active: null, candidates })).toEqual([8, 24]);
    expect(choosePlates({ active: Number.NaN, candidates })).toEqual([8, 24]);
  });

  it('does not change what it was given', () => {
    const candidates = [cand(24, 0, 0), cand(8, 100, 0)];
    const copy = JSON.parse(JSON.stringify(candidates));
    choosePlates({ active: 10, candidates });
    expect(candidates).toEqual(copy);
  });
});

describe('overlaps', () => {
  it('is true for boxes that share area and false for boxes that only share an edge or a corner', () => {
    expect(overlaps(rect(0, 0), rect(30, 10))).toBe(true);
    expect(overlaps(rect(0, 0), rect(60, 0))).toBe(false);
    expect(overlaps(rect(0, 0), rect(60, 20))).toBe(false);
    expect(overlaps(rect(0, 0), rect(0, 100))).toBe(false);
  });
});

describe('liftClear', () => {
  it('leaves a box that clears every obstacle where it is', () => {
    expect(liftClear(rect(0, 100), [rect(200, 100)], 4)).toBe(100);
    expect(liftClear(rect(0, 100), [], 4)).toBe(100);
  });

  it('lifts a box over an obstacle it overlaps, leaving the gap', () => {
    // obstacle top is 100; the 20 tall box must end 4 above it
    expect(liftClear(rect(0, 95), [rect(10, 100, 24, 24)], 4)).toBe(100 - 4 - 20);
  });

  it('keeps lifting past a second obstacle it then meets', () => {
    const y = liftClear(rect(0, 95), [rect(10, 100, 24, 24), rect(0, 60, 60, 30)], 4);
    expect(y).toBe(60 - 4 - 20);
  });

  it('terminates when obstacles are stacked on top of each other', () => {
    const o = [rect(0, 100, 60, 20), rect(0, 100, 60, 20), rect(0, 100, 60, 20)];
    const y = liftClear(rect(0, 100), o, 4);
    expect(Number.isFinite(y)).toBe(true);
    expect(y).toBeLessThanOrEqual(100 - 4 - 20);
  });
});
