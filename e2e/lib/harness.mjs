// Device presets and page helpers for the e2e check groups. Every group imports from here through ctx.
// The page under test is the real production build served by e2e/run.mjs.
import { SETUP, PLAY, QUESTION_UI } from '../../src/content/copy.js';

const PHONE_INSETS = { top: 47, bottom: 34, left: 0, right: 0 };
const mobile = (width, height, deviceScaleFactor, insets) => ({ width, height, deviceScaleFactor, isMobile: true, hasTouch: true, ...(insets ? { insets } : {}) });
const desktop = (width, height) => ({ width, height, deviceScaleFactor: 1, isMobile: false, hasTouch: false });

// The seven viewports of the Phase 6 UI-SPEC "Verification Hooks". Only the 390 by 844 phone carries safe-area insets.
export const PRESETS = {
  phone: mobile(390, 844, 3, PHONE_INSETS),
  phoneSmall: mobile(320, 568, 2),
  phoneWide: mobile(844, 390, 3),
  shortWide: mobile(667, 375, 2),
  tablet: mobile(768, 1024, 2),
  laptop: desktop(1366, 650),
  projector: desktop(1920, 1080),
};

// Opens a fresh browser context for one preset and loads the app.
// Returns { page, context, cdp, errors }; errors collects page errors and console errors.
// init: a function or script source run in the page before any of its own scripts (addInitScript), applied before
// the first navigation.
export async function openPage(ctx, presetName, { seed, motion = false, query = '', init } = {}) {
  const preset = PRESETS[presetName];
  if (!preset) throw new Error(`unknown preset: ${presetName}`);
  const context = await ctx.browser.newContext({
    viewport: { width: preset.width, height: preset.height },
    deviceScaleFactor: preset.deviceScaleFactor,
    isMobile: preset.isMobile,
    hasTouch: preset.hasTouch,
    reducedMotion: motion ? 'no-preference' : 'reduce',
    serviceWorkers: 'block',
  });
  const page = await context.newPage();
  if (init !== undefined) await page.addInitScript(init);
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  const cdp = await context.newCDPSession(page);
  if (preset.insets) {
    try {
      await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: preset.insets });
    } catch {
      errors.push('safe-area override unavailable');
    }
  }
  const url = ctx.baseUrl + (seed ? `?seed=${seed}` : '') + query;
  await page.goto(url, { waitUntil: 'load' });
  return { page, context, cdp, errors };
}

// When the pass-the-device screen is open: wait out its short guard time, tap it and wait until it is gone.
// Otherwise does nothing (the screen only exists in builds that have it).
// The guard runs 400ms from the handoff's first painted frame (user decision 2A), and a cold first frame can come 260 to
// 350ms after the dialog opens, so a tap 450ms after it opened may still be refused. A refused tap does nothing, so
// this taps again (up to six times) until the handoff closes.
export async function dismissHandoff(page) {
  const handoff = page.locator('dialog[data-handoff][open]');
  if ((await handoff.count()) === 0) return;
  await page.waitForTimeout(450);
  for (let i = 0; i < 6; i++) {
    if ((await handoff.count()) === 0) return;
    await handoff.first().click({ timeout: 2000 }).catch(() => {});
    const gone = await handoff.first().waitFor({ state: 'detached', timeout: i === 5 ? 5000 : 250 }).then(() => true, () => false);
    if (gone) return;
  }
}

// Picks the pilgrim count, optionally switches Quiz mode or Large text on, presses Start and waits for the draw button.
export async function startGame(page, { pilgrims = 2, quiz = false, large = false } = {}) {
  await page.getByRole('button', { name: String(pilgrims), exact: true }).click();
  if (quiz) await page.getByRole('switch', { name: /quiz mode/i }).click();
  if (large) await page.getByRole('switch', { name: /large text/i }).click();
  await page.getByRole('button', { name: SETUP.start }).click();
  await page.waitForSelector('#draw-card', { state: 'attached' });
  await dismissHandoff(page);
}

export async function draw(page) {
  await page.locator('#draw-card').click();
}

// Clicks the first visible button that passes the turn (its label is PLAY.passTo with the next pilgrim's name).
export async function passTurn(page) {
  const prefix = PLAY.passTo('');
  const starts = (t) => t.trimStart().startsWith(prefix);
  const buttons = page.locator('button:visible');
  const n = await buttons.count();
  for (let i = 0; i < n; i++) {
    const b = buttons.nth(i);
    if (starts(await b.innerText())) {
      await b.click();
      await dismissHandoff(page);
      return;
    }
  }
  throw new Error('no pass button is visible');
}

// Clicks Continue inside the open question dialog, then dismisses the pass-the-device screen if one appears.
export async function continueCard(page) {
  await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.continue }).click();
  await dismissHandoff(page);
}

// Pixel value of one --u or --t unit, measured with a hidden probe child of [data-screen] (body when there is none).
export async function unitPx(page, name) {
  const v = name === 't' || name === '--t' ? '--t' : '--u';
  return page.evaluate((cssVar) => {
    const host = document.querySelector('[data-screen]') || document.body;
    const probe = document.createElement('div');
    probe.style.cssText = `position:absolute;visibility:hidden;height:0;width:calc(100 * var(${cssVar}))`;
    host.appendChild(probe);
    const px = probe.getBoundingClientRect().width / 100;
    probe.remove();
    return px;
  }, v);
}
