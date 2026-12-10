import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import { reducer, initialState } from '../game/engine.js';
import { PLAY } from '../content/copy.js';
import { TEXT, PILGRIMS, FONT_SIZES, FONT_DISPLAY } from '../ui/tokens.js';
import { viewModel } from './viewModel.js';
import Handoff from './Handoff.jsx';

// Render pins on the pass-the-device screen (LAY-05, D-11, D-12, UI-SPEC "Handoff"), for each of the four pilgrims.

const PLAYERS = viewModel(reducer(initialState(), { type: 'START', numP: 4, seed: 1, quiz: false, pool: { size: 0, core: 0 } })).players;
const RECAP = 'Christian: Double Green → #13';
const NOOP = () => {};

const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const count = (hay, needle) => hay.split(needle).length - 1;
const styles = (html) => [...html.matchAll(/style="([^"]*)"/g)].map((m) => m[1]);
const prop = (style, name) => {
  const m = style.match(new RegExp(`(?:^|;)${name}:([^;]+)`));
  return m ? m[1] : null;
};
// The style attribute of the first element that starts with the given text.
const styleOf = (h, open) => {
  const at = h.indexOf(open);
  expect(at, open).toBeGreaterThan(-1);
  return (h.slice(at, h.indexOf('>', at)).match(/style="([^"]*)"/) || [])[1] || '';
};
const html = (player, { recap = null, extra = null } = {}) => decoded(renderToString(<Handoff player={player} recap={recap} onDismiss={NOOP} extra={extra} />));

describe.each(PLAYERS.map((p) => [p.name, p]))('the handoff for %s', (name, player) => {
  it('marks the dialog with the pilgrim id and fills it with the pilgrim field color', () => {
    const h = html(player);
    expect(h.startsWith('<dialog')).toBe(true);
    expect(h).toContain(`data-handoff="${player.id}"`);
    const dialogStyle = styles(h)[0];
    expect(prop(dialogStyle, 'background')).toBe(PILGRIMS[player.id].field);
  });

  it('has one surface button whose name is the heading plus the hint', () => {
    const h = html(player);
    expect(count(h, '<button')).toBe(1);
    expect(h).toContain(`aria-labelledby="handoff-${player.id}-heading handoff-${player.id}-hint"`);
    expect(h).toContain(`id="handoff-${player.id}-heading"`);
    expect(h).toContain(`>${PLAY.passTo(name)}</span>`);
    expect(h).toContain(`>${PLAY.handoffHint}</span>`);
  });

  it('shows the token disc with the pilgrim number in the token ink', () => {
    const h = html(player);
    const disc = h.match(/<span data-disc=""[^>]*style="([^"]*)"[^>]*>([^<]*)</);
    expect(disc).not.toBeNull();
    expect(disc[2]).toBe(String(player.id + 1));
    expect(prop(disc[1], 'color')).toBe(player.ink);
    expect(prop(disc[1], 'background')).toBe(player.color);
  });

  it('uses only TEXT and the token ink as text colors, and only the four type sizes', () => {
    const h = html(player, { recap: RECAP });
    const colors = [...new Set(styles(h).map((s) => prop(s, 'color')).filter((c) => c !== null))];
    expect(colors.filter((c) => c !== TEXT && c !== player.ink)).toEqual([]);
    expect(colors).toContain(TEXT);
    const sizes = [...new Set(styles(h).map((s) => prop(s, 'font-size')).filter((v) => v !== null))];
    expect(sizes.filter((v) => !FONT_SIZES.includes(v))).toEqual([]);
  });

  it('renders no recap block when recap is unset', () => {
    const h = html(player);
    expect(h).not.toContain(PLAY.lastTurn);
    expect(h).not.toContain('data-recap');
    expect(h).not.toContain('aria-describedby');
  });

  it('with a recap shows the label and the line once, and describes the button with them', () => {
    const h = html(player, { recap: RECAP });
    expect(count(h, PLAY.lastTurn)).toBe(1);
    expect(count(h, RECAP)).toBe(1);
    expect(h).toContain(`aria-describedby="handoff-${player.id}-recap"`);
    expect(h.indexOf(PLAY.lastTurn)).toBeLessThan(h.indexOf('data-disc'));
  });

  it('renders extra after the button as its sibling, never inside it', () => {
    const h = html(player, { extra: <span data-extra="">x</span> });
    const close = h.indexOf('</button>');
    expect(close).toBeGreaterThan(0);
    expect(h.indexOf('data-extra')).toBeGreaterThan(close);
    expect(h.slice(close)).toMatch(/^<\/button><span data-extra="">x<\/span><\/dialog>$/);
  });

  it('wraps long text and lets the surface scroll inside the dialog', () => {
    const h = html(player, { recap: RECAP });
    const button = styleOf(h, '<button');
    expect(prop(button, 'overflow-y')).toBe('auto');
    expect(prop(styles(h)[0], 'overflow')).toBe('hidden');
    expect(count(h, 'overflow-wrap:break-word')).toBeGreaterThanOrEqual(4);
  });

  it('sets \"Pass to {name}\" and the disc numeral in Cinzel 700, with no letter-spacing on the heading', () => {
    const h = html(player);
    const heading = styleOf(h, `<span id="handoff-${player.id}-heading"`);
    expect(prop(heading, 'font-family')).toBe(FONT_DISPLAY);
    expect(prop(heading, 'font-weight')).toBe('700');
    expect(prop(heading, 'letter-spacing')).toBeNull();
    expect(prop(heading, 'color')).toBe(TEXT);
    const disc = styleOf(h, '<span data-disc=""');
    expect(prop(disc, 'font-family')).toBe(FONT_DISPLAY);
    expect(prop(disc, 'font-weight')).toBe('700');
    expect(prop(disc, 'color')).toBe(player.ink);
  });

  it('adds a 1px inner frame inset 16u: aria-hidden, no text, never hit by a tap, before the button, no color property', () => {
    const h = html(player, { recap: RECAP });
    expect(count(h, 'data-handoff-frame')).toBe(1);
    const open = h.indexOf('<div aria-hidden="true" data-handoff-frame=""');
    expect(open).toBeGreaterThan(-1);
    expect(open).toBeLessThan(h.indexOf('<button'));
    expect(h.slice(open, h.indexOf('</div>', open) + 6)).toMatch(/^<div[^>]*><\/div>$/);
    const frame = styleOf(h, '<div aria-hidden="true" data-handoff-frame=""');
    expect(prop(frame, 'position')).toBe('absolute');
    expect(prop(frame, 'inset')).toBe('calc(16 * var(--u))');
    expect(prop(frame, 'border')).toBe('1px solid rgba(243,235,221,0.25)');
    expect(prop(frame, 'pointer-events')).toBe('none');
    expect(prop(frame, 'color')).toBeNull();
  });

  it('keeps the field solid, with no gold and no TEXT_MUTED anywhere on it', () => {
    const h = html(player, { recap: RECAP });
    expect(h).not.toContain('218,165,32');
    expect(h).not.toContain('#d9b46a');
    expect(h).not.toContain('#c3b8a2');
  });
});

// User decision 2A (2026-12-07): the tap guard's 400ms start at the first painted frame. The guard's timing is proven
// in src/ui/turnView.test.js (createPaintedTapGuard) and the e2e handoff group; these pins tie the component to it.
describe('the handoff tap guard', () => {
  const source = readFileSync(new URL('./Handoff.jsx', import.meta.url), 'utf8');
  it('uses the guard that starts at the first painted frame, with requestAnimationFrame and its cancel', () => {
    expect(source).toContain("import { createPaintedTapGuard } from '../ui/turnView.js';");
    expect(source).not.toMatch(/createTapGuard\(/);
    expect(source).toMatch(/createPaintedTapGuard\(\{ now: [^}]*raf, cancel \}\)/);
    expect(source).toContain('win.requestAnimationFrame(cb)');
    expect(source).toContain('win.cancelAnimationFrame(id)');
  });
  it('cancels a pending start when it unmounts', () => {
    expect(source).toMatch(/return \(\) => \{\s*mounted\.current = false;\s*g\.stop\(\);/);
  });
  it('refuses a tap while the guard does not accept it', () => {
    expect(source).toContain('if (sent.current || !guard.current || !guard.current.accepts()) return;');
  });
});
