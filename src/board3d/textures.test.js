import { describe, it, expect } from 'vitest';
import { cobbleMaps, waterNormals, softDot, COBBLE } from './textures.js';

describe('textures made in code (D-04)', () => {
  it('makes the cobble maps the size they say, opaque, the same twice and different for another seed', () => {
    const a = cobbleMaps(1);
    const b = cobbleMaps(1);
    const c = cobbleMaps(2);
    expect(a.width).toBe(COBBLE.width);
    expect(a.height).toBe(COBBLE.height);
    expect(a.color).toHaveLength(COBBLE.width * COBBLE.height * 4);
    expect(a.normal).toHaveLength(COBBLE.width * COBBLE.height * 4);
    for (let i = 3; i < a.color.length; i += 4 * 97) expect(a.color[i]).toBe(255);
    expect(Buffer.compare(Buffer.from(a.color), Buffer.from(b.color))).toBe(0);
    expect(Buffer.compare(Buffer.from(a.color), Buffer.from(c.color))).not.toBe(0);
  });

  it('draws a lighter, smoother strip down the middle of the road than at its edge', () => {
    const { width, height, color, normal } = cobbleMaps(3);
    const lum = (x, y) => {
      const o = (y * width + x) * 4;
      return color[o] + color[o + 1] + color[o + 2];
    };
    const flat = (x, y) => Math.abs(normal[(y * width + x) * 4] - 128) + Math.abs(normal[(y * width + x) * 4 + 1] - 128);
    let mid = 0;
    let edge = 0;
    let midSlope = 0;
    let edgeSlope = 0;
    let n = 0;
    const half = Math.round(width * COBBLE.wornHalf * 0.5);
    for (let y = 0; y < height; y++) {
      for (let dx = -half; dx <= half; dx++) {
        mid += lum(width / 2 + dx, y);
        midSlope += flat(width / 2 + dx, y);
        edge += lum(Math.round(width * 0.2) + dx, y);
        edgeSlope += flat(Math.round(width * 0.2) + dx, y);
        n += 1;
      }
    }
    expect(mid / n).toBeGreaterThan(edge / n);
    expect(midSlope / n).toBeLessThan(edgeSlope / n);
  });

  it('points the normals up: blue is the largest channel nearly everywhere', () => {
    const { normal } = cobbleMaps(4);
    let up = 0;
    let total = 0;
    for (let i = 0; i < normal.length; i += 4 * 13) {
      total += 1;
      if (normal[i + 2] >= normal[i] && normal[i + 2] >= normal[i + 1]) up += 1;
    }
    expect(up / total).toBeGreaterThan(0.95);
  });

  it('makes the water normals and the soft dot', () => {
    const w = waterNormals(32, 10, 5);
    expect(w.normal).toHaveLength(32 * 32 * 4);
    expect(Buffer.compare(Buffer.from(w.normal), Buffer.from(waterNormals(32, 10, 5).normal))).toBe(0);
    const d = softDot(16);
    expect(d.data).toHaveLength(16 * 16 * 4);
    const alpha = (x, y) => d.data[(y * 16 + x) * 4 + 3];
    expect(alpha(8, 8)).toBeGreaterThan(200);
    expect(alpha(0, 0)).toBe(0);
  });
});
