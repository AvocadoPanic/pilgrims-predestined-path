// Overflow backstops at the extreme sizes (LAY-01 to LAY-03; UI-SPEC "UI Considerations" rows E3 to E6 and E9).
//
//   (a) A 320 by 568 phone and an 844 by 390 phone on its side (wide, compact density), Large text on, four pilgrims,
//       the longest turn message: the page and the root never scroll; on the phone every bar control (the Journal
//       row, the deck or the drawn card, Pass to) is fully on screen; in compact density the deck, the drawn card and
//       Pass to are on screen with the panel unscrolled and every other panel control (and the turn message) is
//       reached by scrolling the panel alone; the board viewport is at least 120px tall.
//   (b) A 667 by 375 phone on its side (under 700px wide, so the phone layout), normal text: every control is on
//       screen when it is tapped, a whole turn is played, and the Journal and Settings sheets keep their controls on
//       screen.
//   (c) A 1366 by 650 laptop and a 1920 by 1080 projector, Large text, four pilgrims, a trapped pilgrim in the
//       standings: the deck and Pass to are on screen with the side panel unscrolled.
//   (d) The longest card (quiz reveal, Go deeper open) with Large text: on a 320 by 568 and a 390 by 844 phone only
//       the card body scrolls, the footer is on screen and the sheet's top edge is at or below 15% of the height; on
//       the laptop and the projector the card is inside the window (the card group's longest-card checks).
//       Plan 07-15 (the Phase 6 E9 backstop re-run with whole verses): (d) also runs the longest card that carries a
//       "Where translations differ" note, so the whole-verse block and the note are on screen together. That card is
//       chosen by its own rendered length in the translation the run uses (its text, the stored verse of that
//       translation and the note), so `--translation kjv` and `--translation net` re-run the backstop on each
//       translation's own words and none of the choice depends on BSB lengths.
//   (e) The same longest card, Large text, with sound on: on a 320 by 568 and a 390 by 844 phone the dialog's own Sound
//       button is fully inside the viewport, on top at its center, and wholly above the sheet's top edge (the last
//       part of the E9 backstop). On the laptop, the projector and an 844 by 390 phone on its side (compact density),
//       each with normal and with Large text, the button is inside the viewport, on top at its center and wholly above
//       the centered card's top edge, in the pick state and with Go deeper open; after Continue the same holds for the
//       centered Settings sheet and, in compact density (the only wide layout with one), the Journal sheet (user
//       decision 1A, 2026-12-07: a centered card starts 60u from the top, below the button). The JSON line also
//       reports which painted text, if any, lies under the button.
//
//   (f) Answer tags (plan 06.1-22; the Phase 6 E9 backstop re-run with the tag citations the reveal now carries): the
//       reveal of every card that has a Named heresy or Named error option (06.1-TAGS.md) is measured on a 320 by 568
//       phone with Large text, a tagged wrong option picked and Go deeper open, and the tallest by rendered height is the
//       tagged card the rest of this part, (d) and (e) use. On a 320 by 568 and a 390 by 844 phone, normal and Large text,
//       with that card and with the longest card by length, a tagged wrong pick and Go deeper open: the page and the root
//       do not scroll, the card lies inside the window, only the card body scrolls (its footer and Continue stay on
//       screen), the tagged rows show their name and citation, and the dialog's Sound button is inside the viewport and
//       above the sheet's top edge.
//
// The longest message a turn can end on is a still-trapped line that names the pilgrim, the card and the color it
// needs: 61 characters at most ("Christiana draws Double Yellow - needs orange. Still trapped."), found by playing
// whole four-pilgrim games. The phone and compact layouts show the reducer's message as it is, so no game state there
// reaches 70 characters; the wide layout puts "Pass to {name}. " in front of it, which takes it past 70.
// Each state is measured three times: as the game shows it; with the message replaced by the longest message that
// layout can show (on wide, the prefix with the longest name plus the longest message, 81 characters); and with that
// message and, when a card is drawn, the tallest drawn card (every color and double card's label, flavor and next
// line put in turn into the card on screen). The page's own text is put back before anything else happens.
//
// Prints one JSON line {"overflow": ...} with the parts and the measured board viewport heights before the group line;
// OVERFLOW_NOTES=1 prints every measured state.
import { startGame, draw, passTurn, continueCard, dismissHandoff } from '../lib/harness.mjs';
import { findScenario, mirror, cardChars } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { PLAY, QUESTION_UI, QUIZ_UI, FLAVORS, CARD, cardLabel, SETTINGS } from '../../src/content/copy.js';
import { QUESTIONS, POOL, CITES, citeLabel } from '../../src/content/questions.js';
import { DIFFERENCES } from '../../src/content/copy.js';
import { verseText } from '../../src/content/translations.js';
import { tagOf } from '../../src/content/tags.js';
import { viewModel } from '../../src/layout/viewModel.js';
import { longest } from './card.mjs';
import { playSteps } from './motion.mjs';

const EDGE = 0.5;
const LEAST_VIEW = 120;
// A still-trapped line names the card and the color it needs; every one is at least this long with four pilgrims.
const LONG_REAL = 58;
// On the wide layout, where the "Pass to {name}." prefix can lead the message, the stretched message is at least this long.
const LONG_WIDE = 70;
const SEARCH_TO = 3000;
// Whole four-pilgrim games played to find the longest message.
const LONGEST_GAMES = 600;
// Every color card face, single and double: label, flavor line, next line.
const CARD_TEXTS = Object.keys(FLAVORS).flatMap((color) =>
  ['color', 'double'].map((type) => {
    const c = { type, color };
    return [cardLabel(c), FLAVORS[color], CARD.nextColor(c)];
  }),
);

const NOTES = [];
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const say = (b) => (b === null || b === undefined ? 'missing' : `left ${b.left.toFixed(1)} top ${b.top.toFixed(1)} right ${b.right.toFixed(1)} bottom ${b.bottom.toFixed(1)}`);
const r1 = (n) => (typeof n === 'number' ? Math.round(n * 10) / 10 : n);

// The four-pilgrim deck that reaches a still-trapped message of at least LONG_REAL characters in the fewest taps.
// Returns { code, numP, steps } where the last step is the draw that ends on that message.
function trappedFour() {
  let best = null;
  for (let s = 1; s <= SEARCH_TO; s++) {
    const code = encodeSeed(s);
    const m = mirror({ code, numP: 4 });
    const steps = [];
    for (let n = 0; m.state.phase === 'play'; n++) {
      if (n >= 200 || (best !== null && steps.length >= best.steps.length)) break;
      const st = m.state;
      if (st.ts === 'draw') {
        m.draw();
        steps.push({ a: 'draw' });
        const now = m.state;
        if (now.ts === 'next' && now.stuck[now.cur] && viewModel(now).msg.length >= LONG_REAL) {
          best = { code, numP: 4, steps: [...steps] };
          break;
        }
      } else if (st.ts === 'question') {
        m.cont();
        steps.push({ a: 'cont' });
      } else {
        m.pass();
        steps.push({ a: 'pass' });
      }
    }
  }
  return best;
}

// The longest turn message shown with a deck or a drawn card on screen, over whole four-pilgrim games, and the
// pilgrim name it starts with.
function longestMessage() {
  let best = '';
  let name = '';
  for (let s = 1; s <= LONGEST_GAMES; s++) {
    const m = mirror({ code: encodeSeed(s), numP: 4 });
    for (let n = 0; n < 600 && m.state.phase === 'play'; n++) {
      const st = m.state;
      if (st.ts === 'draw') m.draw();
      else if (st.ts === 'question') m.cont();
      else m.pass();
      if (m.state.ts !== 'draw' && m.state.ts !== 'next') continue;
      const vm = viewModel(m.state);
      if (vm.msg.length > best.length) {
        best = vm.msg;
        name = vm.players[vm.cur].name;
      }
    }
  }
  return { text: best, name };
}

// Deck codes for part (b): two pilgrims, at least one turn ending on Pass to before the first question card.
function passThenQuestion() {
  let best = null;
  for (let s = 1; s <= SEARCH_TO; s++) {
    const code = encodeSeed(s);
    const m = mirror({ code, numP: 2 });
    const steps = [];
    let passes = 0;
    for (let n = 0; n < 40 && m.state.phase === 'play'; n++) {
      if (m.state.ts === 'draw') {
        m.draw();
        steps.push({ a: 'draw' });
        if (m.state.ts === 'question') break;
      } else if (m.state.ts === 'next') {
        m.pass();
        steps.push({ a: 'pass' });
        passes += 1;
      } else break;
    }
    if (m.state.ts === 'question' && passes >= 1 && (best === null || steps.length < best.steps.length)) best = { code, numP: 2, quiz: false, steps };
  }
  return best;
}

// Plays steps on the page and in the mirror, waiting after each for the screen the mirror expects.
async function play(page, mm, steps) {
  for (const s of steps) {
    if (s.a === 'draw') {
      await draw(page);
      mm.draw();
    } else if (s.a === 'pass') {
      await passTurn(page);
      mm.pass();
    } else if (s.a === 'cont') {
      await continueCard(page);
      mm.cont();
      await page.locator('dialog[data-shell]').waitFor({ state: 'detached', timeout: 5000 });
    } else throw new Error(`the overflow group cannot play step ${JSON.stringify(s)}`);
    if (mm.state.phase !== 'play') break;
    if (mm.state.ts === 'question') await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
    else if (mm.state.ts === 'draw') await page.locator('#draw-card').waitFor({ state: 'attached', timeout: 5000 });
    else await page.locator('#draw-card').waitFor({ state: 'detached', timeout: 5000 });
  }
  await dismissHandoff(page);
  await settle(page);
}

// Runs in the page. Measures the play screen as it is; then with the turn message's text replaced by stretch; then,
// when a card is drawn, also with the tallest of cards (each [label, flavor, next]) in the drawn card's three text
// lines. The page's own nodes are put back afterwards. For every control in the bar or the panel, and for the message,
// it also records whether scrolling the panel alone (never the root or the page) brings it fully into the window.
function measurePage({ pilgrims, passStart, stretch, cards }) {
  const box = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
  };
  const root = document.querySelector('[data-screen]');
  const panel = root ? root.querySelector('aside') : null;
  const bar = document.querySelector('[data-bar]');
  const holder = bar || panel;
  const view = document.querySelector('[data-camera-target]');
  const message = holder ? holder.querySelector('p[aria-live="polite"]') : null;
  const scroller = document.scrollingElement;
  const visible = (b) => b !== null && b.left >= -0.5 && b.top >= -0.5 && b.right <= window.innerWidth + 0.5 && b.bottom <= window.innerHeight + 0.5;

  // The panel's visible area (its padding box) in window coordinates.
  const panelArea = () => {
    const r = panel.getBoundingClientRect();
    const top = r.top + panel.clientTop;
    return { top, bottom: top + panel.clientHeight };
  };
  // Scrolls the panel alone so that el is inside its visible area; reports where el is then; scrolls back.
  const reach = (el) => {
    if (!panel || !el) return null;
    const start = panel.scrollTop;
    const area = panelArea();
    const r = el.getBoundingClientRect();
    let delta = 0;
    if (r.bottom > area.bottom) delta = r.bottom - area.bottom;
    if (r.top + -delta < area.top) delta = r.top - area.top;
    panel.scrollTop = start + delta;
    const after = box(el);
    const out = {
      box: after,
      inPanel: after.top >= area.top - 0.5 && after.bottom <= area.bottom + 0.5,
      inWindow: visible(after),
      panelScrollTop: panel.scrollTop,
      pageScroll: scroller ? scroller.scrollTop : 0,
      rootScroll: root ? root.scrollTop : 0,
    };
    panel.scrollTop = start;
    return out;
  };

  const snapshot = () => {
    const buttons = holder ? [...holder.querySelectorAll('button')] : [];
    const pass = buttons.find((b) => b.textContent.startsWith(passStart)) || null;
    const deck = document.getElementById('draw-card');
    const row = holder ? holder.querySelector('[data-action-row]') : null;
    // The drawn card: the action row's first cell on a phone and in compact density, else the first child of the panel
    // block that holds it and Pass to.
    let drawn = null;
    if (!deck) {
      if (row) drawn = row.firstElementChild ? row.firstElementChild.firstElementChild : null;
      else if (panel) {
        const block = [...panel.children].find((d) => d.tagName === 'DIV' && d.querySelector(':scope > button[data-press]'));
        drawn = block ? block.firstElementChild : null;
      }
    }
    const chips = [...document.querySelectorAll(`ul[aria-label="${pilgrims}"] > li`)];
    const area = panel ? panelArea() : null;
    const inPanelNow = (b) => area === null || (b !== null && b.top >= area.top - 0.5 && b.bottom <= area.bottom + 0.5);
    const named = (el, name) => ({ name, box: box(el), visible: visible(box(el)), inPanel: inPanelNow(box(el)), reach: panel ? reach(el) : null });
    const controls = buttons.map((b) => named(b, b.id ? `#${b.id}` : b.textContent.trim().slice(0, 32)));
    return {
      screen: root ? root.getAttribute('data-screen') : null,
      layout: root ? root.getAttribute('data-layout') : null,
      density: root ? root.getAttribute('data-density') : null,
      large: root ? root.getAttribute('data-large-text') : null,
      win: { width: window.innerWidth, height: window.innerHeight },
      page: { scrollTop: scroller ? scroller.scrollTop : 0, scrollHeight: scroller ? scroller.scrollHeight : 0, scrollWidth: scroller ? scroller.scrollWidth : 0 },
      root: root ? { scrollTop: root.scrollTop, scrollHeight: root.scrollHeight, clientHeight: root.clientHeight, scrollWidth: root.scrollWidth, clientWidth: root.clientWidth } : null,
      viewHeight: view ? view.clientHeight : null,
      bar: box(bar),
      panel: panel ? { box: box(panel), scrollTop: panel.scrollTop, scrollHeight: panel.scrollHeight, clientHeight: panel.clientHeight } : null,
      chips: chips.length,
      chipRows: new Set(chips.map((li) => Math.round(li.getBoundingClientRect().top))).size,
      message: message ? { text: message.textContent, ...named(message, 'turn message') } : null,
      deck: deck ? named(deck, 'the deck') : null,
      drawn: drawn ? named(drawn, 'the drawn card') : null,
      pass: pass ? named(pass, 'Pass to') : null,
      journalRow: document.getElementById('journal-row') ? named(document.getElementById('journal-row'), 'the Journal row') : null,
      settings: document.getElementById('settings-button') ? named(document.getElementById('settings-button'), 'the Settings button') : null,
      row: box(row),
      controls,
    };
  };

  const real = snapshot();
  let stretched = null;
  let tallest = null;
  if (message) {
    const saved = [...message.childNodes];
    message.textContent = stretch;
    stretched = snapshot();
    const row = holder.querySelector('[data-action-row]');
    const card = document.getElementById('draw-card') ? null : row ? row.firstElementChild && row.firstElementChild.firstElementChild : null;
    // The drawn card's three text spans; since plan 06-18 they sit in one text column beside the mark (the swatches,
    // or a character card's emoji). A character card has two: it is measured as a color card by putting a 32u swatch
    // in place of its emoji and a third span in its column, both undone below.
    const outer = card ? [...card.children].filter((el) => el.tagName === 'SPAN') : [];
    const column = outer.length > 0 ? outer[outer.length - 1] : null;
    let spans = column ? [...column.children].filter((el) => el.tagName === 'SPAN') : [];
    const undo = [];
    if (spans.length === 2 && outer.length === 2) {
      const emoji = outer[0];
      const swatch = document.createElement('div');
      swatch.style.cssText = 'width:calc(32 * var(--u));height:calc(32 * var(--u));flex:0 0 auto';
      emoji.style.display = 'none';
      card.insertBefore(swatch, emoji);
      const third = spans[1].cloneNode(true);
      column.appendChild(third);
      spans = [...spans, third];
      undo.push(() => {
        third.remove();
        swatch.remove();
        emoji.style.display = '';
      });
    }
    if (spans.length === 3) {
      const kept = spans.map((s) => [...s.childNodes]);
      let best = null;
      for (const t of cards) {
        spans.forEach((s, i) => {
          s.textContent = t[i];
        });
        const h = card.getBoundingClientRect().height;
        if (best === null || h > best.h) best = { t, h };
      }
      spans.forEach((s, i) => {
        s.textContent = best.t[i];
      });
      tallest = { ...snapshot(), card: { flavor: best.t[1], height: best.h, width: card.getBoundingClientRect().width } };
      spans.forEach((s, i) => s.replaceChildren(...kept[i]));
    }
    undo.forEach((f) => f());
    message.replaceChildren(...saved);
  }
  return { real, stretched, tallest };
}

const measure = (page, stretch) => page.evaluate(measurePage, { pilgrims: PLAY.pilgrims, passStart: PLAY.passTo(''), stretch, cards: CARD_TEXTS });

// The page and the root do not scroll (and cannot: nothing is taller than them).
function checkNoScroll(ctx, label, m) {
  const r = m.root;
  ctx.check(
    `${label}: the root does not scroll`,
    r !== null && r.scrollTop === 0 && r.scrollHeight <= r.clientHeight && r.scrollWidth <= r.clientWidth,
    r === null ? 'no root' : `scrollTop ${r.scrollTop}, scrollHeight ${r.scrollHeight} in ${r.clientHeight}, scrollWidth ${r.scrollWidth} in ${r.clientWidth}`,
  );
  ctx.check(
    `${label}: the page does not scroll`,
    m.page.scrollTop === 0 && m.page.scrollHeight <= m.win.height && m.page.scrollWidth <= m.win.width,
    `scrollTop ${m.page.scrollTop}, scrollHeight ${m.page.scrollHeight} in ${m.win.height}, scrollWidth ${m.page.scrollWidth} in ${m.win.width}`,
  );
}

// Part (a), one measured state: preconditions, no page scroll, the board viewport, the controls. least is the
// shortest the turn message may be; board false records the board viewport instead of judging it.
function checkExtreme(ctx, label, m, { want, phone, least, board = true }) {
  ctx.check(`${label}: Large text is on`, m.large === 'on', `data-large-text ${m.large}`);
  ctx.check(`${label}: four pilgrims are shown`, m.chips === 4, `${m.chips} chip(s)`);
  ctx.check(`${label}: the layout is ${want}`, `${m.layout}/${m.density}` === want, `data-layout ${m.layout}, data-density ${m.density}`);
  ctx.check(`${label}: the turn message is at least ${least} characters long`, m.message !== null && m.message.text.length >= least, m.message ? `${m.message.text.length}: ${JSON.stringify(m.message.text)}` : 'no message');
  checkNoScroll(ctx, label, m);
  if (board) ctx.check(`${label}: the board viewport is at least ${LEAST_VIEW}px tall`, m.viewHeight !== null && m.viewHeight >= LEAST_VIEW, `${r1(m.viewHeight)}px`);
  const action = m.deck ? [m.deck] : [m.drawn, m.pass];
  ctx.check(`${label}: the action row holds ${m.deck ? 'the deck' : 'the drawn card and Pass to'}`, action.every((c) => c !== null), JSON.stringify(action.map((c) => c && c.name)));
  if (phone) {
    ctx.check(`${label}: the bar's bottom edge is the window's bottom edge`, m.bar !== null && Math.abs(m.bar.bottom - m.win.height) <= EDGE, say(m.bar));
    for (const c of [m.journalRow, ...action]) {
      if (c === null) continue;
      ctx.check(`${label}: ${c.name} is fully inside the window`, c.visible, say(c.box));
    }
  } else {
    ctx.check(`${label}: the panel is unscrolled`, m.panel !== null && m.panel.scrollTop === 0, m.panel ? `scrollTop ${m.panel.scrollTop}` : 'no panel');
    for (const c of action) {
      if (c === null) continue;
      ctx.check(`${label}: ${c.name} is inside the window with the panel unscrolled`, c.visible && c.inPanel, say(c.box));
    }
    const others = [m.journalRow, m.message, ...m.controls.filter((c) => c.name !== '#journal-row' && c.name !== '#draw-card' && !(m.pass && c.name === m.pass.name))];
    for (const c of others) {
      if (c === null || c === undefined) continue;
      const r = c.reach;
      ctx.check(
        `${label}: ${c.name} is reached by scrolling the panel alone`,
        r !== null && r.inPanel && r.inWindow && r.pageScroll === 0 && r.rootScroll === 0,
        r === null ? 'no reach' : `${say(r.box)} at panel scrollTop ${r1(r.panelScrollTop)}; page ${r.pageScroll}, root ${r.rootScroll}`,
      );
    }
  }
  ctx.check(`${label}: the Settings button is inside the window`, m.settings !== null && m.settings.visible, m.settings ? say(m.settings.box) : 'missing');
}

const sizes = (m) => ({
  view: r1(m.viewHeight),
  bar: m.bar ? r1(m.bar.height) : undefined,
  panel: m.panel ? { scrollHeight: m.panel.scrollHeight, clientHeight: m.panel.clientHeight } : undefined,
  row: m.row ? r1(m.row.height) : undefined,
  message: m.message ? { chars: m.message.text.length, height: r1(m.message.box.height) } : undefined,
  journalRow: m.journalRow ? r1(m.journalRow.box.height) : undefined,
  chipRows: m.chipRows,
  pass: m.pass ? say(m.pass.box) : undefined,
  deck: m.deck ? say(m.deck.box) : undefined,
});

// Part (a) on one preset: the trapped pilgrim's deck, then the drawn card and Pass to after the still-trapped draw.
// longest is { text, name }, the longest turn message the game can show on a phone or in compact density.
// The tallest drawn card is judged in compact density (WINDOWS entry 8: the card and Pass to stay above the fold).
// On the 320 by 568 phone it is recorded with its board viewport height, not judged: the plan's state is the
// longest message, and the phone's reserved action row is sized for a 216px wide card (plan 06-13).
async function extreme(ctx, game, longest, preset, report) {
  const phone = preset === 'phoneSmall';
  const want = phone ? 'phone/null' : 'wide/compact';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP });
    await startGame(page, { pilgrims: game.numP, large: true });
    await play(page, mm, game.steps.slice(0, -1));
    if (mm.state.ts !== 'draw' || !mm.state.stuck[mm.state.cur]) throw new Error(`expected a trapped pilgrim's deck, the turn state is ${mm.state.ts}`);
    for (const [state, steps] of [['deck', []], ['Pass to', game.steps.slice(-1)]]) {
      await play(page, mm, steps);
      const vm = viewModel(mm.state);
      const { real, stretched, tallest } = await measure(page, longest.text);
      const label = `${preset} ${state}`;
      ctx.check(`${label}: the page shows the mirror's turn message`, real.message !== null && real.message.text === vm.msg, `page ${JSON.stringify(real.message && real.message.text)}, mirror ${JSON.stringify(vm.msg)}`);
      checkExtreme(ctx, label, real, { want, phone, least: state === 'deck' ? 1 : LONG_REAL });
      checkExtreme(ctx, `${label} longest message`, stretched, { want, phone, least: longest.text.length });
      const entry = { real: r1(real.viewHeight), longestMessage: r1(stretched.viewHeight) };
      if (state === 'Pass to') {
        ctx.check(`${label}: the tallest drawn card was measured`, tallest !== null, 'no drawn card with three text lines');
        if (tallest !== null) {
          checkExtreme(ctx, `${label} longest message and tallest card`, tallest, { want, phone, least: longest.text.length, board: !phone });
          entry.tallestCard = { view: r1(tallest.viewHeight), row: tallest.row ? r1(tallest.row.height) : null, card: { height: r1(tallest.card.height), width: r1(tallest.card.width), flavor: tallest.card.flavor } };
        }
      }
      report[`${preset} ${state}`] = entry;
      NOTES.push({ preset, state, real: sizes(real), longestMessage: sizes(stretched), tallestCard: tallest ? sizes(tallest) : null });
    }
    ctx.check(`${preset}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Part (b): a phone on its side under 700px wide. Every control tapped is inside the window, nothing scrolls, the
// first question's Continue is on screen, and the Journal and Settings sheets keep their controls on screen.
async function shortWide(ctx, game, report) {
  const preset = 'shortWide';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await settle(page);
    let m = (await measure(page, '')).real;
    ctx.check(`${preset}: the play screen is in the phone layout`, m.screen === 'play' && m.layout === 'phone', `data-screen ${m.screen}, data-layout ${m.layout}`);
    ctx.check(`${preset}: Large text is off`, m.large === 'off', `data-large-text ${m.large}`);
    checkNoScroll(ctx, `${preset} after Start`, m);
    report[preset] = r1(m.viewHeight);
    const visibleAll = (label, mm2) => {
      for (const c of [mm2.journalRow, mm2.deck, mm2.drawn, mm2.pass, mm2.settings]) {
        if (c === null) continue;
        ctx.check(`${label}: ${c.name} is fully inside the window`, c.visible, say(c.box));
      }
      checkNoScroll(ctx, label, mm2);
    };
    visibleAll(`${preset} after Start`, m);
    const tapInView = async (label, locator) => {
      await locator.waitFor({ state: 'visible', timeout: 5000 });
      const b = await locator.boundingBox();
      const box = b === null ? null : { left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height };
      const inside = box !== null && box.left >= -EDGE && box.top >= -EDGE && box.right <= 667 + EDGE && box.bottom <= 375 + EDGE;
      ctx.check(`${label}: the control is inside the window when tapped`, inside, say(box));
      await locator.click();
    };
    let passes = 0;
    let draws = 0;
    for (const s of game.steps) {
      if (s.a === 'draw') {
        await tapInView(`${preset} draw ${draws + 1}`, page.locator('#draw-card'));
        mm.draw();
        draws += 1;
      } else if (s.a === 'pass') {
        await settle(page);
        visibleAll(`${preset} drawn card ${passes + 1}`, (await measure(page, '')).real);
        await tapInView(`${preset} pass ${passes + 1}`, page.getByRole('button', { name: PLAY.passTo(viewModel(mm.state).next.name), exact: true }));
        await dismissHandoff(page);
        mm.pass();
        passes += 1;
      } else throw new Error(`the overflow group cannot play step ${JSON.stringify(s)}`);
      await settle(page);
    }
    ctx.check(`${preset}: a whole turn was played (draw and Pass to)`, draws >= 1 && passes >= 1, `${draws} draw(s), ${passes} pass(es)`);
    const card = page.locator('dialog[data-shell][open]');
    const opened = mm.state.ts === 'question' && (await card.waitFor({ state: 'attached', timeout: 5000 }).then(() => true, () => false));
    ctx.check(`${preset}: the first question card opened`, opened, `turn state ${mm.state.ts}`);
    if (opened) {
      await settle(page);
      await tapInView(`${preset} Continue`, card.getByRole('button', { name: QUESTION_UI.continue }));
      mm.cont();
      await dismissHandoff(page);
      await settle(page);
    }
    m = (await measure(page, '')).real;
    visibleAll(`${preset} after Continue`, m);
    for (const [name, opener] of [['journal', '#journal-row'], ['settings', '#settings-button']]) {
      await tapInView(`${preset} ${name} opener`, page.locator(opener));
      await page.waitForSelector(`dialog[data-sheet="${name}"][open]`, { timeout: 5000 });
      await settle(page);
      // A sheet's body scrolls inside the dialog (the Settings sheet gained the Graphics rows in plan 06.1-09 and is taller than
      // a 375px window), so each control is brought into view first, as a player would scroll to it; its footer is pinned,
      // so the close button must be inside the window without any scrolling at all.
      const inSheet = await page.evaluate(({ n, closeLabel }) => {
        const d = document.querySelector(`dialog[data-sheet="${n}"]`);
        const inWindow = (b) => {
          const r = b.getBoundingClientRect();
          return r.left >= -0.5 && r.top >= -0.5 && r.right <= window.innerWidth + 0.5 && r.bottom <= window.innerHeight + 0.5;
        };
        const buttons = [...d.querySelectorAll('button')];
        const closeAtRest = buttons.filter((b) => b.textContent.trim() === closeLabel).map(inWindow);
        return { closeAtRest, controls: buttons.map((b) => { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return { text: b.textContent.trim().slice(0, 32), ok: inWindow(b) }; }) };
      }, { n: name, closeLabel: PLAY.closeSheet });
      ctx.check(`${preset} ${name} sheet: every control in the sheet can be scrolled inside the window, and the pinned close button is inside it at rest`, inSheet.controls.length > 0 && inSheet.controls.every((b) => b.ok) && inSheet.closeAtRest.length === 1 && inSheet.closeAtRest[0], JSON.stringify(inSheet));
      await page.locator(`dialog[data-sheet="${name}"]`).getByRole('button', { name: PLAY.closeSheet, exact: true }).click();
      await page.waitForSelector(`dialog[data-sheet="${name}"]`, { state: 'detached', timeout: 5000 });
    }
    ctx.check(`${preset}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Part (c): laptop and projector, Large text, four pilgrims with one trapped: the deck and Pass to are inside the
// window and inside the side panel with the panel unscrolled.
// The stretched message here is "Pass to {longest name}. " followed by the longest message (at least LONG_WIDE).
async function widePanel(ctx, game, longest, preset) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP });
    await startGame(page, { pilgrims: game.numP, large: true });
    await play(page, mm, game.steps.slice(0, -1));
    for (const [state, steps] of [['deck', []], ['Pass to', game.steps.slice(-1)]]) {
      await play(page, mm, steps);
      const vm = viewModel(mm.state);
      const wideLongest = PLAY.passPrefix(longest.name) + longest.text;
      const { real, stretched } = await measure(page, wideLongest);
      ctx.check(`${preset} ${state}: the stretched message is at least ${LONG_WIDE} characters long`, stretched.message !== null && stretched.message.text.length >= LONG_WIDE, stretched.message ? `${stretched.message.text.length}: ${JSON.stringify(stretched.message.text)}` : 'no message');
      for (const [label, m] of [[`${preset} ${state}`, real], [`${preset} ${state} longest message`, stretched]]) {
        ctx.check(`${label}: Large text is on, four pilgrims, wide full density`, m.large === 'on' && m.chips === 4 && m.layout === 'wide' && m.density === 'full', `large ${m.large}, ${m.chips} row(s), ${m.layout}/${m.density}`);
        ctx.check(`${label}: a trapped line is in the standings`, vm.players.some((p) => p.trap), JSON.stringify(vm.players.map((p) => p.trap)));
        checkNoScroll(ctx, label, m);
        ctx.check(`${label}: the panel is unscrolled`, m.panel !== null && m.panel.scrollTop === 0, m.panel ? `scrollTop ${m.panel.scrollTop}` : 'no panel');
        for (const c of state === 'deck' ? [m.deck] : [m.drawn, m.pass]) {
          ctx.check(`${label}: ${c ? c.name : 'a control'} is inside the window and the panel with the panel unscrolled`, c !== null && c.visible && c.inPanel, c ? say(c.box) : 'missing');
        }
        NOTES.push({ preset, state: label, sizes: sizes(m) });
      }
    }
    ctx.check(`${preset}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The dialog's own Sound button and an open centered card or sheet: their boxes, whether the button is on top at its
// center, and the text (if any) inside the frame whose painted line boxes meet the button. sel picks the dialog and
// frame the frame inside it: the question card by default, or a sheet ('dialog[data-sheet="settings"]', '[data-frame]').
const CARD_SEL = { dialog: 'dialog[data-shell]', frame: '[data-card-state]' };
const sheetSel = (name) => ({ dialog: `dialog[data-sheet="${name}"]`, frame: '[data-frame]' });
const readSoundOver = (page, sel = CARD_SEL) =>
  page.evaluate(({ name, sel }) => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
    };
    const d = document.querySelector(sel.dialog);
    const frame = d ? d.querySelector(sel.frame) : null;
    const btn = d ? [...d.querySelectorAll('button[role="switch"]')].find((x) => x.getAttribute('aria-label') === name && !(frame && frame.contains(x))) || null : null;
    const b = box(btn);
    const f = box(frame);
    const at = b ? document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2) : null;
    const meets = (r) => b !== null && r.width > 0 && r.height > 0 && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top;
    // A text line counts only where it is painted: clipped by every scrolling or clipping box from its parent up to
    // the frame (the card body scrolls, so lines scrolled out of it are not under the button).
    const clipOf = (el) => {
      let c = { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity };
      for (let a = el; a && a !== d; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (a !== frame && cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        const r = a.getBoundingClientRect();
        c = { left: Math.max(c.left, r.left), right: Math.min(c.right, r.right), top: Math.max(c.top, r.top), bottom: Math.min(c.bottom, r.bottom) };
        if (a === frame) break;
      }
      return c;
    };
    const cut = (r, c) => ({ left: Math.max(r.left, c.left), right: Math.min(r.right, c.right), top: Math.max(r.top, c.top), bottom: Math.min(r.bottom, c.bottom), width: Math.min(r.right, c.right) - Math.max(r.left, c.left), height: Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top) });
    const under = [];
    if (frame && b) {
      const walk = document.createTreeWalker(frame, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        const clip = clipOf(n.parentElement);
        if ([...range.getClientRects()].some((r) => meets(cut(r, clip)))) under.push(n.textContent.trim().slice(0, 40));
      }
    }
    return {
      shell: d ? d.getAttribute('data-shell') : null,
      variant: d ? d.getAttribute('data-variant') : null,
      state: d ? d.getAttribute('data-card-state') : null,
      open: d !== null && d.open,
      button: b,
      frame: f,
      onTop: at !== null && btn !== null && btn.contains(at),
      win: { width: window.innerWidth, height: window.innerHeight },
      overlapsFrame: b !== null && f !== null && meets(f),
      textUnder: under,
    };
  }, { name: SETTINGS.sound, sel });

// The checks on one reading: the button is inside the viewport, on top at its center, and its bottom edge is at or
// above the frame's top edge (what is the frame: 'sheet' on a phone, 'card' or a sheet's name on wide).
function checkSoundClear(ctx, label, r, what) {
  const b = r.button;
  const f = r.frame;
  ctx.check(
    `${label}: the dialog's Sound button is fully inside the viewport`,
    b !== null && b.width > 0 && b.left >= -EDGE && b.top >= -EDGE && b.right <= r.win.width + EDGE && b.bottom <= r.win.height + EDGE,
    say(b),
  );
  ctx.check(`${label}: the Sound button is on top at its center`, r.onTop === true);
  ctx.check(`${label}: the Sound button is wholly above the ${what}'s top edge`, b !== null && f !== null && b.bottom <= f.top + EDGE, `button bottom ${b ? r1(b.bottom) : 'missing'}, ${what} top ${f ? r1(f.top) : 'missing'}${r.textUnder && r.textUnder.length ? `, text under it ${JSON.stringify(r.textUnder)}` : ''}`);
}

const soundEntry = (r) => ({
  button: r.button && { top: r1(r.button.top), bottom: r1(r.button.bottom), left: r1(r.button.left), right: r1(r.button.right) },
  top: r.frame && r1(r.frame.top),
  gap: r.button && r.frame ? r1(r.frame.top - r.button.bottom) : null,
  overlaps: r.overlapsFrame,
  textUnder: r.textUnder,
});

// (e) Opens the longest card with Large text (when large), answers it right and opens Go deeper, then checks the
// dialog's Sound button against the card: the phone sheet, or on wide the centered card in the pick state and with Go
// deeper open, then (wide only) the centered Settings sheet and, in compact density, the Journal sheet after Continue.
async function soundOverCard(ctx, game, preset, { large = true } = {}) {
  const phone = preset === 'phone' || preset === 'phoneSmall';
  const compact = preset === 'phoneWide';
  const label = `${preset} longest card${large ? ' with Large text' : ''}`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz, large });
    await playSteps(page, game, mm);
    await settle(page);
    const pick = await readSoundOver(page);
    const right = mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(right).click();
    mm.answer(right);
    await page.locator('dialog[data-shell][data-quiz-result="correct"]').waitFor({ state: 'attached', timeout: 5000 });
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    const r = await readSoundOver(page);
    const entry = { preset, large, window: `${r.win.width}x${r.win.height}`, ...soundEntry(r), pick: soundEntry(pick), sheets: {} };
    entry.cardTop = entry.top;
    if (phone) {
      ctx.check(`${label}: the card is open in the sheet shell with Go deeper expanded`, r.shell === 'sheet' && r.state === 'deeper', `data-shell ${r.shell}, data-card-state ${r.state}`);
      checkSoundClear(ctx, label, r, 'sheet');
    } else {
      ctx.check(`${label}: the card opened in the overlay shell in the pick state`, pick.shell === 'overlay' && pick.state === 'pick', `data-shell ${pick.shell}, data-card-state ${pick.state}`);
      checkSoundClear(ctx, `${label} pick`, pick, 'card');
      ctx.check(`${label}: the card is open in the overlay shell with Go deeper expanded`, r.shell === 'overlay' && r.state === 'deeper', `data-shell ${r.shell}, data-card-state ${r.state}`);
      checkSoundClear(ctx, `${label} Go deeper`, r, 'card');
      // Continue, then the centered sheets this layout has.
      await continueCard(page);
      mm.cont();
      await page.locator('dialog[data-shell]').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
      await settle(page);
      const playing = mm.state.phase === 'play' && mm.state.ts !== 'question';
      ctx.check(`${label}: after Continue the play screen is back with no card open`, playing && (await page.locator('dialog[open]').count()) === 0, `phase ${mm.state.phase}, turn state ${mm.state.ts}`);
      if (playing) {
        for (const [name, opener] of compact ? [['journal', '#journal-row'], ['settings', '#settings-button']] : [['settings', '#settings-button']]) {
          await page.locator(opener).click();
          const shown = await page.waitForSelector(`dialog[data-sheet="${name}"][open]`, { timeout: 5000 }).then(() => true, () => false);
          ctx.check(`${label} ${name} sheet: it opens`, shown);
          if (!shown) continue;
          await settle(page);
          const s = await readSoundOver(page, sheetSel(name));
          ctx.check(`${label} ${name} sheet: it is the centered panel`, s.variant === 'center', `data-variant ${s.variant}`);
          checkSoundClear(ctx, `${label} ${name} sheet`, s, `${name} sheet`);
          entry.sheets[name] = soundEntry(s);
          await page.locator(`dialog[data-sheet="${name}"]`).getByRole('button', { name: PLAY.closeSheet, exact: true }).click();
          await page.waitForSelector(`dialog[data-sheet="${name}"]`, { state: 'detached', timeout: 5000 }).catch(() => {});
        }
      }
    }
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    return entry;
  } finally {
    await context.close();
  }
}

// ─── (f) Answer tags: the cards that carry a Named heresy or a Named error (plan 06.1-22) ───

const NAMED = (o) => ['heresy', 'error'].includes(tagOf(o));
const keyOf = (q) => (q.kind === 'pool' ? `pool:${q.pid}` : `fixed:${q.at}`);
const recordOf = (key) => {
  const [kind, n] = key.split(':');
  return kind === 'pool' ? POOL[Number(n)] : QUESTIONS[Number(n)];
};
// The keys of every card that has at least one option with a Named tag, from the options themselves.
function taggedKeys() {
  const keys = [];
  for (const [at, c] of Object.entries(QUESTIONS)) if (c.quiz && c.quiz.options.some(NAMED)) keys.push(`fixed:${at}`);
  POOL.forEach((c, pid) => {
    if (c.quiz && c.quiz.options.some(NAMED)) keys.push(`pool:${pid}`);
  });
  return keys;
}

// For each tagged card, the quiz game (two pilgrims, right answers on the way) that first lands on it in the fewest draws,
// in the shape the card group's longest() takes: { code, numP, quiz, steps, card: { key, id } }, the last step the draw
// that opens it. A card no seed reaches is left out (and reported).
function taggedGames(want = new Set(taggedKeys())) {
  const best = new Map();
  for (let seed = 1; seed <= SEARCH_TO && best.size < want.size; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: 2, quiz: true });
    const steps = [];
    let draws = 0;
    for (let n = 0; m.state.phase === 'play' && n < 3000; n++) {
      const s = m.state;
      if (s.ts === 'draw') {
        m.draw();
        steps.push({ a: 'draw' });
        draws += 1;
        const q = m.state.question;
        if (m.state.ts === 'question' && q && q.quiz === true && q.again === false && Array.isArray(q.order)) {
          const key = keyOf(q);
          const old = best.get(key);
          if (want.has(key) && (!old || draws < old.draws)) best.set(key, { draws, code, numP: 2, quiz: true, steps: steps.map((x) => ({ ...x })), card: { key, id: recordOf(key).id } });
        }
      } else if (s.ts === 'question') {
        if (s.question.quiz === true && s.question.result === null) {
          const i = m.rightOption();
          m.answer(i);
          steps.push({ a: 'answer', i });
        }
        m.cont();
        steps.push({ a: 'cont' });
      } else {
        m.pass();
        steps.push({ a: 'pass' });
      }
    }
  }
  return { found: [...best.values()], missing: [...want].filter((k) => !best.has(k)) };
}

// The scripture references of a card's deeper panel (every scripture segment of its bodies and its verse block), as the card
// itself decides which "Where translations differ" notes it shows.
function deeperRefs(card) {
  const refs = new Set();
  const add = (id) => {
    const rec = CITES[id];
    if (rec && rec.src === 'bsb') refs.add(rec.loc);
  };
  const walk = (list) => list.forEach((para) => para.forEach((seg) => seg !== null && typeof seg === 'object' && add(seg.quote !== undefined ? seg.quote : seg.cite)));
  walk(card.deeper.body);
  if (card.compare) walk(card.compare.body);
  add(card.deeper.verse);
  return refs;
}

// The key of the longest card that shows a difference note, by rendered length in one translation: the card's own text, its
// stored verse in that translation and the note's lines. Only cards a quiz game can open qualify (the same games the tagged
// cards use). The translation is the one the run opens its pages with (--translation; the app's default, the NET, for 'default').
function diffNoteKey(translation) {
  const id = translation === 'default' ? 'net' : translation;
  const rows = [];
  const consider = (key, card) => {
    if (!card.quiz) return;
    const refs = deeperRefs(card);
    const notes = DIFFERENCES.notes.filter((n) => refs.has(n.ref));
    if (notes.length === 0) return;
    const loc = CITES[card.deeper.verse] && CITES[card.deeper.verse].loc;
    const verse = loc ? (verseText(id, loc) || '').length : 0;
    rows.push({ key, chars: cardChars(card) + verse + notes.reduce((n, x) => n + DIFFERENCES.line(x).length + x.why.length + DIFFERENCES.heading.length, 0) });
  };
  for (const [at, c] of Object.entries(QUESTIONS)) consider(`fixed:${at}`, c);
  POOL.forEach((c, pid) => consider(`pool:${pid}`, c));
  rows.sort((a, b) => b.chars - a.chars);
  return rows.length > 0 ? rows[0].key : null;
}

// The first display position of a Named wrong option of the open card (the pick a reader who falls for the heresy makes).
function namedPick(mm, key) {
  const opts = recordOf(key).quiz.options;
  const order = mm.state.question.order;
  return order.findIndex((src) => src !== 0 && NAMED(opts[src]));
}

// Opens a tagged game on one phone preset, picks a Named wrong option, opens Go deeper and reads the card as the page shows it.
async function openTagged(ctx, game, preset, large) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: true });
    await startGame(page, { pilgrims: game.numP, quiz: true, large });
    await playSteps(page, game, mm);
    await settle(page);
    const q = mm.state.question;
    const onCard = mm.state.ts === 'question' && q && keyOf(q) === game.card.key;
    const i = onCard ? namedPick(mm, game.card.key) : -1;
    let read = null;
    if (i >= 0) {
      await page.locator('dialog[open] [role="group"] button').nth(i).click();
      mm.answer(i);
      await page.locator('dialog[data-shell][data-quiz-result="wrong"]').waitFor({ state: 'attached', timeout: 5000 });
      await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
      await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
      await settle(page);
      read = await page.evaluate(() => {
        const box = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
        };
        const d = document.querySelector('dialog[data-shell]');
        const frame = d ? d.querySelector('[data-card-state]') : null;
        const body = frame ? frame.children[1] : null;
        const footer = frame ? frame.lastElementChild : null;
        const cont = frame ? [...frame.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Continue') : null;
        const root = document.querySelector('[data-screen]');
        const rows = [...(d ? d.querySelectorAll('li[data-tag]') : [])].map((li) => ({ tag: li.getAttribute('data-tag'), text: li.textContent }));
        return {
          win: { width: window.innerWidth, height: window.innerHeight },
          frame: box(frame),
          footer: box(footer),
          cont: box(cont),
          scroll: body ? { height: body.scrollHeight, client: body.clientHeight } : null,
          page: document.scrollingElement ? document.scrollingElement.scrollTop : 0,
          pageOverflow: document.scrollingElement ? document.scrollingElement.scrollHeight - document.scrollingElement.clientHeight : 0,
          rootOverflow: root ? root.scrollHeight - root.clientHeight : 0,
          rows,
        };
      });
    }
    return { read, errors, page, context, mm, i, onCard };
  } catch (e) {
    await context.close();
    throw e;
  }
}

// The tagged card with the tallest reveal (by the body's rendered scroll height at 320 wide with Large text).
async function tallestTagged(ctx, games) {
  const rows = [];
  for (const game of games) {
    const o = await openTagged(ctx, game, 'phoneSmall', true);
    try {
      rows.push({ game, id: game.card.id, key: game.card.key, height: o.read && o.read.scroll ? o.read.scroll.height : 0, ok: o.i >= 0 });
    } finally {
      await o.context.close();
    }
  }
  rows.sort((a, b) => b.height - a.height);
  return rows;
}

function insideWindow(b, win) {
  return b !== null && b.width > 0 && b.left >= -EDGE && b.top >= -EDGE && b.right <= win.width + EDGE && b.bottom <= win.height + EDGE;
}

// One phone, one text size, one game: a Named wrong pick, Go deeper open, then the checks.
async function taggedSheet(ctx, game, preset, large) {
  const label = `${preset} ${game.card.id} ${large ? 'with Large text' : 'with normal text'}, a Named wrong pick`;
  const o = await openTagged(ctx, game, preset, large);
  try {
    ctx.check(`${label}: the page is on the card and a Named wrong option was picked`, o.onCard && o.i >= 0, `on card ${o.onCard}, pick ${o.i}`);
    const r = o.read;
    if (r === null) return null;
    ctx.check(`${label}: the page and the root do not scroll`, r.pageOverflow <= 1 && r.page === 0 && r.rootOverflow <= 1, `page overflow ${r.pageOverflow}, scrollTop ${r.page}, root overflow ${r.rootOverflow}`);
    ctx.check(`${label}: the card lies inside the window`, insideWindow(r.frame, r.win), say(r.frame));
    ctx.check(`${label}: the footer and Continue are inside the window`, insideWindow(r.footer, r.win) && insideWindow(r.cont, r.win), `footer ${say(r.footer)}, Continue ${say(r.cont)}`);
    ctx.check(`${label}: the card body is the only box that scrolls (body ${r.scroll ? `${r.scroll.height} in ${r.scroll.client}` : 'missing'})`, r.scroll !== null && r.scroll.height >= r.scroll.client && (r.scroll.height <= r.scroll.client || r.footer.bottom <= r.win.height + EDGE), say(r.footer));
    const named = r.rows.filter((x) => x.tag === 'heresy' || x.tag === 'error');
    const opts = recordOf(game.card.key).quiz.options.filter(NAMED);
    const cited = opts.every((opt) => r.rows.some((x) => x.text.includes(opt.name) && x.text.includes(`(${citeLabel(opt.cite)})`)));
    ctx.check(`${label}: every Named row shows its name and its citation (${named.length} of ${opts.length})`, named.length === opts.length && cited, JSON.stringify(r.rows.map((x) => [x.tag, x.text.slice(0, 80)])));
    const chip = r.rows.some((x) => x.text.includes(QUIZ_UI.yourPick));
    ctx.check(`${label}: the picked row wears the Your pick chip`, chip);
    const sound = await readSoundOver(o.page);
    checkSoundClear(ctx, label, sound, 'sheet');
    ctx.check(`${label}: no page error`, o.errors.length === 0, o.errors.join(' | '));
    return { preset, large, card: game.card.id, body: r.scroll, gap: sound.button && sound.frame ? r1(sound.frame.top - sound.button.bottom) : null };
  } finally {
    await o.context.close();
  }
}

export default async function overflow(ctx) {
  const parts = {};
  const part = (key) => {
    parts[key] = { checks: 0, failed: 0 };
    return {
      ...ctx,
      check: (name, ok, detail) => {
        parts[key].checks += 1;
        if (ok !== true) parts[key].failed += 1;
        ctx.check(`(${key}) ${name}`, ok, detail);
      },
    };
  };
  const trapped = trappedFour();
  if (!trapped) throw new Error('no four-pilgrim deck reaches a long still-trapped message');
  const longestMsg = longestMessage();
  ctx.check(`the longest message is a still-trapped line of at least ${LONG_REAL} characters`, longestMsg.text.length >= LONG_REAL, `${longestMsg.text.length}: ${JSON.stringify(longestMsg.text)}`);
  const turn = passThenQuestion();
  const long = findScenario('longestCard');
  if (!turn || !long || !long.card) throw new Error('a scenario was not found');
  const board = {};

  const a = part('a');
  for (const preset of ['phoneSmall', 'phoneWide']) await extreme(a, trapped, longestMsg, preset, board);
  const b = part('b');
  await shortWide(b, turn, board);
  const c = part('c');
  for (const preset of ['laptop', 'projector']) await widePanel(c, trapped, longestMsg, preset);
  const tagged = taggedGames();
  ctx.check('every card with a Named heresy or Named error option is reached by a seed', tagged.missing.length === 0 && tagged.found.length > 0, `missing ${tagged.missing.join(', ')}; found ${tagged.found.length}`);
  const ranked = tagged.found.length > 0 ? await tallestTagged(ctx, tagged.found) : [];
  ctx.check('every tagged card was opened with a Named wrong pick', ranked.length > 0 && ranked.every((r) => r.ok), JSON.stringify(ranked.map((r) => [r.id, r.height, r.ok])));
  const tall = ranked.length > 0 ? ranked[0].game : null;
  if (tall === null) throw new Error('no tagged card could be opened');
  // The two cards the backstop runs on: the longest by length, and the tagged one whose reveal renders tallest.
  const cards = [long, tall];
  // Plan 07-15: the longest card that shows a difference note in this run's translation, run in (d) only.
  const noteKey = diffNoteKey(ctx.args.translation);
  const noteGame = noteKey !== null ? taggedGames(new Set([noteKey])).found[0] : undefined;
  ctx.check('the longest card with a "Where translations differ" note is reached by a seed', noteGame !== undefined, String(noteKey));
  const dCards = noteGame && !cards.some((g) => g.card.key === noteGame.card.key) ? [...cards, noteGame] : cards;
  const d = part('d');
  for (const game of dCards) for (const preset of ['phoneSmall', 'phone', 'laptop', 'projector']) await longest(d, game, preset, { large: true });
  const e = part('e');
  const soundButton = [];
  for (const game of cards) {
    for (const preset of ['phoneSmall', 'phone']) soundButton.push(await soundOverCard(e, game, preset));
    for (const preset of ['laptop', 'projector', 'phoneWide']) {
      for (const large of [false, true]) soundButton.push(await soundOverCard(e, game, preset, { large }));
    }
  }
  const f = part('f');
  const tagCases = [];
  for (const game of [tall, ...(long.card && long.card.key !== tall.card.key ? [tagged.found.find((g) => g.card.key === long.card.key)].filter(Boolean) : [])]) {
    for (const preset of ['phoneSmall', 'phone']) {
      for (const large of [false, true]) {
        const row = await taggedSheet(f, game, preset, large);
        if (row) tagCases.push(row);
      }
    }
  }
  const tallest = ranked.map((r) => ({ card: r.id, key: r.key, bodyHeightAt320Large: r.height })).slice(0, 5);

  const status = Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, { ...v, result: v.failed === 0 && v.checks > 0 ? 'passed' : 'failed' }]));
  console.log(JSON.stringify({ overflow: { deck: trapped.code, longestMessage: longestMsg.text.length, parts: status, boardViewport: board, soundButton, taggedCards: { reached: tagged.found.length, missing: tagged.missing, tallest, tagCases } } }));
  if (process.env.OVERFLOW_NOTES) console.log(JSON.stringify({ notes: NOTES }));
}
