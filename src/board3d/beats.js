/* Where a figurine is while the presenter's beats play in the 3D world (plan 06.1-14, D-01). The presenter (src/ui/
   presenter.js) already decides when a pilgrim moves and for how long; this module only says where along the move the
   figurine stands at a share t of it, so the world plays the beats with no second timeline. Pure arithmetic over the
   road map: no three.js, no browser global, no clock and no randomness, so Node reads it.
   A pose is { x, y, z, facing } in world units: x and z are the place on the road's stones (the world adds the spot a
   figurine stands on a stone), y the height above the ground, facing the heading in the same convention as the
   figurine's rotation about y (atan2 of the x and z of the direction). */
import { toWorld } from './roadMap.js';
import { BOARD_POINTS } from '../layout/boardPoints.js';

/* How high a figurine bobs between two stones of a walk, how high a character card's flight rises at its peak, how high
   a hop goes (C4), and how far a figurine hovers above the ribbon at the middle of a shortcut ride, in world units. */
export const WALK_BOB = 0.12;
export const LIFT_HEIGHT = 1.2;
export const HOP_HEIGHT = 0.25;
export const RIDE_HOVER = 0.2;
/* A ribbon is this many segments long, so it bends with the road's own look when a shortcut is ever drawn as a curve. */
export const RIBBON_SEGMENTS = 24;

const LAST = BOARD_POINTS.length - 1;
/* Every stone's place, computed once: a frame reads this table and allocates nothing. */
const ROAD = BOARD_POINTS.map(toWorld);
const stone = (i) => ROAD[i < 0 ? 0 : i > LAST ? LAST : Math.round(i)];

const clamp01 = (t) => (t > 1 ? 1 : t > 0 ? t : 0);
const smooth = (t) => t * t * (3 - 2 * t);
const heading = (ax, az, bx, bz) => (ax === bx && az === bz ? 0 : Math.atan2(bx - ax, bz - az));

/* The sample points { x, z } of the gold ribbon of a shortcut from space `from` to space `to`: a straight run between the
   two stones, as the Classic board draws its shortcut line, RIBBON_SEGMENTS + 1 points. */
const ribbons = new Map();
export function ribbonPath(from, to) {
  const key = from * 1000 + to;
  const known = ribbons.get(key);
  if (known) return known;
  const a = stone(from);
  const b = stone(to);
  const points = [];
  for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
    const k = i / RIBBON_SEGMENTS;
    points.push({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k });
  }
  ribbons.set(key, points);
  return points;
}

/* The spaces a walk from `from` to `to` visits after `from`: every stone between, when it goes forward a short way, else
   straight to `to`. */
const WALK_LIMIT = 12;
export function walkPath(from, to) {
  if (to > from && to - from <= WALK_LIMIT) {
    const out = [];
    for (let i = from + 1; i <= to; i++) out.push(i);
    return out;
  }
  return [to];
}

/* Where the figurine is at a share t (0 to 1) of a beat.
   beat = { kind: 'steps' | 'lift' | 'ride', from, to, path?, ease? }
     steps: walks stone to stone through path (the spaces after `from`; every stone from `from` to `to` when absent),
       bobbing by WALK_BOB between stones; ease 'out' slows it toward the last stone (the step onto the focus space).
     lift: flies from one stone to the other on a parabola that peaks at LIFT_HEIGHT halfway, easing in and out.
     ride: follows the ribbon (path, or ribbonPath(from, to) when absent), easing in and out, with a low hover.
   out, when given, is written and returned, so a frame allocates nothing. */
export function figurinePose(beat, t, out = { x: 0, y: 0, z: 0, facing: 0 }) {
  const s = clamp01(t);
  if (beat.kind === 'lift') {
    const a = stone(beat.from);
    const b = stone(beat.to);
    const k = smooth(s);
    out.x = a.x + (b.x - a.x) * k;
    out.z = a.z + (b.z - a.z) * k;
    out.y = LIFT_HEIGHT * 4 * s * (1 - s);
    out.facing = heading(a.x, a.z, b.x, b.z);
    return out;
  }
  if (beat.kind === 'ride') {
    const pts = Array.isArray(beat.path) && beat.path.length > 1 ? beat.path : ribbonPath(beat.from, beat.to);
    const m = pts.length - 1;
    const u = smooth(s) * m;
    const i = Math.min(m - 1, Math.floor(u));
    const f = u - i;
    const a = pts[i];
    const b = pts[i + 1];
    out.x = a.x + (b.x - a.x) * f;
    out.z = a.z + (b.z - a.z) * f;
    out.y = RIDE_HOVER * Math.sin(Math.PI * s);
    out.facing = heading(pts[0].x, pts[0].z, pts[m].x, pts[m].z);
    return out;
  }
  const path = Array.isArray(beat.path) ? beat.path : walkPath(beat.from, beat.to);
  const n = path.length;
  if (n === 0) {
    const a = stone(beat.from);
    out.x = a.x;
    out.z = a.z;
    out.y = 0;
    out.facing = 0;
    return out;
  }
  const e = beat.ease === 'out' ? 1 - (1 - s) * (1 - s) : s;
  const u = e * n;
  const k = Math.min(n - 1, Math.floor(u));
  const f = u - k;
  const a = stone(k === 0 ? beat.from : path[k - 1]);
  const b = stone(path[k]);
  out.x = a.x + (b.x - a.x) * f;
  out.z = a.z + (b.z - a.z) * f;
  out.y = WALK_BOB * Math.sin(Math.PI * f);
  out.facing = heading(a.x, a.z, b.x, b.z);
  return out;
}

/* The height of a hop (C4, 300 ms) at a share t of it: HOP_HEIGHT at the middle, none before it starts and after it ends. */
export const hopOffset = (t) => (t > 0 && t < 1 ? HOP_HEIGHT * Math.sin(Math.PI * t) : 0);

/* The share (0 to 1) of an effect's ms that has passed at `now` when it started at `start`; an effect of no length is done. */
export const effectProgress = (now, start, ms) => (ms > 0 ? clamp01((now - start) / ms) : 1);
