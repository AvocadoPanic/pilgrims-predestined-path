// Setup group (LAY-01, LAY-02, LAY-04): the setup screen on the type scale, in its two arrangements.
// Phone (390 by 844 with the 47 and 34 safe-area insets): one scrolling column with the controls before the reading
// text and Start in a bottom bar that touches the bottom edge, so Start is on screen however far the column is
// scrolled; neither the page nor the root scrolls; every button is at least 44px high and no text is under 14px.
// The pilgrim-count buttons and the Quiz mode switch answer a tap, and Start begins a game.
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
    ctx.check(`${label}: a tap on the ${QUIZ_UI.switchLabel} switch flips it`, before === 'false' && after === 'true', `${before} then ${after}`);
    await sw.click();

    await page.getByRole('button', { name: SETUP.start }).click();
    const began = await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 }).then(() => true, () => false);
    ctx.check(`${label}: Start begins a game`, began);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

export default async function setup(ctx) {
  await phone(ctx);
}
