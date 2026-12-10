import { useLayoutEffect, useRef } from 'react';
import { PLAY } from '../content/copy.js';
import { FONT, FONT_DISPLAY, SIZE, u, RADIUS, TEXT } from '../ui/tokens.js';
import { openDialog } from '../ui/dialog.js';
import { createPaintedTapGuard } from '../ui/turnView.js';

/* ═══════════════════ HANDOFF ═══════════════════ */
/* The pass-the-device screen (UI-SPEC "Handoff", D-11 to D-13): at the start of every turn on a phone or in wide
   compact density, a native dialog filled with the next pilgrim's field color covers the board until that pilgrim
   takes the phone. One button covers the whole dialog. A tap, Enter or Space on it closes the handoff and puts focus
   on the deck; it never draws. Escape does nothing, and taps are ignored until 400ms after the first frame painted
   with the handoff on screen (MOTION.tapGuard; user decision 2A, 2026-12-07), so the tap that ended the last turn
   cannot dismiss it and the next pilgrim sees it for the whole 400ms.
   player is a view-model player ({ id, name, color, ink, field }). recap is the last journal line of the turn just
   played that is not a system line, or null before the first turn (then no recap block is rendered). onDismiss is
   called once. extra, when given, is rendered after the button as its sibling (06-26 passes the Sound button), so a
   tap on it never dismisses the handoff.
   Only TEXT and the token ink appear on the field (contrast pairs text-on-pilgrim-N-field and pilgrim-N-ink-on-fill).
   Plan 06.1-07 (D-07): the heading line and the disc numeral are set in Cinzel 700, and a 1px inner frame inset 16u (a
   decoration with no text, aria-hidden, never hit by a tap) sits in the dialog before the button.
   The test harness never calls this component, so it may use any hook. */

const DIALOG_RESET = { position: 'fixed', inset: 0, width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none', margin: 0, padding: 0, border: 'none', color: TEXT, overflow: 'hidden', fontFamily: FONT };
const SURFACE_BUTTON = {
  display: 'block', width: '100%', height: '100%', boxSizing: 'border-box', margin: 0,
  padding: `max(${u(24)}, env(safe-area-inset-top)) ${u(24)} max(${u(8)}, env(safe-area-inset-bottom))`,
  background: 'transparent', border: 'none', borderRadius: 0, color: TEXT, fontFamily: FONT, textAlign: 'center',
  cursor: 'pointer', overflowX: 'hidden', overflowY: 'auto', overscrollBehavior: 'contain', whiteSpace: 'normal', overflowWrap: 'break-word',
};
/* The column inside the button: at least the button's height, so short content sits in the middle and tall content
   grows the column and the button scrolls. */
const COLUMN = { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100%', boxSizing: 'border-box' };
const BLOCK = { display: 'block', maxWidth: '100%', overflowWrap: 'break-word' };
const LABEL = { ...BLOCK, fontSize: SIZE.label, fontWeight: 400, lineHeight: 1.4, color: TEXT };
const BODY = { ...BLOCK, fontSize: SIZE.body, fontWeight: 400, lineHeight: 1.5, color: TEXT };
const HEADING = { ...BLOCK, fontFamily: FONT_DISPLAY, fontSize: SIZE.display, fontWeight: 700, lineHeight: 1.2, color: TEXT, marginTop: u(32) };
const FRAME = { position: 'absolute', inset: u(16), border: '1px solid rgba(243,235,221,0.25)', pointerEvents: 'none' };
const HINT = { ...BODY, boxSizing: 'border-box', marginTop: u(16), padding: `${u(8)} ${u(24)}`, border: `1px solid ${TEXT}`, borderRadius: RADIUS.full };

export default function Handoff({ player, recap, onDismiss, extra = null }) {
  const dialogRef = useRef(null);
  const buttonRef = useRef(null);
  const guard = useRef(null);
  const mounted = useRef(false);
  const sent = useRef(false);
  const ids = `handoff-${player.id}`;

  /* Open as a modal with focus on the surface button before the first paint. The tap guard is made here but its 400ms
     start at the first painted frame (two nested animation frames later); until then every tap is refused. */
  useLayoutEffect(() => {
    mounted.current = true;
    const win = globalThis;
    const raf = typeof win.requestAnimationFrame === 'function' ? (cb) => win.requestAnimationFrame(cb) : null;
    const cancel = typeof win.cancelAnimationFrame === 'function' ? (id) => win.cancelAnimationFrame(id) : null;
    const g = createPaintedTapGuard({ now: () => win.performance.now(), raf, cancel });
    guard.current = g;
    openDialog(dialogRef.current, buttonRef.current);
    return () => {
      mounted.current = false;
      g.stop();
    };
  }, []);

  /* Escape and a forced close must not hide the handoff, or the next pilgrim could draw with the board unseen. */
  const onCancel = (e) => e.preventDefault();
  const onClose = () => {
    if (mounted.current && !sent.current) openDialog(dialogRef.current, buttonRef.current);
  };
  /* A click covers a tap, Enter and Space. The first accepted one dismisses; focus then goes to the deck. */
  const onClick = () => {
    if (sent.current || !guard.current || !guard.current.accepts()) return;
    sent.current = true;
    onDismiss();
    const doc = globalThis.document;
    if (doc) setTimeout(() => doc.getElementById('draw-card')?.focus(), 0);
  };

  return (
    <dialog ref={dialogRef} data-handoff={player.id} aria-labelledby={`${ids}-heading`} onCancel={onCancel} onClose={onClose} style={{ ...DIALOG_RESET, background: player.field }}>
      <div aria-hidden="true" data-handoff-frame="" style={FRAME} />
      <button ref={buttonRef} type="button" onClick={onClick} aria-labelledby={`${ids}-heading ${ids}-hint`} aria-describedby={recap ? `${ids}-recap` : undefined} style={SURFACE_BUTTON}>
        <span style={COLUMN}>
          {recap && (
            <span id={`${ids}-recap`} data-recap="" style={{ ...BLOCK, marginBottom: u(64) }}>
              <span style={LABEL}>{PLAY.lastTurn}</span>
              <span style={BODY}>{recap}</span>
            </span>
          )}
          <span data-disc="" aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto', width: u(96), height: u(96), borderRadius: '50%', background: player.color, boxShadow: `0 0 0 ${u(4)} #ffffff`, color: player.ink, fontFamily: FONT_DISPLAY, fontSize: SIZE.display, fontWeight: 700, lineHeight: 1 }}>{player.id + 1}</span>
          <span id={`${ids}-heading`} style={HEADING}>{PLAY.passTo(player.name)}</span>
          <span id={`${ids}-hint`} style={HINT}>{PLAY.handoffHint}</span>
        </span>
      </button>
      {extra}
    </dialog>
  );
}
