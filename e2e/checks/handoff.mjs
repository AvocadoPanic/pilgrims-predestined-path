// Handoff group (LAY-05, D-11 to D-13): on a phone, at the start of every turn a full-screen dialog in the next
// pilgrim's field color names who plays next; it ignores taps for its first 400ms, a later tap shows the board with
// focus on the deck, and it never draws. The reducer runs beside the page (the mirror driver in e2e/seeds.mjs), so
// every check knows which pilgrim the handoff must name and which recap line it must show.
import { mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { PLAY, SETUP } from '../../src/content/copy.js';
import { PILGRIMS } from '../../src/ui/tokens.js';
import { viewModel } from '../../src/layout/viewModel.js';

const OPEN = 'dialog[data-handoff][open]';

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
        anyCardOpen: document.querySelector('dialog[data-shell][open]') !== null,
      };
    },
    { lastTurn: PLAY.lastTurn },
  );

// The play screen behind the handoff: the turn message, whether the deck is there, and where focus is.
const readPlay = (page) =>
  page.evaluate(() => {
    const root = document.querySelector('[data-screen]');
    const message = root ? root.querySelector('p[aria-live="polite"]') : null;
    const deck = document.querySelector('#draw-card');
    return {
      message: message ? message.textContent : null,
      deck: deck !== null && deck.getBoundingClientRect().height > 0,
      focus: document.activeElement ? document.activeElement.id : null,
      openDialogs: document.querySelectorAll('dialog[open]').length,
    };
  });

// Presses Start on the setup screen without dismissing the handoff it opens.
async function start(page, numP) {
  await page.getByRole('button', { name: String(numP), exact: true }).click();
  await page.getByRole('button', { name: SETUP.start }).click();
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
  ctx.check(`${label}: the token disc shows ${id + 1}`, h.disc === String(id + 1), `disc ${JSON.stringify(h.disc)}`);
  ctx.check(`${label}: the handoff says ${JSON.stringify(PLAY.passTo(p.name))} and the hint`, h.text.includes(PLAY.passTo(p.name)) && h.text.includes(PLAY.handoffHint), JSON.stringify(h.text));
  ctx.check(`${label}: the new current pilgrim in the mirror is ${p.name}`, mm.state.cur === id, `mirror cur ${mm.state.cur}`);
  ctx.check(`${label}: focus is on the handoff's surface button`, h.focusOnButton);
  ctx.check(`${label}: no question card is open with it`, !h.anyCardOpen);
  if (recap === null) ctx.check(`${label}: no recap block before the first turn`, !h.hasLastTurn && h.recap === null, `recap ${JSON.stringify(h.recap)}`);
  else ctx.check(`${label}: the recap is ${JSON.stringify(recap)}`, h.hasLastTurn && h.recap === recap, `label shown ${h.hasLastTurn}, recap ${JSON.stringify(h.recap)}`);
}

// Start, the tap guard, a dismissal that does not draw, then a plain landing passed with the Pass-to button.
async function firstTurns(ctx, preset) {
  const code = plainFirst(2);
  ctx.check(`${preset}: a deck whose first draw is a plain landing was found`, code !== null);
  if (code === null) return;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: code });
  const label = `${preset} handoff`;
  try {
    const mm = mirror({ code, numP: 2 });
    await start(page, 2);
    const opened = await waitOpen(page, 0);
    ctx.check(`${label}: after Start a handoff for pilgrim 0 is open`, opened);
    if (!opened) return;
    checkShown(ctx, `${label} after Start`, await readHandoff(page), mm, 0, { recap: null });

    // A tap at once is ignored; one after 450ms closes the handoff.
    await page.locator(`${OPEN} > button`).tap();
    await page.waitForTimeout(300);
    let h = await readHandoff(page);
    ctx.check(`${label}: a tap at once leaves the handoff open 300ms later (tap guard)`, h.open && h.id === '0');
    await page.waitForTimeout(450);
    await page.locator(`${OPEN} > button`).tap();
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
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function handoff(ctx) {
  await firstTurns(ctx, 'phone');
}
