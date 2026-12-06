// Phone layout group (LAY-01, D-01, D-02): on a 390 by 844 phone with the emulated 47 and 34 safe-area insets the
// play screen is a strip of pilgrim chips, the board viewport and a fixed bottom bar; neither the page nor the root
// scrolls; a whole turn (draw, read, pass) is played with controls that are on screen when tapped; the bar and the
// board viewport keep their size through a turn, so a resize never cuts a camera glide short.
// The reducer runs beside the page (the mirror driver in e2e/seeds.mjs), so every check knows the turn message, the
// active chip and the label of the turn button the page must show.
import { startGame, dismissHandoff } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { PLAY, QUESTION_UI } from '../../src/content/copy.js';
import { viewModel } from '../../src/layout/viewModel.js';

const TURNS = 8;
const EDGE = 0.5;

// Two frames, so sizes read afterwards belong to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

const read = (page) =>
  page.evaluate(
    ({ pilgrims, passPrefix }) => {
      const root = document.querySelector('[data-screen]');
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      const strip = document.querySelector('[data-strip]');
      const bar = document.querySelector('[data-bar]');
      const view = document.querySelector('[data-camera-target]');
      const chips = document.querySelector(`ul[aria-label="${pilgrims}"]`);
      const message = bar ? bar.querySelector('p[aria-live="polite"]') : null;
      const pass = bar ? [...bar.querySelectorAll('button')].find((b) => b.textContent.startsWith(passPrefix)) || null : null;
      const items = chips ? [...chips.children] : [];
      return {
        screen: root ? root.getAttribute('data-screen') : null,
        layout: root ? root.getAttribute('data-layout') : null,
        root: root ? { scrollTop: root.scrollTop, scrollHeight: root.scrollHeight, clientHeight: root.clientHeight, scrollWidth: root.scrollWidth, clientWidth: root.clientWidth } : null,
        page: { scrollY: window.scrollY, scrollHeight: document.documentElement.scrollHeight, innerHeight: window.innerHeight, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth },
        strip: box(strip),
        stripPadTop: strip ? parseFloat(getComputedStyle(strip).paddingTop) : null,
        bar: box(bar),
        barPadBottom: bar ? parseFloat(getComputedStyle(bar).paddingBottom) : null,
        view: box(view),
        chips: items.map((li) => ({ label: li.getAttribute('aria-label'), current: li.getAttribute('aria-current'), top: li.getBoundingClientRect().top })),
        messageText: message ? message.textContent : null,
        deck: box(document.querySelector('#draw-card')),
        pass: box(pass),
        passText: pass ? pass.textContent : null,
      };
    },
    { pilgrims: PLAY.pilgrims, passPrefix: PLAY.passTo('') },
  );

// The box is fully inside the window.
const inView = (b, m) => b !== null && b.left >= -EDGE && b.top >= -EDGE && b.right <= m.page.innerWidth + EDGE && b.bottom <= m.page.innerHeight + EDGE;
const say = (b) => (b === null ? 'missing' : `left ${b.left.toFixed(1)} top ${b.top.toFixed(1)} right ${b.right.toFixed(1)} bottom ${b.bottom.toFixed(1)}`);

function checkNoScroll(ctx, label, m) {
  const r = m.root;
  ctx.check(
    `${label}: the root does not scroll`,
    r !== null && r.scrollTop === 0 && r.scrollHeight <= r.clientHeight && r.scrollWidth <= r.clientWidth,
    r === null ? 'no root' : `scrollTop ${r.scrollTop}, scrollHeight ${r.scrollHeight} against clientHeight ${r.clientHeight}, scrollWidth ${r.scrollWidth} against clientWidth ${r.clientWidth}`,
  );
  ctx.check(
    `${label}: the page does not scroll`,
    m.page.scrollY === 0 && m.page.scrollHeight <= m.page.innerHeight && m.page.scrollWidth <= m.page.innerWidth,
    `scrollY ${m.page.scrollY}, scrollHeight ${m.page.scrollHeight} against innerHeight ${m.page.innerHeight}, scrollWidth ${m.page.scrollWidth} against innerWidth ${m.page.innerWidth}`,
  );
}

// The page agrees with the mirror: the active chip, every chip's name and the turn message.
function checkMirror(ctx, label, m, mm) {
  const vm = viewModel(mm.state);
  const names = vm.players.map((p) => PLAY.chipName(p.name, p.position, p.trap));
  ctx.check(`${label}: one chip per pilgrim, named from PLAY.chipName`, JSON.stringify(m.chips.map((c) => c.label)) === JSON.stringify(names), `page ${JSON.stringify(m.chips.map((c) => c.label))}, want ${JSON.stringify(names)}`);
  const current = m.chips.map((c, i) => (c.current === 'true' ? i : -1)).filter((i) => i >= 0);
  ctx.check(`${label}: the active chip is ${vm.players[vm.cur].name}`, current.length === 1 && current[0] === vm.cur, `aria-current on chip(s) ${JSON.stringify(current)}`);
  ctx.check(`${label}: the turn message matches the reducer`, m.messageText === vm.msg, `page ${JSON.stringify(m.messageText)}, reducer ${JSON.stringify(vm.msg)}`);
}

// The board viewport, the strip and the bar fill the window from top to bottom with nothing between them.
function checkFill(ctx, label, m, leastViewPx) {
  ctx.check(`${label}: the play root is in the phone layout`, m.screen === 'play' && m.layout === 'phone', `data-screen ${m.screen}, data-layout ${m.layout}`);
  const stacked = m.strip !== null && m.view !== null && m.bar !== null && Math.abs(m.strip.top) <= EDGE && Math.abs(m.view.top - m.strip.bottom) <= EDGE && Math.abs(m.bar.top - m.view.bottom) <= EDGE;
  ctx.check(`${label}: strip, board viewport and bar are stacked from the top edge with no gap`, stacked, `strip ${say(m.strip)}; view ${say(m.view)}; bar ${say(m.bar)}`);
  ctx.check(`${label}: the bar's bottom edge is the window's bottom edge (${m.page.innerHeight}px)`, m.bar !== null && Math.abs(m.bar.bottom - m.page.innerHeight) <= EDGE, `bar ${say(m.bar)}`);
  ctx.check(`${label}: the board viewport is at least ${leastViewPx}px tall`, m.view !== null && m.view.height >= leastViewPx, `board viewport ${m.view ? m.view.height.toFixed(1) : 'missing'}px tall`);
  checkNoScroll(ctx, label, m);
}

// Taps the control in the box, after checking it is on screen and nothing has scrolled. Returns the box.
async function tapInView(ctx, page, label, locator) {
  await locator.waitFor({ state: 'visible', timeout: 5000 });
  const b = await locator.boundingBox();
  const m = await read(page);
  const box = b === null ? null : { left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height, width: b.width, height: b.height };
  ctx.check(`${label}: the control is inside the window when tapped`, inView(box, m), say(box));
  ctx.check(`${label}: the root has not scrolled when tapped`, m.root !== null && m.root.scrollTop === 0 && m.page.scrollY === 0, `root scrollTop ${m.root && m.root.scrollTop}, page scrollY ${m.page.scrollY}`);
  await locator.click();
  return box;
}

// Plays whole turns on the page and in the mirror: Draw, then the Pass-to button or Continue on a question card.
// Every control is checked on screen when tapped; the bar and the board viewport must keep their heights.
// Returns { turns, passes, continues, heights } where heights lists the board viewport heights seen.
async function playTurns(ctx, page, mm, label, turns, leastViewPx) {
  const out = { turns: 0, passes: 0, continues: 0, heights: [], barHeights: [] };
  const note = (m) => {
    if (m.view) out.heights.push(Math.round(m.view.height * 10) / 10);
    if (m.bar) out.barHeights.push(Math.round(m.bar.height * 10) / 10);
  };
  for (let n = 0; n < turns && mm.state.phase === 'play'; n++) {
    const tag = `${label} turn ${n + 1}`;
    await settle(page);
    let m = await read(page);
    note(m);
    await tapInView(ctx, page, `${tag} Draw`, page.locator('#draw-card'));
    mm.draw();
    await settle(page);
    m = await read(page);
    note(m);
    checkMirror(ctx, `${tag} after Draw`, m, mm);
    if (mm.state.phase !== 'play') break;
    if (mm.state.ts === 'question') {
      await tapInView(ctx, page, `${tag} Continue`, page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.continue }));
      await dismissHandoff(page);
      mm.cont();
      out.continues += 1;
    } else {
      const vm = viewModel(mm.state);
      ctx.check(`${tag}: the Pass-to label names the next pilgrim`, m.passText === PLAY.passTo(vm.next.name), `page ${JSON.stringify(m.passText)}`);
      ctx.check(`${tag}: the Pass-to button is at least 112px wide and 44px high`, m.pass !== null && m.pass.width >= 112 - EDGE && m.pass.height >= 44 - EDGE, m.pass === null ? 'missing' : `${m.pass.width.toFixed(1)} by ${m.pass.height.toFixed(1)}`);
      await tapInView(ctx, page, `${tag} Pass to`, page.getByRole('button', { name: PLAY.passTo(vm.next.name), exact: true }));
      await dismissHandoff(page);
      mm.pass();
      out.passes += 1;
    }
    await settle(page);
    m = await read(page);
    note(m);
    checkMirror(ctx, `${tag} after the turn passed`, m, mm);
    checkFill(ctx, `${tag} after the turn passed`, m, leastViewPx);
    out.turns += 1;
  }
  const same = (list) => list.length > 0 && list.every((h) => Math.abs(h - list[0]) <= EDGE);
  ctx.check(`${label}: the board viewport kept one height through ${out.turns} turns`, same(out.heights), `heights ${JSON.stringify([...new Set(out.heights)])}`);
  ctx.check(`${label}: the bottom bar kept one height through ${out.turns} turns`, same(out.barHeights), `heights ${JSON.stringify([...new Set(out.barHeights)])}`);
  return out;
}

// The 390 by 844 phone with the emulated safe areas: the layout after Start, the insets, then eight turns.
async function phone(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code });
  const label = 'phone';
  try {
    const mm = mirror({ code: game.code, numP: game.numP });
    await startGame(page, { pilgrims: game.numP });
    await settle(page);
    const m = await read(page);
    checkFill(ctx, `${label} after Start`, m, 120);
    checkMirror(ctx, `${label} after Start`, m, mm);
    ctx.check(`${label}: the strip's top padding is the 47px top inset`, m.stripPadTop === 47, `padding-top ${m.stripPadTop}px`);
    ctx.check(`${label}: the bar's bottom padding is at least the 34px bottom inset`, m.barPadBottom !== null && m.barPadBottom >= 34, `padding-bottom ${m.barPadBottom}px`);
    ctx.check(`${label}: the deck is fully inside the window`, inView(m.deck, m), say(m.deck));
    const r = await playTurns(ctx, page, mm, label, TURNS, 120);
    ctx.check(`${label}: ${TURNS} whole turns were played`, r.turns === TURNS, `${r.turns} turn(s), ${r.passes} pass(es), ${r.continues} Continue(s)`);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note(`${label}: board viewport ${r.heights[0]}px tall, bar ${r.barHeights[0]}px`);
  } finally {
    await context.close();
  }
}

export default async function phoneGroup(ctx) {
  const notes = [];
  const c = { ...ctx, note: (s) => notes.push(s) };
  const first = findScenario('firstQuestion');
  ctx.check('the first-question scenario was found', first !== null);
  if (first !== null) await phone(c, first);
  if (process.env.PHONE_NOTES) console.log(JSON.stringify({ notes }));
}
