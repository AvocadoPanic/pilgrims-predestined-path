/* The landmarks that stand beside the road (GFX-01, D-04): a small form for each of the six named spaces, the three traps,
   the two shortcuts and the seven landmark spaces, and the start's gate. Procedural and for mood only: the words players
   read are on plates, never on these. Each kind is one merged geometry painted in vertex colors (one draw call), standing
   on y = 0 about its own origin and facing +z; the world turns and places it beside the road at its space (scenery.js says
   where). The few that glow or shine (the tablets on Mount Sinai, the mud, the pond) are geometries of their own so the
   world can give them their own materials. Pure geometry: it runs in Node. */
import { BoxGeometry, CircleGeometry, Color, ConeGeometry, CylinderGeometry, Float32BufferAttribute, Matrix4, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { blob, build, finish, part, place } from './util.js';
import { treeGeometry } from './foliage.js';

/* Every landmark kind the world can draw. */
export const LANDMARK_KINDS = [
  'wicket',
  'apple',
  'pulpit',
  'theses',
  'lectern',
  'spire',
  'crown',
  'slough',
  'monolith',
  'cliffs',
  'narrowgate',
  'signpost',
  'forest',
  'sinai',
  'cloister',
  'deadwood',
  'sea',
  'castle',
  'goldarch',
];

/* How tall Mount Sinai is, and the point on it where the tablets rest, in world units. */
export const SINAI_HEIGHT = 4.6;
export const MUD_RADIUS = 1.8;
export const POND_RADIUS = 2.3;

const STONE = '#8d8270';
const STONE_DARK = '#5f594f';
const STONE_PALE = '#c9bfa8';
const WOOD = '#4a3322';
const GOLD = '#d4a64a';
const RED = '#a33a2a';
const PAPER = '#e8dfcf';
const REED = '#4c5a2a';
const DEAD = '#2c2420';

const box = (w, h, d, x, y, z, hex, ry = 0) => part(new BoxGeometry(w, h, d), hex, place(x, y + h / 2, z, ry));
const cyl = (rt, rb, h, seg, x, y, z, hex) => part(new CylinderGeometry(rt, rb, h, seg), hex, place(x, y + h / 2, z));
const cone = (r, h, seg, x, y, z, hex, ry = 0) => part(new ConeGeometry(r, h, seg), hex, place(x, y + h / 2, z, ry));
const ball = (r, x, y, z, hex) => part(new SphereGeometry(r, 10, 8), hex, place(x, y, z));

/* A matrix that scales by s, leans by rz about the z axis, then moves to (x, y, z). */
const tilt = (x, y, z, s, rz) => new Matrix4().makeRotationZ(rz).scale(new Vector3(s, s, s)).setPosition(x, y, z);

/* A column: a shaft with a base and a cap. */
const column = (x, z, h, hex) => [cyl(0.2, 0.22, h, 10, x, 0, z, hex), box(0.55, 0.14, 0.55, x, 0, z, hex), box(0.5, 0.12, 0.5, x, h, z, hex)];

/* A mountain: a cone roughened by sines, painted rock below and snow above, with a snow line that wanders. */
function mountain(radius, height, seed) {
  let g = new ConeGeometry(radius, height, 28, 9);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g);
  const p = g.getAttribute('position');
  const colors = new Float32Array(p.count * 3);
  const rock = new Color('#5e574e');
  const rock2 = new Color('#7d7466');
  const snow = new Color('#e9edf3');
  const c = new Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const a = Math.atan2(z, x);
    const t = (y + height / 2) / height;
    if (t < 0.99) {
      const k = 1 + 0.2 * Math.sin(a * 5 + y * 0.9 + seed) + 0.09 * Math.sin(a * 13 + y * 2.3) + 0.05 * Math.sin(a * 29 + y * 4.1);
      p.setX(i, x * k);
      p.setZ(i, z * k);
    }
    c.copy(rock).lerp(rock2, 0.5 + 0.5 * Math.sin(a * 9 + y * 1.7));
    if (t > 0.74 + 0.05 * Math.sin(a * 7 + seed)) c.copy(snow);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  g.translate(0, height / 2, 0);
  return g;
}

/* Mount Sinai: a mountain with a snow cap, its foot on y = 0 and its peak at SINAI_HEIGHT. */
export function sinaiGeometry() {
  return build([part(mountain(2.0, SINAI_HEIGHT, 1.3))]);
}

/* The two tablets of the law that glow on the peak of Mount Sinai, drawn in an emissive material by the world. */
export function tabletsGeometry() {
  const slab = (x) => {
    const g = new BoxGeometry(0.4, 0.62, 0.09);
    g.rotateY(0.4);
    g.translate(x, SINAI_HEIGHT + 0.22, 0);
    return part(g);
  };
  return build([slab(-0.26), slab(0.26)]);
}

/* The slough's mud: a flat dark disc a little over the ground, drawn glossy by the world. */
export function mudGeometry() {
  return finish(new CircleGeometry(MUD_RADIUS, 40).rotateX(-Math.PI / 2));
}

/* The pond's surface: a disc in the xy plane (the world turns it flat, as water needs), drawn as water on High and as a
   glossy disc on Low. */
export function pondGeometry() {
  return finish(new CircleGeometry(POND_RADIUS, 48));
}

const builders = {
  // the Wicket Gate: two posts and a lintel, with a lamp hung from it
  wicket: () => [box(0.22, 1.7, 0.22, -0.65, 0, 0, WOOD), box(0.22, 1.7, 0.22, 0.65, 0, 0, WOOD), box(1.8, 0.2, 0.26, 0, 1.6, 0, WOOD), ball(0.09, 0, 1.38, 0, GOLD)],
  // Brother Adam: a bare, bent tree with apples on its boughs
  apple: () => [
    cyl(0.1, 0.2, 1.6, 8, 0, 0, 0, WOOD),
    part(blob(0.8, 1, 0.2, 5), '#3a5a28', place(0, 1.9, 0)),
    ball(0.1, 0.55, 1.75, 0.3, RED),
    ball(0.1, -0.4, 1.55, 0.45, RED),
    ball(0.1, 0.1, 1.4, -0.6, RED),
    ball(0.09, 0.3, 0.06, 0.85, RED),
  ],
  // John Knox: a stone pulpit with a flame at its lip
  pulpit: () => [box(0.9, 0.9, 0.7, 0, 0, 0, STONE), box(1.1, 0.14, 0.9, 0, 0.9, 0, STONE_DARK), box(0.7, 0.07, 0.4, 0, 1.04, 0.1, PAPER, -0.08), cone(0.1, 0.34, 8, 0.55, 1.04, 0.3, '#e07830')],
  // Martin Luther: a church door standing alone with a paper nailed to it
  theses: () => [box(1.3, 2.1, 0.18, 0, 0, 0, WOOD), box(0.9, 0.12, 0.22, 0, 2.1, 0, STONE_DARK), box(0.34, 0.46, 0.04, 0.12, 1.1, 0.11, PAPER), ball(0.05, -0.4, 1.0, 0.1, GOLD)],
  // Augustine: a pillar with a great open book on it
  lectern: () => [cyl(0.2, 0.3, 1.1, 10, 0, 0, 0, STONE), box(0.9, 0.08, 0.6, 0, 1.1, 0, STONE_DARK), box(0.8, 0.05, 0.55, 0, 1.18, 0, PAPER, 0.08), box(0.05, 0.06, 0.55, 0, 1.2, 0, STONE_DARK, 0.08)],
  // Lady Geneva: a little church with a tower and a spire
  spire: () => [
    box(1.5, 1.0, 2.2, 0, 0, 0, STONE_PALE),
    part(new CylinderGeometry(0.87, 0.87, 2.3, 3).rotateX(-Math.PI / 2), STONE_DARK, place(0, 1.26, 0, 0, 1, 0.6, 1)),
    box(0.8, 2.2, 0.8, 0, 0, -1.3, STONE_PALE),
    cone(0.62, 1.4, 4, 0, 2.2, -1.3, STONE_DARK, Math.PI / 4),
    box(0.14, 0.14, 0.14, 0, 3.55, -1.3, GOLD),
  ],
  // Queen Wisdom: a pillar crowned in gold
  crown: () => {
    const spikes = [0, 1, 2, 3, 4].map((k) => cone(0.07, 0.3, 6, Math.cos((k / 5) * Math.PI * 2) * 0.34, 1.62, Math.sin((k / 5) * Math.PI * 2) * 0.34, GOLD));
    return [cyl(0.34, 0.42, 1.5, 12, 0, 0, 0, STONE_PALE), part(new TorusGeometry(0.34, 0.07, 6, 18).rotateX(Math.PI / 2), GOLD, place(0, 1.58, 0)), ...spikes, ball(0.1, 0, 1.95, 0, '#c0392b')];
  },
  // the Slough of Despond: reeds and a few dead stumps about the mud
  slough: () => {
    const reeds = [];
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2 + (k % 3) * 0.2;
      const r = MUD_RADIUS * (0.78 + 0.18 * ((k * 7) % 5) / 4);
      reeds.push(cone(0.04, 0.7 + ((k * 5) % 4) * 0.12, 5, Math.cos(a) * r, 0, Math.sin(a) * r, REED));
    }
    return [...reeds, cyl(0.08, 0.14, 0.7, 6, 0.6, 0, -0.4, DEAD)];
  },
  // the Dark Night of the Soul: three tall dark stones leaning together
  monolith: () => [
    part(new BoxGeometry(0.55, 2.8, 0.4), STONE_DARK, place(-0.5, 1.4, 0, 0.3)),
    part(new BoxGeometry(0.6, 3.3, 0.45), '#3f3a34', place(0.25, 1.65, -0.2, -0.2)),
    part(new BoxGeometry(0.5, 2.3, 0.4), '#4a443c', place(0.9, 1.15, 0.3, 0.7)),
  ],
  // the Valley of the Shadow: two jagged cliffs facing each other, with a dead tree
  cliffs: () => [
    part(blob(1.5, 1, 0.3, 11), STONE_DARK, place(-1.4, 3.1, 0, 0, 1, 1.9, 1)),
    part(blob(1.3, 1, 0.3, 13), '#4a443c', place(1.5, 2.95, -0.3, 0, 1, 2.1, 1)),
    cyl(0.07, 0.14, 1.6, 6, 0.1, 0, 0.9, DEAD),
  ],
  // the Narrow Way: two tall narrow pillars with a gap between, a lamp on each
  narrowgate: () => [box(0.4, 2.3, 0.4, -0.55, 0, 0, STONE), box(0.4, 2.3, 0.4, 0.55, 0, 0, STONE), box(0.5, 0.16, 0.5, -0.55, 2.3, 0, STONE_DARK), box(0.5, 0.16, 0.5, 0.55, 2.3, 0, STONE_DARK), ball(0.1, -0.55, 2.62, 0, '#ffcf80'), ball(0.1, 0.55, 2.62, 0, '#ffcf80')],
  // the Path of Election: a gold signpost with two boards
  signpost: () => [cyl(0.06, 0.08, 1.9, 8, 0, 0, 0, WOOD), box(0.9, 0.22, 0.05, 0.35, 1.5, 0.05, GOLD, 0.1), box(0.8, 0.2, 0.05, -0.3, 1.15, 0.05, '#b8923f', -0.12), ball(0.08, 0, 1.95, 0, GOLD)],
  // the Forest of Scripture: a tight stand of tall pines
  forest: () => [
    [0, 0, 1.3],
    [1.3, 0.6, 1.0],
    [-1.2, 0.5, 1.15],
    [0.5, -1.4, 0.9],
    [-0.7, -1.2, 1.05],
    [1.9, -0.9, 0.8],
    [-2.0, -0.4, 0.85],
  ].map(([x, z, s], k) => part(treeGeometry('pine'), null, place(x * 0.75, 0, z * 0.75, k * 0.9, s * 0.9))),
  // the Cloister: a ring of columns with a stone floor
  cloister: () => [cyl(1.7, 1.8, 0.1, 18, 0, 0, 0, STONE_DARK), ...[0, 1, 2, 3, 4, 5].flatMap((k) => column(Math.cos((k / 6) * Math.PI * 2) * 1.3, Math.sin((k / 6) * Math.PI * 2) * 1.3, 1.8, STONE_PALE))],
  // the Dark Wood: bare, crooked trees
  deadwood: () => [
    [0, 0, 1.4, 0.1],
    [1.3, 0.8, 1.1, -0.2],
    [-1.2, 0.6, 1.25, 0.25],
    [0.4, -1.4, 1.0, -0.1],
    [-1.0, -1.2, 1.15, 0.15],
  ].flatMap(([x, z, s, lean]) => [
    part(new CylinderGeometry(0.05, 0.14, 2.0, 6), DEAD, tilt(x, 1.0 * s, z, s, lean)),
    part(new CylinderGeometry(0.02, 0.06, 0.9, 5), DEAD, tilt(x + 0.25 * s, 1.9 * s, z, s, -0.9)),
    part(new CylinderGeometry(0.02, 0.05, 0.8, 5), DEAD, tilt(x - 0.22 * s, 1.6 * s, z + 0.1, s, 0.8)),
  ]),
  // the Sea of Providence: a rim of stones about the pond
  sea: () => {
    const rim = [];
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const r = POND_RADIUS + 0.1 + ((k * 3) % 4) * 0.08;
      rim.push(part(blob(0.28 + ((k * 5) % 3) * 0.08, 1, 0.25, 40 + k), STONE, place(Math.cos(a) * r, 0.1, Math.sin(a) * r, a, 1, 0.6, 1)));
    }
    return rim;
  },
  // the Castle of Rome: a squat keep with four round towers and red-gold roofs, set dark against the sky
  castle: () => [
    box(2.2, 2.0, 2.2, 0, 0, 0, STONE_DARK),
    ...[
      [-1.2, -1.2],
      [1.2, -1.2],
      [-1.2, 1.2],
      [1.2, 1.2],
    ].flatMap(([x, z]) => [cyl(0.5, 0.56, 3.0, 12, x, 0, z, '#6b6458'), cone(0.68, 1.0, 12, x, 3.0, z, '#8a3a2a')]),
    box(1.0, 1.2, 1.0, 0, 2.0, 0, '#6b6458'),
    cone(0.8, 1.1, 4, 0, 3.2, 0, '#8a3a2a', Math.PI / 4),
    box(0.5, 0.9, 0.12, 0, 0, 1.12, WOOD),
  ],
  // a gleam of the Celestial City: a gold arch
  goldarch: () => [cyl(0.14, 0.16, 2.2, 10, -0.7, 0, 0, GOLD), cyl(0.14, 0.16, 2.2, 10, 0.7, 0, 0, GOLD), part(new TorusGeometry(0.7, 0.14, 8, 22, Math.PI), GOLD, place(0, 2.2, 0)), ball(0.12, 0, 3.05, 0, '#ffe3a8')],
  // Mount Sinai is its own geometry (sinaiGeometry): this stands for the foot of it, a ring of boulders
  sinai: () => [0, 1, 2, 3, 4, 5, 6].map((k) => part(blob(0.5, 1, 0.25, 70 + k), STONE_DARK, place(Math.cos((k / 7) * Math.PI * 2) * 2.1, 0.3, Math.sin((k / 7) * Math.PI * 2) * 2.1, 0, 1, 0.7, 1))),
};

/* The landmark of the given kind, one painted geometry on y = 0. */
export function landmarkGeometry(kind) {
  const make = builders[kind];
  if (!make) throw new RangeError(`landmark kind must be one of ${LANDMARK_KINDS.join(', ')}, not ${String(kind)}`);
  return build(make());
}
