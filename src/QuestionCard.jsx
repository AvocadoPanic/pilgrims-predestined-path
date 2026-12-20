import { Fragment, useState, useEffect, useRef } from 'react';
import { QUESTIONS, POOL, CITES, citeLabel } from './content/questions.js';
import { SPACE_TEXT, QUESTION_UI, QUIZ_UI, WAYSIDE, BIBLE, DIFFERENCES } from './content/copy.js';
import { DEFAULT_TRANSLATION, TRANSLATIONS, NET_LINK, READER_HOSTS, isTranslation, verseText, readLink } from './content/translations.js';
import { tagOf } from './content/tags.js';
import TagChip from './layout/TagChip.jsx';
import NeedsInternet from './layout/NeedsInternet.jsx';
import { FONT, FONT_DISPLAY, SIZE, u, RADIUS, CARD, SURFACE_LOW, TEXT, TEXT_MUTED, ACCENT, CTA_INK, SCRIM_BG, GOLD_FILL, ELEV_2, EDGE_GOLD, EDGE_LIGHT, CHX, DIVIDER as DIVIDER_COLOR, ROW_TINT, RIGHT_ROW_TINT, RIGHT_ROW_BORDER, PICKED_ROW_TINT, PICKED_BORDER } from './ui/tokens.js';

/* The question card (Phase 4, D-01 to D-04). Self-contained: it takes its render model by props, reads its colors
   and sizes from the tokens module, and imports nothing from the game engine, so a later phase can swap the outer
   shell (dialog, scrim, card frame) without touching the content or the four card states. */

/* ═══════════════════ LOOK ═══════════════════ */
/* Every size is on the scale (Phase 6): type in text units, spacing and control sizes in layout units, so the card
   grows with the room and with Large text. Border widths stay 1px and 2px. */
const FOOTER_BG = SURFACE_LOW;
const MUTED = TEXT_MUTED;
const DIVIDER = '1px solid ' + DIVIDER_COLOR;
const CARD_BORDER = '1px solid ' + EDGE_GOLD;
const SIZE_BODY = SIZE.body;
const SIZE_LABEL = SIZE.label;
const SIZE_HEADING = SIZE.heading;
const SIZE_DISPLAY = SIZE.display;
const CARD_WIDTH = 'min(' + u(640) + ', calc(100vw - ' + u(64) + '))';
// The centered overlay keeps 16u from the window's left, right and bottom edges and 60u from its top, so the
// dialog's Sound button (8u from the top, 44u tall, then an 8u gap) never covers the card (user decision 1A,
// 2026-12-07; the centered sheets in src/layout/Sheet.jsx use the same numbers).
const CARD_MAX_HEIGHT = 'calc(100dvh - ' + u(76) + ')';
const PAD_BUTTON = u(8) + ' ' + u(16);

const WRAP = { overflowWrap: 'break-word' };
const BODY_TEXT = { ...WRAP, fontSize: SIZE_BODY, lineHeight: 1.5, color: TEXT, fontWeight: 400, margin: 0 };
const LABEL_TEXT = { ...WRAP, fontSize: SIZE_LABEL, lineHeight: 1.4, color: MUTED, fontWeight: 400, margin: 0 };
const SECONDARY_BUTTON = { ...WRAP, minHeight: u(44), padding: PAD_BUTTON, background: 'transparent', border: '1px solid ' + MUTED, borderRadius: u(8), color: TEXT, fontFamily: FONT, fontSize: SIZE_BODY, lineHeight: 1.5, cursor: 'pointer', textAlign: 'center' };
const CONTINUE_BUTTON = { ...WRAP, width: '100%', minHeight: u(48), padding: PAD_BUTTON, background: GOLD_FILL, border: 'none', borderRadius: u(8), color: CTA_INK, fontFamily: FONT, fontSize: SIZE_BODY, fontWeight: 700, letterSpacing: u(2), textTransform: 'uppercase', cursor: 'pointer' };
const DIALOG_RESET = { position: 'fixed', inset: 0, width: '100%', height: '100%', maxWidth: 'none', maxHeight: 'none', margin: 0, padding: 0, border: 'none', background: 'transparent', color: 'inherit', overflow: 'hidden', fontFamily: FONT };
// An option row (plan 06.1-07, D-07): a faint fill, a 1px EDGE_GOLD border and 12u corners. The hover and press rule in
// app.css keys on data-option-row and turns the border ACCENT and the fill gold, never the text.
const OPTION_BUTTON = { ...SECONDARY_BUTTON, width: '100%', minHeight: u(56), padding: u(16), textAlign: 'left', display: 'flex', gap: u(16), alignItems: 'flex-start', background: ROW_TINT, border: '1px solid ' + EDGE_GOLD, borderRadius: RADIUS.card };
const LETTER_CHIP = { flex: '0 0 auto', width: u(32), height: u(32), boxSizing: 'border-box', borderRadius: '50%', border: '1px solid ' + ACCENT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT_DISPLAY, fontSize: SIZE_LABEL, lineHeight: 1, fontWeight: 700, color: TEXT };
const PASS_BUTTON = { ...SECONDARY_BUTTON, width: '100%', minHeight: u(48) };
// The NET label is a link (BIB-04): TEXT, underlined (offset 2px, thickness 1px, as plain numbers so React adds the unit),
// and the size and weight of the line it sits in (an anchor sets neither, so it keeps them).
const LABEL_LINK = { color: TEXT, textDecoration: 'underline', textUnderlineOffset: 2, textDecorationThickness: 1 };
// The read link on its own row under the verse label: Label size, the 44u row (WCAG 2.5.8), centered text.
const READ_ROW = { ...LABEL_LINK, display: 'inline-flex', alignItems: 'center', minHeight: u(44), fontSize: SIZE_LABEL, lineHeight: 1.4, overflowWrap: 'break-word' };
// The inline form after a quoted verse is a text link: Label size and no row height (the WCAG 2.5.8 inline exception).
const READ_INLINE = { ...LABEL_LINK, fontSize: SIZE_LABEL };
const SCRIM = { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: u(60) + ' ' + u(16) + ' ' + u(16), boxSizing: 'border-box', background: SCRIM_BG };

/* Two shells for the same card (D-05, D-09). On a phone the card is a bottom sheet: the scrim puts it on the bottom
   edge with no padding, it spans the width, and its height stops short of the top so a strip of the dimmed board
   stays in sight. Elsewhere it is the centered overlay. */
const SHEET_SCRIM = { ...SCRIM, alignItems: 'flex-end', padding: 0 };
const SHEET_MAX_HEIGHT = 'min(85dvh, calc(100dvh - env(safe-area-inset-top) - ' + u(108) + '))';
const SHEET_FRAME = { width: '100%', maxHeight: SHEET_MAX_HEIGHT, borderTop: CARD_BORDER, borderLeft: CARD_BORDER, borderRight: CARD_BORDER, borderBottom: 'none', borderRadius: RADIUS.panel + ' ' + RADIUS.panel + ' 0 0' };
const OVERLAY_FRAME = { width: CARD_WIDTH, maxHeight: CARD_MAX_HEIGHT, border: CARD_BORDER, borderRadius: RADIUS.panel };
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

// The translation abbreviation in parentheses, for example "(KJV)". For the NET it is the link to netbible.org that its
// terms ask for (BIB-04); target _blank always carries noopener noreferrer, and the href is the registry constant.
function abbrLabel(translation) {
  const text = '(' + TRANSLATIONS[translation].abbr + ')';
  if (translation !== 'net') return text;
  return (
    <a href={NET_LINK} target="_blank" rel="noopener noreferrer" style={LABEL_LINK}>
      {text}
    </a>
  );
}

// The read-in-context anchor for a scripture reference in the current translation, or null when the table has no link
// for it. The href comes only from readLink (a closed table, never stored or typed text); target _blank carries
// noopener noreferrer; the accessible name holds the visible words and names the reference and the reader's host.
function readAnchor(translation, loc, style) {
  const href = readLink(translation, loc);
  if (href === null) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-read-link={translation} aria-label={BIBLE.readInContextName(loc, READER_HOSTS[translation])} style={style}>
      {BIBLE.readInContext}
    </a>
  );
}

// The offline label after the NET label link: only the NET label is an external anchor, so only it gets one (D-15).
function netLabelNote(translation, online) {
  return translation === 'net' ? <NeedsInternet online={online} /> : null;
}

// The reference a card prints for a citation record: for a scripture record (src 'bsb') just its reference, such as
// "Acts 27:22", because a bare reference quotes no translation's words and so names none; for any other record its
// full label, as before. A label that follows quoted words adds the abbreviation itself (see segments).
export function cardCiteLabel(citeId) {
  const rec = CITES[citeId];
  return rec && rec.src === 'bsb' ? rec.loc : citeLabel(citeId);
}

// A Segment is a string, { cite } or { quote }. Called as a function so the runs stay plain children.
// Citation text is built from the record, never typed on the card; nothing is inserted between segments.
// A scripture quote shows the stored words of the current translation inside straight double quotes, then the label
// "(Reference (ABBR))" and a space and the inline read link, all in a span that carries data-verse-translation; with no
// stored words it is the bare citation and carries no link. A scripture cite is the bare citation in every translation.
function segments(list, translation, online = true) {
  return list.map((seg, i) => {
    if (typeof seg === 'string') return <Fragment key={i}>{seg}</Fragment>;
    const id = seg.quote !== undefined ? seg.quote : seg.cite;
    const rec = CITES[id];
    if (!rec) return null;
    if (rec.src === 'bsb') {
      const words = seg.quote !== undefined ? verseText(translation, rec.loc) : null;
      if (words === null) {
        return (
          <span key={i} style={{ fontSize: SIZE_LABEL, color: MUTED }}>
            {'(' + rec.loc + ')'}
          </span>
        );
      }
      const inlineLink = readAnchor(translation, rec.loc, READ_INLINE);
      return (
        <span key={i} data-verse-translation={translation}>
          {'"' + words + '" '}
          <span style={{ fontSize: SIZE_LABEL, color: MUTED }}>
            {'(' + rec.loc + ' '}
            {abbrLabel(translation)}
            {')'}
          </span>
          {netLabelNote(translation, online)}
          {inlineLink ? ' ' : null}
          {inlineLink}
          {inlineLink ? <NeedsInternet online={online} /> : null}
        </span>
      );
    }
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

// The verse block in the deeper panel (D-06, BIB-02). A scripture record (src 'bsb') shows the words stored for the current
// translation and the label "{Reference} ({ABBR})". When that store has no text for the reference, the block holds
// the bare citation alone and never another translation's words under this label. Any other record keeps its own
// quote and label.
function verseBlock(rec, citeId, translation, online) {
  const frame = { marginTop: u(16), borderLeft: u(4) + ' solid ' + ACCENT, paddingLeft: u(16) };
  if (rec.src !== 'bsb') {
    return (
      <div style={frame}>
        <p style={BODY_TEXT}>{rec.quote}</p>
        <p style={{ ...LABEL_TEXT, marginTop: u(4) }}>{citeLabel(citeId)}</p>
      </div>
    );
  }
  const text = verseText(translation, rec.loc);
  if (text === null) {
    return (
      <div style={frame}>
        <p style={LABEL_TEXT}>{'(' + rec.loc + ')'}</p>
      </div>
    );
  }
  const readRow = readAnchor(translation, rec.loc, READ_ROW);
  return (
    <div data-verse-translation={translation} style={frame}>
      <p style={BODY_TEXT}>{text}</p>
      <p style={{ ...LABEL_TEXT, marginTop: u(4) }}>
        {rec.loc + ' '}
        {abbrLabel(translation)}
        {netLabelNote(translation, online)}
      </p>
      {readRow ? (
        <div>
          {readRow}
          <NeedsInternet online={online} />
        </div>
      ) : null}
    </div>
  );
}

// The scripture references a card's deeper panel cites or shows: every scripture segment of the deeper body and the
// comparison body, and the verse block. The difference notes (BIB-06) key on these, so the note follows the card's content.
function deeperRefs(card) {
  const refs = new Set();
  const add = (id) => {
    const rec = CITES[id];
    if (rec && rec.src === 'bsb') refs.add(rec.loc);
  };
  const walk = (list) => list.forEach((para) => para.forEach((seg) => seg !== null && typeof seg === 'object' && add(seg.quote !== undefined ? seg.quote : seg.cite)));
  walk(card.deeper.body);
  if (card.compare) walk(card.compare.body);
  add(card.deeper.verse);
  return refs;
}

// The "Where translations differ" block (BIB-06, D-10, D-11): fixed copy, the same in every translation, so it takes no
// translation prop. Each { net: true } marker in the phrase line is the NET label link of the verse blocks (BIB-04),
// followed by the offline label.
function differenceNotes(card) {
  const refs = deeperRefs(card);
  return DIFFERENCES.notes.filter((note) => refs.has(note.ref));
}

function DifferenceNote({ note, online }) {
  return (
    <div data-diff-note={note.ref} style={{ marginTop: u(16), paddingTop: u(16), borderTop: DIVIDER }}>
      <p style={{ ...LABEL_TEXT, fontWeight: 700, marginBottom: u(8), textTransform: 'uppercase', letterSpacing: u(1) }}>{DIFFERENCES.heading}</p>
      <p style={BODY_TEXT}>
        {DIFFERENCES.parts(note).map((piece, i) =>
          typeof piece === 'string' ? (
            <Fragment key={i}>{piece}</Fragment>
          ) : (
            <Fragment key={i}>
              {abbrLabel('net')}
              <NeedsInternet online={online} />
            </Fragment>
          ),
        )}
      </p>
      <p style={{ ...BODY_TEXT, marginTop: u(8), color: MUTED }}>{note.why}</p>
    </div>
  );
}

function paragraphs(list, translation, online = true) {
  return list.map((para, i) => (
    <p key={i} style={{ ...BODY_TEXT, marginTop: i === 0 ? 0 : u(16) }}>
      {segments(para, translation, online)}
    </p>
  ));
}

/* ═══════════════════ VIEW ═══════════════════ */

// Pure: every state renders from props alone. The default export below owns the state and the dialog.
// kind is 'fixed' (default) or 'pool'; a pool card swaps the space icon and name for the shared name (D-06). The quiz
// props (quiz, order, pick, result, trapped, bonus, onAnswer, resultRef) matter only when quizActive() holds for the
// record. bonus is the reducer's preview of the right-answer move; the view only chooses a note for it and computes nothing.
export function QuestionView({ at, card, again, shortcut, revealed, deeperOpen, onReveal, onToggleDeeper, onContinue, answerRef, kind = 'fixed', quiz = false, order = null, pick = null, result = null, trapped = false, bonus = null, onAnswer = () => {}, resultRef, firstRef, layout = 'overlay', spaceColor = null, translation: translationProp = DEFAULT_TRANSLATION, online = true }) {
  const sheet = layout === 'sheet';
  // The words on the card come from the store of this translation; an id that is not one of the three reads as the default.
  const translation = isTranslation(translationProp) ? translationProp : DEFAULT_TRANSLATION;
  // The 3px top bar takes the space's color from CHX; a card shown without a known color draws no bar.
  const barColor = typeof spaceColor === 'string' && Object.hasOwn(CHX, spaceColor) ? CHX[spaceColor] : null;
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
      {trappedLine ? <p style={{ ...BODY_TEXT, marginTop: u(16) }}>{trappedLine}</p> : null}
      <p id={promptId} style={{ ...LABEL_TEXT, marginTop: trappedLine ? u(16) : u(24) }}>
        {QUIZ_UI.prompt}
      </p>
      <div role="group" aria-labelledby={promptId} style={{ marginTop: u(16), display: 'flex', flexDirection: 'column', gap: u(8) }}>
        {order.map((src, i) => (
          <button key={i} ref={i === 0 ? firstRef : undefined} type="button" data-option-row="" onClick={() => onAnswer(i)} style={OPTION_BUTTON}>
            <span style={LETTER_CHIP}>{QUIZ_UI.letters[i]}</span>
            <span style={{ ...WRAP, minWidth: 0, flex: '1 1 auto' }}>{card.quiz.options[src].text}</span>
          </button>
        ))}
      </div>
    </>
  );

  const revealBody = () => (
    <>
      <p ref={resultRef} tabIndex={-1} style={{ ...BODY_TEXT, marginTop: u(24), fontWeight: 700, outline: 'none' }}>
        {QUIZ_UI.result[result]}
      </p>
      <ol style={{ listStyle: 'none', margin: u(16) + ' 0 0', padding: 0 }}>
        {order.map((src, i) => {
          const opt = card.quiz.options[src];
          const right = src === 0;
          const mine = pick === i;
          // The tag decides the chip, the name line and the citation (D-15). A tag that needs a source reads Named only
          // when the record carries one; anything less is a common error, and nothing here names a tradition's view as a heresy.
          const tag = tagOf(opt);
          const name = tag === 'heresy' || tag === 'error' ? opt.name : tag === 'common' ? (typeof opt.label === 'string' && opt.label.length > 0 ? opt.label : null) : tag === 'tradition' ? QUIZ_UI.traditionName[opt.tradition] || null : null;
          const cite = (tag === 'heresy' || tag === 'error') && CITES[opt.cite] ? cardCiteLabel(opt.cite) : null;
          const pickChip = mine ? <span style={{ ...WRAP, fontSize: SIZE_LABEL, lineHeight: 1.4, fontWeight: 700, color: TEXT, border: '1px solid ' + MUTED, borderRadius: u(4), padding: u(4) + ' ' + u(8) }}>{QUIZ_UI.yourPick}</span> : null;
          // The right row is green; a wrong pick is neutral, never red (UI-SPEC, ACC-06, ACC-08).
          const rowStyle = right ? { border: '2px solid ' + RIGHT_ROW_BORDER, background: RIGHT_ROW_TINT } : mine ? { border: '1px solid ' + PICKED_BORDER, background: PICKED_ROW_TINT } : { border: DIVIDER, background: ROW_TINT };
          const hasNote = !right && Array.isArray(opt.note) && opt.note.length > 0;
          return (
            <li key={i} data-tag={tag} data-correct={right ? 'true' : undefined} style={{ marginTop: i === 0 ? 0 : u(16), padding: u(16), borderRadius: RADIUS.card, boxSizing: 'border-box', ...rowStyle }}>
              <div style={{ display: 'flex', gap: u(16), alignItems: 'flex-start' }}>
                <span style={LETTER_CHIP}>{QUIZ_UI.letters[i]}</span>
                <span style={{ ...WRAP, minWidth: 0, flex: '1 1 auto', fontSize: SIZE_BODY, lineHeight: 1.5, color: TEXT }}>{opt.text}</span>
              </div>
              <div style={{ ...WRAP, marginLeft: u(48), marginTop: u(4), display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: u(8) }}>
                <TagChip tag={tag} />
                {pickChip}
                {name ? <span style={{ ...WRAP, fontSize: SIZE_LABEL, lineHeight: 1.4, fontWeight: 700, color: TEXT }}>{name}</span> : null}
                {cite ? <span style={{ ...WRAP, fontSize: SIZE_LABEL, lineHeight: 1.4, color: MUTED }}>{'(' + cite + ')'}</span> : null}
              </div>
              {right ? <p style={{ ...BODY_TEXT, marginLeft: u(48), marginTop: u(8), fontStyle: 'italic', color: MUTED }}>{card.quip}</p> : null}
              {hasNote ? <p style={{ ...BODY_TEXT, marginLeft: u(48), marginTop: u(8) }}>{segments(opt.note, translation, online)}</p> : null}
            </li>
          );
        })}
      </ol>
      <p ref={answerRef} tabIndex={-1} style={{ ...BODY_TEXT, marginTop: u(24), outline: 'none' }}>
        {card.answer}
      </p>
    </>
  );

  return (
    <div data-question-space={at} data-question-kind={pool ? 'pool' : 'fixed'} data-card-state={state} data-quiz-result={answered ? result : undefined} data-bonus={bonusHook} style={{ ...(sheet ? SHEET_FRAME : OVERLAY_FRAME), display: 'flex', flexDirection: 'column', background: CARD, boxShadow: ELEV_2 + ', ' + EDGE_LIGHT, position: 'relative', overflow: 'hidden', fontFamily: FONT, color: TEXT, boxSizing: 'border-box' }}>
      {barColor ? <div aria-hidden="true" data-top-bar="" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 0, borderTop: '3px solid ' + barColor, pointerEvents: 'none' }} /> : null}
      <div style={{ position: 'relative', flex: '1 1 auto', minHeight: 0, overflowY: 'auto', overscrollBehavior: 'contain', padding: u(24) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: u(8) }}>
          {pool ? (
            <span aria-hidden="true" style={{ fontSize: SIZE_DISPLAY, lineHeight: 1, fontWeight: 400, color: ACCENT }}>
              ?
            </span>
          ) : sp && sp.icon ? (
            <span aria-hidden="true" style={{ fontSize: SIZE_DISPLAY, lineHeight: 1 }}>
              {sp.icon}
            </span>
          ) : null}
          <h2 id={titleId} style={{ ...WRAP, margin: 0, fontFamily: FONT_DISPLAY, fontSize: SIZE_HEADING, lineHeight: 1.2, fontWeight: 700, color: ACCENT, letterSpacing: u(1) }}>
            {name}
          </h2>
        </div>
        {card ? (
          <>
            <p style={{ ...LABEL_TEXT, marginTop: u(4), textTransform: 'uppercase', letterSpacing: u(1) }}>{QUESTION_UI.frame}</p>
            {again ? null : <h3 style={{ ...WRAP, margin: u(16) + ' 0 0', fontSize: SIZE_HEADING, lineHeight: 1.2, fontWeight: 700, color: TEXT }}>{card.question}</h3>}
            {quizView ? (
              picking ? (
                pickBody()
              ) : (
                revealBody()
              )
            ) : (
              <>
                <p style={{ ...BODY_TEXT, marginTop: u(16), fontStyle: 'italic', color: MUTED }}>{card.quip}</p>
                {revealed ? (
                  <p ref={answerRef} tabIndex={-1} style={{ ...BODY_TEXT, marginTop: u(24), outline: 'none' }}>
                    {card.answer}
                  </p>
                ) : (
                  <button type="button" ref={firstRef} onClick={onReveal} style={{ ...SECONDARY_BUTTON, marginTop: u(24) }}>
                    {again ? QUESTION_UI.showAnswerAgain : QUESTION_UI.showAnswer}
                  </button>
                )}
              </>
            )}
            {open ? (
              <button type="button" onClick={onToggleDeeper} aria-expanded={deeperOpen ? 'true' : 'false'} aria-controls={deeperId} style={{ ...SECONDARY_BUTTON, marginTop: u(16) }}>
                {deeperOpen ? QUESTION_UI.showLess : QUESTION_UI.goDeeper}
              </button>
            ) : null}
            {open && deeperOpen ? (
              <div id={deeperId} style={{ marginTop: u(16), paddingTop: u(16), borderTop: DIVIDER }}>
                {paragraphs(card.deeper.body, translation, online)}
                {card.compare ? (
                  <div style={{ marginTop: u(16), paddingTop: u(16), borderTop: DIVIDER }}>
                    <p style={{ ...LABEL_TEXT, marginBottom: u(8), textTransform: 'uppercase', letterSpacing: u(1) }}>{QUESTION_UI.tradition[card.compare.tradition]}</p>
                    {paragraphs(card.compare.body, translation, online)}
                  </div>
                ) : null}
                {verse ? verseBlock(verse, card.deeper.verse, translation, online) : null}
                {differenceNotes(card).map((note) => (
                  <DifferenceNote key={note.ref} note={note} online={online} />
                ))}
                <p style={{ ...LABEL_TEXT, marginTop: u(24) }}>{QUESTION_UI.talkItOver}</p>
                <p style={{ ...BODY_TEXT, marginTop: u(4) }}>{card.deeper.discuss}</p>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      <div style={{ position: 'relative', flex: '0 0 auto', padding: u(16) + ' ' + u(24), ...(sheet ? { paddingBottom: SHEET_FOOTER_BOTTOM } : {}), borderTop: DIVIDER, background: FOOTER_BG }}>
        {picking ? (
          <button type="button" onClick={() => onAnswer('pass')} style={PASS_BUTTON}>
            {QUIZ_UI.pass}
          </button>
        ) : (
          <>
            {notes.map((note, i) => (
              <p key={i} style={{ ...LABEL_TEXT, marginBottom: u(8) }}>
                {note}
              </p>
            ))}
            <button type="button" data-press="" onClick={onContinue} style={CONTINUE_BUTTON}>
              {QUESTION_UI.continue}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════ SHELL ═══════════════════ */

// Owns the reveal and deeper-panel state (never the reducer's) and the native modal dialog. The caller keys it by
// turn and space, so a new card always opens in its first state. The quiz pick and result live in the reducer's question
// record (ANSWER), never here: the view reads them from props, so a re-render shows the same card.
// layout is 'sheet' on a phone and 'overlay' everywhere else. extra is rendered last inside the dialog, after the
// scrim, so a control the caller owns stays reachable while the card is open.
export default function QuestionCard({ question, onContinue, onNext, onAnswer = () => {}, layout = 'overlay', extra = null, spaceColor = null, translation = DEFAULT_TRANSLATION, online = true }) {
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
      <div data-scrim="" style={shell === 'sheet' ? SHEET_SCRIM : SCRIM}>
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
          spaceColor={spaceColor}
          translation={translation}
          online={online}
        />
      </div>
      {extra}
    </dialog>
  );
}
