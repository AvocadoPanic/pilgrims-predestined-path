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

/* How far the yaw leans toward the Celestial City: this share of the angle from the road tangent to the city (UI-SPEC,
   up to 35%). */
export const CITY_BIAS = 0.35;

/* The horizontal direction the camera faces: the road tangent, turned toward cityDir by bias (0 to 1) of the angle
   between them when both are given. A zero bias, no cityDir or a city exactly behind (no side to lean to) leaves the
   tangent. */
function facing(tangent, cityDir, bias) {
  if (!(bias > 0) || !cityDir) return tangent;
  const cross = tangent.x * cityDir.z - tangent.z * cityDir.x;
  const dot = tangent.x * cityDir.x + tangent.z * cityDir.z;
  const angle = Math.atan2(cross, dot);
  if (!Number.isFinite(angle) || Math.abs(angle) > Math.PI - 1e-6) return tangent;
  const turn = angle * Math.min(1, bias);
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return { x: tangent.x * c - tangent.z * s, z: tangent.x * s + tangent.z * c };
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

/* Where a world point lands in the picture of a pose: x and y in normalized device coordinates (x to the right, y up, the
   picture is -1 to 1 on both), front true when the point is in front of the camera, and cx and cy the point's offset in
   the camera's own right and up directions measured in picture-half-widths and picture-half-heights per unit of depth
   (what the point's direction on screen is, even when it is behind the camera and x, y are meaningless). aspect is the
   picture's width over its height. out is reused when given. */
export function projectPoint(pose, aspect, point, out = {}) {
  let fx = pose.lookAt.x - pose.position.x;
  let fy = pose.lookAt.y - pose.position.y;
  let fz = pose.lookAt.z - pose.position.z;
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl;
  fy /= fl;
  fz /= fl;
  // right = forward x world-up, normalized (the pose is never straight down, so this is never zero)
  let rx = -fz;
  let rz = fx;
  const rl = Math.hypot(rx, rz) || 1;
  rx /= rl;
  rz /= rl;
  // up = right x forward
  const ux = -rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy;
  const vx = point.x - pose.position.x;
  const vy = point.y - pose.position.y;
  const vz = point.z - pose.position.z;
  const depth = vx * fx + vy * fy + vz * fz;
  const tanV = Math.tan((pose.fov * DEG) / 2);
  const tanH = tanV * aspect;
  out.cx = (vx * rx + vz * rz) / tanH;
  out.cy = (vx * ux + vy * uy + vz * uz) / tanV;
  out.front = depth > 0.01;
  out.x = out.front ? out.cx / depth : 0;
  out.y = out.front ? out.cy / depth : 0;
  return out;
}

/* The share of the picture's half-size the glow of an out-of-frame city sits inside. */
const BEACON_EDGE = 0.9;

/* Where the Celestial City is in the picture of a pose, for the DOM glow that keeps it on screen. The follow shot looks
   steeply down, so the city, a long way off along the road's far end, is beyond the top of the picture from most of the
   road (the horizon never comes into view). When the city's point is in the picture, inFrame is true and x, y are its
   place. Otherwise x, y are the glow's place: on the line from the middle of the picture toward the city's direction,
   at the picture's edge (inside BEACON_EDGE), so the glow shows which way the city lies. shown is true whenever the
   mark has a place (always, once the pose is real). x and y are normalized device coordinates (y up). */
export function cityMark({ pose, aspect, point, out = {} }) {
  projectPoint(pose, aspect, point, out);
  out.inFrame = out.front && Math.abs(out.x) <= 1 && Math.abs(out.y) <= 1;
  out.shown = true;
  if (out.inFrame) return out;
  let dx = out.cx;
  let dy = out.cy;
  const len = Math.hypot(dx, dy);
  if (!(len > 1e-9)) {
    dx = 0;
    dy = 1;
  } else {
    dx /= len;
    dy /= len;
  }
  const k = BEACON_EDGE / Math.max(Math.abs(dx), Math.abs(dy));
  out.x = dx * k;
  out.y = dy * k;
  return out;
}

/* ═══════════════════ DIRECTED SHOTS (D-11) ═══════════════════ */
/* The numbers of the UI-SPEC "Directed shots" row. A shot is a pure camera pose over the share t01 (0 to 1) of its length:
   it starts on the follow pose the camera has now and ends on the follow pose for its target, so a shot that is skipped or
   that ends can hand the camera back with no jump. ms is the length; shortcut: the side view stands yawDeg off the way the
   ride goes, at pitchDeg, and starts lead ms before the ride (when the world cannot start it earlier it starts with the
   ride's first frame); flight: the camera climbs climb (a share of the follow height) at the middle, and the length is the
   flight's time plus extra, never under minMs nor over maxMs; trap: the push-in comes to distanceFactor of the follow
   distance at pitchDeg, and the figurine sinks sink world units.
   The opening shot (D-21, plan 06.1-16) is the one shot that does not start on the follow pose: it opens a game on a high
   view from behind the start that holds the road and, far up it, the Celestial City in the picture, keeps it for the first
   `hold` of its ms and then eases down onto the follow pose. back, height and ahead place the eye behind the start along
   the way to the city and the point it looks at, in world units, for each class of screen. */
export const SHOTS = {
  shortcut: { ms: 1200, lead: 200, yawDeg: 60, pitchDeg: 30 },
  flight: { extra: 200, minMs: 1000, maxMs: 1200, climb: 0.25 },
  trap: { ms: 1400, distanceFactor: 0.65, pitchDeg: 38, sink: 0.15 },
  opening: { ms: 2000, hold: 0.5, phone: { back: 10, height: 14, ahead: 16 }, wide: { back: 18, height: 12, ahead: 20 } },
  /* The finale of Glorification (D-08, plan 06.1-20): the camera rises toward the city, its pitch from the follow value to
     pitchDeg and its distance to distanceFactor times the follow distance, and its aim moves from the road just ahead of the
     winner to the city's walls: aimAhead world units on along the way the camera faces (the city's gap in roadMap.js) and
     aimHeight above the ground. It is not a shot: it ends where it stands, and it is not on the list of shot kinds. */
  finale: { pitchDeg: 22, distanceFactor: 1.4, aimAhead: 12, aimHeight: 4 },
};

/* The share of a trap shot at which the push-in is closest (it comes in slowly, then eases back out to the follow pose, so
   the shot ends where every shot ends). */
export const TRAP_APEX = 0.6;
/* The share of a shortcut shot spent swinging out to the side view, and the same again swinging back. */
const SIDE_RAMP = 0.25;

const TAU = Math.PI * 2;
const smooth = (t) => t * t * (3 - 2 * t);
const unit = (t) => (t > 0 ? (t < 1 ? t : 1) : 0);

/* The length of a shot in ms. flightMs is the flight's own time (the presenter's tokenMs). 0 for a kind that is not a shot. */
export function shotMs(kind, { flightMs } = {}) {
  if (kind === 'shortcut') return SHOTS.shortcut.ms;
  if (kind === 'trap') return SHOTS.trap.ms;
  if (kind === 'opening') return SHOTS.opening.ms;
  if (kind === 'flight') {
    const f = SHOTS.flight;
    const own = Number.isFinite(flightMs) ? flightMs : 0;
    return Math.min(f.maxMs, Math.max(f.minMs, own + f.extra));
  }
  return 0;
}

/* How deep the figurine has sunk (world units, 0 to SHOTS.trap.sink) at the share t01 of a trap shot: it goes down slowly
   over the push-in, stays, and comes back up as the camera eases out. */
export function trapSink(t01) {
  const t = unit(t01);
  const down = smooth(unit(t / TRAP_APEX));
  const up = smooth(unit((t - 0.8) / 0.2));
  return SHOTS.trap.sink * down * (1 - up);
}

/* The angle (radians) between the +x axis and a horizontal direction, and the shortest turn from angle a to b. */
const angleOf = (x, z) => Math.atan2(z, x);
const turn = (a, b) => {
  const d = b - a;
  return d - TAU * Math.round(d / TAU);
};
const lerp = (a, b, w) => a + (b - a) * w;

/* Everything a shot reads from its context, worked out once per context object (a frame then allocates nothing): the
   follow pose's numbers at the start and at the target, and what each kind needs besides. */
const plans = new WeakMap();
function planOf(kind, ctx) {
  const known = plans.get(ctx);
  if (known !== undefined && known.kind === kind) return known;
  const v = ctx.viewport === 'phone' ? CAMERA.phone : CAMERA.wide;
  const k = ctx.large ? CAMERA.largeFactor : 1;
  const bias = ctx.cityBias > 0 ? ctx.cityBias : 0;
  const end = ctx.target || { focus: ctx.focus, tangent: ctx.tangent, cityDir: ctx.cityDir };
  const d0 = facing(ctx.tangent, ctx.cityDir, bias);
  const d1 = facing(end.tangent || ctx.tangent, end.cityDir || ctx.cityDir, bias);
  const dx = end.focus.x - ctx.focus.x;
  const dz = end.focus.z - ctx.focus.z;
  const chord = Math.hypot(dx, dz);
  const course = chord >= MIN_CHORD ? angleOf(dx, dz) : angleOf(ctx.tangent.x, ctx.tangent.z);
  let side = 1;
  if (ctx.cityDir) {
    const c = Math.cos(course) * ctx.cityDir.z - Math.sin(course) * ctx.cityDir.x;
    if (c < 0) side = -1;
  }
  const plan = {
    kind,
    fov: v.fov,
    distance: v.distance * k,
    ahead: CAMERA.lookAhead * k,
    pitch: v.pitch * DEG,
    x0: ctx.focus.x,
    z0: ctx.focus.z,
    x1: end.focus.x,
    z1: end.focus.z,
    a0: angleOf(d0.x, d0.z),
    a1: angleOf(d1.x, d1.z),
    course,
    side,
    aOpen: ctx.cityDir ? angleOf(ctx.cityDir.x, ctx.cityDir.z) : angleOf(ctx.tangent.x, ctx.tangent.z),
    open: ctx.viewport === 'phone' ? SHOTS.opening.phone : SHOTS.opening.wide,
    travel: ctx.travel > 0 ? Math.min(1, ctx.travel) : 1,
  };
  plans.set(ctx, plan);
  return plan;
}

const newPose = () => ({ position: { x: 0, y: 0, z: 0 }, lookAt: { x: 0, y: 0, z: 0 }, fov: 0, pitchDeg: 0, distance: 0, tiltDeg: 0 });

/* Writes the pose of an eye that stands `back` behind the point (sx, sz) along the heading `ang` and `height` above the
   ground, looking at the ground `ahead` in front of the point. */
function put(out, fov, sx, sz, ang, back, height, ahead) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  out.position.x = sx - c * back;
  out.position.y = height;
  out.position.z = sz - s * back;
  out.lookAt.x = sx + c * ahead;
  out.lookAt.y = 0;
  out.lookAt.z = sz + s * ahead;
  out.fov = fov;
  out.pitchDeg = Math.atan2(height, back) / DEG;
  out.distance = Math.hypot(back, height);
  out.tiltDeg = Math.atan2(height, back + ahead) / DEG;
  return out;
}

/* The camera's pose at the share t01 (0 to 1) of a directed shot, a pose like followPose's.
   kind: 'shortcut' | 'flight' | 'trap' | 'opening'.
   ctx: { focus, tangent, cityDir?, target?: { focus, tangent, cityDir? }, viewport, large?, cityBias?, travel? }
     focus and tangent are where the follow shot stands now (the point on the road, { x, z }, and the direction the road runs
     from it); target is the same for where it must end (the focus alone when absent); cityDir and cityBias lean the yaw
     as followPose does. travel (0 to 1, default 1) is the share of the shot in which what the camera follows is moving:
     the ride or the flight, which then lies still while the camera settles.
   out, when given, is written and returned, so a frame allocates nothing; a ctx object is read once, so make a new one for
   each shot.
   At 0 the pose is followPose for the start (the opening shot's is the establishing view, see SHOTS) and at 1 it is
   followPose for the target. In between:
     shortcut: the camera swings out to stand yawDeg to the side of the way the ride goes (the straight line from focus to
       target, the tangent when they are the same place), at pitchDeg, tracks the pilgrim along it and swings back;
     flight: the camera follows the pilgrim along the line and rises by climb of its height at the middle;
     trap: the camera comes in to distanceFactor of its distance at pitchDeg (at TRAP_APEX) and eases back out;
     opening: the camera holds the establishing view (the start and the city, faced along the way between them) for the
       first `hold` of the shot and then eases onto the follow pose. */
export function shotPose(kind, t01, ctx, out = newPose()) {
  const p = planOf(kind, ctx);
  const t = unit(t01);
  const move = smooth(unit(t / p.travel));
  let sx = lerp(p.x0, p.x1, move);
  let sz = lerp(p.z0, p.z1, move);
  const base = p.a0 + turn(p.a0, p.a1) * smooth(t);
  const back0 = p.distance * Math.cos(p.pitch);
  const height0 = p.distance * Math.sin(p.pitch);
  let ang = base;
  let back = back0;
  let height = height0;
  let ahead = -1;
  if (kind === 'opening') {
    const o = SHOTS.opening;
    const w = smooth(unit((t - o.hold) / (1 - o.hold)));
    sx = lerp(p.x0, p.x1, w);
    sz = lerp(p.z0, p.z1, w);
    ang = p.aOpen + turn(p.aOpen, p.a1) * w;
    back = lerp(p.open.back, back0, w);
    height = lerp(p.open.height, height0, w);
    ahead = lerp(p.open.ahead, p.ahead, w);
  } else if (kind === 'shortcut') {
    const s = SHOTS.shortcut;
    const w = smooth(unit(t / SIDE_RAMP)) * smooth(unit((1 - t) / SIDE_RAMP));
    const pitch = s.pitchDeg * DEG;
    ang = base + turn(base, p.course + p.side * s.yawDeg * DEG) * w;
    back = lerp(back0, p.distance * Math.cos(pitch), w);
    height = lerp(height0, p.distance * Math.sin(pitch), w);
  } else if (kind === 'flight') {
    height = height0 * (1 + SHOTS.flight.climb * Math.sin(Math.PI * t));
  } else if (kind === 'trap') {
    const q = SHOTS.trap;
    const w = t < TRAP_APEX ? smooth(t / TRAP_APEX) : 1 - smooth((t - TRAP_APEX) / (1 - TRAP_APEX));
    const dist = p.distance * lerp(1, q.distanceFactor, w);
    const pitch = lerp(p.pitch, q.pitchDeg * DEG, w);
    back = dist * Math.cos(pitch);
    height = dist * Math.sin(pitch);
  }
  return put(out, p.fov, sx, sz, ang, back, height, ahead >= 0 ? ahead : p.ahead * (Math.hypot(back, height) / p.distance));
}

/* The camera's pose at the share t01 (0 to 1) of the finale's camera rise (finale.js gives its eased cameraT): at 0 the
   follow pose for ctx, at 1 the high, far, flat view that holds the Celestial City's walls and keep over the winner (SHOTS.finale).
   ctx: { focus, tangent, cityDir?, viewport, large?, cityBias? } as followPose reads them. out, when given, is written and
   returned, so a frame allocates nothing. */
export function finalePose(t01, ctx, out = newPose()) {
  const v = ctx.viewport === 'phone' ? CAMERA.phone : CAMERA.wide;
  const k = ctx.large ? CAMERA.largeFactor : 1;
  const f = SHOTS.finale;
  const w = unit(t01);
  const d = facing(ctx.tangent, ctx.cityDir, ctx.cityBias > 0 ? ctx.cityBias : 0);
  const distance = v.distance * k * lerp(1, f.distanceFactor, w);
  const pitch = lerp(v.pitch, f.pitchDeg, w) * DEG;
  const back = distance * Math.cos(pitch);
  const height = distance * Math.sin(pitch);
  const ahead = lerp(CAMERA.lookAhead * k, f.aimAhead, w);
  const aim = f.aimHeight * w;
  out.position.x = ctx.focus.x - d.x * back;
  out.position.y = height;
  out.position.z = ctx.focus.z - d.z * back;
  out.lookAt.x = ctx.focus.x + d.x * ahead;
  out.lookAt.y = aim;
  out.lookAt.z = ctx.focus.z + d.z * ahead;
  out.fov = v.fov;
  out.pitchDeg = Math.atan2(height, back) / DEG;
  out.distance = Math.hypot(back, height);
  out.tiltDeg = Math.atan2(height - aim, back + ahead) / DEG;
  return out;
}
