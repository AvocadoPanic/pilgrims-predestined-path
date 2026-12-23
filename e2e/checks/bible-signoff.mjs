// Bible sign-off group (Phase 7, plan 07-16, D-18): the screenshots the user approves before the translation picker, the
// credits panel, the verse labels and links, the difference notes and the offline note ship, and the sheet that asks the
// questions. Every picture is taken from the production build with the Classic board (except one High shot of the offline
// note in play), with Large text off and on, and each page that shows verse text, a link or a note is asserted before it is
// photographed, so a picture can only be of the right thing.
//
//   node e2e/run.mjs bible-signoff --out .planning/phases/07-your-translation-even-offline/signoff
//
// The edition comes from the folder above --out: its name up to the first hyphen is the prefix, and the sheet is
// <prefix>-SIGNOFF.md one folder up. index.html (the gallery) goes into --out. An existing "Reply" section and its status
// line are kept as they are, so the sheet can be regenerated after an edit.
//
// The 64 pictures are named NN-<screen>-<preset>-<normal|large>.jpg. The group fails when a capture is under 20 kB or missing.
//
// Tuning aid (the group is then partial: no total checks and no sheet or gallery are written):
//   PPP_BIBLE_ONLY=<screen>[,<screen>]   captures only those screens, for example "verse-net,diff-acts"
//
// The offline shots switch the emulated network off after the page has loaded and show the labels the app draws on the
// offline event. They do not reload while offline, so Playwright's navigator.onLine quirk after a reload (see offlineAgain in
// offline.mjs) does not arise.
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startGame, draw, passTurn, continueCard } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { OFFLINE, QUESTION_UI, BIBLE, DIFFERENCES } from '../../src/content/copy.js';
import { QUESTIONS, POOL, CITES } from '../../src/content/questions.js';
import { verseText, readLink, READER_HOSTS, NET_LINK, ESV_LINK, TRANSLATIONS, TRANSLATION_IDS, NOTICES } from '../../src/content/translations.js';
import { readBlock } from './offline.mjs';
import { readCredits } from './translation.mjs';

const MIN_BYTES = 20000;
const AWAITING = 'Status: awaiting sign-off';
const SIZES = ['normal', 'large'];
const PRESET_NAME = {
  phone: 'phone 390 by 844',
  projector: 'wide 1920 by 1080',
  laptop: 'laptop 1280 by 650',
  phoneSmall: 'small phone 320 by 568',
};
const BOTH = ['phone', 'projector'];

// The screens, in sheet order, with the presets each is captured on. Large text off and on is taken for every one.
const SCREENS = [
  { id: 'setup', title: 'Setup, with the three-button Bible translation picker and the Bible credits button', presets: ['phone', 'projector', 'laptop'] },
  { id: 'settings', title: 'Settings sheet, with the picker after Graphics', presets: BOTH },
  { id: 'credits-top', title: 'Bible credits panel, top (opened from setup)', presets: BOTH },
  { id: 'credits-end', title: 'Bible credits panel, scrolled to the NET section and the ESV line', presets: BOTH },
  { id: 'credits-stacked', title: 'Bible credits panel opened from Settings (stacked above it)', presets: BOTH },
  { id: 'verse-bsb', title: 'Go deeper verse block in the BSB (the Read in context link goes to Bible Hub)', presets: BOTH },
  { id: 'verse-kjv', title: 'The same Go deeper verse block in the KJV', presets: BOTH },
  { id: 'verse-net', title: 'The same Go deeper verse block in the NET, with its linked (NET) label', presets: BOTH },
  { id: 'offline-card', title: 'The same NET card offline, with both (needs internet) labels', presets: ['phone', 'projector', 'phoneSmall'] },
  { id: 'diff-acts', title: 'Difference note, Acts 13:48', presets: BOTH },
  { id: 'diff-romans', title: 'Difference note, Romans 9:22', presets: BOTH },
  { id: 'diff-timothy', title: 'Difference note, 1 Timothy 2:4', presets: BOTH },
  { id: 'inline-quote', title: 'The inline Romans 9:16 quote with its abbreviation and link (a Quiz mode answer note)', presets: BOTH },
  { id: 'note-setup', title: 'The offline note on setup', presets: BOTH },
  { id: 'note-play', title: 'The offline note in play (Classic board)', presets: ['phone'] },
  { id: 'note-play-high', title: 'The offline note in play (High, the 3D road)', presets: ['phone'] },
];

function edition(outDir) {
  const prefix = basename(dirname(outDir)).split('-')[0];
  const list = [];
  for (const s of SCREENS) for (const preset of s.presets) for (const size of SIZES) list.push({ screen: s.id, preset, size });
  const shots = list.map((s, i) => ({ ...s, n: i + 1, file: `${String(i + 1).padStart(2, '0')}-${s.screen}-${s.preset}-${s.size}.jpg` }));
  return {
    prefix,
    sheet: `${prefix}-SIGNOFF.md`,
    shots,
    pattern: /^\d\d-[a-z0-9-]+-(phone|projector|laptop|phoneSmall)-(normal|large)\.jpg$/,
    shotFile: (screen, preset, size) => shots.find((s) => s.screen === screen && s.preset === preset && s.size === size).file,
  };
}
let ED = null;

const ONLY = process.env.PPP_BIBLE_ONLY ? process.env.PPP_BIBLE_ONLY.split(',').map((s) => s.trim()).filter(Boolean) : null;
const PARTIAL = ONLY !== null;
const wanted = (screen) => ONLY === null || ONLY.includes(screen);

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const largeInit = "try{localStorage.setItem('ppp:large','on')}catch(e){}";

/* ═══════════════════ SEEDED GAMES ═══════════════════ */

const cardOf = (q) => (q.kind === 'pool' ? POOL[q.pid] : QUESTIONS[q.at]);

// The scripture references a card's Go deeper panel cites or shows (QuestionCard.jsx deeperRefs): the difference notes key on these.
export function deeperRefs(card) {
  const refs = new Set();
  const add = (id) => {
    const rec = CITES[id];
    if (rec && rec.src === 'bsb') refs.add(rec.loc);
  };
  const walk = (list) => list.forEach((para) => para.forEach((seg) => seg !== null && typeof seg === 'object' && add(seg.quote !== undefined ? seg.quote : seg.cite)));
  walk(card.deeper.body);
  if (card.compare) walk(card.compare.body);
  add(card.deeper.verse);
  return refs;
}
const hasInlineQuote = (card) => (card.quiz ? card.quiz.options : []).some((o) => Array.isArray(o.note) && o.note.some((s) => s !== null && typeof s === 'object' && s.quote === 'bsb-romans-9-16'));

// The seeded two-pilgrim game that reaches a first landing on a card passing test(), in the fewest draws: { code, numP, quiz,
// steps, id } where steps are the taps a player makes ('draw', 'pass', 'cont', and 'answer' with the option index for a quiz
// card that is answered right before Continue). The last step is the draw that opens the card.
export function findCardGame(test, quiz) {
  let best = null;
  for (let seed = 1; seed <= 3000; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: 2, quiz });
    const steps = [];
    let draws = 0;
    for (let n = 0; n < 3000 && m.state.phase === 'play'; n++) {
      const s = m.state;
      if (s.ts === 'draw') {
        m.draw();
        steps.push({ a: 'draw' });
        draws += 1;
        const q = m.state.question;
        if (m.state.ts === 'question' && q && q.again === false) {
          const card = cardOf(q);
          if (card && test(card)) {
            if (best === null || draws < best.draws) best = { code, numP: 2, quiz, steps: steps.slice(), draws, id: card.id };
            break;
          }
        }
      } else if (s.ts === 'question') {
        if (quiz && s.question.quiz === true && s.question.result === null) {
          const i = m.rightOption();
          m.answer(i);
          steps.push({ a: 'answer', i });
        }
        m.cont();
        steps.push({ a: 'cont' });
      } else {
        m.pass();
        steps.push({ a: 'pass' });
      }
    }
  }
  return best;
}

// Plays the game's steps on the page with the player's taps, mirrored in the reducer beside it. Leaves the card open.
export async function replay(page, game, mm) {
  for (const s of game.steps) {
    if (s.a === 'draw') {
      await draw(page);
      mm.draw();
      if (mm.state.ts === 'question') await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
      else if (mm.state.ts === 'next') await page.waitForSelector('#draw-card', { state: 'detached', timeout: 5000 });
    } else if (s.a === 'pass') {
      await passTurn(page);
      mm.pass();
      await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 });
    } else if (s.a === 'cont') {
      await continueCard(page);
      mm.cont();
      await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 });
    } else if (s.a === 'answer') {
      await page.locator('dialog[open] [role="group"] button').nth(s.i).click();
      mm.answer(s.i);
      await page.waitForSelector('dialog[data-shell][data-quiz-result]', { timeout: 5000 });
    } else throw new Error(`unknown step ${JSON.stringify(s)}`);
  }
  await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
}

/* ═══════════════════ PAGES AND PICTURES ═══════════════════ */

// A fresh page for one picture: the preset, Large text pinned before the first render when asked, no stored translation (the app
// shows its own default, the NET) unless one is given, the Classic board unless one is given.
async function openShot(ctx, preset, size, opts = {}) {
  const r = await ctx.openPage(ctx, preset, { translation: 'default', graphics: 'classic', init: size === 'large' ? largeInit : undefined, ...opts });
  if (preset === 'laptop') await r.page.setViewportSize({ width: 1280, height: 650 });
  await r.page.waitForSelector('[data-screen]', { state: 'attached', timeout: 15000 });
  await settle(r.page);
  return r;
}

// Writes one JPEG now and checks it.
async function capture(ctx, page, tally, screen, preset, size) {
  const file = ED.shotFile(screen, preset, size);
  const path = join(ctx.out, file);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  await settle(page);
  await page.screenshot({ path, type: 'jpeg', quality: 85 });
  const bytes = existsSync(path) ? statSync(path).size : 0;
  tally.files[file] = bytes;
  ctx.check(`${file}: written and at least ${MIN_BYTES} bytes`, bytes >= MIN_BYTES, `${bytes} bytes`);
}

const largeAttr = (page) => page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-large-text') ?? null);

// Checks the Large text state of the page against the size of the picture.
async function checkSize(ctx, tag, page, size) {
  const v = await largeAttr(page);
  ctx.check(`${tag}: the page shows Large text ${size === 'large' ? 'on' : 'off'}`, v === (size === 'large' ? 'on' : 'off'), String(v));
}

const readPickerNow = (page, root = 'document') =>
  page.evaluate((scope) => {
    const base = scope === 'document' ? document : document.querySelector(scope);
    const group = base.querySelector('[data-translation-group]');
    if (!group) return null;
    const buttons = [...group.querySelectorAll('button')];
    return { ids: buttons.map((b) => b.getAttribute('data-translation-option')), texts: buttons.map((b) => b.textContent), pressed: buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-translation-option')) };
  }, root);

function checkPicker(ctx, tag, p) {
  ctx.check(`${tag}: the picker has the buttons BSB, KJV and NET in that order, with the NET pressed`, p !== null && JSON.stringify(p.ids) === '["bsb","kjv","net"]' && JSON.stringify(p.texts) === JSON.stringify(TRANSLATION_IDS.map((id) => TRANSLATIONS[id].abbr)) && JSON.stringify(p.pressed) === '["net"]', JSON.stringify(p));
}

/* ═══════════════════ RUNS ═══════════════════ */

async function setupRun(ctx, tally, preset, size) {
  const tag = `setup ${preset} ${size}`;
  const { page, context, errors } = await openShot(ctx, preset, size);
  try {
    await page.waitForSelector('[data-translation-group]', { state: 'attached', timeout: 10000 });
    await checkSize(ctx, tag, page, size);
    checkPicker(ctx, tag, await readPickerNow(page));
    // The setup screen scrolls on a phone and under Large text: the picture is taken with the translation block brought into the
    // middle of the window, and the picker and the credits button must then be wholly in view above the bottom bar.
    await bring(page, '[data-setup-block="translation"]');
    await settle(page);
    const where = await page.evaluate(() => {
      const bar = document.querySelector('[data-setup-bar]');
      const floor = bar && bar.getBoundingClientRect().top < window.innerHeight ? bar.getBoundingClientRect().top : window.innerHeight;
      const out = { floor: Math.round(floor) };
      for (const s of ['[data-translation-group]', '#setup-credits-link']) {
        const r = document.querySelector(s).getBoundingClientRect();
        out[s] = { top: Math.round(r.top), bottom: Math.round(r.bottom), inside: r.top >= -0.5 && r.bottom <= floor + 0.5 && r.left >= -0.5 && r.right <= window.innerWidth + 0.5 };
      }
      return out;
    });
    ctx.check(`${tag}: the picker and the Bible credits button are both wholly in view above the bottom bar, so the picture shows them`, where['[data-translation-group]'].inside && where['#setup-credits-link'].inside, JSON.stringify(where));
    const button = await page.evaluate(() => document.querySelector('#setup-credits-link')?.textContent ?? null);
    ctx.check(`${tag}: the credits button reads "${BIBLE.credits.button}"`, button === BIBLE.credits.button, String(button));
    ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
    if (wanted('setup')) await capture(ctx, page, tally, 'setup', preset, size);
  } finally {
    await context.close();
  }
}

async function readSheetPicker(page, sheet) {
  return page.evaluate((name) => {
    const d = document.querySelector(`dialog[data-sheet="${name}"][open]`);
    const g = d ? d.querySelector('[data-translation-group]') : null;
    if (!g) return null;
    const buttons = [...g.querySelectorAll('button')];
    const gr = g.getBoundingClientRect();
    const body = d.querySelector('[data-sheet-body]');
    const br = body ? body.getBoundingClientRect() : null;
    return {
      ids: buttons.map((b) => b.getAttribute('data-translation-option')),
      texts: buttons.map((b) => b.textContent),
      pressed: buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-translation-option')),
      credits: d.querySelector('#settings-credits-link')?.textContent ?? null,
      inBody: br !== null && gr.top >= br.top - 0.5 && gr.bottom <= br.bottom + 0.5,
    };
  }, sheet);
}

async function settingsRun(ctx, tally, preset, size) {
  const tag = `settings ${preset} ${size}`;
  const { page, context, errors } = await openShot(ctx, preset, size);
  try {
    await startGame(page, { pilgrims: 2, quiz: false });
    await page.locator('#settings-button').click();
    await page.locator('dialog[data-sheet="settings"][open]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    await checkSize(ctx, tag, page, size);
    // The picker is the last row of Settings: when the sheet body scrolls, the body is taken to its end so the picture shows it.
    await page.evaluate(() => {
      const b = document.querySelector('dialog[data-sheet="settings"][open] [data-sheet-body]');
      if (b) b.scrollTop = b.scrollHeight;
    });
    await settle(page);
    const p = await readSheetPicker(page, 'settings');
    checkPicker(ctx, tag, p);
    ctx.check(`${tag}: the Bible credits button follows the picker and the picker is inside the sheet body`, p !== null && p.credits === BIBLE.credits.button && p.inBody, JSON.stringify(p));
    ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
    if (wanted('settings')) await capture(ctx, page, tally, 'settings', preset, size);
  } finally {
    await context.close();
  }
}

const creditsFacts = (page) =>
  page.evaluate(() => {
    const d = document.querySelector('dialog[data-sheet="credits"][open]');
    const body = d.querySelector('[data-sheet-body]');
    const br = body.getBoundingClientRect();
    const meets = (el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top >= br.top - 1, bottom: r.bottom <= br.bottom + 1, touches: r.bottom > br.top && r.top < br.bottom };
    };
    const esv = d.querySelector('[data-esv-link]');
    const net = d.querySelector('[data-credits-section="net"]');
    return {
      scrolls: body.scrollHeight > body.clientHeight,
      scrollTop: Math.round(body.scrollTop),
      esv: esv ? meets(esv) : null,
      net: net ? meets(net) : null,
      netHeading: net && net.querySelector('h3') ? meets(net.querySelector('h3')) : null,
      stack: [...document.querySelectorAll('dialog[open]')].map((x) => x.getAttribute('data-sheet')),
    };
  });

async function creditsRun(ctx, tally, preset, size, from) {
  const tag = `credits ${from} ${preset} ${size}`;
  const { page, context, errors } = await openShot(ctx, preset, size);
  try {
    if (from === 'setup') {
      await page.locator('#setup-credits-link').click();
    } else {
      await startGame(page, { pilgrims: 2, quiz: false });
      await page.locator('#settings-button').click();
      await page.locator('dialog[data-sheet="settings"][open]').waitFor({ state: 'attached', timeout: 5000 });
      await page.locator('#settings-credits-link').click();
    }
    await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    await checkSize(ctx, tag, page, size);
    const read = await readCredits(page);
    ctx.check(`${tag}: three sections in the order bsb, kjv, net and each notice equals the registry text`, read !== null && JSON.stringify(read.sections.map((s) => s.id)) === '["bsb","kjv","net"]' && read.sections.every((s) => s.notice === NOTICES[s.id]), JSON.stringify(read && read.sections.map((s) => s.id)));
    ctx.check(`${tag}: exactly one ESV link-out, to ${ESV_LINK}, reading "${BIBLE.credits.esvLink}" (D-23)`, read !== null && read.esv.length === 1 && read.esv[0].href === 'https://www.esv.org/' && read.esv[0].text === BIBLE.credits.esvLink, JSON.stringify(read && read.esv));
    const top = await creditsFacts(page);
    if (from === 'settings') {
      ctx.check(`${tag}: two dialogs are open, settings and credits (the credits sheet is stacked above Settings)`, JSON.stringify(top.stack) === '["settings","credits"]', JSON.stringify(top.stack));
      if (wanted('credits-stacked')) await capture(ctx, page, tally, 'credits-stacked', preset, size);
    } else {
      if (wanted('credits-top')) await capture(ctx, page, tally, 'credits-top', preset, size);
      await page.evaluate(() => {
        const b = document.querySelector('dialog[data-sheet="credits"][open] [data-sheet-body]');
        b.scrollTop = b.scrollHeight;
      });
      await settle(page);
      const end = await creditsFacts(page);
      ctx.check(`${tag}: scrolled to the end, the ESV line is wholly inside the body and part of the NET section is in view`, end.esv !== null && end.esv.top && end.esv.bottom && end.net !== null && end.net.touches, JSON.stringify(end));
      tally.facts[`credits-end ${preset} ${size}`] = { bodyScrolls: end.scrolls, netHeadingInView: end.netHeading !== null && end.netHeading.top && end.netHeading.bottom };
      if (wanted('credits-end')) await capture(ctx, page, tally, 'credits-end', preset, size);
    }
    ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The NET abbreviation anchors in the verse block, the read link, the words and the label line, as the page draws them.
const readVerse = (page) =>
  page.evaluate(() => {
    const block = document.querySelector('dialog[open] [data-verse-translation]');
    if (!block) return null;
    const paras = [...block.querySelectorAll('p')].map((p) => p.textContent);
    const anchors = [...block.querySelectorAll('a:not([data-read-link])')].map((a) => ({ text: a.textContent, href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), underline: getComputedStyle(a).textDecorationLine }));
    const read = [...block.querySelectorAll('a[data-read-link]')].map((a) => ({ text: a.textContent, href: a.getAttribute('href'), name: a.getAttribute('aria-label'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), hook: a.getAttribute('data-read-link') }));
    return { translation: block.getAttribute('data-verse-translation'), paras, anchors, read };
  });

export async function openDeeper(page) {
  await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.showAnswer }).click();
  await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
  await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
  await settle(page);
}

// The reference of the verse block the mirror's open card shows, when its record is a scripture one.
function verseLocOf(mm) {
  const q = mm.state.question;
  const card = q ? cardOf(q) : null;
  const rec = card && card.deeper && CITES[card.deeper.verse];
  return rec && rec.src === 'bsb' ? rec.loc : null;
}

function bring(page, selector) {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (el) el.scrollIntoView({ block: 'center' });
  }, selector);
}

// E3 (populated): the verse block shows the stored verse, the right label, the right read link and the NET anchor.
function checkVerse(ctx, tag, id, loc, read) {
  const abbr = TRANSLATIONS[id].abbr;
  ctx.check(`${tag}: the verse block says data-verse-translation ${id}`, read !== null && read.translation === id, JSON.stringify(read && read.translation));
  ctx.check(`${tag}: the verse text equals the stored ${abbr} verse for ${loc}, exactly`, read !== null && read.paras[0] === verseText(id, loc) && read.paras[0].length > 0, JSON.stringify(read && read.paras[0]));
  ctx.check(`${tag}: the label line reads "${loc} (${abbr})"`, read !== null && read.paras[1] === `${loc} (${abbr})`, JSON.stringify(read && read.paras[1]));
  if (id === 'net') {
    ctx.check(`${tag}: "(NET)" is one anchor to ${NET_LINK}, in a new tab with noopener noreferrer, underlined`, read !== null && read.anchors.length === 1 && read.anchors[0].text === '(NET)' && read.anchors[0].href === 'https://netbible.org' && read.anchors[0].target === '_blank' && read.anchors[0].rel === 'noopener noreferrer' && read.anchors[0].underline === 'underline', JSON.stringify(read && read.anchors));
  } else {
    ctx.check(`${tag}: the ${abbr} label is plain text, not a link`, read !== null && read.anchors.length === 0, JSON.stringify(read && read.anchors));
  }
  const rl = read !== null && read.read.length === 1 ? read.read[0] : null;
  ctx.check(`${tag}: one Read in context link, to the chapter reader, equal to readLink(${id}, ${loc})`, rl !== null && rl.text === BIBLE.readInContext && rl.href === readLink(id, loc) && rl.hook === id && rl.target === '_blank' && rl.rel === 'noopener noreferrer', JSON.stringify(read && read.read));
  ctx.check(`${tag}: the read link's accessible name holds the reference and the host ${READER_HOSTS[id]}`, rl !== null && rl.name === BIBLE.readInContextName(loc, READER_HOSTS[id]), JSON.stringify(rl && rl.name));
  if (id === 'bsb') ctx.check(`${tag}: the BSB read link goes to the Bible Hub chapter page (D-22)`, rl !== null && /^https:\/\/biblehub\.com\/bsb\/[a-z0-9_]+\/\d+\.htm$/.test(rl.href), JSON.stringify(rl && rl.href));
}

async function verseRun(ctx, tally, game, id, preset, size, offline = false) {
  const screen = offline ? 'offline-card' : `verse-${id}`;
  const tag = `${screen} ${preset} ${size}`;
  const { page, context, errors } = await openShot(ctx, preset, size, { seed: game.code, translation: id });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await replay(page, game, mm);
    const loc = verseLocOf(mm);
    ctx.check(`${tag}: the card the page opens has a scripture verse block to read`, loc !== null, String(loc));
    if (loc === null) return;
    await openDeeper(page);
    await checkSize(ctx, tag, page, size);
    const root = await page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-translation') ?? null);
    ctx.check(`${tag}: the app root says data-translation ${id}`, root === id, String(root));
    const read = await readVerse(page);
    checkVerse(ctx, tag, id, loc, read);
    const labelsOnline = await page.evaluate(() => document.querySelectorAll('dialog[open] [data-needs-internet]').length);
    ctx.check(`${tag}: online, the card shows no (needs internet) label`, labelsOnline === 0, String(labelsOnline));
    tally.facts.verse = { loc, code: game.code };
    if (offline) {
      await context.setOffline(true);
      await page.waitForFunction(() => document.querySelector('[data-screen]')?.getAttribute('data-online') === 'false', null, { timeout: 5000 });
      await settle(page);
      const off = await readBlock(page);
      ctx.check(`${tag}: offline, the verse text and its label line are still shown`, off !== null && off.paras[0] === verseText(id, loc) && off.paras[1].startsWith(`${loc} (NET)`), JSON.stringify(off && off.paras));
      ctx.check(`${tag}: offline, the card shows exactly two [data-needs-internet] labels with exactly the copy, one after each link (the "(NET)" anchor and Read in context)`, off !== null && off.dialogLabels === 2 && off.labels.length === 2 && off.labels.every((l) => l.text === ' ' + OFFLINE.needsInternet) && off.anchors.length === 2 && off.anchors.every((a) => a.after === ' ' + OFFLINE.needsInternet), JSON.stringify(off));
      ctx.check(`${tag}: offline, the labels are italic at weight 400`, off !== null && off.labels.every((l) => l.style === 'italic' && l.weight === '400'), JSON.stringify(off && off.labels));
      await bring(page, 'dialog[open] [data-verse-translation]');
      await settle(page);
      // The wrap of the labels: is anything wider than the card, and how many lines does each label take.
      const wrap = await page.evaluate(() => {
        const labels = [...document.querySelectorAll('dialog[open] [data-verse-translation] [data-needs-internet]')];
        const scroller = (el) => {
          for (let a = el.parentElement; a; a = a.parentElement) if (getComputedStyle(a).overflowY === 'auto') return a;
          return null;
        };
        return labels.map((l) => {
          const s = scroller(l);
          const sr = s.getBoundingClientRect();
          const r = l.getBoundingClientRect();
          return { lines: l.getClientRects().length, insideCard: r.left >= sr.left - 0.5 && r.right <= sr.right + 0.5, sideways: s.scrollWidth > s.clientWidth + 0.5 };
        });
      });
      ctx.check(`${tag}: offline, each label stays inside the card and the card does not scroll sideways`, wrap.length === 2 && wrap.every((w) => w.insideCard && !w.sideways), JSON.stringify(wrap));
      tally.facts[`offline-wrap ${preset} ${size}`] = wrap.map((w) => w.lines);
      ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
      if (wanted('offline-card')) await capture(ctx, page, tally, 'offline-card', preset, size);
    } else {
      await bring(page, 'dialog[open] [data-verse-translation]');
      await settle(page);
      ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
      if (wanted(screen)) await capture(ctx, page, tally, screen, preset, size);
    }
  } finally {
    await context.close();
  }
}

async function diffRun(ctx, tally, game, ref, screen, preset, size) {
  const tag = `${screen} ${preset} ${size}`;
  const note = DIFFERENCES.notes.find((n) => n.ref === ref);
  const { page, context, errors } = await openShot(ctx, preset, size, { seed: game.code, translation: 'default' });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await replay(page, game, mm);
    await openDeeper(page);
    await checkSize(ctx, tag, page, size);
    const read = await page.evaluate((r) => {
      const all = [...document.querySelectorAll('dialog[open] [data-diff-note]')].map((n) => n.getAttribute('data-diff-note'));
      const el = document.querySelector(`dialog[open] [data-diff-note="${r}"]`);
      if (!el) return { all, found: false };
      const ps = [...el.querySelectorAll('p')].map((p) => p.textContent);
      const anchors = [...el.querySelectorAll('a')].map((a) => ({ text: a.textContent, href: a.getAttribute('href') }));
      return { all, found: true, ps, anchors };
    }, ref);
    ctx.check(`${tag}: the card shows the ${ref} difference note`, read.found && read.all.includes(ref), JSON.stringify(read.all));
    if (!read.found) return;
    ctx.check(`${tag}: the heading, the phrase line and the why sentence equal the copy module`, read.ps[0] === DIFFERENCES.heading && read.ps[1] === DIFFERENCES.line(note) && read.ps[2] === note.why, JSON.stringify(read.ps));
    const nets = note.groups.filter((g) => g.abbrs.includes('NET')).length;
    ctx.check(`${tag}: the phrase line carries ${nets} linked "(NET)" to ${NET_LINK}`, read.anchors.length === nets && read.anchors.every((a) => a.text === '(NET)' && a.href === 'https://netbible.org'), JSON.stringify(read.anchors));
    await bring(page, `dialog[open] [data-diff-note="${ref}"]`);
    await settle(page);
    ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
    if (wanted(screen)) await capture(ctx, page, tally, screen, preset, size);
  } finally {
    await context.close();
  }
}

async function inlineRun(ctx, tally, game, preset, size) {
  const tag = `inline-quote ${preset} ${size}`;
  const { page, context, errors } = await openShot(ctx, preset, size, { seed: game.code, translation: 'default' });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await replay(page, game, mm);
    await page.waitForSelector('dialog[data-shell][data-card-state="pick"]', { timeout: 5000 });
    // The "Unfair God" option is the third source option; its note holds the Romans 9:16 quote. Picking it shows every note.
    const pick = mm.state.question.order.indexOf(2);
    await page.locator('dialog[open] [role="group"] button').nth(pick).click();
    mm.answer(pick);
    await page.waitForSelector('dialog[data-shell][data-quiz-result]', { timeout: 5000 });
    await settle(page);
    await checkSize(ctx, tag, page, size);
    const words = verseText('net', 'Romans 9:16');
    const read = await page.evaluate(() => {
      const span = document.querySelector('dialog[open] ol [data-verse-translation]');
      if (!span) return null;
      const anchors = [...span.querySelectorAll('a')].map((a) => ({ text: a.textContent, href: a.getAttribute('href'), read: a.hasAttribute('data-read-link'), underline: getComputedStyle(a).textDecorationLine }));
      return { translation: span.getAttribute('data-verse-translation'), text: span.textContent, anchors };
    });
    ctx.check(`${tag}: the Unfair God note holds the inline quote, in the NET`, read !== null && read.translation === 'net', JSON.stringify(read && read.translation));
    if (read === null) return;
    ctx.check(`${tag}: the quote is the stored NET verse in straight quotes, then "(Romans 9:16 (NET))"`, read.text.startsWith('"' + words + '" (Romans 9:16 (NET))'), JSON.stringify(read.text.slice(0, 200)));
    const inlineLink = read.anchors.find((a) => a.read);
    const abbr = read.anchors.find((a) => !a.read);
    ctx.check(`${tag}: "(NET)" is an anchor to ${NET_LINK} and the inline Read in context link goes to readLink(net, Romans 9:16)`, abbr !== undefined && abbr.text === '(NET)' && abbr.href === 'https://netbible.org' && inlineLink !== undefined && inlineLink.text === BIBLE.readInContext && inlineLink.href === readLink('net', 'Romans 9:16') && inlineLink.underline === 'underline', JSON.stringify(read.anchors));
    await bring(page, 'dialog[open] ol [data-verse-translation]');
    await settle(page);
    ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
    if (wanted('inline-quote')) await capture(ctx, page, tally, 'inline-quote', preset, size);
  } finally {
    await context.close();
  }
}

// The offline note shots. The worker script is held until the picture's page is ready, so the note arrives (one install later)
// on a page that is standing as the picture needs it, and its 8 seconds of visible time are spent on the photograph.
function gateWorker() {
  let release = () => {};
  const gate = new Promise((done) => {
    release = done;
  });
  return { release, hold: async (_page, context) => context.route('**/sw.js', async (route) => { await gate; await route.continue(); }) };
}

async function worldReady(page) {
  await page.waitForFunction(
    () => {
      const w = document.querySelector('[data-camera-target][data-tier="high"]');
      const c = w === null ? null : w.querySelector('canvas');
      return w !== null && w.hasAttribute('data-daylight') && c !== null && c.style.opacity === '1' && w.getAttribute('data-shot') === 'none';
    },
    null,
    { timeout: 30000 },
  );
  await page.waitForTimeout(800);
}

async function noteRun(ctx, tally, screen, preset, size) {
  const tag = `${screen} ${preset} ${size}`;
  const g = gateWorker();
  const play = screen !== 'note-setup';
  const high = screen === 'note-play-high';
  const { page, context, errors } = await openShot(ctx, preset, size, { serviceWorkers: 'allow', offlineNote: 'unset', graphics: high ? 'high' : 'classic', seed: play ? encodeSeed(4242) : undefined, beforeGoto: g.hold });
  try {
    let slot;
    if (play) {
      await startGame(page, { pilgrims: 2, quiz: false });
      if (high) {
        const tier = await page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-tier') ?? null);
        ctx.check(`${tag}: the page draws the High tier`, tier === 'high', String(tier));
        await worldReady(page);
      }
      slot = '[data-bar]';
    } else {
      await page.waitForSelector('[data-translation-group]', { state: 'attached', timeout: 10000 });
      slot = preset === 'phone' ? '[data-setup-bar]' : '[data-setup-block="footer"]';
    }
    await settle(page);
    const before = await page.locator('[data-offline-note]').count();
    ctx.check(`${tag}: the note is not on the page before the worker is released`, before === 0, String(before));
    g.release();
    const pill = page.locator(`${slot} [data-offline-note]`);
    await pill.waitFor({ state: 'attached', timeout: 30000 });
    const text = await pill.textContent();
    ctx.check(`${tag}: the pill shows in its chrome slot (${slot}) with exactly the copy`, text === OFFLINE.note, JSON.stringify(text));
    const geo = await page.evaluate((s) => {
      const el = document.querySelector('[data-offline-note]');
      const slotEl = document.querySelector(s);
      const a = el.getBoundingClientRect();
      const b = slotEl.getBoundingClientRect();
      return { inFlow: getComputedStyle(el).position === 'static', inside: a.left >= b.left - 0.5 && a.right <= b.right + 0.5, dialogs: document.querySelectorAll('dialog[open]').length };
    }, slot);
    ctx.check(`${tag}: the pill is in normal flow, inside its slot, with no dialog open`, geo.inFlow && geo.inside && geo.dialogs === 0, JSON.stringify(geo));
    await checkSize(ctx, tag, page, size);
    ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
    if (wanted(screen)) await capture(ctx, page, tally, screen, preset, size);
  } finally {
    g.release();
    await context.close();
  }
}

/* ═══════════════════ GALLERY AND SHEET ═══════════════════ */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mdLink = (dirName, file) => `[${file.slice(0, 2)}](${dirName}/${file})`;

function gallery(dirName) {
  const head = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<title>Phase 7 look sign-off: your translation, even offline</title>',
    '<style>',
    'body{background:#0a0608;color:#f0e6d3;font-family:Georgia,serif;margin:24px;}',
    'h1{font-size:28px;}h2{font-size:22px;margin-top:40px;border-top:1px solid #4a3a2a;padding-top:16px;}',
    '.row{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-bottom:16px;}',
    'figure{margin:0;}figcaption{font-size:14px;color:#c4b49a;margin-top:4px;}',
    'img{display:block;border:1px solid #4a3a2a;}',
    '.phone img{width:300px;}.wide img{width:900px;}.laptop img{width:640px;}',
    'a{color:#d9b46a;}',
    '</style>',
    '</head>',
    '<body>',
    '<h1>Phase 7 look sign-off: your translation, even offline</h1>',
    `<p>${ED.shots.length} screenshots of the production build, grouped by screen. For each device there is a row with Large text off, then on. Click a picture to open it at full size. The questions are in ${esc(ED.sheet)}, one folder up from ${esc(dirName)}/.</p>`,
  ];
  const body = [];
  for (const s of SCREENS) {
    body.push(`<h2>${esc(s.title)}</h2>`);
    for (const preset of s.presets) {
      const cls = preset === 'phone' || preset === 'phoneSmall' ? 'phone' : preset === 'laptop' ? 'laptop' : 'wide';
      body.push(`<p>${esc(PRESET_NAME[preset])}</p>`);
      body.push(`<div class="row ${cls}">`);
      for (const size of SIZES) {
        const f = ED.shotFile(s.id, preset, size);
        body.push(`<figure><a href="${esc(f)}"><img src="${esc(f)}" alt="${esc(`${s.title}, ${PRESET_NAME[preset]}, Large text ${size === 'large' ? 'on' : 'off'}`)}"></a><figcaption>${esc(f)}</figcaption></figure>`);
      }
      body.push('</div>');
    }
  }
  return [...head, ...body, '</body>', '</html>', ''].join('\n');
}

// The Reply section and status line of an existing sheet, kept as they are; a new sheet gets an empty Reply and the awaiting status.
function replyTail(path) {
  const fresh = `## Reply\n\n${AWAITING}\n`;
  if (!existsSync(path)) return fresh;
  const prev = readFileSync(path, 'utf8');
  const i = prev.search(/^## Reply[ \t]*\r?$/m);
  if (i < 0) return fresh;
  const tail = prev.slice(i);
  return /^Status: /m.test(tail) ? tail : `${tail.replace(/\s*$/, '\n\n')}${AWAITING}\n`;
}

// "[13](signoff/13-...jpg), [14](...)" for the pictures of the given screens (and presets), in order, Large text off then on.
// Consecutive numbers are written as a range ("13 to 16").
function see(dirName, screens, presets = null) {
  const items = ED.shots.filter((s) => screens.includes(s.screen) && (presets === null || presets.includes(s.preset))).sort((a, b) => a.n - b.n);
  const out = [];
  for (let i = 0; i < items.length; ) {
    let j = i;
    while (j + 1 < items.length && items[j + 1].n === items[j].n + 1) j += 1;
    if (j - i >= 2) out.push(`${mdLink(dirName, items[i].file)} to ${mdLink(dirName, items[j].file)}`);
    else for (let k = i; k <= j; k++) out.push(mdLink(dirName, items[k].file));
    i = j + 1;
  }
  return out.join(', ');
}

function netDrift(root) {
  const j = JSON.parse(readFileSync(join(root, 'scripts', 'verses', 'crosscheck.json'), 'utf8'));
  return j.net.editionDrift;
}

function questions(dirName, m, root) {
  const s = (screens, presets) => see(dirName, screens, presets);
  const drift = netDrift(root);
  const q = [];
  q.push(`Q1. Setup placement. Default as built: the Bible translation picker is its own block, after the controls block on a phone and after the names block in the reading column on a wide screen, not inside the controls block, so the 1280 by 650 controls column is untouched. See ${s(['setup'])}. Keep?`);
  q.push(`Q2. Settings placement. Default as built: Bible translation follows Graphics in Settings (Quiz, Large text, Sound, Graphics, Bible translation), so no existing row moves; its top margin is 16 units, where the Graphics wrapper carries 12. See ${s(['settings'])}. Keep?`);
  q.push(`Q3. Picker wording. Default as built: each button shows the abbreviation only (BSB, KJV, NET); the full name sits in the helper line under the group and in each button's spoken name; the NET is called "NET Bible", following the request on netbible.com to avoid "New English Translation" as a label. See ${s(['setup', 'settings'])}. Keep?`);
  q.push(`Q4. Picker layout. Default as built: three equal columns on every screen, not the auto-fit columns Graphics uses, because three short labels fit and auto-fit would leave the third button alone on a line at 320 pixels. The 320 by 568 Large text fit is checked by the translation group (no label clipped, one row), and is not pictured. See ${s(['setup', 'settings'])}. Keep?`);
  q.push(`Q5. Cite-only references. Default as built: a reference that only points to a verse, with no quoted words, reads "(Romans 9:14)" with no translation abbreviation and no link, because no translation's words are being quoted; the old "(BSB)" suffix on these is gone. In the verse pictures (${s(['verse-bsb', 'verse-kjv', 'verse-net'], ['phone', 'projector'])}) the sentence above the verse block cites Philippians 2:12 this way. A reference that follows quoted words always carries its abbreviation, as in the verse labels and in ${s(['inline-quote'])}. Keep?`);
  q.push(`Q6. Credits stacking. Default as built: opened from Settings, the Bible credits panel stacks above Settings, so closing it lands back in Settings with focus on its button; opened from setup, it returns to the button on setup. See ${s(['credits-stacked', 'credits-top'])}. Keep?`);
  q.push(`Q7. Credits layout. Default as built: three sections in picker order (BSB, KJV, NET), each with its notice and then its links on rows of their own, an intro line above and one closing line below. The KJV notice and the other wording were approved on the wording sheet on 2026-12-20; this asks only about the look. See ${s(['credits-top', 'credits-end'])}. Keep?`);
  q.push(`Q8. The ESV link-out. Not asked: settled by D-23 (your choice of 2026-12-19). The credits panel ends with the sentence "${BIBLE.credits.esvSentence}" and one link, "${BIBLE.credits.esvLink}", to https://www.esv.org/. There is no ESV button, label or per-verse link. The link is in ${s(['credits-end'])}.`);
  q.push(`Q9. The offline note. Default as built: a small pill in each screen's own chrome slot (the bottom bar on a phone, the footer or the side panel on a wide screen), never over the board or a card; it shows only when nothing else is open, stays 8 seconds, has no icon, and a tap dismisses it. See ${s(['note-setup', 'note-play', 'note-play-high'])}. Keep?`);
  q.push(`Q10. The "${OFFLINE.needsInternet}" label. Default as built: beside every external link while the browser is offline, small italic muted type; a NET verse block offline shows it twice (beside "(NET)" and beside "Read in context"); online it is not there at all. The links stay live. See ${s(['offline-card'])}. Keep?`);
  q.push(`Q11. Difference notes. Default as built: the block sits in Go deeper after the verse block and before "Talk it over", under a thin rule, with the heading "${DIFFERENCES.heading}" in uppercase, the phrase line, and a muted one-sentence why. The wording was approved on 2026-12-20; this asks only about the look. See ${s(['diff-acts', 'diff-romans', 'diff-timothy'])}. Keep?`);
  q.push(`Q12. Link style. Default as built: every link is plain text color with an underline, never the gold accent, so a link looks like a link without competing with the gold headings. See ${s(['verse-bsb', 'verse-kjv', 'verse-net', 'credits-top'])}. Keep?`);
  q.push(`Q13. NET second-source exception list (edition-drift). Every stored NET verse was compared with an independent text, the 2016 eBible edition of the NET: ${99 - drift.length} of 99 agree word for word, and ${drift.length} differ in wording, the kind of difference expected between editions. They are listed by reference only (the verse text itself is not on this sheet, D-04), each with the reason "edition-drift": ${drift.join(', ')}. Default: accept all ${drift.length}, so the check allows exactly these and fails on any other mismatch. Reply "keep" to accept, or "change" and say which references to treat differently.`);
  return q;
}

const DROPPED = [
  'Real iPhones and iPads (Safari and the installed app): Claude cannot run one.',
  'The installed app in airplane mode: the same checks run in Chrome with the network switched off (the offline group), which is the closest Claude can get.',
  'A physical projector or television: the 1920 by 1080 pictures stand in for it.',
  'Screen-reader speech: the accessible names and the status region are asserted by tests, but how a screen reader says them is not heard.',
  "The browser's own offline page that opens when an offline player taps an external link: it is browser chrome, not page content, and cannot be photographed or asserted.",
];

function sheet(dirName, m, games, totalBytes, tail, root) {
  const date = new Date().toISOString().slice(0, 10);
  const qs = questions(dirName, m, root);
  const mb = (totalBytes / 1e6).toFixed(1);
  const table = [
    '| No. | Screen | Device | Large text | Picture |',
    '|---|---|---|---|---|',
    ...ED.shots.map((s) => `| ${s.n} | ${SCREENS.find((x) => x.id === s.screen).title} | ${PRESET_NAME[s.preset]} | ${s.size === 'large' ? 'on' : 'off'} | [${s.file}](${dirName}/${s.file}) |`),
  ];
  const wrapFacts = Object.entries(m.facts).filter(([k]) => k.startsWith('offline-wrap')).map(([k, v]) => `${k.replace('offline-wrap ', '')} ${v.join(' and ')}`);
  const lines = [
    '# Phase 7 Look Sign-Off: your translation, even offline (D-18)',
    '',
    `Printed ${date} by \`node e2e/run.mjs bible-signoff --out .planning/phases/07-your-translation-even-offline/${dirName}\` from the production build. Nothing has been pushed (D-18): the release is plan 07-17 and needs its own go-ahead. The wording was approved on the wording sheet (docs/WORDING-SIGNOFF.md) on 2026-12-20; this sheet is about the look.`,
    '',
    '## How to look at this',
    '',
    `Open [${dirName}/index.html](${dirName}/index.html) in a browser: it shows all ${ED.shots.length} pictures grouped by screen, Large text off beside Large text on. Or use the links in the table below.`,
    '',
    `The phone pictures are a 390 by 844 phone (iPhone 14 size, pixel ratio 3, with its notch and home bar spaces). The wide pictures are a 1920 by 1080 screen, the size of a projector or TV. The laptop picture is 1280 by 650, the smallest wide window the setup screen is designed to fit. One extra picture set is a 320 by 568 small phone with Large text, for the offline labels. Every picture uses the flat Classic board except the last pair, which is the High 3D road. The pictures with a card use deck ${games.verse.code} (two pilgrims, Quiz mode off); the inline quote uses deck ${games.inline.code} in Quiz mode; the three difference notes use decks ${games.acts.code} (Acts 13:48), ${games.romans.code} (Romans 9:22) and ${games.timothy.code} (1 Timothy 2:4). The pictures open on the NET, the translation a first-time player gets.`,
    '',
    `The ${ED.shots.length} pictures are ${mb} MB. They are committed with this sheet and become public when the release is pushed (plan 07-17). Nothing has been pushed yet; if you would rather keep them out of the repository, say so in your reply and they are taken out before the push.`,
    '',
    ...table,
    '',
    '## What you are approving',
    '',
    'The Bible translation picker on setup and in Settings, the Bible credits panel, the verse block with its label and its links in each translation, the difference notes, the inline quote, the offline note and the "(needs internet)" label, each in normal and Large text, and every default in Q1 to Q12. Motion and sound are not part of this sheet. You are not asked to play or test anything.',
    '',
    `Two choices you already made are shown here as statements, not questions. The BSB "Read in context" link in the BSB pictures (${see(dirName, ['verse-bsb'])}) goes to the Bible Hub chapter page, https://biblehub.com/bsb/<book>/<chapter>.htm (for example https://biblehub.com/bsb/romans/9.htm), per D-22; the reference in those pictures is ${m.facts.verse ? m.facts.verse.loc : 'the card verse'} and its link is ${m.facts.verse ? readLink('bsb', m.facts.verse.loc) : 'in the table'}. The credits pictures (${see(dirName, ['credits-top', 'credits-end', 'credits-stacked'])}) show the one "${BIBLE.credits.esvLink}" link to https://www.esv.org/ per D-23. Both are your choices of 2026-12-19.`,
    '',
    'Not asked: the wording. It was approved on 2026-12-20, and the verse text itself ships on automated checks against the published texts (D-04).',
    '',
    '## How to answer',
    '',
    'Reply in chat with one of:',
    '',
    '- `approve`: the look ships as shown and every default below stands, including the NET exception list in Q13.',
    '- `edit:` followed by your changes: a question number with a new value, or a remark about a picture. Each edit is applied exactly and the pictures are taken again. For example `edit: Q5 keep (BSB) on cite-only references`.',
    '',
    '## What a picture cannot show',
    '',
    'These checks are dropped because Claude cannot run them (D-20); none is handed to you.',
    '',
    ...DROPPED.map((x) => `- ${x}`),
    '',
    'Measured instead of pictured: at 320 by 568 with Large text and the network off, the two "(needs internet)" labels on the NET card each stay inside the card and nothing scrolls sideways (this group asserts it before taking the picture). Lines taken by the two labels, by device and text size: ' + (wrapFacts.length > 0 ? wrapFacts.join('; ') : 'not measured') + '.',
    '',
    '## Questions',
    '',
    'Each question states the default as built. Answer only the ones you want to change.',
    '',
    ...qs.flatMap((x) => [x, '']),
  ];
  return `${lines.join('\n')}\n${tail}`;
}

/* ═══════════════════ GROUP ═══════════════════ */

export default async function bibleSignoff(ctx) {
  if (!ctx.args || !ctx.args.out) throw new Error('the bible-signoff group writes the sign-off sheet: run it with --out <dir>');
  ED = edition(ctx.out);
  const verse = findScenario('firstQuestion');
  const acts = findCardGame((c) => deeperRefs(c).has('Acts 13:48'), false);
  const romans = findCardGame((c) => deeperRefs(c).has('Romans 9:22'), false);
  const timothy = findCardGame((c) => deeperRefs(c).has('1 Timothy 2:4'), false);
  const inline = findCardGame(hasInlineQuote, true);
  if (!verse || !acts || !romans || !timothy || !inline) throw new Error('a seeded game was not found for the sign-off');

  // Old captures from an earlier run are removed first, so the folder ends with exactly this run's files.
  if (!PARTIAL) for (const f of readdirSync(ctx.out)) if (ED.pattern.test(f)) unlinkSync(join(ctx.out, f));

  const tally = { files: {}, facts: {} };
  const attempt = async (label, fn) => {
    try {
      await fn();
    } catch (e) {
      ctx.check(`${label}: the run finished`, false, String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
    }
  };
  const phase = (screens) => screens.some(wanted);

  for (const size of SIZES) {
    if (phase(['setup'])) for (const preset of ['phone', 'projector', 'laptop']) await attempt(`setup ${preset} ${size}`, () => setupRun(ctx, tally, preset, size));
    for (const preset of BOTH) {
      if (phase(['settings'])) await attempt(`settings ${preset} ${size}`, () => settingsRun(ctx, tally, preset, size));
      if (phase(['credits-top', 'credits-end'])) await attempt(`credits setup ${preset} ${size}`, () => creditsRun(ctx, tally, preset, size, 'setup'));
      if (phase(['credits-stacked'])) await attempt(`credits settings ${preset} ${size}`, () => creditsRun(ctx, tally, preset, size, 'settings'));
      for (const id of TRANSLATION_IDS) if (phase([`verse-${id}`])) await attempt(`verse ${id} ${preset} ${size}`, () => verseRun(ctx, tally, verse, id, preset, size));
    }
    if (phase(['offline-card'])) for (const preset of ['phone', 'projector', 'phoneSmall']) await attempt(`offline-card ${preset} ${size}`, () => verseRun(ctx, tally, verse, 'net', preset, size, true));
    for (const preset of BOTH) {
      if (phase(['diff-acts'])) await attempt(`diff-acts ${preset} ${size}`, () => diffRun(ctx, tally, acts, 'Acts 13:48', 'diff-acts', preset, size));
      if (phase(['diff-romans'])) await attempt(`diff-romans ${preset} ${size}`, () => diffRun(ctx, tally, romans, 'Romans 9:22', 'diff-romans', preset, size));
      if (phase(['diff-timothy'])) await attempt(`diff-timothy ${preset} ${size}`, () => diffRun(ctx, tally, timothy, '1 Timothy 2:4', 'diff-timothy', preset, size));
      if (phase(['inline-quote'])) await attempt(`inline-quote ${preset} ${size}`, () => inlineRun(ctx, tally, inline, preset, size));
      if (phase(['note-setup'])) await attempt(`note-setup ${preset} ${size}`, () => noteRun(ctx, tally, 'note-setup', preset, size));
    }
    if (phase(['note-play'])) await attempt(`note-play phone ${size}`, () => noteRun(ctx, tally, 'note-play', 'phone', size));
    if (phase(['note-play-high'])) await attempt(`note-play-high phone ${size}`, () => noteRun(ctx, tally, 'note-play-high', 'phone', size));
  }

  const dirName = basename(ctx.out);
  const total = ED.shots.reduce((n, s) => n + (existsSync(join(ctx.out, s.file)) ? statSync(join(ctx.out, s.file)).size : 0), 0);
  if (PARTIAL) {
    console.log(JSON.stringify({ bibleSignoff: { partial: true, captures: Object.keys(tally.files).length, bytes: total, facts: tally.facts } }));
    return;
  }
  const missing = ED.shots.filter((s) => !existsSync(join(ctx.out, s.file))).map((s) => s.file);
  const jpgs = readdirSync(ctx.out).filter((f) => f.endsWith('.jpg'));
  ctx.check(`all ${ED.shots.length} captures exist`, missing.length === 0, missing.join(', '));
  ctx.check(`the folder holds exactly ${ED.shots.length} JPEG files`, jpgs.length === ED.shots.length, `${jpgs.length} files`);
  const small = ED.shots.filter((s) => (tally.files[s.file] || 0) < MIN_BYTES).map((s) => s.file);
  ctx.check(`every capture is at least ${MIN_BYTES} bytes`, small.length === 0, small.join(', '));

  writeFileSync(join(ctx.out, 'index.html'), gallery(dirName));
  const sheetPath = join(dirname(ctx.out), ED.sheet);
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const text = sheet(dirName, tally, { verse, acts, romans, timothy, inline }, total, replyTail(sheetPath), root);
  writeFileSync(sheetPath, text);
  const named = ED.shots.every((s) => text.includes(`${dirName}/${s.file}`));
  ctx.check('the sheet links every capture', named);
  ctx.check('the sheet has exactly one status line', text.split(/\r?\n/).filter((l) => /^Status: /.test(l)).length === 1);
  ctx.check('the sheet has exactly 13 question lines, Q1 to Q13', text.split(/\r?\n/).filter((l) => /^(### )?Q[0-9]+\b/.test(l)).length === 13);

  console.log(JSON.stringify({ bibleSignoff: { captures: Object.keys(tally.files).length, bytes: total, verseDeck: verse.code, acts: acts.code, romans: romans.code, timothy: timothy.code, inline: inline.code, facts: tally.facts } }));
}
