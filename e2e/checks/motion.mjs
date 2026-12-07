// Motion group (plans 06-21 and 06-22, D-19 M3 to M5 and sequencing rule 1). With motion on, on a phone and on a
// projector: (a) a color move walks the token space by space along the road and reaches the destination in time,
// while the chips or the standings show the new space at once; (b) a character card flies the token in a straight
// line; (c) a draw onto a question space opens the card only once the token is there, and never later than 1250ms
// (plus slack) after the tap; (d) a Continue on a shortcut card rides the token along the dashed line, which shows at
// full opacity during the ride; (e) the camera targets the destination while the token moves. In the default
// context, which asks for reduced motion: (f) the token jumps and the question card opens at once.
//
// The token is measured against the board stage, not the screen, so the camera's own glide does not count: its
// place is the center of its disc minus the stage's top left corner, in CSS px. A lone token's place on a space is
// the center of the space's disc plus the token's offset (6 board units left, 12 up), times the zoom.
// Timing is checked against the wall clock (RESEARCH Pitfall 9: Playwright's clock does not drive CSS transitions),
// with generous bounds. Prints one extra JSON line, {"motion": ...}, with the parts, the samples and the measured
// card-open delays of both presets.
//
// Plan 06-23 adds (g), the card flip (M2): on a phone with motion on, the deck turns into the picture of the deck
// marked data-flip="out" at once, the drawn face marked data-flip="in" follows within 400ms, nothing is marked by
// 600ms and the face shows the card, and the token sets out no earlier than 120ms after the tap (at the flip's
// midpoint). With reduced motion no frame ever shows data-flip.
import { startGame, draw, passTurn, continueCard } from '../lib/harness.mjs';
import { mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { SPACES } from '../../src/game/board.js';
import { MOTION } from '../../src/ui/tokens.js';
import { BOARD_POINTS } from '../../src/layout/boardPoints.js';
import { QUESTION_UI, cardLabel } from '../../src/content/copy.js';
import { viewModel } from '../../src/layout/viewModel.js';

const VIEW = '[data-camera-target]';
const CARD = 'dialog[data-shell][open]';
const BOARD_W = 920;
const PRESETS = ['phone', 'projector'];
// Sample every EVERY_MS after the tap, in animation frames, for RECORD_MS (motion on) or RECORD_REDUCED_MS.
const EVERY_MS = 50;
const RECORD_MS = 2200;
const RECORD_REDUCED_MS = 600;
const NEAR_PX = 2;
const MIN_MOVE = 3;
const SEEDS = 2000;
// (b): a flying token stays this close to the straight line between its two spaces.
const LINE_PX = 12;
// (c) and (f): the card is closed this long after the tap with motion on, open by CARD_LATEST_MS at the latest, and
// open within CARD_REDUCED_MS with reduced motion.
const CARD_CLOSED_MS = 150;
const CARD_LATEST_MS = MOTION.cardWait + 400;
const CARD_REDUCED_MS = 200;
// (a): the steps start at the flip's midpoint; 400ms covers the sampling grain and a busy machine.
const STEP_SLACK_MS = Math.floor(MOTION.flip / 2) + 400;
// (d): the ride and the same slack.
const RIDE_SLACK_MS = 400;
// (g): the flip-out picture shows in the first frames after the tap, the face by FLIP_IN_MS, no flip mark is left by
// FLIP_DONE_MS, and the token does not move before TOKEN_START_MS (the flip's midpoint is at 175ms).
const FLIP_OUT_MS = 100;
const FLIP_IN_MS = 400;
const FLIP_DONE_MS = 600;
const TOKEN_START_MS = 120;

const stepsMs = (n) => Math.min(MOTION.step.max, Math.max(MOTION.step.min, MOTION.step.perSpace * n));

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

// The first deck whose first draw is the kind asked for: 'jump' (a character card: the token flies) or 'question' (a
// color card onto a question space: the card opens once the token is there).
function findFirstDraw(kind) {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: 2 });
    const before = m.state.events.length;
    const from = m.state.players[0].position;
    m.draw();
    const added = m.state.events.slice(before);
    const to = m.state.players[0].position;
    if (kind === 'jump' && added[0].type === 'jump' && to !== from) return { code, from, to };
    if (kind === 'question' && added[0].type === 'move' && m.state.ts === 'question' && to - from >= MIN_MOVE) return { code, from, to };
  }
  return null;
}

// The first deck where pilgrim 0 reaches a shortcut space and its card opens, with pilgrim 1 on neither end of the line, played with the player's taps (every
// card continued, every turn passed), and the steps that get there.
function findShortcut() {
  for (let seed = 1; seed <= SEEDS; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: 2 });
    const steps = [];
    for (let n = 0; n < 40 && m.state.phase === 'play'; n++) {
      const s = m.state;
      if (s.ts === 'draw') {
        m.draw();
        steps.push('draw');
        const q = m.state.question;
        const other = m.state.players[1].position;
        if (m.state.ts === 'question' && m.state.cur === 0 && q && typeof q.to === 'number' && other !== q.at && other !== q.to) {
          return { code, steps, at: m.state.players[0].position, to: q.to };
        }
      } else if (s.ts === 'question') {
        m.cont();
        steps.push('cont');
      } else {
        m.pass();
        steps.push('pass');
      }
    }
  }
  return null;
}

// The first sample waits for this many animation frames that begin after the click. The tap's update is styled in
// the first frame, and Chrome starts a new transition, even the 0.01ms one of reduced motion, only once that frame
// is done; a read before then still sees the old place (a sample 18ms after the click did, once). The first
// callback after the click often belongs to a frame that began before it (its timestamp is earlier than the click),
// and on the projector the old place was still read in the second frame after the click, so only frames that begin
// after the click are counted.
const SETTLE_FRAMES = 3;

// Installs a recorder for pilgrim `who`: its token's place now, then, from the next click, one sample in the first
// animation frame at or after each EVERY_MS mark (never before frame SETTLE_FRAMES) until `ms` after the click. A
// sample also holds the camera's target, the marked pilgrim row (chip or standings) and the opacity of the shortcut
// line `line`. Every frame notes whether a question card is open, so its opening time is known to the frame.
const arm = (page, who, ms, line = null) =>
  page.evaluate(
    ({ sel, card, every, ms, boardW, settleFrames, who, line, doneMs }) => {
      const view = document.querySelector(sel);
      const read = () => {
        const stage = view.firstElementChild.getBoundingClientRect();
        const disc = view.querySelector(`[data-token="${who}"] circle`).getBoundingClientRect();
        const row = document.querySelector('ul[aria-label] li[aria-current="true"]');
        const ln = line === null ? null : view.querySelector(`[data-shortcut-line="${line}"]`);
        return {
          x: disc.left + disc.width / 2 - stage.left,
          y: disc.top + disc.height / 2 - stage.top,
          zoom: stage.width / boardW,
          cam: Number(view.getAttribute('data-camera-target')),
          row: row ? `${row.getAttribute('aria-label') || ''} ${row.textContent}` : '',
          line: ln ? getComputedStyle(ln).opacity : null,
        };
      };
      // flipOutAt, flipInAt: the first frame (ms after the tap) that shows each flip mark; flipSeen: any frame did;
      // flipAtDone and faceAtDone: the flip mark and the drawn face's text in the first frame at or after doneMs.
      const rec = { before: read(), t0: null, samples: [], openAt: null, openEarly: false, done: false, flipOutAt: null, flipInAt: null, flipSeen: false, flipAtDone: undefined, faceAtDone: null };
      window.__motion = rec;
      document.addEventListener(
        'click',
        () => {
          rec.t0 = performance.now();
          let frames = 0;
          let due = every;
          const tick = (now) => {
            const t = now - rec.t0;
            if (t >= 0) frames += 1;
            const open = document.querySelector(card) !== null;
            const mark = document.querySelector('[data-flip]');
            const flip = mark === null ? null : mark.getAttribute('data-flip');
            const at = Math.max(0, Math.round(t));
            if (flip !== null) rec.flipSeen = true;
            if (flip === 'out' && rec.flipOutAt === null) rec.flipOutAt = at;
            if (flip === 'in' && rec.flipInAt === null) rec.flipInAt = at;
            if (t >= doneMs && rec.flipAtDone === undefined) {
              const face = document.querySelector('[data-drawn]');
              rec.flipAtDone = flip;
              rec.faceAtDone = face === null ? '' : face.textContent;
            }
            if (open && rec.openAt === null) rec.openAt = Math.round(t);
            if (open && t <= 150) rec.openEarly = true;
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
    { sel: VIEW, card: CARD, every: EVERY_MS, ms, boardW: BOARD_W, settleFrames: SETTLE_FRAMES, who, line, doneMs: FLIP_DONE_MS },
  );

// Where a lone token on the given space is drawn, in stage px: the space's center in board units plus the token
// offset, times the zoom (a question space has no plain disc to measure, so the board geometry is used).
const tokenPointOf = (page, space) =>
  page.evaluate(
    ({ sel, p, boardW }) => {
      const view = document.querySelector(sel);
      const zoom = view.firstElementChild.getBoundingClientRect().width / boardW;
      return { x: (p[0] - 6) * zoom, y: (p[1] - 12) * zoom };
    },
    { sel: VIEW, p: BOARD_POINTS[space], boardW: BOARD_W },
  );

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// How far s lies from the straight line through a and b, and where along it (0 at a, 1 at b).
function onLine(s, a, b) {
  const len = dist(a, b);
  if (len === 0) return { t: 0, off: dist(s, a) };
  const t = ((s.x - a.x) * (b.x - a.x) + (s.y - a.y) * (b.y - a.y)) / (len * len);
  const off = Math.abs((s.x - a.x) * (b.y - a.y) - (s.y - a.y) * (b.x - a.x)) / len;
  return { t, off };
}
// Samples away from both ends (more than NEAR_PX from each).
const away = (samples, a, b) => samples.filter((s) => dist(s, a) > NEAR_PX && dist(s, b) > NEAR_PX);
// The number of distinct places among the samples (each more than NEAR_PX from every one counted before it).
function distinct(samples) {
  const kept = [];
  for (const s of samples) if (kept.every((k) => dist(k, s) > NEAR_PX)) kept.push(s);
  return kept.length;
}
const arrivedAt = (samples, end) => {
  const s = samples.find((x) => dist(x, end) <= NEAR_PX);
  return s === undefined ? null : s.t;
};
const fmt = (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
// The first NOTE_SAMPLES samples as text (about 1.2s, past every move measured here; later ones repeat the last place).
const NOTE_SAMPLES = 24;
const told = (samples) => samples.slice(0, NOTE_SAMPLES).map((s) => `${s.t}ms ${fmt(s)} cam ${s.cam}${s.line !== null ? ` line ${s.line}` : ''}`).join('; ');
const rowShows = (row, space) => new RegExp(`#${space}(?!\\d)`).test(row);

// Opens a page, starts a two-pilgrim game and records one Draw by pilgrim 0.
async function recordDraw(ctx, preset, game, motion) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion });
  try {
    const m = mirror({ code: game.code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    await page.waitForSelector(`${VIEW} [data-token="0"] circle`);
    const start = await tokenPointOf(page, game.from);
    const end = await tokenPointOf(page, game.to);
    await arm(page, 0, motion ? RECORD_MS : RECORD_REDUCED_MS);
    await draw(page);
    m.draw();
    await page.waitForFunction(() => window.__motion.done === true, null, { timeout: 15000 });
    const rec = await page.evaluate(() => window.__motion);
    // Where the keyboard focus is once the record ends: a card that opened late still takes it (the 05-28 fix).
    const focusInCard = await page.evaluate((sel) => document.activeElement !== null && document.activeElement.closest(sel) !== null, CARD);
    // The words the drawn face leads with: the card's label, or a character card's name.
    const c = viewModel(m.state).card;
    const label = c ? (c.type === 'location' ? c.name : cardLabel(c)) : null;
    return { start, end, rec, errors, focusInCard, label, moved: m.state.players[0].position === game.to };
  } finally {
    await context.close();
  }
}

// Plays to the shortcut card with reduced motion, turns motion on, and records the Continue that rides it.
async function recordRide(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false });
  try {
    const m = mirror({ code: game.code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    for (const a of game.steps) {
      if (a === 'draw') await draw(page);
      else if (a === 'pass') await passTurn(page);
      else await continueCard(page);
      m[a]();
      if (m.state.ts === 'question') await page.locator(CARD).waitFor({ state: 'attached', timeout: 5000 });
      else await page.locator(CARD).waitFor({ state: 'detached', timeout: 5000 });
    }
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    // Two frames, so the motion store has heard the change before the tap.
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const start = await tokenPointOf(page, game.at);
    const end = await tokenPointOf(page, game.to);
    await arm(page, 0, RECORD_MS, game.at);
    await page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
    m.cont();
    await page.waitForFunction(() => window.__motion.done === true, null, { timeout: 15000 });
    const rec = await page.evaluate(() => window.__motion);
    return { start, end, rec, errors, moved: m.state.players[0].position === game.to };
  } finally {
    await context.close();
  }
}

export default async function motion(ctx) {
  const color = findColorMove();
  const flight = findFirstDraw('jump');
  const card = findFirstDraw('question');
  const ride = findShortcut();
  ctx.check(`a first draw that moves a pilgrim at least ${MIN_MOVE} spaces by color onto a plain space was found`, color !== null);
  ctx.check('a first draw of a character card was found', flight !== null);
  ctx.check(`a first draw that walks at least ${MIN_MOVE} spaces onto a question space was found`, card !== null);
  ctx.check('a game that brings pilgrim 0 to a shortcut card was found', ride !== null);
  if (color === null || flight === null || card === null || ride === null) return;

  const notes = { decks: { color: color.code, flight: flight.code, card: card.code, ride: ride.code }, everyMs: EVERY_MS };
  // part(preset, letter, ok, name, detail): one judged check, remembered for the JSON line.
  const part = (preset, letter, ok, name, detail) => {
    ctx.check(`${preset} (${letter}) ${name}`, ok === true, detail);
    const p = notes[preset].parts;
    p[letter] = p[letter] !== false && ok === true;
  };

  for (const preset of PRESETS) {
    notes[preset] = { parts: {} };
    const n = notes[preset];

    // (a) steps and (e) camera target: a color move of n spaces.
    {
      const r = await recordDraw(ctx, preset, color, true);
      const { start, end, rec } = r;
      const spaces = color.to - color.from;
      const mid = away(rec.samples, start, end);
      const arrived = arrivedAt(rec.samples, end);
      const budget = stepsMs(spaces) + STEP_SLACK_MS;
      const first = rec.samples[0];
      n.steps = { from: color.from, to: color.to, spaces, budgetMs: budget, arrivedMs: arrived, distinctBetween: distinct(mid), samples: told(rec.samples) };
      ctx.check(`${preset} steps: before the draw the token sits on space ${color.from}`, dist(rec.before, start) <= NEAR_PX, `token ${fmt(rec.before)}, space point ${fmt(start)}`);
      ctx.check(`${preset} steps: the draw moved the pilgrim to space ${color.to}`, r.moved);
      part(preset, 'a', distinct(mid) >= Math.min(spaces, 3), `steps: the token visits at least ${Math.min(spaces, 3)} distinct points between space ${color.from} and space ${color.to}`, `${distinct(mid)} distinct of ${mid.length} sample(s) between: ${n.steps.samples}`);
      part(preset, 'a', arrived !== null && arrived <= budget, `steps: the token reaches space ${color.to} within ${budget}ms of the tap`, `arrived ${arrived}ms`);
      part(preset, 'a', arrived !== null && rec.samples.filter((s) => s.t >= arrived).every((s) => dist(s, end) <= NEAR_PX), 'steps: once there the token stays on its destination', n.steps.samples);
      part(preset, 'a', first !== undefined && rowShows(first.row, color.to), `steps: the marked pilgrim row shows space ${color.to} on the first sample`, first === undefined ? 'no sample' : `${first.t}ms "${first.row}"`);
      part(preset, 'e', mid.length > 0 && mid.every((s) => s.cam === color.to), `camera target: while the token moves the camera targets space ${color.to}`, n.steps.samples);
      ctx.check(`${preset} steps: no page error`, r.errors.length === 0, r.errors.join(' | '));

      // (g) the flip, judged on the phone (UI-SPEC M2), noted on both presets.
      const moving = rec.samples.find((s) => dist(s, start) > NEAR_PX);
      n.flip = { outMs: rec.flipOutAt, inMs: rec.flipInAt, markAtDone: rec.flipAtDone ?? null, faceAtDone: rec.faceAtDone, label: r.label, tokenStartMs: moving === undefined ? null : moving.t };
      if (preset === 'phone') {
        part(preset, 'g', rec.flipOutAt !== null && rec.flipOutAt <= FLIP_OUT_MS, `flip: right after the Draw tap the deck picture marked data-flip="out" shows (by ${FLIP_OUT_MS}ms)`, `first seen ${rec.flipOutAt}ms`);
        part(preset, 'g', rec.flipInAt !== null && rec.flipInAt <= FLIP_IN_MS, `flip: the drawn face marked data-flip="in" shows within ${FLIP_IN_MS}ms`, `first seen ${rec.flipInAt}ms`);
        part(preset, 'g', rec.flipAtDone === null && r.label !== null && typeof rec.faceAtDone === 'string' && rec.faceAtDone.includes(r.label), `flip: by ${FLIP_DONE_MS}ms no data-flip remains and the drawn face shows ${JSON.stringify(r.label)}`, `mark ${rec.flipAtDone}, face ${JSON.stringify(rec.faceAtDone)}`);
        part(preset, 'g', moving !== undefined && moving.t >= TOKEN_START_MS, `flip: the token's first movement sample is no earlier than ${TOKEN_START_MS}ms after the tap`, moving === undefined ? 'the token never moved' : `first moved ${moving.t}ms`);
      }
    }

    // (b) flight: a character card.
    {
      const r = await recordDraw(ctx, preset, flight, true);
      const { start, end, rec } = r;
      const mid = away(rec.samples, start, end);
      const off = mid.map((s) => onLine(s, start, end));
      const worst = Math.max(0, ...off.map((o) => o.off));
      n.flight = { from: flight.from, to: flight.to, between: mid.length, worstOffPx: Math.round(worst * 10) / 10, arrivedMs: arrivedAt(rec.samples, end), cardOpenMs: rec.openAt, samples: told(rec.samples) };
      ctx.check(`${preset} flight: the draw moved the pilgrim to space ${flight.to}`, r.moved);
      part(preset, 'b', mid.length >= 2, `flight: at least two samples lie between space ${flight.from} and space ${flight.to}`, n.flight.samples);
      part(preset, 'b', mid.length > 0 && off.every((o) => o.off <= LINE_PX && o.t > 0 && o.t < 1), `flight: every sample in flight lies within ${LINE_PX}px of the straight line between the two spaces`, `worst ${n.flight.worstOffPx}px; ${n.flight.samples}`);
      part(preset, 'b', arrivedAt(rec.samples, end) !== null, `flight: the token lands on space ${flight.to}`, n.flight.samples);
      part(preset, 'e', mid.length > 0 && mid.every((s) => s.cam === flight.to), `camera target: while the token flies the camera targets space ${flight.to}`, n.flight.samples);
      ctx.check(`${preset} flight: no page error`, r.errors.length === 0, r.errors.join(' | '));
    }

    // (c) the card waits for the token: a color move onto a question space.
    {
      const r = await recordDraw(ctx, preset, card, true);
      const { end, rec } = r;
      const arrived = arrivedAt(rec.samples, end);
      n.cardWait = { from: card.from, to: card.to, tokenArrivedMs: arrived, cardOpenMs: rec.openAt };
      part(preset, 'c', rec.openEarly === false, `card wait: no question card is open ${CARD_CLOSED_MS}ms after the tap`, `card opened ${rec.openAt}ms after the tap`);
      part(preset, 'c', rec.openAt !== null && rec.openAt <= CARD_LATEST_MS, `card wait: the question card is open no later than ${CARD_LATEST_MS}ms after the tap`, `card opened ${rec.openAt}ms after the tap`);
      part(preset, 'c', arrived !== null && rec.openAt !== null && rec.openAt + EVERY_MS >= arrived, 'card wait: the card opens once the token is on its space', `token arrived ${arrived}ms, card ${rec.openAt}ms`);
      part(preset, 'c', r.focusInCard === true, 'card wait: the card that opened after the move has the keyboard focus');
      ctx.check(`${preset} card wait: no page error`, r.errors.length === 0, r.errors.join(' | '));
    }

    // (d) ride: Continue on a shortcut card.
    {
      const r = await recordRide(ctx, preset, ride);
      const { start, end, rec } = r;
      const arrived = arrivedAt(rec.samples, end);
      const full = rec.samples.filter((s) => s.line !== null && Number(s.line) === 1);
      const mid = away(rec.samples, start, end);
      const last = rec.samples[rec.samples.length - 1];
      n.ride = { at: ride.at, to: ride.to, arrivedMs: arrived, lineFullSamples: full.length, samples: told(rec.samples) };
      ctx.check(`${preset} ride: the Continue moved the pilgrim to space ${ride.to}`, r.moved);
      part(preset, 'd', arrived !== null && arrived <= MOTION.ride + RIDE_SLACK_MS, `ride: the token reaches space ${ride.to} within ${MOTION.ride + RIDE_SLACK_MS}ms of the tap`, `arrived ${arrived}ms; ${n.ride.samples}`);
      // The line brightens for the ride's 600ms from the tap. The token's own transition starts a frame or more after
      // the tap, so its last few pixels may still be moving just after the line has dimmed: judged up to 600ms.
      const riding = mid.filter((s) => s.t < MOTION.ride);
      part(preset, 'd', riding.length >= 3 && riding.every((s) => Number(s.line) === 1), `ride: the line from space ${ride.at} is at full opacity while the token rides it (the first ${MOTION.ride}ms)`, n.ride.samples);
      part(preset, 'd', last !== undefined && Number(last.line) < 1, 'ride: the line dims again once the ride is over', last === undefined ? 'no sample' : `${last.t}ms line ${last.line}`);
      part(preset, 'e', mid.length > 0 && mid.every((s) => s.cam === ride.to), `camera target: during the ride the camera targets space ${ride.to}`, n.ride.samples);
      ctx.check(`${preset} ride: no page error`, r.errors.length === 0, r.errors.join(' | '));
    }

    // (f) reduced motion: the token jumps and the card opens at once.
    {
      const r = await recordDraw(ctx, preset, color, false);
      const { end, rec } = r;
      const first = rec.samples[0];
      n.reduced = { end: fmt(end), samples: told(rec.samples) };
      part(preset, 'f', first !== undefined && dist(first, end) <= NEAR_PX, `reduced: the token is at space ${color.to} on the first sample`, first === undefined ? 'no sample' : `first ${first.t}ms ${fmt(first)}, destination ${fmt(end)}`);
      part(preset, 'f', rec.samples.every((s) => dist(s, end) <= NEAR_PX), 'reduced: no sample lies away from the destination', n.reduced.samples);
      n.reduced.flipSeen = rec.flipSeen;
      part(preset, 'f', rec.flipSeen === false, 'reduced: no frame shows a data-flip mark; the drawn card is simply there', `flip seen ${rec.flipSeen}`);
      ctx.check(`${preset} reduced: no page error`, r.errors.length === 0, r.errors.join(' | '));

      const q = await recordDraw(ctx, preset, card, false);
      n.reduced.cardOpenMs = q.rec.openAt;
      part(preset, 'f', q.rec.openAt !== null && q.rec.openAt <= CARD_REDUCED_MS, `reduced: a question card is open within ${CARD_REDUCED_MS}ms of the tap`, `card opened ${q.rec.openAt}ms after the tap`);
      ctx.check(`${preset} reduced card: no page error`, q.errors.length === 0, q.errors.join(' | '));
    }
  }
  console.log(JSON.stringify({ motion: notes }));
}
