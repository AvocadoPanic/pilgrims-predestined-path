/* Small helpers the geometry builders share (D-04: every shape is made in code). Everything here runs in Node: three.js
   builds geometry without a window or a document, so the builders are unit tested in plain vitest. A builder returns a
   BufferGeometry with finite bounds; one that needs more than one color paints a vertex color attribute with `part`, so
   a single draw call draws a whole tree or building. */
import { BufferAttribute, Color, IcosahedronGeometry, Matrix4 } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeRng } from '../prng.js';

/* A copy of the geometry ready to merge: no uv, smooth normals, not indexed, moved by matrix, and painted hex (a vertex
   color attribute) when hex is given. Colors are read the way a material color is, so they match the scene's. */
export function part(geometry, hex = null, matrix = null) {
  let g = geometry.clone();
  g.deleteAttribute('uv');
  if (!g.getAttribute('normal')) g.computeVertexNormals();
  if (g.index !== null) g = g.toNonIndexed();
  if (matrix !== null) g.applyMatrix4(matrix);
  if (hex !== null) {
    const c = new Color(hex);
    const n = g.getAttribute('position').count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new BufferAttribute(colors, 3));
  }
  return g;
}

/* One geometry from several parts made by `part` (all painted, or none), with its bounds computed. */
export function build(parts) {
  const g = mergeGeometries(parts, false);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/* The same geometry with its bounds computed (a builder's last step). */
export function finish(g) {
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

const _m = new Matrix4();
/* A matrix that moves by (x, y, z), turns about the y axis by ry and scales by (sx, sy, sz), in that order of effect. */
export function place(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) {
  return _m.makeRotationY(ry).scale({ x: sx, y: sy, z: sz }).setPosition(x, y, z).clone();
}

/* A rough lump: an icosphere of the given radius whose every vertex is pushed in or out by up to `jitter` of its radius,
   from a stream started at `seed` (so one seed is one lump, always). The normals are smooth. */
export function blob(radius, detail, jitter, seed) {
  let g = new IcosahedronGeometry(radius, detail);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g);
  const rng = makeRng(seed);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const k = 1 + (rng() * 2 - 1) * jitter;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}
