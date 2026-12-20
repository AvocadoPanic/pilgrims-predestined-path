import { useEffect, useRef, useState } from 'react';
import { isTap, panByDrag, panByKey } from './cameraRig.js';
import { createWorld } from './world.js';
import { daylight, lightState } from './lightCurve.js';
import { FINAL_IDX } from '../game/board.js';
import PlateLayer from './PlateLayer.jsx';
import FinaleBars from './FinaleBars.jsx';
import { FINALE } from './finale.js';
import { ACCENT, GOLD_BRIGHT, u } from '../ui/tokens.js';
import { soundStore } from '../ui/store.js';
import { THUNDER } from '../ui/stormSound.js';

/* A wheel in lines counts this many CSS px (the Classic board's value). */
const LINE_PX = 16;
/* The world fades in over this long on its first frame (instant when reduced). */
const WORLD_FADE_MS = 400;
/* Thunder follows a flash by this long for a close bolt and for a far one (distance 0 and 1), in ms (UI-SPEC S12). */
const THUNDER_NEAR_MS = 400;
const THUNDER_FAR_MS = 1600;

/* How often the wrapper's data-city-visible is refreshed, in ms. */
const CITY_ATTR_MS = 250;
/* The city's glow at the picture's edge, a soft gold disc this big (in u), centered on the point the world gives. */
const BEACON_U = 72;

/* The highest space any pilgrim stands on, taken from the spaces a move is showing while one plays (so the light never
   runs ahead of the walk) and else from the true positions. */
function highest(players, shown) {
  let top = 0;
  players.forEach((p, k) => {
    const at = shown && typeof shown[k] === 'number' ? shown[k] : p.position;
    if (at > top) top = at;
  });
  return top;
}

/* Puts the Celestial City's mark on the board rectangle (plan 06.1-13): when the city itself is in the picture the glow
   hides, and when it is not (the follow shot looks steeply down, so from most of the road the city lies beyond the top)
   the glow sits at the edge of the picture, toward the city. The wrapper says data-city-visible (the city or its glow is
   on the picture, refreshed every CITY_ATTR_MS) and data-city-in-frame (the city itself is). Writes a style only when
   something changed. */
function showCity(wrap, beacon, last, city) {
  if (!city || !beacon) return;
  if (city.x !== last.x || city.y !== last.y || city.inFrame !== last.inFrame) {
    last.x = city.x;
    last.y = city.y;
    last.inFrame = city.inFrame;
    beacon.style.transform = `translate(${city.x}px, ${city.y}px)`;
    beacon.style.opacity = city.inFrame ? '0' : '1';
  }
  const now = globalThis.performance.now();
  if (now - last.at >= CITY_ATTR_MS) {
    last.at = now;
    wrap.setAttribute('data-city-visible', city.visible ? 'true' : 'false');
    wrap.setAttribute('data-city-in-frame', city.inFrame ? 'true' : 'false');
  }
}

/* Writes the camera's distance from the road point it follows, in world units, as data-camera-distance (2 decimals) when it
   changed, at most every CITY_ATTR_MS. A test hook for Large text (D-12); it says nothing a player needs. */
function showDistance(wrap, last, distance) {
  if (!Number.isFinite(distance)) return;
  const now = globalThis.performance.now();
  if (now - last.at < CITY_ATTR_MS) return;
  last.at = now;
  const text = distance.toFixed(2);
  if (text === last.text) return;
  last.text = text;
  wrap.setAttribute('data-camera-distance', text);
}

/* Moves the view by a drag of dx, dy CSS px along the road (D-10): the part of the drag along the road's screen direction
   at the current focus, cut with no glide. panRef holds the focus the view was last asked to take while it is off the
   active pilgrim. True when the view moved. */
function panBy(world, panRef, dx, dy) {
  const here = world.currentFocus();
  const t = world.screenTangent(here);
  const next = panByDrag({ focus: here, dx, dy, screenTangent: t, pxPerSpace: t.pxPerSpace });
  if (next === here) return false;
  panRef.current = next;
  world.setView({ focus: next, glideMs: 0 });
  return true;
}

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
   the standings say what it shows. Over it the wrapper holds the DOM layer of PlateLayer.jsx: space-name plates, one
   numbered marker per pilgrim, and the hidden list of question spaces for screen readers. The canvas is transparent until
   the world's first frame and then fades in over 400 ms (at once when reduced). The world itself is built in stages that
   yield to the browser (CR-02, world.js) and arrives after the play screen has painted; until it does, worldRef is null and
   every effect that reads it waits.
   The view pans along the road only (D-10): a one-finger or mouse drag moves the focus along the path (under 8 CSS px is
   a tap and does nothing; no orbit, no pinch zoom, no inertia; touch-action stays pinch-zoom so the browser's own zoom
   works and the page never scrolls under a drag), the wheel does the same on the wide layout, ArrowUp and ArrowRight move
   2 spaces ahead, ArrowDown and ArrowLeft 2 back and Home returns to the active pilgrim. The view returns to the active
   pilgrim whenever the target or snapKey changes (the next Draw tap, the turn passing, the handoff dismissed) and at once
   on a resize or a rotation.
   It takes the same inputs the Classic board gets (plus the viewport ones: layout, large, reduced), and the world plays all
   of them (plan 06.1-14): shown positions with tokenMs walk the figurines, lift flies one, ride carries one along the
   shortcut's ribbon, pulse rings the waiting pilgrim, and effects draw the celebrations (the floater's "+n" is DOM, in
   PlateLayer). The wrapper says data-moving (a figurine is mid-move), data-at (the space each figurine is on or walking to,
   "id:space" words) and data-fx (what the world is drawing, "kind@space" words and "wait"); they are for tests and say
   nothing a player needs.
   onSlow and onLost tell the session the world cannot keep up or cannot run (plan 06.1-06): the session steps the tier
   down, which gives this component a new tier and so a new world. data-frame-ms is the median recent frame time,
   data-draw-calls the median number of draw calls of a recent frame (plan 06.1-21) and data-resolution the share of the
   full pixel ratio the world draws at (1, then 0.75 and 0.6 as the meter lowers it).
   The light follows the leader (plan 06.1-13, D-05): the highest space any pilgrim has reached this game (a high-water
   mark, so a card that sends someone back never darkens the sky; it starts at 0 on mount and when a new game puts every
   pilgrim on the start) gives the daylight of lightCurve.js, which the world eases in over 2 s (at once when reduced).
   Reaching Glorification is the win and the full light. The wrapper says the daylight it asked for in data-daylight (2
   decimals).
   The Celestial City (plan 06.1-13): the camera leans toward it, and the wrapper says data-city-visible and
   data-city-in-frame (see showCity). The wrapper also says data-camera-distance, the eye's distance in world units from the
   road point it follows (see showDistance; Large text brings it to 0.85 of its size).
   The storm (plan 06.1-17, D-06): the world draws rain and mist and, while the light allows (daylight 0.40 or lower, never
   in the finale, never under reduced motion), seeded lightning under the three-flash limit (lightning.js). The wrapper says
   data-flash-count, every pulse of lightning fired this game (it starts over with a new game and goes on across a tier
   step-down), and data-rain, the rain density the light curve asks for (2 decimals). The world's onBolt is told each pulse
   with { at, distance, second } for the thunder of plan 06.1-18.
   The finale (plan 06.1-20, D-08): the prop finale is 'none' (the win has not been shown yet), 'playing' (from the winning
   token's arrival the world plays finale.js: the storm breaks, the light floods the road, the camera rises toward the city,
   letterbox bars slide in, and the wrapper says data-shot "finale") or 'done'; a caller that passes none is as 'done'. Until
   it is done the light holds where the storm left it, and the full daylight of the win comes from the finale (or at once
   when it is done). The wrapper's own timer calls onFinaleDone({ skipped: false }) at 6.0 s, the end block's time, whatever
   the frames do; any tap or key press ends the finale on its last frame and calls onFinaleDone({ skipped: true }). Under
   reduced motion there is no finale: the lit scene is shown at once and no bars are rendered. The wrapper says data-finale.
   Directed shots (plan 06.1-16, D-11): the world plays a shot for a shortcut ride, a character-card flight and a trap
   landing from the props above, and the wrapper says which one plays in data-shot ("none", "shortcut", "flight" or
   "trap"). Any tap or key press ends it at once; reduced motion has none. D-21 adds the opening shot ("opening") on the
   first turn of a game (see its effect below). */
export default function Board3D({ tier, layout, large, reduced, players, cur, shownPositions, tokenMs, lift, ride, focus, pulse, effects, targetIndex, snapKey, glide, label, style, finale, onFinaleDone, onSlow, onLost }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const worldRef = useRef(null);
  /* Counts the worlds that have arrived (CR-02): the world is built in stages and arrives after the effects below first ran,
     so each effect that reads worldRef lists this and runs again once the world exists, taking the state of that moment. */
  const [worldBuilt, setWorldBuilt] = useState(0);
  /* The latest callbacks and view inputs, so a re-render never has to rebuild the world to change them. */
  const slowRef = useRef(onSlow);
  const lostRef = useRef(onLost);
  slowRef.current = onSlow;
  lostRef.current = onLost;
  const viewport = layout === 'phone' ? 'phone' : 'wide';
  const panRef = useRef(null);
  const grab = useRef(null);
  const live = useRef(null);
  const frameRef = useRef(null);
  const leaderRef = useRef(0);
  const beaconRef = useRef(null);
  const cityRef = useRef({ at: 0, x: Number.NaN, y: Number.NaN, inFrame: null });
  /* The camera distance last written to data-camera-distance, and when (a test hook, refreshed every CITY_ATTR_MS). */
  const distRef = useRef({ at: 0, text: '' });
  const daylightRef = useRef(daylight(0));
  /* Every pulse of lightning fired this game (data-flash-count). It is the wrapper's, not the world's: a new world after a
     tier step-down carries on from it, and a new game starts it over. */
  const flashesRef = useRef(0);
  /* The opening shot (D-21) is given once per game: openingRef is true once this game has had its chance (it played, was
     refused for reduced motion, or the game moved on), startedRef once any pilgrim has left the start. */
  const openingRef = useRef(false);
  const startedRef = useRef(false);
  live.current = { viewport, large: large === true, reduced: reduced === true, targetIndex, glide };
  /* The finale: its prop and callback as the listeners and timers read them, the moment (performance.now) the arrival started
     it (kept across a tier step-down, so a new world takes it over where it was), its end-block timer, and the holder of the
     bars (the world reports them each frame). Bars that mount when the finale is already done start all the way in. */
  const finaleRef = useRef(finale);
  const finaleDoneRef = useRef(onFinaleDone);
  const finaleAtRef = useRef(null);
  const finaleTimerRef = useRef(0);
  const barsRef = useRef(null);
  const barsStartRef = useRef(finale === 'done' ? 1 : 0);
  finaleRef.current = finale;
  finaleDoneRef.current = onFinaleDone;

  /* One world per mount and per tier (the canvas is keyed by the tier, so each world gets a fresh context). The world is
     built in stages that yield to the browser and arrives a moment after this effect has returned (CR-02, world.js), so the
     play screen paints first; everything that needs the world waits for it here, and the effects below run again when it
     arrives (worldBuilt). Leaving, a tier step-down and StrictMode's second mount abort a build still going, which frees what
     it has made at once. Creating it can fail where WebGL is missing or the scene throws; the world then calls onLost, and
     the wrapper says so in a data attribute until the session has switched to the Classic board. A throw while the world is
     being taken is treated the same (WR-01). */
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const controller = new AbortController();
    let world = null;
    let watch = null;
    let fit = null;
    const tellSlow = () => {
      if (typeof slowRef.current === 'function') slowRef.current();
    };
    const tellLost = () => {
      if (typeof lostRef.current === 'function') lostRef.current();
    };
    /* the size the canvas has now, so the world's buffers are first made at it */
    const cw0 = canvas.clientWidth;
    const ch0 = canvas.clientHeight;
    createWorld(canvas, {
      tier,
      signal: controller.signal,
      size: cw0 > 0 && ch0 > 0 ? { width: cw0, height: ch0 } : undefined,
      onSlow: tellSlow,
      onLost: tellLost,
      onFrameMs: (ms) => wrap.setAttribute('data-frame-ms', String(Math.round(ms))),
      onDrawCalls: (n) => wrap.setAttribute('data-draw-calls', String(Math.round(n))),
      onResolution: (scale) => wrap.setAttribute('data-resolution', String(Number(scale.toFixed(2)))),
      onFocus: (index) => wrap.setAttribute('data-view-focus', String(index)),
      onMoving: (flag) => wrap.setAttribute('data-moving', flag ? 'true' : 'false'),
      onShot: (kind) => wrap.setAttribute('data-shot', kind),
      onFinale: (state) => {
        if (barsRef.current !== null) barsRef.current.style.setProperty('--bars', state.bars.toFixed(3));
      },
      onBolt: ({ distance, second }) => {
        flashesRef.current += 1;
        wrap.setAttribute('data-flash-count', String(flashesRef.current));
        /* Thunder follows the flash (plan 06.1-18, D-06): one rumble per bolt, not for its second pulse, 400 to 1600 ms
           later by how far off the bolt is (the world's seeded distance, 0 close to 1 far). Reduced motion shows no bolt, so
           it never gets here; the check is the rule written down. The sound engine plays nothing before a tap, while muted
           or while the tab is hidden. */
        if (second === true || live.current.reduced) return;
        const far = Number.isFinite(distance) ? Math.min(1, Math.max(0, distance)) : 0.5;
        soundStore.thunder(THUNDER.peak, Math.round(THUNDER_NEAR_MS + (THUNDER_FAR_MS - THUNDER_NEAR_MS) * far));
      },
      onFrame: (data) => {
        if (frameRef.current !== null) frameRef.current(data);
        showCity(wrap, beaconRef.current, cityRef.current, data.city);
        showDistance(wrap, distRef.current, data.distance);
      },
      onReady: () => {
        canvas.style.transition = live.current.reduced ? 'none' : `opacity ${WORLD_FADE_MS}ms ease-out`;
        canvas.style.opacity = '1';
      },
    }).then((made) => {
      if (controller.signal.aborted) {
        /* the owner left while the world was arriving: nothing is waiting for it */
        if (made !== null) made.dispose();
        return;
      }
      if (made === null) {
        wrap.setAttribute('data-world', 'failed');
        wrap.setAttribute('data-shot', 'none');
        return;
      }
      world = made;
      wrap.removeAttribute('data-world');
      wrap.removeAttribute('data-frame-ms');
      wrap.removeAttribute('data-draw-calls');
      wrap.removeAttribute('data-view-focus');
      wrap.setAttribute('data-moving', 'false');
      wrap.setAttribute('data-shot', 'none');
      wrap.setAttribute('data-fx', '');
      wrap.setAttribute('data-at', '');
      wrap.setAttribute('data-flash-count', String(flashesRef.current));
      wrap.removeAttribute('data-city-visible');
      wrap.removeAttribute('data-city-in-frame');
      wrap.removeAttribute('data-camera-distance');
      distRef.current.text = '';
      worldRef.current = world;
      /* A new world (the first, or one for a lower tier) starts on the light the game has now, at once. */
      world.setLight(daylightRef.current, { reduced: true });
      /* The canvas is the screen and the wrapper is the board rectangle in it: tell the world both, and put the view on the
         active pilgrim at once (a resize or a rotation never glides). */
      fit = () => {
        const cw = canvas.clientWidth;
        const ch = canvas.clientHeight;
        if (!(cw > 0 && ch > 0)) return;
        const r = wrap.getBoundingClientRect();
        const c = canvas.getBoundingClientRect();
        const inset = r.width > 0 && r.height > 0 ? { left: r.left - c.left, top: r.top - c.top, width: r.width, height: r.height } : { left: 0, top: 0, width: cw, height: ch };
        const l = live.current;
        panRef.current = null;
        world.resize(cw, ch);
        world.setView({ viewport: l.viewport, large: l.large, reduced: l.reduced, inset, focus: l.targetIndex, glideMs: 0 });
      };
      fit();
      watch = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
      if (watch) watch.observe(wrap);
      window.addEventListener('resize', fit);
      /* the effects that read the world run again now that it exists (Task 2 of plan 06.1-30) */
      setWorldBuilt((n) => n + 1);
    }).catch(() => {
      /* WR-01: a throw while the wrapper takes the world (setLight can build an environment map on the GL context; fit calls
         resize and setView) or a rejection from createWorld is a lost world. The wrapper says failed and the session falls
         back to Classic; the cleanup still disposes a world that was already taken. */
      if (controller.signal.aborted) return;
      wrap.setAttribute('data-world', 'failed');
      wrap.setAttribute('data-shot', 'none');
      tellLost();
    });
    return () => {
      controller.abort();
      if (watch) watch.disconnect();
      if (fit) window.removeEventListener('resize', fit);
      if (world !== null) {
        world.dispose();
        worldRef.current = null;
      }
    };
  }, [tier]);

  /* The class of screen, Large text and reduced motion re-frame the view at once. It also runs when the world arrives (CR-02). */
  useEffect(() => {
    if (!worldRef.current) return;
    worldRef.current.setView({ viewport, large: large === true, reduced: reduced === true });
  }, [tier, viewport, large, reduced, worldBuilt]);

  /* The view follows the active pilgrim, and any pan is dropped: a new target (or a new snapKey, the next draw, a turn
     passing, a dismissed handoff) glides there over the walk when a move plays (glide), else over the time the distance
     takes. It also runs when the world arrives (CR-02). */
  useEffect(() => {
    panRef.current = null;
    if (!worldRef.current) return;
    worldRef.current.setView({ focus: targetIndex, glideMs: live.current.glide });
  }, [tier, targetIndex, snapKey, worldBuilt]);

  /* Any tap or key press ends the directed shot playing, at once, on the follow pose for its target (D-11, Phase 6's
     settleMotion rule: a tap on an enabled control finishes every motion, and the shot is the camera's part of it). It is
     heard in the capture phase, before the control acts, so the camera is already home when the move it settles is shown
     as finished; a press that settles nothing (a disabled control, the board itself) ends the shot too, which is harmless.
     A bare modifier key is not a press. */
  useEffect(() => {
    const stop = () => {
      if (worldRef.current) worldRef.current.endShot();
      /* The finale ends on its last frame at any tap or key press (D-08): the world first, so the picture is final before the
         control that was pressed acts, then the owner, which shows the end block. */
      if (finaleRef.current === 'playing') {
        globalThis.clearTimeout(finaleTimerRef.current);
        if (worldRef.current) worldRef.current.finishFinale();
        if (typeof finaleDoneRef.current === 'function') finaleDoneRef.current({ skipped: true });
      }
    };
    const key = (e) => {
      if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt' && e.key !== 'Meta') stop();
    };
    document.addEventListener('pointerdown', stop, true);
    document.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('pointerdown', stop, true);
      document.removeEventListener('keydown', key, true);
    };
  }, []);

  /* The wheel pans along the road on the wide layout. The listener is not passive so a wheel the board used does not also
     scroll the page; a wheel that moved nothing (at a road end, on the phone layout) and a pinch (ctrlKey) are left to the
     browser. */
  useEffect(() => {
    const wrap = wrapRef.current;
    const onWheel = (e) => {
      const world = worldRef.current;
      if (!world || e.ctrlKey || live.current.viewport !== 'wide') return;
      const kx = e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? wrap.clientWidth : 1;
      const ky = e.deltaMode === 1 ? LINE_PX : e.deltaMode === 2 ? wrap.clientHeight : 1;
      if (panBy(world, panRef, -e.deltaX * kx, -e.deltaY * ky)) e.preventDefault();
    };
    wrap.addEventListener('wheel', onWheel, { passive: false });
    return () => wrap.removeEventListener('wheel', onWheel);
  }, []);

  /* A drag: the primary pointer only. Under 8 CSS px it is a tap and does nothing; from there the view follows the drag
     along the road, with no glide. Letting go leaves the view where it is. */
  const onPointerDown = (e) => {
    if (!worldRef.current || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const el = e.currentTarget;
    if (el.setPointerCapture) {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* a pointer that is already gone cannot be captured; the drag still follows it while it is over the board */
      }
    }
    grab.current = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, panning: false };
  };
  const onPointerMove = (e) => {
    const g = grab.current;
    const world = worldRef.current;
    if (!g || !world || e.pointerId !== g.id) return;
    if (!g.panning) {
      if (isTap(e.clientX - g.x, e.clientY - g.y)) return;
      g.panning = true;
    }
    panBy(world, panRef, e.clientX - g.lastX, e.clientY - g.lastY);
    g.lastX = e.clientX;
    g.lastY = e.clientY;
  };
  const onPointerEnd = (e) => {
    const g = grab.current;
    if (!g || e.pointerId !== g.id) return;
    grab.current = null;
    const el = e.currentTarget;
    if (el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };

  /* The arrow keys move the view 2 spaces along the road from where it was last asked to be, with a glide; Home returns
     it to the active pilgrim. */
  const onKeyDown = (e) => {
    const world = worldRef.current;
    if (!world || e.altKey || e.ctrlKey || e.metaKey) return;
    const active = live.current.targetIndex;
    const next = panByKey(panRef.current ?? active, e.key, active);
    if (next === null) return;
    e.preventDefault();
    panRef.current = e.key === 'Home' ? null : next;
    world.setView({ focus: next, glideMs: null });
  };

  /* The state to show: where each pilgrim stands (the spaces the move shows while one plays, else the true ones) and the
     presenter's motion for it (tokenMs, lift, ride, focus). The world plays the beats from these; it keeps no timeline of
     its own and never advances the game. It also runs when the world arrives (CR-02), so the figurines stand where the game
     has them the moment the world exists. */
  useEffect(() => {
    if (!worldRef.current) return;
    worldRef.current.update({
      tier,
      players: players.map((p) => ({ id: p.id, position: p.position, color: p.color })),
      active: cur,
      shown: shownPositions,
      tokenMs,
      lift,
      ride,
      focus,
      pulse: pulse === true,
      effects: Array.isArray(effects) ? effects : [],
    });
    /* What the world draws and where the figurines are, in words, for the tests (data-fx, data-at). */
    wrapRef.current.setAttribute('data-fx', worldRef.current.effectsNow());
    wrapRef.current.setAttribute('data-at', worldRef.current.figureSpaces());
  }, [tier, players, cur, shownPositions, tokenMs, lift, ride, focus, pulse, effects, worldBuilt]);

  /* The opening shot (D-21): on the first turn of a game, before anyone has drawn, the camera shows the road up to the
     glowing Celestial City and then settles into the follow shot (cameraRig.shotPose 'opening', 2000 ms). It plays once per
     game: a pilgrim off the start ends the chance for good, a new tier (the step-down) does not give it again, and a game
     that is over and begun anew gives it again. It waits while the pass-the-device screen covers the board (the first
     thing a phone shows) and starts when that is dismissed, so it is seen; a tap, a key press or a Draw ends it at once
     (see the listener above); under reduced motion there is none and the view is already on the follow pose. A reload
     starts a new game from the setup screen, so nothing needs saving. It also runs when the world arrives (CR-02): the once-per-game
     refs keep a world made later from playing it twice, and a game that has moved on by then gets no opening. */
  useEffect(() => {
    const atStart = players.every((p) => p.position === 0) && !shownPositions;
    if (!atStart) {
      startedRef.current = true;
      openingRef.current = true;
      return undefined;
    }
    if (startedRef.current) {
      startedRef.current = false;
      openingRef.current = false;
    }
    const world = worldRef.current;
    if (!world || openingRef.current) return undefined;
    if (live.current.reduced) {
      openingRef.current = true;
      return undefined;
    }
    const go = () => {
      if (openingRef.current) return true;
      if (document.querySelector('dialog[data-handoff]') !== null) return false;
      openingRef.current = true;
      world.startShot('opening');
      return true;
    };
    if (go()) return undefined;
    const watch = new MutationObserver(() => {
      if (go()) watch.disconnect();
    });
    watch.observe(document.body, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [tier, players, shownPositions, worldBuilt]);

  /* The finale plays from the arrival (D-08): the world's timeline starts, the storm's sound is told once, and the end block's
     timer is set for what is left of 6.0 s (a world made by a tier step takes the clock over where it was). Reduced motion has
     none. A finale that is done puts its last frame up at once, in a world that is there when it ends (a tap, the timer) and in
     one that is made after. Both effects also run when the world arrives (CR-02): the start takes the clock over from
     finaleAtRef and re-arms the end block's timer for what is left of it; the finish puts the last frame up. */
  useEffect(() => {
    if (finale !== 'playing' || reduced === true) return undefined;
    if (finaleAtRef.current === null) {
      finaleAtRef.current = globalThis.performance.now();
      soundStore.finaleStorm();
    }
    if (worldRef.current) worldRef.current.startFinale({ at: finaleAtRef.current });
    const left = Math.max(0, FINALE.endBlockAtMs - (globalThis.performance.now() - finaleAtRef.current));
    finaleTimerRef.current = globalThis.setTimeout(() => {
      if (typeof finaleDoneRef.current === 'function') finaleDoneRef.current({ skipped: false });
    }, left);
    return () => globalThis.clearTimeout(finaleTimerRef.current);
  }, [tier, finale, reduced, worldBuilt]);
  useEffect(() => {
    if (finale === 'done' && reduced !== true && worldRef.current) worldRef.current.finishFinale();
  }, [tier, finale, reduced, worldBuilt]);

  /* The light follows the leader. A game where every pilgrim stands on the start is a new game: the mark starts over. It
     also runs when the world arrives (CR-02), which gives the world the light and the rain bed of that moment: the mark only
     rises, the flash count is reset only by a game that was under way and is over, and the rain bed ignores a repeat of
     the same level, so a run with nothing new changes nothing. */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (players.every((p) => p.position === 0) && !shownPositions) {
      // a game that was under way and is over: its flashes start over with it
      if (leaderRef.current > 0) {
        flashesRef.current = 0;
        wrap.setAttribute('data-flash-count', '0');
      }
      leaderRef.current = 0;
    }
    leaderRef.current = Math.max(leaderRef.current, highest(players, shownPositions));
    /* Reaching Glorification is the full light, but not before the finale has had its say: until it is done (and always under
       reduced motion, which has no finale) the sky stays where the storm left it, and the finale lifts it. */
    const won = leaderRef.current >= FINAL_IDX;
    const held = won && !live.current.reduced && (finale === 'none' || finale === 'playing');
    const d = daylight(leaderRef.current, won && !held);
    daylightRef.current = d;
    wrap.setAttribute('data-daylight', d.toFixed(2));
    wrap.setAttribute('data-rain', lightState(d).rain.toFixed(2));
    if (worldRef.current) {
      worldRef.current.setLight(d, { reduced: live.current.reduced });
      /* The rain bed follows the light (plan 06.1-18, S11): full while the sky is dark, 35 percent as it lifts, none at the
         win. The sound engine plays it only after a tap, not while muted or hidden, and also under reduced motion. */
      if (!held) soundStore.rain(lightState(d).rain);
    }
  }, [tier, players, shownPositions, finale, worldBuilt]);

  /* The bed stops at once when this board goes away or the tier changes (the next world's light effect starts it again), so
     Classic, which never mounts this component, never hears it. */
  useEffect(() => () => soundStore.stopRain(), [tier]);

  return (
    <div
      ref={wrapRef}
      role="group"
      aria-label={label}
      tabIndex={0}
      data-tier={tier}
      data-camera-target={targetIndex}
      data-finale={finale ?? 'done'}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
      style={{ position: 'relative', overflow: 'hidden', touchAction: 'pinch-zoom', userSelect: 'none', WebkitUserSelect: 'none', ...style }}
    >
      <canvas key={tier} ref={canvasRef} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: -1, width: '100%', height: '100%', display: 'block', pointerEvents: 'none', opacity: 0 }} />
      <div
        ref={beaconRef}
        data-city-beacon=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: u(BEACON_U),
          height: u(BEACON_U),
          marginLeft: u(-BEACON_U / 2),
          marginTop: u(-BEACON_U / 2),
          borderRadius: '50%',
          background: `radial-gradient(circle, ${GOLD_BRIGHT} 0%, color-mix(in srgb, ${ACCENT} 50%, transparent) 24%, transparent 68%)`,
          pointerEvents: 'none',
          opacity: 0,
          willChange: 'transform',
        }}
      />
      <PlateLayer frameRef={frameRef} players={players} active={cur} shown={shownPositions} reduced={reduced === true} effects={effects} />
      {reduced !== true && (finale === 'playing' || finale === 'done') && <FinaleBars holderRef={barsRef} start={barsStartRef.current} />}
    </div>
  );
}
