// Page-shell group: the page must fill the viewport exactly, with no body margin and no page scroll.
// These checks describe the target of plan 06-04, so they are red on a build that still has the default body margin.
// Run with --expect-fail until then: node e2e/run.mjs shell --expect-fail
import { startGame } from '../lib/harness.mjs';

const measure = (page) =>
  page.evaluate(() => ({
    margin: getComputedStyle(document.body).margin,
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));

export default async function shell(ctx) {
  for (const preset of ['phone', 'projector']) {
    const { page, context } = await ctx.openPage(ctx, preset);
    try {
      for (const screen of ['setup', 'play']) {
        if (screen === 'play') await startGame(page, { pilgrims: 2 });
        const m = await measure(page);
        ctx.check(`${preset} ${screen}: body margin is 0px`, m.margin === '0px', `body margin ${m.margin}`);
        ctx.check(
          `${preset} ${screen}: page is no taller than the viewport`,
          m.scrollHeight <= m.innerHeight,
          `scrollHeight ${m.scrollHeight} against innerHeight ${m.innerHeight}`,
        );
      }
    } finally {
      await context.close();
    }
  }
}
