// Look group (plan 06-18, D-19): the board's light and depth, and the deck and drawn card as cards, with nothing
// about play, contrast or glide smoothness changed.
//
// Board, on the phone and at 1080p: nothing inside the camera layer has a filter; the lantern sits on the active
// token once a turn has passed and the glide has settled; the Glorification glow breathes with motion on and nothing
// animates past 200ms under reduced motion; and the camera group's frame-gap spike, run again here with the new
// layers, stays within its limit.
// Prints one extra JSON line, {"look": ...}, with the measured frame gaps.
import { startGame } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { install, settle, tap, activeSpace, findLongJump, recordGlide, THROTTLE, GAP_LIMIT_MS } from './camera.mjs';

const PRESETS = ['phone', 'projector'];
const STAGE = '[data-camera-target] > div';
// How far the lantern's center may sit from the active token's center, in CSS px.
const LANTERN_PX = 2;
// With reduced motion no animation may last longer than this (the camera group's limit).
const REDUCED_LIMIT_MS = 200;

// Every element in the stage, the stage included, whose computed filter is not none.
const filtered = (page) =>
  page.evaluate((sel) => {
    const stage = document.querySelector(sel);
    if (!stage) return null;
    return [stage, ...stage.querySelectorAll('*')]
      .filter((el) => getComputedStyle(el).filter !== 'none')
      .map((el) => `${el.tagName.toLowerCase()} ${getComputedStyle(el).filter}`);
  }, STAGE);

// The lantern's center and the active token's center, in CSS px, and whether either still moves.
const lanternAndToken = (page) =>
  page.evaluate(() => {
    const lamp = document.querySelector('[data-lantern]');
    const disc = document.querySelector('[data-token][data-active="true"] circle');
    if (!lamp || !disc) return null;
    const mid = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    };
    return { lamp: mid(lamp), token: mid(disc), moving: lamp.getAnimations().length, hidden: lamp.getAttribute('aria-hidden'), pointer: getComputedStyle(lamp).pointerEvents };
  });

// The breathing glow's animations: how many, and their state and iteration count.
const breath = (page) =>
  page.evaluate(() => {
    const els = [...document.querySelectorAll('[data-breathe]')];
    const anims = els.flatMap((el) => el.getAnimations());
    return {
      elements: els.length,
      animations: anims.map((a) => ({ name: a.animationName ?? '', state: a.playState, iterations: String(a.effect.getComputedTiming().iterations), duration: Number(a.effect.getComputedTiming().duration) })),
    };
  });

// The longest animation on the page by its end time, in ms.
const longestNow = (page) =>
  page.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => Number(a.effect ? a.effect.getComputedTiming().endTime : 0))));

async function board(ctx, preset, game) {
  // Motion on: the glide, the lantern and the breathing glow all run.
  {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: true });
    try {
      const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
      await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
      await install(page);
      await settle(page, activeSpace(m));

      const f = await filtered(page);
      ctx.check(`${preset}: no element in the board stage has a filter`, f !== null && f.length === 0, f === null ? 'no board stage' : f.join(' | '));

      const b = await breath(page);
      const a = b.animations;
      ctx.check(
        `${preset} motion on: the Glorification glow has one running, endless breathe animation of 6s`,
        b.elements === 1 && a.length === 1 && a[0].state === 'running' && a[0].iterations === 'Infinity' && a[0].name === 'ppp-breathe' && a[0].duration === 6000,
        JSON.stringify(b),
      );

      // Play until the turn has passed twice, checking the lantern each time the next pilgrim is up.
      let passes = 0;
      for (let n = 0; n < 30 && passes < 2 && m.state.phase === 'play'; n++) {
        const what = await tap(page, m);
        if (what !== 'pass') continue;
        passes += 1;
        await settle(page, activeSpace(m));
        await page.waitForFunction(() => {
          const lamp = document.querySelector('[data-lantern]');
          return lamp !== null && lamp.getAnimations().length === 0;
        }, null, { timeout: 4000 }).catch(() => {});
        const at = await lanternAndToken(page);
        const off = at === null ? null : Math.hypot(at.lamp.x - at.token.x, at.lamp.y - at.token.y);
        ctx.check(
          `${preset} after pass ${passes}: the lantern is centered on the active token (within ${LANTERN_PX}px)`,
          at !== null && at.moving === 0 && off <= LANTERN_PX,
          at === null ? 'no lantern or no active token' : `lantern ${at.lamp.x.toFixed(1)}, ${at.lamp.y.toFixed(1)}; token ${at.token.x.toFixed(1)}, ${at.token.y.toFixed(1)}; ${off.toFixed(2)}px apart; ${at.moving} animation(s) on the lantern`,
        );
        if (passes === 1) {
          ctx.check(`${preset}: the lantern is hidden from assistive technology and takes no pointer`, at !== null && at.hidden === 'true' && at.pointer === 'none', JSON.stringify(at));
        }
      }
      ctx.check(`${preset}: the turn passed twice`, passes === 2, `${passes} pass(es), phase ${m.state.phase}`);
      ctx.check(`${preset} motion on: no page error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // Reduced motion (the default context): the glow is still, and nothing animates past the limit.
  {
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
    try {
      const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
      await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
      await install(page);
      await settle(page, activeSpace(m));
      const atStart = await longestNow(page);
      await tap(page, m);
      await page.waitForTimeout(50);
      const afterDraw = await longestNow(page);
      ctx.check(
        `${preset} reduced motion: no animation on the page lasts longer than ${REDUCED_LIMIT_MS}ms`,
        atStart <= REDUCED_LIMIT_MS && afterDraw <= REDUCED_LIMIT_MS,
        `longest at the start ${atStart}ms, after a draw ${afterDraw}ms`,
      );
      const b = await breath(page);
      ctx.check(`${preset} reduced motion: the glow does not breathe`, b.elements === 1 && b.animations.every((a) => a.state !== 'running' || a.iterations !== 'Infinity'), JSON.stringify(b));
      ctx.check(`${preset} reduced motion: no page error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }
}

// The camera group's smoothness spike with the new layers: the largest frame gap once the stage moves, at 4x CPU
// throttle, judged from the first moving frame (option A).
async function frameGaps(ctx, jump) {
  const out = {};
  for (const preset of PRESETS) {
    const r = await recordGlide(ctx, preset, jump);
    out[preset] = { largestGapWhileMovingMs: r.largestGapWhileMovingMs, movingFromMs: r.movingFromMs, movingSpanMs: r.movingSpanMs, largestGapFromTapMs: r.largestGapMs, glideMs: r.glideMs, frames: r.frames };
    ctx.check(
      `${preset} look frame gap: with the lantern, road, gems and breathing glow, the largest gap once the stage moves at ${THROTTLE}x CPU throttle is at most ${GAP_LIMIT_MS}ms`,
      r.movingFromMs !== null && r.movingSpanMs >= r.glideMs && r.largestGapWhileMovingMs <= GAP_LIMIT_MS,
      `largest gap while moving ${r.largestGapWhileMovingMs}ms over ${r.movingSpanMs}ms from ${r.movingFromMs}ms after the draw; ${r.largestGapMs}ms from the tap (not judged); glide ${r.glideMs}ms; gaps ${r.gapsMs.join(',')}`,
    );
    ctx.check(`${preset} look frame gap: no page error`, r.errors.length === 0, r.errors.join(' | '));
  }
  return out;
}

export default async function look(ctx) {
  const game = findScenario('firstQuestion');
  ctx.check('a game that reaches a question was found', game !== null);
  if (game === null) return;
  for (const preset of PRESETS) await board(ctx, preset, game);

  const jump = findLongJump();
  ctx.check('a draw that moves a pilgrim far was found', jump !== null);
  if (jump === null) return;
  const gaps = await frameGaps(ctx, jump);
  console.log(JSON.stringify({ look: 'frame-gap', throttle: THROTTLE, limitMs: GAP_LIMIT_MS, seed: jump.code, from: jump.from, to: jump.to, ...gaps }));
}
