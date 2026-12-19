import { describe, it, expect, afterAll } from 'vitest';
import { renderToString } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SETUP, UPDATE, INSTALL, OFFLINE, QUIZ_UI, WAYSIDE, PLAYER_NAMES, BIBLE } from '../content/copy.js';
import { TRANSLATIONS } from '../content/translations.js';
import { MAX_NAME_LENGTH } from '../ui/namesStore.js';
import { SIZE, TEXT, TEXT_MUTED, FONT_SIZES, FONT_WEIGHTS, TEXT_COLORS, RETIRED_TEXT_COLORS, FONT_DISPLAY, RADIUS, SURFACE, SURFACE_LOW, EDGE_GOLD, ELEV_2, GOLD_FILL, CTA_INK, HATCH, u } from '../ui/tokens.js';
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
  named: { names: ['Ann', '', '  ', 'Bo'] },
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
      // The Graphics group (plan 06.1-09) and the translation group (plan 07-08) have one pressed button each, so the page holds three.
      expect(html.match(/aria-pressed="true"/g)).toHaveLength(3);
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

  // Plan 06.1-05 (D-07, GFX-06): the cinematic glass look over the CSS storm.
  it('opens on SetupBackdrop: the root\'s first child, aria-hidden, five layers, the rain one marked, no text', () => {
    for (const { html } of ALL) {
      const root = html.indexOf('data-screen="setup"');
      const backdropAt = html.indexOf('<div aria-hidden="true" data-setup-backdrop=""');
      expect(root).toBeGreaterThan(-1);
      expect(backdropAt).toBeGreaterThan(root);
      // The backdrop is the first element after the root's own open tag, before any block.
      expect(html.slice(html.indexOf('>', root) + 1).startsWith('<div aria-hidden="true" data-setup-backdrop=""')).toBe(true);
      expect(backdropAt).toBeLessThan(html.indexOf('data-setup-block='));
      const end = html.indexOf('</div></div>', backdropAt) + '</div></div>'.length;
      const backdrop = html.slice(backdropAt, end);
      expect(backdrop.match(/data-backdrop-layer="/g)).toHaveLength(5);
      expect(backdrop.match(/data-backdrop-rain=""/g)).toHaveLength(1);
      expect(backdrop).toContain('pointer-events:none');
      // No text node anywhere inside it: every ">" is followed by a tag or the end.
      expect(/>[^<]+</.test(backdrop)).toBe(false);
      expect(html.match(/data-setup-backdrop=""/g)).toHaveLength(1);
    }
  });

  it('names Cinzel on the title, and puts every block on SURFACE glass with the panel radius, a gold edge and no hatch', () => {
    for (const { html } of ALL) {
      const h1 = html.match(/<h1 style="([^"]*)"/)[1];
      expect(prop(h1, 'font-family')).toBe(FONT_DISPLAY);
      expect(prop(h1, 'font-weight')).toBe('700');
      for (const name of ['controls', 'epigraph', 'how', 'tulip']) {
        const tag = html.match(new RegExp(`<div data-setup-block="${name}" style="([^"]*)"`));
        expect(tag, name).not.toBeNull();
        const style = tag[1];
        expect(prop(style, 'background'), name).toBe(SURFACE);
        expect(prop(style, 'border-radius'), name).toBe(RADIUS.panel);
        expect(prop(style, 'border'), name).toBe(`1px solid ${EDGE_GOLD}`);
        expect(prop(style, 'box-shadow'), name).toContain(ELEV_2);
        expect(prop(style, 'padding'), name).toBe(u(24));
      }
      expect(html).not.toContain(HATCH);
      expect(html).not.toContain('45deg');
    }
  });

  it('keeps Start on the gold gradient, and makes the phone bar LOW glass with a gold top edge', () => {
    for (const { layout, html } of ALL) {
      const start = html.match(/<button[^>]*data-setup-start=""[^>]*style="([^"]*)"/)[1];
      expect(prop(start, 'background')).toBe(GOLD_FILL);
      expect(prop(start, 'color')).toBe(CTA_INK);
      if (layout === 'phone') {
        const bar = html.match(/<div data-setup-bar="" style="([^"]*)"/)[1];
        expect(prop(bar, 'background')).toBe(SURFACE_LOW);
        expect(prop(bar, 'border-top')).toBe(`1px solid ${EDGE_GOLD}`);
      }
    }
  });

  it('puts the tag legend in How to Play right after the wayside rule, and keeps Quiz mode the first switch', () => {
    for (const { html } of ALL) {
      const how = html.slice(html.indexOf('data-setup-block="how"'), html.indexOf('data-setup-block="tulip"'));
      const wayside = how.indexOf(`>${WAYSIDE.rulesLine}<`);
      const legend = how.indexOf(`>${QUIZ_UI.tagLegend}<`);
      expect(wayside).toBeGreaterThan(-1);
      expect(legend).toBeGreaterThan(wayside);
      expect(how.indexOf(`>${SETUP.note}<`)).toBeGreaterThan(legend);
      expect(html.match(new RegExp(QUIZ_UI.tagLegend.slice(0, 30).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'))).toHaveLength(1);
      const first = html.match(/<button[^>]*role="switch"[^>]*>/)[0];
      expect(first).toContain('aria-describedby="quiz-help"');
    }
  });

  afterAll(() => {
    expect(rendered).toBeGreaterThanOrEqual(8);
    expect(ALL).toHaveLength(LAYOUTS.length * Object.keys(STATES).length);
  });
});

// Plan 07-08 (BIB-01, D-05, UI-SPEC defaults 1 and 4): the translation choice is its own setup block.
describe('the translation block on setup', () => {
  const at = (html, needle) => html.indexOf(needle);
  const blockText = (html, name) => {
    const start = html.indexOf(`data-setup-block="${name}"`);
    return html.slice(start, html.indexOf('data-setup-block=', start + 10) === -1 ? undefined : html.indexOf('data-setup-block=', start + 10));
  };

  it('is one block with the group, the label and the helper in it, in every arrangement and state', () => {
    for (const { html } of ALL) {
      expect(html.match(/data-setup-block="translation"/g)).toHaveLength(1);
      expect(html.match(/data-translation-group=""/g)).toHaveLength(1);
      const block = blockText(html, 'translation');
      expect(block).toContain(`>${BIBLE.label}<`);
      expect(block).toContain(`>${BIBLE.helper(TRANSLATIONS.net.name)}<`);
      expect(block.match(/data-translation-option="/g)).toHaveLength(3);
    }
  });

  it('follows the controls block and comes before the epigraph on a phone', () => {
    for (const { layout, html } of ALL.filter((v) => v.layout === 'phone')) {
      const controls = at(html, 'data-setup-block="controls"');
      const translation = at(html, 'data-setup-block="translation"');
      const epigraph = at(html, 'data-setup-block="epigraph"');
      expect(controls).toBeGreaterThan(-1);
      expect(controls).toBeLessThan(translation);
      expect(translation).toBeLessThan(epigraph);
      expect(layout).toBe('phone');
    }
  });

  it('sits in the wide reading column after the names block and before the epigraph, and the controls column holds none of it', () => {
    for (const { html } of ALL.filter((v) => v.layout !== 'phone')) {
      const reading = at(html, 'data-setup-reading=""');
      const side = at(html, 'data-setup-side=""');
      const names = at(html, 'data-setup-block="names"');
      const translation = at(html, 'data-setup-block="translation"');
      const epigraph = at(html, 'data-setup-block="epigraph"');
      expect(reading).toBeLessThan(names);
      expect(names).toBeLessThan(translation);
      expect(translation).toBeLessThan(epigraph);
      expect(translation).toBeLessThan(side);
      const sideHtml = html.slice(side);
      expect(sideHtml).not.toContain('data-translation-group');
      expect(sideHtml).not.toContain(`>${BIBLE.label}<`);
    }
  });

  it('keeps Quiz mode the first switch, so the translation buttons never come before it', () => {
    for (const { html } of ALL) {
      const first = html.match(/<button[^>]*role="switch"[^>]*>/)[0];
      expect(first).toContain('aria-describedby="quiz-help"');
    }
  });

  it('puts the block on the same glass as the others', () => {
    for (const { html } of ALL) {
      const tag = html.match(/<div data-setup-block="translation" style="([^"]*)"/);
      expect(tag).not.toBeNull();
      expect(prop(tag[1], 'background')).toBe(SURFACE);
      expect(prop(tag[1], 'border-radius')).toBe(RADIUS.panel);
      expect(prop(tag[1], 'border')).toBe(`1px solid ${EDGE_GOLD}`);
      expect(prop(tag[1], 'padding')).toBe(u(24));
    }
  });

  it('presses the NET with no stored pick, and the picked id when ui carries one', () => {
    const pressed = (ui) => {
      const html = decoded(renderToString(setupScreen({ ui: { layout: 'phone', large: false, ...ui }, setup: BASE, actions: ACTIONS })));
      return [...html.matchAll(/<button[^>]*data-translation-option="([a-z]+)"[^>]*>/g)].filter((m) => m[0].includes('aria-pressed="true"')).map((m) => m[1]);
    };
    expect(pressed({})).toEqual(['net']);
    expect(pressed({ translation: 'kjv' })).toEqual(['kjv']);
    expect(pressed({ translation: 'bsb' })).toEqual(['bsb']);
    expect(pressed({ translation: 'esv' })).toEqual(['net']);
  });

  it('disables the three buttons while an update applies, with the other setup controls, and not otherwise', () => {
    for (const { name, html } of ALL) {
      const tags = [...html.matchAll(/<button[^>]*data-translation-option="[a-z]+"[^>]*>/g)].map((m) => m[0]);
      expect(tags).toHaveLength(3);
      tags.forEach((t) => expect(/ disabled=""/.test(t)).toBe(name === 'applying'));
    }
  });

  it('hands a pick to the setTranslation action', () => {
    const picked = [];
    const tree = setupScreen({ ui: { layout: 'phone', large: false }, setup: BASE, actions: { ...ACTIONS, setTranslation: (id) => picked.push(id) } });
    const found = [];
    const walk = (node) => {
      if (Array.isArray(node)) return node.forEach(walk);
      if (!node || typeof node !== 'object') return;
      const props = node.props || {};
      if (props['data-translation-option'] && typeof props.onClick === 'function') found.push(props);
      walk(props.children);
    };
    walk(tree);
    expect(found.map((p) => p['data-translation-option'])).toEqual(['bsb', 'kjv', 'net']);
    found.forEach((p) => p.onClick());
    expect(picked).toEqual(['bsb', 'kjv', 'net']);
  });
});

// Quick 261213-ht7: one labeled text field per chosen pilgrim, in the controls block on a phone and in its own glass block
// at the top of the reading column on a wide screen.
describe('the pilgrim name fields (quick 261213-ht7)', () => {
  const inputTags = (html) => [...html.matchAll(/<input[^>]*>/g)].map((m) => m[0]);
  const attr = (tag, name) => {
    const m = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`, 'i'));
    return m ? m[1] : null;
  };

  it.each(LAYOUTS.flatMap((layout) => [2, 3, 4].map((n) => [layout, n])))('has exactly one field per pilgrim, each labeled and described (%s, %i pilgrims)', (layout, n) => {
    const html = render(layout, { numP: n });
    const tags = inputTags(html);
    expect(tags).toHaveLength(n);
    tags.forEach((tag, i) => {
      expect(attr(tag, 'id')).toBe(`pilgrim-name-${i + 1}`);
      expect(attr(tag, 'type')).toBe('text');
      expect(attr(tag, 'placeholder')).toBe(PLAYER_NAMES[i]);
      expect(attr(tag, 'maxlength')).toBe(String(MAX_NAME_LENGTH));
      expect(attr(tag, 'aria-describedby')).toBe('pilgrim-names-help');
      expect(html.match(new RegExp(`<label for="pilgrim-name-${i + 1}"[^>]*>${SETUP.nameLabels[i]}</label>`, 'g'))).toHaveLength(1);
    });
    expect(html.match(/id="pilgrim-names-help"/g)).toHaveLength(1);
    expect(html).toContain(`>${SETUP.namesHelper}<`);
    expect(html).toMatch(/role="group"[^>]*aria-labelledby="pilgrim-names-label"|aria-labelledby="pilgrim-names-label"[^>]*role="group"/);
    expect(html).toContain(`id="pilgrim-names-label"`);
  });

  it('puts the fields inside the controls block, after the Pilgrims row and before the first switch, on a phone', () => {
    const html = render('phone');
    expect(html).not.toContain('data-setup-block="names"');
    const controls = html.indexOf('data-setup-block="controls"');
    const pilgrims = html.indexOf(`>${SETUP.pilgrims}<`);
    const first = html.indexOf('<input');
    const sw = html.indexOf('role="switch"');
    expect(controls).toBeLessThan(pilgrims);
    expect(pilgrims).toBeLessThan(first);
    expect(first).toBeLessThan(sw);
    expect(first).toBeLessThan(html.indexOf('data-setup-block="epigraph"'));
  });

  it.each(['wide-full', 'wide-compact'])('gives the fields their own glass block at the top of the reading column (%s)', (layout) => {
    const html = render(layout);
    expect(html.match(/data-setup-block="names"/g)).toHaveLength(1);
    const reading = html.indexOf('data-setup-reading=""');
    const title = html.indexOf('data-setup-block="title"');
    const names = html.indexOf('data-setup-block="names"');
    expect(reading).toBeLessThan(title);
    expect(title).toBeLessThan(names);
    expect(names).toBeLessThan(html.indexOf('data-setup-block="epigraph"'));
    expect(names).toBeLessThan(html.indexOf('data-setup-side=""'));
    const style = html.match(/<div data-setup-block="names" style="([^"]*)"/)[1];
    expect(prop(style, 'background')).toBe(SURFACE);
    expect(prop(style, 'border-radius')).toBe(RADIUS.panel);
    expect(prop(style, 'border')).toBe(`1px solid ${EDGE_GOLD}`);
    expect(prop(style, 'box-shadow')).toContain(ELEV_2);
    expect(prop(style, 'padding')).toBe(u(24));
    // the side column holds no field
    expect(html.slice(html.indexOf('data-setup-side=""')).includes('<input')).toBe(false);
  });

  it('shows the typed names as values and only the fields of the chosen pilgrims', () => {
    const two = inputTags(render('phone', { names: ['Ann', '', '  ', 'Bo'] }));
    expect(two).toHaveLength(2);
    expect(attr(two[0], 'value')).toBe('Ann');
    expect(attr(two[1], 'value')).toBe('');
    const four = inputTags(render('wide-full', { numP: 4, names: ['Ann', '', '  ', 'Bo'] }));
    expect(four).toHaveLength(4);
    expect(attr(four[3], 'value')).toBe('Bo');
  });

  it('disables every field while an update is applied, and none otherwise', () => {
    for (const { name, html } of ALL) {
      inputTags(html).forEach((tag) => expect(/ disabled=""/.test(tag)).toBe(name === 'applying'));
    }
  });

  it('sizes each field as body type in TEXT on transparent glass with a TEXT_MUTED edge, at least 48 high', () => {
    for (const { html } of ALL) {
      inputTags(html).forEach((tag) => {
        const style = attr(tag, 'style');
        expect(prop(style, 'font-size')).toBe(SIZE.body);
        expect(prop(style, 'color')).toBe(TEXT);
        expect(prop(style, 'min-height')).toBe(u(48));
        expect(prop(style, 'border')).toBe(`1px solid ${TEXT_MUTED}`);
        expect(prop(style, 'background')).toBe('transparent');
      });
    }
  });

  it('renders without a names list or a setName action', () => {
    expect(() => render('phone', { names: undefined })).not.toThrow();
  });

  it('styles the placeholder as TEXT_MUTED at full opacity and gives a field the gold focus ring, before the reduced-motion block', () => {
    const css = readFileSync(fileURLToPath(new URL('../app.css', import.meta.url)), 'utf8').replace(/\r/g, '');
    const rule = css.match(/\[data-pilgrim-name\]::placeholder\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1].toLowerCase()).toContain(`color: ${TEXT_MUTED.toLowerCase()}`);
    expect(rule[1]).toContain('opacity: 1');
    const ring = css.match(/^([^{\n]*focus-visible[^{\n]*)\{[^}]*#f3dca0/m);
    expect(ring).not.toBeNull();
    expect(ring[1]).toContain('input:focus-visible');
    expect(css.indexOf('::placeholder')).toBeLessThan(css.indexOf('@media (prefers-reduced-motion'));
  });
});

// WR-04: the first click anywhere on the setup screen makes the audio context, so Start no longer pays for it.
describe('the setup unlock (plan 06.1-28)', () => {
  const root = (layout, actions) => setupScreen({ ui: { layout, large: false }, setup: BASE, actions });

  it.each(LAYOUTS)('puts the onSetupTap action on the %s root as a capture-phase click handler', (layout) => {
    const spy = () => {};
    const el = root(layout, { ...ACTIONS, onSetupTap: spy });
    expect(el.props.onClickCapture).toBe(spy);
    expect(el.props.onClick).toBeUndefined();
  });

  it.each(LAYOUTS)('leaves the %s root without a handler, and the HTML unchanged, when no onSetupTap is given', (layout) => {
    const el = root(layout, ACTIONS);
    expect(el.props.onClickCapture).toBeUndefined();
    const withTap = renderToString(root(layout, { ...ACTIONS, onSetupTap: NOOP }));
    expect(withTap).toBe(renderToString(el));
  });
});

// The one-time offline note (plan 07-03, D-14, D-16): its slot in each arrangement and its announcement region.
describe('the one-time offline note on setup', () => {
  const noteHtml = (layout, offlineNote, patch = {}) =>
    decoded(renderToString(setupScreen({ ui: { layout, large: false, offlineNote }, setup: { ...BASE, ...patch }, actions: ACTIONS })));
  const status = (html) => html.match(/<p\b[^>]*data-offline-status[^>]*>([^<]*)<\/p>/);

  it('is the first row of the phone bottom bar, above the update line and Start', () => {
    const html = noteHtml('phone', true, { updateWaiting: true });
    expect(/data-setup-bar="" style="[^"]*"><div data-offline-note=""/.test(html)).toBe(true);
    const bar = html.indexOf('data-setup-bar');
    const pill = html.indexOf('data-offline-note');
    const update = html.indexOf('data-setup-update');
    const start = html.indexOf('data-setup-start');
    expect(bar).toBeLessThan(pill);
    expect(pill).toBeLessThan(update);
    expect(update).toBeLessThan(start);
    expect(html.split('data-offline-note').length - 1).toBe(1);
  });

  it.each(['wide-full', 'wide-compact'])('is the first row of the %s footer, above the update line', (layout) => {
    const html = noteHtml(layout, true, { updateWaiting: true });
    expect(/data-setup-block="footer" style="[^"]*"><div data-offline-note=""/.test(html)).toBe(true);
    expect(html.indexOf('data-setup-block="footer"')).toBeLessThan(html.indexOf('data-offline-note'));
    expect(html.indexOf('data-offline-note')).toBeLessThan(html.indexOf('data-setup-update'));
    expect(html.split('data-offline-note').length - 1).toBe(1);
  });

  it.each(LAYOUTS)('shows the exact copy in a pill hidden from assistive technology on the %s screen', (layout) => {
    const html = noteHtml(layout, true);
    const pill = html.match(/<div data-offline-note=""[^>]*>([^<]*)<\/div>/);
    expect(pill).not.toBeNull();
    expect(pill[1]).toBe(OFFLINE.note);
    expect(pill[0]).toContain('aria-hidden="true"');
    expect(pill[0]).not.toContain('tabindex');
  });

  it.each(LAYOUTS)('holds the same words in a polite status region on the %s screen', (layout) => {
    const html = noteHtml(layout, true);
    const region = status(html);
    expect(region).not.toBeNull();
    expect(region[0]).toContain('role="status"');
    expect(region[0]).toContain('aria-live="polite"');
    expect(region[1]).toBe(OFFLINE.note);
  });

  it.each(LAYOUTS)('renders no pill and no status text on the %s screen when the note is not showing, with the region present and empty', (layout) => {
    for (const offlineNote of [false, undefined]) {
      const html = noteHtml(layout, offlineNote);
      expect(html).not.toContain('data-offline-note');
      expect(html).not.toContain(OFFLINE.note);
      const region = status(html);
      expect(region).not.toBeNull();
      expect(region[0]).toContain('role="status"');
      expect(region[0]).toContain('aria-live="polite"');
      expect(region[1]).toBe('');
      expect(html.split('data-offline-status').length - 1).toBe(1);
    }
  });

  it.each(LAYOUTS)('keeps the status region visually hidden and out of the flow on the %s screen', (layout) => {
    const tag = status(noteHtml(layout, false))[0];
    expect(tag).toContain('position:absolute');
    expect(tag).toContain('width:1px');
    expect(tag).toContain('height:1px');
  });

  it('puts the status region after the storm backdrop, so the backdrop stays the first child of the root', () => {
    for (const layout of LAYOUTS) {
      const html = noteHtml(layout, true);
      expect(html.indexOf('data-offline-status')).toBeGreaterThan(html.indexOf('data-setup-backdrop'));
    }
  });
});
