import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BOARD_W, BOARD_H, cameraOffset, glideMs } from '../ui/camera.js';
import { BG, CAMERA_ZOOM, MOTION } from '../ui/tokens.js';

/* The stage is the whole board at camera zoom: CAMERA_ZOOM text units per board unit, so it grows with the
   room and with the text unit, and the board inside it is never redrawn. */
const STAGE_W = `calc(${BOARD_W} * ${CAMERA_ZOOM} * var(--t))`;
const STAGE_H = `calc(${BOARD_H} * ${CAMERA_ZOOM} * var(--t))`;
const REST = { x: 0, y: 0 };

/* A stage offset in whole CSS px, so a resting board is not drawn between two pixels. Rounding never takes a
   stage larger than the view past its far edge. */
const whole = (at, view, content) => (content <= view ? Math.round(at) : Math.min(0, Math.max(Math.ceil(view - content), Math.round(at))));

/* The board camera: a window onto the zoomed board, centered on the target.
   target is [x, y] in board units and targetIndex is the space it belongs to (data-camera-target).
   label is the accessible name. style is merged into the viewport, which the caller sizes.
   glide, when given, is the glide time in ms; otherwise the time follows the distance.
   The stage moves by a CSS transform with a CSS transition; React does not render the board again for a
   glide. Players who ask for less motion get a jump (the reduced-motion rule in app.css).
   The test harness never calls this component, so it may use any hook. */
export default function BoardViewport({ target, targetIndex, label, glide = null, style, children }) {
  const viewRef = useRef(null);
  const stageRef = useRef(null);
  const tx = target[0], ty = target[1];
  /* view is the viewport's inner size in CSS px and zoom the CSS px per board unit the stage is drawn at; both
     are unknown until mounted. ms is the transition time of the latest change. tx, ty and index remember the
     target that change was made for. */
  const [cam, setCam] = useState({ view: null, zoom: 0, ms: 0, tx, ty, index: targetIndex });

  /* A new target: glide to it. Setting state while rendering makes React render again at once with the new
     value, so the new place and its glide time reach the page in the same step. */
  let now = cam;
  if (cam.tx !== tx || cam.ty !== ty || cam.index !== targetIndex) {
    now = { ...cam, ms: glide ?? glideMs(Math.hypot(tx - cam.tx, ty - cam.ty)), tx, ty, index: targetIndex };
    setCam(now);
  }

  /* Measure the view and the stage when mounted and whenever either changes size (a resize, a rotation, a new
     text unit), and take the new place with no glide. flushSync puts it in the same frame as the new size. */
  useLayoutEffect(() => {
    const view = viewRef.current, stage = stageRef.current;
    if (!view || !stage) return undefined;
    const measure = () => {
      const w = view.clientWidth, h = view.clientHeight, zoom = stage.getBoundingClientRect().width / BOARD_W;
      if (!(w > 0 && h > 0 && zoom > 0)) return;
      setCam((c) => (c.view && c.view.w === w && c.view.h === h && c.zoom === zoom ? c : { ...c, view: { w, h }, zoom, ms: 0 }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const sizes = new ResizeObserver(() => flushSync(measure));
    sizes.observe(view);
    sizes.observe(stage);
    return () => sizes.disconnect();
  }, []);

  const at = now.view ? cameraOffset({ view: now.view, target: { x: tx, y: ty }, zoom: now.zoom }) : REST;
  const x = now.view ? whole(at.x, now.view.w, BOARD_W * now.zoom) : 0;
  const y = now.view ? whole(at.y, now.view.h, BOARD_H * now.zoom) : 0;

  return (
    <div
      ref={viewRef}
      role="group"
      aria-label={label}
      tabIndex={0}
      data-camera-target={targetIndex}
      style={{ position: 'relative', overflow: 'hidden', background: BG, touchAction: 'pinch-zoom', ...style }}
    >
      <div
        ref={stageRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: STAGE_W,
          height: STAGE_H,
          transform: `translate(${x}px, ${y}px)`,
          transition: `transform ${now.ms}ms ${MOTION.glide.ease}`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
