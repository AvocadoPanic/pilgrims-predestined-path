// Wide layout group (LAY-02, LAY-05, D-08, D-10, D-11, D-12): at 1366 by 650 (laptop) and 1920 by 1080 (projector)
// the play screen is the board viewport on the left and the side panel on the right; nothing on the page or the root
// scrolls; the panel reads, top to bottom, standings, turn message, deck, journal; Body and Label text are on the
// room scale (18t and 14t: 19.5px and 15.2px on the laptop, 32.4px and 25.2px on the projector); with four pilgrims
// the deck and the Pass-to button are above the fold of the panel.
// The reducer runs beside the page (the mirror driver in e2e/seeds.mjs), so every check knows the Pass-to name, the
// recap line, the active row and the newest journal line the page must show.
import { startGame, draw, passTurn, continueCard } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { PLAY, END } from '../../src/content/copy.js';
import { viewModel } from '../../src/layout/viewModel.js';

const SIZES = {
  laptop: { body: 19.5, label: 15.2 },
  projector: { body: 32.4, label: 25.2 },
};
const FONT_TOLERANCE = 1;
const FOUR = { code: encodeSeed(7), numP: 4 };
const TURNS = 30;

// Two frames, so sizes read afterwards belong to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

const read = (page) =>
  page.evaluate(
    ({ pilgrims, lastTurn, passPrefix, playAgain }) => {
      const root = document.querySelector('[data-screen]');
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      };
      const view = document.querySelector('[data-camera-target]');
      const panel = root ? root.querySelector('aside') : null;
      const standings = document.querySelector(`ul[aria-label="${pilgrims}"]`);
      const message = root ? root.querySelector('p[aria-live="polite"]') : null;
      const deck = document.querySelector('#draw-card');
      const journal = document.querySelector('[data-journal]');
      const buttons = panel ? [...panel.querySelectorAll('button')] : [];
      const pass = buttons.find((b) => b.textContent.startsWith(passPrefix)) || null;
      const again = buttons.find((b) => b.textContent === playAgain) || null;
      const rows = standings ? [...standings.children] : [];
      const label = panel ? [...panel.querySelectorAll('span')].find((s) => s.textContent === lastTurn) : null;
      const lines = journal ? [...journal.children].slice(1) : [];
      return {
        screen: root ? root.getAttribute('data-screen') : null,
        layout: root ? root.getAttribute('data-layout') : null,
        rootScroll: root ? { scrollHeight: root.scrollHeight, clientHeight: root.clientHeight, scrollWidth: root.scrollWidth, clientWidth: root.clientWidth } : null,
        page: { scrollHeight: document.documentElement.scrollHeight, innerHeight: window.innerHeight, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth },
        view: box(view),
        panel: box(panel),
        panelScrollTop: panel ? panel.scrollTop : null,
        panelInRoot: panel !== null && panel.parentElement === root,
        standings: box(standings),
        message: box(message),
        messageText: message ? message.textContent : null,
        deck: box(deck),
        pass: box(pass),
        passText: pass ? pass.textContent : null,
        again: box(again),
        journal: box(journal),
        journalScroll: journal ? { top: journal.scrollTop, height: journal.scrollHeight, client: journal.clientHeight } : null,
        journalLines: lines.map((l) => l.textContent),
        rows: rows.map((r) => ({ current: r.getAttribute('aria-current'), text: r.textContent })),
        recap: label ? (label.nextElementSibling ? label.nextElementSibling.textContent : '') : null,
        bodyFont: message ? parseFloat(getComputedStyle(message).fontSize) : null,
        labelFont: journal && journal.firstElementChild ? parseFloat(getComputedStyle(journal.firstElementChild).fontSize) : null,
      };
    },
    { pilgrims: PLAY.pilgrims, lastTurn: PLAY.lastTurn, passPrefix: PLAY.passTo(''), playAgain: END.playAgain },
  );

const near = (v, want) => v !== null && Math.abs(v - want) <= FONT_TOLERANCE;
// The element is inside the panel's visible box while the panel is not scrolled.
const aboveFold = (m, k) => m[k] !== null && m.panel !== null && m.panelScrollTop === 0 && m[k].top >= m.panel.top - 0.5 && m[k].bottom <= m.panel.bottom + 0.5;
const activeRow = (m) => m.rows.findIndex((r) => r.current === 'true');

// One tap, on the page and in the mirror: draw, Continue on a question card, or pass the turn.
async function tap(page, m) {
  const ts = m.state.ts;
  if (ts === 'draw') {
    await draw(page);
    m.draw();
    return 'draw';
  }
  if (ts === 'question') {
    await continueCard(page);
    m.cont();
    return 'cont';
  }
  await passTurn(page);
  m.pass();
  return 'pass';
}

function checkNoScroll(ctx, label, m) {
  const rs = m.rootScroll;
  ctx.check(
    `${label}: the root does not scroll`,
    rs !== null && rs.scrollHeight <= rs.clientHeight && rs.scrollWidth <= rs.clientWidth,
    rs === null ? 'no root' : `scrollHeight ${rs.scrollHeight} against clientHeight ${rs.clientHeight}, scrollWidth ${rs.scrollWidth} against clientWidth ${rs.clientWidth}`,
  );
  ctx.check(
    `${label}: the page does not scroll`,
    m.page.scrollHeight <= m.page.innerHeight && m.page.scrollWidth <= m.page.innerWidth,
    `scrollHeight ${m.page.scrollHeight} against innerHeight ${m.page.innerHeight}, scrollWidth ${m.page.scrollWidth} against innerWidth ${m.page.innerWidth}`,
  );
}

// The page agrees with the mirror: the active row, the turn message and the journal.
function checkMirror(ctx, label, m, mm) {
  const vm = viewModel(mm.state);
  ctx.check(`${label}: the active row is ${vm.players[vm.cur].name}`, activeRow(m) === vm.cur && m.rows.filter((r) => r.current === 'true').length === 1, `aria-current on row ${activeRow(m)}`);
  // After a Continue passes the turn the message starts with the Pass-to prefix (06-12) until that pilgrim draws.
  const msg = (vm.passPrefix ? PLAY.passPrefix(vm.passPrefix.name) : '') + vm.msg;
  ctx.check(`${label}: the turn message matches the reducer`, m.messageText === msg, `page ${JSON.stringify(m.messageText)}, want ${JSON.stringify(msg)}`);
  ctx.check(`${label}: the journal has the reducer's ${vm.log.length} line(s)`, m.journalLines.length === vm.log.length, `${m.journalLines.length} line(s) on the page`);
}

// Four pilgrims at one preset: layout, sizes, order and the fold; the Pass-to label and its one tap; the recap line;
// a double tap on Pass to and on the deck; then thirty turns and the journal pinned to its newest line.
async function fourPilgrims(ctx, preset) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: FOUR.code });
  const label = `${preset} four pilgrims`;
  try {
    const mm = mirror({ code: FOUR.code, numP: FOUR.numP });
    await startGame(page, { pilgrims: FOUR.numP });
    await settle(page);
    let m = await read(page);
    const want = SIZES[preset];

    ctx.check(`${label}: the play root is in the wide layout`, m.screen === 'play' && m.layout === 'wide', `data-screen ${m.screen}, data-layout ${m.layout}`);
    ctx.check(`${label}: four standings rows`, m.rows.length === 4, `${m.rows.length} row(s)`);
    checkNoScroll(ctx, `${label} before the first draw`, m);
    const sideBySide = m.view !== null && m.panel !== null && m.panelInRoot && m.panel.left >= m.view.right - 1;
    ctx.check(`${label}: the side panel is to the right of the board viewport`, sideBySide, `board ${JSON.stringify(m.view)}, panel ${JSON.stringify(m.panel)}, panel is a child of the root: ${m.panelInRoot}`);

    const order = ['standings', 'message', 'deck', 'journal'];
    const tops = order.map((k) => (m[k] === null ? null : m[k].top));
    const ordered = tops.every((v) => v !== null) && tops.every((v, i) => i === 0 || v > tops[i - 1]);
    ctx.check(`${label}: the panel reads standings, message, deck, journal from the top`, ordered, order.map((k, i) => `${k} ${tops[i]}`).join(', '));
    const inPanel = m.panel !== null && order.every((k) => m[k] !== null && m[k].left >= m.panel.left - 0.5 && m[k].right <= m.panel.right + 0.5);
    ctx.check(`${label}: standings, message, deck and journal sit inside the panel`, inPanel, order.map((k) => `${k} ${JSON.stringify(m[k])}`).join(', '));

    ctx.check(`${label}: Body text (the turn message) is ${want.body}px`, near(m.bodyFont, want.body), `computed font size ${m.bodyFont}px`);
    ctx.check(`${label}: Label text (the journal title) is ${want.label}px`, near(m.labelFont, want.label), `computed font size ${m.labelFont}px`);
    ctx.check(`${label}: the deck is above the fold of the panel`, aboveFold(m, 'deck'), `deck ${JSON.stringify(m.deck)}, panel ${JSON.stringify(m.panel)}, panel scrollTop ${m.panelScrollTop}`);
    ctx.check(`${label}: no recap line before the first draw`, m.recap === null, `recap ${JSON.stringify(m.recap)}`);
    checkMirror(ctx, `${label} before the first draw`, m, mm);

    // The first draw, then on to the first plain landing (a turn that ends with the Pass-to button).
    let draws = 0;
    let recapChecked = false;
    while (mm.state.phase === 'play' && !(draws > 0 && mm.state.ts === 'next')) {
      if ((await tap(page, mm)) === 'draw') draws += 1;
      if (draws === 1 && !recapChecked) {
        await settle(page);
        m = await read(page);
        const recap = viewModel(mm.state).recap;
        ctx.check(`${label}: after the first draw the recap line is the reducer's last line that is not a system line`, recap !== null && m.recap === recap.text, `page ${JSON.stringify(m.recap)}, reducer ${JSON.stringify(recap && recap.text)}`);
        recapChecked = true;
      }
    }
    await settle(page);
    m = await read(page);
    let vm = viewModel(mm.state);
    checkNoScroll(ctx, `${label} with the Pass-to button showing`, m);
    ctx.check(`${label}: the Pass-to button is above the fold of the panel`, aboveFold(m, 'pass'), `button ${JSON.stringify(m.pass)}, panel ${JSON.stringify(m.panel)}, panel scrollTop ${m.panelScrollTop}`);
    ctx.check(`${label}: the Pass-to label names the next pilgrim`, m.passText === PLAY.passTo(vm.next.name), `page ${JSON.stringify(m.passText)}, want ${JSON.stringify(PLAY.passTo(vm.next.name))}`);
    ctx.check(`${label}: the recap line follows the reducer`, vm.recap !== null && m.recap === vm.recap.text, `page ${JSON.stringify(m.recap)}, reducer ${JSON.stringify(vm.recap && vm.recap.text)}`);
    const nextId = vm.next.id;
    await page.getByRole('button', { name: PLAY.passTo(vm.next.name), exact: true }).click();
    mm.pass();
    await settle(page);
    m = await read(page);
    ctx.check(`${label}: one tap on Pass to moves aria-current to ${vm.next.name}`, activeRow(m) === nextId && mm.state.cur === nextId, `aria-current on row ${activeRow(m)}, want ${nextId}`);
    checkMirror(ctx, `${label} after Pass to`, m, mm);

    // A double tap on the deck draws one card; a double tap on Pass to passes to one pilgrim.
    const before = mm.state;
    await page.locator('#draw-card').dblclick();
    mm.draw();
    draws += 1;
    await settle(page);
    m = await read(page);
    checkMirror(ctx, `${label} after a double tap on the deck`, m, mm);
    ctx.check(`${label}: a double tap on the deck draws one card`, mm.state.di === before.di + 1 && m.journalLines.length === viewModel(mm.state).log.length, `journal ${m.journalLines.length} line(s)`);
    while (mm.state.phase === 'play' && mm.state.ts !== 'next') {
      if ((await tap(page, mm)) === 'draw') draws += 1;
    }
    if (mm.state.phase === 'play') {
      vm = viewModel(mm.state);
      const passed = vm.next.id;
      await page.getByRole('button', { name: PLAY.passTo(vm.next.name), exact: true }).dblclick();
      mm.pass();
      await settle(page);
      m = await read(page);
      ctx.check(`${label}: a double tap on Pass to advances exactly one pilgrim`, activeRow(m) === passed && m.deck !== null, `aria-current on row ${activeRow(m)}, want ${passed}; deck showing: ${m.deck !== null}`);
      checkMirror(ctx, `${label} after a double tap on Pass to`, m, mm);
    }

    // Thirty turns in all, then the journal is pinned to its newest line.
    while (mm.state.phase === 'play' && (draws < TURNS || mm.state.ts !== 'draw')) {
      if ((await tap(page, mm)) === 'draw') draws += 1;
    }
    await settle(page);
    m = await read(page);
    vm = viewModel(mm.state);
    ctx.check(`${label}: ${TURNS} turns were played`, draws >= TURNS, `${draws} draw(s), phase ${mm.state.phase}`);
    const js = m.journalScroll;
    ctx.check(
      `${label}: after ${TURNS} turns the journal is scrolled to its newest line`,
      js !== null && js.height > js.client && js.top + js.client >= js.height - 1 && m.journalLines[m.journalLines.length - 1] === vm.log[vm.log.length - 1].text,
      js === null ? 'no journal' : `scrollTop ${js.top} + clientHeight ${js.client} against scrollHeight ${js.height}; last line ${JSON.stringify(m.journalLines[m.journalLines.length - 1])}`,
    );
    checkMirror(ctx, `${label} after ${TURNS} turns`, m, mm);
    checkNoScroll(ctx, `${label} after ${TURNS} turns`, m);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Plays a scenario's recorded taps on the page and in the mirror.
async function playSteps(page, mm, steps) {
  for (const step of steps) {
    if (step.a === 'draw') {
      await draw(page);
      mm.draw();
    } else if (step.a === 'pass') {
      await passTurn(page);
      mm.pass();
    } else if (step.a === 'cont') {
      await continueCard(page);
      mm.cont();
    } else throw new Error(`the wide group cannot play step ${JSON.stringify(step)}`);
  }
}

// The trap scenario: the trapped pilgrim's row shows the trapped line, under the open card and after Continue.
async function trapped(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  const label = `${preset} trap`;
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await playSteps(page, mm, game.steps);
    const who = mm.state.cur;
    const color = mm.state.stuck[who];
    const line = PLAY.trapped(color);
    for (const when of ['with the card open', 'after Continue']) {
      if (when === 'after Continue') {
        await continueCard(page);
        mm.cont();
      }
      await settle(page);
      const m = await read(page);
      const others = m.rows.filter((r, i) => i !== who && r.text.includes(PLAY.trapped(''))).length;
      ctx.check(`${label} ${when}: the trapped pilgrim's row shows ${JSON.stringify(line)}`, typeof color === 'string' && m.rows[who] !== undefined && m.rows[who].text.includes(line) && others === 0, `rows ${JSON.stringify(m.rows.map((r) => r.text))}`);
    }
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The short seeded game: the end block takes the action area's place in the panel, Play Again is in view, and the
// standings and journal stay.
async function ended(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  const label = `${preset} end`;
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await playSteps(page, mm, game.steps);
    await page.waitForSelector('[data-screen="end"]', { timeout: 5000 });
    await settle(page);
    const m = await read(page);
    const vm = viewModel(mm.state);
    ctx.check(`${label}: the game ended in the mirror too`, mm.state.phase === 'end' && vm.winner !== null, `phase ${mm.state.phase}`);
    const inPanel = m.again !== null && m.panel !== null && m.again.left >= m.panel.left - 0.5 && m.again.right <= m.panel.right + 0.5;
    ctx.check(`${label}: Play Again is in the panel and above its fold`, inPanel && aboveFold(m, 'again'), `button ${JSON.stringify(m.again)}, panel ${JSON.stringify(m.panel)}, panel scrollTop ${m.panelScrollTop}`);
    ctx.check(`${label}: the standings are still there, one row per pilgrim`, m.standings !== null && m.rows.length === game.numP, `${m.rows.length} row(s)`);
    const lastLine = m.journalLines[m.journalLines.length - 1];
    ctx.check(`${label}: the journal is still there, with the reducer's lines`, m.journal !== null && m.journalLines.length === vm.log.length && lastLine === vm.log[vm.log.length - 1].text, `${m.journalLines.length} line(s), last ${JSON.stringify(lastLine)}`);
    ctx.check(`${label}: no deck and no recap line`, m.deck === null && m.recap === null, `deck ${JSON.stringify(m.deck)}, recap ${JSON.stringify(m.recap)}`);
    checkNoScroll(ctx, label, m);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function wide(ctx) {
  const trap = findScenario('trap');
  const short = findScenario('shortGame');
  ctx.check('the trap and short-game scenarios were found', trap !== null && short !== null);
  for (const preset of ['laptop', 'projector']) {
    await fourPilgrims(ctx, preset);
    if (trap !== null) await trapped(ctx, preset, trap);
    if (short !== null) await ended(ctx, preset, short);
  }
}
