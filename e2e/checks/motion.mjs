// Motion group (plan 06-21, D-19 M3): a token glides to its new space in place of a jump, and jumps when the
// browser asks for reduced motion. Plan 06-22 adds the steps, the flight, the ride, the camera following the token
// and the question card waiting for it.
//
// The token is measured against the board stage, not the screen, so the camera's own glide does not count: its
// place is the center of its disc minus the stage's top left corner, in CSS px. The destination is the center of
// the destination space's disc plus the token's offset on its space (6 board units left, 12 up), times the zoom.
// Timing is checked against the wall clock (RESEARCH Pitfall 9: Playwright's clock does not drive CSS transitions).
// Prints one extra JSON line, {"motion": ...}, with the samples of both runs.
import { startGame, draw } from '../lib/harness.mjs';
import { mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { SPACES } from '../../src/game/board.js';

const VIEW = '[data-camera-target]';
const BOARD_W = 920;
// Sample every EVERY_MS for RECORD_MS after the draw, in animation frames.
const EVERY_MS = 50;
const RECORD_MS = 600;
const NEAR_PX = 2;
const MIN_MOVE = 3;
const SEEDS = 2000;

// The first deck whose first draw is a color card that moves the first pilgrim at least MIN_MOVE spaces onto a
// plain space (no card opens, nothing else happens), so the only motion is the token's.
export function findColorMove() {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: 2 });
    const before = m.state.events.length;
    const from = m.state.players[0].position;
    m.draw();
    const added = m.state.events.slice(before).map((e) => e.type);
    const to = m.state.players[0].position;
    const plain = SPACES[to].type === 'normal' && SPACES[to].question !== true;
    if (added.join() === 'move,land' && m.state.ts === 'next' && to - from >= MIN_MOVE && plain) return { code, from, to };
  }
  return null;
}

// The first sample waits for this many animation frames after the click. The draw's update is styled in the first
// frame, and Chrome starts a new transition, even the 0.01ms one of reduced motion, only once that frame is done;
// a read before then still sees the old place (a sample 18ms after the click did, once).
const SETTLE_FRAMES = 3;

// Installs a recorder: the token's place now, then, from the next click, one sample in the first animation frame at
// or after each EVERY_MS mark (never before frame SETTLE_FRAMES) until RECORD_MS after the click.
const arm = (page) =>
  page.evaluate(
    ({ sel, every, ms, boardW, settleFrames }) => {
      const view = document.querySelector(sel);
      const read = () => {
        const stage = view.firstElementChild.getBoundingClientRect();
        const disc = view.querySelector('[data-token][data-active="true"] circle').getBoundingClientRect();
        return { x: disc.left + disc.width / 2 - stage.left, y: disc.top + disc.height / 2 - stage.top, zoom: stage.width / boardW };
      };
      const rec = { before: read(), t0: null, samples: [], done: false };
      window.__motion = rec;
      document.addEventListener(
        'click',
        () => {
          rec.t0 = performance.now();
          let frames = 0;
          let due = every;
          const tick = (now) => {
            frames += 1;
            const t = now - rec.t0;
            if (frames >= settleFrames && t >= due) {
              rec.samples.push({ t: Math.round(t), frame: frames, ...read() });
              while (due <= t) due += every;
            }
            if (t >= ms && rec.samples.length > 0) rec.done = true;
            else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        },
        { capture: true, once: true },
      );
    },
    { sel: VIEW, every: EVERY_MS, ms: RECORD_MS, boardW: BOARD_W, settleFrames: SETTLE_FRAMES },
  );

// Where a lone token on the given space is drawn, in stage px: its disc center plus the token offset.
const tokenPointOf = (page, space) =>
  page.evaluate(
    ({ sel, i }) => {
      const view = document.querySelector(sel);
      const stage = view.firstElementChild.getBoundingClientRect();
      const zoom = stage.width / 920;
      const d = view.querySelector(`circle[data-space="${i}"]`).getBoundingClientRect();
      return { x: d.left + d.width / 2 - stage.left - 6 * zoom, y: d.top + d.height / 2 - stage.top - 12 * zoom };
    },
    { sel: VIEW, i: space },
  );

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Strictly between a and b: more than NEAR_PX from both ends, inside the segment and on its line.
function between(s, a, b) {
  const len = dist(a, b);
  if (len === 0) return false;
  const t = ((s.x - a.x) * (b.x - a.x) + (s.y - a.y) * (b.y - a.y)) / (len * len);
  const off = Math.abs((s.x - a.x) * (b.y - a.y) - (s.y - a.y) * (b.x - a.x)) / len;
  return t > 0 && t < 1 && off <= NEAR_PX && dist(s, a) > NEAR_PX && dist(s, b) > NEAR_PX;
}
const fmt = (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;

async function run(ctx, game, motion) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, motion });
  try {
    const m = mirror({ code: game.code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    await page.waitForSelector(`${VIEW} [data-token][data-active="true"] circle`);
    const start = await tokenPointOf(page, game.from);
    const end = await tokenPointOf(page, game.to);
    await arm(page);
    await draw(page);
    m.draw();
    await page.waitForFunction(() => window.__motion.done === true, null, { timeout: 10000 });
    const rec = await page.evaluate(() => window.__motion);
    return { start, end, rec, errors, moved: m.state.players[0].position === game.to };
  } finally {
    await context.close();
  }
}

export default async function motion(ctx) {
  const game = findColorMove();
  ctx.check(`a first draw that moves a pilgrim at least ${MIN_MOVE} spaces by color onto a plain space was found`, game !== null);
  if (game === null) return;
  const notes = { seed: game.code, from: game.from, to: game.to, everyMs: EVERY_MS, recordMs: RECORD_MS };

  // Motion on: the token glides.
  {
    const r = await run(ctx, game, true);
    const { start, end, rec } = r;
    const inBetween = rec.samples.filter((s) => between(s, start, end));
    const last = rec.samples[rec.samples.length - 1];
    notes.glide = { start: fmt(start), end: fmt(end), before: fmt(rec.before), samples: rec.samples.map((s) => `${s.t}ms ${fmt(s)}`), between: inBetween.length };
    ctx.check(`motion on: before the draw the token sits on space ${game.from}`, dist(rec.before, start) <= NEAR_PX, `token ${fmt(rec.before)}, space point ${fmt(start)}`);
    ctx.check(`motion on: the draw moved the pilgrim to space ${game.to}`, r.moved);
    ctx.check(
      `motion on: at least two samples lie strictly between space ${game.from} and space ${game.to}`,
      inBetween.length >= 2,
      `${inBetween.length} of ${rec.samples.length} sample(s) between ${fmt(start)} and ${fmt(end)}: ${notes.glide.samples.join('; ')}`,
    );
    ctx.check(
      `motion on: the last sample is the destination's point within ${NEAR_PX}px`,
      last !== undefined && dist(last, end) <= NEAR_PX,
      last === undefined ? 'no sample' : `last ${last.t}ms ${fmt(last)}, destination ${fmt(end)}`,
    );
    ctx.check('motion on: no page error', r.errors.length === 0, r.errors.join(' | '));
  }

  // The default context asks for reduced motion: the token jumps.
  {
    const r = await run(ctx, game, false);
    const { end, rec } = r;
    const first = rec.samples[0];
    notes.reduced = { end: fmt(end), samples: rec.samples.map((s) => `${s.t}ms ${fmt(s)}`) };
    ctx.check(
      `reduced motion: the token is at space ${game.to} on the first sample`,
      first !== undefined && dist(first, end) <= NEAR_PX,
      first === undefined ? 'no sample' : `first ${first.t}ms ${fmt(first)}, destination ${fmt(end)}`,
    );
    ctx.check(
      'reduced motion: no sample lies between the two spaces',
      rec.samples.every((s) => dist(s, end) <= NEAR_PX),
      notes.reduced.samples.join('; '),
    );
    ctx.check('reduced motion: no page error', r.errors.length === 0, r.errors.join(' | '));
  }
  console.log(JSON.stringify({ motion: notes }));
}
