// Phone layout group (LAY-01, D-01, D-02): on a 390 by 844 phone with the emulated 47 and 34 safe-area insets the
// play screen is a strip of pilgrim chips, the board viewport and a fixed bottom bar; neither the page nor the root
// scrolls; a whole turn (draw, read, pass) is played with controls that are on screen when tapped; the bar and the
// board viewport keep their size through a turn, so a resize never cuts a camera glide short.
// The same holds on a 320 by 568 phone with four pilgrims and on a 768 by 1024 tablet held upright (a big phone,
// one unit 1.46px); a phone on its side (844 by 390) is the wide layout at compact density with the chips, the
// Journal row and the turn in its panel; on the end screen the end block sits in the bar, which stays under 60% of
// the window and scrolls inside; and when the window shrinks from 844 to 750 high (the stand-in for a moving
// browser toolbar) the bar still touches the bottom edge and the board view re-centers. The resize case reads the SVG
// token on Classic and the 3D board's DOM marker on High and Low (the wrapper's data-tier says which): the 3D follow shot
// looks 3 wu ahead of the pilgrim (D-09), so the UI-SPEC places the active marker within the middle 40 percent across and
// between 35 and 75 percent down, where Classic's 10 percent rule describes the Phase 6 SVG camera (D-13).
// The Journal row in the bar shows the newest journal line and opens the Journal sheet: the standings and the whole
// journal, scrolled to the newest line, closed by its button, Escape or a tap on the dimmed area, with focus back on
// the Journal row each time.
// The reducer runs beside the page (the mirror driver in e2e/seeds.mjs), so every check knows the turn message, the
// active chip, the newest journal line and the label of the turn button the page must show.
import { startGame, dismissHandoff, draw, passTurn, continueCard, unitPx } from '../lib/harness.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { findScenario, mirror } from '../seeds.mjs';
import { PLAY, END, QUESTION_UI } from '../../src/content/copy.js';
import { viewModel } from '../../src/layout/viewModel.js';
import { restingLayer, markerShare, framed, settledView } from './cinematic.mjs';

const TURNS = 8;
// Journal lines before the sheet is opened: more than the sheet shows at once on a phone.
const JOURNAL_LINES = 60;
// Four pilgrims, a plain landing on the first draw.
const FOUR = { code: encodeSeed(7), numP: 4 };
const TABLET_UNIT = 1.46;
// How far from the middle of the board viewport the active token may sit, as a share of the view, on each axis.
const CENTER_SHARE = 0.1;
const EDGE = 0.5;

// Two frames, so sizes read afterwards belong to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

const read = (page) =>
  page.evaluate(
    ({ pilgrims, passPrefix, playAgain }) => {
      const root = document.querySelector('[data-screen]');
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      const strip = document.querySelector('[data-strip]');
      const bar = document.querySelector('[data-bar]');
      const panel = root ? root.querySelector('aside') : null;
      const holder = bar || panel;
      const view = document.querySelector('[data-camera-target]');
      const chips = document.querySelector(`ul[aria-label="${pilgrims}"]`);
      const message = holder ? holder.querySelector('p[aria-live="polite"]') : null;
      const buttons = holder ? [...holder.querySelectorAll('button')] : [];
      const pass = buttons.find((b) => b.textContent.startsWith(passPrefix)) || null;
      const again = buttons.find((b) => b.textContent === playAgain) || null;
      const disc = view ? view.querySelector('[data-token][data-active="true"] circle') : null;
      const stage = view ? view.firstElementChild : null;
      const items = chips ? [...chips.children] : [];
      const row = document.querySelector('#journal-row');
      return {
        screen: root ? root.getAttribute('data-screen') : null,
        layout: root ? root.getAttribute('data-layout') : null,
        density: root ? root.getAttribute('data-density') : null,
        root: root ? { scrollTop: root.scrollTop, scrollHeight: root.scrollHeight, clientHeight: root.clientHeight, scrollWidth: root.scrollWidth, clientWidth: root.clientWidth } : null,
        page: { scrollY: window.scrollY, scrollHeight: document.documentElement.scrollHeight, innerHeight: window.innerHeight, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth },
        strip: box(strip),
        stripPadTop: strip ? parseFloat(getComputedStyle(strip).paddingTop) : null,
        bar: box(bar),
        barScroll: bar ? { top: bar.scrollTop, height: bar.scrollHeight, client: bar.clientHeight } : null,
        panel: box(panel),
        panelScrollTop: panel ? panel.scrollTop : null,
        again: box(again),
        token: box(disc),
        stage: box(stage),
        barPadBottom: bar ? parseFloat(getComputedStyle(bar).paddingBottom) : null,
        view: box(view),
        chips: items.map((li) => ({ label: li.getAttribute('aria-label'), current: li.getAttribute('aria-current'), top: li.getBoundingClientRect().top })),
        messageText: message ? message.textContent : null,
        deck: box(document.querySelector('#draw-card')),
        pass: box(pass),
        passText: pass ? pass.textContent : null,
        journalRow: box(row),
        journalRowText: row ? row.textContent : null,
      };
    },
    { pilgrims: PLAY.pilgrims, passPrefix: PLAY.passTo(''), playAgain: END.playAgain },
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
  const latest = vm.log[vm.log.length - 1];
  const want = latest ? `${PLAY.journal} ${latest.text}` : PLAY.journal;
  ctx.check(`${label}: the Journal row shows the newest journal line`, m.journalRowText === want, `page ${JSON.stringify(m.journalRowText)}, want ${JSON.stringify(want)}`);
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

// The open Journal sheet as the page shows it.
const readSheet = (page) =>
  page.evaluate(() => {
    const d = document.querySelector('dialog[data-sheet="journal"]');
    if (!d) return null;
    const frame = d.querySelector('[data-frame]');
    const lines = d.querySelector('[data-journal-lines]');
    const rows = [...d.querySelectorAll('ul > li')].map((li) => li.textContent);
    const active = document.activeElement;
    const f = frame ? frame.getBoundingClientRect() : null;
    return {
      open: d.open,
      variant: d.getAttribute('data-variant'),
      frame: f ? { left: f.left, right: f.right, top: f.top, bottom: f.bottom, width: f.width, height: f.height } : null,
      rows,
      lines: lines ? [...lines.children].map((l) => l.textContent) : [],
      scroll: lines ? { top: lines.scrollTop, height: lines.scrollHeight, client: lines.clientHeight } : null,
      focusText: active && d.contains(active) ? active.textContent : null,
      innerHeight: window.innerHeight,
      innerWidth: window.innerWidth,
    };
  });
const sheetGone = (page) => page.waitForSelector('dialog[data-sheet="journal"]', { state: 'detached', timeout: 5000 }).then(() => true, () => false);
const focusOnRow = (page) =>
  page.waitForFunction(() => document.activeElement && document.activeElement.id === 'journal-row', null, { timeout: 2000 }).then(() => true, () => false);

async function openSheet(page) {
  await page.locator('#journal-row').click();
  await page.waitForSelector('dialog[data-sheet="journal"][open]', { timeout: 5000 });
  await settle(page);
  return readSheet(page);
}

// Opens the Journal sheet from the Journal row and checks what it holds; then closes it each of the three ways.
// variant is 'bottom' on a phone and 'center' in a short wide window.
async function journalSheet(ctx, page, mm, label, variant, { mustScroll = false } = {}) {
  const vm = viewModel(mm.state);
  const s = await openSheet(page);
  ctx.check(`${label}: a tap on the Journal row opens the Journal sheet`, s !== null && s.open === true, JSON.stringify(s && s.open));
  if (s === null) return;
  ctx.check(`${label}: the sheet is a ${variant} sheet`, s.variant === variant, `data-variant ${s.variant}`);
  ctx.check(`${label}: focus is on the sheet's close button`, s.focusText === PLAY.closeSheet, `focus on ${JSON.stringify(s.focusText)}`);
  const named = vm.players.every((p, i) => s.rows[i] !== undefined && s.rows[i].includes(p.name) && s.rows[i].includes(`#${p.position}`) && s.rows[i].includes(p.trap ? PLAY.trapped(p.trap) : p.name) && (p.trap || !s.rows[i].includes(PLAY.trapped(''))));
  ctx.check(`${label}: the sheet lists every pilgrim with name, position and any trapped line`, s.rows.length === vm.players.length && named, JSON.stringify(s.rows));
  const sc = s.scroll;
  ctx.check(
    `${label}: the sheet's journal holds the reducer's lines and is scrolled to the newest`,
    sc !== null && s.lines.length === vm.log.length && s.lines[s.lines.length - 1] === vm.log[vm.log.length - 1].text && sc.top + sc.client >= sc.height - 1,
    sc === null ? 'no journal region' : `${s.lines.length} line(s); scrollTop ${sc.top} + clientHeight ${sc.client} against scrollHeight ${sc.height}`,
  );
  if (mustScroll) ctx.check(`${label}: the journal is longer than its region, so it scrolls inside the sheet`, sc !== null && sc.height > sc.client && sc.top > 0, sc === null ? 'no journal region' : `scrollHeight ${sc.height}, clientHeight ${sc.client}, scrollTop ${sc.top}`);
  if (variant === 'bottom') {
    ctx.check(`${label}: the sheet's top edge is at or below 15% of the window height`, s.frame !== null && s.frame.top >= 0.15 * s.innerHeight - EDGE && Math.abs(s.frame.bottom - s.innerHeight) <= EDGE, `frame ${say(s.frame)}, window ${s.innerHeight}px high`);
  } else {
    const want = Math.min(480, s.innerWidth - 64);
    ctx.check(`${label}: the centered sheet is ${want}px wide and in the middle of the window`, s.frame !== null && Math.abs(s.frame.width - want) <= 1 && Math.abs(s.frame.left + s.frame.right - s.innerWidth) <= 2, `frame ${say(s.frame)}`);
  }
  const ways = [
    ['its close button', () => page.locator('dialog[data-sheet="journal"]').getByRole('button', { name: PLAY.closeSheet, exact: true }).click()],
    ['Escape', () => page.keyboard.press('Escape')],
    // Near the top left corner: the sheet's own Sound button (plan 06-26) sits on the dimmed area at the top right.
    ['a tap on the dimmed area', () => page.mouse.click(8, 8)],
  ];
  for (const [how, act] of ways) {
    const open = await readSheet(page);
    if (open === null) await openSheet(page);
    await act();
    const gone = await sheetGone(page);
    ctx.check(`${label}: ${how} closes the sheet`, gone, gone ? '' : 'the sheet is still in the page');
    const back = await focusOnRow(page);
    ctx.check(`${label}: after ${how} focus is back on the Journal row`, back, back ? '' : await page.evaluate(() => (document.activeElement ? document.activeElement.outerHTML.slice(0, 80) : 'none')));
  }
}

// Plays taps on the page and in the mirror until the reducer's journal has at least want lines or the game ends.
async function playUntilLines(page, mm, want) {
  while (mm.state.phase === 'play' && viewModel(mm.state).log.length < want) {
    if (mm.state.ts === 'draw') {
      await draw(page);
      mm.draw();
    } else if (mm.state.ts === 'question') {
      await continueCard(page);
      mm.cont();
    } else {
      await passTurn(page);
      mm.pass();
    }
  }
  await settle(page);
}

// The trap scenario: after Continue, the Journal sheet shows the trapped pilgrim's trapped line.
async function trappedSheet(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code });
  const label = 'phone trap';
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    for (const step of game.steps) {
      if (step.a === 'draw') {
        await draw(page);
        mm.draw();
      } else if (step.a === 'pass') {
        await passTurn(page);
        mm.pass();
      } else if (step.a === 'cont') {
        await continueCard(page);
        mm.cont();
      } else throw new Error(`the phone group cannot play step ${JSON.stringify(step)}`);
    }
    const who = mm.state.cur;
    const color = mm.state.stuck[who];
    if (mm.state.ts === 'question') {
      await continueCard(page);
      mm.cont();
    }
    await settle(page);
    ctx.check(`${label}: a pilgrim is trapped in the mirror`, typeof mm.state.stuck[who] === 'string', JSON.stringify(mm.state.stuck));
    const m = await read(page);
    const chip = m.chips[who];
    ctx.check(`${label}: the trapped pilgrim's chip is named with the trap`, chip !== undefined && chip.label === PLAY.chipName(viewModel(mm.state).players[who].name, mm.state.players[who].position, color), JSON.stringify(chip));
    await journalSheet(ctx, page, mm, label, 'bottom');
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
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
    // Enough lines that the sheet's journal must scroll, then the Journal sheet.
    await playUntilLines(page, mm, JOURNAL_LINES);
    await journalSheet(ctx, page, mm, `${label} Journal sheet`, 'bottom', { mustScroll: true });
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note(`${label}: board viewport ${r.heights[0]}px tall, bar ${r.barHeights[0]}px`);
  } finally {
    await context.close();
  }
}

// One axis: the token is near the middle of the view, or the stage is at a board edge on the token's side (the
// view could follow it no further), or the stage is smaller than the view and centered.
function axisOk(tokenAt, view, stageAt, stageSize) {
  const off = tokenAt - view / 2;
  if (Math.abs(off) <= CENTER_SHARE * view) return true;
  if (stageSize <= view) return Math.abs(stageAt - (view - stageSize) / 2) <= 1;
  if (Math.abs(stageAt) <= 1) return off < 0 && tokenAt >= 0;
  if (Math.abs(stageAt - (view - stageSize)) <= 1) return off > 0 && tokenAt <= view;
  return false;
}
const tokenCentered = (m) => {
  if (m.view === null || m.token === null || m.stage === null) return false;
  const tx = (m.token.left + m.token.right) / 2 - m.view.left;
  const ty = (m.token.top + m.token.bottom) / 2 - m.view.top;
  return axisOk(tx, m.view.width, m.stage.left - m.view.left, m.stage.width) && axisOk(ty, m.view.height, m.stage.top - m.view.top, m.stage.height);
};
const sayToken = (m) => (m.token === null || m.view === null ? 'no token or view' : `token at ${((m.token.left + m.token.right) / 2 - m.view.left).toFixed(1)}, ${((m.token.top + m.token.bottom) / 2 - m.view.top).toFixed(1)} in a view ${m.view.width.toFixed(1)} by ${m.view.height.toFixed(1)}`);

// The 390 by 844 phone resized to 390 by 750 mid-game, the stand-in for a phone toolbar moving.
async function resize(ctx, game) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code });
  const label = 'phone resize';
  try {
    const mm = mirror({ code: game.code, numP: game.numP });
    await startGame(page, { pilgrims: game.numP });
    await draw(page);
    mm.draw();
    if (mm.state.ts === 'question') {
      await continueCard(page);
      mm.cont();
    } else {
      await passTurn(page);
      mm.pass();
    }
    await settle(page);
    const tier = await page.evaluate(() => {
      const el = document.querySelector('[data-camera-target]');
      return el ? el.getAttribute('data-tier') : null;
    });
    const solid = tier === 'high' || tier === 'low';
    const at = mm.state.players[mm.state.cur].position;
    const before = await read(page);
    if (solid) {
      const L = await restingLayer(page, at);
      const s = markerShare(L);
      ctx.check(`${label}: before the resize the active marker is framed (central 40 percent across, 35 to 75 percent down)`, framed(s), JSON.stringify({ s, board: L && L.board }));
    } else {
      ctx.check(`${label}: before the resize the token is centered`, tokenCentered(before), sayToken(before));
    }
    await page.setViewportSize({ width: 390, height: 750 });
    await page.waitForFunction(() => window.innerHeight === 750, null, { timeout: 4000 });
    await settle(page);
    await settle(page);
    const m = await read(page);
    ctx.check(`${label}: the window is 750px high`, m.page.innerHeight === 750, `innerHeight ${m.page.innerHeight}`);
    checkFill(ctx, `${label} at 390x750`, m, 120);
    ctx.check(`${label}: the board viewport shrank by the 94px the window lost`, before.view !== null && m.view !== null && Math.abs(before.view.height - m.view.height - 94) <= 1, `before ${before.view && before.view.height}, after ${m.view && m.view.height}`);
    if (solid) {
      const v = await settledView(page, 4000);
      ctx.check(`${label}: after the resize the view is on the active space (data-view-focus equals data-camera-target)`, v !== null && v.focus !== null && v.focus === v.target && v.target === at, JSON.stringify({ focus: v && v.focus, target: v && v.target, want: at }));
      const L = await restingLayer(page, at);
      const s = markerShare(L);
      ctx.check(`${label}: the active marker is framed again`, framed(s), JSON.stringify({ s, board: L && L.board }));
    } else {
      ctx.check(`${label}: the active token is centered again`, tokenCentered(m), sayToken(m));
    }
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// A smaller or larger phone-layout window with four pilgrims: the chips fit in one or two rows, the board viewport
// takes what the strip and the bar leave, and whole turns are played with every control on screen.
async function otherPhone(ctx, preset, { unit = null } = {}) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: FOUR.code });
  const label = preset;
  try {
    const mm = mirror({ code: FOUR.code, numP: FOUR.numP });
    await startGame(page, { pilgrims: FOUR.numP });
    await settle(page);
    const m = await read(page);
    checkFill(ctx, `${label} after Start`, m, 120);
    checkMirror(ctx, `${label} after Start`, m, mm);
    const rows = new Set(m.chips.map((c) => Math.round(c.top))).size;
    ctx.check(`${label}: the four chips fit in one or two rows`, m.chips.length === 4 && rows >= 1 && rows <= 2, `${m.chips.length} chip(s) in ${rows} row(s)`);
    const sum = m.strip && m.view && m.bar ? m.strip.height + m.view.height + m.bar.height : null;
    ctx.check(`${label}: strip, board viewport and bar add up to the window height, so the board takes what the strip leaves`, sum !== null && Math.abs(sum - m.page.innerHeight) <= 1, `strip ${m.strip && m.strip.height}, view ${m.view && m.view.height}, bar ${m.bar && m.bar.height}, window ${m.page.innerHeight}`);
    if (unit !== null) {
      const px = await unitPx(page, 'u');
      ctx.check(`${label}: one unit is ${unit}px`, Math.abs(px - unit) <= 0.01, `--u is ${px}px`);
    }
    const r = await playTurns(ctx, page, mm, label, 3, 120);
    ctx.check(`${label}: three whole turns were played`, r.turns === 3, `${r.turns} turn(s), ${r.passes} pass(es), ${r.continues} Continue(s)`);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note(`${label}: board viewport ${r.heights[0]}px tall, bar ${r.barHeights[0]}px, strip ${m.strip && m.strip.height}px`);
  } finally {
    await context.close();
  }
}

// A phone on its side (844 by 390): the wide layout at compact density. The deck and the Pass-to button are on
// screen in the panel, and the Journal row opens a centered Journal sheet.
async function phoneWide(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phoneWide', { seed: FOUR.code });
  const label = 'phoneWide';
  try {
    const mm = mirror({ code: FOUR.code, numP: FOUR.numP });
    await startGame(page, { pilgrims: FOUR.numP });
    await settle(page);
    let m = await read(page);
    ctx.check(`${label}: the play root is wide at compact density`, m.screen === 'play' && m.layout === 'wide' && m.density === 'compact', `data-layout ${m.layout}, data-density ${m.density}`);
    checkNoScroll(ctx, `${label} after Start`, m);
    checkMirror(ctx, `${label} after Start`, m, mm);
    ctx.check(`${label}: the panel is to the right of the board viewport`, m.panel !== null && m.view !== null && m.panel.left >= m.view.right - 1, `view ${say(m.view)}, panel ${say(m.panel)}`);
    ctx.check(`${label}: the deck is inside the window with the panel unscrolled`, inView(m.deck, m) && m.panelScrollTop === 0, `${say(m.deck)}, panel scrollTop ${m.panelScrollTop}`);
    await draw(page);
    mm.draw();
    while (mm.state.phase === 'play' && mm.state.ts === 'question') {
      await continueCard(page);
      mm.cont();
      await draw(page);
      mm.draw();
    }
    await settle(page);
    m = await read(page);
    checkMirror(ctx, `${label} after Draw`, m, mm);
    if (mm.state.ts === 'next') {
      ctx.check(`${label}: the Pass-to button is inside the window with the panel unscrolled`, inView(m.pass, m) && m.panelScrollTop === 0, `${say(m.pass)}, panel scrollTop ${m.panelScrollTop}`);
      ctx.check(`${label}: the Pass-to button is at least 112px wide and 44px high`, m.pass !== null && m.pass.width >= 112 - EDGE && m.pass.height >= 44 - EDGE, m.pass === null ? 'missing' : `${m.pass.width.toFixed(1)} by ${m.pass.height.toFixed(1)}`);
    } else ctx.check(`${label}: the draw ended on a plain landing`, false, `turn state ${mm.state.ts}`);
    checkNoScroll(ctx, `${label} with the Pass-to button showing`, m);
    await journalSheet(ctx, page, mm, `${label} Journal sheet`, 'center');
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note(`${label}: board viewport ${m.view && m.view.width.toFixed(1)} by ${m.view && m.view.height.toFixed(1)}px, panel bottom of the Pass-to button ${m.pass && m.pass.bottom.toFixed(1)}px`);
  } finally {
    await context.close();
  }
}

// The short seeded game on a phone: the end block is in the bar under the Journal row; the bar is at most 60% of
// the window and Play Again is reached by scrolling inside the bar only; Play Again goes back to setup.
async function ended(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  const label = `${preset} end`;
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    for (const step of game.steps) {
      if (step.a === 'draw') {
        await draw(page);
        mm.draw();
      } else if (step.a === 'pass') {
        await passTurn(page);
        mm.pass();
      } else if (step.a === 'cont') {
        await continueCard(page);
        mm.cont();
      } else throw new Error(`the phone group cannot play step ${JSON.stringify(step)}`);
    }
    await page.waitForSelector('[data-screen="end"]', { timeout: 5000 });
    await settle(page);
    let m = await read(page);
    ctx.check(`${label}: the game ended in the mirror too`, mm.state.phase === 'end', `phase ${mm.state.phase}`);
    ctx.check(`${label}: the end screen keeps the phone layout`, m.layout === 'phone', `data-layout ${m.layout}`);
    const inBar = m.again !== null && m.bar !== null && m.again.left >= m.bar.left - EDGE && m.again.right <= m.bar.right + EDGE;
    ctx.check(`${label}: Play Again is in the bar`, inBar, `button ${say(m.again)}, bar ${say(m.bar)}`);
    ctx.check(`${label}: the Journal row is in the bar above the end block`, m.journalRow !== null && m.again !== null && m.journalRow.bottom <= m.again.top, `row ${say(m.journalRow)}`);
    ctx.check(`${label}: no deck and no Pass-to button`, m.deck === null && m.pass === null, `deck ${say(m.deck)}, pass ${say(m.pass)}`);
    ctx.check(`${label}: the bar is at most 60% of the window height`, m.bar !== null && m.bar.height <= 0.6 * m.page.innerHeight + EDGE, `bar ${m.bar && m.bar.height.toFixed(1)}px of ${m.page.innerHeight}px`);
    ctx.check(`${label}: the bar's bottom edge is the window's bottom edge`, m.bar !== null && Math.abs(m.bar.bottom - m.page.innerHeight) <= EDGE, `bar ${say(m.bar)}`);
    checkNoScroll(ctx, label, m);
    // Bring Play Again into view by scrolling the bar alone.
    const scrolled = await page.evaluate((label2) => {
      const bar = document.querySelector('[data-bar]');
      const again = [...bar.querySelectorAll('button')].find((b) => b.textContent === label2);
      const over = again.getBoundingClientRect().bottom - bar.getBoundingClientRect().bottom + 8;
      if (over > 0) bar.scrollTop += over;
      return bar.scrollTop;
    }, END.playAgain);
    await settle(page);
    m = await read(page);
    const needed = m.barScroll !== null && m.barScroll.height > m.barScroll.client;
    ctx.check(`${label}: after scrolling the bar, Play Again is inside the window and inside the bar`, inView(m.again, m) && m.again.bottom <= m.bar.bottom + EDGE && m.again.top >= m.bar.top - EDGE, `button ${say(m.again)}, bar ${say(m.bar)}, bar scrollTop ${scrolled}, the bar scrolls: ${needed}`);
    checkNoScroll(ctx, `${label} after scrolling the bar`, m);
    await page.getByRole('button', { name: END.playAgain, exact: true }).click();
    const setup = await page.waitForSelector('[data-screen="setup"]', { timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: Play Again goes back to setup`, setup);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    ctx.note(`${label}: bar ${m.bar && m.bar.height.toFixed(1)}px of ${m.page.innerHeight}px, the bar scrolls: ${needed}`);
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
  const trap = findScenario('trap');
  ctx.check('the trap scenario was found', trap !== null);
  if (trap !== null) await trappedSheet(c, trap);
  if (first !== null) await resize(c, first);
  await otherPhone(c, 'phoneSmall');
  await otherPhone(c, 'tablet', { unit: TABLET_UNIT });
  await phoneWide(c);
  const short = findScenario('shortGame');
  ctx.check('the short-game scenario was found', short !== null);
  if (short !== null) {
    await ended(c, 'phone', short);
    await ended(c, 'phoneSmall', short);
  }
  if (process.env.PHONE_NOTES) console.log(JSON.stringify({ notes }));
}
