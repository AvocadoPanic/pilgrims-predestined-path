import { useLayoutEffect, useRef, useState } from 'react';
import { BOARD_W, BOARD_H, cameraOffset } from '../ui/camera.js';
import { BG, CAMERA_ZOOM } from '../ui/tokens.js';

/* The stage is the whole board at camera zoom: CAMERA_ZOOM text units per board unit, so it grows with the
   room and with the text unit, and the board inside it is never redrawn. */
const STAGE_W = `calc(${BOARD_W} * ${CAMERA_ZOOM} * var(--t))`;
const STAGE_H = `calc(${BOARD_H} * ${CAMERA_ZOOM} * var(--t))`;
const REST = { x: 0, y: 0 };

/* The board camera: a window onto the zoomed board, centered on the target.
   target is [x, y] in board units and targetIndex is the space it belongs to (data-camera-target).
   label is the accessible name. style is merged into the viewport, which the caller sizes.
   The test harness never calls this component, so it may use any hook. */
export default function BoardViewport({ target, targetIndex, label, style, children }) {
  const viewRef = useRef(null);
  const stageRef = useRef(null);
  /* The measured view: its inner size in CSS px and the zoom the stage is drawn at. Unknown until mounted. */
  const [lens, setLens] = useState(null);

  useLayoutEffect(() => {
    const view = viewRef.current, stage = stageRef.current;
    if (!view || !stage) return;
    const w = view.clientWidth, h = view.clientHeight, zoom = stage.getBoundingClientRect().width / BOARD_W;
    if (!(w > 0 && h > 0 && zoom > 0)) return;
    setLens((l) => (l && l.w === w && l.h === h && l.zoom === zoom ? l : { w, h, zoom }));
  });

  const at = lens ? cameraOffset({ view: lens, target: { x: target[0], y: target[1] }, zoom: lens.zoom }) : REST;

  return (
    <div
      ref={viewRef}
      role="group"
      aria-label={label}
      tabIndex={0}
      data-camera-target={targetIndex}
      style={{ position: 'relative', overflow: 'hidden', background: BG, ...style }}
    >
      <div
        ref={stageRef}
        style={{ position: 'absolute', left: 0, top: 0, width: STAGE_W, height: STAGE_H, transform: `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px)` }}
      >
        {children}
      </div>
    </div>
  );
}
