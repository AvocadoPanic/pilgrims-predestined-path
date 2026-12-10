// Page-shell group: on the setup, play and end screens the page fills the window exactly, with no body margin
// and no page scroll. Whatever is taller than the window scrolls inside the [data-screen] root, so every control
// can still be reached on the 390 by 844 phone.
// The root also says which layout it is in (data-layout, data-density, data-large-text) and sets the scale units;
// both are checked at every preset and must follow a resize with no reload.
import { SETUP, END } from '../../src/content/copy.js';
import { startGame, draw, passTurn, continueCard, unitPx } from '../lib/harness.mjs';
import { findScenario } from '../seeds.mjs';

const ROOT = '[data-screen]';

// What the root must say at each preset (UI-SPEC "Scale Units and Breakpoint"). density null means the attribute
// is absent, which is the rule for the phone layout. unit is the size of one --u in CSS px; the 667 by 375 preset
// is in the supported range for reachability only, so its unit is not pinned.
const LAYOUTS = {
  phone: { layout: 'phone', density: null, unit: 1 },
  phoneSmall: { layout: 'phone', density: null, unit: 1 },
  tablet: { layout: 'phone', density: null, unit: 1.46 },
  shortWide: { layout: 'phone', density: null, unit: null },
  phoneWide: { layout: 'wide', density: 'compact', unit: 1 },
  laptop: { layout: 'wide', density: 'full', unit: 1.08 },
  projector: { layout: 'wide', density: 'full', unit: 1.8 },
};
const UNIT_TOLERANCE = 0.02;

// The resize walk, from a page opened at 390 by 844. Every step changes the layout or the density, so a root that
// stopped listening fails at the next step. unit is checked where the phone and wide formulas give different sizes.
const RESIZES = [
  { to: '844x390', layout: 'wide', density: 'compact', unit: 1 },
  { to: '699x360', layout: 'phone', density: null },
  { to: '700x360', layout: 'wide', density: 'compact' },
  { to: '700x540', layout: 'wide', density: 'full' },
  { to: '700x539', layout: 'wide', density: 'compact' },
  { to: '800x800', layout: 'phone', density: null },
  { to: '1366x650', layout: 'wide', density: 'full', unit: 1.08 },
  { to: '768x1024', layout: 'phone', density: null, unit: 1.46 },
];

const readLayout = (page) =>
  page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return null;
    return {
      screen: root.getAttribute('data-screen'),
      layout: root.getAttribute('data-layout'),
      density: root.getAttribute('data-density'),
      large: root.getAttribute('data-large-text'),
    };
  }, ROOT);

const sayLayout = (l) => (l === null ? 'no root' : `data-layout ${l.layout}, data-density ${l.density === null ? 'absent' : l.density}, data-large-text ${l.large}`);
const wantLayout = (w) => `data-layout is ${w.layout} and data-density is ${w.density === null ? 'absent' : w.density}`;

// Waits until the root reports the wanted layout (React re-renders on the media query's change event, a moment
// after the resize), then two frames more so sizes read afterwards are the new ones. False when it never does.
async function settleLayout(page, want) {
  const ok = await page
    .waitForFunction(
      ([sel, layout, density]) => {
        const root = document.querySelector(sel);
        return root !== null && root.getAttribute('data-layout') === layout && root.getAttribute('data-density') === density;
      },
      [ROOT, want.layout, want.density],
      { timeout: 3000 },
    )
    .then(() => true, () => false);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  return ok;
}

async function checkUnit(ctx, page, label, unit) {
  const uPx = await unitPx(page, 'u');
  const tPx = await unitPx(page, 't');
  ctx.check(`${label}: one layout unit is ${unit}px`, Math.abs(uPx - unit) <= UNIT_TOLERANCE, `--u measures ${uPx}px`);
  ctx.check(`${label}: the text unit equals the layout unit`, Math.abs(tPx - uPx) <= 0.001, `--t measures ${tPx}px, --u ${uPx}px`);
}

async function checkLayout(ctx, page, label, presetName) {
  const want = LAYOUTS[presetName];
  const got = await readLayout(page);
  ctx.check(`${label}: ${wantLayout(want)}`, got !== null && got.layout === want.layout && got.density === want.density, sayLayout(got));
  ctx.check(`${label}: data-large-text is off`, got !== null && got.large === 'off', sayLayout(got));
  if (want.unit !== null) await checkUnit(ctx, page, label, want.unit);
}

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

async function checkScreen(ctx, page, label, screen, presetName) {
  await checkLayout(ctx, page, label, presetName);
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

// The presets the full walk below does not open: the layout and the units on the setup root and on the play root.
async function layoutAtPreset(ctx, preset) {
  const { page, context, errors } = await ctx.openPage(ctx, preset);
  try {
    await checkLayout(ctx, page, `${preset} setup`, preset);
    await startGame(page);
    await checkLayout(ctx, page, `${preset} play`, preset);
    ctx.check(`${preset}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// One page, opened as the 390 by 844 phone and never reloaded, resized through RESIZES on the setup screen and
// turned on its side once more on the play screen.
async function resizeWalk(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone');
  const resize = async (name) => {
    const [width, height] = name.split('x').map(Number);
    await page.setViewportSize({ width, height });
  };
  try {
    await page.evaluate(() => {
      window.__shellSamePage = true;
    });
    const opened = await readLayout(page);
    ctx.check('resize: the page opens at 390x844 in the phone layout', opened !== null && opened.layout === 'phone' && opened.density === null, sayLayout(opened));

    for (const step of RESIZES) {
      await resize(step.to);
      const settled = await settleLayout(page, step);
      const got = await readLayout(page);
      ctx.check(`resize to ${step.to}: ${wantLayout(step)}`, settled && got !== null && got.screen === 'setup', sayLayout(got));
      if (step.unit !== undefined) await checkUnit(ctx, page, `resize to ${step.to}`, step.unit);
    }

    await resize('390x844');
    await settleLayout(page, LAYOUTS.phone);
    await startGame(page);
    await resize('844x390');
    const settled = await settleLayout(page, LAYOUTS.phoneWide);
    const got = await readLayout(page);
    ctx.check(`resize to 844x390 on the play screen: ${wantLayout(LAYOUTS.phoneWide)}`, settled && got !== null && got.screen === 'play', sayLayout(got));

    const samePage = await page.evaluate(() => window.__shellSamePage === true);
    ctx.check('resize: the page was never reloaded', samePage, 'the mark set before the first resize is gone');
    ctx.check('resize: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The type (D-04, D-07, T-06.1-03): after the fonts settle, the self-hosted faces are loaded, the setup title is set in
// Cinzel, and every request the page made (the page itself, its script, style and font files) came from its own origin.
async function typeIsSelfHosted(ctx, preset) {
  const { page, context, errors } = await ctx.openPage(ctx, preset);
  try {
    const seen = await page.evaluate(async () => {
      await document.fonts.ready;
      const h1 = document.querySelector('[data-screen="setup"] h1');
      const loaded = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replaceAll('"', '')} ${f.weight} ${f.style}`);
      return {
        cinzel: document.fonts.check('700 32px Cinzel'),
        alegreya: document.fonts.check('400 18px "Alegreya Sans"'),
        h1Family: h1 ? getComputedStyle(h1).fontFamily : null,
        loaded,
        origin: location.origin,
        requests: performance.getEntriesByType('resource').map((e) => e.name).concat(performance.getEntriesByType('navigation').map((e) => e.name)),
      };
    });
    ctx.check(`${preset} setup: Cinzel 700 is loaded`, seen.cinzel && seen.loaded.some((f) => /^Cinzel 700 normal$/.test(f)), `check ${seen.cinzel}, loaded ${seen.loaded.join(', ')}`);
    ctx.check(`${preset} setup: Alegreya Sans 400 is loaded`, seen.alegreya && seen.loaded.some((f) => /^Alegreya Sans 400 normal$/.test(f)), `check ${seen.alegreya}, loaded ${seen.loaded.join(', ')}`);
    ctx.check(`${preset} setup: the title is set in Cinzel`, seen.h1Family !== null && /^"?Cinzel"?\s*,/.test(seen.h1Family), `h1 font-family ${seen.h1Family}`);
    const foreign = seen.requests.filter((n) => !n.startsWith('data:') && new URL(n).origin !== seen.origin);
    ctx.check(`${preset} setup: every request has the page's own origin`, seen.requests.length > 0 && foreign.length === 0, `foreign: ${foreign.join(', ')}`);
    ctx.check(`${preset} setup: the font files were fetched from the page's own origin`, seen.requests.filter((n) => /\.woff2(\?|$)/.test(n)).length >= 2, `requests: ${seen.requests.join(', ')}`);
    ctx.check(`${preset} setup: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function shell(ctx) {
  const game = findScenario('shortGame');
  ctx.check('a short game to the end screen was found', game !== null);
  if (game === null) return;

  for (const preset of ['phone', 'projector']) await typeIsSelfHosted(ctx, preset);

  for (const preset of ['phone', 'projector']) {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
    try {
      await checkScreen(ctx, page, `${preset} setup`, 'setup', preset);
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
      await checkScreen(ctx, page, `${preset} play`, 'play', preset);
      const drawCard = await reach(page.locator('#draw-card'));
      ctx.check(`${preset} play: the draw button can be brought into the window by scrolling the root`, inWindow(drawCard), where(drawCard));

      await playOut(page, game.steps);
      await page.waitForSelector('[data-screen="end"]', { timeout: 5000 });
      await checkScreen(ctx, page, `${preset} end`, 'end', preset);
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

  for (const preset of ['phoneSmall', 'tablet', 'shortWide', 'phoneWide', 'laptop']) await layoutAtPreset(ctx, preset);
  await resizeWalk(ctx);
}
