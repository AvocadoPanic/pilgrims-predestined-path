// The 3D road group (GFX-01, D-01, D-04): with the stored Graphics choice High the play screen draws a WebGL canvas
// instead of the SVG board, and with Classic it draws the Phase 6 board unchanged.
//
// Parts: on the phone and the projector with Graphics high, a seeded two-pilgrim game plays two draws and the board
// wrapper says data-tier high, keeps its group role, name and tab stop, centers on the same space as the Classic board
// shows for the same state, holds a canvas hidden from assistive technology that is at least 200 by 200 CSS px and not a
// flat color, and the page raises no error; with Graphics classic the board holds an svg and no canvas. The WebGL
// renderer string of each page goes into the group's JSON detail (run with --gl swiftshader for software GL).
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
async function play(ctx, preset, game, graphics) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
  let draws = 0;
  for (let n = 0; n < 40 && m.state.phase === 'play' && (draws < DRAWS || m.state.ts !== 'draw'); n++) {
    if ((await tap(page, m)) === 'draw') draws += 1;
  }
  // The world draws its first frames after the chunk loads; give it a moment to settle on the final state.
  await page.waitForTimeout(600);
  return { page, context, errors, m, draws };
}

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

export default async function cinematic(ctx) {
  const game = findScenario('firstQuestion');
  ctx.check('a seeded game that reaches a question was found', game !== null);
  if (game === null) return;
  for (const preset of ['phone', 'projector']) {
    const classicTarget = await classic(ctx, preset, game);
    await high(ctx, preset, game, classicTarget);
  }
}
