// Question card shells (D-05, D-09, LAY-01, LAY-02). On a phone a question opens as a bottom sheet: it sits on the
// bottom edge at full width, stops short of the top so a strip of the dimmed board stays in sight, and keeps
// Continue in its footer on screen. Escape and taps on the dimmed strip do nothing, the board behind it cannot be
// dragged, and one Continue closes the card and passes the turn.
// The longest card in the game (the longestCard scenario), answered right with Go deeper open, scrolls only inside its
// body on a 320 by 568 and a 390 by 844 phone with its footer on screen, and stays inside the window on a laptop and a
// projector. In its pick state focus starts on option A and Tab walks B, C and Pass inside the dialog.
// The reducer runs beside the page (the mirror driver in e2e/seeds.mjs), so every check knows which pilgrim must be
// active after Continue.
import { startGame, draw, passTurn, continueCard, dismissHandoff, unitPx } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { PLAY, QUESTION_UI, QUIZ_UI } from '../../src/content/copy.js';
import { QUESTIONS, citeLabel } from '../../src/content/questions.js';
import { TAG, RIGHT_ROW_BORDER, CHX, ACCENT, EDGE_GOLD } from '../../src/ui/tokens.js';
import { SPACES } from '../../src/game/board.js';
import { viewModel } from '../../src/layout/viewModel.js';

const EDGE = 0.5;
// The phone preset's emulated top safe-area inset (e2e/lib/harness.mjs).
const PHONE_TOP_INSET = 47;
// The sheet's top edge may rise no higher than this share of the window.
const TOP_SHARE = 0.15;

// CARD_NOTES=1 prints the measured frames as one JSON line before the group line.
const NOTES = [];
const note = (n) => NOTES.push(n);

// Two frames, so what is read afterwards belongs to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const say = (b) => (b === null ? 'missing' : `left ${b.left.toFixed(1)} top ${b.top.toFixed(1)} right ${b.right.toFixed(1)} bottom ${b.bottom.toFixed(1)}`);

// Plays the scenario's taps on the page and in the mirror, up to and including the draw that opens its card.
async function playTo(page, game, mm) {
  for (const s of game.steps) {
    if (s.a === 'draw') {
      await draw(page);
      mm.draw();
    } else if (s.a === 'pass') {
      await passTurn(page);
      mm.pass();
    } else if (s.a === 'answer') {
      await page.locator('dialog[open] [role="group"] button').nth(s.i).click();
      mm.answer(s.i);
    } else if (s.a === 'cont') {
      await continueCard(page);
      mm.cont();
      await page.locator('dialog[data-shell]').waitFor({ state: 'detached', timeout: 5000 });
    }
    if (mm.state.ts === 'question') await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
    else await page.locator('#draw-card, [data-action-row] button, aside button').first().waitFor({ state: 'attached', timeout: 5000 });
  }
  await settle(page);
}

// The open card as the page shows it: the dialog, its frame, the scrolling body, the footer and its buttons.
const readCard = (page) =>
  page.evaluate((pilgrims) => {
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
    };
    const d = document.querySelector('dialog[data-shell]');
    const frame = d ? d.querySelector('[data-card-state]') : null;
    const body = frame ? frame.children[1] : null;
    const footer = frame ? frame.lastElementChild : null;
    const buttons = frame ? [...frame.querySelectorAll('button')] : [];
    const stage = document.querySelector('[data-camera-target]')?.firstElementChild || null;
    const root = document.querySelector('[data-screen]');
    const active = document.activeElement;
    return {
      open: d ? d.open : false,
      shell: d ? d.getAttribute('data-shell') : null,
      state: d ? d.getAttribute('data-card-state') : null,
      frame: box(frame),
      body: box(body),
      bodyScroll: body ? { top: body.scrollTop, height: body.scrollHeight, client: body.clientHeight } : null,
      footer: box(footer),
      buttons: buttons.map((b) => ({ text: b.textContent, box: box(b) })),
      stageTransform: stage ? getComputedStyle(stage).transform : null,
      win: { width: window.innerWidth, height: window.innerHeight },
      pageScroll: document.scrollingElement ? document.scrollingElement.scrollTop : 0,
      rootScroll: root ? root.scrollTop : null,
      active: active ? { tag: active.tagName, text: active.textContent, inBody: body ? body.contains(active) : false } : null,
      activeInDialog: d && active ? d.contains(active) : false,
      chips: [...document.querySelectorAll(`ul[aria-label="${pilgrims}"] > li[aria-label]`)].map((li) => li.getAttribute('aria-current')),
      headingPx: frame && frame.querySelector('h3') ? parseFloat(getComputedStyle(frame.querySelector('h3')).fontSize) : null,
      quipPx: (() => {
        const q = body ? [...body.querySelectorAll('p')].find((el) => getComputedStyle(el).fontStyle === 'italic') : null;
        return q ? parseFloat(getComputedStyle(q).fontSize) : null;
      })(),
    };
  }, PLAY.pilgrims);

const inWindow = (b, c) => b !== null && b.left >= -EDGE && b.top >= -EDGE && b.right <= c.win.width + EDGE && b.bottom <= c.win.height + EDGE;
const button = (c, text) => c.buttons.find((b) => b.text === text) || null;

// The sheet's place on a phone: bottom edge on the window's bottom edge, full width, top edge low enough.
function checkSheet(ctx, label, c, unit, topInset) {
  ctx.check(`${label}: the card is an open dialog in the sheet shell`, c.open === true && c.shell === 'sheet', `open ${c.open}, data-shell ${c.shell}`);
  const f = c.frame;
  ctx.check(`${label}: the sheet's bottom edge is the window's bottom edge (${c.win.height}px)`, f !== null && Math.abs(f.bottom - c.win.height) <= EDGE, say(f));
  ctx.check(`${label}: the sheet spans the window's width (${c.win.width}px)`, f !== null && Math.abs(f.left) <= EDGE && Math.abs(f.width - c.win.width) <= EDGE, say(f));
  const least = Math.max(c.win.height * TOP_SHARE, topInset + 108 * unit);
  ctx.check(
    `${label}: the sheet's top edge is at or below 15% of the window and the top inset plus 108u (${least.toFixed(1)}px)`,
    f !== null && f.top >= c.win.height * TOP_SHARE - EDGE && f.top >= topInset + 108 * unit - EDGE,
    say(f),
  );
}

// On a phone: the first question of the game opens as a bottom sheet and behaves as a card that only Continue closes.
async function phoneSheet(ctx, game) {
  const label = 'phone sheet';
  const { page, context, cdp, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await playTo(page, game, mm);
    if (mm.state.ts !== 'question') throw new Error(`expected a question, the turn state is ${mm.state.ts}`);
    const unit = await unitPx(page, 'u');
    let c = await readCard(page);
    checkSheet(ctx, label, c, unit, PHONE_TOP_INSET);
    note({ preset: 'phone', frame: c.frame && { top: +c.frame.top.toFixed(1), width: +c.frame.width.toFixed(1), height: +c.frame.height.toFixed(1) } });
    const reveal = button(c, QUESTION_UI.showAnswer);
    const cont = button(c, QUESTION_UI.continue);
    ctx.check(`${label}: the reveal button is inside the window`, reveal !== null && inWindow(reveal.box, c), reveal ? say(reveal.box) : 'missing');
    ctx.check(`${label}: Continue is inside the window`, cont !== null && inWindow(cont.box, c), cont ? say(cont.box) : 'missing');
    ctx.check(`${label}: Continue sits in the footer`, cont !== null && c.footer !== null && cont.box.top >= c.footer.top - EDGE && cont.box.bottom <= c.footer.bottom + EDGE, `footer ${say(c.footer)}`);

    // Escape, twice (a second Escape can close a dialog whose cancel was refused), leaves the card open.
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await settle(page);
    c = await readCard(page);
    ctx.check(`${label}: Escape leaves the card open`, c.open === true && c.shell === 'sheet', `open ${c.open}`);

    // A tap on the dimmed strip above the sheet leaves it open.
    const stripY = Math.round(c.frame.top / 2);
    const midX = Math.round(c.win.width / 2);
    await page.touchscreen.tap(midX, stripY);
    await settle(page);
    c = await readCard(page);
    ctx.check(`${label}: a tap on the dimmed strip leaves the card open`, c.open === true, `tapped at ${midX},${stripY}; open ${c.open}`);

    // A touch drag on the strip does not reach the board behind it.
    const before = c.stageTransform;
    const y0 = Math.max(8, Math.round(c.frame.top * 0.2));
    const stepY = Math.max(2, Math.floor((c.frame.top * 0.8 - y0) / 10));
    const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    await touch('touchStart', midX, y0);
    for (let i = 1; i <= 10; i++) await touch('touchMove', midX, y0 + i * stepY);
    await touch('touchEnd');
    await page.waitForTimeout(150);
    await settle(page);
    c = await readCard(page);
    ctx.check(`${label}: a touch drag on the dimmed strip does not move the board`, before !== null && c.stageTransform === before, `before ${before}; after ${c.stageTransform}`);
    ctx.check(`${label}: the card is still open after the drag`, c.open === true, `open ${c.open}`);

    // One Continue closes the card and passes the turn.
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.continue }).click();
    mm.cont();
    await dismissHandoff(page);
    await page.locator('dialog[data-shell]').waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
    await settle(page);
    c = await readCard(page);
    const vm = viewModel(mm.state);
    const current = c.chips.map((v, i) => (v === 'true' ? i : -1)).filter((i) => i >= 0);
    ctx.check(`${label}: one Continue closes the card`, c.shell === null, `data-shell ${c.shell}`);
    ctx.check(`${label}: the turn passed to ${vm.players[vm.cur].name}`, current.length === 1 && current[0] === vm.cur, `aria-current on chip(s) ${JSON.stringify(current)}, want ${vm.cur}`);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Laptop, projector and a phone on its side: the first question opens as the centered overlay, wider than the old
// 560px cap on the big screens, inside the window, with its type on the room's scale.
async function overlay(ctx, game, preset) {
  const label = `${preset} overlay`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await playTo(page, game, mm);
    if (mm.state.ts !== 'question') throw new Error(`expected a question, the turn state is ${mm.state.ts}`);
    const c = await readCard(page);
    const f = c.frame;
    ctx.check(`${label}: the card is an open dialog in the overlay shell`, c.open === true && c.shell === 'overlay', `open ${c.open}, data-shell ${c.shell}`);
    ctx.check(`${label}: the card lies inside the window`, inWindow(f, c), say(f));
    const cont = button(c, QUESTION_UI.continue);
    ctx.check(`${label}: Continue is inside the window`, cont !== null && inWindow(cont.box, c), cont ? say(cont.box) : 'missing');
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
    note({ preset, frame: f && { left: +f.left.toFixed(1), top: +f.top.toFixed(1), width: +f.width.toFixed(1), height: +f.height.toFixed(1) }, headingPx: c.headingPx, quipPx: c.quipPx });
    if (preset === 'phoneWide') return;
    // The overlay's scrim pads 60u at the top and 16u on the other sides (user decision 1A, 2026-12-07), so the card is
    // centered in the box below the dialog's Sound button: 22u below the window's middle.
    const uPx = await unitPx(page, 'u');
    const midY = (60 * uPx + (c.win.height - 16 * uPx)) / 2;
    const dx = f === null ? Infinity : (f.left + f.right) / 2 - c.win.width / 2;
    const dy = f === null ? Infinity : (f.top + f.bottom) / 2 - midY;
    ctx.check(`${label}: the card is centered (across the window, and down the space below the Sound button) within 2px`, Math.abs(dx) <= 2 && Math.abs(dy) <= 2, `off center by ${dx.toFixed(1)}, ${dy.toFixed(1)}`);
    ctx.check(`${label}: the card is wider than the old 560px cap`, f !== null && f.width > 560, f ? `${f.width.toFixed(1)}px wide` : 'missing');
    const tu = await unitPx(page, 't');
    ctx.check(`${label}: the question heading is 24 text units (${(24 * tu).toFixed(1)}px)`, c.headingPx !== null && Math.abs(c.headingPx - 24 * tu) <= 1, `${c.headingPx}px`);
    ctx.check(`${label}: body text is 18 text units (${(18 * tu).toFixed(1)}px)`, c.quipPx !== null && Math.abs(c.quipPx - 18 * tu) <= 1, `${c.quipPx}px`);
    if (preset === 'projector') ctx.check(`${label}: at 1080p the heading is 43.2px`, c.headingPx !== null && Math.abs(c.headingPx - 43.2) <= 1, `${c.headingPx}px`);
  } finally {
    await context.close();
  }
}

// Tab from the focused control; returns the focused element's text and whether it is inside the card dialog.
async function tabTo(page) {
  await page.keyboard.press('Tab');
  return page.evaluate(() => {
    const a = document.activeElement;
    const d = document.querySelector('dialog[data-shell]');
    return { text: a ? a.textContent : null, inDialog: d && a ? d.contains(a) : false };
  });
}

// The longest card on one preset: open it, check the pick state (phone only), answer right, open Go deeper, measure.
// large switches Large text on at setup (the overflow group runs it so).
export async function longest(ctx, game, preset, { large = false } = {}) {
  const label = `${preset} longest card${large ? ' with Large text' : ''}`;
  const phone = preset === 'phone' || preset === 'phoneSmall';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz, large });
    if (large) ctx.check(`${label}: Large text is on`, (await page.locator('[data-screen][data-large-text="on"]').count()) === 1);
    await playTo(page, game, mm);
    const q = mm.state.question;
    const key = q && (q.kind === 'pool' ? `pool:${q.pid}` : `fixed:${q.at}`);
    if (mm.state.ts !== 'question' || key !== game.card.key) throw new Error(`expected card ${game.card.key}, the page is at ${key}`);
    let c = await readCard(page);
    ctx.check(`${label}: the card opens in the pick state`, c.state === 'pick', `data-card-state ${c.state}`);

    if (preset === 'phone') {
      const card = await page.evaluate(() => [...document.querySelectorAll('dialog[data-shell] [role="group"] button')].map((b) => b.textContent));
      ctx.check(`${label} pick: focus starts on option A`, c.active !== null && c.active.tag === 'BUTTON' && c.active.text === card[0], `focused ${JSON.stringify(c.active)}`);
      const want = [card[1], card[2], QUIZ_UI.pass];
      const seen = [];
      for (let i = 0; i < want.length; i++) seen.push(await tabTo(page));
      ctx.check(
        `${label} pick: Tab visits B, C and Pass in order inside the dialog`,
        seen.length === 3 && seen.every((s, i) => s.inDialog && s.text === want[i]),
        JSON.stringify(seen),
      );
    }

    const right = mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(right).click();
    mm.answer(right);
    await page.locator('dialog[data-shell][data-quiz-result="correct"]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    c = await readCard(page);
    ctx.check(`${label}: after the pick focus is on the result line`, c.active !== null && c.active.tag === 'P' && c.active.text === QUIZ_UI.result.correct && c.active.inBody, `focused ${JSON.stringify(c.active)}`);
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    c = await readCard(page);
    ctx.check(`${label}: the quiz reveal is open with Go deeper expanded`, c.state === 'deeper', `data-card-state ${c.state}`);
    const cont = button(c, QUESTION_UI.continue);
    ctx.check(`${label}: Continue is inside the window`, cont !== null && inWindow(cont.box, c), cont ? say(cont.box) : 'missing');
    ctx.check(`${label}: the footer is inside the window`, inWindow(c.footer, c), say(c.footer));
    ctx.check(`${label}: the card lies inside the window`, inWindow(c.frame, c), say(c.frame));
    note({ preset, longest: game.card.id, frame: c.frame && { top: +c.frame.top.toFixed(1), height: +c.frame.height.toFixed(1) }, body: c.bodyScroll });

    if (phone) {
      checkSheet(ctx, label, c, await unitPx(page, 'u'), preset === 'phone' ? PHONE_TOP_INSET : 0);
      const b = c.bodyScroll;
      ctx.check(`${label}: the card body is taller than its box, so it scrolls`, b !== null && b.height > b.client, b ? `scrollHeight ${b.height}, clientHeight ${b.client}` : 'missing');
      await page.mouse.move(Math.round((c.body.left + c.body.right) / 2), Math.round((c.body.top + c.body.bottom) / 2));
      await page.mouse.wheel(0, 300);
      await page.waitForFunction((top) => {
        const f = document.querySelector('dialog[data-shell] [data-card-state]');
        return f && f.children[1].scrollTop !== top;
      }, b ? b.top : 0, { timeout: 3000 }).catch(() => {});
      await settle(page);
      const after = await readCard(page);
      ctx.check(`${label}: a wheel over the body scrolls the body`, after.bodyScroll !== null && b !== null && after.bodyScroll.top !== b.top, `scrollTop ${b && b.top} then ${after.bodyScroll && after.bodyScroll.top}`);
      ctx.check(`${label}: the page and the root do not scroll`, after.pageScroll === 0 && (after.rootScroll === null || after.rootScroll === 0), `page ${after.pageScroll}, root ${after.rootScroll}`);
      const cont2 = button(after, QUESTION_UI.continue);
      ctx.check(`${label}: after the scroll Continue is still inside the window`, cont2 !== null && inWindow(cont2.box, after), cont2 ? say(cont2.box) : 'missing');
    }
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The answer tags (D-15, D-16): Brother Adam's card in Quiz mode. Before a pick nothing is tagged; after a pick of the
// "No grace needed" option every row wears one of the five tags, exactly one row is the answer, each chip reads its
// tag's label, the picked wrong row is neutral and never red, and the pick shows its name and its Dort citation.
const TAG_WORDS = ['answer', 'heresy', 'error', 'common', 'tradition'];
const rgbOf = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};
const channels = (css) => (css.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const neutral = (css) => {
  const [r, g, b] = channels(css);
  return Math.max(r, g, b) - Math.min(r, g, b) <= 25;
};

// Plan 06.1-07 (D-07): the card is glass, its 3px top bar is the space's color, the three option rows are at least 56u
// high with 12u corners, a faint fill, a 1px EDGE_GOLD border and a round letter chip with a 1px ACCENT border and a
// Cinzel letter; hover turns the border ACCENT and the fill gold and leaves the text color alone.
const cssColor = (css) => (css.match(/[\d.]+/g) || []).map(Number);
const sameColor = (a, b) => {
  const x = cssColor(a);
  const y = cssColor(b);
  return x.length >= 3 && y.length >= 3 && x.slice(0, 3).every((v, i) => v === y[i]) && (x[3] ?? 1) === (y[3] ?? 1);
};
const toRgb = (hex) => rgbOf(hex);
// EDGE_GOLD and the gold fill as the browser reports them.
const EDGE_GOLD_CSS = EDGE_GOLD.replace(/,/g, ', ');
async function glass(ctx, label, page, q) {
  const unit = await unitPx(page, 'u');
  const spaceColor = SPACES[q.at].color;
  // The Draw tap leaves the pointer over the third row once the card opens, and a page that repaints every frame (the 3D
  // tiers) applies that hover at once, so the resting style must be read with the pointer elsewhere.
  await page.mouse.move(0, 0);
  await page.waitForFunction(() => ![...document.querySelectorAll('dialog[open] [data-option-row]')].some((b) => b.matches(':hover, :active')), null, { timeout: 4000 });
  await settle(page);
  const read = await page.evaluate(() => {
    const d = document.querySelector('dialog[open][data-shell]');
    const frame = d ? d.querySelector('[data-card-state]') : null;
    const bar = frame ? frame.querySelector('[data-top-bar]') : null;
    const fcs = frame ? getComputedStyle(frame) : null;
    const bcs = bar ? getComputedStyle(bar) : null;
    const rows = [...(d ? d.querySelectorAll('[data-option-row]') : [])].map((b) => {
      const cs = getComputedStyle(b);
      const chip = b.firstElementChild;
      const ccs = chip ? getComputedStyle(chip) : null;
      return {
        minHeight: parseFloat(cs.minHeight),
        height: b.getBoundingClientRect().height,
        radius: parseFloat(cs.borderTopLeftRadius),
        borderWidth: cs.borderTopWidth,
        borderColor: cs.borderTopColor,
        fill: cs.backgroundColor,
        color: cs.color,
        chipW: chip ? chip.getBoundingClientRect().width : 0,
        chipH: chip ? chip.getBoundingClientRect().height : 0,
        chipRadius: ccs ? ccs.borderTopLeftRadius : null,
        chipBorder: ccs ? ccs.borderTopWidth + ' ' + ccs.borderTopColor : null,
        chipFamily: ccs ? ccs.fontFamily : null,
        chipWeight: ccs ? ccs.fontWeight : null,
      };
    });
    const h2 = frame ? frame.querySelector('h2') : null;
    const hcs = h2 ? getComputedStyle(h2) : null;
    const hatch = frame ? [...frame.children].some((c) => c.getAttribute('aria-hidden') === 'true' && !c.hasAttribute('data-top-bar') && getComputedStyle(c).backgroundImage !== 'none') : false;
    return {
      frameBorder: fcs ? fcs.borderTopWidth + ' ' + fcs.borderTopColor : null,
      frameRadius: fcs ? fcs.borderTopLeftRadius : null,
      frameBg: fcs ? fcs.backgroundColor : null,
      barWidth: bcs ? bcs.borderTopWidth : null,
      barColor: bcs ? bcs.borderTopColor : null,
      barTop: bar && frame ? Math.abs(bar.getBoundingClientRect().top - frame.getBoundingClientRect().top - parseFloat(fcs.borderTopWidth)) : null,
      rows,
      nameFamily: hcs ? hcs.fontFamily : null,
      nameColor: hcs ? hcs.color : null,
      hatch,
    };
  });
  ctx.check(`${label}: the frame is glass with a 1px EDGE_GOLD border and 16u corners (top corners only on a sheet)`, read.frameBorder === `1px ${EDGE_GOLD_CSS}` && Math.abs(parseFloat(read.frameRadius) - 16 * unit) <= 0.6, `${read.frameBorder} radius ${read.frameRadius}`);
  ctx.check(`${label}: the frame is CARD glass (alpha 0.94) and carries no hatch layer`, sameColor(read.frameBg, 'rgba(12, 10, 16, 0.94)') && read.hatch === false, `${read.frameBg} hatch ${read.hatch}`);
  ctx.check(`${label}: the 3px top bar is the space's color (${spaceColor}) at the top edge of the frame`, read.barWidth === '3px' && read.barColor === toRgb(CHX[spaceColor]) && read.barTop !== null && read.barTop <= 0.6, `${read.barWidth} ${read.barColor}, offset ${read.barTop}`);
  ctx.check(`${label}: the space name is Cinzel in ACCENT`, read.nameFamily !== null && /^"?Cinzel/.test(read.nameFamily) && read.nameColor === toRgb(ACCENT), `${read.nameFamily} ${read.nameColor}`);
  ctx.check(`${label}: there are three option rows`, read.rows.length === 3, `${read.rows.length}`);
  ctx.check(`${label}: each option row is at least 56u high with 12u corners, a faint fill and a 1px EDGE_GOLD border`, read.rows.length === 3 && read.rows.every((r) => r.minHeight >= 56 * unit - 0.6 && r.height >= 56 * unit - 0.6 && Math.abs(r.radius - 12 * unit) <= 0.6 && r.borderWidth === '1px' && r.borderColor === EDGE_GOLD_CSS && sameColor(r.fill, 'rgba(255, 255, 255, 0.04)')), JSON.stringify(read.rows.map((r) => [r.minHeight, r.height, r.radius, r.borderWidth, r.borderColor, r.fill])));
  ctx.check(`${label}: each letter chip is 32u round with a 1px ACCENT border and a Cinzel 700 letter`, read.rows.length === 3 && read.rows.every((r) => Math.abs(r.chipW - 32 * unit) <= 0.6 && Math.abs(r.chipH - 32 * unit) <= 0.6 && r.chipBorder === `1px ${toRgb(ACCENT)}` && /^"?Cinzel/.test(r.chipFamily || '') && r.chipWeight === '700' && (r.chipRadius === '50%' || parseFloat(r.chipRadius) >= 16 * unit - 0.6)), JSON.stringify(read.rows.map((r) => [r.chipW, r.chipH, r.chipBorder, r.chipFamily, r.chipRadius])));
  // Hover: the border goes to ACCENT and the fill to gold 0.12; the text color does not move.
  const row = page.locator('dialog[open] [data-option-row]').first();
  const before = await row.evaluate((b) => getComputedStyle(b).color);
  await row.hover();
  await settle(page);
  const hot = await row.evaluate((b) => {
    const cs = getComputedStyle(b);
    return { border: cs.borderTopColor, fill: cs.backgroundColor, color: cs.color };
  });
  ctx.check(`${label}: hovering an option row turns its border ACCENT and its fill gold 0.12 and leaves the text color`, hot.border === toRgb(ACCENT) && sameColor(hot.fill, 'rgba(217, 180, 106, 0.12)') && hot.color === before, JSON.stringify(hot));
  await page.mouse.move(0, 0);
}

async function tags(ctx, game, preset) {
  const label = `${preset} answer tags`;
  const adam = QUESTIONS[8].quiz.options;
  const pelagian = adam[2];
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await playTo(page, game, mm);
    const q = mm.state.question;
    ctx.check(`${label}: the game is on Brother Adam's card`, mm.state.ts === 'question' && q && q.kind !== 'pool' && q.at === 8, `ts ${mm.state.ts}, at ${q && q.at}`);
    ctx.check(`${label}: in the pick state, nothing is tagged`, (await page.locator('dialog[open] [data-tag], dialog[open] [data-tag-chip]').count()) === 0);
    await glass(ctx, label, page, q);

    const texts = await page.evaluate(() => [...document.querySelectorAll('dialog[open] [role="group"] button')].map((b) => b.textContent));
    const pick = texts.findIndex((t) => t.includes(pelagian.text));
    ctx.check(`${label}: the "No grace needed" option is on the card`, pick >= 0, JSON.stringify(texts));
    if (pick < 0) return;
    await page.locator('dialog[open] [role="group"] button').nth(pick).click();
    mm.answer(pick);
    await page.locator('dialog[data-shell][data-quiz-result="wrong"]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);

    const rows = await page.evaluate(() =>
      [...document.querySelectorAll('dialog[open] li[data-tag]')].map((li) => {
        const chip = li.querySelector('[data-tag-chip]');
        const cs = getComputedStyle(li);
        return {
          tag: li.getAttribute('data-tag'),
          correct: li.getAttribute('data-correct'),
          chipTag: chip ? chip.getAttribute('data-tag-chip') : null,
          chipText: chip ? chip.textContent : null,
          chipColor: chip ? getComputedStyle(chip).color : null,
          line: chip && chip.parentElement ? chip.parentElement.textContent : '',
          text: li.textContent,
          borderColor: cs.borderTopColor,
          borderWidth: cs.borderTopWidth,
          shapes: li.querySelectorAll('svg[aria-hidden="true"]').length,
        };
      }),
    );
    ctx.check(`${label}: all three options are revealed at once, each as a tagged row`, rows.length === 3, `${rows.length} rows`);
    ctx.check(`${label}: every row has one of the five tags`, rows.length === 3 && rows.every((r) => TAG_WORDS.includes(r.tag)), JSON.stringify(rows.map((r) => r.tag)));
    ctx.check(`${label}: exactly one row is the answer, and it is the right row`, rows.filter((r) => r.tag === 'answer').length === 1 && rows.every((r) => (r.tag === 'answer') === (r.correct === 'true')), JSON.stringify(rows.map((r) => [r.tag, r.correct])));
    ctx.check(`${label}: each row has one chip, its label is QUIZ_UI.tags[data-tag], and its shape is aria-hidden`, rows.length === 3 && rows.every((r) => r.chipTag === r.tag && r.chipText === QUIZ_UI.tags[r.tag] && r.shapes === 1), JSON.stringify(rows.map((r) => [r.tag, r.chipText, r.shapes])));
    const hers = rows.find((r) => r.text.includes(pelagian.text));
    ctx.check(`${label}: "No grace needed" is a ${QUIZ_UI.tags.heresy}`, hers !== undefined && hers.tag === 'heresy' && hers.chipText === QUIZ_UI.tags.heresy, JSON.stringify(hers && [hers.tag, hers.chipText]));
    ctx.check(`${label}: the heresy row names ${pelagian.name} and cites ${citeLabel(pelagian.cite)}`, hers !== undefined && hers.line.includes(pelagian.name) && hers.line.includes('(' + citeLabel(pelagian.cite) + ')'), hers ? hers.line : 'missing');
    ctx.check(`${label}: the heresy chip text is the heresy color`, hers !== undefined && hers.chipColor === rgbOf(TAG.heresy.text), hers ? hers.chipColor : 'missing');
    ctx.check(`${label}: the pick carries ${QUIZ_UI.yourPick} on that row and on no other`, hers !== undefined && hers.line.includes(QUIZ_UI.yourPick) && rows.filter((r) => r.line.includes(QUIZ_UI.yourPick)).length === 1);
    ctx.check(`${label}: the picked wrong row has a neutral 1px border, never red`, hers !== undefined && hers.borderWidth === '1px' && neutral(hers.borderColor), hers ? `${hers.borderWidth} ${hers.borderColor}` : 'missing');
    const right = rows.find((r) => r.correct === 'true');
    ctx.check(`${label}: the right row has the 2px green border`, right !== undefined && right.borderWidth === '2px' && right.borderColor === rgbOf(RIGHT_ROW_BORDER), right ? `${right.borderWidth} ${right.borderColor}` : 'missing');
    const trad = rows.find((r) => r.tag === 'tradition');
    ctx.check(`${label}: the Arminian row reads ${QUIZ_UI.tags.tradition} and ${QUIZ_UI.traditionName.arminian}, never heresy or error`, trad !== undefined && trad.line.includes(QUIZ_UI.traditionName.arminian) && !/heresy|error/i.test(trad.line), trad ? trad.line : 'missing');
    ctx.check(`${label}: no wrong row has a colored border, so none is red`, rows.filter((r) => !neutral(r.borderColor) && r.correct !== 'true').length === 0, JSON.stringify(rows.map((r) => r.borderColor)));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function card(ctx) {
  const first = findScenario('firstQuestion');
  if (!first) throw new Error('no firstQuestion scenario');
  const adam = findScenario('adamCard');
  if (!adam) throw new Error('no adamCard scenario');
  for (const preset of ['laptop', 'phone']) await tags(ctx, adam, preset);
  await phoneSheet(ctx, first);
  for (const preset of ['laptop', 'projector', 'phoneWide']) await overlay(ctx, first, preset);
  const long = findScenario('longestCard');
  if (!long || !long.card) throw new Error('no longestCard scenario');
  for (const preset of ['phoneSmall', 'phone', 'laptop', 'projector']) await longest(ctx, long, preset);
  if (process.env.CARD_NOTES) console.log(JSON.stringify({ notes: NOTES }));
}
