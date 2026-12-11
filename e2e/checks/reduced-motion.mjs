// Reduced-motion group (plan 06-24; D-19, UI-SPEC "Motion" rule 5; RESEARCH E1, E5, E13). In the default context,
// which asks for reduced motion, on a phone and on a projector, three moments are recorded:
//   (a) draw: a draw onto a question space (the firstQuestion scenario's draw);
//   (b) bonus: Continue after the right answer to a quiz card that gives a bonus (the quizBonus scenario);
//   (c) win: the winning draw of the shortGame scenario.
// From the tap, document.getAnimations() is sampled in the first animation frame at or after every 50ms mark for
// 2 seconds. Every animation and transition the page is running must have no more than 200ms left (the time to its
// end, from its own computed timing; a looping one has no end and fails). The question card (a), the handoff on the
// phone (b) and the end block (c) must each appear within 300ms of the tap. Where the deck waits for a pilgrim
// (before the tap in (a) and (c), after it in (b)) the active token's pulse ring must be there and still: nothing
// running on it, no transform, its own 0.6 opacity, the same twice 300ms apart. Once the game is won no ring is left.
// The celebrations (plan 06-25) with reduced motion: the bonus Continue (b), and (d) a shortcut Continue and (f) an
// escape from a trap, each show exactly one still ring ([data-effect="ring"][data-still]) that is gone within 1s;
// (e) a trap landing shows no effect; the winning draw (c) shows still rays that stay. (d) to (f) are held to the same
// 200ms limit.
// The moments above run on the Classic board and say so (graphics 'classic' on every page they open: the pulse ring and the
// effect elements are the SVG board's, D-13), whatever --graphics the run was given.
// The 3D road with reduced motion (plan 06.1-22, D-06, D-08, D-11; at Graphics High, on the phone and the projector, 'reduce'
// asked of the page): the world shows one still frame per presenter state.
//   (g) still frames: after Start and after each of three draws, two samples of the board a second apart (harness
//       samplePixels, the composited page) differ by less than 1 percent in mean luminance, and by under 0.1 percent in the
//       pixels that moved at all (a stricter reading of the same claim: a drifting rain layer or swaying grass would move
//       pixels without moving the mean). data-moving never reads true, data-flash-count stays 0 for at least 10 seconds from
//       the first frame, and data-shot reads none the whole time (a recorder installed before the page's own scripts, read
//       by a 100ms poll and a mutation observer).
//   (h) a shortcut seed and (i) a trap seed played to the end of their steps: data-shot reads only none, data-moving never
//       reads true, data-fx holds only the waiting ring and still rings or rays, data-flash-count stays 0.
//   (j) the win (the shortGame scenario's last draw): the end block is there two frame pairs after the tap, no
//       [data-finale-bar] stands in the page before or after it, data-daylight reads 1.00, data-rain 0.00, data-finale done,
//       data-shot none.
// Prints extra JSON lines, {"reducedMotion": ...} for the Classic moments and {"reducedMotion3d": ...} for the 3D ones.
import { startGame, samplePixels, continueCard } from '../lib/harness.mjs';
import { tap } from './camera.mjs';
import { mirror, findScenario } from '../seeds.mjs';
import { playSteps } from './motion.mjs';
import { escapeSteps } from './celebrations.mjs';
import { QUESTION_UI, END } from '../../src/content/copy.js';

const PRESETS = ['phone', 'projector'];
const EVERY_MS = 50;
const RECORD_MS = 2000;
const LIMIT_MS = 200;
const APPEAR_MS = 300;
const STILL_MS = 300;
const CARD = 'dialog[data-shell][open]';
const HANDOFF = 'dialog[data-handoff][open]';
const RING = '[data-token][data-active="true"] [data-pulse]';

// Installs the recorder: from the next click, each frame notes when the question card, the handoff and the end
// block are first there and when no question card is open; at each EVERY_MS mark it reads every animation's
// remaining time. Done once RECORD_MS have passed.
const arm = (page) =>
  page.evaluate(
    ({ every, ms, card, handoff, playAgain }) => {
      const left = (a) => {
        if (a.playState === 'finished' || a.playState === 'idle') return 0;
        const ct = a.effect && typeof a.effect.getComputedTiming === 'function' ? a.effect.getComputedTiming() : null;
        if (!ct || typeof ct.endTime !== 'number') return Infinity;
        const local = typeof ct.localTime === 'number' ? ct.localTime : 0;
        return Math.max(0, ct.endTime - local);
      };
      const what = (a) => {
        const el = a.effect && a.effect.target;
        const tag = el ? el.tagName.toLowerCase() + [...el.attributes].filter((x) => x.name.startsWith('data-') || x.name === 'id').map((x) => `[${x.name}]`).join('') : '?';
        return `${a.animationName || a.transitionProperty || a.constructor.name} on ${tag}`;
      };
      const rec = { t0: null, done: false, samples: 0, seen: 0, maxLeft: 0, worst: null, cardAt: null, closedAt: null, handoffAt: null, endAt: null, fx: [] };
      window.__reduced = rec;
      // The celebrations drawn after the tap (plan 06-25): each [data-effect] element, when it is first there and when
      // it is gone.
      const fxEls = [];
      const watchFx = (t) => {
        for (const el of document.querySelectorAll('[data-effect]')) {
          if (fxEls.includes(el)) continue;
          fxEls.push(el);
          rec.fx.push({ kind: el.getAttribute('data-effect'), still: el.hasAttribute('data-still'), first: t, gone: null });
        }
        fxEls.forEach((el, i) => {
          if (rec.fx[i].gone === null && !el.isConnected) rec.fx[i].gone = t;
        });
      };
      document.addEventListener(
        'click',
        () => {
          rec.t0 = performance.now();
          let due = 0;
          const tick = (now) => {
            const t = Math.max(0, Math.round(now - rec.t0));
            if (rec.cardAt === null && document.querySelector(card) !== null) rec.cardAt = t;
            if (rec.closedAt === null && document.querySelector(card) === null) rec.closedAt = t;
            if (rec.handoffAt === null && document.querySelector(handoff) !== null) rec.handoffAt = t;
            if (rec.endAt === null && [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === playAgain)) rec.endAt = t;
            watchFx(t);
            if (t >= due) {
              const list = document.getAnimations();
              rec.samples += 1;
              rec.seen += list.length;
              for (const a of list) {
                const l = left(a);
                // worst names the animation with the most time left (the first one seen while all are at 0).
                if (rec.worst === null || l > rec.maxLeft) {
                  rec.maxLeft = Math.max(rec.maxLeft, l);
                  rec.worst = `${what(a)} at ${t}ms: ${Number.isFinite(l) ? Math.round(l * 100) / 100 + 'ms left' : 'never ends'}`;
                }
              }
              while (due <= t) due += every;
            }
            if (t >= ms) {
              if (!Number.isFinite(rec.maxLeft)) rec.maxLeft = 'Infinity';
              rec.done = true;
            } else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        },
        { capture: true, once: true },
      );
    },
    { every: EVERY_MS, ms: RECORD_MS, card: CARD, handoff: HANDOFF, playAgain: END.playAgain },
  );

const recorded = async (page) => {
  await page.waitForFunction(() => window.__reduced && window.__reduced.done === true, null, { timeout: 15000 });
  return page.evaluate(() => window.__reduced);
};

// The active token's pulse ring, read twice STILL_MS apart: there, nothing running on it, no transform, opacity 0.6.
const ringRead = (page) =>
  page.evaluate((sel) => {
    const ring = document.querySelector(sel);
    if (ring === null) return null;
    const cs = getComputedStyle(ring);
    return { running: ring.getAnimations().filter((a) => a.playState === 'running').length, transform: cs.transform, opacity: cs.opacity, rings: document.querySelectorAll('[data-pulse]').length };
  }, RING);
// A ring mounted in the turn's last commit still has its 0.01ms pass pending (drawn at its first keyframe) until
// Chrome commits a frame, so the first read waits two frames.
async function ringStill(page) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const a = await ringRead(page);
  await page.waitForTimeout(STILL_MS);
  const b = await ringRead(page);
  const ok = (r) => r !== null && r.running === 0 && r.transform === 'none' && Number(r.opacity) === 0.6 && r.rings === 1;
  return { ok: ok(a) && ok(b) && JSON.stringify(a) === JSON.stringify(b), first: a, second: b };
}

async function moment(ctx, preset, game, kind) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false, graphics: 'classic' });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz === true });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz === true });
    let ringBefore = null;
    let ringAfter = null;
    if (kind === 'bonus') {
      await playSteps(page, game, mm);
      const i = mm.rightOption();
      await page.locator('dialog[open] [role="group"] button').nth(i).click();
      mm.answer(i);
      const cont = page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue });
      await cont.waitFor({ state: 'visible', timeout: 5000 });
      await arm(page);
      await cont.click();
      mm.cont();
    } else {
      await playSteps(page, { ...game, steps: game.steps.slice(0, -1) }, mm);
      ringBefore = await ringStill(page);
      await arm(page);
      await page.locator('#draw-card').click();
      mm.draw();
    }
    const rec = await recorded(page);
    if (kind === 'bonus') ringAfter = await ringStill(page);
    const ringsAfter = await page.locator('[data-pulse]').count();
    const added = mm.state.events.map((e) => e.type);
    return { rec, errors, ringBefore, ringAfter, ringsAfter, phase: mm.state.phase, ts: mm.state.ts, bonus: added.includes('bonus') };
  } finally {
    await context.close();
  }
}

// The celebrations with reduced motion (plan 06-25): (d) Continue on a shortcut card; (e) a trap landing and, played
// on, (f) the trapped pilgrim's escape draw. Each tap is recorded as the moments above are.
async function celebrationMoments(ctx, preset, games, escape) {
  const out = {};
  {
    const game = games.shortcut;
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false, graphics: 'classic' });
    try {
      const mm = mirror({ code: game.code, numP: game.numP });
      await startGame(page, { pilgrims: game.numP });
      await playSteps(page, game, mm);
      await arm(page);
      await page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
      mm.cont();
      out.shortcut = { rec: await recorded(page), errors };
    } finally {
      await context.close();
    }
  }
  {
    const game = games.trap;
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false, graphics: 'classic' });
    try {
      const mm = mirror({ code: game.code, numP: game.numP });
      await startGame(page, { pilgrims: game.numP });
      await playSteps(page, { ...game, steps: game.steps.slice(0, -1) }, mm);
      await arm(page);
      await page.locator('#draw-card').click();
      mm.draw();
      out.trap = { rec: await recorded(page), errors: [...errors] };
      await page.locator(CARD).waitFor({ state: 'attached', timeout: 5000 });
      await playSteps(page, { steps: escape.steps.slice(0, -1) }, mm);
      await arm(page);
      await page.locator('#draw-card').click();
      mm.draw();
      out.escape = { rec: await recorded(page), errors, freed: mm.state.events.some((e) => e.type === 'freed' && e.player === escape.who) };
    } finally {
      await context.close();
    }
  }
  return out;
}

// The one still ring a shortcut, a bonus or an escape shows with reduced motion: exactly one effect, a ring with
// data-still, gone within STILL_RING_MS.
const STILL_RING_MS = 1000;
function stillRing(ctx, label, rec) {
  const rings = rec.fx.filter((f) => f.kind === 'ring' && f.still);
  ctx.check(`${label}: exactly one still ring ([data-effect="ring"][data-still]) and no other effect`, rings.length === 1 && rec.fx.length === 1, JSON.stringify(rec.fx));
  ctx.check(`${label}: the still ring is gone within ${STILL_RING_MS}ms`, rings.length === 1 && rings[0].gone !== null && rings[0].gone - rings[0].first <= STILL_RING_MS, JSON.stringify(rings));
}

// ─── The 3D road with reduced motion (plan 06.1-22) ───

const WRAPPER = '[data-camera-target]';
const STILL_GAP_MS = 1000;
const MEAN_LIMIT = 0.01;
const MOVED_LIMIT = 0.001;
const FLASH_WATCH_MS = 10000;
const FX_WORD = /^(wait|ring@\d+|rays@\d+)$/;

// Installed before the page's own scripts. From the first time the board wrapper is in the page it notes, on every attribute
// change of the wrapper and on a 100ms poll, each value data-shot, data-moving and data-fx take and the highest
// data-flash-count, with the time of the first and the latest look.
const RECORDER = () => {
  const rec = { first: null, last: null, looks: 0, shots: [], moving: [], fx: [], maxFlash: 0 };
  window.__still3d = rec;
  // A wrapper that has just mounted has not had its attributes written yet (null): that is not a value the page showed.
  const add = (list, v) => {
    if (v !== null && !list.includes(v)) list.push(v);
  };
  const look = () => {
    const w = document.querySelector('[data-camera-target]');
    if (!w) return;
    const now = performance.now();
    if (rec.first === null) rec.first = now;
    rec.last = now;
    rec.looks += 1;
    add(rec.shots, w.getAttribute('data-shot'));
    add(rec.moving, w.getAttribute('data-moving'));
    for (const word of (w.getAttribute('data-fx') || '').split(' ')) if (word !== '') add(rec.fx, word);
    rec.maxFlash = Math.max(rec.maxFlash, Number(w.getAttribute('data-flash-count') ?? '0'));
  };
  new MutationObserver(look).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-shot', 'data-moving', 'data-fx', 'data-flash-count'] });
  setInterval(look, 100);
};

const frames2 = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// A High page with the recorder, reduced motion asked for, the game started and the world drawing its first frame.
async function openRoad(ctx, preset, game) {
  const opened = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: false, init: RECORDER });
  const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz === true });
  await startGame(opened.page, { pilgrims: game.numP, quiz: game.quiz === true });
  await opened.page
    .waitForFunction((sel) => {
      const w = document.querySelector(sel);
      return w !== null && w.getAttribute('data-tier') === 'high' && w.getAttribute('data-world') === null && (w.getAttribute('data-at') || '') !== '' && w.querySelector(':scope > canvas') !== null;
    }, WRAPPER, { timeout: 15000 })
    .catch(() => {});
  return { ...opened, mm };
}

// The board rectangle, clamped to the viewport so a screenshot clip is always legal.
async function boardClip(page) {
  return page.evaluate((sel) => {
    const r = document.querySelector(sel).getBoundingClientRect();
    const x = Math.max(0, Math.floor(r.left));
    const y = Math.max(0, Math.floor(r.top));
    return { x, y, width: Math.max(1, Math.min(window.innerWidth, Math.ceil(r.right)) - x), height: Math.max(1, Math.min(window.innerHeight, Math.ceil(r.bottom)) - y) };
  }, WRAPPER);
}

// Two screenshots gap ms apart, decoded in the page: the share of pixels that differ by more than 3 of 255 in any channel.
async function movedShare(page, clip, gap) {
  const a = await page.screenshot({ clip, type: 'png' });
  await page.waitForTimeout(gap);
  const b = await page.screenshot({ clip, type: 'png' });
  return page.evaluate(async ([x, y]) => {
    const read = async (b64) => {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const c = document.createElement('canvas');
      c.width = bmp.width;
      c.height = bmp.height;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(bmp, 0, 0);
      return g.getImageData(0, 0, c.width, c.height).data;
    };
    const da = await read(x);
    const db = await read(y);
    if (da.length !== db.length) return { share: 1, pixels: 0 };
    let moved = 0;
    for (let i = 0; i < da.length; i += 4) {
      if (Math.abs(da[i] - db[i]) > 3 || Math.abs(da[i + 1] - db[i + 1]) > 3 || Math.abs(da[i + 2] - db[i + 2]) > 3) moved += 1;
    }
    return { share: moved / (da.length / 4), pixels: da.length / 4 };
  }, [a.toString('base64'), b.toString('base64')]);
}

// One moment of the road: let it settle, then two samples of the board a second apart.
async function stillCheck(ctx, page, label, notes) {
  await frames2(page);
  await page.waitForTimeout(400);
  const clip = await boardClip(page);
  const first = await samplePixels(page, clip);
  await page.waitForTimeout(STILL_GAP_MS);
  const second = await samplePixels(page, clip);
  const diff = Math.abs(first.mean - second.mean) / Math.max(first.mean, second.mean, 1e-6);
  const moved = await movedShare(page, clip, 300);
  const read = { meanFirst: Number(first.mean.toFixed(5)), meanSecond: Number(second.mean.toFixed(5)), relative: Number(diff.toFixed(5)), movedShare: Number(moved.share.toFixed(6)), clip };
  notes[label] = read;
  ctx.check(`${label}: the board is drawn (variance ${first.variance.toFixed(5)}) and two samples ${STILL_GAP_MS}ms apart differ by under 1 percent in mean luminance (${read.relative})`, first.variance > 0.0005 && diff < MEAN_LIMIT, JSON.stringify(read));
  ctx.check(`${label}: under 0.1 percent of the pixels moved (${read.movedShare})`, moved.share < MOVED_LIMIT, JSON.stringify(read));
}

const recorded3d = (page) => page.evaluate(() => window.__still3d);

// (g) still frames after Start and after three draws, no flash for 10 s, data-shot none, nothing moving.
async function stillRoad(ctx, preset, game, notes) {
  const label = `${preset} 3D reduced`;
  const { page, context, errors, mm } = await openRoad(ctx, preset, game);
  try {
    await stillCheck(ctx, page, `${label} after Start`, notes);
    for (let n = 1; n <= 3; n++) {
      for (let k = 0; k < 12 && mm.state.phase === 'play'; k++) {
        if ((await tap(page, mm)) === 'draw') break;
      }
      await stillCheck(ctx, page, `${label} after draw ${n}`, notes);
    }
    await page
      .waitForFunction((ms) => window.__still3d && window.__still3d.first !== null && performance.now() - window.__still3d.first >= ms, FLASH_WATCH_MS + 500, { timeout: FLASH_WATCH_MS + 5000, polling: 200 })
      .catch(() => {});
    const rec = await recorded3d(page);
    const span = rec.first === null ? 0 : Math.round(rec.last - rec.first);
    notes[`${label} recorder`] = { spanMs: span, looks: rec.looks, shots: rec.shots, moving: rec.moving, fx: rec.fx, maxFlash: rec.maxFlash };
    ctx.check(`${label}: the recorder watched the wrapper for at least ${FLASH_WATCH_MS / 1000} s (${span} ms, ${rec.looks} looks)`, span >= FLASH_WATCH_MS, JSON.stringify(rec));
    ctx.check(`${label}: data-flash-count stayed 0 (${rec.maxFlash})`, rec.maxFlash === 0, JSON.stringify(rec));
    ctx.check(`${label}: data-shot never read anything but none (${rec.shots.join(', ')})`, rec.shots.length === 1 && rec.shots[0] === 'none', JSON.stringify(rec));
    ctx.check(`${label}: data-moving never read true (${rec.moving.join(', ')})`, !rec.moving.includes('true'), JSON.stringify(rec));
    ctx.check(`${label}: data-fx held only the waiting ring and still rings or rays (${rec.fx.join(' ')})`, rec.fx.every((w) => FX_WORD.test(w)), JSON.stringify(rec));
    // The instrument's control, last (it turns motion on, which the recorder would see): the same board, a second apart, with
    // motion allowed does move, so a share of 0 above means a still frame and not a screenshot that cannot see movement.
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await frames2(page);
    await page.waitForTimeout(600);
    const moving = await movedShare(page, await boardClip(page), 500);
    notes[`${label} control`] = { movedShareWithMotion: Number(moving.share.toFixed(6)) };
    ctx.check(`${label} control: with motion allowed the same board moves between two samples (${moving.share.toFixed(5)} of the pixels)`, moving.share > MOVED_LIMIT, JSON.stringify(moving));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// (h) and (i): a scenario played to the end of its steps, polled the whole way.
async function shotTrace(ctx, preset, game, name, notes) {
  const label = `${preset} 3D reduced ${name}`;
  const { page, context, errors, mm } = await openRoad(ctx, preset, game);
  try {
    await playSteps(page, game, mm);
    // The shortcut scenario ends on the shortcut card, which is taken by Continue; the trap scenario's last step is the
    // draw that lands on the trap.
    if (name === 'shortcut') {
      await continueCard(page);
      mm.cont();
    }
    await frames2(page);
    await page.waitForTimeout(1200);
    const rec = await recorded3d(page);
    const added = mm.state.events.map((e) => e.type);
    notes[`${label} recorder`] = { looks: rec.looks, shots: rec.shots, moving: rec.moving, fx: rec.fx, maxFlash: rec.maxFlash, events: [...new Set(added)] };
    ctx.check(`${label}: the scenario reached its ${name} (${[...new Set(added)].join(', ')})`, added.includes(name), JSON.stringify(added));
    ctx.check(`${label}: data-shot never read anything but none over ${rec.looks} looks (${rec.shots.join(', ')})`, rec.shots.length === 1 && rec.shots[0] === 'none', JSON.stringify(rec));
    ctx.check(`${label}: data-moving never read true (${rec.moving.join(', ')})`, !rec.moving.includes('true'), JSON.stringify(rec));
    ctx.check(`${label}: data-fx held only the waiting ring and still rings or rays (${rec.fx.join(' ')})`, rec.fx.every((w) => FX_WORD.test(w)), JSON.stringify(rec));
    ctx.check(`${label}: data-flash-count stayed 0 (${rec.maxFlash})`, rec.maxFlash === 0, JSON.stringify(rec));
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// (j) the winning draw: the lit scene and the end block at once, no bars.
async function winRoad(ctx, preset, win, notes) {
  const label = `${preset} 3D reduced win`;
  const { page, context, errors, mm } = await openRoad(ctx, preset, win);
  try {
    await playSteps(page, { ...win, steps: win.steps.slice(0, -1) }, mm);
    await frames2(page);
    const bars = () => page.evaluate((sel) => document.querySelector(sel).querySelectorAll('[data-finale-bar]').length, WRAPPER);
    const before = await bars();
    await page.locator('#draw-card').click();
    mm.draw();
    await frames2(page);
    await frames2(page);
    const read = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return {
        daylight: el.getAttribute('data-daylight'),
        rain: el.getAttribute('data-rain'),
        shot: el.getAttribute('data-shot'),
        finale: el.getAttribute('data-finale'),
        end: document.querySelector('[data-end-block]') !== null,
        fade: document.querySelector('[data-end-block]')?.hasAttribute('data-end-fade') ?? null,
        bars: document.querySelectorAll('[data-finale-bar]').length,
      };
    }, WRAPPER);
    notes[`${label}`] = { before, ...read };
    ctx.check(`${label}: the draw ended the game`, mm.state.phase === 'end', `phase ${mm.state.phase}`);
    ctx.check(`${label}: no [data-finale-bar] stands in the page before the win (${before}) or after it (${read.bars})`, before === 0 && read.bars === 0, JSON.stringify({ before, read }));
    ctx.check(`${label}: the end block is there two frame pairs after the tap, with no fade, data-finale done`, read.end === true && read.fade === false && read.finale === 'done', JSON.stringify(read));
    ctx.check(`${label}: data-daylight reads 1.00, data-rain 0.00 and data-shot none`, read.daylight === '1.00' && read.rain === '0.00' && read.shot === 'none', JSON.stringify(read));
    await stillCheck(ctx, page, `${label} end screen`, notes);
    const rec = await recorded3d(page);
    ctx.check(`${label}: data-shot never read anything but none and data-flash-count stayed 0 (${rec.shots.join(', ')}; ${rec.maxFlash})`, rec.shots.length === 1 && rec.shots[0] === 'none' && rec.maxFlash === 0, JSON.stringify(rec));
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

async function reducedRoad(ctx, games, win) {
  const notes = {};
  for (const preset of PRESETS) {
    await stillRoad(ctx, preset, games.draw, (notes[`${preset} still`] = {}));
    await shotTrace(ctx, preset, games.shortcut, 'shortcut', (notes[`${preset} shortcut`] = {}));
    await shotTrace(ctx, preset, games.trap, 'trap', (notes[`${preset} trap`] = {}));
    await winRoad(ctx, preset, win, (notes[`${preset} win`] = {}));
  }
  console.log(JSON.stringify({ reducedMotion3d: notes }));
}

export default async function reducedMotion(ctx) {
  const games = { draw: findScenario('firstQuestion'), bonus: findScenario('quizBonus'), win: findScenario('shortGame'), shortcut: findScenario('shortcut'), trap: findScenario('trap') };
  for (const [k, g] of Object.entries(games)) ctx.check(`the scenario for the ${k} moment was found`, g !== null);
  if (Object.values(games).some((g) => g === null)) return;
  const escape = escapeSteps(games.trap);
  ctx.check('the trapped pilgrim of the trap scenario draws its escape color before the game ends', escape !== null);
  if (escape === null) return;

  const notes = { decks: Object.fromEntries(Object.entries(games).map(([k, g]) => [k, g.code])), everyMs: EVERY_MS, recordMs: RECORD_MS, limitMs: LIMIT_MS };
  let longest = 0;
  const judge = (preset, name, r) => {
    const finite = typeof r.rec.maxLeft === 'number';
    if (!finite) longest = 'Infinity';
    else if (longest !== 'Infinity' && r.rec.maxLeft > longest) longest = r.rec.maxLeft;
    ctx.check(`${preset} ${name}: no animation sampled over ${RECORD_MS}ms has more than ${LIMIT_MS}ms left`, finite && r.rec.maxLeft <= LIMIT_MS, `longest ${r.rec.maxLeft}ms; ${r.rec.worst}`);
    ctx.check(`${preset} ${name}: the page was sampled at least ${Math.floor(RECORD_MS / EVERY_MS) - 4} times`, r.rec.samples >= Math.floor(RECORD_MS / EVERY_MS) - 4, `${r.rec.samples} samples`);
    ctx.check(`${preset} ${name}: no page error`, r.errors.length === 0, r.errors.join(' | '));
  };
  const brief = (r) => ({ maxLeftMs: r.rec.maxLeft, worst: r.rec.worst, samples: r.rec.samples, animationsSeen: r.rec.seen, cardMs: r.rec.cardAt, cardClosedMs: r.rec.closedAt, handoffMs: r.rec.handoffAt, endMs: r.rec.endAt, effects: r.rec.fx });

  for (const preset of PRESETS) {
    const n = (notes[preset] = {});

    // (a) a draw onto a question space.
    {
      const r = await moment(ctx, preset, games.draw, 'draw');
      n.draw = { ...brief(r), ring: r.ringBefore };
      ctx.check(`${preset} draw: the draw opened a question card`, r.ts === 'question', `ts ${r.ts}`);
      judge(preset, 'draw', r);
      ctx.check(`${preset} draw: the question card is open within ${APPEAR_MS}ms`, r.rec.cardAt !== null && r.rec.cardAt <= APPEAR_MS, `card ${r.rec.cardAt}ms`);
      ctx.check(`${preset} draw: before the draw the waiting token's pulse ring is there and still`, r.ringBefore.ok, JSON.stringify(r.ringBefore));
    }

    // (b) Continue with a bonus.
    {
      const r = await moment(ctx, preset, games.bonus, 'bonus');
      n.bonus = { ...brief(r), ring: r.ringAfter };
      ctx.check(`${preset} bonus: the Continue gave a bonus and passed the turn`, r.bonus && r.ts === 'draw', `ts ${r.ts}`);
      judge(preset, 'bonus', r);
      ctx.check(`${preset} bonus: the question card is closed within ${APPEAR_MS}ms`, r.rec.closedAt !== null && r.rec.closedAt <= APPEAR_MS, `closed ${r.rec.closedAt}ms`);
      if (preset === 'phone') ctx.check(`${preset} bonus: the handoff is open within ${APPEAR_MS}ms`, r.rec.handoffAt !== null && r.rec.handoffAt <= APPEAR_MS, `handoff ${r.rec.handoffAt}ms`);
      else ctx.check(`${preset} bonus: no handoff opens in a wide window`, r.rec.handoffAt === null, `handoff ${r.rec.handoffAt}ms`);
      ctx.check(`${preset} bonus: the next pilgrim's pulse ring is there and still`, r.ringAfter.ok, JSON.stringify(r.ringAfter));
      stillRing(ctx, `${preset} bonus`, r.rec);
    }

    // (c) the winning draw.
    {
      const r = await moment(ctx, preset, games.win, 'win');
      n.win = { ...brief(r), ring: r.ringBefore, ringsAfter: r.ringsAfter };
      ctx.check(`${preset} win: the draw ended the game`, r.phase === 'end', `phase ${r.phase}`);
      judge(preset, 'win', r);
      ctx.check(`${preset} win: the end block is there within ${APPEAR_MS}ms`, r.rec.endAt !== null && r.rec.endAt <= APPEAR_MS, `end ${r.rec.endAt}ms`);
      ctx.check(`${preset} win: before the winning draw the pulse ring is there and still`, r.ringBefore.ok, JSON.stringify(r.ringBefore));
      ctx.check(`${preset} win: no pulse ring once the game is over`, r.ringsAfter === 0, `${r.ringsAfter} ring(s)`);
      const rays = r.rec.fx.filter((f) => f.kind === 'rays');
      ctx.check(`${preset} win: the rays are there and still (data-still), and stay`, rays.length === 1 && rays[0].still && rays[0].gone === null, JSON.stringify(r.rec.fx));
    }

    // (d) to (f): the celebrations with reduced motion.
    {
      const c = await celebrationMoments(ctx, preset, games, escape);
      n.shortcut = brief(c.shortcut);
      n.trap = brief(c.trap);
      n.escape = brief(c.escape);
      judge(preset, 'shortcut', c.shortcut);
      stillRing(ctx, `${preset} shortcut`, c.shortcut.rec);
      judge(preset, 'trap', c.trap);
      ctx.check(`${preset} trap: the landing shows no effect`, c.trap.rec.fx.length === 0, JSON.stringify(c.trap.rec.fx));
      judge(preset, 'escape', c.escape);
      ctx.check(`${preset} escape: the draw freed the trapped pilgrim`, c.escape.freed === true);
      stillRing(ctx, `${preset} escape`, c.escape.rec);
    }
  }
  notes.longestRemainingMs = longest;
  console.log(JSON.stringify({ reducedMotion: notes }));
  await reducedRoad(ctx, games, games.win);
}
