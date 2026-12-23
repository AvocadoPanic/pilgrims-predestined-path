// CSP group: the game runs under the agreed Content Security Policy with no violation (Phase 8, plan 08-03, D-17, HOST-03).
//
//   node e2e/run.mjs csp                      the local build, served with the exact policy the vhost sends
//   node e2e/run.mjs csp --url <origin>       a live origin (an origin that sends no CSP fails the header and teeth checks)
//
// Laptop, Graphics on Auto, service workers allowed, one seeded game:
//   - the main document's Content-Security-Policy header equals CSP from e2e/lib/harness.mjs;
//   - a 2-pilgrim game with Quiz mode off is played to the first question card, Go deeper is opened and closed, the Bible
//     credits are opened from Settings and closed, and the page is reloaded once (now under the worker);
//   - no securitypolicyviolation event was recorded (window.__pppCsp, before and after the reload), no console error or
//     page error was seen, and no same-origin response had a status of 400 or more (HOST-01, no 404s).
// Teeth, in a fresh phone page: a deliberate fetch of another origin is recorded as exactly one connect-src violation, so the
// recorder is proven able to see a violation.
import { waitForWorker } from './two-deploy.mjs';
import { startGame, continueCard, CSP } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { playToVerseCard, openVerseBlock } from './offline.mjs';
import { BIBLE } from '../../src/content/copy.js';

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const recorded = (page) => page.evaluate(() => (Array.isArray(window.__pppCsp) ? [...window.__pppCsp] : null));

export default async function csp(ctx) {
  await walkPart(ctx);
  await teethPart(ctx);
}

async function walkPart(ctx) {
  const game = findScenario('firstQuestion');
  if (!game) throw new Error('no firstQuestion scenario');
  const origin = new URL(ctx.baseUrl).origin;
  const bad = [];
  let docCsp = null;
  const { page, context, errors } = await ctx.openPage(ctx, 'laptop', {
    seed: game.code,
    serviceWorkers: 'allow',
    graphics: 'auto',
    beforeGoto: async (pg) => {
      pg.on('response', (r) => {
        if (docCsp === null && r.request().isNavigationRequest() && r.frame() === pg.mainFrame()) docCsp = r.headers()['content-security-policy'] ?? '';
        if (r.url().startsWith(origin) && r.status() >= 400) bad.push(`${r.status()} ${r.url()}`);
      });
    },
  });
  try {
    await waitForWorker(page);
    ctx.check('csp walk: the main document sends the agreed Content-Security-Policy header', docCsp === CSP, docCsp);

    let walked = null;
    let before = null;
    let after = null;
    try {
      await startGame(page, { pilgrims: game.numP, quiz: false });
      const tier = await page
        .waitForSelector('[data-tier]', { state: 'attached', timeout: 20000 })
        .then((el) => el.getAttribute('data-tier'))
        .catch(() => null);
      ctx.detail.csp = { tier };

      const mm = mirror({ code: game.code, numP: game.numP, quiz: false });
      await playToVerseCard(page, mm);
      const read = await openVerseBlock(page);
      ctx.check('csp walk: a question card opens and Go deeper shows its verse block', read !== null && typeof read.words === 'string' && read.words.length > 0, JSON.stringify(read));
      await continueCard(page);

      await page.locator('#settings-button').click();
      await page.locator('dialog[data-sheet="settings"][open]').waitFor({ state: 'attached', timeout: 5000 });
      await page.locator('#settings-credits-link').click();
      await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'attached', timeout: 5000 });
      await settle(page);
      await page.locator('dialog[data-sheet="credits"]').getByRole('button', { name: BIBLE.credits.close }).click();
      await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'detached', timeout: 5000 });
      before = await recorded(page);

      await page.reload({ waitUntil: 'load' });
      await page.waitForSelector('[data-screen]', { state: 'attached', timeout: 15000 });
      await settle(page);
      after = await recorded(page);
      walked = true;
    } catch (e) {
      walked = String(e && e.message ? e.message : e).split('\n')[0];
    }
    ctx.check('csp walk: setup, the road, a question card with Go deeper, the Bible credits and a reload under the worker all complete', walked === true, walked === true ? '' : walked);
    ctx.check('csp walk: no securitypolicyviolation event before the reload', Array.isArray(before) && before.length === 0, JSON.stringify(before));
    ctx.check('csp walk: no securitypolicyviolation event after the reload', Array.isArray(after) && after.length === 0, JSON.stringify(after));
    ctx.check('csp walk: no page error and no console error', errors.length === 0, errors.join(' | '));
    ctx.check('csp walk: no same-origin response had a status of 400 or more', bad.length === 0, bad.join(' | '));
  } finally {
    await context.close();
  }
}

async function teethPart(ctx) {
  const { page, context } = await ctx.openPage(ctx, 'phone');
  try {
    await page.evaluate(() => fetch('https://example.invalid/csp-probe').catch(() => {}));
    await page.waitForTimeout(500);
    const seen = await recorded(page);
    ctx.check('csp teeth: a deliberate cross-origin fetch is recorded as exactly one connect-src violation', Array.isArray(seen) && seen.length === 1 && seen[0].startsWith('connect-src'), JSON.stringify(seen));
  } finally {
    await context.close();
  }
}
