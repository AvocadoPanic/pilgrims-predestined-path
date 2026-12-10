import { useEffect, useRef } from 'react';
import { BG } from '../ui/tokens.js';
import { createWorld } from './world.js';

/* The 3D board (GFX-01, D-01): the thin React wrapper around the imperative world. It is the only component that
   reaches three.js, and playScreen loads it with a dynamic import, so it lives in its own chunk (D-04).
   The wrapper carries what the Classic board's viewport carries, so the keyboard and the screen reader meet the same
   thing at every tier: role group, the board's accessible name, tab stop, and the space the view is centered on. The
   canvas is art and is hidden from assistive technology; the live message, the chips and the standings say what it shows.
   It takes the same inputs the Classic board gets (plus the viewport ones: layout, large, reduced); the ones the world
   does not draw yet (token timing, flights, rides, pulses, effects, snap and glide, layout, large and reduced) are
   accepted and left for the plans that add them.
   onSlow and onLost tell the session the world cannot keep up or cannot run (plan 06.1-06): the session steps the tier
   down, which gives this component a new tier and so a new world. data-frame-ms is the median recent frame time. */
export default function Board3D({ tier, players, cur, shownPositions, targetIndex, label, style, onSlow, onLost }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  /* The latest callbacks, so a re-render never has to rebuild the world to change them. */
  const slowRef = useRef(onSlow);
  const lostRef = useRef(onLost);
  slowRef.current = onSlow;
  lostRef.current = onLost;

  /* One world per mount and per tier (the canvas is keyed by the tier, so each world gets a fresh context). Creating it
     can fail where WebGL is missing or the scene throws; the world then calls onLost, and the wrapper says so in a data
     attribute until the session has switched to the Classic board. */
  useEffect(() => {
    const wrap = wrapRef.current;
    const tellSlow = () => {
      if (typeof slowRef.current === 'function') slowRef.current();
    };
    const tellLost = () => {
      if (typeof lostRef.current === 'function') lostRef.current();
    };
    const world = createWorld(canvasRef.current, {
      tier,
      onSlow: tellSlow,
      onLost: tellLost,
      onFrameMs: (ms) => wrap.setAttribute('data-frame-ms', String(Math.round(ms))),
    });
    if (world === null) {
      wrap.setAttribute('data-world', 'failed');
      return undefined;
    }
    wrap.removeAttribute('data-world');
    wrap.removeAttribute('data-frame-ms');
    worldRef.current = world;
    const fit = () => world.resize(wrap.clientWidth, wrap.clientHeight);
    fit();
    const watch = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    if (watch) watch.observe(wrap);
    return () => {
      if (watch) watch.disconnect();
      world.dispose();
      worldRef.current = null;
    };
  }, [tier]);

  /* The state to show: where each pilgrim stands (the spaces the move shows while one plays, else the true ones) and
     where the view is centered. */
  useEffect(() => {
    if (!worldRef.current) return;
    worldRef.current.update({
      tier,
      players: players.map((p) => ({ id: p.id, position: p.position, color: p.color })),
      active: cur,
      shown: shownPositions,
      targetIndex,
    });
  }, [tier, players, cur, shownPositions, targetIndex]);

  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label={label}
      tabIndex={0}
      data-tier={tier}
      data-camera-target={targetIndex}
      style={{ position: 'relative', overflow: 'hidden', background: BG, touchAction: 'pinch-zoom', userSelect: 'none', WebkitUserSelect: 'none', ...style }}
    >
      <canvas key={tier} ref={canvasRef} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
