// Live moved check on the old address, https://avocadopanic.github.io/pilgrims-predestined-path/ (Phase 8, plan 08-10, HOST-04,
// D-11 to D-14, D-20, D-21, D-23). The old address changes from the Phase 7 game to the moved notice once, by dispatching
// .github/workflows/moved.yml; this group holds a real old install, dispatches once and proves the result.
//
//   node e2e/run.mjs live-moved --no-build              dry run: guards, holds the old install and stops at OLD-HELD
//   node e2e/run.mjs live-moved --no-build --dispatch   holds the old install, dispatches moved.yml once, checks the old address
//
// Guards, before any page opens (D-21): git fetch origin; the new origin's release.txt (cache-busted) is 40 hex characters and
// an ancestor of origin/main; moved.yml is on origin/main; with --dispatch, gh is logged in. The live old sw.js must still be
// the real Phase 7 worker (it holds the precacheAndRoute call and no unregister call). If it already holds the stub the group
// fails with "already dispatched" and never dispatches again.
//
// a. Hold: the old address with ?seed=226K78 in a context that allows workers; a worker controls the page and the game's own
//    Workbox precache is filled. Two caches are then seeded from the page: ppp:live-moved-seed (ours, the stub must delete it)
//    and other-project:live-moved-keep (stands in for another project's cache on the shared origin, it must survive).
//    Prints OLD-HELD when every check so far passed. Without --dispatch the run ends here with a passing dry-run line.
// b. Only with --dispatch: runs `gh workflow run moved.yml --ref main` once and prints "DISPATCH exit <n>"; finds the
//    workflow_dispatch run created after that moment (gh run list every 10 s for up to 2 minutes) and watches it with gh run
//    view every 15 s (up to 15 minutes); it must conclude success.
// c. Polls the old sw.js with a cache buster every 15 s (up to 15 minutes, Pages caches for up to 10) until it holds the unregister
//    call and ppp: and no longer holds precacheAndRoute; prints "STUB-LIVE after <s>".
// d. The held page asks its registration to update every 10 s (up to 3 minutes) until it is on the new address. It must land on
//    https://pilgrims.519green.net/?seed=226K78, show "Replaying deck 226K78" on the setup screen and, 5 s later, have made
//    exactly one main-frame navigation to the new address (no reload loop).
// e. A probe page on the old origin (OLD + __probe, answered by a blank page) finds no registration and exactly one cache, the
//    other project's.
// f. A fresh visit (workers blocked) to OLD?seed=226K78&a=1#top shows "We moved" and the "Go now" link while still on the old
//    address, then lands on NEW?seed=226K78&a=1#top; OLD + no-such-page?seed=226K78 lands on NEW?seed=226K78.
// g. With scripts off the old address shows "We moved", the "Go now" link to the new address and the settings note.
// Prints MOVED-LIVE when every check passed, then one JSON line { ok, dryRun, dispatched, dispatch, run, stubAfterSec, held,
// fresh, missing, noJs, errors }. If a step after the dispatch fails nothing is dispatched again.
import { execFileSync, spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage } from '../lib/harness.mjs';
import { SETUP } from '../../src/content/copy.js';
import { SEED, collectErrors, waitForWorker } from './two-deploy.mjs';

export const OLD = 'https://avocadopanic.github.io/pilgrims-predestined-path/';
export const NEW = 'https://pilgrims.519green.net/';
const REPO = 'AvocadoPanic/pilgrims-predestined-path';
const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const POLL_MS = 15000;
const RUN_FIND_MS = 2 * 60 * 1000;
const RUN_WAIT_MS = 15 * 60 * 1000;
const STUB_WAIT_MS = 15 * 60 * 1000;
const UPDATE_WAIT_MS = 3 * 60 * 1000;
const SEED_CACHE = 'ppp:live-moved-seed';
const KEPT_CACHE = 'other-project:live-moved-keep';

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const isAncestor = (a, b) => spawnSync('git', ['merge-base', '--is-ancestor', a, b], { cwd: ROOT }).status === 0;
const secs = (ms) => Math.round(ms / 100) / 10;
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const visible = (locator) => locator.first().isVisible().catch(() => false);
const text = (locator) => locator.first().innerText().catch(() => '');
const isStub = (body) => body.includes('unregister') && body.includes('ppp:') && !body.includes('precacheAndRoute');
const isPhase7Worker = (body) => body.includes('precacheAndRoute') && !body.includes('unregister');

async function fetchText(url) {
  const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}cb=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.text();
}

// Read-only gh call that prints JSON: null when gh fails or prints none.
function ghJson(args) {
  const r = spawnSync('gh', args, { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) return null;
  try {
    return JSON.parse(r.stdout);
  } catch {
    return null;
  }
}

export default async function liveMoved(ctx) {
  const dispatchMode = ctx.args.dispatch === true;
  const report = { ok: false, dryRun: !dispatchMode, dispatched: false, dispatch: null, run: null, stubAfterSec: null, held: {}, fresh: {}, missing: {}, noJs: {}, errors: [] };
  const fail = [];
  const check = (name, ok, detail) => {
    if (ok !== true) fail.push(name);
    ctx.check(name, ok, detail);
  };
  const site = { ...ctx, baseUrl: OLD };
  const contexts = [];
  try {
    // Guards (D-21): the new host is proved and the old address is still the real game.
    git('fetch', 'origin');
    const release = (await fetchText(`${NEW}release.txt`).catch(() => '')).trim();
    check('the new origin serves a release.txt of 40 hex characters', /^[0-9a-f]{40}$/.test(release), release);
    check('the new origin\'s release is an ancestor of origin/main', /^[0-9a-f]{40}$/.test(release) && isAncestor(release, 'origin/main'), release);
    check('moved.yml is on origin/main', spawnSync('git', ['cat-file', '-e', 'origin/main:.github/workflows/moved.yml'], { cwd: ROOT }).status === 0);
    if (dispatchMode) {
      const auth = spawnSync('gh', ['auth', 'status'], { cwd: ROOT, encoding: 'utf8' });
      check('gh is logged in', auth.status === 0, (auth.stderr || auth.stdout || '').trim().split('\n')[0]);
    }
    const oldWorker = await fetchText(`${OLD}sw.js`).catch(() => '');
    if (isStub(oldWorker)) {
      check('the old address still serves the real Phase 7 worker (already dispatched: the stub is live)', false, 'the live sw.js holds the stub');
    } else {
      check('the old address still serves the real Phase 7 worker', isPhase7Worker(oldWorker), `precacheAndRoute ${oldWorker.includes('precacheAndRoute')}, unregister ${oldWorker.includes('unregister')}`);
    }
    if (fail.length > 0) return;

    // a. Hold an old install.
    const held = await openPage(site, 'laptop', { serviceWorkers: 'allow', seed: SEED });
    contexts.push(held.context);
    const page = held.page;
    collectErrors(page, 'held', report.errors);
    await waitForWorker(page);
    const before = await page.evaluate(async () => {
      const regs = await navigator.serviceWorker.getRegistrations();
      return { registrations: regs.length, scope: regs[0] ? regs[0].scope : null, controlled: navigator.serviceWorker.controller !== null, keys: await caches.keys() };
    });
    report.held.before = before;
    check('the held page has one registration and a worker in control', before.registrations === 1 && before.controlled, JSON.stringify(before));
    check('the held page has the game\'s own Workbox precache filled', before.scope !== null && before.keys.includes(`workbox-precache-v2-${before.scope}`), JSON.stringify(before.keys));
    const replaying = await page.evaluate((t) => document.body.innerText.includes(t), SETUP.replaying(SEED));
    check(`the held page shows ${SETUP.replaying(SEED)}`, replaying, String(replaying));
    await page.evaluate(async ([a, b]) => {
      for (const n of [a, b]) await (await caches.open(n)).put('/live-moved-seed', new Response('x'));
    }, [SEED_CACHE, KEPT_CACHE]);
    const seeded = await page.evaluate(async () => (await caches.keys()).sort());
    report.held.seeded = seeded;
    check('both seeded caches are in place on the old origin', seeded.includes(SEED_CACHE) && seeded.includes(KEPT_CACHE), JSON.stringify(seeded));
    if (fail.length > 0) {
      console.log(`OLD-HOLD FAILED: ${fail.join('; ')}`);
      return;
    }
    console.log('OLD-HELD');
    if (!dispatchMode) {
      ctx.check('dry run: stopped at OLD-HELD without dispatching', true);
      return;
    }

    // b. The one dispatch, then the moved run.
    let arrivals = 0;
    page.on('framenavigated', (f) => {
      if (f === page.mainFrame() && f.url().startsWith(NEW)) arrivals += 1;
    });
    const tDispatch = Date.now();
    const gh = spawnSync('gh', ['workflow', 'run', 'moved.yml', '--ref', 'main', '--repo', REPO], { cwd: ROOT, encoding: 'utf8' });
    report.dispatch = { status: gh.status, stdout: (gh.stdout || '').trim(), stderr: (gh.stderr || '').trim() };
    report.dispatched = gh.status === 0;
    console.log(`DISPATCH exit ${gh.status}: ${report.dispatch.stderr || report.dispatch.stdout}`);
    check('gh workflow run moved.yml succeeded', report.dispatched, JSON.stringify(report.dispatch));
    if (!report.dispatched) return;

    let runId = null;
    while (runId === null && Date.now() - tDispatch < RUN_FIND_MS) {
      await sleep(10000);
      const runs = ghJson(['run', 'list', '--workflow', 'moved.yml', '--repo', REPO, '--event', 'workflow_dispatch', '--limit', '5', '--json', 'databaseId,createdAt']);
      const fresh = (runs || []).filter((r) => Date.parse(r.createdAt) >= tDispatch - 15000).sort((x, y) => y.databaseId - x.databaseId);
      if (fresh.length > 0) runId = fresh[0].databaseId;
    }
    check('the dispatched moved run appeared within 2 minutes', runId !== null, String(runId));
    if (runId === null) return;
    let view = null;
    const tRun = Date.now();
    while (Date.now() - tRun < RUN_WAIT_MS) {
      view = ghJson(['run', 'view', String(runId), '--repo', REPO, '--json', 'status,conclusion,url']);
      if (view && view.status === 'completed') break;
      await sleep(POLL_MS);
    }
    report.run = view ? { id: runId, url: view.url, status: view.status, conclusion: view.conclusion } : { id: runId };
    console.log(`MOVED-RUN ${report.run.url || runId}: ${report.run.conclusion || 'unfinished'}`);
    check('the moved run concluded success', !!view && view.status === 'completed' && view.conclusion === 'success', JSON.stringify(report.run));
    if (!(view && view.conclusion === 'success')) return;

    // c. The stub on Pages.
    const tStub = Date.now();
    let stubSeen = false;
    while (Date.now() - tStub < STUB_WAIT_MS) {
      const body = await fetchText(`${OLD}sw.js`).catch(() => '');
      if (isStub(body)) {
        stubSeen = true;
        break;
      }
      await sleep(POLL_MS);
    }
    report.stubAfterSec = stubSeen ? secs(Date.now() - tStub) : null;
    check('the old sw.js is the custom stub within 15 minutes', stubSeen, `after ${report.stubAfterSec} s`);
    if (!stubSeen) return;
    console.log(`STUB-LIVE after ${report.stubAfterSec}s`);

    // d. The held page meets the stub.
    const want = `${NEW}?seed=${SEED}`;
    const tUpdate = Date.now();
    let arrived = false;
    while (!arrived && Date.now() - tUpdate < UPDATE_WAIT_MS) {
      if (page.url().startsWith(NEW)) {
        arrived = true;
        break;
      }
      await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => (r ? r.update() : null)).catch(() => null)).catch(() => {});
      await sleep(10000);
    }
    if (arrived) await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
    report.held.landedAfterSec = arrived ? secs(Date.now() - tUpdate) : null;
    report.held.url = page.url();
    check('the held page was sent to the new address within 3 minutes of asking for an update', arrived, `after ${report.held.landedAfterSec} s, on ${page.url()}`);
    check('the held page landed on the new address with its seed', page.url() === want, page.url());
    const replayed = await page.waitForFunction((t) => document.body && document.body.innerText.includes(t), SETUP.replaying(SEED), { timeout: 30000 }).then(() => true, () => false);
    check(`the new address shows ${SETUP.replaying(SEED)} on the setup screen`, replayed, String(replayed));
    await page.waitForTimeout(5000);
    report.held.arrivals = arrivals;
    check('exactly one main-frame navigation to the new address (no reload loop)', arrivals === 1, String(arrivals));

    // e. The old origin, seen by a probe page.
    const probe = await held.context.newPage();
    await probe.route(`${OLD}__probe`, (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!DOCTYPE html><html><body>probe</body></html>' }));
    await probe.goto(`${OLD}__probe`, { waitUntil: 'load' });
    const after = await probe.evaluate(async () => ({ registrations: (await navigator.serviceWorker.getRegistrations()).length, keys: (await caches.keys()).sort() }));
    report.held.after = after;
    check('the old origin holds no registration', after.registrations === 0, String(after.registrations));
    check('only the other project\'s cache is left on the old origin (the ppp: seed and the game\'s precache are gone)', JSON.stringify(after.keys) === JSON.stringify([KEPT_CACHE]), JSON.stringify(after.keys));
    await probe.close().catch(() => {});

    // f. Fresh visits.
    {
      const context = await ctx.browser.newContext({ serviceWorkers: 'block' });
      contexts.push(context);
      const fresh = await context.newPage();
      const wantFresh = `${NEW}?seed=${SEED}&a=1#top`;
      await fresh.goto(`${OLD}?seed=${SEED}&a=1#top`, { waitUntil: 'domcontentloaded' });
      const heading = await text(fresh.locator('h1'));
      const link = fresh.locator('#moved-link');
      const linkVisible = await visible(link);
      const linkText = await text(link);
      const stillOld = fresh.url().startsWith(OLD);
      report.fresh = { heading, linkVisible, linkText, noteBeforeRedirect: heading === 'We moved' && linkVisible && stillOld };
      check('fresh visit: We moved and the Go now link are shown while still on the old address', heading === 'We moved' && linkVisible && linkText === 'Go now' && stillOld, JSON.stringify(report.fresh));
      await fresh.waitForURL(wantFresh, { timeout: 30000 }).catch(() => {});
      report.fresh.url = fresh.url();
      check('fresh visit: lands on the new address with the query and hash unchanged', fresh.url() === wantFresh, fresh.url());
      const miss = await context.newPage();
      const wantMiss = `${NEW}?seed=${SEED}`;
      await miss.goto(`${OLD}no-such-page?seed=${SEED}`, { waitUntil: 'domcontentloaded' });
      await miss.waitForURL(wantMiss, { timeout: 30000 }).catch(() => {});
      report.missing = { url: miss.url() };
      check('missing path: lands on the new address with the seed', miss.url() === wantMiss, miss.url());
    }

    // g. No script.
    {
      const context = await ctx.browser.newContext({ serviceWorkers: 'block', javaScriptEnabled: false });
      contexts.push(context);
      const nojs = await context.newPage();
      await nojs.goto(`${OLD}?seed=${SEED}`, { waitUntil: 'domcontentloaded' });
      const heading = await text(nojs.locator('h1'));
      const body = await text(nojs.locator('body'));
      const link = nojs.locator('#moved-link');
      const href = await link.first().getAttribute('href').catch(() => null);
      const linkText = await text(link);
      report.noJs = { heading, href, linkText, settingsNote: body.includes('saved settings') };
      check('no script: We moved, the Go now link to the new address and the settings note', heading === 'We moved' && linkText === 'Go now' && href === NEW && body.includes('saved settings'), JSON.stringify(report.noJs));
    }
    if (fail.length === 0) console.log('MOVED-LIVE');
  } catch (e) {
    check('the live moved check ran to the end', false, String(e && e.message ? e.message.split('\n')[0] : e));
  } finally {
    for (const c of contexts) await c.close().catch(() => {});
    report.ok = fail.length === 0;
    console.log(JSON.stringify(report));
  }
}
