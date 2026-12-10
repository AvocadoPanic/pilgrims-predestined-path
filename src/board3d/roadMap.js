/* The map from the board's 134 space centers (board units, 920 by 1080) to the 3D road (world units, x to the right,
   z toward the viewer, y up). Space i in the world is exactly BOARD_POINTS[i]. One world unit is the mean distance
   between two adjacent spaces, so the scale is measured from the points, never typed in. The sign of z puts the start
   (large board y) near the camera and Glorification (small board y) far from it. Pure arithmetic: no browser global and
   no three.js, so Node reads it. */
import { BOARD_POINTS } from '../layout/boardPoints.js';

const LAST = BOARD_POINTS.length - 1;
const CENTER_X = 460;
const CENTER_Y = 540;

/* The mean straight distance between adjacent space centers, in board units. */
const meanGap = () => {
  let sum = 0;
  for (let i = 0; i < LAST; i++) {
    sum += Math.hypot(BOARD_POINTS[i + 1][0] - BOARD_POINTS[i][0], BOARD_POINTS[i + 1][1] - BOARD_POINTS[i][1]);
  }
  return sum / LAST;
};

/* World units per board unit, chosen so the mean distance between adjacent spaces is 1 world unit. */
export const WORLD_SCALE = 1 / meanGap();

/* A board point [bx, by] as { x, z } in world units. */
export const toWorld = ([bx, by]) => ({ x: (bx - CENTER_X) * WORLD_SCALE, z: (by - CENTER_Y) * WORLD_SCALE });

const clampIndex = (i) => Math.max(0, Math.min(LAST, Math.round(i)));

/* The world position of space i (an index outside 0 to 133 is clamped to the nearest end). */
export const spaceXZ = (i) => toWorld(BOARD_POINTS[clampIndex(i)]);

/* The unit direction of the road at space i: toward space i + 1, and for the last space the direction it arrived
   by, which points at the city beyond Glorification. */
export function tangentAt(i) {
  const k = clampIndex(i);
  const a = spaceXZ(k === LAST ? LAST - 1 : k);
  const b = spaceXZ(k === LAST ? LAST : k + 1);
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  return { x: dx / len, z: dz / len };
}

/* The Celestial City stands this far (world units) beyond Glorification, in the direction the road arrived by (plan
   06.1-13). Near enough that the last stretch of the road brings its walls into the picture, far enough to leave room
   for its walls and the gate between. */
export const CITY_GAP = 12;

/* The city's center on the ground, { x, z }. */
export function cityXZ() {
  const end = spaceXZ(LAST);
  const t = tangentAt(LAST);
  return { x: end.x + t.x * CITY_GAP, z: end.z + t.z * CITY_GAP };
}

/* The point the camera checks for the city, { x, y, z }: the foot of its light pillar, just above the ground. */
export function cityPoint() {
  const c = cityXZ();
  return { x: c.x, y: 0.6, z: c.z };
}
