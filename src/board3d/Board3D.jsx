import { useEffect, useRef } from 'react';
import { createWorld } from './world.js';

/* The 3D board (GFX-01, D-01): the thin React wrapper around the imperative world. It is the only component that
   reaches three.js, and playScreen loads it with a dynamic import, so it lives in its own chunk (D-04).
   The canvas fills the whole screen, fixed behind the app root's content (above the root's background, below its strip,
   bar and side panel, which are glass over the world), and takes no pointer events. The wrapper is transparent and
   covers only the board rectangle: the root minus the strip, bar, side panel and safe areas. It measures that rectangle
   (one ResizeObserver, plus the window's own resize) and gives it to the world as the inset, so the camera frames the
   active pilgrim in the rectangle and not in the whole canvas (D-12).
   The wrapper carries what the Classic board's viewport carries, so the keyboard and the screen reader meet the same
   thing at every tier: role group, the board's accessible name, tab stop, and the space the view is centered on
   (data-camera-target, the active pilgrim's space; data-view-focus, the rounded space the camera is on right now, which
   follows a glide and a pan). The canvas is art and is hidden from assistive technology; the live message, the chips and
   the standings say what it shows.
   It takes the same inputs the Classic board gets (plus the viewport ones: layout, large, reduced); the ones the world
   does not draw yet (token timing, flights, rides, pulses and effects) are accepted and left for the plans that add them.
   onSlow and onLost tell the session the world cannot keep up or cannot run (plan 06.1-06): the session steps the tier
   down, which gives this component a new tier and so a new world. data-frame-ms is the median recent frame time. */
export default function Board3D({ tier, layout, large, reduced, players, cur, shownPositions, targetIndex, snapKey, glide, label, style, onSlow, onLost }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  /* The latest callbacks and view inputs, so a re-render never has to rebuild the world to change them. */
  const slowRef = useRef(onSlow);
  const lostRef = useRef(onLost);
  slowRef.current = onSlow;
  lostRef.current = onLost;
  const viewport = layout === 'phone' ? 'phone' : 'wide';
  const live = useRef(null);
  live.current = { viewport, large: large === true, reduced: reduced === true, targetIndex, glide };

  /* One world per mount and per tier (the canvas is keyed by the tier, so each world gets a fresh context). Creating it
     can fail where WebGL is missing or the scene throws; the world then calls onLost, and the wrapper says so in a data
     attribute until the session has switched to the Classic board. */
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const tellSlow = () => {
      if (typeof slowRef.current === 'function') slowRef.current();
    };
    const tellLost = () => {
      if (typeof lostRef.current === 'function') lostRef.current();
    };
    const world = createWorld(canvas, {
      tier,
      onSlow: tellSlow,
      onLost: tellLost,
      onFrameMs: (ms) => wrap.setAttribute('data-frame-ms', String(Math.round(ms))),
      onFocus: (index) => wrap.setAttribute('data-view-focus', String(index)),
    });
    if (world === null) {
      wrap.setAttribute('data-world', 'failed');
      return undefined;
    }
    wrap.removeAttribute('data-world');
    wrap.removeAttribute('data-frame-ms');
    wrap.removeAttribute('data-view-focus');
    worldRef.current = world;
    /* The canvas is the screen and the wrapper is the board rectangle in it: tell the world both, and put the view on the
       active pilgrim at once (a resize or a rotation never glides). */
    const fit = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (!(cw > 0 && ch > 0)) return;
      const r = wrap.getBoundingClientRect();
      const c = canvas.getBoundingClientRect();
      const inset = r.width > 0 && r.height > 0 ? { left: r.left - c.left, top: r.top - c.top, width: r.width, height: r.height } : { left: 0, top: 0, width: cw, height: ch };
      const l = live.current;
      world.resize(cw, ch);
      world.setView({ viewport: l.viewport, large: l.large, reduced: l.reduced, inset, focus: l.targetIndex, glideMs: 0 });
    };
    fit();
    const watch = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    if (watch) watch.observe(wrap);
    window.addEventListener('resize', fit);
    return () => {
      if (watch) watch.disconnect();
      window.removeEventListener('resize', fit);
      world.dispose();
      worldRef.current = null;
    };
  }, [tier]);

  /* The class of screen, Large text and reduced motion re-frame the view at once. */
  useEffect(() => {
    if (!worldRef.current) return;
    worldRef.current.setView({ viewport, large: large === true, reduced: reduced === true });
  }, [tier, viewport, large, reduced]);

  /* The view follows the active pilgrim: a new target (or a new snapKey, the next draw, a turn passing, a dismissed
     handoff) glides there over the walk when a move plays (glide), else over the time the distance takes. */
  useEffect(() => {
    if (!worldRef.current) return;
    worldRef.current.setView({ focus: targetIndex, glideMs: live.current.glide });
  }, [tier, targetIndex, snapKey]);

  /* The state to show: where each pilgrim stands (the spaces the move shows while one plays, else the true ones). */
  useEffect(() => {
    if (!worldRef.current) return;
    worldRef.current.update({
      tier,
      players: players.map((p) => ({ id: p.id, position: p.position, color: p.color })),
      active: cur,
      shown: shownPositions,
    });
  }, [tier, players, cur, shownPositions]);

  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label={label}
      tabIndex={0}
      data-tier={tier}
      data-camera-target={targetIndex}
      style={{ position: 'relative', overflow: 'hidden', touchAction: 'pinch-zoom', userSelect: 'none', WebkitUserSelect: 'none', ...style }}
    >
      <canvas key={tier} ref={canvasRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }} />
    </div>
  );
}
