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
//
// And the turn-end beat and the skip rule (sequencing rules 2 to 4), with motion on: (h) on a phone, after the right
// answer to a quiz card and Continue, the card closes at once, the token walks its bonus, and only after the view has
// held does the handoff open (400 to 2400ms after the tap) with the bonus as its recap; (i) on a projector the camera
// stays on the bonus destination for 400ms after the token arrives, then turns to the next pilgrim; (j) on a phone a
// Continue with no move opens the handoff within 500ms; (k) on a projector a Pass-to tap 100ms into a draw's flip
// passes the turn at once with the flip gone and the token on its space; (l) a Draw during the camera glide that
// follows draws at once; (m) on a phone a deck tap while the view holds the bonus brings the handoff up at once and
// does not draw, so the next pilgrim always meets the handoff first.
//
// Plan 06-24 adds (n), the surface motions, with motion on: on a phone the handoff that opens after Start has one
// running, finite animation of its own (ppp-fade, M7) and so has its disc (ppp-grow); the Settings sheet's frame has
// one running, finite animation as it opens (ppp-rise on a phone, ppp-fade-scale on a projector, M6); and the waiting
// pilgrim's pulse ring loops (ppp-pulse, M9). The reduced-motion side is the reduced-motion group.
// Graphics (plan 06.1-22, D-01, D-13): every page this group opens is pinned to Classic, because the checks read the SVG board's
// token walk, its dashed shortcut line and the Phase 6 camera target (src/ui/camera.js); the 3D road's walk and shots are measured
// by the cinematic group.
import { startGame, draw, passTurn, continueCard, dismissHandoff } from '../lib/harness.mjs';
import { mirror, findScenario } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { SPACES } from '../../src/game/board.js';
import { MOTION } from '../../src/ui/tokens.js';
import { BOARD_POINTS } from '../../src/layout/boardPoints.js';
import { QUESTION_UI, PLAY, cardLabel } from '../../src/content/copy.js';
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
// (h) to (m): the record runs TURN_END_RECORD_MS after a Continue. The handoff opens HANDOFF_EARLIEST_MS to
// HANDOFF_LATEST_MS after the tap that moved the pilgrim, and within NO_MOVE_HANDOFF_MS when nothing moved. HOLD_SLACK_MS
// allows for the sampling grain when judging the 400ms hold against the measured arrival of the token.
const TURN_END_RECORD_MS = 2800;
const HANDOFF_CLOSED_MS = 300;
const HANDOFF_EARLIEST_MS = 400;
const HANDOFF_LATEST_MS = 2400;
const NO_MOVE_HANDOFF_MS = 500;
const HOLD_SLACK_MS = 100;
const CARD_CLOSE_MS = 100;
const HANDOFF = 'dialog[data-handoff][open]';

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
    ({ sel, card, every, ms, boardW, settleFrames, who, line, doneMs, handoffSel }) => {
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
      // handoffAt: the first frame with the handoff open, and its recap then; closedAt: the first frame with no question
      // card open.
      const rec = { before: read(), t0: null, samples: [], openAt: null, openEarly: false, done: false, flipOutAt: null, flipInAt: null, flipSeen: false, flipAtDone: undefined, faceAtDone: null, handoffAt: null, recap: null, closedAt: null };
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
            if (!open && rec.closedAt === null) rec.closedAt = at;
            const h = document.querySelector(handoffSel);
            if (h !== null && rec.handoffAt === null) {
              rec.handoffAt = at;
              const r = h.querySelector('[data-recap]');
              rec.recap = r && r.lastElementChild ? r.lastElementChild.textContent : null;
            }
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
    { sel: VIEW, card: CARD, every: EVERY_MS, ms, boardW: BOARD_W, settleFrames: SETTLE_FRAMES, who, line, doneMs: FLIP_DONE_MS, handoffSel: HANDOFF },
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
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion, graphics: 'classic' });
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
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false, graphics: 'classic' });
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

// Replays a scenario's steps with reduced motion up to its last draw (a quiz card open), mirrored in mm.
export async function playSteps(page, game, mm) {
  for (const s of game.steps) {
    if (s.a === 'draw') {
      await draw(page);
      mm.draw();
    } else if (s.a === 'pass') {
      await passTurn(page);
      mm.pass();
    } else if (s.a === 'answer') {
      await page.locator('dialog[open] [role="group"] button').nth(s.i).click();
      mm.answer(s.i);
    } else {
      await continueCard(page);
      mm.cont();
    }
    if (mm.state.ts === 'question') await page.locator(CARD).waitFor({ state: 'attached', timeout: 5000 });
    else await page.locator(CARD).waitFor({ state: 'detached', timeout: 5000 });
  }
}

// Turns motion on and waits two frames, so the motion store has heard the change before the next tap.
async function motionOn(page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// The quizBonus scenario on a preset: played to its quiz card with reduced motion, the right answer picked, motion
// turned on and the Continue recorded. Then, when deckTapMs is a number, the deck is tapped that long after the
// Continue (inside the page, so the time holds) and the state right after the tap is read.
async function recordBonus(ctx, preset, game, { deckTapMs = null } = {}) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false, graphics: 'classic' });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: true });
    await startGame(page, { pilgrims: game.numP, quiz: true });
    await playSteps(page, game, mm);
    const mover = mm.state.cur;
    const i = mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(i).click();
    mm.answer(i);
    await page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue }).waitFor({ state: 'visible', timeout: 5000 });
    await motionOn(page);
    const before = mm.state.events.length;
    const from = mm.state.players[mover].position;
    const preview = mirror({ code: game.code, numP: game.numP, quiz: true });
    for (const s of game.steps) (s.a === 'answer' ? preview.answer(s.i) : preview[s.a]());
    preview.answer(i);
    preview.cont();
    const to = preview.state.players[mover].position;
    const start = await tokenPointOf(page, from);
    const end = await tokenPointOf(page, to);
    await arm(page, mover, TURN_END_RECORD_MS);
    let tap = null;
    if (deckTapMs === null) {
      await page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
    } else {
      // Continue, then the deck tap deckTapMs later, both from inside the page.
      tap = await page.evaluate(
        async ({ card, cont, wait, handoffSel }) => {
          const raf = () => new Promise((r) => requestAnimationFrame(r));
          const button = [...document.querySelectorAll(`${card} button`)].find((b) => b.textContent.trim() === cont);
          const t0 = performance.now();
          button.click();
          while (performance.now() - t0 < wait) await raf();
          const deck = document.querySelector('#draw-card');
          const handoffBefore = document.querySelector(handoffSel) !== null;
          const tapAt = Math.round(performance.now() - t0);
          if (deck !== null) deck.click();
          await raf();
          await raf();
          return { tapAt, deckThere: deck !== null, handoffBefore, handoffAfter: document.querySelector(handoffSel) !== null, drawnAfter: document.querySelector('[data-drawn], [data-flip]') !== null, deckAfter: document.querySelector('#draw-card') !== null, at: Math.round(performance.now() - t0) };
        },
        { card: CARD, cont: QUESTION_UI.continue, wait: deckTapMs, handoffSel: HANDOFF },
      );
      // 300ms later the handoff is still up: the tap that brought it up came before it opened, and the guard holds.
      await page.waitForTimeout(HANDOFF_CLOSED_MS);
      tap.handoffLater = (await page.locator(HANDOFF).count()) > 0;
    }
    mm.cont();
    await page.waitForFunction(() => window.__motion.done === true, null, { timeout: 15000 });
    const rec = await page.evaluate(() => window.__motion);
    const added = mm.state.events.slice(before).map((e) => e.type);
    const bonus = mm.state.events.slice(before).find((e) => e.type === 'bonus') || null;
    const vm = viewModel(mm.state);
    const nextAt = mm.state.players[mm.state.cur].position;
    return { start, end, rec, errors, tap, added, bonus, recap: vm.recap ? vm.recap.text : null, from, to, mover, nextAt, moved: mm.state.players[mover].position === to };
  } finally {
    await context.close();
  }
}

// (j): a first draw onto a question card that is not a shortcut, played with motion on; records the Continue.
async function recordPlainContinue(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: true, graphics: 'classic' });
  try {
    const mm = mirror({ code: game.code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    await draw(page);
    mm.draw();
    await page.locator(CARD).waitFor({ state: 'attached', timeout: 5000 });
    await page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue }).waitFor({ state: 'visible', timeout: 5000 });
    const before = mm.state.events.length;
    await arm(page, mm.state.cur, NO_MOVE_HANDOFF_MS + 300);
    await page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
    mm.cont();
    await page.waitForFunction(() => window.__motion.done === true, null, { timeout: 15000 });
    const rec = await page.evaluate(() => window.__motion);
    return { rec, errors, added: mm.state.events.slice(before).map((e) => e.type) };
  } finally {
    await context.close();
  }
}

// (k) on a projector: Draw, then Pass to about 100ms later (while the flip runs and before the token sets out). Both
// taps are made inside the page so their timing holds; the Pass-to tap is followed by reads in the next frames.
async function recordSkips(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: true, graphics: 'classic' });
  try {
    const mm = mirror({ code: game.code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    await page.waitForSelector(`${VIEW} [data-token="0"] circle`);
    const end = await tokenPointOf(page, game.to);
    const r = await page.evaluate(
      async ({ sel, boardW, prefix, wait }) => {
        const raf = () => new Promise((res) => requestAnimationFrame(res));
        const view = document.querySelector(sel);
        const token = () => {
          const stage = view.firstElementChild.getBoundingClientRect();
          const disc = view.querySelector('[data-token="0"] circle').getBoundingClientRect();
          return { x: disc.left + disc.width / 2 - stage.left, y: disc.top + disc.height / 2 - stage.top, zoom: stage.width / boardW };
        };
        const flip = () => {
          const m = document.querySelector('[data-flip]');
          return m === null ? null : m.getAttribute('data-flip');
        };
        const row = () => {
          const li = document.querySelector('ul[aria-label] li[aria-current="true"]');
          return li ? li.textContent : '';
        };
        const out = {};
        const t0 = performance.now();
        document.querySelector('#draw-card').click();
        while (performance.now() - t0 < wait) await raf();
        let pass = null;
        while (pass === null && performance.now() - t0 < 3000) {
          pass = [...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(prefix)) || null;
          if (pass === null) await raf();
        }
        out.passAt = Math.round(performance.now() - t0);
        out.flipAtPass = flip();
        out.tokenAtPass = token();
        if (pass === null) return out;
        pass.click();
        out.afterPass = [];
        for (let i = 0; i < 3; i++) {
          await raf();
          out.afterPass.push({ t: Math.round(performance.now() - t0), flip: flip(), token: token(), row: row() });
        }
        return out;
      },
      { sel: VIEW, boardW: BOARD_W, prefix: PLAY.passTo(''), wait: 100 },
    );
    mm.draw();
    mm.pass();
    const nextName = viewModel(mm.state).players[mm.state.cur].name;
    return { r, end, errors, nextName };
  } finally {
    await context.close();
  }
}

// (l) on a projector: pilgrim 0 flies far up the board (a character card), the move is let finish, then the tap that
// ends the turn (Pass to, or Continue on a question card) sends the camera gliding back to pilgrim 1 at the start, and
// Draw is tapped about 100ms into that glide.
async function recordGlideDraw(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: true, graphics: 'classic' });
  try {
    const mm = mirror({ code: game.code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    await draw(page);
    mm.draw();
    await page.waitForTimeout(MOTION.cardWait + 400);
    // The turn ends with Pass to, or with Continue when the card it flew to opened a question card.
    if (mm.state.ts === 'question') {
      await page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
      mm.cont();
    } else {
      await passTurn(page);
      mm.pass();
    }
    const r = await page.evaluate(
      async ({ sel, wait }) => {
        const raf = () => new Promise((res) => requestAnimationFrame(res));
        const view = document.querySelector(sel);
        const message = () => {
          const p = document.querySelector('p[aria-live]');
          return p ? p.textContent : '';
        };
        const gliding = () => view.firstElementChild.getAnimations().some((a) => a.playState === 'running');
        const t0 = performance.now();
        while (performance.now() - t0 < wait) await raf();
        const out = { glidingAtDraw: gliding(), messageBeforeDraw: message(), cam: view.getAttribute('data-camera-target') };
        const deck = document.querySelector('#draw-card');
        out.deckThere = deck !== null;
        if (deck !== null) deck.click();
        await raf();
        out.afterDraw = { deck: document.querySelector('#draw-card') !== null, drawn: document.querySelector('[data-drawn], [data-flip]') !== null, message: message() };
        return out;
      },
      { sel: VIEW, wait: 100 },
    );
    mm.draw();
    return { r, errors, drawnMsg: viewModel(mm.state).msg };
  } finally {
    await context.close();
  }
}

// (n): opens the app with motion on, starts a two-pilgrim game and reads, the moment each surface is open, the
// animations on it: the handoff and its disc (phone only; a wide window has no handoff), then the active token's
// pulse ring, then the Settings sheet's frame. An entry is { n, running, finite, names }.
async function recordSurfaces(ctx, preset) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { motion: true, graphics: 'classic' });
  try {
    await page.getByRole('button', { name: '2', exact: true }).click();
    // Clicks the element at tapSel inside the page, then polls (not in animation frames, so a slow first frame cannot
    // delay the read) until openSel is there, and reads the animations on each of readSels.
    const tapAndRead = (tapSel, openSel, readSels) =>
      page.evaluate(
        async ({ tapSel, openSel, readSels }) => {
          const entry = (el) => {
            if (el === null) return null;
            const list = el.getAnimations();
            return {
              n: list.length,
              running: list.filter((a) => a.playState === 'running').length,
              finite: list.filter((a) => Number.isFinite(a.effect.getComputedTiming().endTime)).length,
              names: list.map((a) => a.animationName || a.transitionProperty || '?'),
            };
          };
          document.querySelector(tapSel).click();
          const t0 = performance.now();
          while (document.querySelector(openSel) === null && performance.now() - t0 < 3000) await new Promise((r) => setTimeout(r, 0));
          const at = Math.round(performance.now() - t0);
          const out = { at };
          for (const s of readSels) out[s] = entry(document.querySelector(s));
          return out;
        },
        { tapSel, openSel, readSels },
      );
    const out = { handoff: null, disc: null, ring: null, sheet: null };
    if (preset === 'phone') {
      const disc = `${HANDOFF} [data-disc]`;
      const h = await tapAndRead('[data-setup-start]', HANDOFF, [HANDOFF, disc]);
      out.handoffAt = h.at;
      out.handoff = h[HANDOFF];
      out.disc = h[disc];
      await dismissHandoff(page);
    } else {
      await tapAndRead('[data-setup-start]', '#draw-card', []);
    }
    await page.waitForSelector('#draw-card', { state: 'attached' });
    out.ring = await page.evaluate(() => {
      const ring = document.querySelector('[data-token][data-active="true"] [data-pulse]');
      return ring === null ? null : ring.getAnimations().map((a) => ({ name: a.animationName || '?', state: a.playState, end: String(a.effect.getComputedTiming().endTime) }));
    });
    const sheet = await tapAndRead('#settings-button', 'dialog[data-sheet="settings"][open] [data-frame]', ['dialog[data-sheet="settings"][open] [data-frame]']);
    out.sheet = { at: sheet.at, ...sheet['dialog[data-sheet="settings"][open] [data-frame]'] };
    return { out, errors };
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

  // ─── (h) to (m): the turn-end beat and the skip rule ───
  const bonusGame = findScenario('quizBonus');
  const plainCard = card;
  ctx.check('the quizBonus scenario was found', bonusGame !== null);
  if (bonusGame !== null) {
    notes.decks.bonus = bonusGame.code;
    // (h) phone: the handoff waits for the bonus and the hold.
    {
      const r = await recordBonus(ctx, 'phone', bonusGame);
      const { rec, end } = r;
      const arrived = arrivedAt(rec.samples, end);
      const n = notes.phone;
      n.turnEnd = { from: r.from, to: r.to, added: r.added, cardClosedMs: rec.closedAt, tokenArrivedMs: arrived, handoffMs: rec.handoffAt, recap: rec.recap, samples: told(rec.samples) };
      ctx.check('phone bonus: the Continue gave the pilgrim a bonus', r.bonus !== null && r.moved, `events ${r.added.join()}`);
      part('phone', 'h', rec.closedAt !== null && rec.closedAt <= CARD_CLOSE_MS, `turn end: the question card closes at once (by ${CARD_CLOSE_MS}ms)`, `closed ${rec.closedAt}ms`);
      part('phone', 'h', rec.handoffAt === null || rec.handoffAt > HANDOFF_CLOSED_MS, `turn end: the handoff is not open ${HANDOFF_CLOSED_MS}ms after the tap`, `handoff ${rec.handoffAt}ms`);
      part('phone', 'h', arrived !== null, `turn end: the token reaches its bonus space ${r.to}`, n.turnEnd.samples);
      part('phone', 'h', rec.handoffAt !== null && rec.handoffAt >= HANDOFF_EARLIEST_MS && rec.handoffAt <= HANDOFF_LATEST_MS, `turn end: the handoff opens ${HANDOFF_EARLIEST_MS} to ${HANDOFF_LATEST_MS}ms after the tap`, `handoff ${rec.handoffAt}ms`);
      part('phone', 'h', arrived !== null && rec.handoffAt !== null && rec.handoffAt >= arrived + MOTION.turnEndHold - HOLD_SLACK_MS, `turn end: the view holds about ${MOTION.turnEndHold}ms after the token arrives before the handoff opens`, `token ${arrived}ms, handoff ${rec.handoffAt}ms`);
      part('phone', 'h', r.bonus !== null && rec.recap === r.recap && typeof rec.recap === 'string' && rec.recap.includes(`+${r.bonus.steps} to #${r.bonus.to}`), 'turn end: the handoff recap names the bonus', `recap ${JSON.stringify(rec.recap)}, want ${JSON.stringify(r.recap)}`);
      ctx.check('phone bonus: no page error', r.errors.length === 0, r.errors.join(' | '));
    }
    // (i) projector: the camera holds on the destination, then turns to the next pilgrim.
    {
      const r = await recordBonus(ctx, 'projector', bonusGame);
      const { rec, end } = r;
      const arrived = arrivedAt(rec.samples, end);
      const turned = rec.samples.find((s) => arrived !== null && s.t >= arrived && s.cam !== r.to);
      const n = notes.projector;
      n.turnEnd = { from: r.from, to: r.to, next: r.nextAt, tokenArrivedMs: arrived, cameraTurnedMs: turned ? turned.t : null, samples: told(rec.samples) };
      ctx.check('projector bonus: the Continue gave the pilgrim a bonus', r.bonus !== null && r.moved, `events ${r.added.join()}`);
      const early = rec.samples.filter((s) => turned === undefined || s.t < turned.t);
      part('projector', 'i', early.length > 0 && early.every((s) => s.cam === r.to), `camera hold: the camera targets the bonus space ${r.to} until it turns`, n.turnEnd.samples);
      part('projector', 'i', arrived !== null && turned !== undefined && turned.t >= arrived + MOTION.turnEndHold - HOLD_SLACK_MS, `camera hold: the camera turns no earlier than about ${MOTION.turnEndHold}ms after the token arrives`, `token ${arrived}ms, camera turned ${turned ? turned.t : null}ms`);
      part('projector', 'i', turned !== undefined && turned.cam === r.nextAt && rec.samples[rec.samples.length - 1].cam === r.nextAt, `camera hold: then it targets the next pilgrim on space ${r.nextAt}`, n.turnEnd.samples);
      ctx.check('projector bonus: no page error', r.errors.length === 0, r.errors.join(' | '));
    }
    // (m) phone: a deck tap during the hold brings the handoff up and does not draw.
    {
      const r = await recordBonus(ctx, 'phone', bonusGame, { deckTapMs: 150 });
      const t = r.tap;
      notes.phone.deckDuringHold = t;
      part('phone', 'm', t.deckThere && !t.handoffBefore, 'deck during the hold: the next pilgrim\'s deck is there and the handoff is not yet open when it is tapped', JSON.stringify(t));
      part('phone', 'm', t.handoffAfter && !t.drawnAfter && t.deckAfter, 'deck during the hold: the tap brings the handoff up at once and draws no card', JSON.stringify(t));
      part('phone', 'm', t.handoffLater === true, `deck during the hold: the handoff is still open ${HANDOFF_CLOSED_MS}ms later`, JSON.stringify(t));
      ctx.check('phone deck during the hold: no page error', r.errors.length === 0, r.errors.join(' | '));
    }
  }
  // (j) phone: a Continue with no move opens the handoff at once.
  {
    const r = await recordPlainContinue(ctx, 'phone', plainCard);
    notes.phone.noMove = { added: r.added, handoffMs: r.rec.handoffAt };
    ctx.check('phone no-move Continue: the Continue moved nobody', r.added.join() === 'turn', `events ${r.added.join()}`);
    part('phone', 'j', r.rec.handoffAt !== null && r.rec.handoffAt <= NO_MOVE_HANDOFF_MS, `no move: the handoff opens within ${NO_MOVE_HANDOFF_MS}ms of the Continue`, `handoff ${r.rec.handoffAt}ms`);
    ctx.check('phone no-move Continue: no page error', r.errors.length === 0, r.errors.join(' | '));
  }
  // (k) projector: Pass to during the flip.
  {
    const s = await recordSkips(ctx, 'projector', color);
    const { r, end } = s;
    const first = r.afterPass ? r.afterPass[0] : undefined;
    const settled = r.afterPass ? r.afterPass[r.afterPass.length - 1] : undefined;
    notes.projector.skip = { passMs: r.passAt, flipAtPass: r.flipAtPass, tokenAtPass: r.tokenAtPass ? fmt(r.tokenAtPass) : null, afterPass: r.afterPass ? r.afterPass.map((a) => `${a.t}ms flip ${a.flip} ${fmt(a.token)}`).join('; ') : null };
    part('projector', 'k', r.flipAtPass === 'out' && r.tokenAtPass && dist(r.tokenAtPass, end) > NEAR_PX, 'skip: Pass to is tapped while the flip runs and before the token arrives', `pass ${r.passAt}ms, flip ${r.flipAtPass}`);
    part('projector', 'k', first !== undefined && first.row.includes(s.nextName), `skip: the turn passes to ${s.nextName} at once`, first === undefined ? 'no read' : `${first.t}ms row "${first.row}"`);
    part('projector', 'k', first !== undefined && r.afterPass.every((a) => a.flip === null), 'skip: no data-flip remains after the Pass-to tap', notes.projector.skip.afterPass);
    part('projector', 'k', settled !== undefined && dist(settled.token, end) <= NEAR_PX, `skip: the token stands on space ${color.to} by the next sample`, notes.projector.skip.afterPass);
    ctx.check('projector skip: no page error', s.errors.length === 0, s.errors.join(' | '));
  }
  // (l) projector: Draw during the camera glide to the next pilgrim.
  {
    const s = await recordGlideDraw(ctx, 'projector', flight);
    const { r } = s;
    notes.projector.glideDraw = { glidingAtDraw: r.glidingAtDraw, cam: r.cam, afterDraw: r.afterDraw };
    part('projector', 'l', r.glidingAtDraw === true && r.deckThere === true, 'skip: the camera is gliding to the next pilgrim when Draw is tapped', JSON.stringify({ gliding: r.glidingAtDraw, deck: r.deckThere, cam: r.cam }));
    part('projector', 'l', r.afterDraw.deck === false && r.afterDraw.drawn === true && r.afterDraw.message.endsWith(s.drawnMsg) && r.afterDraw.message !== r.messageBeforeDraw, 'skip: the Draw during the glide draws at once', JSON.stringify({ ...r.afterDraw, want: s.drawnMsg }));
    ctx.check('projector glide draw: no page error', s.errors.length === 0, s.errors.join(' | '));
  }

  // (n) the surface motions, with motion on.
  for (const preset of PRESETS) {
    const { out, errors } = await recordSurfaces(ctx, preset);
    notes[preset].surfaces = out;
    const one = (e, name) => e !== null && e.n === 1 && e.running === 1 && e.finite === 1 && e.names[0] === name;
    if (preset === 'phone') {
      part(preset, 'n', one(out.handoff, 'ppp-fade'), 'surfaces: the handoff has one running, finite animation (ppp-fade) as it opens', JSON.stringify(out.handoff));
      part(preset, 'n', one(out.disc, 'ppp-grow'), 'surfaces: the handoff disc grows (one running, finite ppp-grow)', JSON.stringify(out.disc));
    }
    const ring = out.ring || [];
    part(preset, 'n', ring.length === 1 && ring[0].name === 'ppp-pulse' && ring[0].state === 'running' && ring[0].end === 'Infinity', 'surfaces: the waiting pilgrim\'s ring pulses (ppp-pulse, looping)', JSON.stringify(out.ring));
    const sheetName = preset === 'phone' ? 'ppp-rise' : 'ppp-fade-scale';
    part(preset, 'n', one(out.sheet, sheetName), `surfaces: the Settings sheet frame has one running, finite animation (${sheetName}) as it opens`, JSON.stringify(out.sheet));
    ctx.check(`${preset} surfaces: no page error`, errors.length === 0, errors.join(' | '));
  }

  console.log(JSON.stringify({ motion: notes }));
}
