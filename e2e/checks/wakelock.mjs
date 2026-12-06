// Wake lock group (LAY-06, D-14): against Chrome's real Screen Wake Lock API, the screen stays awake for exactly as
// long as a game is in progress. An init script wraps navigator.wakeLock.request before the app loads, counting
// every call and keeping every sentinel it resolved on window.__wake, so each check can read how many requests were
// made and which locks are still held.
//   start:       no request on setup; one live screen lock after Start; no wake-lock words on screen
//   re-acquire:  a lock the browser let go of comes back when the tab is visible again, not while it is hidden
//   end:         every lock is released on the end screen; a visible tab, Play Again and setup ask for none; the
//                next Start asks for one
//   unsupported: with navigator.wakeLock removed, three turns play with no page error
//   refused:     with a request that rejects, three turns play with no page error and Draw still works
import { startGame, draw, passTurn, continueCard } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { END } from '../../src/content/copy.js';

// Runs in the page before its own scripts. A page without navigator.wakeLock gets the counters and no wrapper.
function spyWakeLock() {
  window.__wake = { count: 0, sentinels: [] };
  const wl = navigator.wakeLock;
  if (!wl || typeof wl.request !== 'function') return;
  const real = wl.request.bind(wl);
  wl.request = (type) => {
    window.__wake.count += 1;
    return real(type).then((s) => {
      window.__wake.sentinels.push(s);
      return s;
    });
  };
}

// A browser without the API: navigator.wakeLock is undefined.
function removeWakeLock() {
  window.__wake = { count: 0, sentinels: [] };
  delete Navigator.prototype.wakeLock;
}

// A browser that refuses every request, as one with no permission or a low battery would.
function refuseWakeLock() {
  window.__wake = { count: 0, sentinels: [] };
  const wl = navigator.wakeLock;
  if (!wl) return;
  wl.request = () => {
    window.__wake.count += 1;
    return Promise.reject(new DOMException('Wake lock refused by the test', 'NotAllowedError'));
  };
}

// How many requests the page made, and the type and state of every lock it was given.
const readWake = (page) =>
  page.evaluate(() => ({
    count: window.__wake.count,
    locks: window.__wake.sentinels.map((s) => ({ type: s.type, released: s.released })),
  }));

// Waits until the page holds n resolved locks (or 3 seconds pass), then reads the counters.
async function locksAt(page, n) {
  await page.waitForFunction((k) => window.__wake.sentinels.length >= k, n, { timeout: 3000 }).catch(() => {});
  return readWake(page);
}

// Waits until every lock the page was given is released (or 3 seconds pass), then reads the counters.
async function allReleased(page) {
  await page.waitForFunction(() => window.__wake.sentinels.every((s) => s.released), null, { timeout: 3000 }).catch(() => {});
  return readWake(page);
}

// Gives the page time to make a request it was going to make (two frames and a short wait).
const quiet = async (page) => {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await page.waitForTimeout(150);
};

// Sets what document.visibilityState reports and fires visibilitychange, as switching tabs would.
const setVisibility = (page, state) =>
  page.evaluate((v) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);

const say = (w) => `${w.count} request(s), locks ${JSON.stringify(w.locks)}`;
const live = (w) => w.locks.filter((l) => l.released === false);

// Words a wake-lock control, prompt or warning would have to use.
const LOCK_WORDS = /\b(wake|awake|lock|locked|unlock|sleep|asleep)\b|screen (stays? )?(on|off|dim)/i;

// Plays the scenario's taps in the page and in the mirror. With turns set, stops after that many draws and the
// taps that finish the last turn.
async function playSteps(page, game, turns = Infinity) {
  const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  let draws = 0;
  for (const step of game.steps) {
    if (step.a === 'draw') {
      if (draws === turns) break;
      await draw(page);
      mm.draw();
      draws += 1;
    } else if (step.a === 'pass') {
      await passTurn(page);
      mm.pass();
    } else if (step.a === 'cont') {
      await continueCard(page);
      mm.cont();
    } else throw new Error(`the wakelock group cannot play step ${JSON.stringify(step)}`);
  }
  return { mm, draws };
}

async function startTakesLock(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init: spyWakeLock });
  const label = 'start';
  try {
    await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
    const supported = await page.evaluate(() => typeof navigator.wakeLock?.request === 'function');
    ctx.check(`${label}: this Chrome has the Screen Wake Lock API`, supported);
    let w = await readWake(page);
    ctx.check(`${label}: no request on the setup screen`, w.count === 0, say(w));
    const onSetup = w.count;
    ctx.check(`${label}: the setup screen shows no wake-lock words`, !LOCK_WORDS.test(await page.innerText('body')), 'setup text');
    await startGame(page, { pilgrims: 2 });
    w = await locksAt(page, 1);
    ctx.check(`${label}: one request after Start`, w.count === 1, say(w));
    ctx.check(`${label}: the lock is a live screen lock`, w.locks.length === 1 && w.locks[0].type === 'screen' && w.locks[0].released === false, say(w));
    ctx.check(`${label}: the play screen shows no wake-lock words`, !LOCK_WORDS.test(await page.innerText('body')), 'play text');
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'setup', count: onSetup });
    ctx.note({ step: 'start', count: w.count, live: live(w).length });
  } finally {
    await context.close();
  }
}

async function reacquire(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init: spyWakeLock });
  const label = 're-acquire';
  try {
    await startGame(page, { pilgrims: 2 });
    let w = await locksAt(page, 1);
    ctx.check(`${label}: one live lock after Start`, w.count === 1 && live(w).length === 1, say(w));
    // The browser lets go of the lock when the tab is hidden: release it, then hide the tab.
    await page.evaluate(() => window.__wake.sentinels[0].release());
    await setVisibility(page, 'hidden');
    await quiet(page);
    w = await readWake(page);
    ctx.check(`${label}: a hidden tab makes no request`, w.count === 1 && live(w).length === 0, say(w));
    const hidden = w.count;
    await setVisibility(page, 'visible');
    w = await locksAt(page, 2);
    ctx.check(`${label}: the tab becoming visible makes a second request`, w.count === 2, say(w));
    ctx.check(`${label}: the newest lock is live`, w.locks.length === 2 && w.locks[1].type === 'screen' && w.locks[1].released === false, say(w));
    // A visible tab that already holds the lock asks for nothing more.
    await setVisibility(page, 'visible');
    await quiet(page);
    const again = await readWake(page);
    ctx.check(`${label}: visible again with the lock held makes no request`, again.count === 2, say(again));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'hidden', count: hidden });
    ctx.note({ step: 'visible', count: w.count, live: live(w).length });
  } finally {
    await context.close();
  }
}

async function ended(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, init: spyWakeLock });
  const label = 'end';
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    let w = await locksAt(page, 1);
    ctx.check(`${label}: one live lock after Start`, w.count === 1 && live(w).length === 1, say(w));
    const { mm, draws } = await playSteps(page, game);
    const atEnd = await page.waitForSelector('[data-screen="end"]', { timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: the short game reached the end screen`, atEnd && mm.state.phase === 'end', `mirror phase ${mm.state.phase}`);
    w = await readWake(page);
    const duringPlay = w.count;
    ctx.check(`${label}: ${draws} draws and their handoff taps asked for no second lock while one was held`, w.count === 1, say(w));
    w = await allReleased(page);
    ctx.check(`${label}: every lock is released on the end screen`, w.locks.length >= 1 && live(w).length === 0, say(w));
    await setVisibility(page, 'visible');
    await quiet(page);
    w = await readWake(page);
    ctx.check(`${label}: a visible tab on the end screen makes no request`, w.count === duringPlay, say(w));
    await page.getByRole('button', { name: END.playAgain, exact: true }).click();
    const setup = await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 }).then(() => true, () => false);
    await quiet(page);
    w = await readWake(page);
    ctx.check(`${label}: Play Again shows setup and makes no request`, setup && w.count === duringPlay && live(w).length === 0, say(w));
    const afterAgain = w.count;
    await startGame(page, { pilgrims: 2 });
    w = await locksAt(page, 2);
    ctx.check(`${label}: the next Start makes one request`, w.count === duringPlay + 1, say(w));
    ctx.check(`${label}: and holds one live lock`, live(w).length === 1 && w.locks[w.locks.length - 1].released === false, say(w));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: 'play to the end', draws, count: duringPlay });
    ctx.note({ step: 'end screen', count: duringPlay, live: 0 });
    ctx.note({ step: 'play again', count: afterAgain });
    ctx.note({ step: 'start again', count: w.count, live: live(w).length });
  } finally {
    await context.close();
  }
}

// Three turns of the scenario with the API removed or refusing, then the game must still be in play with no error.
async function silent(ctx, game, label, init) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, init });
  try {
    const api = await page.evaluate(() => (navigator.wakeLock === undefined ? 'absent' : 'present'));
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    let played = null;
    let threw = '';
    try {
      played = await playSteps(page, game, 3);
    } catch (e) {
      threw = String(e && e.message ? e.message : e).split('\n')[0];
    }
    const w = await readWake(page);
    ctx.check(`${label}: three turns play (Draw works)`, played !== null && played.draws === 3, threw || `${played && played.draws} draws`);
    const inPlay = await page.evaluate(() => document.querySelector('[data-screen="play"]') !== null && document.querySelector('#draw-card') !== null);
    ctx.check(`${label}: the game is still in play with the deck showing`, inPlay);
    ctx.check(`${label}: the page shows no wake-lock words`, !LOCK_WORDS.test(await page.innerText('body')), 'play text');
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note({ step: label, api, requests: w.count, locks: w.locks.length });
    return { api, w };
  } finally {
    await context.close();
  }
}

export default async function wakelockGroup(ctx) {
  const notes = [];
  const c = { ...ctx, note: (n) => notes.push(n) };
  await startTakesLock(c);
  await reacquire(c);
  const short = findScenario('shortGame');
  ctx.check('the short-game scenario was found', short !== null);
  if (short !== null) {
    await ended(c, short);
    const gone = await silent(c, short, 'unsupported', removeWakeLock);
    ctx.check('unsupported: navigator.wakeLock is undefined and nothing was requested', gone.api === 'absent' && gone.w.count === 0, `${gone.api}, ${say(gone.w)}`);
    const no = await silent(c, short, 'refused', refuseWakeLock);
    ctx.check('refused: every request was refused and the taps tried again', no.api === 'present' && no.w.count >= 2 && no.w.locks.length === 0, say(no.w));
  }
  if (process.env.WAKE_NOTES) console.log(JSON.stringify({ notes }));
}
