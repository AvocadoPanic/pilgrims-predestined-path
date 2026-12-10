// Loading group (plan 06.1-09, D-02, D-07): Start never waits for the 3D chunk. While it loads, the board area shows the
// storm backdrop and never the SVG board; after 800ms a plate says BOARD_LOADING as a polite status; when the chunk
// arrives the 3D board takes over and the plate is gone.
//
// Parts:
//   throttled: Graphics high, every Board3D request held for 3 s. Start is accepted at once (the draw button is there
//     within 500 ms of the tap), no SVG board is ever inserted, at 500 ms the plate is absent, the plate then shows as a
//     role status 800 ms after the backdrop appeared, and when the chunk arrives data-tier is high and the plate is gone.
//   narrow: the same at 320 by 568 with Large text; the plate's box lies inside the board area and its one line wraps
//     inside it (scrollWidth does not exceed clientWidth).
//   prefetch: on the setup screen a High choice requests the chunk on its own; with Save-Data (navigator.connection
//     saveData true) it does not, for 3 s.
import { BOARD_LOADING, SETUP } from '../../src/content/copy.js';

const ROOT = '[data-screen="setup"]';
const HELD_MS = 3000;
const BOARD = '[data-camera-target]';

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// Holds every request for the chunk for HELD_MS, then lets it through; counts the requests it saw.
const holdChunk = (seen) => async (page) => {
  page.on('request', (r) => {
    if (/Board3D/.test(r.url())) seen.push(Date.now());
  });
  await page.route(/Board3D/, async (route) => {
    await sleep(HELD_MS);
    await route.continue().catch(() => {});
  });
};

// A MutationObserver that records, from before the app's first script, whether an svg ever appeared inside the board
// wrapper (the gear and sound icons are svgs too, so the wrapper is what is watched), and when the loading backdrop and
// its plate first appeared, so the 800 ms wait is measured from the moment the backdrop shows and not from the tap.
const WATCH_BOARD = () => {
  window.__svgBoardSeen = false;
  window.__loadingAt = null;
  window.__plateAt = null;
  const look = () => {
    if (document.querySelector('[data-camera-target] svg')) window.__svgBoardSeen = true;
    if (window.__loadingAt === null && document.querySelector('[data-board-loading]')) window.__loadingAt = performance.now();
    if (window.__plateAt === null && document.querySelector('[data-board-loading] [role="status"]')) window.__plateAt = performance.now();
  };
  new MutationObserver(look).observe(document, { childList: true, subtree: true, characterData: true });
};

const plateState = (page, text) =>
  page.evaluate((line) => {
    const hits = [...document.querySelectorAll('[role="status"]')].filter((el) => el.textContent === line);
    const area = document.querySelector('[data-board-loading]');
    const plate = hits[0] || null;
    const a = area ? area.getBoundingClientRect() : null;
    const p = plate ? plate.getBoundingClientRect() : null;
    return {
      plates: hits.length,
      area: a && { left: a.left, top: a.top, right: a.right, bottom: a.bottom },
      plate: p && { left: p.left, top: p.top, right: p.right, bottom: p.bottom, scrollWidth: plate.scrollWidth, clientWidth: plate.clientWidth },
      backdrop: area ? area.querySelectorAll('[data-setup-backdrop]').length : 0,
      boardWrapper: document.querySelector('[data-camera-target]') !== null,
      svgBoardSeen: window.__svgBoardSeen === true,
      waitMs: window.__loadingAt !== null && window.__plateAt !== null ? Math.round(window.__plateAt - window.__loadingAt) : null,
      tier: document.querySelector('[data-screen]')?.getAttribute('data-tier') ?? null,
    };
  }, text);

async function held(ctx, label, preset, { large = false } = {}) {
  const seen = [];
  const { page, context, errors } = await ctx.openPage(ctx, preset, { graphics: 'high', init: WATCH_BOARD, beforeGoto: holdChunk(seen) });
  try {
    await page.waitForSelector(ROOT);
    if (large) await page.getByRole('switch', { name: /large text/i }).click();
    const t0 = Date.now();
    await page.getByRole('button', { name: SETUP.start }).click();
    const began = await page.waitForSelector('#draw-card', { state: 'attached', timeout: 500 }).then(() => true, () => false);
    const took = Date.now() - t0;
    ctx.check(`${label}: Start is accepted at once (the draw button is there within 500 ms of the tap)`, began, `${took} ms`);

    // 500 ms after the tap: the backdrop fills the board area, no plate yet.
    const wait = (ms) => page.waitForTimeout(Math.max(0, ms - (Date.now() - t0)));
    await wait(500);
    const early = await plateState(page, BOARD_LOADING);
    ctx.check(`${label}: at 500 ms the board area is the storm backdrop and there is no plate`, early.backdrop === 1 && early.plates === 0 && !early.boardWrapper, JSON.stringify(early));

    // The plate shows, as a status, 800 ms after the backdrop did (a slow first Start moves both, so the wait is measured
    // between the two, and the poll gives the plate until 2500 ms after the tap).
    await page.waitForFunction(() => window.__plateAt !== null, null, { timeout: 2500 }).catch(() => {});
    const mid = await plateState(page, BOARD_LOADING);
    ctx.check(`${label}: the plate says ${JSON.stringify(BOARD_LOADING)} as a status`, mid.plates === 1 && mid.backdrop === 1, JSON.stringify(mid));
    ctx.check(`${label}: the plate came 800 ms after the backdrop (within 700 to 1100 ms)`, mid.waitMs !== null && mid.waitMs >= 700 && mid.waitMs <= 1100, `${mid.waitMs} ms, ${Date.now() - t0} ms after the tap`);
    ctx.check(`${label}: no svg board is inserted while the chunk loads`, !mid.svgBoardSeen && !mid.boardWrapper, JSON.stringify(mid));
    if (large) {
      const inside = mid.plate !== null && mid.area !== null && mid.plate.left >= mid.area.left - 0.5 && mid.plate.right <= mid.area.right + 0.5 && mid.plate.top >= mid.area.top - 0.5 && mid.plate.bottom <= mid.area.bottom + 0.5;
      ctx.check(`${label}: the plate lies inside the board area and its line wraps inside it`, inside && mid.plate.scrollWidth <= mid.plate.clientWidth, JSON.stringify(mid));
    }

    // Then the chunk arrives: the 3D board takes over and the plate is gone.
    const arrived = await page.waitForSelector(`${BOARD}[data-tier="high"]`, { timeout: 15000 }).then(() => true, () => false);
    await page.waitForTimeout(200);
    const done = await plateState(page, BOARD_LOADING);
    ctx.check(`${label}: when the chunk arrives data-tier is high, the plate is gone and no svg board ever showed`, arrived && done.tier === 'high' && done.plates === 0 && !done.svgBoardSeen, JSON.stringify(done));
    ctx.check(`${label}: the chunk was asked for (by the prefetch or by the board)`, seen.length >= 1, `${seen.length} request(s)`);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// With Graphics high the setup screen asks for the chunk by itself when the browser is idle; with Save-Data it does not.
async function prefetch(ctx) {
  const asked = [];
  const a = await ctx.openPage(ctx, 'phone', {
    graphics: 'high',
    beforeGoto: async (page) => {
      page.on('request', (r) => {
        if (/Board3D/.test(r.url())) asked.push(r.url());
      });
    },
  });
  try {
    await a.page.waitForSelector(ROOT);
    const seen = await a.page.waitForRequest(/Board3D/, { timeout: 8000 }).then(() => true, () => false);
    ctx.check('prefetch: on the setup screen, Graphics high asks for the 3D chunk by itself', seen || asked.length > 0, `${asked.length} request(s)`);
    ctx.check('prefetch: the chunk is asked for once', asked.length === 1, `${asked.length} request(s)`);
    ctx.check('prefetch: no page error', a.errors.length === 0, a.errors.join(' | '));
  } finally {
    await a.context.close();
  }

  const saved = [];
  const b = await ctx.openPage(ctx, 'phone', {
    graphics: 'high',
    init: () => {
      Object.defineProperty(navigator, 'connection', { value: { saveData: true, effectiveType: '4g' }, configurable: true });
    },
    beforeGoto: async (page) => {
      page.on('request', (r) => {
        if (/Board3D/.test(r.url())) saved.push(r.url());
      });
    },
  });
  try {
    await b.page.waitForSelector(ROOT);
    const flagged = await b.page.evaluate(() => navigator.connection && navigator.connection.saveData === true);
    await b.page.waitForTimeout(3000);
    ctx.check('prefetch: Save-Data is on in the page', flagged === true, String(flagged));
    ctx.check('prefetch: under Save-Data nothing asks for the chunk while on setup for 3 s', saved.length === 0, `${saved.length} request(s)`);
    ctx.check('prefetch: no page error under Save-Data', b.errors.length === 0, b.errors.join(' | '));
  } finally {
    await b.context.close();
  }
}

export default async function loading(ctx) {
  await held(ctx, 'throttled phone', 'phone');
  await held(ctx, 'throttled 320px Large text', 'phoneSmall', { large: true });
  await prefetch(ctx);
}
