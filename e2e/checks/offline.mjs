// Offline group: the one-time "ready to play offline" note on a real service worker (Phase 7, plan 07-03, D-14, D-16,
// PWA-05). Setup parts (plan 07-03) and the play part (plan 07-04).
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
// Phone, play: the worker script is held 3 seconds so a game is started before the install ends; the note then shows
// in the bar at rest, over no dialog, for about 8 seconds, and the board's data-camera-target is the same before, during
// and after.
import { waitForWorker } from './two-deploy.mjs';
import { startGame } from '../lib/harness.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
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

  // ─── phone and laptop, play: the note reaches a game in progress (plan 07-04, D-14) ───
  // The worker script is held for 3 seconds, so Start is pressed and the game is on the draw screen before the install
  // ends. When readiness arrives the note shows in its chrome slot (the phone bar, the wide side panel) at rest, over no
  // dialog, and the board's camera target is the same before it shows, while it shows and after it goes (UI-SPEC E5).
  for (const { preset, slot, slotName } of [
    { preset: 'phone', slot: '[data-bar]', slotName: 'the phone bar' },
    { preset: 'laptop', slot: 'aside', slotName: 'the side panel' },
  ]) {
    const { page, context, errors } = await ctx.openPage(ctx, preset, {
      seed: encodeSeed(4242),
      serviceWorkers: 'allow',
      offlineNote: 'unset',
      beforeGoto: async (p, c) => {
        await c.route('**/sw.js', async (route) => {
          await new Promise((done) => setTimeout(done, 3000));
          await route.continue();
        });
        // Records any moment in which the note and an open dialog are on the page together.
        await p.addInitScript(() => {
          window.__noteOverDialog = false;
          const look = () => {
            if (document.querySelector('[data-offline-note]') && document.querySelector('dialog[open]')) window.__noteOverDialog = true;
          };
          document.addEventListener('DOMContentLoaded', () => {
            new MutationObserver(look).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
          });
        });
      },
    });
    try {
      await startGame(page, { pilgrims: 2 });
      const camera = () => page.evaluate(() => { const el = document.querySelector('[data-camera-target]'); return el ? el.getAttribute('data-camera-target') : null; });
      const before = await camera();
      const noteBeforeStart = await pillCount(page);
      ctx.check(`play ${preset}: the game is on the draw screen before the note arrives`, noteBeforeStart === 0 && (await page.locator('#draw-card').count()) === 1, `pills ${noteBeforeStart}`);

      const inSlot = page.locator(`${slot} ${PILL}`);
      await inSlot.waitFor({ state: 'attached', timeout: 30000 });
      const shownAt = Date.now();
      const text = await inSlot.textContent();
      const p = `play ${preset}`;
      ctx.check(`${p}: the note shows in ${slotName} with the exact copy`, text === OFFLINE.note, text);
      ctx.check(`${p}: it is the first row of ${slotName}`, await page.evaluate((s) => { const first = document.querySelector(s).firstElementChild; return first.hasAttribute('data-offline-note') || (first.firstElementChild !== null && first.firstElementChild.hasAttribute('data-offline-note')); }, slot));
      ctx.check(`${p}: no dialog is open when it shows`, (await page.locator('dialog[open]').count()) === 0);
      ctx.check(`${p}: the flag is written as shown`, (await flag(page)) === 'shown', await flag(page));
      ctx.check(`${p}: the status region holds the same words`, (await statusText(page)) === OFFLINE.note, await statusText(page));
      const during = await camera();
      ctx.check(`${p}: the camera target is unchanged while the note shows`, during === before && before !== null, `${before} -> ${during}`);
      const geometry = await page.evaluate(({ sel, slotSel }) => {
        const el = document.querySelector(sel);
        const a = el.getBoundingClientRect();
        const b = document.querySelector(slotSel).getBoundingClientRect();
        const board = document.querySelector('[data-camera-target]').getBoundingClientRect();
        const apart = a.bottom <= board.top + 0.5 || a.top >= board.bottom - 0.5 || a.right <= board.left + 0.5 || a.left >= board.right - 0.5;
        return { inFlow: getComputedStyle(el).position === 'static', inside: a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5, inSlot: el.closest(slotSel) !== null, apart };
      }, { sel: PILL, slotSel: slot });
      ctx.check(`${p}: the pill is in normal flow, inside its slot and clear of the board`, geometry.inFlow && geometry.inside && geometry.inSlot && geometry.apart, JSON.stringify(geometry));

      await page.locator(PILL).waitFor({ state: 'detached', timeout: 15000 });
      const visibleMs = Date.now() - shownAt;
      ctx.check(`${p}: with no tap the note is gone after about 8 seconds`, visibleMs >= 7000 && visibleMs <= 9500, `${visibleMs}ms`);
      const after = await camera();
      ctx.check(`${p}: the camera target is unchanged after the note goes`, after === before, `${before} -> ${after}`);
      ctx.check(`${p}: the status region is emptied when the note goes`, (await statusText(page)) === '', String(await statusText(page)));
      ctx.check(`${p}: the note and an open dialog were never on the page together`, (await page.evaluate(() => window.__noteOverDialog)) === false);
      ctx.check(`${p}: the game kept its place (the deck is still waiting for a draw)`, (await page.locator('#draw-card').count()) === 1);
      ctx.check(`${p}: no page error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}
