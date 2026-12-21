// Setup group (LAY-01, LAY-02, LAY-04): the setup screen on the type scale, in its two arrangements.
// Phone (390 by 844 with the 47 and 34 safe-area insets): one scrolling column with the controls before the reading
// text and Start in a bottom bar that touches the bottom edge, so Start is on screen however far the column is
// scrolled; neither the page nor the root scrolls; every button is at least 44px high and no text is under 14px.
// The pilgrim-count buttons and the Quiz mode switch answer a tap, and Start begins a game.
// Small phone (320 by 568): Start stays on screen and every control in the column scrolls into view above the bar.
// Laptop (1366 by 650) and projector (1920 by 1080): two columns, the controls and Start on the right in a column that
// does not scroll, the reading column on the left scrolling on its own; body text 19.5px and 32.4px.
// Graphics (plan 06.1-09, D-02): on the phone a pick stores ppp:graphics, sets the root's data-graphics and the pressed
// button, survives a reload, and the Start that follows draws on that tier (High: the 3D board wrapper says data-tier high;
// Classic: the root says classic and the board is an svg).
// Pilgrim names (quick 261213-ht7): labeled fields on setup, a typed name kept across a reload and shown in the pass-the-device
// heading, the chips and the turn message; four 12 character names keep the three small play screens inside the window; on
// the laptop the fields sit in the reading column so the right column still does not scroll.
// In a game (plan 06.1-09, task 2): from a game started on High, the Settings sheet's Graphics group switches the board to
// Classic within a second with the turn message and the chips unchanged; Auto names a tier; on the 320 by 568 phone with
// Large text the four buttons sit two by two and the sheet's footer stays on screen.
import { SETUP, QUIZ_UI, GRAPHICS, PLAY, PLAYER_NAMES } from '../../src/content/copy.js';
import { MAX_NAME_LENGTH, tidyName } from '../../src/ui/namesStore.js';
import { startGame, setQuizMode, dismissHandoff, draw, continueCard } from '../lib/harness.mjs';

const ROOT = '[data-screen="setup"]';
const MIN_TARGET = 44;
const MIN_FONT = 14;

// Two frames, so sizes read afterwards belong to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

// Everything the checks read from the setup screen, in one pass.
const read = (page) =>
  page.evaluate(
    ({ root: rootSel, start, epigraph }) => {
      const root = document.querySelector(rootSel);
      if (!root) return null;
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      const scrolls = (el) => (el ? { scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, scrollTop: el.scrollTop, overflowY: getComputedStyle(el).overflowY } : null);
      const startButton = [...root.querySelectorAll('button')].find((b) => b.textContent === start) || null;
      const quote = [...root.querySelectorAll('p')].find((p) => p.textContent === epigraph) || null;
      // Every element that holds text of its own (a non-blank text node child), with its computed font size.
      const texts = [...root.querySelectorAll('*')]
        .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() !== ''))
        .map((el) => ({ tag: el.tagName.toLowerCase(), text: el.textContent.trim().slice(0, 40), px: parseFloat(getComputedStyle(el).fontSize) }));
      const buttons = [...root.querySelectorAll('button')].map((b) => ({ text: b.textContent.trim().slice(0, 40), height: b.getBoundingClientRect().height }));
      return {
        layout: root.getAttribute('data-layout'),
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        doc: { scrollHeight: document.documentElement.scrollHeight, pageY: window.scrollY },
        root: scrolls(root),
        region: scrolls(root.querySelector('[data-setup-scroll]')),
        reading: scrolls(root.querySelector('[data-setup-reading]')),
        side: scrolls(root.querySelector('[data-setup-side]')),
        bar: box(root.querySelector('[data-setup-bar]')),
        start: box(startButton),
        startInBar: startButton !== null && startButton.closest('[data-setup-bar]') !== null,
        startInSide: startButton !== null && startButton.closest('[data-setup-side]') !== null,
        controls: box(root.querySelector('[data-setup-block="controls"]')),
        title: box(root.querySelector('[data-setup-block="title"]')),
        epigraph: box(quote),
        bodyPx: quote ? parseFloat(getComputedStyle(quote).fontSize) : null,
        texts,
        buttons,
      };
    },
    { root: ROOT, start: SETUP.start, epigraph: SETUP.epigraph.quote },
  );

const inWindow = (b, s) => b !== null && b.height > 0 && b.top >= 0 && b.left >= 0 && b.bottom <= s.innerHeight + 0.5 && b.right <= s.innerWidth + 0.5;
const where = (b, s) => (b === null ? 'not found' : `top ${b.top} bottom ${b.bottom} of ${s.innerHeight}, left ${b.left} right ${b.right} of ${s.innerWidth}`);

// Scrolls the element marked by sel as far down as it goes; returns how far that was.
const scrollToEnd = (page, sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    el.scrollTop = el.scrollHeight;
    return el.scrollTop;
  }, sel);

// The checks every arrangement shares: no text under 14px, every button 44px high.
// SETUP_NOTES=1 prints the measured sizes of each arrangement.
function typeAndTargets(ctx, label, s) {
  const smallest = s.texts.reduce((m, e) => (m === null || e.px < m.px ? e : m), null);
  if (process.env.SETUP_NOTES) {
    const pick = (o) => (o ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 10) / 10 : v])) : o);
    console.log(`SETUP_NOTES ${label} ${JSON.stringify({ bodyPx: s.bodyPx, smallest, buttons: s.buttons.length, lowest: Math.min(...s.buttons.map((b) => b.height)), start: pick(s.start), bar: pick(s.bar), region: s.region, reading: s.reading, side: s.side, root: s.root })}`);
  }
  ctx.check(`${label}: no text is under ${MIN_FONT}px`, smallest !== null && smallest.px >= MIN_FONT - 0.01, smallest ? `${smallest.px}px on <${smallest.tag}> "${smallest.text}"` : 'no text found');
  const low = s.buttons.filter((b) => b.height < MIN_TARGET - 0.01);
  ctx.check(`${label}: every button is at least ${MIN_TARGET}px high`, s.buttons.length >= 5 && low.length === 0, low.length ? low.map((b) => `"${b.text}" ${b.height}px`).join(', ') : `${s.buttons.length} buttons`);
}

async function phone(ctx) {
  const label = 'phone';
  const { page, context, errors } = await ctx.openPage(ctx, 'phone');
  try {
    await page.waitForSelector(ROOT);
    await settle(page);
    const s = await read(page);
    ctx.check(`${label}: the setup screen is in the phone layout`, s !== null && s.layout === 'phone', s ? s.layout : 'no setup root');
    if (s === null) return;

    ctx.check(`${label}: the page does not scroll`, s.doc.scrollHeight <= s.innerHeight && s.doc.pageY === 0, `document scrollHeight ${s.doc.scrollHeight} of ${s.innerHeight}`);
    ctx.check(`${label}: the root does not scroll`, s.root.scrollHeight <= s.root.clientHeight, `root scrollHeight ${s.root.scrollHeight}, clientHeight ${s.root.clientHeight}`);
    ctx.check(
      `${label}: the column scrolls inside itself`,
      s.region !== null && s.region.scrollHeight > s.region.clientHeight && /auto|scroll/.test(s.region.overflowY),
      s.region ? `scrollHeight ${s.region.scrollHeight}, clientHeight ${s.region.clientHeight}, overflow-y ${s.region.overflowY}` : 'no scrolling column',
    );
    ctx.check(`${label}: Start is in the bottom bar`, s.startInBar);
    ctx.check(`${label}: Start is inside the window before scrolling`, inWindow(s.start, s), where(s.start, s));
    ctx.check(`${label}: Start is 48px high and as wide as the bar's content`, s.start !== null && s.start.height >= 48 - 0.01 && s.bar !== null && s.start.width >= s.bar.width - 16 - 0.5, s.start ? `${s.start.width} by ${s.start.height} in a bar ${s.bar ? s.bar.width : '?'} wide` : 'no Start');
    ctx.check(`${label}: the bar's bottom edge is the window's bottom edge`, s.bar !== null && Math.abs(s.bar.bottom - s.innerHeight) <= 0.5, s.bar ? `bar bottom ${s.bar.bottom} of ${s.innerHeight}` : 'no bar');
    ctx.check(`${label}: the controls block comes before the epigraph`, s.controls !== null && s.epigraph !== null && s.controls.top < s.epigraph.top, `controls top ${s.controls ? s.controls.top : '?'}, epigraph top ${s.epigraph ? s.epigraph.top : '?'}`);
    ctx.check(`${label}: body text is 18px`, s.bodyPx !== null && Math.abs(s.bodyPx - 18) <= 0.05, `${s.bodyPx}px`);
    typeAndTargets(ctx, label, s);

    const scrolled = await scrollToEnd(page, '[data-setup-scroll]');
    await settle(page);
    const end = await read(page);
    ctx.check(`${label}: the column scrolled to its end`, scrolled > 0 && end.region.scrollTop > 0, `scrollTop ${scrolled}`);
    ctx.check(`${label}: Start is inside the window after scrolling to the end`, inWindow(end.start, end), where(end.start, end));
    ctx.check(`${label}: scrolling the column moves neither the page nor the root`, end.doc.pageY === 0 && end.root.scrollTop === 0, `page ${end.doc.pageY}, root ${end.root.scrollTop}`);

    const three = page.getByRole('button', { name: '3', exact: true });
    await three.click();
    ctx.check(`${label}: a tap on 3 presses it`, (await three.getAttribute('aria-pressed')) === 'true');
    // The Graphics and translation groups have a pressed button of their own, so only the round count buttons are counted here.
    const pressed = await page.locator(`${ROOT} button[aria-pressed="true"]:not([data-graphics-option]):not([data-translation-option])`).count();
    ctx.check(`${label}: exactly one count button is pressed`, pressed === 1, `${pressed} pressed`);

    const sw = page.locator(`${ROOT} button[role="switch"]`).first();
    const before = await sw.getAttribute('aria-checked');
    await sw.click();
    const after = await sw.getAttribute('aria-checked');
    ctx.check(`${label}: ${QUIZ_UI.switchLabel} starts on and a tap on its switch flips it off`, before === 'true' && after === 'false', `${before} then ${after}`);
    await sw.click();

    await page.getByRole('button', { name: SETUP.start }).click();
    const began = await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: Start begins a game`, began);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The body size the UI-SPEC "Scale Units and Breakpoint" table gives each wide preset.
const WIDE_BODY = { laptop: 19.5, projector: 32.4 };

async function wide(ctx, preset) {
  const label = preset;
  const { page, context, errors } = await ctx.openPage(ctx, preset);
  try {
    await page.waitForSelector(ROOT);
    await settle(page);
    const s = await read(page);
    ctx.check(`${label}: the setup screen is in the wide layout`, s !== null && s.layout === 'wide', s ? s.layout : 'no setup root');
    if (s === null) return;

    ctx.check(
      `${label}: two columns side by side (the controls start right of the title)`,
      s.controls !== null && s.title !== null && s.controls.left > s.title.right && s.controls.top < s.title.bottom,
      `title ${s.title ? `${s.title.left}..${s.title.right}` : '?'}, controls from ${s.controls ? s.controls.left : '?'}`,
    );
    ctx.check(`${label}: Start is in the right column`, s.startInSide && !s.startInBar);
    ctx.check(`${label}: Start is inside the window`, inWindow(s.start, s), where(s.start, s));
    ctx.check(`${label}: Start sits at the bottom of the controls block`, s.start !== null && s.controls !== null && s.start.bottom <= s.controls.bottom && s.controls.bottom - s.start.bottom <= 64, s.start && s.controls ? `Start bottom ${s.start.bottom}, block bottom ${s.controls.bottom}` : 'missing');
    ctx.check(
      `${label}: the right column does not scroll`,
      s.side !== null && !/auto|scroll/.test(s.side.overflowY) && s.side.scrollHeight <= s.side.clientHeight + 1,
      s.side ? `overflow-y ${s.side.overflowY}, scrollHeight ${s.side.scrollHeight}, clientHeight ${s.side.clientHeight}` : 'no right column',
    );
    ctx.check(`${label}: the page does not scroll`, s.doc.scrollHeight <= s.innerHeight && s.doc.pageY === 0, `document scrollHeight ${s.doc.scrollHeight} of ${s.innerHeight}`);
    ctx.check(`${label}: the root does not scroll`, s.root.scrollHeight <= s.root.clientHeight, `root scrollHeight ${s.root.scrollHeight}, clientHeight ${s.root.clientHeight}`);
    const body = WIDE_BODY[preset];
    ctx.check(`${label}: body text is ${body}px`, s.bodyPx !== null && Math.abs(s.bodyPx - body) <= 1, `${s.bodyPx}px`);
    typeAndTargets(ctx, label, s);

    ctx.check(
      `${label}: the reading column is taller than the window and scrolls on its own`,
      s.reading !== null && /auto|scroll/.test(s.reading.overflowY) && s.reading.scrollHeight > s.reading.clientHeight,
      s.reading ? `overflow-y ${s.reading.overflowY}, scrollHeight ${s.reading.scrollHeight}, clientHeight ${s.reading.clientHeight}` : 'no reading column',
    );
    const scrolled = await scrollToEnd(page, '[data-setup-reading]');
    await settle(page);
    const end = await read(page);
    ctx.check(`${label}: the reading column scrolled to its end`, scrolled > 0 && end.reading.scrollTop > 0, `scrollTop ${scrolled}`);
    ctx.check(
      `${label}: scrolling the reading column moves neither the page, the root nor Start`,
      end.doc.pageY === 0 && end.root.scrollTop === 0 && end.start !== null && s.start !== null && Math.abs(end.start.top - s.start.top) <= 0.5,
      `page ${end.doc.pageY}, root ${end.root.scrollTop}, Start top ${s.start ? s.start.top : '?'} then ${end.start ? end.start.top : '?'}`,
    );

    await page.getByRole('button', { name: SETUP.start }).click();
    const began = await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: Start begins a game`, began);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// On the 320 by 568 phone: Start is on screen, and every control in the column can be scrolled into the part of the
// window above the bar.
async function phoneSmall(ctx) {
  const label = 'phoneSmall';
  const { page, context, errors } = await ctx.openPage(ctx, 'phoneSmall');
  try {
    await page.waitForSelector(ROOT);
    await settle(page);
    const s = await read(page);
    ctx.check(`${label}: the setup screen is in the phone layout`, s !== null && s.layout === 'phone', s ? s.layout : 'no setup root');
    if (s === null) return;
    ctx.check(`${label}: Start is in the bottom bar and inside the window`, s.startInBar && inWindow(s.start, s), where(s.start, s));
    ctx.check(`${label}: the bar's bottom edge is the window's bottom edge`, s.bar !== null && Math.abs(s.bar.bottom - s.innerHeight) <= 0.5, s.bar ? `bar bottom ${s.bar.bottom} of ${s.innerHeight}` : 'no bar');
    typeAndTargets(ctx, label, s);

    const reached = await page.evaluate(() => {
      const region = document.querySelector('[data-setup-scroll]');
      const bar = document.querySelector('[data-setup-bar]');
      if (!region || !bar) return null;
      return [...region.querySelectorAll('button')].map((b) => {
        const before = b.getBoundingClientRect();
        const box = region.getBoundingClientRect();
        region.scrollTop += before.top - box.top - (region.clientHeight - before.height) / 2;
        const r = b.getBoundingClientRect();
        const limit = Math.min(region.getBoundingClientRect().bottom, bar.getBoundingClientRect().top);
        return { text: b.textContent.trim().slice(0, 30), ok: r.top >= 0 && r.bottom <= limit + 0.5 && r.height > 0, top: r.top, bottom: r.bottom, limit };
      });
    });
    const missed = reached === null ? null : reached.filter((r) => !r.ok);
    ctx.check(
      `${label}: every control in the column can be scrolled into view above the bar`,
      reached !== null && reached.length >= 4 && missed.length === 0,
      reached === null ? 'no column or bar' : missed.length ? missed.map((r) => `"${r.text}" ${r.top}..${r.bottom} limit ${r.limit}`).join(', ') : `${reached.length} controls`,
    );
    const after = await read(page);
    ctx.check(`${label}: Start is still inside the window after scrolling`, inWindow(after.start, after), where(after.start, after));
    ctx.check(`${label}: scrolling the column moves neither the page nor the root`, after.doc.pageY === 0 && after.root.scrollTop === 0, `page ${after.doc.pageY}, root ${after.root.scrollTop}`);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Plan 06.1-05 (D-07, GFX-06): the setup screen sits on SetupBackdrop, a CSS storm of five layers, with no text, no
// scroll and a rain layer that drifts only when motion is allowed; How to Play carries the tag legend; a keyboard
// focus shows the gold ring flanked by dark. motion false is the harness default (a reduce context).
const readStorm = (page) =>
  page.evaluate(
    ({ root: rootSel, legend }) => {
      const root = document.querySelector(rootSel);
      if (!root) return null;
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      };
      const backdrop = root.querySelector('[data-setup-backdrop]');
      const rain = root.querySelector('[data-backdrop-rain]');
      const how = root.querySelector('[data-setup-block="how"]');
      return {
        layers: root.querySelectorAll('[data-backdrop-layer]').length,
        layersInBackdrop: backdrop ? backdrop.querySelectorAll('[data-backdrop-layer]').length : 0,
        rootBox: box(root),
        backdropBox: box(backdrop),
        scrollWidth: root.scrollWidth,
        clientWidth: root.clientWidth,
        backdropText: backdrop ? backdrop.textContent : null,
        ariaHidden: backdrop ? backdrop.getAttribute('aria-hidden') : null,
        pointerEvents: backdrop ? getComputedStyle(backdrop).pointerEvents : null,
        firstChild: root.firstElementChild === backdrop,
        animationName: rain ? getComputedStyle(rain).animationName : null,
        howHasLegend: how !== null && how.textContent.includes(legend),
      };
    },
    { root: ROOT, legend: QUIZ_UI.tagLegend },
  );

async function storm(ctx, preset) {
  const label = `${preset} storm`;
  const still = await ctx.openPage(ctx, preset);
  try {
    await still.page.waitForSelector(ROOT);
    await settle(still.page);
    const s = await readStorm(still.page);
    ctx.check(`${label}: the setup root holds exactly five backdrop layers, all inside the backdrop`, s !== null && s.layers === 5 && s.layersInBackdrop === 5, s ? `${s.layers} layers, ${s.layersInBackdrop} in the backdrop` : 'no setup root');
    if (s === null) return;
    ctx.check(`${label}: the backdrop is the root's first child, aria-hidden and takes no pointer event`, s.firstChild && s.ariaHidden === 'true' && s.pointerEvents === 'none', `first ${s.firstChild}, aria-hidden ${s.ariaHidden}, pointer-events ${s.pointerEvents}`);
    const same = s.backdropBox !== null && ['left', 'top', 'width', 'height'].every((k) => Math.abs(s.backdropBox[k] - s.rootBox[k]) <= 0.5);
    ctx.check(`${label}: the backdrop box equals the root box`, same, JSON.stringify({ backdrop: s.backdropBox, root: s.rootBox }));
    ctx.check(`${label}: the root does not scroll sideways`, s.scrollWidth === s.clientWidth, `scrollWidth ${s.scrollWidth}, clientWidth ${s.clientWidth}`);
    ctx.check(`${label}: the backdrop holds no text`, s.backdropText === '', JSON.stringify(s.backdropText));
    ctx.check(`${label}: the rain layer does not move under reduced motion`, s.animationName === 'none', `animation-name ${s.animationName}`);
    ctx.check(`${label}: the How to Play block holds the tag legend`, s.howHasLegend);

    // A keyboard focus: Tab to the first button (a wide window may stop first on the scrolling reading column, which
    // is not a control) and it shows the 2px gold ring with its 6px dark flank.
    for (let i = 0; i < 6; i++) {
      await still.page.keyboard.press('Tab');
      if (await still.page.evaluate(() => document.activeElement && document.activeElement.tagName === 'BUTTON')) break;
    }
    // The reduced-motion rule gives every property a 0.01ms transition, so read a frame later, after it has ended.
    await settle(still.page);
    const ring = await still.page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      return { tag: el.tagName.toLowerCase(), outlineWidth: cs.outlineWidth, outlineStyle: cs.outlineStyle, outlineColor: cs.outlineColor, outlineOffset: cs.outlineOffset, boxShadow: cs.boxShadow };
    });
    ctx.check(
      `${label}: a keyboard focus shows a 2px gold outline, 2px off, flanked by a 6px dark spread`,
      ring !== null && ring.outlineWidth === '2px' && ring.outlineStyle === 'solid' && ring.outlineColor === 'rgb(243, 220, 160)' && ring.outlineOffset === '2px' && /rgba\(7, 6, 10, 0\.9\) 0px 0px 0px 6px/.test(ring.boxShadow),
      JSON.stringify(ring),
    );
    ctx.check(`${label}: no page error (reduced motion)`, still.errors.length === 0, still.errors.join(' | '));
  } finally {
    await still.context.close();
  }

  const moving = await ctx.openPage(ctx, preset, { motion: true });
  try {
    await moving.page.waitForSelector(ROOT);
    await settle(moving.page);
    const m = await readStorm(moving.page);
    ctx.check(`${label}: the rain layer drifts when motion is allowed`, m !== null && m.animationName === 'ppp-rain', m ? `animation-name ${m.animationName}` : 'no setup root');
    ctx.check(`${label}: no page error (motion)`, moving.errors.length === 0, moving.errors.join(' | '));
  } finally {
    await moving.context.close();
  }
}

const GROUP = (page) => page.getByRole('group', { name: GRAPHICS.label });
const option = (page, key) => GROUP(page).getByRole('button', { name: GRAPHICS.options[key], exact: true });
const readChoice = (page) =>
  page.evaluate(() => {
    const root = document.querySelector('[data-screen]');
    const status = document.querySelector('[data-graphics-status]');
    return {
      stored: localStorage.getItem('ppp:graphics'),
      graphics: root ? root.getAttribute('data-graphics') : null,
      tier: root ? root.getAttribute('data-tier') : null,
      status: status ? status.textContent : null,
      pressed: [...document.querySelectorAll('[data-graphics-option]')].map((b) => [b.getAttribute('data-graphics-option'), b.getAttribute('aria-pressed')]),
    };
  });
const pressedKeys = (c) => c.pressed.filter(([, v]) => v === 'true').map(([k]) => k);

async function graphicsChoice(ctx) {
  // High: pick it, see it stored and pressed, reload, then Start and find the 3D board.
  const a = await ctx.openPage(ctx, 'phone', { graphics: 'auto' });
  try {
    await a.page.waitForSelector(ROOT);
    const start = await readChoice(a.page);
    ctx.check('graphics: with nothing stored Auto is the one pressed button and nothing is stored', pressedKeys(start).join() === 'auto' && start.stored === null && start.graphics === 'auto', JSON.stringify(start));
    const groupOk = await GROUP(a.page).evaluate((el, help) => {
      const ids = (el.getAttribute('aria-describedby') || '').split(' ');
      const helper = ids.map((id) => document.getElementById(id)).find(Boolean);
      return { buttons: el.querySelectorAll('button').length, helper: helper ? helper.textContent : null, helpWrap: helper ? getComputedStyle(helper).overflowWrap : null, expected: help };
    }, GRAPHICS.helper);
    ctx.check('graphics: the group holds four buttons and its helper is linked by aria-describedby and wraps', groupOk.buttons === 4 && groupOk.helper === GRAPHICS.helper && groupOk.helpWrap === 'break-word', JSON.stringify(groupOk));
    await option(a.page, 'high').click();
    await settle(a.page);
    const picked = await readChoice(a.page);
    ctx.check('graphics: High is stored under ppp:graphics, set on the root and the one pressed button', picked.stored === 'high' && picked.graphics === 'high' && pressedKeys(picked).join() === 'high', JSON.stringify(picked));
    ctx.check('graphics: the status line names a tier', Object.values(GRAPHICS.options).slice(1).some((n) => picked.status === GRAPHICS.nowShowing(n)), String(picked.status));
    await a.page.reload({ waitUntil: 'load' });
    await a.page.waitForSelector(ROOT);
    const again = await readChoice(a.page);
    ctx.check('graphics: after a reload High is still pressed', again.stored === 'high' && again.graphics === 'high' && pressedKeys(again).join() === 'high', JSON.stringify(again));
    await startGame(a.page);
    const wrapper = await a.page.waitForSelector('[data-camera-target][data-tier="high"]', { timeout: 20000 }).then(() => true, () => false);
    const playing = await readChoice(a.page);
    ctx.check('graphics: Start after picking High draws the 3D board (wrapper data-tier high, root data-tier high)', wrapper && playing.tier === 'high', JSON.stringify({ wrapper, playing }));
    ctx.check('graphics: no page error on the High path', a.errors.length === 0, a.errors.join(' | '));
  } finally {
    await a.context.close();
  }

  // Classic: a fresh page, pick it before Start; the root says classic and the board is the svg.
  const b = await ctx.openPage(ctx, 'phone', { graphics: 'auto' });
  try {
    await b.page.waitForSelector(ROOT);
    await option(b.page, 'classic').click();
    await settle(b.page);
    const picked = await readChoice(b.page);
    ctx.check('graphics: Classic is stored and its status line reads Now showing: Classic', picked.stored === 'classic' && picked.status === GRAPHICS.nowShowing(GRAPHICS.options.classic), JSON.stringify(picked));
    await startGame(b.page);
    const playing = await readChoice(b.page);
    const svgs = await b.page.evaluate(() => document.querySelectorAll('[data-camera-target] svg').length);
    ctx.check('graphics: Start after picking Classic draws the svg board (root data-tier classic)', playing.tier === 'classic' && svgs > 0, JSON.stringify({ playing, svgs }));
    ctx.check('graphics: no page error on the Classic path', b.errors.length === 0, b.errors.join(' | '));
  } finally {
    await b.context.close();
  }
}

const SHEET = 'dialog[data-sheet="settings"][open]';
const MESSAGE_SEL = 'p[aria-live="polite"]';
const readGame = (page) =>
  page.evaluate((sel) => {
    const root = document.querySelector('[data-screen]');
    const msg = document.querySelector(sel);
    const chips = [...document.querySelectorAll('[data-strip] li, aside ul[aria-label] li')].map((li) => li.getAttribute('aria-label') || li.textContent);
    const view = document.querySelector('[data-camera-target]');
    return { tier: root ? root.getAttribute('data-tier') : null, message: msg ? msg.textContent : null, chips, svgs: view ? view.querySelectorAll('svg').length : 0, canvases: view ? view.querySelectorAll('canvas').length : 0 };
  }, MESSAGE_SEL);

async function graphicsInGame(ctx) {
  const a = await ctx.openPage(ctx, 'phone', { graphics: 'high' });
  try {
    await a.page.waitForSelector(ROOT);
    await startGame(a.page);
    await a.page.waitForSelector('[data-camera-target][data-tier="high"]', { timeout: 20000 });
    const before = await readGame(a.page);
    ctx.check('graphics in game: a game started on High draws the canvas and no svg', before.tier === 'high' && before.canvases > 0 && before.svgs === 0, JSON.stringify(before));
    await a.page.locator('#settings-button').click();
    await a.page.waitForSelector(SHEET);
    const sheet = a.page.locator(SHEET);
    ctx.check('graphics in game: the sheet shows the Graphics group with High pressed', (await sheet.getByRole('group', { name: GRAPHICS.label }).getByRole('button', { name: GRAPHICS.options.high, exact: true }).getAttribute('aria-pressed')) === 'true');
    const t0 = Date.now();
    await sheet.getByRole('group', { name: GRAPHICS.label }).getByRole('button', { name: GRAPHICS.options.classic, exact: true }).click();
    const switched = await a.page.waitForFunction(() => document.querySelector('[data-screen]')?.getAttribute('data-tier') === 'classic' && document.querySelectorAll('[data-camera-target] svg').length > 0, null, { timeout: 1000 }).then(() => true, () => false);
    const took = Date.now() - t0;
    const after = await readGame(a.page);
    ctx.check('graphics in game: picking Classic switches the board to the svg within 1 s', switched, `${took} ms, ${JSON.stringify(after)}`);
    ctx.check('graphics in game: the turn message and the chips are unchanged by the switch', after.message === before.message && JSON.stringify(after.chips) === JSON.stringify(before.chips), JSON.stringify({ before, after }));
    const status = await sheet.locator('[data-graphics-status]').textContent();
    const stored = await a.page.evaluate(() => localStorage.getItem('ppp:graphics'));
    ctx.check('graphics in game: the status line reads Now showing: Classic and Classic is stored', status === GRAPHICS.nowShowing(GRAPHICS.options.classic) && stored === 'classic', `${status}, stored ${stored}`);
    await sheet.getByRole('group', { name: GRAPHICS.label }).getByRole('button', { name: GRAPHICS.options.auto, exact: true }).click();
    await settle(a.page);
    const auto = await sheet.locator('[data-graphics-status]').textContent();
    const autoStored = await a.page.evaluate(() => localStorage.getItem('ppp:graphics'));
    ctx.check('graphics in game: Auto stores auto and the status line names High, Low or Classic', autoStored === 'auto' && ['high', 'low', 'classic'].some((k) => auto === GRAPHICS.nowShowing(GRAPHICS.options[k])), `${auto}, stored ${autoStored}`);
    ctx.check('graphics in game: no page error', a.errors.length === 0, a.errors.join(' | '));
  } finally {
    await a.context.close();
  }

  // The 320 by 568 phone with Large text: the group wraps to two rows of two and the sheet keeps its footer on screen.
  const b = await ctx.openPage(ctx, 'phoneSmall', { graphics: 'classic' });
  try {
    await b.page.waitForSelector(ROOT);
    await startGame(b.page, { large: true });
    await b.page.locator('#settings-button').click();
    await b.page.waitForSelector(SHEET);
    await b.page.locator(`${SHEET} [data-graphics-group]`).scrollIntoViewIfNeeded();
    await settle(b.page);
    const m = await b.page.evaluate(({ sheetSel, closeLabel }) => {
      const sheet = document.querySelector(sheetSel);
      const tops = [...sheet.querySelectorAll('[data-graphics-option]')].map((x) => Math.round(x.getBoundingClientRect().top));
      const lefts = [...sheet.querySelectorAll('[data-graphics-option]')].map((x) => Math.round(x.getBoundingClientRect().left));
      const group = sheet.querySelector('[data-graphics-group]').getBoundingClientRect();
      const frame = sheet.querySelector('[data-frame]').getBoundingClientRect();
      const close = [...sheet.querySelectorAll('button')].find((x) => x.textContent === closeLabel);
      const c = close ? close.getBoundingClientRect() : null;
      const body = sheet.querySelector('[data-sheet-body]');
      return { tops, lefts, groupRight: group.right, frameRight: frame.right, close: c && { top: c.top, bottom: c.bottom }, innerHeight: window.innerHeight, body: { sh: body.scrollHeight, ch: body.clientHeight, overflowY: getComputedStyle(body).overflowY }, doc: document.documentElement.scrollWidth, innerWidth: window.innerWidth };
    }, { sheetSel: SHEET, closeLabel: PLAY.closeSheet });
    const rows = [...new Set(m.tops)];
    ctx.check('graphics in game: at 320px with Large text the four buttons sit in two rows of two', rows.length === 2 && m.tops.filter((t) => t === rows[0]).length === 2, JSON.stringify(m));
    ctx.check('graphics in game: the group stays inside the sheet and the page does not scroll sideways', m.groupRight <= m.frameRight + 0.5 && m.doc <= m.innerWidth, JSON.stringify(m));
    ctx.check('graphics in game: the sheet body scrolls inside the dialog and its footer stays on screen', m.close !== null && m.close.top >= 0 && m.close.bottom <= m.innerHeight + 0.5 && m.body.overflowY === 'auto' && m.body.sh >= m.body.ch, JSON.stringify(m));
    ctx.check('graphics in game: no page error at 320px', b.errors.length === 0, b.errors.join(' | '));
  } finally {
    await b.context.close();
  }
}

const NAME_INPUTS = '[data-pilgrim-name]';
const HANDOFF = 'dialog[data-handoff][open]';
const readNames = (page) => page.evaluate(() => localStorage.getItem('ppp:names'));
const inputValues = (page) => page.$$eval('[data-pilgrim-name]', (els) => els.map((el) => el.value));

async function namesFields(ctx) {
  const label = 'names';
  const { page, context, errors } = await ctx.openPage(ctx, 'phone');
  try {
    await page.waitForSelector(ROOT);
    await settle(page);
    const group = page.getByRole('group', { name: SETUP.names });
    const seen = await page.evaluate(
      ({ sel, labels, helper }) =>
        [...document.querySelectorAll(sel)].map((el) => {
          const cs = getComputedStyle(el);
          const ph = getComputedStyle(el, '::placeholder');
          const described = (el.getAttribute('aria-describedby') || '').split(' ').map((id) => document.getElementById(id)).find(Boolean);
          return {
            value: el.value,
            placeholder: el.placeholder,
            labels: [...el.labels].map((l) => l.textContent),
            helperOk: described ? described.textContent === helper : false,
            height: el.getBoundingClientRect().height,
            fontPx: parseFloat(cs.fontSize),
            color: cs.color,
            phColor: ph.color,
            phOpacity: ph.opacity,
          };
        }),
      { sel: NAME_INPUTS, labels: SETUP.nameLabels, helper: SETUP.namesHelper },
    );
    ctx.check(`${label}: the group is named and holds two empty fields with the default names as placeholders`, (await group.count()) === 1 && seen.length === 2 && seen.every((f, i) => f.value === '' && f.placeholder === PLAYER_NAMES[i]), JSON.stringify(seen));
    ctx.check(`${label}: each field has one label and its helper is linked by aria-describedby`, seen.every((f, i) => f.labels.length === 1 && f.labels[0] === SETUP.nameLabels[i] && f.helperOk), JSON.stringify(seen));
    ctx.check(`${label}: each field is at least 48px high with body type of 14px or more in the text color`, seen.every((f) => f.height >= 48 - 0.01 && f.fontPx >= MIN_FONT && f.color === 'rgb(243, 235, 221)'), JSON.stringify(seen));
    ctx.check(`${label}: the placeholder is the muted text color at full opacity`, seen.every((f) => f.phColor === 'rgb(195, 184, 162)' && f.phOpacity === '1'), JSON.stringify(seen.map((f) => [f.phColor, f.phOpacity])));
    ctx.check(`${label}: nothing is stored before a name is typed`, (await readNames(page)) === null);

    await page.locator(NAME_INPUTS).first().focus();
    await settle(page);
    const ring = await page.evaluate(() => {
      const cs = getComputedStyle(document.activeElement);
      return { outlineWidth: cs.outlineWidth, outlineStyle: cs.outlineStyle, outlineColor: cs.outlineColor, boxShadow: cs.boxShadow };
    });
    ctx.check(`${label}: a focused field shows the gold ring flanked by dark`, ring.outlineWidth === '2px' && ring.outlineStyle === 'solid' && ring.outlineColor === 'rgb(243, 220, 160)' && /rgba\(7, 6, 10, 0\.9\) 0px 0px 0px 6px/.test(ring.boxShadow), JSON.stringify(ring));

    await page.getByRole('button', { name: '4', exact: true }).click();
    ctx.check(`${label}: picking 4 shows four fields`, (await page.locator(NAME_INPUTS).count()) === 4);
    const LONG = 'Bartholomew the Great';
    await page.locator('#pilgrim-name-1').fill('Ann');
    await page.locator('#pilgrim-name-2').fill('   ');
    await page.locator('#pilgrim-name-3').pressSequentially(LONG);
    const typed = await inputValues(page);
    const capped = Array.from(LONG).slice(0, MAX_NAME_LENGTH).join('');
    ctx.check(`${label}: a long name is cut to ${MAX_NAME_LENGTH} characters as it is typed`, typed[0] === 'Ann' && typed[2] === capped, JSON.stringify(typed));
    const stored = JSON.parse((await readNames(page)) || 'null');
    ctx.check(`${label}: the names are stored under ppp:names`, Array.isArray(stored) && stored.length === 4 && stored[0] === 'Ann' && stored[2] === capped, JSON.stringify(stored));

    // A reload is the path the update-on-Start reload takes: the names are read again before the first Start.
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector(ROOT);
    const again = await inputValues(page);
    ctx.check(`${label}: after a reload two fields show and field 1 still holds Ann`, again.length === 2 && again[0] === 'Ann', JSON.stringify(again));
    await page.getByRole('button', { name: '4', exact: true }).click();
    const four = await inputValues(page);
    ctx.check(`${label}: after a reload field 3 still holds its name`, four.length === 4 && four[2] === capped, JSON.stringify(four));

    await setQuizMode(page, false);
    await page.getByRole('button', { name: SETUP.start }).click();
    await page.waitForSelector(HANDOFF, { timeout: 5000 });
    const heading = await page.locator(`${HANDOFF} [id$="-heading"]`).textContent();
    ctx.check(`${label}: the pass-the-device heading names the first pilgrim Ann`, heading === PLAY.passTo('Ann'), String(heading));
    await dismissHandoff(page);
    await page.waitForSelector('#draw-card', { state: 'attached' });
    const game = await readGame(page);
    const wantNames = ['Ann', PLAYER_NAMES[1], tidyName(capped), PLAYER_NAMES[3]];
    const chipNames = [...new Set(game.chips.map((c) => c.split(', space')[0]))];
    ctx.check(`${label}: the chips carry the typed names and the default for a blank one`, JSON.stringify(chipNames) === JSON.stringify(wantNames) && game.chips.every((c) => /, space \d+/.test(c)), JSON.stringify({ chips: game.chips, wantNames }));
    ctx.check(`${label}: the turn message names Ann`, game.message !== null && game.message.includes('Ann'), String(game.message));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Four names at the cap, the widest being capital Ms, must not push anything off the small play screens.
const LONG_NAMES = ['MMMMMMMMMMMMMMMM', 'Wilhelmina Wright', 'Maximilian Moore', 'WWWWWWWWWWWWWWWW'];
const EXPECTED = LONG_NAMES.map(tidyName);
const within = (b, w) => b !== null && b.left >= -0.5 && b.right <= w.innerWidth + 0.5 && b.top >= -0.5 && b.bottom <= w.innerHeight + 0.5;

async function namesLong(ctx, preset) {
  const label = `names long ${preset}`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { init: `try { localStorage.setItem('ppp:names', ${JSON.stringify(JSON.stringify(LONG_NAMES))}); } catch (e) {}` });
  try {
    await page.waitForSelector(ROOT);
    await settle(page);
    await page.getByRole('button', { name: '4', exact: true }).click();
    const values = await inputValues(page);
    ctx.check(`${label}: the four stored names read back cut to ${MAX_NAME_LENGTH} characters`, JSON.stringify(values) === JSON.stringify(EXPECTED), JSON.stringify(values));
    await setQuizMode(page, false);
    await page.getByRole('button', { name: SETUP.start }).click();
    await page.waitForSelector(HANDOFF, { timeout: 5000 });
    const hand = await page.evaluate((sel) => {
      const h = document.querySelector(`${sel} [id$="-heading"]`);
      const r = h.getBoundingClientRect();
      return { text: h.textContent, box: { left: r.left, right: r.right, top: r.top, bottom: r.bottom }, scrollWidth: h.scrollWidth, clientWidth: h.clientWidth, innerWidth: window.innerWidth, innerHeight: window.innerHeight };
    }, HANDOFF);
    ctx.check(`${label}: the pass-the-device heading reads ${PLAY.passTo(EXPECTED[0])} and lies inside the window`, hand.text === PLAY.passTo(EXPECTED[0]) && within(hand.box, hand) && hand.scrollWidth <= hand.clientWidth + 1, JSON.stringify(hand));
    await dismissHandoff(page);

    let found = false;
    for (let i = 0; i < 8 && !found; i++) {
      await page.waitForSelector('#draw-card', { state: 'attached' });
      await draw(page);
      await page.waitForFunction(
        (prefix) => [...document.querySelectorAll('button')].some((b) => b.getBoundingClientRect().height > 0 && b.innerText.trimStart().startsWith(prefix)) || document.querySelector('dialog[open]:not([data-handoff])') !== null,
        PLAY.passTo(''),
        { timeout: 8000 },
      ).catch(() => {});
      if ((await page.locator('dialog[open]:not([data-handoff])').count()) > 0) {
        await continueCard(page);
        continue;
      }
      found = true;
    }
    const m = await page.evaluate((prefix) => {
      const b = [...document.querySelectorAll('button')].find((x) => x.getBoundingClientRect().height > 0 && x.innerText.trimStart().startsWith(prefix));
      const doc = document.documentElement;
      const base = { innerWidth: window.innerWidth, innerHeight: window.innerHeight, docW: doc.scrollWidth, docH: doc.scrollHeight };
      if (!b) return { ...base, button: null };
      const r = b.getBoundingClientRect();
      const deck = document.querySelector('#draw-card') || document.querySelector('[data-drawn]');
      const d = deck ? deck.getBoundingClientRect() : null;
      return { ...base, button: { text: b.innerText.trim(), box: { left: r.left, right: r.right, top: r.top, bottom: r.bottom }, scrollWidth: b.scrollWidth, clientWidth: b.clientWidth }, deck: d && { left: d.left, right: d.right, top: d.top, bottom: d.bottom } };
    }, PLAY.passTo(''));
    if (process.env.SETUP_NOTES) console.log(`SETUP_NOTES ${label} ${JSON.stringify({ handoff: hand, play: m })}`);
    ctx.check(`${label}: a Pass to button is on screen after a draw and names one of the four`, found && m.button !== null && EXPECTED.some((n) => m.button.text === PLAY.passTo(n)), JSON.stringify(m.button));
    if (m.button !== null) {
      ctx.check(`${label}: the Pass to button lies inside the window without sideways overflow`, within(m.button.box, m) && m.button.scrollWidth <= m.button.clientWidth + 1, JSON.stringify(m.button));
    }
    ctx.check(`${label}: the deck or drawn card is still inside the window`, m.deck != null && within(m.deck, m), JSON.stringify(m.deck));
    ctx.check(`${label}: the page does not scroll`, m.docH <= m.innerHeight && m.docW <= m.innerWidth, JSON.stringify({ docH: m.docH, docW: m.docW, innerHeight: m.innerHeight, innerWidth: m.innerWidth }));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

async function namesWide(ctx) {
  const label = 'names laptop';
  const { page, context, errors } = await ctx.openPage(ctx, 'laptop');
  try {
    await page.waitForSelector(ROOT);
    await settle(page);
    await page.getByRole('button', { name: '4', exact: true }).click();
    await settle(page);
    const m = await page.evaluate(() => {
      const block = document.querySelector('[data-setup-block="names"]');
      const reading = document.querySelector('[data-setup-reading]');
      const side = document.querySelector('[data-setup-side]');
      const doc = document.documentElement;
      return {
        inReading: block !== null && reading !== null && reading.contains(block),
        sideInputs: side ? side.querySelectorAll('input').length : -1,
        inputs: [...document.querySelectorAll('[data-pilgrim-name]')].map((el) => {
          const r = el.getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        }),
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        side: side ? { sh: side.scrollHeight, ch: side.clientHeight } : null,
        docH: doc.scrollHeight,
        pageY: window.scrollY,
      };
    });
    ctx.check(`${label}: the names block is in the reading column and the right column holds no field`, m.inReading && m.sideInputs === 0, JSON.stringify({ inReading: m.inReading, sideInputs: m.sideInputs }));
    ctx.check(`${label}: all four fields are inside the window before any scrolling`, m.inputs.length === 4 && m.inputs.every((b) => within(b, m)), JSON.stringify(m.inputs));
    ctx.check(`${label}: the right column does not scroll and the page does not scroll`, m.side !== null && m.side.sh <= m.side.ch + 1 && m.docH <= m.innerHeight && m.pageY === 0, JSON.stringify({ side: m.side, docH: m.docH, innerHeight: m.innerHeight }));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function setup(ctx) {
  await phone(ctx);
  await phoneSmall(ctx);
  await wide(ctx, 'laptop');
  await wide(ctx, 'projector');
  await storm(ctx, 'phone');
  await storm(ctx, 'projector');
  await graphicsChoice(ctx);
  await graphicsInGame(ctx);
  await namesFields(ctx);
  for (const preset of ['phone', 'phoneSmall', 'phoneWide']) await namesLong(ctx, preset);
  await namesWide(ctx);
}
