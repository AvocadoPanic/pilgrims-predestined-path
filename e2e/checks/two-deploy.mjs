// Two-deploy update check on two local production builds (docs/PWA.md "Two-deploy update check", steps 1 to 5 and 8;
// D-18 through a real reload). Run it with its own builds and server:
//
//   node e2e/run.mjs two-deploy --no-build
//
// Build A has GITHUB_SHA forty 'a' characters, build B forty 'b' characters, so A's setup footer shows v aaaaaaa. One
// 127.0.0.1 origin serves A, then B, as a deploy does. Two tabs share one browser context with service workers allowed:
//   page 1: a 2-pilgrim game in progress on A (deck 2223FC, so it can be played to the end quickly)
//   page 2: the setup screen of A with ?seed=226K78
// After the switch to B, page 2 asks its registration for an update and must show UPDATE.waiting; page 1 must not
// reload. Page 2 then picks the KJV (the default is the NET), 3 pilgrims, Quiz mode and Large text and presses Start: it reloads once onto B's main script
// and, with no further tap, is in play with three pilgrims, Large text on and data-translation kjv (its first question card with a verse shows the stored KJV words); its first three cards are the mirror
// driver's for 226K78 (3 pilgrims, Quiz mode), and its first question card opens in the quiz pick state. Page 1 is
// then played to the end with no reload, Play Again shows the update line, and Start loads B with two pilgrims.
// A second Start-with-update run (page 2 on A again, Quiz mode turned off, 2 pilgrims) must begin on B with Quiz mode
// off: its first question card is a plain card, not a quiz card. Then B is opened with the Graphics choice auto and a
// service worker: its lazy three.js chunk loads (data-tier high or low on hardware GL, classic on SwiftShader) and,
// on a second load, every woff2 and the chunk are answered by the service worker's precache (fromServiceWorker).
// Last, the live script's layout checks (step h of live-update.mjs) run on B in fresh contexts, so the code that
// runs on the live site after the push has passed here first.
// Prints one JSON line {"twoDeploy":{...}} with the timings.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildSite, serveSwitchable, openPage, dismissHandoff, setQuizMode, startGame } from '../lib/harness.mjs';
import { mirror, findScenario } from '../seeds.mjs';
import { SETUP, PLAY, END, UPDATE, QUESTION_UI, QUIZ_UI, cardLabel } from '../../src/content/copy.js';
import { CITES, POOL, QUESTIONS } from '../../src/content/questions.js';
import { verseText } from '../../src/content/translations.js';
import { walk } from './contrast.mjs';

export const SEED = '226K78';
const SHA_A = 'a'.repeat(40);
const SHA_B = 'b'.repeat(40);
const HINT_MS = 60000;
// The label of the Phase 5 button that passed the turn (build A on the live site still has it).
const OLD_NEXT_LABEL = 'Next Pilgrim \u2192';

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const secs = (ms) => Math.round(ms / 100) / 10;

// Page errors and console errors of one page.
export function collectErrors(page, label, errors) {
  page.on('pageerror', (e) => errors.push(`${label} pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`${label} console: ${m.text()}`);
  });
}

// Full page loads from now on (a reload counts one; history changes do not).
export function countLoads(page) {
  const c = { n: 0 };
  page.on('load', () => {
    c.n += 1;
  });
  return c;
}

// Waits until a service worker controls the page. A first visit installs the worker but is not controlled by it
// (no clients.claim, standing rule 4), so the page is reloaded once after the worker is ready.
export async function waitForWorker(page, timeout = 60000) {
  const ready = () =>
    page.evaluate(
      (ms) => Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((done) => setTimeout(() => done(false), ms))]),
      timeout,
    );
  if (!(await ready())) throw new Error('no service worker became ready');
  if (!(await page.evaluate(() => navigator.serviceWorker.controller !== null))) {
    await page.reload({ waitUntil: 'load' });
    await ready();
  }
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout });
}

// The page's main script as an absolute URL.
export const mainScript = (page) => page.evaluate(() => {
  const s = document.querySelector('script[type="module"][src]');
  return s ? s.src : null;
});

// The main script named by an index.html, as an absolute URL.
export function scriptInIndex(html, baseUrl) {
  const m = /<script\b[^>]*type="module"[^>]*\ssrc="([^"]+)"/.exec(html);
  return m ? new URL(m[1], baseUrl).href : null;
}

export const hintShown = (page) =>
  page.evaluate((text) => {
    const p = document.querySelector('[data-setup-update]');
    if (p) return p.textContent === text;
    return document.body.innerText.includes(text);
  }, UPDATE.waiting);

// Asks the registration to check for a new worker every 5 seconds until the setup screen shows UPDATE.waiting.
// Returns the milliseconds it took, or null after ms.
export async function askForUpdate(page, ms) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => (r ? r.update() : null)).catch(() => null));
    const until = Math.min(Date.now() + 5000, t0 + ms);
    while (Date.now() < until) {
      if (await hintShown(page)) return Date.now() - t0;
      await page.waitForTimeout(250);
    }
  }
  return (await hintShown(page)) ? Date.now() - t0 : null;
}

// The footer's build id, 'v' and 7 characters, or null.
export const footerSha = (page) =>
  page.evaluate(() => {
    const m = /\bv ([0-9a-z]{7}) \u00b7/.exec(document.body.innerText);
    return m ? m[1] : null;
  });

// The visible button that passes the turn: PLAY.passTo on this build, or the Phase 5 label on the live build A.
async function passButton(page) {
  const prefix = PLAY.passTo('');
  const buttons = page.locator('button:visible');
  const n = await buttons.count();
  for (let i = 0; i < n; i++) {
    const b = buttons.nth(i);
    const t = (await b.innerText()).trim();
    if (t.startsWith(prefix) || t === OLD_NEXT_LABEL) return b;
  }
  return null;
}

// One tap that moves a game on, on any build and without a mirror: Pass on a quiz card waiting for its pick, else
// Continue on an open card, else the deck, else the button that passes the turn. Returns 'answer', 'continue', 'draw',
// 'pass' or null when nothing could be tapped.
export async function anyTap(page) {
  const passQuiz = page.locator('dialog[open]').getByRole('button', { name: QUIZ_UI.pass });
  if ((await passQuiz.count()) > 0) {
    // Quiz mode is on by default from 06.1: a quiz card waits for a pick before Continue shows. Pass costs nothing.
    await passQuiz.first().click();
    return 'answer';
  }
  const cont = page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.continue });
  if ((await cont.count()) > 0) {
    await cont.first().click();
    await dismissHandoff(page);
    return 'continue';
  }
  if ((await page.locator('#draw-card').count()) > 0) {
    await page.locator('#draw-card').click();
    return 'draw';
  }
  const pass = await passButton(page);
  if (pass === null) return null;
  await pass.click();
  await dismissHandoff(page);
  return 'pass';
}

// Taps until the game has seen n draws (a pass or Continue in between as needed). Returns the taps made.
export async function drawTimes(page, n) {
  const taps = [];
  let draws = 0;
  for (let i = 0; i < n * 6 && draws < n; i++) {
    const t = await anyTap(page);
    if (t === null) break;
    taps.push(t);
    if (t === 'draw') {
      draws += 1;
      await page.waitForSelector('#draw-card', { state: 'detached', timeout: 5000 }).catch(() => {});
    }
    await settle(page);
  }
  return { draws, taps };
}

// One tap mirrored in the reducer (a quiz card is answered Pass first). Returns the label of the drawn card for a draw
// (null when no card face showed).
export async function tapMirror(page, mm) {
  const s = mm.state;
  let drawn;
  if (s.ts === 'draw') {
    await page.locator('#draw-card').click();
    mm.draw();
    drawn = null;
  } else if (s.ts === 'question') {
    const card = page.locator('dialog[data-shell][open]');
    if (s.question && s.question.quiz === true && s.question.result === null) {
      // A quiz card waits for its pick (Quiz mode is on by default from 06.1); Pass and show the answer costs nothing.
      await card.getByRole('button', { name: QUIZ_UI.pass }).click();
      mm.answer('pass');
    }
    await card.getByRole('button', { name: QUESTION_UI.continue }).click();
    mm.cont();
  } else {
    const b = await passButton(page);
    if (b === null) throw new Error('no pass button is visible');
    await b.click();
    mm.pass();
  }
  const now = mm.state;
  if (now.phase === 'end') {
    await page.waitForSelector('[data-screen="end"]', { timeout: 10000 });
  } else if (now.ts === 'question') {
    await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 10000 });
  } else if (now.ts === 'draw') {
    await page.waitForSelector('#draw-card, dialog[data-handoff][open]', { state: 'attached', timeout: 10000 });
    await dismissHandoff(page);
    await page.waitForSelector('#draw-card', { state: 'attached', timeout: 10000 });
  } else {
    await page.waitForSelector('#draw-card', { state: 'detached', timeout: 10000 });
  }
  if (s.ts === 'draw') {
    const face = page.locator('[data-drawn]');
    if ((await face.count()) > 0) drawn = (await face.first().innerText()).replace(/\s+/g, ' ').trim();
  }
  await settle(page);
  return drawn;
}

// Plays a mirrored game until n cards are drawn; returns the page's card faces and the reducer's labels.
export async function firstCards(page, mm, n) {
  const seen = [];
  const want = [];
  for (let i = 0; i < n * 6 && want.length < n && mm.state.phase === 'play'; i++) {
    const before = mm.state.ts;
    const face = await tapMirror(page, mm);
    if (before === 'draw') {
      want.push(cardLabel(mm.state.card));
      seen.push(face);
    }
  }
  const match = want.length === n && want.every((w, i) => typeof seen[i] === 'string' && seen[i].startsWith(w));
  return { seen, want, match };
}

// The scripture reference of the verse block the mirror's open question card carries, or null when it has none.
function verseOf(mm) {
  const q = mm.state.question;
  if (!q) return null;
  const card = q.kind === 'pool' ? POOL[q.pid] : QUESTIONS[q.at];
  const rec = card && card.deeper && CITES[card.deeper.verse];
  return rec && rec.src === 'bsb' ? rec.loc : null;
}

const pilgrimCount = (page) => page.locator(`ul[aria-label="${PLAY.pilgrims}"] > li`).count();
const rootAttr = (page, name) => page.evaluate((n) => {
  const r = document.querySelector('[data-screen]');
  return r ? r.getAttribute(n) : null;
}, name);

// A second Start-with-update run on A and B: Quiz mode is turned off on the setup screen, so B begins with it off and
// the first question card is a plain card (data-card-state "first"). Fresh context, so its worker and storage are new.
async function quizOffRun(ctx, site, server, dirA, dirB, scriptB, report, check) {
  const res = { hint: false, loads: null, script: null, pilgrims: null, firstQuestion: null };
  report.quizOff = res;
  server.switchTo(dirA);
  const { page, context } = await openPage(site, 'laptop', { serviceWorkers: 'allow', seed: SEED });
  try {
    collectErrors(page, 'quizOff', report.errors);
    await waitForWorker(page);
    const loads = countLoads(page);
    check('quiz-off run: the page holds the setup screen of build A', (await footerSha(page)) === report.a7, `footer ${await footerSha(page)}`);
    server.switchTo(dirB);
    const hintMs = await askForUpdate(page, HINT_MS);
    res.hint = hintMs !== null;
    check(`quiz-off run: setup shows "${UPDATE.waiting}" within ${HINT_MS / 1000} s`, hintMs !== null, `after ${hintMs === null ? null : secs(hintMs)} s`);
    await page.getByRole('button', { name: '2', exact: true }).click();
    await setQuizMode(page, false);
    const off = (await page.getByRole('switch', { name: /quiz mode/i }).getAttribute('aria-checked')) === 'false';
    check('quiz-off run: Quiz mode is off before Start', off);
    await page.getByRole('button', { name: SETUP.start }).click();
    const until = Date.now() + 30000;
    while (loads.n === 0 && Date.now() < until) await page.waitForTimeout(100);
    const inPlay = await page.waitForSelector('[data-screen="play"]', { timeout: 30000 }).then(() => true, () => false);
    await page.waitForTimeout(1500);
    const script = await mainScript(page);
    res.loads = loads.n;
    res.script = script === scriptB ? 'B' : 'other';
    res.pilgrims = await pilgrimCount(page);
    check('quiz-off run: Start reloads once onto B with two pilgrims', loads.n === 1 && inPlay && script === scriptB && res.pilgrims === 2, JSON.stringify(res));
    await dismissHandoff(page);
    await page.waitForSelector('#draw-card', { state: 'attached', timeout: 10000 });
    const mm = mirror({ code: SEED, numP: 2, quiz: false });
    for (let i = 0; i < 400 && mm.state.phase === 'play' && mm.state.ts !== 'question'; i++) await tapMirror(page, mm);
    const q = mm.state.question;
    const state = await page.locator('dialog[data-shell][open]').getAttribute('data-card-state', { timeout: 5000 }).catch(() => null);
    res.firstQuestion = { at: q ? q.at : null, quiz: q ? q.quiz : null, state };
    check('quiz-off run: B\'s first question card is a plain card (Quiz mode stayed off)', mm.state.ts === 'question' && q.quiz === false && state === 'first', JSON.stringify(res.firstQuestion));
  } finally {
    await context.close().catch(() => {});
  }
}

// The 3D road on one site with the Graphics choice auto: the board's lazy chunk loads and the root says which tier this
// machine got (high or low on a hardware GL, classic on SwiftShader, which the probe refuses); no request leaves the
// site's origin. With serviceWorkers 'allow' (the local build) it also reloads once under the worker and requires every
// woff2 file and the board chunk to be answered from the worker's precache (response.fromServiceWorker). Returns the
// record that goes in the JSON line; every check is also reported through check.
export async function boardOnSite(ctx, site, check, { query = '', serviceWorkers = 'block', label = 'board' } = {}) {
  const swMode = serviceWorkers === 'allow';
  const rec = { tier: null, requests: 0, foreign: [], woff2: 0, woff2FromWorker: 0, chunks: 0, chunksFromWorker: 0 };
  const own = new URL(site.baseUrl).origin;
  const resps = [];
  const errors = [];
  const { page, context } = await openPage(site, 'laptop', {
    query,
    serviceWorkers,
    graphics: 'auto',
    beforeGoto: async (p) => {
      p.on('request', (r) => {
        rec.requests += 1;
        const u = r.url();
        if (/^https?:/.test(u) && new URL(u).origin !== own) rec.foreign.push(u);
      });
      p.on('response', (r) => resps.push({ url: r.url(), sw: r.fromServiceWorker() }));
    },
  });
  collectErrors(page, label, errors);
  const wanted = ctx.args && ctx.args.gl === 'swiftshader' ? ['classic'] : ['high', 'low'];
  try {
    if (swMode) {
      await waitForWorker(page);
      resps.length = 0;
      await page.reload({ waitUntil: 'load' });
    }
    await page.waitForSelector('[data-screen="setup"]', { timeout: 15000 });
    await startGame(page, { pilgrims: 2, quiz: false });
    const got = await page
      .waitForFunction((tiers) => {
        const r = document.querySelector('[data-screen]');
        const v = r ? r.getAttribute('data-tier') : null;
        return v && tiers.includes(v) ? v : false;
      }, wanted, { timeout: 20000 })
      .then((h) => h.jsonValue(), () => null);
    rec.tier = got !== null ? got : await rootAttr(page, 'data-tier');
    await page.waitForTimeout(1500);
    check(`${label}: with Graphics auto the root says data-tier ${wanted.join(' or ')} on ${wanted[0] === 'classic' ? 'software' : 'hardware'} GL`, got !== null, `data-tier ${rec.tier}`);
    const main = await mainScript(page);
    const woffs = resps.filter((r) => /\.woff2(\?|$)/.test(r.url));
    const chunks = resps.filter((r) => /\.js(\?|$)/.test(r.url) && r.url !== main);
    rec.woff2 = woffs.length;
    rec.woff2FromWorker = woffs.filter((r) => r.sw).length;
    rec.chunks = chunks.length;
    rec.chunksFromWorker = chunks.filter((r) => r.sw).length;
    if (rec.tier === 'high' || rec.tier === 'low') {
      check(`${label}: the board's lazy chunk loaded`, rec.chunks >= 1, `${rec.chunks} script file(s) besides the main script`);
    }
    if (swMode) {
      check(`${label}: every woff2 file on the second load came from the service worker`, rec.woff2 >= 1 && rec.woff2FromWorker === rec.woff2, `${rec.woff2FromWorker} of ${rec.woff2} fromServiceWorker`);
      // The favicon is asked for through the page, so the answer is seen and its source is known.
      const fav = await page.evaluate(() => fetch(new URL('favicon.svg', document.baseURI).href).then((r) => r.ok, () => false));
      const favResp = resps.filter((r) => /\/favicon\.svg(\?|$)/.test(r.url));
      rec.faviconFromWorker = favResp.length > 0 && favResp.every((r) => r.sw);
      check(`${label}: favicon.svg on the second load came from the service worker`, fav === true && rec.faviconFromWorker, `fetch ok ${fav}, ${favResp.filter((r) => r.sw).length} of ${favResp.length} fromServiceWorker`);
      if (rec.tier === 'high' || rec.tier === 'low') {
        check(`${label}: the board chunk on the second load came from the service worker`, rec.chunksFromWorker === rec.chunks, `${rec.chunksFromWorker} of ${rec.chunks} fromServiceWorker`);
      }
    }
    check(`${label}: no request left the site's origin`, rec.foreign.length === 0 && rec.requests > 0, `${rec.requests} request(s), foreign ${JSON.stringify(rec.foreign)}`);
    check(`${label}: no page errors`, errors.length === 0, errors.join(' | '));
  } catch (e) {
    check(`${label}: the board check ran to the end`, false, String(e && e.message ? e.message.split('\n')[0] : e));
  } finally {
    await context.close().catch(() => {});
  }
  return rec;
}

// Runs in the page before its own scripts: counts wake-lock requests on window.__wake.
function spyWakeLock() {
  window.__wake = { count: 0 };
  const wl = navigator.wakeLock;
  if (!wl || typeof wl.request !== 'function') return;
  const real = wl.request.bind(wl);
  wl.request = (type) => {
    window.__wake.count += 1;
    return real(type);
  };
}

// The new layout on one site (live-update step h; rehearsed on build B by this group). Fresh contexts, workers
// blocked, so the page comes from the network. query is appended to the address (a cache-buster on the live site).
// Returns { phone, projector }, each { ok, checks, failed }; every check is also reported through ctx.check.
export async function layoutChecks(ctx, site, { query = '' } = {}) {
  const out = {};
  for (const preset of ['phone', 'projector']) {
    const res = { ok: true, checks: 0, failed: [] };
    const label = `${preset} layout`;
    const check = (name, ok, detail) => {
      res.checks += 1;
      if (ok !== true) {
        res.ok = false;
        res.failed.push({ name, detail: detail === undefined ? '' : String(detail) });
      }
      ctx.check(`${label}: ${name}`, ok, detail);
    };
    const errors = [];
    const { page, context } = await openPage(site, preset, { query, init: spyWakeLock });
    collectErrors(page, preset, errors);
    try {
      await page.waitForSelector('[data-screen="setup"]', { timeout: 15000 });
      const layout = await rootAttr(page, 'data-layout');
      check(`the root reports data-layout ${preset === 'phone' ? 'phone' : 'wide'} (the Phase 6 build)`, layout === (preset === 'phone' ? 'phone' : 'wide'), `data-layout ${layout}`);
      const sw = page.getByRole('switch', { name: /large text/i });
      await sw.click();
      const on = await page.waitForSelector('[data-screen][data-large-text="on"]', { timeout: 5000 }).then(() => true, () => false);
      await sw.click();
      const off = await page.waitForSelector('[data-screen][data-large-text="off"]', { timeout: 5000 }).then(() => true, () => false);
      check('the Large text switch turns data-large-text on, then off again', on && off, `on ${on}, off ${off}`);
      await page.getByRole('button', { name: '2', exact: true }).click();
      await page.getByRole('button', { name: SETUP.start }).click();
      await page.waitForSelector('#draw-card', { state: 'attached', timeout: 15000 });
      if (preset === 'phone') {
        const handoff = await page.waitForSelector('dialog[data-handoff][open]', { timeout: 5000 }).then(() => true, () => false);
        check('the pass-the-device screen opens after Start', handoff);
        await dismissHandoff(page);
      } else {
        await settle(page);
        await page.waitForTimeout(500);
        const n = await page.locator('dialog[data-handoff]').count();
        check('no pass-the-device screen exists after Start', n === 0, `${n} handoff dialog(s)`);
      }
      await settle(page);
      const wake = await page.waitForFunction(() => window.__wake && window.__wake.count >= 1, null, { timeout: 3000 }).then(() => true, () => false);
      check('a screen wake lock was requested after Start', wake, await page.evaluate(() => (window.__wake ? window.__wake.count : 'no spy')));
      const sound = await rootAttr(page, 'data-sound');
      const soundButton = await page.locator('#sound-button').count();
      check('sound is on and the Sound button is there', sound === 'on' && soundButton === 1, `data-sound ${sound}, ${soundButton} #sound-button`);
      const m = await page.evaluate((pilgrims) => {
        const root = document.querySelector('[data-screen]');
        const box = (el) => (el ? el.getBoundingClientRect().top : null);
        const panel = root ? root.querySelector('aside') : null;
        return {
          page: { scrollY: window.scrollY, scrollHeight: document.documentElement.scrollHeight, innerHeight: window.innerHeight, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth },
          root: root ? { scrollTop: root.scrollTop, scrollHeight: root.scrollHeight, clientHeight: root.clientHeight, scrollWidth: root.scrollWidth, clientWidth: root.clientWidth } : null,
          panel: panel !== null,
          tops: {
            standings: box(document.querySelector(`ul[aria-label="${pilgrims}"]`)),
            message: box(root ? root.querySelector('p[aria-live="polite"]') : null),
            deck: box(document.querySelector('#draw-card')),
            journal: box(document.querySelector('[data-journal]')),
          },
        };
      }, PLAY.pilgrims);
      const p = m.page;
      check('the page does not scroll', p.scrollY === 0 && p.scrollHeight <= p.innerHeight && p.scrollWidth <= p.innerWidth, JSON.stringify(p));
      const r = m.root;
      check('the root does not scroll', r !== null && r.scrollTop === 0 && r.scrollHeight <= r.clientHeight && r.scrollWidth <= r.clientWidth, JSON.stringify(r));
      if (preset === 'projector') {
        const order = ['standings', 'message', 'deck', 'journal'];
        const tops = order.map((k) => m.tops[k]);
        const ordered = m.panel && tops.every((v) => v !== null) && tops.every((v, i) => i === 0 || v > tops[i - 1]);
        check('the side panel reads standings, message, deck, journal from the top', ordered, order.map((k, i) => `${k} ${tops[i]}`).join(', '));
      }
      const tally = { screens: 0, elements: 0, failures: [], lows: [] };
      await walk({ check }, page, `${preset} play`, tally);
      check('no page errors', errors.length === 0, errors.join(' | '));
    } catch (e) {
      check('the layout checks ran to the end', false, String(e && e.message ? e.message.split('\n')[0] : e));
    } finally {
      await context.close().catch(() => {});
    }
    out[preset] = res;
  }
  return out;
}

export default async function twoDeploy(ctx) {
  const short = findScenario('shortGame');
  if (!short) throw new Error('the shortGame scenario was not found');
  const report = { ok: false, a7: SHA_A.slice(0, 7), b7: SHA_B.slice(0, 7), buildSec: null, hintAfterSec: null, startToPlaySec: null, page1: {}, page2: {}, quizOff: null, board: null, layout: null, errors: [] };
  const fail = [];
  const check = (name, ok, detail) => {
    if (ok !== true) fail.push(name);
    ctx.check(name, ok, detail);
  };

  const t0 = Date.now();
  const dirA = buildSite({ sha: SHA_A });
  const dirB = buildSite({ sha: SHA_B });
  report.buildSec = secs(Date.now() - t0);
  const server = await serveSwitchable(dirA);
  const site = { ...ctx, baseUrl: server.baseUrl };
  const scriptA = scriptInIndex(readFileSync(join(dirA, 'index.html'), 'utf8'), server.baseUrl);
  const scriptB = scriptInIndex(readFileSync(join(dirB, 'index.html'), 'utf8'), server.baseUrl);
  check('builds A and B name different main scripts', scriptA !== null && scriptB !== null && scriptA !== scriptB, `${scriptA} / ${scriptB}`);

  let context = null;
  try {
    // Page 1: a game in progress on A.
    const p1 = await openPage(site, 'laptop', { serviceWorkers: 'allow', seed: short.code, translation: 'default' });
    context = p1.context;
    const page1 = p1.page;
    collectErrors(page1, 'page1', report.errors);
    await waitForWorker(page1);
    const loads1 = countLoads(page1);
    check('page 1 runs build A', (await mainScript(page1)) === scriptA, await mainScript(page1));
    await page1.getByRole('button', { name: String(short.numP), exact: true }).click();
    await setQuizMode(page1, false);
    await page1.getByRole('button', { name: SETUP.start }).click();
    await page1.waitForSelector('#draw-card', { state: 'attached', timeout: 10000 });
    await dismissHandoff(page1);
    const mm1 = mirror({ code: short.code, numP: short.numP });
    let draws1 = 0;
    for (let i = 0; i < 12 && draws1 < 2; i++) {
      if (mm1.state.ts === 'draw') draws1 += 1;
      await tapMirror(page1, mm1);
    }
    check('page 1 is in a game after two draws', draws1 === 2 && (await rootAttr(page1, 'data-screen')) === 'play', `${draws1} draws`);

    // Page 2: setup on A with the seed.
    const page2 = await context.newPage();
    collectErrors(page2, 'page2', report.errors);
    await page2.goto(`${server.baseUrl}?seed=${SEED}`, { waitUntil: 'load' });
    await waitForWorker(page2);
    const loads2 = countLoads(page2);
    const foot = await footerSha(page2);
    check('page 2 shows build A in the setup footer (v aaaaaaa)', foot === report.a7, `footer ${foot}`);
    check(`page 2 shows ${SETUP.replaying(SEED)}`, await page2.evaluate((t) => document.body.innerText.includes(t), SETUP.replaying(SEED)));
    check('page 2 shows no update line before B is served', !(await hintShown(page2)));

    // Deploy B and ask for the update.
    server.switchTo(dirB);
    const hintMs = await askForUpdate(page2, HINT_MS);
    report.hintAfterSec = hintMs === null ? null : secs(hintMs);
    check(`page 2 shows "${UPDATE.waiting}" within ${HINT_MS / 1000} s`, hintMs !== null, `after ${report.hintAfterSec} s`);
    check('page 1 has not reloaded and is still in its game', loads1.n === 0 && (await rootAttr(page1, 'data-screen')) === 'play', `${loads1.n} load(s)`);

    // Page 2: 3 pilgrims, Quiz mode left at its default (on), Large text, Start.
    await page2.getByRole('button', { name: '3', exact: true }).click();
    const quizDefault = (await page2.getByRole('switch', { name: /quiz mode/i }).getAttribute('aria-checked')) === 'true';
    check('page 2 shows Quiz mode on by default (D-14), left untouched', quizDefault);
    const kjvBefore = await page2.evaluate(() => document.querySelector('[data-translation-option="net"]')?.getAttribute('aria-pressed') === 'true');
    check('page 2 shows the NET pressed on A (no stored choice)', kjvBefore);
    await page2.locator('[data-translation-option="kjv"]').click();
    const kjvPicked = await page2.evaluate(() => document.querySelector('[data-translation-option="kjv"]')?.getAttribute('aria-pressed') === 'true' && localStorage.getItem('ppp:translation') === 'kjv');
    check('page 2 has the KJV picked and stored on A before Start', kjvPicked);
    await page2.getByRole('switch', { name: /large text/i }).click();
    const set = await page2.waitForSelector('[data-screen="setup"][data-large-text="on"]', { timeout: 5000 }).then(() => true, () => false);
    check('page 2 has Large text on before Start', set);
    const tStart = Date.now();
    await page2.getByRole('button', { name: SETUP.start }).click();
    const reloadDeadline = Date.now() + 30000;
    while (loads2.n === 0 && Date.now() < reloadDeadline) await page2.waitForTimeout(100);
    const inPlay = await page2.waitForSelector('[data-screen="play"]', { timeout: 30000 }).then(() => true, () => false);
    report.startToPlaySec = secs(Date.now() - tStart);
    check('page 2 reloads after Start and is in play with no further tap', loads2.n >= 1 && inPlay, `${loads2.n} load(s), in play ${inPlay}`);
    await page2.waitForTimeout(1500);
    const script2 = await mainScript(page2);
    const count2 = await pilgrimCount(page2);
    const large2 = await rootAttr(page2, 'data-large-text');
    report.page2 = { hint: hintMs !== null, loads: loads2.n, script: script2 === scriptB ? 'B' : script2 === scriptA ? 'A' : script2, pilgrims: count2, largeText: large2 };
    check('page 2 reloaded exactly once', loads2.n === 1, `${loads2.n} load(s)`);
    check("page 2 now runs B's main script", script2 === scriptB, script2);
    check('page 2 began with three pilgrims', count2 === 3, `${count2} pilgrim(s)`);
    check('page 2 has data-large-text="on" after the reload', large2 === 'on', `data-large-text ${large2}`);
    const bible2 = await rootAttr(page2, 'data-translation');
    report.page2.translation = bible2;
    check('page 2 has data-translation="kjv" after the reload (the pick on A is the start on B)', bible2 === 'kjv', `data-translation ${bible2}`);
    await dismissHandoff(page2);
    await page2.waitForSelector('#draw-card', { state: 'attached', timeout: 10000 });
    const mm2 = mirror({ code: SEED, numP: 3, quiz: true });
    const cards = await firstCards(page2, mm2, 3);
    report.page2.firstCards = cards.seen;
    check(`page 2's first three cards are the mirror's for ${SEED}, 3 pilgrims, Quiz mode`, cards.match, `page ${JSON.stringify(cards.seen)}, mirror ${JSON.stringify(cards.want)}`);
    for (let i = 0; i < 60 && mm2.state.phase === 'play' && mm2.state.ts !== 'question'; i++) await tapMirror(page2, mm2);
    const q = mm2.state.question;
    const cardState = await page2.locator('dialog[data-shell][open]').getAttribute('data-card-state', { timeout: 5000 }).catch(() => null);
    report.page2.firstQuestion = { at: q ? q.at : null, quiz: q ? q.quiz : null, state: cardState };
    check('page 2: the first question card opens in the quiz pick state', mm2.state.ts === 'question' && q.quiz === true && cardState === 'pick', JSON.stringify(report.page2.firstQuestion));

    // The first question card with a verse speaks the KJV words (D-09, D-21): play on to it, answer Pass, open Go deeper.
    for (let i = 0; i < 400 && mm2.state.phase === 'play' && !(mm2.state.ts === 'question' && verseOf(mm2) !== null); i++) await tapMirror(page2, mm2);
    const loc2 = mm2.state.ts === 'question' ? verseOf(mm2) : null;
    check('page 2 reaches a question card with a scripture verse block', loc2 !== null, String(loc2));
    if (loc2 !== null) {
      const card2 = page2.locator('dialog[data-shell][open]');
      const pass2 = card2.getByRole('button', { name: QUIZ_UI.pass });
      if ((await pass2.count()) > 0) await pass2.first().click();
      await card2.getByRole('button', { name: QUESTION_UI.goDeeper }).click();
      await page2.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
      await settle(page2);
      const read = await page2.evaluate(() => {
        const block = document.querySelector('dialog[open] [data-verse-translation]');
        return block ? { translation: block.getAttribute('data-verse-translation'), words: block.querySelector('p')?.textContent ?? null } : null;
      });
      report.page2.verse = { loc: loc2, translation: read ? read.translation : null };
      check(`page 2: the verse card for ${loc2} shows the KJV words stored for it`, read !== null && read.translation === 'kjv' && read.words === verseText('kjv', loc2) && read.words.length > 0, JSON.stringify(read));
    }

    // Page 1: never reloaded; finish its game, Play Again shows the update line, Start loads B.
    check('page 1 has still not reloaded', loads1.n === 0, `${loads1.n} load(s)`);
    for (let i = 0; i < 3000 && mm1.state.phase === 'play'; i++) await tapMirror(page1, mm1);
    const ended = (await rootAttr(page1, 'data-screen')) === 'end';
    const loadsInGame = loads1.n;
    check('page 1 played its game to the end with no reload', ended && loadsInGame === 0, `end ${ended}, ${loadsInGame} load(s)`);
    await page1.getByRole('button', { name: END.playAgain }).click();
    await page1.waitForSelector('[data-screen="setup"]', { timeout: 10000 });
    await settle(page1);
    const hint1 = await hintShown(page1);
    check(`page 1: after Play Again the setup screen shows "${UPDATE.waiting}"`, hint1);
    await page1.getByRole('button', { name: '2', exact: true }).click();
    await page1.getByRole('button', { name: SETUP.start }).click();
    const d1 = Date.now() + 30000;
    while (loads1.n === 0 && Date.now() < d1) await page1.waitForTimeout(100);
    const inPlay1 = await page1.waitForSelector('[data-screen="play"]', { timeout: 30000 }).then(() => true, () => false);
    await page1.waitForTimeout(1000);
    const script1 = await mainScript(page1);
    const count1 = await pilgrimCount(page1);
    report.page1 = { draws: draws1, loadsInGame, ended, hintAfterPlayAgain: hint1, loadsOnStart: loads1.n, script: script1 === scriptB ? 'B' : script1 === scriptA ? 'A' : script1, pilgrims: count1 };
    check("page 1: Start reloads once onto B's main script with two pilgrims", loads1.n === 1 && inPlay1 && script1 === scriptB && count1 === 2, JSON.stringify(report.page1));
    check('pages 1 and 2: no page errors', report.errors.length === 0, report.errors.join(' | '));
  } finally {
    if (context) await context.close().catch(() => {});
  }

  // The Quiz-off Start-with-update run, then the 3D road and the service worker's precache on B.
  await quizOffRun(ctx, site, server, dirA, dirB, scriptB, report, check);
  report.board = await boardOnSite(ctx, site, check, { serviceWorkers: 'allow', label: 'B board' });

  // Step h of the live script, on B.
  report.layout = await layoutChecks(ctx, site);
  if (!report.layout.phone.ok || !report.layout.projector.ok) fail.push('layout');
  await server.close();
  report.ok = fail.length === 0;
  console.log(JSON.stringify({ twoDeploy: report }));
}
