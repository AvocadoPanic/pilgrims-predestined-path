/* The pilgrims (GFX-01, D-04, D-07): a hooded figure in a long cloak, carrying a lantern on a staff. Built from three's own
   primitives in code. A figurine faces +z, stands on y = 0 and is about 0.95 tall; its cloak and hood take the pilgrim's
   color, so the cloak is a geometry of its own (figurineGeometry) and the face, the staff and the lantern are separate
   ones the world gives their own materials. Pure geometry: it runs in Node. */
import { CylinderGeometry, LatheGeometry, SphereGeometry, ConeGeometry, Vector2 } from 'three';
import { build, finish, part } from './util.js';

/* Where the lantern hangs, in the figurine's own space (x to its right), and how tall it stands. */
export const LANTERN_AT = { x: 0.25, y: 0.9, z: 0.04 };
export const FIGURINE_HEIGHT = 0.95;

/* The cloak and the hood, one geometry: a long robe that narrows to the shoulders and a hood over them, open at the front. */
export function figurineGeometry() {
  const robe = new LatheGeometry(
    [
      [0.001, 0],
      [0.22, 0],
      [0.235, 0.035],
      [0.2, 0.14],
      [0.15, 0.4],
      [0.115, 0.58],
      [0.125, 0.67],
      [0.001, 0.71],
    ].map(([x, y]) => new Vector2(x, y)),
    22,
  );
  const hood = new SphereGeometry(0.145, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.64);
  hood.scale(1, 1.12, 1.05);
  hood.translate(0, 0.76, -0.025);
  return build([part(robe), part(hood)]);
}

/* The face in the hood: a small sphere, drawn in an ivory material by the world. */
export function faceGeometry() {
  const face = new SphereGeometry(0.078, 14, 10);
  face.translate(0, 0.79, 0.07);
  return finish(face);
}

/* The staff the lantern hangs from, a thin tapered rod standing at the figurine's right. */
export function staffGeometry() {
  const staff = new CylinderGeometry(0.016, 0.022, 1.08, 8);
  staff.translate(LANTERN_AT.x, 0.54, LANTERN_AT.z);
  return finish(staff);
}

/* The lantern: a small glass body with a cap, about its own origin, drawn in the emissive warm material. The world places
   it at LANTERN_AT. */
export function lanternGeometry() {
  const body = new SphereGeometry(0.058, 12, 10);
  body.scale(1, 1.18, 1);
  const cap = new ConeGeometry(0.05, 0.05, 10);
  cap.translate(0, 0.088, 0);
  return build([part(body), part(cap)]);
}
