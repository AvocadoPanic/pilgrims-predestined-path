// Board camera group: the board is shown through a zoomed view that keeps the active pilgrim in the middle.
// The reducer runs beside the page (the mirror driver), so every check knows which space the view must be on.
import { startGame, draw, unitPx } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';

const VIEW = '[data-camera-target]';
const BOARD_W = 920;
const ZOOM = 1.75;
const ZOOM_TOLERANCE = 0.02;
// How far from the middle of the view the active token may sit, as a share of the view, on each axis.
const CENTER_SHARE = 0.1;
const EDGE_PX = 1;

// Where the view, the stage (the whole zoomed board) and the active token are. Positions are in CSS px from the
// top left corner of the view's inner box, so x and y of the stage are the camera's translate as painted.
const readCamera = (page) =>
  page.evaluate((sel) => {
    const view = document.querySelector(sel);
    if (!view) return null;
    const stage = view.firstElementChild;
    const v = view.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const left = v.left + view.clientLeft;
    const top = v.top + view.clientTop;
    const disc = view.querySelector('[data-token][data-active="true"] circle');
    const d = disc ? disc.getBoundingClientRect() : null;
    return {
      index: view.getAttribute('data-camera-target'),
      w: view.clientWidth,
      h: view.clientHeight,
      x: s.left - left,
      y: s.top - top,
      sw: s.width,
      sh: s.height,
      token: d ? { x: d.left + d.width / 2 - left, y: d.top + d.height / 2 - top } : null,
      activeTokens: view.querySelectorAll('[data-token][data-active="true"]').length,
    };
  }, VIEW);

// Waits until the view says it is on the wanted space, then two frames so the stage is painted where it belongs.
async function settle(page, index) {
  const ok = await page
    .waitForFunction(([sel, want]) => document.querySelector(sel)?.getAttribute('data-camera-target') === String(want), [VIEW, index], { timeout: 3000 })
    .then(() => true, () => false);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  return ok;
}

// One axis: the token is near the middle of the view, or (a stage smaller than the view) the stage is centered,
// or the stage is at a board edge. An edge only counts when the token is in the view on that edge's side of the
// middle, which is where it ends up when the view could follow it no further. A view stuck in one corner fails.
function axisOk(tokenAt, view, stageAt, stageSize) {
  const off = tokenAt - view / 2;
  if (Math.abs(off) <= CENTER_SHARE * view) return true;
  if (stageSize <= view) return Math.abs(stageAt - (view - stageSize) / 2) <= EDGE_PX;
  if (Math.abs(stageAt) <= EDGE_PX) return off < 0 && tokenAt >= 0;
  if (Math.abs(stageAt - (view - stageSize)) <= EDGE_PX) return off > 0 && tokenAt <= view;
  return false;
}

const centered = (c) => c !== null && c.token !== null && c.activeTokens === 1 && axisOk(c.token.x, c.w, c.x, c.sw) && axisOk(c.token.y, c.h, c.y, c.sh);
const say = (c) =>
  c === null
    ? 'no board viewport'
    : `view ${c.w} by ${c.h}, stage at ${c.x.toFixed(1)}, ${c.y.toFixed(1)} sized ${c.sw.toFixed(1)} by ${c.sh.toFixed(1)}, ` +
      (c.token ? `active token at ${c.token.x.toFixed(1)}, ${c.token.y.toFixed(1)}` : 'no active token') +
      `, ${c.activeTokens} active token(s), data-camera-target ${c.index}`;

const activeSpace = (m) => m.state.players[m.state.cur].position;

async function checkCentered(ctx, page, label, m) {
  const want = activeSpace(m);
  const settled = await settle(page, want);
  const c = await readCamera(page);
  ctx.check(`${label}: data-camera-target is the active pilgrim's space (${want})`, settled && c !== null && c.index === String(want), say(c));
  ctx.check(`${label}: the active token is in the middle of the view, or the view is at a board edge`, centered(c), say(c));
  return c;
}

// The height in CSS px of the board's smallest labels: the landmark names, drawn 7 board units high.
const landmarkLabels = (page) =>
  page.evaluate((sel) => {
    const texts = [...document.querySelectorAll(`${sel} svg text[font-size="7"][fill="#9a8a7a"]`)];
    const heights = texts.map((t) => t.getBoundingClientRect().height);
    return { count: texts.length, least: heights.length > 0 ? Math.min(...heights) : 0 };
  }, VIEW);

async function checkZoom(ctx, page, label, leastLabelPx) {
  const tPx = await unitPx(page, 't');
  const c = await readCamera(page);
  const zoom = c === null ? 0 : c.sw / BOARD_W;
  ctx.check(
    `${label}: the board is drawn at ${ZOOM} text units per board unit`,
    c !== null && Math.abs(zoom - ZOOM * tPx) <= ZOOM_TOLERANCE,
    `stage width ${c === null ? 'none' : c.sw} gives ${zoom.toFixed(4)}px per board unit; ${ZOOM} text units are ${(ZOOM * tPx).toFixed(4)}px`,
  );
  const labels = await landmarkLabels(page);
  ctx.check(
    `${label}: a 7-unit landmark label is at least ${leastLabelPx}px high`,
    labels.count > 0 && labels.least >= leastLabelPx,
    `${labels.count} landmark label(s), the shortest is ${labels.least.toFixed(2)}px high`,
  );
}

export default async function camera(ctx) {
  const game = findScenario('firstQuestion');
  ctx.check('a game that reaches a question was found', game !== null);
  if (game === null) return;

  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code });
  try {
    const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await checkZoom(ctx, page, 'phone', 12);
    await checkCentered(ctx, page, 'phone after Start', m);

    await draw(page);
    m.draw();
    await checkCentered(ctx, page, 'phone after draw 1', m);
    ctx.check('phone: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}
