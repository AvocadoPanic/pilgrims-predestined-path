import { describe, it, expect, afterAll } from 'vitest';
import { renderToString } from 'react-dom/server';
import { SETUP, UPDATE, INSTALL, QUIZ_UI } from '../content/copy.js';
import { FONT_SIZES, FONT_WEIGHTS, TEXT_COLORS, RETIRED_TEXT_COLORS } from '../ui/tokens.js';
import { setupScreen } from './setupScreen.jsx';

// Render pins on the setup screen (LAY-01, LAY-02, LAY-04, D-15, D-17): the block order in each arrangement, the type
// scale and the palette, the count buttons and the Quiz mode switch, and the states of the Phase 2 start flow
// (an update waiting, an update being applied, the install row, a replayed deck).

const LAYOUTS = ['phone', 'wide-full', 'wide-compact'];
// App starts a new game with Quiz mode on (D-14), so the base state passes quiz true.
const BASE = { numP: 2, quiz: true, applying: false, updateWaiting: false, installMode: null, replaySeed: null };
const NOOP = () => {};
const ACTIONS = { setNumP: NOOP, toggleQuiz: NOOP, onStart: NOOP, promptInstall: NOOP };

let rendered = 0;
function render(layout, patch = {}) {
  rendered += 1;
  return decoded(renderToString(setupScreen({ ui: { layout, large: false }, setup: { ...BASE, ...patch }, actions: ACTIONS })));
}

// The HTML with React's text markers removed and entities decoded, tags kept.
const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
const prop = (style, name) => {
  const m = style.match(new RegExp(`(?:^|;)${name}:([^;]+)`));
  return m ? m[1] : null;
};
// Every inline style, each with the text that directly follows its element's open tag.
const styles = (html) => [...html.matchAll(/style="([^"]*)"[^>]*>([^<]*)/g)].map((m) => ({ style: m[1], text: m[2] }));
// The open tag of every button, in document order.
const buttonTags = (html) => [...html.matchAll(/<button[^>]*>/g)].map((m) => m[0]);
// The open tag of the button whose text starts right after it.
const buttonBefore = (html, text) => buttonTags(html).find((tag) => html.includes(tag + text)) || null;

// Every variant the tests below render: each layout in the plain state and in every start-flow state.
const STATES = {
  plain: {},
  three: { numP: 3 },
  quizOff: { quiz: false },
  waiting: { updateWaiting: true },
  applying: { updateWaiting: true, applying: true },
  prompt: { installMode: 'prompt' },
  ios: { installMode: 'ios' },
  replay: { replaySeed: '2223FC' },
};
const ALL = LAYOUTS.flatMap((layout) => Object.entries(STATES).map(([name, patch]) => ({ layout, name, html: render(layout, patch) })));

describe('the setup screen', () => {
  it('puts the controls before the epigraph on a phone and after the TULIP rows on a wide screen', () => {
    for (const { layout, html } of ALL) {
      const pilgrims = html.indexOf(`>${SETUP.pilgrims}<`);
      const quote = html.indexOf(`>${SETUP.epigraph.quote}<`);
      const tulip = html.indexOf(`>${SETUP.tulipLabel}<`);
      [pilgrims, quote, tulip].forEach((i) => expect(i).toBeGreaterThan(-1));
      if (layout === 'phone') expect(pilgrims).toBeLessThan(quote);
      else {
        expect(pilgrims).toBeGreaterThan(tulip);
        expect(quote).toBeLessThan(tulip);
      }
    }
  });

  it('uses only the four type sizes and the two weights', () => {
    for (const { html } of ALL) {
      const all = styles(html);
      const sizes = all.map((s) => prop(s.style, 'font-size')).filter((v) => v !== null);
      expect(sizes.length).toBeGreaterThan(10);
      expect([...new Set(sizes)].filter((v) => !FONT_SIZES.includes(v))).toEqual([]);
      const weights = all.map((s) => prop(s.style, 'font-weight')).filter((v) => v !== null);
      expect(weights.length).toBeGreaterThan(10);
      expect([...new Set(weights)].filter((v) => !FONT_WEIGHTS.includes(Number(v)))).toEqual([]);
    }
  });

  it('colors text only from TEXT_COLORS, and no retired color appears anywhere', () => {
    for (const { html } of ALL) {
      const colored = styles(html).filter((s) => prop(s.style, 'color') !== null);
      expect(colored.length).toBeGreaterThan(10);
      expect(colored.filter((s) => !TEXT_COLORS.includes(prop(s.style, 'color'))).map((s) => `${prop(s.style, 'color')} on ${JSON.stringify(s.text)}`)).toEqual([]);
      const lower = html.toLowerCase();
      expect(RETIRED_TEXT_COLORS.filter((c) => new RegExp(`${c}(?![0-9a-f])`).test(lower))).toEqual([]);
    }
  });

  it('has three count buttons with aria-pressed, the picked count alone pressed', () => {
    for (const { name, html } of ALL) {
      const counts = ['2', '3', '4'].map((n) => buttonBefore(html, `${n}<`));
      counts.forEach((tag) => expect(tag).toMatch(/aria-pressed="(true|false)"/));
      const want = name === 'three' ? 1 : 0;
      expect(counts.map((tag) => tag.includes('aria-pressed="true"'))).toEqual([0, 1, 2].map((i) => i === want));
      expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    }
  });

  it('makes Quiz mode the first switch, on by default, described by quiz-help, with its state word (D-14, QUIZ-06)', () => {
    for (const { name, html } of ALL) {
      const first = html.match(/<button[^>]*role="switch"[^>]*>/);
      expect(first).not.toBeNull();
      expect(first[0]).toContain('aria-describedby="quiz-help"');
      expect(first[0]).toContain(`aria-checked="${name === 'quizOff' ? 'false' : 'true'}"`);
      expect(html.match(/id="quiz-help"/g)).toHaveLength(1);
      expect(html).toContain(`>${QUIZ_UI.helper}<`);
      const after = html.slice(html.indexOf(first[0]), html.indexOf('</button>', html.indexOf(first[0])));
      expect(after).toContain(`>${QUIZ_UI.switchLabel}<`);
      expect(after).toContain(`>${name === 'quizOff' ? QUIZ_UI.off : QUIZ_UI.on}<`);
    }
  });

  it('disables Start, the count buttons and the switch while an update is applied, and says it is loading', () => {
    for (const { name, html } of ALL) {
      const start = buttonBefore(html, `${SETUP.start}<`);
      const counts = ['2', '3', '4'].map((n) => buttonBefore(html, `${n}<`));
      const sw = html.match(/<button[^>]*role="switch"[^>]*>/)[0];
      const locked = name === 'applying';
      [start, ...counts, sw].forEach((tag) => expect(/ disabled=""/.test(tag)).toBe(locked));
      expect(html.includes(`>${UPDATE.loading}<`)).toBe(locked);
      expect(html.includes(`>${UPDATE.waiting}<`)).toBe(name === 'waiting');
    }
  });

  it('shows the update line above Start inside the bottom bar on a phone, and after Start on a wide screen', () => {
    for (const { layout, name, html } of ALL.filter((v) => v.name === 'waiting' || v.name === 'applying')) {
      const line = name === 'waiting' ? UPDATE.waiting : UPDATE.loading;
      const at = html.indexOf(`>${line}<`);
      const start = html.indexOf(`>${SETUP.start}<`);
      if (layout === 'phone') {
        const bar = html.indexOf('data-setup-bar=""');
        expect(bar).toBeGreaterThan(-1);
        expect(bar).toBeLessThan(at);
        expect(at).toBeLessThan(start);
      } else {
        expect(html).not.toContain('data-setup-bar');
        expect(start).toBeLessThan(at);
      }
    }
  });

  it('holds Start in the phone bar and at the bottom of the wide controls block', () => {
    for (const { layout, html } of ALL) {
      const start = html.indexOf(`>${SETUP.start}<`);
      if (layout === 'phone') {
        expect(html.indexOf('data-setup-bar=""')).toBeLessThan(start);
        expect(html.indexOf('data-setup-block="footer"')).toBeLessThan(html.indexOf('data-setup-bar=""'));
      } else {
        expect(html.indexOf('data-setup-side=""')).toBeLessThan(html.indexOf('data-setup-block="controls"'));
        expect(html.indexOf(`>${QUIZ_UI.helper}<`)).toBeLessThan(start);
        expect(start).toBeLessThan(html.indexOf('data-setup-block="footer"'));
      }
    }
  });

  it('shows the install button, the iOS line, the replay line and the build id', () => {
    for (const { name, html } of ALL) {
      expect(html.includes(`>${INSTALL.button}<`)).toBe(name === 'prompt');
      expect(html.includes(`>${INSTALL.ios}<`)).toBe(name === 'ios');
      expect(html.includes(`>${SETUP.replaying('2223FC')}<`)).toBe(name === 'replay');
      expect(html).toContain('>dev<');
    }
  });

  it('keeps the TULIP rows as three runs each: the letter, the name and the gloss', () => {
    for (const { html } of ALL) {
      SETUP.tulip.forEach((r) => {
        expect(html).toContain(`>${r.letter}</b>`);
        expect(html).toContain(`> ${r.name}:</b>`);
        expect(html).toContain(`> ${r.gloss}</span>`);
      });
    }
  });

  it('lets only the reading column scroll on a wide screen, and only the column on a phone', () => {
    for (const { layout, html } of ALL) {
      const tagOf = (attr) => {
        const m = html.match(new RegExp(`<div ${attr}=""[^>]*>`));
        return m ? m[0] : null;
      };
      if (layout === 'phone') {
        expect(tagOf('data-setup-scroll')).toContain('overflow-y:auto');
        expect(tagOf('data-setup-reading')).toBeNull();
      } else {
        expect(tagOf('data-setup-reading')).toContain('overflow-y:auto');
        expect(tagOf('data-setup-side')).not.toContain('overflow');
        expect(tagOf('data-setup-scroll')).toBeNull();
      }
    }
  });

  afterAll(() => {
    expect(rendered).toBeGreaterThanOrEqual(8);
    expect(ALL).toHaveLength(LAYOUTS.length * Object.keys(STATES).length);
  });
});
