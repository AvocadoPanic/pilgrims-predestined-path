import { describe, it, expect } from 'vitest';
import { spaceXZ } from './roadMap.js';
import { figurinePose, ribbonPath, WALK_BOB, LIFT_HEIGHT, HOP_HEIGHT, RIDE_HOVER, hopOffset, effectProgress } from './beats.js';

const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

describe('figurinePose: a walk (steps)', () => {
  const beat = { kind: 'steps', from: 10, to: 13, path: [11, 12, 13] };

  it('is on the first stone at t 0 and on the last stone at t 1, at ground level', () => {
    const a = figurinePose(beat, 0);
    const z = figurinePose(beat, 1);
    expect(near(a.x, spaceXZ(10).x) && near(a.z, spaceXZ(10).z)).toBe(true);
    expect(near(z.x, spaceXZ(13).x) && near(z.z, spaceXZ(13).z)).toBe(true);
    expect(a.y).toBe(0);
    expect(near(z.y, 0)).toBe(true);
  });

  it('is on each stone in turn at t of k over n, and rises by WALK_BOB halfway between stones', () => {
    for (let k = 0; k <= 3; k++) {
      const p = figurinePose(beat, k / 3);
      expect(near(p.x, spaceXZ(10 + k).x, 1e-9)).toBe(true);
      expect(near(p.z, spaceXZ(10 + k).z, 1e-9)).toBe(true);
      expect(near(p.y, 0, 1e-9)).toBe(true);
    }
    for (let k = 0; k < 3; k++) {
      const mid = figurinePose(beat, (k + 0.5) / 3);
      expect(near(mid.y, WALK_BOB, 1e-9)).toBe(true);
    }
  });

  it('never rises above WALK_BOB and never dips below the ground over the whole walk', () => {
    let top = 0;
    let low = 0;
    for (let i = 0; i <= 300; i++) {
      const p = figurinePose(beat, i / 300);
      top = Math.max(top, p.y);
      low = Math.min(low, p.y);
    }
    expect(top).toBeLessThanOrEqual(WALK_BOB + 1e-12);
    expect(top).toBeGreaterThan(WALK_BOB * 0.99);
    expect(low).toBeGreaterThanOrEqual(-1e-12);
  });

  it('moves along the road: halfway between two stones it stands midway between them', () => {
    const p = figurinePose({ kind: 'steps', from: 20, to: 21, path: [21] }, 0.5);
    const a = spaceXZ(20);
    const b = spaceXZ(21);
    expect(near(p.x, (a.x + b.x) / 2)).toBe(true);
    expect(near(p.z, (a.z + b.z) / 2)).toBe(true);
  });

  it('faces the way it is walking', () => {
    const p = figurinePose({ kind: 'steps', from: 20, to: 21, path: [21] }, 0.5);
    const a = spaceXZ(20);
    const b = spaceXZ(21);
    expect(near(p.facing, Math.atan2(b.x - a.x, b.z - a.z), 1e-9)).toBe(true);
  });

  it('walks every stone when no path is given', () => {
    const p = figurinePose({ kind: 'steps', from: 30, to: 32 }, 0.5);
    expect(near(p.x, spaceXZ(31).x) && near(p.z, spaceXZ(31).z)).toBe(true);
  });

  it('the last step can ease out: it covers more than the linear share early on and still ends on the stone', () => {
    const lin = figurinePose({ kind: 'steps', from: 5, to: 6, path: [6] }, 0.25);
    const out = figurinePose({ kind: 'steps', from: 5, to: 6, path: [6], ease: 'out' }, 0.25);
    const a = spaceXZ(5);
    const b = spaceXZ(6);
    const share = (p) => Math.hypot(p.x - a.x, p.z - a.z) / Math.hypot(b.x - a.x, b.z - a.z);
    expect(share(out)).toBeGreaterThan(share(lin));
    const end = figurinePose({ kind: 'steps', from: 5, to: 6, path: [6], ease: 'out' }, 1);
    expect(near(end.x, b.x) && near(end.z, b.z)).toBe(true);
  });

  it('writes into the object it is given and returns it, so a frame allocates nothing', () => {
    const out = { x: 0, y: 0, z: 0, facing: 0 };
    const p = figurinePose(beat, 0.4, out);
    expect(p).toBe(out);
    expect(out).toEqual(figurinePose(beat, 0.4));
  });

  it('clamps t to 0 to 1 and stays on the stone for a walk of no steps', () => {
    expect(figurinePose(beat, -3)).toEqual(figurinePose(beat, 0));
    expect(figurinePose(beat, 9)).toEqual(figurinePose(beat, 1));
    const still = figurinePose({ kind: 'steps', from: 7, to: 7, path: [] }, 0.5);
    expect(near(still.x, spaceXZ(7).x) && near(still.z, spaceXZ(7).z) && still.y === 0).toBe(true);
  });
});

describe('figurinePose: a flight (lift)', () => {
  const beat = { kind: 'lift', from: 40, to: 52 };

  it('peaks at LIFT_HEIGHT (1.2) at t 0.5', () => {
    expect(LIFT_HEIGHT).toBe(1.2);
    expect(near(figurinePose(beat, 0.5).y, LIFT_HEIGHT)).toBe(true);
  });

  it('starts on the first stone, lands on the destination stone, and never goes under the ground', () => {
    const a = figurinePose(beat, 0);
    const z = figurinePose(beat, 1);
    expect(near(a.x, spaceXZ(40).x) && near(a.z, spaceXZ(40).z) && a.y === 0).toBe(true);
    expect(near(z.x, spaceXZ(52).x) && near(z.z, spaceXZ(52).z) && near(z.y, 0)).toBe(true);
    for (let i = 0; i <= 100; i++) {
      const p = figurinePose(beat, i / 100);
      expect(p.y).toBeGreaterThanOrEqual(-1e-12);
      expect(p.y).toBeLessThanOrEqual(LIFT_HEIGHT + 1e-12);
    }
  });

  it('flies on the straight line between the two stones, and gets there monotonically', () => {
    const a = spaceXZ(40);
    const b = spaceXZ(52);
    let last = -1;
    for (let i = 0; i <= 50; i++) {
      const p = figurinePose(beat, i / 50);
      const along = ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2);
      const off = Math.abs((p.x - a.x) * (b.z - a.z) - (p.z - a.z) * (b.x - a.x)) / Math.hypot(b.x - a.x, b.z - a.z);
      expect(off).toBeLessThan(1e-9);
      expect(along).toBeGreaterThanOrEqual(last - 1e-12);
      last = along;
    }
  });
});

describe('ribbonPath and figurinePose: a shortcut ride', () => {
  it('runs from one end of the shortcut to the other, with enough points to draw a strip', () => {
    const path = ribbonPath(48, 60);
    expect(path.length).toBeGreaterThanOrEqual(8);
    expect(near(path[0].x, spaceXZ(48).x) && near(path[0].z, spaceXZ(48).z)).toBe(true);
    const end = path[path.length - 1];
    expect(near(end.x, spaceXZ(60).x) && near(end.z, spaceXZ(60).z)).toBe(true);
    for (const p of path) expect(Number.isFinite(p.x) && Number.isFinite(p.z)).toBe(true);
  });

  it('is the same ribbon for the other shortcut, 85 to 97', () => {
    const path = ribbonPath(85, 97);
    expect(near(path[0].x, spaceXZ(85).x)).toBe(true);
    expect(near(path[path.length - 1].z, spaceXZ(97).z)).toBe(true);
  });

  it('is followed by the ride: it starts on 48, stays on the ribbon, and ends on 60', () => {
    const path = ribbonPath(48, 60);
    const beat = { kind: 'ride', from: 48, to: 60, path };
    const a = figurinePose(beat, 0);
    const z = figurinePose(beat, 1);
    expect(near(a.x, spaceXZ(48).x) && near(a.z, spaceXZ(48).z)).toBe(true);
    expect(near(z.x, spaceXZ(60).x) && near(z.z, spaceXZ(60).z)).toBe(true);
    const s = spaceXZ(48);
    const e = spaceXZ(60);
    for (let i = 0; i <= 40; i++) {
      const p = figurinePose(beat, i / 40);
      const off = Math.abs((p.x - s.x) * (e.z - s.z) - (p.z - s.z) * (e.x - s.x)) / Math.hypot(e.x - s.x, e.z - s.z);
      expect(off).toBeLessThan(1e-9);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(RIDE_HOVER + 1e-12);
    }
  });

  it('builds its own ribbon when the beat carries none', () => {
    const p = figurinePose({ kind: 'ride', from: 85, to: 97 }, 1);
    expect(near(p.x, spaceXZ(97).x) && near(p.z, spaceXZ(97).z)).toBe(true);
  });

  it('eases in and out: it has covered less than a quarter of the ride at t 0.25', () => {
    const path = ribbonPath(48, 60);
    const p = figurinePose({ kind: 'ride', from: 48, to: 60, path }, 0.25);
    const s = spaceXZ(48);
    const e = spaceXZ(60);
    const share = Math.hypot(p.x - s.x, p.z - s.z) / Math.hypot(e.x - s.x, e.z - s.z);
    expect(share).toBeLessThan(0.25);
  });
});

describe('hops and effect timing', () => {
  it('a hop rises HOP_HEIGHT (0.25 wu) at its middle and is on the ground at both ends', () => {
    expect(HOP_HEIGHT).toBe(0.25);
    expect(hopOffset(0)).toBe(0);
    expect(near(hopOffset(0.5), HOP_HEIGHT)).toBe(true);
    expect(near(hopOffset(1), 0)).toBe(true);
    expect(hopOffset(-1)).toBe(0);
    expect(hopOffset(2)).toBe(0);
  });

  it('effectProgress is the share of an effect time that has passed, between 0 and 1', () => {
    expect(effectProgress(1000, 1000, 500)).toBe(0);
    expect(effectProgress(1250, 1000, 500)).toBe(0.5);
    expect(effectProgress(1500, 1000, 500)).toBe(1);
    expect(effectProgress(9000, 1000, 500)).toBe(1);
    expect(effectProgress(900, 1000, 500)).toBe(0);
    expect(effectProgress(1100, 1000, 0)).toBe(1);
  });
});
