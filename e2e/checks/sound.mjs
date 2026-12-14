// Sound group (D-20, D-21): against Chrome's real Web Audio, the game makes no audio context before the first tap,
// Draw plays the draw cue through a running context, and the Sound button on the play screen silences it and brings
// it back. An init script runs before the app loads: it replaces AudioContext with a subclass that keeps every
// context it makes on window.__audio.contexts, and wraps createOscillator so every oscillator records its wave type
// and start time on window.__audio.oscillators when it is started.
//   gesture:  no context on load; the first setup tap makes one, Start makes no second and plays only the handoff note;
//             Draw leaves one running context
//             and starts at least one triangle oscillator
//   button:   the Sound button is a switch named Sound, checked; a tap unchecks it and shows the slash icon; a Draw
//             while off starts no oscillator; a second tap checks it and the next Draw starts one again
//   layouts:  on the projector the Sound button sits to the left of Settings, 8u apart
// Graphics (plan 06.1-22, D-01, D-13): the Phase 6 cases below are pinned to Classic, because their timings are measured against
// the Classic board's token walk (the step ticks follow it space by space, the question chime follows the card opening after
// it) and their dialog layouts over the SVG board; the 3D road walks with its own timings, which the cinematic group measures.
// The storm cases (plan 06.1-18, thunder on the 3D road's lightning) open High on purpose, since lightning exists only there.
// Plan 06-20 adds (D-21):
//   shared:       data-sound is on at first; the setup row, the floating setup button, the play button and the
//                 Settings row all show and flip one state, and data-sound follows
//   persistence:  after muting, localStorage ppp:sound is "off" and a reload starts muted with the slash icon
//   foreign:      a stored OFF, 0, false, {"muted":true} or empty string starts with sound on (a stored off, the
//                 control case, starts muted)
//   blocked:      with setItem throwing, every control still flips and no page error is logged
//   unsupported:  with no AudioContext, no element named Sound on setup or in play, and data-sound none
//   hidden tab:   with the page's visibility forced to hidden, a Draw starts no oscillator
// Plan 06-26 adds (D-20): the spy also records each oscillator's first scheduled frequency, its frequency.value when
// started and the page clock (performance.now) at its start.
//   cues:   with motion on, on a phone: a plain color move of n spaces starts min(n, 8) step ticks (triangle, 392 Hz)
//           after the draw sweep, at least 70ms apart; in the firstQuestion scenario the question chime (sine 440 Hz
//           and 659 Hz) starts within 300ms of the card opening. Start on a phone plays the handoff's one soft note.
//   dialogs: on a phone (and in compact density) the handoff, the Journal sheet, the Settings sheet and the question
//            card, on a projector the Settings sheet and the question card: each shows one Sound button, visible, inside
//            the viewport, on top at its center, last in the dialog's tab order, with no id, over the board's own Sound
//            button (within 2px); a tap flips data-sound and the board's button and leaves the dialog open. On the
//            handoff a tap on it 600ms after the handoff opened leaves the handoff open, and a tap on the field then
//            dismisses it.
// Plan 06-27 adds the whole cue map and the silence rules (D-19 sound, D-20, UI-SPEC "Sound"). Every oscillator a page
// starts is decoded into cues: a cue is recognized only when all of its voices (wave, first scheduled frequency and
// offset from the cue's start, partials included) are there, so S1 to S10 are told apart by wave and pitch.
//   cue map:  on a phone with motion on, each tap hears exactly the cues the reducer's events call for (the mirror says
//             which) and nothing else: a character card's flight S3; the trap scenario's landing S5 with no question
//             chime; the escape draw S6; the shortcut scenario's question chime S4 on its draw and the ride S7 on its
//             Continue; a right answer in quizBonus S8, its Continue's bonus step ticks S2; the handoff note S9 when
//             the turn passes; the winning draw of shortGame S10 (F major, then C major 900ms later); every Draw S1.
//   silence:  no oscillator starts for a wrong answer, a quiz Pass, toggling Large text, opening and closing the
//             Journal and Settings sheets or dragging the board; a whole turn with sound muted, or with the page
//             forced hidden, starts none at all.
//   limits:   on every page no cue starts again while the same cue is still sounding, every oscillator belongs to
//             a cue, and nothing starts an oscillator 4 seconds after the last tap.
//   reduced:  in the default reduced-motion context a color move onto a question starts one step tick, then the
//             question's two notes.
// Plan 06.1-18 adds the storm (D-06, UI-SPEC S11 and S12): the spy also records every buffer source (its loop flag, its
// start in the context's time, how far ahead of now it was scheduled, and when it was stopped) on window.__audio.sources,
// and every rise of data-flash-count on window.__audio.flashes. The existing groups run on the Classic board, which never
// makes a buffer source.
//   thunder:  at High with motion on, after Start and a draw: within 25 s a flash is counted, and a non-looping buffer
//             source is started with it scheduled 0.4 to 1.6 s ahead; with Sound off the next flash starts no source
//   bed:      at High a looping buffer source runs after Start; muting stops it; at Classic no buffer source ever starts;
//             with reduced motion the bed runs and no thunder starts
// Prints one JSON line {"sound": ...} with the cue map, the silence checks and the limits before the group line.
import { startGame, draw, passTurn, continueCard, dismissHandoff, unitPx, setQuizMode } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { findColorMove, playSteps } from './motion.mjs';
import { escapeSteps } from './celebrations.mjs';
import { SETTINGS, QUESTION_UI, QUIZ_UI, SETUP, PLAY } from '../../src/content/copy.js';
import { SOUND_KEY } from '../../src/ui/settingsStore.js';
import { CUES } from '../../src/ui/sound.js';
import { STEP_CUE_GAP } from '../../src/ui/presenter.js';
import { encodeSeed } from '../../src/game/seedCode.js';

// Runs in the page before its own scripts.
function spyAudio() {
  window.__audio = { contexts: [], oscillators: [], sources: [], flashes: [] };
  // Every rise of the 3D board's data-flash-count, with the page clock at the change.
  new MutationObserver((records) => {
    for (const r of records) {
      const n = Number(r.target.getAttribute('data-flash-count'));
      if (n > 0) window.__audio.flashes.push({ n, at: performance.now() });
    }
  }).observe(document, { attributes: true, attributeFilter: ['data-flash-count'], subtree: true });
  const Real = window.AudioContext;
  if (typeof Real !== 'function') return;
  class SpyContext extends Real {
    constructor(...a) {
      super(...a);
      window.__audio.contexts.push(this);
    }
  }
  window.AudioContext = SpyContext;
  if ('webkitAudioContext' in window) window.webkitAudioContext = SpyContext;
  const base = Object.getPrototypeOf(Real.prototype);
  const owner = Object.prototype.hasOwnProperty.call(Real.prototype, 'createOscillator') ? Real.prototype : base;
  const create = owner.createOscillator;
  owner.createOscillator = function createOscillator(...a) {
    const osc = create.apply(this, a);
    // The first value the engine schedules is the note's pitch (or a sweep's first pitch); frequency.value can still
    // read the default 440 before the first render quantum applies it.
    let first = null;
    const freq = osc.frequency;
    const setAt = freq.setValueAtTime;
    freq.setValueAtTime = function setValueAtTimeSpy(v, t) {
      if (first === null) first = v;
      return setAt.call(this, v, t);
    };
    const start = osc.start;
    osc.start = function startSpy(when, ...rest) {
      window.__audio.oscillators.push({ type: this.type, when: when === undefined ? 0 : when, freq: first, value: this.frequency.value, at: performance.now() });
      return start.call(this, when, ...rest);
    };
    return osc;
  };
  const makeSource = owner.createBufferSource;
  owner.createBufferSource = function createBufferSource(...a) {
    const src = makeSource.apply(this, a);
    const rec = { loop: false, when: 0, lead: 0, at: 0, started: false, stops: [] };
    const start = src.start;
    src.start = function startSpy(when, ...rest) {
      rec.loop = this.loop === true;
      rec.when = when === undefined ? 0 : when;
      rec.lead = rec.when - this.context.currentTime;
      rec.at = performance.now();
      rec.started = true;
      window.__audio.sources.push(rec);
      return start.call(this, when, ...rest);
    };
    const stop = src.stop;
    src.stop = function stopSpy(when, ...rest) {
      rec.stops.push({ at: performance.now(), lead: (when === undefined ? 0 : when) - this.context.currentTime });
      return stop.call(this, when, ...rest);
    };
    return src;
  };
}

const readAudio = (page) =>
  page.evaluate(() => ({
    contexts: window.__audio.contexts.map((c) => c.state),
    oscillators: window.__audio.oscillators.map((o) => o.type),
  }));
// Every oscillator started so far: { type, when, freq, value, at }.
const readOscillators = (page) => page.evaluate(() => window.__audio.oscillators.map((o) => ({ ...o })));
const near = (f, hz) => typeof f === 'number' && Math.abs(f - hz) < 1;

// Waits until every context reports running (or 3 seconds pass), then reads the counters.
async function running(page) {
  await page
    .waitForFunction(() => window.__audio.contexts.length > 0 && window.__audio.contexts.every((c) => c.state === 'running'), null, { timeout: 3000 })
    .catch(() => {});
  return readAudio(page);
}

// Gives the page time to start anything it was going to start (two frames and a short wait).
const quiet = async (page) => {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await page.waitForTimeout(150);
};

// Ends the turn the last Draw began: Continue when a question card is open, else the pass button.
async function finishTurn(page) {
  await quiet(page);
  const cont = page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.continue });
  if ((await cont.count()) > 0) await continueCard(page);
  else await passTurn(page);
}

const icon = (page) =>
  page.evaluate(() => {
    const svg = document.querySelector('#sound-button svg');
    return svg ? { icon: svg.getAttribute('data-icon'), slash: svg.querySelector('[data-slash]') !== null } : null;
  });
const say = (a) => `contexts ${JSON.stringify(a.contexts)}, oscillators ${JSON.stringify(a.oscillators)}`;

async function gestureAndButton(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, init: spyAudio, graphics: 'classic' });
  try {
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    const supported = await page.evaluate(() => typeof window.AudioContext === 'function');
    ctx.check('gesture: this Chrome has Web Audio', supported);
    await quiet(page);
    let a = await readAudio(page);
    ctx.check('gesture: no audio context on load, before any tap', a.contexts.length === 0, say(a));
    const onLoad = a.contexts.length;
    // The first click anywhere on the setup screen makes the context (WR-04), so Start no longer pays for it.
    await page.getByRole('button', { name: String(game.numP), exact: true }).click();
    await quiet(page);
    a = await readAudio(page);
    ctx.check('gesture: the first tap on the setup screen makes the one audio context', a.contexts.length === 1, say(a));
    await startGame(page, { pilgrims: game.numP });
    await quiet(page);
    a = await readAudio(page);
    ctx.check('gesture: Start makes no second audio context', a.contexts.length === 1, say(a));
    // On a phone the handoff appears after Start, with its one soft note (S9); Start itself plays nothing.
    const atStart = await readOscillators(page);
    ctx.check('gesture: Start plays only the handoff note (one sine at 392 Hz)', atStart.length === 1 && atStart[0].type === 'sine' && near(atStart[0].freq, 392), JSON.stringify(atStart));
    await draw(page);
    a = await running(page);
    ctx.check('gesture: after Draw there is still exactly one context', a.contexts.length === 1, say(a));
    ctx.check('gesture: the context is running after Draw', a.contexts[0] === 'running', say(a));
    ctx.check('gesture: Draw started at least one triangle oscillator', a.oscillators.includes('triangle'), say(a));
    const firstDraw = a.oscillators.length;

    // The board's own button. A question card the Draw opened carries its own copy (plan 06-26), so the count is of the
    // switches named Sound outside every dialog.
    const sw = page.locator('#sound-button');
    const outside = await page.evaluate((name) => [...document.querySelectorAll('button[role="switch"]')].filter((b) => b.getAttribute('aria-label') === name && !b.closest('dialog')).length, SETTINGS.sound);
    ctx.check('button: one switch named Sound on the play screen, outside the dialogs', outside === 1 && (await sw.getAttribute('aria-label')) === SETTINGS.sound && (await sw.getAttribute('role')) === 'switch', `${outside} found`);
    ctx.check('button: the Sound switch is checked while sound is on', (await sw.getAttribute('aria-checked')) === 'true');
    const onIcon = await icon(page);
    ctx.check('button: the on icon is the speaker with waves, no slash', onIcon !== null && onIcon.icon === 'sound-on' && !onIcon.slash, JSON.stringify(onIcon));

    await finishTurn(page);
    await sw.click();
    await quiet(page);
    ctx.check('button: a tap unchecks the Sound switch', (await sw.getAttribute('aria-checked')) === 'false');
    const offIcon = await icon(page);
    ctx.check('button: the off icon holds the slash', offIcon !== null && offIcon.icon === 'sound-off' && offIcon.slash, JSON.stringify(offIcon));
    const beforeMuted = (await readAudio(page)).oscillators.length;
    await draw(page);
    await quiet(page);
    a = await readAudio(page);
    ctx.check('button: a Draw while sound is off starts no oscillator', a.oscillators.length === beforeMuted, say(a));
    const mutedDraw = a.oscillators.length - beforeMuted;

    await finishTurn(page);
    await sw.click();
    await quiet(page);
    ctx.check('button: a second tap checks the Sound switch again', (await sw.getAttribute('aria-checked')) === 'true');
    const beforeOn = (await readAudio(page)).oscillators.length;
    await draw(page);
    await quiet(page);
    a = await readAudio(page);
    ctx.check('button: the next Draw starts an oscillator again', a.oscillators.length > beforeOn, say(a));
    ctx.check('button: still one audio context after three Draws', a.contexts.length === 1, say(a));
    ctx.check('gesture and button: no page error', errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'load', contexts: onLoad });
    ctx.note({ step: 'first draw', oscillators: firstDraw, state: a.contexts[0] });
    ctx.note({ step: 'muted draw', oscillators: mutedDraw });
    ctx.note({ step: 'unmuted draw', oscillators: a.oscillators.length - beforeOn });
  } finally {
    await context.close();
  }
}

async function wideButtons(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'projector', { init: spyAudio, graphics: 'classic' });
  try {
    await startGame(page, { pilgrims: 2 });
    const u = await unitPx(page, 'u');
    const box = await page.evaluate(() => {
      const r = (id) => {
        const el = document.getElementById(id);
        if (!el) return null;
        const b = el.getBoundingClientRect();
        return { left: b.left, right: b.right, top: b.top, width: b.width, height: b.height };
      };
      return { sound: r('sound-button'), settings: r('settings-button') };
    });
    const ok = box.sound !== null && box.settings !== null;
    ctx.check('layouts: the projector play screen has the Sound and Settings buttons', ok, JSON.stringify(box));
    if (ok) {
      const gap = box.settings.left - box.sound.right;
      ctx.check('layouts: Sound sits left of Settings, 8u apart, on the same row', Math.abs(gap - 8 * u) < 1 && Math.abs(box.sound.top - box.settings.top) < 1, `gap ${gap}px, u ${u}px`);
      ctx.check('layouts: the Sound button is a 44u disc', Math.abs(box.sound.width - 44 * u) < 1 && Math.abs(box.sound.height - 44 * u) < 1, `${box.sound.width}x${box.sound.height}, u ${u}px`);
    }
    ctx.check('layouts: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// ─── The Sound controls on setup and in Settings, and the remembered choice (D-21, plan 06-20) ───

const rootSound = (page) => page.evaluate(() => {
  const root = document.querySelector('[data-screen]');
  return root ? root.getAttribute('data-sound') : null;
});
const setupRow = (page) => page.locator('[data-setup-block="controls"]').getByRole('switch', { name: SETTINGS.sound, exact: true });
// The Sound switch row of the Settings sheet, not the sheet's own copy of the round Sound button (an icon with a label).
const settingsRow = (page) => page.locator('dialog[data-sheet="settings"] button[role="switch"]:not([aria-label])').filter({ hasText: SETTINGS.sound });
const stored = (page) => page.evaluate((key) => window.localStorage.getItem(key), SOUND_KEY);
// The icon inside the Sound button with this id: { icon, slash } or null.
const iconOf = (page, id) =>
  page.evaluate((sel) => {
    const svg = document.querySelector(`${sel} svg`);
    return svg ? { icon: svg.getAttribute('data-icon'), slash: svg.querySelector('[data-slash]') !== null } : null;
  }, `#${id}`);
// The aria-checked of each Sound control present now: setup row, floating setup button, play button, Settings row.
const states = (page) =>
  page.evaluate((name) => {
    const at = (el) => (el ? el.getAttribute('aria-checked') : null);
    const block = document.querySelector('[data-setup-block="controls"]');
    const row = block ? [...block.querySelectorAll('button[role="switch"]')].find((b) => b.textContent.startsWith(name)) : null;
    const sheet = document.querySelector('dialog[data-sheet="settings"]');
    const sheetRow = sheet ? [...sheet.querySelectorAll('button[role="switch"]')].find((b) => b.textContent.startsWith(name)) : null;
    const root = document.querySelector('[data-screen]');
    return {
      root: root ? root.getAttribute('data-sound') : null,
      setupRow: at(row),
      setupButton: at(document.getElementById('setup-sound-button')),
      playButton: at(document.getElementById('sound-button')),
      settingsRow: at(sheetRow),
    };
  }, SETTINGS.sound);
// True when every control present reads the one value (true for sound on) and the root says the same.
const agree = (s, on) =>
  s.root === (on ? 'on' : 'off') && Object.entries(s).filter(([k, v]) => k !== 'root' && v !== null).every(([, v]) => v === (on ? 'true' : 'false'));
const openSettings = async (page) => {
  await page.locator('#settings-button').click();
  return page.waitForSelector('dialog[data-sheet="settings"][open]', { timeout: 5000 }).then(() => true, () => false);
};
const closeSettings = async (page) => {
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog[data-sheet="settings"]', { state: 'detached', timeout: 5000 }).catch(() => {});
};
// An init script that stores value under the sound key before the app's own scripts run.
const presetScript = (value) => `try { window.localStorage.setItem(${JSON.stringify(SOUND_KEY)}, ${JSON.stringify(value)}); } catch {}`;

// The setup switch, the floating setup button, the play button and the Settings row show and flip one state.
async function oneState(ctx) {
  const label = 'shared';
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init: spyAudio, graphics: 'classic' });
  try {
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    let s = await states(page);
    ctx.check(`${label}: data-sound is on at first`, s.root === 'on', JSON.stringify(s));
    ctx.check(`${label}: the setup screen has the Sound row and the floating Sound button, both checked`, s.setupRow === 'true' && s.setupButton === 'true', JSON.stringify(s));
    ctx.check(`${label}: the Sound row helper is shown`, (await page.getByText(SETTINGS.soundHelper, { exact: true }).count()) === 1);
    const first = await page.evaluate(() => {
      const sw = document.querySelector('[data-screen="setup"] button[role="switch"]');
      return sw ? sw.textContent : null;
    });
    ctx.check(`${label}: Quiz mode is still the first switch on setup`, first !== null && first.startsWith(QUIZ_UI.switchLabel), String(first));
    const box = await page.evaluate(() => {
      const b = document.getElementById('setup-sound-button');
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return { top: r.top, right: r.right, width: r.width, height: r.height, innerWidth: window.innerWidth };
    });
    const u = await unitPx(page, 'u');
    ctx.check(
      `${label}: the floating setup button is a 44u disc 8u from the right edge, below the top safe area`,
      box !== null && Math.abs(box.width - 44 * u) < 1 && Math.abs(box.innerWidth - box.right - 8 * u) < 1 && box.top >= 47 + 8 * u - 1 && box.top <= 47 + 8 * u + 1,
      JSON.stringify(box),
    );

    await setupRow(page).click();
    s = await states(page);
    ctx.check(`${label}: the setup row turns sound off; the floating button and data-sound follow`, agree(s, false), JSON.stringify(s));
    const slash = await iconOf(page, 'setup-sound-button');
    ctx.check(`${label}: the floating setup button shows the slash while off`, slash !== null && slash.icon === 'sound-off' && slash.slash, JSON.stringify(slash));
    await page.locator('#setup-sound-button').click();
    s = await states(page);
    ctx.check(`${label}: the floating setup button turns sound on; the row and data-sound follow`, agree(s, true), JSON.stringify(s));
    await setupRow(page).click();

    await startGame(page, { pilgrims: 2 });
    s = await states(page);
    ctx.check(`${label}: the play button carries the choice made on setup (off)`, agree(s, false) && s.playButton === 'false', JSON.stringify(s));
    const opened = await openSettings(page);
    ctx.check(`${label}: Settings opens`, opened);
    s = await states(page);
    ctx.check(`${label}: the Settings Sound row shows off too`, agree(s, false) && s.settingsRow === 'false', JSON.stringify(s));
    await settingsRow(page).click();
    s = await states(page);
    ctx.check(`${label}: the Settings row turns sound on and data-sound follows`, agree(s, true) && s.settingsRow === 'true', JSON.stringify(s));
    await closeSettings(page);
    s = await states(page);
    ctx.check(`${label}: after Settings closes the play button shows on`, agree(s, true) && s.playButton === 'true', JSON.stringify(s));
    await page.locator('#sound-button').click();
    await openSettings(page);
    s = await states(page);
    ctx.check(`${label}: the play button turns sound off and the Settings row shows it`, agree(s, false) && s.settingsRow === 'false' && s.playButton === 'false', JSON.stringify(s));
    await closeSettings(page);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// After muting, the stored value is exactly off, and a reload starts muted with the slash icon.
async function persistence(ctx) {
  const label = 'persistence';
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { graphics: 'classic' });
  try {
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    const before = await stored(page);
    ctx.check(`${label}: nothing is stored before the first choice`, before === null, String(before));
    await setupRow(page).click();
    const value = await stored(page);
    ctx.check(`${label}: after muting, localStorage ${SOUND_KEY} is "off"`, value === 'off', JSON.stringify(value));
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    const s = await states(page);
    const icon = await iconOf(page, 'setup-sound-button');
    ctx.check(`${label}: after a reload the page starts muted (data-sound off, every control off)`, agree(s, false), JSON.stringify(s));
    ctx.check(`${label}: after a reload the setup button shows the slash icon`, icon !== null && icon.icon === 'sound-off' && icon.slash, JSON.stringify(icon));
    await startGame(page, { pilgrims: 2 });
    const playIcon = await iconOf(page, 'sound-button');
    ctx.check(`${label}: the play screen after the reload shows the slash icon too`, playIcon !== null && playIcon.icon === 'sound-off' && playIcon.slash, JSON.stringify(playIcon));
    await page.locator('#sound-button').click();
    const back = await stored(page);
    ctx.check(`${label}: turning sound back on stores "on"`, back === 'on', JSON.stringify(back));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'persistence', stored: value, afterReload: s.root });
  } finally {
    await context.close();
  }
}

// A value another project might store under the key never mutes: only the exact string off does. The control case,
// a preset off, proves the preset reaches the app before it reads the key.
const FOREIGN = ['OFF', '0', 'false', '{"muted":true}', ''];
async function foreign(ctx) {
  const results = [];
  for (const value of ['off', ...FOREIGN]) {
    const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init: presetScript(value), graphics: 'classic' });
    try {
      await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
      const s = await states(page);
      const kept = await stored(page);
      const icon = await iconOf(page, 'setup-sound-button');
      if (value === 'off') {
        ctx.check(`foreign: control, a stored "off" starts muted`, kept === 'off' && agree(s, false), `stored ${JSON.stringify(kept)}, ${JSON.stringify(s)}`);
      } else {
        ctx.check(
          `foreign: a stored ${JSON.stringify(value)} starts with sound on`,
          kept === value && agree(s, true) && icon !== null && icon.icon === 'sound-on' && !icon.slash,
          `stored ${JSON.stringify(kept)}, ${JSON.stringify(s)}, icon ${JSON.stringify(icon)}`,
        );
      }
      ctx.check(`foreign: a stored ${JSON.stringify(value)} logs no page error`, errors.length === 0, errors.join(' | '));
      results.push({ value, root: s.root });
    } finally {
      await context.close();
    }
  }
  ctx.note({ step: 'foreign', results });
}

// A storage that throws on write: every control still flips, the choice holds for the visit, and nothing is logged.
async function blockedStorage(ctx) {
  const label = 'blocked storage';
  const init = `Storage.prototype.setItem = function setItem() { throw new DOMException('blocked by the test', 'SecurityError'); };`;
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init, graphics: 'classic' });
  try {
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    const throws = await page.evaluate(() => {
      try {
        window.localStorage.setItem('ppp:probe', '1');
        return false;
      } catch {
        return true;
      }
    });
    ctx.check(`${label}: setItem throws in this page`, throws);
    await setupRow(page).click();
    let s = await states(page);
    ctx.check(`${label}: the setup row still turns sound off`, agree(s, false), JSON.stringify(s));
    await page.locator('#setup-sound-button').click();
    s = await states(page);
    ctx.check(`${label}: the floating setup button still turns sound on`, agree(s, true), JSON.stringify(s));
    await setupRow(page).click();
    await startGame(page, { pilgrims: 2 });
    s = await states(page);
    ctx.check(`${label}: the choice lasts into the game (off)`, agree(s, false), JSON.stringify(s));
    await page.locator('#sound-button').click();
    s = await states(page);
    ctx.check(`${label}: the play button still flips the control`, agree(s, true), JSON.stringify(s));
    ctx.check(`${label}: nothing was stored`, (await stored(page)) === null);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// No Web Audio: no element named Sound on setup or in play (Settings open too), and data-sound none.
async function unsupported(ctx) {
  const label = 'unsupported';
  const init = `delete window.AudioContext; delete window.webkitAudioContext; if (window.AudioContext) window.AudioContext = undefined; if (window.webkitAudioContext) window.webkitAudioContext = undefined;`;
  const named = async (page) =>
    (await page.getByRole('switch', { name: SETTINGS.sound, exact: true }).count()) +
    (await page.getByRole('button', { name: SETTINGS.sound, exact: true }).count()) +
    (await page.locator(`[aria-label="${SETTINGS.sound}"]`).count());
  for (const preset of ['phone', 'projector']) {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { init, graphics: 'classic' });
    try {
      await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
      const gone = await page.evaluate(() => typeof window.AudioContext === 'undefined' && typeof window.webkitAudioContext === 'undefined');
      ctx.check(`${label} ${preset}: the page has no AudioContext`, gone);
      ctx.check(`${label} ${preset}: data-sound is none on setup`, (await rootSound(page)) === 'none');
      ctx.check(`${label} ${preset}: no element named Sound on setup`, (await named(page)) === 0, `${await named(page)} found`);
      ctx.check(`${label} ${preset}: no Sound helper on setup`, (await page.getByText(SETTINGS.soundHelper).count()) === 0);
      await startGame(page, { pilgrims: 2 });
      ctx.check(`${label} ${preset}: data-sound is none in play`, (await rootSound(page)) === 'none');
      ctx.check(`${label} ${preset}: no element named Sound in play`, (await named(page)) === 0, `${await named(page)} found`);
      const opened = await openSettings(page);
      ctx.check(`${label} ${preset}: Settings opens with only the Quiz mode and Large text switches`, opened && (await page.locator('dialog[data-sheet="settings"] button[role="switch"]').count()) === 2);
      ctx.check(`${label} ${preset}: no element named Sound with Settings open`, (await named(page)) === 0, `${await named(page)} found`);
      await closeSettings(page);
      ctx.check(`${label} ${preset}: no page error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}

// With the page's visibility forced to hidden a Draw starts no oscillator; visible again, a Draw sounds.
async function hiddenTab(ctx, game) {
  const label = 'hidden tab';
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, init: spyAudio, graphics: 'classic' });
  try {
    await startGame(page, { pilgrims: game.numP });
    await draw(page);
    let a = await running(page);
    ctx.check(`${label}: control, a visible Draw starts an oscillator`, a.oscillators.length > 0, say(a));
    await finishTurn(page);
    await page.waitForTimeout(600);
    const hidden = await page.evaluate(() => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
      return document.visibilityState;
    });
    ctx.check(`${label}: the page reports hidden`, hidden === 'hidden', hidden);
    const before = (await readAudio(page)).oscillators.length;
    await draw(page);
    await quiet(page);
    a = await readAudio(page);
    ctx.check(`${label}: a Draw while hidden starts no oscillator`, a.oscillators.length === before, say(a));
    await finishTurn(page);
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      delete document.visibilityState;
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const after = (await readAudio(page)).oscillators.length;
    await draw(page);
    await quiet(page);
    a = await readAudio(page);
    ctx.check(`${label}: control, visible again a Draw starts an oscillator`, a.oscillators.length > after, say(a));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'hidden draw', oscillators: 0 });
  } finally {
    await context.close();
  }
}

// ─── The cues on the motion timeline (D-20, plan 06-26) ───

// With motion on, a plain color move ticks one step per space (at most 8), at least 70ms apart, after the draw sweep.
async function stepTicks(ctx) {
  const label = 'cues';
  const move = findColorMove();
  ctx.check(`${label}: a deck whose first draw is a plain color move was found`, move !== null);
  if (move === null) return;
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: move.code, motion: true, init: spyAudio, graphics: 'classic' });
  try {
    await startGame(page, { pilgrims: 2 });
    await quiet(page);
    const before = (await readOscillators(page)).length;
    await draw(page);
    await page.waitForTimeout(1800);
    const heard = (await readOscillators(page)).slice(before);
    const n = move.to - move.from;
    const want = Math.min(n, 8);
    ctx.check(`${label}: Draw starts its sweep first (triangle from 900 Hz)`, heard.length > 0 && heard[0].type === 'triangle' && near(heard[0].freq, 900), JSON.stringify(heard.slice(0, 2)));
    const ticks = heard.filter((o, i) => i > 0 && o.type === 'triangle' && near(o.freq, 392));
    ctx.check(`${label}: a ${n}-space color move starts ${want} step ticks (triangle, 392 Hz) after the sweep`, ticks.length === want, `${ticks.length} ticks of ${heard.length} oscillators`);
    const gaps = ticks.slice(1).map((o, k) => Math.round((o.when - ticks[k].when) * 1000));
    ctx.check(`${label}: the step ticks are at least 70ms apart`, gaps.every((g) => g >= 69), JSON.stringify(gaps));
    ctx.check(`${label}: a plain move sounds nothing but the sweep and its ticks`, heard.length === 1 + ticks.length, JSON.stringify(heard.map((o) => [o.type, o.freq])));
    ctx.check(`${label}: step ticks, no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'step ticks', spaces: n, ticks: ticks.length, gapsMs: gaps });
  } finally {
    await context.close();
  }
}

// With motion on, the question chime (A4 then E5) starts within 300ms of the card opening.
async function questionChime(ctx) {
  const label = 'cues';
  const game = findScenario('firstQuestion');
  ctx.check(`${label}: the firstQuestion scenario was found`, game !== null);
  if (game === null) return;
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, motion: true, init: spyAudio, graphics: 'classic' });
  try {
    await startGame(page, { pilgrims: game.numP });
    const mm = mirror({ code: game.code, numP: game.numP });
    const last = game.steps.length - 1;
    await playSteps(page, { ...game, steps: game.steps.slice(0, last) }, mm);
    await quiet(page);
    // The page's own clock when a question card dialog first carries open.
    await page.evaluate(() => {
      window.__opened = null;
      const seen = () => {
        if (window.__opened === null && document.querySelector('dialog[data-shell][open]')) window.__opened = performance.now();
      };
      new MutationObserver(seen).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
    });
    const before = (await readOscillators(page)).length;
    await draw(page);
    mm.draw();
    await page.waitForSelector('dialog[data-shell][open]', { timeout: 5000 });
    await page.waitForTimeout(500);
    const opened = await page.evaluate(() => window.__opened);
    const heard = (await readOscillators(page)).slice(before);
    const chime = heard.filter((o) => o.type === 'sine' && (near(o.freq, 440) || near(o.freq, 659)));
    const a4 = chime.find((o) => near(o.freq, 440));
    const e5 = chime.find((o) => near(o.freq, 659));
    ctx.check(`${label}: the card is a question card, not a trap`, mm.state.ts === 'question' && mm.state.question.trapped === false);
    ctx.check(`${label}: the question chime starts its A4 and its E5 (sine)`, a4 !== undefined && e5 !== undefined && chime.length === 2, JSON.stringify(heard.map((o) => [o.type, o.freq])));
    const off = a4 && e5 && typeof opened === 'number' ? [a4.at - opened, e5.at - opened].map((d) => Math.round(d)) : null;
    ctx.check(`${label}: the chime starts within 300ms of the card opening`, off !== null && off.every((d) => Math.abs(d) <= 300), JSON.stringify({ off, opened }));
    ctx.check(`${label}: E5 is scheduled 90ms after A4`, a4 !== undefined && e5 !== undefined && Math.abs((e5.when - a4.when) * 1000 - 90) < 2, a4 && e5 ? String((e5.when - a4.when) * 1000) : 'missing');
    ctx.check(`${label}: question chime, no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'question chime', offsetsMs: off });
  } finally {
    await context.close();
  }
}

// ─── The Sound button inside every dialog (D-21, plan 06-26) ───

// What a dialog's copy of the Sound button and the board's own button show now, or null when the dialog is gone.
const probeDialog = (page, dialogSel) =>
  page.evaluate(
    ({ sel, name }) => {
      const d = document.querySelector(sel);
      if (!d) return null;
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      const copies = [...d.querySelectorAll('button[role="switch"]')].filter((b) => b.getAttribute('aria-label') === name);
      const btn = copies[0] || null;
      const b = box(btn);
      const at = b ? document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2) : null;
      const focusables = [...d.querySelectorAll('button, a[href], input, select, textarea, [tabindex]')].filter(
        (el) => !el.disabled && el.getAttribute('tabindex') !== '-1' && el.getClientRects().length > 0,
      );
      const board = document.getElementById('sound-button');
      const root = document.querySelector('[data-screen]');
      return {
        open: d.open,
        copies: copies.length,
        hasId: btn ? btn.hasAttribute('id') : null,
        box: b,
        onTop: at !== null && btn !== null && btn.contains(at),
        inView: b !== null && b.width > 0 && b.left >= 0 && b.top >= 0 && b.right <= window.innerWidth && b.bottom <= window.innerHeight,
        last: btn !== null && focusables[focusables.length - 1] === btn,
        focusables: focusables.length,
        copyChecked: btn ? btn.getAttribute('aria-checked') : null,
        boardChecked: board ? board.getAttribute('aria-checked') : null,
        boardBox: box(board),
        root: root ? root.getAttribute('data-sound') : null,
      };
    },
    { sel: dialogSel, name: SETTINGS.sound },
  );

// Focuses the control before the dialog's Sound button and presses Tab: true when focus lands on the Sound button.
async function tabLandsLast(page, dialogSel) {
  const ready = await page.evaluate(
    ({ sel, name }) => {
      const d = document.querySelector(sel);
      if (!d) return false;
      const focusables = [...d.querySelectorAll('button, a[href], input, select, textarea, [tabindex]')].filter(
        (el) => !el.disabled && el.getAttribute('tabindex') !== '-1' && el.getClientRects().length > 0,
      );
      const i = focusables.findIndex((el) => el.getAttribute('aria-label') === name && el.getAttribute('role') === 'switch');
      if (i < 1) return false;
      focusables[i - 1].focus();
      return document.activeElement === focusables[i - 1];
    },
    { sel: dialogSel, name: SETTINGS.sound },
  );
  if (!ready) return false;
  await page.keyboard.press('Tab');
  return page.evaluate(
    ({ sel, name }) => {
      const a = document.activeElement;
      const d = document.querySelector(sel);
      return d !== null && a !== null && d.contains(a) && a.getAttribute('aria-label') === name && a.getAttribute('role') === 'switch';
    },
    { sel: dialogSel, name: SETTINGS.sound },
  );
}

const within = (a, b, px) => a !== null && b !== null && ['left', 'top', 'right', 'bottom'].every((k) => Math.abs(a[k] - b[k]) <= px);
const boxSay = (b) => (b === null ? 'missing' : `${b.left.toFixed(1)},${b.top.toFixed(1)} ${b.width.toFixed(1)}x${b.height.toFixed(1)}`);

// The checks every dialog gets. tapCopy taps (or clicks) the dialog's Sound button. Returns true when all passed.
async function dialogChecks(ctx, page, label, dialogSel, tapCopy) {
  await quiet(page);
  let s = await probeDialog(page, dialogSel);
  if (s === null) {
    ctx.check(`${label}: the dialog is open`, false);
    return false;
  }
  const results = [];
  const check = (name, ok, detail) => {
    results.push(ok);
    ctx.check(`${label}: ${name}`, ok, detail);
  };
  check('one Sound button inside the dialog, with no id', s.copies === 1 && s.hasId === false, JSON.stringify({ copies: s.copies, hasId: s.hasId }));
  check('it is visible, inside the viewport and on top at its center', s.inView && s.onTop, JSON.stringify({ box: s.box, onTop: s.onTop }));
  check('it is last in the dialog tab order, and Tab from the control before it lands on it', s.last && (await tabLandsLast(page, dialogSel)), `${s.focusables} focusable controls`);
  check("it sits on the board's own Sound button (within 2px)", within(s.box, s.boardBox, 2), `copy ${boxSay(s.box)}, board ${boxSay(s.boardBox)}`);
  const before = s.root;
  await tapCopy();
  await quiet(page);
  s = await probeDialog(page, dialogSel);
  const flipped = s !== null && before === 'on' && s.root === 'off' && s.copyChecked === 'false' && s.boardChecked === 'false';
  check("a tap turns sound off: data-sound, the dialog's button and the board's button all follow", flipped, JSON.stringify(s && { root: s.root, copy: s.copyChecked, board: s.boardChecked, before }));
  check('the dialog stays open after the tap', s !== null && s.open === true);
  await tapCopy();
  await quiet(page);
  s = await probeDialog(page, dialogSel);
  check('a second tap turns sound back on everywhere, the dialog still open', s !== null && s.open && s.root === 'on' && s.copyChecked === 'true' && s.boardChecked === 'true', JSON.stringify(s && { root: s.root, copy: s.copyChecked, board: s.boardChecked }));
  return results.every(Boolean);
}

// The surfaces of one preset, in the order a game reaches them: the handoff after Start, the Journal and Settings
// sheets, then the question card of the firstQuestion scenario.
async function dialogButtons(ctx, preset, game) {
  const phoneLike = preset !== 'projector';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, init: spyAudio, graphics: 'classic' });
  const passed = [];
  const copySel = (sel) => `${sel} button[role="switch"][aria-label="${SETTINGS.sound}"]`;
  const press = (sel) => async () => {
    const el = page.locator(copySel(sel));
    if (phoneLike) await el.tap();
    else await el.click();
  };
  try {
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    await page.getByRole('button', { name: String(game.numP), exact: true }).click();
    await setQuizMode(page, game.quiz === true);
    await page.getByRole('button', { name: SETUP.start }).click();
    await page.waitForSelector('#draw-card', { state: 'attached' });

    if (phoneLike) {
      const sel = 'dialog[data-handoff][open]';
      const shown = await page.waitForSelector(sel, { timeout: 5000 }).then(() => true, () => false);
      ctx.check(`dialogs ${preset} handoff: the handoff opens after Start`, shown);
      if (shown) {
        const opened = Date.now();
        if (await dialogChecks(ctx, page, `dialogs ${preset} handoff`, sel, press(sel))) passed.push('handoff');
        // A tap on Sound at least 600ms after the handoff opened (the tap guard is long over) leaves it open.
        await page.waitForTimeout(Math.max(0, 600 - (Date.now() - opened)));
        await press(sel)();
        await quiet(page);
        ctx.check(`dialogs ${preset} handoff: a tap on Sound 600ms after it opened does not dismiss the handoff`, (await page.locator(sel).count()) === 1);
        await press(sel)();
        await page.locator('dialog[data-handoff][open] > button:not([role="switch"])').tap();
        const gone = await page.locator('dialog[data-handoff]').first().waitFor({ state: 'detached', timeout: 5000 }).then(() => true, () => false);
        ctx.check(`dialogs ${preset} handoff: a tap on the field then dismisses it`, gone);
      }

      await page.locator('#journal-row').click();
      const jSel = 'dialog[data-sheet="journal"][open]';
      if (await page.waitForSelector(jSel, { timeout: 5000 }).then(() => true, () => false)) {
        if (await dialogChecks(ctx, page, `dialogs ${preset} journal`, jSel, press(jSel))) passed.push('journal');
      } else ctx.check(`dialogs ${preset} journal: the Journal sheet opens`, false);
      await page.keyboard.press('Escape');
      await page.waitForSelector('dialog[data-sheet="journal"]', { state: 'detached', timeout: 5000 }).catch(() => {});
    }

    const sSel = 'dialog[data-sheet="settings"][open]';
    if (await openSettings(page)) {
      if (await dialogChecks(ctx, page, `dialogs ${preset} settings`, sSel, press(sSel))) passed.push('settings');
    } else ctx.check(`dialogs ${preset} settings: the Settings sheet opens`, false);
    await closeSettings(page);

    const mm = mirror({ code: game.code, numP: game.numP });
    await playSteps(page, game, mm);
    const qSel = 'dialog[data-shell][open]';
    if (await page.waitForSelector(qSel, { timeout: 5000 }).then(() => true, () => false)) {
      if (await dialogChecks(ctx, page, `dialogs ${preset} question card`, qSel, press(qSel))) passed.push('question card');
    } else ctx.check(`dialogs ${preset} question card: the card opens`, false);
    ctx.check(`dialogs ${preset}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'dialog sound buttons', preset, passed });
  } finally {
    await context.close();
  }
}

// ─── The whole cue map and the silence rules (D-19 sound, D-20, plan 06-27) ───

const DIALOG_CARD = 'dialog[data-shell][open]';
const HANDOFF_OPEN = 'dialog[data-handoff][open]';
// How long after a tap its cues may still start: the longest walk is about 1.1s and the card or handoff follows it.
const HEAR_MS = 2600;
// Nothing may start an oscillator this long after the last tap.
const SILENT_AFTER_MS = 4000;

// Every oscillator a cue starts: its wave, its first scheduled frequency (a sweep's first pitch) and its offset in
// seconds from the cue's start, partials included.
const VOICES = Object.fromEntries(
  Object.entries(CUES).map(([id, cue]) => [
    id,
    cue.notes.flatMap((n) => {
      const f = typeof n.freq === 'number' ? n.freq : n.sweep[0];
      return [{ freq: f, at: n.at }, ...(n.partials || []).map((p) => ({ freq: f * p.ratio, at: n.at }))].map((v) => ({ ...v, wave: cue.wave }));
    }),
  ]),
);
// Seconds from a cue's start until its last note has decayed (a step tick also keeps 70ms from the next).
const LENGTH = Object.fromEntries(
  Object.entries(CUES).map(([id, cue]) => [id, Math.max(id === 'step' ? STEP_CUE_GAP / 1000 : 0, cue.notes.reduce((m, n) => Math.max(m, n.at + n.dur), 0))]),
);
// Bigger cues first, so a chord is taken whole before one of its tones could pass for a one-note cue.
const BY_SIZE = Object.keys(VOICES).sort((a, b) => VOICES[b].length - VOICES[a].length);

// Decodes oscillators ({ type, when, freq, at }) into cues: [{ id, when, at }] in start order, and the stray
// oscillators no cue accounts for. A cue counts only when every one of its voices is there at its offset.
function decode(oscs) {
  const list = [...oscs].sort((a, b) => a.when - b.when);
  const used = list.map(() => false);
  const cues = [];
  for (let i = 0; i < list.length; i++) {
    if (used[i]) continue;
    const o = list[i];
    for (const id of BY_SIZE) {
      const voices = VOICES[id];
      if (!voices.some((v) => v.at === 0 && v.wave === o.type && Math.abs(o.freq - v.freq) < 0.5)) continue;
      const take = [];
      for (const v of voices) {
        const j = list.findIndex((x, k) => !used[k] && !take.includes(k) && x.type === v.wave && Math.abs(x.freq - v.freq) < 0.5 && Math.abs(x.when - (o.when + v.at)) < 0.002);
        if (j < 0) break;
        take.push(j);
      }
      if (take.length === voices.length && take.includes(i)) {
        take.forEach((k) => (used[k] = true));
        cues.push({ id, when: o.when, at: o.at });
        break;
      }
    }
  }
  return { cues, stray: list.filter((_, k) => !used[k]).map((o) => [o.type, o.freq]) };
}

// The cues of a decode other than the step ticks, sorted, and the number of step ticks.
const tallyOf = ({ cues }) => ({ ids: cues.filter((c) => c.id !== 'step').map((c) => c.id).sort(), steps: cues.filter((c) => c.id === 'step').length });

// The cues a tap should sound besides its step ticks, from the reducer's state before and after it (UI-SPEC "Sound"):
// the Draw sweep for a draw, the flight of a character card that moves the token, the ride of a shortcut, the escape,
// a trap landing, the win, the question chime when a card opens that is not on a trap landing, and the handoff note
// when the turn passes (every layout here is a phone, so every turn change shows the handoff).
function expectedCues(before, after, { drew = false } = {}) {
  const pos = before.players.map((p) => p.position);
  const ids = drew ? ['draw'] : [];
  for (const e of after.events.slice(before.events.length)) {
    if (e.type === 'jump' && e.to !== pos[e.player]) ids.push('flight');
    if (e.type === 'shortcut') ids.push('shortcut');
    if (e.type === 'freed') ids.push('freed');
    if (e.type === 'trap') ids.push('trap');
    if (e.type === 'win') ids.push('glory');
    if (e.type === 'turn') ids.push('pass');
    if (typeof e.player === 'number' && typeof e.to === 'number') pos[e.player] = e.to;
  }
  const q = after.question;
  if (after.ts === 'question' && q && (!before.question || before.question.qn !== q.qn) && q.trapped !== true) ids.push('question');
  return ids.sort();
}

// Notes the page clock and the audio clock at every tap (pointer, click, touch or key), so the last tap is known.
const markTaps = (page) =>
  page.evaluate(() => {
    window.__lastTap = null;
    const mark = () => {
      const c = window.__audio.contexts[0];
      window.__lastTap = { at: performance.now(), audio: c ? c.currentTime : null };
    };
    for (const t of ['pointerdown', 'click', 'touchstart', 'keydown']) document.addEventListener(t, mark, true);
  });

// Runs a tap and returns the decode of the oscillators started from it until ms later.
async function hear(page, tap, ms = HEAR_MS) {
  await quiet(page);
  const before = (await readOscillators(page)).length;
  await tap();
  await page.waitForTimeout(ms);
  const heard = (await readOscillators(page)).slice(before);
  return { heard, ...decode(heard) };
}
const heardSay = (h) => JSON.stringify({ cues: h.cues.map((c) => c.id), stray: h.stray });

// Turns motion on (or off) and waits two frames, so the motion store has heard the change before the next tap.
async function setMotion(page, on) {
  await page.emulateMedia({ reducedMotion: on ? 'no-preference' : 'reduce' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// One cue-map moment: the tap heard exactly the cues the mirror calls for (want, plus step ticks when walk is true),
// and it holds the cue under test. Returns true when it passed.
function moment(ctx, report, label, cue, h, want, { walk = false } = {}) {
  const t = tallyOf(h);
  const exact = JSON.stringify(t.ids) === JSON.stringify(want) && h.stray.length === 0 && (walk ? t.steps >= 1 && t.steps <= 8 : t.steps === 0);
  const ok = exact && t.ids.includes(cue);
  ctx.check(`cue map: ${label} sounds ${cue} and exactly the cues its events call for`, ok, `want ${JSON.stringify(want)}${walk ? ' and 1 to 8 step ticks' : ''}; heard ${heardSay(h)}`);
  report.cues[cue] = report.cues[cue] === false ? false : ok;
  return ok;
}

// The limits on one page, read at least 4.5 seconds after its last tap: no oscillator started 4 seconds or more after
// that tap, no cue started again while the same cue was still sounding, and every oscillator belongs to a cue.
async function limits(ctx, report, page, label) {
  const wait = await page.evaluate((ms) => (window.__lastTap ? Math.max(0, window.__lastTap.at + ms + 500 - performance.now()) : 0), SILENT_AFTER_MS);
  await page.waitForTimeout(Math.ceil(wait));
  const { oscs, tap } = await page.evaluate(() => ({ oscs: window.__audio.oscillators.map((o) => ({ ...o })), tap: window.__lastTap }));
  const late = tap === null ? [] : oscs.filter((o) => o.at > tap.at + SILENT_AFTER_MS || (tap.audio !== null && o.when > tap.audio + SILENT_AFTER_MS / 1000));
  const { cues, stray } = decode(oscs);
  const overlaps = [];
  for (const id of Object.keys(CUES)) {
    const starts = cues.filter((c) => c.id === id).map((c) => c.when);
    for (let k = 1; k < starts.length; k++) if (starts[k] - starts[k - 1] < LENGTH[id] - 0.001) overlaps.push({ id, gapMs: Math.round((starts[k] - starts[k - 1]) * 1000) });
  }
  ctx.check(`limits ${label}: nothing starts an oscillator ${SILENT_AFTER_MS / 1000} seconds after the last tap (nothing loops)`, tap !== null && late.length === 0, JSON.stringify(late.map((o) => [o.type, o.freq])));
  ctx.check(`limits ${label}: no cue starts again while the same cue is still sounding`, overlaps.length === 0, JSON.stringify(overlaps));
  ctx.check(`limits ${label}: every oscillator started belongs to one of the ten cues`, stray.length === 0, JSON.stringify(stray));
  const l = report.limits;
  l.pages += 1;
  l.oscillators += oscs.length;
  l.cues += cues.length;
  l.late += late.length;
  l.overlaps += overlaps.length;
  l.stray += stray.length;
}

// Opens a phone page with the spy and the tap marker, starts the scenario's game and replays steps with reduced motion.
async function openScenario(ctx, game, steps, { quiz = false } = {}) {
  const opened = await ctx.openPage(ctx, 'phone', { seed: game.code, init: spyAudio, graphics: 'classic' });
  await markTaps(opened.page);
  const mm = mirror({ code: game.code, numP: game.numP, quiz });
  await startGame(opened.page, { pilgrims: game.numP, quiz });
  await playSteps(opened.page, { ...game, steps }, mm);
  return { ...opened, mm };
}

// Draws with motion on and checks the draw sounded what the mirror's events call for.
async function drawMoment(ctx, report, page, mm, label, cue, { ms = HEAR_MS } = {}) {
  const before = mm.state;
  const h = await hear(page, async () => {
    await draw(page);
    mm.draw();
  }, ms);
  const want = expectedCues(before, mm.state, { drew: true });
  const walks = mm.state.events.slice(before.events.length).some((e) => e.type === 'move' || (e.type === 'freed' && mm.state.players[e.player].position !== before.players[e.player].position));
  moment(ctx, report, label, cue, h, want, { walk: walks });
  return h;
}

// The first deck whose first draw is a character card that flies the first pilgrim to another space with no trap and
// no win. Every character card lands on its character's named space, so its question card opens too (S4).
function findFlight() {
  for (let seed = 1; seed <= 3000; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: 2 });
    const before = m.state;
    m.draw();
    const added = m.state.events.slice(before.events.length).map((e) => e.type);
    const card = m.state.ts === 'next' || (m.state.ts === 'question' && m.state.question.trapped !== true);
    if (added.join() === 'jump,land' && m.state.players[0].position !== before.players[0].position && card) return { code, numP: 2 };
  }
  return null;
}

// S1 and S3 on a flight, S9 on the handoff when the turn passes, then the silence of the sheets, Large text and a
// board drag.
async function flightAndSilence(ctx, report) {
  const game = findFlight();
  ctx.check('cue map: a deck whose first draw is a character card flight was found', game !== null);
  if (game === null) return;
  const { page, context, cdp, errors, mm } = await openScenario(ctx, game, []);
  try {
    await setMotion(page, true);
    const h = await drawMoment(ctx, report, page, mm, 'a character card draw', 'flight', { ms: 1800 });
    const flight = h.heard.find((o) => o.type === 'sine' && near(o.freq, 400));
    ctx.check('cue map: the flight is a sine starting near 400 Hz', flight !== undefined, heardSay(h));
    report.cues.draw = tallyOf(h).ids.includes('draw') && h.heard[0] !== undefined && h.heard[0].type === 'triangle' && near(h.heard[0].freq, 900);
    ctx.check('cue map: every Draw starts the sweep first (triangle from 900 Hz)', report.cues.draw, heardSay(h));

    // The turn passes (Continue on the character's card, or Pass to): the handoff appears with its one note.
    const before = mm.state;
    const p = await hear(page, async () => {
      if (mm.state.ts === 'question') {
        await page.locator(DIALOG_CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
        mm.cont();
        await page.waitForSelector(HANDOFF_OPEN, { timeout: 5000 }).catch(() => {});
        return;
      }
      const passed = await page.evaluate((prefix) => {
        const b = [...document.querySelectorAll('button')].find((el) => el.getClientRects().length > 0 && el.textContent.trimStart().startsWith(prefix));
        if (b) b.click();
        return b !== undefined;
      }, PLAY.passTo(''));
      if (!passed) throw new Error('no pass button is visible');
      mm.pass();
      await page.waitForSelector(HANDOFF_OPEN, { timeout: 5000 }).catch(() => {});
    }, 600);
    moment(ctx, report, 'the handoff when the turn passes', 'pass', p, expectedCues(before, mm.state));
    ctx.check('cue map: the handoff note is a sine near 392 Hz', p.heard.length === 1 && p.heard[0].type === 'sine' && near(p.heard[0].freq, 392), heardSay(p));
    await dismissHandoff(page);
    await page.waitForTimeout(1200);

    // Silence: the Journal sheet and the Settings sheet opened and closed, Large text toggled on and off inside
    // Settings, and a one-finger drag of the board.
    const count = async () => {
      await quiet(page);
      await page.waitForTimeout(250);
      return (await readOscillators(page)).length;
    };
    const c0 = await count();
    await page.locator('#journal-row').click();
    const journal = await page.waitForSelector('dialog[data-sheet="journal"][open]', { timeout: 5000 }).then(() => true, () => false);
    await count();
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog[data-sheet="journal"]', { state: 'detached', timeout: 5000 }).catch(() => {});
    const settings = await openSettings(page);
    const c1 = await count();
    const large = page.locator('dialog[data-sheet="settings"] button[role="switch"]').filter({ hasText: SETTINGS.large });
    await large.click();
    const on = (await page.locator('[data-screen][data-large-text="on"]').count()) === 1;
    await count();
    await large.click();
    const off = (await page.locator('[data-screen][data-large-text="off"]').count()) === 1;
    const c2 = await count();
    await closeSettings(page);
    const c3 = await count();
    report.silence.sheets = journal && settings && c1 === c0 && c3 === c2;
    ctx.check('silence: opening and closing the Journal and Settings sheets starts no oscillator', report.silence.sheets, JSON.stringify({ journal, settings, c0, c1, c2, c3 }));
    report.silence.largeText = on && off && c2 === c1;
    ctx.check('silence: toggling Large text on and off starts no oscillator', report.silence.largeText, JSON.stringify({ on, off, c1, c2 }));

    const stage = () => page.evaluate(() => getComputedStyle(document.querySelector('[data-camera-target]').firstElementChild).transform);
    const box = await page.locator('[data-camera-target]').boundingBox();
    const cx = Math.round(box.x + box.width / 2), cy = Math.round(box.y + box.height / 2);
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const s0 = await stage();
    const d0 = await count();
    // A 160px drag down, and when the board had no room that way (the view already at an edge), one up.
    for (const dir of [1, -1]) {
      await touch('touchStart', cx, cy);
      for (let i = 1; i <= 8; i++) await touch('touchMove', cx, cy + dir * i * 20);
      await touch('touchEnd');
      await quiet(page);
      if ((await stage()) !== s0) break;
    }
    const s1 = await stage();
    const d1 = await count();
    report.silence.drag = s1 !== s0 && d1 === d0;
    ctx.check('silence: dragging the board moves it and starts no oscillator', report.silence.drag, JSON.stringify({ moved: s1 !== s0, d0, d1 }));
    await limits(ctx, report, page, 'flight page');
    ctx.check('cue map: flight page, no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// S5 on the trap scenario's landing (and no question chime for its card), then S6 on the escape draw.
async function trapAndFreed(ctx, report, game) {
  const escape = escapeSteps(game);
  ctx.check('cue map: the trapped pilgrim of the trap scenario draws its escape color', escape !== null);
  if (escape === null) return;
  const { page, context, errors, mm } = await openScenario(ctx, game, game.steps.slice(0, -1));
  try {
    await setMotion(page, true);
    const h = await drawMoment(ctx, report, page, mm, 'the trap scenario landing', 'trap');
    const low = h.heard.filter((o) => o.type === 'triangle' && (near(o.freq, 220) || near(o.freq, 165)));
    ctx.check('cue map: the trap is triangles near 220 Hz and 165 Hz', low.length === 2 && near(low[0].freq, 220) && near(low[1].freq, 165), JSON.stringify(low.map((o) => o.freq)));
    const pair = h.heard.filter((o) => o.type === 'sine' && (near(o.freq, 440) || near(o.freq, 659)));
    ctx.check('cue map: the trap landing starts no 440 and 659 Hz question pair', pair.length === 0, JSON.stringify(pair.map((o) => o.freq)));
    await setMotion(page, false);
    if (mm.state.ts === 'question') await page.locator(DIALOG_CARD).waitFor({ state: 'attached', timeout: 5000 });
    await playSteps(page, { steps: escape.steps.slice(0, -1) }, mm);
    await setMotion(page, true);
    const f = await drawMoment(ctx, report, page, mm, 'the escape draw', 'freed');
    const rise = f.heard.filter((o) => o.type === 'sine' && [523, 659, 784].some((hz) => near(o.freq, hz)));
    ctx.check('cue map: the escape is sines near 523, 659 and 784 Hz', [523, 659, 784].every((hz) => rise.some((o) => near(o.freq, hz))), JSON.stringify(rise.map((o) => o.freq)));
    await limits(ctx, report, page, 'trap page');
    ctx.check('cue map: trap page, no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// S4 on the shortcut scenario's draw (its card opens with motion on), then S7 on its Continue and S9 after it.
async function shortcutRide(ctx, report, game) {
  const { page, context, errors, mm } = await openScenario(ctx, game, game.steps.slice(0, -1));
  try {
    await setMotion(page, true);
    await drawMoment(ctx, report, page, mm, 'the shortcut scenario draw (its card opens)', 'question');
    await page.locator(DIALOG_CARD).waitFor({ state: 'attached', timeout: 5000 });
    const before = mm.state;
    const h = await hear(page, async () => {
      await page.locator(DIALOG_CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
      mm.cont();
    });
    moment(ctx, report, 'the shortcut Continue', 'shortcut', h, expectedCues(before, mm.state));
    const five = [523, 587, 659, 784, 880].map((hz) => h.heard.filter((o) => o.type === 'sine' && near(o.freq, hz)).length);
    ctx.check('cue map: the ride is five sines from 523 to 880 Hz', five.every((n) => n === 1), JSON.stringify(five));
    await dismissHandoff(page);
    await limits(ctx, report, page, 'shortcut page');
    ctx.check('cue map: shortcut page, no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The quizBonus card: kind 'right' answers right (S8) and continues (S2 bonus ticks, S9); 'wrong' and 'pass' answer
// wrong or press Pass and must hear nothing.
async function quizMoment(ctx, report, game, kind) {
  const { page, context, errors, mm } = await openScenario(ctx, game, game.steps, { quiz: true });
  try {
    await setMotion(page, true);
    const right = mm.rightOption();
    const h = await hear(page, async () => {
      if (kind === 'pass') {
        await page.locator(DIALOG_CARD).getByRole('button', { name: QUIZ_UI.pass }).click();
        mm.answer('pass');
      } else {
        const i = kind === 'right' ? right : (right + 1) % 3;
        await page.locator('dialog[open] [role="group"] button').nth(i).click();
        mm.answer(i);
      }
    }, 900);
    if (kind === 'right') {
      moment(ctx, report, 'a right answer', 'right', h, ['right']);
      const tones = [659, 1318, 880, 1760].map((hz) => h.heard.filter((o) => o.type === 'sine' && near(o.freq, hz)).length);
      ctx.check('cue map: the right answer is sines near 659 and 880 Hz with their octaves', tones.every((n) => n === 1), JSON.stringify(tones));
      const before = mm.state;
      const b = await hear(page, async () => {
        await page.locator(DIALOG_CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
        mm.cont();
      });
      const bonus = mm.state.events.slice(before.events.length).find((e) => e.type === 'bonus');
      const t = tallyOf(b);
      const ok = bonus !== undefined && JSON.stringify(t.ids) === JSON.stringify(expectedCues(before, mm.state)) && b.stray.length === 0 && t.steps >= 1 && t.steps <= 8;
      ctx.check('cue map: the Continue after a right answer starts step ticks for the bonus steps, then the handoff note', ok, `bonus ${bonus ? bonus.steps : 'none'}; heard ${heardSay(b)}`);
      report.cues.step = ok;
      report.bonusTicks = t.steps;
      await dismissHandoff(page);
    } else {
      const ok = h.heard.length === 0 && mm.state.question.result === (kind === 'pass' ? 'pass' : 'wrong');
      ctx.check(`silence: ${kind === 'pass' ? 'a quiz Pass' : 'a wrong answer'} starts no oscillator`, ok, `result ${mm.state.question.result}; heard ${heardSay(h)}`);
      report.silence[kind === 'pass' ? 'quizPass' : 'wrongAnswer'] = ok;
    }
    await limits(ctx, report, page, `quiz ${kind} page`);
    ctx.check(`cue map: quiz ${kind} page, no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// S10 on the winning draw of shortGame: F major (349, 440, 523 Hz) and C major (330, 392, 523 Hz) 900ms later.
async function glory(ctx, report, game) {
  const { page, context, errors, mm } = await openScenario(ctx, game, game.steps.slice(0, -1));
  try {
    await setMotion(page, true);
    const h = await drawMoment(ctx, report, page, mm, 'the winning draw', 'glory', { ms: 3500 });
    ctx.check('cue map: the winning draw ends the game', mm.state.phase === 'end', mm.state.phase);
    const g = h.cues.find((c) => c.id === 'glory');
    const at = (hz, dt) => g !== undefined && h.heard.some((o) => o.type === 'sine' && near(o.freq, hz) && Math.abs(o.when - (g.when + dt)) < 0.002);
    const first = [349, 440, 523].every((hz) => at(hz, 0));
    const second = [330, 392, 523].every((hz) => at(hz, 0.9));
    ctx.check('cue map: the win starts F major (349, 440, 523 Hz), then C major (330, 392, 523 Hz) 900ms later', first && second, heardSay(h));
    await limits(ctx, report, page, 'glory page');
    ctx.check('cue map: glory page, no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// A whole quizBonus turn and the next draw with sound muted on setup (how 'muted') or with the page forced hidden
// from load (how 'hidden'), motion on: the context exists, and no oscillator ever starts.
async function silentRun(ctx, report, game, how) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, motion: true, init: spyAudio, graphics: 'classic' });
  try {
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    if (how === 'muted') await setupRow(page).click();
    else {
      await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
      });
    }
    const mm = mirror({ code: game.code, numP: game.numP, quiz: true });
    await startGame(page, { pilgrims: game.numP, quiz: true });
    await playSteps(page, game, mm);
    const i = mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(i).click();
    mm.answer(i);
    await page.waitForTimeout(500);
    await page.locator(DIALOG_CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
    mm.cont();
    const handoff = await page.waitForSelector(HANDOFF_OPEN, { timeout: 5000 }).then(() => true, () => false);
    await dismissHandoff(page);
    await draw(page);
    await page.waitForTimeout(HEAR_MS);
    const a = await readAudio(page);
    const state = how === 'muted' ? await rootSound(page) : await page.evaluate(() => document.visibilityState);
    const ok = a.contexts.length === 1 && a.oscillators.length === 0 && handoff && (how === 'muted' ? state === 'off' : state === 'hidden');
    const what = how === 'muted' ? 'with sound muted' : 'with the page hidden';
    ctx.check(`silence: ${what}, Start, a draw, a card, a right answer, its bonus steps, the handoff and the next draw start no oscillator`, ok, `${say(a)}; handoff ${handoff}; ${how === 'muted' ? 'data-sound' : 'visibility'} ${state}`);
    report.silence[how] = ok;
    ctx.check(`silence: ${what}, no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Reduced motion keeps sound: in the default context the firstQuestion draw (a color move onto a question space)
// starts its sweep, exactly one step tick and the question's two notes.
async function reducedKeepsSound(ctx, report, game) {
  const { page, context, errors, mm } = await openScenario(ctx, game, []);
  try {
    const reduced = await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const before = mm.state;
    const h = await hear(page, async () => {
      await draw(page);
      mm.draw();
    }, 800);
    const t = tallyOf(h);
    const moved = mm.state.events.slice(before.events.length).some((e) => e.type === 'move');
    report.reduced.oneStep = reduced && moved && t.steps === 1;
    ctx.check('reduced: with reduced motion a color move starts exactly one step tick', report.reduced.oneStep, `reduced ${reduced}; heard ${heardSay(h)}`);
    report.reduced.question = mm.state.ts === 'question' && t.ids.includes('question') && JSON.stringify(t.ids) === JSON.stringify(expectedCues(before, mm.state, { drew: true })) && h.stray.length === 0;
    ctx.check('reduced: with reduced motion the question still starts its two notes (440 and 659 Hz)', report.reduced.question, heardSay(h));
    await limits(ctx, report, page, 'reduced-motion page');
    ctx.check('reduced: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// ─── The storm's sound (plan 06.1-18, D-06; UI-SPEC S11 and S12) ───

// The buffer sources and flashes the spy has seen, and the page clock now.
const readStorm = (page) =>
  page.evaluate(() => ({
    sources: window.__audio.sources.map((x) => ({ ...x, stops: x.stops.map((y) => ({ ...y })) })),
    flashes: window.__audio.flashes.map((x) => ({ ...x })),
    now: performance.now(),
  }));
// Resolves true when a flash newer than the page time after is counted within ms.
const flashAfter = (page, after, ms) =>
  page.waitForFunction((t) => window.__audio.flashes.some((f) => f.at > t), after, { timeout: ms, polling: 100 }).then(() => true, () => false);
// Resolves true when a looping buffer source (the rain bed) has started within ms.
const bedStarted = (page, ms) =>
  page.waitForFunction(() => window.__audio.sources.some((x) => x.loop), null, { timeout: ms, polling: 100 }).then(() => true, () => false);
const LEAD_TOLERANCE = 0.03;

// Thunder after the flash, the bed, and the mute, at High with motion on on a phone.
async function stormHigh(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, graphics: 'high', motion: true, init: spyAudio });
  try {
    await startGame(page, { pilgrims: game.numP });
    await draw(page);
    const bed = await bedStarted(page, 15000);
    ctx.check('storm: at High a looping buffer source (the rain bed) runs after Start and a draw', bed);
    const flashed = await flashAfter(page, 0, 25000);
    ctx.check('storm: a flash is counted within 25 s of Start (data-flash-count rose)', flashed);
    if (!flashed) return;
    let st = await readStorm(page);
    const first = st.flashes[0];
    const thunders = st.sources.filter((x) => !x.loop);
    const match = thunders.find((x) => Math.abs(x.at - first.at) < 150);
    ctx.check('thunder: a non-looping buffer source starts with the first flash', match !== undefined, JSON.stringify({ first, thunders }));
    ctx.check(
      'thunder: it is scheduled 0.4 to 1.6 s ahead of the flash',
      match !== undefined && match.lead >= 0.4 - LEAD_TOLERANCE && match.lead <= 1.6 + LEAD_TOLERANCE,
      JSON.stringify(match),
    );
    ctx.check('thunder: one source per bolt, not one per pulse', thunders.length <= st.flashes.length, JSON.stringify({ thunders: thunders.length, flashes: st.flashes.length }));
    ctx.note({ step: 'thunder', lead: match ? Number(match.lead.toFixed(3)) : null, flashes: st.flashes.length, thunders: thunders.length });

    // Mute: the bed stops at once, and the next flash starts nothing.
    await finishTurn(page);
    const sw = page.locator('#sound-button');
    const before = await readStorm(page);
    const t0 = before.now;
    await sw.click();
    await quiet(page);
    ctx.check('thunder: the Sound switch is off', (await sw.getAttribute('aria-checked')) === 'false');
    st = await readStorm(page);
    const beds = st.sources.filter((x) => x.loop);
    // the bed running when the switch was tapped is stopped by it, within 200 ms of the tap
    const running = beds.at(-1);
    const bedStopped = running !== undefined && running.stops.some((y) => y.at >= t0 - 5 && y.lead < 0.2);
    ctx.check('bed: muting stops the rain bed within 200 ms', bedStopped, JSON.stringify(beds));
    const flashedAgain = await flashAfter(page, t0 + 50, 25000);
    ctx.check('thunder: a flash was counted after the mute', flashedAgain);
    await page.waitForTimeout(400);
    st = await readStorm(page);
    const late = st.sources.filter((x) => x.at > t0 + 50);
    ctx.check('thunder: with Sound off the next flash starts no buffer source', flashedAgain && late.length === 0, JSON.stringify(late));
    ctx.check('storm: no page error at High', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// At Classic the board never makes a buffer source, at any point of a few turns.
async function stormClassic(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, graphics: 'classic', motion: true, init: spyAudio });
  try {
    await startGame(page, { pilgrims: game.numP });
    await draw(page);
    // the move and the card that follows it take a few seconds with motion on; nothing here needs the turn to end
    await page.waitForTimeout(6000);
    const st = await readStorm(page);
    ctx.check('classic: no buffer source ever starts (no bed, no thunder)', st.sources.length === 0, JSON.stringify(st.sources));
    ctx.check('classic: no flash is counted', st.flashes.length === 0, JSON.stringify(st.flashes));
    ctx.check('classic: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Reduced motion shows no bolt, so thunder is silent; the rain bed may go on.
async function stormReduced(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, graphics: 'high', motion: false, init: spyAudio });
  try {
    await startGame(page, { pilgrims: game.numP });
    await draw(page);
    const bed = await bedStarted(page, 15000);
    ctx.check('reduced: at High with reduced motion the rain bed runs', bed);
    await page.waitForTimeout(12000);
    const st = await readStorm(page);
    ctx.check('reduced: no flash is counted in 12 s', st.flashes.length === 0, JSON.stringify(st.flashes));
    ctx.check('reduced: thunder is silent (no non-looping buffer source starts)', st.sources.filter((x) => !x.loop).length === 0, JSON.stringify(st.sources));
    ctx.check('reduced: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The whole cue map, the silence rules and the limits. Returns the report printed as the {"sound": ...} line.
export async function cueMap(ctx) {
  const report = { cues: {}, silence: {}, limits: { pages: 0, oscillators: 0, cues: 0, late: 0, overlaps: 0, stray: 0 }, reduced: {} };
  const games = { trap: findScenario('trap'), shortcut: findScenario('shortcut'), quizBonus: findScenario('quizBonus'), shortGame: findScenario('shortGame'), firstQuestion: findScenario('firstQuestion') };
  for (const [k, g] of Object.entries(games)) ctx.check(`cue map: the ${k} scenario was found`, g !== null);
  if (Object.values(games).some((g) => g === null)) return report;
  await flightAndSilence(ctx, report);
  await trapAndFreed(ctx, report, games.trap);
  await shortcutRide(ctx, report, games.shortcut);
  for (const kind of ['right', 'wrong', 'pass']) await quizMoment(ctx, report, games.quizBonus, kind);
  await glory(ctx, report, games.shortGame);
  for (const how of ['muted', 'hidden']) await silentRun(ctx, report, games.quizBonus, how);
  await reducedKeepsSound(ctx, report, games.firstQuestion);
  const ten = Object.keys(CUES);
  const heard = ten.filter((id) => report.cues[id] === true);
  ctx.check('cue map: all ten cues were heard at their moments', heard.length === ten.length, `missing ${JSON.stringify(ten.filter((id) => report.cues[id] !== true))}`);
  const seven = ['wrongAnswer', 'quizPass', 'largeText', 'sheets', 'drag', 'muted', 'hidden'];
  ctx.check('silence: all seven silence checks passed', seven.every((k) => report.silence[k] === true), JSON.stringify(report.silence));
  report.summary = { cuesHeard: `${heard.length}/${ten.length}`, silencePassed: `${seven.filter((k) => report.silence[k] === true).length}/${seven.length}` };
  return report;
}

export default async function soundGroup(ctx) {
  const notes = [];
  const c = { ...ctx, note: (n) => notes.push(n) };
  const game = findScenario('shortGame');
  ctx.check('the short-game scenario was found', game !== null);
  if (game !== null) await gestureAndButton(c, game);
  await wideButtons(c);
  await oneState(c);
  await persistence(c);
  await foreign(c);
  await blockedStorage(c);
  await unsupported(c);
  if (game !== null) await hiddenTab(c, game);
  await stepTicks(c);
  await questionChime(c);
  const first = findScenario('firstQuestion');
  if (first !== null) for (const preset of ['phone', 'phoneWide', 'projector']) await dialogButtons(c, preset, first);
  // The storm needs a game whose light stays low (bolts stop above daylight 0.40), so the first-question game, not the short one.
  if (first !== null) {
    await stormHigh(c, first);
    await stormClassic(c, first);
    await stormReduced(c, first);
  }
  const report = await cueMap(c);
  console.log(JSON.stringify({ sound: report }));
  if (process.env.SOUND_NOTES) console.log(JSON.stringify({ notes }));
}
