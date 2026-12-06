// Page-shell group: on the setup, play and end screens the page fills the window exactly, with no body margin
// and no page scroll. Whatever is taller than the window scrolls inside the [data-screen] root, so every control
// can still be reached on the 390 by 844 phone.
import { SETUP, END } from '../../src/content/copy.js';
import { startGame, draw, passTurn, continueCard } from '../lib/harness.mjs';
import { findScenario } from '../seeds.mjs';

const ROOT = '[data-screen]';

const measure = (page) =>
  page.evaluate((sel) => {
    const roots = document.querySelectorAll(sel);
    const root = roots[0] ?? null;
    const r = root ? root.getBoundingClientRect() : null;
    return {
      margin: getComputedStyle(document.body).margin,
      scrollHeight: document.documentElement.scrollHeight,
      innerHeight: window.innerHeight,
      innerWidth: window.innerWidth,
      roots: roots.length,
      screen: root ? root.getAttribute('data-screen') : null,
      position: root ? getComputedStyle(root).position : null,
      rect: r ? [r.left, r.top, r.width, r.height] : null,
      rootScroll: root ? root.scrollTop : null,
    };
  }, ROOT);

// Scrolls the root as far down as it goes and returns how far that was (0 when the screen fits the window).
const scrollRootToEnd = (page) =>
  page.evaluate((sel) => {
    const root = document.querySelector(sel);
    root.scrollTop = root.scrollHeight;
    return root.scrollTop;
  }, ROOT);

// Scrolls the root back to its start and returns where its first child begins. A negative number means the
// start of the screen sits above the window, where no scrolling can bring it back.
const firstChildTop = (page) =>
  page.evaluate((sel) => {
    const root = document.querySelector(sel);
    root.scrollTop = 0;
    return root.firstElementChild.getBoundingClientRect().top;
  }, ROOT);

// Scrolls only the root until the element sits in the middle of it, then reports where the element is.
const reach = (locator) =>
  locator.evaluate((el, sel) => {
    const root = el.closest(sel);
    if (!root) return null;
    const before = el.getBoundingClientRect();
    root.scrollTop += before.top - root.getBoundingClientRect().top - (root.clientHeight - before.height) / 2;
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: window.innerWidth, h: window.innerHeight, pageY: window.scrollY };
  }, ROOT);

const inWindow = (p) => p !== null && p.bottom > p.top && p.top >= 0 && p.left >= 0 && p.bottom <= p.h && p.right <= p.w && p.pageY === 0;
const where = (p) => (p === null ? 'not inside the root' : `top ${p.top} bottom ${p.bottom} of ${p.h}, left ${p.left} right ${p.right} of ${p.w}, page scroll ${p.pageY}`);
const near = (a, b) => Math.abs(a - b) <= 0.5;

async function checkScreen(ctx, page, label, screen) {
  const m = await measure(page);
  ctx.check(`${label}: one root carries data-screen ${screen}`, m.roots === 1 && m.screen === screen, `${m.roots} root(s), data-screen ${m.screen}`);
  ctx.check(`${label}: body margin is 0px`, m.margin === '0px', `body margin ${m.margin}`);
  ctx.check(
    `${label}: page is no taller than the viewport`,
    m.scrollHeight <= m.innerHeight,
    `scrollHeight ${m.scrollHeight} against innerHeight ${m.innerHeight}`,
  );
  const fills = m.rect !== null && near(m.rect[0], 0) && near(m.rect[1], 0) && near(m.rect[2], m.innerWidth) && near(m.rect[3], m.innerHeight);
  ctx.check(
    `${label}: the root is fixed and fills the window`,
    m.position === 'fixed' && fills,
    `position ${m.position}, rect ${m.rect} against ${m.innerWidth} by ${m.innerHeight}`,
  );
  const top = await firstChildTop(page);
  ctx.check(`${label}: the start of the screen is not cut off above the window`, top >= 0, `first child top ${top}`);
}

async function playOut(page, steps) {
  for (const step of steps) {
    if (step.a === 'draw') await draw(page);
    else if (step.a === 'pass') await passTurn(page);
    else if (step.a === 'cont') await continueCard(page);
    else throw new Error(`the shell group cannot play step ${JSON.stringify(step)}`);
  }
}

export default async function shell(ctx) {
  const game = findScenario('shortGame');
  ctx.check('a short game to the end screen was found', game !== null);
  if (game === null) return;

  for (const preset of ['phone', 'projector']) {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
    try {
      await checkScreen(ctx, page, `${preset} setup`, 'setup');
      const start = await reach(page.getByRole('button', { name: SETUP.start }));
      ctx.check(`${preset} setup: Start can be brought into the window by scrolling the root`, inWindow(start), where(start));

      const setupScroll = await scrollRootToEnd(page);
      await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
      const afterStart = await measure(page);
      ctx.check(
        `${preset} play: the screen opens at its start after Start`,
        afterStart.rootScroll === 0,
        `root scrollTop ${afterStart.rootScroll} (setup was scrolled to ${setupScroll})`,
      );
      await checkScreen(ctx, page, `${preset} play`, 'play');
      const drawCard = await reach(page.locator('#draw-card'));
      ctx.check(`${preset} play: the draw button can be brought into the window by scrolling the root`, inWindow(drawCard), where(drawCard));

      await playOut(page, game.steps);
      await page.waitForSelector('[data-screen="end"]', { timeout: 5000 });
      await checkScreen(ctx, page, `${preset} end`, 'end');
      const again = page.getByRole('button', { name: END.playAgain });
      const againAt = await reach(again);
      ctx.check(`${preset} end: Play Again can be brought into the window by scrolling the root`, inWindow(againAt), where(againAt));

      const endScroll = await scrollRootToEnd(page);
      await again.click();
      await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 });
      const afterAgain = await measure(page);
      ctx.check(
        `${preset} setup: the screen opens at its start after Play Again`,
        afterAgain.rootScroll === 0,
        `root scrollTop ${afterAgain.rootScroll} (the end screen was scrolled to ${endScroll})`,
      );
      ctx.check(`${preset}: no page error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}
