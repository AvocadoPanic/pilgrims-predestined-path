import { Fragment, useState, useEffect, useRef } from 'react';
import { QUESTIONS, POOL, CITES, citeLabel } from './content/questions.js';
import { SPACE_TEXT, QUESTION_UI, QUIZ_UI, WAYSIDE } from './content/copy.js';
import { u } from './ui/tokens.js';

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
const CORRECT_TINT = 'rgba(218,165,32,0.08)';
const OPTION_BUTTON = { ...SECONDARY_BUTTON, width: '100%', minHeight: '56px', padding: '16px', textAlign: 'left', display: 'flex', gap: '16px', alignItems: 'flex-start' };
const LETTER_CHIP = { flex: '0 0 auto', width: '32px', height: '32px', boxSizing: 'border-box', borderRadius: '50%', border: '1px solid ' + MUTED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: SIZE_LABEL, lineHeight: 1, fontWeight: 700, color: TEXT };
const PASS_BUTTON = { ...SECONDARY_BUTTON, width: '100%', minHeight: '48px' };
const SCRIM = { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', boxSizing: 'border-box', background: SCRIM_BG };

/* Two shells for the same card (D-05, D-09). On a phone the card is a bottom sheet: the scrim puts it on the bottom
   edge with no padding, it spans the width, and its height stops short of the top so a strip of the dimmed board
   stays in sight. Elsewhere it is the centered overlay. */
const SHEET_SCRIM = { ...SCRIM, alignItems: 'flex-end', padding: 0 };
const SHEET_MAX_HEIGHT = 'min(85dvh, calc(100dvh - env(safe-area-inset-top) - ' + u(108) + '))';
const SHEET_FRAME = { width: '100%', maxHeight: SHEET_MAX_HEIGHT, borderTop: CARD_BORDER, borderLeft: CARD_BORDER, borderRight: CARD_BORDER, borderBottom: 'none', borderRadius: u(12) + ' ' + u(12) + ' 0 0' };
const OVERLAY_FRAME = { width: CARD_WIDTH, maxHeight: CARD_MAX_HEIGHT, border: CARD_BORDER, borderRadius: '12px' };
const SHEET_FOOTER_BOTTOM = 'max(' + u(16) + ', env(safe-area-inset-bottom))';

/* ═══════════════════ HELPERS ═══════════════════ */

// The text record for a space index (name, optional icon), or null.
function spaceText(at) {
  return SPACE_TEXT.named[at] || SPACE_TEXT.dot[at] || SPACE_TEXT.shortcut[at] || SPACE_TEXT.landmark[at] || null;
}

// True when the card has a quiz of exactly three options, each with some text.
export function quizReady(card) {
  const o = card && card.quiz && card.quiz.options;
  return Array.isArray(o) && o.length === 3 && o.every((x) => x !== null && typeof x === 'object' && typeof x.text === 'string' && x.text.length > 0);
}

// The quiz views apply only to a first-landing card with a valid three-option quiz and a stored order that is a
// permutation of 0, 1, 2. Anything else renders the Phase 4 card, so a pilgrim is never stuck behind an overlay.
function quizActive(quiz, card, order, again) {
  return quiz === true && !again && quizReady(card) && Array.isArray(order) && order.length === 3 && [0, 1, 2].every((k) => order.includes(k));
}

// Which of the card states the view is in: the four of Phase 4, plus 'pick' while a quiz card waits for its answer.
export function cardState({ again, revealed, deeperOpen, quiz = false, result = null }) {
  if (quiz) {
    if (result === null) return 'pick';
    return deeperOpen ? 'deeper' : 'revealed';
  }
  if (!revealed) return again ? 'again' : 'first';
  return deeperOpen ? 'deeper' : 'revealed';
}

// One tap on Continue: close the card (and make any shortcut hop), pass the turn, then put focus back on the draw button.
export function continueTurn(onContinue, onNext, doc = globalThis.document) {
  onContinue();
  onNext();
  if (doc) setTimeout(() => doc.getElementById('draw-card')?.focus(), 0);
}

// Show the card, then focus the first usable target; an overflowing card body would otherwise take first focus.
export function openCard(dialog, ...targets) {
  if (!dialog || dialog.open || typeof dialog.showModal !== 'function') return;
  dialog.showModal();
  const first = targets.find((t) => t && typeof t.focus === 'function');
  if (first) first.focus();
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
// kind is 'fixed' (default) or 'pool'; a pool card swaps the space icon and name for the shared name (D-06). The quiz
// props (quiz, order, pick, result, trapped, bonus, onAnswer, resultRef) matter only when quizActive() holds for the
// record. bonus is the reducer's preview of the right-answer move; the view only chooses a note for it and computes nothing.
export function QuestionView({ at, card, again, shortcut, revealed, deeperOpen, onReveal, onToggleDeeper, onContinue, answerRef, kind = 'fixed', quiz = false, order = null, pick = null, result = null, trapped = false, bonus = null, onAnswer = () => {}, resultRef, firstRef, layout = 'overlay' }) {
  const sheet = layout === 'sheet';
  const pool = kind === 'pool';
  const sp = pool ? null : spaceText(at);
  const name = pool ? WAYSIDE.name : ((sp && sp.name) || '#' + at).replace(/\n/g, ' ');
  const quizView = quizActive(quiz, card, order, again);
  const picking = quizView && result === null;
  const answered = quizView && result !== null;
  const state = cardState({ again, revealed, deeperOpen, quiz: quizView, result });
  const titleId = 'q-title-' + at;
  const deeperId = 'q-deeper-' + at;
  const promptId = 'q-prompt-' + at;
  const verse = card && CITES[card.deeper.verse];
  // The deeper-panel toggle and the panel are shared by the Phase 4 reveal and the quiz reveal.
  const open = quizView ? answered : revealed;
  const trappedLine = quizView && trapped ? QUIZ_UI.trapped[at] : undefined;
  // The footer notes above Continue. A right answer on a quiz card gets the bonus note chosen from the preview; every
  // other reveal keeps the Phase 4 shortcut note on a shortcut card and nothing else (D-14, D-16).
  const hasBonus = answered && result === 'correct' && bonus !== null && typeof bonus === 'object';
  const bonusNotes = () => {
    if (bonus.trapped) return [QUIZ_UI.trappedCorrect];
    if (bonus.steps === 0) return shortcut ? [QUESTION_UI.shortcutNote, QUIZ_UI.noRoom] : [QUIZ_UI.noRoom];
    if (typeof bonus.hop === 'number') return [QUIZ_UI.shortcutBonus(bonus.hop, bonus.steps, bonus.to)];
    return [QUIZ_UI.bonusNote(bonus.steps, bonus.to)];
  };
  const notes = hasBonus ? bonusNotes() : shortcut ? [QUESTION_UI.shortcutNote] : [];
  const bonusHook = answered && result === 'correct' ? (hasBonus && !bonus.trapped && bonus.steps > 0 ? String(bonus.steps) : 'none') : undefined;

  const pickBody = () => (
    <>
      {trappedLine ? <p style={{ ...BODY_TEXT, marginTop: '16px' }}>{trappedLine}</p> : null}
      <p id={promptId} style={{ ...LABEL_TEXT, marginTop: trappedLine ? '16px' : '24px' }}>
        {QUIZ_UI.prompt}
      </p>
      <div role="group" aria-labelledby={promptId} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {order.map((src, i) => (
          <button key={i} ref={i === 0 ? firstRef : undefined} type="button" onClick={() => onAnswer(i)} style={OPTION_BUTTON}>
            <span style={LETTER_CHIP}>{QUIZ_UI.letters[i]}</span>
            <span style={{ ...WRAP, minWidth: 0, flex: '1 1 auto' }}>{card.quiz.options[src].text}</span>
          </button>
        ))}
      </div>
    </>
  );

  const revealBody = () => (
    <>
      <p ref={resultRef} tabIndex={-1} style={{ ...BODY_TEXT, marginTop: '24px', fontWeight: 700, outline: 'none' }}>
        {QUIZ_UI.result[result]}
      </p>
      <ol style={{ listStyle: 'none', margin: '16px 0 0', padding: 0 }}>
        {order.map((src, i) => {
          const opt = card.quiz.options[src];
          const right = src === 0;
          const mine = pick === i;
          const heading = opt.kind === 'tradition' ? QUIZ_UI.notReformed : typeof opt.label === 'string' && opt.label.length > 0 ? opt.label : null;
          const tag = mine ? <span style={{ ...WRAP, fontSize: SIZE_LABEL, lineHeight: 1.4, fontWeight: 700, color: TEXT, border: '1px solid ' + MUTED, borderRadius: '4px', padding: '4px 8px' }}>{QUIZ_UI.yourPick}</span> : null;
          const status = right ? (
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <CheckIcon />
                <span style={{ ...WRAP, fontSize: SIZE_LABEL, lineHeight: 1.4, fontWeight: 700, color: ACCENT }}>{QUIZ_UI.correct}</span>
              </span>
              {tag}
            </>
          ) : (
            <>
              {tag}
              {heading ? <span style={{ ...WRAP, fontSize: SIZE_LABEL, lineHeight: 1.4, fontWeight: 700, color: TEXT }}>{heading}</span> : null}
            </>
          );
          const hasStatus = right || mine || heading !== null;
          const hasNote = !right && Array.isArray(opt.note) && opt.note.length > 0;
          return (
            <li key={i} style={{ marginTop: i === 0 ? 0 : '16px', padding: '16px', borderRadius: '8px', boxSizing: 'border-box', border: right ? '2px solid ' + ACCENT : DIVIDER, background: right ? CORRECT_TINT : 'transparent' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <span style={LETTER_CHIP}>{QUIZ_UI.letters[i]}</span>
                <span style={{ ...WRAP, minWidth: 0, flex: '1 1 auto', fontSize: SIZE_BODY, lineHeight: 1.5, color: TEXT }}>{opt.text}</span>
              </div>
              {hasStatus ? <div style={{ marginLeft: '48px', marginTop: '4px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>{status}</div> : null}
              {right ? <p style={{ ...BODY_TEXT, marginLeft: '48px', marginTop: '8px', fontStyle: 'italic' }}>{card.quip}</p> : null}
              {hasNote ? <p style={{ ...BODY_TEXT, marginLeft: '48px', marginTop: '8px' }}>{segments(opt.note)}</p> : null}
            </li>
          );
        })}
      </ol>
      <p ref={answerRef} tabIndex={-1} style={{ ...BODY_TEXT, marginTop: '24px', outline: 'none' }}>
        {card.answer}
      </p>
    </>
  );

  return (
    <div data-question-space={at} data-question-kind={pool ? 'pool' : 'fixed'} data-card-state={state} data-quiz-result={answered ? result : undefined} data-bonus={bonusHook} style={{ ...(sheet ? SHEET_FRAME : OVERLAY_FRAME), display: 'flex', flexDirection: 'column', background: SURFACE, boxShadow: '0 8px 32px rgba(0,0,0,0.6)', position: 'relative', overflow: 'hidden', fontFamily: FONT, color: TEXT, boxSizing: 'border-box' }}>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, opacity: 0.04, background: HATCH, pointerEvents: 'none' }} />
      <div style={{ position: 'relative', flex: '1 1 auto', minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {pool ? (
            <span aria-hidden="true" style={{ fontSize: SIZE_DISPLAY, lineHeight: 1, fontWeight: 400, color: ACCENT }}>
              ?
            </span>
          ) : sp && sp.icon ? (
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
            {quizView ? (
              picking ? (
                pickBody()
              ) : (
                revealBody()
              )
            ) : (
              <>
                <p style={{ ...BODY_TEXT, marginTop: '16px', fontStyle: 'italic' }}>{card.quip}</p>
                {revealed ? (
                  <p ref={answerRef} tabIndex={-1} style={{ ...BODY_TEXT, marginTop: '24px', outline: 'none' }}>
                    {card.answer}
                  </p>
                ) : (
                  <button type="button" ref={firstRef} onClick={onReveal} style={{ ...SECONDARY_BUTTON, marginTop: '24px' }}>
                    {again ? QUESTION_UI.showAnswerAgain : QUESTION_UI.showAnswer}
                  </button>
                )}
              </>
            )}
            {open ? (
              <button type="button" onClick={onToggleDeeper} aria-expanded={deeperOpen ? 'true' : 'false'} aria-controls={deeperId} style={{ ...SECONDARY_BUTTON, marginTop: '16px' }}>
                {deeperOpen ? QUESTION_UI.showLess : QUESTION_UI.goDeeper}
              </button>
            ) : null}
            {open && deeperOpen ? (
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
      <div style={{ position: 'relative', flex: '0 0 auto', padding: '16px 24px', ...(sheet ? { paddingBottom: SHEET_FOOTER_BOTTOM } : {}), borderTop: DIVIDER, background: FOOTER_BG }}>
        {picking ? (
          <button type="button" onClick={() => onAnswer('pass')} style={PASS_BUTTON}>
            {QUIZ_UI.pass}
          </button>
        ) : (
          <>
            {notes.map((note, i) => (
              <p key={i} style={{ ...LABEL_TEXT, marginBottom: '8px' }}>
                {note}
              </p>
            ))}
            <button type="button" onClick={onContinue} style={CONTINUE_BUTTON}>
              {QUESTION_UI.continue}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// The 16px check that marks the right option together with the correct-answer words; decorative, so aria-hidden.
function CheckIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={ACCENT} strokeWidth="2" style={{ flex: '0 0 auto' }}>
      <polyline points="3,8.5 6.5,12 13,4.5" />
    </svg>
  );
}

/* ═══════════════════ SHELL ═══════════════════ */

// Owns the reveal and deeper-panel state (never the reducer's) and the native modal dialog. The caller keys it by
// turn and space, so a new card always opens in its first state. The quiz pick and result live in the reducer's question
// record (ANSWER), never here: the view reads them from props, so a re-render shows the same card.
// layout is 'sheet' on a phone and 'overlay' everywhere else. extra is rendered last inside the dialog, after the
// scrim, so a control the caller owns stays reachable while the card is open.
export default function QuestionCard({ question, onContinue, onNext, onAnswer = () => {}, layout = 'overlay', extra = null }) {
  const shell = layout === 'sheet' ? 'sheet' : 'overlay';
  const [revealed, setRevealed] = useState(false);
  const [deeperOpen, setDeeperOpen] = useState(false);
  const dialogRef = useRef(null);
  const answerRef = useRef(null);
  const resultRef = useRef(null);
  const firstRef = useRef(null);
  const mounted = useRef(false);
  const sent = useRef(false);
  const pool = question.kind === 'pool';
  const card = pool ? POOL[question.pid] : QUESTIONS[question.at];
  const result = question.result ?? null;
  const quizOn = quizActive(question.quiz, card, question.order, question.again);
  const state = cardState({ again: question.again, revealed, deeperOpen, quiz: quizOn, result });
  const bonus = question.bonus ?? null;
  const bonusSteps = bonus && !bonus.trapped && bonus.steps > 0 ? String(bonus.steps) : 'none';
  const dialogBonus = quizOn && result === 'correct' ? bonusSteps : undefined;

  useEffect(() => {
    mounted.current = true;
    openCard(dialogRef.current, firstRef.current, resultRef.current, answerRef.current);
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (revealed && answerRef.current) answerRef.current.focus();
  }, [revealed]);

  // After a pick the option buttons are gone, so focus moves to the result line.
  useEffect(() => {
    if (result !== null && resultRef.current) resultRef.current.focus();
  }, [result]);

  // Escape and a forced close must not hide the card without Continue, or the game would wait for nothing.
  const onCancel = (e) => e.preventDefault();
  const onClose = () => {
    if (mounted.current) openCard(dialogRef.current, firstRef.current, resultRef.current, answerRef.current);
  };
  // The turn passes exactly once, however many taps arrive.
  const settle = () => {
    if (sent.current) return;
    sent.current = true;
    continueTurn(onContinue, onNext);
  };

  return (
    <dialog ref={dialogRef} aria-labelledby={'q-title-' + question.at} data-question-space={question.at} data-question-kind={pool ? 'pool' : 'fixed'} data-card-state={state} data-quiz-result={quizOn && result !== null ? result : undefined} data-bonus={dialogBonus} data-shell={shell} onCancel={onCancel} onClose={onClose} style={DIALOG_RESET}>
      <div style={shell === 'sheet' ? SHEET_SCRIM : SCRIM}>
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
          kind={pool ? 'pool' : 'fixed'}
          quiz={question.quiz === true}
          order={question.order ?? null}
          pick={question.pick ?? null}
          result={result}
          trapped={question.trapped === true}
          bonus={bonus}
          onAnswer={onAnswer}
          resultRef={resultRef}
          firstRef={firstRef}
          layout={shell}
        />
      </div>
      {extra}
    </dialog>
  );
}
