// Setup group (LAY-01, LAY-02, LAY-04): the setup screen on the type scale, in its two arrangements.
// Phone (390 by 844 with the 47 and 34 safe-area insets): one scrolling column with the controls before the reading
// text and Start in a bottom bar that touches the bottom edge, so Start is on screen however far the column is
// scrolled; neither the page nor the root scrolls; every button is at least 44px high and no text is under 14px.
// The pilgrim-count buttons and the Quiz mode switch answer a tap, and Start begins a game.
// Small phone (320 by 568): Start stays on screen and every control in the column scrolls into view above the bar.
// Laptop (1366 by 650) and projector (1920 by 1080): two columns, the controls and Start on the right in a column that
// does not scroll, the reading column on the left scrolling on its own; body text 19.5px and 32.4px.
import { SETUP, QUIZ_UI } from '../../src/content/copy.js';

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
    const pressed = await page.locator(`${ROOT} button[aria-pressed="true"]`).count();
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

export default async function setup(ctx) {
  await phone(ctx);
  await phoneSmall(ctx);
  await wide(ctx, 'laptop');
  await wide(ctx, 'projector');
}
