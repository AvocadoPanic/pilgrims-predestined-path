/* Board camera math. Pure functions over plain numbers; this module imports nothing and reads no browser global.
   The board is BOARD_W by BOARD_H board units. It is drawn zoom CSS px per board unit on a stage, and the view
   is a window of view.w by view.h CSS px onto that stage. The camera answers where the stage's top left corner
   sits relative to the view's top left corner. */
export const BOARD_W = 920;
export const BOARD_H = 1080;

/* One axis. A stage no larger than the view is centered in it. A larger stage puts the target in the middle of
   the view, moved by the drag, and stops at the board's edges so nothing outside the board is ever shown. */
const axis = (view, content, target, zoom, drag) =>
  content <= view ? (view - content) / 2 : Math.min(0, Math.max(view - content, view / 2 - target * zoom + drag));

/* view is { w, h } in CSS px, target is { x, y } in board units, zoom is CSS px per board unit and drag is
   { x, y } in CSS px. Returns the stage's translate { x, y } in CSS px. */
export function cameraOffset({ view, target, zoom, drag = { x: 0, y: 0 } }) {
  return {
    x: axis(view.w, BOARD_W * zoom, target.x, zoom, drag.x),
    y: axis(view.h, BOARD_H * zoom, target.y, zoom, drag.y),
  };
}

/* How long the view takes to glide distUnits board units, in whole ms: 0.9ms per unit, never under 450 and
   never over 1100 (the glide row of the motion tokens, repeated here because this module imports nothing). */
export function glideMs(distUnits) {
  return Math.round(Math.min(1100, Math.max(450, 0.9 * distUnits)));
}

/* One axis of clampDrag. rest is where the stage would sit with no drag and no bounds. */
const trim = (view, content, target, zoom, drag) => {
  if (content <= view) return 0;
  const rest = view / 2 - target * zoom;
  if (rest + drag > 0) return 0 - rest;
  if (rest + drag < view - content) return view - content - rest;
  return drag;
};

/* The drag trimmed to what the bounds allow: cameraOffset gives the same picture for it as for the drag passed
   in, a second pass changes nothing, and the first pixel dragged back the other way moves the view. With no
   drag and a target near a board edge the answer is the drag that holds the view where it already rests, which
   is the place a new drag has to start from. */
export function clampDrag({ view, target, zoom, drag }) {
  return {
    x: trim(view.w, BOARD_W * zoom, target.x, zoom, drag.x),
    y: trim(view.h, BOARD_H * zoom, target.y, zoom, drag.y),
  };
}

/* A pointer that has moved dx, dy CSS px since it went down is still a tap while the movement is under the
   threshold; from the threshold on it is a drag (D-04: 8 CSS px). */
export function isTap(dx, dy, threshold = 8) {
  return Math.hypot(dx, dy) < threshold;
}
