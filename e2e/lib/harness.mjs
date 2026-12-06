// Device presets and page helpers for the e2e check groups. Every group imports from here through ctx.
// The page under test is the real production build served by e2e/run.mjs.
import { SETUP } from '../../src/content/copy.js';

export const PRESETS = {
  phone: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, insets: { top: 47, bottom: 34, left: 0, right: 0 } },
};

// Opens a fresh browser context for one preset and loads the app.
// Returns { page, context, cdp, errors }; errors collects page errors and console errors.
export async function openPage(ctx, presetName, { seed, motion = false, query = '' } = {}) {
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

// Picks the pilgrim count, optionally switches Quiz mode or Large text on, presses Start and waits for the draw button.
export async function startGame(page, { pilgrims = 2, quiz = false, large = false } = {}) {
  await page.getByRole('button', { name: String(pilgrims), exact: true }).click();
  if (quiz) await page.getByRole('switch', { name: /quiz mode/i }).click();
  if (large) await page.getByRole('switch', { name: /large text/i }).click();
  await page.getByRole('button', { name: SETUP.start }).click();
  await page.waitForSelector('#draw-card', { state: 'attached' });
}

export async function draw(page) {
  await page.locator('#draw-card').click();
}
