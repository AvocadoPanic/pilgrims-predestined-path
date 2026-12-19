// Offline group: the one-time "ready to play offline" note on a real service worker (Phase 7, plan 07-03, D-14, D-16,
// PWA-05). Setup parts only; plan 07-04 adds the play parts to this group.
//
//   node e2e/run.mjs offline
//
// Phone, a first visit with the flag cleared and service workers allowed:
//   - once the worker has finished installing, the pill shows in the bottom bar with exactly OFFLINE.note, the flag
//     ppp:offline-note is 'shown', and the hidden status region holds the same words;
//   - the pill is hidden from assistive technology and is not focusable;
//   - a tap removes the pill and empties the status region;
//   - a reload (now under the worker) shows no pill for 3 seconds.
// Laptop, one controlled visit, then the flag cleared in the page and a reload: the page loads controlled with the flag
// absent, and the pill shows in the footer (the second trigger). With no tap it is gone after about 8 seconds of
// visible time, and a further reload shows nothing.
import { waitForWorker } from './two-deploy.mjs';
import { OFFLINE } from '../../src/content/copy.js';

const PILL = '[data-offline-note]';
const STATUS = '[data-offline-status]';

const flag = (page) => page.evaluate(() => localStorage.getItem('ppp:offline-note'));
const statusText = (page) => page.evaluate((sel) => (document.querySelector(sel) ? document.querySelector(sel).textContent : null), STATUS);
const pillCount = (page) => page.locator(PILL).count();

export default async function offline(ctx) {
  // ─── phone: first visit ───
  {
    const { page, context, errors } = await ctx.openPage(ctx, 'phone', { serviceWorkers: 'allow', offlineNote: 'unset' });
    try {
      // The pill is polled for at once: its 8 seconds start the moment it shows.
      const inBar = page.locator(`[data-setup-bar] ${PILL}`);
      await inBar.waitFor({ state: 'attached', timeout: 20000 });
      const text = await inBar.textContent();
      ctx.check('phone: the pill shows in the bottom bar after the first install with the exact copy', text === OFFLINE.note, text);
      ctx.check('phone: the flag ppp:offline-note is written as shown when the pill first shows', (await flag(page)) === 'shown', await flag(page));
      ctx.check('phone: the status region holds the same words', (await statusText(page)) === OFFLINE.note, await statusText(page));
      const role = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return el ? { role: el.getAttribute('role'), live: el.getAttribute('aria-live') } : null;
      }, STATUS);
      ctx.check('phone: the status region is a polite status', role !== null && role.role === 'status' && role.live === 'polite', JSON.stringify(role));
      const pill = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return { hidden: el.getAttribute('aria-hidden'), tab: el.getAttribute('tabindex'), inFlow: getComputedStyle(el).position === 'static' };
      }, PILL);
      ctx.check('phone: the pill is aria-hidden, not focusable and in normal flow', pill.hidden === 'true' && pill.tab === null && pill.inFlow, JSON.stringify(pill));
      const fits = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        const bar = document.querySelector('[data-setup-bar]');
        const a = el.getBoundingClientRect();
        const b = bar.getBoundingClientRect();
        return a.left >= b.left - 0.5 && a.right <= b.right + 0.5;
      }, PILL);
      ctx.check('phone: the pill stays inside its slot', fits === true);

      await inBar.click();
      ctx.check('phone: a tap removes the pill', (await pillCount(page)) === 0);
      ctx.check('phone: the status region is emptied but stays on the page', (await statusText(page)) === '', String(await statusText(page)));

      await waitForWorker(page);
      await page.waitForTimeout(3000);
      ctx.check('phone: a reload under the worker shows no pill', (await pillCount(page)) === 0);
      ctx.check('phone: and the status region stays empty', (await statusText(page)) === '', String(await statusText(page)));
      ctx.check('phone: no page error', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // ─── laptop: a page that loads controlled with the flag cleared ───
  {
    const { page, context, errors } = await ctx.openPage(ctx, 'laptop', { serviceWorkers: 'allow', offlineNote: 'unset' });
    try {
      await page.locator(PILL).waitFor({ state: 'attached', timeout: 20000 });
      await waitForWorker(page);
      await page.waitForTimeout(500);
      await page.evaluate(() => localStorage.removeItem('ppp:offline-note'));
      await page.reload({ waitUntil: 'load' });
      const controlled = await page.evaluate(() => navigator.serviceWorker.controller !== null);
      ctx.check('laptop: the reloaded page is controlled by the worker', controlled === true);

      const inFooter = page.locator(`[data-setup-block="footer"] ${PILL}`);
      await inFooter.waitFor({ state: 'attached', timeout: 15000 });
      const shownAt = Date.now();
      const text = await inFooter.textContent();
      ctx.check('laptop: a controlled page with the flag cleared shows the pill in the footer with the exact copy', text === OFFLINE.note, text);
      ctx.check('laptop: the flag is written again', (await flag(page)) === 'shown', await flag(page));
      ctx.check('laptop: the status region holds the words', (await statusText(page)) === OFFLINE.note, await statusText(page));

      await page.locator(PILL).waitFor({ state: 'detached', timeout: 15000 });
      const visibleMs = Date.now() - shownAt;
      ctx.check('laptop: with no tap the pill is gone after about 8 seconds of visible time', visibleMs >= 7000 && visibleMs <= 9500, `${visibleMs}ms`);
      ctx.check('laptop: the status region is emptied when the pill goes', (await statusText(page)) === '', String(await statusText(page)));

      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(2000);
      ctx.check('laptop: a reload after it was shown shows nothing', (await pillCount(page)) === 0);
      ctx.check('laptop: no page error', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}
