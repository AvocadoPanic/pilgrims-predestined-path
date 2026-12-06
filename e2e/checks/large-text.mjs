// Large text group (LAY-03, D-15, D-16): one switch makes the text unit a third larger than the layout unit, so every
// word on the page and the board itself (the camera zoom is written in text units) grow by 1.3333, while gaps and
// control frames keep their size.
//
// Parts, on the 390 by 844 phone and the 1920 by 1080 projector:
//   from setup: the switch is the second switch on setup and off; a tap turns it on, the text unit becomes 1.3333
//     layout units, Body text grows by 1.3333; after Start the turn message is 18 text units, the board stage is
//     1.75 text units per board unit, the smallest board labels are big enough and the active token is centered.
// LARGE_NOTES=1 prints the measured sizes as one JSON line before the group line.
import { dismissHandoff, unitPx } from '../lib/harness.mjs';
import { SETUP, QUIZ_UI, SETTINGS } from '../../src/content/copy.js';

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
  page.evaluate(() => {
    const root = document.querySelector('[data-screen]');
    const view = document.querySelector('[data-camera-target]');
    const stage = view ? view.firstElementChild : null;
    const message = root ? root.querySelector('p[aria-live="polite"]') : null;
    const labels = view ? [...view.querySelectorAll('svg text[font-size="7"][fill="#9a8a7a"]')].map((t) => t.getBoundingClientRect().height) : [];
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
  });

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
    await dismissHandoff(page);
    await camRest(page);
    const p = await readPlay(page);
    const tPlay = await unitPx(page, 't');
    ctx.check(`${preset} play: data-large-text is still on after Start`, p.large === 'on', `data-large-text ${p.large}`);
    ctx.check(`${preset} play: the turn message is 18 text units (${r2(18 * tPlay)}px)`, near(p.messagePx, 18 * tPlay, FONT_TOLERANCE), `${p.messagePx}px`);
    checkBoard(ctx, `${preset} play`, p, tPlay, LEAST_LABEL[preset]);
    note(`${preset}.play`, { t: r2(tPlay), messagePx: p.messagePx, stageW: r2(p.stageW), zoom: r2(p.stageW / BOARD_W), leastLabel: r2(p.leastLabel) });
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

export default async function largeText(ctx) {
  await fromSetup(ctx, 'phone');
  await fromSetup(ctx, 'projector');
  await compactSetup(ctx);
  if (process.env.LARGE_NOTES) console.log(`LARGE_NOTES ${JSON.stringify(NOTES)}`);
}
