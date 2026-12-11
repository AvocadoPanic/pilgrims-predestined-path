// Look group (plan 06-18, D-19): the board's light and depth, and the deck and drawn card as cards, with nothing
// about play, contrast or glide smoothness changed.
//
// Board, on the phone and at 1080p: nothing inside the camera layer has a filter; the lantern sits on the active
// token once a turn has passed and the glide has settled; the Glorification glow breathes with motion on and nothing
// animates past 200ms under reduced motion; and the camera group's frame-gap spike, run again here with the new
// layers, stays within its limit.
// Cards, on the same two presets: the deck and the drawn card are each at least 96 layout units high, the action
// row (phone) or action area (wide) keeps its height from the deck to a drawn card with Pass to, the waiting deck
// glows gold, and once a card is drawn the Pass to button is the only gold-filled control.
// Graphics (plan 06.1-22, D-01, D-13): every page this group opens is pinned to Classic, because the checks read the SVG board
// (the camera layer's filters, the lantern on the token, the Glorification glow) and the Phase 6 camera, and a 3D canvas has none
// of them. The one exception is the blur-gate case (plan 06.1-12): it opens High, Low and Classic pages on purpose, since the
// glass blur rule exists only at High on wide, so its pages keep their own explicit graphics values.
// Prints one extra JSON line, {"look": ...}, with the measured frame gaps; LOOK_NOTES=1 also prints the card sizes.
import { startGame, unitPx } from '../lib/harness.mjs';
import { PLAY } from '../../src/content/copy.js';
import { ACCENT, GLOW_GOLD } from '../../src/ui/tokens.js';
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
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: true, graphics: 'classic' });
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
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'classic' });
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

// The palette gold as the browser reports it: ACCENT is the middle stop of the gold fill, and the deck's glow is the
// rgba() inside GLOW_GOLD with a space after each comma.
const GOLD_RGB = `rgb(${[1, 3, 5].map((i) => parseInt(ACCENT.slice(i, i + 2), 16)).join(', ')})`;
const GLOW_RGBA = GLOW_GOLD.match(/rgba\([^)]*\)/)[0].replace(/,\s*/g, ', ');

// The deck, or the drawn card, and the action row or area that holds it (tagged data-look-area on the first read).
const readCards = (page) =>
  page.evaluate((GOLD) => {
    const face = document.querySelector('#draw-card') || document.querySelector('[data-drawn]');
    if (!face) return null;
    let area = document.querySelector('[data-look-area]');
    if (!area) {
      area = face.closest('[data-action-row]') || face.parentElement;
      area.setAttribute('data-look-area', '');
    }
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('dialog:not([open])');
    };
    const gold = [...document.querySelectorAll('button, a[href], [role="button"], [role="switch"]')]
      .filter((el) => visible(el))
      .filter((el) => {
        const cs = getComputedStyle(el);
        return cs.backgroundImage.includes(GOLD) || cs.backgroundColor === GOLD;
      })
      .map((el) => el.innerText.trim());
    return {
      deck: face.id === 'draw-card',
      faceH: face.getBoundingClientRect().height,
      areaH: area.getBoundingClientRect().height,
      areaIsRow: area.hasAttribute('data-action-row'),
      shadow: getComputedStyle(face).boxShadow,
      gold,
    };
  }, GOLD_RGB);

async function cards(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'classic' });
  try {
    const m = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await install(page);
    await settle(page, activeSpace(m));
    const unit = await unitPx(page, 'u');
    const least = 96 * unit - 0.5;

    const deck = await readCards(page);
    ctx.check(`${preset}: the deck is at least 96 layout units high`, deck !== null && deck.deck && deck.faceH >= least, deck === null ? 'no deck' : `deck ${deck.faceH.toFixed(1)}px, 96u is ${(96 * unit).toFixed(1)}px`);
    ctx.check(`${preset}: the waiting deck glows gold`, deck !== null && deck.shadow.includes(GLOW_RGBA), deck === null ? 'no deck' : deck.shadow);

    // Draw, and Continue past a question card, until a drawn card waits beside Pass to.
    for (let n = 0; n < 4 && m.state.phase === 'play' && m.state.ts !== 'next'; n++) await tap(page, m);
    await page.waitForSelector('[data-drawn]', { timeout: 5000 }).catch(() => {});
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    const face = await readCards(page);
    const ok = face !== null && !face.deck;
    ctx.check(`${preset}: the drawn card is at least 96 layout units high`, ok && face.faceH >= least, ok ? `card ${face.faceH.toFixed(1)}px, 96u is ${(96 * unit).toFixed(1)}px` : 'no drawn card');
    // The face's text can run past the 96u minimum (a long flavor line in a narrow card); only then may a wide action
    // area grow. The phone row is reserved at its tallest state and never changes.
    const wrapped = ok && !face.areaIsRow && face.faceH > 96 * unit + 2;
    ctx.check(
      `${preset}: the action ${deck !== null && deck.areaIsRow ? 'row' : 'area'} keeps its height from the deck to a drawn card with Pass to (within 2px, unless the card's text wrapped)`,
      ok && deck !== null && (Math.abs(face.areaH - deck.areaH) <= 2 || wrapped),
      ok && deck !== null ? `deck ${deck.areaH.toFixed(1)}px, drawn card ${face.areaH.toFixed(1)}px, card ${face.faceH.toFixed(1)}px${wrapped ? ' (text wrapped past 96u)' : ''}` : 'not measured',
    );
    if (process.env.LOOK_NOTES) console.log(JSON.stringify({ look: 'cards', preset, unitPx: unit, deck, face }));
    const passPrefix = PLAY.passTo('').trim();
    ctx.check(
      `${preset}: once a card is drawn, Pass to is the only gold-filled control`,
      ok && face.gold.length === 1 && face.gold[0].startsWith(passPrefix),
      ok ? JSON.stringify(face.gold) : 'no drawn card',
    );
    ctx.check(`${preset} cards: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// This case opens High and Low pages on purpose (the blur rule exists only at High on wide), so it is exempt from any Classic pin of this group.
// Plan 06.1-12, D-03 and GFX-05: the glass of the play screen blurs what is behind it only when the root is data-tier high and
// data-layout wide. The surfaces read are the Sound and Settings buttons on the projector (the side panel lost its blur in plan
// 06.1-21, so it is read too, as a surface that never blurs) and the bottom bar and strip on the phone.
const BLUR_CASES = [
  { preset: 'projector', graphics: 'high', blur: true },
  { preset: 'phone', graphics: 'high', blur: false },
  { preset: 'projector', graphics: 'low', blur: false },
  { preset: 'projector', graphics: 'classic', blur: false },
];

async function blurGate(ctx, game) {
  for (const { preset, graphics, blur } of BLUR_CASES) {
    const label = `${preset} with Graphics ${graphics}`;
    const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics });
    try {
      await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
      await page.waitForSelector('[data-glass]', { state: 'attached', timeout: 5000 });
      // The tier is the one this session draws; wait for the lazy road to be chosen before reading, then read together.
      await page.waitForFunction((want) => document.querySelector('[data-screen]')?.getAttribute('data-tier') === want, graphics, { timeout: 8000 }).catch(() => {});
      const read = await page.evaluate((phone) => {
        const root = document.querySelector('[data-screen]');
        const surfaces = phone ? ['[data-bar]', '[data-strip]'] : ['aside', '#sound-button', '#settings-button'];
        const filters = surfaces.map((sel) => {
          const el = document.querySelector(sel);
          return el === null ? null : { sel, glass: el.hasAttribute('data-glass'), filter: getComputedStyle(el).backdropFilter || getComputedStyle(el).webkitBackdropFilter || 'none' };
        });
        return { tier: root.getAttribute('data-tier'), layout: root.getAttribute('data-layout'), filters };
      }, preset === 'phone');
      ctx.check(`${label}: the root says data-tier ${graphics}`, read.tier === graphics, JSON.stringify(read));
      ctx.check(`${label}: every glass surface carries data-glass`, read.filters.every((f) => f !== null && f.glass), JSON.stringify(read.filters));
      for (const f of read.filters.filter((x) => x !== null)) {
        // Plan 06.1-21 took the blur off the side panel (it cost 2.5 to 4 ms a frame at 1080p behind a moving canvas), so the
        // aside never blurs; on a wide layout at High the Sound and Settings buttons are the glass that still does.
        const here = blur && f.sel !== 'aside';
        ctx.check(
          here ? `${label}: the ${f.sel} blurs what is behind it` : `${label}: the ${f.sel} has no backdrop filter`,
          here ? f.filter.includes('blur') : f.filter === 'none',
          `backdrop-filter ${f.filter}, tier ${read.tier}, layout ${read.layout}`,
        );
      }
      ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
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
  for (const preset of PRESETS) await cards(ctx, preset, game);
  await blurGate(ctx, game);

  const jump = findLongJump();
  ctx.check('a draw that moves a pilgrim far was found', jump !== null);
  if (jump === null) return;
  const gaps = await frameGaps(ctx, jump);
  console.log(JSON.stringify({ look: 'frame-gap', throttle: THROTTLE, limitMs: GAP_LIMIT_MS, seed: jump.code, from: jump.from, to: jump.to, ...gaps }));
}
