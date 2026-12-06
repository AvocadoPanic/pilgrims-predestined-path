import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { reducer, initialState } from '../game/engine.js';
import { POOL, POOL_CORE } from '../content/questions.js';
import { QUIZ_UI, SETTINGS } from '../content/copy.js';
import { viewModel } from './viewModel.js';
import { setupScreen } from './setupScreen.jsx';
import { playScreen } from './playScreen.jsx';
import { rootProps } from './shell.js';

// Render pins on the Sound controls (D-21, UI-SPEC "Layout: Setup and End", "Settings sheet", "Verification Hooks"):
// for each sound store snapshot, on, off and none (no Web Audio), and each layout, the setup switch row with its
// helper, the floating setup button on a phone, the play screen's Sound button, the Settings sheet's Sound row and the
// root's data-sound. With none there is no Sound control and no Sound text anywhere.

const LAYOUTS = ['phone', 'wide-full', 'wide-compact'];
const STATES = ['on', 'off', 'none'];
const NOOP = () => {};

// The HTML with React's text markers removed and entities decoded, tags kept.
const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

// Every switch in document order: its open tag, the text inside it, and its attributes.
const switches = (html) =>
  [...html.matchAll(/<button([^>]*\brole="switch"[^>]*)>([\s\S]*?)<\/button>/g)].map((m) => {
    const attr = (name) => {
      const a = m[1].match(new RegExp(`\\s${name}="([^"]*)"`));
      return a ? a[1] : null;
    };
    return { tag: m[0], text: m[2].replace(/<[^>]*>/g, ''), inner: m[2], id: attr('id'), checked: attr('aria-checked'), label: attr('aria-label'), describedBy: attr('aria-describedby') };
  });
const rootSound = (html) => {
  const m = html.match(/^<div[^>]*\sdata-sound="([^"]*)"/);
  return m ? m[1] : null;
};

const setupHtml = (layout, sound) =>
  decoded(
    renderToString(
      setupScreen({
        ui: { layout, large: false, sound },
        setup: { numP: 2, quiz: false, large: false, applying: false, updateWaiting: false, installMode: null, replaySeed: null },
        actions: { setNumP: NOOP, toggleQuiz: NOOP, toggleLarge: NOOP, toggleSound: NOOP, onStart: NOOP, promptInstall: NOOP },
      }),
    ),
  );

const POOL_SIZES = { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) };
const START = reducer(initialState(), { type: 'START', numP: 2, seed: 1, quiz: false, pool: POOL_SIZES });
const playHtml = (layout, sound, sheet = null) =>
  decoded(
    renderToString(
      playScreen({
        game: viewModel(START),
        ui: { layout, large: false, sound, snapKey: `0:${START.cur}`, sheet },
        actions: { onDraw: NOOP, onNext: NOOP, onContinue: NOOP, onAnswer: NOOP, onPlayAgain: NOOP, onOpenSheet: NOOP, onCloseSheet: NOOP, onToggleLarge: NOOP, onToggleSound: NOOP },
        refs: { journal: { current: null } },
      }),
    ),
  );
// The part of the HTML inside the Settings dialog.
const settingsPart = (html) => {
  const m = html.match(/<dialog[^>]*data-sheet="settings"[\s\S]*?<\/dialog>/);
  return m ? m[0] : '';
};

describe('the Sound controls on the setup screen', () => {
  for (const layout of LAYOUTS) {
    for (const sound of ['on', 'off']) {
      it(`${layout}, sound ${sound}: a third switch, Sound, with its state and its helper`, () => {
        const html = setupHtml(layout, sound);
        const sw = switches(html);
        const rows = sw.filter((s) => s.id !== 'setup-sound-button');
        expect(rows.length).toBe(3);
        expect(rows[0].text.startsWith(QUIZ_UI.switchLabel)).toBe(true);
        expect(rows[1].text.startsWith(SETTINGS.large)).toBe(true);
        expect(rows[2].text).toBe(SETTINGS.sound + (sound === 'on' ? SETTINGS.on : SETTINGS.off));
        expect(rows[2].checked).toBe(sound === 'on' ? 'true' : 'false');
        expect(rows[2].describedBy).toBe('sound-help');
        expect(html).toContain(`<p id="sound-help"`);
        expect(html).toMatch(new RegExp(`<p id="sound-help"[^>]*>${SETTINGS.soundHelper}</p>`));
        // The row sits inside the controls block, after Large text and before the end of the block.
        const block = html.indexOf('data-setup-block="controls"');
        expect(block).toBeGreaterThan(-1);
        expect(html.indexOf(rows[2].tag)).toBeGreaterThan(html.indexOf(rows[1].tag));
        expect(html.indexOf(rows[2].tag)).toBeGreaterThan(block);
        expect(rootSound(html)).toBe(sound);
      });
    }

    it(`${layout}: Quiz mode is the first switch in every sound state`, () => {
      for (const sound of STATES) {
        const first = switches(setupHtml(layout, sound))[0];
        expect(first.text.startsWith(QUIZ_UI.switchLabel)).toBe(true);
        expect(first.describedBy).toBe('quiz-help');
      }
    });

    it(`${layout}, sound none: exactly two switches, no Sound text and data-sound none`, () => {
      const html = setupHtml(layout, 'none');
      const sw = switches(html);
      expect(sw.length).toBe(2);
      expect(sw.map((s) => s.text.slice(0, QUIZ_UI.switchLabel.length))).toEqual([QUIZ_UI.switchLabel, SETTINGS.large.slice(0, QUIZ_UI.switchLabel.length)]);
      expect(html).not.toContain(`>${SETTINGS.sound}<`);
      expect(html).not.toContain(`aria-label="${SETTINGS.sound}"`);
      expect(html).not.toContain(SETTINGS.soundHelper);
      expect(html).not.toContain('sound-help');
      expect(html).not.toContain('data-icon="sound-');
      expect(rootSound(html)).toBe('none');
    });
  }

  it('phone: the round Sound button floats at the top right and comes last, after the bar', () => {
    for (const sound of ['on', 'off']) {
      const html = setupHtml('phone', sound);
      const sw = switches(html);
      const button = sw[sw.length - 1];
      expect(sw.length).toBe(4);
      expect(button.id).toBe('setup-sound-button');
      expect(button.label).toBe(SETTINGS.sound);
      expect(button.checked).toBe(sound === 'on' ? 'true' : 'false');
      expect(button.text).toBe('');
      expect(button.inner).toContain(`data-icon="sound-${sound}"`);
      expect(button.inner.includes('data-slash')).toBe(sound === 'off');
      expect(button.tag).toMatch(/position:fixed;top:calc\(calc\(8 \* var\(--u\)\) \+ env\(safe-area-inset-top\)\);right:calc\(calc\(8 \* var\(--u\)\) \+ env\(safe-area-inset-right\)\)/);
      expect(html.indexOf(button.tag)).toBeGreaterThan(html.indexOf('data-setup-bar'));
    }
  });

  it('wide: no floating Sound button, the switch row is the only Sound control', () => {
    for (const layout of ['wide-full', 'wide-compact']) {
      for (const sound of ['on', 'off']) {
        const html = setupHtml(layout, sound);
        expect(html).not.toContain('setup-sound-button');
        expect(switches(html).filter((s) => s.label === SETTINGS.sound || s.text.startsWith(SETTINGS.sound)).length).toBe(1);
      }
    }
  });
});

describe('the Sound controls on the play screen', () => {
  for (const layout of LAYOUTS) {
    for (const sound of ['on', 'off']) {
      it(`${layout}, sound ${sound}: the Sound button, a switch named Sound with its icon, and data-sound`, () => {
        const html = playHtml(layout, sound);
        const button = switches(html).find((s) => s.id === 'sound-button');
        expect(button).toBeDefined();
        expect(button.label).toBe(SETTINGS.sound);
        expect(button.checked).toBe(sound === 'on' ? 'true' : 'false');
        expect(button.text).toBe('');
        expect(button.inner).toContain(`data-icon="sound-${sound}"`);
        expect(button.inner.includes('data-slash')).toBe(sound === 'off');
        expect(rootSound(html)).toBe(sound);
      });

      it(`${layout}, sound ${sound}: the Settings sheet has a Sound row under Large text, with no helper`, () => {
        const sheet = settingsPart(playHtml(layout, sound, 'settings'));
        expect(sheet).not.toBe('');
        const sw = switches(sheet);
        expect(sw.length).toBe(2);
        expect(sw[0].text.startsWith(SETTINGS.large)).toBe(true);
        expect(sw[1].text).toBe(SETTINGS.sound + (sound === 'on' ? SETTINGS.on : SETTINGS.off));
        expect(sw[1].checked).toBe(sound === 'on' ? 'true' : 'false');
        expect(sw[1].describedBy).toBe(null);
        expect(sheet).not.toContain(SETTINGS.soundHelper);
      });
    }

    it(`${layout}, sound none: no Sound button, no Sound row, data-sound none`, () => {
      const html = playHtml(layout, 'none');
      expect(html).not.toContain('id="sound-button"');
      expect(html).not.toContain(`aria-label="${SETTINGS.sound}"`);
      expect(rootSound(html)).toBe('none');
      const sheet = settingsPart(playHtml(layout, 'none', 'settings'));
      expect(switches(sheet).length).toBe(1);
      expect(sheet).not.toContain(`>${SETTINGS.sound}<`);
    });
  }
});

describe('data-sound on the root', () => {
  it('is the sound value when ui.sound is defined and absent when it is not', () => {
    for (const sound of STATES) expect(rootProps('setup', { layout: 'phone', large: false, sound })['data-sound']).toBe(sound);
    expect('data-sound' in rootProps('play', { layout: 'wide-full', large: false })).toBe(false);
  });
});
