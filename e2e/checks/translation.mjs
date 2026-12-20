// Translation group (Phase 7, plans 07-05 and 07-08, D-05, D-06, D-09, BIB-01, BIB-02, BIB-04, BIB-05).
//   node e2e/run.mjs translation
//
// Part "default" (07-05): a first load, with no stored choice (the page opens with translation 'default'), shows the NET
// words on a card with its linked label.
// Phone, a seeded game with Quiz mode off, the first card opened, its answer shown and Go deeper open:
//   - the app root says data-translation="net";
//   - the verse block carries data-verse-translation="net" and holds exactly the NET words stored for its reference;
//   - the label line reads "{Reference} (NET)" and "(NET)" is the one label anchor in the block, to https://netbible.org,
//     opening a new tab with noopener noreferrer, underlined, in the size and weight of the line;
//   - the block's other anchor is the "Read in context" link (07-10): href from the table, target and rel, an accessible
//     name with the reference and host, a row at least 44 layout units tall, and no other anchor on the card;
//     the page logs no error.
//
// Part "pick" (07-08): on a phone with nothing stored the setup picker presses the NET; pressing KJV stores "kjv" at once,
// the first card speaks the KJV words, and after a reload the KJV is pressed on the first frame, before any tap.
//
// Part "mid-game" (07-09): phone, translation 'bsb', a seeded two-pilgrim game played with the player's taps until the next
// draw would open a question card with a verse. Settings is opened, the NET pressed and the sheet closed; the journal row
// and every token position read the same right after as right before, ppp:translation is cleared (the NET is the default
// and is never stored), and the card that opens next carries data-verse-translation net with the NET words.
//
// Part "credits-setup" (07-12, BIB-03, D-07, D-21, D-23): phone, nothing stored. The Bible credits button under the picker opens
// dialog[data-sheet="credits"] holding three [data-credits-section] in the order bsb, kjv, net, each with the heading from the
// copy module, the notice equal to NOTICES and the link rows of CREDIT_LINKS (new tab, noopener noreferrer), then exactly one
// [data-esv-link] to https://www.esv.org/ after the last section. Escape closes it and focus is back on #setup-credits-link.
//
// Part "credits-settings" (07-12, BIB-03): a started game, on a phone and on a laptop. Settings holds the Bible credits button;
// pressing it opens the credits dialog above Settings, so two dialogs are open and the credits one is the one on top. Escape,
// a tap on the scrim and the Close credits button each close the credits sheet alone: Settings stays open beneath it and
// focus is back on #settings-credits-link. D-23: the ESV link-out is the one esv.org anchor, opened or not.
//
// Part "credits-fit" (07-12, UI-SPEC "Layout rules"): at 320 by 568 with Large text the credits body scrolls inside its frame,
// the Close credits button stays in the window, nothing scrolls sideways and no notice is cut.
//
// Part "fit" (07-08, UI-SPEC backstop): at 1280 by 650 with two pilgrims and normal text the setup root does not scroll,
// Start is fully in the window and the translation block's bottom edge is inside it; at 320 by 568 with Large text on, no
// picker button clips its label.
import { startGame, draw, passTurn, unitPx } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { QUESTION_UI, BIBLE, PLAY } from '../../src/content/copy.js';
import { encodeSeed } from '../../src/game/seedCode.js';
import { CITES, POOL, QUESTIONS } from '../../src/content/questions.js';
import { verseText, readLink, READER_HOSTS, NET_LINK, DEFAULT_TRANSLATION, TRANSLATION_IDS, TRANSLATIONS, NOTICES, CREDIT_LINKS, ESV_LINK } from '../../src/content/translations.js';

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
      const anchors = [...block.querySelectorAll('a:not([data-read-link])')].map((a) => {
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
      const rl = [...block.querySelectorAll('a[data-read-link]')].map((a) => ({
        text: a.textContent,
        href: a.getAttribute('href'),
        target: a.getAttribute('target'),
        rel: a.getAttribute('rel'),
        hook: a.getAttribute('data-read-link'),
        name: a.getAttribute('aria-label'),
        height: a.getBoundingClientRect().height,
        underline: getComputedStyle(a).textDecorationLine,
      }));
      return { translation: block.getAttribute('data-verse-translation'), paras, anchors, readLinks: rl, allAnchors: document.querySelectorAll('dialog[open] a').length };
    });
    ctx.check('default: the verse block is there and says data-verse-translation net', read !== null && read.translation === 'net', JSON.stringify(read && read.translation));
    if (read === null) return;
    const want = verseText('net', loc);
    ctx.check('default: the verse text is the NET words stored for the reference, exactly', read.paras[0] === want, `${read.paras[0]} | want ${want}`);
    ctx.check('default: the label line reads "{Reference} (NET)"', read.paras[1] === `${loc} (NET)`, String(read.paras[1]));
    ctx.check('default: "(NET)" is the one label anchor in the block', read.anchors.length === 1 && read.anchors[0].text === '(NET)', JSON.stringify(read.anchors));
    const a = read.anchors[0] || {};
    ctx.check('default: the anchor goes to netbible.org', a.href === NET_LINK && a.href === 'https://netbible.org', String(a.href));
    ctx.check('default: the anchor opens a new tab with noopener noreferrer', a.target === '_blank' && a.rel === 'noopener noreferrer', `${a.target} ${a.rel}`);
    ctx.check('default: the anchor is underlined and keeps the size and weight of its line', a.underline === 'underline' && a.size === a.lineSize && a.weight === a.lineWeight, JSON.stringify(a));
    const rl = read.readLinks[0] || {};
    ctx.check('default: the block holds one Read in context link to the table URL for the NET', read.readLinks.length === 1 && rl.text === BIBLE.readInContext && rl.href === readLink('net', loc) && rl.hook === 'net', JSON.stringify(read.readLinks));
    ctx.check('default: the read link opens a new tab with noopener noreferrer and is underlined', rl.target === '_blank' && rl.rel === 'noopener noreferrer' && rl.underline === 'underline', JSON.stringify(rl));
    ctx.check('default: the read link name holds the reference and the host', rl.name === BIBLE.readInContextName(loc, READER_HOSTS.net), String(rl.name));
    const unit = await unitPx(page, 'u');
    ctx.check('default: the read link row is at least 44 layout units tall', rl.height >= 44 * unit - 0.5, `${rl.height}px at ${unit}px per unit`);
    ctx.check('default: the open card holds no other anchor', read.allAnchors === 2, String(read.allAnchors));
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
      return block ? { translation: block.getAttribute('data-verse-translation'), words: block.querySelector('p')?.textContent ?? null, anchors: block.querySelectorAll('a:not([data-read-link])').length, readHref: block.querySelector('a[data-read-link]')?.getAttribute('href') ?? null } : null;
    });
    ctx.check('pick: the first card speaks the KJV words stored for its reference', read !== null && read.translation === 'kjv' && read.words === verseText('kjv', loc), JSON.stringify(read));
    ctx.check('pick: the KJV label is not a link', read !== null && read.anchors === 0, JSON.stringify(read));
    ctx.check('pick: the KJV read link goes to the ebible.org chapter', read !== null && read.readHref === readLink('kjv', loc), JSON.stringify(read));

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

// A seeded two-pilgrim game, quiz off, whose first question card (one with a verse) opens on a draw after at least three
// plain draws: { code, before } where before is the list of taps to play ('draw' or 'pass') before that last draw.
function midGameScenario() {
  for (let seed = 1; seed <= 600; seed++) {
    const code = encodeSeed(seed);
    const mm = mirror({ code, numP: 2, quiz: false });
    const taps = [];
    let draws = 0;
    for (let n = 0; n < 200 && mm.state.phase === 'play'; n++) {
      const s = mm.state;
      if (s.ts === 'draw') {
        const preview = mirror({ code, numP: 2, quiz: false });
        for (const t of taps) preview[t === 'draw' ? 'draw' : 'pass']();
        preview.draw();
        if (preview.state.question) {
          if (draws >= 3 && verseOf(preview) !== null) return { code, before: taps, mm, loc: verseOf(preview) };
          break;
        }
        taps.push('draw');
        mm.draw();
        draws += 1;
      } else if (s.ts === 'next') {
        taps.push('pass');
        mm.pass();
      } else break;
    }
  }
  return null;
}

async function midGamePart(ctx) {
  const game = midGameScenario();
  ctx.check('mid-game: a seeded game with a verse card after three plain draws exists', game !== null, 'no seed');
  if (game === null) return;
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, translation: 'bsb' });
  try {
    await startGame(page, { pilgrims: 2, quiz: false });
    for (const t of game.before) {
      if (t === 'draw') await draw(page);
      else await passTurn(page);
    }
    const read = () =>
      page.evaluate(() => ({
        row: document.querySelector('#journal-row')?.textContent ?? null,
        tokens: [...document.querySelectorAll('[data-token]')].map((g) => [g.getAttribute('data-token'), g.style.transform]),
        root: document.querySelector('[data-screen]')?.getAttribute('data-translation') ?? null,
        stored: localStorage.getItem('ppp:translation'),
      }));
    await settle(page);
    const before = await read();
    ctx.check('mid-game: the game is under way, BSB is stored and the root says bsb', before.stored === 'bsb' && before.root === 'bsb' && before.tokens.length === 2 && before.row !== null, JSON.stringify(before));

    await page.locator('#settings-button').click();
    const sheet = page.locator('dialog[data-sheet="settings"][open]');
    await sheet.waitFor({ state: 'attached', timeout: 5000 });
    const group = await sheet.evaluate((el) => {
      const g = el.querySelector('[data-translation-group]');
      if (!g) return null;
      const buttons = [...g.querySelectorAll('button')];
      return { ids: buttons.map((b) => b.getAttribute('data-translation-option')), pressed: buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-translation-option')), labelId: g.getAttribute('aria-labelledby'), helpId: g.getAttribute('aria-describedby') };
    });
    ctx.check('mid-game: Settings holds the three-button group with BSB pressed', group !== null && JSON.stringify(group.ids) === '["bsb","kjv","net"]' && JSON.stringify(group.pressed) === '["bsb"]', JSON.stringify(group));
    ctx.check('mid-game: the Settings group uses the settings-prefixed ids', group !== null && group.labelId === 'settings-translation-label' && group.helpId === 'settings-translation-help', JSON.stringify(group));
    const order = await sheet.evaluate((el) => {
      const first = el.querySelector('button[role="switch"]');
      return { firstSwitch: first ? first.getAttribute('aria-describedby') : null };
    });
    ctx.check('mid-game: the first switch in Settings is still Quiz mode', order.firstSwitch === 'settings-quiz-help', JSON.stringify(order));

    await sheet.locator('[data-translation-option="net"]').click();
    const during = await read();
    ctx.check('mid-game: pressing NET applies at once and clears the stored pick', during.root === 'net' && during.stored === null, JSON.stringify(during));
    await sheet.getByRole('button', { name: PLAY.closeSheet }).click();
    await page.locator('dialog[data-sheet="settings"][open]').waitFor({ state: 'detached', timeout: 5000 });
    await settle(page);
    const after = await read();
    ctx.check('mid-game: the journal row reads the same after the switch as before', after.row === before.row, JSON.stringify([before.row, after.row]));
    ctx.check('mid-game: every token position is the same after the switch as before', JSON.stringify(after.tokens) === JSON.stringify(before.tokens), JSON.stringify([before.tokens, after.tokens]));

    await draw(page);
    game.mm.draw();
    await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.showAnswer }).click();
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    const card = await page.evaluate(() => {
      const block = document.querySelector('dialog[open] [data-verse-translation]');
      return block ? { translation: block.getAttribute('data-verse-translation'), words: block.querySelector('p')?.textContent ?? null } : null;
    });
    ctx.check('mid-game: the next card speaks the NET words stored for its reference', card !== null && card.translation === 'net' && card.words === verseText('net', game.loc), JSON.stringify(card));
    ctx.check('mid-game: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// What the open credits sheet holds, read from the page: the sections in document order, the ESV link-outs and where the first
// ESV link sits against the last section.
export const readCredits = (page) =>
  page.evaluate(() => {
    const sheet = document.querySelector('dialog[data-sheet="credits"][open]');
    if (!sheet) return null;
    const sections = [...sheet.querySelectorAll('[data-credits-section]')].map((el) => ({
      id: el.getAttribute('data-credits-section'),
      heading: el.querySelector('h3')?.textContent ?? null,
      notice: el.querySelector('p')?.textContent ?? null,
      links: [...el.querySelectorAll('a')].map((a) => ({ text: a.textContent, href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel') })),
    }));
    const esv = [...sheet.querySelectorAll('[data-esv-link]')].map((a) => ({ text: a.textContent, href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), name: a.getAttribute('aria-label'), inSection: a.closest('[data-credits-section]') !== null }));
    const lastSection = sheet.querySelectorAll('[data-credits-section]')[sheet.querySelectorAll('[data-credits-section]').length - 1];
    const first = sheet.querySelector('[data-esv-link]');
    const after = lastSection && first ? Boolean(lastSection.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING) : false;
    const all = [...sheet.querySelectorAll('a')].map((a) => ({ target: a.getAttribute('target'), rel: a.getAttribute('rel') }));
    return { title: sheet.querySelector('h2')?.textContent ?? null, sections, esv, esvAfterLast: after, allAnchors: all, opener: { id: document.activeElement?.id ?? null }, anchorsInDocument: document.querySelectorAll('a[href*="esv.org"]').length };
  });

async function creditsSetupPart(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { translation: 'default' });
  try {
    await page.waitForSelector('#setup-credits-link', { state: 'attached' });
    const button = await page.evaluate(() => {
      const b = document.querySelector('#setup-credits-link');
      return b ? { text: b.textContent, popup: b.getAttribute('aria-haspopup'), hook: b.hasAttribute('data-credits-link'), inBlock: b.closest('[data-setup-block="translation"]') !== null, tag: b.tagName } : null;
    });
    ctx.check('credits-setup: the translation block holds a Bible credits button that opens a dialog', button !== null && button.tag === 'BUTTON' && button.text === BIBLE.credits.button && button.popup === 'dialog' && button.hook && button.inBlock, JSON.stringify(button));
    const none = await page.evaluate(() => document.querySelectorAll('a[href*="esv.org"]').length);
    ctx.check('credits-setup: before the panel opens no ESV link is on the page', none === 0, String(none));

    await page.locator('#setup-credits-link').click();
    await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    const read = await readCredits(page);
    ctx.check('credits-setup: the credits dialog is open with the title from the copy module', read !== null && read.title === BIBLE.credits.title, JSON.stringify(read && read.title));
    if (read === null) return;
    ctx.check('credits-setup: three sections in the order bsb, kjv, net', JSON.stringify(read.sections.map((x) => x.id)) === '["bsb","kjv","net"]', JSON.stringify(read.sections.map((x) => x.id)));
    for (const sec of read.sections) {
      ctx.check(`credits-setup: ${sec.id} heading comes from the copy module`, sec.heading === BIBLE.credits.headings[sec.id], String(sec.heading));
      ctx.check(`credits-setup: ${sec.id} notice equals the registry text, exactly`, sec.notice === NOTICES[sec.id], String(sec.notice));
      ctx.check(`credits-setup: ${sec.id} links are the registry rows, each in a new tab with noopener noreferrer`, JSON.stringify(sec.links.map((l) => [l.text, l.href])) === JSON.stringify(CREDIT_LINKS[sec.id].map((l) => [l.text, l.href])) && sec.links.every((l) => l.target === '_blank' && l.rel === 'noopener noreferrer'), JSON.stringify(sec.links));
    }
    ctx.check('credits-setup: exactly one ESV link-out, to the esv.org home page, outside every section', read.esv.length === 1 && read.esv[0].href === ESV_LINK && ESV_LINK === 'https://www.esv.org/' && !read.esv[0].inSection, JSON.stringify(read.esv));
    ctx.check('credits-setup: the ESV link reads "Read the ESV on esv.org" and opens a new tab with noopener noreferrer', read.esv.length === 1 && read.esv[0].text === BIBLE.credits.esvLink && read.esv[0].name === null && read.esv[0].target === '_blank' && read.esv[0].rel === 'noopener noreferrer', JSON.stringify(read.esv));
    ctx.check('credits-setup: the ESV line comes after the last section', read.esvAfterLast, String(read.esvAfterLast));
    ctx.check('credits-setup: every anchor in the sheet opens a new tab with noopener noreferrer', read.allAnchors.length === 5 && read.allAnchors.every((l) => l.target === '_blank' && l.rel === 'noopener noreferrer'), JSON.stringify(read.allAnchors));
    ctx.check('credits-setup: the only esv.org anchor on the page is the link-out', read.anchorsInDocument === 1, String(read.anchorsInDocument));

    await page.keyboard.press('Escape');
    await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'detached', timeout: 5000 });
    await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'setup-credits-link', null, { timeout: 5000 });
    ctx.check('credits-setup: Escape closes the sheet and focus is back on the Bible credits button', true, '');
    ctx.check('credits-setup: no page error', errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Which dialogs are open and which is on top, and where focus is: the stacking facts the credits-settings part reads.
const readStack = (page) =>
  page.evaluate(() => {
    const open = [...document.querySelectorAll('dialog[open]')].map((d) => d.getAttribute('data-sheet'));
    const credits = document.querySelector('dialog[data-sheet="credits"][open] [data-frame]');
    let topAtCenter = null;
    if (credits) {
      const r = credits.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 60));
      topAtCenter = hit && hit.closest('dialog') ? hit.closest('dialog').getAttribute('data-sheet') : null;
    }
    return { open, topAtCenter, focus: document.activeElement ? document.activeElement.id : null };
  });

async function creditsSettingsPart(ctx, preset) {
  const tag = `credits-settings ${preset}`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { translation: 'default' });
  try {
    await startGame(page, { pilgrims: 2, quiz: false });
    await page.locator('#settings-button').click();
    await page.locator('dialog[data-sheet="settings"][open]').waitFor({ state: 'attached', timeout: 5000 });
    const button = await page.evaluate(() => {
      const b = document.querySelector('dialog[data-sheet="settings"] #settings-credits-link');
      const group = document.querySelector('dialog[data-sheet="settings"] [data-translation-group]');
      return b ? { text: b.textContent, popup: b.getAttribute('aria-haspopup'), afterGroup: group ? Boolean(group.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) : false } : null;
    });
    ctx.check(`${tag}: Settings holds the Bible credits button after the picker`, button !== null && button.text === BIBLE.credits.button && button.popup === 'dialog' && button.afterGroup, JSON.stringify(button));

    for (const way of ['Escape', 'scrim', 'Close']) {
      await page.locator('#settings-credits-link').click();
      await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'attached', timeout: 5000 });
      await settle(page);
      const stack = await readStack(page);
      ctx.check(`${tag} (${way}): two dialogs are open, settings and credits, and the credits one is on top`, JSON.stringify(stack.open) === '["settings","credits"]' && stack.topAtCenter === 'credits', JSON.stringify(stack));
      if (way === 'Escape') {
        const read = await readCredits(page);
        ctx.check(`${tag}: the sheet holds the three sections in order and one ESV link-out`, read !== null && JSON.stringify(read.sections.map((x) => x.id)) === '["bsb","kjv","net"]' && read.esv.length === 1 && read.esv[0].href === ESV_LINK, JSON.stringify(read && [read.sections.map((x) => x.id), read.esv]));
        await page.keyboard.press('Escape');
      } else if (way === 'scrim') {
        await page.locator('dialog[data-sheet="credits"] [data-scrim]').click({ position: { x: 4, y: 4 } });
      } else {
        await page.locator('dialog[data-sheet="credits"]').getByRole('button', { name: BIBLE.credits.close }).click();
      }
      await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'detached', timeout: 5000 });
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'settings-credits-link', null, { timeout: 5000 });
      const after = await readStack(page);
      ctx.check(`${tag} (${way}): only the credits sheet closed, Settings is still open and focus is on the credits button`, JSON.stringify(after.open) === '["settings"]' && after.focus === 'settings-credits-link', JSON.stringify(after));
    }
    ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

async function creditsFitPart(ctx) {
  const { page, context, errors } = await ctx.openPage(ctx, 'phoneSmall', { translation: 'default' });
  try {
    await page.getByRole('switch', { name: /large text/i }).click();
    await page.locator('#setup-credits-link').click();
    await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    const m = await page.evaluate(() => {
      const d = document.querySelector('dialog[data-sheet="credits"][open]');
      const body = d.querySelector('[data-sheet-body]');
      const frame = d.querySelector('[data-frame]');
      const close = [...d.querySelectorAll('button')].pop().getBoundingClientRect();
      const notices = [...d.querySelectorAll('[data-credits-section] p')].map((p) => ({ sw: p.scrollWidth, cw: p.clientWidth, h: p.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(p).lineHeight) }));
      const fr = frame.getBoundingClientRect();
      const before = body.scrollTop;
      body.scrollTop = body.scrollHeight;
      const scrolled = body.scrollTop > before;
      const last = d.querySelector('[data-esv-link]').getBoundingClientRect();
      const br = body.getBoundingClientRect();
      return {
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        bodyScrolls: body.scrollHeight > body.clientHeight,
        scrolled,
        lastInBody: last.bottom <= br.bottom + 1 && last.top >= br.top - 1,
        closeInside: close.top >= 0 && close.bottom <= window.innerHeight + 0.5,
        frameInside: fr.left >= 0 && fr.right <= window.innerWidth + 0.5 && fr.bottom <= window.innerHeight + 0.5,
        sideways: document.documentElement.scrollWidth > window.innerWidth || frame.scrollWidth > frame.clientWidth,
        notices,
      };
    });
    ctx.check('credits-fit: at 320 by 568 with Large text the body scrolls inside the frame and reaches the ESV line', m.bodyScrolls && m.scrolled && m.lastInBody, JSON.stringify(m));
    ctx.check('credits-fit: the Close credits button stays inside the window', m.closeInside && m.frameInside, JSON.stringify(m));
    ctx.check('credits-fit: nothing scrolls sideways', !m.sideways, JSON.stringify(m));
    ctx.check('credits-fit: every notice shows whole: no line is wider than its box and each is at least one line tall', m.notices.length === 3 && m.notices.every((n) => n.sw <= n.cw && n.h >= n.lh - 0.5), JSON.stringify(m.notices));
    ctx.check('credits-fit: no page error', errors.length === 0, errors.join(' | '));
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
  await midGamePart(ctx);
  await creditsSetupPart(ctx);
  await creditsSettingsPart(ctx, 'phone');
  await creditsSettingsPart(ctx, 'laptop');
  await creditsFitPart(ctx);
  await fitPart(ctx);
}
