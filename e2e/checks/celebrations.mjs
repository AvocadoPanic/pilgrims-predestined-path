// Celebrations group (plan 06-25; D-19, UI-SPEC "Celebrations" C1 to C6; RESEARCH E13). Each moment is played up to
// its tap with reduced motion (fast), then motion is turned on and the tap is recorded: from the click, every
// animation frame notes each [data-effect] element in the board (its kind, when it is first there, where, whether it
// sits in the aria-hidden effects group and takes no pointer events) and when it leaves the page, for RECORD_MS.
//   shortcut: Continue on a shortcut card ends the ride with a gold ring at the destination (C1).
// Prints one extra JSON line, {"celebrations": ...}, with what each moment showed and how long each effect stayed.
import { startGame } from '../lib/harness.mjs';
import { mirror, findScenario } from '../seeds.mjs';
import { playSteps } from './motion.mjs';
import { BOARD_POINTS } from '../../src/layout/boardPoints.js';
import { QUESTION_UI, END } from '../../src/content/copy.js';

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

// C1: plays to the shortcut card with reduced motion, turns motion on and records the Continue that rides it.
async function shortcutMoment(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, motion: false });
  try {
    const mm = mirror({ code: game.code, numP: game.numP });
    await startGame(page, { pilgrims: game.numP });
    await playSteps(page, game, mm);
    const to = mm.state.question.to;
    await setMotion(page, true);
    await arm(page);
    await page.locator(CARD).getByRole('button', { name: QUESTION_UI.continue }).click();
    mm.cont();
    return { rec: await recorded(page), errors, to };
  } finally {
    await context.close();
  }
}

export default async function celebrations(ctx) {
  const games = { shortcut: findScenario('shortcut') };
  for (const [k, g] of Object.entries(games)) ctx.check(`the scenario for the ${k} moment was found`, g !== null);
  if (Object.values(games).some((g) => g === null)) return;
  const notes = { decks: Object.fromEntries(Object.entries(games).map(([k, g]) => [k, g.code])), recordMs: RECORD_MS };

  // C1, the shortcut ring, on a phone.
  {
    const preset = 'phone';
    const label = `${preset} shortcut`;
    const r = await shortcutMoment(ctx, preset, games.shortcut);
    const rings = r.rec.effects.filter((f) => f.kind === 'ring');
    const ring = rings[0];
    (notes[preset] ||= {}).shortcut = { to: r.to, ...brief(r.rec) };
    ctx.check(`${label}: the effects layer is empty before the Continue`, r.rec.childrenBefore === 0, `${r.rec.childrenBefore} children`);
    ctx.check(`${label}: a gold ring appears within ${APPEAR_MS}ms of the Continue`, ring !== undefined && ring.first <= APPEAR_MS, ring ? `${ring.first}ms` : 'no ring');
    ctx.check(`${label}: exactly one ring`, rings.length === 1, `${rings.length}`);
    ctx.check(`${label}: the ring sits within ${NEAR_PX}px of the destination space ${r.to}`, ring !== undefined && offFrom(ring, r.to) <= NEAR_PX, ring ? `${offFrom(ring, r.to).toFixed(2)}px` : 'no ring');
    common(ctx, label, r.rec, r.errors);
  }

  console.log(JSON.stringify({ celebrations: notes }));
}
