import { describe, it, expect } from 'vitest';
import { BOARD_POINTS } from '../layout/boardPoints.js';
import { WORLD_SCALE, toWorld, spaceXZ, tangentAt, CITY_GAP, cityXZ, cityPoint } from './roadMap.js';

const LAST = BOARD_POINTS.length - 1;

describe('road map: the 134 spaces in the 3D world (GFX-01)', () => {
  it('maps all 134 board points to finite world positions', () => {
    expect(BOARD_POINTS).toHaveLength(134);
    for (let i = 0; i <= LAST; i++) {
      const { x, z } = spaceXZ(i);
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(z)).toBe(true);
    }
  });

  it('puts space i exactly where toWorld puts BOARD_POINTS[i]', () => {
    for (let i = 0; i <= LAST; i++) expect(spaceXZ(i)).toEqual(toWorld(BOARD_POINTS[i]));
  });

  it('spaces adjacent spaces 1 world unit apart on average', () => {
    let sum = 0;
    for (let i = 0; i < LAST; i++) {
      const a = spaceXZ(i);
      const b = spaceXZ(i + 1);
      sum += Math.hypot(b.x - a.x, b.z - a.z);
    }
    expect(Math.abs(sum / LAST - 1)).toBeLessThan(1e-9);
    expect(WORLD_SCALE).toBeGreaterThan(0);
  });

  it('gives every tangent unit length, including the last space', () => {
    for (let i = 0; i <= LAST; i++) {
      const t = tangentAt(i);
      expect(Math.abs(Math.hypot(t.x, t.z) - 1)).toBeLessThan(1e-9);
    }
  });

  it('points each tangent at the next space', () => {
    for (let i = 0; i < LAST; i++) {
      const a = spaceXZ(i);
      const b = spaceXZ(i + 1);
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const t = tangentAt(i);
      expect(t.x).toBeCloseTo((b.x - a.x) / len, 9);
      expect(t.z).toBeCloseTo((b.z - a.z) / len, 9);
    }
  });

  it('puts the start on the camera side (positive z) and Glorification far away (negative z)', () => {
    const start = spaceXZ(0);
    const end = spaceXZ(LAST);
    expect(start.z).toBeGreaterThan(0);
    expect(end.z).toBeLessThan(0);
    expect(start.z).toBeGreaterThan(end.z);
  });

  it('runs the road away from the viewer overall: the middle is nearer than the end and farther than the start', () => {
    const mid = spaceXZ(Math.floor(LAST / 2)).z;
    expect(spaceXZ(LAST).z).toBeLessThan(mid);
    expect(mid).toBeLessThan(spaceXZ(0).z);
  });

  it('clamps an index outside 0 to 133 to the nearest end', () => {
    expect(spaceXZ(-5)).toEqual(spaceXZ(0));
    expect(spaceXZ(500)).toEqual(spaceXZ(LAST));
    expect(tangentAt(500)).toEqual(tangentAt(LAST));
  });
});

describe('the Celestial City stands beyond Glorification along the final tangent (GFX-01)', () => {
  it('is CITY_GAP world units past space 133 in the direction the road arrived by', () => {
    const end = spaceXZ(LAST);
    const t = tangentAt(LAST);
    const c = cityXZ();
    expect(CITY_GAP).toBeGreaterThan(0);
    expect(c.x).toBeCloseTo(end.x + t.x * CITY_GAP, 10);
    expect(c.z).toBeCloseTo(end.z + t.z * CITY_GAP, 10);
    expect(Math.hypot(c.x - end.x, c.z - end.z)).toBeCloseTo(CITY_GAP, 10);
  });

  it('is farther from the start than Glorification is, so the road runs toward it', () => {
    const s = spaceXZ(0);
    const end = spaceXZ(LAST);
    const c = cityXZ();
    expect(Math.hypot(c.x - s.x, c.z - s.z)).toBeGreaterThan(Math.hypot(end.x - s.x, end.z - s.z));
  });

  it('gives the pillar base as a point on the ground at the city', () => {
    const c = cityXZ();
    const p = cityPoint();
    expect(p.x).toBe(c.x);
    expect(p.z).toBe(c.z);
    expect(p.y).toBeGreaterThanOrEqual(0);
    expect(p.y).toBeLessThan(2);
  });
});
