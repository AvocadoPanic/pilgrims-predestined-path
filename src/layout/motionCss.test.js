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

const KEYFRAMES = [
  'ppp-breathe', 'ppp-flip-out', 'ppp-flip-in', 'ppp-rise', 'ppp-fade-scale', 'ppp-fade', 'ppp-grow', 'ppp-pulse',
  // The celebrations (plan 06-25, UI-SPEC "Celebrations" C1 to C6).
  'ppp-ring', 'ppp-ring-small', 'ppp-float', 'ppp-hop', 'ppp-trap-pulse', 'ppp-rays', 'ppp-sheen', 'ppp-check',
  // The setup storm (plan 06.1-05, UI-SPEC "Setup").
  'ppp-rain',
  // The "+n" floater of the 3D board, a rise or only a fade (plan 06.1-14, UI-SPEC "Motion (additions to Phase 6)").
  'ppp-float-3d', 'ppp-float-fade-3d',
  // The end block's fade after the 3D road's finale (plan 06.1-20, D-08).
  'ppp-end-in',
];

// The celebration rules, each with the animation it must declare.
const EFFECT_RULES = {
  '[data-effect="ring"]': 'animation: ppp-ring 500ms ease-out both',
  '[data-effect="burst"]': 'animation: ppp-ring 500ms ease-out both',
  '[data-effect="ring-small"]': 'animation: ppp-ring-small 250ms ease-out both',
  '[data-effect="floater"]': 'animation: ppp-float 900ms ease-out both',
  '[data-token][data-hop]': 'animation: ppp-hop 300ms ease-out both',
  '[data-effect="pulse"]': 'animation: ppp-trap-pulse 400ms ease-in-out 2 both',
  '[data-effect="rays"]': 'animation: ppp-rays 2400ms ease-out both',
  '[data-quiz-result="correct"] [data-correct="true"]': 'animation: ppp-sheen 600ms ease-in-out',
  '[data-quiz-result="correct"] [data-correct="true"] polyline': 'animation: ppp-check 300ms ease-out both',
  '[data-still]': 'animation: none',
};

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
  '[data-backdrop-rain]',
  '[data-progress]',
  ...Object.keys(EFFECT_RULES),
];

const PROGRESS_TRANSITION = 'width 600ms ease-out';

// The rule (selector list split on commas) that a selector belongs to, as its declaration text.
function ruleFor(selector) {
  const m = [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].find((r) => r[1].split(',').map((s) => s.trim()).includes(selector));
  return m ? m[2] : null;
}

describe('src/app.css motion (D-19, plans 06-23 and 06-24)', () => {
  it('defines each of the twenty keyframes exactly once', () => {
    expect(KEYFRAMES.length).toBe(20);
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

  it('keeps every animation within 1600ms (the 6s breathe and the 2400ms rays aside) and no loop faster than twice a second (rule 7)', () => {
    // animation: none (the still effects) starts nothing and is left out.
    const anims = values('animation').filter((v) => v !== 'none');
    // One animation declaration per keyframe: each keyframe is used by exactly one rule.
    expect(anims.length).toBe(KEYFRAMES.length);
    for (const name of KEYFRAMES) expect(anims.filter((v) => v.startsWith(`${name} `)).length, name).toBe(1);
    for (const v of anims) {
      const t = v.match(/(\d+(?:\.\d+)?)(ms|s)\b/);
      expect(t, v).not.toBeNull();
      const d = ms(t[1], t[2]);
      if (v.startsWith('ppp-breathe ')) expect(d).toBe(6000);
      else if (v.startsWith('ppp-rays ')) expect(d).toBe(2400);
      else expect(d, v).toBeLessThanOrEqual(1600);
      // A loop (or an alternating one) shows one change per duration: at least 500ms each, so at most two a second.
      if (/\binfinite\b/.test(v)) expect(d, v).toBeGreaterThanOrEqual(500);
    }
    // The standings bar's width transition (plan 06.1-12) is the one slower than 240ms, named here so a second one is a visible diff.
    expect(values('transition').filter((v) => v === PROGRESS_TRANSITION)).toHaveLength(1);
    for (const v of values('transition').filter((x) => x !== PROGRESS_TRANSITION && x !== 'none')) {
      const t = v.match(/(\d+(?:\.\d+)?)(ms|s)\b/);
      expect(t, v).not.toBeNull();
      expect(ms(t[1], t[2]), v).toBeLessThanOrEqual(240);
    }
  });

  it('gives each celebration its motion (C1 to C6), and the still effects none', () => {
    for (const [selector, animation] of Object.entries(EFFECT_RULES)) expect(ruleFor(selector), selector).toContain(animation);
    // The burst shares the ring's keyframes and ends at scale 2.7 (radius 9 to about 24).
    expect(css).toMatch(/\n\[data-effect="burst"\] \{ --ring-end: 2\.7; \}/);
    for (const s of ['[data-effect="ring"]', '[data-effect="ring-small"]', '[data-effect="rays"]']) {
      expect(ruleFor(s), s).toContain('transform-box: fill-box');
      expect(ruleFor(s), s).toContain('transform-origin: center');
    }
    // C1 radius 10 to 28; C3 small ring 4 to 12 and the floater up 16 units; C4 the hop 6 units, by translate so the
    // token's own transform stays; C6 30 degrees.
    expect(css).toMatch(/@keyframes ppp-ring \{ from \{ transform: scale\(1\); opacity: 0\.8; \} to \{ transform: scale\(var\(--ring-end, 2\.8\)\); opacity: 0; \} \}/);
    expect(css).toMatch(/@keyframes ppp-ring-small \{ from \{ transform: scale\(1\); opacity: 0\.8; \} to \{ transform: scale\(3\); opacity: 0; \} \}/);
    expect(css).toMatch(/@keyframes ppp-float \{ from \{ transform: translateY\(0\); opacity: 1; \} to \{ transform: translateY\(-16px\); opacity: 0; \} \}/);
    expect(css).toMatch(/@keyframes ppp-hop \{ from \{ translate: 0 0; \} 50% \{ translate: 0 -6px; \} to \{ translate: 0 0; \} \}/);
    expect(css).toMatch(/@keyframes ppp-rays \{ from \{ transform: rotate\(0deg\); opacity: 0\.7; \}[^}]*\} to \{ transform: rotate\(30deg\); opacity: 0; \} \}/);
    // The still rule comes after every effect rule, so it wins over each of them.
    const still = css.indexOf('[data-still]');
    for (const s of Object.keys(EFFECT_RULES).filter((k) => k !== '[data-still]')) expect(css.indexOf(s), s).toBeLessThan(still);
  });

  it('puts every celebration rule before the reduced-motion block', () => {
    const at = css.indexOf('@media (prefers-reduced-motion: reduce)');
    for (const s of Object.keys(EFFECT_RULES)) {
      expect(css.indexOf(s), s).toBeGreaterThan(-1);
      expect(css.lastIndexOf(s), s).toBeLessThan(at);
    }
  });

  it('loops only the breathe, the waiting ring and the setup rain; the trap pulse runs exactly two 400ms passes (two changes in 800ms, never more than two a second)', () => {
    const anims = values('animation').filter((v) => v !== 'none');
    const loops = anims.filter((v) => /\binfinite\b/.test(v)).map((v) => v.split(' ')[0]);
    expect(loops.sort()).toEqual(['ppp-breathe', 'ppp-pulse', 'ppp-rain']);
    expect(values('animation-iteration-count').filter((v) => !/!important/.test(v))).toEqual([]);
    // Only the trap pulse names an iteration count, and it is 2.
    const counted = anims.filter((v) => v.split(/\s+/).some((w) => /^\d+(?:\.\d+)?$/.test(w)));
    expect(counted).toEqual(['ppp-trap-pulse 400ms ease-in-out 2 both']);
    expect(css).toMatch(/@keyframes ppp-trap-pulse \{ from \{ opacity: 0\.9; \} 50% \{ opacity: 0\.3; \} to \{ opacity: 0\.9; \} \}/);
  });

  it('the right-answer sheen peaks at alpha 0.12 over the block, in gold, and needs no url', () => {
    const at = css.indexOf('@keyframes ppp-sheen');
    const [, end] = blockAt(at);
    const block = css.slice(at, end);
    const alphas = [...block.matchAll(/rgba\(\s*218,\s*165,\s*32,\s*([\d.]+)\s*\)/g)].map((m) => Number(m[1]));
    expect(alphas.length).toBe(2);
    for (const a of alphas) expect(a).toBeLessThanOrEqual(0.12);
    // The block's own tint is its background color, which the sheen (a background image) leaves in place.
    expect(/background-color|background\s*:/.test(block)).toBe(false);
    expect(block).toMatch(/background-position: -100% 0;[\s\S]*background-position: 200% 0;/);
  });
});

describe('the setup storm and the focus ring (plan 06.1-05)', () => {
  it('drifts the rain layer over 900ms, linear and endless, by one streak period, and no luminance changes', () => {
    expect(ruleFor('[data-backdrop-rain]')).toContain('animation: ppp-rain 900ms linear infinite');
    expect(css).toMatch(/@keyframes ppp-rain \{ from \{ background-position: 0 0; \} to \{ background-position: 12px 0; \} \}/);
    const at = css.indexOf('@keyframes ppp-rain');
    const [, end] = blockAt(at);
    expect(/opacity|filter|color|brightness/.test(css.slice(at, end))).toBe(false);
  });

  it('gives every button, switch and tab stop a 2px GOLD_BRIGHT outline, 2px off, with a 6px RING_DARK spread', () => {
    const rule = ruleFor('button:focus-visible');
    expect(rule).not.toBeNull();
    expect(rule).toContain('outline: 2px solid #f3dca0');
    expect(rule).toContain('outline-offset: 2px');
    expect(rule).toMatch(/box-shadow: 0 0 0 6px rgba\(7,6,10,0\.9\)/);
    const selectors = css.match(/([^{};]+)\{[^{}]*outline: 2px solid #f3dca0/)[1].split(',').map((s) => s.trim());
    expect(selectors).toContain('button:focus-visible');
    expect(selectors).toContain('[role="switch"]:focus-visible');
    expect(selectors.some((s) => s.startsWith('[tabindex]') && s.endsWith(':focus-visible'))).toBe(true);
  });

  it('removes no outline, in either spelling', () => {
    expect(/outline\s*:\s*none/i.test(raw)).toBe(false);
    expect(/outline\s*:\s*0\b/i.test(raw)).toBe(false);
    expect(/outline-style\s*:\s*none/i.test(raw)).toBe(false);
  });

  it('stills the rain in the reduced-motion block, which is still the last rule in the file', () => {
    const at = css.indexOf('@media (prefers-reduced-motion: reduce)');
    const [, end] = blockAt(at);
    expect(css.slice(end).trim()).toBe('');
    const block = css.slice(at, end);
    expect(block).toMatch(/\[data-backdrop-rain\]\s*\{\s*animation:\s*none;?\s*\}/);
    // The still rule comes after the rain's own rule, so it wins on order.
    expect(css.indexOf('[data-backdrop-rain] { animation: ppp-rain')).toBeLessThan(at);
  });
});

describe('glass blur and the standings bar (plan 06.1-12)', () => {
  const GLASS_RULE = '[data-tier="high"][data-layout="wide"] [data-glass]:not(aside)';
  const REDUCED_AT = css.indexOf('@media (prefers-reduced-motion: reduce)');

  it('blurs the strip, bar and icon buttons 10px with saturate 1.2, only under data-tier high and data-layout wide, and never the side panel or a scrim (plan 06.1-21)', () => {
    expect(css.indexOf(GLASS_RULE)).toBeGreaterThan(-1);
    expect(ruleFor(GLASS_RULE)).toMatch(/backdrop-filter:\s*blur\(10px\) saturate\(1\.2\)/);
    // No other rule blurs anything: every backdrop-filter in the file sits in the one gated rule, which leaves out an aside, and no
    // rule blurs a scrim (a full-screen blur behind a moving canvas costs a frame's budget on the yardstick GPU).
    const blurred = [...css.matchAll(/([^{};]+)\{([^{}]*backdrop-filter[^{}]*)\}/g)].map((m) => m[1].trim());
    expect(blurred).toEqual([GLASS_RULE]);
    expect(css).not.toMatch(/\[data-scrim\]\s*\{[^}]*backdrop-filter/);
  });

  it('writes the unprefixed property, so the build keeps it (a prefixed-only rule leaves Chrome with no blur)', () => {
    expect(/-webkit-backdrop-filter/.test(raw)).toBe(false);
    expect(values('backdrop-filter')).toHaveLength(1);
  });

  it('puts the blur rules before the reduced-motion block, which stays last', () => {
    expect(css.indexOf(GLASS_RULE)).toBeLessThan(REDUCED_AT);
    const [, end] = blockAt(REDUCED_AT);
    expect(css.slice(end).trim()).toBe('');
  });

  it('eases a standings bar over 600ms ease-out and sets it to none under reduced motion, after its own rule', () => {
    expect(ruleFor('[data-progress]')).toContain(`transition: ${PROGRESS_TRANSITION}`);
    const [, end] = blockAt(REDUCED_AT);
    expect(css.slice(REDUCED_AT, end)).toMatch(/\[data-progress\]\s*\{\s*transition:\s*none;?\s*\}/);
    expect(css.indexOf('[data-progress] { transition: width')).toBeLessThan(REDUCED_AT);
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
