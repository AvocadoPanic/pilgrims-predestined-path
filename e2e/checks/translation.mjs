// Translation group (Phase 7, plans 07-05 and 07-08, D-05, D-06, D-09, BIB-01, BIB-02, BIB-04, BIB-05).
//   node e2e/run.mjs translation
//
// Part "default" (07-05): a first load, with no stored choice (the page opens with translation 'default'), shows the NET
// words on a card with its linked label.
// Phone, a seeded game with Quiz mode off, the first card opened, its answer shown and Go deeper open:
//   - the app root says data-translation="net";
//   - the verse block carries data-verse-translation="net" and holds exactly the NET words stored for its reference;
//   - the label line reads "{Reference} (NET)" and "(NET)" is the one anchor in the block, to https://netbible.org,
//     opening a new tab with noopener noreferrer, underlined, in the size and weight of the line;
//   - the card holds no other anchor, and the page logs no error.
//
// Part "pick" (07-08): on a phone with nothing stored the setup picker presses the NET; pressing KJV stores "kjv" at once,
// the first card speaks the KJV words, and after a reload the KJV is pressed on the first frame, before any tap.
//
// Part "fit" (07-08, UI-SPEC backstop): at 1280 by 650 with two pilgrims and normal text the setup root does not scroll,
// Start is fully in the window and the translation block's bottom edge is inside it; at 320 by 568 with Large text on, no
// picker button clips its label.
import { startGame, draw } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { QUESTION_UI, BIBLE } from '../../src/content/copy.js';
import { CITES, POOL, QUESTIONS } from '../../src/content/questions.js';
import { verseText, NET_LINK, DEFAULT_TRANSLATION, TRANSLATION_IDS, TRANSLATIONS } from '../../src/content/translations.js';

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

// The card record the mirror says the page is showing, and the scripture reference of its verse block.
function verseOf(mm) {
  const q = mm.state.question;
  if (!q) return null;
  const card = q.kind === 'pool' ? POOL[q.pid] : QUESTIONS[q.at];
  const rec = card && card.deeper && CITES[card.deeper.verse];
  return rec && rec.src === 'bsb' ? rec.loc : null;
}

async function defaultPart(ctx) {
  const game = findScenario('firstQuestion');
  if (!game) throw new Error('no firstQuestion scenario');
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, translation: 'default' });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    for (const s of game.steps) {
      if (s.a !== 'draw') throw new Error(`the firstQuestion scenario holds a ${s.a} step this group does not play`);
      await draw(page);
      mm.draw();
    }
    await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
    const loc = verseOf(mm);
    ctx.check('default: the card the page opens has a scripture verse block to read', loc !== null, String(loc));
    if (loc === null) return;

    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.showAnswer }).click();
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);

    const root = await page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-translation') ?? null);
    ctx.check('default: the registry default is the NET', DEFAULT_TRANSLATION === 'net', DEFAULT_TRANSLATION);
    ctx.check('default: the app root says data-translation net', root === 'net', String(root));

    const read = await page.evaluate(() => {
      const block = document.querySelector('dialog[open] [data-verse-translation]');
      if (!block) return null;
      const anchors = [...block.querySelectorAll('a')].map((a) => {
        const cs = getComputedStyle(a);
        const line = a.parentElement ? getComputedStyle(a.parentElement) : null;
        return {
          text: a.textContent,
          href: a.getAttribute('href'),
          target: a.getAttribute('target'),
          rel: a.getAttribute('rel'),
          underline: cs.textDecorationLine,
          size: cs.fontSize,
          weight: cs.fontWeight,
          lineSize: line ? line.fontSize : null,
          lineWeight: line ? line.fontWeight : null,
        };
      });
      const paras = [...block.querySelectorAll('p')].map((p) => p.textContent);
      return { translation: block.getAttribute('data-verse-translation'), paras, anchors, allAnchors: document.querySelectorAll('dialog[open] a').length };
    });
    ctx.check('default: the verse block is there and says data-verse-translation net', read !== null && read.translation === 'net', JSON.stringify(read && read.translation));
    if (read === null) return;
    const want = verseText('net', loc);
    ctx.check('default: the verse text is the NET words stored for the reference, exactly', read.paras[0] === want, `${read.paras[0]} | want ${want}`);
    ctx.check('default: the label line reads "{Reference} (NET)"', read.paras[1] === `${loc} (NET)`, String(read.paras[1]));
    ctx.check('default: "(NET)" is the one anchor in the block', read.anchors.length === 1 && read.anchors[0].text === '(NET)', JSON.stringify(read.anchors));
    const a = read.anchors[0] || {};
    ctx.check('default: the anchor goes to netbible.org', a.href === NET_LINK && a.href === 'https://netbible.org', String(a.href));
    ctx.check('default: the anchor opens a new tab with noopener noreferrer', a.target === '_blank' && a.rel === 'noopener noreferrer', `${a.target} ${a.rel}`);
    ctx.check('default: the anchor is underlined and keeps the size and weight of its line', a.underline === 'underline' && a.size === a.lineSize && a.weight === a.lineWeight, JSON.stringify(a));
    ctx.check('default: the open card holds no other anchor', read.allAnchors === 1, String(read.allAnchors));
    ctx.check('default: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The state of the setup picker, read from the page: which buttons exist, which are pressed and the helper line.
const readPicker = (page) =>
  page.evaluate(() => {
    const group = document.querySelector('[data-translation-group]');
    if (!group) return null;
    const buttons = [...group.querySelectorAll('button')];
    const helpId = group.getAttribute('aria-describedby');
    const labelId = group.getAttribute('aria-labelledby');
    return {
      ids: buttons.map((b) => b.getAttribute('data-translation-option')),
      texts: buttons.map((b) => b.textContent),
      names: buttons.map((b) => b.getAttribute('aria-label')),
      pressed: buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-translation-option')),
      label: labelId ? document.getElementById(labelId)?.textContent ?? null : null,
      helper: helpId ? document.getElementById(helpId)?.textContent ?? null : null,
      stored: localStorage.getItem('ppp:translation'),
    };
  });

async function pickPart(ctx) {
  const game = findScenario('firstQuestion');
  if (!game) throw new Error('no firstQuestion scenario');
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, translation: 'default' });
  try {
    const first = await readPicker(page);
    ctx.check('pick: the setup screen holds the picker', first !== null, JSON.stringify(first));
    if (first === null) return;
    ctx.check('pick: three buttons in the order BSB, KJV, NET, named in full', JSON.stringify(first.ids) === '["bsb","kjv","net"]' && JSON.stringify(first.texts) === '["BSB","KJV","NET"]' && JSON.stringify(first.names) === JSON.stringify(TRANSLATION_IDS.map((id) => `${TRANSLATIONS[id].abbr}, ${TRANSLATIONS[id].name}`)), JSON.stringify(first));
    ctx.check('pick: with nothing stored the NET is pressed and nothing is written', JSON.stringify(first.pressed) === '["net"]' && first.stored === null, JSON.stringify(first));
    ctx.check('pick: the label and the helper read from the copy module', first.label === BIBLE.label && first.helper === BIBLE.helper(TRANSLATIONS.net.name), JSON.stringify([first.label, first.helper]));

    await page.locator('[data-translation-option="kjv"]').click();
    const picked = await readPicker(page);
    ctx.check('pick: KJV is pressed alone at once and the helper names the King James Version', JSON.stringify(picked.pressed) === '["kjv"]' && picked.helper === BIBLE.helper(TRANSLATIONS.kjv.name), JSON.stringify(picked));
    ctx.check('pick: the pick is stored as "kjv" at once', picked.stored === 'kjv', String(picked.stored));
    const rootNow = await page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-translation') ?? null);
    ctx.check('pick: the app root says data-translation kjv', rootNow === 'kjv', String(rootNow));

    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    for (const s of game.steps) {
      if (s.a !== 'draw') throw new Error(`the firstQuestion scenario holds a ${s.a} step this group does not play`);
      await draw(page);
      mm.draw();
    }
    await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
    const loc = verseOf(mm);
    ctx.check('pick: the card the page opens has a scripture verse block to read', loc !== null, String(loc));
    if (loc === null) return;
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.showAnswer }).click();
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    const read = await page.evaluate(() => {
      const block = document.querySelector('dialog[open] [data-verse-translation]');
      return block ? { translation: block.getAttribute('data-verse-translation'), words: block.querySelector('p')?.textContent ?? null, anchors: block.querySelectorAll('a').length } : null;
    });
    ctx.check('pick: the first card speaks the KJV words stored for its reference', read !== null && read.translation === 'kjv' && read.words === verseText('kjv', loc), JSON.stringify(read));
    ctx.check('pick: the KJV label is not a link', read !== null && read.anchors === 0, JSON.stringify(read));

    // A reload: the pick is read before the first render, so the KJV is pressed on the first frame after load.
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('[data-translation-group]', { state: 'attached' });
    const after = await readPicker(page);
    ctx.check('pick: after a reload the KJV is pressed before any tap', after !== null && JSON.stringify(after.pressed) === '["kjv"]' && after.stored === 'kjv', JSON.stringify(after));
    const rootAfter = await page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-translation') ?? null);
    ctx.check('pick: after a reload the app root says data-translation kjv', rootAfter === 'kjv', String(rootAfter));

    // Picking the default again clears the key, so a later change of default reaches this device.
    await page.locator('[data-translation-option="net"]').click();
    const back = await readPicker(page);
    ctx.check('pick: picking the NET presses it and clears the key', JSON.stringify(back.pressed) === '["net"]' && back.stored === null, JSON.stringify(back));
    ctx.check('pick: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

async function fitPart(ctx) {
  // The UI-SPEC writes the check at 1280 by 650; the laptop preset is 1366 by 650, so this page sets its own viewport.
  const wide = await ctx.openPage(ctx, 'laptop', { translation: 'default' });
  try {
    const { page, errors } = wide;
    await page.setViewportSize({ width: 1280, height: 650 });
    await page.waitForSelector('[data-setup-block="translation"]', { state: 'attached' });
    await page.getByRole('button', { name: '2', exact: true }).click();
    await settle(page);
    const m = await page.evaluate(() => {
      const root = document.querySelector('[data-screen="setup"]');
      const box = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, left: r.left, right: r.right };
      };
      return {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        root: root ? { sh: root.scrollHeight, ch: root.clientHeight } : null,
        start: box(document.querySelector('[data-setup-start]')),
        block: box(document.querySelector('[data-setup-block="translation"]')),
        side: (() => {
          const side = document.querySelector('[data-setup-side]');
          return side ? { sh: side.scrollHeight, ch: side.clientHeight } : null;
        })(),
      };
    });
    const inside = (b) => b !== null && b.top >= 0 && b.bottom <= m.innerHeight && b.left >= 0 && b.right <= m.innerWidth;
    ctx.check('fit: at 1280 by 650 the window is that size', m.innerWidth === 1280 && m.innerHeight === 650, `${m.innerWidth} by ${m.innerHeight}`);
    ctx.check('fit: at 1280 by 650 with two pilgrims the setup root does not scroll', m.root !== null && m.root.sh <= m.root.ch, JSON.stringify(m.root));
    ctx.check('fit: at 1280 by 650 Start is fully inside the window', inside(m.start), JSON.stringify(m.start));
    ctx.check("fit: at 1280 by 650 the translation block's bottom edge is inside the window", inside(m.block), JSON.stringify(m.block));
    ctx.check('fit: the controls column still does not scroll', m.side !== null && m.side.sh <= m.side.ch + 1, JSON.stringify(m.side));
    ctx.check('fit: no page error on the laptop', errors.length === 0, errors.join(' | '));
  } finally {
    await wide.context.close();
  }

  const small = await ctx.openPage(ctx, 'phoneSmall', { translation: 'default' });
  try {
    const { page, errors } = small;
    await page.waitForSelector('[data-translation-group]', { state: 'attached' });
    await page.getByRole('switch', { name: /large text/i }).click();
    await settle(page);
    const m = await page.evaluate(() => {
      const group = document.querySelector('[data-translation-group]');
      const buttons = [...group.querySelectorAll('button')].map((b) => ({ id: b.getAttribute('data-translation-option'), sw: b.scrollWidth, cw: b.clientWidth, sh: b.scrollHeight, ch: b.clientHeight }));
      const g = group.getBoundingClientRect();
      const tops = [...group.querySelectorAll('button')].map((b) => Math.round(b.getBoundingClientRect().top));
      return { buttons, tops, groupRight: g.right, innerWidth: window.innerWidth, docW: document.documentElement.scrollWidth };
    });
    ctx.check('fit: at 320 by 568 with Large text three buttons are there', m.buttons.length === 3, JSON.stringify(m.buttons));
    ctx.check('fit: at 320 by 568 with Large text no picker label is clipped', m.buttons.every((b) => b.sw <= b.cw && b.sh <= b.ch), JSON.stringify(m.buttons));
    ctx.check('fit: at 320 by 568 with Large text the three buttons stay in one row', new Set(m.tops).size === 1, JSON.stringify(m.tops));
    ctx.check('fit: at 320 by 568 with Large text the group stays inside the window and the page does not scroll sideways', m.groupRight <= m.innerWidth && m.docW <= m.innerWidth, JSON.stringify([m.groupRight, m.docW, m.innerWidth]));
    ctx.check('fit: no page error on the small phone', errors.length === 0, errors.join(' | '));
  } finally {
    await small.context.close();
  }
}

export default async function translation(ctx) {
  await defaultPart(ctx);
  await pickPart(ctx);
  await fitPart(ctx);
}
