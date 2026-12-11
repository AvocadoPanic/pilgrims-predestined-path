// The frame-rate gate (plan 06.1-21, D-03, GFX-02): the 3D road at High holds a steady 30 frames per second.
//
// The yardstick is this machine's hardware GPU (an Intel HD 4600 here, a weak and old part, so a pass is strong evidence for
// ordinary hardware). A seeded two-pilgrim game is played with motion on and the tier forced: High at 1280 x 720 and at
// 1920 x 1080 (device pixel ratio 1), Low at the phone's 390 x 844 with device pixel ratio 2. After the opening shot and 2 s of
// play to warm up (shaders compiled, first frames over), the page records every requestAnimationFrame time for 5 s while the
// harness keeps drawing, continuing and passing, so the figurine walks, the camera glides, the storm rains and flashes and
// the card opens, as a player sees them. Frame rates are 1000 over the interval between two frames; the median is the median
// interval and the 10th percentile the rate the slowest tenth of the frames fall to or under (nearest rank). Both are
// rounded to one decimal, the precision they are reported in (a display that draws every second vsync gives intervals of
// 33.3 ms, which is 30.0 and not 29.99).
//
// Judged on a hardware renderer only (RESEARCH Pitfall 7): High median at least 30 and 10th percentile at least 24 at each
// size, Low median at least 30, the tier still the one asked for and the render resolution still 1 (so the gate is met by the
// tier and not by the safety net that lowers the resolution). On software GL (--gl swiftshader) the numbers are recorded and
// the case passes. Run without --gl, a renderer whose name says SwiftShader or Basic Render fails the group: this gate may not
// pass by recording. The JSON detail names the renderer, the numbers, the draw calls per frame and the drawing buffer size.
import { startGame, PRESETS } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { tap } from './camera.mjs';

const WARM_MS = 2000;
const WALK_MS = 5000;
export const HIGH_MEDIAN = 30;
export const HIGH_P10 = 24;
export const LOW_MEDIAN = 30;
export const DRAW_CALLS = 150;
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
const WRAPPER = '[data-camera-target]';

const mobile = (width, height, deviceScaleFactor, insets) => ({ width, height, deviceScaleFactor, isMobile: true, hasTouch: true, insets });
const desktop = (width, height) => ({ width, height, deviceScaleFactor: 1, isMobile: false, hasTouch: false });

// The viewports the gate names, added to the harness's presets for this run and removed after it.
const EXTRA = {
  fps720: desktop(1280, 720),
  fpsPhone: mobile(390, 844, 2, { top: 47, bottom: 34, left: 0, right: 0 }),
};
const CASES = [
  { name: 'high 1280x720', preset: 'fps720', graphics: 'high' },
  { name: 'high 1920x1080', preset: 'projector', graphics: 'high' },
  { name: 'low 390x844 dpr2', preset: 'fpsPhone', graphics: 'low' },
];

// Records every animation frame time into a buffer made here, so the walk allocates nothing of its own.
const RECORDER = () => {
  const rec = { t: new Float64Array(4096), n: 0, on: false };
  window.__fps = rec;
  const tick = (now) => {
    if (rec.on && rec.n < rec.t.length) rec.t[rec.n++] = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const rateAt = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1))];

// What a list of frame times says: the median and 10th percentile rates, the worst frame and how many frames there were.
export function frameStats(times) {
  const gaps = [];
  for (let i = 1; i < times.length; i++) gaps.push(times[i] - times[i - 1]);
  if (gaps.length === 0) return { frames: 0, medianFps: 0, p10Fps: 0, minFps: 0, medianMs: 0, p90Ms: 0, maxMs: 0, worst: [] };
  const sorted = [...gaps].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  const medianMs = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const p90Ms = rateAt(sorted, 0.9);
  const round1 = (v) => Math.round(v * 10) / 10;
  // the six slowest frames, as [ms from the first frame, interval in ms], so a stall can be matched to what the walk was doing
  const worst = gaps
    .map((g, i) => [Math.round(times[i + 1] - times[0]), round1(g)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  return {
    worst,
    frames: gaps.length,
    medianFps: round1(1000 / medianMs),
    p10Fps: round1(1000 / p90Ms),
    minFps: round1(1000 / sorted[sorted.length - 1]),
    medianMs: round1(medianMs),
    p90Ms: round1(p90Ms),
    maxMs: round1(sorted[sorted.length - 1]),
  };
}

const readRenderer = (page) =>
  page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });

// Draws, continues and passes for ms, as a player does. When calls is a list, the wrapper's draw calls are read after each tap.
async function play(page, m, ms, calls = null, taps = null) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms && m.state.phase === 'play') {
    const at = Date.now() - t0;
    const kind = await tap(page, m);
    if (taps !== null) taps.push([at, kind]);
    if (calls !== null) calls.push(await page.evaluate((sel) => Number(document.querySelector(sel)?.getAttribute('data-draw-calls')), WRAPPER));
  }
}

const readWrapper = (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const canvas = el ? el.querySelector(':scope > canvas') : null;
    return el
      ? {
          tier: el.getAttribute('data-tier'),
          drawCalls: el.getAttribute('data-draw-calls'),
          resolution: el.getAttribute('data-resolution'),
          frameMs: el.getAttribute('data-frame-ms'),
          shot: el.getAttribute('data-shot'),
          world: el.getAttribute('data-world'),
          dpr: window.devicePixelRatio,
          buffer: canvas ? `${canvas.width}x${canvas.height}` : null,
        }
      : null;
  }, WRAPPER);

async function one(ctx, game, c) {
  const { page, context, errors } = await ctx.openPage(ctx, c.preset, { seed: game.code, graphics: c.graphics, motion: true, init: RECORDER });
  const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    // the opening shot (2 s, once per game) and the first frames are not the walk: wait for the shot to end, then warm up
    await page.waitForFunction((sel) => document.querySelector(sel)?.getAttribute('data-shot') === 'none' && document.querySelector(sel)?.hasAttribute('data-frame-ms'), WRAPPER, { timeout: 15000 }).catch(() => {});
    const renderer = await readRenderer(page);
    const software = typeof renderer !== 'string' || SOFTWARE.test(renderer);
    // Software GL draws a frame in a second or more, too slow to tap through: its numbers are recorded from a page left alone.
    if (software) await page.waitForTimeout(WARM_MS);
    else await play(page, m, WARM_MS);
    await page.evaluate(() => {
      window.__fps.n = 0;
      window.__fps.on = true;
    });
    const calls = [];
    const taps = [];
    if (software) {
      await page.waitForTimeout(WALK_MS);
      calls.push(await page.evaluate((sel) => Number(document.querySelector(sel)?.getAttribute('data-draw-calls')), WRAPPER));
    } else {
      await play(page, m, WALK_MS, calls, taps);
    }
    const times = await page.evaluate(() => {
      window.__fps.on = false;
      return Array.from(window.__fps.t.subarray(0, window.__fps.n));
    });
    const stats = frameStats(times);
    const seen = calls.filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
    const drawMedian = seen.length === 0 ? null : seen[seen.length >> 1];
    const drawMax = seen.length === 0 ? null : seen[seen.length - 1];
    const w = await readWrapper(page);
    const forcedSoftware = ctx.args.gl === 'swiftshader';
    ctx.detail[`fps ${c.name}`] = { renderer, ...stats, taps: taps.map((t) => `${t[0]}:${t[1]}`).join(' '), drawCalls: drawMedian, drawCallsMax: drawMax, drawCallsSamples: seen.length, resolution: w ? w.resolution : null, tier: w ? w.tier : null, dpr: w ? w.dpr : null, buffer: w ? w.buffer : null, frameMs: w ? w.frameMs : null };
    ctx.check(`${c.name}: the page has a WebGL2 renderer and the wrapper holds the ${c.graphics} world`, typeof renderer === 'string' && w !== null && w.tier === c.graphics && w.world === null, JSON.stringify({ renderer, w }));
    ctx.check(`${c.name}: the walk was recorded (${stats.frames} frames in ${WALK_MS / 1000} s)`, software ? stats.frames >= 1 : stats.frames >= 20, JSON.stringify(stats));
    ctx.check(`${c.name}: the renderer is hardware unless this run asked for software GL (${renderer})`, forcedSoftware || !software, String(renderer));
    ctx.check(`${c.name}: the draw calls of a frame are recorded (median ${drawMedian}, most ${drawMax}, over ${seen.length} readings) and the median stays under ${DRAW_CALLS}${software ? ' (software GL: recorded only)' : ''}`, software || (drawMedian !== null && drawMedian < DRAW_CALLS), JSON.stringify({ drawMedian, drawMax }));
    if (software) {
      ctx.check(`${c.name}: software GL, numbers recorded only (median ${stats.medianFps}, 10th percentile ${stats.p10Fps})`, true);
    } else if (c.graphics === 'high') {
      ctx.check(`${c.name}: the median is at least ${HIGH_MEDIAN} frames per second (${stats.medianFps})`, stats.medianFps >= HIGH_MEDIAN, JSON.stringify(stats));
      ctx.check(`${c.name}: the 10th percentile is at least ${HIGH_P10} frames per second (${stats.p10Fps})`, stats.p10Fps >= HIGH_P10, JSON.stringify(stats));
    } else {
      ctx.check(`${c.name}: the median is at least ${LOW_MEDIAN} frames per second (${stats.medianFps})`, stats.medianFps >= LOW_MEDIAN, JSON.stringify(stats));
    }
    if (!software) {
      ctx.check(`${c.name}: the tier held and the render resolution stayed at 1 (the gate is met by the tier, not by the safety net)`, w !== null && w.tier === c.graphics && (w.resolution === null || Number(w.resolution) === 1), JSON.stringify(w));
    }
    ctx.check(`${c.name}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function fps(ctx) {
  const game = findScenario('firstQuestion');
  ctx.check('a seeded game that reaches a question was found', game !== null);
  if (game === null) return;
  Object.assign(PRESETS, EXTRA);
  try {
    // Software GL takes more than a second a frame at 1920 x 1080, too slow for the page to answer a tap in time: that size is
    // left to the hardware run, as the cinematic group leaves its slow cases.
    const software = ctx.args.gl === 'swiftshader';
    if (software) ctx.detail['fps high 1920x1080'] = 'skipped on software GL';
    // PPP_FPS_ONLY=<text> runs only the cases whose name holds the text (a tuning aid; the gate runs them all)
    const only = process.env.PPP_FPS_ONLY || '';
    for (const c of CASES) if (c.name.includes(only) && !(software && c.preset === 'projector')) await one(ctx, game, c);
  } finally {
    for (const k of Object.keys(EXTRA)) delete PRESETS[k];
  }
}
