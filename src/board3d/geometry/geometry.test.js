import { describe, it, expect } from 'vitest';
import { BufferGeometry } from 'three';
import { SPACES } from '../../game/board.js';
import { CHX } from '../../ui/tokens.js';
import {
  STONE,
  PLINTH_HEIGHT,
  plinthGeometry,
  jewelGeometry,
  runeRingGeometry,
  trapRingGeometry,
  questionMarkGeometry,
  stoneClass,
  jewelColors,
} from './stones.js';
import { figurineGeometry, faceGeometry, staffGeometry, lanternGeometry, FIGURINE_HEIGHT, LANTERN_AT } from './figurine.js';
import { treeGeometry, grassBladeGeometry, rockGeometry, TREE_KINDS, TREE_HEIGHT } from './foliage.js';
import { landmarkGeometry, sinaiGeometry, tabletsGeometry, mudGeometry, pondGeometry, LANDMARK_KINDS, SINAI_HEIGHT } from './landmarks.js';

/* A geometry the world can draw: it has positions, at least one triangle, and bounds that are finite numbers. */
function expectDrawable(g) {
  expect(g).toBeInstanceOf(BufferGeometry);
  const pos = g.getAttribute('position');
  expect(pos).toBeDefined();
  expect(pos.count).toBeGreaterThan(0);
  expect(g.index === null ? pos.count : g.index.count).toBeGreaterThanOrEqual(3);
  for (const v of pos.array) expect(Number.isFinite(v)).toBe(true);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  for (const v of [...g.boundingBox.min.toArray(), ...g.boundingBox.max.toArray(), g.boundingSphere.radius]) expect(Number.isFinite(v)).toBe(true);
  expect(g.boundingSphere.radius).toBeGreaterThan(0);
  return g.boundingBox;
}

const size = (box) => ({ x: box.max.x - box.min.x, y: box.max.y - box.min.y, z: box.max.z - box.min.z });

describe('stones (D-04: built in code)', () => {
  it('builds a plinth of each size, the large one wider than the small', () => {
    const small = size(expectDrawable(plinthGeometry('normal')));
    const large = size(expectDrawable(plinthGeometry('large')));
    expect(large.x).toBeGreaterThan(small.x * 1.3);
    expect(small.y).toBeCloseTo(PLINTH_HEIGHT, 5);
    expect(() => plinthGeometry('huge')).toThrow(RangeError);
  });

  it('draws named, landmark, trap, shortcut and final stones large and plain ones small', () => {
    for (const s of SPACES) expect(stoneClass(s)).toBe(s.type === 'normal' ? 'normal' : 'large');
    // six named, three trap, two shortcut, seven landmark and the final space
    expect(SPACES.filter((s) => stoneClass(s) === 'large')).toHaveLength(19);
    expect(STONE.large.radius).toBeGreaterThan(STONE.normal.radius);
    expect(STONE.large.jewelH).toBeGreaterThan(STONE.normal.jewelH);
  });

  it('builds the jewel, the rune ring, the trap ring and the question mark', () => {
    const jewel = size(expectDrawable(jewelGeometry()));
    expect(jewel.y).toBeCloseTo(1, 5);
    expect(jewel.x).toBeCloseTo(2, 1);
    const rune = size(expectDrawable(runeRingGeometry()));
    expect(rune.x).toBeGreaterThan(0.8);
    expect(rune.y).toBeLessThan(0.1);
    const trap = size(expectDrawable(trapRingGeometry()));
    expect(trap.x).toBeGreaterThan(STONE.large.radius * 2);
    expect(trap.y).toBeLessThan(1e-6);
    const mark = size(expectDrawable(questionMarkGeometry()));
    expect(mark.y).toBeGreaterThan(0.25);
    expect(mark.y).toBeLessThan(0.5);
    expect(mark.z).toBeLessThan(0.1);
  });

  it('keeps the tallest jewel under the plate anchor (0.95) that hangs over the stones', () => {
    expect(PLINTH_HEIGHT + STONE.large.jewelH).toBeLessThan(0.95);
  });

  it('colors every one of the 134 jewels exactly as the Classic board colors its space (CHX)', () => {
    const colors = jewelColors();
    expect(colors).toHaveLength(134);
    expect(colors).toHaveLength(SPACES.length);
    SPACES.forEach((s, i) => {
      expect(colors[i]).toBe(CHX[s.color]);
      expect(colors[i]).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });
});

describe('pilgrims', () => {
  it('builds the cloak, the face, the staff and the lantern, standing on the ground', () => {
    const cloak = expectDrawable(figurineGeometry());
    expect(cloak.min.y).toBeCloseTo(0, 5);
    expect(cloak.max.y).toBeLessThan(FIGURINE_HEIGHT);
    expect(cloak.max.y).toBeGreaterThan(0.7);
    expectDrawable(faceGeometry());
    const staff = expectDrawable(staffGeometry());
    expect(staff.max.y).toBeGreaterThan(1);
    expect(staff.min.x).toBeGreaterThan(0);
    expect(staff.min.x).toBeLessThan(LANTERN_AT.x);
    const lantern = size(expectDrawable(lanternGeometry()));
    expect(lantern.y).toBeLessThan(0.3);
  });
});

describe('foliage', () => {
  it('builds each kind of tree with its trunk and crown painted, standing on the ground', () => {
    for (const kind of TREE_KINDS) {
      const g = treeGeometry(kind);
      const box = expectDrawable(g);
      expect(g.getAttribute('color')).toBeDefined();
      expect(g.getAttribute('color').count).toBe(g.getAttribute('position').count);
      expect(box.min.y).toBeGreaterThanOrEqual(-1e-6);
      expect(box.max.y).toBeGreaterThan(TREE_HEIGHT[kind] - 0.6);
      expect(box.max.y).toBeLessThan(TREE_HEIGHT[kind] + 0.6);
    }
    expect(() => treeGeometry('palm')).toThrow(RangeError);
  });

  it('builds a blade of grass whose root is darker than its tip', () => {
    const g = grassBladeGeometry();
    expectDrawable(g);
    const c = g.getAttribute('color');
    expect(c.getX(0)).toBeLessThan(c.getX(2));
    expect(g.getAttribute('position').count).toBe(3);
  });

  it('builds the same rock for a seed and another for another seed', () => {
    const a = rockGeometry(7);
    const b = rockGeometry(7);
    const c = rockGeometry(8);
    expectDrawable(a);
    expect(Array.from(a.getAttribute('position').array)).toEqual(Array.from(b.getAttribute('position').array));
    expect(Array.from(a.getAttribute('position').array)).not.toEqual(Array.from(c.getAttribute('position').array));
  });
});

describe('landmarks', () => {
  it('builds every kind, painted, standing on the ground (a boulder may sink a little into it)', () => {
    expect(LANDMARK_KINDS).toHaveLength(19);
    for (const kind of LANDMARK_KINDS) {
      const g = landmarkGeometry(kind);
      const box = expectDrawable(g);
      expect(g.getAttribute('color'), kind).toBeDefined();
      expect(box.min.y, kind).toBeGreaterThanOrEqual(-0.3);
      expect(box.max.y, kind).toBeGreaterThan(0.2);
    }
    expect(() => landmarkGeometry('pyramid')).toThrow(RangeError);
  });

  it('builds Mount Sinai at its height with the tablets on its peak, and the mud and the pond', () => {
    const sinai = expectDrawable(sinaiGeometry());
    expect(sinai.max.y).toBeCloseTo(SINAI_HEIGHT, 1);
    const tablets = expectDrawable(tabletsGeometry());
    expect(tablets.min.y).toBeGreaterThan(SINAI_HEIGHT - 0.2);
    expect(tablets.max.y).toBeGreaterThan(SINAI_HEIGHT);
    expectDrawable(mudGeometry());
    expectDrawable(pondGeometry());
  });
});
