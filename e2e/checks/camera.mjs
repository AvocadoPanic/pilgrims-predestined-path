// Board camera group: the board is shown through a zoomed view that keeps the active pilgrim in the middle.
// The reducer runs beside the page (the mirror driver), so every check knows which space the view must be on.
//
// Parts: the view follows the pilgrim on the phone and at 1080p; a resize re-centers at once; with reduced motion
// nothing glides; a touch drag, a wheel and the arrow keys pan the view and the next Draw or Home brings it back;
// and the smoothness spike times a long glide under 4x CPU throttle on both presets.
// With --out <dir> the spike's numbers are also written to <dir>/camera-glide.json.
// The look group (plan 06-18) reuses the page helpers and the spike through the named exports.
// Graphics (plan 06.1-22, D-01, D-13): every page this group opens is pinned to Classic, because the checks read the SVG board
// (the zoomed view's transform, the token under the pointer) and the Phase 6 camera (src/ui/camera.js, BoardViewport.jsx), which
// the 3D road does not use; its own camera is measured by the cinematic group.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { startGame, draw, passTurn, continueCard, unitPx } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { PLAY } from '../../src/content/copy.js';
import { TEXT_MUTED } from '../../src/ui/tokens.js';

const VIEW = '[data-camera-target]';
const BOARD_W = 920;
const ZOOM = 1.75;
const ZOOM_TOLERANCE = 0.02;
// How far from the middle of the view the active token may sit, as a share of the view, on each axis.
const CENTER_SHARE = 0.1;
const EDGE_PX = 1;
const TURNS = 6;
// The smoothness spike (RESEARCH Pattern 3 quality gate). The limit is fixed; a slow glide fails, it is not raised.
// Option A, the user's decision of 2026-12-06: the gate judges the glide's own frames, from the first frame in
// which the stage is seen to move. The frame that carries the draw (React's click handler, which the build before
// the camera has too) is recorded beside it, never judged here; it is its own item in .planning/WINDOWS.md.
export const THROTTLE = 4;
const RECORD_MS = 1300;
export const GAP_LIMIT_MS = 100;
const LONG_JUMP = 60;
const SEEDS = 5000;
// With reduced motion no animation may last longer than this.
const REDUCED_LIMIT_MS = 200;

// Page-side helpers, installed once per page. window.__cam.read() says where the view, the stage (the whole zoomed
// board) and the active token are. Positions are in CSS px from the top left corner of the view's inner box, so
// x and y of the stage are the camera's translate as painted, mid-glide included.
export const install = (page) =>
  page.evaluate((sel) => {
    // An inline duration in ms; NaN when the stage has none.
    const ms = (text) => (text.endsWith('ms') ? parseFloat(text) : text.endsWith('s') ? parseFloat(text) * 1000 : NaN);
    const read = () => {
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
        ms: ms(stage.style.transitionDuration),
        running: stage.getAnimations().filter((a) => a.playState === 'running').length,
      };
    };
    // The longest animation on the page while the watch runs, by its end time in ms.
    const watch = () => {
      const seen = { longest: 0, count: 0, stop: false };
      const tick = () => {
        for (const a of document.getAnimations()) {
          const timing = a.effect ? a.effect.getComputedTiming() : null;
          const end = timing ? Number(timing.endTime) : 0;
          seen.count += 1;
          if (end > seen.longest) seen.longest = end;
        }
        if (!seen.stop) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      return seen;
    };
    window.__cam = { read, watch };
  }, VIEW);

export const readCamera = (page) => page.evaluate(() => window.__cam.read());
const twoFrames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

// Waits until the view says it is on the wanted space and no glide is running, then two frames so the stage is
// painted where it belongs.
export async function settle(page, index) {
  const ok = await page
    .waitForFunction(
      (want) => {
        const c = window.__cam.read();
        return c !== null && c.index === String(want) && c.running === 0;
      },
      index,
      { timeout: 4000 },
    )
    .then(() => true, () => false);
  await twoFrames(page);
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
      `, ${c.activeTokens} active token(s), data-camera-target ${c.index}, transition ${c.ms}ms, ${c.running} running`;

export const activeSpace = (m) => m.state.players[m.state.cur].position;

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
  page.evaluate(([sel, muted]) => {
    const texts = [...document.querySelectorAll(`${sel} svg text[font-size="7"][fill="${muted}"]`)];
    const heights = texts.map((t) => t.getBoundingClientRect().height);
    return { count: texts.length, least: heights.length > 0 ? Math.min(...heights) : 0 };
  }, [VIEW, TEXT_MUTED]);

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

// One tap, on the page and in the mirror: draw, Continue on a question card, or pass the turn.
export async function tap(page, m) {
  const ts = m.state.ts;
  if (ts === 'draw') {
    await draw(page);
    m.draw();
    return 'draw';
  }
  if (ts === 'question') {
    await continueCard(page);
    m.cont();
    return 'Continue';
  }
  await passTurn(page);
  m.pass();
  return 'pass';
}

// Runs act while watching every animation on the page, and returns the longest one seen.
async function longestAnimation(page, act) {
  await page.evaluate(() => {
    window.__seen = window.__cam.watch();
  });
  await act();
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    window.__seen.stop = true;
    return { longest: window.__seen.longest, count: window.__seen.count };
  });
}

// The view follows the active pilgrim through TURNS draws and turn changes. Runs with reduced motion, the
// setting of every context that does not ask for motion, so the first draw is also the reduced-motion check.
async function follow(ctx, preset, game, leastLabelPx) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'classic' });
  try {
    const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await install(page);
    await checkZoom(ctx, page, preset, leastLabelPx);
    await checkCentered(ctx, page, `${preset} after Start`, m);

    let draws = 0;
    for (let n = 0; n < 40 && m.state.phase === 'play' && (draws < TURNS || m.state.ts !== 'draw'); n++) {
      let what;
      if (draws === 0) {
        const seen = await longestAnimation(page, async () => {
          what = await tap(page, m);
        });
        ctx.check(
          `${preset} reduced motion: nothing animates for longer than ${REDUCED_LIMIT_MS}ms after a draw`,
          seen.longest <= REDUCED_LIMIT_MS,
          `the longest animation seen lasts ${seen.longest}ms (${seen.count} sample(s))`,
        );
      } else {
        what = await tap(page, m);
      }
      if (what === 'draw') draws += 1;
      await checkCentered(ctx, page, `${preset} after ${what} ${draws}`, m);
    }
    ctx.check(`${preset}: ${TURNS} draws and turn changes were played`, draws === TURNS && m.state.ts === 'draw', `${draws} draw(s), turn state ${m.state.ts}, phase ${m.state.phase}`);
    ctx.check(`${preset}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// 390 by 844 resized to 390 by 750, the stand-in for a phone toolbar moving (RESEARCH Pitfall 5). Motion is on,
// so a view that glided to its new place would be caught: the place is read inside the frame of the resize.
async function resize(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, motion: true, graphics: 'classic' });
  try {
    const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await install(page);
    await tap(page, m);
    await settle(page, activeSpace(m));
    const before = await readCamera(page);
    ctx.check('resize: the draw before it was a glide', before !== null && before.ms >= 450 && before.ms <= 1100, say(before));

    // A second observer, made after the app's own, so it runs after it in the same frame.
    await page.evaluate((sel) => {
      const view = document.querySelector(sel);
      const was = view.clientHeight;
      window.__atResize = null;
      const sizes = new ResizeObserver(() => {
        if (window.__atResize === null && view.clientHeight !== was) window.__atResize = window.__cam.read();
      });
      sizes.observe(view);
    }, VIEW);
    await page.setViewportSize({ width: 390, height: 750 });
    const resized = await page.waitForFunction(() => window.__atResize !== null, null, { timeout: 4000 }).then(() => true, () => false);
    const at = await page.evaluate(() => window.__atResize);
    ctx.check('resize to 390x750: the board viewport changed size', resized && at !== null && before !== null && at.h !== before.h, `before: ${say(before)}; in the frame of the resize: ${say(at)}`);
    ctx.check('resize to 390x750: the active token is centered in the frame of the resize', centered(at), say(at));
    ctx.check('resize to 390x750: the stage transition is 0ms for that update', at !== null && at.ms === 0 && at.running === 0, say(at));
    await twoFrames(page);
    const after = await readCamera(page);
    ctx.check('resize to 390x750: the active token is still centered two frames later', centered(after) && after.running === 0, say(after));
    ctx.check('resize: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Where the page could scroll: the document and the screen root, which scrolls inside itself.
const scrolls = (page) =>
  page.evaluate(() => {
    const root = document.querySelector('[data-screen]');
    return { doc: document.scrollingElement ? document.scrollingElement.scrollTop : 0, root: root ? root.scrollTop : 0 };
  });

// Waits until the stage is somewhere other than at (or a timeout), then two frames.
async function movedFrom(page, at) {
  await page
    .waitForFunction((was) => {
      const c = window.__cam.read();
      return c !== null && (Math.abs(c.x - was.x) > 0.5 || Math.abs(c.y - was.y) > 0.5);
    }, { x: at.x, y: at.y }, { timeout: 2000 })
    .catch(() => {});
  await twoFrames(page);
  return readCamera(page);
}

// One axis of a pan: the stage moved by want CSS px, or as far as the board edge allows in that direction.
function pannedBy(before, after, axis, want) {
  const size = axis === 'x' ? 'sw' : 'sh';
  const view = axis === 'x' ? 'w' : 'h';
  const lo = before[view] - before[size];
  const goal = Math.min(0, Math.max(lo, before[axis] + want));
  return Math.abs(after[axis] - goal) <= EDGE_PX;
}

// The phone: a one-finger drag through CDP touch events pans the view 1:1 without scrolling the page; a 4px touch
// is a tap and leaves the view alone; the next Draw brings the view back to the active pilgrim (D-04).
async function drag(ctx, game) {
  const { page, context, cdp, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, graphics: 'classic' });
  try {
    const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await install(page);
    await settle(page, activeSpace(m));
    await page.evaluate((sel) => {
      const seen = { down: [], move: 0, up: 0, cancel: 0 };
      window.__pointers = seen;
      const view = document.querySelector(sel);
      view.addEventListener('pointerdown', (e) => seen.down.push(e.pointerType), true);
      view.addEventListener('pointermove', () => (seen.move += 1), true);
      view.addEventListener('pointerup', () => (seen.up += 1), true);
      document.addEventListener('pointercancel', () => (seen.cancel += 1), true);
    }, VIEW);
    const box = await page.locator(VIEW).boundingBox();
    const cx = Math.round(box.x + box.width / 2), cy = Math.round(box.y + box.height / 2);
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });

    // A finger moving down 10 times 20px pulls the board down 200px: the view looks further up the path.
    const scrollBefore = await scrolls(page);
    const before = await readCamera(page);
    await touch('touchStart', cx, cy);
    for (let i = 1; i <= 10; i++) await touch('touchMove', cx, cy + i * 20);
    await touch('touchEnd');
    const after = await movedFrom(page, before);
    const pointers = await page.evaluate(() => window.__pointers);
    const scrollAfter = await scrolls(page);
    ctx.check(
      'phone drag: a 200px touch drag moves the board 200px, or to the board edge',
      before !== null && after !== null && after.y !== before.y && pannedBy(before, after, 'y', 200) && pannedBy(before, after, 'x', 0),
      `before: ${say(before)}; after: ${say(after)}`,
    );
    ctx.check('phone drag: the drag reached the board as touch pointer events', pointers.down.length === 1 && pointers.down[0] === 'touch' && pointers.move >= 10 && pointers.up === 1, JSON.stringify(pointers));
    ctx.check('phone drag: no pointercancel fired', pointers.cancel === 0, JSON.stringify(pointers));
    ctx.check('phone drag: the page did not scroll', scrollAfter.doc === 0 && scrollBefore.doc === 0 && scrollAfter.root === scrollBefore.root, `before ${JSON.stringify(scrollBefore)}, after ${JSON.stringify(scrollAfter)}`);
    ctx.check('phone drag: the view stays where the drag left it', after !== null && after.ms === 0 && after.running === 0, say(after));

    // A touch that moves 4px is a tap: nothing moves.
    await touch('touchStart', cx, cy);
    await touch('touchMove', cx + 4, cy);
    await touch('touchEnd');
    await page.waitForTimeout(150);
    await twoFrames(page);
    const tapped = await readCamera(page);
    ctx.check('phone tap: a 4px touch leaves the view where it was', tapped !== null && after !== null && tapped.x === after.x && tapped.y === after.y, `before: ${say(after)}; after: ${say(tapped)}`);

    // The next Draw brings the view back to the active pilgrim.
    if (m.state.ts !== 'draw') throw new Error(`expected a draw turn, the turn state is ${m.state.ts}`);
    await tap(page, m);
    await checkCentered(ctx, page, 'phone snap-back: after the next draw', m);
    ctx.check('phone drag: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The fewest taps that end in a draw leaving the active pilgrim on its space (a trapped pilgrim drawing the wrong
// color), so the target does not change and only the Draw tap itself can bring a dragged view back.
function findStillDraw() {
  let best = null;
  for (let seed = 1; seed <= SEEDS && best === null; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: 2 });
    const steps = [];
    for (let n = 0; n < 120 && m.state.phase === 'play'; n++) {
      const s = m.state;
      if (s.ts === 'draw') {
        const who = s.cur;
        const from = s.players[who].position;
        m.draw();
        if (m.state.cur === who && m.state.players[who].position === from && m.state.phase === 'play') {
          best = { code, steps: [...steps], at: from };
          break;
        }
        steps.push('draw');
      } else if (s.ts === 'question') {
        m.cont();
        steps.push('cont');
      } else {
        m.pass();
        steps.push('pass');
      }
    }
  }
  return best;
}

// The phone: drag the board, then make a draw that leaves the active pilgrim where it is. The view must still come
// back to the pilgrim, which proves the Draw tap itself snaps back (snapKey), not only a new target.
async function snapInPlace(ctx, still) {
  const { page, context, cdp, errors } = await ctx.openPage(ctx, 'phone', { seed: still.code, graphics: 'classic' });
  try {
    const m = mirror({ code: still.code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    await install(page);
    for (let i = 0; i < still.steps.length; i++) await tap(page, m);
    await settle(page, activeSpace(m));
    const rest = await readCamera(page);
    const box = await page.locator(VIEW).boundingBox();
    const cx = Math.round(box.x + box.width / 2), cy = Math.round(box.y + box.height / 2);
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    // Up and left or down and right, whichever has room, so the drag is sure to move the view.
    const sx = rest !== null && rest.x > (rest.w - rest.sw) / 2 ? -20 : 20;
    const sy = rest !== null && rest.y > (rest.h - rest.sh) / 2 ? -20 : 20;
    await touch('touchStart', cx, cy);
    for (let i = 1; i <= 10; i++) await touch('touchMove', cx + i * sx, cy + i * sy);
    await touch('touchEnd');
    const moved = await movedFrom(page, rest);
    ctx.check('phone snap-back in place: the drag moved the view off the pilgrim', moved !== null && rest !== null && (moved.x !== rest.x || moved.y !== rest.y), `before: ${say(rest)}; after: ${say(moved)}`);
    const who = m.state.cur;
    await tap(page, m);
    const stayed = m.state.cur === who && activeSpace(m) === still.at;
    ctx.check(`phone snap-back in place: the draw left the active pilgrim on space ${still.at}`, stayed, `active pilgrim ${m.state.cur} on space ${activeSpace(m)}`);
    const back = await checkCentered(ctx, page, 'phone snap-back in place: after a draw that does not move the pilgrim', m);
    ctx.check('phone snap-back in place: the view is back where it rested before the drag', back !== null && rest !== null && Math.abs(back.x - rest.x) <= EDGE_PX && Math.abs(back.y - rest.y) <= EDGE_PX, `at rest: ${say(rest)}; after the draw: ${say(back)}`);
    ctx.check('phone snap-back in place: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The projector: a mouse wheel over the board pans it; with the board focused the arrow keys pan by 48px and Home
// brings the view back; the board's accessible name is the copy string.
async function wheelAndKeys(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'projector', { seed: game.code, graphics: 'classic' });
  try {
    const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await install(page);
    await settle(page, activeSpace(m));
    const named = await page.getByRole('group', { name: PLAY.boardLabel, exact: true }).count();
    const label = await page.locator(VIEW).getAttribute('aria-label');
    ctx.check('projector: the board viewport\'s accessible name is the board label', named === 1 && label === PLAY.boardLabel, `aria-label ${JSON.stringify(label)}, ${named} group(s) by that name`);

    const rest = await readCamera(page);
    const box = await page.locator(VIEW).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const scrollBefore = await scrolls(page);
    // Scroll right and up: the view looks right and up the path, so the board moves left and down.
    await page.mouse.wheel(120, -120);
    const wheeled = await movedFrom(page, rest);
    const scrollAfter = await scrolls(page);
    ctx.check(
      'projector wheel: a wheel over the board pans it by the wheel deltas, or to the board edge',
      rest !== null && wheeled !== null && (wheeled.x !== rest.x || wheeled.y !== rest.y) && pannedBy(rest, wheeled, 'x', -120) && pannedBy(rest, wheeled, 'y', 120),
      `before: ${say(rest)}; after: ${say(wheeled)}`,
    );
    ctx.check('projector wheel: the page did not scroll', scrollAfter.doc === 0 && scrollAfter.root === scrollBefore.root, `before ${JSON.stringify(scrollBefore)}, after ${JSON.stringify(scrollAfter)}`);

    await page.locator(VIEW).focus();
    const focused = await page.evaluate((sel) => document.activeElement === document.querySelector(sel), VIEW);
    ctx.check('projector keys: the board viewport takes focus', focused);
    await page.keyboard.press('ArrowRight');
    const right = await movedFrom(page, wheeled);
    ctx.check(
      'projector keys: ArrowRight moves the view 48px to the right, or to the board edge',
      wheeled !== null && right !== null && right.x !== wheeled.x && pannedBy(wheeled, right, 'x', -48) && pannedBy(wheeled, right, 'y', 0),
      `before: ${say(wheeled)}; after: ${say(right)}`,
    );
    await page.keyboard.press('ArrowUp');
    const up = await movedFrom(page, right);
    ctx.check(
      'projector keys: ArrowUp moves the view 48px up, or to the board edge',
      right !== null && up !== null && pannedBy(right, up, 'y', 48) && pannedBy(right, up, 'x', 0),
      `before: ${say(right)}; after: ${say(up)}`,
    );
    await page.keyboard.press('Home');
    await movedFrom(page, up);
    await settle(page, activeSpace(m));
    const home = await readCamera(page);
    ctx.check(
      'projector keys: Home brings the view back to the active pilgrim',
      centered(home) && rest !== null && Math.abs(home.x - rest.x) <= EDGE_PX && Math.abs(home.y - rest.y) <= EDGE_PX,
      `at rest: ${say(rest)}; after Home: ${say(home)}`,
    );

    // The next Draw brings a panned view back too.
    await page.keyboard.press('ArrowRight');
    await movedFrom(page, home);
    if (m.state.ts !== 'draw') throw new Error(`expected a draw turn, the turn state is ${m.state.ts}`);
    await tap(page, m);
    await checkCentered(ctx, page, 'projector snap-back: after the next draw', m);
    ctx.check('projector wheel and keys: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The fewest taps that end in a draw moving the active pilgrim at least LONG_JUMP spaces (a character card).
export function findLongJump() {
  let best = null;
  for (let seed = 1; seed <= SEEDS && (best === null || best.draws > 1); seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: 2 });
    const steps = [];
    let draws = 0;
    const cap = best === null ? 12 : best.draws - 1;
    while (m.state.phase === 'play' && draws < cap) {
      const s = m.state;
      if (s.ts === 'draw') {
        const who = s.cur;
        const from = s.players[who].position;
        m.draw();
        draws += 1;
        const to = m.state.players[who].position;
        if (Math.abs(to - from) >= LONG_JUMP) {
          best = { code, steps: [...steps], draws, from, to };
          break;
        }
        steps.push('draw');
      } else if (s.ts === 'question') {
        m.cont();
        steps.push('cont');
      } else {
        m.pass();
        steps.push('pass');
      }
    }
  }
  return best;
}

// The spike: with motion on and the CPU throttled, record every animation frame for RECORD_MS from the draw
// that makes the long jump. Returns the numbers; the caller judges them.
export async function recordGlide(ctx, preset, jump) {
  const { page, context, cdp, errors } = await ctx.openPage(ctx, preset, { seed: jump.code, motion: true, graphics: 'classic' });
  try {
    const m = mirror({ code: jump.code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    await install(page);
    for (let i = 0; i < jump.steps.length; i++) await tap(page, m);
    await settle(page, activeSpace(m));
    const before = await readCamera(page);

    await cdp.send('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
    await page.evaluate((ms) => {
      const rec = { t0: null, stamps: [], places: [], done: false };
      window.__glide = rec;
      document.addEventListener('click', () => { rec.t0 = performance.now(); }, { capture: true, once: true });
      const tick = (now) => {
        const c = window.__cam.read();
        rec.stamps.push(now);
        rec.places.push(c ? `${c.x.toFixed(2)},${c.y.toFixed(2)}` : '');
        if (rec.t0 !== null && now - rec.t0 >= ms) rec.done = true;
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, RECORD_MS);
    await tap(page, m);
    await page.waitForFunction(() => window.__glide.done === true, null, { timeout: 20000 });
    const rec = await page.evaluate(() => window.__glide);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const settled = await settle(page, activeSpace(m));
    const after = await readCamera(page);

    // Frames from the last one before the draw to the end of the record; a gap is the time between two of them.
    let first = 0;
    for (let i = 0; i < rec.stamps.length; i++) if (rec.stamps[i] <= rec.t0) first = i;
    const stamps = rec.stamps.slice(first);
    const places = rec.places.slice(first);
    const gaps = [];
    for (let i = 1; i < stamps.length; i++) gaps.push(Math.round((stamps[i] - stamps[i - 1]) * 10) / 10);
    // For the record only, never judged: the largest gap from the tap, which includes the frame that carries the
    // draw itself.
    const largest = Math.max(0, ...gaps);
    // Judged (option A): the largest gap from the first frame in which the stage is seen at a new place to the end
    // of the record. gaps[i] ends at stamps[i + 1], so gaps.slice(moved) are the gaps after that frame.
    let moved = places.length;
    for (let i = places.length - 1; i >= 1; i--) if (places[i] !== places[i - 1]) moved = i;
    const whileMoving = Math.max(0, ...gaps.slice(moved));
    // How long the judged part of the record runs, so a window too short to hold the glide cannot pass.
    const movingSpanMs = moved < stamps.length ? Math.round(stamps[stamps.length - 1] - stamps[moved]) : 0;
    return {
      preset,
      seed: jump.code,
      from: jump.from,
      to: jump.to,
      throttle: THROTTLE,
      recordMs: RECORD_MS,
      frames: stamps.length,
      largestGapMs: largest,
      largestGapAtMs: Math.round(stamps[gaps.indexOf(largest) + 1] - rec.t0),
      largestGapWhileMovingMs: whileMoving,
      movingFromMs: moved < stamps.length ? Math.round(stamps[moved] - rec.t0) : null,
      movingSpanMs,
      placesSeen: new Set(places).size,
      glideMs: after === null ? null : after.ms,
      gapsMs: gaps,
      before,
      after,
      settled,
      errors,
    };
  } finally {
    await context.close();
  }
}

async function smooth(ctx, jump, results) {
  for (const preset of ['phone', 'projector']) {
    const r = await recordGlide(ctx, preset, jump);
    results.push(r);
    const told =
      `largest frame gap while the stage moves ${r.largestGapWhileMovingMs}ms, over ${r.movingSpanMs}ms from its first move ${r.movingFromMs}ms after the draw; ` +
      `not judged here: ${r.largestGapMs}ms from the tap, ending ${r.largestGapAtMs}ms after it (the draw frame); ` +
      `${r.frames} frames in ${r.recordMs}ms, glide ${r.glideMs}ms from space ${r.from} to ${r.to}, the stage was seen in ${r.placesSeen} places`;
    ctx.check(`${preset} glide: the view glides for 450 to 1100ms and ends centered on space ${r.to}`, r.settled && r.glideMs >= 450 && r.glideMs <= 1100 && r.placesSeen >= 5 && centered(r.after), `${told}; ${say(r.after)}`);
    ctx.check(
      `${preset} glide: once the stage moves, the largest frame gap at ${THROTTLE}x CPU throttle is at most ${GAP_LIMIT_MS}ms`,
      r.movingFromMs !== null && r.movingSpanMs >= r.glideMs && r.largestGapWhileMovingMs <= GAP_LIMIT_MS,
      told,
    );
    ctx.check(`${preset} glide: no page error`, r.errors.length === 0, r.errors.join(' | '));
  }
}

export default async function camera(ctx) {
  const game = findScenario('firstQuestion');
  ctx.check('a game that reaches a question was found', game !== null);
  if (game === null) return;

  await follow(ctx, 'phone', game, 12);
  await follow(ctx, 'projector', game, 21);
  await resize(ctx, game);
  await drag(ctx, game);
  await wheelAndKeys(ctx, game);
  const still = findStillDraw();
  ctx.check('a draw that leaves the active pilgrim on its space was found', still !== null);
  if (still !== null) await snapInPlace(ctx, still);

  const jump = findLongJump();
  ctx.check(`a draw that moves a pilgrim at least ${LONG_JUMP} spaces was found`, jump !== null);
  if (jump === null) return;
  const results = [];
  try {
    await smooth(ctx, jump, results);
  } finally {
    if (ctx.args.out) writeFileSync(join(ctx.out, 'camera-glide.json'), JSON.stringify(results.map(({ before, after, errors, ...numbers }) => numbers), null, 1));
  }
}
