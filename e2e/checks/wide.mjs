// Wide layout group (LAY-02, D-08, D-10): at 1920 by 1080 the play screen is the board viewport on the left and
// the side panel on the right; nothing on the page or the root scrolls; the panel reads, top to bottom, standings,
// turn message, deck, journal; and the turn message is Body text on the room scale (18t at 1.8px per unit, 32.4px).
// Plan 06-08 adds the 1366 by 650 laptop to this group.
import { startGame } from '../lib/harness.mjs';
import { PLAY } from '../../src/content/copy.js';

const BODY_PX = 32.4;
const FONT_TOLERANCE = 1;

// Two frames, so sizes read afterwards belong to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

const read = (page, standingsName) =>
  page.evaluate((name) => {
    const root = document.querySelector('[data-screen]');
    const box = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    };
    const view = document.querySelector('[data-camera-target]');
    const panel = root ? root.querySelector('aside') : null;
    const standings = document.querySelector(`ul[aria-label="${name}"]`);
    const message = root ? root.querySelector('p[aria-live="polite"]') : null;
    const deck = document.querySelector('#draw-card');
    const journal = document.querySelector('[data-journal]');
    return {
      screen: root ? root.getAttribute('data-screen') : null,
      layout: root ? root.getAttribute('data-layout') : null,
      rootScroll: root ? { scrollHeight: root.scrollHeight, clientHeight: root.clientHeight, scrollWidth: root.scrollWidth, clientWidth: root.clientWidth } : null,
      page: { scrollHeight: document.documentElement.scrollHeight, innerHeight: window.innerHeight },
      view: box(view),
      panel: box(panel),
      standings: box(standings),
      message: box(message),
      deck: box(deck),
      journal: box(journal),
      messageFont: message ? parseFloat(getComputedStyle(message).fontSize) : null,
      panelInRoot: panel !== null && panel.parentElement === root,
    };
  }, standingsName);

export default async function wide(ctx) {
  const preset = 'projector';
  const { page, context, errors } = await ctx.openPage(ctx, preset);
  try {
    await startGame(page);
    await settle(page);
    const m = await read(page, PLAY.pilgrims);
    const label = `${preset} play`;

    ctx.check(`${label}: the play root is in the wide layout`, m.screen === 'play' && m.layout === 'wide', `data-screen ${m.screen}, data-layout ${m.layout}`);
    const rs = m.rootScroll;
    ctx.check(
      `${label}: the root does not scroll`,
      rs !== null && rs.scrollHeight <= rs.clientHeight && rs.scrollWidth <= rs.clientWidth,
      rs === null ? 'no root' : `scrollHeight ${rs.scrollHeight} against clientHeight ${rs.clientHeight}, scrollWidth ${rs.scrollWidth} against clientWidth ${rs.clientWidth}`,
    );
    ctx.check(`${label}: the page does not scroll`, m.page.scrollHeight <= m.page.innerHeight, `scrollHeight ${m.page.scrollHeight} against innerHeight ${m.page.innerHeight}`);

    const sideBySide = m.view !== null && m.panel !== null && m.panelInRoot && m.panel.left >= m.view.right - 1;
    ctx.check(
      `${label}: the side panel is to the right of the board viewport`,
      sideBySide,
      `board ${JSON.stringify(m.view)}, panel ${JSON.stringify(m.panel)}, panel is a child of the root: ${m.panelInRoot}`,
    );

    const order = ['standings', 'message', 'deck', 'journal'];
    const tops = order.map((k) => (m[k] === null ? null : m[k].top));
    const ordered = tops.every((v) => v !== null) && tops.every((v, i) => i === 0 || v > tops[i - 1]);
    ctx.check(`${label}: the panel reads standings, message, deck, journal from the top`, ordered, order.map((k, i) => `${k} ${tops[i]}`).join(', '));

    const inPanel = m.panel !== null && order.every((k) => m[k] !== null && m[k].left >= m.panel.left - 0.5 && m[k].right <= m.panel.right + 0.5);
    ctx.check(`${label}: standings, message, deck and journal sit inside the panel`, inPanel, order.map((k) => `${k} ${JSON.stringify(m[k])}`).join(', '));

    ctx.check(
      `${label}: the turn message is ${BODY_PX}px`,
      m.messageFont !== null && Math.abs(m.messageFont - BODY_PX) <= FONT_TOLERANCE,
      `computed font size ${m.messageFont}px`,
    );
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}
