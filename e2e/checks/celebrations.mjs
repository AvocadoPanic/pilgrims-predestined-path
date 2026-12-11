// Celebrations group (plan 06-25; D-19, UI-SPEC "Celebrations" C1 to C6; RESEARCH E13). Each moment is played up to
// its tap with reduced motion (fast), then motion is turned on and the tap is recorded: from the click, every
// animation frame notes each [data-effect] element in the board (its kind, when it is first there, where, whether it
// sits in the aria-hidden effects group and takes no pointer events) and when it leaves the page, for RECORD_MS.
// On a phone and on a projector:
//   shortcut: Continue on a shortcut card ends the ride with a gold ring at the destination (C1).
//   bonus: Continue after a right answer shows a small ring on each bonus step and one "+n" floater (C3).
//   right answer (phone): on the card the correct block runs its sheen and its check mark draws itself, both
//     finite and ended within 1s (C2).
//   wrong answer, Pass: the answer and the Continue add nothing to the effects layer, and the card runs no animation.
//   trap: the landing shows one gentle pulse on the trap space, nothing red, and the page does not move (C5); played
//     on, the trapped pilgrim's escape draw shows a burst on the trap space and the token hops (C4).
//   win: rays behind the castle, three rings at the last space 300ms apart, the camera on the last space, and the end
//     block absent 600ms after the token arrives and there by 2200ms (C6).
// Every effect sits in the aria-hidden group, takes no pointer events and is gone within 3s of appearing.
// Prints one extra JSON line, {"celebrations": ...}, with what each moment showed and how long each effect stayed.
// Graphics (plan 06.1-22, D-01, D-13): every page this group opens is pinned to Classic, because the checks read the SVG board's
// [data-effect] elements (rings, rays, floaters in the aria-hidden effects group) and the Phase 6 presenter; the 3D road draws its
// celebrations in its own scene (data-fx on the wrapper), which the cinematic group measures.
import { startGame } from '../lib/harness.mjs';
import { mirror, findScenario } from '../seeds.mjs';
import { playSteps } from './motion.mjs';
import { BOARD_POINTS } from '../../src/layout/boardPoints.js';
import { QUESTION_UI, QUIZ_UI, END, PLAY } from '../../src/content/copy.js';

const PRESETS = ['phone', 'projector'];
const VIEW = '[data-camera-target]';
const CARD = 'dialog[data-shell][open]';
const BOARD_W = 920;
const RECORD_MS = 4000;
const APPEAR_MS = 1500;
const GONE_MS = 3000;
const NEAR_PX = 3;

// Turns motion on (or off) and waits two frames, so the motion store has heard the change before the next tap.
async function setMotion(page, on) {
  await page.emulateMedia({ reducedMotion: on ? 'no-preference' : 'reduce' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// Installs the recorder. Before the click it notes how many children the effects layer has; from the click, every
// frame notes each effect element (first seen, gone, kind, center in stage px and the zoom then, its group and its
// pointer events), the tokens marked data-hop, the camera target, when the end block's Play Again button is there,
// whether any effect is drawn in red, whether the screen root moved, and the place of token `who`.
const arm = (page, { ms = RECORD_MS, who = null } = {}) =>
  page.evaluate(
    ({ sel, ms, boardW, who, playAgain }) => {
      const view = document.querySelector(sel);
      const root = document.querySelector('[data-screen]');
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width, h: r.height };
      };
      const children = () => [...view.querySelectorAll('[data-effects]')].reduce((n, g) => n + g.childElementCount, 0);
      const reddish = (c) => {
        const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || '');
        return m !== null && Number(m[1]) > 150 && Number(m[2]) < 100 && Number(m[3]) < 100;
      };
      const els = [];
      const rec = { t0: null, done: false, frames: 0, childrenBefore: children(), childrenMax: 0, childrenAtEnd: null, effects: [], hops: {}, cams: [], endAt: null, red: [], rootBefore: root ? box(root) : null, rootMoved: false, token: [] };
      window.__fx = rec;
      document.addEventListener(
        'click',
        () => {
          rec.t0 = performance.now();
          const tick = (now) => {
            const t = Math.max(0, Math.round(now - rec.t0));
            rec.frames += 1;
            const stage = view.firstElementChild.getBoundingClientRect();
            const zoom = stage.width / boardW;
            const n = children();
            rec.childrenMax = Math.max(rec.childrenMax, n);
            for (const el of view.querySelectorAll('[data-effect]')) {
              if (els.includes(el)) continue;
              const r = el.getBoundingClientRect();
              const cs = getComputedStyle(el);
              els.push(el);
              rec.effects.push({
                kind: el.getAttribute('data-effect'),
                first: t,
                gone: null,
                still: el.hasAttribute('data-still'),
                hidden: el.closest('[data-effects][aria-hidden="true"]') !== null,
                pe: cs.pointerEvents,
                cx: r.left + r.width / 2 - stage.left,
                cy: r.top + r.height / 2 - stage.top,
                zoom,
                text: el.textContent,
              });
            }
            els.forEach((el, i) => {
              if (rec.effects[i].gone === null && !el.isConnected) rec.effects[i].gone = t;
            });
            for (const el of view.querySelectorAll('[data-effects] *')) {
              const cs = getComputedStyle(el);
              if ((reddish(cs.fill) || reddish(cs.stroke)) && rec.red.length < 5) rec.red.push(`${el.tagName} ${cs.fill} ${cs.stroke}`);
            }
            for (const g of view.querySelectorAll('[data-token]')) {
              const id = g.getAttribute('data-token');
              const h = rec.hops[id] || (rec.hops[id] = { first: null, gone: null });
              if (g.hasAttribute('data-hop') && h.first === null) h.first = t;
              if (!g.hasAttribute('data-hop') && h.first !== null && h.gone === null) h.gone = t;
            }
            const cam = Number(view.getAttribute('data-camera-target'));
            if (rec.cams.length === 0 || rec.cams[rec.cams.length - 1].cam !== cam) rec.cams.push({ t, cam });
            if (rec.endAt === null && [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === playAgain)) rec.endAt = t;
            if (root && rec.rootBefore) {
              const b = box(root);
              if (['x', 'y', 'w', 'h'].some((k) => Math.abs(b[k] - rec.rootBefore[k]) > 0.5)) rec.rootMoved = true;
            }
            if (who !== null) {
              const disc = view.querySelector(`[data-token="${who}"] circle`).getBoundingClientRect();
              rec.token.push({ t, x: disc.left + disc.width / 2 - stage.left, y: disc.top + disc.height / 2 - stage.top, zoom });
            }
            if (t >= ms) {
              rec.childrenAtEnd = n;
              rec.done = true;
            } else requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        },
        { capture: true, once: true },
      );
    },
    { sel: VIEW, ms, boardW: BOARD_W, who, playAgain: END.playAgain },
  );

const recorded = async (page) => {
  await page.waitForFunction(() => window.__fx && window.__fx.done === true, null, { timeout: 20000 });
  return page.evaluate(() => window.__fx);
};

// How far an effect's center lies from a space's center, in screen px.
const offFrom = (fx, space) => {
  const p = BOARD_POINTS[space];
  return Math.hypot(fx.cx - p[0] * fx.zoom, fx.cy - p[1] * fx.zoom);
};
const lifetime = (fx) => (fx.gone === null ? null : fx.gone - fx.first);
const brief = (rec) => ({
  childrenBefore: rec.childrenBefore,
  childrenAtEnd: rec.childrenAtEnd,
  effects: rec.effects.map((f) => ({ kind: f.kind, firstMs: f.first, stayedMs: lifetime(f), ...(f.still ? { still: true } : {}), ...(f.text ? { text: f.text } : {}) })),
});

// Checks shared by every recorded effect of a moment: in the board's aria-hidden effects group, no pointer events,
// gone within GONE_MS of appearing, and the layer empty again by the end of the record.
function common(ctx, label, rec, errors) {
  ctx.check(`${label}: every effect sits in the aria-hidden effects group`, rec.effects.every((f) => f.hidden), JSON.stringify(rec.effects.map((f) => [f.kind, f.hidden])));
  ctx.check(`${label}: every effect takes no pointer events`, rec.effects.every((f) => f.pe === 'none'), JSON.stringify(rec.effects.map((f) => [f.kind, f.pe])));
  ctx.check(`${label}: every effect is gone within ${GONE_MS}ms of appearing`, rec.effects.every((f) => lifetime(f) !== null && lifetime(f) <= GONE_MS), JSON.stringify(rec.effects.map((f) => [f.kind, lifetime(f)])));
  ctx.check(`${label}: the effects layer is empty at the end of the record`, rec.childrenAtEnd === 0, `${rec.childrenAtEnd} children`);
  ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
}

// The Continue button of the open question card.
const continueButton = (page) => page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue });

// Opens a page for a scenario, starts its game and replays its steps with reduced motion, mirrored in mm.
async function openAt(ctx, preset, game, steps = game.steps) {
  const opened = await ctx.openPage(ctx, preset, { seed: game.code, motion: false, graphics: 'classic' });
  const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz === true });
  await startGame(opened.page, { pilgrims: game.numP, quiz: game.quiz === true });
  await playSteps(opened.page, { ...game, steps }, mm);
  return { ...opened, mm };
}

// C1: plays to the shortcut card, turns motion on and records the Continue that rides it.
async function shortcutMoment(ctx, preset, game) {
  const { page, context, errors, mm } = await openAt(ctx, preset, game);
  try {
    const to = mm.state.question.to;
    await setMotion(page, true);
    await arm(page);
    await continueButton(page).click();
    mm.cont();
    return { rec: await recorded(page), errors, to };
  } finally {
    await context.close();
  }
}

// C3: plays to the quiz card that gives a bonus, picks the right answer, turns motion on and records the Continue.
async function bonusMoment(ctx, preset, game) {
  const { page, context, errors, mm } = await openAt(ctx, preset, game);
  try {
    const i = mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(i).click();
    mm.answer(i);
    await continueButton(page).waitFor({ state: 'visible', timeout: 5000 });
    const who = mm.state.cur;
    const steps = mm.state.question.bonus ? mm.state.question.bonus.steps : null;
    const shortcut = typeof mm.state.question.to === 'number';
    await setMotion(page, true);
    await arm(page, { who });
    await continueButton(page).click();
    mm.cont();
    const bonus = mm.state.events.filter((e) => e.type === 'bonus').pop();
    return { rec: await recorded(page), errors, steps, shortcut, to: bonus ? bonus.to : null };
  } finally {
    await context.close();
  }
}

// Installs a card recorder: from the next click, the open question card's animations (CSS animations and
// transitions on it and inside it) are read in the third animation frame and again 1000ms after the click. Each is
// { name, state, end, on }, on being "block" for the correct option's list item and "check" for its check mark.
const armCard = (page) =>
  page.evaluate((card) => {
    const rec = { early: null, late: null, done: false };
    window.__card = rec;
    const read = () => {
      const d = document.querySelector(card);
      if (d === null) return null;
      return d.getAnimations({ subtree: true }).map((a) => {
        const el = a.effect ? a.effect.target : null;
        const ct = a.effect ? a.effect.getComputedTiming() : null;
        const on = el === null ? '?' : el.getAttribute('data-correct') === 'true' ? 'block' : el.tagName.toLowerCase() === 'polyline' ? 'check' : el.tagName.toLowerCase();
        return { name: a.animationName || a.transitionProperty || '', state: a.playState, end: ct && Number.isFinite(ct.endTime) ? ct.endTime : 'Infinity', on };
      });
    };
    document.addEventListener(
      'click',
      () => {
        const t0 = performance.now();
        let frames = 0;
        const tick = (now) => {
          frames += 1;
          const t = now - t0;
          if (frames === 3) rec.early = { t: Math.round(t), list: read() };
          if (t >= 1000) {
            rec.late = { t: Math.round(t), list: read() };
            rec.done = true;
          } else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { capture: true, once: true },
    );
  }, CARD);
const cardRecorded = async (page) => {
  await page.waitForFunction(() => window.__card && window.__card.done === true, null, { timeout: 10000 });
  return page.evaluate(() => window.__card);
};
const running = (read) => (read && read.list ? read.list.filter((a) => a.state === 'running') : []);

// C2: plays to the quiz card, turns motion on and records the right answer's tap on the card.
async function sheenMoment(ctx, preset, game) {
  const { page, context, errors, mm } = await openAt(ctx, preset, game);
  try {
    const i = mm.rightOption();
    await setMotion(page, true);
    await armCard(page);
    await page.locator('dialog[open] [role="group"] button').nth(i).click();
    mm.answer(i);
    return { card: await cardRecorded(page), errors, result: mm.state.question.result };
  } finally {
    await context.close();
  }
}

// No effect for a wrong answer or a Pass: plays to the same quiz card, turns motion on, then records the answer tap
// (on the board and on the card) and, 300ms later, the Continue.
async function noEffectMoment(ctx, preset, game, kind) {
  const { page, context, errors, mm } = await openAt(ctx, preset, game);
  try {
    const right = mm.rightOption();
    const shortcut = typeof mm.state.question.to === 'number';
    await setMotion(page, true);
    await arm(page);
    await armCard(page);
    if (kind === 'wrong') {
      const i = (right + 1) % 3;
      await page.locator('dialog[open] [role="group"] button').nth(i).click();
      mm.answer(i);
    } else {
      await page.locator(CARD).getByRole('button', { name: QUIZ_UI.pass }).click();
      mm.answer('pass');
    }
    // The card's early read is taken in the third frame after the answer tap, before the Continue.
    await page.waitForFunction(() => window.__card && window.__card.early !== null, null, { timeout: 5000 });
    const early = await page.evaluate(() => window.__card.early);
    await page.waitForTimeout(300);
    await continueButton(page).click();
    mm.cont();
    return { rec: await recorded(page), errors, shortcut, result: kind, cardEarly: early };
  } finally {
    await context.close();
  }
}

// The steps after the trap scenario's landing up to and including the draw that frees the trapped pilgrim (C4), or
// null when the game ends first.
export function escapeSteps(game) {
  const m = mirror({ code: game.code, numP: game.numP });
  for (const s of game.steps) (s.a === 'answer' ? m.answer(s.i) : m[s.a]());
  const who = m.state.cur;
  const trap = m.state.players[who].position;
  const steps = [];
  for (let n = 0; n < 600 && m.state.phase === 'play'; n++) {
    if (m.state.ts === 'draw') {
      const p = m.state.cur;
      const from = m.state.events.length;
      m.draw();
      steps.push({ a: 'draw' });
      if (p === who && m.state.events.slice(from).some((e) => e.type === 'freed')) return { steps, who, trap };
    } else if (m.state.ts === 'question') {
      m.cont();
      steps.push({ a: 'cont' });
    } else {
      m.pass();
      steps.push({ a: 'pass' });
    }
  }
  return null;
}

// C5 and C4 on one page: plays to the draw before the trap landing, records the landing with motion on; then plays on
// with reduced motion to the draw before the escape and records the escape with motion on.
async function trapMoments(ctx, preset, game, escape) {
  const { page, context, errors, mm } = await openAt(ctx, preset, game, game.steps.slice(0, -1));
  try {
    await setMotion(page, true);
    const who = mm.state.cur;
    await arm(page, { who });
    await page.locator('#draw-card').click();
    mm.draw();
    const landing = await recorded(page);
    const trap = mm.state.players[who].position;
    await setMotion(page, false);
    await page.locator(CARD).waitFor({ state: 'attached', timeout: 5000 });
    await playSteps(page, { steps: escape.steps.slice(0, -1) }, mm);
    await setMotion(page, true);
    await arm(page, { who });
    await page.locator('#draw-card').click();
    mm.draw();
    const freed = await recorded(page);
    return { landing, freed, errors, who, trap };
  } finally {
    await context.close();
  }
}

// C6: plays to the draw before the win, turns motion on and records the winning draw.
async function winMoment(ctx, preset, game) {
  const { page, context, errors, mm } = await openAt(ctx, preset, game, game.steps.slice(0, -1));
  try {
    const who = mm.state.cur;
    await setMotion(page, true);
    await arm(page, { who });
    await page.locator('#draw-card').click();
    mm.draw();
    return { rec: await recorded(page), errors, who, phase: mm.state.phase };
  } finally {
    await context.close();
  }
}

// When the token of a lone pilgrim is first drawn within 2px of its place on the space, or null.
const arrivedAt = (rec, space) => {
  const p = BOARD_POINTS[space];
  const s = rec.token.find((x) => Math.hypot(x.x - (p[0] - 6) * x.zoom, x.y - (p[1] - 12) * x.zoom) <= 2);
  return s === undefined ? null : s.t;
};

export default async function celebrations(ctx) {
  const games = { shortcut: findScenario('shortcut'), bonus: findScenario('quizBonus'), trap: findScenario('trap'), win: findScenario('shortGame') };
  for (const [k, g] of Object.entries(games)) ctx.check(`the scenario for the ${k} moment was found`, g !== null);
  if (Object.values(games).some((g) => g === null)) return;
  const escape = escapeSteps(games.trap);
  ctx.check('the trapped pilgrim of the trap scenario draws its escape color before the game ends', escape !== null);
  if (escape === null) return;
  const notes = { decks: Object.fromEntries(Object.entries(games).map(([k, g]) => [k, g.code])), recordMs: RECORD_MS, removalMs: {} };
  // The longest stay seen for each effect kind, over every moment and preset.
  const stays = notes.removalMs;
  const tally = (rec) => rec.effects.forEach((f) => (stays[f.kind] = Math.max(stays[f.kind] ?? 0, lifetime(f) ?? Infinity)));
  const kindsOf = (rec) => rec.effects.map((f) => f.kind);

  for (const preset of PRESETS) {
    const n = (notes[preset] = {});

    // C1, the shortcut ring.
    {
      const label = `${preset} shortcut`;
      const r = await shortcutMoment(ctx, preset, games.shortcut);
      const rings = r.rec.effects.filter((f) => f.kind === 'ring');
      const ring = rings[0];
      n.shortcut = { to: r.to, ...brief(r.rec) };
      tally(r.rec);
      ctx.check(`${label}: the effects layer is empty before the Continue`, r.rec.childrenBefore === 0, `${r.rec.childrenBefore} children`);
      ctx.check(`${label}: a gold ring appears within ${APPEAR_MS}ms of the Continue`, ring !== undefined && ring.first <= APPEAR_MS, ring ? `${ring.first}ms` : 'no ring');
      ctx.check(`${label}: exactly one ring and nothing else`, rings.length === 1 && r.rec.effects.length === 1, kindsOf(r.rec).join());
      ctx.check(`${label}: the ring sits within ${NEAR_PX}px of the destination space ${r.to}`, ring !== undefined && offFrom(ring, r.to) <= NEAR_PX, ring ? `${offFrom(ring, r.to).toFixed(2)}px` : 'no ring');
      common(ctx, label, r.rec, r.errors);
    }

    // C3, the bonus steps: a small ring on each stepped space and the "+n" floater.
    {
      const label = `${preset} bonus`;
      const r = await bonusMoment(ctx, preset, games.bonus);
      const small = r.rec.effects.filter((f) => f.kind === 'ring-small');
      const floaters = r.rec.effects.filter((f) => f.kind === 'floater');
      n.bonus = { steps: r.steps, to: r.to, ...brief(r.rec) };
      tally(r.rec);
      ctx.check(`${label}: the right answer gave a bonus`, typeof r.steps === 'number' && r.steps > 0, `${r.steps}`);
      ctx.check(`${label}: one small ring per bonus step`, small.length === r.steps, `${small.length} for ${r.steps} steps`);
      ctx.check(`${label}: one floater reading ${PLAY.floater(r.steps)}`, floaters.length === 1 && floaters[0].text === PLAY.floater(r.steps), JSON.stringify(floaters.map((f) => f.text)));
      ctx.check(`${label}: the last small ring sits on the bonus destination ${r.to}`, small.length > 0 && offFrom(small[small.length - 1], r.to) <= NEAR_PX, small.length ? `${offFrom(small[small.length - 1], r.to).toFixed(2)}px` : 'none');
      ctx.check(`${label}: the effects appear within ${APPEAR_MS}ms`, r.rec.effects.length > 0 && r.rec.effects.every((f) => f.first <= APPEAR_MS), JSON.stringify(r.rec.effects.map((f) => [f.kind, f.first])));
      common(ctx, label, r.rec, r.errors);
    }

    // C2, a right answer, on the card (phone): the sheen on the correct block and the check mark drawing itself.
    if (preset === 'phone') {
      const label = `${preset} right answer`;
      const r = await sheenMoment(ctx, preset, games.bonus);
      const on = (read, part) => running(read).filter((a) => a.on === part);
      const sheen = on(r.card.early, 'block');
      const check = on(r.card.early, 'check');
      n.right = { result: r.result, early: r.card.early, late: r.card.late };
      ctx.check(`${label}: the pick was right`, r.result === 'correct', r.result);
      ctx.check(`${label}: the correct block runs one finite sheen (ppp-sheen)`, sheen.length === 1 && sheen[0].name === 'ppp-sheen' && sheen[0].end !== 'Infinity', JSON.stringify(r.card.early));
      ctx.check(`${label}: its check mark runs one finite draw (ppp-check)`, check.length === 1 && check[0].name === 'ppp-check' && check[0].end !== 'Infinity', JSON.stringify(r.card.early));
      ctx.check(`${label}: both have ended within 1 second`, r.card.late !== null && r.card.late.list !== null && on(r.card.late, 'block').length === 0 && on(r.card.late, 'check').length === 0, JSON.stringify(r.card.late));
      ctx.check(`${label}: no page error`, r.errors.length === 0, r.errors.join(' | '));
    }

    // No effect for a wrong answer or a Pass (no penalty, no celebration).
    for (const kind of ['wrong', 'pass']) {
      const label = `${preset} ${kind === 'wrong' ? 'wrong answer' : 'Pass'}`;
      const r = await noEffectMoment(ctx, preset, games.bonus, kind);
      n[kind] = brief(r.rec);
      ctx.check(`${label}: the quiz card sits on no shortcut, so its Continue moves nobody`, r.shortcut === false);
      ctx.check(`${label}: the answer and the Continue add no child to the effects layer`, r.rec.childrenMax === 0 && r.rec.effects.length === 0, `${r.rec.childrenMax} children; ${kindsOf(r.rec).join()}`);
      n[kind].card = r.cardEarly;
      ctx.check(`${label}: the card has no running animation after the answer`, r.cardEarly !== null && r.cardEarly.list !== null && running(r.cardEarly).length === 0, JSON.stringify(r.cardEarly));
      ctx.check(`${label}: no page error`, r.errors.length === 0, r.errors.join(' | '));
    }

    // C5, a trap landing (gentle), then C4, the escape.
    {
      const r = await trapMoments(ctx, preset, games.trap, escape);
      const label = `${preset} trap`;
      const pulses = r.landing.effects.filter((f) => f.kind === 'pulse');
      n.trap = { at: r.trap, ...brief(r.landing), rootMoved: r.landing.rootMoved };
      tally(r.landing);
      ctx.check(`${label}: the landing shows one pulse and no other effect`, pulses.length === 1 && r.landing.effects.length === 1, kindsOf(r.landing).join());
      ctx.check(`${label}: the pulse sits on the trap space ${r.trap}`, pulses.length === 1 && offFrom(pulses[0], r.trap) <= NEAR_PX, pulses.length ? `${offFrom(pulses[0], r.trap).toFixed(2)}px` : 'none');
      ctx.check(`${label}: no effect is drawn in red`, r.landing.red.length === 0, r.landing.red.join(' | '));
      ctx.check(`${label}: the page does not move (the screen root's box is unchanged)`, r.landing.rootMoved === false);
      common(ctx, label, r.landing, []);

      const fl = `${preset} freed`;
      const bursts = r.freed.effects.filter((f) => f.kind === 'burst');
      const hop = r.freed.hops[String(r.who)];
      n.freed = { at: r.trap, ...brief(r.freed), hop };
      tally(r.freed);
      ctx.check(`${fl}: the escape shows one burst on the trap space ${r.trap}`, bursts.length === 1 && offFrom(bursts[0], r.trap) <= NEAR_PX, bursts.length ? `${offFrom(bursts[0], r.trap).toFixed(2)}px` : kindsOf(r.freed).join());
      ctx.check(`${fl}: the freed pilgrim's token hops (data-hop) and stops hopping`, hop !== undefined && hop.first !== null && hop.first <= APPEAR_MS && hop.gone !== null && hop.gone - hop.first <= GONE_MS, JSON.stringify(hop));
      ctx.check(`${fl}: no effect is drawn in red`, r.freed.red.length === 0, r.freed.red.join(' | '));
      common(ctx, fl, r.freed, r.errors);
    }

    // C6, Glorification.
    {
      const label = `${preset} win`;
      const r = await winMoment(ctx, preset, games.win);
      const last = BOARD_POINTS.length - 1;
      const rays = r.rec.effects.filter((f) => f.kind === 'rays');
      const rings = r.rec.effects.filter((f) => f.kind === 'ring');
      const arrived = arrivedAt(r.rec, last);
      const cam = r.rec.cams.length > 0 ? r.rec.cams[r.rec.cams.length - 1].cam : null;
      n.win = { arrivedMs: arrived, endMs: r.rec.endAt, cams: r.rec.cams, ...brief(r.rec) };
      tally(r.rec);
      ctx.check(`${label}: the draw ended the game`, r.phase === 'end', r.phase);
      ctx.check(`${label}: the token reaches space ${last}`, arrived !== null, JSON.stringify(r.rec.token.slice(-1)));
      ctx.check(`${label}: rays turn behind the castle`, rays.length === 1);
      ctx.check(`${label}: three rings at space ${last}`, rings.length === 3 && rings.every((f) => offFrom(f, last) <= NEAR_PX), JSON.stringify(rings.map((f) => offFrom(f, last).toFixed(2))));
      ctx.check(`${label}: the rings start about 300ms apart`, rings.length === 3 && [1, 2].every((k) => Math.abs(rings[k].first - rings[k - 1].first - 300) <= 60), JSON.stringify(rings.map((f) => f.first)));
      ctx.check(`${label}: the camera ends on space ${last}`, cam === last, `${cam}`);
      ctx.check(`${label}: the end block is absent 600ms after the token arrives`, arrived !== null && (r.rec.endAt === null || r.rec.endAt > arrived + 600), `arrived ${arrived}ms, end ${r.rec.endAt}ms`);
      ctx.check(`${label}: the end block is there by 2200ms after the token arrives`, arrived !== null && r.rec.endAt !== null && r.rec.endAt <= arrived + 2200, `arrived ${arrived}ms, end ${r.rec.endAt}ms`);
      common(ctx, label, r.rec, r.errors);
    }
  }

  ctx.check('every effect kind seen is removed within 3000ms', Object.values(stays).every((ms) => ms <= GONE_MS), JSON.stringify(stays));
  console.log(JSON.stringify({ celebrations: notes }));
}
