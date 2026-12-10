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
import { startGame, samplePixels } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { tap } from './camera.mjs';
import { PLAY } from '../../src/content/copy.js';

const WRAPPER = '[data-camera-target]';
const DRAWS = 2;
const MIN_CANVAS_PX = 200;
// A flat color has a variance of zero; the lit road, the jewels and the figurines against the dark verge make well more.
const VARIANCE_FLOOR = 0.0005;

// Plays the first DRAWS draws of the game and returns the page state the checks read.
async function play(ctx, preset, game, graphics, extra = {}) {
  const { page, context, errors, cdp } = await ctx.openPage(ctx, preset, { seed: game.code, graphics, ...extra });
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

async function high(ctx, preset, game, classicTarget) {
  const { page, context, errors, m, draws } = await play(ctx, preset, game, 'high');
  try {
    const renderer = await readRenderer(page);
    ctx.detail[`renderer ${preset}`] = renderer;
    ctx.check(`${preset} high: the page has a WebGL2 renderer`, typeof renderer === 'string' && renderer.length > 0, String(renderer));
    ctx.check(`${preset} high: ${DRAWS} draws were played`, draws === DRAWS, `${draws} draw(s), phase ${m.state.phase}`);
    const b = await readBoard(page);
    ctx.check(`${preset} high: the board wrapper says data-tier high and holds a canvas`, b !== null && b.tier === 'high' && b.canvas !== null && b.failed === null, JSON.stringify(b));
    if (b === null || b.canvas === null) return;
    ctx.check(`${preset} high: the wrapper keeps role group, the board's name and a tab stop; the canvas is hidden from assistive technology`, b.role === 'group' && b.label === PLAY.boardLabel && b.tabindex === '0' && b.canvas.hidden === 'true', JSON.stringify(b));
    ctx.check(
      `${preset} high: the canvas is at least ${MIN_CANVAS_PX} by ${MIN_CANVAS_PX} CSS px`,
      b.canvas.width >= MIN_CANVAS_PX && b.canvas.height >= MIN_CANVAS_PX,
      `${Math.round(b.canvas.width)} by ${Math.round(b.canvas.height)}`,
    );
    // The middle of the board: that is where the view keeps the active pilgrim, so the road and its stones are there.
    const w = Math.min(b.rect.width, 600);
    const h = Math.min(b.rect.height, 600);
    const px = await samplePixels(page, { x: b.rect.x + (b.rect.width - w) / 2, y: b.rect.y + (b.rect.height - h) / 2, width: w, height: h });
    ctx.check(`${preset} high: the canvas is not a flat color (variance above ${VARIANCE_FLOOR})`, px.variance > VARIANCE_FLOOR, JSON.stringify(px));
    const active = m.state.players[m.state.cur].position;
    ctx.check(`${preset} high: the view is centered on the active pilgrim's space and on the space the Classic board centers on`, String(active) === b.target && b.target === classicTarget, `3D ${b.target}, Classic ${classicTarget}, mirror ${active}`);
    ctx.check(`${preset} high: no page or console error`, errors.length === 0, errors.join(' | '));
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

export default async function cinematic(ctx) {
  const game = findScenario('firstQuestion');
  ctx.check('a seeded game that reaches a question was found', game !== null);
  if (game === null) return;
  for (const preset of ['phone', 'projector']) {
    const classicTarget = await classic(ctx, preset, game);
    await high(ctx, preset, game, classicTarget);
  }
  await auto(ctx, 'phone', game);
  await auto(ctx, 'projector', game);
  await noWebGL(ctx, 'phone', game, 'auto');
  await noWebGL(ctx, 'projector', game, 'high');
}
