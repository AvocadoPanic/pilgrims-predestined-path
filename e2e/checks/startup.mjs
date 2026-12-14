// Startup group (GFX-01, 06.1-VERIFICATION gap 1, plan 06.1-27): what the page does between the tap on Start and the first
// frame of the 3D world, and the 3 seconds after it (the 2000 ms opening shot). Measured in the real production build:
//   - every shader program link (page time, whether it ran inside an animation frame, a hash of its vertex and fragment
//     source, its name): a program linked twice is a program built for nothing, and a link inside a frame is a stall the
//     player sees;
//   - every long task (a main-thread task over 50 ms) that overlaps the window;
//   - the world's first frame (Board3D makes the canvas opaque after it, which is what the probe waits for).
// Judged here: the first frame within 20 s of Start, no step-down of the tier during startup, no program linked twice,
// no program built in the canvas variant (a fragment source that defines TONE_MAPPING: the frame draws the scene into a
// buffer with no tone mapping, so such a program is one no frame uses; its twin in the buffer variant differs in source,
// which is why the hash alone cannot see CR-01), no program linked inside an animation frame (the limit is zero, WR-01,
// plan 06.1-33: the scene, the shadow pass and the post chain are all warmed before the first frame), no page or console
// error, and no main-thread task longer than LONG_TASK_MS (plan 06.1-34, CR-02). Recorded beside it: the world's build
// stages and warm-up jobs (plan 06.1-30 and 06.1-34: the world:<name> User Timing measures, as [name, durationMs]). The record of each case is
// ctx.detail['startup <preset> <graphics>'] = { links, inFrame, dupes, canvasVariants, longestTaskMs, longTasks, measures,
// readyAfterStartMs }.
// links counts the programs linked from the Start tap to WINDOW_MS after the first frame.
import { startGame } from '../lib/harness.mjs';
import { findScenario } from '../seeds.mjs';

const WINDOW_MS = 3000;
const READY_LIMIT_MS = 20000;
// The longest main-thread task allowed from the Start tap to WINDOW_MS after the first frame (CR-02). It comes from the Pass-to
// handoff's rule (Phase 6, e2e/checks/handoff.mjs): a tap is ignored for 400 ms after the first painted frame, and the probe
// taps 150 ms after it, so that tap must reach the dialog within 400 ms; a task over 250 ms leaves too little margin for the
// tap to be handled in time. Fixed: it is never raised to make a run pass.
const LONG_TASK_MS = 250;

// Run in the page before its own scripts (an init script, so it takes nothing from this module). Read back as
// window.__startup = { startAt, readyAt, links, longTasks }, all in page time (performance.now()).
const PROBE = () => {
  const rec = { startAt: null, readyAt: null, links: [], longTasks: [] };
  window.__startup = rec;

  // Inside an animation frame callback or not.
  let depth = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) =>
    raf((t) => {
      depth += 1;
      try {
        return cb(t);
      } finally {
        depth -= 1;
      }
    });

  // FNV-1a, 32 bits, of a string.
  const fnv = (s) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16);
  };
  const sources = new WeakMap();
  const kinds = new WeakMap();
  const attached = new WeakMap();
  const VERTEX = 0x8b31;
  for (const Ctx of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!Ctx) continue;
    const proto = Ctx.prototype;
    const createShader = proto.createShader;
    const shaderSource = proto.shaderSource;
    const attachShader = proto.attachShader;
    const linkProgram = proto.linkProgram;
    proto.createShader = function createShaderProbe(type) {
      const s = createShader.call(this, type);
      if (s) kinds.set(s, type);
      return s;
    };
    proto.shaderSource = function shaderSourceProbe(shader, source) {
      sources.set(shader, String(source));
      return shaderSource.call(this, shader, source);
    };
    proto.attachShader = function attachShaderProbe(program, shader) {
      const list = attached.get(program) || [];
      list.push(shader);
      attached.set(program, list);
      return attachShader.call(this, program, shader);
    };
    proto.linkProgram = function linkProgramProbe(program) {
      let vertex = '';
      let fragment = '';
      for (const s of attached.get(program) || []) {
        if (kinds.get(s) === VERTEX) vertex = sources.get(s) || '';
        else fragment = sources.get(s) || '';
      }
      const named = /#define SHADER_NAME ([^\r\n]+)/.exec(fragment) || /#define SHADER_TYPE ([^\r\n]+)/.exec(fragment);
      rec.links.push({ t: performance.now(), inFrame: depth > 0, key: fnv(`${vertex}\0${fragment}`), toned: /^#define TONE_MAPPING\s*$/m.test(fragment), name: named ? named[1].trim() : fragment.slice(0, 60) });
      return linkProgram.call(this, program);
    };
  }

  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) rec.longTasks.push({ start: e.startTime, duration: e.duration });
    }).observe({ type: 'longtask', buffered: true });
  } catch {
    // no long task entries in this browser: the record stays empty
  }

  document.addEventListener(
    'click',
    (e) => {
      if (rec.startAt === null && e.target instanceof Element && e.target.closest('[data-setup-start]')) rec.startAt = e.timeStamp;
    },
    true,
  );

  new MutationObserver((list) => {
    if (rec.readyAt !== null) return;
    for (const m of list) {
      const el = m.target;
      if (el.tagName === 'CANVAS' && el.parentElement && el.parentElement.hasAttribute('data-camera-target') && el.style.opacity === '1') {
        rec.readyAt = performance.now();
        return;
      }
    }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['style'] });
};

const CASES = [
  { preset: 'phone', graphics: 'high' },
  { preset: 'projector', graphics: 'high' },
  { preset: 'phone', graphics: 'low' },
];

async function one(ctx, game, { preset, graphics }) {
  const label = `${preset} ${graphics}`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics, motion: true, init: PROBE });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    const ready = await page.waitForFunction(() => window.__startup.readyAt !== null, null, { timeout: READY_LIMIT_MS, polling: 50 }).then(() => true, () => false);
    const early = await page.evaluate(() => window.__startup);
    ctx.check(`${label}: the Start tap was seen`, early.startAt !== null);
    ctx.check(`${label}: the world drew its first frame within ${READY_LIMIT_MS / 1000} s of Start`, ready && early.startAt !== null && early.readyAt - early.startAt <= READY_LIMIT_MS, ready ? `${Math.round(early.readyAt - early.startAt)} ms` : 'no first frame');
    if (!ready || early.startAt === null) return;
    // the opening shot is part of the window
    const wait = early.readyAt + WINDOW_MS - (await page.evaluate(() => performance.now()));
    if (wait > 0) await page.waitForTimeout(Math.ceil(wait));
    const rec = await page.evaluate(() => window.__startup);
    const tier = await page.evaluate(() => {
      const el = document.querySelector('[data-camera-target]');
      return el ? el.getAttribute('data-tier') : null;
    });
    const end = rec.readyAt + WINDOW_MS;
    const links = rec.links.filter((l) => l.t >= rec.startAt && l.t <= end);
    const framed = links.filter((l) => l.inFrame);
    const inFrame = framed.length;
    const seen = new Map();
    for (const l of links) {
      const e = seen.get(l.key) || { count: 0, name: l.name };
      e.count += 1;
      seen.set(l.key, e);
    }
    const toned = links.filter((l) => l.toned);
    const twice = [...seen.values()].filter((e) => e.count > 1);
    const dupes = twice.reduce((n, e) => n + e.count - 1, 0);
    const tasks = rec.longTasks.filter((t) => t.start + t.duration > rec.startAt && t.start < end).sort((a, b) => b.duration - a.duration);
    const measures = await page.evaluate(() =>
      performance
        .getEntriesByType('measure')
        .filter((m) => m.name.startsWith('world:'))
        .map((m) => [m.name, Math.round(m.duration)]),
    );
    const record = {
      links: links.length,
      inFrame,
      dupes,
      canvasVariants: toned.length,
      longestTaskMs: tasks.length ? Math.round(tasks[0].duration) : 0,
      longTasks: tasks.slice(0, 8).map((t) => [Math.round(t.start - rec.startAt), Math.round(t.duration)]),
      measures,
      readyAfterStartMs: Math.round(rec.readyAt - rec.startAt),
    };
    ctx.detail[`startup ${label}`] = record;
    ctx.check(`${label}: the tier is still ${graphics} after startup (no step-down)`, tier === graphics, `data-tier ${tier}`);
    ctx.check(
      `${label}: no shader program was linked twice from Start to ${WINDOW_MS} ms after the first frame`,
      dupes === 0,
      dupes === 0 ? `${links.length} links` : `${dupes} repeat link(s) of ${twice.length} program(s): ${twice.slice(0, 12).map((e) => `${e.name} x${e.count}`).join(', ')}`,
    );
    ctx.check(
      `${label}: no program was built in the canvas variant (with tone mapping), which no frame draws with (CR-01)`,
      toned.length === 0,
      toned.length === 0 ? 'none' : `${toned.length} program(s): ${toned.slice(0, 8).map((l) => l.name).join(', ')}`,
    );
    ctx.check(
      `${label}: no shader program was linked inside an animation frame from the Start tap to ${WINDOW_MS / 1000} s after the first frame (WR-01)`,
      inFrame === 0,
      inFrame === 0 ? 'none' : `${inFrame} link(s): ${framed.slice(0, 12).map((l) => l.name).join(', ')}`,
    );
    const over = tasks.filter((t) => t.duration > LONG_TASK_MS);
    const slowParts = measures.filter(([, ms]) => ms >= 100).map(([name, ms]) => `${name} ${ms} ms`);
    ctx.check(
      `${label}: no main-thread task longer than ${LONG_TASK_MS} ms from the Start tap to ${WINDOW_MS / 1000} s after the first frame (CR-02)`,
      over.length === 0,
      over.length === 0
        ? `longest ${record.longestTaskMs} ms`
        : `${over.length} task(s): ${over.slice(0, 6).map((t) => `${Math.round(t.duration)} ms at ${Math.round(t.start - rec.startAt)}`).join(', ')}; world measures of 100 ms or more: ${slowParts.join(', ') || 'none'}`,
    );
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function startup(ctx) {
  const game = findScenario('firstQuestion');
  ctx.check('startup: a seeded game was found', game !== null);
  if (game === null) return;
  for (const c of CASES) await one(ctx, game, c);
}
