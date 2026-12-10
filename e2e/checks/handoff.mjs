// Handoff group (LAY-05, D-11 to D-13): on a phone, a tablet and in wide compact density, at the start of every turn
// a full-screen dialog in the next pilgrim's field color names who plays next; it ignores taps until 400ms after its
// first painted frame (user decision 2A, 2026-12-07) and Escape, a later tap shows the board with focus on the deck, and it never draws. On a laptop and a projector
// there is no handoff; after a Continue on a question card the turn message starts with the Pass-to prefix until that
// pilgrim draws. A window that becomes wide at full density drops a showing handoff, and turning back mid-turn shows
// none until the next turn. The reducer runs beside the page (the mirror driver in e2e/seeds.mjs), so every check
// knows which pilgrim the handoff must name, which recap line it must show and what the turn message must say.
import { startGame, draw, passTurn, continueCard, dismissHandoff, setQuizMode } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { PLAY, SETUP, QUESTION_UI } from '../../src/content/copy.js';
import { PILGRIMS, MOTION } from '../../src/ui/tokens.js';
import { viewModel } from '../../src/layout/viewModel.js';

const OPEN = 'dialog[data-handoff][open]';

// HANDOFF_NOTES=1 prints, per preset, how long after the first handoff opened (and after its first painted frame) the
// tap at once reached it, and the timings of the late-first-frame check.
const NOTES = [];

// Run in the page before its own scripts: records the page time at which the first handoff dialog is shown
// (showModal), the page time just after its first frame was painted (a message posted from the first animation frame
// callback after showModal arrives once that frame is painted), and the page time of every click that reaches a
// handoff dialog. stall, when above 0, holds the main thread that many ms right after that first showModal, which puts
// the first painted frame that much later, as a cold browser profile does (260 to 350ms, measured). Read back as
// window.__guardProbe. Passed to addInitScript as source text, so it must not use anything from this module.
const GUARD_PROBE = (stall = 0) => {
  const probe = { shownAt: null, paintedAt: null, tapAt: null, taps: [] };
  window.__guardProbe = probe;
  const showModal = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function showModalProbe(...args) {
    const first = probe.shownAt === null && this.hasAttribute('data-handoff');
    if (first) {
      probe.shownAt = performance.now();
      requestAnimationFrame(() => {
        const ch = new MessageChannel();
        ch.port1.onmessage = () => {
          probe.paintedAt = performance.now();
        };
        ch.port2.postMessage(0);
      });
    }
    const out = showModal.apply(this, args);
    if (first && stall > 0) {
      const end = performance.now() + stall;
      while (performance.now() < end);
    }
    return out;
  };
  document.addEventListener(
    'click',
    (e) => {
      if (!(e.target instanceof Element) || !e.target.closest('dialog[data-handoff]')) return;
      const t = performance.now();
      if (probe.tapAt === null) probe.tapAt = t;
      probe.taps.push(t);
    },
    true,
  );
};
const probeSource = (stall) => `(${GUARD_PROBE.toString()})(${stall});`;
const readProbe = (page) => page.evaluate(() => ({ ...window.__guardProbe, now: performance.now() }));
// Waits until the page clock reaches at (page ms); returns at once if it already has.
async function waitUntilPageTime(page, at) {
  const { now } = await readProbe(page);
  if (at > now) await page.waitForTimeout(Math.ceil(at - now));
}

// Two frames, so what is read afterwards belongs to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`;
};

// The first deck code whose first draw, with numP pilgrims, is a plain landing (a move that opens no card and is no
// rest stop), so the turn ends with the Pass-to button.
function plainFirst(numP) {
  for (let s = 1; s <= 2000; s++) {
    const code = encodeSeed(s);
    const m = mirror({ code, numP });
    const before = m.state.events.length;
    m.draw();
    const added = m.state.events.slice(before);
    if (m.state.ts === 'next' && added.some((e) => e.type === 'move') && !added.some((e) => e.type === 'rest')) return code;
  }
  return null;
}

// What the open handoff shows, or { open: false }.
const readHandoff = (page) =>
  page.evaluate(
    ({ lastTurn }) => {
      const d = document.querySelector('dialog[data-handoff][open]');
      if (!d) return { open: false, count: document.querySelectorAll('dialog[data-handoff]').length };
      const button = d.querySelector(':scope > button');
      const recap = d.querySelector('[data-recap]');
      const disc = d.querySelector('[data-disc]');
      const spans = [...d.querySelectorAll('span')];
      // Plan 06.1-07: Cinzel on "Pass to" and the disc numeral, and the 1px inner frame inset 16u.
      const heading = d.querySelector('[id$="-heading"]');
      const frame = d.querySelector('[data-handoff-frame]');
      const probe = document.createElement('div');
      probe.style.cssText = 'position:absolute;visibility:hidden;height:0;width:calc(100 * var(--u))';
      d.appendChild(probe);
      const unit = probe.getBoundingClientRect().width / 100;
      probe.remove();
      const dr = d.getBoundingClientRect();
      const fr = frame ? frame.getBoundingClientRect() : null;
      const fcs = frame ? getComputedStyle(frame) : null;
      return {
        open: true,
        count: document.querySelectorAll('dialog[data-handoff]').length,
        id: d.getAttribute('data-handoff'),
        bg: getComputedStyle(d).backgroundColor,
        text: d.textContent,
        hasLastTurn: spans.some((s) => s.textContent === lastTurn),
        recap: recap ? recap.lastElementChild.textContent : null,
        focusOnButton: button !== null && document.activeElement === button,
        disc: disc ? disc.textContent : null,
        headingFamily: heading ? getComputedStyle(heading).fontFamily : null,
        headingWeight: heading ? getComputedStyle(heading).fontWeight : null,
        headingSpacing: heading ? getComputedStyle(heading).letterSpacing : null,
        discFamily: disc ? getComputedStyle(disc).fontFamily : null,
        unit,
        frame: fr ? { left: fr.left - dr.left, top: fr.top - dr.top, right: dr.right - fr.right, bottom: dr.bottom - fr.bottom, border: fcs.borderTopWidth + ' ' + fcs.borderTopColor, hidden: frame.getAttribute('aria-hidden'), text: frame.textContent, events: fcs.pointerEvents } : null,
        anyCardOpen: document.querySelector('dialog[data-shell][open]') !== null,
      };
    },
    { lastTurn: PLAY.lastTurn },
  );

// The play screen behind the handoff: the layout, the turn message, whether the deck is there, and where focus is.
const readPlay = (page) =>
  page.evaluate(() => {
    const root = document.querySelector('[data-screen]');
    const message = root ? root.querySelector('p[aria-live="polite"]') : null;
    const deck = document.querySelector('#draw-card');
    const active = root ? root.querySelector('li[aria-current="true"]') : null;
    return {
      layout: root ? root.getAttribute('data-layout') : null,
      density: root ? root.getAttribute('data-density') : null,
      message: message ? message.textContent : null,
      deck: deck !== null && deck.getBoundingClientRect().height > 0,
      deckEnabled: deck !== null && !deck.disabled && !deck.closest('[inert]'),
      focus: document.activeElement ? document.activeElement.id : null,
      openDialogs: document.querySelectorAll('dialog[open]').length,
      activeIndex: active ? [...active.parentElement.children].indexOf(active) : null,
    };
  });

// Records, from now on, whether a handoff dialog ever existed and whether a handoff and a question card were ever
// open at the same time. readWatch returns { seen, both }.
const watch = (page) =>
  page.evaluate(() => {
    window.__handoffWatch = { seen: false, both: false };
    const look = () => {
      if (document.querySelector('dialog[data-handoff]')) window.__handoffWatch.seen = true;
      if (document.querySelector('dialog[data-handoff][open]') && document.querySelector('dialog[data-shell][open]')) window.__handoffWatch.both = true;
    };
    new MutationObserver(look).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
    look();
  });
const readWatch = (page) => page.evaluate(() => window.__handoffWatch);

// Polls until test(read) holds or about two seconds pass; returns the last read.
async function until(page, read, test) {
  let m = await read(page);
  for (let i = 0; i < 40 && !test(m); i++) {
    await page.waitForTimeout(50);
    m = await read(page);
  }
  return m;
}

// Plays a scenario's recorded taps on the page and in the mirror (the helpers dismiss every handoff on the way).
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
    } else throw new Error(`the handoff group cannot play step ${JSON.stringify(step)}`);
  }
}

// The turn message the wide full-density screen must show for the mirror's state: the prefix when the view model
// names a pilgrim, then the reducer's message.
const wideMessage = (mm) => {
  const vm = viewModel(mm.state);
  return (vm.passPrefix ? PLAY.passPrefix(vm.passPrefix.name) : '') + vm.msg;
};

// Presses Start on the setup screen without dismissing the handoff it opens. With tapAtOnce, a raw touch lands in the
// middle of the window as soon as the Start click returns (the handoff opens inside the Start tap and covers the
// window). A locator tap would first poll for the element and wait for it to hold still over animation frames; in a
// fresh browser profile the first frame of the play screen is shown about 300ms late (see warmUp), so a locator tap
// reached the handoff 400 to 620ms after it opened and the guard rightly let it through.
async function start(page, numP, { tapAtOnce = false } = {}) {
  await page.getByRole('button', { name: String(numP), exact: true }).click();
  await page.getByRole('button', { name: SETUP.start }).click();
  if (tapAtOnce) {
    const { width, height } = page.viewportSize();
    await page.touchscreen.tap(width / 2, height / 2);
  }
  await page.waitForSelector('#draw-card', { state: 'attached' });
}

// Waits for the handoff of pilgrim id to be open; returns false when it does not appear.
const waitOpen = (page, id) =>
  page
    .waitForSelector(`dialog[data-handoff="${id}"][open]`, { timeout: 5000 })
    .then(() => true)
    .catch(() => false);

// The handoff for pilgrim id agrees with the mirror: color, disc number, heading, hint, recap and focus.
function checkShown(ctx, label, h, mm, id, { recap }) {
  const vm = viewModel(mm.state);
  const p = vm.players[id];
  ctx.check(`${label}: the handoff for ${p.name} is open and alone`, h.open && h.id === String(id) && h.count === 1, `open ${h.open}, data-handoff ${h.id}, ${h.count} handoff dialog(s)`);
  if (!h.open) return;
  ctx.check(`${label}: the handoff is filled with ${p.name}'s field color`, h.bg === rgb(PILGRIMS[id].field), `background ${h.bg}, want ${rgb(PILGRIMS[id].field)}`);
  ctx.check(`${label}: "Pass to" and the disc numeral are Cinzel, and the heading has no letter-spacing`, /^"?Cinzel/.test(h.headingFamily || '') && h.headingWeight === '700' && h.headingSpacing === 'normal' && /^"?Cinzel/.test(h.discFamily || ''), `heading ${h.headingFamily} ${h.headingWeight} spacing ${h.headingSpacing}, disc ${h.discFamily}`);
  const f = h.frame;
  ctx.check(`${label}: a 1px rgba(243,235,221,0.25) inner frame is inset 16u on every side, decorative and never hit by a tap`, f !== null && [f.left, f.top, f.right, f.bottom].every((v) => Math.abs(v - 16 * h.unit) <= 0.6) && f.border === '1px rgba(243, 235, 221, 0.25)' && f.hidden === 'true' && f.text === '' && f.events === 'none', JSON.stringify(f));
  ctx.check(`${label}: the token disc shows ${id + 1}`, h.disc === String(id + 1), `disc ${JSON.stringify(h.disc)}`);
  ctx.check(`${label}: the handoff says ${JSON.stringify(PLAY.passTo(p.name))} and the hint`, h.text.includes(PLAY.passTo(p.name)) && h.text.includes(PLAY.handoffHint), JSON.stringify(h.text));
  ctx.check(`${label}: the new current pilgrim in the mirror is ${p.name}`, mm.state.cur === id, `mirror cur ${mm.state.cur}`);
  ctx.check(`${label}: focus is on the handoff's surface button`, h.focusOnButton);
  ctx.check(`${label}: no question card is open with it`, !h.anyCardOpen);
  if (recap === null) ctx.check(`${label}: no recap block before the first turn`, !h.hasLastTurn && h.recap === null, `recap ${JSON.stringify(h.recap)}`);
  else ctx.check(`${label}: the recap is ${JSON.stringify(recap)}`, h.hasLastTurn && h.recap === recap, `label shown ${h.hasLastTurn}, recap ${JSON.stringify(h.recap)}`);
}

// Start, the tap guard, a dismissal that does not draw, then a plain landing passed with the Pass-to button.
// extras (the phone): Escape on an open handoff, then a double tap on Pass to.
async function firstTurns(ctx, preset, { layout, density = null, extras = false } = {}) {
  const code = plainFirst(2);
  ctx.check(`${preset}: a deck whose first draw is a plain landing was found`, code !== null);
  if (code === null) return;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: code, init: probeSource(0) });
  const label = `${preset} handoff`;
  try {
    const mm = mirror({ code, numP: 2 });
    // A tap at once is ignored: the page reports that the tap reached the handoff before the guard's 400ms (counted
    // from its first painted frame) were over, and 300ms later the handoff is still open. Then a tap after the guard
    // closes it.
    await start(page, 2, { tapAtOnce: true });
    await page.waitForTimeout(300);
    let h = await readHandoff(page);
    const probe = await readProbe(page);
    const landed = probe.shownAt !== null && probe.tapAt !== null ? Math.round(probe.tapAt - probe.shownAt) : null;
    const afterPaint = probe.paintedAt !== null && probe.tapAt !== null ? Math.round(probe.tapAt - probe.paintedAt) : null;
    NOTES.push({ preset, tapAfterOpenMs: landed, paintedAfterOpenMs: probe.paintedAt !== null && probe.shownAt !== null ? Math.round(probe.paintedAt - probe.shownAt) : null, tapAfterPaintMs: afterPaint });
    ctx.check(
      `${label}: the tap at once reached the handoff inside the ${MOTION.tapGuard}ms after its first painted frame`,
      landed !== null && landed >= 0 && afterPaint !== null && afterPaint < MOTION.tapGuard,
      landed === null || afterPaint === null ? `handoff shown at ${probe.shownAt}, painted at ${probe.paintedAt}, tap on it at ${probe.tapAt} (page ms)` : `the tap landed ${landed}ms after the handoff opened, ${afterPaint}ms after its first painted frame`,
    );
    ctx.check(`${label}: a tap at once leaves the handoff open 300ms later (tap guard)`, h.open && h.id === '0', `open ${h.open}, data-handoff ${h.id}`);
    const opened = await waitOpen(page, 0);
    ctx.check(`${label}: after Start a handoff for pilgrim 0 is open`, opened);
    const shell = await readPlay(page);
    ctx.check(`${label}: the play root is in the ${layout} layout${density ? ` at ${density} density` : ''}`, shell.layout === layout && shell.density === density, `data-layout ${shell.layout}, data-density ${shell.density}`);
    if (!opened) return;
    checkShown(ctx, `${label} after Start`, await readHandoff(page), mm, 0, { recap: null });

    // The guard starts in the animation frame after the first painted one; 450ms after that painted frame it is over.
    await page.waitForTimeout(150);
    await waitUntilPageTime(page, (probe.paintedAt ?? 0) + MOTION.tapGuard + 50);
    // The surface button: the handoff's own Sound button (plan 06-26) is its sibling, a switch.
    await page.locator(`${OPEN} > button:not([role="switch"])`).tap();
    await page.locator('dialog[data-handoff]').first().waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(50);
    await settle(page);
    h = await readHandoff(page);
    const play = await readPlay(page);
    const vm = viewModel(mm.state);
    ctx.check(`${label}: a tap after the guard closes the handoff`, !h.open && h.count === 0, `${h.count} handoff dialog(s)`);
    ctx.check(`${label}: focus is then on the deck`, play.focus === 'draw-card', `focus on #${play.focus}`);
    ctx.check(`${label}: the deck is shown and no dialog is open`, play.deck && play.openDialogs === 0, `deck ${play.deck}, ${play.openDialogs} open dialog(s)`);
    ctx.check(`${label}: no card was drawn (the turn message is still the reducer's deal message)`, play.message === vm.msg && mm.state.di === 0, `page ${JSON.stringify(play.message)}, reducer ${JSON.stringify(vm.msg)}`);

    // A plain landing, then the Pass-to button: the handoff for pilgrim 1 with the recap of the turn just played.
    await page.locator('#draw-card').click();
    mm.draw();
    const next = viewModel(mm.state).next;
    await page.getByRole('button', { name: PLAY.passTo(next.name), exact: true }).click();
    mm.pass();
    const second = await waitOpen(page, 1);
    ctx.check(`${label}: after Pass to a handoff for pilgrim 1 is open`, second);
    if (second) checkShown(ctx, `${label} after Pass to`, await readHandoff(page), mm, 1, { recap: viewModel(mm.state).recap.text });

    if (extras && second) {
      // Escape does nothing, twice in a row (the second Escape skips the cancel event in Chrome and closes outright).
      await page.keyboard.press('Escape');
      await page.waitForTimeout(100);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
      h = await readHandoff(page);
      ctx.check(`${label}: Escape twice leaves the handoff open`, h.open && h.id === '1', `open ${h.open}, data-handoff ${h.id}`);
      await dismissHandoff(page);

      // Play on to a turn that ends with the Pass-to button, then double tap it: the turn passes once.
      for (let n = 0; n < 200 && mm.state.phase === 'play' && mm.state.ts !== 'next'; n++) {
        if (mm.state.ts === 'draw') {
          await draw(page);
          mm.draw();
        } else {
          await continueCard(page);
          mm.cont();
        }
      }
      if (mm.state.phase === 'play' && mm.state.ts === 'next') {
        const turnsBefore = viewModel(mm.state).turnKey;
        const passTo = viewModel(mm.state).next;
        await page.getByRole('button', { name: PLAY.passTo(passTo.name), exact: true }).dblclick();
        mm.pass();
        const shown = await waitOpen(page, passTo.id);
        h = await readHandoff(page);
        ctx.check(`${label}: a double tap on Pass to opens the handoff for ${passTo.name} only`, shown && h.open && h.id === String(passTo.id) && h.count === 1, `open ${h.open}, data-handoff ${h.id}, ${h.count} handoff dialog(s)`);
        await dismissHandoff(page);
        await settle(page);
        const after = await readPlay(page);
        ctx.check(
          `${label}: after the double tap the turn count rose by one and ${passTo.name} is active`,
          viewModel(mm.state).turnKey === turnsBefore + 1 && after.activeIndex === passTo.id && after.message === viewModel(mm.state).msg,
          `active chip ${after.activeIndex}, message ${JSON.stringify(after.message)}, mirror ${JSON.stringify(viewModel(mm.state).msg)}`,
        );
      } else ctx.check(`${label}: a turn ended with the Pass-to button for the double tap`, false, `phase ${mm.state.phase}`);
    }
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The firstQuestion scenario on the phone: Continue on the card is followed by the handoff for the next pilgrim with
// the recap, and the card and the handoff are never open together.
async function afterContinue(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  const label = `${preset} Continue`;
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await watch(page);
    await playSteps(page, mm, game.steps);
    ctx.check(`${label}: the question card is open`, mm.state.ts === 'question' && (await page.locator('dialog[data-shell][open]').count()) === 1);
    await page.locator('dialog[data-shell][open]').getByRole('button', { name: QUESTION_UI.continue }).click();
    mm.cont();
    const shown = await waitOpen(page, mm.state.cur);
    ctx.check(`${label}: Continue on the card is followed by a handoff`, shown);
    if (shown) checkShown(ctx, label, await readHandoff(page), mm, mm.state.cur, { recap: viewModel(mm.state).recap.text });
    await dismissHandoff(page);
    const w = await readWatch(page);
    ctx.check(`${label}: the card and the handoff were never open together`, w.seen && !w.both, JSON.stringify(w));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Wide full density: no handoff at any point of six turns; the turn message carries the prefix after a Continue on
// a question card and loses it when that pilgrim draws; after the Pass-to button there is none.
async function wideFull(ctx, preset, game) {
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  const label = `${preset} wide`;
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await page.getByRole('button', { name: String(game.numP), exact: true }).click();
    await setQuizMode(page, game.quiz === true);
    await watch(page);
    await page.getByRole('button', { name: SETUP.start }).click();
    await page.waitForSelector('#draw-card', { state: 'attached' });
    await settle(page);
    let m = await readPlay(page);
    ctx.check(`${label}: the play root is wide at full density`, m.layout === 'wide' && m.density === 'full', `data-layout ${m.layout}, data-density ${m.density}`);
    ctx.check(`${label}: after Start focus is not trapped and the deck is ready`, m.deckEnabled && m.openDialogs === 0);
    await playSteps(page, mm, game.steps);
    await page.locator('dialog[data-shell][open]').getByRole('button', { name: QUESTION_UI.continue }).click();
    mm.cont();
    await settle(page);
    m = await readPlay(page);
    const name = viewModel(mm.state).players[mm.state.cur].name;
    ctx.check(`${label}: after Continue the message starts with ${JSON.stringify(PLAY.passPrefix(name))}`, m.message !== null && m.message.startsWith(`Pass to ${name}. `) && m.message === wideMessage(mm), `page ${JSON.stringify(m.message)}, want ${JSON.stringify(wideMessage(mm))}`);
    await draw(page);
    mm.draw();
    await settle(page);
    m = await readPlay(page);
    ctx.check(`${label}: after ${name} draws the message has no prefix`, m.message !== null && !m.message.startsWith('Pass to ') && m.message === viewModel(mm.state).msg, `page ${JSON.stringify(m.message)}`);

    // On to six draws in all, the message checked after every tap; one Pass-to pass is checked for no prefix.
    let draws = game.steps.filter((s) => s.a === 'draw').length + 1;
    let passChecked = false;
    let mismatches = 0;
    let last = '';
    for (let n = 0; n < 200 && mm.state.phase === 'play' && (draws < 6 || !passChecked); n++) {
      const ts = mm.state.ts;
      if (ts === 'draw') {
        await draw(page);
        mm.draw();
        draws += 1;
      } else if (ts === 'question') {
        await page.locator('dialog[data-shell][open]').getByRole('button', { name: QUESTION_UI.continue }).click();
        mm.cont();
      } else {
        await page.getByRole('button', { name: PLAY.passTo(viewModel(mm.state).next.name), exact: true }).click();
        mm.pass();
        if (!passChecked) {
          await settle(page);
          m = await readPlay(page);
          ctx.check(`${label}: after the Pass-to button the message has no prefix`, m.message === viewModel(mm.state).msg && !m.message.startsWith('Pass to '), `page ${JSON.stringify(m.message)}`);
          passChecked = true;
        }
      }
      await settle(page);
      m = await readPlay(page);
      if (m.message !== wideMessage(mm)) {
        mismatches += 1;
        last = `page ${JSON.stringify(m.message)}, want ${JSON.stringify(wideMessage(mm))}`;
      }
    }
    ctx.check(`${label}: six turns were played`, draws >= 6, `${draws} draw(s)`);
    ctx.check(`${label}: the turn message followed the prefix rule after every tap`, mismatches === 0, last);
    const w = await readWatch(page);
    ctx.check(`${label}: no handoff dialog existed at any point`, !w.seen && (await page.locator('dialog[data-handoff]').count()) === 0, JSON.stringify(w));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Rotation: a phone with a handoff showing turns wide at full density (1366 by 650), then back (390 by 844) in the
// same turn, then the next Pass to.
async function rotation(ctx) {
  const code = plainFirst(2);
  if (code === null) return;
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: code });
  const label = 'rotation';
  try {
    const mm = mirror({ code, numP: 2 });
    await start(page, 2);
    ctx.check(`${label}: a handoff shows on the phone after Start`, await waitOpen(page, 0));
    await page.setViewportSize({ width: 1366, height: 650 });
    let m = await until(page, readPlay, (r) => r.layout === 'wide' && r.openDialogs === 0);
    let h = await readHandoff(page);
    ctx.check(`${label}: wide at full density, the handoff is gone`, m.layout === 'wide' && m.density === 'full' && !h.open && h.count === 0, `layout ${m.layout}, density ${m.density}, ${h.count} handoff dialog(s)`);
    ctx.check(`${label}: wide at full density, the deck is ready`, m.deck && m.deckEnabled && m.openDialogs === 0, JSON.stringify(m));
    await page.setViewportSize({ width: 390, height: 844 });
    m = await until(page, readPlay, (r) => r.layout === 'phone');
    await page.waitForTimeout(300);
    h = await readHandoff(page);
    m = await readPlay(page);
    ctx.check(`${label}: back on the phone in the same turn, no handoff shows`, m.layout === 'phone' && !h.open && h.count === 0 && m.deckEnabled, `layout ${m.layout}, ${h.count} handoff dialog(s)`);
    await draw(page);
    mm.draw();
    await page.getByRole('button', { name: PLAY.passTo(viewModel(mm.state).next.name), exact: true }).click();
    mm.pass();
    ctx.check(`${label}: after the next Pass to the handoff shows again`, await waitOpen(page, mm.state.cur));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// A late first frame (user decision 2A, 2026-12-07): the guard's 400ms count from the handoff's first painted frame,
// not from the moment it opens. The probe holds the main thread STALL_MS right after the first handoff's showModal, as
// a cold browser profile delays that frame. A raw touch then lands about 150ms after the first painted frame, which
// is more than 400ms after the opening: a guard that started at the opening would let it through, so this check fails
// on such a guard. The handoff must stay open; a second touch 400ms after the painted frame (and a frame more) closes it.
const STALL_MS = 300;
async function lateFirstFrame(ctx, preset) {
  const code = plainFirst(2);
  if (code === null) return;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: code, init: probeSource(STALL_MS) });
  const label = `${preset} handoff with a late first frame`;
  try {
    await start(page, 2);
    const painted = await page.waitForFunction(() => window.__guardProbe && window.__guardProbe.paintedAt !== null, null, { timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: the handoff opened and its first frame was painted`, painted);
    if (!painted) return;
    let probe = await readProbe(page);
    const { width, height } = page.viewportSize();
    await waitUntilPageTime(page, Math.max(probe.paintedAt + 150, probe.shownAt + MOTION.tapGuard + 80));
    await page.touchscreen.tap(width / 2, height / 2);
    await page.waitForTimeout(100);
    let h = await readHandoff(page);
    probe = await readProbe(page);
    const first = probe.taps.length > 0 ? probe.taps[0] : null;
    const gap = Math.round(probe.paintedAt - probe.shownAt);
    const sinceOpen = first === null ? null : Math.round(first - probe.shownAt);
    const sincePaint = first === null ? null : Math.round(first - probe.paintedAt);
    ctx.check(`${label}: the first frame was painted at least ${STALL_MS}ms after the handoff opened`, gap >= STALL_MS, `${gap}ms`);
    ctx.check(
      `${label}: the first tap reached the handoff ${MOTION.tapGuard}ms or more after it opened (a guard counted from the opening would let it through)`,
      sinceOpen !== null && sinceOpen >= MOTION.tapGuard,
      sinceOpen === null ? 'no tap reached the handoff' : `${sinceOpen}ms after it opened`,
    );
    ctx.check(
      `${label}: the first tap reached the handoff inside the ${MOTION.tapGuard}ms after its first painted frame`,
      sincePaint !== null && sincePaint >= 0 && sincePaint < MOTION.tapGuard,
      sincePaint === null ? 'no tap reached the handoff' : `${sincePaint}ms after the first painted frame`,
    );
    ctx.check(`${label}: a tap inside ${MOTION.tapGuard}ms of the first painted frame leaves the handoff open`, h.open && h.id === '0', `open ${h.open}, ${h.count} handoff dialog(s)`);
    if (!h.open) return;
    await waitUntilPageTime(page, probe.paintedAt + MOTION.tapGuard + 60);
    await page.touchscreen.tap(width / 2, height / 2);
    await page.locator('dialog[data-handoff]').first().waitFor({ state: 'detached', timeout: 2000 }).catch(() => {});
    h = await readHandoff(page);
    probe = await readProbe(page);
    const second = probe.taps.length > 1 ? Math.round(probe.taps[1] - probe.paintedAt) : null;
    ctx.check(
      `${label}: a tap ${MOTION.tapGuard}ms or more after the first painted frame closes the handoff`,
      second !== null && second >= MOTION.tapGuard && !h.open && h.count === 0,
      `second tap ${second}ms after the first painted frame, ${h.count} handoff dialog(s)`,
    );
    NOTES.push({ preset, lateFirstFrame: { paintedAfterOpenMs: gap, tapAfterOpenMs: sinceOpen, tapAfterPaintMs: sincePaint, secondTapAfterPaintMs: second } });
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Shows the play screen once in a throwaway page before the first tap-guard check. Every e2e run starts Chrome with a
// fresh profile, and there the first play-screen frame waits on the GPU process (long raster flushes and ANGLE worker
// tasks in a trace) and is shown 260 to 350ms after the handoff opens. Even a raw touch sent at once reached the
// handoff only then (294 to 329ms, measured), leaving under 100ms of the 400ms guard. A reused profile shows that frame
// 110 to 145ms after the handoff opens, and after this warm-up the raw touch lands 67 to 211ms after it opens.
async function warmUp(ctx) {
  const { page, context } = await ctx.openPage(ctx, 'phone');
  try {
    await startGame(page, { pilgrims: 2 });
    await settle(page);
  } finally {
    await context.close();
  }
}

export default async function handoff(ctx) {
  await warmUp(ctx);
  const question = findScenario('firstQuestion');
  ctx.check('the firstQuestion scenario was found', question !== null);
  await firstTurns(ctx, 'phone', { layout: 'phone', extras: true });
  await firstTurns(ctx, 'tablet', { layout: 'phone' });
  await firstTurns(ctx, 'phoneWide', { layout: 'wide', density: 'compact' });
  for (const preset of ['phone', 'phoneWide']) await lateFirstFrame(ctx, preset);
  if (question !== null) {
    await afterContinue(ctx, 'phone', question);
    for (const preset of ['laptop', 'projector']) await wideFull(ctx, preset, question);
  }
  await rotation(ctx);
  if (process.env.HANDOFF_NOTES) console.log(JSON.stringify({ notes: NOTES }));
}
