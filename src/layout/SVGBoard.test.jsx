import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import SVGBoard, { BOARD_POINTS } from './SVGBoard.jsx';
import { VIEW_SPACES } from './viewModel.js';
import { BOARD } from '../content/copy.js';
import { ACCENT, CHX, HALO, PILGRIMS, SETBACK, TEXT, TEXT_MUTED } from '../ui/tokens.js';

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

// The look (D-19, UI-SPEC "Look: light, depth and texture"): paint over the same board. Every space keeps its color,
// nothing inside the camera layer uses a filter, and the art adds no text.
const clean = html.replace(/<!--[\s\S]*?-->/g, '');
const tags = (name) => [...clean.matchAll(new RegExp(`<${name}(?=[\\s>])([^>]*)>`, 'g'))].map((m) => ({ at: m.index, a: attrs(m[1]) }));
const QUESTION = VIEW_SPACES.filter((s) => s.question).length;
const spaceFill = (sp) => (sp.type === 'final' ? '#daa520' : CHX[sp.color]);

describe('the look keeps the board (D-19)', () => {
  it('draws no filter element and no filter attribute', () => {
    expect(clean).not.toMatch(/<filter\b/);
    expect(clean).not.toMatch(/\sfilter="/);
    expect(clean).not.toMatch(/filter:/);
  });

  it('fills every one of the 134 spaces with its exact board color', () => {
    expect(VIEW_SPACES.length).toBe(134);
    const discs = new Map(tags('circle').filter((c) => c.a['data-space'] !== undefined).map((c) => [Number(c.a['data-space']), c.a]));
    // A question space is drawn by the Phase 5 marker: its second circle is the space disc, in space order.
    const markers = [...clean.matchAll(/<g role="img" aria-label="[^"]*"><circle[^>]*><\/circle><circle([^>]*)>/g)].map((m) => attrs(m[1]));
    expect(markers.length).toBe(QUESTION);
    let q = 0;
    VIEW_SPACES.forEach((sp, i) => {
      const want = spaceFill(sp);
      expect(want, `space ${i}`).toMatch(/^#[0-9a-f]{6}$/i);
      const disc = sp.question ? markers[q++] : discs.get(i);
      expect(disc, `space ${i}`).toBeDefined();
      expect(disc.fill, `space ${i}`).toBe(want);
      if (sp.question) expect(discs.has(i), `space ${i}`).toBe(false);
    });
    expect(discs.size).toBe(134 - QUESTION);
  });

  it('puts one gem overlay on each plain space disc and on each token, and none on a question marker', () => {
    const gems = tags('circle').filter((c) => c.a.fill === 'url(#gem)');
    expect(gems.every((g) => g.a['data-space'] === undefined)).toBe(true);
    const inTokens = [...clean.matchAll(/<g data-token="\d"[^>]*>((?:(?!<\/g>)[\s\S])*)<\/g>/g)].map((m) => (m[1].match(/fill="url\(#gem\)"/g) || []).length);
    expect(inTokens).toEqual([1, 1, 1, 1]);
    expect(gems.length).toBe(134 - QUESTION + PLAYERS.length);
    expect(clean).toMatch(/<radialGradient id="gem"/);
  });

  it('draws the road as three strokes: shadow 26, body 22, highlight 16', () => {
    const paths = tags('path').map((p) => [p.a.stroke, p.a['stroke-width']]);
    expect(paths).toEqual([
      ['rgba(0,0,0,0.5)', '26'],
      ['#2b1f27', '22'],
      ['rgba(240,230,211,0.06)', '16'],
    ]);
  });

  it('draws the lantern before the road, hidden from assistive technology and from the pointer', () => {
    const lantern = tags('rect').find((r) => r.a['data-lantern'] !== undefined);
    expect(lantern).toBeDefined();
    expect(lantern.a['aria-hidden']).toBe('true');
    expect(lantern.a['pointer-events']).toBe('none');
    expect(lantern.a.fill).toBe('url(#lantern)');
    expect(Number(lantern.a.width)).toBeGreaterThanOrEqual(2900);
    expect(Number(lantern.a.height)).toBeGreaterThanOrEqual(2900);
    expect(lantern.at).toBeLessThan(tags('path')[0].at);
    expect(clean).toMatch(/<radialGradient id="lantern"/);
  });

  it('centers the lantern on the active token with a transform that glides', () => {
    const lantern = tags('rect').find((r) => r.a['data-lantern'] !== undefined);
    const p = BOARD_POINTS[PLAYERS[0].position];
    expect(lantern.a.style).toContain(`transform:translate(${p[0] - 6}px, ${p[1] - 12}px)`);
    expect(lantern.a.style).toMatch(/transition:transform 700ms cubic-bezier/);
    const other = renderToString(<SVGBoard spaces={VIEW_SPACES} players={PLAYERS} cur={2} pts={BOARD_POINTS} />);
    const q = BOARD_POINTS[PLAYERS[2].position];
    expect(other).toContain(`transform:translate(${q[0] - 6}px, ${q[1] - 12}px)`);
  });

  it('puts one soft shadow ellipse under each token, before its circle', () => {
    const groups = [...clean.matchAll(/<g data-token="\d"[^>]*>((?:(?!<\/g>)[\s\S])*)<\/g>/g)].map((m) => m[1]);
    expect(groups.length).toBe(PLAYERS.length);
    for (const g of groups) {
      const ellipses = [...g.matchAll(/<ellipse\b([^>]*)>/g)].map((m) => attrs(m[1]));
      expect(ellipses.length).toBe(1);
      expect([ellipses[0].rx, ellipses[0].ry, ellipses[0].fill]).toEqual(['8', '3', 'rgba(0,0,0,0.45)']);
      const circle = attrs(g.match(/<circle\b([^>]*)>/)[1]);
      expect(Number(ellipses[0].cy) - Number(circle.cy)).toBe(9);
      expect(ellipses[0].cx).toBe(circle.cx);
      expect(g.indexOf('<ellipse')).toBeLessThan(g.indexOf('<circle'));
    }
  });

  it('marks the Glorification glow to breathe', () => {
    const glow = tags('rect').filter((r) => r.a['data-breathe'] !== undefined);
    expect(glow.length).toBe(1);
    expect(glow[0].a.fill).toBe('url(#glow)');
  });

  it('adds no text: every text node is a label, an icon, an ornament, a "?" or a token number from the board data', () => {
    const want = ['\u2720', BOARD.glorification];
    VIEW_SPACES.forEach((sp, i) => {
      if (sp.question) want.push('?');
      if (i === 0) want.push(BOARD.start);
      if (sp.type === 'final') want.push('\u2720');
      if (sp.type === 'named') want.push(sp.special.icon, ...(sp.special.name.split(' ').length <= 2 ? [sp.special.name] : sp.special.name.split(' ')));
      if (sp.type === 'landmark') want.push(sp.special.icon, ...sp.special.name.split('\n'));
      if (sp.type === 'dot') want.push(...sp.special.name.split('\n'));
      if (sp.type === 'shortcut') want.push(sp.special.name);
    });
    PLAYERS.forEach((p) => want.push(String(p.id + 1)));
    const got = [...clean.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => decode(m[1]).trim());
    expect(got.sort()).toEqual(want.sort());
  });
});
