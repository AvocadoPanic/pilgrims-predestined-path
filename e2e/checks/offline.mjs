// Offline group: the one-time "ready to play offline" note on a real service worker (Phase 7, plan 07-03, D-14, D-16,
// PWA-05). Setup parts (plan 07-03) and the play part (plan 07-04).
//
//   node e2e/run.mjs offline
//
// Phone, a first visit with the flag cleared and service workers allowed:
//   - once the worker has finished installing, the pill shows in the bottom bar with exactly OFFLINE.note, the flag
//     ppp:offline-note is 'shown', and the hidden status region holds the same words;
//   - the pill is hidden from assistive technology and is not focusable;
//   - a tap removes the pill and empties the status region;
//   - a reload (now under the worker) shows no pill for 3 seconds.
// Laptop, one controlled visit, then the flag cleared in the page and a reload: the page loads controlled with the flag
// absent, and the pill shows in the footer (the second trigger). With no tap it is gone after about 8 seconds of
// visible time, and a further reload shows nothing.
// Phone, play: the worker script is held 3 seconds so a game is started before the install ends; the note then shows
// in the bar at rest, over no dialog, for about 8 seconds, and the board's data-camera-target is the same before, during
// and after.
// Phone, labels (plan 07-11, D-15, PWA-05): a Go deeper verse card on the BSB and on the NET. Online there is no
// [data-needs-internet] and the root says data-online "true". With context.setOffline(true) the root says "false", every
// external anchor on the card stays a live anchor with its href and is followed by a [data-needs-internet] with exactly
// OFFLINE.needsInternet (the BSB block shows one, the NET block two), and the verse text and its label are still shown.
// Back online the labels are gone and the root says "true" again.
// Laptop then phone, whole game (plan 07-15, PWA-03, D-18): after one controlled visit the network goes off and the page is
// reloaded. Every same-origin request of the reloaded page is answered by the service worker and none fails. Every URL in
// the sw.js precache list, fetched from inside the page, comes back from the worker with status 200 and the byte length the
// server holds for that built file. The self-hosted faces all load, and favicon.svg and the apple touch icon are served. A
// seeded game is played to a question card in the BSB, then Settings picks the KJV and the next card shows the KJV, then
// Settings picks the NET and the next card shows the NET, each with its words and label line. The Bible credits open from
// Settings (three sections, the ESV line, every link followed by the offline label) and, after a reload, from setup.
import { waitForWorker } from './two-deploy.mjs';
import { startGame, draw, passTurn, continueCard } from '../lib/harness.mjs';
import { findScenario, mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { OFFLINE, QUESTION_UI, PLAY, BIBLE } from '../../src/content/copy.js';
import { CITES, POOL, QUESTIONS } from '../../src/content/questions.js';
import { verseText, readLink, TRANSLATIONS, NOTICES, ESV_LINK } from '../../src/content/translations.js';

const PILL = '[data-offline-note]';
const STATUS = '[data-offline-status]';

const flag = (page) => page.evaluate(() => localStorage.getItem('ppp:offline-note'));
const statusText = (page) => page.evaluate((sel) => (document.querySelector(sel) ? document.querySelector(sel).textContent : null), STATUS);
const pillCount = (page) => page.locator(PILL).count();

export default async function offline(ctx) {
  // ─── phone: first visit ───
  {
    const { page, context, errors } = await ctx.openPage(ctx, 'phone', { serviceWorkers: 'allow', offlineNote: 'unset' });
    try {
      // The pill is polled for at once: its 8 seconds start the moment it shows.
      const inBar = page.locator(`[data-setup-bar] ${PILL}`);
      await inBar.waitFor({ state: 'attached', timeout: 20000 });
      const text = await inBar.textContent();
      ctx.check('phone: the pill shows in the bottom bar after the first install with the exact copy', text === OFFLINE.note, text);
      ctx.check('phone: the flag ppp:offline-note is written as shown when the pill first shows', (await flag(page)) === 'shown', await flag(page));
      ctx.check('phone: the status region holds the same words', (await statusText(page)) === OFFLINE.note, await statusText(page));
      const role = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return el ? { role: el.getAttribute('role'), live: el.getAttribute('aria-live') } : null;
      }, STATUS);
      ctx.check('phone: the status region is a polite status', role !== null && role.role === 'status' && role.live === 'polite', JSON.stringify(role));
      const pill = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return { hidden: el.getAttribute('aria-hidden'), tab: el.getAttribute('tabindex'), inFlow: getComputedStyle(el).position === 'static' };
      }, PILL);
      ctx.check('phone: the pill is aria-hidden, not focusable and in normal flow', pill.hidden === 'true' && pill.tab === null && pill.inFlow, JSON.stringify(pill));
      const fits = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        const bar = document.querySelector('[data-setup-bar]');
        const a = el.getBoundingClientRect();
        const b = bar.getBoundingClientRect();
        return a.left >= b.left - 0.5 && a.right <= b.right + 0.5;
      }, PILL);
      ctx.check('phone: the pill stays inside its slot', fits === true);

      await inBar.click();
      ctx.check('phone: a tap removes the pill', (await pillCount(page)) === 0);
      ctx.check('phone: the status region is emptied but stays on the page', (await statusText(page)) === '', String(await statusText(page)));

      await waitForWorker(page);
      await page.waitForTimeout(3000);
      ctx.check('phone: a reload under the worker shows no pill', (await pillCount(page)) === 0);
      ctx.check('phone: and the status region stays empty', (await statusText(page)) === '', String(await statusText(page)));
      ctx.check('phone: no page error', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // ─── laptop: a page that loads controlled with the flag cleared ───
  {
    const { page, context, errors } = await ctx.openPage(ctx, 'laptop', { serviceWorkers: 'allow', offlineNote: 'unset' });
    try {
      await page.locator(PILL).waitFor({ state: 'attached', timeout: 20000 });
      await waitForWorker(page);
      await page.waitForTimeout(500);
      await page.evaluate(() => localStorage.removeItem('ppp:offline-note'));
      await page.reload({ waitUntil: 'load' });
      const controlled = await page.evaluate(() => navigator.serviceWorker.controller !== null);
      ctx.check('laptop: the reloaded page is controlled by the worker', controlled === true);

      const inFooter = page.locator(`[data-setup-block="footer"] ${PILL}`);
      await inFooter.waitFor({ state: 'attached', timeout: 15000 });
      const shownAt = Date.now();
      const text = await inFooter.textContent();
      ctx.check('laptop: a controlled page with the flag cleared shows the pill in the footer with the exact copy', text === OFFLINE.note, text);
      ctx.check('laptop: the flag is written again', (await flag(page)) === 'shown', await flag(page));
      ctx.check('laptop: the status region holds the words', (await statusText(page)) === OFFLINE.note, await statusText(page));

      await page.locator(PILL).waitFor({ state: 'detached', timeout: 15000 });
      const visibleMs = Date.now() - shownAt;
      ctx.check('laptop: with no tap the pill is gone after about 8 seconds of visible time', visibleMs >= 7000 && visibleMs <= 9500, `${visibleMs}ms`);
      ctx.check('laptop: the status region is emptied when the pill goes', (await statusText(page)) === '', String(await statusText(page)));

      await page.reload({ waitUntil: 'load' });
      await page.waitForTimeout(2000);
      ctx.check('laptop: a reload after it was shown shows nothing', (await pillCount(page)) === 0);
      ctx.check('laptop: no page error', errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // ─── phone and laptop, play: the note reaches a game in progress (plan 07-04, D-14) ───
  // The worker script is held for 3 seconds, so Start is pressed and the game is on the draw screen before the install
  // ends. When readiness arrives the note shows in its chrome slot (the phone bar, the wide side panel) at rest, over no
  // dialog, and the board's camera target is the same before it shows, while it shows and after it goes (UI-SPEC E5).
  for (const { preset, slot, slotName } of [
    { preset: 'phone', slot: '[data-bar]', slotName: 'the phone bar' },
    { preset: 'laptop', slot: 'aside', slotName: 'the side panel' },
  ]) {
    const { page, context, errors } = await ctx.openPage(ctx, preset, {
      seed: encodeSeed(4242),
      serviceWorkers: 'allow',
      offlineNote: 'unset',
      beforeGoto: async (p, c) => {
        await c.route('**/sw.js', async (route) => {
          await new Promise((done) => setTimeout(done, 3000));
          await route.continue();
        });
        // Records any moment in which the note and an open dialog are on the page together.
        await p.addInitScript(() => {
          window.__noteOverDialog = false;
          const look = () => {
            if (document.querySelector('[data-offline-note]') && document.querySelector('dialog[open]')) window.__noteOverDialog = true;
          };
          document.addEventListener('DOMContentLoaded', () => {
            new MutationObserver(look).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
          });
        });
      },
    });
    try {
      await startGame(page, { pilgrims: 2 });
      const camera = () => page.evaluate(() => { const el = document.querySelector('[data-camera-target]'); return el ? el.getAttribute('data-camera-target') : null; });
      const before = await camera();
      const noteBeforeStart = await pillCount(page);
      ctx.check(`play ${preset}: the game is on the draw screen before the note arrives`, noteBeforeStart === 0 && (await page.locator('#draw-card').count()) === 1, `pills ${noteBeforeStart}`);

      const inSlot = page.locator(`${slot} ${PILL}`);
      await inSlot.waitFor({ state: 'attached', timeout: 30000 });
      const shownAt = Date.now();
      const text = await inSlot.textContent();
      const p = `play ${preset}`;
      ctx.check(`${p}: the note shows in ${slotName} with the exact copy`, text === OFFLINE.note, text);
      ctx.check(`${p}: it is the first row of ${slotName}`, await page.evaluate((s) => { const first = document.querySelector(s).firstElementChild; return first.hasAttribute('data-offline-note') || (first.firstElementChild !== null && first.firstElementChild.hasAttribute('data-offline-note')); }, slot));
      ctx.check(`${p}: no dialog is open when it shows`, (await page.locator('dialog[open]').count()) === 0);
      ctx.check(`${p}: the flag is written as shown`, (await flag(page)) === 'shown', await flag(page));
      ctx.check(`${p}: the status region holds the same words`, (await statusText(page)) === OFFLINE.note, await statusText(page));
      const during = await camera();
      ctx.check(`${p}: the camera target is unchanged while the note shows`, during === before && before !== null, `${before} -> ${during}`);
      const geometry = await page.evaluate(({ sel, slotSel }) => {
        const el = document.querySelector(sel);
        const a = el.getBoundingClientRect();
        const b = document.querySelector(slotSel).getBoundingClientRect();
        const board = document.querySelector('[data-camera-target]').getBoundingClientRect();
        const apart = a.bottom <= board.top + 0.5 || a.top >= board.bottom - 0.5 || a.right <= board.left + 0.5 || a.left >= board.right - 0.5;
        return { inFlow: getComputedStyle(el).position === 'static', inside: a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5, inSlot: el.closest(slotSel) !== null, apart };
      }, { sel: PILL, slotSel: slot });
      ctx.check(`${p}: the pill is in normal flow, inside its slot and clear of the board`, geometry.inFlow && geometry.inside && geometry.inSlot && geometry.apart, JSON.stringify(geometry));

      await page.locator(PILL).waitFor({ state: 'detached', timeout: 15000 });
      const visibleMs = Date.now() - shownAt;
      ctx.check(`${p}: with no tap the note is gone after about 8 seconds`, visibleMs >= 7000 && visibleMs <= 9500, `${visibleMs}ms`);
      const after = await camera();
      ctx.check(`${p}: the camera target is unchanged after the note goes`, after === before, `${before} -> ${after}`);
      ctx.check(`${p}: the status region is emptied when the note goes`, (await statusText(page)) === '', String(await statusText(page)));
      ctx.check(`${p}: the note and an open dialog were never on the page together`, (await page.evaluate(() => window.__noteOverDialog)) === false);
      ctx.check(`${p}: the game kept its place (the deck is still waiting for a draw)`, (await page.locator('#draw-card').count()) === 1);
      ctx.check(`${p}: no page error`, errors.length === 0, errors.join(' | '));
    } finally {
      await context.close();
    }
  }

  // ─── phone: the offline label beside every external link (plan 07-11, D-15) ───
  await labelsPart(ctx, 'bsb', 1);
  await labelsPart(ctx, 'net', 2);

  // ─── laptop then phone: the whole game with the network off (plan 07-15, PWA-03) ───
  await wholeGamePart(ctx, 'laptop');
  await wholeGamePart(ctx, 'phone');
}

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const rootOnline = (page) => page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-online') ?? null);

// What the open card's verse block shows: its words, its label line, every anchor with its href and whether the very next
// element sibling is a [data-needs-internet] label, and the labels in the whole open dialog.
export const readBlock = (page) =>
  page.evaluate(() => {
    const block = document.querySelector('dialog[open] [data-verse-translation]');
    if (!block) return null;
    const anchors = [...block.querySelectorAll('a')].map((a) => {
      const next = a.nextElementSibling;
      return { text: a.textContent, href: a.getAttribute('href'), after: next && next.hasAttribute('data-needs-internet') ? next.textContent : null };
    });
    const labels = [...block.querySelectorAll('[data-needs-internet]')].map((l) => ({ text: l.textContent, style: getComputedStyle(l).fontStyle, weight: getComputedStyle(l).fontWeight }));
    return { paras: [...block.querySelectorAll('p')].map((p) => p.textContent), anchors, labels, dialogLabels: document.querySelectorAll('dialog[open] [data-needs-internet]').length };
  });

async function labelsPart(ctx, translation, expected) {
  const game = findScenario('firstQuestion');
  if (!game) throw new Error('no firstQuestion scenario');
  const name = `labels ${translation}`;
  const { page, context, errors } = await ctx.openPage(ctx, 'phone', { seed: game.code, translation });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    for (const s of game.steps) {
      await draw(page);
      mm.draw();
    }
    await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
    const q = mm.state.question;
    const card = q.kind === 'pool' ? POOL[q.pid] : QUESTIONS[q.at];
    const loc = CITES[card.deeper.verse].loc;
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.showAnswer }).click();
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    const words = verseText(translation, loc);

    const online = await readBlock(page);
    ctx.check(`${name}: online the root says data-online true`, (await rootOnline(page)) === 'true', String(await rootOnline(page)));
    ctx.check(`${name}: online there is no label on the card`, online !== null && online.dialogLabels === 0, JSON.stringify(online));

    await context.setOffline(true);
    await page.waitForFunction(() => document.querySelector('[data-screen]')?.getAttribute('data-online') === 'false', null, { timeout: 5000 });
    await settle(page);
    const off = await readBlock(page);
    ctx.check(`${name}: offline the root says data-online false`, (await rootOnline(page)) === 'false', String(await rootOnline(page)));
    ctx.check(`${name}: offline the verse text and its label line are still shown`, off !== null && off.paras[0] === words && off.paras[1].startsWith(loc + ' ('), JSON.stringify(off && off.paras));
    ctx.check(`${name}: offline every anchor on the card keeps its href`, off !== null && off.anchors.length === expected && off.anchors.every((a) => typeof a.href === 'string' && a.href.startsWith('https://')), JSON.stringify(off && off.anchors));
    ctx.check(`${name}: offline the read link is still the table link`, off !== null && off.anchors.some((a) => a.href === readLink(translation, loc)), JSON.stringify(off && off.anchors));
    ctx.check(`${name}: offline every anchor is followed by a label with exactly the copy`, off !== null && off.anchors.every((a) => a.after === ' ' + OFFLINE.needsInternet), JSON.stringify(off && off.anchors));
    ctx.check(`${name}: offline the block shows ${expected} label${expected === 1 ? '' : 's'} and the dialog shows no others`, off !== null && off.labels.length === expected && off.dialogLabels === expected, JSON.stringify(off && off.labels));
    ctx.check(`${name}: offline the label is italic at weight 400`, off !== null && off.labels.every((l) => l.style === 'italic' && l.weight === '400'), JSON.stringify(off && off.labels));

    await context.setOffline(false);
    await page.waitForFunction(() => document.querySelector('[data-screen]')?.getAttribute('data-online') === 'true', null, { timeout: 5000 });
    await settle(page);
    const back = await readBlock(page);
    ctx.check(`${name}: back online the labels are gone and the root says data-online true`, back !== null && back.dialogLabels === 0 && (await rootOnline(page)) === 'true', JSON.stringify(back));
    ctx.check(`${name}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// ─── whole game, network off (plan 07-15, PWA-03, D-18) ───

// The reference of the verse block the mirror's open question card would show, or null when its verse is not a stored BSB reference.
function verseLocOf(mm) {
  const q = mm.state.question;
  if (!q) return null;
  const card = q.kind === 'pool' ? POOL[q.pid] : QUESTIONS[q.at];
  const rec = card && card.deeper && CITES[card.deeper.verse];
  return rec && rec.src === 'bsb' ? rec.loc : null;
}

// Plays the seeded game with the player's taps (draw, pass, Continue) until a draw opens a question card with a verse block,
// leaving that card open and unanswered. Returns the reference of its verse.
export async function playToVerseCard(page, mm) {
  for (let n = 0; n < 400; n++) {
    const s = mm.state;
    if (s.phase !== 'play') throw new Error('the seeded game ended before a card with a verse');
    if (s.ts === 'draw') {
      await draw(page);
      mm.draw();
      if (mm.state.ts === 'question') {
        await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
        const loc = verseLocOf(mm);
        if (loc !== null) return loc;
        await continueCard(page);
        mm.cont();
      }
    } else if (s.ts === 'next') {
      await passTurn(page);
      mm.pass();
    } else {
      throw new Error(`unexpected turn state ${s.ts}`);
    }
  }
  throw new Error('no card with a verse within 400 taps');
}

// Opens the answer and Go deeper on the open card and reads its verse block: the translation hook, the words and the label line.
export async function openVerseBlock(page) {
  await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.showAnswer }).click();
  await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
  await page.locator('dialog[data-shell][data-card-state="deeper"]').waitFor({ state: 'attached', timeout: 5000 });
  await settle(page);
  return page.evaluate(() => {
    const block = document.querySelector('dialog[open] [data-verse-translation]');
    if (!block) return null;
    const paras = [...block.querySelectorAll('p')].map((p) => p.textContent);
    return { translation: block.getAttribute('data-verse-translation'), words: paras[0] ?? null, label: paras[1] ?? null };
  });
}

// The open credits sheet as the page shows it: section ids, notices, every anchor with the label that follows it, the ESV link.
const readCreditsOffline = (page) =>
  page.evaluate(() => {
    const sheet = document.querySelector('dialog[data-sheet="credits"][open]');
    if (!sheet) return null;
    return {
      sections: [...sheet.querySelectorAll('[data-credits-section]')].map((el) => ({ id: el.getAttribute('data-credits-section'), notice: el.querySelector('p')?.textContent ?? null })),
      anchors: [...sheet.querySelectorAll('a')].map((a) => {
        const next = a.nextElementSibling;
        return { href: a.getAttribute('href'), after: next && next.hasAttribute('data-needs-internet') ? next.textContent : null };
      }),
      esv: [...sheet.querySelectorAll('[data-esv-link]')].map((a) => a.getAttribute('href')),
      labels: sheet.querySelectorAll('[data-needs-internet]').length,
    };
  });

// A document loaded while Playwright's offline emulation is on still reports navigator.onLine as true (measured: the app root
// says data-online "true" after such a reload), because the emulation only changes the value for documents that were already
// open. A real offline browser reports false at load. So after a reload the emulation is switched off and on again, which
// sends the open page its offline event, and the check waits for the app to say data-online "false". The requests under
// test (the reload, and the fetches that follow) were all made with the network off; only this toggle touches the switch.
export async function offlineAgain(page, context) {
  await context.setOffline(false);
  await context.setOffline(true);
  await page.waitForFunction(() => document.querySelector('[data-screen]')?.getAttribute('data-online') === 'false', null, { timeout: 5000 });
  await settle(page);
}

function checkCredits(ctx, tag, read) {
  ctx.check(`${tag}: the credits sheet holds three sections in the order bsb, kjv, net`, read !== null && JSON.stringify(read.sections.map((s) => s.id)) === '["bsb","kjv","net"]', JSON.stringify(read && read.sections.map((s) => s.id)));
  ctx.check(`${tag}: each of the three notices equals the registry text`, read !== null && read.sections.every((s) => s.notice === NOTICES[s.id]), JSON.stringify(read && read.sections.map((s) => s.id)));
  ctx.check(`${tag}: the ESV line is one link-out to the esv.org home page`, read !== null && read.esv.length === 1 && read.esv[0] === ESV_LINK, JSON.stringify(read && read.esv));
  ctx.check(
    `${tag}: every link on the sheet is followed by the offline label with exactly the copy, and the sheet holds no other label`,
    read !== null && read.anchors.length > 0 && read.anchors.every((a) => a.after === ' ' + OFFLINE.needsInternet) && read.labels === read.anchors.length,
    JSON.stringify(read && { anchors: read.anchors, labels: read.labels }),
  );
}

async function wholeGamePart(ctx, preset) {
  const tag = `whole-game ${preset}`;
  const game = findScenario('firstQuestion');
  if (!game) throw new Error('no firstQuestion scenario');
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, serviceWorkers: 'allow', translation: 'bsb' });
  try {
    await waitForWorker(page);

    // The precache list as the server holds it: each listed URL with the byte length of the built file behind it.
    const origin = new URL(ctx.baseUrl).origin;
    const swText = await (await fetch(new URL('sw.js', ctx.baseUrl))).text();
    const listed = [...new Set([...swText.matchAll(/url:"([^"]+)"/g)].map((m) => m[1]))];
    const built = new Map();
    for (const u of listed) {
      const res = await fetch(new URL(u, ctx.baseUrl));
      built.set(u, res.status === 200 ? (await res.arrayBuffer()).byteLength : -1);
    }
    ctx.check(`${tag}: the precache list names the built files, including the two icons`, listed.length > 0 && listed.includes('favicon.svg') && listed.includes('apple-touch-icon-180x180.png') && [...built.values()].every((n) => n >= 0), JSON.stringify(listed));
    ctx.check(`${tag}: the precache list holds every font file and every script`, listed.some((u) => /\.woff2$/.test(u)) && listed.some((u) => /^assets\/index-.*\.js$/.test(u)), JSON.stringify(listed));

    // Network off, then a reload: everything the page asks for must come from the worker.
    const requests = [];
    const responses = [];
    const failures = [];
    page.on('request', (r) => requests.push(r.url()));
    page.on('response', (r) => responses.push({ url: r.url(), status: r.status(), worker: r.fromServiceWorker() }));
    page.on('requestfailed', (r) => failures.push({ url: r.url(), error: r.failure() ? r.failure().errorText : '' }));
    await context.setOffline(true);
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('[data-translation-group]', { state: 'attached', timeout: 15000 });
    await settle(page);
    const sameOrigin = responses.filter((r) => r.url.startsWith(origin));
    const notWorker = sameOrigin.filter((r) => !r.worker).map((r) => r.url);
    const realFailures = failures.filter((f) => !f.error.includes('ERR_ABORTED'));
    ctx.check(`${tag}: offline, the reloaded page is controlled by the worker`, (await page.evaluate(() => navigator.serviceWorker.controller !== null)) === true);
    ctx.check(`${tag}: offline, the reload made same-origin requests and every one was answered by the service worker`, sameOrigin.length > 0 && notWorker.length === 0, JSON.stringify(notWorker));
    ctx.check(`${tag}: offline, no request reached outside this origin and none failed`, requests.every((u) => u.startsWith(origin) || u.startsWith('data:') || u.startsWith('blob:')) && realFailures.length === 0, JSON.stringify({ outside: requests.filter((u) => !u.startsWith(origin) && !/^(data|blob):/.test(u)), failed: realFailures }));
    ctx.check(`${tag}: offline, the page's own script loaded from the worker`, sameOrigin.some((r) => /\/assets\/index-[^/]+\.js$/.test(r.url) && r.worker && r.status === 200), JSON.stringify(sameOrigin.map((r) => r.url)));

    // Every URL in the precache, fetched from inside the page, answered by the worker with the built file's byte length.
    await offlineAgain(page, context);
    const mark = responses.length;
    const hrefs = listed.map((u) => new URL(u, ctx.baseUrl).href);
    const fetched = await page.evaluate(
      (urls) =>
        Promise.all(
          urls.map(async (u) => {
            try {
              const r = await fetch(u);
              const b = await r.arrayBuffer();
              return { u, status: r.status, length: b.byteLength };
            } catch (e) {
              return { u, status: 0, length: -1 };
            }
          }),
        ),
      hrefs,
    );
    const during = responses.slice(mark);
    const bad = [];
    listed.forEach((u, i) => {
      const f = fetched[i];
      const seenFromWorker = during.filter((r) => r.url === hrefs[i]);
      if (f.status !== 200 || f.length !== built.get(u) || seenFromWorker.length === 0 || !seenFromWorker.every((r) => r.worker)) bad.push({ u, status: f.status, length: f.length, built: built.get(u), worker: seenFromWorker.map((r) => r.worker) });
    });
    ctx.check(`${tag}: offline, all ${listed.length} precached URLs are served by the worker with status 200 and the built byte length`, listed.length > 0 && bad.length === 0, JSON.stringify(bad));
    const icons = fetched.filter((f) => /favicon\.svg$|apple-touch-icon-180x180\.png$/.test(f.u));
    ctx.check(`${tag}: offline, favicon.svg and the apple touch icon are served`, icons.length === 2 && icons.every((f) => f.status === 200 && f.length > 0), JSON.stringify(icons));

    const faces = await page.evaluate(async () => {
      const all = [...document.fonts];
      await Promise.all(all.map((f) => f.load().catch(() => null)));
      await document.fonts.ready;
      return all.map((f) => ({ family: f.family.replace(/["']/g, ''), weight: f.weight, style: f.style, status: f.status }));
    });
    const families = new Set(faces.map((f) => f.family));
    ctx.check(`${tag}: offline, every self-hosted face loads (Cinzel, Alegreya Sans and EB Garamond)`, faces.length > 0 && faces.every((f) => f.status === 'loaded') && ['Cinzel', 'Alegreya Sans', 'EB Garamond'].every((n) => families.has(n)), JSON.stringify(faces));

    // The game, offline: a card with a verse in each of the three translations.
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    for (const id of ['bsb', 'kjv', 'net']) {
      if (id !== 'bsb') {
        await page.locator('#settings-button').click();
        const sheet = page.locator('dialog[data-sheet="settings"][open]');
        await sheet.waitFor({ state: 'attached', timeout: 5000 });
        await sheet.locator(`[data-translation-option="${id}"]`).click();
        await sheet.getByRole('button', { name: PLAY.closeSheet }).click();
        await page.locator('dialog[data-sheet="settings"][open]').waitFor({ state: 'detached', timeout: 5000 });
        await settle(page);
      }
      const loc = await playToVerseCard(page, mm);
      const read = await openVerseBlock(page);
      ctx.check(`${tag}: offline, the ${id.toUpperCase()} card shows data-verse-translation ${id}`, read !== null && read.translation === id, JSON.stringify(read && read.translation));
      ctx.check(`${tag}: offline, the ${id.toUpperCase()} card shows the stored words for ${loc}`, read !== null && read.words === verseText(id, loc) && read.words !== null, JSON.stringify(read && read.words));
      ctx.check(`${tag}: offline, the ${id.toUpperCase()} card's label line reads ${loc} (${TRANSLATIONS[id].abbr})`, read !== null && typeof read.label === 'string' && read.label.startsWith(`${loc} (${TRANSLATIONS[id].abbr})`), JSON.stringify(read && read.label));
      await continueCard(page);
      mm.cont();
    }

    // The credits panel from Settings.
    await page.locator('#settings-button').click();
    await page.locator('dialog[data-sheet="settings"][open]').waitFor({ state: 'attached', timeout: 5000 });
    await page.locator('#settings-credits-link').click();
    await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    checkCredits(ctx, `${tag} from Settings`, await readCreditsOffline(page));
    await page.locator('dialog[data-sheet="credits"]').getByRole('button', { name: BIBLE.credits.close }).click();
    await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'detached', timeout: 5000 });

    // And from a fresh setup screen: a reload, still offline.
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('#setup-credits-link', { state: 'attached', timeout: 15000 });
    await offlineAgain(page, context);
    await page.locator('#setup-credits-link').click();
    await page.locator('dialog[data-sheet="credits"][open]').waitFor({ state: 'attached', timeout: 5000 });
    await settle(page);
    checkCredits(ctx, `${tag} from setup`, await readCreditsOffline(page));
    ctx.check(`${tag}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}
