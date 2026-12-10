/* The camera rig of the 3D road (D-09, D-10, D-12). Pure functions over plain numbers: this module imports the Classic
   camera's rules (glideMs, isTap: reused, not repeated) and the motion tokens, and nothing else; it reads no browser
   global and does not import three, so Node tests project its poses with three's own camera.
   The follow shot: the eye stands behind the pilgrim along the road, high above it, and the camera looks at a point on the
   road a little ahead of the pilgrim. Pitch and distance are those of the eye seen from the pilgrim (the pilgrim is the
   thing a player watches, so the angle a player sees it from is the angle the spec fixes at 45 to 55 degrees); the
   camera's own tilt is flatter because it aims ahead of the pilgrim, and tiltDeg reports it. Aiming ahead is what puts the
   pilgrim a little below the middle of the picture and the road to come above it. */
import { glideMs, isTap } from '../ui/camera.js';
import { MOTION } from '../ui/tokens.js';

export { glideMs, isTap };

/* The starting values of the UI-SPEC "Camera" table. fov is the vertical field of view of the board rectangle in degrees,
   distance the eye's distance from the pilgrim in world units, pitch its elevation above the pilgrim in degrees.
   largeFactor shrinks the distance for Large text, lookAhead is how far ahead of the pilgrim the camera aims and keyStep
   how many spaces an arrow key moves the view. */
export const CAMERA = {
  phone: { fov: 58, distance: 7.5, pitch: 52 },
  wide: { fov: 40, distance: 11, pitch: 50 },
  largeFactor: 0.85,
  lookAhead: 3,
  keyStep: 2,
};

/* The last space of the road. The view moves along spaces 0 to LAST and never off the ends. */
const LAST = 133;
const DEG = Math.PI / 180;

const clampFocus = (f) => (f < 0 ? 0 : f > LAST ? LAST : f);

/* The horizontal direction the camera faces: the road tangent, turned toward cityDir by bias (0 to 1) when both are
   given. A zero bias, no cityDir or a blend that cancels leaves the tangent. */
function facing(tangent, cityDir, bias) {
  if (!(bias > 0) || !cityDir) return tangent;
  const x = tangent.x * (1 - bias) + cityDir.x * bias;
  const z = tangent.z * (1 - bias) + cityDir.z * bias;
  const len = Math.hypot(x, z);
  return len > 1e-9 ? { x: x / len, z: z / len } : tangent;
}

/* The unit direction from one point to another, { x, z } in world units, or fallback when they are closer than
   MIN_CHORD (the road's end, where there is no road left to look along). */
const MIN_CHORD = 0.5;
export function roadDirection(from, to, fallback) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const len = Math.hypot(dx, dz);
  return len >= MIN_CHORD ? { x: dx / len, z: dz / len } : fallback;
}

/* The follow shot for a focus point on the road. focus is { x, z } in world units, tangent the unit direction the road
   runs from there (the world passes the chord to the space 3 ahead, steadier than one stone's tangent, so the next spaces
   stay in the picture on a bend), viewport is 'phone' or 'wide', large is the Large text setting. cityBias and cityDir
   turn the camera's yaw toward the Celestial City (plan 06.1-13); by default the yaw is the tangent.
   Large text moves the whole shot 0.85 times closer: the eye's distance and the aim point's reach both scale, so the
   pilgrim sits in the picture exactly as it does without Large text, only larger.
   Returns { position, lookAt, fov, pitchDeg, distance, tiltDeg }: the eye and the aim point as { x, y, z }, the vertical
   field of view, the eye's elevation above the pilgrim, its distance from the pilgrim, and the camera's own tilt below
   the horizontal. */
export function followPose({ focus, tangent, viewport, large = false, cityBias = 0, cityDir }) {
  const v = viewport === 'phone' ? CAMERA.phone : CAMERA.wide;
  const k = large ? CAMERA.largeFactor : 1;
  const distance = v.distance * k;
  const ahead = CAMERA.lookAhead * k;
  const pitch = v.pitch * DEG;
  const d = facing(tangent, cityDir, cityBias);
  const back = distance * Math.cos(pitch);
  const height = distance * Math.sin(pitch);
  return {
    position: { x: focus.x - d.x * back, y: height, z: focus.z - d.z * back },
    lookAt: { x: focus.x + d.x * ahead, y: 0, z: focus.z + d.z * ahead },
    fov: v.fov,
    pitchDeg: v.pitch,
    distance,
    tiltDeg: Math.atan2(height, back + ahead) / DEG,
  };
}

/* The window onto the world that a PerspectiveCamera.setViewOffset needs so the board rectangle is the picture the
   camera frames while the canvas fills the whole screen. inset is the board rectangle inside the canvas ({ left, top,
   width, height } in CSS px), canvasWidth and canvasHeight the canvas size. The camera's aspect is inset.width over
   inset.height and its fov the pose's: the virtual image is the rectangle, and the canvas is a larger window onto it, so
   the principal point lands in the rectangle's middle and the glass around it shows more of the world. */
export function viewOffset(inset, canvasWidth, canvasHeight) {
  return { fullWidth: inset.width, fullHeight: inset.height, x: 0 - inset.left, y: 0 - inset.top, width: canvasWidth, height: canvasHeight };
}

/* The ease of the motion tokens' glide row, cubic-bezier(x1, y1, x2, y2), read from the token so the two cannot drift. */
const [X1, Y1, X2, Y2] = MOTION.glide.ease.match(/-?\d*\.?\d+/g).map(Number);

const bez = (a, b, s) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s;
const bezSlope = (a, b, s) => 3 * (1 - s) * (1 - s) * a + 6 * (1 - s) * s * (b - a) + 3 * s * s * (1 - b);

/* The glide easing: the progress (0 to 1) of a glide at time fraction t (0 to 1), by solving the bezier's x for its
   parameter (Newton steps, then bisection as the fallback) and returning its y. 0 below 0 and 1 above 1. */
export function easeGlide(t) {
  if (!(t > 0)) return 0;
  if (t >= 1) return 1;
  let s = t;
  for (let k = 0; k < 8; k++) {
    const err = bez(X1, X2, s) - t;
    if (Math.abs(err) < 1e-7) return bez(Y1, Y2, s);
    const slope = bezSlope(X1, X2, s);
    if (Math.abs(slope) < 1e-6) break;
    s -= err / slope;
  }
  let lo = 0;
  let hi = 1;
  s = t;
  for (let k = 0; k < 40; k++) {
    const x = bez(X1, X2, s);
    if (Math.abs(x - t) < 1e-7) break;
    if (x < t) lo = s;
    else hi = s;
    s = (lo + hi) / 2;
  }
  return bez(Y1, Y2, s);
}

/* A drag on the board rectangle, turned into a move along the road (D-10). dx and dy are the drag in CSS px since the last
   call, screenTangent is the road's unit direction on screen at the focus (y down) and pxPerSpace how many px one space
   spans there (world.screenTangent gives both). Only the part of the drag along the road counts, so a drag across it moves
   nothing and there is no orbit. The road follows the finger, as the Classic board's content does: dragging against the
   direction the road runs on screen (down, when it runs up) looks further ahead. Returns the new focus, clamped to
   spaces 0 to 133; a bad number leaves the focus where it was. */
export function panByDrag({ focus, dx, dy, screenTangent, pxPerSpace }) {
  const along = dx * screenTangent.x + dy * screenTangent.y;
  if (!(pxPerSpace > 0) || !Number.isFinite(along)) return clampFocus(focus);
  return clampFocus(focus - along / pxPerSpace);
}

/* The keys of the board (D-10): ArrowUp and ArrowRight move the view CAMERA.keyStep spaces ahead, ArrowDown and ArrowLeft
   that many back, clamped to 0 to 133, and Home returns to the active pilgrim's space. Any other key gives null (it is
   not the board's). */
export function panByKey(focus, key, active) {
  switch (key) {
    case 'ArrowUp':
    case 'ArrowRight':
      return clampFocus(focus + CAMERA.keyStep);
    case 'ArrowDown':
    case 'ArrowLeft':
      return clampFocus(focus - CAMERA.keyStep);
    case 'Home':
      return clampFocus(active);
    default:
      return null;
  }
}
