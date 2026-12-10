/* The textures of the 3D road, made in code (D-04: no image file). Each function returns plain typed arrays that the world
   hands to a DataTexture, so they run in Node and the same seed always gives the same pixels. No browser global and no
   three.js here.
   The road's cobbles are a Worley cell pattern: one stone to each cell of a jittered grid, a mortar line where two stones
   meet, a color for each stone, and a lighter, smoother worn strip down the middle where the feet go. The grid wraps in
   both directions so the strip repeats along the road without a seam. */
import { makeRng } from './prng.js';

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* The cobble texture's size in pixels, the stones across and along it, and the worn strip's half width as a share of the
   road's width. The texture covers the road's full width across and TILE_LENGTH world units along. */
export const COBBLE = { width: 256, height: 384, cols: 6, rows: 9, wornHalf: 0.07 };
export const TILE_LENGTH = 1.8;

/* Color and normal maps for the road, as { width, height, color, normal } with color and normal RGBA bytes row by row. The
   color map is sRGB, the normal map is linear (x and y in red and green, up in blue). */
export function cobbleMaps(seed = 0x0c0bb1e5) {
  const { width, height, cols, rows, wornHalf } = COBBLE;
  const rng = makeRng(seed);
  const jx = new Float32Array(cols * rows);
  const jy = new Float32Array(cols * rows);
  const tone = new Float32Array(cols * rows);
  for (let k = 0; k < cols * rows; k++) {
    jx[k] = (rng() - 0.5) * 0.7;
    jy[k] = (rng() - 0.5) * 0.7;
    tone[k] = rng();
  }
  const heightMap = new Float32Array(width * height);
  const color = new Uint8Array(width * height * 4);
  const mortar = [34, 28, 22];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = (x / width) * cols;
      const v = (y / height) * rows;
      const cu = Math.floor(u);
      const cv = Math.floor(v);
      let f1 = 9;
      let f2 = 9;
      let near = 0;
      for (let dv = -1; dv <= 1; dv++) {
        for (let du = -1; du <= 1; du++) {
          const gu = cu + du;
          const gv = cv + dv;
          const k = ((gv + rows) % rows) * cols + ((gu + cols) % cols);
          const d = Math.hypot(gu + 0.5 + jx[k] - u, gv + 0.5 + jy[k] - v);
          if (d < f1) {
            f2 = f1;
            f1 = d;
            near = k;
          } else if (d < f2) {
            f2 = d;
          }
        }
      }
      const edge = f2 - f1;
      const dome = smooth(0, 0.34, edge);
      const across = Math.abs(x / width - 0.5);
      const worn = 1 - smooth(wornHalf * 0.7, wornHalf * 1.3, across);
      // a worn stone is flatter and its mortar is filled and paler
      heightMap[y * width + x] = dome * (0.75 + 0.25 * tone[near]) * (1 - 0.45 * worn);
      const lum = 100 + tone[near] * 46 + worn * 34;
      const stone = smooth(0.02, 0.2, edge);
      const m = stone + (1 - stone) * 0.65 * worn;
      const o = (y * width + x) * 4;
      color[o] = Math.round(mortar[0] + (lum + 14 - mortar[0]) * m);
      color[o + 1] = Math.round(mortar[1] + (lum + 6 - mortar[1]) * m);
      color[o + 2] = Math.round(mortar[2] + (lum - 8 - mortar[2]) * m);
      color[o + 3] = 255;
    }
  }
  return { width, height, color, normal: normalsFromHeights(heightMap, width, height, 3) };
}

/* Normal map bytes (RGBA) from a height field, wrapping at the edges. strength scales the slope. */
export function normalsFromHeights(h, width, height, strength) {
  const out = new Uint8Array(width * height * 4);
  const at = (x, y) => h[((y + height) % height) * width + ((x + width) % width)];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const dy = (at(x, y - 1) - at(x, y + 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const o = (y * width + x) * 4;
      out[o] = Math.round((dx / len * 0.5 + 0.5) * 255);
      out[o + 1] = Math.round((dy / len * 0.5 + 0.5) * 255);
      out[o + 2] = Math.round((1 / len * 0.5 + 0.5) * 255);
      out[o + 3] = 255;
    }
  }
  return out;
}

/* The wave normals of the pond: a sum of crossing sine waves that tiles, as { size, normal }. */
export function waterNormals(size = 128, waves = 40, seed = 0x57a7e11) {
  const rng = makeRng(seed);
  const set = [];
  for (let k = 0; k < waves; k++) {
    let kx = Math.round(rng() * 24 - 12);
    const ky = Math.round(rng() * 24 - 12);
    if (kx === 0 && ky === 0) kx = 1;
    set.push([kx, ky, rng() * Math.PI * 2, 1 / Math.hypot(kx, ky)]);
  }
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let v = 0;
      for (const [kx, ky, ph, a] of set) v += Math.sin((Math.PI * 2 * (kx * x + ky * y)) / size + ph) * a;
      h[y * size + x] = v;
    }
  }
  return { size, normal: normalsFromHeights(h, size, size, 1.6) };
}

/* A soft round dot (white, its alpha falling from the middle to nothing at the edge), as { size, data } RGBA bytes. The mist
   banks and the lantern glows are sprites that wear it. */
export function softDot(size = 64) {
  const data = new Uint8Array(size * size * 4);
  const c = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.hypot(x - c, y - c) / c;
      const a = r >= 1 ? 0 : (1 - r) * (1 - r) * (3 - 2 * (1 - r)) * 0.9 + (r < 0.3 ? 0.1 : 0);
      const o = (y * size + x) * 4;
      data[o] = 255;
      data[o + 1] = 255;
      data[o + 2] = 255;
      data[o + 3] = Math.round(clamp01(a) * 255);
    }
  }
  return { size, data };
}
