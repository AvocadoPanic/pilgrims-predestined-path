import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../game/board.js';
import { spaceXZ } from './roadMap.js';
import {
  placeScenery,
  landmarkSpots,
  roadDistance,
  roadPoints,
  CORRIDOR,
  CELL_SIZE,
  STRIDE,
  SCENERY_BUDGET,
  MIST_BUDGET,
  LANDMARK_AT,
  LANDMARK_FOOTPRINT,
  LANDMARK_SPACES,
} from './scenery.js';
import { LANDMARK_KINDS } from './geometry/landmarks.js';

const HIGH = placeScenery({ tier: 'high' });
const LOW = placeScenery({ tier: 'low' });

const count = (scenery, field) => scenery.cells.reduce((n, c) => n + c[field].length / STRIDE, 0);
const trees = (s) => count(s, 'trees') + count(s, 'pines');
const FIELDS = ['grass', 'trees', 'pines', 'rocks'];

/* Calls fn(x, z, record, cell, field, offset) for every instance, and returns how many it was called for. */
function each(scenery, fn, fields = FIELDS) {
  let n = 0;
  for (const c of scenery.cells) {
    for (const field of fields) {
      for (let i = 0; i < c[field].length; i += STRIDE) {
        fn(c[field][i], c[field][i + 2], c[field], c, field, i);
        n += 1;
      }
    }
  }
  return n;
}

/* The road's line sampled every 0.25 world units. */
function roadSamples() {
  const pts = roadPoints();
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25));
    for (let k = 0; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, z: a.z + ((b.z - a.z) * k) / n });
  }
  return out;
}

describe('scenery: seeded and the same every game', () => {
  it('places identical arrays on two builds, at both tiers', () => {
    expect(placeScenery({ tier: 'high' })).toEqual(HIGH);
    expect(placeScenery({ tier: 'low' })).toEqual(LOW);
  });

  it('gives the High budget in full: grass, trees (both kinds) and rocks', () => {
    expect(count(HIGH, 'grass')).toBe(SCENERY_BUDGET.high.grass);
    expect(trees(HIGH)).toBe(SCENERY_BUDGET.high.trees);
    expect(count(HIGH, 'rocks')).toBe(SCENERY_BUDGET.high.rocks);
    expect(HIGH.mist).toHaveLength(MIST_BUDGET.high);
  });

  it('keeps every instance record whole: finite numbers, STRIDE to an instance, and an upright tree', () => {
    let bad = 0;
    for (const c of HIGH.cells) {
      for (const field of FIELDS) {
        expect(c[field]).toBeInstanceOf(Float32Array);
        expect(c[field].length % STRIDE).toBe(0);
        if (!c[field].every(Number.isFinite)) bad += 1;
      }
    }
    each(HIGH, (x, z, arr, c, field, i) => {
      if (arr[i + 3] !== 0 || arr[i + 5] !== 0) bad += 1;
    }, ['trees', 'pines']);
    expect(bad).toBe(0);
  });

  it('puts every instance in the cell its key names', () => {
    let wrong = 0;
    for (const c of HIGH.cells) {
      const [cx, cz] = c.key.split(',').map(Number);
      expect(c.center).toEqual({ x: (cx + 0.5) * CELL_SIZE, z: (cz + 0.5) * CELL_SIZE });
    }
    each(HIGH, (x, z, arr, c) => {
      const [cx, cz] = c.key.split(',').map(Number);
      if (Math.floor(x / CELL_SIZE) !== cx || Math.floor(z / CELL_SIZE) !== cz) wrong += 1;
    });
    expect(wrong).toBe(0);
  });
});

describe('scenery: the road is clear', () => {
  it(`has no instance within ${CORRIDOR} world units of any road point sampled every 0.25`, () => {
    const samples = roadSamples();
    expect(samples.length).toBeGreaterThan(400);
    let nearest2 = Infinity;
    const n = each(HIGH, (x, z) => {
      for (const p of samples) {
        const d2 = (x - p.x) * (x - p.x) + (z - p.z) * (z - p.z);
        if (d2 < nearest2) nearest2 = d2;
      }
    });
    expect(n).toBe(SCENERY_BUDGET.high.grass + SCENERY_BUDGET.high.trees + SCENERY_BUDGET.high.rocks);
    const nearest = Math.sqrt(nearest2);
    expect(nearest).toBeGreaterThanOrEqual(CORRIDOR);
  });

  it('measures a landmark spot from the road by the same line', () => {
    const at = spaceXZ(40);
    expect(roadDistance(at.x, at.z)).toBeCloseTo(0, 9);
    expect(roadDistance(at.x + 100, at.z)).toBeGreaterThan(50);
  });
});

describe('scenery: tier budgets (D-03)', () => {
  it('keeps about 35% of the grass and about half of the trees on Low', () => {
    const grass = count(LOW, 'grass') / count(HIGH, 'grass');
    const tree = trees(LOW) / trees(HIGH);
    expect(Math.abs(grass - 0.35)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(tree - 0.5)).toBeLessThanOrEqual(0.05);
    expect(count(LOW, 'rocks')).toBeLessThan(count(HIGH, 'rocks'));
    expect(LOW.mist.length).toBeLessThan(HIGH.mist.length);
  });

  it('makes Low a subset of High: every Low tree stands where a High tree stands', () => {
    const key = (x, z) => `${x.toFixed(4)},${z.toFixed(4)}`;
    const high = new Set();
    for (const c of HIGH.cells) {
      for (const field of ['trees', 'pines']) for (let i = 0; i < c[field].length; i += STRIDE) high.add(key(c[field][i], c[field][i + 2]));
    }
    for (const c of LOW.cells) {
      for (const field of ['trees', 'pines']) for (let i = 0; i < c[field].length; i += STRIDE) expect(high.has(key(c[field][i], c[field][i + 2]))).toBe(true);
    }
  });
});

describe('scenery: cells that can be culled', () => {
  it('gives each cell a radius that bounds every instance in it', () => {
    expect(HIGH.cells.length).toBeGreaterThan(8);
    for (const c of HIGH.cells) expect(c.radius).toBeGreaterThan(0);
    let outside = 0;
    each(HIGH, (x, z, arr, c) => {
      if (Math.hypot(x - c.center.x, z - c.center.z) > c.radius) outside += 1;
    });
    expect(outside).toBe(0);
  });

  it('keeps a cell no wider than its radius allows: the radius stays near the cell, not the whole land', () => {
    for (const c of HIGH.cells) expect(c.radius).toBeLessThan(CELL_SIZE * 1.1);
  });

  it('lists the cells in the order of their keys', () => {
    const keys = HIGH.cells.map((c) => c.key.split(',').map(Number));
    for (let i = 1; i < keys.length; i++) expect(keys[i][1] > keys[i - 1][1] || (keys[i][1] === keys[i - 1][1] && keys[i][0] > keys[i - 1][0])).toBe(true);
  });
});

describe('landmarks stand beside the road', () => {
  const spots = landmarkSpots();

  it('has one for the start, the six named spaces, the three traps, the two shortcuts and the seven landmark spaces', () => {
    const want = [0, ...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX].sort((a, b) => a - b);
    expect(LANDMARK_SPACES).toEqual(want);
    expect(spots.map((s) => s.index)).toEqual(want);
    expect(spots).toHaveLength(19);
  });

  it('names a geometry kind the builders have for each', () => {
    for (const i of LANDMARK_SPACES) expect(LANDMARK_KINDS).toContain(LANDMARK_AT[i]);
    for (const k of LANDMARK_KINDS) expect(Object.values(LANDMARK_AT)).toContain(k);
  });

  it('keeps each footprint clear of the road by the corridor, and near its own space', () => {
    for (const s of spots) {
      expect(s.footprint).toBe(LANDMARK_FOOTPRINT[s.kind]);
      expect(roadDistance(s.x, s.z)).toBeGreaterThanOrEqual(s.footprint + CORRIDOR);
      const at = spaceXZ(s.index);
      expect(Math.hypot(s.x - at.x, s.z - at.z)).toBeLessThan(8);
      expect(Number.isFinite(s.ry)).toBe(true);
    }
  });

  it('keeps landmarks apart from each other', () => {
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        expect(Math.hypot(spots[i].x - spots[j].x, spots[i].z - spots[j].z)).toBeGreaterThanOrEqual(spots[i].footprint + spots[j].footprint);
      }
    }
  });

  it('keeps trees and rocks out of every landmark circle', () => {
    let inside = 0;
    each(HIGH, (x, z) => {
      if (spots.some((s) => Math.hypot(x - s.x, z - s.z) < s.footprint)) inside += 1;
    }, ['trees', 'pines', 'rocks']);
    expect(inside).toBe(0);
  });
});

describe('scenery source', () => {
  const text = readFileSync(fileURLToPath(new URL('./scenery.js', import.meta.url)), 'utf8');
  // the import lines only: a comment may say what the module avoids
  const imports = text.split('\n').filter((l) => /^\s*import\b/.test(l));

  it('imports neither the deck generator nor three.js', () => {
    expect(imports.length).toBeGreaterThan(0);
    const specifiers = imports.map((l) => (l.match(/from\s+['"]([^'"]+)['"]/) || [])[1]);
    expect(specifiers).toContain('./prng.js');
    for (const spec of specifiers) {
      expect(spec).toBeTypeOf('string');
      expect(spec).not.toMatch(/(^|\/)rng(\.js)?$/);
      expect(spec).not.toMatch(/^three/);
    }
  });

  it('never calls the global random function', () => {
    expect(text.includes('Math.' + 'random')).toBe(false);
  });
});
