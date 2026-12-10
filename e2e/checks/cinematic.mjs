// The 3D road group (GFX-01, D-01, D-04): with the stored Graphics choice High the play screen draws a WebGL canvas
// instead of the SVG board, and with Classic it draws the Phase 6 board unchanged.
//
// Parts: on the phone and the projector with Graphics high, a seeded two-pilgrim game plays two draws and the board
// wrapper says data-tier high, keeps its group role, name and tab stop, centers on the same space as the Classic board
// shows for the same state, holds a canvas hidden from assistive technology that is at least 200 by 200 CSS px and not a
// flat color, and the page raises no error; with Graphics classic the board holds an svg and no canvas. The WebGL
// renderer string of each page goes into the group's JSON detail (run with --gl swiftshader for software GL).
//
// Automatic tier (plan 06.1-06, D-02): with Graphics auto the root's data-tier is high or low on a hardware GPU (classic
// on software GL, which the probe refuses) and the board wrapper says the same; with WebGL switched off in the page the
// tier is classic, the board is an svg, and the page raises no error.
//
// Step-down (D-02, D-03): with Graphics high and every animation frame made slow, the root's data-tier reads high, then
// low, then classic, while the turn message and the pilgrim chips stay the same and the stored choice still reads high.
// The wrapper carries data-frame-ms, the rolling median frame time.
//
// Camera (plan 06.1-10, D-09 and D-12): the canvas fills the whole screen behind the app and the wrapper covers only the board
// rectangle; after each draw the view's focus (data-view-focus, the rounded space the camera is on) settles on the active
// pilgrim's space (data-camera-target), gliding there under motion and cutting under reduced motion.
//
// Panning (plan 06.1-10, D-10): on the phone and the projector a 5 px move is a tap and changes nothing, a drag along the road
// moves data-view-focus (ahead when it is dragged down) inside 0 to 133, a drag across the road moves nothing, ArrowUp twice
// reads the active space + 4, Home returns to the active space, a Draw tap after a drag returns the view to the new target
// within 1200 ms, touch-action stays pinch-zoom, and on the projector a wheel step pans while on the phone it does not.
//
// Labels (plan 06.1-11, GFX-05): on the phone and the projector, at normal and Large text, the DOM layer over the road holds at
// most 4 plates (each a token text color, on glass of alpha 0.88 or more, wrapping with no ellipsis, aria-hidden, taking no
// pointer, wholly inside the board rectangle), one numbered marker per pilgrim (the active one ringed), and a hidden list with
// one item per question space in the Classic board's words; under reduced motion nothing fades. Three pilgrims on the start
// stack in 4u steps without covering each other, and after each of six draws (and after a drag and one more draw) the active
// pilgrim's marker is in the central 40 percent across and between 35 and 75 percent down the board rectangle.
//
// Light follows the leader (plan 06.1-13, D-05, GFX-03): the wrapper says data-daylight (2 decimals); on the first turn it
// reads 0.08, in a seeded game where a pilgrim lands past space 100 it reaches at least 0.44 and never decreases over the
// draws that follow, and the top fifth of the board rectangle is brighter in that late game than on the first turn.
//
// Celestial City (plan 06.1-13, GFX-01): the camera leans toward the city, and at view focus 0, 20, 40, 60, 80, 100, 120 and
// 133 (reached with Home and then the arrow keys, 2 spaces a press: a keyboard pan is the method) on the phone and the
// projector the wrapper says data-city-visible true. The follow shot looks steeply down, so the city itself comes into the
// picture only on the last stretch of the road; elsewhere its gold glow sits at the picture's edge, which the group checks
// (data-city-in-frame says which it is, the glow's box is inside the board rectangle and shown only when the city is not).
//
// Walk (plan 06.1-14, D-01): at High and at Low with motion on, a draw that walks 3 or more spaces moves the figurine stone to
// stone, so the walker's marker takes at least two positions between where it was and where it ends (sampled every frame
// from the tap), the wrapper says data-moving true while it walks and false after, the view ends on the active space
// (data-view-focus equals data-camera-target), the canvas is not a flat color and the page raises no error; at Low the view
// centers on the same space as the Classic board, as it does at High.
//
// Fallbacks (D-01): with the 3D chunk request aborted, and with the board's WebGL context lost for good, the session
// ends on the Classic board with no message, no error but the network lines of the aborted URL, and the same game state.
import { startGame, samplePixels, unitPx } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { tap } from './camera.mjs';
import { PLAY, WAYSIDE } from '../../src/content/copy.js';
import { TEXT, TEXT_MUTED, ACCENT, SETBACK } from '../../src/ui/tokens.js';
import { SPACES, QUESTION_IDX } from '../../src/game/board.js';
import { plateText } from '../../src/board3d/plates.js';
import { followPose, projectPoint, roadDirection, CITY_BIAS } from '../../src/board3d/cameraRig.js';
import { spaceXZ, tangentAt, cityPoint } from '../../src/board3d/roadMap.js';

const WRAPPER = '[data-camera-target]';
const DRAWS = 2;
const MIN_CANVAS_PX = 200;
// A flat color has a variance of zero; the lit road, the jewels and the figurines against the dark verge make well more.
const VARIANCE_FLOOR = 0.0005;

// Plays the first DRAWS draws of the game and returns the page state the checks read.
async function play(ctx, preset, game, graphics, extra = {}, beforeStart = null) {
  const { page, context, errors, cdp } = await ctx.openPage(ctx, preset, { seed: game.code, graphics, ...extra });
  if (beforeStart !== null) await beforeStart(page);
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
  let draws = 0;
  for (let n = 0; n < 40 && m.state.phase === 'play' && (draws < DRAWS || m.state.ts !== 'draw'); n++) {
    if ((await tap(page, m)) === 'draw') draws += 1;
  }
  // The world draws its first frames after the chunk loads; give it a moment to settle on the final state.
  await page.waitForTimeout(600);
  return { page, context, errors, cdp, m, draws };
}

// The attributes the app root carries for the tier (rootProps): data-tier is what the session draws, data-graphics the
// stored choice. null before the app has rendered.
const readRoot = (page) =>
  page.evaluate(() => {
    const root = document.querySelector('[data-screen]');
    return root ? { tier: root.getAttribute('data-tier'), graphics: root.getAttribute('data-graphics') } : null;
  });

const readBoard = (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const canvas = el.querySelector(':scope > canvas');
    const r = el.getBoundingClientRect();
    const c = canvas ? canvas.getBoundingClientRect() : null;
    return {
      tier: el.getAttribute('data-tier'),
      role: el.getAttribute('role'),
      label: el.getAttribute('aria-label'),
      tabindex: el.getAttribute('tabindex'),
      target: el.getAttribute('data-camera-target'),
      rect: { x: r.x, y: r.y, width: r.width, height: r.height },
      canvas: canvas ? { hidden: canvas.getAttribute('aria-hidden'), width: c.width, height: c.height } : null,
      svgs: el.querySelectorAll('svg').length,
      failed: el.getAttribute('data-world'),
      frameMs: el.getAttribute('data-frame-ms'),
    };
  }, WRAPPER);

// The GPU the page's WebGL runs on, through the debug renderer extension (hardware: an ANGLE Direct3D11 string on this
// machine; --gl swiftshader: a SwiftShader Vulkan string).
const readRenderer = (page) =>
  page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });

async function high(ctx, preset, game, classicTarget, graphics = 'high') {
  const { page, context, errors, m, draws } = await play(ctx, preset, game, graphics);
  try {
    const renderer = await readRenderer(page);
    ctx.detail[`renderer ${preset}`] = renderer;
    ctx.check(`${preset} ${graphics}: the page has a WebGL2 renderer`, typeof renderer === 'string' && renderer.length > 0, String(renderer));
    ctx.check(`${preset} ${graphics}: ${DRAWS} draws were played`, draws === DRAWS, `${draws} draw(s), phase ${m.state.phase}`);
    const b = await readBoard(page);
    ctx.check(`${preset} ${graphics}: the board wrapper says data-tier ${graphics} and holds a canvas`, b !== null && b.tier === graphics && b.canvas !== null && b.failed === null, JSON.stringify(b));
    if (b === null || b.canvas === null) return;
    ctx.check(`${preset} ${graphics}: the wrapper keeps role group, the board's name and a tab stop; the canvas is hidden from assistive technology`, b.role === 'group' && b.label === PLAY.boardLabel && b.tabindex === '0' && b.canvas.hidden === 'true', JSON.stringify(b));
    ctx.check(
      `${preset} ${graphics}: the canvas is at least ${MIN_CANVAS_PX} by ${MIN_CANVAS_PX} CSS px`,
      b.canvas.width >= MIN_CANVAS_PX && b.canvas.height >= MIN_CANVAS_PX,
      `${Math.round(b.canvas.width)} by ${Math.round(b.canvas.height)}`,
    );
    // The middle of the board: that is where the view keeps the active pilgrim, so the road and its stones are there.
    const w = Math.min(b.rect.width, 600);
    const h = Math.min(b.rect.height, 600);
    const px = await samplePixels(page, { x: b.rect.x + (b.rect.width - w) / 2, y: b.rect.y + (b.rect.height - h) / 2, width: w, height: h });
    ctx.check(`${preset} ${graphics}: the canvas is not a flat color (variance above ${VARIANCE_FLOOR})`, px.variance > VARIANCE_FLOOR, JSON.stringify(px));
    const active = m.state.players[m.state.cur].position;
    ctx.check(`${preset} ${graphics}: the view is centered on the active pilgrim's space and on the space the Classic board centers on`, String(active) === b.target && b.target === classicTarget, `3D ${b.target}, Classic ${classicTarget}, mirror ${active}`);
    // The readout is refreshed twice a second; give the first one time to arrive.
    await page.waitForFunction((sel) => document.querySelector(sel)?.hasAttribute('data-frame-ms'), WRAPPER, { timeout: 5000 }).catch(() => {});
    const ms = Number((await readBoard(page)).frameMs);
    ctx.check(`${preset} ${graphics}: the wrapper carries data-frame-ms, a positive number of milliseconds`, Number.isFinite(ms) && ms > 0 && ms < 1000, String(ms));
    ctx.check(`${preset} ${graphics}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

async function classic(ctx, preset, game) {
  const { page, context, errors, draws } = await play(ctx, preset, game, 'classic');
  try {
    const b = await readBoard(page);
    ctx.check(`${preset} classic: the board holds an svg and no canvas, and data-tier is absent or classic`, b !== null && b.svgs > 0 && b.canvas === null && (b.tier === null || b.tier === 'classic'), JSON.stringify(b));
    ctx.check(`${preset} classic: no page or console error`, errors.length === 0 && draws === DRAWS, `${errors.join(' | ')} (${draws} draw(s))`);
    return b === null ? null : b.target;
  } finally {
    await context.close();
  }
}

// Graphics auto picks the tier from the device before the chunk loads. On a hardware GPU that is high or low, and the
// wrapper agrees with the root; on software GL (--gl swiftshader) the probe refuses the context and the tier is classic.
async function auto(ctx, preset, game) {
  const { page, context, errors } = await play(ctx, preset, game, 'auto');
  try {
    const root = await readRoot(page);
    const b = await readBoard(page);
    const software = ctx.args.gl === 'swiftshader';
    const wanted = software ? ['classic'] : ['high', 'low'];
    ctx.check(`${preset} auto: the root says data-graphics auto`, root !== null && root.graphics === 'auto', JSON.stringify(root));
    ctx.check(`${preset} auto: the root's data-tier is ${wanted.join(' or ')} on ${software ? 'software' : 'hardware'} GL`, root !== null && wanted.includes(root.tier), JSON.stringify(root));
    if (root !== null) ctx.detail[`auto tier ${preset}`] = root.tier;
    if (b === null) {
      ctx.check(`${preset} auto: the board is on the page`, false);
      return;
    }
    ctx.check(`${preset} auto: the board wrapper says the same tier as the root and holds ${software ? 'an svg' : 'a canvas'}`, root !== null && b.tier === root.tier && (software ? b.svgs > 0 && b.canvas === null : b.canvas !== null && b.failed === null), JSON.stringify(b));
    ctx.check(`${preset} auto: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// With getContext answering null for webgl2 and webgl, every setting (even a forced high) ends on the Classic board with
// no error and the same game state.
const NO_WEBGL = () => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    if (typeof type === 'string' && /webgl/i.test(type)) return null;
    return real.call(this, type, ...rest);
  };
};

async function noWebGL(ctx, preset, game, graphics) {
  const { page, context, errors, m, draws } = await play(ctx, preset, game, graphics, { init: NO_WEBGL });
  try {
    const root = await readRoot(page);
    const b = await readBoard(page);
    ctx.check(`${preset} no WebGL, graphics ${graphics}: data-tier is classic and the board is an svg with no canvas`, root !== null && root.tier === 'classic' && b !== null && b.svgs > 0 && b.canvas === null && (b.tier === null || b.tier === 'classic'), JSON.stringify({ root, b }));
    ctx.check(`${preset} no WebGL, graphics ${graphics}: the game played on (${draws} draws) and the page raised no error`, draws === DRAWS && m.state.phase === 'play' && errors.length === 0, `${errors.join(' | ')} (${draws} draw(s))`);
  } finally {
    await context.close();
  }
}

// What the table sees of the game: the turn message and the name of every pilgrim chip (UI-SPEC "Layout: Phone").
const readFacts = (page) =>
  page.evaluate((pilgrims) => {
    const live = document.querySelector('p[aria-live="polite"]');
    return {
      message: live ? live.textContent : null,
      chips: [...document.querySelectorAll(`ul[aria-label="${pilgrims}"] > li[aria-label]`)].map((li) => li.getAttribute('aria-label')),
    };
  }, PLAY.pilgrims);

// Waits until the root says this tier; false when it never does within ms.
const reachesTier = (page, tier, ms) =>
  page
    .waitForFunction((t) => document.querySelector('[data-screen]')?.getAttribute('data-tier') === t, tier, { timeout: ms, polling: 250 })
    .then(() => true, () => false);

// Makes every animation frame slow on purpose: the callback of each requestAnimationFrame first spins for window.__spin ms
// (0 until the test sets it). The scene is GPU bound, so a CPU throttle through the DevTools protocol does not slow its
// frames on a real GPU (measured: a 20x throttle left them at 17 ms); a busy main thread does, on any machine.
const SLOW_FRAMES = () => {
  window.__spin = 0;
  const real = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) =>
    real((t) => {
      const start = performance.now();
      while (performance.now() - start < window.__spin) {
        // spin
      }
      cb(t);
    });
};
// 45 ms of spin makes every interval about 50 ms, over the 36 ms median that counts as slow.
const SPIN_MS = 45;
// Two steps of about 20 s each were measured on this machine; the limit leaves room for a slower one.
const STEP_DOWN_LIMIT_MS = 120000;

async function stepDownCase(ctx, preset, game) {
  const { page, context, errors, m, draws } = await play(ctx, preset, game, 'high', { motion: true, init: SLOW_FRAMES });
  try {
    await page.waitForTimeout(1000);
    const before = await readFacts(page);
    const rootBefore = await readRoot(page);
    ctx.check(`${preset} step-down: the session starts on high with the stored choice high and ${DRAWS} draws played`, rootBefore !== null && rootBefore.tier === 'high' && rootBefore.graphics === 'high' && draws === DRAWS, JSON.stringify({ rootBefore, draws }));
    await page.evaluate((spin) => {
      window.__tiers = [];
      const root = document.querySelector('[data-screen]');
      new MutationObserver(() => window.__tiers.push(root.getAttribute('data-tier'))).observe(root, { attributes: true, attributeFilter: ['data-tier'] });
      window.__spin = spin;
    }, SPIN_MS);
    const started = Date.now();
    const down = await reachesTier(page, 'classic', STEP_DOWN_LIMIT_MS);
    const seconds = Math.round((Date.now() - started) / 1000);
    const seq = await page.evaluate(() => window.__tiers);
    ctx.detail[`step-down ${preset}`] = `${seq.join(' > ')} in ${seconds} s`;
    ctx.check(`${preset} step-down: slow frames take data-tier from high to low to classic, one step at a time (${seconds} s)`, down && JSON.stringify(seq) === JSON.stringify(['low', 'classic']), JSON.stringify(seq));
    await page.evaluate(() => {
      window.__spin = 0;
    });
    await page.waitForTimeout(500);
    const after = await readFacts(page);
    ctx.check(`${preset} step-down: the turn message and the pilgrim chips are the same before and after`, before.message !== null && before.chips.length === game.numP && after.message === before.message && JSON.stringify(after.chips) === JSON.stringify(before.chips), JSON.stringify({ before, after }));
    const b = await readBoard(page);
    const active = m.state.players[m.state.cur].position;
    ctx.check(`${preset} step-down: the Classic board is an svg centered on the same space as before`, b !== null && b.svgs > 0 && b.canvas === null && b.target === String(active), JSON.stringify(b));
    const rootAfter = await readRoot(page);
    const stored = await page.evaluate(() => localStorage.getItem('ppp:graphics'));
    ctx.check(`${preset} step-down: the stored Graphics choice still reads high and the root still says data-graphics high`, stored === 'high' && rootAfter !== null && rootAfter.graphics === 'high', JSON.stringify({ stored, rootAfter }));
    ctx.check(`${preset} step-down: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The one console line a blocked request leaves: the browser's own "Failed to load resource" for the aborted URL.
const NETWORK_LINE = /^Failed to load resource/;

// The 3D chunk request is aborted: Start still plays, the board is the Classic one, and nothing but the network lines of the
// aborted URL (the idle prefetch on setup, then the board's own request) reaches the console.
async function chunkAborted(ctx, preset, game) {
  const lines = [];
  // The route and the console listener are set before the page loads: the setup screen prefetches the chunk when idle
  // (plan 06.1-09), so a route added after load would come too late to stop the first request.
  const { page, context, errors, m, draws } = await play(ctx, preset, game, 'high', {
    beforeGoto: async (p) => {
      p.on('console', (msg) => {
        if (msg.type() === 'error') lines.push({ text: msg.text(), url: msg.location().url });
      });
      await p.route(/Board3D/, (route) => route.abort());
    },
  });
  try {
    const reached = await reachesTier(page, 'classic', 10000);
    const b = await readBoard(page);
    const root = await readRoot(page);
    ctx.check(`${preset} chunk aborted: data-tier ends classic, the board is an svg with no canvas, and the stored choice is untouched`, reached && b !== null && b.svgs > 0 && b.canvas === null && root !== null && root.graphics === 'high', JSON.stringify({ root, b }));
    ctx.check(`${preset} chunk aborted: the game played on, centered on the active pilgrim's space`, draws === DRAWS && b !== null && b.target === String(m.state.players[m.state.cur].position), `${draws} draw(s), ${b === null ? 'no board' : b.target}`);
    const network = lines.filter((l) => NETWORK_LINE.test(l.text) && l.url.includes('Board3D'));
    const other = lines.filter((l) => !(NETWORK_LINE.test(l.text) && l.url.includes('Board3D')));
    // One line for the setup screen's idle prefetch and one for the board's own request: the browser logs each aborted fetch.
    ctx.check(`${preset} chunk aborted: no console error other than the network lines (at most two: the prefetch and the board) for the aborted URL`, other.length === 0 && network.length <= 2 && errors.every((e) => e.startsWith('console: Failed to load resource')), JSON.stringify({ network: network.length, other, errors }));
  } finally {
    await context.close();
  }
}

// The board's WebGL context is lost and never restored: within 5 s the session is on the Classic board, with the same
// turn message and chips, and no error.
async function contextLost(ctx, preset, game) {
  const { page, context, errors, m, draws } = await play(ctx, preset, game, 'high');
  try {
    const facts = await readFacts(page);
    const before = await readBoard(page);
    ctx.check(`${preset} context lost: the 3D board is up before the loss`, before !== null && before.tier === 'high' && before.canvas !== null && draws === DRAWS, JSON.stringify(before));
    await page.evaluate((sel) => {
      const gl = document.querySelector(sel).getContext('webgl2');
      gl.getExtension('WEBGL_lose_context').loseContext();
    }, `${WRAPPER} > canvas`);
    const reached = await reachesTier(page, 'classic', 5000);
    const b = await readBoard(page);
    const after = await readFacts(page);
    ctx.check(`${preset} context lost: within 5 s data-tier is classic and the board is an svg`, reached && b !== null && b.svgs > 0 && b.canvas === null, JSON.stringify(b));
    ctx.check(`${preset} context lost: the game state is unchanged (message, chips and the centered space)`, JSON.stringify(after) === JSON.stringify(facts) && b !== null && b.target === String(m.state.players[m.state.cur].position), JSON.stringify({ facts, after }));
    ctx.check(`${preset} context lost: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The wrapper's data-camera-target and data-view-focus as numbers (null when absent), and the boxes the camera contract is
// about: the canvas against the viewport, and the wrapper (the board rectangle) against the canvas.
const readView = (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const canvas = el.querySelector(':scope > canvas');
    const num = (name) => (el.hasAttribute(name) ? Number(el.getAttribute(name)) : null);
    const box = (n) => {
      const r = n.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    return {
      target: num('data-camera-target'),
      focus: num('data-view-focus'),
      wrapper: box(el),
      canvas: canvas ? box(canvas) : null,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    };
  }, WRAPPER);

// Waits until data-view-focus equals data-camera-target and has for 150 ms; returns the view then (or the last view read).
async function settledView(page, ms) {
  const end = Date.now() + ms;
  let v = await readView(page);
  let since = 0;
  while (Date.now() < end) {
    v = await readView(page);
    if (v !== null && v.focus !== null && v.focus === v.target) {
      if (since === 0) since = Date.now();
      if (Date.now() - since >= 150) return v;
    } else {
      since = 0;
    }
    await page.waitForTimeout(50);
  }
  return v;
}

// Records every value data-view-focus takes from now on, in window.__focusSeen.
const WATCH_FOCUS = (sel) => {
  if (window.__focusWatch) window.__focusWatch.disconnect();
  window.__focusSeen = [];
  const el = document.querySelector(sel);
  window.__focusSeen.push(el.getAttribute('data-view-focus'));
  window.__focusWatch = new MutationObserver(() => window.__focusSeen.push(el.getAttribute('data-view-focus')));
  window.__focusWatch.observe(el, { attributes: true, attributeFilter: ['data-view-focus'] });
};

// Records, every animation frame from now, each different transform the marker of pilgrim `marker` takes and whether the
// wrapper has said data-moving true, in window.__walk.
const WATCH_WALK = ({ marker, sel }) => {
  const wrap = document.querySelector(sel);
  const rec = { seen: [], moving: false, stop: false };
  window.__walk = rec;
  const tick = () => {
    const el = document.querySelector(`[data-marker="${marker}"]`);
    const tx = el ? el.style.transform : '';
    if (tx && rec.seen[rec.seen.length - 1] !== tx) rec.seen.push(tx);
    if (wrap.getAttribute('data-moving') === 'true') rec.moving = true;
    if (!rec.stop) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// Waits until the wrapper says data-moving false after having said true (the walk played), or the limit passes.
const walkEnded = (page, ms) =>
  page
    .waitForFunction(() => window.__walk && window.__walk.moving === true && document.querySelector('[data-camera-target]').getAttribute('data-moving') === 'false', null, { timeout: ms, polling: 50 })
    .then(() => true, () => false);

// Plays draws until one walks 3 or more spaces, then reads what the walk did (plan 06.1-14).
export async function walk(ctx, preset, game, graphics) {
  const label = `${preset} walk (${graphics})`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics, motion: true });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await settledView(page, 4000);
    let found = null;
    for (let n = 0; n < 60 && m.state.phase === 'play' && found === null; n++) {
      if (m.state.ts !== 'draw') {
        await tap(page, m);
        continue;
      }
      const who = m.state.cur;
      const from = m.state.players[who].position;
      const before = m.state.events.length;
      await page.evaluate(WATCH_WALK, { marker: who, sel: WRAPPER });
      await tap(page, m);
      const step = m.state.events.slice(before).find((e) => e.type === 'move' && e.player === who);
      if (!step || step.to - from < 3 || m.state.events.slice(before).some((e) => e.type === 'jump' || e.type === 'shortcut')) {
        await page.evaluate(() => {
          window.__walk.stop = true;
        });
        continue;
      }
      const ended = await walkEnded(page, 8000);
      const during = await page.evaluate(() => window.__walk);
      const view = await settledView(page, 4000);
      await page.evaluate(() => {
        window.__walk.stop = true;
      });
      found = { from, to: step.to, ended, during, view };
    }
    ctx.check(`${label}: a draw walked 3 or more spaces`, found !== null, `phase ${m.state.phase}`);
    if (found === null) return;
    const software = ctx.args.gl === 'swiftshader';
    const intermediate = found.during.seen.length - 2;
    ctx.check(`${label}: the wrapper said data-moving true while it walked, and false after (${found.from} to ${found.to})`, found.during.moving === true && found.ended, JSON.stringify({ moving: found.during.moving, ended: found.ended }));
    ctx.check(`${label}: the walker's marker moved through at least two intermediate positions (${intermediate} seen)`, intermediate >= 2 || (software && intermediate >= 1), JSON.stringify(found.during.seen));
    ctx.check(`${label}: after the move data-view-focus equals data-camera-target`, found.view !== null && found.view.focus !== null && found.view.focus === found.view.target, JSON.stringify(found.view));
    const b = await readBoard(page);
    const w = Math.min(b.rect.width, 600);
    const h = Math.min(b.rect.height, 600);
    const px = await samplePixels(page, { x: b.rect.x + (b.rect.width - w) / 2, y: b.rect.y + (b.rect.height - h) / 2, width: w, height: h });
    ctx.check(`${label}: the canvas is not a flat color after the move (variance above ${VARIANCE_FLOOR})`, px.variance > VARIANCE_FLOOR, JSON.stringify(px));
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

async function follow(ctx, preset, game, motion) {
  const mode = motion ? 'motion' : 'reduced';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    const first = await settledView(page, 4000);
    ctx.check(`${preset} follow (${mode}): the canvas box is the viewport box`, first !== null && first.canvas !== null && Math.abs(first.canvas.x) < 1 && Math.abs(first.canvas.y) < 1 && Math.abs(first.canvas.width - first.viewport.width) < 1 && Math.abs(first.canvas.height - first.viewport.height) < 1, JSON.stringify(first));
    ctx.check(`${preset} follow (${mode}): the wrapper covers only the board rectangle, a part of the canvas, inside the screen`, first !== null && first.canvas !== null && first.wrapper.width * first.wrapper.height < first.canvas.width * first.canvas.height && first.wrapper.x >= -1 && first.wrapper.y >= -1 && first.wrapper.x + first.wrapper.width <= first.viewport.width + 1 && first.wrapper.y + first.wrapper.height <= first.viewport.height + 1, JSON.stringify(first));
    ctx.check(`${preset} follow (${mode}): at the start the view is on the active pilgrim's space`, first !== null && first.focus !== null && first.focus === first.target, JSON.stringify(first));
    let draws = 0;
    let glided = 0;
    for (let n = 0; n < 40 && m.state.phase === 'play' && draws < 3; n++) {
      const before = await readView(page);
      await page.evaluate(WATCH_FOCUS, WRAPPER);
      const kind = await tap(page, m);
      if (kind !== 'draw') continue;
      draws += 1;
      const v = await settledView(page, 4000);
      const seen = await page.evaluate(() => window.__focusSeen);
      const jump = v !== null && before !== null ? Math.abs(v.target - before.focus) : 0;
      ctx.check(`${preset} follow (${mode}): after draw ${draws} data-view-focus equals data-camera-target (${v === null ? 'none' : `${before.focus} to ${v.target}`})`, v !== null && v.focus !== null && v.focus === v.target, JSON.stringify({ before, v, seen }));
      if (motion && jump >= 4) {
        glided += 1;
        ctx.check(`${preset} follow (motion): a jump of ${jump} spaces glides, so data-view-focus passes through a space between (${seen.join(', ')})`, seen.length >= 3 || ctx.args.gl === 'swiftshader', JSON.stringify(seen));
      }
      if (!motion && v !== null && before !== null && jump >= 2) {
        ctx.check(`${preset} follow (reduced): a jump of ${jump} spaces cuts, so data-view-focus goes straight to the new space (${seen.join(', ')})`, seen.length <= 2, JSON.stringify(seen));
      }
    }
    ctx.check(`${preset} follow (${mode}): three draws were played`, draws === 3, `${draws} draw(s)`);
    if (motion && glided === 0) ctx.detail[`follow ${preset} motion`] = 'no draw jumped 4 or more spaces, so no glide was sampled';
    ctx.check(`${preset} follow (${mode}): no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The center of the board rectangle, where a drag starts.
const centerOf = (v) => ({ x: v.wrapper.x + v.wrapper.width / 2, y: v.wrapper.y + v.wrapper.height / 2 });

// A mouse drag of (dx, dy) from (x, y), in steps, then a frame for the view to take it.
async function dragBy(page, x, y, dx, dy) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(250);
}

// Reads the view after a short wait, so the last frame has been drawn.
async function viewNow(page) {
  await page.waitForTimeout(250);
  return readView(page);
}

// The unit direction the road runs on the board rectangle at an integer focus, in CSS px with y down, as the world's own
// screenTangent gives it: the follow shot (with its lean toward the city) projected through the pure camera functions.
// The camera leans toward the city (plan 06.1-13), so the road does not run straight up the picture and "across the road"
// is no longer a horizontal drag.
function roadScreenDir(board, preset, focus) {
  const CHORD = 3;
  const last = 133;
  const f = spaceXZ(focus);
  const behind = roadDirection(spaceXZ(focus - CHORD), f, { x: 0, z: -1 });
  const tangent = roadDirection(f, spaceXZ(Math.min(last, focus + CHORD)), behind);
  const pose = followPose({ focus: f, tangent, viewport: preset === 'phone' ? 'phone' : 'wide', large: false, cityBias: CITY_BIAS, cityDir: roadDirection(f, cityPoint(), tangent) });
  const aspect = board.width / board.height;
  const base = Math.min(focus, last - 1);
  const shot = (i) => {
    const p = spaceXZ(i);
    const q = projectPoint(pose, aspect, { x: p.x, y: 0, z: p.z });
    return { x: ((q.x + 1) / 2) * board.width, y: ((1 - q.y) / 2) * board.height };
  };
  const a = shot(base);
  const b = shot(base + 1);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
}

export async function pan(ctx, preset, game, motion) {
  const mode = motion ? 'motion' : 'reduced';
  const label = `${preset} pan (${mode})`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    const v0 = await settledView(page, 4000);
    if (v0 === null || v0.focus === null) {
      ctx.check(`${label}: the 3D board is up and the view is on the active space`, false, JSON.stringify(v0));
      return;
    }
    const { x, y } = centerOf(v0);
    const start = v0.target;
    const touchAction = await page.evaluate((sel) => getComputedStyle(document.querySelector(sel)).touchAction, WRAPPER);
    ctx.check(`${label}: touch-action stays pinch-zoom`, touchAction === 'pinch-zoom', touchAction);

    // a tap: a movement under 8 CSS px
    await dragBy(page, x, y, 3, 4);
    const tapped = await viewNow(page);
    ctx.check(`${label}: a 5 px move is a tap and changes nothing (view ${tapped.focus}, active ${start})`, tapped.focus === start && tapped.target === start, JSON.stringify(tapped));

    // a drag along the road: dragged down, the road ahead comes into view
    await dragBy(page, x, y - 100, 0, 200);
    const dragged = await viewNow(page);
    ctx.check(`${label}: a 200 px drag along the road moves the view ahead, inside 0 to 133 (view ${dragged.focus}, active ${start})`, dragged.focus > start && dragged.focus <= 133 && dragged.target === start, JSON.stringify(dragged));

    // a drag across the road: nothing. From an integer focus (Home, then two arrow presses) the drag runs perpendicular to
    // the road as the picture shows it, which the camera's pure functions give exactly.
    await page.locator(WRAPPER).focus();
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.waitForFunction(([sel, want]) => document.querySelector(sel)?.getAttribute('data-view-focus') === String(want), [WRAPPER, start + 4], { timeout: 4000 }).catch(() => {});
    const before = await viewNow(page);
    const road = roadScreenDir(before.wrapper, preset, start + 4);
    const mid = centerOf(before);
    await dragBy(page, mid.x + road.y * 100, mid.y - road.x * 100, -road.y * 200, road.x * 200);
    const across = await viewNow(page);
    ctx.check(`${label}: a 200 px drag across the road (perpendicular to it on the picture) moves nothing (view ${across.focus}, was ${before.focus})`, before.focus === start + 4 && across.focus === before.focus, JSON.stringify({ before, across, road }));

    // a long drag the other way stops at the start of the road; a long one ahead stops at its end
    for (let k = 0; k < 8; k++) await dragBy(page, x, y + 150, 0, -300);
    const back = await viewNow(page);
    ctx.check(`${label}: dragging back stops at space 0 (view ${back.focus})`, back.focus === 0, JSON.stringify(back));
    // every drag starts inside the board rectangle (on the phone the strip is above it): from near its top, down most of its height
    const top = v0.wrapper.y + 24;
    const span = Math.min(v0.wrapper.height - 48, 480);
    for (let k = 0; k < 4; k++) await dragBy(page, x, top, 0, span);
    const far = await viewNow(page);
    ctx.check(`${label}: dragging ahead stays within the road (view ${far.focus}, at most 133)`, far.focus > back.focus && far.focus <= 133, JSON.stringify(far));
    ctx.check(`${label}: the canvas still fills the screen after the drags`, far.canvas !== null && Math.abs(far.canvas.width - far.viewport.width) < 1 && Math.abs(far.canvas.height - far.viewport.height) < 1, JSON.stringify(far));

    // keys: the wrapper is a tab stop; Home returns, ArrowUp twice reads active + 4
    await page.locator(WRAPPER).focus();
    await page.keyboard.press('Home');
    const home = await settledView(page, 3000);
    ctx.check(`${label}: Home returns the view to the active space (view ${home.focus}, active ${start})`, home.focus === start, JSON.stringify(home));
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.waitForFunction(([sel, want]) => document.querySelector(sel)?.getAttribute('data-view-focus') === String(want), [WRAPPER, Math.min(start + 4, 133)], { timeout: 4000 }).catch(() => {});
    const ahead = await viewNow(page);
    ctx.check(`${label}: ArrowUp twice puts the view 4 spaces ahead (view ${ahead.focus}, active ${start})`, ahead.focus === Math.min(start + 4, 133), JSON.stringify(ahead));
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(([sel, want]) => document.querySelector(sel)?.getAttribute('data-view-focus') === String(want), [WRAPPER, Math.min(start + 2, 133)], { timeout: 4000 }).catch(() => {});
    const down = await viewNow(page);
    ctx.check(`${label}: ArrowDown moves it 2 spaces back (view ${down.focus})`, down.focus === Math.min(start + 2, 133), JSON.stringify(down));
    await page.keyboard.press('Home');
    const home2 = await settledView(page, 3000);
    ctx.check(`${label}: Home returns again (view ${home2.focus})`, home2.focus === start, JSON.stringify(home2));

    // the wheel: pans on the projector, does nothing on the phone
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, -300);
    const wheeled = await viewNow(page);
    if (preset === 'phone') {
      ctx.check(`${label}: the wheel does not pan on the phone layout (view ${wheeled.focus})`, wheeled.focus === start, JSON.stringify(wheeled));
    } else {
      ctx.check(`${label}: a wheel step pans along the road on the wide layout (view ${wheeled.focus}, active ${start})`, wheeled.focus > start && wheeled.focus <= 133, JSON.stringify(wheeled));
    }
    await page.keyboard.press('Home');
    await settledView(page, 3000);

    // snap-back: drag away, then draw; the view returns to the new target within 1200 ms
    await dragBy(page, x, y - 100, 0, 200);
    const away = await viewNow(page);
    ctx.check(`${label}: dragged away before the draw (view ${away.focus}, active ${start})`, away.focus > start, JSON.stringify(away));
    const kind = await tap(page, m);
    const t0 = Date.now();
    const back2 = await settledView(page, 1200);
    const took = Date.now() - t0;
    ctx.check(`${label}: after a Draw tap the view is back on the active pilgrim's space within 1200 ms (${kind}, view ${back2.focus}, target ${back2.target}, ${took} ms)`, kind === 'draw' && back2.focus === back2.target, JSON.stringify(back2));
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}


// '#f3ebdd' as the string a computed color reads back, 'rgb(243, 235, 221)'.
const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};
// The alpha of a computed 'rgba(r, g, b, a)' or 'rgb(r, g, b)'.
const alphaOf = (css) => {
  const m = /rgba\(\s*[\d.]+,\s*[\d.]+,\s*[\d.]+,\s*([\d.]+)\s*\)/.exec(css);
  return m ? Number(m[1]) : /^rgb\(/.test(css) ? 1 : 0;
};
const FADE_SETTLE_MS = 600;
const EDGE_PX = 1.5;

// What the DOM layer over the road shows now: every plate and marker with its computed style and box, the board rectangle
// (the wrapper), and the hidden question list.
const readLayer = (page) =>
  page.evaluate((sel) => {
    const wrap = document.querySelector(sel);
    if (!wrap) return null;
    const box = (n) => {
      const r = n.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    const look = (n) => {
      const cs = getComputedStyle(n);
      const r = n.getBoundingClientRect();
      const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return {
        color: cs.color,
        background: cs.backgroundColor,
        overflowWrap: cs.overflowWrap,
        textOverflow: cs.textOverflow,
        pointerEvents: cs.pointerEvents,
        opacity: Number(cs.opacity),
        visibility: cs.visibility,
        transitionDuration: cs.transitionDuration,
        marginLeft: parseFloat(cs.marginLeft),
        marginTop: parseFloat(cs.marginTop),
        ariaHidden: n.closest('[aria-hidden="true"]') !== null,
        covers: top !== null && (top === n || n.contains(top)),
        box: box(n),
      };
    };
    const ul = wrap.querySelector(':scope > ul');
    const canvas = wrap.querySelector(':scope > canvas');
    return {
      board: box(wrap),
      plates: [...wrap.querySelectorAll('[data-plate]')].map((n) => ({ i: Number(n.getAttribute('data-plate')), text: n.textContent, ...look(n) })),
      markers: [...wrap.querySelectorAll('[data-marker]')].map((n) => ({ id: Number(n.getAttribute('data-marker')), active: n.getAttribute('data-active') === 'true', stack: Number(n.getAttribute('data-stack')), text: n.textContent, ...look(n) })),
      list: ul ? [...ul.querySelectorAll(':scope > li')].map((li) => li.textContent) : null,
      listHidden: ul ? { position: getComputedStyle(ul).position, width: ul.getBoundingClientRect().width } : null,
      canvasOpacity: canvas ? Number(getComputedStyle(canvas).opacity) : null,
      role: wrap.getAttribute('role'),
      label: wrap.getAttribute('aria-label'),
      tabindex: wrap.getAttribute('tabindex'),
    };
  }, WRAPPER);

const inside = (b, r) => b.x >= r.x - EDGE_PX && b.y >= r.y - EDGE_PX && b.x + b.width <= r.x + r.width + EDGE_PX && b.y + b.height <= r.y + r.height + EDGE_PX;
const shown = (m) => m.visibility === 'visible' && m.opacity > 0.5;
const TEXT_SET = [TEXT, TEXT_MUTED, ACCENT, SETBACK].map(rgbOf);

// The start of a game at High, with the layer settled: plates, markers and the hidden list (UI Considerations: overflow,
// empty, zero-one-many, long-text and populated E2; GFX-05).
async function labels(ctx, preset, game, large, motion) {
  const label = `${preset} labels (${large ? 'Large text' : 'normal text'}, ${motion ? 'motion' : 'reduced'})`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz, large });
    await settledView(page, 4000);
    await page.waitForTimeout(FADE_SETTLE_MS);
    const L = await readLayer(page);
    if (L === null) {
      ctx.check(`${label}: the 3D board is up`, false);
      return;
    }
    const detail = JSON.stringify({ plates: L.plates.map((p) => p.text), markers: L.markers.length, board: L.board });
    ctx.check(`${label}: the wrapper keeps its group role, the board's name and a tab stop`, L.role === 'group' && L.label === PLAY.boardLabel && L.tabindex === '0', JSON.stringify({ role: L.role, label: L.label, tabindex: L.tabindex }));
    ctx.check(`${label}: at least one and at most 4 plates show (the start is in view)`, L.plates.length >= 1 && L.plates.length <= 4, detail);
    ctx.check(`${label}: the plate texts are the names plates.js gives their spaces`, L.plates.every((p) => { const t = plateText(p.i); return t !== null && p.text === (t.icon ? `${t.icon} ${t.text}` : t.text); }), detail);
    ctx.check(`${label}: every plate's text color is the one its space takes, from the token set`, L.plates.every((p) => TEXT_SET.includes(p.color) && p.color === rgbOf(plateText(p.i).color)), JSON.stringify(L.plates.map((p) => [p.i, p.color])));
    ctx.check(`${label}: every plate sits on glass of alpha 0.88 or more`, L.plates.every((p) => alphaOf(p.background) >= 0.88), JSON.stringify(L.plates.map((p) => p.background)));
    ctx.check(`${label}: every plate wraps (overflow-wrap break-word) and none uses an ellipsis`, L.plates.every((p) => p.overflowWrap === 'break-word' && p.textOverflow !== 'ellipsis'), JSON.stringify(L.plates.map((p) => [p.overflowWrap, p.textOverflow])));
    ctx.check(`${label}: plates and markers are aria-hidden and let the pointer through`, [...L.plates, ...L.markers].every((e) => e.ariaHidden && e.pointerEvents === 'none' && !e.covers), JSON.stringify([...L.plates, ...L.markers].map((e) => [e.ariaHidden, e.pointerEvents, e.covers])));
    ctx.check(`${label}: every plate lies wholly inside the board rectangle`, L.plates.every((p) => inside(p.box, L.board)), JSON.stringify({ board: L.board, plates: L.plates.map((p) => p.box) }));
    ctx.check(`${label}: one marker per pilgrim (${game.numP}), numbered 1 to ${game.numP}, the active one marked`, L.markers.length === game.numP && L.markers.every((m, k) => m.id === k && m.text === String(k + 1)) && L.markers.filter((m) => m.active).length === 1, JSON.stringify(L.markers.map((m) => [m.id, m.text, m.active])));
    ctx.check(`${label}: the shown markers lie wholly inside the board rectangle and at least the active one shows`, L.markers.filter(shown).every((m) => inside(m.box, L.board)) && L.markers.some((m) => m.active && shown(m)), JSON.stringify({ board: L.board, markers: L.markers.map((m) => [m.id, m.visibility, m.opacity, m.box]) }));
    ctx.check(`${label}: no plate overlaps a shown marker`, L.plates.every((p) => L.markers.filter(shown).every((m) => p.box.x + p.box.width <= m.box.x + 0.5 || m.box.x + m.box.width <= p.box.x + 0.5 || p.box.y + p.box.height <= m.box.y + 0.5 || m.box.y + m.box.height <= p.box.y + 0.5)), detail);
    const want = QUESTION_IDX.map((n) => WAYSIDE.markerLabel(n, SPACES[n].color));
    ctx.check(`${label}: the hidden list has ${want.length} items, the first reading "${want[0]}", all in the Classic board's words`, L.list !== null && L.list.length === 22 && JSON.stringify(L.list) === JSON.stringify(want), JSON.stringify(L.list));
    ctx.check(`${label}: the list is visually hidden (1 px wide, absolute)`, L.listHidden !== null && L.listHidden.position === 'absolute' && L.listHidden.width <= 2, JSON.stringify(L.listHidden));
    ctx.check(`${label}: the canvas has faded in`, L.canvasOpacity === 1, String(L.canvasOpacity));
    if (!motion) {
      const durations = [...L.plates, ...L.markers].map((e) => e.transitionDuration);
      ctx.check(`${label}: nothing fades under reduced motion (every transition lasts under 1 ms)`, durations.every((d) => d.split(',').every((x) => parseFloat(x) <= 0.001)), JSON.stringify(durations));
    }
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Two or three pilgrims on the start: the markers stack in 4u steps and none covers another by more than half.
async function stacked(ctx, preset, game) {
  const label = `${preset} stacked markers`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: false });
  try {
    await startGame(page, { pilgrims: 3, quiz: game.quiz });
    await settledView(page, 4000);
    await page.waitForTimeout(FADE_SETTLE_MS);
    const L = await readLayer(page);
    const u = await unitPx(page, 'u');
    ctx.check(`${label}: three markers, stacked 0, 1, 2`, L !== null && L.markers.length === 3 && L.markers.every((m, k) => m.stack === k), JSON.stringify(L && L.markers.map((m) => [m.id, m.stack])));
    if (L === null || L.markers.length !== 3) return;
    const [a, b, c] = L.markers;
    const step = (p, q, key, sign) => Math.abs(sign * (q[key] - p[key]) - 4 * u) < 0.6;
    ctx.check(`${label}: each marker after the first is 4u further across and 4u further up (u = ${u.toFixed(2)} px)`, step(a, b, 'marginLeft', 1) && step(b, c, 'marginLeft', 1) && step(a, b, 'marginTop', -1) && step(b, c, 'marginTop', -1), JSON.stringify(L.markers.map((m) => [m.marginLeft, m.marginTop])));
    const area = (p, q) => Math.max(0, Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x)) * Math.max(0, Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y));
    const disc = a.box.width * a.box.height;
    const worst = Math.max(area(a.box, b.box), area(b.box, c.box), area(a.box, c.box)) / disc;
    ctx.check(`${label}: no marker covers another by more than half (worst ${(worst * 100).toFixed(0)} percent)`, worst <= 0.5, JSON.stringify(L.markers.map((m) => m.box)));
    ctx.check(`${label}: all three show inside the board rectangle`, L.markers.every((m) => shown(m) && inside(m.box, L.board)), JSON.stringify({ board: L.board, markers: L.markers.map((m) => [m.visibility, m.opacity, m.box]) }));
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Where the active pilgrim's marker is in the board rectangle, as shares of its width and height (null when it is not shown).
const markerShare = (L) => {
  const m = L && L.markers.find((k) => k.active && shown(k));
  if (!m) return null;
  return { x: (m.box.x + m.box.width / 2 - L.board.x) / L.board.width, y: (m.box.y + m.box.height / 2 - L.board.y) / L.board.height };
};
const framed = (s) => s !== null && Math.abs(s.x - 0.5) <= 0.2 && s.y >= 0.35 && s.y <= 0.75;

// Reads the layer once the view is at rest on the expected space and the active marker is fully shown and has not moved for
// 200 ms (the view glides and the marker fades while a move plays, so a read right after a draw would catch it in motion).
// Returns the last read at the limit if that never happens, and the checks then fail on it.
async function restingLayer(page, expected, ms = 8000) {
  const end = Date.now() + ms;
  let prev = null;
  let L = null;
  while (Date.now() < end) {
    const v = await readView(page);
    L = await readLayer(page);
    const a = L === null ? null : L.markers.find((k) => k.active);
    const ok = v !== null && v.focus !== null && v.focus === v.target && (expected === null || v.target === expected) && a !== undefined && a !== null && a.visibility === 'visible' && a.opacity === 1;
    const now = ok ? JSON.stringify(a.box) : null;
    if (now !== null && now === prev) return L;
    prev = now;
    await page.waitForTimeout(200);
  }
  return L;
}

// After each settled draw and turn change the active pilgrim's marker is in the middle of the board rectangle.
async function framing(ctx, preset, game) {
  const label = `${preset} marker framing`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: true });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    let draws = 0;
    let turns = 0;
    let lastCur = m.state.cur;
    const seen = [];
    const here = () => m.state.players[m.state.cur].position;
    const settle = () => restingLayer(page, here());
    const first = await settle();
    seen.push(markerShare(first));
    ctx.check(`${label}: at the start the active marker is framed`, framed(seen[0]), JSON.stringify(seen[0]));
    for (let n = 0; n < 60 && m.state.phase === 'play' && draws < 6; n++) {
      const kind = await tap(page, m);
      if (m.state.cur !== lastCur) {
        turns += 1;
        lastCur = m.state.cur;
      }
      if (kind !== 'draw') continue;
      draws += 1;
      const L = await settle();
      const s = markerShare(L);
      seen.push(s);
      ctx.check(`${label}: after draw ${draws} the active marker is within the central 40 percent across and 35 to 75 percent down (${s === null ? 'not shown' : `${(s.x * 100).toFixed(0)} across, ${(s.y * 100).toFixed(0)} down`})`, framed(s), JSON.stringify({ s, board: L && L.board, markers: L && L.markers.map((k) => [k.id, k.active, k.visibility, k.opacity, k.box]) }));
    }
    ctx.check(`${label}: six draws were played and the turn changed at least three times (${draws} draws, ${turns} changes)`, draws === 6 && turns >= 3, `${draws} draw(s), ${turns} change(s), phase ${m.state.phase}`);
    // A drag moves the view off the pilgrim, so no marker claim holds then; the next draw snaps back and the claim holds again.
    for (let n = 0; n < 40 && m.state.phase === 'play' && m.state.ts !== 'draw'; n++) await tap(page, m);
    if (m.state.phase === 'play' && m.state.ts === 'draw') {
      const v = await readView(page);
      const c = centerOf(v);
      await dragBy(page, c.x, v.wrapper.y + 24, 0, Math.min(v.wrapper.height - 48, 400));
      await tap(page, m);
      const L = await settle();
      const s = markerShare(L);
      ctx.check(`${label}: after a drag and the next draw the active marker is framed again (${s === null ? 'not shown' : `${(s.x * 100).toFixed(0)} across, ${(s.y * 100).toFixed(0)} down`})`, framed(s), JSON.stringify({ s, board: L && L.board }));
    }
    ctx.detail[`marker framing ${preset}`] = seen.map((s) => (s === null ? 'none' : `${(s.x * 100).toFixed(0)}/${(s.y * 100).toFixed(0)}`)).join(' ');
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The data-daylight of the wrapper as a number (null when absent).
const readDaylight = (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    return el && el.hasAttribute('data-daylight') ? el.getAttribute('data-daylight') : null;
  }, WRAPPER);

// The mean luminance of the top fifth of the board rectangle, once the view has settled.
async function topBand(page) {
  const v = await settledView(page, 4000);
  await page.waitForTimeout(700);
  const r = v.wrapper;
  return samplePixels(page, { x: r.x, y: r.y, width: r.width, height: r.height * 0.2 });
}

// The light curve in the browser: dark on the first turn, lifted in a late game, and never darker as the game goes on.
export async function sky(ctx, preset, game) {
  const label = `${preset} sky`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: false });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    // The 3D chunk loads after Start; the attribute is there once the board has mounted.
    await page.waitForFunction((sel) => document.querySelector(sel)?.hasAttribute('data-daylight'), WRAPPER, { timeout: 10000 }).catch(() => {});
    const first = await readDaylight(page);
    const early = await topBand(page);
    ctx.check(`${label}: on the first turn data-daylight reads 0.08`, first === '0.08', String(first));
    const seen = [];
    let reached = false;
    for (let n = 0; n < 400 && m.state.phase === 'play'; n++) {
      await tap(page, m);
      const d = await readDaylight(page);
      if (d !== null) seen.push(Number(d));
      if (m.state.players.some((p) => p.position > 100)) {
        reached = true;
        break;
      }
    }
    ctx.check(`${label}: a pilgrim passed space 100 in the seeded game`, reached, `positions ${JSON.stringify(m.state.players.map((p) => p.position))}`);
    // a few more draws after it: the light never goes back down
    let more = 0;
    for (let n = 0; n < 40 && m.state.phase === 'play' && more < 3; n++) {
      if ((await tap(page, m)) === 'draw') more += 1;
      const d = await readDaylight(page);
      if (d !== null) seen.push(Number(d));
    }
    const late = await topBand(page);
    const last = seen.length > 0 ? seen[seen.length - 1] : null;
    ctx.check(`${label}: data-daylight reaches at least 0.44 once a pilgrim is past space 100 (${last})`, last !== null && last >= 0.44 && last < 1, JSON.stringify(seen));
    ctx.check(`${label}: data-daylight never decreases across the draws (${seen.join(', ')})`, seen.every((d, k) => k === 0 || d >= seen[k - 1]), JSON.stringify(seen));
    ctx.detail[`sky luminance ${preset}`] = `first turn ${early.mean.toFixed(4)}, late game ${late.mean.toFixed(4)}`;
    ctx.check(`${label}: the top fifth of the board is brighter in the late game than on the first turn (${early.mean.toFixed(4)} then ${late.mean.toFixed(4)})`, late.mean > early.mean, JSON.stringify({ early, late }));
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

const CITY_FOCI = [0, 20, 40, 60, 80, 100, 120, 133];

// What the board says about the city now: the wrapper's attributes and the glow's box against the board rectangle.
const readCity = (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const b = el.querySelector('[data-city-beacon]');
    const w = el.getBoundingClientRect();
    const g = b ? b.getBoundingClientRect() : null;
    return {
      visible: el.getAttribute('data-city-visible'),
      inFrame: el.getAttribute('data-city-in-frame'),
      focus: el.getAttribute('data-view-focus'),
      beacon: b ? { opacity: Number(getComputedStyle(b).opacity), hidden: b.closest('[aria-hidden="true"]') !== null, pointer: getComputedStyle(b).pointerEvents, cx: g.x + g.width / 2, cy: g.y + g.height / 2 } : null,
      board: { x: w.x, y: w.y, width: w.width, height: w.height },
    };
  }, WRAPPER);

export async function city(ctx, preset, game) {
  const label = `${preset} city`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: false });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    const v0 = await settledView(page, 4000);
    if (v0 === null || v0.focus === null) {
      ctx.check(`${label}: the 3D board is up`, false, JSON.stringify(v0));
      return;
    }
    await page.locator(WRAPPER).focus();
    await page.keyboard.press('Home');
    let at = v0.target;
    const where = [];
    for (const idx of CITY_FOCI) {
      while (at < idx) {
        await page.keyboard.press('ArrowUp');
        at = Math.min(133, at + 2);
      }
      await page.waitForFunction(([sel, want]) => document.querySelector(sel)?.getAttribute('data-view-focus') === String(want), [WRAPPER, at], { timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(500);
      const c = await readCity(page);
      const say = JSON.stringify(c);
      ctx.check(`${label}: at view focus ${idx} (read at ${at}) data-city-visible is true`, c !== null && c.visible === 'true' && c.focus === String(at), say);
      if (c === null || c.beacon === null) continue;
      where.push(`${idx}:${c.inFrame === 'true' ? 'city' : 'glow'}`);
      const rect = c.board;
      const inside = c.beacon.cx >= rect.x - 1 && c.beacon.cx <= rect.x + rect.width + 1 && c.beacon.cy >= rect.y - 1 && c.beacon.cy <= rect.y + rect.height + 1;
      ctx.check(`${label}: at view focus ${idx} the city's glow shows inside the board rectangle exactly when the city itself is not in the picture`, inside && c.beacon.opacity === (c.inFrame === 'true' ? 0 : 1) && c.beacon.hidden && c.beacon.pointer === 'none', say);
    }
    ctx.detail[`city ${preset}`] = where.join(' ');
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function cinematic(ctx) {
  const game = findScenario('firstQuestion');
  ctx.check('a seeded game that reaches a question was found', game !== null);
  if (game === null) return;
  const lateGame = findScenario('lateLeader');
  ctx.check('a seeded game where a pilgrim passes space 100 was found', lateGame !== null);
  for (const preset of ['phone', 'projector']) {
    const classicTarget = await classic(ctx, preset, game);
    await high(ctx, preset, game, classicTarget);
    await high(ctx, preset, game, classicTarget, 'low');
    await walk(ctx, preset, game, 'high');
    await walk(ctx, preset, game, 'low');
    await follow(ctx, preset, game, false);
    await follow(ctx, preset, game, true);
    await pan(ctx, preset, game, false);
    await labels(ctx, preset, game, false, true);
    await labels(ctx, preset, game, true, true);
    await stacked(ctx, preset, game);
    await framing(ctx, preset, game);
    if (lateGame !== null) await sky(ctx, preset, lateGame);
    await city(ctx, preset, game);
  }
  await pan(ctx, 'projector', game, true);
  await labels(ctx, 'phone', game, false, false);
  await auto(ctx, 'phone', game);
  await auto(ctx, 'projector', game);
  await noWebGL(ctx, 'phone', game, 'auto');
  await noWebGL(ctx, 'projector', game, 'high');
  await chunkAborted(ctx, 'phone', game);
  await chunkAborted(ctx, 'projector', game);
  // The last two cases need a running 3D road and judge frame times, so they are skipped on software GL, where the forced
  // high board is too slow to be a fair subject (the run says so rather than passing silently).
  if (ctx.args.gl === 'swiftshader') {
    ctx.detail['context and step-down cases'] = 'skipped on software GL';
    return;
  }
  await contextLost(ctx, 'phone', game);
  await contextLost(ctx, 'projector', game);
  await stepDownCase(ctx, 'phone', game);
}
