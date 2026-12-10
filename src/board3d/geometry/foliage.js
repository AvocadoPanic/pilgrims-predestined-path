/* Trees, grass and rocks (D-04: all procedural). A tree is one merged geometry with its trunk and crown painted in vertex
   colors, so one instanced mesh draws a whole kind of tree; the world tints each instance a little from a seeded stream.
   Counts are kept low on purpose (a few hundred faces a tree) because a few hundred trees stand along the road. Pure
   geometry: it runs in Node. */
import { BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry } from 'three';
import { build, blob, finish, part, place } from './util.js';

export const TREE_KINDS = ['oak', 'pine'];
/* How tall a tree of scale 1 is, and how wide its crown reaches from the trunk, in world units. */
export const TREE_HEIGHT = { oak: 2.7, pine: 2.9 };
export const TREE_REACH = { oak: 0.95, pine: 0.85 };
export const GRASS_HEIGHT = 0.24;

const TRUNK = '#3d2c20';
const OAK_LEAVES = ['#2f5a24', '#36632a', '#284f20', '#3e6a2b'];
const PINE_NEEDLES = ['#1f3a26', '#25442b', '#1a3322', '#2a4a30'];

/* A tree of the given kind ('oak' or 'pine'), standing on y = 0, trunk and crown painted. The shape is the same for every
   call: the instance's own turn and size make each one differ. */
export function treeGeometry(kind) {
  if (!TREE_KINDS.includes(kind)) throw new RangeError(`tree kind must be one of ${TREE_KINDS.join(', ')}, not ${String(kind)}`);
  const parts = [];
  if (kind === 'oak') {
    const trunk = new CylinderGeometry(0.07, 0.15, 1.5, 8);
    trunk.translate(0, 0.75, 0);
    parts.push(part(trunk, TRUNK));
    // [radius, x, y, z]: a cluster of lumps, one big and a few small, each a shade of green of its own
    [
      [0.7, 0, 1.8, 0],
      [0.52, 0.45, 1.5, 0.1],
      [0.5, -0.4, 1.55, -0.1],
    ].forEach(([r, x, y, z], k) => {
      parts.push(part(blob(r, 1, 0.16, 31 + k), OAK_LEAVES[k % OAK_LEAVES.length], place(x, y, z)));
    });
  } else {
    const trunk = new CylinderGeometry(0.06, 0.13, 1.3, 7);
    trunk.translate(0, 0.65, 0);
    parts.push(part(trunk, TRUNK));
    // [radius, height, y]: four cones, wide at the bottom, stacked
    [
      [0.82, 1.1, 0.95],
      [0.66, 0.95, 1.5],
      [0.5, 0.85, 2.0],
      [0.32, 0.75, 2.5],
    ].forEach(([r, h, y], k) => {
      parts.push(part(new ConeGeometry(r, h, 9), PINE_NEEDLES[k % PINE_NEEDLES.length], place(0, y, 0)));
    });
  }
  return build(parts);
}

/* One blade of grass: a single triangle (a field has tens of thousands, and triangles this thin are what cost on a weak GPU),
   GRASS_HEIGHT tall on y = 0 and about 0.07 wide at its root, darkest at the root so a field reads as having depth. Its
   normal points up (a blade is lit from above); the material draws both sides. */
export function grassBladeGeometry() {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array([-0.036, 0, 0, 0.036, 0, 0, 0, GRASS_HEIGHT, 0]), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array([0, 1, 0, 0, 1, 0, 0, 1, 0]), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array([0.35, 0.35, 0.35, 0.35, 0.35, 0.35, 1.2, 1.15, 1]), 3));
  g.setIndex([0, 1, 2]);
  return finish(g);
}

/* A rough rock about 0.45 in radius: a lump of its own for each seedValue (the same value always gives the same rock). */
export function rockGeometry(seedValue = 3) {
  return finish(blob(0.45, 1, 0.22, seedValue >>> 0));
}
