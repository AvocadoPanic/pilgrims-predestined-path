/* Where the scenery stands (GFX-01, D-03, D-04): the grass, trees, rocks and mist banks along the whole road, and the
   landmarks beside it. Pure placement: this module imports no three.js and no browser global, and draws every choice from a
   stream of prng.js started at a constant seed, so two builds of the same game place every blade and every tree in the same
   spot (T-06.1-23). It never reads the deck's stream, which is a frozen contract. The world turns each cell's numbers into
   one instanced mesh with a bounding sphere, so three culls whole cells that are out of the picture.
   Instance data is a Float32Array of STRIDE numbers per instance: position (x, y, z), rotation (x, y, z, in radians) and
   scale (x, y, z). Nothing stands within CORRIDOR of the road's center line. */
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../game/board.js';
import { makeRng, SEEDS } from './prng.js';
import { countsFor } from './budgets.js';
import { spaceXZ, tangentAt, cityXZ } from './roadMap.js';

/* No scenery object (grass, tree, rock or landmark) stands closer than this to the road's center line, in world units. */
export const CORRIDOR = 1.4;
/* The side of one cell the scenery is split into, in world units: whole cells outside the picture are never drawn. */
export const CELL_SIZE = 24;
/* Numbers per instance. */
export const STRIDE = 9;
/* How many of each the road has. Low keeps about 35% of the grass and half the trees (D-03). The counts are the shares in
   budgets.js (the one table of what a tier spends) of the full amounts, so there is nothing to keep in step here. */
const pick = (tier) => {
  const { grass, trees, rocks } = countsFor(tier);
  return { grass, trees, rocks };
};
export const SCENERY_BUDGET = { high: pick('high'), low: pick('low') };
/* How many mist banks each tier draws. */
export const MIST_BUDGET = { high: countsFor('high').mist, low: countsFor('low').mist };
/* The land the trees may stand on, and how far from the road the grass spreads. */
export const REGION = { minX: -48, maxX: 48, minZ: -58, maxZ: 46 };
export const GRASS_BAND = 13;

/* How close to the road each kind of thing may stand, a little over CORRIDOR so a blade's tip or a crown's edge never
   reaches into it. */
const MIN_GRASS = CORRIDOR + 0.15;
const MIN_ROCK = CORRIDOR + 0.45;
const MIN_TREE = CORRIDOR + 2.8;
/* How far past the city's center nothing stands (its hill and wall), and a bound on how far one instance reaches from its
   position per unit of scale, by kind (used for each cell's radius). */
const CITY_CLEAR = 9.5;
const EXTENT = { grass: 0.45, tree: 3.0, rock: 0.6 };

const ROAD = Array.from({ length: 134 }, (_, i) => spaceXZ(i));
const SEGMENTS = ROAD.slice(0, -1).map((a, i) => {
  const b = ROAD[i + 1];
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  return { ax: a.x, az: a.z, dx, dz, len2: dx * dx + dz * dz || 1, len: Math.sqrt(dx * dx + dz * dz) };
});
const ROAD_LENGTH = SEGMENTS.reduce((n, s) => n + s.len, 0);

/* The road's polyline as { x, z } points, one per space: the line the scenery keeps its distance from. */
export const roadPoints = () => ROAD.map((p) => ({ x: p.x, z: p.z }));

/* The distance from (x, z) to the road's center line, taken to the line between consecutive spaces. */
export function roadDistance(x, z) {
  let best = Infinity;
  for (const s of SEGMENTS) {
    const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (z - s.az) * s.dz) / s.len2));
    const d = Math.hypot(x - (s.ax + s.dx * t), z - (s.az + s.dz * t));
    if (d < best) best = d;
  }
  return best;
}

/* True when (x, z) is nearer the road's line than r. Stops at the first segment that is. */
function nearRoad(x, z, r) {
  const r2 = r * r;
  for (const s of SEGMENTS) {
    const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (z - s.az) * s.dz) / s.len2));
    const ex = x - (s.ax + s.dx * t);
    const ez = z - (s.az + s.dz * t);
    if (ex * ex + ez * ez < r2) return true;
  }
  return false;
}

/* The point on the road's line a fraction `along` (0 to 1) of its length from the start, and the unit normal there. */
function roadAt(along, out) {
  let d = along * ROAD_LENGTH;
  for (const s of SEGMENTS) {
    if (d <= s.len || s === SEGMENTS[SEGMENTS.length - 1]) {
      const t = Math.min(1, d / s.len);
      out.x = s.ax + s.dx * t;
      out.z = s.az + s.dz * t;
      out.nx = -s.dz / s.len;
      out.nz = s.dx / s.len;
      return out;
    }
    d -= s.len;
  }
  return out;
}

/* ------------------------------------------------------------------ landmarks */

/* The kind of landmark at each space that has one (geometry/landmarks.js draws it), and how wide a circle it needs clear of
   the road and of its neighbors, in world units. */
export const LANDMARK_AT = {
  0: 'wicket',
  8: 'apple',
  24: 'pulpit',
  42: 'theses',
  74: 'lectern',
  90: 'spire',
  108: 'crown',
  35: 'slough',
  65: 'monolith',
  98: 'cliffs',
  48: 'narrowgate',
  85: 'signpost',
  17: 'forest',
  55: 'sinai',
  70: 'cloister',
  80: 'deadwood',
  103: 'sea',
  118: 'castle',
  127: 'goldarch',
};
export const LANDMARK_FOOTPRINT = {
  wicket: 1.3,
  apple: 1.2,
  pulpit: 1.0,
  theses: 0.9,
  lectern: 0.8,
  spire: 1.7,
  crown: 0.7,
  slough: 1.9,
  monolith: 1.3,
  cliffs: 2.0,
  narrowgate: 1.0,
  signpost: 0.8,
  forest: 2.4,
  sinai: 2.2,
  cloister: 1.8,
  deadwood: 2.0,
  sea: 2.5,
  castle: 1.9,
  goldarch: 1.0,
};
/* The spaces that carry a landmark: the six named, the three traps, the two shortcuts, the seven landmark spaces and the
   start. */
export const LANDMARK_SPACES = [0, ...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX].sort((a, b) => a - b);

const GAP = 0.15;
/* The lateral distances (from the road's line) and the shifts along it that a landmark's spot is tried at. */
const REACH_STEP = 0.5;
const REACH_MAX = 24;
const SHIFTS = [0, -1.5, 1.5, -3, 3, -4.5, 4.5];

/* Where each landmark stands beside the road: { index, kind, x, z, ry, footprint } for each of LANDMARK_SPACES, ascending.
   Each is set to the side of the road its space prefers (alternating along the road), the nearest lateral distance at which
   its whole footprint is clear of the road by CORRIDOR and of every landmark placed before it and of the city, turned to
   face the road. The mud of the slough and the pond of the sea are at their landmark's spot. */
export function landmarkSpots() {
  const city = cityXZ();
  const placed = [];
  for (const index of LANDMARK_SPACES) {
    const kind = LANDMARK_AT[index];
    const footprint = LANDMARK_FOOTPRINT[kind];
    const at = spaceXZ(index);
    const t = tangentAt(index);
    const nx = -t.z;
    const nz = t.x;
    const prefer = index % 2 === 0 ? 1 : -1;
    // every candidate beside the road, nearest first (the side the space prefers wins a tie), the first that is clear
    const tries = [];
    for (let d = 2.0 + footprint * 0.4; d <= REACH_MAX; d += REACH_STEP) {
      for (const shift of SHIFTS) {
        for (const side of [prefer, -prefer]) {
          tries.push({ cost: d + Math.abs(shift) * 0.6 + (side === prefer ? 0 : 0.3), x: at.x + nx * side * d + t.x * shift, z: at.z + nz * side * d + t.z * shift });
        }
      }
    }
    tries.sort((p, q) => p.cost - q.cost);
    let spot = null;
    for (const c of tries) {
      if (nearRoad(c.x, c.z, footprint + CORRIDOR + GAP)) continue;
      if (Math.hypot(c.x - city.x, c.z - city.z) < CITY_CLEAR + footprint) continue;
      if (placed.some((p) => Math.hypot(c.x - p.x, c.z - p.z) < p.footprint + footprint + GAP)) continue;
      spot = c;
      break;
    }
    if (spot === null) spot = tries[tries.length - 1];
    placed.push({ index, kind, x: spot.x, z: spot.z, ry: Math.atan2(at.x - spot.x, at.z - spot.z), footprint });
  }
  return placed;
}

/* ------------------------------------------------------------------ scenery */

const SPOTS = landmarkSpots();
const CITY = cityXZ();
/* The spots the two woods stand at: the Forest of Scripture and the Dark Wood draw extra trees about them. */
const GROVES = SPOTS.filter((s) => s.kind === 'forest' || s.kind === 'deadwood');

/* True when something of the given reach may not stand at (x, z): inside the city's hill, or in a landmark's circle. */
function blocked(x, z, reach) {
  if (Math.hypot(x - CITY.x, z - CITY.z) < CITY_CLEAR + reach) return true;
  for (const s of SPOTS) {
    if (Math.hypot(x - s.x, z - s.z) < s.footprint + reach) return true;
  }
  return false;
}

/* A stream of its own for each kind of thing, so one tier's counts or one kind's tuning never move another's. */
const stream = (n) => makeRng((SEEDS.scenery ^ Math.imul(n, 0x9e3779b1)) >>> 0);

const TAU = Math.PI * 2;
const point = { x: 0, z: 0, nx: 0, nz: 0 };

/* A point off the road: a place along it, then out to either side by d, where d is `lo` plus `span` times a power of a
   draw (so the near road is denser the larger `pow` is). Writes into out. */
function beside(rng, lo, span, pow, out) {
  roadAt(rng(), point);
  const d = lo + Math.pow(rng(), pow) * span;
  const side = rng() < 0.5 ? -1 : 1;
  out.x = point.x + point.nx * d * side;
  out.z = point.z + point.nz * d * side;
  return out;
}

const spot = { x: 0, z: 0 };

/* Draws up to `count` instances of one kind. `draw(rng, out)` writes a candidate's { x, z } into out and returns false to
   reject it at once; `pose(rng, x, z, rec)` fills a 9-number record for it. Candidates nearer than minRoad to the road or
   inside a landmark or the city are dropped. */
function scatter({ rng, count, tries, minRoad, reach, draw, pose, kind }) {
  const list = [];
  const rec = new Float32Array(STRIDE);
  for (let k = 0; k < tries && list.length < count; k++) {
    if (draw(rng, spot) === false) continue;
    if (nearRoad(spot.x, spot.z, minRoad) || blocked(spot.x, spot.z, reach)) continue;
    pose(rng, spot.x, spot.z, rec);
    list.push({ kind, rec: Float32Array.from(rec) });
  }
  return list;
}

const cellOf = (v) => Math.floor(v / CELL_SIZE);

/* The scenery for a tier ('high' or 'low'; anything else is 'high'): { cells, mist }. cells is each cell of CELL_SIZE that
   holds anything, in order of its key, as { key, center: { x, z }, radius, grass, trees, pines, rocks }: the instance data of
   each kind of thing in the cell (trees are the broadleaf trees, pines the others), and radius a distance from center that
   bounds every instance in it and its extent. mist is the mist banks as { x, y, z, width, height, phase }. Pure and
   seeded: the same call always returns the same numbers. Low is the first part of High's stream, so its grass and trees are
   a subset of High's, in the same places. */
export function placeScenery({ tier = 'high' } = {}) {
  const budget = tier === 'low' ? SCENERY_BUDGET.low : SCENERY_BUDGET.high;
  const mistCount = tier === 'low' ? MIST_BUDGET.low : MIST_BUDGET.high;

  const grass = scatter({
    kind: 'grass',
    rng: stream(1),
    count: budget.grass,
    tries: budget.grass * 3,
    minRoad: MIN_GRASS,
    reach: 0.2,
    draw: (rng, out) => beside(rng, MIN_GRASS, GRASS_BAND - MIN_GRASS, 1.6, out),
    pose: (rng, x, z, r) => {
      const s = 0.6 + rng() * 0.7;
      r.set([x, 0, z, 0, rng() * TAU, 0, s, s * (0.8 + rng() * 0.6), s]);
    },
  });

  // half the trees fringe the road, the rest stand in the open land; the woods take extra of their own (the first third
  // of the budget is drawn about the groves, so a smaller budget keeps its woods)
  const woods = Math.round(budget.trees * 0.3);
  const woodRng = stream(2);
  const treePose = (rng, x, z, r) => {
    const s = 0.45 + rng() * 0.4;
    r.set([x, 0, z, rng() < 0.4 ? 1 : 0, rng() * TAU, 0, s, s * (0.9 + rng() * 0.3), s]);
  };
  const grove = scatter({
    kind: 'tree',
    rng: woodRng,
    count: woods,
    tries: woods * 12,
    minRoad: MIN_TREE,
    reach: 0.9,
    draw: (rng, out) => {
      const g = GROVES[Math.floor(rng() * GROVES.length) % GROVES.length];
      const a = rng() * TAU;
      const d = Math.sqrt(rng()) * (g.footprint + 4.5);
      out.x = g.x + Math.cos(a) * d;
      out.z = g.z + Math.sin(a) * d;
      return true;
    },
    pose: treePose,
  });
  const rest = budget.trees - grove.length;
  const open = scatter({
    kind: 'tree',
    rng: stream(3),
    count: rest,
    tries: rest * 12,
    minRoad: MIN_TREE,
    reach: 0.9,
    draw: (rng, out) => {
      if (rng() < 0.5) {
        beside(rng, MIN_TREE, 14, 1.3, out);
        return true;
      }
      out.x = REGION.minX + rng() * (REGION.maxX - REGION.minX);
      out.z = REGION.minZ + rng() * (REGION.maxZ - REGION.minZ);
      return true;
    },
    pose: treePose,
  });

  const rocks = scatter({
    kind: 'rock',
    rng: stream(4),
    count: budget.rocks,
    tries: budget.rocks * 10,
    minRoad: MIN_ROCK,
    reach: 0.5,
    draw: (rng, out) => beside(rng, MIN_ROCK, 8, 1.4, out),
    pose: (rng, x, z, r) => {
      const s = 0.25 + rng() * 0.8;
      r.set([x, -0.12 * s, z, rng() * TAU, rng() * TAU, rng() * TAU, s, s * (0.5 + rng() * 0.4), s]);
    },
  });

  // sort the instances into cells
  const byCell = new Map();
  const into = (list, field) => {
    for (const { kind, rec } of list) {
      const key = `${cellOf(rec[0])},${cellOf(rec[2])}`;
      let cell = byCell.get(key);
      if (!cell) {
        cell = { cx: cellOf(rec[0]), cz: cellOf(rec[2]), grass: [], trees: [], pines: [], rocks: [], recs: [] };
        byCell.set(key, cell);
      }
      // a tree's rotation x carries its kind (0 broadleaf, 1 pine) while it is drawn, then it is set upright
      const target = kind === 'tree' ? (rec[3] === 1 ? cell.pines : cell.trees) : cell[field];
      if (kind === 'tree') rec[3] = 0;
      target.push(rec);
      cell.recs.push({ kind, rec });
    }
  };
  into(grass, 'grass');
  into(grove, 'trees');
  into(open, 'trees');
  into(rocks, 'rocks');

  const pack = (recs) => {
    const a = new Float32Array(recs.length * STRIDE);
    recs.forEach((r, i) => a.set(r, i * STRIDE));
    return a;
  };
  const cells = [...byCell.entries()]
    .sort((a, b) => a[1].cz - b[1].cz || a[1].cx - b[1].cx)
    .map(([key, c]) => {
      const center = { x: (c.cx + 0.5) * CELL_SIZE, z: (c.cz + 0.5) * CELL_SIZE };
      let radius = 0;
      for (const { kind, rec } of c.recs) {
        const reach = EXTENT[kind] * Math.max(rec[6], rec[7], rec[8]);
        radius = Math.max(radius, Math.hypot(rec[0] - center.x, rec[2] - center.z) + reach);
      }
      return { key, center, radius, grass: pack(c.grass), trees: pack(c.trees), pines: pack(c.pines), rocks: pack(c.rocks) };
    });

  const mistRng = stream(5);
  const mist = [];
  const at = { x: 0, z: 0 };
  for (let k = 0; k < mistCount; k++) {
    beside(mistRng, 3.5, 9, 1, at);
    mist.push({ x: at.x, y: 0.55 + mistRng() * 0.5, z: at.z, width: 9 + mistRng() * 5, height: 2.4 + mistRng() * 1.2, phase: mistRng() * TAU });
  }
  return { cells, mist };
}
