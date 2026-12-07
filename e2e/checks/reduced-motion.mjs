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
// Prints one extra JSON line, {"reducedMotion": ...}, with each moment's longest remaining time and when its surface
// appeared, the effects it showed, and the longest remaining time seen over all of them.
import { startGame } from '../lib/harness.mjs';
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
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false });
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
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false });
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
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false });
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
}
