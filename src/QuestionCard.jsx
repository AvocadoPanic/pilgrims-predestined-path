import { Fragment, useState, useEffect, useRef } from 'react';
import { QUESTIONS, CITES, citeLabel } from './content/questions.js';
import { SPACE_TEXT, QUESTION_UI } from './content/copy.js';

/* The question card (Phase 4, D-01 to D-04). Self-contained: it takes its render model by props, owns its colors
   and sizes, and imports nothing from the game engine, so a later phase can swap the outer shell (dialog, scrim,
   card frame) without touching the content or the four card states. */

/* ═══════════════════ LOOK ═══════════════════ */
const FONT = "'EB Garamond',Georgia,serif";
const SURFACE = '#1a0e16';
const FOOTER_BG = '#140a10';
const TEXT = '#f0e6d3';
const MUTED = '#9a8a7a';
const ACCENT = '#daa520';
const SCRIM_BG = 'rgba(10,6,8,0.72)';
const DIVIDER = '1px solid rgba(240,230,211,0.15)';
const CARD_BORDER = '2px solid rgba(218,165,32,0.5)';
const HATCH = 'repeating-linear-gradient(45deg,transparent,transparent 8px,rgba(218,165,32,0.3) 8px,rgba(218,165,32,0.3) 9px)';
const SIZE_BODY = '18px';
const SIZE_LABEL = '14px';
const SIZE_HEADING = '24px';
const SIZE_DISPLAY = '32px';
const CARD_WIDTH = 'min(560px, calc(100vw - 32px))';
const CARD_MAX_HEIGHT = 'calc(100dvh - 32px)';

const WRAP = { overflowWrap: 'break-word' };
const BODY_TEXT = { ...WRAP, fontSize: SIZE_BODY, lineHeight: 1.5, color: TEXT, fontWeight: 400, margin: 0 };
const LABEL_TEXT = { ...WRAP, fontSize: SIZE_LABEL, lineHeight: 1.4, color: MUTED, fontWeight: 400, margin: 0 };
const SECONDARY_BUTTON = { ...WRAP, minHeight: '44px', padding: '8px 16px', background: 'transparent', border: '1px solid ' + MUTED, borderRadius: '8px', color: TEXT, fontFamily: FONT, fontSize: SIZE_BODY, lineHeight: 1.5, cursor: 'pointer', textAlign: 'center' };
const CONTINUE_BUTTON = { ...WRAP, width: '100%', minHeight: '48px', padding: '8px 16px', background: 'linear-gradient(135deg,#daa520,#c49520)', border: 'none', borderRadius: '8px', color: '#1a0a0a', fontFamily: FONT, fontSize: SIZE_BODY, fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', cursor: 'pointer' };
const DIALOG_RESET = { position: 'fixed', inset: 0, width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none', margin: 0, padding: 0, border: 'none', background: 'transparent', color: 'inherit', overflow: 'hidden', fontFamily: FONT };
const SCRIM = { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', boxSizing: 'border-box', background: SCRIM_BG };

/* ═══════════════════ HELPERS ═══════════════════ */

// The text record for a space index (name, optional icon), or null.
function spaceText(at) {
  return SPACE_TEXT.named[at] || SPACE_TEXT.dot[at] || SPACE_TEXT.shortcut[at] || SPACE_TEXT.landmark[at] || null;
}

// Which of the four card states the view is in.
export function cardState({ again, revealed, deeperOpen }) {
  if (!revealed) return again ? 'again' : 'first';
  return deeperOpen ? 'deeper' : 'revealed';
}

// One tap on Continue: close the card (and make any shortcut hop), pass the turn, then put focus back on the draw button.
export function continueTurn(onContinue, onNext, doc = globalThis.document) {
  onContinue();
  onNext();
  if (doc) setTimeout(() => doc.getElementById('draw-card')?.focus(), 0);
}

// A Segment is a string, { cite } or { quote }. Called as a function so the runs stay plain children.
// Citation text is built from the record, never typed on the card; nothing is inserted between segments.
function segments(list) {
  return list.map((seg, i) => {
    if (typeof seg === 'string') return <Fragment key={i}>{seg}</Fragment>;
    const id = seg.quote !== undefined ? seg.quote : seg.cite;
    const rec = CITES[id];
    if (!rec) return null;
    const label = citeLabel(id);
    const cite = label ? <span style={{ fontSize: SIZE_LABEL, color: MUTED }}>{'(' + label + ')'}</span> : null;
    if (seg.quote !== undefined) {
      if (!rec.quote) return cite ? <Fragment key={i}>{cite}</Fragment> : null;
      return (
        <Fragment key={i}>
          {'"' + rec.quote + '"'}
          {cite ? ' ' : null}
          {cite}
        </Fragment>
      );
    }
    return cite ? <Fragment key={i}>{cite}</Fragment> : null;
  });
}

function paragraphs(list) {
  return list.map((para, i) => (
    <p key={i} style={{ ...BODY_TEXT, marginTop: i === 0 ? 0 : '16px' }}>
      {segments(para)}
    </p>
  ));
}

/* ═══════════════════ VIEW ═══════════════════ */

// Pure: every state renders from props alone. The default export below owns the state and the dialog.
export function QuestionView({ at, card, again, shortcut, revealed, deeperOpen, onReveal, onToggleDeeper, onContinue, answerRef }) {
  const sp = spaceText(at);
  const name = ((sp && sp.name) || '#' + at).replace(/\n/g, ' ');
  const state = cardState({ again, revealed, deeperOpen });
  const titleId = 'q-title-' + at;
  const deeperId = 'q-deeper-' + at;
  const verse = card && CITES[card.deeper.verse];

  return (
    <div data-question-space={at} data-card-state={state} style={{ width: CARD_WIDTH, maxHeight: CARD_MAX_HEIGHT, display: 'flex', flexDirection: 'column', background: SURFACE, border: CARD_BORDER, borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.6)', position: 'relative', overflow: 'hidden', fontFamily: FONT, color: TEXT, boxSizing: 'border-box' }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, opacity: 0.04, background: HATCH, pointerEvents: 'none' }} />
      <div style={{ position: 'relative', flex: '1 1 auto', minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {sp && sp.icon ? (
            <span aria-hidden="true" style={{ fontSize: SIZE_DISPLAY, lineHeight: 1 }}>
              {sp.icon}
            </span>
          ) : null}
          <h2 id={titleId} style={{ ...WRAP, margin: 0, fontSize: SIZE_LABEL, lineHeight: 1.4, fontWeight: 700, color: ACCENT, textTransform: 'uppercase', letterSpacing: '2px' }}>
            {name}
          </h2>
        </div>
        {card ? (
          <>
            <p style={{ ...LABEL_TEXT, marginTop: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>{QUESTION_UI.frame}</p>
            {again ? null : <h3 style={{ ...WRAP, margin: '16px 0 0', fontSize: SIZE_HEADING, lineHeight: 1.2, fontWeight: 700, color: TEXT }}>{card.question}</h3>}
            <p style={{ ...BODY_TEXT, marginTop: '16px', fontStyle: 'italic' }}>{card.quip}</p>
            {revealed ? (
              <p ref={answerRef} tabIndex={-1} style={{ ...BODY_TEXT, marginTop: '24px', outline: 'none' }}>
                {card.answer}
              </p>
            ) : (
              <button type="button" onClick={onReveal} style={{ ...SECONDARY_BUTTON, marginTop: '24px' }}>
                {again ? QUESTION_UI.showAnswerAgain : QUESTION_UI.showAnswer}
              </button>
            )}
            {revealed ? (
              <button type="button" onClick={onToggleDeeper} aria-expanded={deeperOpen ? 'true' : 'false'} aria-controls={deeperId} style={{ ...SECONDARY_BUTTON, marginTop: '16px' }}>
                {deeperOpen ? QUESTION_UI.showLess : QUESTION_UI.goDeeper}
              </button>
            ) : null}
            {revealed && deeperOpen ? (
              <div id={deeperId} style={{ marginTop: '16px', paddingTop: '16px', borderTop: DIVIDER }}>
                {paragraphs(card.deeper.body)}
                {card.compare ? (
                  <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: DIVIDER }}>
                    <p style={{ ...LABEL_TEXT, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>{QUESTION_UI.tradition[card.compare.tradition]}</p>
                    {paragraphs(card.compare.body)}
                  </div>
                ) : null}
                {verse ? (
                  <div style={{ marginTop: '16px', borderLeft: '4px solid ' + ACCENT, paddingLeft: '16px' }}>
                    <p style={BODY_TEXT}>{verse.quote}</p>
                    <p style={{ ...LABEL_TEXT, marginTop: '4px' }}>{citeLabel(card.deeper.verse)}</p>
                  </div>
                ) : null}
                <p style={{ ...LABEL_TEXT, marginTop: '24px' }}>{QUESTION_UI.talkItOver}</p>
                <p style={{ ...BODY_TEXT, marginTop: '4px' }}>{card.deeper.discuss}</p>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      <div style={{ position: 'relative', flex: '0 0 auto', padding: '16px 24px', borderTop: DIVIDER, background: FOOTER_BG }}>
        {shortcut ? <p style={{ ...LABEL_TEXT, marginBottom: '8px' }}>{QUESTION_UI.shortcutNote}</p> : null}
        <button type="button" onClick={onContinue} style={CONTINUE_BUTTON}>
          {QUESTION_UI.continue}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════ SHELL ═══════════════════ */

// Owns the reveal and deeper-panel state (never the reducer's) and the native modal dialog. The caller keys it by
// turn and space, so a new card always opens in its first state.
export default function QuestionCard({ question, onContinue, onNext }) {
  const [revealed, setRevealed] = useState(false);
  const [deeperOpen, setDeeperOpen] = useState(false);
  const dialogRef = useRef(null);
  const answerRef = useRef(null);
  const mounted = useRef(false);
  const sent = useRef(false);
  const card = QUESTIONS[question.at];
  const state = cardState({ again: question.again, revealed, deeperOpen });

  useEffect(() => {
    mounted.current = true;
    const d = dialogRef.current;
    if (d && !d.open && typeof d.showModal === 'function') d.showModal();
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (revealed && answerRef.current) answerRef.current.focus();
  }, [revealed]);

  // Escape and a forced close must not hide the card without Continue, or the game would wait for nothing.
  const onCancel = (e) => e.preventDefault();
  const onClose = () => {
    const d = dialogRef.current;
    if (mounted.current && d && !d.open && typeof d.showModal === 'function') d.showModal();
  };
  // The turn passes exactly once, however many taps arrive.
  const settle = () => {
    if (sent.current) return;
    sent.current = true;
    continueTurn(onContinue, onNext);
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={'q-title-' + question.at} data-question-space={question.at} data-card-state={state} onCancel={onCancel} onClose={onClose} style={DIALOG_RESET}>
      <div style={SCRIM}>
        <QuestionView
          at={question.at}
          card={card}
          again={question.again}
          shortcut={typeof question.to === 'number'}
          revealed={revealed}
          deeperOpen={deeperOpen}
          onReveal={() => setRevealed(true)}
          onToggleDeeper={() => setDeeperOpen((v) => !v)}
          onContinue={settle}
          answerRef={answerRef}
        />
      </div>
    </dialog>
  );
}
