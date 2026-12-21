import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderToString } from 'react-dom/server';
import QuestionCard, { QuestionView, cardState, continueTurn, openCard, quizReady, cardCiteLabel } from './QuestionCard.jsx';
import { QUESTIONS, CITES, citeLabel } from './content/questions.js';
import { QUESTION_UI, QUIZ_UI, WAYSIDE, SPACE_TEXT, BIBLE, DIFFERENCES } from './content/copy.js';
import { TRANSLATION_IDS, TRANSLATIONS, NET_LINK, READER_HOSTS, verseText, readLink } from './content/translations.js';
import { verses as kjvStore } from './content/verses/kjv.js';
import { ACCENT, SIZE, ELEV_2, EDGE_LIGHT, CARD as CARD_GLASS, CHX, EDGE_GOLD, FONT_DISPLAY, ROW_TINT, FONT_SIZES, TEXT_COLORS, TEXT_MUTED, RETIRED_TEXT_COLORS, RIGHT_ROW_BORDER, RIGHT_ROW_TINT, PICKED_BORDER, PICKED_ROW_TINT, TAG } from './ui/tokens.js';

// The quiz options every test-local record in this file carries: authored index 0 is right, then an error named
// 'Fatalism' and a position the Arminians hold. They are test data, not content.
const { LOCAL_QUIZ } = vi.hoisted(() => ({
  LOCAL_QUIZ: {
    options: [
      { text: 'God ordains the means as well as the end.' },
      { text: 'Nothing we do matters.', kind: 'error', label: 'Fatalism', note: ['Scripture ties the end to the means. ', { cite: 'wcf-3.6' }] },
      { text: 'God only foresaw who would believe.', kind: 'tradition', tradition: 'arminian', note: ['This is what Arminians teach. ', { cite: 'remon-4' }] },
    ],
  },
}));

// A copy of the content module for this file only: one extra space record (9999) and one pool record, both with a
// quiz, and one more space record (9998) with no quiz, so the default shell can be rendered through its real record
// lookup. Every real fixed card carries a quiz (plan 05-13), so a card with none exists only here. The real QUESTIONS
// and POOL are untouched.
vi.mock('./content/questions.js', async (importOriginal) => {
  const m = await importOriginal();
  const local = (question) => ({ ...structuredClone(m.QUESTIONS[103]), question, quiz: structuredClone(LOCAL_QUIZ) });
  const noQuiz = (question) => {
    const { quiz, ...rest } = structuredClone(m.QUESTIONS[103]);
    return { ...rest, question };
  };
  return {
    ...m,
    QUESTIONS: { ...m.QUESTIONS, 9998: noQuiz('A local space question with no quiz?'), 9999: local('A local space question?') },
    POOL: [local('A local pool question?')],
  };
});

// Render tests for the question card (QST-05, QST-07, QST-09). The view is pure, so every state renders from
// props alone under renderToString in the node environment; there is no jsdom.

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

// The Phase 4 view of card 103: its layers with no quiz. The shipped card carries a quiz now, and these tests read the
// card as it looks with Quiz mode off, so the quiz is taken off a copy.
const CARD = (() => {
  const { quiz, ...phase4 } = structuredClone(QUESTIONS[103]);
  return phase4;
})();
const NOOP = () => {};
// The tests below read the card in the BSB, the translation its stored quotes were verified against; the translation cases pass their own.
const BASE = { at: 103, card: CARD, translation: 'bsb', again: false, shortcut: false, revealed: false, deeperOpen: false, onReveal: NOOP, onToggleDeeper: NOOP, onContinue: NOOP };

const view = (over = {}) => renderToString(<QuestionView {...BASE} {...over} />);

// The HTML with React's text-node markers and entities decoded, tags kept, for order and attribute checks.
const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
// The text a reader sees: decoded, with every tag removed.
const plain = (html) => decoded(html).replace(/<[^>]+>/g, '');

// Every { quote } cite id in a list of paragraphs.
const quoteIds = (paras) => paras.flatMap((p) => p.filter((s) => typeof s === 'object' && 'quote' in s).map((s) => s.quote));

describe('the four card states (QST-05, QST-07)', () => {
  it('cardState maps the props to one of four names', () => {
    expect(cardState({ again: false, revealed: false, deeperOpen: false })).toBe('first');
    expect(cardState({ again: false, revealed: true, deeperOpen: false })).toBe('revealed');
    expect(cardState({ again: false, revealed: true, deeperOpen: true })).toBe('deeper');
    expect(cardState({ again: true, revealed: false, deeperOpen: false })).toBe('again');
    expect(cardState({ again: true, revealed: true, deeperOpen: false })).toBe('revealed');
  });

  it('first: the space name, frame label, question and quip, then Show the answer and Continue', () => {
    const html = decoded(view());
    expect(html).toContain('data-card-state="first"');
    expect(html).toContain('data-question-space="103"');
    expect(html).toContain('Sea of Providence');
    expect(html).toContain(QUESTION_UI.frame);
    expect(html).toContain(CARD.question);
    expect(html).toContain(CARD.quip);
    expect(html).toContain('>' + QUESTION_UI.showAnswer + '<');
    expect(html.indexOf('>' + QUESTION_UI.showAnswer + '<')).toBeLessThan(html.indexOf('>' + QUESTION_UI.continue + '<'));
    expect(html).not.toContain(CARD.answer);
    expect(html).not.toContain(QUESTION_UI.goDeeper);
    expect(html).not.toContain(QUESTION_UI.showAnswerAgain);
    expect(html).not.toContain('id="q-deeper-103"');
  });

  it('revealed: the answer appears, Show the answer is gone, Go deeper is collapsed', () => {
    const html = decoded(view({ revealed: true }));
    expect(html).toContain('data-card-state="revealed"');
    expect(html).toContain(CARD.question);
    expect(html).toContain(CARD.quip);
    expect(html).toContain(CARD.answer);
    expect(html).not.toContain('>' + QUESTION_UI.showAnswer + '<');
    expect(html).toContain('>' + QUESTION_UI.goDeeper + '<');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="q-deeper-103"');
    expect(html).not.toContain('id="q-deeper-103"');
    expect(html).not.toContain(QUESTION_UI.talkItOver);
    expect(html).not.toContain(CARD.deeper.discuss);
  });

  it('deeper: the panel opens, the toggle reads Show less and reports aria-expanded true', () => {
    const html = decoded(view({ revealed: true, deeperOpen: true }));
    expect(html).toContain('data-card-state="deeper"');
    expect(html).toContain('>' + QUESTION_UI.showLess + '<');
    expect(html).not.toContain('>' + QUESTION_UI.goDeeper + '<');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('id="q-deeper-103"');
    expect(html).toContain(QUESTION_UI.talkItOver);
    expect(html).toContain(CARD.deeper.discuss);
    expect(html).toContain(CARD.answer);
  });

  it('again: the quip only, with Show answer again; no question and no answer', () => {
    const html = decoded(view({ again: true }));
    expect(html).toContain('data-card-state="again"');
    expect(html).toContain('Sea of Providence');
    expect(html).toContain(QUESTION_UI.frame);
    expect(html).toContain(CARD.quip);
    expect(html).toContain('>' + QUESTION_UI.showAnswerAgain + '<');
    expect(html).not.toContain(CARD.question);
    expect(html).not.toContain(CARD.answer);
    expect(html).not.toContain('>' + QUESTION_UI.showAnswer + '<');
    expect(html).not.toContain(QUESTION_UI.goDeeper);
  });

  it('again plus revealed: the answer and Go deeper, still without the question', () => {
    const html = decoded(view({ again: true, revealed: true }));
    expect(html).toContain('data-card-state="revealed"');
    expect(html).toContain(CARD.answer);
    expect(html).toContain('>' + QUESTION_UI.goDeeper + '<');
    expect(html).not.toContain(CARD.question);
    expect(html).not.toContain('>' + QUESTION_UI.showAnswerAgain + '<');
    expect(html).not.toContain('>' + QUESTION_UI.showAnswer + '<');
  });

  it('every state has exactly one Continue button', () => {
    [{}, { revealed: true }, { revealed: true, deeperOpen: true }, { again: true }].forEach((over) => {
      const html = decoded(view(over));
      expect(html.split('>' + QUESTION_UI.continue + '<').length - 1).toBe(1);
    });
  });
});

describe('the region order, top to bottom (UI-SPEC)', () => {
  it('runs name, frame, question, quip, answer, toggle, explanation, verse, talk-it-over, Continue', () => {
    const html = decoded(view({ revealed: true, deeperOpen: true }));
    const verse = CITES[CARD.deeper.verse];
    const regions = [
      '>Sea of Providence<',
      QUESTION_UI.frame,
      CARD.question,
      CARD.quip,
      CARD.answer,
      '>' + QUESTION_UI.showLess + '<',
      'God does not only decide where the road ends.',
      verseText('bsb', verse.loc),
      QUESTION_UI.talkItOver,
      CARD.deeper.discuss,
      '>' + QUESTION_UI.continue + '<',
    ];
    const at = regions.map((r) => {
      const i = html.indexOf(r);
      expect(i, r).toBeGreaterThan(-1);
      return i;
    });
    for (let i = 1; i < at.length; i++) expect(at[i], regions[i]).toBeGreaterThan(at[i - 1]);
  });
});

describe('quotations and citations (QST-05, ACC-01)', () => {
  const html = view({ revealed: true, deeperOpen: true });
  const text = plain(html);

  it('card 103 has quoted phrases to check', () => {
    expect(quoteIds(CARD.deeper.body).length).toBeGreaterThan(0);
  });

  it('each quoted phrase is in straight double quotes and followed by its parenthesized citation', () => {
    quoteIds(CARD.deeper.body).forEach((id) => {
      expect(text, id).toContain('"' + CITES[id].quote + '" (' + citeLabel(id) + ')');
    });
  });

  it('shows the whole verse and its reference, and every cite as a parenthesized label', () => {
    expect(text).toContain(verseText('bsb', CITES[CARD.deeper.verse].loc));
    expect(text).toContain('Acts 27:31 (BSB)');
    ['wcf-3.6', 'wcf-5.2'].forEach((id) => expect(text, id).toContain('(' + citeLabel(id) + ')'));
    // A scripture reference that shows no words is a bare citation, with no translation abbreviation (UI-SPEC default 5).
    expect(text).toContain('(Acts 27:22)');
    expect(text).not.toContain('(Acts 27:22 (BSB))');
  });

  it('never renders empty parentheses, in any state', () => {
    [{}, { revealed: true }, { revealed: true, deeperOpen: true }, { again: true }].forEach((over) => {
      expect(plain(view(over))).not.toContain('()');
    });
  });

  it('renders a quote followed by a cite as two separate parenthesized citations', () => {
    const card = structuredClone(CARD);
    card.deeper.body = [[{ quote: 'inst-III.20.3' }, { cite: 'wcf-3.6' }]];
    const out = decoded(view({ card, revealed: true, deeperOpen: true }));
    const labels = [...out.matchAll(/<span[^>]*>\((.*?)\)<\/span>/g)].map((m) => m[1]);
    expect(labels).toEqual([citeLabel('inst-III.20.3'), citeLabel('wcf-3.6')]);
    expect(plain(out)).toContain('"' + CITES['inst-III.20.3'].quote + '" (' + citeLabel('inst-III.20.3') + ')');
  });

  it('a cite that does not exist renders nothing, and a quote segment without a quote renders only its citation', () => {
    const card = structuredClone(CARD);
    card.deeper.body = [['Before ', { cite: 'no-such-cite' }, 'after.'], ['Plain: ', { quote: 'wcf-3.6' }]];
    const out = plain(view({ card, revealed: true, deeperOpen: true }));
    expect(out).toContain('Before after.');
    expect(out).toContain('Plain: (' + citeLabel('wcf-3.6') + ')');
    expect(out).not.toContain('()');
    expect(out).not.toContain('""');
  });
});

describe('the comparison block and the shortcut note appear only where they belong (QST-09)', () => {
  it('card 103 has no comparison block and no tradition label', () => {
    const out = plain(view({ revealed: true, deeperOpen: true }));
    Object.values(QUESTION_UI.tradition).forEach((label) => expect(out).not.toContain(label));
  });

  it('a lutheran comparison block shows its label after the explanation and before the verse', () => {
    const card = structuredClone(CARD);
    card.compare = { tradition: 'lutheran', body: [['Lutherans put it this way. ', { cite: 'wcf-3.6' }]] };
    const html = decoded(view({ card, revealed: true, deeperOpen: true }));
    const last = html.indexOf('The promise and the means went together.');
    const label = html.indexOf(QUESTION_UI.tradition.lutheran);
    const body = html.indexOf('Lutherans put it this way.');
    const verse = html.indexOf(verseText('bsb', CITES[card.deeper.verse].loc));
    expect(last).toBeGreaterThan(-1);
    expect(label).toBeGreaterThan(last);
    expect(body).toBeGreaterThan(label);
    expect(verse).toBeGreaterThan(body);
  });

  it('the shortcut note shows above Continue when the question leads to a shortcut, and only then', () => {
    const on = decoded(view({ shortcut: true }));
    expect(on).toContain(QUESTION_UI.shortcutNote);
    expect(on.indexOf(QUESTION_UI.shortcutNote)).toBeLessThan(on.indexOf('>' + QUESTION_UI.continue + '<'));
    expect(decoded(view({ shortcut: false }))).not.toContain(QUESTION_UI.shortcutNote);
  });
});

describe('the verse block follows the translation (BIB-02, BIB-04, D-06, D-09)', () => {
  const verseRec = CITES[CARD.deeper.verse];
  const open = (over = {}) => view({ revealed: true, deeperOpen: true, ...over });
  // The verse block's own markup: the element that carries data-verse-translation, from its tag to the next block.
  const blockOf = (html) => {
    const at = html.indexOf('data-verse-translation=');
    return at < 0 ? null : html.slice(at, html.indexOf('</div>', at));
  };

  it('card 103 quotes a scripture reference that every store holds', () => {
    expect(verseRec.src).toBe('bsb');
    for (const id of TRANSLATION_IDS) expect(typeof verseText(id, verseRec.loc), id).toBe('string');
  });

  it.each(TRANSLATION_IDS)('%s: the block holds the stored words, exactly, and the label "{Reference} ({ABBR})"', (id) => {
    const html = decoded(open({ translation: id }));
    const block = blockOf(html);
    expect(block, id).not.toBeNull();
    expect(block).toContain('data-verse-translation="' + id + '"');
    expect(plain('<div ' + block)).toContain(verseText(id, verseRec.loc));
    expect(plain('<div ' + block)).toContain(verseRec.loc + ' (' + TRANSLATIONS[id].abbr + ')');
  });

  it('shows no other translation\'s words under a translation\'s label', () => {
    for (const id of TRANSLATION_IDS) {
      const text = plain(open({ translation: id }));
      for (const other of TRANSLATION_IDS.filter((o) => o !== id)) {
        expect(text, id + ' shows ' + other).not.toContain(verseText(other, verseRec.loc));
      }
    }
  });

  it('net: the label is an anchor to netbible.org that opens a new tab with noopener noreferrer, and its text is "(NET)"', () => {
    const block = blockOf(decoded(open({ translation: 'net' })));
    const anchors = [...block.matchAll(/<a\b([^>]*)>(.*?)<\/a>/g)].filter((a) => !a[1].includes('data-read-link'));
    expect(anchors).toHaveLength(1);
    const [, attrs, text] = anchors[0];
    expect(attrs).toContain('href="' + NET_LINK + '"');
    expect(NET_LINK).toBe('https://netbible.org');
    expect(attrs).toContain('target="_blank"');
    expect(attrs).toContain('rel="noopener noreferrer"');
    expect(text).toBe('(NET)');
  });

  it('bsb and kjv: the abbreviation is plain text, and the only anchor on the card is the read link', () => {
    for (const id of ['bsb', 'kjv']) {
      const html = decoded(open({ translation: id }));
      const anchors = [...html.matchAll(/<a\b([^>]*)>/g)];
      expect(anchors, id).toHaveLength(1);
      expect(anchors[0][1], id).toContain('data-read-link="' + id + '"');
      expect(html, id).not.toContain('netbible.org');
      expect(plain(html), id).toContain('(' + TRANSLATIONS[id].abbr + ')');
    }
  });

  it('the NET anchor sets no size or weight of its own, so it keeps the label line\'s, and is TEXT and underlined', () => {
    const html = decoded(open({ translation: 'net' }));
    const style = /<a [^>]*style="([^"]*)"/.exec(html)[1];
    expect(style).toContain('text-decoration:underline');
    expect(style).toContain('text-underline-offset:2px');
    expect(style).toContain('text-decoration-thickness:1px');
    expect(style).not.toContain('font-size');
    expect(style).not.toContain('font-weight');
  });

  it('a reference missing from the chosen store renders the bare citation alone, never another translation\'s words', () => {
    const saved = kjvStore[verseRec.loc];
    delete kjvStore[verseRec.loc];
    try {
      const html = decoded(open({ translation: 'kjv' }));
      const text = plain(html);
      expect(text).toContain('(' + verseRec.loc + ')');
      expect(text).not.toContain(verseText('bsb', verseRec.loc));
      expect(text).not.toContain(verseText('net', verseRec.loc));
      expect(text).not.toContain('(KJV)');
      expect(html).not.toContain('data-verse-translation');
    } finally {
      kjvStore[verseRec.loc] = saved;
    }
  });

  it('a card that quotes no verse renders no verse block, no translation label and no link', () => {
    const card = structuredClone(CARD);
    delete card.deeper.verse;
    card.deeper.body = [['Only the plain words of the explanation.']];
    for (const id of TRANSLATION_IDS) {
      const html = decoded(view({ card, translation: id, revealed: true, deeperOpen: true }));
      expect(html, id).not.toContain('data-verse-translation');
      expect(html, id).not.toContain('<a ');
      expect(plain(html), id).not.toContain('(' + TRANSLATIONS[id].abbr + ')');
    }
  });

  it('with no translation prop the view reads the NET, the default (D-06)', () => {
    const html = decoded(renderToString(<QuestionView {...BASE} translation={undefined} revealed deeperOpen />));
    expect(html).toContain('data-verse-translation="net"');
    expect(plain(html)).toContain(verseText('net', verseRec.loc));
  });

  it('an id that is not one of the three reads as the NET, never as a missing store', () => {
    const html = decoded(view({ translation: 'esv', revealed: true, deeperOpen: true }));
    expect(html).toContain('data-verse-translation="net"');
  });

  it('the stored words render as text children: markup in a verse is escaped, never parsed', () => {
    const saved = kjvStore[verseRec.loc];
    kjvStore[verseRec.loc] = '<b>bold</b> & "plain"';
    try {
      const html = open({ translation: 'kjv' });
      expect(html).not.toContain('<b>bold</b>');
      expect(html).toContain('&lt;b&gt;bold&lt;/b&gt;');
    } finally {
      kjvStore[verseRec.loc] = saved;
    }
  });
});

describe('the Read in context row under the verse label (BIB-02, D-08, D-22, T-07-17, T-07-18)', () => {
  const verseRec = CITES[CARD.deeper.verse];
  const open = (over = {}) => decoded(view({ revealed: true, deeperOpen: true, ...over }));
  const readAnchors = (html) => [...html.matchAll(/<a\b([^>]*data-read-link[^>]*)>(.*?)<\/a>/g)];
  const attr = (attrs, name) => new RegExp('\\b' + name + '="([^"]*)"').exec(attrs)?.[1];

  it.each(TRANSLATION_IDS)('%s: one read link whose href is the table link for the reference, with target, rel, hook and name', (id) => {
    const anchors = readAnchors(open({ translation: id }));
    expect(anchors).toHaveLength(1);
    const [, attrs, text] = anchors[0];
    expect(attr(attrs, 'href')).toBe(readLink(id, verseRec.loc));
    expect(attr(attrs, 'href')).not.toBeNull();
    expect(attr(attrs, 'target')).toBe('_blank');
    expect(attr(attrs, 'rel')).toBe('noopener noreferrer');
    expect(attr(attrs, 'data-read-link')).toBe(id);
    expect(attr(attrs, 'aria-label')).toBe('Read in context: ' + verseRec.loc + ', on ' + READER_HOSTS[id]);
    expect(text).toBe('Read in context');
    expect(attr(attrs, 'aria-label')).toContain(text);
  });

  it('the link sits on its own 44u row after the label line, inside the verse block', () => {
    for (const id of TRANSLATION_IDS) {
      const html = open({ translation: id });
      const block = html.slice(html.indexOf('data-verse-translation='));
      const label = block.indexOf(verseRec.loc + ' ');
      const link = block.indexOf('data-read-link');
      expect(label, id).toBeGreaterThan(-1);
      expect(link, id).toBeGreaterThan(label);
      const style = /<a [^>]*data-read-link[^>]*style="([^"]*)"/.exec(html)[1];
      expect(style, id).toContain('display:inline-flex');
      expect(style, id).toContain('align-items:center');
      expect(style, id).toContain('min-height:calc(44 * var(--u');
      expect(style, id).toContain('text-decoration:underline');
    }
  });

  it('has no read link when the verse text is not shown or the card has no verse block', () => {
    const saved = kjvStore[verseRec.loc];
    delete kjvStore[verseRec.loc];
    try {
      expect(open({ translation: 'kjv' })).not.toContain('data-read-link');
    } finally {
      kjvStore[verseRec.loc] = saved;
    }
    const card = structuredClone(CARD);
    delete card.deeper.verse;
    card.deeper.body = [['Only the plain words of the explanation.']];
    for (const id of TRANSLATION_IDS) expect(decoded(view({ card, translation: id, revealed: true, deeperOpen: true })), id).not.toContain('data-read-link');
    for (const id of TRANSLATION_IDS) expect(view({ translation: id }), id).not.toContain('data-read-link');
  });

  it('the NET card holds two anchors in the block: the netbible.org label and the read link', () => {
    const html = open({ translation: 'net' });
    const hrefs = [...html.matchAll(/<a\b[^>]*href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual([NET_LINK, readLink('net', verseRec.loc)]);
  });
});

describe('inline quotes and cite-only references follow the translation (BIB-02, D-12, UI-SPEC default 5)', () => {
  const FAIRNESS = QUESTIONS[85];
  const ROMANS = CITES['bsb-romans-9-16'];
  // The quote sits in a wrong option's note, so it is read in the quiz reveal, with Go deeper closed (no verse block).
  const open = (over = {}) => decoded(view({ at: 85, card: FAIRNESS, quiz: true, order: [0, 1, 2], pick: 0, result: 'correct', ...over }));
  const withBody = (body, over = {}) => {
    const card = structuredClone(CARD);
    card.deeper.body = body;
    delete card.deeper.verse;
    return decoded(view({ card, revealed: true, deeperOpen: true, ...over }));
  };

  it('the one inline quote is the Romans 9:16 segment in a Path of Election option note', () => {
    expect(ROMANS.loc).toBe('Romans 9:16');
    expect(JSON.stringify(FAIRNESS.quiz.options)).toContain('"quote":"bsb-romans-9-16"');
    expect(JSON.stringify(FAIRNESS.deeper.body) + JSON.stringify(FAIRNESS.compare)).not.toContain('bsb-romans-9-16');
  });

  it.each(['bsb', 'kjv'])('%s: the inline quote shows that translation\'s words in straight double quotes, then "(Romans 9:16 (ABBR))"', (id) => {
    const html = open({ translation: id });
    const abbr = TRANSLATIONS[id].abbr;
    expect(plain(html)).toContain('"' + verseText(id, 'Romans 9:16') + '" (Romans 9:16 (' + abbr + '))');
    expect(html).toContain('<span data-verse-translation="' + id + '"');
    expect([...html.matchAll(/<a\b([^>]*)>/g)].filter((a) => !a[1].includes('data-read-link'))).toEqual([]);
  });

  describe('the inline Read in context link after the Romans 9:16 quote (BIB-02, D-08, UI-SPEC "Inline quote")', () => {
    const readAnchors = (html) => [...html.matchAll(/<a\b([^>]*data-read-link[^>]*)>(.*?)<\/a>/g)];
    const attr = (attrs, name) => new RegExp('\\b' + name + '="([^"]*)"').exec(attrs)?.[1];

    it.each(TRANSLATION_IDS)('%s: a space and one read link follow the closing parenthesis, built from the table', (id) => {
      const html = open({ translation: id });
      const anchors = readAnchors(html);
      expect(anchors).toHaveLength(1);
      const [, attrs, text] = anchors[0];
      expect(attr(attrs, 'href')).toBe(readLink(id, 'Romans 9:16'));
      expect(attr(attrs, 'target')).toBe('_blank');
      expect(attr(attrs, 'rel')).toBe('noopener noreferrer');
      expect(attr(attrs, 'data-read-link')).toBe(id);
      expect(attr(attrs, 'aria-label')).toBe('Read in context: Romans 9:16, on ' + READER_HOSTS[id]);
      expect(text).toBe(BIBLE.readInContext);
      expect(plain(html)).toContain('(Romans 9:16 (' + TRANSLATIONS[id].abbr + ')) ' + BIBLE.readInContext);
    });

    it('the link is a text link (Label size, underlined) with no row height, since it is inline', () => {
      for (const id of TRANSLATION_IDS) {
        const style = /<a [^>]*data-read-link[^>]*style="([^"]*)"/.exec(open({ translation: id }))[1];
        expect(style, id).toContain('text-decoration:underline');
        expect(style, id).toContain('font-size');
        expect(style, id).not.toContain('min-height');
        expect(style, id).not.toContain('display:inline-flex');
      }
    });

    it('a cite-only scripture segment carries no read link, in every translation', () => {
      for (const id of TRANSLATION_IDS) {
        const html = withBody([['Before ', { cite: 'bsb-romans-9-16' }, ' after.']], { translation: id });
        expect(html, id).not.toContain('data-read-link');
        expect(html, id).not.toContain('<a ');
      }
    });

    it('a quote whose verse is missing from the store renders no read link', () => {
      const saved = kjvStore['Romans 9:16'];
      delete kjvStore['Romans 9:16'];
      try {
        const html = withBody([['Before ', { quote: 'bsb-romans-9-16' }, ' after.']], { translation: 'kjv' });
        expect(html).not.toContain('data-read-link');
        expect(html).not.toContain('<a ');
      } finally {
        kjvStore['Romans 9:16'] = saved;
      }
    });

    it('a quote of another source (not scripture) carries no read link', () => {
      for (const id of TRANSLATION_IDS) {
        const html = withBody([['Calvin: ', { quote: 'inst-III.20.3' }, '.']], { translation: id });
        expect(html, id).not.toContain('data-read-link');
      }
    });
  });

  it('net: the inline label is "(Romans 9:16 " then an anchor "(NET)" to netbible.org, then ")"', () => {
    const html = open({ translation: 'net' });
    expect(plain(html)).toContain('"' + verseText('net', 'Romans 9:16') + '" (Romans 9:16 (NET))');
    expect(html).toContain('<span data-verse-translation="net"');
    expect(html).toMatch(/\(Romans 9:16 <a href="https:\/\/netbible\.org" target="_blank" rel="noopener noreferrer"[^>]*>\(NET\)<\/a>\)/);
  });

  it('the inline quote carries only the current translation\'s words', () => {
    for (const id of TRANSLATION_IDS) {
      const text = plain(open({ translation: id }));
      for (const other of TRANSLATION_IDS.filter((o) => o !== id)) {
        expect(text, id + ' shows ' + other).not.toContain('"' + verseText(other, 'Romans 9:16') + '"');
      }
    }
  });

  it.each(TRANSLATION_IDS)('%s: a cite-only scripture reference is "(Acts 27:22)" with no abbreviation, no anchor and no translation hook', (id) => {
    const html = withBody([['Before ', { cite: 'bsb-acts-27-22' }, ' after.']], { translation: id });
    expect(plain(html)).toContain('Before (Acts 27:22) after.');
    expect(html).not.toContain('<a ');
    expect(html).not.toContain('data-verse-translation');
    expect(plain(html)).not.toContain('(' + TRANSLATIONS[id].abbr + ')');
  });

  it('a quote of a scripture reference missing from the chosen store renders only the bare citation', () => {
    const saved = kjvStore['Romans 9:16'];
    delete kjvStore['Romans 9:16'];
    try {
      const html = withBody([['Before ', { quote: 'bsb-romans-9-16' }, ' after.']], { translation: 'kjv' });
      expect(plain(html)).toContain('Before (Romans 9:16) after.');
      expect(plain(html)).not.toContain(verseText('bsb', 'Romans 9:16'));
      expect(plain(html)).not.toContain(verseText('net', 'Romans 9:16'));
      expect(html).not.toContain('data-verse-translation');
    } finally {
      kjvStore['Romans 9:16'] = saved;
    }
  });

  it('quotes and cites of other sources render exactly as before, in every translation', () => {
    for (const id of TRANSLATION_IDS) {
      const html = withBody([['Calvin: ', { quote: 'inst-III.20.3' }, ' and ', { cite: 'wcf-3.6' }, '.']], { translation: id });
      expect(plain(html), id).toContain('Calvin: "' + CITES['inst-III.20.3'].quote + '" (' + citeLabel('inst-III.20.3') + ') and (' + citeLabel('wcf-3.6') + ').');
      expect(html, id).not.toContain('<a ');
      expect(html, id).not.toContain('data-verse-translation');
    }
  });

  it('quiz option notes follow the same rules for a scripture quote and a scripture cite', () => {
    const card = quizCard();
    card.quiz.options[1] = { ...card.quiz.options[1], note: ['Note: ', { quote: 'bsb-romans-9-16' }, ' See ', { cite: 'bsb-acts-27-22' }, '.'] };
    for (const id of TRANSLATION_IDS) {
      const html = decoded(view({ card, quiz: true, order: ORDER, pick: 1, result: 'correct', translation: id }));
      const text = plain(html);
      expect(text, id).toContain('"' + verseText(id, 'Romans 9:16') + '" (Romans 9:16 (' + TRANSLATIONS[id].abbr + '))');
      expect(text, id).toContain('See (Acts 27:22).');
    }
  });

  it('cardCiteLabel is the reference for a scripture record and the full citation for any other', () => {
    expect(cardCiteLabel('bsb-acts-27-22')).toBe('Acts 27:22');
    expect(cardCiteLabel('bsb-romans-9-16')).toBe('Romans 9:16');
    expect(cardCiteLabel('wcf-3.6')).toBe(citeLabel('wcf-3.6'));
    expect(cardCiteLabel('inst-III.20.3')).toBe(citeLabel('inst-III.20.3'));
  });
});

describe('the offline label beside every external link (PWA-05, D-15)', () => {
  const LABEL = 'data-needs-internet';
  const count = (html) => (html.match(/data-needs-internet/g) || []).length;
  const block = (over = {}) => decoded(view({ revealed: true, deeperOpen: true, ...over }));
  const FAIRNESS = QUESTIONS[85];
  const inline = (over = {}) => decoded(view({ at: 85, card: FAIRNESS, quiz: true, order: [0, 1, 2], pick: 0, result: 'correct', ...over }));

  it('offline, the NET verse block shows exactly two labels: after (NET) and after the read link', () => {
    const html = block({ translation: 'net', online: false });
    expect(count(html)).toBe(2);
    expect(html).toMatch(/\(NET\)<\/a><span [^>]*data-needs-internet[^>]*> \(needs internet\)<\/span>/);
    expect(html).toMatch(/data-read-link="net"[^>]*>Read in context<\/a><span [^>]*data-needs-internet[^>]*> \(needs internet\)<\/span>/);
  });

  it.each(['bsb', 'kjv'])('offline, the %s verse block shows exactly one label, after the read link', (id) => {
    const html = block({ translation: id, online: false });
    expect(count(html)).toBe(1);
    expect(html).toMatch(/data-read-link="[a-z]+"[^>]*>Read in context<\/a><span [^>]*data-needs-internet/);
  });

  it('offline, the inline NET quote has a label after its (NET) link and one after its read link', () => {
    const html = inline({ translation: 'net', online: false });
    expect(count(html)).toBe(2);
    expect(plain(html)).toContain('(Romans 9:16 (NET)) (needs internet) Read in context (needs internet)');
  });

  it.each(['bsb', 'kjv'])('offline, the inline %s quote has one label, after its read link', (id) => {
    const html = inline({ translation: id, online: false });
    expect(count(html)).toBe(1);
    expect(plain(html)).toContain('(Romans 9:16 (' + TRANSLATIONS[id].abbr + ')) Read in context (needs internet)');
  });

  it.each(TRANSLATION_IDS)('online (and by default), %s shows no label anywhere', (id) => {
    expect(block({ translation: id, online: true })).not.toContain(LABEL);
    expect(block({ translation: id })).not.toContain(LABEL);
    expect(inline({ translation: id, online: true })).not.toContain(LABEL);
    expect(inline({ translation: id })).not.toContain(LABEL);
  });

  it('offline, the verse text, its reference and its abbreviation are still shown, and the links keep their hrefs', () => {
    for (const id of TRANSLATION_IDS) {
      const html = block({ translation: id, online: false });
      const loc = CITES[CARD.deeper.verse].loc;
      expect(plain(html), id).toContain(verseText(id, loc));
      expect(plain(html), id).toContain(loc + ' (' + TRANSLATIONS[id].abbr + ')');
      expect(html, id).toContain('href="' + readLink(id, loc) + '"');
    }
    expect(block({ translation: 'net', online: false })).toContain('href="' + NET_LINK + '"');
  });

  it('the label is Label size, italic at weight 400, muted, and wraps with its text', () => {
    const style = /<span [^>]*data-needs-internet[^>]*style="([^"]*)"/.exec(block({ translation: 'bsb', online: false }))[1];
    expect(style).toContain('font-style:italic');
    expect(style).toContain('font-weight:400');
    expect(style).toContain('color:' + TEXT_MUTED);
    expect(style).toContain('overflow-wrap:break-word');
    expect(style).toContain('font-size:' + SIZE.label);
  });

  it('a card with no external link shows no label offline', () => {
    const card = structuredClone(CARD);
    delete card.deeper.verse;
    card.deeper.body = [['Only the plain words of the explanation.']];
    for (const id of TRANSLATION_IDS) expect(decoded(view({ card, translation: id, online: false, revealed: true, deeperOpen: true })), id).not.toContain(LABEL);
  });

  it('the default card passes online down to the view', () => {
    expect(read('./QuestionCard.jsx')).toContain('online={online}');
  });
});

describe('a missing record (QST-05 fallback)', () => {
  it('shows the space name and Continue and nothing else of the card', () => {
    const html = decoded(view({ at: 35, card: undefined }));
    expect(html).toContain('data-question-space="35"');
    expect(html).toContain('Slough of Despond');
    expect(html).toContain('>' + QUESTION_UI.continue + '<');
    expect(html).not.toContain(QUESTION_UI.frame);
    expect(html).not.toContain(QUESTION_UI.showAnswer);
    expect(html).not.toContain(QUESTION_UI.showAnswerAgain);
    expect(html).not.toContain(QUESTION_UI.goDeeper);
    expect(html).not.toContain('<h3');
  });

  it('falls back to the space number when the space has no text record', () => {
    expect(plain(view({ at: 4, card: undefined }))).toContain('#4');
  });
});

describe('the default shell', () => {
  const shell = (question) => renderToString(<QuestionCard question={question} onContinue={NOOP} onNext={NOOP} />);

  it('renders a labelled dialog in the first state for a first landing', () => {
    const html = shell({ at: 103, again: false, to: null });
    expect(html).toMatch(/<dialog[^>]*data-card-state="first"/);
    expect(html).toMatch(/<dialog[^>]*aria-labelledby="q-title-103"/);
    expect(html).toMatch(/<dialog[^>]*data-question-space="103"/);
    expect(html).toContain('id="q-title-103"');
  });

  it('renders the again state for a repeat landing', () => {
    expect(shell({ at: 103, again: true, to: null })).toMatch(/<dialog[^>]*data-card-state="again"/);
  });

  it('shows the shortcut note when the question carries a destination', () => {
    expect(decoded(shell({ at: 48, again: false, to: 60 }))).toContain(QUESTION_UI.shortcutNote);
    expect(decoded(shell({ at: 48, again: false, to: null }))).not.toContain(QUESTION_UI.shortcutNote);
  });
});

describe('the sheet and overlay shells (D-05, D-09)', () => {
  const shell = (props) => decoded(renderToString(<QuestionCard question={{ at: 103, again: false, to: null }} onContinue={NOOP} onNext={NOOP} {...props} />));
  // The style attribute of the tag that starts at index i.
  const styleAt = (html, i) => (html.slice(i, html.indexOf('>', i)).match(/style="([^"]*)"/) || [])[1] || '';
  // In the dialog: the first div is the scrim, the second the card frame; the footer is the div around the last button.
  const scrimStyle = (html) => styleAt(html, html.indexOf('<div'));
  const cardFrame = (html) => styleAt(html, html.indexOf('<div', html.indexOf('<div') + 1));
  const footer = (html) => styleAt(html, html.lastIndexOf('<div', html.lastIndexOf('<button')));

  it('the default shell is the overlay', () => {
    const html = shell({});
    expect(html).toMatch(/<dialog[^>]*data-shell="overlay"/);
    expect(scrimStyle(html)).toContain('align-items:center');
    expect(cardFrame(html)).not.toContain('min(85dvh');
    expect(footer(html)).not.toContain('safe-area-inset-bottom');
  });

  it('any layout other than sheet is the overlay', () => {
    expect(shell({ layout: 'wide-full' })).toMatch(/<dialog[^>]*data-shell="overlay"/);
    expect(shell({ layout: undefined })).toMatch(/<dialog[^>]*data-shell="overlay"/);
  });

  it('layout sheet: the dialog says so, the scrim holds the card on the bottom edge, the frame spans the width under the height limit', () => {
    const html = shell({ layout: 'sheet' });
    expect(html).toMatch(/<dialog[^>]*data-shell="sheet"/);
    const scrim = scrimStyle(html);
    expect(scrim).toContain('align-items:flex-end');
    expect(scrim).toContain('padding:0');
    const f = cardFrame(html);
    expect(f).toContain('width:100%');
    expect(f).toContain('max-height:min(85dvh, calc(100dvh - env(safe-area-inset-top) - calc(108 * var(--u))))');
    expect(f).toContain('border-bottom:none');
    expect(f).toContain('border-radius:calc(16 * var(--u)) calc(16 * var(--u)) 0 0');
    expect(footer(html)).toContain('padding-bottom:max(calc(16 * var(--u)), env(safe-area-inset-bottom))');
  });

  it('the view alone takes the same layout prop and defaults to the overlay', () => {
    const sheet = decoded(view({ layout: 'sheet' }));
    const overlay = decoded(view());
    expect(sheet.slice(0, sheet.indexOf('>'))).toContain('width:100%');
    expect(overlay.slice(0, overlay.indexOf('>'))).not.toContain('width:100%');
    expect(overlay.slice(0, overlay.indexOf('>'))).not.toContain('85dvh');
  });

  it('renders the extra element last inside the dialog, after the scrim', () => {
    const html = shell({ layout: 'sheet', extra: <button type="button" data-extra="yes">x</button> });
    const end = html.indexOf('</dialog>');
    const extra = html.indexOf('data-extra="yes"');
    expect(extra).toBeGreaterThan(html.lastIndexOf('</div>', end));
    expect(extra).toBeLessThan(end);
    expect(shell({})).not.toContain('data-extra');
  });

  it('keeps the same states, copy and hooks in both shells', () => {
    const strip = (html) => html.replace(/ style="[^"]*"/g, '').replace(/ data-shell="[^"]*"/g, '');
    [{}, { revealed: true }, { revealed: true, deeperOpen: true }, { again: true }].forEach((over) => {
      expect(strip(decoded(view({ ...over, layout: 'sheet' })))).toBe(strip(decoded(view(over))));
    });
  });
});

describe('Continue is one tap (QST-09)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls onContinue then onNext, then puts focus on the draw button', () => {
    vi.useFakeTimers();
    const calls = [];
    const focus = vi.fn();
    const doc = { getElementById: vi.fn((id) => (id === 'draw-card' ? { focus } : null)) };
    continueTurn(() => calls.push('continue'), () => calls.push('next'), doc);
    expect(calls).toEqual(['continue', 'next']);
    expect(focus).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(doc.getElementById).toHaveBeenCalledWith('draw-card');
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('does not throw when the draw button is missing or there is no document', () => {
    vi.useFakeTimers();
    const onContinue = vi.fn();
    const onNext = vi.fn();
    const emptyDoc = { getElementById: () => null };
    expect(() => {
      continueTurn(onContinue, onNext, emptyDoc);
      continueTurn(onContinue, onNext, undefined);
      vi.runAllTimers();
    }).not.toThrow();
    expect(onContinue).toHaveBeenCalledTimes(2);
    expect(onNext).toHaveBeenCalledTimes(2);
  });
});

describe('the card source (T-04-02, UI-SPEC)', () => {
  const card = read('./QuestionCard.jsx');
  const app = read('./App.jsx');

  it('neither the card nor the app uses the React raw-HTML prop', () => {
    expect(card).not.toContain('dangerouslySetInnerHTML');
    expect(app).not.toContain('dangerouslySetInnerHTML');
  });

  it('the card holds two anchors in its source: the NET label with the registry constant, and the read link built by readLink (T-07-09, T-07-17)', () => {
    expect(card.match(/<a[\s>]/g)).toHaveLength(2);
    expect(card.match(/href=/g)).toHaveLength(2);
    expect(card).toContain('href={NET_LINK}');
    expect(card).toContain('href={href}');
    expect(card).toContain('const href = readLink(translation, loc);');
    expect(card.match(/target="_blank" rel="noopener noreferrer"/g)).toHaveLength(2);
    expect(card).not.toMatch(/href=\{[^}]*(?:quote|text|words|answer)/);
    // No state of the BSB or KJV card holds the NET link; the read links appear only where verse words are on screen.
    ['bsb', 'kjv'].forEach((translation) => {
      [{}, { again: true }].forEach((over) => {
        const html = view({ translation, ...over });
        expect(/<a[\s>]/.test(html)).toBe(false);
        expect(html).not.toContain('href');
      });
      const hrefs = [...view({ translation, revealed: true, deeperOpen: true }).matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
      expect(hrefs).toEqual([readLink(translation, CITES[CARD.deeper.verse].loc)]);
    });
    [{}, { revealed: true }, { again: true }].forEach((over) => expect(/<a[\s>]/.test(view({ translation: 'net', ...over }))).toBe(false));
    const hrefs = [...view({ translation: 'net', revealed: true, deeperOpen: true }).matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(0);
    hrefs.forEach((h) => expect(h === NET_LINK || /^https:\/\/netbible\.org\/bible\/[A-Za-z0-9+]+$/.test(h), h).toBe(true));
  });

  it('the card imports nothing from the game engine', () => {
    expect(/from\s+['"]\.\/game/.test(card)).toBe(false);
    expect(/import\s*\(\s*['"]\.\/game/.test(card)).toBe(false);
  });

  it('the card does not use the harness message color', () => {
    expect(card).not.toContain('#c4a85a');
  });

  it('text wraps and is never truncated, clamped or animated', () => {
    expect(/overflowWrap:\s*['"]break-word['"]/.test(card)).toBe(true);
    expect(view({ revealed: true, deeperOpen: true })).toContain('overflow-wrap:break-word');
    expect(/textOverflow|text-overflow|lineClamp|line-clamp|ellipsis|transition|animation/i.test(card)).toBe(false);
  });
});

// ─── Phase 5: the quiz views and the pool card header ───

const quizCard = (over = {}) => ({ ...structuredClone(CARD), quiz: structuredClone(LOCAL_QUIZ), ...over });
const OPT = LOCAL_QUIZ.options;
// Displayed order [2, 0, 1]: A is the Arminian position, B is the right answer, C is the error.
const ORDER = [2, 0, 1];
const QCARD = quizCard();
const Q = { card: QCARD, quiz: true, order: ORDER };
const count = (html, needle) => html.split(needle).length - 1;
const at = (html, needle) => {
  const i = html.indexOf(needle);
  expect(i, needle).toBeGreaterThan(-1);
  return i;
};

// Every element of a given type in a React element tree, found without rendering (QuestionView holds no hooks).
function elements(node, type, out = []) {
  if (Array.isArray(node)) node.forEach((n) => elements(n, type, out));
  else if (node && typeof node === 'object' && node.props) {
    if (node.type === type) out.push(node);
    elements(node.props.children, type, out);
  }
  return out;
}

describe('quizReady and cardState (QUIZ-02)', () => {
  it('quizReady wants exactly three options, each with some text', () => {
    expect(quizReady(QCARD)).toBe(true);
    expect(quizReady(CARD)).toBe(false);
    expect(quizReady(undefined)).toBe(false);
    expect(quizReady(null)).toBe(false);
    expect(quizReady({ quiz: {} })).toBe(false);
    expect(quizReady({ quiz: { options: OPT.slice(0, 2) } })).toBe(false);
    expect(quizReady({ quiz: { options: [...OPT, OPT[0]] } })).toBe(false);
    expect(quizReady({ quiz: { options: [OPT[0], OPT[1], { text: '' }] } })).toBe(false);
    expect(quizReady({ quiz: { options: [OPT[0], OPT[1], null] } })).toBe(false);
    expect(quizReady({ quiz: { options: [OPT[0], OPT[1], {}] } })).toBe(false);
  });

  it('cardState adds pick, and the reveal reuses revealed and deeper', () => {
    expect(cardState({ again: false, revealed: false, deeperOpen: false, quiz: true, result: null })).toBe('pick');
    expect(cardState({ again: false, revealed: false, deeperOpen: false, quiz: true, result: 'wrong' })).toBe('revealed');
    expect(cardState({ again: false, revealed: false, deeperOpen: true, quiz: true, result: 'pass' })).toBe('deeper');
    expect(cardState({ again: false, revealed: false, deeperOpen: false })).toBe('first');
    expect(cardState({ again: false, revealed: false, deeperOpen: false, quiz: false, result: 'wrong' })).toBe('first');
  });
});

describe('quiz views (QUIZ-02, QUIZ-03)', () => {
  it('pick: three lettered options in the stored order, the prompt and Pass; no quip, no answer, no Continue', () => {
    const html = decoded(view(Q));
    expect(html).toContain('data-card-state="pick"');
    expect(html).toContain('data-question-kind="fixed"');
    expect(html).not.toContain('data-quiz-result');
    expect(html).toContain(QUIZ_UI.prompt);
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-labelledby="q-prompt-103"');
    expect(html).toContain('id="q-prompt-103"');
    const regions = ['>' + QUIZ_UI.letters[0] + '<', OPT[2].text, '>' + QUIZ_UI.letters[1] + '<', OPT[0].text, '>' + QUIZ_UI.letters[2] + '<', OPT[1].text, '>' + QUIZ_UI.pass + '<'];
    const idx = regions.map((r) => at(html, r));
    for (let i = 1; i < idx.length; i++) expect(idx[i], regions[i]).toBeGreaterThan(idx[i - 1]);
    expect(at(html, QCARD.question)).toBeLessThan(at(html, QUIZ_UI.prompt));
    expect(count(html, '<button')).toBe(4);
    expect(html).not.toContain(QCARD.quip);
    expect(html).not.toContain(QCARD.answer);
    expect(html).not.toContain('>' + QUESTION_UI.continue + '<');
    expect(html).not.toContain('>' + QUESTION_UI.showAnswer + '<');
    expect(html).not.toContain(QUESTION_UI.goDeeper);
    expect(html).not.toContain('aria-controls');
    expect(html).not.toContain('<li');
  });

  it('pick never shows the Correct answer words, a heading or a Your pick tag', () => {
    const text = plain(view(Q));
    [QUIZ_UI.correct, QUIZ_UI.yourPick, QUIZ_UI.notReformed, 'Fatalism', ...Object.values(QUIZ_UI.result)].forEach((s) => expect(text, s).not.toContain(s));
    expect(view(Q)).not.toContain('<svg');
  });

  it('pick on a trap shows the trap line between the question and the prompt, and still offers the options', () => {
    const html = decoded(view({ ...Q, at: 35, trapped: true }));
    const line = QUIZ_UI.trapped[35];
    expect(at(html, QCARD.question)).toBeLessThan(at(html, line));
    expect(at(html, line)).toBeLessThan(at(html, QUIZ_UI.prompt));
    expect(count(html, '<button')).toBe(4);
    expect(html).toContain('Slough of Despond');
    [65, 98].forEach((n) => expect(decoded(view({ ...Q, at: n, trapped: true })), 'space ' + n).toContain(QUIZ_UI.trapped[n]));
    expect(decoded(view({ ...Q, at: 35, trapped: false }))).not.toContain(line);
    expect(decoded(view({ ...Q }))).not.toContain(line);
  });

  it('pick on a shortcut space shows no continue note and no Continue, and the note comes back with Continue after the reveal', () => {
    const pick = decoded(view({ ...Q, at: 48, shortcut: true }));
    expect(pick).toContain('data-card-state="pick"');
    expect(pick).not.toContain(QUESTION_UI.shortcutNote);
    const done = decoded(view({ ...Q, at: 48, shortcut: true, pick: 1, result: 'correct' }));
    expect(at(done, QUESTION_UI.shortcutNote)).toBeLessThan(at(done, '>' + QUESTION_UI.continue + '<'));
  });

  it('reveal correct: the answer chip and the quip in the right block, Your pick once', () => {
    const html = decoded(view({ ...Q, pick: 1, result: 'correct' }));
    expect(html).toContain('data-card-state="revealed"');
    expect(html).toContain('data-quiz-result="correct"');
    expect(html).toContain('>' + QUIZ_UI.result.correct + '<');
    expect(count(html, '<li')).toBe(3);
    // Every revealed row carries one chip, and each chip's shape is a decorative svg.
    expect(count(html, '<svg')).toBe(3);
    expect(count(html, '<svg aria-hidden="true"')).toBe(3);
    expect(count(html, QUIZ_UI.tags.answer)).toBe(1);
    expect(count(html, QUIZ_UI.yourPick)).toBe(1);
    expect(at(html, OPT[0].text)).toBeLessThan(at(html, QUIZ_UI.tags.answer));
    expect(at(html, QUIZ_UI.tags.answer)).toBeLessThan(at(html, QUIZ_UI.yourPick));
    expect(at(html, QUIZ_UI.yourPick)).toBeLessThan(at(html, QCARD.quip));
    expect(at(html, QCARD.quip)).toBeLessThan(at(html, OPT[1].text));
    expect(count(html, QCARD.quip)).toBe(1);
    expect(html).toContain(`border:2px solid ${RIGHT_ROW_BORDER}`);
    expect(count(html, `border:2px solid ${RIGHT_ROW_BORDER}`)).toBe(1);
    expect(count(html, `background:${RIGHT_ROW_TINT}`)).toBe(1);
    expect(html).toContain(QCARD.answer);
    expect(html).toContain('>' + QUESTION_UI.goDeeper + '<');
    expect(html).toContain('>' + QUESTION_UI.continue + '<');
    expect(html).not.toContain('>' + QUIZ_UI.pass + '<');
    expect(html).not.toContain('role="group"');
  });

  it('reveal correct has no wrong-heading row on the correct block', () => {
    const html = decoded(view({ ...Q, pick: 1, result: 'correct' }));
    const rightBlock = html.slice(at(html, OPT[0].text), at(html, OPT[1].text));
    expect(rightBlock).not.toContain(QUIZ_UI.tags.tradition);
    expect(rightBlock).not.toContain('Fatalism');
  });

  it('reveal wrong: the common error chip and its label, its note with the parenthesized citation, Your pick on the wrong block', () => {
    const html = decoded(view({ ...Q, pick: 2, result: 'wrong' }));
    expect(html).toContain('data-quiz-result="wrong"');
    expect(html).toContain('>' + QUIZ_UI.result.wrong + '<');
    expect(count(html, QUIZ_UI.yourPick)).toBe(1);
    expect(at(html, OPT[1].text)).toBeLessThan(at(html, QUIZ_UI.tags.common));
    expect(at(html, QUIZ_UI.tags.common)).toBeLessThan(at(html, QUIZ_UI.yourPick));
    expect(at(html, QUIZ_UI.yourPick)).toBeLessThan(at(html, 'Fatalism'));
    expect(at(html, 'Fatalism')).toBeLessThan(at(html, 'Scripture ties the end to the means. '));
    expect(plain(html)).toContain('Scripture ties the end to the means. (' + citeLabel('wcf-3.6') + ')');
    expect(count(html, QUIZ_UI.tags.answer)).toBe(1);
    expect(plain(html)).not.toContain('()');
    // The picked wrong row has a neutral border and a neutral fill, never red.
    expect(count(html, `border:1px solid ${PICKED_BORDER}`)).toBe(1);
    expect(count(html, `background:${PICKED_ROW_TINT}`)).toBe(1);
  });

  it('reveal of a tradition option: the Another tradition chip and its name, with Your pick between them when it was picked', () => {
    const html = decoded(view({ ...Q, pick: 0, result: 'wrong' }));
    expect(count(html, QUIZ_UI.tags.tradition)).toBe(1);
    expect(at(html, OPT[2].text)).toBeLessThan(at(html, QUIZ_UI.tags.tradition));
    expect(at(html, QUIZ_UI.tags.tradition)).toBeLessThan(at(html, QUIZ_UI.yourPick));
    expect(at(html, QUIZ_UI.yourPick)).toBeLessThan(at(html, '>' + QUIZ_UI.traditionName.arminian + '<'));
    expect(plain(html)).toContain('This is what Arminians teach. (' + citeLabel('remon-4') + ')');
    const noPick = decoded(view({ ...Q, pick: 2, result: 'wrong' }));
    expect(count(noPick, QUIZ_UI.tags.tradition)).toBe(1);
    expect(count(noPick, '>' + QUIZ_UI.traditionName.arminian + '<')).toBe(1);
  });

  it('reveal after Pass: no Your pick, three blocks, the pass result line and the plain answer', () => {
    const html = decoded(view({ ...Q, pick: 'pass', result: 'pass' }));
    expect(html).toContain('data-quiz-result="pass"');
    expect(html).toContain('>' + QUIZ_UI.result.pass + '<');
    expect(html).not.toContain(QUIZ_UI.yourPick);
    expect(count(html, '<li')).toBe(3);
    expect(html).toContain(QCARD.answer);
    expect(html).toContain('>' + QUESTION_UI.goDeeper + '<');
  });

  it('the reveal keeps the pick order and the letters, and runs result line, blocks, answer, toggle, Continue', () => {
    const html = decoded(view({ ...Q, pick: 0, result: 'wrong' }));
    const regions = [QCARD.question, QUIZ_UI.result.wrong, '>A<', OPT[2].text, '>B<', OPT[0].text, '>C<', OPT[1].text, QCARD.answer, '>' + QUESTION_UI.goDeeper + '<', '>' + QUESTION_UI.continue + '<'];
    const idx = regions.map((r) => at(html, r));
    for (let i = 1; i < idx.length; i++) expect(idx[i], regions[i]).toBeGreaterThan(idx[i - 1]);
    expect(at(html, QUIZ_UI.result.wrong)).toBeLessThan(at(html, '>A<'));
  });

  it('the result line takes focus through its ref and the answer paragraph does not carry the result ref', () => {
    const tree = QuestionView({ ...BASE, ...Q, pick: 1, result: 'correct', resultRef: { current: null } });
    const focusable = elements(tree, 'p').filter((p) => p.props.tabIndex === -1);
    expect(focusable).toHaveLength(2);
    expect(focusable[0].props.ref ?? focusable[0].ref).toBeTruthy();
    expect(focusable[0].props.children).toBe(QUIZ_UI.result.correct);
  });

  it('reveal with Go deeper open: the panel in Phase 4 order, the toggle reads Show less, state deeper', () => {
    const html = decoded(view({ ...Q, pick: 1, result: 'correct', deeperOpen: true }));
    expect(html).toContain('data-card-state="deeper"');
    expect(html).toContain('>' + QUESTION_UI.showLess + '<');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('id="q-deeper-103"');
    expect(at(html, QCARD.answer)).toBeLessThan(at(html, '>' + QUESTION_UI.showLess + '<'));
    expect(at(html, '>' + QUESTION_UI.showLess + '<')).toBeLessThan(at(html, QUESTION_UI.talkItOver));
    expect(at(html, QUESTION_UI.talkItOver)).toBeLessThan(at(html, '>' + QUESTION_UI.continue + '<'));
    expect(count(html, '<li')).toBe(3);
    const afterPass = decoded(view({ ...Q, pick: 'pass', result: 'pass', deeperOpen: true }));
    expect(afterPass).toContain('data-card-state="deeper"');
    expect(afterPass).toContain(QUESTION_UI.talkItOver);
  });

  it('a record with fewer than three options renders the Phase 4 first view, with Continue', () => {
    const two = quizCard({ quiz: { options: OPT.slice(0, 2) } });
    const html = view({ card: two, quiz: true, order: [1, 0] });
    expect(html).toBe(view({ card: two, quiz: false }));
    const text = decoded(html);
    expect(text).toContain('data-card-state="first"');
    expect(text).toContain('>' + QUESTION_UI.showAnswer + '<');
    expect(text).toContain('>' + QUESTION_UI.continue + '<');
    expect(text).not.toContain('role="group"');
    expect(text).not.toContain(QUIZ_UI.pass);
  });

  it('quiz on with no quiz in the record, or a bad order, renders the Phase 4 first view', () => {
    expect(view({ quiz: true, order: ORDER })).toBe(view());
    expect(view({ ...Q, order: null })).toBe(view({ card: QCARD }));
    expect(view({ ...Q, order: [0, 1] })).toBe(view({ card: QCARD }));
    expect(view({ ...Q, order: [0, 0, 1] })).toBe(view({ card: QCARD }));
    expect(decoded(view({ ...Q, order: null }))).toContain('data-card-state="first"');
  });

  it('a repeat landing with quiz on equals the Phase 4 repeat view byte for byte', () => {
    expect(view({ ...Q, again: true })).toBe(view({ card: QCARD, again: true }));
    expect(view({ ...Q, again: true, pick: 1, result: 'correct' })).toBe(view({ card: QCARD, again: true }));
    expect(decoded(view({ ...Q, again: true }))).toContain('data-card-state="again"');
    expect(decoded(view({ ...Q, again: true }))).not.toContain('role="group"');
    expect(decoded(view({ ...Q, again: true, revealed: true }))).toBe(decoded(view({ card: QCARD, again: true, revealed: true })));
  });

  it('quiz off renders the Phase 4 card for card 103, whatever the quiz props say', () => {
    const states = [{}, { revealed: true }, { revealed: true, deeperOpen: true }, { again: true }];
    states.forEach((over) => {
      const off = view({ ...over, quiz: false, order: ORDER, pick: 1, result: 'correct', trapped: true });
      expect(off).toBe(view(over));
      const html = decoded(off);
      expect(html).not.toContain('role="group"');
      expect(html).not.toContain('data-quiz-result');
      expect(html).not.toContain(QUIZ_UI.pass);
      expect(html).not.toContain(QUIZ_UI.prompt);
    });
  });

  it('every quiz state has exactly three options or three blocks, and exactly one way forward', () => {
    const pick = decoded(view(Q));
    expect(count(pick, '<li')).toBe(0);
    expect(count(pick, '>' + QUIZ_UI.pass + '<')).toBe(1);
    [
      { pick: 0, result: 'wrong' },
      { pick: 1, result: 'correct' },
      { pick: 'pass', result: 'pass' },
      { pick: 1, result: 'correct', deeperOpen: true },
    ].forEach((over) => {
      const html = decoded(view({ ...Q, ...over }));
      expect(count(html, '<li')).toBe(3);
      expect(count(html, '>' + QUESTION_UI.continue + '<')).toBe(1);
    });
  });

  it('long option text and long notes wrap in every state and are never cut off', () => {
    const long = 'word '.repeat(80).trim();
    const card = quizCard({ quiz: { options: [{ text: long + ' right' }, { text: long + ' error', kind: 'error', label: 'A very long heading ' + long, note: [long + ' note '] }, { text: long + ' other', kind: 'tradition', note: [long + ' tradition '] }] } });
    const props = { card, quiz: true, order: ORDER, trapped: true, at: 35 };
    [{}, { pick: 2, result: 'wrong' }, { pick: 'pass', result: 'pass' }].forEach((over) => {
      const html = decoded(view({ ...props, ...over }));
      expect(html).toContain(long + ' right');
      expect(html).toContain('overflow-wrap:break-word');
      expect(/text-overflow|line-clamp|ellipsis|white-space:nowrap/i.test(html)).toBe(false);
    });
    expect(decoded(view({ ...props, pick: 2, result: 'wrong' }))).toContain('A very long heading ' + long);
  });

  it('renders the same text on every render of the same props, so a double render or a replay shows the same order', () => {
    const props = { ...Q, pick: 1, result: 'correct' };
    expect(view(props)).toBe(view(props));
    expect(view(Q)).toBe(view({ ...Q }));
    const a = plain(view({ ...Q, pick: 1, result: 'correct' }));
    const b = plain(view({ ...Q, pick: 0, result: 'wrong' }));
    const texts = [OPT[2].text, OPT[0].text, OPT[1].text];
    [a, b].forEach((t) => {
      const idx = texts.map((x) => t.indexOf(x));
      expect(idx).toEqual([...idx].sort((p, q) => p - q));
    });
  });

  it('a tap on option i sends i, and Pass sends pass; no element is a link', () => {
    const calls = [];
    const tree = QuestionView({ ...BASE, ...Q, onAnswer: (p) => calls.push(p) });
    const buttons = elements(tree, 'button');
    expect(buttons).toHaveLength(4);
    buttons.forEach((b) => b.props.onClick());
    expect(calls).toEqual([0, 1, 2, 'pass']);
    const html = view(Q);
    expect(/<a[\s>]/.test(html)).toBe(false);
    expect(html).not.toContain('href');
  });

  it('the pick view lists no quiz option as a link or a disabled control', () => {
    const html = view(Q);
    expect(html).not.toContain('disabled');
    expect(count(html, 'type="button"')).toBe(4);
  });
});

// ─── Phase 6.1: the answer tags on the reveal (D-15, D-16) ───

describe('the answer tags on the reveal (D-15, D-16, ACC-06, ACC-08)', () => {
  // One option of each kind, as test data. The Named heresy and its citation are the real ones (Pelagianism, Canons of
  // Dort III/IV.10); the Named error cites a real record whose quote holds its name.
  const RIGHT = { text: 'The right option text.' };
  const HERESY = { text: 'Heresy option text.', kind: 'error', label: 'No grace needed', tag: 'heresy', name: 'Pelagianism', nameIn: 'Pelagius', cite: 'dort-III/IV.10-pelagius', note: ['Heresy note.'] };
  const NAMED_ERROR = { text: 'Sourced error option text.', kind: 'error', label: 'Means not needed', tag: 'error', name: 'Hyper-Calvinism', cite: 'wcf-5.3', note: ['Named error note.'] };
  const COMMON = { text: 'Common option text.', kind: 'error', label: 'Fatalism', note: ['Common note.'] };
  const COMMON_BARE = { text: 'Bare option text.', kind: 'error', note: ['Bare note.'] };
  const TRADITION = { text: 'Tradition option text.', kind: 'tradition', tradition: 'catholic', note: ['Tradition note.'] };
  const ID = [0, 1, 2];
  const card = (...options) => quizCard({ quiz: { options } });
  const reveal = (c, over = {}) => decoded(view({ card: c, quiz: true, order: ID, pick: 0, result: 'correct', ...over }));
  // The rows of a reveal, each as { tag, chip, line, block }: the row's data-tag, its chip's data-tag-chip, the plain text
  // of its tag line, and the whole row.
  const rows = (html) =>
    html
      .split('<li')
      .slice(1)
      .map((block) => {
        const line = block.match(/<div[^>]*><span data-tag-chip=[\s\S]*?<\/div>/);
        return { tag: (block.match(/data-tag="([^"]*)"/) || [])[1], chip: (block.match(/data-tag-chip="([^"]*)"/) || [])[1], line: line ? plain(line[0]) : null, block };
      });
  const pelagian = '(' + citeLabel(HERESY.cite) + ')';

  it('reveals each of the five tag kinds with its own data-tag, chip label and shape', () => {
    const seen = [
      ...rows(reveal(card(RIGHT, HERESY, NAMED_ERROR))),
      ...rows(reveal(card(RIGHT, COMMON, TRADITION))),
    ];
    expect(new Set(seen.map((r) => r.tag))).toEqual(new Set(['answer', 'heresy', 'error', 'common', 'tradition']));
    for (const r of seen) {
      expect(r.chip, r.tag).toBe(r.tag);
      expect(r.line.startsWith(QUIZ_UI.tags[r.tag]), r.tag).toBe(true);
      expect(count(r.block, '<svg aria-hidden="true"'), r.tag).toBe(1);
    }
    // Five distinct shapes: a check (polyline), a diamond and a triangle (polygons), a circle and a square.
    const shape = (tag) => seen.find((r) => r.tag === tag).block.match(/<(polyline|polygon|circle|rect) [^>]*>/)[0];
    expect(shape('answer')).toMatch(/^<polyline /);
    expect(shape('heresy')).toContain('points="8,1 15,8 8,15 1,8"');
    expect(shape('error')).toContain('points="8,2 15,14 1,14"');
    expect(shape('common')).toMatch(/^<circle /);
    expect(shape('tradition')).toMatch(/^<rect /);
  });

  it('labels the right option The answer, with no name and no citation', () => {
    const [r] = rows(reveal(card(RIGHT, COMMON, TRADITION), { pick: 0, result: 'correct' }));
    expect(r.tag).toBe('answer');
    expect(r.line).toBe(QUIZ_UI.tags.answer + QUIZ_UI.yourPick);
    expect(rows(reveal(card(RIGHT, COMMON, TRADITION), { pick: 1, result: 'wrong' }))[0].line).toBe(QUIZ_UI.tags.answer);
    expect(r.block).toContain('data-correct="true"');
  });

  it('shows a Named heresy with its name and its citation in parentheses', () => {
    const [, r] = rows(reveal(card(RIGHT, HERESY, NAMED_ERROR)));
    expect(r.tag).toBe('heresy');
    expect(r.line).toBe(QUIZ_UI.tags.heresy + 'Pelagianism' + pelagian);
    expect(pelagian).toBe('(Canons of Dort III/IV.10)');
    expect(r.block).not.toContain('Pelagius');
  });

  it('shows a Named error with its name and its citation', () => {
    const [, , r] = rows(reveal(card(RIGHT, HERESY, NAMED_ERROR)));
    expect(r.tag).toBe('error');
    expect(r.line).toBe(QUIZ_UI.tags.error + 'Hyper-Calvinism' + '(' + citeLabel(NAMED_ERROR.cite) + ')');
  });

  it('shows a Common error with its short label only when it has one, and never a citation on the tag line', () => {
    const [, withLabel, bare] = rows(reveal(card(RIGHT, COMMON, COMMON_BARE)));
    expect(withLabel.tag).toBe('common');
    expect(withLabel.line).toBe(QUIZ_UI.tags.common + 'Fatalism');
    expect(bare.tag).toBe('common');
    expect(bare.line).toBe(QUIZ_UI.tags.common);
  });

  it('shows Another tradition with the tradition name, and never the word heresy or error on that row chip or name', () => {
    for (const tradition of ['arminian', 'catholic', 'lutheran']) {
      const [, r] = rows(reveal(card(RIGHT, { ...TRADITION, tradition }, COMMON)));
      expect(r.tag).toBe('tradition');
      expect(r.line).toBe(QUIZ_UI.tags.tradition + QUIZ_UI.traditionName[tradition]);
      expect(r.line).not.toMatch(/heresy|error/i);
    }
    expect(QUIZ_UI.tags.tradition).not.toMatch(/heresy|error/i);
  });

  it('reads a tradition option as Another tradition even when its record carries a heresy tag', () => {
    const sneaky = { ...TRADITION, tradition: 'arminian', tag: 'heresy', name: 'Arminianism', cite: 'dort-III/IV.10-pelagius' };
    const [, r] = rows(reveal(card(RIGHT, sneaky, COMMON)));
    expect(r.tag).toBe('tradition');
    expect(r.line).toBe(QUIZ_UI.tags.tradition + 'Arminian');
    expect(r.block).not.toContain('Arminianism');
  });

  it('reads an error option that carries a tag but no cite as a Common error with its label', () => {
    const { cite, ...noCite } = HERESY;
    const [, r] = rows(reveal(card(RIGHT, noCite, COMMON)));
    expect(r.tag).toBe('common');
    expect(r.line).toBe(QUIZ_UI.tags.common + 'No grace needed');
    expect(r.block).not.toContain('Pelagianism');
  });

  it('shows a Named heresy without its citation, and does not crash, when the cite record is missing', () => {
    const [, r] = rows(reveal(card(RIGHT, { ...HERESY, cite: 'no-such-cite' }, COMMON)));
    expect(r.tag).toBe('heresy');
    expect(r.line).toBe(QUIZ_UI.tags.heresy + 'Pelagianism');
  });

  it('puts Your pick beside the tag chip on the picked row only, and none after Pass', () => {
    const c = card(RIGHT, HERESY, TRADITION);
    const picked = rows(reveal(c, { pick: 1, result: 'wrong' }));
    expect(picked.map((r) => r.line.includes(QUIZ_UI.yourPick))).toEqual([false, true, false]);
    expect(picked[1].line).toBe(QUIZ_UI.tags.heresy + QUIZ_UI.yourPick + 'Pelagianism' + pelagian);
    expect(count(reveal(c, { pick: 'pass', result: 'pass' }), QUIZ_UI.yourPick)).toBe(0);
    expect(rows(reveal(c, { pick: 'pass', result: 'pass' })).map((r) => r.tag)).toEqual(['answer', 'heresy', 'tradition']);
  });

  it('shows no chip, name, citation or tag before a pick or a Pass', () => {
    const html = decoded(view({ card: card(RIGHT, HERESY, NAMED_ERROR), quiz: true, order: ID }));
    expect(html).toContain('data-card-state="pick"');
    expect(html).not.toContain('data-tag');
    expect(html).not.toContain('<svg');
    for (const s of [...Object.values(QUIZ_UI.tags), 'Pelagianism', 'Hyper-Calvinism', 'No grace needed', pelagian]) expect(plain(html), s).not.toContain(s);
  });

  it('keeps the right row green and the picked wrong row neutral, and uses red on the Named heresy chip only', () => {
    const html = reveal(card(RIGHT, HERESY, TRADITION), { pick: 2, result: 'wrong' });
    const [right, heresy, tradition] = rows(html);
    expect(right.block).toContain(`border:2px solid ${RIGHT_ROW_BORDER}`);
    expect(tradition.block).toContain(`border:1px solid ${PICKED_BORDER}`);
    expect(heresy.block).not.toContain(PICKED_BORDER);
    // No row border is red, and the heresy chip's own red border and fill are the only red in the markup.
    for (const r of [right, heresy, tradition]) expect(r.block.slice(0, r.block.indexOf('>'))).not.toMatch(/border:[^;]*rgba?\((2\d\d|1[5-9]\d),\s*\d{1,2},/);
    expect(heresy.block).toContain(`border:1px solid ${TAG.heresy.border}`);
    for (const r of [right, tradition]) expect(r.block).not.toContain(TAG.heresy.border);
  });

  it('reads the chip label from the copy module and the chip colors from the tokens', () => {
    const [, r] = rows(reveal(card(RIGHT, HERESY, NAMED_ERROR)));
    expect(r.block).toContain(`color:${TAG.heresy.text}`);
    expect(r.block).toContain(`background:${TAG.heresy.fill}`);
    expect(r.block).toContain(`border:1px solid ${TAG.heresy.border}`);
  });

  it('retires the two old headings from every reveal state', () => {
    const c = card(RIGHT, HERESY, TRADITION);
    for (const over of [{ pick: 0, result: 'correct' }, { pick: 1, result: 'wrong' }, { pick: 2, result: 'wrong' }, { pick: 'pass', result: 'pass' }, { pick: 1, result: 'wrong', deeperOpen: true }]) {
      const text = plain(view({ card: c, quiz: true, order: ID, ...over }));
      expect(text, JSON.stringify(over)).not.toContain(QUIZ_UI.correct);
      expect(text, JSON.stringify(over)).not.toContain(QUIZ_UI.notReformed);
    }
  });

  it('draws the real Brother Adam card with Pelagianism as the Named heresy', () => {
    const adam = QUESTIONS[8];
    const html = decoded(view({ at: 8, card: adam, quiz: true, order: ID, pick: 2, result: 'wrong' }));
    const [right, tradition, heresy] = rows(html);
    expect([right.tag, tradition.tag, heresy.tag]).toEqual(['answer', 'tradition', 'heresy']);
    expect(heresy.line).toBe(QUIZ_UI.tags.heresy + QUIZ_UI.yourPick + 'Pelagianism' + '(Canons of Dort III/IV.10)');
    expect(tradition.line).toBe(QUIZ_UI.tags.tradition + 'Arminian');
  });
});

describe('the bonus note in the footer (QUIZ-04, D-13 to D-16)', () => {
  const CORRECT = { ...Q, pick: 1, result: 'correct' };
  const B2 = { trapped: false, hop: null, steps: 2, to: 64 };
  const B1 = { trapped: false, hop: null, steps: 1, to: 132 };
  const B0 = { trapped: false, hop: null, steps: 0, to: 131 };
  const BHOP = { trapped: false, hop: 60, steps: 2, to: 64 };
  const BTRAP = { trapped: true, hop: null, steps: 0, to: 35 };
  const NOTES = [QUIZ_UI.bonusNote(2, 64), QUIZ_UI.bonusNote(1, 132), QUIZ_UI.noRoom, QUIZ_UI.shortcutBonus(60, 2, 64), QUIZ_UI.trappedCorrect, QUESTION_UI.shortcutNote];
  const continueAt = (html) => at(html, '>' + QUESTION_UI.continue + '<');

  it('a correct answer with 2 steps names the move above Continue and marks data-bonus 2', () => {
    const html = decoded(view({ ...CORRECT, bonus: B2 }));
    expect(html).toContain('data-bonus="2"');
    expect(count(html, QUIZ_UI.bonusNote(2, 64))).toBe(1);
    expect(at(html, QUIZ_UI.bonusNote(2, 64))).toBeLessThan(continueAt(html));
    NOTES.filter((n) => n !== QUIZ_UI.bonusNote(2, 64)).forEach((n) => expect(html, n).not.toContain(n));
  });

  it('a correct answer with 1 step says space, not spaces, and marks data-bonus 1', () => {
    const html = decoded(view({ ...CORRECT, bonus: B1 }));
    expect(html).toContain('data-bonus="1"');
    expect(html).toContain('moves ahead 1 space, to space 132.');
    expect(html).not.toContain('1 spaces');
    expect(at(html, QUIZ_UI.bonusNote(1, 132))).toBeLessThan(continueAt(html));
  });

  it('a correct answer with no room says the road is too short and marks data-bonus none', () => {
    const html = decoded(view({ ...CORRECT, bonus: B0 }));
    expect(html).toContain('data-bonus="none"');
    expect(count(html, QUIZ_UI.noRoom)).toBe(1);
    expect(at(html, QUIZ_UI.noRoom)).toBeLessThan(continueAt(html));
    expect(html).not.toContain('moves ahead');
  });

  it('a correct answer on a shortcut with room names the hop and then the walk, in one note', () => {
    const html = decoded(view({ ...CORRECT, at: 48, shortcut: true, bonus: BHOP }));
    expect(html).toContain('data-bonus="2"');
    expect(count(html, QUIZ_UI.shortcutBonus(60, 2, 64))).toBe(1);
    expect(html).not.toContain(QUESTION_UI.shortcutNote);
    expect(at(html, QUIZ_UI.shortcutBonus(60, 2, 64))).toBeLessThan(continueAt(html));
  });

  it('a correct answer on a shortcut with no room keeps the shortcut note and adds the too-short note after it', () => {
    const html = decoded(view({ ...CORRECT, at: 48, shortcut: true, bonus: { ...B0, hop: 60, to: 60 } }));
    expect(html).toContain('data-bonus="none"');
    expect(at(html, QUESTION_UI.shortcutNote)).toBeLessThan(at(html, QUIZ_UI.noRoom));
    expect(at(html, QUIZ_UI.noRoom)).toBeLessThan(continueAt(html));
  });

  it('a correct answer on a trap says well answered with no bonus, and marks data-bonus none', () => {
    const html = decoded(view({ ...CORRECT, at: 35, trapped: true, bonus: BTRAP }));
    expect(html).toContain('data-bonus="none"');
    expect(count(html, QUIZ_UI.trappedCorrect)).toBe(1);
    expect(at(html, QUIZ_UI.trappedCorrect)).toBeLessThan(continueAt(html));
    expect(html).not.toContain('moves ahead');
    expect(html).not.toContain(QUIZ_UI.noRoom);
  });

  it('a wrong answer or Pass on a plain space shows no note and no data-bonus', () => {
    [{ pick: 0, result: 'wrong' }, { pick: 'pass', result: 'pass' }].forEach((over) => {
      const html = decoded(view({ ...Q, ...over, bonus: B2 }));
      NOTES.forEach((n) => expect(html, n).not.toContain(n));
      expect(html).not.toContain('data-bonus');
      expect(html).toContain('>' + QUESTION_UI.continue + '<');
    });
  });

  it('a wrong answer or Pass on a shortcut shows the Phase 4 shortcut note and nothing about a bonus', () => {
    [{ pick: 0, result: 'wrong' }, { pick: 'pass', result: 'pass' }].forEach((over) => {
      const html = decoded(view({ ...Q, ...over, at: 48, shortcut: true, bonus: BHOP }));
      expect(count(html, QUESTION_UI.shortcutNote)).toBe(1);
      expect(html).not.toContain(QUIZ_UI.shortcutBonus(60, 2, 64));
      expect(html).not.toContain('data-bonus');
    });
  });

  it('the pick view shows no note and no data-bonus, even with a preview in hand', () => {
    const html = decoded(view({ ...Q, bonus: B2 }));
    NOTES.forEach((n) => expect(html, n).not.toContain(n));
    expect(html).not.toContain('data-bonus');
  });

  it('no empty paragraph is rendered when there is nothing to preview', () => {
    [{ ...Q, pick: 0, result: 'wrong' }, { ...Q, pick: 'pass', result: 'pass' }, { ...CORRECT }, { card: CARD }, { card: CARD, shortcut: true, revealed: true }].forEach((props) => {
      expect(/<p[^>]*><\/p>/.test(view(props))).toBe(false);
    });
  });

  it('a card with no quiz shows the Phase 4 note on a shortcut and no bonus note anywhere', () => {
    const html = decoded(view({ at: 48, shortcut: true, revealed: true, quiz: false, result: 'correct', bonus: BHOP }));
    expect(count(html, QUESTION_UI.shortcutNote)).toBe(1);
    expect(html).not.toContain('data-bonus');
    expect(html).not.toContain('moves ahead');
  });

  it('the note wraps in the footer: label size, muted, 8u above Continue, no clipping', () => {
    const html = decoded(view({ ...CORRECT, bonus: B2 }));
    const note = html.slice(html.lastIndexOf('<p', at(html, QUIZ_UI.bonusNote(2, 64))), at(html, QUIZ_UI.bonusNote(2, 64)));
    expect(note).toContain('overflow-wrap:break-word');
    expect(note).toContain('font-size:calc(14 * var(--t))');
    expect(note).toContain(`color:${TEXT_MUTED}`);
    expect(note).toContain('margin-bottom:calc(8 * var(--u))');
    expect(/text-overflow|line-clamp|ellipsis|white-space:nowrap|max-height|overflow:hidden/i.test(note)).toBe(false);
  });

  it('the view computes nothing: it prints the preview it was given, even one the walk would not give', () => {
    const html = decoded(view({ ...CORRECT, bonus: { trapped: false, hop: null, steps: 2, to: 9999 } }));
    expect(html).toContain(QUIZ_UI.bonusNote(2, 9999));
  });

  it('the default shell carries data-bonus on the dialog and the card, and reads the record preview', () => {
    const shell = (question) => decoded(renderToString(<QuestionCard question={question} onContinue={NOOP} onNext={NOOP} />));
    const rec = { qn: 1, at: 9999, kind: 'fixed', pid: null, again: false, to: null, quiz: true, order: ORDER, pick: 1, result: 'correct', trapped: false };
    const two = shell({ ...rec, bonus: B2 });
    expect(two).toMatch(/<dialog[^>]*data-bonus="2"/);
    expect(count(two, 'data-bonus="2"')).toBe(2);
    expect(two).toContain(QUIZ_UI.bonusNote(2, 64));
    expect(shell({ ...rec, bonus: B1 })).toMatch(/<dialog[^>]*data-bonus="1"/);
    expect(shell({ ...rec, bonus: B0 })).toMatch(/<dialog[^>]*data-bonus="none"/);
    expect(shell({ ...rec, bonus: BTRAP, trapped: true })).toMatch(/<dialog[^>]*data-bonus="none"/);
    expect(shell({ ...rec, result: 'wrong', pick: 0, bonus: B2 })).not.toContain('data-bonus');
    expect(shell({ ...rec, pick: null, result: null, bonus: B2 })).not.toContain('data-bonus');
    expect(shell({ ...rec, bonus: null })).toMatch(/<dialog[^>]*data-bonus="none"/);
  });
});

describe('pool card header (D-06)', () => {
  const poolView = (over = {}) => view({ kind: 'pool', card: structuredClone(CARD), ...over });

  it('shows the shared name as the heading, a gold ? icon and no space icon or name', () => {
    const html = decoded(poolView());
    expect(html).toContain('data-question-kind="pool"');
    expect(html).toMatch(/<h2[^>]*id="q-title-103"[^>]*>A Wayside Question<\/h2>/);
    expect(html).toContain(WAYSIDE.name);
    expect(html).toMatch(new RegExp(`<span aria-hidden="true"[^>]*color:${ACCENT}[^>]*>\\?</span>`));
    expect(html).not.toContain(SPACE_TEXT.landmark[103].icon);
    expect(html).not.toContain('Sea of Providence');
    expect(html).toContain(QUESTION_UI.frame);
    expect(html).toContain(CARD.question);
    expect(html).toContain('data-card-state="first"');
  });

  it('with no record it shows the shared name and Continue only', () => {
    const html = decoded(view({ kind: 'pool', card: undefined }));
    expect(html).toContain('data-question-kind="pool"');
    expect(html).toContain('>' + WAYSIDE.name + '<');
    expect(html).toContain('>' + QUESTION_UI.continue + '<');
    expect(html).not.toContain(QUESTION_UI.frame);
    expect(html).not.toContain(QUESTION_UI.showAnswer);
    expect(html).not.toContain('<h3');
  });

  it('with kind omitted it is a fixed card with its own icon and name, no ? and no shared name', () => {
    const html = decoded(view());
    expect(html).toContain('data-question-kind="fixed"');
    expect(html).toContain('Sea of Providence');
    expect(html).toContain(SPACE_TEXT.landmark[103].icon);
    expect(html).not.toMatch(/>\?</);
    expect(html).not.toContain(WAYSIDE.name);
  });

  it('a pool card opens in the quiz pick state under the same header', () => {
    const html = decoded(view({ kind: 'pool', ...Q }));
    expect(html).toContain('data-card-state="pick"');
    expect(html).toContain('data-question-kind="pool"');
    expect(html).toContain('>' + WAYSIDE.name + '<');
    expect(html).toContain(QUIZ_UI.prompt);
    expect(html).not.toContain('Sea of Providence');
  });

  it('a pool card reveals like any card without a quiz', () => {
    expect(decoded(poolView({ revealed: true }))).toContain('data-card-state="revealed"');
  });
});

describe('the default shell with quiz records (QUIZ-02, D-06)', () => {
  const shell = (question, extra = {}) => decoded(renderToString(<QuestionCard question={question} onContinue={NOOP} onNext={NOOP} {...extra} />));
  const rec = { qn: 1, at: 9999, kind: 'fixed', pid: null, again: false, to: null, quiz: true, order: ORDER, pick: null, result: null, trapped: false };

  it('a fixed record with a quiz opens the dialog in the pick state with the question kind hook', () => {
    const html = shell(rec);
    expect(html).toMatch(/<dialog[^>]*data-card-state="pick"/);
    expect(html).toMatch(/<dialog[^>]*data-question-kind="fixed"/);
    expect(html).not.toMatch(/<dialog[^>]*data-quiz-result/);
    expect(html).toContain('A local space question?');
    expect(html).toContain(QUIZ_UI.prompt);
    expect(count(html, '<button')).toBe(4);
  });

  it('after the answer the dialog and the card both carry data-quiz-result', () => {
    const html = shell({ ...rec, pick: 0, result: 'wrong' });
    expect(html).toMatch(/<dialog[^>]*data-card-state="revealed"/);
    expect(html).toMatch(/<dialog[^>]*data-quiz-result="wrong"/);
    expect(count(html, 'data-quiz-result="wrong"')).toBe(2);
    expect(html).toContain('>' + QUIZ_UI.result.wrong + '<');
  });

  it('a pool record reads POOL[pid]: the shared name, the ? icon and the pool pick state', () => {
    const html = shell({ ...rec, at: 5, kind: 'pool', pid: 0 });
    expect(html).toMatch(/<dialog[^>]*data-question-kind="pool"/);
    expect(html).toMatch(/<dialog[^>]*data-card-state="pick"/);
    expect(html).toContain('A local pool question?');
    expect(html).toContain('>' + WAYSIDE.name + '<');
    expect(html).toMatch(/<span aria-hidden="true"[^>]*>\?<\/span>/);
  });

  it('a pool record with no card at its pid shows the shared name and Continue only', () => {
    const html = shell({ ...rec, at: 5, kind: 'pool', pid: 77, quiz: false, order: null });
    expect(html).toMatch(/<dialog[^>]*data-question-kind="pool"/);
    expect(html).toContain('>' + WAYSIDE.name + '<');
    expect(html).toContain('>' + QUESTION_UI.continue + '<');
    expect(html).not.toContain(QUESTION_UI.frame);
  });

  it('a quiz record whose card has no quiz, or a record with quiz false, renders the Phase 4 first state', () => {
    expect(shell({ ...rec, at: 9998 })).toMatch(/<dialog[^>]*data-card-state="first"/);
    expect(shell({ ...rec, quiz: false, order: null })).toMatch(/<dialog[^>]*data-card-state="first"/);
    expect(shell({ ...rec, at: 9998 })).toContain('>' + QUESTION_UI.continue + '<');
  });

  it('a repeat record with quiz false opens the Phase 4 repeat state even though the card has a quiz', () => {
    expect(shell({ ...rec, again: true, quiz: false, order: null })).toMatch(/<dialog[^>]*data-card-state="again"/);
  });

  it('a record from the earlier shape, without quiz fields, still renders the Phase 4 card', () => {
    expect(shell({ at: 103, again: false, to: null })).toMatch(/<dialog[^>]*data-card-state="first"/);
    expect(shell({ at: 103, again: false, to: null })).toMatch(/<dialog[^>]*data-question-kind="fixed"/);
  });
});

describe('the card source holds no timer, clock, score or penalty (QUIZ-02, QUIZ-05, Pitfall 12)', () => {
  const card = read('./QuestionCard.jsx');

  it('has no repeating timer, no clock read and exactly one timeout, the 0 ms focus restore', () => {
    expect(/setInterval|requestAnimationFrame|Date\.now|new Date|performance\.now/.test(card)).toBe(false);
    expect(card.match(/setTimeout\(/g)).toHaveLength(1);
    expect(/setTimeout\([^;]*,\s*0\)/.test(card)).toBe(true);
  });

  it('keeps no score, tally or countdown', () => {
    expect(/countdown|score|tally|penalt/i.test(card)).toBe(false);
  });

  it('reads every quiz label through QUIZ_UI and holds no raw HTML sink', () => {
    expect(card).toContain('QUIZ_UI.');
    expect(card).not.toContain('dangerouslySetInnerHTML');
    expect(card).toContain('POOL[question.pid]');
  });

  it('never uses outline none on a button, in any rendered state', () => {
    [Q, { ...Q, pick: 1, result: 'correct' }, { ...Q, pick: 'pass', result: 'pass' }, {}].forEach((over) => expect(/<button[^>]*outline/.test(view(over))).toBe(false));
    expect(card.match(/outline:\s*'none'/g)).toHaveLength(3);
  });
});

describe('first focus when the card opens (G-05-2, UI-SPEC)', () => {
  // Fake dialog and focus targets that push into one calls array, as the continueTurn tests do (no jsdom).
  const fakeDialog = (calls, open = false) => ({
    open,
    showModal() {
      calls.push('showModal');
      this.open = true;
    },
  });
  const target = (calls, name) => ({ focus: () => calls.push(name) });

  // Every element in a React element tree whose ref prop is the given ref object (React 19 keeps ref in props).
  function withRef(node, ref, out = []) {
    if (Array.isArray(node)) node.forEach((n) => withRef(n, ref, out));
    else if (node && typeof node === 'object' && node.props) {
      if (node.props.ref === ref) out.push(node);
      withRef(node.props.children, ref, out);
    }
    return out;
  }
  const textOf = (node) => {
    if (Array.isArray(node)) return node.map(textOf).join('');
    if (node && typeof node === 'object' && node.props) return textOf(node.props.children);
    return typeof node === 'string' || typeof node === 'number' ? String(node) : '';
  };
  const owners = (props) => {
    const firstRef = { current: null };
    return withRef(QuestionView({ ...BASE, ...props, firstRef }), firstRef);
  };

  it('openCard shows the dialog once, then focuses the first target and no other', () => {
    const calls = [];
    openCard(fakeDialog(calls), target(calls, 'a'), target(calls, 'b'), target(calls, 'c'));
    expect(calls).toEqual(['showModal', 'a']);
  });

  it('openCard falls through to the first target that exists and can take focus', () => {
    let calls = [];
    openCard(fakeDialog(calls), null, target(calls, 'b'), target(calls, 'c'));
    expect(calls).toEqual(['showModal', 'b']);
    calls = [];
    openCard(fakeDialog(calls), null, null, target(calls, 'c'));
    expect(calls).toEqual(['showModal', 'c']);
    calls = [];
    openCard(fakeDialog(calls), {}, undefined, target(calls, 'c'));
    expect(calls).toEqual(['showModal', 'c']);
  });

  it('openCard leaves an already open dialog alone (the second run of the mount effect under StrictMode)', () => {
    const calls = [];
    openCard(fakeDialog(calls, true), target(calls, 'a'), target(calls, 'b'));
    expect(calls).toEqual([]);
  });

  it('openCard with no usable target still shows the dialog and does not throw', () => {
    const calls = [];
    expect(() => openCard(fakeDialog(calls))).not.toThrow();
    expect(() => openCard(fakeDialog(calls), null, undefined, {})).not.toThrow();
    expect(calls).toEqual(['showModal', 'showModal']);
  });

  it('openCard with no dialog, or a dialog that cannot show itself, does not throw and moves no focus', () => {
    const calls = [];
    expect(() => {
      openCard(null, target(calls, 'a'));
      openCard(undefined, target(calls, 'a'));
      openCard({ open: false }, target(calls, 'a'));
    }).not.toThrow();
    expect(calls).toEqual([]);
  });

  it('the pick state puts firstRef on the first option button only, never on Pass', () => {
    const found = owners({ ...Q });
    expect(found).toHaveLength(1);
    expect(found[0].type).toBe('button');
    expect(textOf(found[0])).toBe(QUIZ_UI.letters[0] + OPT[ORDER[0]].text);
  });

  it('a trapped pick at space 35 puts firstRef on the first option button too', () => {
    const found = owners({ ...Q, at: 35, trapped: true });
    expect(found).toHaveLength(1);
    expect(textOf(found[0])).toBe(QUIZ_UI.letters[0] + OPT[ORDER[0]].text);
  });

  it('no quiz reveal state carries firstRef', () => {
    [
      { ...Q, pick: 1, result: 'correct' },
      { ...Q, pick: 'pass', result: 'pass' },
      { ...Q, pick: 1, result: 'correct', deeperOpen: true },
      { ...Q, pick: 'pass', result: 'pass', deeperOpen: true },
    ].forEach((over) => expect(owners(over)).toHaveLength(0));
  });

  it('the Phase 4 first state puts firstRef on Show the answer, not on Continue', () => {
    const found = owners({});
    expect(found).toHaveLength(1);
    expect(textOf(found[0])).toBe(QUESTION_UI.showAnswer);
  });

  it('the repeat state puts firstRef on Show answer again', () => {
    const found = owners({ again: true });
    expect(found).toHaveLength(1);
    expect(textOf(found[0])).toBe(QUESTION_UI.showAnswerAgain);
  });

  it('the Phase 4 revealed and deeper states carry no firstRef', () => {
    [{ revealed: true }, { revealed: true, deeperOpen: true }, { again: true, revealed: true }].forEach((over) => expect(owners(over)).toHaveLength(0));
  });

  it('a record whose quiz is not ready, under quiz true, opens on Show the answer', () => {
    const found = owners({ quiz: true, order: ORDER });
    expect(found).toHaveLength(1);
    expect(textOf(found[0])).toBe(QUESTION_UI.showAnswer);
  });

  it('a missing record names no first control', () => {
    expect(owners({ card: undefined })).toHaveLength(0);
  });

  it('the card source shows the dialog in exactly one place, and both call sites pass the focus targets in spec order', () => {
    const card = read('./QuestionCard.jsx');
    expect(card.match(/\.showModal\(\)/g)).toHaveLength(1);
    expect(card.split('openCard(dialogRef.current, firstRef.current, resultRef.current, answerRef.current)').length - 1).toBe(2);
  });
});

// ─── Phase 6: every size on the scale (LAY-02, UI-SPEC Typography and Spacing) ───

describe('the card is on the scale units', () => {
  // Every inline style in the HTML, each with the text that directly follows its element's open tag.
  const styles = (html) => [...decoded(html).matchAll(/style="([^"]*)"[^>]*>([^<]*)/g)].map((m) => ({ style: m[1], text: m[2] }));
  const prop = (style, name) => {
    const m = style.match(new RegExp(`(?:^|;)${name}:([^;]+)`));
    return m ? m[1] : null;
  };
  const QZ = { card: quizCard(), quiz: true, order: ORDER };
  const STATES = {
    first: {},
    'revealed with Go deeper open': { revealed: true, deeperOpen: true },
    again: { again: true },
    'quiz pick': { ...QZ },
    'quiz reveal with Go deeper open': { ...QZ, pick: 1, result: 'correct', deeperOpen: true, bonus: { trapped: false, hop: null, steps: 2, to: 64 } },
    'quiz reveal, wrong': { ...QZ, pick: 0, result: 'wrong' },
    'fallback with no record': { at: 4, card: undefined },
  };

  Object.entries(STATES).forEach(([name, over]) => {
    it(`${name}: every font size is one of the four sizes in text units, and every text color is on the list`, () => {
      [view(over), view({ ...over, layout: 'sheet' })].forEach((html) => {
        const all = styles(html);
        const sizes = all.map((s) => prop(s.style, 'font-size')).filter((v) => v !== null);
        expect(sizes.length).toBeGreaterThan(1);
        expect([...new Set(sizes)].filter((v) => !FONT_SIZES.includes(v))).toEqual([]);
        expect(/font-size:[^;"]*px/.test(html)).toBe(false);
        const colors = all.map((s) => prop(s.style, 'color')).filter((v) => v !== null);
        expect(colors.length).toBeGreaterThan(0);
        expect([...new Set(colors)].filter((c) => !TEXT_COLORS.includes(c))).toEqual([]);
        RETIRED_TEXT_COLORS.forEach((c) => expect(html.toLowerCase()).not.toContain(c));
      });
    });
  });

  it('the overlay frame is min(640u, 100vw - 64u) wide and at most 100dvh - 76u tall, with 16u corners (decision 1A, plan 06.1-07)', () => {
    const frame = decoded(view());
    const tag = frame.slice(0, frame.indexOf('>'));
    expect(tag).toContain('width:min(calc(640 * var(--u)), calc(100vw - calc(64 * var(--u))))');
    expect(tag).toContain('max-height:calc(100dvh - calc(76 * var(--u)))');
    expect(tag).toContain('border-radius:calc(16 * var(--u))');
    expect(tag).toContain('border:1px solid ' + EDGE_GOLD);
    expect(tag).not.toContain('560px');
  });

  // Decision 1A (2026-12-07): the card starts below the dialog's Sound button (8u from the top, 44u tall, an 8u gap).
  it('the overlay scrim pads the card by 60u at the top and 16u on the other sides', () => {
    const html = decoded(renderToString(<QuestionCard question={{ at: 103, again: false, to: null }} onContinue={NOOP} onNext={NOOP} />));
    const i = html.indexOf('<div');
    expect(html.slice(i, html.indexOf('>', i))).toContain('padding:calc(60 * var(--u)) calc(16 * var(--u)) calc(16 * var(--u))');
  });

  // The frame's shadow ends in EDGE_LIGHT, a 1px inner hairline of light. The top bar is a 3px border of the space's color on an empty element, a decoration rather than a layout size.
  it('no padding, margin, gap, width, height, radius or letter-spacing is in pixels; only 1px and 2px borders are', () => {
    ['first', 'revealed with Go deeper open', 'quiz pick', 'quiz reveal with Go deeper open'].forEach((name) => {
      const html = view(STATES[name]);
      const px = [...decoded(html).matchAll(/([a-z-]+):([^;"]*\dpx[^;"]*)/g)].map((m) => m[1] + ':' + m[2]);
      // 'border-radius:9999px' is RADIUS.full, the pill of an answer tag chip, a shape and not a layout size. The link underline's 2px offset and 1px thickness (UI-SPEC) are hairline decoration, like the 1px and 2px borders.
      expect(px.filter((d) => !/^border(-top|-left|-right|-bottom)?:[12]px solid /.test(d) && !/^border-top:3px solid #[0-9A-Fa-f]{6}$/.test(d) && d !== 'border-radius:9999px' && d !== 'text-underline-offset:2px' && d !== 'text-decoration-thickness:1px' && d !== 'box-shadow:' + ELEV_2 + ', ' + EDGE_LIGHT)).toEqual([]);
    });
  });

  it('marks the Continue button for the press motion and the right option in the quiz reveal', () => {
    expect(count(decoded(view({ revealed: true })), 'data-press=""')).toBe(1);
    const reveal = decoded(view({ ...QZ, pick: 1, result: 'correct' }));
    expect(count(reveal, 'data-correct="true"')).toBe(1);
    const right = reveal.slice(reveal.indexOf('data-correct="true"'));
    expect(right.slice(0, right.indexOf('</li>'))).toContain(OPT[0].text);
    expect(count(decoded(view({ ...QZ })), 'data-press')).toBe(0);
    expect(count(decoded(view({ ...QZ })), 'data-correct')).toBe(0);
  });

  it('the card source reads its look from the tokens module', () => {
    const src = read('./QuestionCard.jsx');
    expect(src).toContain("from './ui/tokens.js'");
    expect(src).not.toContain('560px');
    expect(/'\d+px'/.test(src.replace(/'[12]px solid [^']*'/g, ''))).toBe(false);
  });
});

// ─── Plan 06.1-07: the card in cinematic glass (D-07) ───

describe('the card shell in cinematic glass (plan 06.1-07, D-07)', () => {
  const css = read('./app.css');
  const src = read('./QuestionCard.jsx');
  const frameTag = (html) => {
    const d = decoded(html);
    return d.slice(0, d.indexOf('>'));
  };

  it('the frame is CARD glass with the panel radius, a 1px EDGE_GOLD border and no hatch overlay', () => {
    [view(), view({ layout: 'sheet' })].forEach((html) => {
      const tag = frameTag(html);
      expect(tag).toContain('background:' + CARD_GLASS);
      expect(tag).toContain('1px solid ' + EDGE_GOLD);
      expect(tag).not.toContain('2px solid');
      expect(decoded(html)).not.toContain('repeating-linear-gradient');
    });
    expect(src).not.toContain('HATCH');
  });

  it('draws a 3px top bar in the space color, and none when no color is known', () => {
    Object.entries(CHX).forEach(([name, hex]) => {
      const html = decoded(view({ spaceColor: name }));
      expect(count(html, 'data-top-bar=""')).toBe(1);
      const bar = html.slice(html.indexOf('data-top-bar=""'));
      expect(bar.slice(0, bar.indexOf('>'))).toContain('border-top:3px solid ' + hex);
    });
    expect(decoded(view())).not.toContain('data-top-bar');
    expect(decoded(view({ spaceColor: 'chartreuse' }))).not.toContain('data-top-bar');
    expect(decoded(view({ spaceColor: '__proto__' }))).not.toContain('data-top-bar');
  });

  it('the top bar is the first child of the frame, so the body stays its second child', () => {
    const html = decoded(view({ spaceColor: 'green' }));
    const afterFrame = html.slice(html.indexOf('>') + 1);
    expect(afterFrame.startsWith('<div aria-hidden="true" data-top-bar=""')).toBe(true);
  });

  it('the space name is Cinzel Heading in ACCENT, the question stays in the body family, the quip is italic TEXT_MUTED', () => {
    const html = decoded(view());
    const h2 = html.slice(html.indexOf('<h2'), html.indexOf('</h2>'));
    expect(h2).toContain('font-family:' + FONT_DISPLAY);
    expect(h2).toContain('font-size:' + SIZE.heading);
    expect(h2).toContain('font-weight:700');
    expect(h2).toContain('color:' + ACCENT);
    expect(h2).not.toContain('text-transform');
    const h3 = html.slice(html.indexOf('<h3'), html.indexOf('</h3>'));
    expect(h3).not.toContain('font-family');
    expect(h3).toContain('font-weight:700');
    const quip = html.slice(html.lastIndexOf('<p', html.indexOf(CARD.quip)), html.indexOf(CARD.quip));
    expect(quip).toContain('font-style:italic');
    expect(quip).toContain('color:' + TEXT_MUTED);
  });

  it('every quiz option row is 56u high at least, 12u round, faint fill, 1px EDGE_GOLD border and marked data-option-row', () => {
    const html = decoded(view({ ...Q }));
    const rows = [...html.matchAll(/<button[^>]*data-option-row=""[^>]*>/g)].map((m) => m[0]);
    expect(rows).toHaveLength(3);
    rows.forEach((tag) => {
      expect(tag).toContain('min-height:calc(56 * var(--u))');
      expect(tag).toContain('border-radius:calc(12 * var(--u))');
      expect(tag).toContain('background:' + ROW_TINT);
      expect(tag).toContain('border:1px solid ' + EDGE_GOLD);
      expect(tag).not.toMatch(/(^|[;"\s])height:/);
    });
    expect(count(html, 'data-option-row')).toBe(3);
    // Pass and Show the answer are not option rows.
    expect(count(decoded(view({ ...Q })), '>' + QUIZ_UI.pass + '<')).toBe(1);
  });

  it('the letter chip is 32u round with a 1px ACCENT border and a Cinzel numeral', () => {
    const html = decoded(view({ ...Q }));
    const chips = [...html.matchAll(/<span style="[^"]*width:calc\(32 \* var\(--u\)\)[^"]*">/g)].map((m) => m[0]);
    expect(chips).toHaveLength(3);
    chips.forEach((tag) => {
      expect(tag).toContain('border-radius:50%');
      expect(tag).toContain('border:1px solid ' + ACCENT);
      expect(tag).toContain('font-family:' + FONT_DISPLAY);
      expect(tag).toContain('font-weight:700');
      expect(tag).toContain('height:calc(32 * var(--u))');
    });
  });

  it('app.css gives an option row its hover and press rule before the reduced-motion block, changing no text color', () => {
    const rule = css.match(/\[data-option-row\]:hover, \[data-option-row\]:active \{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toContain('border-color: #d9b46a');
    expect(rule[1]).toContain('background-color: rgba(217,180,106,0.12)');
    expect(rule[1]).not.toMatch(/(^|[\s;])color:/);
    expect(css.indexOf('[data-option-row]:hover')).toBeLessThan(css.indexOf('@media (prefers-reduced-motion'));
  });

  it('a revealed option with a long name and a long citation wraps and never truncates', () => {
    const LONG_NAME = 'Antidisestablishmentarianistic'.repeat(4);
    const CITE_ID = 'dort-III/IV.10-pelagius';
    const reveal = (options) => decoded(view({ card: quizCard({ quiz: { options } }), quiz: true, order: [0, 1, 2], pick: 1, result: 'wrong' }));
    const common = reveal([OPT[0], { text: 'A wrong answer.', kind: 'error', label: LONG_NAME, note: ['x'] }, OPT[2]]);
    const named = reveal([OPT[0], { text: 'A wrong answer.', kind: 'error', tag: 'heresy', name: LONG_NAME, cite: CITE_ID, note: ['x'] }, OPT[2]]);
    // The span that carries the long name and the span that carries the citation each wrap on any character run.
    const spanOf = (html, needle) => {
      const at = html.indexOf(needle);
      expect(at, needle).toBeGreaterThan(-1);
      const open = html.lastIndexOf('<span', at);
      return html.slice(open, html.indexOf('>', open));
    };
    expect(spanOf(common, LONG_NAME)).toContain('overflow-wrap:break-word');
    expect(spanOf(named, LONG_NAME)).toContain('overflow-wrap:break-word');
    expect(spanOf(named, '(' + citeLabel(CITE_ID) + ')')).toContain('overflow-wrap:break-word');
    // The tag line that holds them wraps too, and the chips and rows set only a minimum height.
    const lineOf = (html) => {
      const chip = html.indexOf('data-tag-chip');
      const open = html.lastIndexOf('<div', chip);
      return html.slice(open, html.indexOf('>', open));
    };
    expect(lineOf(common)).toContain('overflow-wrap:break-word');
    expect(lineOf(named)).toContain('overflow-wrap:break-word');
    [common, named].forEach((h) => {
      expect(/text-overflow|white-space:nowrap|line-clamp|ellipsis/i.test(h)).toBe(false);
      expect([...h.matchAll(/<li [^>]*style="([^"]*)"/g)].every((m) => !/(^|;)height:/.test(m[1]))).toBe(true);
      expect([...h.matchAll(/data-tag-chip="[a-z]+"\s+style="([^"]*)"/g)].every((m) => /min-height:/.test(m[1]) && !/(^|;)height:/.test(m[1]))).toBe(true);
    });
  });
});

describe('the "Where translations differ" note on the scripture card (BIB-06, BIB-04, D-10, D-11, D-15)', () => {
  const ACTS = QUESTIONS[17];
  const NOTE = DIFFERENCES.notes.find((n) => n.ref === 'Acts 13:48');
  const open = (over = {}) => decoded(view({ at: 17, card: ACTS, revealed: true, deeperOpen: true, ...over }));
  // The note's own markup: from its container tag to the Talk it over label that follows it.
  const noteOf = (html) => {
    const at = html.indexOf('data-diff-note="Acts 13:48"');
    if (at < 0) return null;
    return html.slice(html.lastIndexOf('<div', at), html.indexOf(QUESTION_UI.talkItOver, at));
  };

  it('card 17 cites Acts 13:48 in Go deeper', () => {
    expect(JSON.stringify(ACTS.deeper)).toContain('bsb-acts-13-48');
  });

  it('renders the heading, the phrase line and the why sentence after the verse block and before Talk it over', () => {
    const html = open();
    const block = noteOf(html);
    expect(block).not.toBeNull();
    const text = plain(block);
    expect(text).toContain(DIFFERENCES.heading);
    expect(text).toContain(DIFFERENCES.line(NOTE));
    expect(text).toContain(NOTE.why);
    const at = html.indexOf('data-diff-note=');
    expect(html.indexOf('data-verse-translation=')).toBeGreaterThan(-1);
    expect(html.lastIndexOf('data-verse-translation=', at)).toBeGreaterThan(-1);
    expect(at).toBeLessThan(html.indexOf(QUESTION_UI.talkItOver));
  });

  it('has the compare block treatment: 16u margin, 16u padding, a top border', () => {
    const block = noteOf(open());
    const style = /^<div [^>]*style="([^"]*)"/.exec(block)[1];
    expect(style).toContain('border-top:1px solid');
    expect(style).toMatch(/margin-top:/);
    expect(style).toMatch(/padding-top:/);
  });

  it('holds exactly one anchor, "(NET)" to netbible.org in a new tab, placed after "appointed" and before "ordained"', () => {
    const block = noteOf(open());
    const anchors = [...block.matchAll(/<a\b([^>]*)>(.*?)<\/a>/g)];
    expect(anchors).toHaveLength(1);
    const [, attrs, label] = anchors[0];
    expect(label).toBe('(NET)');
    expect(attrs).toContain('href="' + NET_LINK + '"');
    expect(NET_LINK).toBe('https://netbible.org');
    expect(attrs).toContain('target="_blank"');
    expect(attrs).toContain('rel="noopener noreferrer"');
    const at = block.indexOf('<a ');
    expect(block.indexOf('appointed')).toBeLessThan(at);
    expect(block.indexOf('ordained')).toBeGreaterThan(at);
  });

  it('is the same markup in bsb, kjv and net', () => {
    const [a, b, c] = TRANSLATION_IDS.map((id) => noteOf(open({ translation: id })));
    expect(a).toBe(b);
    expect(b).toBe(c);
  });

  it('while offline, the anchor is followed by one needs-internet label; online it is not', () => {
    const offline = noteOf(open({ online: false }));
    expect([...offline.matchAll(/data-needs-internet/g)]).toHaveLength(1);
    expect(offline.indexOf('data-needs-internet')).toBeGreaterThan(offline.indexOf('</a>'));
    expect(offline.indexOf('data-needs-internet')).toBeLessThan(offline.indexOf('ordained'));
    expect(noteOf(open({ online: true }))).not.toContain('data-needs-internet');
    expect(noteOf(open())).not.toContain('data-needs-internet');
  });
});
