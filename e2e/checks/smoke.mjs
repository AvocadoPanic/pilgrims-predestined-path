// Smoke group: the real production build opens on the emulated phone, a game starts and the safe-area insets are real.
import { startGame } from '../lib/harness.mjs';

export default async function smoke(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone');
  try {
    const title = await page.title();
    ctx.check('title names the game', title.includes('Predestined Path'), title);
    ctx.check('setup screen loads with no page error', errors.length === 0, errors.join(' | '));

    await startGame(page, { pilgrims: 2 });
    ctx.check('Start begins a game and the draw button is on the page', (await page.locator('#draw-card').count()) === 1);

    const insets = await page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
      document.body.appendChild(probe);
      const cs = getComputedStyle(probe);
      const r = { top: cs.paddingTop, bottom: cs.paddingBottom };
      probe.remove();
      return r;
    });
    ctx.check('safe-area top inset is 47px', insets.top === '47px', insets.top);
    ctx.check('safe-area bottom inset is 34px', insets.bottom === '34px', insets.bottom);
    ctx.check('no page error after Start', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}
