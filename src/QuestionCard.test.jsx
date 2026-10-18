import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderToString } from 'react-dom/server';
import QuestionCard, { QuestionView, cardState, continueTurn } from './QuestionCard.jsx';
import { QUESTIONS, CITES, citeLabel } from './content/questions.js';
import { QUESTION_UI } from './content/copy.js';

// Render tests for the question card (QST-05, QST-07, QST-09). The view is pure, so every state renders from
// props alone under renderToString in the node environment; there is no jsdom.

const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

const CARD = QUESTIONS[103];
const NOOP = () => {};
const BASE = { at: 103, card: CARD, again: false, shortcut: false, revealed: false, deeperOpen: false, onReveal: NOOP, onToggleDeeper: NOOP, onContinue: NOOP };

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
      verse.quote,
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
    expect(text).toContain(CITES[CARD.deeper.verse].quote);
    expect(text).toContain('Acts 27:31 (BSB)');
    ['wcf-3.6', 'wcf-5.2', 'bsb-acts-27-22'].forEach((id) => expect(text, id).toContain('(' + citeLabel(id) + ')'));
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
    const verse = html.indexOf(CITES[card.deeper.verse].quote);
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

  it('the card holds no anchor element and no href, in source or in any rendered state', () => {
    expect(/<a[\s>]/.test(card)).toBe(false);
    expect(card).not.toContain('href');
    [{}, { revealed: true, deeperOpen: true }, { again: true }].forEach((over) => {
      const html = view(over);
      expect(/<a[\s>]/.test(html)).toBe(false);
      expect(html).not.toContain('href');
    });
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
