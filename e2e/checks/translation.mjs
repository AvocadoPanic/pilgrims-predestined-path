// Translation group (Phase 7, plan 07-05, D-06, D-09, BIB-02, BIB-04). Part "default": a first load, with no stored
// choice, shows the NET words on a card with its linked label.
//
//   node e2e/run.mjs translation
//
// Phone, a seeded game with Quiz mode off, the first card opened, its answer shown and Go deeper open:
//   - the app root says data-translation="net";
//   - the verse block carries data-verse-translation="net" and holds exactly the NET words stored for its reference;
//   - the label line reads "{Reference} (NET)" and "(NET)" is the one anchor in the block, to https://netbible.org,
//     opening a new tab with noopener noreferrer, underlined, in the size and weight of the line;
//   - the card holds no other anchor, and the page logs no error.
import { startGame, draw } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { QUESTION_UI } from '../../src/content/copy.js';
import { CITES, POOL, QUESTIONS } from '../../src/content/questions.js';
import { verseText, NET_LINK, DEFAULT_TRANSLATION } from '../../src/content/translations.js';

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
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code });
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

export default async function translation(ctx) {
  await defaultPart(ctx);
}
