import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BOARD_W, BOARD_H, cameraOffset, glideMs, clampDrag, isTap } from '../ui/camera.js';
import { BG, CAMERA_ZOOM, MOTION } from '../ui/tokens.js';

/* The stage is the whole board at camera zoom: CAMERA_ZOOM text units per board unit, so it grows with the
   room and with the text unit, and the board inside it is never redrawn. */
const STAGE_W = `calc(${BOARD_W} * ${CAMERA_ZOOM} * var(--t))`;
const STAGE_H = `calc(${BOARD_H} * ${CAMERA_ZOOM} * var(--t))`;
const REST = { x: 0, y: 0 };
/* Arrow keys pan by this many CSS px (UI-SPEC "Board Camera": Wheel and keys). */
const KEY_STEP = 48;
const KEYS = { ArrowLeft: [KEY_STEP, 0], ArrowRight: [-KEY_STEP, 0], ArrowUp: [0, KEY_STEP], ArrowDown: [0, -KEY_STEP] };
/* A wheel that counts in lines rather than pixels moves this many CSS px per line. */
const LINE_PX = 16;

/* A stage offset in whole CSS px, so a resting board is not drawn between two pixels. Rounding never takes a
   stage larger than the view past its far edge. */
const whole = (at, view, content) => (content <= view ? Math.round(at) : Math.min(0, Math.max(Math.ceil(view - content), Math.round(at))));

const dragged = (d) => d.x !== 0 || d.y !== 0;

/* The drag c would have after panning by dx, dy CSS px from its present place, trimmed to the board. */
const panBy = (c, from, dx, dy) => clampDrag({ view: c.view, target: { x: c.tx, y: c.ty }, zoom: c.zoom, drag: { x: from.x + dx, y: from.y + dy } });
/* The drag c holds now, trimmed, so the first pixel of a new pan moves the view even at a board edge. */
const held = (c) => clampDrag({ view: c.view, target: { x: c.tx, y: c.ty }, zoom: c.zoom, drag: c.drag });

/* The board camera: a window onto the zoomed board, centered on the target.
   target is [x, y] in board units and targetIndex is the space it belongs to (data-camera-target).
   snapKey is any value; a new one brings a dragged view back to the target (the next Draw, a new turn).
   label is the accessible name. style is merged into the viewport, which the caller sizes.
   glide, when given, is the glide time in ms; otherwise the time follows the distance.
   The stage moves by a CSS transform with a CSS transition; React does not render the board again for a
   glide. Players who ask for less motion get a jump (the reduced-motion rule in app.css). The stage keeps its
   own compositor layer (will-change: transform): measured at 4x CPU throttle, without it the first frames of a
   glide waited 117 to 200ms on the layer; with it the largest gap once the stage moves was 17 to 100ms.
   A drag, a wheel or the arrow keys pan the view inside the board (D-04); Home and a new target or snapKey bring
   it back. Every listener is on the viewport itself, and no touch event is ever prevented, so the browser's own
   pinch zoom keeps working and the page never scrolls under a drag (touch-action: pinch-zoom).
   The test harness never calls this component, so it may use any hook. */
export default function BoardViewport({ target, targetIndex, snapKey = null, label, glide = null, style, children }) {
  const viewRef = useRef(null);
  const stageRef = useRef(null);
  const tx = target[0], ty = target[1];
  /* view is the viewport's inner size in CSS px and zoom the CSS px per board unit the stage is drawn at; both
     are unknown until mounted. ms is the transition time of the latest change. drag is the pan in CSS px.
     tx, ty, index and snap remember the target and snapKey that change was made for. */
  const [cam, setCam] = useState({ view: null, zoom: 0, ms: 0, tx, ty, index: targetIndex, snap: snapKey, drag: REST });

  /* A new target or snapKey: drop the drag and glide to the target. The glide time follows the distance from
     the place the view shows now (the old target moved by the drag) to the new target. Setting state while
     rendering makes React render again at once with the new value, so the new place and its glide time reach
     the page in the same step. */
  let now = cam;
  const moved = cam.tx !== tx || cam.ty !== ty || cam.index !== targetIndex;
  if (moved || cam.snap !== snapKey) {
    let ms = cam.ms;
    if (moved || dragged(cam.drag)) {
      const z = cam.zoom > 0 ? cam.zoom : 1;
      ms = glide ?? glideMs(Math.hypot(tx - cam.tx + cam.drag.x / z, ty - cam.ty + cam.drag.y / z));
    }
    now = { ...cam, ms, tx, ty, index: targetIndex, snap: snapKey, drag: REST };
    setCam(now);
  }

  /* The latest state, for the wheel listener, which has to decide at once whether it used the wheel. */
  const live = useRef(now);
  useLayoutEffect(() => {
    live.current = now;
  });

  /* Measure the view and the stage when mounted and whenever either changes size (a resize, a rotation, a new
     text unit), and take the new place with no glide and no drag. flushSync puts it in the same frame as the new
     size. */
  useLayoutEffect(() => {
    const view = viewRef.current, stage = stageRef.current;
    if (!view || !stage) return undefined;
    const measure = () => {
      const w = view.clientWidth, h = view.clientHeight, zoom = stage.getBoundingClientRect().width / BOARD_W;
      if (!(w > 0 && h > 0 && zoom > 0)) return;
      setCam((c) => (c.view && c.view.w === w && c.view.h === h && c.zoom === zoom ? c : { ...c, view: { w, h }, zoom, ms: 0, drag: REST }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const sizes = new ResizeObserver(() => flushSync(measure));
    sizes.observe(view);
    sizes.observe(stage);
    return () => sizes.disconnect();
  }, []);

  /* A wheel or trackpad scroll over the board pans it. The listener is on the viewport and not passive, so a
     wheel the board used does not also scroll the screen; a wheel at a board edge, and a pinch (ctrlKey), are
     left to the browser. */
  useLayoutEffect(() => {
    const view = viewRef.current;
    if (!view) return undefined;
    const onWheel = (e) => {
      const c = live.current;
      if (e.ctrlKey || !c.view) return;
      const kx = e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? c.view.w : 1;
      const ky = e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? c.view.h : 1;
      const from = held(c);
      const drag = panBy(c, from, -e.deltaX * kx, -e.deltaY * ky);
      if (drag.x === from.x && drag.y === from.y) return;
      e.preventDefault();
      live.current = { ...c, ms: 0, drag };
      setCam((s) => (s.index === c.index && s.snap === c.snap && s.tx === c.tx && s.ty === c.ty ? { ...s, ms: 0, drag } : s));
    };
    view.addEventListener('wheel', onWheel, { passive: false });
    return () => view.removeEventListener('wheel', onWheel);
  }, []);

  /* A drag: the primary pointer only. Under 8 CSS px it is a tap and does nothing; from there the view follows
     the pointer 1:1 inside the board, with no glide. Letting go leaves the view where it is. */
  const grab = useRef(null);
  const onPointerDown = (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0) || !now.view) return;
    const el = e.currentTarget;
    if (el.setPointerCapture) {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* a pointer that is already gone cannot be captured; the drag still follows it while it is over the board */
      }
    }
    grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: held(now), index: now.index, snap: now.snap, panning: false };
  };
  const onPointerMove = (e) => {
    const g = grab.current;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.panning && isTap(dx, dy)) return;
    g.panning = true;
    setCam((c) => (c.view && c.index === g.index && c.snap === g.snap ? { ...c, ms: 0, drag: panBy(c, g.from, dx, dy) } : c));
  };
  const onPointerEnd = (e) => {
    const g = grab.current;
    if (!g || e.pointerId !== g.id) return;
    grab.current = null;
    const el = e.currentTarget;
    if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };

  /* The arrow keys pan by 48 CSS px; Home brings the view back to the active pilgrim with a glide. */
  const onKeyDown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || !now.view) return;
    if (e.key === 'Home') {
      e.preventDefault();
      setCam((c) => (dragged(c.drag) && c.zoom > 0 ? { ...c, ms: glide ?? glideMs(Math.hypot(c.drag.x, c.drag.y) / c.zoom), drag: REST } : c));
      return;
    }
    const step = KEYS[e.key];
    if (!step) return;
    e.preventDefault();
    setCam((c) => (c.view ? { ...c, ms: 0, drag: panBy(c, held(c), step[0], step[1]) } : c));
  };

  const at = now.view ? cameraOffset({ view: now.view, target: { x: tx, y: ty }, zoom: now.zoom, drag: now.drag }) : REST;
  const x = now.view ? whole(at.x, now.view.w, BOARD_W * now.zoom) : 0;
  const y = now.view ? whole(at.y, now.view.h, BOARD_H * now.zoom) : 0;

  return (
    <div
      ref={viewRef}
      role="group"
      aria-label={label}
      tabIndex={0}
      data-camera-target={targetIndex}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
      style={{ position: 'relative', overflow: 'hidden', background: BG, touchAction: 'pinch-zoom', userSelect: 'none', WebkitUserSelect: 'none', ...style }}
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
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}
