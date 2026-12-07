// Live update check around the one release push (D-25; docs/PWA.md "Two-deploy update check" on the real host).
//
//   node e2e/run.mjs live-update --no-build           dry run: holds the live build and stops at A-READY
//   node e2e/run.mjs live-update --no-build --push    holds the live build, pushes once, checks the update on the host
//
// a. Reads build A's SHA from the live setup footer (never assumed equal to origin/main: docs-only pushes do not
//    deploy) and requires it to be an ancestor of origin/main, with local main ahead of origin/main.
// b. Holds A: page 1 starts a 2-pilgrim game and draws twice, page 2 waits on setup (both in one browser context, one
//    worker), page 3 waits on setup with ?seed=226K78 and 2 pilgrims chosen in its own context (its own worker, so
//    page 2's Start does not reload it and it meets the update offer itself). Each page waits until a worker controls
//    it. Prints A-READY only when every check so far passed.
// c. Only with --push: runs `git push origin main` once, as a child process, and records its output. Without --push
//    the run ends here with a passing dry-run line and nothing is pushed.
// d. Polls the live index.html with a cache-buster every 15 s for up to 9 minutes until it names a different main
//    script than A's; prints B-LIVE with the seconds waited.
// e. Page 2 asks its registration for an update (up to 2 minutes for the offer), picks 3 pilgrims and presses Start:
//    one reload, onto a root with data-layout (the Phase 6 marker) and B's main script.
// f. Page 1 has not loaded again since step b and its game still answers a draw.
// g. Page 3 asks for the update, presses Start on the offer and begins on B with two pilgrims; its first three cards
//    are the mirror driver's for 226K78.
// h. Fresh phone and 1080p contexts on the live URL pass layoutChecks (two-deploy.mjs): no page scroll, the handoff on
//    the phone and none at 1080p, the side panel order, the Large text switch, a wake-lock request, sound controls and
//    the contrast walker on the play screen.
// Prints one JSON line { ok, a7, b7, pushed, bLiveAfterSec, page1, page2, page3, phone, projector, errors } and fails
// the group unless every check passed. If anything fails before step c, nothing is pushed.
import { execFileSync, spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage, dismissHandoff } from '../lib/harness.mjs';
import { mirror } from '../seeds.mjs';
import { SETUP, PLAY } from '../../src/content/copy.js';
import {
  SEED,
  collectErrors,
  countLoads,
  waitForWorker,
  mainScript,
  scriptInIndex,
  askForUpdate,
  footerSha,
  drawTimes,
  firstCards,
  layoutChecks,
} from './two-deploy.mjs';

export const LIVE = 'https://avocadopanic.github.io/pilgrims-predestined-path/';
const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const POLL_MS = 15000;
const LIVE_WAIT_MS = 9 * 60 * 1000;
const OFFER_MS = 2 * 60 * 1000;

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const isAncestor = (a, b) => spawnSync('git', ['merge-base', '--is-ancestor', a, b], { cwd: ROOT }).status === 0;
const secs = (ms) => Math.round(ms / 100) / 10;
const rootAttr = (page, name) => page.evaluate((n) => {
  const r = document.querySelector('[data-screen]');
  return r ? r.getAttribute(n) : null;
}, name);
const pilgrimCount = (page) => page.evaluate((label) => {
  const ul = document.querySelector(`ul[aria-label="${label}"]`);
  return ul ? ul.children.length : null;
}, PLAY.pilgrims);

async function liveScript() {
  const res = await fetch(`${LIVE}index.html?cb=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return scriptInIndex(await res.text(), LIVE);
}

// Reads A's footer SHA on a fresh page (workers blocked), up to three tries 60 s apart for the Pages HTML cache.
async function readLiveSha(ctx, site) {
  for (let i = 0; i < 3; i++) {
    const { page, context } = await openPage(site, 'laptop', { query: `?cb=${Date.now()}` });
    try {
      await page.waitForSelector('[data-screen="setup"], #root *', { timeout: 15000 }).catch(() => {});
      const sha = await footerSha(page);
      if (sha) return sha;
    } finally {
      await context.close().catch(() => {});
    }
    if (i < 2) await new Promise((ok) => setTimeout(ok, 60000));
  }
  return null;
}

// Waits until a page that pressed Start has loaded again and shows the play screen.
async function reloadedIntoPlay(page, loads) {
  const until = Date.now() + 30000;
  while (loads.n === 0 && Date.now() < until) await page.waitForTimeout(100);
  const inPlay = await page.waitForSelector('[data-screen="play"]', { timeout: 30000 }).then(() => true, () => false);
  await page.waitForTimeout(1000);
  return inPlay;
}

export default async function liveUpdate(ctx) {
  const dryRun = ctx.args.push !== true;
  const report = { ok: false, dryRun, a7: null, b7: null, pushed: false, push: null, bLiveAfterSec: null, page1: {}, page2: {}, page3: {}, phone: null, projector: null, errors: [] };
  const fail = [];
  const check = (name, ok, detail) => {
    if (ok !== true) fail.push(name);
    ctx.check(name, ok, detail);
  };
  const site = { ...ctx, baseUrl: LIVE };
  const contexts = [];
  try {
    // a. Build A on the live site.
    git('fetch', 'origin');
    const main = git('rev-parse', 'main');
    const origin = git('rev-parse', 'origin/main');
    report.b7 = main.slice(0, 7);
    check('local main is ahead of origin/main (there is something to release)', main !== origin && isAncestor(origin, main), `main ${main.slice(0, 7)}, origin/main ${origin.slice(0, 7)}`);
    report.a7 = await readLiveSha(ctx, site);
    check('the live setup footer shows a 7-character SHA (build A)', typeof report.a7 === 'string', `footer ${report.a7}`);
    check("build A's SHA is an ancestor of origin/main", report.a7 !== null && isAncestor(report.a7, 'origin/main'), report.a7);

    // b. Hold A: page 1 mid-game and page 2 on setup in one context; page 3 on setup with the seed in its own context.
    const p1 = await openPage(site, 'laptop', { serviceWorkers: 'allow' });
    contexts.push(p1.context);
    const page1 = p1.page;
    collectErrors(page1, 'page1', report.errors);
    await waitForWorker(page1);
    const loads1 = countLoads(page1);
    const scriptA = await mainScript(page1);
    report.page1.scriptA = scriptA;
    await page1.getByRole('button', { name: '2', exact: true }).click();
    await page1.getByRole('button', { name: SETUP.start }).click();
    await page1.waitForSelector('#draw-card', { state: 'attached', timeout: 15000 });
    await dismissHandoff(page1);
    const d1 = await drawTimes(page1, 2);
    report.page1.drawsOnA = d1.draws;
    check('page 1 holds a game on A after two draws', d1.draws === 2, JSON.stringify(d1.taps));

    const page2 = await p1.context.newPage();
    collectErrors(page2, 'page2', report.errors);
    await page2.goto(LIVE, { waitUntil: 'load' });
    await waitForWorker(page2);
    const loads2 = countLoads(page2);
    const foot2 = await footerSha(page2);
    check('page 2 holds the setup screen of A', foot2 === report.a7 && (await mainScript(page2)) === scriptA, `footer ${foot2}`);

    const p3 = await openPage(site, 'laptop', { serviceWorkers: 'allow', seed: SEED });
    contexts.push(p3.context);
    const page3 = p3.page;
    collectErrors(page3, 'page3', report.errors);
    await waitForWorker(page3);
    const loads3 = countLoads(page3);
    const replaying = await page3.evaluate((t) => document.body.innerText.includes(t), SETUP.replaying(SEED));
    check(`page 3 holds the setup screen of A with ${SETUP.replaying(SEED)}`, replaying && (await footerSha(page3)) === report.a7, `replaying line ${replaying}`);
    await page3.getByRole('button', { name: '2', exact: true }).click();
    check('no page errors while holding A', report.errors.length === 0, report.errors.join(' | '));

    if (fail.length > 0) {
      console.log(`A-HOLD FAILED: ${fail.join('; ')}`);
      return;
    }
    console.log(`A-READY ${report.a7}`);

    // c. The one push, only with --push.
    if (dryRun) {
      ctx.check('dry run: stopped at A-READY without pushing', true);
      return;
    }
    const push = spawnSync('git', ['push', 'origin', 'main'], { cwd: ROOT, encoding: 'utf8' });
    report.push = { status: push.status, stdout: (push.stdout || '').trim(), stderr: (push.stderr || '').trim() };
    report.pushed = push.status === 0;
    console.log(`PUSH exit ${push.status}: ${report.push.stderr || report.push.stdout}`);
    check('git push origin main succeeded', report.pushed, JSON.stringify(report.push));
    if (!report.pushed) return;

    // d. Wait for B on the host.
    const tPush = Date.now();
    let scriptB = null;
    while (Date.now() - tPush < LIVE_WAIT_MS) {
      const s = await liveScript().catch(() => null);
      if (s !== null && s !== scriptA) {
        scriptB = s;
        break;
      }
      await new Promise((ok) => setTimeout(ok, POLL_MS));
    }
    report.bLiveAfterSec = scriptB === null ? null : secs(Date.now() - tPush);
    check('build B went live within 9 minutes', scriptB !== null, `after ${report.bLiveAfterSec} s`);
    if (scriptB === null) return;
    console.log(`B-LIVE after ${report.bLiveAfterSec}s`);

    // e. Page 2: the offer, Start, one reload onto B.
    const offer2 = await askForUpdate(page2, OFFER_MS);
    report.page2.offerAfterSec = offer2 === null ? null : secs(offer2);
    check('page 2 is offered the update on setup', offer2 !== null, `after ${report.page2.offerAfterSec} s`);
    await page2.getByRole('button', { name: '3', exact: true }).click();
    const tStart2 = Date.now();
    await page2.getByRole('button', { name: SETUP.start }).click();
    const inPlay2 = await reloadedIntoPlay(page2, loads2);
    report.page2.startToPlaySec = secs(Date.now() - tStart2);
    report.page2.loads = loads2.n;
    report.page2.layout = await rootAttr(page2, 'data-layout');
    report.page2.onB = (await mainScript(page2)) === scriptB;
    report.page2.pilgrims = await pilgrimCount(page2);
    check('page 2: Start reloads once onto B (data-layout on the root) and begins the game', loads2.n === 1 && inPlay2 && report.page2.layout !== null && report.page2.onB && report.page2.pilgrims === 3, JSON.stringify(report.page2));

    // f. Page 1: never reloaded, and its game still answers a draw.
    report.page1.loads = loads1.n;
    const d1b = await drawTimes(page1, 1);
    report.page1.drawAfterRelease = d1b.draws;
    check('page 1: no reload since A-READY, and its game still answers a draw', loads1.n === 0 && d1b.draws === 1, JSON.stringify(report.page1));

    // g. Page 3: the offer, Start on it, the seeded deck on B.
    const offer3 = await askForUpdate(page3, OFFER_MS);
    report.page3.offerAfterSec = offer3 === null ? null : secs(offer3);
    check('page 3 is offered the update on setup', offer3 !== null, `after ${report.page3.offerAfterSec} s`);
    await page3.getByRole('button', { name: '2', exact: true }).click();
    await page3.getByRole('button', { name: SETUP.start }).click();
    const inPlay3 = await reloadedIntoPlay(page3, loads3);
    report.page3.loads = loads3.n;
    report.page3.layout = await rootAttr(page3, 'data-layout');
    report.page3.onB = (await mainScript(page3)) === scriptB;
    report.page3.pilgrims = await pilgrimCount(page3);
    check('page 3: Start on the offer reloads once onto B with two pilgrims', loads3.n === 1 && inPlay3 && report.page3.layout !== null && report.page3.onB && report.page3.pilgrims === 2, JSON.stringify(report.page3));
    await dismissHandoff(page3);
    await page3.waitForSelector('#draw-card', { state: 'attached', timeout: 10000 });
    const cards = await firstCards(page3, mirror({ code: SEED, numP: 2 }), 3);
    report.page3.firstCards = cards.seen;
    check(`page 3: the first three cards are the mirror's for ${SEED}`, cards.match, `page ${JSON.stringify(cards.seen)}, mirror ${JSON.stringify(cards.want)}`);
    check('no page errors on pages 1 to 3', report.errors.length === 0, report.errors.join(' | '));

    // h. The new layout on the live URL.
    const layout = await layoutChecks(ctx, site, { query: `?cb=${Date.now()}` });
    report.phone = layout.phone;
    report.projector = layout.projector;
    if (!layout.phone.ok || !layout.projector.ok) fail.push('layout');
  } catch (e) {
    check('the live check ran to the end', false, String(e && e.message ? e.message.split('\n')[0] : e));
  } finally {
    for (const c of contexts) await c.close().catch(() => {});
    report.ok = fail.length === 0;
    const { dryRun: dr, push, ...line } = report;
    console.log(JSON.stringify(dr ? { dryRun: true, ...line } : { ...line, push }));
  }
}
