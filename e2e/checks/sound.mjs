// Sound group (D-20, D-21): against Chrome's real Web Audio, the game makes no audio context before the first tap,
// Draw plays the draw cue through a running context, and the Sound button on the play screen silences it and brings
// it back. An init script runs before the app loads: it replaces AudioContext with a subclass that keeps every
// context it makes on window.__audio.contexts, and wraps createOscillator so every oscillator records its wave type
// and start time on window.__audio.oscillators when it is started.
//   gesture:  no context on load or on setup; Start makes one and plays nothing; Draw leaves one running context
//             and starts at least one triangle oscillator
//   button:   the Sound button is a switch named Sound, checked; a tap unchecks it and shows the slash icon; a Draw
//             while off starts no oscillator; a second tap checks it and the next Draw starts one again
//   layouts:  on the projector the Sound button sits to the left of Settings, 8u apart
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
import { startGame, draw, passTurn, continueCard, unitPx } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { findColorMove, playSteps } from './motion.mjs';
import { SETTINGS, QUESTION_UI, QUIZ_UI, SETUP } from '../../src/content/copy.js';
import { SOUND_KEY } from '../../src/ui/settingsStore.js';

// Runs in the page before its own scripts.
function spyAudio() {
  window.__audio = { contexts: [], oscillators: [] };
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
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, init: spyAudio });
  try {
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    const supported = await page.evaluate(() => typeof window.AudioContext === 'function');
    ctx.check('gesture: this Chrome has Web Audio', supported);
    await quiet(page);
    let a = await readAudio(page);
    ctx.check('gesture: no audio context on load, before any tap', a.contexts.length === 0, say(a));
    const onLoad = a.contexts.length;
    await startGame(page, { pilgrims: game.numP });
    await quiet(page);
    a = await readAudio(page);
    ctx.check('gesture: Start makes one audio context', a.contexts.length === 1, say(a));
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
  const { page, context, errors } = await ctx.openPage(ctx, 'projector', { init: spyAudio });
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
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init: spyAudio });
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
  const { page, context, errors } = await ctx.openPage(ctx, 'phone');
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
    const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init: presetScript(value) });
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
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init });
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
    const { page, context, errors } = await ctx.openPage(ctx, preset, { init });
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
      ctx.check(`${label} ${preset}: Settings opens with only the Large text switch`, opened && (await page.locator('dialog[data-sheet="settings"] button[role="switch"]').count()) === 1);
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
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, init: spyAudio });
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
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: move.code, motion: true, init: spyAudio });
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
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, motion: true, init: spyAudio });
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
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, init: spyAudio });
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
  if (process.env.SOUND_NOTES) console.log(JSON.stringify({ notes }));
}
