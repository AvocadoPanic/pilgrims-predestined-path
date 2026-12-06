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

// The token layer (plan 06-21, D-19 M3 to M5): one persistent group per pilgrim, drawn after every space and label,
// placed by a CSS transform with a transition, so a change of space glides (and jumps under reduced motion, through
// the app.css rule). The players prop keeps the true positions; shownPositions, when given, is where the tokens are
// drawn while a move plays.
const tokenGroups = (markup) =>
  [...markup.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<g data-token="(\d)"([^>]*)>/g)].map((m) => ({ id: Number(m[1]), at: m.index, a: attrs(m[2]) }));
const translateOf = (style) => {
  const m = /transform:translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([\d.]+)\)/.exec(style);
  return m ? { x: Number(m[1]), y: Number(m[2]), scale: Number(m[3]) } : null;
};
const tokenPoint = (space, fan = 0) => ({ x: BOARD_POINTS[space][0] - 6 + fan * 12, y: BOARD_POINTS[space][1] - 12 - fan * 4 });
const board = (props) => renderToString(<SVGBoard spaces={VIEW_SPACES} players={PLAYERS} cur={0} pts={BOARD_POINTS} {...props} />);

describe('the token layer (D-19 motion)', () => {
  it('draws exactly one token group per pilgrim, after the last space and after the title', () => {
    const groups = tokenGroups(clean);
    expect(groups.map((g) => g.id)).toEqual([0, 1, 2, 3]);
    const lastSpace = Math.max(...[...clean.matchAll(/data-space="\d+"/g)].map((m) => m.index));
    const title = clean.indexOf(`>${BOARD.glorification}<`);
    for (const g of groups) {
      expect(g.at).toBeGreaterThan(lastSpace);
      expect(g.at).toBeGreaterThan(title);
    }
  });

  it('places each token by a transform at its true space when no shownPositions is given, with a 240ms linear glide', () => {
    for (const g of tokenGroups(clean)) {
      const t = translateOf(g.a.style);
      const want = tokenPoint(PLAYERS[g.id].position);
      expect(t, `token ${g.id}`).toEqual({ x: want.x, y: want.y, scale: 1 });
      expect(g.a.style).toContain('transition:transform 240ms linear');
    }
  });

  it('follows shownPositions when given, while the players prop is left as it was', () => {
    const players = PLAYERS.map((p) => ({ ...p }));
    const before = JSON.stringify(players);
    const shown = [7, 20, 40, 60];
    const markup = renderToString(<SVGBoard spaces={VIEW_SPACES} players={players} cur={0} pts={BOARD_POINTS} shownPositions={shown} tokenMs={110} />);
    for (const g of tokenGroups(markup)) {
      const want = tokenPoint(shown[g.id]);
      expect(translateOf(g.a.style), `token ${g.id}`).toEqual({ x: want.x, y: want.y, scale: 1 });
      expect(g.a.style).toContain('transition:transform 110ms linear');
    }
    expect(JSON.stringify(players)).toBe(before);
  });

  it('fans out pilgrims that share a displayed space, by their order in players', () => {
    const markup = board({ shownPositions: [10, 10, 10, 30] });
    const t = Object.fromEntries(tokenGroups(markup).map((g) => [g.id, translateOf(g.a.style)]));
    expect(t[0]).toEqual({ ...tokenPoint(10, 0), scale: 1 });
    expect(t[1]).toEqual({ ...tokenPoint(10, 1), scale: 1 });
    expect(t[2]).toEqual({ ...tokenPoint(10, 2), scale: 1 });
    expect(new Set(Object.values(t).map((v) => `${v.x},${v.y}`)).size).toBe(4);
    // Two pilgrims on one true space differ too.
    const same = renderToString(<SVGBoard spaces={VIEW_SPACES} players={[{ ...PLAYERS[0], position: 5 }, { ...PLAYERS[1], position: 5 }]} cur={0} pts={BOARD_POINTS} />);
    const two = tokenGroups(same).map((g) => g.a.style);
    expect(two.length).toBe(2);
    expect(two[0]).not.toBe(two[1]);
  });

  it('scales only the lifted token to 1.25 and brightens only the ridden shortcut line', () => {
    const markup = board({ lift: 2, ride: 48 });
    for (const g of tokenGroups(markup)) expect(translateOf(g.a.style).scale, `token ${g.id}`).toBe(g.id === 2 ? 1.25 : 1);
    const lines = (m) => Object.fromEntries([...m.matchAll(/<line data-shortcut-line="(\d+)"([^>]*)>/g)].map((x) => [x[1], attrs(x[2]).opacity]));
    expect(lines(clean)).toEqual({ 48: '0.5', 85: '0.5' });
    expect(lines(markup)).toEqual({ 48: '1', 85: '0.5' });
  });

  it('centers the lantern on the active token where it is drawn', () => {
    const markup = board({ shownPositions: [12, 3, 6, 9] });
    const lantern = [...markup.matchAll(/<rect data-lantern=""([^>]*)>/g)].map((m) => attrs(m[1]))[0];
    const want = tokenPoint(12);
    expect(lantern.style).toContain(`transform:translate(${want.x}px, ${want.y}px)`);
  });

  it('keeps the same board text runs, as a set, as before the tokens moved to their own layer', () => {
    // The runs a board drew with tokens inside the space groups: every label and icon, plus one digit per pilgrim.
    const runs = (markup) => [...markup.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => decode(m[1]).trim()).sort();
    const noTokens = renderToString(<SVGBoard spaces={VIEW_SPACES} players={[]} cur={0} pts={BOARD_POINTS} />);
    expect(runs(clean)).toEqual([...runs(noTokens), ...PLAYERS.map((p) => String(p.id + 1))].sort());
    expect(runs(board({ shownPositions: [100, 2, 50, 133] }))).toEqual(runs(clean));
  });
});
