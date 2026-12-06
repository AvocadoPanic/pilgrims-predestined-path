import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOARD_W, BOARD_H, cameraOffset, glideMs, clampDrag, isTap } from './camera.js';
import { CAMERA_ZOOM, MOTION } from './tokens.js';

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8').replace(/\r/g, '');

// A 390 by 570 view at the phone zoom, the sample the research ran. The stage is 1610 by 1890 there.
const PHONE = { view: { w: 390, h: 570 }, zoom: CAMERA_ZOOM };
const START = { x: 75, y: 1015 };
const GLORIFICATION = { x: 480, y: 60 };
const MIDDLE = { x: 460, y: 540 };

describe('the board rectangle', () => {
  it('is 920 by 1080 board units', () => {
    expect(BOARD_W).toBe(920);
    expect(BOARD_H).toBe(1080);
  });

  it('the module imports nothing', () => {
    expect(/^\s*import\s/m.test(read('./camera.js'))).toBe(false);
  });
});

describe('cameraOffset (D-03, UI-SPEC "Board Camera": Target and Bounds)', () => {
  it('puts a target in the middle of the board in the middle of the view', () => {
    expect(cameraOffset({ ...PHONE, target: MIDDLE })).toEqual({ x: 195 - 460 * 1.75, y: 285 - 540 * 1.75 });
  });

  it('stops at the left and bottom edges for the start space', () => {
    expect(cameraOffset({ ...PHONE, target: START })).toEqual({ x: 0, y: -1320 });
  });

  it('stops at the top edge for Glorification', () => {
    expect(cameraOffset({ ...PHONE, target: GLORIFICATION })).toEqual({ x: -645, y: 0 });
  });

  it('centers the board on both axes when the view is larger than the board, for any target', () => {
    const view = { w: 2000, h: 2000 };
    [START, GLORIFICATION, MIDDLE].forEach((target) => {
      expect(cameraOffset({ view, target, zoom: 1 })).toEqual({ x: 540, y: 460 });
    });
  });

  it('centers the board on one axis only when the view is larger on that axis only', () => {
    expect(cameraOffset({ view: { w: 2000, h: 570 }, target: MIDDLE, zoom: 1.75 })).toEqual({ x: 195, y: 285 - 540 * 1.75 });
  });

  it('adds the drag to the offset inside the bounds', () => {
    expect(cameraOffset({ ...PHONE, target: MIDDLE, drag: { x: 30, y: -40 } })).toEqual({ x: 195 - 805 + 30, y: 285 - 945 - 40 });
  });

  it('a drag of (+9999, -9999) goes to the left and bottom edges and never beyond them', () => {
    [START, GLORIFICATION, MIDDLE].forEach((target) => {
      expect(cameraOffset({ ...PHONE, target, drag: { x: 9999, y: -9999 } })).toEqual({ x: 0, y: 570 - 1890 });
    });
  });

  it('a drag of (-9999, +9999) goes to the right and top edges and never beyond them', () => {
    [START, GLORIFICATION, MIDDLE].forEach((target) => {
      expect(cameraOffset({ ...PHONE, target, drag: { x: -9999, y: 9999 } })).toEqual({ x: 390 - 1610, y: 0 });
    });
  });

  it('never shows anything outside the board, for every target on a grid and a set of drags', () => {
    const drags = [{ x: 0, y: 0 }, { x: 400, y: 400 }, { x: -400, y: -400 }, { x: 9999, y: -9999 }];
    for (let x = 0; x <= BOARD_W; x += 115) {
      for (let y = 0; y <= BOARD_H; y += 120) {
        drags.forEach((drag) => {
          const at = cameraOffset({ ...PHONE, target: { x, y }, drag });
          expect(at.x).toBeLessThanOrEqual(0);
          expect(at.x).toBeGreaterThanOrEqual(390 - 1610);
          expect(at.y).toBeLessThanOrEqual(0);
          expect(at.y).toBeGreaterThanOrEqual(570 - 1890);
        });
      }
    }
  });
});

describe('glideMs (UI-SPEC "Board Camera": Glide)', () => {
  it('is 450ms for no distance', () => {
    expect(glideMs(0)).toBe(450);
  });

  it('is 0.9ms per board unit between the limits: 540ms for 600 units', () => {
    expect(glideMs(600)).toBe(540);
  });

  it('is 1100ms at most', () => {
    expect(glideMs(5000)).toBe(1100);
  });

  it('is a whole number of milliseconds', () => {
    expect(glideMs(777.7)).toBe(700);
  });

  it('agrees with the motion tokens', () => {
    expect(glideMs(0)).toBe(MOTION.glide.min);
    expect(glideMs(1e9)).toBe(MOTION.glide.max);
    expect(glideMs(1000)).toBe(Math.round(1000 * MOTION.glide.perUnit));
  });
});

describe('clampDrag (D-04: a drag never leaves the board)', () => {
  const offsetWith = (target, drag) => cameraOffset({ ...PHONE, target, drag });

  it('returns a drag inside the bounds unchanged', () => {
    expect(clampDrag({ ...PHONE, target: MIDDLE, drag: { x: 30, y: -40 } })).toEqual({ x: 30, y: -40 });
  });

  it('gives the same picture as the drag it was given', () => {
    [START, GLORIFICATION, MIDDLE].forEach((target) => {
      [{ x: 9999, y: -9999 }, { x: -9999, y: 9999 }, { x: 0, y: 0 }, { x: 12, y: 700 }].forEach((drag) => {
        expect(offsetWith(target, clampDrag({ ...PHONE, target, drag }))).toEqual(offsetWith(target, drag));
      });
    });
  });

  it('applied twice it changes nothing more', () => {
    [START, GLORIFICATION, MIDDLE].forEach((target) => {
      const once = clampDrag({ ...PHONE, target, drag: { x: 9999, y: -9999 } });
      const twice = clampDrag({ ...PHONE, target, drag: once });
      expect(twice).toEqual(once);
      expect(offsetWith(target, twice)).toEqual(offsetWith(target, once));
    });
  });

  it('trims a drag past an edge to the edge, so the first pixel back moves the view', () => {
    const held = clampDrag({ ...PHONE, target: MIDDLE, drag: { x: 9999, y: -9999 } });
    expect(offsetWith(MIDDLE, held)).toEqual({ x: 0, y: -1320 });
    expect(offsetWith(MIDDLE, { x: held.x - 10, y: held.y + 10 })).toEqual({ x: -10, y: -1310 });
  });

  it('with no drag at a board edge, returns the drag that holds the view where it rests', () => {
    const held = clampDrag({ ...PHONE, target: START, drag: { x: 0, y: 0 } });
    expect(held).toEqual({ x: -(195 - 75 * 1.75), y: -1320 - (285 - 1015 * 1.75) });
    expect(offsetWith(START, { x: held.x - 10, y: held.y + 10 })).toEqual({ x: -10, y: -1310 });
  });

  it('allows no drag on an axis where the board is smaller than the view', () => {
    expect(clampDrag({ view: { w: 2000, h: 570 }, target: MIDDLE, zoom: 1.75, drag: { x: 300, y: -40 } })).toEqual({ x: 0, y: -40 });
  });
});

describe('clampDrag at each edge of the board (D-04: no rubber band)', () => {
  const offsetWith = (target, drag) => cameraOffset({ ...PHONE, target, drag });
  // The stage is 1610 by 1890 in a 390 by 570 view: x runs from 0 to -1220 and y from 0 to -1320.
  const EDGES = [
    { name: 'left', target: { x: 0, y: 540 }, out: { x: 500, y: 0 }, back: { x: -10, y: 0 }, axis: 'x', at: 0 },
    { name: 'right', target: { x: 920, y: 540 }, out: { x: -500, y: 0 }, back: { x: 10, y: 0 }, axis: 'x', at: -1220 },
    { name: 'top', target: { x: 460, y: 0 }, out: { x: 0, y: 500 }, back: { x: 0, y: -10 }, axis: 'y', at: 0 },
    { name: 'bottom', target: { x: 460, y: 1080 }, out: { x: 0, y: -500 }, back: { x: 0, y: 10 }, axis: 'y', at: -1320 },
  ];

  EDGES.forEach(({ name, target, out, back, axis, at }) => {
    it(`at the ${name} edge, a drag outward is trimmed so the view stays at the edge`, () => {
      const held = clampDrag({ ...PHONE, target, drag: out });
      expect(offsetWith(target, held)[axis]).toBe(at);
      expect(offsetWith(target, held)).toEqual(offsetWith(target, { x: 0, y: 0 }));
    });

    it(`at the ${name} edge, the first 10px dragged back moves the view 10px`, () => {
      const held = clampDrag({ ...PHONE, target, drag: out });
      const moved = offsetWith(target, { x: held.x + back.x, y: held.y + back.y });
      expect(moved[axis]).toBe(at + back[axis]);
    });
  });
});

describe('isTap (D-04: a movement under 8 CSS px is a tap)', () => {
  it('7.9px is a tap', () => {
    expect(isTap(7.9, 0)).toBe(true);
    expect(isTap(0, -7.9)).toBe(true);
  });

  it('8px is a drag', () => {
    expect(isTap(8, 0)).toBe(false);
    expect(isTap(0, -8)).toBe(false);
  });

  it('measures the straight-line distance', () => {
    expect(isTap(5, 6)).toBe(true);
    expect(isTap(6, 6)).toBe(false);
  });

  it('no movement is a tap, and the threshold can be given', () => {
    expect(isTap(0, 0)).toBe(true);
    expect(isTap(10, 0, 12)).toBe(true);
    expect(isTap(12, 0, 12)).toBe(false);
  });
});
