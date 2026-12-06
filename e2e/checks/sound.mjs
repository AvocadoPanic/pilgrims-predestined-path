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
import { startGame, draw, passTurn, continueCard, unitPx } from '../lib/harness.mjs';
import { findScenario } from '../seeds.mjs';
import { SETTINGS, QUESTION_UI } from '../../src/content/copy.js';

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
    const start = osc.start;
    osc.start = function startSpy(when, ...rest) {
      window.__audio.oscillators.push({ type: this.type, when: when === undefined ? 0 : when });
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

const soundSwitch = (page) => page.getByRole('switch', { name: SETTINGS.sound, exact: true });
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
    ctx.check('gesture: Start plays nothing', a.oscillators.length === 0, say(a));
    await draw(page);
    a = await running(page);
    ctx.check('gesture: after Draw there is still exactly one context', a.contexts.length === 1, say(a));
    ctx.check('gesture: the context is running after Draw', a.contexts[0] === 'running', say(a));
    ctx.check('gesture: Draw started at least one triangle oscillator', a.oscillators.includes('triangle'), say(a));
    const firstDraw = a.oscillators.length;

    const sw = soundSwitch(page);
    ctx.check('button: one switch named Sound on the play screen', (await sw.count()) === 1, `${await sw.count()} found`);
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

export default async function soundGroup(ctx) {
  const notes = [];
  const c = { ...ctx, note: (n) => notes.push(n) };
  const game = findScenario('shortGame');
  ctx.check('the short-game scenario was found', game !== null);
  if (game !== null) await gestureAndButton(c, game);
  await wideButtons(c);
  if (process.env.SOUND_NOTES) console.log(JSON.stringify({ notes }));
}
