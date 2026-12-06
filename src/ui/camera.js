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

/* Skeletons so the tests load and fail on what they assert; the next commit fills them in. */
export function glideMs() {
  return 0;
}

export function clampDrag({ drag }) {
  return drag;
}
