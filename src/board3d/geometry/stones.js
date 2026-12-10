/* The stepping stones (GFX-01, D-04): a stone plinth set in the road with a cut jewel on it, a dark ring around a trap's
   stone, a ring of runes and a carved question mark over a question stone. Every shape is built from three's own
   primitives in code; no file is read. A space is drawn as one of two sizes: the plain stones are small, and the named,
   landmark, trap, shortcut and final stones are larger (UI-SPEC "Units and composition"). Pure geometry: it runs in Node. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, RingGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { SPACES } from '../../game/board.js';
import { CHX } from '../../ui/tokens.js';
import { build, finish, part } from './util.js';

/* The two stone sizes in world units: the plinth's radius, and the jewel's radius and height. */
export const STONE = {
  normal: { radius: 0.34, jewelR: 0.2, jewelH: 0.34 },
  large: { radius: 0.5, jewelR: 0.3, jewelH: 0.56 },
};
export const PLINTH_HEIGHT = 0.22;
/* The rune ring floats this far above the road, the question mark this far above it, and the trap ring lies just over it. */
export const RUNE_Y = 0.3;
export const RUNE_RADIUS = 0.46;
export const MARK_Y = 0.64;
export const TRAP_RING_Y = 0.03;

/* Which size a space's stone is: 'normal' for a plain space, 'large' for every other kind. */
export const stoneClass = (space) => (space.type === 'normal' ? 'normal' : 'large');

/* The jewel color of every space, as CHX has it (hex strings, in space order): the same table the Classic board paints
   its stones with. The jewel's material takes it unchanged, so the hue on the road is the hue on the board. */
export const jewelColors = () => SPACES.map((s) => CHX[s.color]);

const sizeOf = (size) => {
  const k = STONE[size];
  if (!k) throw new RangeError(`stone size must be one of ${Object.keys(STONE).join(', ')}, not ${String(size)}`);
  return k;
};

/* A plinth: a low round stone with a rounded foot and a flat top, base on y = 0 and PLINTH_HEIGHT tall. */
export function plinthGeometry(size) {
  const r = sizeOf(size).radius;
  const profile = [
    [0.001, 0],
    [r * 1.12, 0],
    [r * 1.12, 0.05],
    [r * 1.02, 0.17],
    [r * 0.9, PLINTH_HEIGHT],
    [0.001, PLINTH_HEIGHT],
  ].map(([x, y]) => new Vector2(x, y));
  return finish(new LatheGeometry(profile, 22));
}

/* A cut jewel of height 1 and widest radius 1 on y = 0: a flat table, a girdle and a point, eight facets about. The
   world scales it per stone size (STONE) and draws it flat shaded. */
export function jewelGeometry() {
  const profile = [
    [0.001, 0],
    [0.82, 0],
    [1, 0.3],
    [0.66, 0.78],
    [0.36, 1],
    [0.001, 1],
  ].map(([x, y]) => new Vector2(x, y));
  return finish(new LatheGeometry(profile, 8));
}

/* The rune ring of a question stone, lying flat about its origin: a thin ring with twelve cut marks set about it, so its
   turning can be seen. */
export function runeRingGeometry() {
  const parts = [part(new TorusGeometry(RUNE_RADIUS, 0.014, 6, 64).rotateX(Math.PI / 2))];
  const tick = new BoxGeometry(0.03, 0.022, 0.11);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const t = tick.clone().rotateY(Math.PI / 2 - a);
    t.translate(Math.cos(a) * RUNE_RADIUS, 0, Math.sin(a) * RUNE_RADIUS);
    parts.push(part(t));
  }
  return build(parts);
}

/* The dark ring around a trap's stone, flat on the road just outside the plinth. */
export function trapRingGeometry() {
  const r = STONE.large.radius;
  return finish(new RingGeometry(r * 1.1, r * 1.5, 44).rotateX(-Math.PI / 2));
}

/* A question mark made of geometry, upright and facing +z, standing on y = 0 about 0.37 tall: a hooked arc, a short stem and
   a dot. No letters: it is a shape (the geometry, not a glyph), so it carries no words. */
export function questionMarkGeometry() {
  const R = 0.085;
  const tube = 0.022;
  const cy = 0.275;
  // the hook: three quarters of a ring that starts at the lower right, goes over the top and ends at the left
  const hook = new TorusGeometry(R, tube, 8, 24, Math.PI * 1.4).rotateZ(-1.05);
  hook.translate(0, cy, 0);
  const endX = Math.cos(-1.05) * R;
  const endY = Math.sin(-1.05) * R;
  const stem = new CylinderGeometry(tube, tube, 0.1, 8);
  stem.rotateZ(-0.44);
  stem.translate(endX * 0.5, cy + endY - 0.04, 0);
  const dot = new SphereGeometry(0.03, 10, 8);
  dot.translate(0, 0.03, 0);
  return build([part(hook), part(stem), part(dot)]);
}
