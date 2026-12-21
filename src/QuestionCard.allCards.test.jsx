import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { QuestionView, quizReady } from './QuestionCard.jsx';
import { QUESTIONS, POOL, CITES } from './content/questions.js';
import { DIFFERENCES } from './content/copy.js';
import { TRANSLATION_IDS, NET_LINK, verseText } from './content/translations.js';

/* BIB-04 over every shipped card (Phase 7, plan 07-13, T-07-33).
   The NET's terms allow its text only when each quotation is followed by "(NET)", and for an app with internet access that
   label must link to netbible.org. This file renders every QUESTIONS card and every POOL card in the NET with Go deeper
   open, and fails when any NET quotation (a verse block, an inline quote, a NET group of a difference note) is not followed
   by a linked "(NET)", or when a "(NET)" is on screen without its link. Messages name the card, the translation and the
   count only, never verse text. The cards are the real content, never a list kept here. */

const NOOP = () => {};

// Every real card: fixed cards by space, pool cards by index. A card with a valid quiz is rendered in its answered quiz
// view, which also shows the notes on the other options; any other card in the Phase 4 view. Both open Go deeper.
const CARDS = [
  ...Object.entries(QUESTIONS).map(([at, card]) => ({ name: card.id || 'space ' + at, at: Number(at), card, kind: 'fixed' })),
  ...POOL.map((card, i) => ({ name: card.id || 'pool ' + i, at: i, card, kind: 'pool' })),
];

function render(c, translation, online = true) {
  const base = { at: c.at, card: c.card, kind: c.kind, translation, online, again: false, shortcut: false, revealed: true, deeperOpen: true, onReveal: NOOP, onToggleDeeper: NOOP, onContinue: NOOP };
  const quiz = quizReady(c.card) ? { quiz: true, order: [0, 1, 2], pick: 0, result: 'correct', bonus: null } : {};
  return renderToString(<QuestionView {...base} {...quiz} />);
}

// The HTML with React's text-node markers and entities decoded, tags kept.
const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const plain = (html) => decoded(html).replace(/<[^>]+>/g, '');

// The scripture locations of a card that print words: each quote segment, the verse block and, in the quiz view, the
// notes on the other options.
function shownLocs(c) {
  const locs = [];
  const take = (id) => {
    const rec = CITES[id];
    if (rec && rec.src === 'bsb') locs.push(rec.loc);
  };
  const walk = (list) => list.forEach((para) => para.forEach((seg) => typeof seg === 'object' && seg.quote !== undefined && take(seg.quote)));
  walk(c.card.deeper.body);
  if (c.card.compare) walk(c.card.compare.body);
  take(c.card.deeper.verse);
  if (quizReady(c.card)) c.card.quiz.options.slice(1).forEach((o) => Array.isArray(o.note) && walk([o.note]));
  return locs;
}

// The NET anchor: "(NET)", href NET_LINK, a new tab, noopener noreferrer, and not a Read in context link.
const NET_ANCHOR = /<a\b([^>]*)>\(NET\)<\/a>/g;
const isNetAnchor = (attrs) => attrs.includes('href="' + NET_LINK + '"') && attrs.includes('target="_blank"') && attrs.includes('rel="noopener noreferrer"') && !attrs.includes('data-read-link');

// The NET quotations of one rendered card, in page order, as the position where each starts.
function quotationStarts(html) {
  const out = [];
  for (const m of html.matchAll(/data-verse-translation="net"/g)) out.push(m.index);
  for (const m of html.matchAll(/data-diff-note="([^"]*)"/g)) {
    const note = DIFFERENCES.notes.find((n) => n.ref === m[1]);
    if (!note) continue;
    for (const g of note.groups) {
      if (!g.abbrs.includes('NET')) continue;
      const at = html.indexOf('"' + g.phrase + '" in ', m.index);
      if (at > -1) out.push(at);
    }
  }
  return out.sort((a, b) => a - b);
}

// The BIB-04 report for one card rendered in the NET: the number of quotations, of linked "(NET)" anchors and of "(NET)"
// text without its link, and any quotation that is not followed by its anchor before the next quotation.
function bib04Offenders(name, rawHtml) {
  const html = decoded(rawHtml);
  const starts = quotationStarts(html);
  const anchors = [...html.matchAll(NET_ANCHOR)].filter((m) => isNetAnchor(m[1])).map((m) => m.index);
  const labels = (html.replace(/<[^>]+>/g, '').match(/\(NET\)/g) || []).length;
  const out = [];
  if (anchors.length !== starts.length) out.push(`${name} [net]: ${starts.length} NET quotations but ${anchors.length} linked (NET) anchors`);
  if (labels !== anchors.length) out.push(`${name} [net]: ${labels - anchors.length} "(NET)" labels without the link`);
  starts.forEach((at, i) => {
    const next = i + 1 < starts.length ? starts[i + 1] : Infinity;
    if (!anchors.some((a) => a > at && a < next)) out.push(`${name} [net]: NET quotation ${i + 1} has no linked (NET) before the next one`);
  });
  return out;
}

// The BIB-02 report for one card rendered in one translation: each printed location shows the stored words.
function storedTextOffenders(c, id, rawHtml) {
  const text = plain(rawHtml);
  const out = [];
  for (const loc of shownLocs(c)) {
    const words = verseText(id, loc);
    if (words === null) out.push(`${c.name} [${id}]: no stored text for ${loc}`);
    else if (!text.includes(words)) out.push(`${c.name} [${id}]: ${loc} does not show its stored text`);
  }
  return out;
}

describe('the cards under test are the real content', () => {
  it('covers every question card and every pool card, and reaches verse blocks, inline quotes and difference notes', () => {
    expect(CARDS.length).toBe(Object.keys(QUESTIONS).length + POOL.length);
    expect(CARDS.length).toBeGreaterThan(20);
    const html = CARDS.map((c) => decoded(render(c, 'net')));
    expect(html.some((h) => h.includes('data-verse-translation="net"'))).toBe(true);
    expect(html.some((h) => /<span data-verse-translation="net"/.test(h))).toBe(true);
    expect(html.some((h) => h.includes('data-diff-note='))).toBe(true);
  });
});

describe('every NET quotation on every card is followed by a linked (NET) (BIB-04, T-07-33)', () => {
  it('each card, rendered in the NET with Go deeper open, has one linked anchor per quotation and no unlinked label', () => {
    const hits = CARDS.flatMap((c) => bib04Offenders(c.name, render(c, 'net')));
    expect(hits).toEqual([]);
  });

  it('the same holds while the browser is offline, and every NET anchor is then followed by the needs-internet label (after the closing parenthesis of an inline label)', () => {
    const hits = CARDS.flatMap((c) => bib04Offenders(c.name, render(c, 'net', false)));
    expect(hits).toEqual([]);
    const unlabelled = CARDS.flatMap((c) => {
      const html = decoded(render(c, 'net', false));
      return [...html.matchAll(NET_ANCHOR)].filter((m) => !/^\)?(?:<\/span>)?<span data-needs-internet/.test(html.slice(m.index + m[0].length))).map(() => `${c.name} [net]: a NET anchor without the offline label`);
    });
    expect(unlabelled).toEqual([]);
  });

  it('a card in the BSB or KJV carries no "(NET)" except the designation inside its difference notes', () => {
    for (const id of ['bsb', 'kjv']) {
      for (const c of CARDS) {
        const html = decoded(render(c, id));
        const notes = DIFFERENCES.notes.filter((n) => html.includes('data-diff-note="' + n.ref + '"'));
        const allowed = notes.reduce((k, n) => k + n.groups.filter((g) => g.abbrs.includes('NET')).length, 0);
        expect((plain(html).match(/\(NET\)/g) || []).length, `${c.name} [${id}]`).toBe(allowed);
        expect(html.includes('data-verse-translation="net"'), `${c.name} [${id}]`).toBe(false);
      }
    }
  });

  it('reports a card whose NET verse label lost its anchor, by card name only', () => {
    const c = CARDS.find((x) => decoded(render(x, 'net')).includes('data-verse-translation="net"'));
    const real = render(c, 'net');
    expect(bib04Offenders(c.name, real)).toEqual([]);
    const doctored = decoded(real).replace(NET_ANCHOR, '(NET)');
    const found = bib04Offenders(c.name, doctored);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((f) => f.startsWith(c.name + ' [net]: '))).toBe(true);
    // A label with no link at all is also reported as an unlinked label.
    expect(found.join(' ')).toContain('without the link');
  });

  it('reports a difference note whose NET marker was dropped, by card name only', () => {
    const c = CARDS.find((x) => decoded(render(x, 'net')).includes('data-diff-note='));
    const html = decoded(render(c, 'net'));
    const noteAt = html.indexOf('data-diff-note=');
    const anchor = NET_ANCHOR.source;
    const rest = html.slice(noteAt).replace(new RegExp(anchor), '');
    const doctored = html.slice(0, noteAt) + rest;
    const found = bib04Offenders(c.name, doctored);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((f) => f.startsWith(c.name + ' [net]: '))).toBe(true);
  });

  it('reports an anchor that points anywhere but netbible.org', () => {
    const c = CARDS.find((x) => decoded(render(x, 'net')).includes('data-verse-translation="net"'));
    const doctored = decoded(render(c, 'net')).replaceAll('href="' + NET_LINK + '"', 'href="https://example.com"');
    expect(bib04Offenders(c.name, doctored).length).toBeGreaterThan(0);
  });
});

describe('every verse a card shows is the stored text of the translation picked (BIB-02)', () => {
  it.each(TRANSLATION_IDS)('%s: each verse block and inline quote holds its stored words, never the missing-verse fallback', (id) => {
    const hits = CARDS.flatMap((c) => storedTextOffenders(c, id, render(c, id)));
    expect(hits).toEqual([]);
    expect(CARDS.reduce((n, c) => n + shownLocs(c).length, 0)).toBeGreaterThan(10);
  });

  it('reports a verse whose stored text is not on the card, by card, translation and reference only', () => {
    const c = CARDS.find((x) => shownLocs(x).length > 0);
    const words = verseText('kjv', shownLocs(c)[0]);
    const doctored = render(c, 'kjv').replaceAll(words, '');
    const found = storedTextOffenders(c, 'kjv', doctored);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((f) => f.startsWith(c.name + ' [kjv]: '))).toBe(true);
    expect(found.join(' ')).not.toContain(words);
  });
});
