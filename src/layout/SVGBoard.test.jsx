import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import SVGBoard, { BOARD_POINTS } from './SVGBoard.jsx';
import { VIEW_SPACES } from './viewModel.js';
import { BOARD } from '../content/copy.js';
import { ACCENT, HALO, PILGRIMS, SETBACK, TEXT, TEXT_MUTED } from '../ui/tokens.js';

// The board labels (D-17, UI-SPEC "Look" board labels row): named and trap labels TEXT, landmark labels TEXT_MUTED,
// shortcut labels and GLORIFICATION gold at full opacity, START in SETBACK, every label over a 2.5-unit dark halo
// drawn under the fill (paint-order stroke), and each token number in its pilgrim's ink. Label text, sizes, weights
// and positions are pinned to what the board drew before (the text runs are also pinned by the board baseline in
// src/App.characterization.test.jsx).

const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const attrs = (s) => Object.fromEntries([...s.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], decode(m[2])]));

// One pilgrim on each of four spaces, so every token ink is drawn.
const PLAYERS = PILGRIMS.map((p, id) => ({ id, position: id * 3, color: p.fill }));
const html = renderToString(<SVGBoard spaces={VIEW_SPACES} players={PLAYERS} cur={0} pts={BOARD_POINTS} />);

// Every svg text element: its attributes, its text, and the data-token of the group it sits in (or null).
const texts = [...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/(<g data-token="(\d)"[^>]*>(?:(?!<\/g>)[\s\S])*?)?<text\b([^>]*)>([^<]*)<\/text>/g)].map((m) => ({
  token: m[2] === undefined ? null : Number(m[2]),
  a: attrs(m[3]),
  text: decode(m[4]),
}));
const WORDS = /[\p{L}\p{N}]/u;
const labels = texts.filter((t) => t.token === null && WORDS.test(t.text));
const tokens = texts.filter((t) => t.token !== null);
const byText = (s) => labels.filter((t) => t.text === s);

// The labels the board must draw, from the board data and the board points, with the fill, size, weight and place
// of each. Positions use the same arithmetic as the board.
function expectedLabels() {
  const out = [];
  const add = (text, x, y, size, weight, fill) => out.push({ text, x: String(x), y: String(y), size, weight, fill });
  const p0 = BOARD_POINTS[0];
  add(BOARD.start, p0[0], p0[1] - 16, '10', '700', SETBACK);
  VIEW_SPACES.forEach((sp, i) => {
    const p = BOARD_POINTS[i];
    if (sp.type === 'named') {
      if (sp.special.name.split(' ').length <= 2) add(sp.special.name, p[0], p[1] + 26, '8.5', '600', TEXT);
      else sp.special.name.split(' ').forEach((w, wi) => add(w, p[0], p[1] + 24 + wi * 10, '8', '600', TEXT));
    }
    if (sp.type === 'landmark') sp.special.name.split('\n').forEach((line, li) => add(line, p[0], p[1] + 20 + li * 9, '7', null, TEXT_MUTED));
    if (sp.type === 'dot') sp.special.name.split('\n').forEach((line, li) => add(line, p[0], p[1] + 18 + li * 9, '7', '600', TEXT));
    if (sp.type === 'shortcut') add(sp.special.name, p[0], p[1] + 18, '7', null, ACCENT);
  });
  add(BOARD.glorification, 460, 78, '10', null, ACCENT);
  return out;
}
const key = (l) => JSON.stringify([l.text, l.x, l.y, l.size, l.weight, l.fill]);

describe('board labels (D-17)', () => {
  it('draws every label with its text, size, weight and place unchanged, in its token fill', () => {
    const want = expectedLabels().map(key).sort();
    const got = labels.map((t) => key({ text: t.text, x: t.a.x, y: t.a.y, size: t.a['font-size'], weight: t.a['font-weight'] ?? null, fill: t.a.fill })).sort();
    expect(want.length).toBeGreaterThan(25);
    expect(got).toEqual(want);
  });

  it('puts every label over a 2.5-unit dark halo painted under the fill, with round joins', () => {
    for (const t of labels) {
      expect([t.a.stroke, t.a['stroke-width'], t.a['paint-order'], t.a['stroke-linejoin']], t.text).toEqual([HALO, '2.5', 'stroke', 'round']);
    }
  });

  it('draws START in SETBACK and GLORIFICATION in gold with no opacity', () => {
    const [start] = byText(BOARD.start);
    expect(start.a.fill).toBe('#e07a6e');
    const [title] = byText(BOARD.glorification);
    expect(title.a.fill).toBe('#daa520');
    expect(title.a.opacity).toBeUndefined();
    expect(title.a['letter-spacing']).toBe('3');
    expect(labels.filter((t) => t.a.opacity !== undefined)).toEqual([]);
  });

  it('keeps the ornaments, the emoji icons and the question mark as they were', () => {
    const others = texts.filter((t) => t.token === null && !WORDS.test(t.text));
    expect(others.length).toBeGreaterThan(10);
    for (const t of others) expect(t.a.stroke === HALO && t.a['stroke-width'] === '2.5', t.text).toBe(false);
  });
});

describe('token numbers', () => {
  it('draws each pilgrim number in its ink: white on the first three, dark on Christiana', () => {
    expect(tokens.map((t) => [t.text, t.a.fill])).toEqual([
      ['1', '#ffffff'],
      ['2', '#ffffff'],
      ['3', '#ffffff'],
      ['4', '#1a0a0a'],
    ]);
    tokens.forEach((t) => expect(t.a.fill).toBe(PILGRIMS[t.token].ink));
  });
});
