import { describe, it, expect } from 'vitest';
import { renderMatrix, MATRIX_STATES } from '../test-utils/renderMatrix.jsx';
import { VIEW_SPACES } from '../layout/viewModel.js';
import { CHX, CONTRAST_PAIRS, FONT_SIZES, FONT_WEIGHTS, HALO, PILGRIMS, RETIRED_TEXT_COLORS, TEXT_COLORS } from './tokens.js';

// LAY-04 on rendered output (D-17, UI-SPEC "Verification Hooks" test 4): every populated screen state, in every
// layout where it exists and with Large text off and on, is rendered with renderToString, and every style value in
// it is held to the tokens module. Outside the board: each text color is a TEXT_COLORS entry (or inherit), each font
// size is one of the four text-unit sizes, each weight is 400 or 700, and no text is dimmed with opacity. On the
// board: every svg text that holds words or digits is filled with a text color, each board label sits on the dark
// halo, and each token number is its pilgrim's ink.

const MATRIX = renderMatrix();
const STATE_NAMES = ['setup', 'deck', 'drawn', 'question', 'handoff-first', 'handoff-later', 'journal-sheet', 'settings-sheet', 'end'];

// The one glyph allowed a board color: the trap dot in the standings and on a chip (the trace contract reads it by
// that color). Only in the three trap colors, each a CONTRAST_PAIRS mark held to 3:1 on its lightest backdrop.
const TRAP_DOT = String.fromCharCode(0x25cf);
const TRAP_DOT_COLORS = [CHX.orange, CHX.blue, CHX.green];

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const decode = (s) =>
  s
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const WORDS = /[\p{L}\p{N}]/u;

// The rendered HTML as a flat list of elements in document order: { tag, attrs, own, all, inSvg, parent }, where own
// is the text directly inside the element and all is every text inside it.
function elements(html) {
  const out = [];
  const stack = [];
  const re = /<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
  for (const m of html.replace(/<!--[\s\S]*?-->/g, '').matchAll(re)) {
    if (m[4] !== undefined) {
      const text = decode(m[4]);
      if (stack.length > 0) stack[stack.length - 1].own += text;
      for (const e of stack) e.all += text;
      continue;
    }
    const name = m[2].toLowerCase();
    if (m[1] === '/') {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === name) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const parent = stack.length > 0 ? stack[stack.length - 1] : null;
    const el = { tag: name, attrs: m[3], own: '', all: '', inSvg: name === 'svg' || (parent !== null && parent.inSvg), parent };
    out.push(el);
    if (!VOID.has(name) && !/\/\s*$/.test(m[3])) stack.push(el);
  }
  return out;
}

const attr = (el, name) => {
  const m = el.attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return m ? decode(m[1]) : null;
};
// One inline style property, or null.
const prop = (el, name) => {
  const style = attr(el, 'style');
  if (style === null) return null;
  for (const part of style.split(';')) {
    const at = part.indexOf(':');
    if (at > 0 && part.slice(0, at).trim() === name) return part.slice(at + 1).trim();
  }
  return null;
};
const lower = (v) => (v === null ? null : v.toLowerCase());
const RETIRED = RETIRED_TEXT_COLORS.map((c) => c.toLowerCase());
const hidden = (el) => attr(el, 'aria-hidden') === 'true' || / disabled=""/.test(el.attrs);

// Every finding of one entry, as readable strings. Also returns how much it checked.
function findings(entry) {
  const bad = [];
  const seen = { colors: 0, sizes: 0, labels: 0, tokens: 0 };
  for (const el of elements(entry.html)) {
    const color = prop(el, 'color');
    const fill = el.tag === 'text' ? attr(el, 'fill') : null;
    if (RETIRED.includes(lower(color)) || RETIRED.includes(lower(fill))) bad.push(`retired color ${color || fill} on ${JSON.stringify(el.all.trim())}`);

    if (!el.inSvg) {
      if (color !== null) {
        seen.colors += 1;
        const dot = el.own.trim() === TRAP_DOT && TRAP_DOT_COLORS.includes(color);
        if (!TEXT_COLORS.includes(color) && color !== 'inherit' && !dot) bad.push(`color ${color} on ${JSON.stringify(el.own.trim())}`);
      }
      const size = prop(el, 'font-size');
      if (size !== null) {
        seen.sizes += 1;
        if (!FONT_SIZES.includes(size)) bad.push(`font-size ${size} on ${JSON.stringify(el.own.trim())}`);
      }
      const weight = prop(el, 'font-weight');
      if (weight !== null && !FONT_WEIGHTS.map(String).includes(weight)) bad.push(`font-weight ${weight} on ${JSON.stringify(el.own.trim())}`);
      const opacity = prop(el, 'opacity');
      if (opacity !== null && Number(opacity) < 1 && el.all.trim() !== '' && !hidden(el)) bad.push(`opacity ${opacity} on ${JSON.stringify(el.all.trim().slice(0, 40))}`);
      continue;
    }

    // Inside svg: no group or element dims words with opacity.
    const svgOpacity = attr(el, 'opacity') ?? prop(el, 'opacity');
    if (svgOpacity !== null && Number(svgOpacity) < 1 && WORDS.test(el.all)) bad.push(`svg opacity ${svgOpacity} over ${JSON.stringify(el.all.trim().slice(0, 40))}`);
    if (el.tag !== 'text' || !WORDS.test(el.own)) continue;
    const text = el.own.trim();
    if (!TEXT_COLORS.includes(fill)) bad.push(`svg text fill ${fill} on ${JSON.stringify(text)}`);
    const token = el.parent && el.parent.tag === 'g' ? attr(el.parent, 'data-token') : null;
    if (token !== null) {
      seen.tokens += 1;
      if (fill !== PILGRIMS[Number(token)].ink) bad.push(`token ${token} number fill ${fill}, want ${PILGRIMS[Number(token)].ink}`);
      continue;
    }
    seen.labels += 1;
    const halo = [attr(el, 'stroke'), attr(el, 'stroke-width'), attr(el, 'paint-order')];
    if (halo[0] !== HALO || halo[1] !== '2.5' || halo[2] !== 'stroke') bad.push(`board label ${JSON.stringify(text)} halo ${JSON.stringify(halo)}`);
  }
  return { bad, seen };
}

describe('the render matrix (UI-SPEC Verification Hooks test 4)', () => {
  it('renders at least 40 entries and names the nine states (Edge LAY-04 empty)', () => {
    expect(MATRIX.length).toBeGreaterThanOrEqual(40);
    const states = new Set(MATRIX.map((e) => e.state));
    for (const name of STATE_NAMES) expect(states.has(name), name).toBe(true);
    expect([...states].sort()).toEqual(Object.keys(MATRIX_STATES).sort());
    expect(new Set(MATRIX.map((e) => e.label)).size).toBe(MATRIX.length);
  });

  it('renders each state in each of its layouts with Large text off and on', () => {
    for (const [state, layouts] of Object.entries(MATRIX_STATES)) {
      for (const layout of layouts) {
        expect(MATRIX.filter((e) => e.state === state && e.layout === layout).map((e) => e.large).sort(), `${state} ${layout}`).toEqual([false, true]);
      }
    }
  });

  it('has the handoff and the Journal sheet on a phone and in compact density only', () => {
    for (const state of ['handoff-first', 'handoff-later', 'journal-sheet']) {
      expect(MATRIX.filter((e) => e.state === state).map((e) => e.layout).sort()).toEqual(['phone', 'phone', 'wide-compact', 'wide-compact']);
    }
  });

  it('carries the verification hooks of each state', () => {
    for (const e of MATRIX) {
      const screen = e.state === 'setup' ? 'setup' : e.state === 'end' ? 'end' : 'play';
      expect(e.html, e.label).toContain(`data-screen="${screen}"`);
      expect(e.html, e.label).toContain(`data-layout="${e.layout === 'phone' ? 'phone' : 'wide'}"`);
      expect(e.html, e.label).toContain(`data-large-text="${e.large ? 'on' : 'off'}"`);
      if (e.layout !== 'phone') expect(e.html, e.label).toContain(`data-density="${e.layout === 'wide-compact' ? 'compact' : 'full'}"`);
      if (screen !== 'setup') expect(e.html, e.label).toContain('data-camera-target=');
      if (e.state === 'question') expect(e.html, e.label).toContain(`data-shell="${e.layout === 'phone' ? 'sheet' : 'overlay'}"`);
      if (e.state.startsWith('handoff')) expect(e.html, e.label).toMatch(/data-handoff="\d"/);
      if (e.state === 'journal-sheet') expect(e.html, e.label).toContain('data-sheet="journal"');
      if (e.state === 'settings-sheet') expect(e.html, e.label).toContain('data-sheet="settings"');
      if (e.state === 'deck-trapped') expect(e.html, e.label).toContain(`>${TRAP_DOT}<`);
    }
  });
});

describe('every rendered style value is a token (LAY-04, D-17)', () => {
  const results = MATRIX.map((e) => ({ label: e.label, state: e.state, ...findings(e) }));

  it('finds no color, size, weight, opacity, board label or token number outside the contract', () => {
    const bad = results.filter((r) => r.bad.length > 0).map((r) => `${r.label}: ${r.bad.join('; ')}`);
    expect(bad).toEqual([]);
  });

  it('checked a real amount in every entry: colors and sizes everywhere, board labels and tokens on every board', () => {
    for (const r of results) {
      expect(r.seen.colors, r.label).toBeGreaterThan(5);
      expect(r.seen.sizes, r.label).toBeGreaterThan(5);
      if (r.state !== 'setup') {
        expect(r.seen.labels, r.label).toBeGreaterThan(25);
        expect(r.seen.tokens, r.label).toBeGreaterThanOrEqual(2);
      }
    }
    expect(results.filter((r) => r.label.startsWith('deck ')).every((r) => r.seen.tokens === 4)).toBe(true);
  });

  it('allows a board color only on the trap dot, and only the three trap colors, each a contrast pair', () => {
    const trapColors = [...new Set(VIEW_SPACES.filter((s) => s.type === 'dot').map((s) => CHX[s.special.color]))].sort();
    expect(trapColors).toEqual([...TRAP_DOT_COLORS].sort());
    const marks = CONTRAST_PAIRS.filter((p) => p.min === 3).map((p) => p.fg);
    for (const c of TRAP_DOT_COLORS) expect(marks, c).toContain(c);
  });
});

describe('the rules bite (Edge LAY-04)', () => {
  const one = (html) => findings({ html }).bad;
  it('flags an off-palette color, a retired color, an off-scale size, a 600 weight and dimmed text', () => {
    expect(one('<div style="color:#123456">x</div>')).toHaveLength(1);
    expect(one('<div style="color:#6a5a4a">x</div>')).toHaveLength(2);
    expect(one('<div style="font-size:15px">x</div>')).toHaveLength(1);
    expect(one('<div style="font-weight:600">x</div>')).toHaveLength(1);
    expect(one('<div style="opacity:0.7"><span>x</span></div>')).toHaveLength(1);
    expect(one('<div aria-hidden="true" style="opacity:0.05"></div>')).toEqual([]);
    expect(one(`<span style="color:${CHX.orange}">${TRAP_DOT}</span>`)).toEqual([]);
    expect(one(`<span style="color:${CHX.orange}">trapped</span>`)).toHaveLength(1);
    expect(one(`<span style="color:${CHX.red}">${TRAP_DOT}</span>`)).toHaveLength(1);
  });

  it('flags a board label without its halo, a dimmed label and a token number in the wrong ink', () => {
    expect(one('<svg><text fill="#f3ebdd">Knox</text></svg>')).toHaveLength(1);
    expect(one('<svg><text fill="#f3ebdd" stroke="#0a0608" stroke-width="2.5" paint-order="normal">Knox</text></svg>')).toHaveLength(1);
    expect(one('<svg><text fill="#f3ebdd" stroke="#0a0608" stroke-width="2.5" paint-order="stroke">Knox</text></svg>')).toEqual([]);
    expect(one('<svg><g opacity="0.7"><text fill="#d9b46a" stroke="#0a0608" stroke-width="2.5" paint-order="stroke">GLORY</text></g></svg>')).toHaveLength(1);
    expect(one('<svg><g data-token="3"><text fill="#ffffff">4</text></g></svg>')).toHaveLength(1);
    expect(one('<svg><g data-token="3"><text fill="#1a0a0a">4</text></g></svg>')).toEqual([]);
    expect(one('<svg><text fill="#c0392b" stroke="#0a0608" stroke-width="2.5" paint-order="stroke">START</text></svg>')).toHaveLength(2);
  });
});
