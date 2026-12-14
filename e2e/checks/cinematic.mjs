// Readers exported for reuse by the phone and large-text groups: WRAPPER, readView, settledView, readLayer, markerShare, framed, restingLayer.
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
// Celebrations (plan 06.1-14, D-01): at High with motion on, each presenter effect is drawn where the presenter puts it. A
// shortcut ride ends with a ring on the destination stone (the canvas about it brightens while the world says ring@to), a
// right quiz answer's bonus shows one [data-floater] reading the bonus, in ACCENT on glass of alpha 0.92 above the pilgrim's
// marker, rising 16u and fading within 3 s with a ring on each stone, arriving on a trap pulses that trap space (pulse@space,
// the canvas about it brightens within 800 ms, no other effect), Glorification draws rays and rings at space 133, the deck
// waiting draws a ring under the active pilgrim that goes at the draw, a Pass-to tap 120 ms into a walk leaves no figurine
// moving and no effect two frames later with the walker on its destination (data-at), and with reduced motion a walk is
// placed at once (the marker takes one new place, never data-moving), a bonus draws one still ring and no floater.
//
// Directed shots (plan 06.1-16, D-11): at High with motion on, a shortcut ride shows data-shot "shortcut" from the ride's
// first frame and "none" soon after (a nominal 1200 ms; the check allows 2500 ms because a frame that closes a shot cannot
// come while the main thread is busy), a character-card flight shows "flight" for at least 950 ms and then "none", an
// arrival on a trap space shows "trap" while the question card still opens within the Phase 6 cap (1250 ms after the Draw
// tap, the motion group's tolerance on top), a tap on an enabled control (the Sound button) sets "none" within two frames,
// the view ends on the active space, and with reduced motion data-shot never leaves "none" on any of the three. The
// group's JSON detail records when each shot started and ended.
//
// Opening shot (D-21): at High with motion on, the first turn of a game opens on a shot of the road up to the glowing Celestial
// City. On the phone and the projector data-shot reads "opening" (on the phone once the pass-the-device screen is dismissed, so
// it is seen), the city itself is in the frame (data-city-in-frame true) through its hold, a tap on an enabled control (the
// Sound button) sets "none" within two frames and the city leaves the frame (the gold edge glow stays), left alone it ends with
// none by itself and the view is on the active space, with reduced motion data-shot never leaves "none", and it does not play
// again on the next pilgrim's turn.
//
// Storm (plan 06.1-17, D-06, GFX-04, the three-flash limit): at High with motion on, a seeded first turn (daylight 0.08)
// is watched for 20 seconds on the phone and the projector. Every animation frame the page reads data-flash-count and the mean
// luminance of the canvas (the whole frame and the top fifth of the board rectangle), and in parallel the harness takes
// screenshots of the sky band as fast as it can. The largest rise of the counter in any one second, and the largest number
// of flashes (WCAG 2.3.1: opposing changes of 10 percent of the maximum, the darker side under 0.8) in any one second of each
// luminance series, are at most 3 (they are expected to be 2 or fewer), lightning was seen at least once, the frame never goes
// white, and the sample rates achieved go into the group's JSON detail. With reduced motion the counter stays 0 for 10
// seconds and the frames do not change by 10 percent; in a late game (a pilgrim past space 100, daylight above 0.40) the
// counter does not rise over 15 seconds with motion on, data-rain is at most 0.5 and at least 0.35 (it is 1 on the first
// turn), and the band is brighter than on the first turn.
//
// Finale (plan 06.1-20, D-08, GFX-03): at High with motion on, the winning draw of a seeded short game ends in the finale. From
// the arrival (the wrapper's data-finale reads playing) the letterbox bars slide in within 2 s ([data-finale-bar], 8 percent of the
// board rectangle each), data-shot reads finale, the end block is absent at 5 s and present by 7.2 s with its 800 ms fade, the
// whole wait is under 8 s, the frame meter never steps the tier down, the live message holds the winner line within a frame pair
// of the win, and the top fifth of the board is brighter at the end than in the late game just before the win. A tap on the
// Sound button 2 s in shows the end block within two frame pairs with data-daylight 1.00, the bars in and data-shot none (no
// fade). With reduced motion the end block shows at once with no bar element and data-daylight 1.00; before the win no bar
// exists. Classic's own C6 is the celebrations group. The group's JSON detail records the times.
//
// Fallbacks (D-01): with the 3D chunk request aborted, and with the board's WebGL context lost for good, the session
// ends on the Classic board with no message, no error but the network lines of the aborted URL, and the same game state.
import { startGame, samplePixels, unitPx, dismissHandoff } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { tap } from './camera.mjs';
import { playSteps } from './motion.mjs';
import { PLAY, QUESTION_UI, WAYSIDE } from '../../src/content/copy.js';
import { viewModel } from '../../src/layout/viewModel.js';
import { FINALE } from '../../src/board3d/finale.js';
import { TEXT, TEXT_MUTED, ACCENT, SETBACK, MOTION } from '../../src/ui/tokens.js';
import { SPACES, QUESTION_IDX } from '../../src/game/board.js';
import { plateText } from '../../src/board3d/plates.js';
import { followPose, projectPoint, roadDirection, CITY_BIAS } from '../../src/board3d/cameraRig.js';
import { opposingTransitions } from '../../src/board3d/lightning.js';
import { spaceXZ, tangentAt, cityPoint } from '../../src/board3d/roadMap.js';

export const WRAPPER = '[data-camera-target]';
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
  // The world is built in stages after Start (plans 06.1-30 and 06.1-34: a 700 ms hold, then a few seconds of construction),
  // so wait for its first frame (the canvas turns opaque) or for the session to settle on Classic, and then give it a moment
  // to settle on the final state.
  if (graphics !== 'classic') {
    await page
      .waitForFunction(
        () => {
          const w = document.querySelector('[data-camera-target]');
          if (!w) return false;
          const c = w.querySelector('canvas');
          return w.getAttribute('data-tier') === 'classic' || (c !== null && c.style.opacity === '1');
        },
        null,
        { timeout: 20000, polling: 100 },
      )
      .catch(() => {});
  }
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
export const readView = (page) =>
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
      shot: el.getAttribute('data-shot'),
      wrapper: box(el),
      canvas: canvas ? box(canvas) : null,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    };
  }, WRAPPER);

// Waits until data-view-focus equals data-camera-target and has for 150 ms; returns the view then (or the last view read).
export async function settledView(page, ms) {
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
export const readLayer = (page) =>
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
export const markerShare = (L) => {
  const m = L && L.markers.find((k) => k.active && shown(k));
  if (!m) return null;
  return { x: (m.box.x + m.box.width / 2 - L.board.x) / L.board.width, y: (m.box.y + m.box.height / 2 - L.board.y) / L.board.height };
};
export const framed = (s) => s !== null && Math.abs(s.x - 0.5) <= 0.2 && s.y >= 0.35 && s.y <= 0.75;

// Reads the layer once the view is at rest on the expected space and the active marker is fully shown and has not moved for
// 200 ms (the view glides and the marker fades while a move plays, so a read right after a draw would catch it in motion).
// Returns the last read at the limit if that never happens, and the checks then fail on it.
export async function restingLayer(page, expected, ms = 8000) {
  const end = Date.now() + ms;
  let prev = null;
  let L = null;
  while (Date.now() < end) {
    const v = await readView(page);
    L = await readLayer(page);
    const a = L === null ? null : L.markers.find((k) => k.active);
    // A directed shot (the opening one, on the first turn) moves the picture on purpose: the view is at rest once none plays.
    const ok = v !== null && v.focus !== null && v.focus === v.target && (v.shot === null || v.shot === 'none') && (expected === null || v.target === expected) && a !== undefined && a !== null && a.visibility === 'visible' && a.opacity === 1;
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

// ─── Celebrations in the world (plan 06.1-14, task 2) ───

// Turns motion on (or off) and waits two frames, so the motion store has heard the change before the next tap.
async function setMotion(page, on) {
  await page.emulateMedia({ reducedMotion: on ? 'no-preference' : 'reduce' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// Opens a High page for a scenario, starts its game and replays its steps with reduced motion (fast), mirrored in mm.
async function openAtHigh(ctx, preset, game, steps = game.steps, motion = false) {
  const opened = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion });
  const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz === true });
  await startGame(opened.page, { pilgrims: game.numP, quiz: game.quiz === true });
  await playSteps(opened.page, { ...game, steps }, mm);
  await settledView(opened.page, 4000);
  return { ...opened, mm };
}

const continueBtn = (page) => page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.continue });

// Where the world point (space, y) lies in CSS px on the page when the camera is on integer focus `focus`: through the same
// pure camera functions the world uses (the follow shot with its lean toward the city), on the board rectangle `board`.
function screenOf(board, preset, focus, space, y = 0.3) {
  const CHORD = 3;
  const last = 133;
  const f = spaceXZ(focus);
  const behind = roadDirection(spaceXZ(focus - CHORD), f, { x: 0, z: -1 });
  const tangent = roadDirection(f, spaceXZ(Math.min(last, focus + CHORD)), behind);
  const pose = followPose({ focus: f, tangent, viewport: preset === 'phone' ? 'phone' : 'wide', large: false, cityBias: CITY_BIAS, cityDir: roadDirection(f, cityPoint(), tangent) });
  const p = spaceXZ(space);
  const q = projectPoint(pose, board.width / board.height, { x: p.x, y, z: p.z });
  return { x: board.x + ((q.x + 1) / 2) * board.width, y: board.y + ((1 - q.y) / 2) * board.height };
}

// Reads the world's own canvas every animation frame, right after the world has drawn it (the world's frame callback is
// registered before this one, so it runs first in each frame): the mean brightness of a square of canvas about the CSS point
// pt, with the wrapper's data-fx and data-view-focus of that frame, in window.__luma. The canvas is read, not the page, so no
// panel, scrim or label over it counts, and there is no screenshot delay.
const WATCH_LUMA = ({ sel, pt, half, grid }) => {
  const wrap = document.querySelector(sel);
  const canvas = wrap.querySelector(':scope > canvas');
  const k = canvas.width / canvas.clientWidth;
  const probe = document.createElement('canvas');
  probe.width = grid;
  probe.height = grid;
  const g = probe.getContext('2d', { willReadFrequently: true });
  const rec = { frames: [], stop: false };
  window.__luma = rec;
  const t0 = performance.now();
  const tick = (now) => {
    g.drawImage(canvas, Math.max(0, (pt.x - half) * k), Math.max(0, (pt.y - half) * k), 2 * half * k, 2 * half * k, 0, 0, grid, grid);
    const d = g.getImageData(0, 0, grid, grid).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
    rec.frames.push({ t: Math.round(now - t0), fx: wrap.getAttribute('data-fx'), focus: wrap.getAttribute('data-view-focus'), luma: sum / (d.length / 4) });
    if (!rec.stop && now - t0 < 8000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// The effects the world says it is drawing (data-fx: "kind@space" words, and "wait" for the waiting ring), as a list.
const readFx = (page) => page.evaluate((sel) => (document.querySelector(sel)?.getAttribute('data-fx') ?? '').split(' ').filter(Boolean), WRAPPER);
const waitFx = (page, word, ms) =>
  page
    .waitForFunction(([sel, w]) => (document.querySelector(sel)?.getAttribute('data-fx') ?? '').split(' ').includes(w), [WRAPPER, word], { timeout: ms, polling: 20 })
    .then(() => true, () => false);

// Records every word data-fx takes from now on (and the most that stood at once), in window.__fxSeen.
const WATCH_FX = (sel) => {
  const el = document.querySelector(sel);
  const rec = { words: {}, most: 0 };
  window.__fxSeen = rec;
  const read = () => {
    const words = (el.getAttribute('data-fx') ?? '').split(' ').filter(Boolean);
    rec.most = Math.max(rec.most, words.length);
    const count = {};
    for (const w of words) count[w] = (count[w] ?? 0) + 1;
    for (const [w, n] of Object.entries(count)) rec.words[w] = Math.max(rec.words[w] ?? 0, n);
  };
  read();
  new MutationObserver(read).observe(el, { attributes: true, attributeFilter: ['data-fx'] });
};

// Starts the canvas reader about the stone `space` as the camera shows it from integer focus `focus`, then runs act (the tap
// that plays the moment).
async function lumaWhile(page, preset, focus, space, act) {
  const v = await readView(page);
  const pt = screenOf(v.wrapper, preset, focus, space);
  await page.evaluate(WATCH_LUMA, { sel: WRAPPER, pt, half: 70, grid: 24 });
  await act();
  return pt;
}

// The world draws `word` and, in the frames it is drawn, the canvas about its stone is brighter than in the frames just
// before it appeared (the camera already on the stone then), judged from the canvas readings of every frame.
async function brightens(ctx, page, label, word, focus) {
  const seen = await waitFx(page, word, 8000);
  ctx.check(`${label}: the world draws ${word}`, seen, (await readFx(page)).join(' '));
  await page.waitForFunction(([sel, w]) => !(document.querySelector(sel)?.getAttribute('data-fx') ?? '').split(' ').includes(w), [WRAPPER, word], { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(200);
  const frames = await page.evaluate(() => {
    window.__luma.stop = true;
    return window.__luma.frames;
  });
  const has = (f) => (f.fx ?? '').split(' ').includes(word);
  const first = frames.findIndex(has);
  let last = -1;
  frames.forEach((f, i) => {
    if (has(f)) last = i;
  });
  if (first < 0) {
    ctx.check(`${label}: the canvas readings caught ${word}`, false, `${frames.length} frames`);
    return;
  }
  const before = frames.slice(Math.max(0, first - 6), first);
  const drawn = frames.slice(first, last + 1);
  const base = before.reduce((n, f) => n + f.luma, 0) / Math.max(1, before.length);
  const peak = Math.max(...drawn.map((f) => f.luma));
  ctx.detail[`${label} ${word}`] = `${peak.toFixed(4)} drawn (${drawn.length} frames), ${base.toFixed(4)} before (${before.length} frames, focus ${before.map((f) => f.focus).join('/')})`;
  ctx.check(`${label}: the canvas about the stone is brighter while ${word} is drawn than just before (${peak.toFixed(4)} against ${base.toFixed(4)})`, before.length >= 2 && peak > base * 1.05 && peak > base + 0.002, JSON.stringify({ peak, base, before: before.length, drawn: drawn.length, focus: before.map((f) => f.focus) }));
  ctx.check(`${label}: ${word} is gone from the world within 4 s`, !(await readFx(page)).includes(word));
}

// Records each [data-floater] from now: its text, color, glass, place against its marker, how far its plate rises, its
// opacity at the first and last sight, and its animation names.
const WATCH_FLOATERS = () => {
  const rec = { floaters: [], done: false, gone: null };
  window.__fl = rec;
  const t0 = performance.now();
  const seen = new Map();
  const tick = (now) => {
    for (const el of document.querySelectorAll('[data-floater]')) {
      const id = el.getAttribute('data-floater-id');
      const inner = el.firstElementChild;
      const cs = getComputedStyle(inner);
      let r = seen.get(id);
      if (!r) {
        r = {
          id,
          text: el.textContent,
          first: Math.round(now - t0),
          color: cs.color,
          background: cs.backgroundColor,
          hidden: el.closest('[aria-hidden="true"]') !== null,
          pointer: getComputedStyle(el).pointerEvents,
          rise: 0,
          opacities: [],
          anims: [],
          box: null,
          marker: null,
          fit: null,
        };
        seen.set(id, r);
        rec.floaters.push(r);
      }
      const ty = new DOMMatrix(cs.transform).f;
      r.rise = Math.min(r.rise, ty);
      r.opacities.push(Number(cs.opacity));
      r.anims = inner.getAnimations().map((a) => a.animationName);
      const m = document.querySelector(`[data-marker="${el.getAttribute('data-player')}"]`);
      const mb = m ? m.getBoundingClientRect() : null;
      const b = inner.getBoundingClientRect();
      if (mb && r.box === null && getComputedStyle(el).visibility === 'visible') {
        r.box = { x: b.x + b.width / 2, bottom: b.bottom - ty };
        r.marker = { x: mb.x + mb.width / 2, top: mb.top };
      }
    }
    if (rec.gone === null && seen.size > 0 && document.querySelectorAll('[data-floater]').length === 0) rec.gone = Math.round(now - t0);
    if (now - t0 >= 3000) rec.done = true;
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// Where pilgrim `who` stands once every step of a scenario is played (the trap's own space, for the trap scenario).
function endSpace(game, who) {
  const p = mirror({ code: game.code, numP: game.numP });
  for (const st of game.steps) (st.a === 'answer' ? p.answer(st.i) : p[st.a]());
  return p.state.players[who].position;
}

// A Draw that is let play and then skipped by a tap inside the page: the walk starts, 120 ms later the Pass-to button is
// pressed, and two animation frames after it the world must have no figurine moving.
const SKIP_DURING_WALK = ({ sel, pass }) =>
  new Promise((resolve) => {
    const wrap = document.querySelector(sel);
    const frames = (n) =>
      new Promise((r) => {
        const f = () => (--n <= 0 ? r() : requestAnimationFrame(f));
        requestAnimationFrame(f);
      });
    (async () => {
      document.querySelector('#draw-card').click();
      const t0 = performance.now();
      while (wrap.getAttribute('data-moving') !== 'true' && performance.now() - t0 < 2000) await frames(1);
      await new Promise((r) => setTimeout(r, 120));
      const during = wrap.getAttribute('data-moving');
      const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(pass) && b.offsetParent !== null);
      if (!btn) return resolve({ during, error: 'no pass button' });
      btn.click();
      await frames(2);
      resolve({ during, after: wrap.getAttribute('data-moving'), at: wrap.getAttribute('data-at'), fx: wrap.getAttribute('data-fx') });
    })();
  });

// The history of taps so far as a fresh mirror, so a draw can be looked at before it is made.
function replayed(game, history) {
  const p = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  for (const h of history) {
    if (h === 'draw') p.draw();
    else if (h === 'Continue') p.cont();
    else p.pass();
  }
  return p;
}

// Plays taps until the next draw would walk `least` or more plain spaces and end with no question card; returns what that
// draw is, with the page still before it.
async function toWalkingDraw(page, game, m, least) {
  const history = [];
  for (let n = 0; n < 80 && m.state.phase === 'play'; n++) {
    if (m.state.ts === 'draw') {
      const who = m.state.cur;
      const from = m.state.players[who].position;
      const p = replayed(game, history);
      const before = p.state.events.length;
      p.draw();
      const ev = p.state.events.slice(before);
      const step = ev.find((e) => e.type === 'move' && e.player === who);
      if (step && step.to - from >= least && p.state.ts !== 'question' && !ev.some((e) => ['jump', 'shortcut', 'trap', 'win', 'freed', 'stillTrapped', 'wayside'].includes(e.type))) return { who, from, to: step.to };
    }
    history.push(await tap(page, m));
  }
  return null;
}

// Reduced motion: the same walk is placed at once, nothing is marked moving and no celebration moves.
async function reducedWalk(ctx, preset, game) {
  const label = `${preset} reduced`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: false });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await settledView(page, 4000);
    const next = await toWalkingDraw(page, game, m, 3);
    ctx.check(`${label}: a draw that walks 3 or more spaces was found`, next !== null);
    if (next === null) return;
    await page.evaluate(WATCH_WALK, { marker: next.who, sel: WRAPPER });
    await page.evaluate(WATCH_FX, WRAPPER);
    await tap(page, m);
    await page.waitForTimeout(1500);
    const rec = await page.evaluate(() => window.__walk);
    const fx = await page.evaluate(() => window.__fxSeen);
    await page.evaluate(() => {
      window.__walk.stop = true;
    });
    ctx.check(`${label}: the figurine is placed at once (the wrapper never says data-moving true)`, rec.moving === false, JSON.stringify(rec));
    ctx.check(`${label}: the walker's marker takes one new place and no other (${rec.seen.length} seen)`, rec.seen.length <= 2, JSON.stringify(rec.seen));
    ctx.check(`${label}: no effect is drawn for a plain walk`, Object.keys(fx.words).filter((w) => !w.startsWith('wait')).length === 0, JSON.stringify(fx));
    ctx.check(`${label}: no [data-floater] runs a transform animation`, (await page.evaluate(() => [...document.querySelectorAll('[data-floater]')].every((el) => el.firstElementChild.getAnimations().every((a) => a.animationName !== 'ppp-float-3d')))) === true);
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// A tap while a walk plays: the figurines are placed at once.
async function skipWalk(ctx, preset, game) {
  const label = `${preset} skip`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: true });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await settledView(page, 4000);
    const next = await toWalkingDraw(page, game, m, 4);
    ctx.check(`${label}: a draw that walks 4 or more spaces was found`, next !== null);
    if (next === null) return;
    const r = await page.evaluate(SKIP_DURING_WALK, { sel: WRAPPER, pass: PLAY.passTo('') });
    m.draw();
    m.pass();
    ctx.check(`${label}: the walk was playing when the Pass-to tap came (data-moving ${r.during})`, r.during === 'true', JSON.stringify(r));
    ctx.check(`${label}: two frames after the tap no figurine is moving and no effect is drawn (only the next pilgrim's waiting ring)`, r.after === 'false' && (r.fx ?? '').split(' ').filter((w) => w !== '' && w !== 'wait').length === 0, JSON.stringify(r));
    const want = `${next.who}:${next.to}`;
    ctx.check(`${label}: the walker stands on its destination ${next.to} (data-at ${r.at})`, typeof r.at === 'string' && r.at.split(' ').includes(want), JSON.stringify({ r, want }));
    await dismissHandoff(page);
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export async function celebrate(ctx, preset) {
  const label = `${preset} celebrate`;
  const shortcut = findScenario('shortcut');
  const bonus = findScenario('quizBonus');
  const trap = findScenario('trap');
  const win = findScenario('shortGame');
  const first = findScenario('firstQuestion');
  ctx.check('the shortcut, quizBonus, trap, shortGame and firstQuestion scenarios were found', [shortcut, bonus, trap, win, first].every((g) => g !== null));
  if ([shortcut, bonus, trap, win, first].some((g) => g === null)) return;

  // C1: a ride ends with a ring on the destination stone, the ribbon bright during it.
  {
    const { page, context, errors, mm } = await openAtHigh(ctx, preset, shortcut);
    try {
      const to = mm.state.question.to;
      await setMotion(page, true);
      await page.evaluate(WATCH_FX, WRAPPER);
      await lumaWhile(page, preset, to, to, async () => {
        await continueBtn(page).click();
        mm.cont();
      });
      await brightens(ctx, page, `${label} shortcut`, `ring@${to}`, to);
      ctx.check(`${label} shortcut: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // C3: a right quiz answer's bonus shows a "+n" floater in ACCENT on a LOW plate above the marker, rising and fading.
  {
    const { page, context, errors, mm } = await openAtHigh(ctx, preset, bonus);
    try {
      const i = mm.rightOption();
      await page.locator('dialog[open] [role="group"] button').nth(i).click();
      mm.answer(i);
      await continueBtn(page).waitFor({ state: 'visible', timeout: 5000 });
      const steps = mm.state.question.bonus ? mm.state.question.bonus.steps : null;
      await setMotion(page, true);
      await page.evaluate(WATCH_FX, WRAPPER);
      await page.evaluate(WATCH_FLOATERS);
      await continueBtn(page).click();
      mm.cont();
      await page.waitForFunction(() => window.__fl && window.__fl.done === true, null, { timeout: 15000 });
      const rec = await page.evaluate(() => window.__fl);
      const fx = await page.evaluate(() => window.__fxSeen);
      const u = await unitPx(page, 'u');
      const f = rec.floaters[0];
      ctx.check(`${label} floater: the right answer gave a bonus of ${steps} spaces`, typeof steps === 'number' && steps > 0, String(steps));
      ctx.check(`${label} floater: exactly one [data-floater] shows, reading ${PLAY.floater(steps)}`, rec.floaters.length === 1 && f.text === PLAY.floater(steps), JSON.stringify(rec.floaters.map((x) => x.text)));
      if (f !== undefined) {
        ctx.check(`${label} floater: its text is ACCENT on glass of alpha 0.92`, f.color === rgbOf(ACCENT) && alphaOf(f.background) >= 0.9, JSON.stringify({ color: f.color, background: f.background }));
        ctx.check(`${label} floater: it is aria-hidden and takes no pointer events`, f.hidden && f.pointer === 'none', JSON.stringify(f));
        ctx.check(`${label} floater: it stands above its pilgrim's marker`, f.box !== null && f.marker !== null && f.box.bottom <= f.marker.top + 1 && Math.abs(f.box.x - f.marker.x) <= 4 * u * 3, JSON.stringify({ box: f.box, marker: f.marker }));
        ctx.check(`${label} floater: it rises 16u (${(-f.rise / u).toFixed(1)}u seen) and fades out (opacity ${f.opacities[0]} to ${f.opacities[f.opacities.length - 1]})`, -f.rise >= 12 * u && -f.rise <= 17 * u && f.opacities[f.opacities.length - 1] < 0.5 && f.opacities[0] > 0.8, JSON.stringify({ rise: f.rise, u, opacities: f.opacities.slice(0, 3) }));
        ctx.check(`${label} floater: it runs the rise (ppp-float-3d) and is gone within 3 s`, f.anims.includes('ppp-float-3d') && rec.gone !== null, JSON.stringify({ anims: f.anims, gone: rec.gone }));
      }
      const small = Object.keys(fx.words).filter((w) => w.startsWith('ring-small@'));
      ctx.check(`${label} floater: a ring is drawn on each bonus step (${small.length} stones, ${steps} steps)`, small.length >= 1 && small.length <= steps, JSON.stringify(fx.words));
      ctx.check(`${label} floater: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // C5: arriving on a trap pulses the trap space's ring (white, never red) at the trap space.
  {
    const { page, context, errors, mm } = await openAtHigh(ctx, preset, trap, trap.steps.slice(0, -1));
    try {
      const who = mm.state.cur;
      await setMotion(page, true);
      await page.evaluate(WATCH_FX, WRAPPER);
      const at = endSpace(trap, who);
      await lumaWhile(page, preset, at, at, async () => {
        await page.locator('#draw-card').click();
        mm.draw();
      });
      await brightens(ctx, page, `${label} trap`, `pulse@${at}`, at);
      const fx = await page.evaluate(() => window.__fxSeen);
      const drawn = Object.keys(fx.words).filter((w) => w !== 'wait');
      ctx.check(`${label} trap: the only effect drawn is one pulse at the trap space ${at}`, drawn.length === 1 && fx.words[`pulse@${at}`] === 1, JSON.stringify(fx.words));
      ctx.check(`${label} trap: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // C6: Glorification draws rays from the city and three rings at the last space.
  {
    const { page, context, errors, mm } = await openAtHigh(ctx, preset, win, win.steps.slice(0, -1));
    try {
      await setMotion(page, true);
      await page.evaluate(WATCH_FX, WRAPPER);
      await page.locator('#draw-card').click();
      mm.draw();
      await page.waitForTimeout(4500);
      const fx = await page.evaluate(() => window.__fxSeen);
      ctx.check(`${label} win: the draw ended the game`, mm.state.phase === 'end', mm.state.phase);
      ctx.check(`${label} win: rays are drawn from the city`, fx.words['rays@133'] === 1, JSON.stringify(fx.words));
      ctx.check(`${label} win: three rings are drawn at the last space, one after another`, Object.entries(fx.words).some(([w, n]) => w === 'ring@133' && n >= 1) && (await readFx(page)).length === 0, JSON.stringify(fx.words));
      ctx.check(`${label} win: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // The waiting pulse under the active pilgrim while the deck waits.
  {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: first.code, graphics: 'high', motion: true });
    try {
      await startGame(page, { pilgrims: first.numP, quiz: first.quiz });
      await settledView(page, 4000);
      ctx.check(`${label} waiting: the world draws a ring under the waiting pilgrim`, await waitFx(page, 'wait', 4000), (await readFx(page)).join(' '));
      await page.locator('#draw-card').click();
      const gone = await page.waitForFunction((sel) => !(document.querySelector(sel)?.getAttribute('data-fx') ?? '').split(' ').includes('wait'), WRAPPER, { timeout: 2000 }).then(() => true, () => false);
      ctx.check(`${label} waiting: the ring goes when the draw starts`, gone);
      ctx.check(`${label} waiting: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  await skipWalk(ctx, preset, first);
  await reducedWalk(ctx, preset, first);

  // Reduced: a quiz bonus draws one still ring at its last space and no floater.
  {
    const { page, context, errors, mm } = await openAtHigh(ctx, preset, bonus);
    try {
      const i = mm.rightOption();
      await page.locator('dialog[open] [role="group"] button').nth(i).click();
      mm.answer(i);
      await continueBtn(page).waitFor({ state: 'visible', timeout: 5000 });
      await page.evaluate(WATCH_FX, WRAPPER);
      await page.evaluate(WATCH_FLOATERS);
      await continueBtn(page).click();
      mm.cont();
      await page.waitForTimeout(1000);
      const fx = await page.evaluate(() => window.__fxSeen);
      const rec = await page.evaluate(() => window.__fl);
      ctx.check(`${label} reduced bonus: one still ring is drawn and no floater appears`, Object.keys(fx.words).filter((w) => w.startsWith('ring@')).length === 1 && rec.floaters.length === 0, JSON.stringify({ fx: fx.words, floaters: rec.floaters.length }));
      ctx.check(`${label} reduced bonus: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}

// Records, from now, every value the wrapper's data-shot takes with its time in ms, the time of every pointer press (the board's own
// capture listener, which ends the shot, was added first and so runs before this one: a cut can be logged a millisecond ahead of its press), and
// the time the first question card (a dialog) is open, all in window.__shot. A press is noted in the capture phase, before the
// page's own handlers.
const WATCH_SHOT = (sel) => {
  const wrap = document.querySelector(sel);
  const t0 = performance.now();
  const rec = { log: [], presses: [], openAt: null };
  window.__shot = rec;
  const note = () => rec.log.push({ t: Math.round(performance.now() - t0), shot: wrap.getAttribute('data-shot') });
  note();
  new MutationObserver(note).observe(wrap, { attributes: true, attributeFilter: ['data-shot'] });
  document.addEventListener(
    'pointerdown',
    () => {
      rec.presses.push(Math.round(performance.now() - t0));
    },
    true,
  );
  const seeCard = () => {
    if (rec.openAt === null && document.querySelector('dialog[data-shell][open]')) rec.openAt = Math.round(performance.now() - t0);
  };
  new MutationObserver(seeCard).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
};

// What the data-shot log of WATCH_SHOT says: the kinds seen, and for the first shot (the first value other than none) when it
// started, when the next none came and how long it was shown.
function shotFacts(rec) {
  const seen = [...new Set(rec.log.map((e) => e.shot))].filter((k) => k !== 'none');
  const first = rec.log.findIndex((e) => e.shot !== 'none');
  if (first < 0) return { seen, start: null, end: null, ms: null, kind: null };
  const after = rec.log.slice(first + 1).find((e) => e.shot === 'none');
  const start = rec.log[first].t;
  return { seen, kind: rec.log[first].shot, start, end: after ? after.t : null, ms: after ? after.t - start : null };
}

const readShot = (page) => page.evaluate((sel) => document.querySelector(sel)?.getAttribute('data-shot') ?? null, WRAPPER);

// The three shots on one preset (plan 06.1-16). Each scenario is played to the draw or Continue before the shot with
// reduced motion (fast), then motion is turned on and the shot's own tap is made.
export async function shots(ctx, preset) {
  const label = `${preset} shots`;
  const shortcut = findScenario('shortcut');
  const flight = findScenario('flight');
  const trap = findScenario('trap');
  ctx.check('the shortcut, flight and trap scenarios were found', [shortcut, flight, trap].every((g) => g !== null));
  if ([shortcut, flight, trap].some((g) => g === null)) return;
  const FLOOR = 950;
  // The plan's 2000 ms, and 500 ms more: a frame cannot close a shot while the main thread is busy, and on the phone the
  // pass-the-device screen that opens at the end of a Continue stalls the frames for up to a second on this machine's GPU.
  const LIMIT = 2500;
  const cases = [
    { name: 'shortcut', game: shortcut, steps: shortcut.steps, act: (page, mm) => continueBtn(page).click().then(() => mm.cont()) },
    { name: 'flight', game: flight, steps: flight.steps.slice(0, -1), act: (page, mm) => page.locator('#draw-card').click().then(() => mm.draw()) },
    { name: 'trap', game: trap, steps: trap.steps.slice(0, -1), act: (page, mm) => page.locator('#draw-card').click().then(() => mm.draw()) },
  ];

  // Motion on: the shot plays for its time, ends on its own and the view is home.
  for (const c of cases) {
    const { page, context, errors, mm } = await openAtHigh(ctx, preset, c.game, c.steps);
    try {
      await setMotion(page, true);
      ctx.check(`${label} ${c.name}: before the move data-shot reads none`, (await readShot(page)) === 'none');
      await page.evaluate(WATCH_SHOT, WRAPPER);
      await c.act(page, mm);
      await page.waitForTimeout(3000);
      const rec = await page.evaluate(() => window.__shot);
      const f = shotFacts(rec);
      ctx.detail[`shot ${preset} ${c.name}`] = { startMs: f.start, endMs: f.end, shownMs: f.ms, seen: f.seen, cardOpenMs: rec.openAt };
      ctx.check(`${label} ${c.name}: data-shot said ${c.name} and nothing else (${f.seen.join(', ') || 'none seen'})`, f.seen.length === 1 && f.seen[0] === c.name, JSON.stringify(rec.log));
      ctx.check(`${label} ${c.name}: it ended with none within ${LIMIT} ms of starting, a nominal 1200 to 1400 ms and a stalled frame at most (${f.ms} ms)`, f.ms !== null && f.ms <= LIMIT, JSON.stringify(rec.log));
      if (c.name === 'shortcut') ctx.check(`${label} shortcut: it was shown for at least ${FLOOR} ms (${f.ms} ms), the ride's 1200 ms shot less a poll`, f.ms !== null && f.ms >= FLOOR, JSON.stringify(rec.log));
      if (c.name === 'flight') ctx.check(`${label} flight: it was shown for at least ${FLOOR} ms (${f.ms} ms), the 1000 ms floor less a poll`, f.ms !== null && f.ms >= FLOOR, JSON.stringify(rec.log));
      if (c.name === 'trap') {
        ctx.check(`${label} trap: it was shown for at least ${FLOOR} ms (${f.ms} ms)`, f.ms !== null && f.ms >= FLOOR, JSON.stringify(rec.log));
        const late = MOTION.cardWait + 400;
        ctx.check(`${label} trap: the question card opened ${rec.openAt} ms after the Draw tap, within ${MOTION.cardWait} ms and the motion group's slack`, rec.openAt !== null && rec.presses.length > 0 && rec.openAt - rec.presses[0] <= late, JSON.stringify({ presses: rec.presses, openAt: rec.openAt }));
      }
      const view = await settledView(page, 4000);
      ctx.check(`${label} ${c.name}: after the shot the view is on the active space (data-view-focus equals data-camera-target)`, view !== null && view.focus !== null && view.focus === view.target, JSON.stringify(view));
      ctx.check(`${label} ${c.name}: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // A tap on an enabled control (the Sound button) during a shot ends it within two frames.
  for (const c of cases) {
    const { page, context, errors, mm } = await openAtHigh(ctx, preset, c.game, c.steps);
    try {
      await setMotion(page, true);
      await page.evaluate(WATCH_SHOT, WRAPPER);
      // The Sound button's place is read first: the question card that opens at the end of a flight or a trap landing is
      // heavy to draw and makes the box inert, so the press is a mouse click at that place the moment the shot is seen.
      const box = await page.locator('#sound-button').boundingBox();
      // A reply from a High page takes up to about a second to reach this script on this machine's GPU (a page.evaluate measured
      // 60 ms on Classic and up to 770 ms at High, with no page task over 160 ms), and the shortcut ride is shown for 1200 ms.
      // So nothing waits on anything else between the shot being seen and the press: the wait for the shot is armed before the
      // move that starts it, the move's own round trips are not waited for, and the press is sent as one pipelined move, down
      // and up the moment the page says the shot plays. (It was the move's replies, the wait's reply and the move to the button
      // in turn, so a slow reply or two put the press after the 1200 ms ride had ended.)
      const playingP = page
        .waitForFunction((sel) => document.querySelector(sel)?.getAttribute('data-shot') !== 'none', WRAPPER, { timeout: 4000, polling: 10 })
        .then(() => true, () => false);
      const acted = c.act(page, mm);
      const playing = await playingP;
      ctx.check(`${label} ${c.name} skip: the shot started`, playing);
      if (!playing) {
        await acted;
        continue;
      }
      const pressed = [page.mouse.move(box.x + box.width / 2, box.y + box.height / 2), page.mouse.down(), page.mouse.up()];
      await Promise.all([acted, ...pressed]);
      await page.waitForTimeout(250);
      const rec = await page.evaluate(() => window.__shot);
      const f = shotFacts(rec);
      const pressAt = rec.presses.length > 1 ? rec.presses[rec.presses.length - 1] : null;
      const cut = pressAt !== null && f.end !== null ? f.end - pressAt : null;
      ctx.detail[`skip ${preset} ${c.name}`] = { pressMs: pressAt, endMs: f.end, shownMs: f.ms };
      ctx.check(`${label} ${c.name} skip: a tap on an enabled control set data-shot none within two frames of the press (${cut} ms)`, cut !== null && cut >= -20 && cut <= 100, JSON.stringify(rec.log));
      ctx.check(`${label} ${c.name} skip: the shot was cut short (shown ${f.ms} ms, under its length)`, f.ms !== null && f.ms < FLOOR, JSON.stringify(rec.log));
      ctx.check(`${label} ${c.name} skip: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // Reduced motion: no shot on any of the three.
  for (const c of cases) {
    const { page, context, errors, mm } = await openAtHigh(ctx, preset, c.game, c.steps);
    try {
      await page.evaluate(WATCH_SHOT, WRAPPER);
      await c.act(page, mm);
      await page.waitForTimeout(2500);
      const rec = await page.evaluate(() => window.__shot);
      ctx.check(`${label} ${c.name} reduced: data-shot never leaves none (${rec.log.length} value(s) seen)`, rec.log.every((e) => e.shot === 'none'), JSON.stringify(rec.log));
      const view = await settledView(page, 4000);
      ctx.check(`${label} ${c.name} reduced: the view is on the active space`, view !== null && view.focus !== null && view.focus === view.target, JSON.stringify(view));
      ctx.check(`${label} ${c.name} reduced: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}

// Installed before the page's own scripts: records every value data-shot and data-city-in-frame take (with the time) and every
// pointer press, in window.__open. It watches the whole document, so it sees the wrapper whenever the play screen makes it.
const WATCH_OPENING = () => {
  const t0 = performance.now();
  const rec = { shot: [], city: [], presses: [] };
  window.__open = rec;
  const at = () => Math.round(performance.now() - t0);
  // The page's own clock in the same time base, so a wait inside the page can name a time after a recorded one.
  window.__openNow = at;
  new MutationObserver((list) => {
    for (const m of list) {
      const v = m.target.getAttribute(m.attributeName);
      if (m.attributeName === 'data-shot') rec.shot.push({ t: at(), shot: v });
      else rec.city.push({ t: at(), inFrame: v });
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-shot', 'data-city-in-frame'] });
  document.addEventListener('pointerdown', () => rec.presses.push(at()), true);
};

// The D-21 opening shot on one preset.
export async function opening(ctx, preset) {
  const label = `${preset} opening`;
  const game = findScenario('firstQuestion');
  ctx.check(`${label}: a seeded game was found`, game !== null);
  if (game === null) return;
  const LIMIT = 2400;
  const begin = async (motion) => {
    const opened = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion, init: WATCH_OPENING });
    await startGame(opened.page, { pilgrims: game.numP, quiz: game.quiz });
    return opened;
  };
  const read = (page) => page.evaluate(() => window.__open);
  const started = (rec) => rec.shot.find((e) => e.shot === 'opening') ?? null;
  const ended = (rec, from) => rec.shot.find((e) => e.shot === 'none' && e.t > from) ?? null;

  // Left alone: it plays, holds the city in the frame, ends by itself and leaves the view on the active space.
  {
    const { page, context, errors } = await begin(true);
    try {
      const saw = await page.waitForFunction(() => window.__open.shot.some((e) => e.shot === 'opening'), null, { timeout: 8000, polling: 20 }).then(() => true, () => false);
      ctx.check(`${label}: data-shot says opening on the first turn`, saw);
      if (saw) {
        await page.waitForFunction(() => window.__open.shot.some((e) => e.shot === 'none' && e.t > window.__open.shot.find((x) => x.shot === 'opening').t), null, { timeout: 8000, polling: 50 }).catch(() => {});
        await page.waitForTimeout(700);
        const rec = await read(page);
        const s = started(rec);
        const e = ended(rec, s.t);
        const first = rec.city.find((c) => c.t >= s.t);
        // Its clock starts once its first frame is on the screen, which on a modest GPU can be a second or more after data-shot
        // says opening, so the length is judged from that frame.
        const drawn = first === undefined ? s.t : first.t;
        // The first frame of the opening can take seconds to draw on a modest GPU (it shows the whole road for the first time), so
        // the frames that fall in the hold may be few: any frame drawn while it plays that says the city is in the frame counts.
        const during = rec.city.filter((c) => c.t >= s.t && (e === null || c.t <= e.t)).map((c) => c.inFrame);
        const mid = during.includes('true') ? 'true' : 'false';
        ctx.detail[`opening ${preset}`] = { startMs: s.t, firstFrameMs: first === undefined ? null : first.t, endMs: e ? e.t : null, playedMs: e ? e.t - drawn : null, lastPressMs: rec.presses.length ? rec.presses[rec.presses.length - 1] : null };
        ctx.check(`${label}: it began after the last tap on the screen before it (the handoff's, on the phone), so it is seen`, rec.presses.every((t) => t <= s.t), JSON.stringify({ presses: rec.presses, start: s.t }));
        ctx.check(`${label}: while it plays the city itself is in the frame (data-city-in-frame ${mid} in ${during.length} frame(s))`, mid === 'true', JSON.stringify(rec.city.slice(0, 12)));
        ctx.check(`${label}: the first frame drawn for it has the city in the frame (the hold)`, first !== undefined && first.inFrame === 'true', JSON.stringify(rec.city.slice(0, 6)));
        ctx.check(`${label}: from its first frame it ran its 2000 ms and ended with none by itself, within ${LIMIT} ms (${e ? e.t - drawn : 'never'} ms)`, e !== null && e.t - drawn <= LIMIT, JSON.stringify(rec.shot));
        ctx.check(`${label}: it ran for at least 1800 ms, the 2000 ms shot less a frame (${e ? e.t - drawn : 'never'} ms)`, e !== null && e.t - drawn >= 1800, JSON.stringify(rec.shot));
        const after = rec.city[rec.city.length - 1];
        ctx.check(`${label}: once it is over the city is out of the frame again, as on any turn (the glow marks it)`, after !== undefined && after.inFrame === 'false', JSON.stringify(rec.city.slice(-3)));
        const view = await settledView(page, 4000);
        ctx.check(`${label}: after it the view is on the active space (data-view-focus equals data-camera-target)`, view !== null && view.focus !== null && view.focus === view.target, JSON.stringify(view));
        const beacon = await page.evaluate(() => {
          const b = document.querySelector('[data-city-beacon]');
          return b ? { opacity: b.style.opacity, visible: document.querySelector('[data-camera-target]').getAttribute('data-city-visible') } : null;
        });
        ctx.check(`${label}: the gold edge glow is back for the rest of the game`, beacon !== null && beacon.opacity === '1' && beacon.visible === 'true', JSON.stringify(beacon));
      }
      ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // A tap on an enabled control (the Sound button) ends it within two frames.
  {
    const { page, context, errors } = await begin(true);
    try {
      // The button is measured and the pointer put on it before the opening starts (it starts seconds after Start): see below.
      const box = await page.locator('#sound-button').boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      const saw = await page.waitForFunction(() => window.__open.shot.some((e) => e.shot === 'opening'), null, { timeout: 8000, polling: 10 }).then(() => true, () => false);
      ctx.check(`${label} skip: the opening started`, saw);
      if (saw) {
        // Every step between the shot's first frame and the press is a round trip to the page, and on a hardware GPU running the
        // High world a reply takes up to about a second to come back (a page.evaluate measured at 60 ms on Classic and up to 770 ms
        // at High while the page itself ran no task over 160 ms). The 2 s shot ended before the old chain of five or six round
        // trips (box, wait, timer, move, down, up) delivered the press. So the button is measured and the pointer put on it
        // first (above), the wait for the first drawn frame and the 200 ms after it happen inside the page, and the press is a
        // single down and up: one reply, then one press.
        // Wait for a frame drawn on the opening's first pose (its first frame can take seconds), then press a little later.
        await page.waitForFunction(
          () => {
            const r = window.__open;
            const s = r.shot.find((e) => e.shot === 'opening');
            const c = s === undefined ? undefined : r.city.find((f) => f.t >= s.t);
            return c !== undefined && window.__openNow() >= c.t + 200;
          },
          null,
          { timeout: 15000, polling: 10 },
        );
        await page.mouse.down();
        await page.mouse.up();
        await page.waitForTimeout(900);
        const rec = await read(page);
        const s = started(rec);
        const press = rec.presses[rec.presses.length - 1];
        const e = ended(rec, s.t);
        ctx.detail[`opening skip ${preset}`] = { startMs: s.t, pressMs: press, endMs: e ? e.t : null };
        ctx.check(`${label} skip: a tap on the Sound button set data-shot none within two frames (${e ? e.t - press : 'never'} ms)`, e !== null && e.t - press >= -20 && e.t - press <= 100, JSON.stringify(rec.shot));
        const firstDrawn = rec.city.find((c) => c.t >= s.t);
        ctx.check(`${label} skip: it was cut short (played ${e && firstDrawn ? e.t - firstDrawn.t : 'never'} ms of its 2000)`, e !== null && firstDrawn !== undefined && e.t - firstDrawn.t < 1500, JSON.stringify(rec.shot));
        const after = rec.city[rec.city.length - 1];
        ctx.check(`${label} skip: the city is out of the frame again after the tap`, after !== undefined && after.inFrame === 'false', JSON.stringify(rec.city.slice(-3)));
        const view = await settledView(page, 4000);
        ctx.check(`${label} skip: the view is on the active space`, view !== null && view.focus !== null && view.focus === view.target, JSON.stringify(view));
      }
      ctx.check(`${label} skip: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // Reduced motion: no opening, the view is on the follow pose from the first frame.
  {
    const { page, context, errors } = await begin(false);
    try {
      await page.waitForTimeout(3000);
      const rec = await read(page);
      ctx.check(`${label} reduced: data-shot never leaves none (${rec.shot.length} value(s) seen)`, rec.shot.every((e) => e.shot === 'none'), JSON.stringify(rec.shot));
      ctx.check(`${label} reduced: the city is never in the frame on turn one`, rec.city.every((e) => e.inFrame === 'false'), JSON.stringify(rec.city.slice(0, 6)));
      const view = await settledView(page, 4000);
      ctx.check(`${label} reduced: the view is on the active space`, view !== null && view.focus !== null && view.focus === view.target, JSON.stringify(view));
      ctx.check(`${label} reduced: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // Once per game: a draw ends it, and the next pilgrim's turn does not play it again.
  {
    const { page, context, errors } = await begin(true);
    const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    try {
      const saw = await page.waitForFunction(() => window.__open.shot.some((e) => e.shot === 'opening'), null, { timeout: 8000, polling: 10 }).then(() => true, () => false);
      ctx.check(`${label} once: the opening started`, saw);
      const first = m.state.cur;
      let turns = 0;
      for (let n = 0; n < 40 && m.state.phase === 'play' && turns < 2; n++) {
        const was = m.state.cur;
        await tap(page, m);
        if (m.state.cur !== was) turns += 1;
      }
      await page.waitForTimeout(2800);
      const rec = await read(page);
      const plays = rec.shot.filter((e, i) => e.shot === 'opening' && (i === 0 || rec.shot[i - 1].shot !== 'opening')).length;
      ctx.check(`${label} once: after ${turns} turn change(s) from pilgrim ${first} the opening played exactly once (${plays})`, turns >= 1 && plays === 1, JSON.stringify(rec.shot));
      ctx.check(`${label} once: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}

// ─── The storm (plan 06.1-17, task 1 and 2) ───

// Installed on the page once the board is up: every animation frame (after the world's own, which runs first) it draws the
// canvas down to a small 2D canvas and records the time, data-flash-count and the mean luminance (Rec. 709 of the linear
// value) of the whole frame and of the top fifth of the board rectangle. A frame that comes back blank is counted, not used.
const STORM_SAMPLER = ({ sel }) => {
  const wrap = document.querySelector(sel);
  const canvas = wrap.querySelector(':scope > canvas');
  const W = 64;
  const H = 36;
  const small = document.createElement('canvas');
  small.width = W;
  small.height = H;
  const g = small.getContext('2d', { willReadFrequently: true });
  const r = wrap.getBoundingClientRect();
  const c = canvas.getBoundingClientRect();
  const x0 = Math.max(0, Math.floor(((r.left - c.left) / c.width) * W));
  const x1 = Math.min(W, Math.ceil(((r.right - c.left) / c.width) * W));
  const y0 = Math.max(0, Math.floor(((r.top - c.top) / c.height) * H));
  const y1 = Math.min(H, Math.max(y0 + 1, Math.ceil(((r.top - c.top + r.height * 0.2) / c.height) * H)));
  const lut = new Float64Array(256);
  for (let v = 0; v < 256; v++) {
    const s = v / 255;
    lut[v] = s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }
  const rec = { t: [], n: [], full: [], band: [], blank: 0, stop: false, daylight: [] };
  window.__storm = rec;
  const tick = (now) => {
    if (rec.stop) return;
    requestAnimationFrame(tick);
    g.drawImage(canvas, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data;
    let sum = 0;
    let top = 0;
    let topN = 0;
    let any = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const l = 0.2126 * lut[d[i]] + 0.7152 * lut[d[i + 1]] + 0.0722 * lut[d[i + 2]];
        any += d[i] + d[i + 1] + d[i + 2];
        sum += l;
        if (y >= y0 && y < y1 && x >= x0 && x < x1) {
          top += l;
          topN += 1;
        }
      }
    }
    if (any === 0) {
      rec.blank += 1;
      return;
    }
    rec.t.push(now);
    rec.n.push(Number(wrap.getAttribute('data-flash-count') ?? '0'));
    rec.full.push(sum / (W * H));
    rec.band.push(top / Math.max(1, topN));
  };
  requestAnimationFrame(tick);
};

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length === 0 ? 0 : s[s.length >> 1];
};

// A series sampled at irregular times, as the screen shows it (each sample holds until the next), on a regular grid.
function holdSeries(ts, vals, stepMs) {
  if (ts.length === 0) return new Float64Array(0);
  const total = ts[ts.length - 1] - ts[0];
  const out = new Float64Array(Math.max(0, Math.floor(total / stepMs)));
  let j = 0;
  for (let i = 0; i < out.length; i++) {
    const at = ts[0] + i * stepMs;
    while (j + 1 < ts.length && ts[j + 1] <= at) j++;
    out[i] = vals[j];
  }
  return out;
}

// The largest rise of a counter inside any window of ms.
function mostIn(ts, ns, ms) {
  let most = 0;
  let j = 0;
  for (let i = 0; i < ts.length; i++) {
    while (j < ts.length && ts[j] <= ts[i] + ms) j++;
    most = Math.max(most, ns[j - 1] - ns[i]);
  }
  return most;
}

// Starts the sampler, lets it run for ms, and returns what it saw.
async function watchStorm(page, ms, between = null) {
  await page.evaluate(STORM_SAMPLER, { sel: WRAPPER });
  const out = between === null ? await page.waitForTimeout(ms) : await between(ms);
  const rec = await page.evaluate(() => {
    window.__storm.stop = true;
    return window.__storm;
  });
  return { rec, out };
}

// What the sampler's series say, in numbers for the JSON line and the checks.
function stormFacts(rec) {
  const seconds = rec.t.length > 1 ? (rec.t[rec.t.length - 1] - rec.t[0]) / 1000 : 0;
  const full = holdSeries(rec.t, rec.full, 10);
  const band = holdSeries(rec.t, rec.band, 10);
  const fmax = full.length ? Math.max(...full) : 0;
  const fmed = median(rec.full);
  return {
    frames: rec.t.length,
    blank: rec.blank,
    fps: seconds > 0 ? Number((rec.t.length / seconds).toFixed(1)) : 0,
    pulses: rec.n.length ? rec.n[rec.n.length - 1] - rec.n[0] : 0,
    counterPerSecond: mostIn(rec.t, rec.n, 1000),
    fullFlashes: opposingTransitions(full, { sampleMs: 10 }),
    bandFlashes: opposingTransitions(band, { sampleMs: 10 }),
    fullMedian: Number(fmed.toFixed(4)),
    fullMax: Number(fmax.toFixed(4)),
    bandMedian: Number(median(rec.band).toFixed(4)),
    bandMax: Number((band.length ? Math.max(...band) : 0).toFixed(4)),
    lift: fmed > 0 ? Number((fmax / fmed).toFixed(2)) : 0,
    spread: fmax > 0 ? Number(((fmax - Math.min(...rec.full)) / fmax).toFixed(4)) : 0,
  };
}

// The storm on one preset: the first turn with motion on, then with reduced motion, then a late game with motion on.
export async function storm(ctx, preset, game, lateGame) {
  const label = `${preset} storm`;
  const WATCH_MS = 20000;
  let early = null;
  // 1) the first turn, motion on
  {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: true });
    try {
      await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
      await page.waitForFunction((sel) => document.querySelector(sel)?.hasAttribute('data-daylight'), WRAPPER, { timeout: 10000 }).catch(() => {});
      // the opening shot (2 s) and the first frames are over, and the page is quiet
      await page.waitForFunction(() => document.querySelector('[data-camera-target]')?.getAttribute('data-shot') === 'none', null, { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const rain = await page.evaluate((sel) => document.querySelector(sel)?.getAttribute('data-rain') ?? null, WRAPPER);
      const b = await page.locator(WRAPPER).boundingBox();
      // screenshots of the top fifth of the board as fast as the harness allows, beside the in-page sampler
      const shotsAt = [];
      const shotsLuma = [];
      const { rec } = await watchStorm(page, WATCH_MS, async (ms) => {
        const t0 = Date.now();
        while (Date.now() - t0 < ms) {
          const px = await samplePixels(page, { x: b.x, y: b.y, width: b.width, height: b.height * 0.2 });
          shotsAt.push(Date.now() - t0);
          shotsLuma.push(px.mean);
        }
      });
      const f = stormFacts(rec);
      const shot = holdSeries(shotsAt, shotsLuma, 10);
      const shotFlashes = opposingTransitions(shot, { sampleMs: 10 });
      const shotRate = Number((shotsAt.length / (WATCH_MS / 1000)).toFixed(1));
      early = f;
      ctx.detail[`storm ${preset}`] = { ...f, screenshotSamples: shotsAt.length, screenshotHz: shotRate, screenshotFlashes: shotFlashes, screenshotMax: shotsLuma.length ? Number(Math.max(...shotsLuma).toFixed(4)) : 0, screenshotMedian: Number(median(shotsLuma).toFixed(4)) };
      ctx.check(`${label}: on the first turn data-rain reads 1.00 (${rain})`, rain === '1.00', String(rain));
      ctx.check(`${label}: the sampler read real frames (${f.frames} frames, ${f.blank} blank, ${f.fps} per second)`, f.frames >= 100 && f.blank <= f.frames * 0.1, JSON.stringify(f));
      ctx.check(`${label}: lightning struck at least once in ${WATCH_MS / 1000} s (${f.pulses} pulse(s) counted)`, f.pulses >= 1, JSON.stringify(f));
      ctx.check(`${label}: data-flash-count never rises by more than 3 in any one second (${f.counterPerSecond})`, f.counterPerSecond <= 3, JSON.stringify(f));
      ctx.check(`${label}: the canvas shows the flash (the brightest frame is ${f.lift} times the median)`, f.pulses < 1 || f.lift >= 1.1, JSON.stringify(f));
      ctx.check(`${label}: no one-second window of the canvas has more than 3 flashes (whole frame ${f.fullFlashes}, top fifth ${f.bandFlashes})`, f.fullFlashes <= 3 && f.bandFlashes <= 3, JSON.stringify(f));
      ctx.check(`${label}: no one-second window of the screenshots has more than 3 flashes (${shotFlashes} in ${shotsAt.length} samples, ${shotRate} per second)`, shotFlashes <= 3 && shotsAt.length >= 10, JSON.stringify(ctx.detail[`storm ${preset}`]));
      ctx.check(`${label}: the frame never goes white (the brightest mean luminance is ${f.fullMax})`, f.fullMax < 0.7, JSON.stringify(f));
      ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // 2) the same turn with reduced motion: no flash, a still frame
  {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: false });
    try {
      await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
      await page.waitForFunction((sel) => document.querySelector(sel)?.hasAttribute('data-daylight'), WRAPPER, { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(2500);
      const { rec } = await watchStorm(page, 10000);
      const f = stormFacts(rec);
      ctx.detail[`storm reduced ${preset}`] = f;
      ctx.check(`${label} reduced: the sampler read real frames (${f.frames} frames, ${f.blank} blank)`, f.frames >= 50 && f.blank <= f.frames * 0.1, JSON.stringify(f));
      ctx.check(`${label} reduced: data-flash-count stays 0 for 10 s (${rec.n.length ? rec.n[rec.n.length - 1] : 'none'})`, rec.n.length > 0 && rec.n.every((n) => n === 0), JSON.stringify(f));
      ctx.check(`${label} reduced: the frames do not change by 10 percent (spread ${f.spread}, ${f.fullFlashes} flashes)`, f.spread < 0.1 && f.fullFlashes === 0 && f.bandFlashes === 0, JSON.stringify(f));
      ctx.check(`${label} reduced: the rain layer is a still picture (the frames are the same)`, f.spread < 0.001, JSON.stringify(f));
      ctx.check(`${label} reduced: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // 3) a late game: past space 100 the daylight is above 0.40, so the sky has lifted and no bolt may strike
  if (lateGame !== null) {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: lateGame.code, graphics: 'high', motion: false });
    const m = mirror({ code: lateGame.code, numP: lateGame.numP, quiz: lateGame.quiz });
    try {
      await startGame(page, { pilgrims: lateGame.numP, quiz: lateGame.quiz });
      await page.waitForFunction((sel) => document.querySelector(sel)?.hasAttribute('data-daylight'), WRAPPER, { timeout: 10000 }).catch(() => {});
      for (let n = 0; n < 400 && m.state.phase === 'play' && !m.state.players.some((q) => q.position > 100); n++) await tap(page, m);
      await setMotion(page, true);
      await settledView(page, 4000);
      await page.waitForTimeout(1500);
      const read = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return { daylight: Number(el.getAttribute('data-daylight')), rain: Number(el.getAttribute('data-rain')), flashes: Number(el.getAttribute('data-flash-count')) };
      }, WRAPPER);
      const { rec } = await watchStorm(page, 15000);
      const f = stormFacts(rec);
      ctx.detail[`storm late ${preset}`] = { ...read, ...f };
      ctx.check(`${label} late: data-daylight is above 0.40 (${read.daylight})`, read.daylight > 0.4, JSON.stringify(read));
      ctx.check(`${label} late: data-rain is between 0.35 and 0.50, thinner than the first turn's 1.00 and never zero (${read.rain})`, read.rain >= 0.35 && read.rain <= 0.5, JSON.stringify(read));
      ctx.check(`${label} late: the sampler read real frames (${f.frames} frames, ${f.blank} blank)`, f.frames >= 50 && f.blank <= f.frames * 0.1, JSON.stringify(f));
      ctx.check(`${label} late: no lightning over 15 s with motion on (data-flash-count ${rec.n.length ? `${rec.n[0]} to ${rec.n[rec.n.length - 1]}` : 'none'}, ${read.flashes} before)`, rec.n.length > 0 && rec.n.every((n) => n === read.flashes), JSON.stringify(f));
      if (early !== null) ctx.check(`${label} late: the top fifth of the board is brighter than on the first turn (${early.bandMedian} then ${f.bandMedian})`, f.bandMedian > early.bandMedian, JSON.stringify({ early, late: f }));
      ctx.check(`${label} late: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}

// ─── The finale of Glorification (plan 06.1-20, D-08) ───

// Records from now, every animation frame, in window.__fin: when the wrapper first says data-finale playing (the arrival), when its
// data-shot first reads finale and when it leaves it, how much of the board rectangle the top bar covers (the share of its height,
// and when it first covers any), when [data-end-block] first stands in the page and whether it carries the fade, how many bars
// there are, the tier the wrapper says, and the live message. Times are performance.now.
const WATCH_FINALE = ({ sel }) => {
  const wrap = document.querySelector(sel);
  const rec = { arrive: null, shotAt: null, shotEnd: null, barAt: null, barMax: 0, endAt: null, fade: null, bars: 0, tier: null, daylight: null, live: null, liveAt: null, finale: null, stop: false };
  window.__fin = rec;
  const tick = (now) => {
    const w = wrap.getBoundingClientRect();
    const f = wrap.getAttribute('data-finale');
    rec.finale = f;
    if (f === 'playing' && rec.arrive === null) rec.arrive = now;
    const shot = wrap.getAttribute('data-shot');
    if (shot === 'finale' && rec.shotAt === null) rec.shotAt = now;
    if (rec.shotAt !== null && shot !== 'finale' && rec.shotEnd === null) rec.shotEnd = now;
    const bar = wrap.querySelector('[data-finale-bar="top"]');
    rec.bars = wrap.querySelectorAll('[data-finale-bar]').length;
    if (bar) {
      const b = bar.getBoundingClientRect();
      const seen = Math.max(0, Math.min(b.bottom, w.bottom) - Math.max(b.top, w.top));
      const share = w.height > 0 ? seen / w.height : 0;
      if (share > rec.barMax) rec.barMax = share;
      if (share > 0.005 && rec.barAt === null) rec.barAt = now;
    }
    const end = document.querySelector('[data-end-block]');
    if (end && rec.endAt === null) {
      rec.endAt = now;
      rec.fade = end.hasAttribute('data-end-fade');
    }
    rec.tier = wrap.getAttribute('data-tier');
    rec.daylight = wrap.getAttribute('data-daylight');
    if (!rec.stop) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// The live message's text, and the page's bars, as they are now.
const readLive = (page) => page.evaluate(() => [...document.querySelectorAll('[aria-live="polite"]')].map((n) => n.textContent.trim()).filter((t) => t !== '').join(' | '));
const readBars = (page) =>
  page.evaluate((sel) => {
    const wrap = document.querySelector(sel);
    const w = wrap.getBoundingClientRect();
    const seen = (el) => {
      const b = el.getBoundingClientRect();
      return Math.max(0, Math.min(b.bottom, w.bottom) - Math.max(b.top, w.top)) / w.height;
    };
    const top = wrap.querySelector('[data-finale-bar="top"]');
    const bottom = wrap.querySelector('[data-finale-bar="bottom"]');
    return { count: wrap.querySelectorAll('[data-finale-bar]').length, top: top ? seen(top) : 0, bottom: bottom ? seen(bottom) : 0, hidden: top ? top.closest('[aria-hidden="true"]') !== null : null, pointer: top ? getComputedStyle(top).pointerEvents : null };
  }, WRAPPER);
const readEnd = (page) => page.evaluate(() => document.querySelector('[data-end-block]') !== null);
const frames2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// A High page for the short game that ends, replayed with reduced motion to the move before the winning draw; motion is then
// turned on unless the case is the reduced one. Returns the page, its mirror and the board's top-fifth luminance there.
async function atTheLastDraw(ctx, preset, win, motion) {
  const opened = await openAtHigh(ctx, preset, win, win.steps.slice(0, -1));
  if (motion) await setMotion(opened.page, true);
  return opened;
}

export async function finale(ctx, preset) {
  const label = `${preset} finale`;
  const win = findScenario('shortGame');
  ctx.check(`${label}: the shortGame scenario was found`, win !== null);
  if (win === null) return;
  const pointOf = (rec, key) => (rec[key] === null || rec.arrive === null ? null : Math.round(rec[key] - rec.arrive));
  const lastMs = FINALE.endBlockAtMs;

  // 1) the whole finale, left alone
  let late = null;
  {
    const { page, context, errors, mm } = await atTheLastDraw(ctx, preset, win, true);
    try {
      late = await topBand(page);
      const before = await readBars(page);
      const wrap0 = await page.evaluate((sel) => document.querySelector(sel).getAttribute('data-finale'), WRAPPER);
      ctx.check(`${label}: before the win data-finale reads none and no [data-finale-bar] stands in the page (${before.count})`, wrap0 === 'none' && before.count === 0, JSON.stringify({ wrap0, before }));
      await page.evaluate(WATCH_FINALE, { sel: WRAPPER });
      await page.locator('#draw-card').click();
      mm.draw();
      await frames2(page);
      const want = viewModel(mm.state).msg;
      const live = await readLive(page);
      ctx.check(`${label}: two frames after the winning tap the live message holds the winner line (${live})`, want !== '' && live.includes(want), JSON.stringify({ want, live }));
      await page.waitForFunction(() => window.__fin.arrive !== null, null, { timeout: 30000 }).catch(() => {});
      await page.waitForFunction(() => window.__fin.endAt !== null, null, { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(1200);
      const rec = await page.evaluate(() => {
        window.__fin.stop = true;
        return window.__fin;
      });
      const t = { arrive: rec.arrive, bars: pointOf(rec, 'barAt'), shot: pointOf(rec, 'shotAt'), shotEnd: pointOf(rec, 'shotEnd'), end: pointOf(rec, 'endAt'), barMax: Number(rec.barMax.toFixed(3)) };
      ctx.detail[`finale ${preset}`] = t;
      ctx.check(`${label}: the arrival was seen (data-finale playing)`, rec.arrive !== null, JSON.stringify(rec));
      ctx.check(`${label}: the bars show within 2 s of the arrival (${t.bars} ms)`, t.bars !== null && t.bars >= 0 && t.bars < 2000, JSON.stringify(t));
      ctx.check(`${label}: the bars cover 8 percent of the board rectangle each when in (${t.barMax})`, Math.abs(rec.barMax - 0.08) < 0.01, JSON.stringify(t));
      ctx.check(`${label}: data-shot reads finale from the arrival (${t.shot} ms) and none after (${t.shotEnd} ms)`, t.shot !== null && t.shot < 500 && t.shotEnd !== null && t.shotEnd <= FINALE.maxMs + 500, JSON.stringify(t));
      ctx.check(`${label}: the end block is absent at 5 s and present by 7.2 s (${t.end} ms)`, t.end !== null && t.end > 5000 && t.end <= 7200, JSON.stringify(t));
      ctx.check(`${label}: the wait from the arrival to the end block is under 8 s (${t.end} ms) and not before ${lastMs - 250} ms`, t.end !== null && t.end < FINALE.maxMs && t.end >= lastMs - 250, JSON.stringify(t));
      ctx.check(`${label}: the end block fades up after the timeline (data-end-fade)`, rec.fade === true, JSON.stringify(rec));
      ctx.check(`${label}: the tier is still high after the finale (the frame meter ignores it)`, rec.tier === 'high', JSON.stringify(rec));
      ctx.check(`${label}: data-daylight reads 1.00 after the finale (${rec.daylight})`, rec.daylight === '1.00', JSON.stringify(rec));
      const after = await readBars(page);
      ctx.check(`${label}: the bars stay in (top ${after.top.toFixed(3)}, bottom ${after.bottom.toFixed(3)}), aria-hidden and out of the pointer's way`, after.count === 2 && after.top > 0.07 && after.bottom > 0.07 && after.hidden === true && after.pointer === 'none', JSON.stringify(after));
      await page.waitForTimeout(700);
      const end = await topBand(page);
      ctx.detail[`finale sky ${preset}`] = `late game ${late.mean.toFixed(4)}, end of the finale ${end.mean.toFixed(4)}`;
      ctx.check(`${label}: the top fifth of the board is brighter at the end of the finale than in the late game (${late.mean.toFixed(4)} then ${end.mean.toFixed(4)})`, end.mean > late.mean, JSON.stringify({ late, end }));
      ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // 2) a tap on the Sound button 2 s in
  {
    const { page, context, errors, mm } = await atTheLastDraw(ctx, preset, win, true);
    try {
      await page.evaluate(WATCH_FINALE, { sel: WRAPPER });
      await page.locator('#draw-card').click();
      mm.draw();
      await page.waitForFunction(() => window.__fin.arrive !== null, null, { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(2000);
      const mid = { end: await readEnd(page), shot: await readShot(page), bars: await readBars(page) };
      ctx.check(`${label} skip: 2 s in the finale is playing (no end block, data-shot ${mid.shot}, the bars on their way)`, mid.end === false && mid.shot === 'finale' && mid.bars.count === 2, JSON.stringify(mid));
      await page.locator('#sound-button').click();
      await frames2(page);
      await frames2(page);
      const read = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return { daylight: el.getAttribute('data-daylight'), shot: el.getAttribute('data-shot'), finale: el.getAttribute('data-finale'), end: document.querySelector('[data-end-block]') !== null, fade: document.querySelector('[data-end-block]')?.hasAttribute('data-end-fade') ?? null };
      }, WRAPPER);
      const bars = await readBars(page);
      ctx.detail[`finale skip ${preset}`] = JSON.stringify({ ...read, bars });
      ctx.check(`${label} skip: two frame pairs after the tap the end block is shown`, read.end === true && read.finale === 'done', JSON.stringify(read));
      ctx.check(`${label} skip: data-daylight reads 1.00 and data-shot reads none`, read.daylight === '1.00' && read.shot === 'none', JSON.stringify(read));
      ctx.check(`${label} skip: the bars are in (top ${bars.top.toFixed(3)}, bottom ${bars.bottom.toFixed(3)})`, bars.count === 2 && bars.top > 0.07 && bars.bottom > 0.07, JSON.stringify(bars));
      ctx.check(`${label} skip: the end block has no fade after a tap`, read.fade === false, JSON.stringify(read));
      await page.waitForTimeout(900);
      const still = await page.evaluate((sel) => ({ daylight: document.querySelector(sel).getAttribute('data-daylight'), end: document.querySelector('[data-end-block]') !== null }), WRAPPER);
      ctx.check(`${label} skip: it stays that way`, still.daylight === '1.00' && still.end === true, JSON.stringify(still));
      ctx.check(`${label} skip: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // 3) reduced motion: a cut to the lit scene
  {
    const { page, context, errors, mm } = await atTheLastDraw(ctx, preset, win, false);
    try {
      const before = await readBars(page);
      await page.locator('#draw-card').click();
      mm.draw();
      await frames2(page);
      await frames2(page);
      const read = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return { daylight: el.getAttribute('data-daylight'), shot: el.getAttribute('data-shot'), finale: el.getAttribute('data-finale'), end: document.querySelector('[data-end-block]') !== null, fade: document.querySelector('[data-end-block]')?.hasAttribute('data-end-fade') ?? null, bars: el.querySelectorAll('[data-finale-bar]').length };
      }, WRAPPER);
      ctx.check(`${label} reduced: no [data-finale-bar] stands in the page before the win (${before.count}) or after it (${read.bars})`, before.count === 0 && read.bars === 0, JSON.stringify({ before, read }));
      ctx.check(`${label} reduced: the end block shows at once (two frame pairs after the tap), without a fade`, read.end === true && read.fade === false && read.finale === 'done', JSON.stringify(read));
      ctx.check(`${label} reduced: data-daylight reads 1.00 and data-shot never says finale (${read.shot})`, read.daylight === '1.00' && read.shot === 'none', JSON.stringify(read));
      ctx.check(`${label} reduced: no page or console error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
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
    await celebrate(ctx, preset);
    await shots(ctx, preset);
    await opening(ctx, preset);
    await storm(ctx, preset, game, lateGame);
    await finale(ctx, preset);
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
