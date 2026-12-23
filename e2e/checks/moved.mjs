// Moved group: the last version of the old address, https://avocadopanic.github.io/pilgrims-predestined-path/ (Phase 8, plan
// 08-08, HOST-04, D-11 to D-14, D-23). Run it with its own builds and server:
//
//   node e2e/run.mjs moved --no-build
//
// The moved build M (vite.moved.config.js) is served at the old base /pilgrims-predestined-path/ on 127.0.0.1, with 404.html
// answering a missing path as GitHub Pages does. The new address is never reached: every request to
// https://pilgrims.519green.net/ is answered by a stand-in page, so the check needs no network.
//   fresh visit: ?seed=226K78&a=1#top shows the "We moved" note, both sentences and a visible "Go now" link whose href already
//     holds the full target, while the page is still on the old base; then the page lands on the new address with the query
//     and hash unchanged, no sooner than 3 s and within 10 s of the page loading (D-23).
//   bare base: lands on the new address.
//   missing path: served by 404.html, lands on the new address with the seed.
//   no script (D-11, D-14, D-23): the note, the Go now link to the new address and the settings sentence are shown, the waiting
//     sentence is empty, and after 6 s the page is still on the old address.
//   installed copy (D-12): the real game built at the old base stands in for a copy installed from the old address. Its worker
//     controls the page, three caches are seeded (a ppp: cache and two that belong to another project), the served folder is
//     switched to M and the page asks for an update. The stub unregisters, deletes only the ppp: cache and the game's own Workbox
//     precache, reloads the window once and the page lands on the new address with its seed (exactly one navigation there, no
//     loop). A probe page on the same origin then finds no registration and exactly the other project's two caches.
// Prints one JSON line with the usual group fields; ctx.detail.moved holds the measured facts.
import { rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { buildSite, serveSwitchable } from '../lib/harness.mjs';
import { waitForWorker } from './two-deploy.mjs';

const OLD_BASE = '/pilgrims-predestined-path/';
const NEW = 'https://pilgrims.519green.net/';
const SEED = '226K78';
const STAND_IN = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>stand-in for the new address</title></head><body>new address</body></html>';

// Answers every request to the new address with the stand-in page, so no real network is used.
async function standIn(context) {
  await context.route('https://pilgrims.519green.net/**', (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: STAND_IN }));
}

const visible = (locator) => locator.first().isVisible().catch(() => false);
const text = (locator) => locator.first().innerText().catch(() => '');

export default async function moved(ctx) {
  const detail = (ctx.detail.moved = {});
  const folders = [];
  let server = null;
  try {
    const M = buildSite({ config: 'vite.moved.config.js' });
    folders.push(dirname(M));
    server = await serveSwitchable(M, { base: OLD_BASE, notFoundPage: '404.html' });
    const base = server.baseUrl;

    // --- fresh visit: the note and the link first, then the redirect with the seed (D-11, D-23) ---
    {
      const context = await ctx.browser.newContext({ serviceWorkers: 'block' });
      try {
        await standIn(context);
        const page = await context.newPage();
        const want = `${NEW}?seed=${SEED}&a=1#top`;
        await page.goto(`${base}?seed=${SEED}&a=1#top`, { waitUntil: 'domcontentloaded' });
        const t0 = Date.now();
        const heading = await text(page.locator('h1'));
        const body = await text(page.locator('body'));
        const link = page.locator('#moved-link');
        const linkVisible = await visible(link);
        const linkText = await text(link);
        const linkHref = await link.first().getAttribute('href').catch(() => null);
        const wait = await text(page.locator('#moved-wait'));
        const stillOld = page.url().startsWith(base);
        ctx.check('fresh visit: the We moved heading is visible before the redirect', heading === 'We moved' && stillOld, `${heading} on ${page.url()}`);
        ctx.check('fresh visit: the settings sentence is on screen before the redirect', body.includes('saved settings') && body.includes('stayed at the old address'), body);
        ctx.check('fresh visit: the reinstall sentence is on screen before the redirect', body.includes('install it again'), body);
        ctx.check('fresh visit: the Go now link is visible and already holds the full target', linkVisible && linkText === 'Go now' && linkHref === want, `${linkVisible} ${linkText} ${linkHref}`);
        ctx.check('fresh visit: the waiting sentence is filled in', wait.length > 0, wait);
        detail.noteVisibleBeforeRedirect = heading === 'We moved' && linkVisible && stillOld;
        await page.waitForURL(want, { timeout: 15000 });
        const delay = Date.now() - t0;
        detail.redirectDelayMs = delay;
        ctx.check('fresh visit: lands on the new address with the query and hash unchanged', page.url() === want, page.url());
        ctx.check('fresh visit: the redirect comes no sooner than 3 s and within 10 s of the page loading', delay >= 3000 && delay <= 10000, `${delay} ms`);
      } finally {
        await context.close();
      }
    }

    // --- bare base ---
    {
      const context = await ctx.browser.newContext({ serviceWorkers: 'block' });
      try {
        await standIn(context);
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'domcontentloaded' });
        await page.waitForURL(NEW, { timeout: 15000 });
        ctx.check('bare base: lands on the new address', page.url() === NEW, page.url());
        detail.bareBase = page.url();
      } finally {
        await context.close();
      }
    }

    // --- missing path: 404.html is the same page ---
    {
      const context = await ctx.browser.newContext({ serviceWorkers: 'block' });
      try {
        await standIn(context);
        const page = await context.newPage();
        const want = `${NEW}?seed=${SEED}`;
        const response = await page.goto(`${base}no-such-page?seed=${SEED}`, { waitUntil: 'domcontentloaded' });
        const status = response ? response.status() : null;
        const heading = await text(page.locator('h1'));
        await page.waitForURL(want, { timeout: 15000 });
        ctx.check('missing path: answered by the moved page (404 status, We moved heading)', status === 404 && heading === 'We moved', `${status} ${heading}`);
        ctx.check('missing path: lands on the new address with the seed', page.url() === want, page.url());
        detail.missingPath = page.url();
      } finally {
        await context.close();
      }
    }

    // --- no script: the note and the link stay, and the page does not move on by itself (D-11, D-14, D-23) ---
    {
      const context = await ctx.browser.newContext({ serviceWorkers: 'block', javaScriptEnabled: false });
      try {
        await standIn(context);
        const page = await context.newPage();
        await page.goto(`${base}?seed=${SEED}`, { waitUntil: 'domcontentloaded' });
        const heading = await text(page.locator('h1'));
        const body = await text(page.locator('body'));
        const link = page.locator('#moved-link');
        const linkText = await text(link);
        const linkHref = await link.first().getAttribute('href').catch(() => null);
        const wait = await text(page.locator('#moved-wait'));
        ctx.check('no script: the heading says We moved', heading === 'We moved', heading);
        ctx.check('no script: the Go now link points at the new address', (await visible(link)) && linkText === 'Go now' && linkHref === NEW, `${linkText} ${linkHref}`);
        ctx.check('no script: the page says nothing about moving on by itself', wait === '', wait);
        ctx.check('no script: the settings and reinstall sentences are on screen', body.includes('saved settings') && body.includes('install it again'), body);
        await page.waitForTimeout(6000);
        ctx.check('no script: after 6 s the page is still on the old address', page.url().startsWith(base), page.url());
        detail.noScript = { heading, linkHref, stayedOnOldAddress: page.url().startsWith(base) };
      } finally {
        await context.close();
      }
    }

    // --- installed copy: an old worker meets the stub (D-12 as amended 2026-12-21) ---
    {
      const A = buildSite({ env: { PPP_BASE: OLD_BASE } });
      folders.push(dirname(A));
      const serverA = await serveSwitchable(A, { base: OLD_BASE, notFoundPage: '404.html' });
      const context = await ctx.browser.newContext({ serviceWorkers: 'allow' });
      try {
        await standIn(context);
        const page = await context.newPage();
        const want = `${NEW}?seed=${SEED}`;
        const baseA = serverA.baseUrl;
        await page.goto(`${baseA}?seed=${SEED}`, { waitUntil: 'load' });
        await waitForWorker(page);
        const before = await page.evaluate(async () => {
          const regs = await navigator.serviceWorker.getRegistrations();
          return { registrations: regs.length, scope: regs[0] ? regs[0].scope : null, keys: await caches.keys() };
        });
        ctx.check('installed copy: one registration and the game\'s Workbox precache before the switch', before.registrations === 1 && before.keys.includes(`workbox-precache-v2-${before.scope}`), JSON.stringify(before));
        const seeded = await page.evaluate(async () => {
          const names = ['ppp:e2e-seed', `workbox-precache-v2-${location.origin}/other-project/`, 'other-project:keep'];
          for (const n of names) await (await caches.open(n)).put(`/seed-${names.indexOf(n)}`, new Response('x'));
          return names;
        });
        const keep = [seeded[1], seeded[2]].sort();
        let arrivals = 0;
        page.on('framenavigated', (f) => {
          if (f === page.mainFrame() && f.url().startsWith(NEW)) arrivals += 1;
        });
        serverA.switchTo(M);
        const t0 = Date.now();
        let arrived = false;
        const landing = page.waitForURL(want, { timeout: 75000 }).then(() => {
          arrived = true;
        });
        landing.catch(() => {});
        while (!arrived && Date.now() - t0 < 60000) {
          await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => (r ? r.update() : null)).catch(() => null)).catch(() => {});
          await Promise.race([landing.catch(() => {}), new Promise((done) => setTimeout(done, 5000))]);
        }
        await landing.catch(() => {});
        ctx.check('installed copy: lands on the new address with its seed after the update', arrived && page.url() === want, page.url());
        detail.installedCopyMs = Date.now() - t0;
        await page.waitForTimeout(5000);
        ctx.check('installed copy: exactly one navigation to the new address (no reload loop)', arrivals === 1, String(arrivals));
        await page.route(`${baseA}__probe`, (route) => route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!DOCTYPE html><html><body>probe</body></html>' }));
        await page.goto(`${baseA}__probe`, { waitUntil: 'load' });
        const after = await page.evaluate(async () => ({ registrations: (await navigator.serviceWorker.getRegistrations()).length, keys: (await caches.keys()).sort() }));
        ctx.check('installed copy: no registration is left', after.registrations === 0, String(after.registrations));
        ctx.check('installed copy: the ppp: cache and the game\'s precache are gone and the other project\'s two caches are kept', JSON.stringify(after.keys) === JSON.stringify(keep), JSON.stringify(after.keys));
        detail.installedCopy = { before, after, arrivals };
      } finally {
        await context.close();
        await serverA.close();
      }
    }
  } finally {
    if (server) await server.close();
    for (const f of folders) rmSync(f, { recursive: true, force: true });
  }
}
