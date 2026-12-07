import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import SVGBoard, { BOARD_POINTS } from './SVGBoard.jsx';
import { VIEW_SPACES } from './viewModel.js';
import { ACCENT, PILGRIMS } from '../ui/tokens.js';

// Source pins on src/app.css (D-19 motion, UI-SPEC "Styling method" and "Motion" M1 to M10, rules 5 and 7): every
// motion is a keyframe or a transition attached by an attribute selector, there is one reduced-motion rule and it
// is the last rule, nothing loops faster than twice a second, and the question card's own source still holds no motion.
const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8').replace(/\r/g, '');
const raw = read('../app.css');
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '');
const ms = (n, unit) => (unit === 's' ? Number(n) * 1000 : Number(n));

// Every block prelude: the text before each "{" back to the previous "{", "}" or ";".
const preludes = [...css.matchAll(/([^{};]+)\{/g)].map((m) => m[1].trim());
// Every declaration of one property, as [value].
const values = (prop) => [...css.matchAll(new RegExp(`(?:^|[;{\\s])${prop}\\s*:\\s*([^;}]+)`, 'g'))].map((m) => m[1].trim());

// The block that starts at index at (its "{" is the first one after at), as [start, end) with end after its "}".
function blockAt(at) {
  const open = css.indexOf('{', at);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth += 1;
    else if (css[i] === '}') {
      depth -= 1;
      if (depth === 0) return [at, i + 1];
    }
  }
  return [at, css.length];
}

const KEYFRAMES = ['ppp-breathe', 'ppp-flip-out', 'ppp-flip-in', 'ppp-rise', 'ppp-fade-scale', 'ppp-fade', 'ppp-grow', 'ppp-pulse'];

const SELECTORS = [
  'dialog[data-shell="sheet"][open] [data-question-space]',
  'dialog[data-variant="bottom"][open] [data-frame]',
  'dialog[data-shell="overlay"][open] [data-question-space]',
  'dialog[data-variant="center"][open] [data-frame]',
  'dialog[data-handoff][open]',
  'dialog[data-handoff][open] [data-disc]',
  '[data-press]',
  '[data-press]:active',
  '[data-knob]',
  '[data-pulse]',
  '[data-flip="out"]',
  '[data-flip="in"]',
  '[data-breathe]',
];

// The rule (selector list split on commas) that a selector belongs to, as its declaration text.
function ruleFor(selector) {
  const m = [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].find((r) => r[1].split(',').map((s) => s.trim()).includes(selector));
  return m ? m[2] : null;
}

describe('src/app.css motion (D-19, plans 06-23 and 06-24)', () => {
  it('defines each of the eight keyframes exactly once', () => {
    for (const name of KEYFRAMES) {
      const n = (css.match(new RegExp(`@keyframes\\s+${name}(?![\\w-])`, 'g')) || []).length;
      expect(n, name).toBe(1);
    }
    const all = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
    expect(all.sort()).toEqual([...KEYFRAMES].sort());
  });

  it('attaches every motion by an attribute selector', () => {
    for (const s of SELECTORS) expect(ruleFor(s), s).not.toBeNull();
  });

  it('gives each surface the motion of the UI-SPEC table (M6 to M10)', () => {
    const rise = 'animation: ppp-rise 240ms cubic-bezier(0.22,1,0.36,1) both';
    const fadeScale = 'animation: ppp-fade-scale 240ms cubic-bezier(0.22,1,0.36,1) both';
    expect(ruleFor('dialog[data-shell="sheet"][open] [data-question-space]')).toContain(rise);
    expect(ruleFor('dialog[data-variant="bottom"][open] [data-frame]')).toContain(rise);
    expect(ruleFor('dialog[data-shell="overlay"][open] [data-question-space]')).toContain(fadeScale);
    expect(ruleFor('dialog[data-variant="center"][open] [data-frame]')).toContain(fadeScale);
    expect(ruleFor('dialog[data-handoff][open]')).toContain('animation: ppp-fade 300ms ease-out both');
    expect(ruleFor('dialog[data-handoff][open] [data-disc]')).toContain('animation: ppp-grow 300ms ease-out both');
    expect(ruleFor('[data-press]')).toContain('transition: transform 80ms ease-out');
    expect(ruleFor('[data-press]:active')).toContain('transform: scale(0.98)');
    expect(ruleFor('[data-knob]')).toContain('transition: left 120ms ease-out');
    const pulse = ruleFor('[data-pulse]');
    expect(pulse).toContain('animation: ppp-pulse 1600ms ease-out infinite');
    expect(pulse).toContain('transform-box: fill-box');
    expect(pulse).toContain('transform-origin: center');
    // The rise is 24 layout units; the pulse ring grows 1.45 times, 11 to about 16 units.
    expect(css).toMatch(/@keyframes ppp-rise \{ from \{ transform: translateY\(calc\(24 \* var\(--u, 1px\)\)\); opacity: 0; \}/);
    expect(css).toMatch(/@keyframes ppp-fade-scale \{ from \{ transform: scale\(0\.98\); opacity: 0; \}/);
    expect(css).toMatch(/@keyframes ppp-grow \{ from \{ transform: scale\(0\.9\); \}/);
    expect(css).toMatch(/@keyframes ppp-pulse \{ from \{ transform: scale\(1\); opacity: 0\.8; \} to \{ transform: scale\(1\.45\); opacity: 0; \} \}/);
  });

  it('has exactly one reduced-motion block, and it is the last rule in the file', () => {
    expect((css.match(/prefers-reduced-motion/g) || []).length).toBe(1);
    const at = css.indexOf('@media (prefers-reduced-motion: reduce)');
    expect(at).toBeGreaterThan(0);
    const [, end] = blockAt(at);
    expect(css.slice(end).trim()).toBe('');
    const block = css.slice(at, end);
    expect(block).toMatch(/animation-duration:\s*0\.01ms !important/);
    expect(block).toMatch(/animation-iteration-count:\s*1 !important/);
    expect(block).toMatch(/transition-duration:\s*0\.01ms !important/);
  });

  it('uses no class selector, no @import and no url(', () => {
    expect(preludes.length).toBeGreaterThan(10);
    for (const p of preludes) expect(/\.[A-Za-z_-]/.test(p), p).toBe(false);
    expect(/@import/i.test(css)).toBe(false);
    expect(/url\(/i.test(raw)).toBe(false);
  });

  it('removes no outline', () => {
    expect(/outline(?:-width|-style)?\s*:\s*(?:none|0)\b/i.test(raw)).toBe(false);
  });

  it('keeps every animation within 1600ms (the 6s breathe aside) and no loop faster than twice a second (rule 7)', () => {
    const anims = values('animation');
    // One animation declaration per keyframe: each keyframe is used by exactly one rule.
    expect(anims.length).toBe(KEYFRAMES.length);
    for (const v of anims) {
      const t = v.match(/(\d+(?:\.\d+)?)(ms|s)\b/);
      expect(t, v).not.toBeNull();
      const d = ms(t[1], t[2]);
      if (v.startsWith('ppp-breathe ')) expect(d).toBe(6000);
      else expect(d, v).toBeLessThanOrEqual(1600);
      // A loop (or an alternating one) shows one change per duration: at least 500ms each, so at most two a second.
      if (/\binfinite\b/.test(v)) expect(d, v).toBeGreaterThanOrEqual(500);
    }
    for (const v of values('transition')) {
      const t = v.match(/(\d+(?:\.\d+)?)(ms|s)\b/);
      expect(t, v).not.toBeNull();
      expect(ms(t[1], t[2]), v).toBeLessThanOrEqual(240);
    }
  });
});

describe('the waiting ring the stylesheet pulses (M9)', () => {
  const players = PILGRIMS.slice(0, 3).map((p, id) => ({ id, position: id * 3, color: p.fill }));
  const board = (pulse) => renderToString(createElement(SVGBoard, { spaces: VIEW_SPACES, players, cur: 1, pts: BOARD_POINTS, ...(pulse === undefined ? {} : { pulse }) }));
  const rings = (html) => [...html.matchAll(/<circle data-pulse=""([^>]*)\/?>/g)].map((m) => m[1]);

  it('draws one gold ring, radius 11, in the active token group only when pulse is true', () => {
    const html = board(true);
    expect(rings(html)).toHaveLength(1);
    const group = html.match(/<g data-token="1"[^>]*>((?:(?!<\/g>)[\s\S])*)<\/g>/)[1];
    const ring = group.match(/<circle data-pulse=""([^>]*)>/)[1];
    for (const a of ['aria-hidden="true"', 'r="11"', 'fill="none"', `stroke="${ACCENT}"`, 'stroke-width="1.5"', 'opacity="0.6"']) expect(ring).toContain(a);
    // The token's own disc stays its first circle (the e2e groups read it), and the number stays the group's text.
    expect(group.indexOf('<circle')).toBeLessThan(group.indexOf('data-pulse'));
    expect(group.indexOf('data-pulse')).toBeLessThan(group.indexOf('<text'));
    expect(rings(board(false))).toHaveLength(0);
    expect(rings(board(undefined))).toHaveLength(0);
  });
});

describe('the question card gets its motion from app.css only', () => {
  it('src/QuestionCard.jsx still holds none of the words its own test forbids', () => {
    const card = read('../QuestionCard.jsx');
    expect(/textOverflow|text-overflow|lineClamp|line-clamp|ellipsis|transition|animation/i.test(card)).toBe(false);
  });
});
