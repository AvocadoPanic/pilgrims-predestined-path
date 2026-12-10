import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  FONT, FONT_DISPLAY, t, u, SCALE, rootScaleStyle, SIZE, FONT_SIZES, FONT_WEIGHTS, SPACE, RADIUS, CAMERA_ZOOM, VISUALLY_HIDDEN,
  BG, SURFACE, SURFACE_LOW, SURFACE_HIGH, PAGE_GRADIENT, SCRIM_BG, HATCH, GOLD_FILL, DECK_BACK,
  TEXT, TEXT_MUTED, ACCENT, MESSAGE, SETBACK, STUCK, CTA_INK, DIVIDER, HALO,
  ELEV_1, ELEV_2, GLOW_GOLD, EDGE_LIGHT, PILGRIMS, CHX, CDK, MOTION,
  CONTRAST_PAIRS, ORNAMENTS, TEXT_COLORS, RETIRED_TEXT_COLORS, journalStyle,
} from './tokens.js';

// Pins on the tokens module: the scale strings, the palette, the board colors and the rule that it stands alone.
const source = (name) => readFileSync(fileURLToPath(new URL('./' + name, import.meta.url)), 'utf8');
const lower = (list) => list.map((c) => c.toLowerCase());

describe('scale units (D-08, D-16)', () => {
  it('writes text and layout sizes as calc() strings', () => {
    expect(t(18)).toBe('calc(18 * var(--t))');
    expect(u(16)).toBe('calc(16 * var(--u))');
  });

  it('has exactly four font sizes and two weights', () => {
    expect(FONT_SIZES).toEqual(['calc(14 * var(--t))', 'calc(18 * var(--t))', 'calc(24 * var(--t))', 'calc(32 * var(--t))']);
    expect(SIZE).toEqual({ label: t(14), body: t(18), heading: t(24), display: t(32) });
    expect(FONT_WEIGHTS).toEqual([400, 700]);
    expect(FONT).toBe("'Alegreya Sans','Segoe UI',system-ui,sans-serif");
    expect(FONT_DISPLAY).toBe('Cinzel,Georgia,serif');
  });

  it('pins the two root formulas, both on dvh', () => {
    expect(SCALE).toEqual({
      phone: 'max(1px, min(100vw / 400, 100dvh / 700))',
      wide: 'max(1px, min(100vw / 960, 100dvh / 600))',
    });
  });

  it('builds the root style from the layout and Large text', () => {
    expect(rootScaleStyle('phone', false)).toEqual({ '--u': SCALE.phone, '--t': 'var(--u)' });
    expect(rootScaleStyle('phone', true)).toEqual({ '--u': SCALE.phone, '--t': 'calc(var(--u) * 1.3333)' });
    expect(rootScaleStyle('wide-compact', true)).toEqual({ '--u': SCALE.wide, '--t': 'calc(var(--u) * 1.3333)' });
    expect(rootScaleStyle('wide-full', false)).toEqual({ '--u': SCALE.wide, '--t': 'var(--u)' });
  });

  it('survives renderToString unchanged', () => {
    const html = renderToString(createElement('div', { style: { ...rootScaleStyle('phone', true), fontSize: SIZE.body } }));
    expect(html).toContain('style="--u:max(1px, min(100vw / 400, 100dvh / 700));--t:calc(var(--u) * 1.3333);font-size:calc(18 * var(--t))"');
  });

  it('pins the spacing scale, the radii and the camera zoom', () => {
    expect(SPACE).toEqual({ xs: u(4), sm: u(8), md: u(16), lg: u(24), xl: u(32), xxl: u(48), xxxl: u(64) });
    expect(RADIUS).toEqual({ tag: u(4), button: u(8), card: u(12), full: '9999px' });
    expect(CAMERA_ZOOM).toBe(1.75);
    expect(VISUALLY_HIDDEN).toEqual({ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' });
  });
});

describe('palette (D-19)', () => {
  it('pins the surfaces and the text colors', () => {
    expect({ BG, SURFACE, SURFACE_LOW, SURFACE_HIGH }).toEqual({ BG: '#0a0608', SURFACE: '#1a0e16', SURFACE_LOW: '#140a10', SURFACE_HIGH: '#24141f' });
    expect({ TEXT, TEXT_MUTED, ACCENT, MESSAGE, SETBACK, STUCK, CTA_INK, HALO }).toEqual({
      TEXT: '#f0e6d3', TEXT_MUTED: '#9a8a7a', ACCENT: '#daa520', MESSAGE: '#c4a85a', SETBACK: '#e07a6e', STUCK: '#c9a27a', CTA_INK: '#1a0a0a', HALO: '#0a0608',
    });
    expect(DIVIDER).toBe('rgba(240,230,211,0.15)');
  });

  it('pins the gradients, the scrim and the hatch', () => {
    expect(PAGE_GRADIENT).toBe('linear-gradient(170deg,#0a0608,#1a0e16,#0a0a12)');
    expect(SCRIM_BG).toBe('rgba(10,6,8,0.72)');
    expect(GOLD_FILL).toBe('linear-gradient(135deg,#daa520,#c49520)');
    expect(DECK_BACK).toBe('linear-gradient(135deg,#1a0a1a,#2a1a2a)');
    expect(HATCH).toBe('repeating-linear-gradient(45deg,transparent,transparent 8px,rgba(218,165,32,0.3) 8px,rgba(218,165,32,0.3) 9px)');
  });

  it('pins the depth tokens with their u() offsets', () => {
    expect(ELEV_1).toBe('0 calc(2 * var(--u)) calc(8 * var(--u)) rgba(0,0,0,0.45)');
    expect(ELEV_2).toBe('0 calc(8 * var(--u)) calc(32 * var(--u)) rgba(0,0,0,0.6)');
    expect(GLOW_GOLD).toBe('0 0 calc(24 * var(--u)) rgba(218,165,32,0.35)');
    expect(EDGE_LIGHT).toBe('inset 0 1px 0 rgba(240,230,211,0.10)');
  });

  it('pins the pilgrim palette in pilgrim id order', () => {
    expect(PILGRIMS.map((p) => p.fill)).toEqual(['#c0392b', '#2874a6', '#1e8449', '#b7950b']);
    expect(PILGRIMS).toEqual([
      { fill: '#c0392b', ink: '#ffffff', field: '#a53125', tint: '#cf6f5f' },
      { fill: '#2874a6', ink: '#ffffff', field: '#215f88', tint: '#588fb1' },
      { fill: '#1e8449', ink: '#ffffff', field: '#18683a', tint: '#4a9966' },
      { fill: '#b7950b', ink: '#1a0a0a', field: '#6c5806', tint: '#b7950b' },
    ]);
  });

  it('leaves the board space colors as they are (T-06-05)', () => {
    expect(CHX).toEqual({ red: '#D94F4F', green: '#3EA55E', blue: '#4A90D9', yellow: '#E8C840', orange: '#E07830', purple: '#9055C8', pink: '#D98AAA' });
    expect(CDK).toEqual({ red: '#A03030', green: '#2A7A3A', blue: '#2A5A9A', yellow: '#AA8A10', orange: '#A05010', purple: '#6030A0' });
  });
});

describe('motion (UI-SPEC motion table)', () => {
  it('pins the durations and easings', () => {
    expect(MOTION).toEqual({
      glide: { min: 450, max: 1100, perUnit: 0.9, ease: 'cubic-bezier(0.22,1,0.36,1)' },
      flip: 350,
      step: { perSpace: 110, min: 300, max: 900 },
      flight: { min: 500, max: 1000, perUnit: 0.6, ease: 'cubic-bezier(0.45,0,0.55,1)' },
      ride: 600,
      sheet: 240,
      handoff: 300,
      press: 80,
      pulse: 1600,
      knob: 120,
      cardWait: 1250,
      turnEndCap: 1400,
      turnEndHold: 400,
      tapGuard: 400,
    });
  });
});

describe('text color allowlists (D-17)', () => {
  it('lists every text color once, and no retired one', () => {
    expect(lower(TEXT_COLORS).sort()).toEqual(lower([
      TEXT, TEXT_MUTED, ACCENT, MESSAGE, SETBACK, STUCK, CTA_INK, '#cf6f5f', '#588fb1', '#4a9966', '#b7950b', '#ffffff',
    ]).sort());
    expect(new Set(lower(TEXT_COLORS)).size).toBe(TEXT_COLORS.length);
    expect(lower(TEXT_COLORS).filter((c) => lower(RETIRED_TEXT_COLORS).includes(c))).toEqual([]);
  });

  it('pins the retired text colors', () => {
    expect(RETIRED_TEXT_COLORS).toEqual(['#3a2a1a', '#4a3a2a', '#5a4a3a', '#6a5a4a', '#7a6a5a', '#8a7a6a', '#8a6a4a', '#bbb', '#c0392b']);
  });

  it('exempts exactly two ornaments, the cross and the star (T-06-04)', () => {
    expect(ORNAMENTS).toEqual(['\u2720', '\u2726']);
    expect(ORNAMENTS.map((g) => g.codePointAt(0).toString(16))).toEqual(['2720', '2726']);
  });

  it('gates every allowed text color, and allows every gated one', () => {
    const gated = new Set(CONTRAST_PAIRS.filter((p) => p.min === 4.5).map((p) => p.fg.toLowerCase()));
    expect(lower(TEXT_COLORS).filter((c) => !gated.has(c))).toEqual([]);
    expect([...gated].filter((c) => !lower(TEXT_COLORS).includes(c))).toEqual([]);
  });
});

describe('journalStyle', () => {
  const normal = (color) => ({ color, fontStyle: 'normal' });

  it('colors a line by its type first', () => {
    expect(journalStyle({ type: 'victory', player: 1 })).toEqual(normal(ACCENT));
    expect(journalStyle({ type: 'shortcut', player: 2 })).toEqual(normal(ACCENT));
    expect(journalStyle({ type: 'system' })).toEqual({ color: TEXT_MUTED, fontStyle: 'italic' });
    expect(journalStyle({ type: 'setback', player: 0 })).toEqual(normal(SETBACK));
    expect(journalStyle({ type: 'stuck', player: 3 })).toEqual(normal(STUCK));
  });

  it('gives any other line with a pilgrim id that pilgrim\'s tint', () => {
    expect(journalStyle({ type: 'advance', player: 0 })).toEqual(normal('#cf6f5f'));
    expect(journalStyle({ type: 'advance', player: 2 })).toEqual(normal('#4a9966'));
    expect(journalStyle({ player: 3 })).toEqual(normal('#b7950b'));
  });

  it('falls back to muted for everything else', () => {
    expect(journalStyle({ type: 'advance' })).toEqual(normal(TEXT_MUTED));
    expect(journalStyle({ type: 'advance', player: 9 })).toEqual(normal(TEXT_MUTED));
    expect(journalStyle({ type: 'advance', player: 'length' })).toEqual(normal(TEXT_MUTED));
    expect(journalStyle({})).toEqual(normal(TEXT_MUTED));
    expect(journalStyle(null)).toEqual(normal(TEXT_MUTED));
  });
});

describe('module rules', () => {
  it('tokens.js and contrast.js stand alone', () => {
    expect(/\bimport\b/.test(source('tokens.js'))).toBe(false);
    expect(/\bimport\b/.test(source('contrast.js'))).toBe(false);
  });

  it('keeps TEXT_MUTED on its own line in the form the mutation check rewrites', () => {
    expect(source('tokens.js')).toContain("export const TEXT_MUTED = '#9a8a7a';");
  });
});
