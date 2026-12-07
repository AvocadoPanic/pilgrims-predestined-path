import { useLayoutEffect, useRef } from 'react';
import { FONT, SIZE, u, RADIUS, SURFACE, SURFACE_LOW, SCRIM_BG, DIVIDER, EDGE_LIGHT, ELEV_2, HATCH, TEXT, TEXT_MUTED, ACCENT } from '../ui/tokens.js';
import { openDialog } from '../ui/dialog.js';

/* ═══════════════════ SHEET ═══════════════════ */
/* A dismissable surface on a native dialog (UI-SPEC "Sheets and Overlays"): a bottom sheet on a phone, a centered
   panel in a wide window. It is built like the question card's dialog (a reset dialog filling the window, a real
   scrim child, a frame on top), but a player may leave it three ways: its close button, Escape, or a tap on the
   dimmed area. Each of them closes the dialog; the dialog's close event then calls onClose once and, on the next
   tick, puts focus back on the element whose id is openerId.
   name marks the dialog (data-sheet) and names its title id. title is the heading text. variant is 'bottom' or
   'center'. closeLabel is the close button's text. children fill the scrolling body. extra, when given, is
   rendered last inside the dialog (a control that must stay reachable while the sheet is open).
   The test harness never calls this component, so it may use any hook. */

const DIALOG_RESET = { position: 'fixed', inset: 0, width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none', margin: 0, padding: 0, border: 'none', background: 'transparent', color: 'inherit', overflow: 'hidden', fontFamily: FONT };
const GOLD_EDGE = '2px solid rgba(218,165,32,0.5)';

/* The scrim lays the frame at the bottom edge (bottom) or in the middle (center). A centered frame keeps 16u from the
   window's left, right and bottom edges and 60u from its top (the dialog's Sound button: 8u from the top, 44u tall,
   then an 8u gap), so the button never covers it (user decision 1A, 2026-12-07); QuestionCard.jsx uses the same
   numbers for its centered overlay. */
const CENTER_PAD = `${u(60)} ${u(16)} ${u(16)}`;
const CENTER_MAX_HEIGHT = `calc(100dvh - ${u(76)})`;
const SCRIM = {
  bottom: { width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'stretch', padding: 0, background: SCRIM_BG },
  center: { width: '100%', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: CENTER_PAD, background: SCRIM_BG },
};
const FRAME_BASE = { position: 'relative', isolation: 'isolate', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: SURFACE, boxShadow: `${ELEV_2}, ${EDGE_LIGHT}`, overflowWrap: 'break-word' };
const FRAME = {
  bottom: { ...FRAME_BASE, width: '100%', maxHeight: '85dvh', borderTop: GOLD_EDGE, borderLeft: GOLD_EDGE, borderRight: GOLD_EDGE, borderRadius: `${RADIUS.card} ${RADIUS.card} 0 0` },
  center: { ...FRAME_BASE, width: `min(${u(480)}, calc(100vw - ${u(64)}))`, maxHeight: CENTER_MAX_HEIGHT, border: GOLD_EDGE, borderRadius: RADIUS.card },
};
const TITLE = { margin: 0, padding: `${u(24)} ${u(24)} 0`, fontSize: SIZE.label, fontWeight: 700, lineHeight: 1.4, color: ACCENT, letterSpacing: u(2), textTransform: 'uppercase' };
const BODY = { flex: '1 1 auto', minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', padding: `${u(16)} ${u(24)} ${u(24)}`, display: 'flex', flexDirection: 'column' };
const FOOTER = { flex: '0 0 auto', background: SURFACE_LOW, borderTop: `1px solid ${DIVIDER}`, padding: `${u(8)} ${u(16)}`, paddingBottom: `max(${u(8)}, env(safe-area-inset-bottom))` };
const CLOSE = { width: '100%', boxSizing: 'border-box', minHeight: u(48), padding: `${u(8)} ${u(16)}`, borderRadius: RADIUS.button, background: 'transparent', border: `1px solid ${TEXT_MUTED}`, color: TEXT, fontFamily: 'inherit', fontSize: SIZE.body, lineHeight: 1.5, cursor: 'pointer', whiteSpace: 'normal', overflowWrap: 'break-word' };

export default function Sheet({ name, title, variant = 'bottom', openerId, onClose, closeLabel, children, extra = null }) {
  const dialogRef = useRef(null);
  const frameRef = useRef(null);
  const done = useRef(false);
  const titleId = `sheet-title-${name}`;
  const shape = variant === 'center' ? 'center' : 'bottom';

  /* Open as a modal with focus on the frame's first control. A layout effect, so the dialog is open before any
     child's passive effect runs (a child that scrolls a region needs it laid out). */
  useLayoutEffect(() => {
    const frame = frameRef.current;
    openDialog(dialogRef.current, frame ? frame.querySelector('button') : null);
  }, []);

  const close = () => {
    const d = dialogRef.current;
    if (d && d.open && typeof d.close === 'function') d.close();
  };
  /* Escape is not cancelled: the browser closes the dialog and the close event below does the rest. */
  const onDialogClose = () => {
    if (done.current) return;
    done.current = true;
    if (onClose) onClose();
    const doc = globalThis.document;
    if (doc && openerId) setTimeout(() => doc.getElementById(openerId)?.focus(), 0);
  };
  /* A tap on the dimmed area itself, never one that lands inside the frame. */
  const onScrim = (e) => {
    if (e.target === e.currentTarget) close();
  };

  return (
    <dialog ref={dialogRef} data-sheet={name} data-variant={shape} aria-labelledby={titleId} onClose={onDialogClose} style={DIALOG_RESET}>
      <div data-scrim="" onClick={onScrim} style={SCRIM[shape]}>
        <div ref={frameRef} data-frame="" style={FRAME[shape]}>
          <div aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: -1, opacity: 0.04, background: HATCH, pointerEvents: 'none' }} />
          <h2 id={titleId} style={TITLE}>{title}</h2>
          <div data-sheet-body="" style={BODY}>{children}</div>
          <div style={FOOTER}>
            <button type="button" onClick={close} style={CLOSE}>{closeLabel}</button>
          </div>
        </div>
      </div>
      {extra}
    </dialog>
  );
}
