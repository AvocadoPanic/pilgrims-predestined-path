import { useEffect, useRef } from 'react';
import { SPACES, QUESTION_IDX } from '../game/board.js';
import { PLAY, WAYSIDE } from '../content/copy.js';
import { ACCENT, EDGE_GOLD, ELEV_1, FONT, FONT_DISPLAY, GOLD_BRIGHT, PILGRIMS, RING_DARK, SIZE, SURFACE_LOW, VISUALLY_HIDDEN, u } from '../ui/tokens.js';
import { PLATE_SPACES, choosePlates, liftClear, plateText } from './plates.js';

/* The words and numbers over the 3D road (GFX-05). No text is drawn on the canvas: space names are DOM plates and pilgrim
   numbers are DOM markers, so they are real text on LOW glass that the contrast checks, Large text and the browser's own
   zoom all reach. The world projects the plate anchors and the figurine heads every frame (its onFrame option, handed to
   frame() through frameRef) and this layer writes one transform per element; nothing here sets React state per frame.
   Plates: space names in the Classic board's colors, at most 4 at a time (plates.js picks them), fading in and out over
   200 ms. Markers: one numbered disc per pilgrim above its figurine's head, the active pilgrim's ringed in gold; a pilgrim
   whose head is off the board rectangle has its marker faded out until it is back. Both are aria-hidden and take no
   pointer events: the chips, the standings and the live message say who is where for assistive technology, and the hidden
   list below says which spaces are question spaces, in the Classic board's words (WAYSIDE.markerLabel).
   Floaters (plan 06.1-14, C3): the presenter's floater effects are drawn here too, as [data-floater] elements, the "+n" of a
   quiz bonus in ACCENT on a LOW plate above the marker of the pilgrim it names, rising 16u and fading over 900 ms (fading
   only, with no rise, under reduced motion). Each follows its pilgrim's marker through the same frame callback, is aria-hidden
   and takes no pointer events; it is put on the page when its effect starts and removed when the presenter removes it. */

const FADE_MS = 200;
const MAX_PLATES = 4;
/* The marker is MARKER_U layout units across, sits GAP_U above the figurine's head, and each pilgrim after the first on
   one space is STACK_U further up and across (so two markers that land on the same point are both readable). */
const MARKER_U = 24;
const GAP_U = 4;
const STACK_U = 4;
/* How far below the head's anchor point the figurine's hood reaches, in layout units. */
const HEAD_DROP_U = 10;

const PLATES = PLATE_SPACES.map((i) => ({ i, ...plateText(i) }));

const plateStyle = (color) => ({
  position: 'absolute',
  left: 0,
  top: 0,
  boxSizing: 'border-box',
  maxWidth: u(200),
  padding: `${u(4)} ${u(8)}`,
  backgroundColor: SURFACE_LOW,
  border: `1px solid ${EDGE_GOLD}`,
  borderRadius: u(8),
  color,
  fontFamily: FONT,
  fontSize: SIZE.label,
  fontWeight: 700,
  lineHeight: 1.25,
  textAlign: 'center',
  whiteSpace: 'normal',
  overflowWrap: 'break-word',
  textOverflow: 'clip',
  opacity: 0,
  visibility: 'hidden',
  pointerEvents: 'none',
  willChange: 'transform',
});

const markerStyle = (id, active, slot) => ({
  position: 'absolute',
  left: 0,
  top: 0,
  width: u(MARKER_U),
  height: u(MARKER_U),
  marginLeft: u(-MARKER_U / 2 + slot * STACK_U),
  marginTop: u(-(MARKER_U + GAP_U) - slot * STACK_U),
  boxSizing: 'border-box',
  borderRadius: '50%',
  backgroundColor: PILGRIMS[id % PILGRIMS.length].fill,
  color: PILGRIMS[id % PILGRIMS.length].ink,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: FONT_DISPLAY,
  fontSize: SIZE.label,
  fontWeight: 700,
  lineHeight: 1,
  boxShadow: active ? `0 0 0 2px ${GOLD_BRIGHT}, ${ELEV_1}` : `0 0 0 1px ${RING_DARK}, ${ELEV_1}`,
  zIndex: active ? 3 : 1 + slot,
  opacity: 0,
  visibility: 'hidden',
  pointerEvents: 'none',
  willChange: 'transform',
});

/* A floater is two boxes: the outer one a point that the frame callback moves to just above the pilgrim's marker, the inner one
   the plate, centered on that point and standing on it, which the stylesheet moves over 900 ms: [data-floater="rise"] runs
   ppp-float-3d (a rise of 16u and a fade) and [data-floater="fade"], used under reduced motion, ppp-float-fade-3d (a fade only). */
const floaterBox = {
  position: 'absolute',
  left: 0,
  top: 0,
  width: 0,
  height: 0,
  pointerEvents: 'none',
  visibility: 'hidden',
  willChange: 'transform',
};
const floaterStyle = {
  position: 'absolute',
  left: 0,
  bottom: 0,
  translate: '-50% 0',
  boxSizing: 'border-box',
  padding: `${u(2)} ${u(8)}`,
  backgroundColor: SURFACE_LOW,
  border: `1px solid ${EDGE_GOLD}`,
  borderRadius: u(8),
  color: ACCENT,
  fontFamily: FONT,
  fontSize: SIZE.label,
  fontWeight: 700,
  lineHeight: 1.25,
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
};

/* Shows or hides an element with a fade (none when reduced). Hidden elements also leave the visibility tree once the
   fade has run, so nothing invisible is left for a text walk to find. */
function fade(el, on, reduced) {
  el.style.transition = reduced ? 'none' : on ? `opacity ${FADE_MS}ms linear, visibility 0s linear 0s` : `opacity ${FADE_MS}ms linear, visibility 0s linear ${FADE_MS}ms`;
  el.style.opacity = on ? '1' : '0';
  el.style.visibility = on ? 'visible' : 'hidden';
}

const headOf = (heads, id) => {
  for (let k = 0; k < heads.length; k++) if (heads[k].id === id) return heads[k];
  return null;
};

export default function PlateLayer({ frameRef, players, active, shown, reduced, effects }) {
  const layerRef = useRef(null);
  const plateEls = useRef({});
  const markerEls = useRef({});
  const floaterEls = useRef({});
  const floaters = Array.isArray(effects) ? effects.filter((fx) => fx.kind === 'floater' && typeof fx.player === 'number') : [];

  /* What a frame needs from the props: who stands with whom (the spaces a playing move shows, else the true ones), the
     active pilgrim's space, and the motion setting. Assigned in render so a frame always reads the latest. */
  const where = players.map((p, k) => (shown && typeof shown[k] === 'number' ? shown[k] : p.position));
  const count = new Map();
  const slots = {};
  players.forEach((p, k) => {
    const n = count.get(where[k]) || 0;
    slots[p.id] = n;
    count.set(where[k], n + 1);
  });
  const activeK = players.findIndex((p) => p.id === active);
  const live = useRef(null);
  live.current = { ids: players.map((p) => p.id), slots, activeAt: activeK >= 0 ? where[activeK] : null, reduced: reduced === true, floaters: floaters.map((fx) => ({ id: fx.id, player: fx.player })) };

  /* Measurements and per-element state, kept between frames: the layer's box in the viewport, the size of each plate and
     of a marker, and what each element is showing. */
  const st = useRef(null);
  if (st.current === null) {
    st.current = {
      left: 0,
      top: 0,
      w: 0,
      h: 0,
      plateSize: {},
      markerW: 0,
      markerH: 0,
      plate: {},
      marker: {},
      obstacles: [],
      cands: PLATE_SPACES.map((i) => ({ i, rect: { x: 0, y: 0, w: 0, h: 0 }, inBoard: false, placed: false })),
    };
  }

  useEffect(() => {
    const layer = layerRef.current;
    const s = st.current;
    /* The layer's box in the viewport (the world projects to viewport px) and the size of every plate and marker. Run
       on resize, on any size change of a label (Large text, a late font) and once the fonts have loaded. */
    const measure = () => {
      const r = layer.getBoundingClientRect();
      s.left = r.left;
      s.top = r.top;
      s.w = r.width;
      s.h = r.height;
      for (const i of PLATE_SPACES) {
        const el = plateEls.current[i];
        s.plateSize[i] = el ? { w: el.offsetWidth, h: el.offsetHeight } : { w: 0, h: 0 };
      }
      const any = Object.values(markerEls.current).find(Boolean);
      s.markerW = any ? any.offsetWidth : 0;
      s.markerH = any ? any.offsetHeight : 0;
    };

    const onFrame = (data) => {
      if (!(s.w > 0 && s.h > 0)) return;
      const lv = live.current;
      const reducedNow = lv.reduced;
      const now = globalThis.performance.now();
      const unit = s.markerW > 0 ? s.markerW / MARKER_U : 1;
      const gap = GAP_U * unit;

      /* Markers first: a plate must not stand on one. */
      const obstacles = s.obstacles;
      obstacles.length = 0;
      for (const id of lv.ids) {
        const el = markerEls.current[id];
        if (!el) continue;
        const rec = s.marker[id] || (s.marker[id] = { on: false, tx: '' });
        const head = headOf(data.heads, id);
        let on = false;
        if (head && head.visible) {
          const cx = head.x - s.left;
          const cy = head.y - s.top;
          const step = (lv.slots[id] || 0) * STACK_U * unit;
          const left = cx - s.markerW / 2 + step;
          const top = cy - gap - s.markerH - step;
          on = left >= 0 && top >= 0 && left + s.markerW <= s.w && top + s.markerH <= s.h;
          const tx = `translate(${Math.round(cx)}px,${Math.round(cy)}px)`;
          if (tx !== rec.tx) {
            rec.tx = tx;
            el.style.transform = tx;
          }
          /* The obstacle is the marker and the hooded head under it, so a plate for the space a pilgrim stands on rises
             above them and never hides a figurine. */
          if (on) obstacles.push({ x: left, y: top, w: s.markerW, h: cy + HEAD_DROP_U * unit - top });
        }
        if (on !== rec.on) {
          rec.on = on;
          fade(el, on, reducedNow);
        }
      }

      /* Floaters: each rides just above its pilgrim's marker, and shows only while that marker does. */
      for (const fl of lv.floaters) {
        const el = floaterEls.current[fl.id];
        if (!el) continue;
        const head = headOf(data.heads, fl.player);
        const mk = s.marker[fl.player];
        if (head && head.visible && mk && mk.on) {
          const step = (lv.slots[fl.player] || 0) * STACK_U * unit;
          const tx = `translate(${Math.round(head.x - s.left + step)}px,${Math.round(head.y - s.top - gap - s.markerH - step - gap)}px)`;
          if (el.style.transform !== tx) el.style.transform = tx;
          el.style.visibility = 'visible';
        } else {
          el.style.visibility = 'hidden';
        }
      }

      /* Plates: where each would stand (above its stone, lifted clear of any marker), then which of them show. */
      for (const c of s.cands) {
        const a = data.spaces[c.i];
        const size = s.plateSize[c.i];
        if (!a || !a.visible || !size || size.w === 0 || size.h === 0) {
          c.inBoard = false;
          c.placed = false;
          continue;
        }
        const x = a.x - s.left - size.w / 2;
        const y = liftClear({ x, y: a.y - s.top - gap - size.h, w: size.w, h: size.h }, obstacles, gap);
        c.rect.x = x;
        c.rect.y = y;
        c.rect.w = size.w;
        c.rect.h = size.h;
        c.placed = true;
        c.inBoard = x >= 0 && y >= 0 && x + size.w <= s.w && y + size.h <= s.h;
      }
      const chosen = choosePlates({ active: lv.activeAt, candidates: s.cands, max: MAX_PLATES });
      for (const c of s.cands) {
        const el = plateEls.current[c.i];
        if (!el) continue;
        const rec = s.plate[c.i] || (s.plate[c.i] = { on: false, hideAt: 0, tx: '' });
        const on = chosen.includes(c.i);
        const fading = !on && rec.on === false && now - rec.hideAt < FADE_MS + 50;
        if ((on || fading) && c.placed) {
          const tx = `translate(${Math.round(c.rect.x)}px,${Math.round(c.rect.y)}px)`;
          if (tx !== rec.tx) {
            rec.tx = tx;
            el.style.transform = tx;
          }
        }
        if (on !== rec.on) {
          rec.on = on;
          rec.hideAt = on ? 0 : now;
          if (on) el.setAttribute('data-plate', String(c.i));
          else el.removeAttribute('data-plate');
          fade(el, on, reducedNow);
        }
      }
    };

    measure();
    frameRef.current = onFrame;
    const watch = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (watch) {
      watch.observe(layer);
      for (const el of Object.values(plateEls.current)) if (el) watch.observe(el);
      for (const el of Object.values(markerEls.current)) if (el) watch.observe(el);
    }
    window.addEventListener('resize', measure);
    let alive = true;
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (alive) measure();
      });
    }
    return () => {
      alive = false;
      if (frameRef.current === onFrame) frameRef.current = null;
      if (watch) watch.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [frameRef, players.length]);

  return (
    <>
      <div ref={layerRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {PLATES.map((p) => (
          <div
            key={p.i}
            ref={(el) => {
              plateEls.current[p.i] = el;
            }}
            style={plateStyle(p.color)}
          >
            {p.icon ? `${p.icon} ${p.text}` : p.text}
          </div>
        ))}
        {floaters.map((fx) => (
          <div
            key={fx.id}
            ref={(el) => {
              if (el) floaterEls.current[fx.id] = el;
              else delete floaterEls.current[fx.id];
            }}
            data-floater={reduced === true ? 'fade' : 'rise'}
            data-floater-id={fx.id}
            data-player={fx.player}
            style={floaterBox}
          >
            <div style={floaterStyle}>{PLAY.floater(fx.n)}</div>
          </div>
        ))}
        {players.map((p) => (
          <div
            key={p.id}
            ref={(el) => {
              markerEls.current[p.id] = el;
            }}
            data-marker={p.id}
            data-active={p.id === active ? 'true' : undefined}
            data-stack={slots[p.id]}
            style={markerStyle(p.id, p.id === active, slots[p.id])}
          >
            {p.id + 1}
          </div>
        ))}
      </div>
      <ul role="list" style={{ ...VISUALLY_HIDDEN, margin: 0, padding: 0, listStyle: 'none' }}>
        {QUESTION_IDX.map((n) => (
          <li key={n}>{WAYSIDE.markerLabel(n, SPACES[n].color)}</li>
        ))}
      </ul>
    </>
  );
}
