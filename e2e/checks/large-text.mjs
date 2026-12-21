// Large text group (LAY-03, D-15, D-16): one switch makes the text unit a third larger than the layout unit, so every
// word on the page and the board itself (the camera zoom is written in text units) grow by 1.3333, while gaps and
// control frames keep their size.
//
// Parts, on the 390 by 844 phone and the 1920 by 1080 projector:
//   from setup: the switch is the second switch on setup and off; a tap turns it on, the text unit becomes 1.3333
//     layout units, Body text grows by 1.3333; after Start the turn message is 18 text units, the board stage is
//     1.75 text units per board unit, the smallest board labels are big enough and the active token is centered.
// On the 3D tiers (High and Low, which the board wrapper's data-tier says) the board is not an SVG stage: its growth is the
// camera pushing in to CAMERA.largeFactor of its distance (data-camera-distance, D-12), and its smallest words, the space
// plates and the pilgrim markers, follow the text unit at Label size (UI-SPEC "Large text"); the active marker is framed by
// the UI-SPEC Camera rule (central 40 percent across, 35 to 75 percent down). Classic keeps the SVG checks above.
// Part "remembered" (07-09, BIB-05, D-09): on the phone, turning Large text on stores the exact string "on" under ppp:large; after
// a reload the first screen root the page paints already says data-large-text on with the larger text unit, and the setup
// switch reads on, with no flash of the normal size; turning it off stores "off" and the next reload reads off. A foreign
// stored value reads off.
// LARGE_NOTES=1 prints the measured sizes as one JSON line before the group line.
import { startGame, draw, passTurn, continueCard, dismissHandoff, unitPx } from '../lib/harness.mjs';
import { mirror } from '../seeds.mjs';
import { TEXT_MUTED } from '../../src/ui/tokens.js';
import { encodeSeed } from '../../src/game/seedCode.js';
import { SETUP, QUIZ_UI, SETTINGS, PLAY, QUESTION_UI, FLAVORS, CARD, cardLabel } from '../../src/content/copy.js';
import { viewModel } from '../../src/layout/viewModel.js';
import { CAMERA } from '../../src/board3d/cameraRig.js';
import { WRAPPER, restingLayer, markerShare, framed } from './cinematic.mjs';

const RATIO = 1.3333;
const RATIO_TOLERANCE = 0.01;
const BOARD_W = 920;
const ZOOM = 1.75;
const ZOOM_TOLERANCE = 0.03;
const FONT_TOLERANCE = 1;
// How far from the middle of the view the active token may sit, as a share of the view, on each axis.
const CENTER_SHARE = 0.1;
const EDGE_PX = 1;
// Body text with Large text on (18 text units): 24px on the phone, 43.2px at 1080p.
const LARGE_BODY = { phone: 24, projector: 43.2 };
// The board's 7-unit landmark labels with Large text on must be at least this high (7 * 1.75 * 1.3333 on the phone).
const LEAST_LABEL = { phone: 16, projector: 28 };
// Label size in text units: a plate or a pilgrim marker on the 3D road (SIZE.label in src/ui/tokens.js:31).
const LABEL_T = 14;
// How far the read camera distance may sit from the expected one, in world units, and the ratio's own tolerance.
const DISTANCE_TOLERANCE = 0.02;
const DISTANCE_RATIO_TOLERANCE = 0.01;

const NOTES = {};
const note = (key, value) => {
  NOTES[key] = value;
};

// Two frames, so sizes read afterwards belong to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const near = (a, b, tol) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= tol;
const r2 = (n) => (typeof n === 'number' ? Math.round(n * 100) / 100 : n);

// The setup screen: the switches, the root's large-text flag and the epigraph quote's font size (a Body paragraph).
const readSetup = (page) =>
  page.evaluate((quote) => {
    const root = document.querySelector('[data-screen="setup"]');
    if (!root) return null;
    const switches = [...root.querySelectorAll('button[role="switch"]')].map((b) => ({ text: b.textContent, checked: b.getAttribute('aria-checked') }));
    const p = [...root.querySelectorAll('p')].find((el) => el.textContent === quote) || null;
    return { large: root.getAttribute('data-large-text'), switches, bodyPx: p ? parseFloat(getComputedStyle(p).fontSize) : null };
  }, SETUP.epigraph.quote);

// The play screen: the turn message's size, the board stage, the smallest board labels and the active token.
const readPlay = (page) =>
  page.evaluate((muted) => {
    const root = document.querySelector('[data-screen]');
    const view = document.querySelector('[data-camera-target]');
    const stage = view ? view.firstElementChild : null;
    const message = root ? root.querySelector('p[aria-live="polite"]') : null;
    const labels = view ? [...view.querySelectorAll(`svg text[font-size="7"][fill="${muted}"]`)].map((t) => t.getBoundingClientRect().height) : [];
    const disc = view ? view.querySelector('[data-token][data-active="true"] circle') : null;
    const v = view ? view.getBoundingClientRect() : null;
    const s = stage ? stage.getBoundingClientRect() : null;
    const d = disc ? disc.getBoundingClientRect() : null;
    const left = v ? v.left + view.clientLeft : 0;
    const top = v ? v.top + view.clientTop : 0;
    return {
      large: root ? root.getAttribute('data-large-text') : null,
      messagePx: message ? parseFloat(getComputedStyle(message).fontSize) : null,
      stageW: s ? s.width : null,
      labelCount: labels.length,
      leastLabel: labels.length > 0 ? Math.min(...labels) : 0,
      cam: view && s
        ? { w: view.clientWidth, h: view.clientHeight, x: s.left - left, y: s.top - top, sw: s.width, sh: s.height, token: d ? { x: d.left + d.width / 2 - left, y: d.top + d.height / 2 - top } : null }
        : null,
    };
  }, TEXT_MUTED);

// One axis: the token is near the middle of the view, or the stage is centered (smaller than the view), or the view
// is at a board edge on the token's side.
function axisOk(tokenAt, view, stageAt, stageSize) {
  const off = tokenAt - view / 2;
  if (Math.abs(off) <= CENTER_SHARE * view) return true;
  if (stageSize <= view) return Math.abs(stageAt - (view - stageSize) / 2) <= EDGE_PX;
  if (Math.abs(stageAt) <= EDGE_PX) return off < 0 && tokenAt >= 0;
  if (Math.abs(stageAt - (view - stageSize)) <= EDGE_PX) return off > 0 && tokenAt <= view;
  return false;
}
const centered = (c) => c !== null && c.token !== null && axisOk(c.token.x, c.w, c.x, c.sw) && axisOk(c.token.y, c.h, c.y, c.sh);
const sayCam = (c) =>
  c === null ? 'no board viewport' : `view ${c.w} by ${c.h}, stage at ${r2(c.x)}, ${r2(c.y)}, ` + (c.token ? `token at ${r2(c.token.x)}, ${r2(c.token.y)}` : 'no active token');

// Waits until the camera has no running transition, then two frames.
async function camRest(page) {
  await page
    .waitForFunction(() => {
      const v = document.querySelector('[data-camera-target]');
      const s = v ? v.firstElementChild : null;
      return s !== null && s.getAnimations().filter((a) => a.playState === 'running').length === 0;
    }, null, { timeout: 4000 })
    .catch(() => {});
  await settle(page);
}

// The board checks shared by every part: the stage is 1.75 text units per board unit, the smallest labels are high
// enough, and the active token is in the middle of the view.
function checkBoard(ctx, label, p, tPx, leastLabel) {
  const zoom = p.stageW === null ? null : p.stageW / BOARD_W;
  ctx.check(
    `${label}: the board stage is ${ZOOM} text units per board unit (${r2(ZOOM * tPx)}px)`,
    zoom !== null && near(zoom, ZOOM * tPx, ZOOM_TOLERANCE),
    `stage ${r2(p.stageW)}px wide gives ${zoom === null ? 'none' : zoom.toFixed(4)}px per board unit`,
  );
  ctx.check(`${label}: a 7-unit board label is at least ${leastLabel}px high`, p.labelCount > 0 && p.leastLabel >= leastLabel, `${p.labelCount} label(s), the shortest ${r2(p.leastLabel)}px`);
  ctx.check(`${label}: the active token is in the middle of the view, or the view is at a board edge`, centered(p.cam), sayCam(p.cam));
}

// The tier the board wrapper says it draws at ('high', 'low' or 'classic'), or null with no board.
const boardTier = (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    return el ? el.getAttribute('data-tier') : null;
  }, WRAPPER);
const is3D = (tier) => tier === 'high' || tier === 'low';

// The 3D board at rest on the active pilgrim's space, then the camera distance the wrapper says. The attribute is
// refreshed at most every 250 ms, so the read waits that long after the view is at rest.
async function restAt3D(page, space) {
  const L = await restingLayer(page, space);
  await page.waitForTimeout(600);
  return L;
}
const readDistance = (page) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const text = el ? el.getAttribute('data-camera-distance') : null;
    return text === null ? null : Number(text);
  }, WRAPPER);

// The computed font sizes, in px, of the pilgrim markers and the space plates inside the 3D wrapper, and the active marker's.
const readLabels3D = (page) =>
  page.evaluate((sel) => {
    const wrap = document.querySelector(sel);
    const px = (n) => parseFloat(getComputedStyle(n).fontSize);
    const markers = wrap ? [...wrap.querySelectorAll('[data-marker]')] : [];
    const plates = wrap ? [...wrap.querySelectorAll('[data-plate]')] : [];
    const active = markers.find((n) => n.getAttribute('data-active') === 'true') || null;
    return { markers: markers.map(px), plates: plates.map(px), active: active ? px(active) : null };
  }, WRAPPER);

// The 3D board's three play checks: the camera has pushed in, every plate and marker is Label size, the active marker is framed.
function checkBoard3D(ctx, label, preset, tPx, d, labels, L) {
  const wide = preset !== 'phone';
  const expected = (wide ? CAMERA.wide.distance : CAMERA.phone.distance) * CAMERA.largeFactor;
  ctx.check(
    `${label}: the 3D camera is ${r2(expected)} wu from the pilgrim (CAMERA.${wide ? 'wide' : 'phone'}.distance x ${CAMERA.largeFactor})`,
    d !== null && near(d, expected, DISTANCE_TOLERANCE),
    `data-camera-distance ${d}`,
  );
  const want = LABEL_T * tPx;
  const sizes = [...labels.markers, ...labels.plates];
  ctx.check(
    `${label}: every plate and pilgrim marker is Label size, ${LABEL_T} text units (${r2(want)}px), and at least ${LEAST_LABEL[preset]}px`,
    labels.markers.length > 0 && sizes.every((px) => near(px, want, FONT_TOLERANCE) && px >= LEAST_LABEL[preset]),
    `${labels.markers.length} marker(s), ${labels.plates.length} plate(s), sizes ${JSON.stringify(sizes.map(r2))}`,
  );
  const s = markerShare(L);
  ctx.check(`${label}: the active marker is framed (central 40 percent across, 35 to 75 percent down)`, framed(s), JSON.stringify({ s, board: L && L.board }));
}

// From setup: the switch, the unit ratio, Body text, then Start and the play screen.
async function fromSetup(ctx, preset) {
  const label = `${preset} setup`;
  const { page, context, errors } = await ctx.openPage(ctx, preset);
  try {
    await page.waitForSelector('[data-screen="setup"]');
    await settle(page);
    const before = await readSetup(page);
    ctx.check(`${label}: the setup screen is shown`, before !== null);
    if (before === null) return;
    const sw = before.switches[1] || null;
    ctx.check(
      `${label}: the ${SETTINGS.large} switch is the second switch, after ${QUIZ_UI.switchLabel}`,
      before.switches.length >= 2 && before.switches[0].text.startsWith(QUIZ_UI.switchLabel) && sw !== null && sw.text.startsWith(SETTINGS.large),
      JSON.stringify(before.switches.map((s) => s.text)),
    );
    ctx.check(`${label}: the switch starts off and data-large-text is off`, sw !== null && sw.checked === 'false' && before.large === 'off', `aria-checked ${sw && sw.checked}, data-large-text ${before.large}`);
    const u0 = await unitPx(page, 'u');
    const t0 = await unitPx(page, 't');
    ctx.check(`${label}: with the switch off the text unit equals the layout unit`, near(t0, u0, 0.001), `--u ${u0}px, --t ${t0}px`);

    await page.locator('[data-screen="setup"] button[role="switch"]').nth(1).click();
    await settle(page);
    const after = await readSetup(page);
    const u1 = await unitPx(page, 'u');
    const t1 = await unitPx(page, 't');
    ctx.check(`${label}: a tap turns the switch on and data-large-text on`, after.switches[1].checked === 'true' && after.large === 'on', `aria-checked ${after.switches[1].checked}, data-large-text ${after.large}`);
    ctx.check(`${label}: the text unit is ${RATIO} layout units`, near(t1 / u1, RATIO, RATIO_TOLERANCE), `--t ${t1}px over --u ${u1}px is ${(t1 / u1).toFixed(4)}`);
    ctx.check(`${label}: the layout unit is unchanged`, near(u1, u0, 0.001), `--u ${u0}px then ${u1}px`);
    ctx.check(
      `${label}: Body text grew by ${RATIO} to ${LARGE_BODY[preset]}px`,
      near(after.bodyPx, before.bodyPx * RATIO, FONT_TOLERANCE) && near(after.bodyPx, LARGE_BODY[preset], FONT_TOLERANCE),
      `${before.bodyPx}px then ${after.bodyPx}px`,
    );
    note(`${preset}.setup`, { u: r2(u0), tOff: r2(t0), tOn: r2(t1), bodyOff: before.bodyPx, bodyOn: after.bodyPx });

    await page.getByRole('button', { name: SETUP.start }).click();
    await page.waitForSelector('#draw-card', { state: 'attached' });
    // The board is a lazy chunk on the 3D tiers: until it loads there is no wrapper to read the tier from (as startGame in
    // the harness waits). Without this wait a projector, which has no handoff to dismiss, read the tier before the chunk
    // mounted and judged the 3D board with the Classic checks.
    await page.waitForSelector(WRAPPER, { state: 'attached', timeout: 20000 }).catch(() => {});
    await dismissHandoff(page);
    // The active pilgrim starts on space 0. A 3D tier waits for the world, the view and the marker to rest there.
    const tier = await boardTier(page);
    const solid = is3D(tier);
    let L = null;
    if (solid) L = await restAt3D(page, 0);
    else await camRest(page);
    const p = await readPlay(page);
    const tPlay = await unitPx(page, 't');
    ctx.check(`${preset} play: data-large-text is still on after Start`, p.large === 'on', `data-large-text ${p.large}`);
    ctx.check(`${preset} play: the turn message is 18 text units (${r2(18 * tPlay)}px)`, near(p.messagePx, 18 * tPlay, FONT_TOLERANCE), `${p.messagePx}px`);
    if (solid) {
      const d = await readDistance(page);
      const labels = await readLabels3D(page);
      checkBoard3D(ctx, `${preset} play`, preset, tPlay, d, labels, L);
      note(`${preset}.play`, { tier, t: r2(tPlay), messagePx: p.messagePx, distance: d, active: labels.active, markers: labels.markers.length, plates: labels.plates.length });
    } else {
      checkBoard(ctx, `${preset} play`, p, tPlay, LEAST_LABEL[preset]);
      note(`${preset}.play`, { t: r2(tPlay), messagePx: p.messagePx, stageW: r2(p.stageW), zoom: r2(p.stageW / BOARD_W), leastLabel: r2(p.leastLabel) });
    }
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The 844 by 390 phone on its side (wide, compact density): the right setup column with Large text on. It is the
// tightest setup arrangement; when the column does not fit, the root is the last-resort scroller, and Start must
// still be reachable and work.
async function compactSetup(ctx) {
  const label = 'phoneWide setup';
  const { page, context, errors } = await ctx.openPage(ctx, 'phoneWide');
  try {
    await page.waitForSelector('[data-screen="setup"]');
    await page.locator('[data-screen="setup"] button[role="switch"]').nth(1).click();
    await settle(page);
    const m = await page.evaluate((start) => {
      const root = document.querySelector('[data-screen="setup"]');
      const side = root.querySelector('[data-setup-side]');
      const controls = root.querySelector('[data-setup-block="controls"]');
      const b = [...root.querySelectorAll('button')].find((el) => el.textContent === start);
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, height: r.height };
      };
      const out = {
        large: root.getAttribute('data-large-text'),
        density: root.getAttribute('data-density'),
        innerHeight: window.innerHeight,
        root: { scrollHeight: root.scrollHeight, clientHeight: root.clientHeight },
        side: { scrollHeight: side.scrollHeight, clientHeight: side.clientHeight, box: box(side) },
        controls: box(controls),
        start: box(b),
      };
      b.scrollIntoView({ block: 'nearest' });
      out.startAfter = box(b);
      out.rootScrollTop = root.scrollTop;
      return out;
    }, SETUP.start);
    note('phoneWide.setup', m);
    ctx.check(`${label}: Large text is on in the wide compact layout`, m.large === 'on' && m.density === 'compact', `data-large-text ${m.large}, data-density ${m.density}`);
    ctx.check(
      `${label}: Start can be brought fully into the window`,
      m.startAfter.top >= -0.5 && m.startAfter.bottom <= m.innerHeight + 0.5 && m.startAfter.height >= 44,
      `Start ${r2(m.startAfter.top)}..${r2(m.startAfter.bottom)} of ${m.innerHeight} after scrolling the root by ${m.rootScrollTop}`,
    );
    await page.getByRole('button', { name: SETUP.start }).click();
    const began = await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: Start begins a game`, began);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The first deck code whose first draw, with two pilgrims, is a plain landing, so the turn ends with a drawn card and
// the Pass-to button on screen.
function plainFirst() {
  for (let s = 1; s <= 2000; s++) {
    const code = encodeSeed(s);
    const m = mirror({ code, numP: 2 });
    const before = m.state.events.length;
    m.draw();
    const added = m.state.events.slice(before);
    if (m.state.ts === 'next' && added.some((e) => e.type === 'move') && !added.some((e) => e.type === 'rest')) return code;
  }
  return null;
}

// Mid-game sizes and what the screen says about the game: the turn message and, on a phone, the Journal row label in
// the bar, or on a wide screen the active standings name in the panel; one fixed 7-unit board label; the pilgrims'
// positions, the active pilgrim, the message and the drawn card's text.
const readMid = (page, pilgrims) =>
  page.evaluate(([pilgrimsLabel, muted]) => {
    const root = document.querySelector('[data-screen]');
    const px = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : null);
    const message = root.querySelector('p[aria-live="polite"]');
    const list = root.querySelector(`ul[aria-label="${pilgrimsLabel}"]`);
    const items = list ? [...list.children] : [];
    const activeRow = items.find((li) => li.getAttribute('aria-current') === 'true') || null;
    const row = root.querySelector('#journal-row');
    // On a wide screen: the name in the active standings row (its grid's second child).
    const name = activeRow && activeRow.firstElementChild ? activeRow.firstElementChild.children[1] : null;
    const labels = [...document.querySelectorAll(`[data-camera-target] svg text[font-size="7"][fill="${muted}"]`)];
    // The drawn card: in the phone and compact action row it is inside the row's first cell; in the wide panel it is
    // the first child of the block that holds it and the Pass-to button.
    const actionRow = root.querySelector('[data-action-row]');
    const holder = actionRow ? actionRow.firstElementChild : [...root.querySelectorAll('aside > div')].find((d) => d.querySelector(':scope > button[data-press], #draw-card')) || null;
    const drawn = holder ? holder.firstElementChild : null;
    const sheet = document.querySelector('dialog[data-sheet="settings"]');
    const sheetTitle = sheet ? sheet.querySelector('h2') : null;
    return {
      large: root.getAttribute('data-large-text'),
      messagePx: px(message),
      barPx: row ? px(row.querySelector('span')) : px(name),
      labelH: labels.length > 0 ? labels[0].getBoundingClientRect().height : null,
      labelText: labels.length > 0 ? labels[0].textContent : null,
      shown: {
        positions: items.map((li) => (li.textContent.match(/#(\d+)/) || [])[1] || null).map(Number),
        active: activeRow ? items.indexOf(activeRow) : null,
        message: message ? message.textContent : null,
        card: drawn ? drawn.textContent : null,
      },
      sheetOpen: sheet !== null && sheet.open,
      sheetTitlePx: px(sheetTitle),
      focus: document.activeElement ? { id: document.activeElement.id, role: document.activeElement.getAttribute('role'), inSheet: sheet !== null && sheet.contains(document.activeElement) } : null,
    };
  }, [pilgrims, TEXT_MUTED]);

// The open question card's heading and Body sizes.
const readCardType = (page) =>
  page.evaluate(() => {
    const frame = document.querySelector('dialog[data-shell][open] [data-card-state]');
    if (!frame) return null;
    const px = (el) => (el ? parseFloat(getComputedStyle(el).fontSize) : null);
    // Body text in the card's first state: the quip (an italic Body paragraph), or else a button in the body
    // (Show the answer); Continue in the footer is Body too.
    const body = frame.children[1];
    const quip = body ? [...body.querySelectorAll('p')].find((p) => getComputedStyle(p).fontStyle === 'italic') : null;
    const bodyButton = body ? body.querySelector('button') : null;
    return {
      headingPx: px(frame.querySelector('h3')),
      bodyPx: px(quip || bodyButton),
      bodyFrom: quip ? 'quip' : bodyButton ? bodyButton.textContent : null,
      continuePx: px(frame.querySelector('button[data-press]')),
    };
  });

// A click at the middle of the Settings button's place on the screen; true when a Settings sheet opened.
async function clickSettingsSpot(page) {
  const b = await page.evaluate(() => {
    const r = document.getElementById('settings-button')?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  });
  if (b === null) return null;
  await page.mouse.click(b.x, b.y);
  await page.waitForTimeout(150);
  return (await page.locator('dialog[data-sheet="settings"]').count()) > 0;
}

// Mid-game: open Settings, switch big type on, and everything grows by 1.3333 with the game left as it was; then the
// next question card is on the text scale, and neither the card nor (on a phone) the handoff lets Settings open.
async function midGame(ctx, preset) {
  const code = plainFirst();
  ctx.check(`${preset} mid-game: a deck whose first draw is a plain landing was found`, code !== null);
  if (code === null) return;
  const label = `${preset} mid-game`;
  const phone = preset === 'phone';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: code });
  try {
    const mm = mirror({ code, numP: 2 });
    await startGame(page, { pilgrims: 2 });
    await draw(page);
    mm.draw();
    // On a 3D tier the board's rest is the view and the active marker settling on the pilgrim's space.
    const solid = is3D(await boardTier(page));
    const space = () => mm.state.players[mm.state.cur].position;
    const rest = () => (solid ? restAt3D(page, space()) : camRest(page));
    await rest();
    const before = await readMid(page, PLAY.pilgrims);
    const tOff = await unitPx(page, 't');
    const markerBefore = solid ? (await readLabels3D(page)).active : null;
    const distBefore = solid ? await readDistance(page) : null;

    await page.locator('#settings-button').click();
    const opened = await page.waitForSelector('dialog[data-sheet="settings"][open]', { timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: the Settings button opens the Settings sheet`, opened);
    if (!opened) return;
    await settle(page);
    const open = await readMid(page, PLAY.pilgrims);
    ctx.check(`${label}: focus is on the sheet's first control, the switch`, open.focus !== null && open.focus.inSheet && open.focus.role === 'switch', JSON.stringify(open.focus));

    await page.locator('dialog[data-sheet="settings"]').getByRole('switch', { name: SETTINGS.large, exact: true }).click();
    await rest();
    const after = await readMid(page, PLAY.pilgrims);
    const tOn = await unitPx(page, 't');
    const markerAfter = solid ? (await readLabels3D(page)).active : null;
    const distAfter = solid ? await readDistance(page) : null;
    const checked = await page.locator('dialog[data-sheet="settings"]').getByRole('switch', { name: SETTINGS.large, exact: true }).getAttribute('aria-checked');
    ctx.check(`${label}: the switch is on, data-large-text is on and the sheet is still open`, checked === 'true' && after.large === 'on' && after.sheetOpen, `aria-checked ${checked}, data-large-text ${after.large}, sheet open ${after.sheetOpen}`);
    ctx.check(`${label}: the text unit grew by ${RATIO}`, near(tOn / tOff, RATIO, RATIO_TOLERANCE), `${tOff}px then ${tOn}px`);
    ctx.check(`${label}: the turn message grew by ${RATIO}`, near(after.messagePx, before.messagePx * RATIO, FONT_TOLERANCE), `${before.messagePx}px then ${after.messagePx}px`);
    ctx.check(
      `${label}: ${phone ? 'the Journal row label in the bar' : 'the active standings name in the panel'} grew by ${RATIO}`,
      near(after.barPx, before.barPx * RATIO, FONT_TOLERANCE),
      `${before.barPx}px then ${after.barPx}px`,
    );
    ctx.check(`${label}: the sheet's own title grew by ${RATIO}`, near(after.sheetTitlePx, open.sheetTitlePx * RATIO, FONT_TOLERANCE), `${open.sheetTitlePx}px then ${after.sheetTitlePx}px`);
    if (solid) {
      // The 3D board has no SVG label: its words are the pilgrim markers, which follow the text unit, and its growth is
      // the camera moving in to CAMERA.largeFactor of its distance.
      ctx.check(
        `${label}: the pilgrim markers are ${RATIO} times larger`,
        markerBefore !== null && markerAfter !== null && near(markerAfter, markerBefore * RATIO, FONT_TOLERANCE),
        `${markerBefore}px then ${markerAfter}px`,
      );
      ctx.check(
        `${label}: the camera moved in to ${CAMERA.largeFactor} of its distance`,
        distBefore !== null && distAfter !== null && near(distAfter / distBefore, CAMERA.largeFactor, DISTANCE_RATIO_TOLERANCE),
        `data-camera-distance ${distBefore} then ${distAfter}`,
      );
    } else {
      ctx.check(
        `${label}: the board label "${before.labelText}" is ${RATIO} times higher`,
        before.labelText === after.labelText && near(after.labelH, before.labelH * RATIO, 2),
        `${r2(before.labelH)}px then ${r2(after.labelH)}px`,
      );
    }
    note(`${preset}.mid`, {
      tOff: r2(tOff),
      tOn: r2(tOn),
      message: [before.messagePx, after.messagePx],
      bar: [before.barPx, after.barPx],
      title: [open.sheetTitlePx, after.sheetTitlePx],
      label: solid ? { marker: [markerBefore, markerAfter], distance: [distBefore, distAfter] } : [r2(before.labelH), r2(after.labelH)],
    });

    await page.keyboard.press('Escape');
    const closed = await page.waitForSelector('dialog[data-sheet="settings"]', { state: 'detached', timeout: 5000 }).then(() => true, () => false);
    const backOnButton = await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'settings-button', null, { timeout: 2000 }).then(() => true, () => false);
    ctx.check(`${label}: Escape closes the Settings sheet`, closed);
    ctx.check(`${label}: focus is back on the Settings button`, backOnButton);

    const vm = viewModel(mm.state);
    const want = {
      positions: vm.players.map((p) => p.position),
      active: vm.cur,
      message: phone ? vm.msg : (vm.passPrefix ? PLAY.passPrefix(vm.passPrefix.name) : '') + vm.msg,
    };
    const shown = (await readMid(page, PLAY.pilgrims)).shown;
    ctx.check(
      `${label}: positions, whose turn and the message equal the mirror after the switch`,
      JSON.stringify(shown.positions) === JSON.stringify(want.positions) && shown.active === want.active && shown.message === want.message,
      `page ${JSON.stringify({ positions: shown.positions, active: shown.active, message: shown.message })}, mirror ${JSON.stringify(want)}`,
    );
    ctx.check(`${label}: the drawn card is the one shown before the switch`, shown.card !== null && shown.card === before.shown.card, `before ${JSON.stringify(before.shown.card)}, after ${JSON.stringify(shown.card)}`);
    ctx.check(`${label}: the screen is unchanged apart from size`, JSON.stringify(shown) === JSON.stringify(before.shown), `before ${JSON.stringify(before.shown)}, after ${JSON.stringify(shown)}`);

    // Play on to the next question card.
    await passTurn(page);
    mm.pass();
    for (let n = 0; n < 400 && mm.state.phase === 'play' && mm.state.ts !== 'question'; n++) {
      if (mm.state.ts === 'draw') {
        await draw(page);
        mm.draw();
      } else {
        await passTurn(page);
        mm.pass();
      }
    }
    const reached = mm.state.ts === 'question' && (await page.waitForSelector('dialog[data-shell][open]', { timeout: 5000 }).then(() => true, () => false));
    ctx.check(`${label}: play reached the next question card`, reached, `turn state ${mm.state.ts}, phase ${mm.state.phase}`);
    if (!reached) return;
    await settle(page);
    const card = await readCardType(page);
    ctx.check(`${label} card: the heading is 24 text units (${r2(24 * tOn)}px)`, card !== null && near(card.headingPx, 24 * tOn, FONT_TOLERANCE), JSON.stringify(card));
    ctx.check(`${label} card: Body text in the card body is 18 text units (${r2(18 * tOn)}px)`, card !== null && near(card.bodyPx, 18 * tOn, FONT_TOLERANCE), JSON.stringify(card));
    ctx.check(`${label} card: Continue is Body, 18 text units`, card !== null && near(card.continuePx, 18 * tOn, FONT_TOLERANCE), JSON.stringify(card));
    note(`${preset}.card`, card);
    const viaCard = await clickSettingsSpot(page);
    ctx.check(`${label} card: a click at the Settings button's place opens no sheet while the card is open`, viaCard === false, `sheet opened ${viaCard}`);

    if (phone) {
      await page.locator('dialog[data-shell][open]').getByRole('button', { name: QUESTION_UI.continue }).click();
      mm.cont();
      const handoffOpen = await page.waitForSelector('dialog[data-handoff][open]', { timeout: 5000 }).then(() => true, () => false);
      ctx.check(`${label}: the handoff opens after Continue`, handoffOpen);
      const viaHandoff = await clickSettingsSpot(page);
      ctx.check(`${label} handoff: a click at the Settings button's place opens no sheet while the handoff is open`, viaHandoff === false, `sheet opened ${viaHandoff}`);
      await dismissHandoff(page);
    } else {
      await continueCard(page);
      mm.cont();
    }
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// With big type on, the phone's reserved action row must still hold the tallest drawn card. Every color card label,
// flavor and next line (single and double) is put in turn into the drawn card on screen, the card is measured at its
// own height, and the page text is put back. The 844 by 390 compact panel has the narrowest card.
async function actionRow(ctx, preset, { judge }) {
  const code = plainFirst();
  if (code === null) return;
  const label = `${preset} action row`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: code });
  try {
    await startGame(page, { pilgrims: 2, large: true });
    const deckRow = await page.evaluate(() => document.querySelector('[data-action-row]').getBoundingClientRect().height);
    await draw(page);
    await settle(page);
    const variants = Object.keys(FLAVORS).flatMap((color) =>
      ['color', 'double'].map((type) => {
        const c = { type, color };
        return [cardLabel(c), FLAVORS[color], CARD.nextColor(c)];
      }),
    );
    const m = await page.evaluate((texts) => {
      const row = document.querySelector('[data-action-row]');
      const card = row.firstElementChild.firstElementChild;
      // The three text spans; since plan 06-18 they sit in one text column beside the swatches.
      const outer = [...card.children].filter((el) => el.tagName === 'SPAN');
      const spans = outer.length === 1 ? [...outer[0].children].filter((el) => el.tagName === 'SPAN') : outer;
      const reserved = parseFloat(getComputedStyle(row).minHeight);
      const rowH = row.getBoundingClientRect().height;
      if (spans.length !== 3) return { reserved, rowH, error: `drawn card has ${spans.length} text spans` };
      const saved = spans.map((s) => [...s.childNodes]);
      const align = card.style.alignSelf;
      card.style.alignSelf = 'flex-start';
      const parent = card.parentElement;
      const parentAlign = parent.style.alignItems;
      parent.style.alignItems = 'flex-start';
      const heights = texts.map((t) => {
        spans.forEach((s, i) => {
          s.textContent = t[i];
        });
        return { text: t[1], h: card.getBoundingClientRect().height, width: card.getBoundingClientRect().width };
      });
      spans.forEach((s, i) => s.replaceChildren(...saved[i]));
      card.style.alignSelf = align;
      parent.style.alignItems = parentAlign;
      return { reserved, rowH, heights };
    }, variants);
    const tallest = m.heights ? m.heights.reduce((a, b) => (b.h > a.h ? b : a)) : null;
    note(`${preset}.actionRow`, { deckRow: r2(deckRow), reserved: r2(m.reserved), rowAfterDraw: r2(m.rowH), tallest: tallest && { h: r2(tallest.h), width: r2(tallest.width), flavor: tallest.text } });
    ctx.check(`${label}: the drawn card's text spans were found`, m.heights !== undefined, m.error);
    if (!tallest) return;
    // Judged on the phone, where a taller row would shrink the board viewport under a camera glide. In compact density
    // the board sits beside the panel and is not resized; the compact panel with big type is plan 06-17's overflow
    // backstop, so here its numbers are only recorded (LARGE_NOTES).
    if (judge) {
      ctx.check(`${label}: the row keeps one height from the deck to the drawn card`, near(m.rowH, deckRow, 0.5), `deck ${deckRow}px, drawn card ${m.rowH}px`);
      ctx.check(`${label}: the tallest drawn card (${r2(tallest.h)}px) fits the reserved ${r2(m.reserved)}px`, tallest.h <= m.reserved + 0.5, `"${tallest.text}" in a card ${r2(tallest.width)}px wide`);
    }
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The compact handoff (844 by 390) with big type on: it stays inside the window and its content scrolls inside the
// surface button when taller than the screen, with the heading and the hint reachable.
async function compactHandoff(ctx) {
  const label = 'phoneWide handoff';
  const code = plainFirst();
  if (code === null) return;
  const { page, context, errors } = await ctx.openPage(ctx, 'phoneWide', { seed: code });
  try {
    // The tallest handoff is one with a recap: Start (its handoff has none), a plain landing, then Pass to.
    const mm = mirror({ code, numP: 2 });
    await startGame(page, { pilgrims: 2, large: true });
    await draw(page);
    mm.draw();
    await page.getByRole('button', { name: PLAY.passTo(viewModel(mm.state).next.name), exact: true }).click();
    const open = await page.waitForSelector('dialog[data-handoff][open] [data-recap]', { timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: the handoff opens with Large text on`, open);
    if (!open) return;
    await settle(page);
    const m = await page.evaluate(() => {
      const d = document.querySelector('dialog[data-handoff][open]');
      const b = d.querySelector(':scope > button');
      const box = (el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, height: r.height };
      };
      const hint = d.querySelector('[id$="-hint"]');
      const out = { win: window.innerHeight, dialog: box(d), button: box(b), scrollHeight: b.scrollHeight, clientHeight: b.clientHeight, overflowY: getComputedStyle(b).overflowY };
      b.scrollTop = b.scrollHeight;
      out.hintAtEnd = box(hint);
      out.scrollTop = b.scrollTop;
      b.scrollTop = 0;
      return out;
    });
    note('phoneWide.handoff', m);
    ctx.check(`${label}: the handoff fills the window and no more`, near(m.dialog.top, 0, 0.5) && near(m.dialog.bottom, m.win, 0.5), JSON.stringify(m.dialog));
    ctx.check(
      `${label}: content taller than the window scrolls inside the surface button`,
      m.scrollHeight <= m.clientHeight + 1 || /auto|scroll/.test(m.overflowY),
      `content ${m.scrollHeight}px in ${m.clientHeight}px, overflow-y ${m.overflowY}`,
    );
    ctx.check(`${label}: the hint can be scrolled into the window`, m.hintAtEnd.top >= -0.5 && m.hintAtEnd.bottom <= m.win + 0.5, `hint ${r2(m.hintAtEnd.top)}..${r2(m.hintAtEnd.bottom)} of ${m.win} after scrolling ${m.scrollTop}px`);
    await dismissHandoff(page);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The first screen root a page paints after its next load: its Large text flag and its text unit, noted by a mutation
// observer the moment the root exists, before any later render can change them.
const watchFirstRoot = (page) =>
  page.addInitScript(() => {
    const note = () => {
      const r = document.querySelector('[data-screen]');
      if (!r) return false;
      window.__firstRoot = { flag: r.getAttribute('data-large-text'), unit: r.style.getPropertyValue('--t') };
      return true;
    };
    const mo = new MutationObserver(() => {
      if (note()) mo.disconnect();
    });
    mo.observe(document, { childList: true, subtree: true });
  });

const readRemembered = (page) =>
  page.evaluate(() => {
    const root = document.querySelector('[data-screen="setup"]');
    const sw = root ? [...root.querySelectorAll('button[role="switch"]')][1] : null;
    return { first: window.__firstRoot ?? null, flag: root ? root.getAttribute('data-large-text') : null, checked: sw ? sw.getAttribute('aria-checked') : null, stored: localStorage.getItem('ppp:large') };
  });

// The remembered setting: on and off survive a reload from the first frame, and a foreign stored value reads off.
async function remembered(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone');
  try {
    await page.waitForSelector('[data-screen="setup"]', { state: 'attached' });
    const fresh = await readRemembered(page);
    ctx.check('remembered: a first visit reads off and stores nothing', fresh.flag === 'off' && fresh.checked === 'false' && fresh.stored === null, JSON.stringify(fresh));

    await page.getByRole('switch', { name: /large text/i }).click();
    await settle(page);
    const turnedOn = await readRemembered(page);
    ctx.check('remembered: turning it on stores the exact string "on" under ppp:large', turnedOn.stored === 'on' && turnedOn.flag === 'on', JSON.stringify(turnedOn));

    await watchFirstRoot(page);
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('[data-screen="setup"]', { state: 'attached' });
    const afterOn = await readRemembered(page);
    ctx.check('remembered: after a reload the first root painted already says data-large-text on', afterOn.first !== null && afterOn.first.flag === 'on', JSON.stringify(afterOn.first));
    ctx.check('remembered: after a reload the first root painted already has the text unit at 4/3', afterOn.first !== null && /1\.3333/.test(afterOn.first.unit), JSON.stringify(afterOn.first));
    ctx.check('remembered: after a reload the switch reads on and nothing was rewritten', afterOn.checked === 'true' && afterOn.flag === 'on' && afterOn.stored === 'on', JSON.stringify(afterOn));

    await page.getByRole('switch', { name: /large text/i }).click();
    await settle(page);
    const turnedOff = await readRemembered(page);
    ctx.check('remembered: turning it off stores the exact string "off"', turnedOff.stored === 'off' && turnedOff.flag === 'off', JSON.stringify(turnedOff));
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('[data-screen="setup"]', { state: 'attached' });
    const afterOff = await readRemembered(page);
    ctx.check('remembered: after a reload the first root painted says data-large-text off and the switch reads off', afterOff.first !== null && afterOff.first.flag === 'off' && afterOff.checked === 'false' && afterOff.stored === 'off', JSON.stringify(afterOff));

    await page.evaluate(() => localStorage.setItem('ppp:large', 'true'));
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('[data-screen="setup"]', { state: 'attached' });
    const foreign = await readRemembered(page);
    ctx.check('remembered: a foreign stored value ("true") reads off and the toggle still works', foreign.first !== null && foreign.first.flag === 'off' && foreign.checked === 'false', JSON.stringify(foreign));
    await page.getByRole('switch', { name: /large text/i }).click();
    await settle(page);
    const repaired = await readRemembered(page);
    ctx.check('remembered: toggling over a foreign value turns it on and stores "on"', repaired.flag === 'on' && repaired.stored === 'on', JSON.stringify(repaired));
    ctx.check('remembered: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function largeText(ctx) {
  await fromSetup(ctx, 'phone');
  await fromSetup(ctx, 'projector');
  await remembered(ctx);
  await compactSetup(ctx);
  await midGame(ctx, 'phone');
  await midGame(ctx, 'projector');
  await actionRow(ctx, 'phone', { judge: true });
  await actionRow(ctx, 'phoneWide', { judge: false });
  await compactHandoff(ctx);
  if (process.env.LARGE_NOTES) console.log(`LARGE_NOTES ${JSON.stringify(NOTES)}`);
}
