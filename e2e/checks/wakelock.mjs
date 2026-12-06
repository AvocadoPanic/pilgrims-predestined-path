// Wake lock group (LAY-06, D-14): against Chrome's real Screen Wake Lock API, pressing Start takes one screen lock.
// An init script wraps navigator.wakeLock.request before the app loads, counting every call and keeping every
// sentinel it resolved on window.__wake, so each check can read how many requests were made and which locks are
// still held. There is no wake-lock control or message anywhere, and no page error.
import { startGame } from '../lib/harness.mjs';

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

const say = (w) => `${w.count} request(s), locks ${JSON.stringify(w.locks)}`;

// Words a wake-lock control, prompt or warning would have to use.
const LOCK_WORDS = /\b(wake|awake|lock|locked|unlock|sleep|asleep)\b|screen (stays? )?(on|off|dim)/i;

async function startTakesLock(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { init: spyWakeLock });
  const label = 'phone Start';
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
    ctx.note({ step: 'start', count: w.count, locks: w.locks });
  } finally {
    await context.close();
  }
}

export default async function wakelockGroup(ctx) {
  const notes = [];
  const c = { ...ctx, note: (n) => notes.push(n) };
  await startTakesLock(c);
  if (process.env.WAKE_NOTES) console.log(JSON.stringify({ notes }));
}
