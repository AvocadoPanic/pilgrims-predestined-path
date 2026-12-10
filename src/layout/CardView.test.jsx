import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import CardView from './CardView.jsx';
import { textRuns } from '../test-utils/hookHarness.js';
import { CARD, FLAVORS, SPACE_TEXT, cardLabel } from '../content/copy.js';
import { ACCENT, DECK_BACK, EDGE_GOLD, FONT_DISPLAY, FONT_SIZES, GOLD_BRIGHT, TEXT, TEXT_MUTED } from '../ui/tokens.js';

// The deck as a card back and the drawn card as a card face (plan 06-18, UI-SPEC "Controls" Deck and Drawn card).
// The recorded games compare CardView's text runs one by one (src/test-utils/trace.js cardText), so the runs and
// their order are pinned here too: deck = cross, Draw Card, Submit to Providence, then the escape line when trapped;
// drawn card = icon, name, go-to line; or label, flavor, next-color line.

const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const html = (props) => renderToString(<CardView {...props} />);
const runs = (props) => textRuns(CardView(props));
// The inline style of every element that holds text directly, with that text.
const textStyles = (s) => [...s.matchAll(/<(\w+)[^>]*?style="([^"]*)"[^>]*>([^<]+)</g)].map((m) => ({ tag: m[1], style: decode(m[2]), text: decode(m[3]) }));
const firstStyle = (s) => decode(s.match(/^<\w+[^>]*?style="([^"]*)"/)[1]);

const NAMED = Number(Object.keys(SPACE_TEXT.named)[0]);
const SINGLE = { type: 'single', color: 'green' };
const DOUBLE = { type: 'double', color: 'purple' };
const LOCATION = { type: 'location', target: NAMED, name: SPACE_TEXT.named[NAMED].name, icon: SPACE_TEXT.named[NAMED].icon };
const onDraw = () => {};
const GLOW = 'rgba(217,180,106,0.35)';
const MIN_H = 'min-height:calc(96 * var(--u))';

describe('the deck (a card back)', () => {
  it('keeps id draw-card and its text runs in order', () => {
    expect(html({ drawn: false, onDraw })).toMatch(/^<button[^>]*id="draw-card"/);
    expect(runs({ drawn: false, onDraw })).toEqual(['✠', CARD.draw, CARD.submit]);
    expect(runs({ drawn: false, onDraw, stuckColor: 'orange' })).toEqual(['✠', CARD.draw, CARD.submit, CARD.needToEscape('orange')]);
  });

  it('draws the trap mark with no text of its own', () => {
    const s = html({ drawn: false, onDraw, stuckColor: 'blue' });
    const marks = [...s.matchAll(/<span aria-hidden="true" style="([^"]*)"><\/span>/g)].map((m) => decode(m[1]));
    expect(marks.length).toBe(1);
    expect(marks[0]).toContain('background:#4A90D9');
  });

  it('glows gold only while drawing is the expected action', () => {
    expect(firstStyle(html({ drawn: false, onDraw }))).toContain(GLOW);
    expect(firstStyle(html({ drawn: false }))).not.toContain(GLOW);
    expect(firstStyle(html({ drawn: false, onDraw }))).toContain('inset 0 1px 0 rgba(240,230,211,0.10)');
  });

  it('is a gold-edged card back with the press hook and one row of content', () => {
    const s = html({ drawn: false, onDraw });
    expect(s).toMatch(/^<button[^>]*data-press=""/);
    const style = firstStyle(s);
    expect(style).toContain(`border:2px solid ${ACCENT}`);
    expect(style).toContain('border-radius:calc(12 * var(--u))');
    expect(style).toContain('flex-direction:row');
    expect(style).toContain(DECK_BACK);
  });

  it('lays a faint gold ray overlay and a 1px gold outline inset 4u over the back, hidden from assistive technology, with no hatch', () => {
    for (const props of [{ drawn: false, onDraw }, { drawn: true, card: SINGLE, flip: 'out' }]) {
      const s = html(props);
      const rays = decode(s.match(/<div aria-hidden="true" data-deck-rays="" style="([^"]*)"/)[1]);
      expect(rays).toContain('repeating-conic-gradient');
      expect(rays).toContain('rgba(217,180,106,0.16) 0deg 5deg');
      expect(rays).toContain('pointer-events:none');
      const outline = decode(s.match(/<div aria-hidden="true" data-deck-outline="" style="([^"]*)"/)[1]);
      expect(outline).toContain('inset:calc(4 * var(--u))');
      expect(outline).toContain(`border:1px solid ${EDGE_GOLD}`);
      expect(s).not.toContain('repeating-linear-gradient');
    }
  });

  it('sets the cross in Display GOLD_BRIGHT, hidden from assistive technology, above the overlays', () => {
    const cross = textStyles(html({ drawn: false, onDraw })).find((t) => t.text === '✠');
    expect(cross.style).toContain('font-size:calc(32 * var(--t))');
    expect(cross.style).toContain(`color:${GOLD_BRIGHT}`);
    expect(cross.style).toContain('position:relative');
    expect(html({ drawn: false, onDraw })).toMatch(/<span aria-hidden="true" style="[^"]*">✠<\/span>/);
  });

  it('sets Draw Card in Cinzel Body 700 uppercase GOLD_BRIGHT with 2u spacing, and the sub-line in Label italic TEXT_MUTED', () => {
    const words = textStyles(html({ drawn: false, onDraw, stuckColor: 'orange' }));
    const draw = words.find((t) => t.text === CARD.draw);
    expect(draw.style).toContain(`font-family:${FONT_DISPLAY}`);
    expect(draw.style).toContain('font-size:calc(18 * var(--t))');
    expect(draw.style).toContain('font-weight:700');
    expect(draw.style).toContain(`color:${GOLD_BRIGHT}`);
    expect(draw.style).toContain('letter-spacing:calc(2 * var(--u))');
    expect(draw.style).toContain('text-transform:uppercase');
    const sub = words.find((t) => t.text === CARD.submit);
    expect(sub.style).toContain('font-size:calc(14 * var(--t))');
    expect(sub.style).toContain('font-style:italic');
    expect(sub.style).toContain(`color:${TEXT_MUTED}`);
    expect(words.find((t) => t.text === CARD.needToEscape('orange')).style).toContain(`color:${TEXT}`);
  });
});

describe('the drawn card (a card face)', () => {
  it('keeps the text runs of a single, a double and a location card in order', () => {
    expect(runs({ drawn: true, card: SINGLE })).toEqual([cardLabel(SINGLE), FLAVORS.green, CARD.nextColor(SINGLE)]);
    expect(runs({ drawn: true, card: DOUBLE })).toEqual([cardLabel(DOUBLE), FLAVORS.purple, CARD.nextColor(DOUBLE)]);
    expect(runs({ drawn: true, card: LOCATION })).toEqual([LOCATION.icon, LOCATION.name, CARD.goTo(LOCATION.name)]);
  });

  it('shows two swatches for a double card and one for a single, none for a location card', () => {
    const swatches = (card) => (html({ drawn: true, card }).match(/data-swatch=""/g) || []).length;
    expect([swatches(SINGLE), swatches(DOUBLE), swatches(LOCATION)]).toEqual([1, 2, 0]);
  });

  it('tints the face and the border with the card color (pink for a character card)', () => {
    const style = firstStyle(html({ drawn: true, card: SINGLE }));
    expect(style).toContain('linear-gradient(160deg,#3EA55E33,#0c0a10 55%,#3EA55E22)');
    expect(style).toContain('border:2px solid #3EA55Eaa');
    expect(firstStyle(html({ drawn: true, card: LOCATION }))).toContain('border:2px solid #D98AAAaa');
    expect(html({ drawn: true, card: SINGLE })).toMatch(/^<div[^>]*data-drawn=""/);
  });

  it('holds no hatch overlay and no overlay layer at all', () => {
    for (const card of [SINGLE, DOUBLE, LOCATION]) {
      const s = html({ drawn: true, card });
      expect(s).not.toContain('repeating-linear-gradient');
      expect(s).not.toContain('data-deck-rays');
      expect(s).not.toMatch(/<div aria-hidden="true" style="[^"]*position:absolute/);
    }
  });

  it('sets every text on the face in TEXT', () => {
    for (const card of [SINGLE, DOUBLE, LOCATION]) {
      const words = textStyles(html({ drawn: true, card })).filter((t) => t.text !== LOCATION.icon);
      expect(words.length).toBe(card === LOCATION ? 2 : 3);
      for (const t of words) expect(t.style, t.text).toContain(`color:${TEXT}`);
    }
  });
});

describe('the flip (D-19 M2, plan 06-23)', () => {
  it('flip out: the deck picture with data-flip="out", the deck words, no control and no id', () => {
    const s = html({ drawn: true, card: SINGLE, flip: 'out' });
    expect(s).toMatch(/^<div[^>]*data-flip="out"/);
    expect(s).toMatch(/^<div[^>]*aria-hidden="true"/);
    expect(s).not.toContain('id="draw-card"');
    expect(s).not.toContain('<button');
    expect(s).not.toContain('data-drawn');
    expect(runs({ drawn: true, card: SINGLE, flip: 'out' })).toEqual(['✠', CARD.draw, CARD.submit]);
  });

  it('flip in: the drawn face with data-flip="in" and the card words', () => {
    const s = html({ drawn: true, card: SINGLE, flip: 'in' });
    expect(s).toMatch(/^<div[^>]*data-drawn=""[^>]*data-flip="in"/);
    expect(runs({ drawn: true, card: SINGLE, flip: 'in' })).toEqual([cardLabel(SINGLE), FLAVORS.green, CARD.nextColor(SINGLE)]);
    expect(runs({ drawn: true, card: LOCATION, flip: 'in' })).toEqual([LOCATION.icon, LOCATION.name, CARD.goTo(LOCATION.name)]);
  });

  it('no flip: no data-flip anywhere, and the same markup as before', () => {
    for (const props of [{ drawn: false, onDraw }, { drawn: true, card: SINGLE }, { drawn: true, card: DOUBLE }, { drawn: true, card: LOCATION }]) {
      expect(html(props)).not.toContain('data-flip');
      expect(html({ ...props, flip: null })).toBe(html(props));
    }
  });

  it('a flip never touches the deck while a draw is due', () => {
    expect(html({ drawn: false, onDraw, flip: 'out' })).toBe(html({ drawn: false, onDraw }));
  });
});

describe('both faces', () => {
  it('use only the four text sizes', () => {
    const sizes = FONT_SIZES.map((s) => s.replace(/\s+/g, ' '));
    for (const props of [{ drawn: false, onDraw, stuckColor: 'green' }, { drawn: true, card: SINGLE }, { drawn: true, card: DOUBLE }, { drawn: true, card: LOCATION }]) {
      const found = [...html(props).matchAll(/font-size:([^;"]+)/g)].map((m) => m[1]);
      expect(found.length).toBeGreaterThan(1);
      for (const f of found) expect(sizes).toContain(f);
    }
  });

  it('share one frame: at least 96 layout units high', () => {
    expect(firstStyle(html({ drawn: false, onDraw }))).toContain(MIN_H);
    expect(firstStyle(html({ drawn: true, card: SINGLE }))).toContain(MIN_H);
    expect(firstStyle(html({ drawn: true, card: LOCATION }))).toContain(MIN_H);
  });
});
