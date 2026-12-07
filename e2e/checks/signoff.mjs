// Sign-off group (D-24): the screenshots the user approves before the look ships, and the sheet that asks the
// questions. It plays seeded games in the production build and captures every screen of the UI-SPEC sign-off list on
// the 390 by 844 phone (device pixel ratio 3, safe-area insets 47 and 34) and at 1920 by 1080, with Large text off
// and on, plus the handoff once at 844 by 390 (compact density). That is 40 JPEG files:
//
//   node e2e/run.mjs signoff --out .planning/phases/06-phone-and-projector-play/signoff
//
// writes NN-<screen>-<preset>-<normal|large>.jpg and index.html into --out, and rewrites 06-SIGNOFF.md one folder up.
// An existing "Reply" section and its status line are kept as they are, so the sheet can be regenerated after an edit.
// Every capture is taken with reduced motion (the harness default), after the fonts are ready and no finite animation
// is running, so each one shows a settled screen. The group fails when a capture is under 20 kB or missing.
//
// While the handoff is on screen it also measures what lies under the handoff's own Sound button (at rest and while
// its content scrolls); the numbers go into the sheet. They are recorded, not judged.
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dismissHandoff, unitPx } from '../lib/harness.mjs';
import { mirror } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { SETUP, PLAY, QUESTION_UI, SETTINGS } from '../../src/content/copy.js';

const PILGRIMS = 4;
const MIN_BYTES = 20000;
const SHEET = '06-SIGNOFF.md';
const AWAITING = 'Status: awaiting sign-off';

// The ten screens in sheet order, with the presets each is captured on.
const SCREENS = [
  { id: 'setup', title: 'Setup' },
  { id: 'deck', title: 'Play, waiting to draw' },
  { id: 'drawn', title: 'Play, a drawn card and Pass to' },
  { id: 'question', title: 'A question card, first state' },
  { id: 'quiz-pick', title: 'Quiz mode, pick' },
  { id: 'quiz-reveal', title: 'Quiz mode, right answer with Go deeper open' },
  { id: 'handoff', title: 'Handoff (a later turn, with the recap)', presets: ['phone', 'phoneWide'] },
  { id: 'journal', title: 'Journal (phone: the Journal sheet; wide: the side panel)' },
  { id: 'settings', title: 'Settings sheet' },
  { id: 'end', title: 'End screen' },
];
const SIZES = ['normal', 'large'];
const PRESET_NAME = { phone: 'phone 390 by 844', projector: 'wide 1920 by 1080', phoneWide: 'phone on its side 844 by 390 (compact)' };

export const SHOTS = (() => {
  const list = [];
  for (const s of SCREENS) for (const preset of s.presets || ['phone', 'projector']) for (const size of SIZES) list.push({ screen: s.id, preset, size });
  return list.map((s, i) => ({ ...s, n: i + 1, file: `${String(i + 1).padStart(2, '0')}-${s.screen}-${s.preset}-${s.size}.jpg` }));
})();
const shotFile = (screen, preset, size) => SHOTS.find((s) => s.screen === screen && s.preset === preset && s.size === size).file;

/* ═══════════════════ SEEDED GAMES ═══════════════════ */

const stuckAny = (s) => Object.values(s.stuck || {}).some(Boolean);

// A four-pilgrim game (Quiz mode off) that passes a question card and a plain landing, has a turn start with some
// pilgrim trapped after at least six turns (the journal moment), and ends: the one with the fewest taps in seeds 1 to
// 3000. The journal moment is that turn start.
function findMainGame() {
  let best = null;
  for (let seed = 1; seed <= 3000; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: PILGRIMS });
    let steps = 0;
    let ends = 0;
    let question = false;
    let plain = false;
    let journal = false;
    let ok = true;
    while (m.state.phase === 'play') {
      if (++steps > 600) {
        ok = false;
        break;
      }
      const s = m.state;
      if (s.ts === 'draw' && ends >= 6 && stuckAny(s)) journal = true;
      if (s.ts === 'draw') {
        m.draw();
        if (m.state.ts === 'question') question = true;
        if (m.state.ts === 'next') plain = true;
      } else if (s.ts === 'question') {
        m.cont();
        ends += 1;
      } else {
        m.pass();
        ends += 1;
      }
    }
    if (!ok || !question || !plain || !journal) continue;
    if (best === null || steps < best.steps) best = { code, numP: PILGRIMS, quiz: false, steps };
  }
  return best;
}

// A four-pilgrim game in Quiz mode whose first quiz card comes in the fewest draws.
function findQuizGame() {
  let best = null;
  for (let seed = 1; seed <= 3000; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: PILGRIMS, quiz: true });
    let draws = 0;
    for (let k = 0; k < 400 && m.state.phase === 'play'; k++) {
      const s = m.state;
      if (s.ts === 'draw') {
        m.draw();
        draws += 1;
        const q = m.state.question;
        if (m.state.ts === 'question' && q.quiz === true && q.result === null && Array.isArray(q.order)) {
          if (best === null || draws < best.draws) best = { code, numP: PILGRIMS, quiz: true, draws };
          break;
        }
      } else if (s.ts === 'question') m.cont();
      else m.pass();
    }
    if (best && best.draws === 1) break;
  }
  return best;
}

/* ═══════════════════ PAGE HELPERS ═══════════════════ */

// Waits until the fonts are ready and no animation with an end is running (at most 3s), then two more frames.
const quiet = (page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => {
      const t0 = performance.now();
      const busy = () => document.getAnimations().some((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().endTime !== Infinity);
      const step = () => {
        if (!busy() || performance.now() - t0 > 3000) requestAnimationFrame(() => requestAnimationFrame(done));
        else requestAnimationFrame(step);
      };
      step();
    });
  });

async function shoot(ctx, page, tally, screen, preset, size) {
  const file = shotFile(screen, preset, size);
  await page.waitForTimeout(150);
  await quiet(page);
  const path = join(ctx.out, file);
  await page.screenshot({ path, type: 'jpeg', quality: 85 });
  const bytes = existsSync(path) ? statSync(path).size : 0;
  tally.files[file] = bytes;
  ctx.check(`${file}: written and at least ${MIN_BYTES} bytes`, bytes >= MIN_BYTES, `${bytes} bytes`);
}

async function passButton(page) {
  const prefix = PLAY.passTo('');
  const buttons = page.locator('button:visible');
  const n = await buttons.count();
  for (let i = 0; i < n; i++) {
    const b = buttons.nth(i);
    if ((await b.innerText()).trimStart().startsWith(prefix)) return b;
  }
  throw new Error('no pass button is visible');
}

// One tap that moves the game on, mirrored in the reducer. With handoffs (phone and compact), a turn change opens the
// handoff: onHandoff (when given) runs while it is open, then it is dismissed with the harness helper.
async function tap(page, mm, { handoffs, onHandoff = null }) {
  const s = mm.state;
  let turnEnds = false;
  if (s.ts === 'draw') {
    await page.locator('#draw-card').click();
    mm.draw();
  } else if (s.ts === 'question') {
    await page.locator('dialog[data-shell][open]').getByRole('button', { name: QUESTION_UI.continue }).click();
    mm.cont();
    turnEnds = true;
  } else {
    await (await passButton(page)).click();
    mm.pass();
    turnEnds = true;
  }
  const now = mm.state;
  if (now.phase === 'end') {
    await page.waitForSelector('[data-screen="end"]', { timeout: 5000 });
  } else if (now.ts === 'question') {
    await page.locator('dialog[data-shell][open]').waitFor({ state: 'attached', timeout: 5000 });
  } else if (turnEnds && handoffs) {
    await page.waitForSelector('dialog[data-handoff][open]', { timeout: 5000 });
    if (onHandoff) await onHandoff();
    await dismissHandoff(page);
  }
  if (now.phase !== 'end' && now.ts === 'draw') await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 });
  if (now.phase !== 'end' && now.ts === 'next') await page.waitForSelector('#draw-card', { state: 'detached', timeout: 5000 });
  return turnEnds;
}

// Sets the pilgrim count, Quiz mode and Large text on the setup screen and waits for the root to show the size.
async function setUp(page, game, large) {
  await page.getByRole('button', { name: String(game.numP), exact: true }).click();
  if (game.quiz) await page.getByRole('switch', { name: /quiz mode/i }).click();
  if (large) await page.getByRole('switch', { name: /large text/i }).click();
  await page.waitForSelector(`[data-screen="setup"][data-large-text="${large ? 'on' : 'off'}"]`, { timeout: 5000 });
}

async function start(page, handoffs) {
  await page.getByRole('button', { name: SETUP.start }).click();
  await page.waitForSelector('#draw-card', { state: 'attached' });
  if (handoffs) {
    await page.waitForSelector('dialog[data-handoff][open]', { timeout: 5000 });
    await dismissHandoff(page);
  }
}

async function openSheet(page, name, opener) {
  await page.locator(opener).click();
  await page.waitForSelector(`dialog[data-sheet="${name}"][open]`, { timeout: 5000 });
}

async function closeSheet(page, name) {
  await page.locator(`dialog[data-sheet="${name}"]`).getByRole('button', { name: PLAY.closeSheet, exact: true }).click();
  await page.waitForSelector(`dialog[data-sheet="${name}"]`, { state: 'detached', timeout: 5000 });
}

// Runs in the page while a handoff is open: the handoff's Sound button, the surface button's scroll size, and every
// text line (and the token disc) that lies under the Sound button at rest (scrollTop 0) or passes under it while the
// content scrolls.
function measureHandoff() {
  const d = document.querySelector('dialog[data-handoff][open]');
  if (!d) return null;
  const surface = d.querySelector(':scope > button:not([role="switch"])');
  const sound = d.querySelector(':scope > button[role="switch"]');
  const r1 = (v) => Math.round(v * 10) / 10;
  const box = (r) => ({ left: r1(r.left), right: r1(r.right), top: r1(r.top), bottom: r1(r.bottom) });
  const keep = surface.scrollTop;
  surface.scrollTop = 0;
  const out = {
    win: { width: window.innerWidth, height: window.innerHeight },
    sound: sound ? box(sound.getBoundingClientRect()) : null,
    scrollHeight: surface.scrollHeight,
    clientHeight: surface.clientHeight,
    scrolls: surface.scrollHeight > surface.clientHeight + 1,
    atRest: [],
    whileScrolling: [],
    discAtRest: false,
    contentTop: null,
  };
  const max = Math.max(0, surface.scrollHeight - surface.clientHeight);
  const lines = [];
  const walk = document.createTreeWalker(surface, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) if (r.width > 0 && r.height > 0) lines.push({ text: n.textContent.trim().slice(0, 60), r });
  }
  if (lines.length > 0) out.contentTop = r1(Math.min(...lines.map((l) => l.r.top)));
  if (sound) {
    const b = sound.getBoundingClientRect();
    const across = (r) => r.left < b.right && r.right > b.left;
    for (const { text, r } of lines) {
      if (!across(r)) continue;
      const entry = { text, line: box(r) };
      if (r.top < b.bottom && r.bottom > b.top) out.atRest.push(entry);
      else if (r.top - max < b.bottom && r.bottom > b.top) out.whileScrolling.push(entry);
    }
    const disc = surface.querySelector('[data-disc]');
    if (disc) {
      const r = disc.getBoundingClientRect();
      out.discAtRest = across(r) && r.top < b.bottom && r.bottom > b.top;
    }
  }
  surface.scrollTop = keep;
  return out;
}

/* ═══════════════════ RUNS ═══════════════════ */

// The main game on one preset at one text size: setup, the deck, a drawn card with Pass to and the Settings sheet, a
// question card, the handoff of a later turn (phone), the journal moment and the end screen.
async function mainRun(ctx, game, preset, large, tally) {
  const size = large ? 'large' : 'normal';
  const label = `${preset} ${size}`;
  const handoffs = preset === 'phone';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await setUp(page, game, large);
    await shoot(ctx, page, tally, 'setup', preset, size);
    await start(page, handoffs);
    const t = await unitPx(page, 't');
    const u = await unitPx(page, 'u');
    tally.units[label] = { u: Math.round(u * 10000) / 10000, t: Math.round(t * 10000) / 10000, body: Math.round(18 * t * 10) / 10 };
    ctx.check(`${label}: the text unit is ${large ? '4/3 of' : 'equal to'} the layout unit`, Math.abs(t / u - (large ? 4 / 3 : 1)) < 0.01, `t ${t}px, u ${u}px`);
    await shoot(ctx, page, tally, 'deck', preset, size);

    const done = { drawn: false, question: false, handoff: !handoffs, journal: false };
    let ends = 0;
    for (let n = 0; mm.state.phase === 'play'; n++) {
      if (n > 600) throw new Error(`${label}: the main game did not end`);
      const s = mm.state;
      if (!done.drawn && s.ts === 'next') {
        ctx.check(`${label} drawn: the drawn card shows and the deck is gone`, (await page.locator('[data-drawn]').count()) > 0 && (await page.locator('#draw-card').count()) === 0);
        await shoot(ctx, page, tally, 'drawn', preset, size);
        await openSheet(page, 'settings', '#settings-button');
        await shoot(ctx, page, tally, 'settings', preset, size);
        await closeSheet(page, 'settings');
        done.drawn = true;
      }
      if (!done.question && s.ts === 'question') {
        const state = await page.locator('dialog[data-shell][open]').first().getAttribute('data-card-state');
        ctx.check(`${label} question: the card is in its first state`, state === 'first', state);
        await shoot(ctx, page, tally, 'question', preset, size);
        done.question = true;
      }
      if (!done.journal && s.ts === 'draw' && ends >= 6 && stuckAny(s)) {
        if (handoffs) {
          await openSheet(page, 'journal', '#journal-row');
          await shoot(ctx, page, tally, 'journal', preset, size);
          await closeSheet(page, 'journal');
        } else {
          // shown: lines that fit in the journal's own box; onScreen: lines also inside the side panel and the window,
          // so they show without scrolling the panel. prefix: the turn message starts with the Pass-to prefix.
          const j = await page.evaluate((prefix) => {
            const el = document.querySelector('[data-journal]');
            const r = el.getBoundingClientRect();
            const panel = el.closest('aside') || el.parentElement;
            const p = panel.getBoundingClientRect();
            const kids = [...el.children];
            const title = kids[0].getBoundingClientRect();
            const fits = (bottom) => kids.slice(1).filter((k) => {
              const b = k.getBoundingClientRect();
              return b.top >= title.bottom - 0.5 && b.bottom <= bottom + 0.5;
            }).length;
            const visible = Math.min(r.bottom, p.bottom, window.innerHeight);
            return {
              lines: kids.length - 1,
              shown: fits(r.bottom),
              onScreen: title.bottom <= visible ? fits(visible) : 0,
              height: Math.round(r.height),
              top: Math.round(r.top),
              win: window.innerHeight,
              panelScrolls: panel.scrollHeight > panel.clientHeight + 1,
              prefix: [...panel.querySelectorAll('p')].some((x) => x.textContent.startsWith(prefix)),
            };
          }, PLAY.passTo(''));
          tally.journal[label] = j;
          ctx.check(`${label} journal: the side-panel journal has at least six lines`, j.lines >= 6, JSON.stringify(j));
          await shoot(ctx, page, tally, 'journal', preset, size);
        }
        done.journal = true;
      }
      const onHandoff = !done.handoff
        ? async () => {
            await page.waitForSelector('dialog[data-handoff][open] [data-recap]', { timeout: 5000 });
            await quiet(page);
            tally.handoff[label] = await page.evaluate(measureHandoff);
            await shoot(ctx, page, tally, 'handoff', preset, size);
            done.handoff = true;
          }
        : null;
      if (await tap(page, mm, { handoffs, onHandoff })) ends += 1;
    }
    await page.waitForSelector('[data-end-wait]', { state: 'detached', timeout: 5000 });
    await shoot(ctx, page, tally, 'end', preset, size);
    ctx.check(`${label}: every screen of the main game was captured`, Object.values(done).every(Boolean), JSON.stringify(done));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Quiz mode: the first quiz card in its pick state, then answered right with Go deeper open.
async function quizRun(ctx, game, preset, large, tally) {
  const size = large ? 'large' : 'normal';
  const label = `${preset} ${size} quiz`;
  const handoffs = preset === 'phone';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await setUp(page, game, large);
    await start(page, handoffs);
    for (let n = 0; ; n++) {
      if (n > 400 || mm.state.phase !== 'play') throw new Error(`${label}: no quiz card was reached`);
      const q = mm.state.question;
      if (mm.state.ts === 'question' && q.quiz === true && q.result === null) break;
      await tap(page, mm, { handoffs });
    }
    await page.waitForSelector('dialog[data-shell][data-card-state="pick"]', { timeout: 5000 });
    await shoot(ctx, page, tally, 'quiz-pick', preset, size);
    const right = mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(right).click();
    mm.answer(right);
    await page.waitForSelector('dialog[data-shell][data-quiz-result="correct"]', { timeout: 5000 });
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.waitForSelector('dialog[data-shell][data-card-state="deeper"]', { timeout: 5000 });
    // Opening Go deeper leaves the card body wherever focus put it; the picture starts the body at the right answer.
    tally.reveal[label] = await page.evaluate(() => {
      const block = document.querySelector('dialog[data-shell][open] [data-correct="true"]');
      if (!block) return null;
      let sc = block.parentElement;
      while (sc && !(sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      if (!sc) return { scrolls: false };
      sc.scrollTop += block.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8;
      return { scrolls: true, scrollTop: Math.round(sc.scrollTop), scrollHeight: sc.scrollHeight, clientHeight: sc.clientHeight };
    });
    await shoot(ctx, page, tally, 'quiz-reveal', preset, size);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Compact density (844 by 390): the handoff of the first later turn, captured and measured.
async function compactRun(ctx, game, large, tally) {
  const preset = 'phoneWide';
  const size = large ? 'large' : 'normal';
  const label = `${preset} ${size}`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await setUp(page, game, large);
    await start(page, true);
    let shot = false;
    for (let n = 0; !shot; n++) {
      if (n > 60 || mm.state.phase !== 'play') throw new Error(`${label}: no later handoff was reached`);
      await tap(page, mm, {
        handoffs: true,
        onHandoff: async () => {
          await page.waitForSelector('dialog[data-handoff][open] [data-recap]', { timeout: 5000 });
          await quiet(page);
          tally.handoff[label] = await page.evaluate(measureHandoff);
          await shoot(ctx, page, tally, 'handoff', preset, size);
          shot = true;
        },
      });
    }
    const density = await page.locator('[data-screen]').first().getAttribute('data-density');
    ctx.check(`${label}: the play screen is in compact density`, density === 'compact', density);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

/* ═══════════════════ GALLERY AND SHEET ═══════════════════ */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Text measured from the page goes into the sheet: straight quotes and hyphens only.
const plain = (s) => String(s).replace(/[\u2014\u2013]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');

function gallery(dirName) {
  const head = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    "<title>Phase 6 sign-off: the look of the game</title>",
    '<style>',
    'body{background:#0a0608;color:#f0e6d3;font-family:Georgia,serif;margin:24px;}',
    'h1{font-size:28px;}h2{font-size:22px;margin-top:40px;border-top:1px solid #4a3a2a;padding-top:16px;}',
    '.row{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-bottom:16px;}',
    'figure{margin:0;}figcaption{font-size:14px;color:#c4b49a;margin-top:4px;}',
    'img{display:block;border:1px solid #4a3a2a;}',
    '.phone img{width:300px;}.wide img{width:900px;}',
    'a{color:#daa520;}',
    '</style>',
    '</head>',
    '<body>',
    '<h1>Phase 6 sign-off: the look of the game</h1>',
    `<p>40 screenshots of the production build, grouped by screen. Each pair is Large text off, then on. Click a picture to open it at full size. The questions are in ${esc(SHEET)}, one folder up from ${esc(dirName)}/.</p>`,
  ];
  const body = [];
  for (const s of SCREENS) {
    body.push(`<h2>${esc(s.title)}</h2>`);
    for (const preset of s.presets || ['phone', 'projector']) {
      const cls = preset === 'phone' ? 'phone' : 'wide';
      body.push(`<p>${esc(PRESET_NAME[preset])}</p>`);
      body.push(`<div class="row ${cls}">`);
      for (const size of SIZES) {
        const f = shotFile(s.id, preset, size);
        body.push(`<figure><a href="${esc(f)}"><img src="${esc(f)}" alt="${esc(`${s.title}, ${PRESET_NAME[preset]}, Large text ${size === 'large' ? 'on' : 'off'}`)}"></a><figcaption>${esc(f)}</figcaption></figure>`);
      }
      body.push('</div>');
    }
  }
  return [...head, ...body, '</body>', '</html>', ''].join('\n');
}

// The default as built for each item of the UI-SPEC "Defaults to review", plus the measured numbers.
function questions(dirName, m) {
  const see = (...pairs) =>
    pairs
      .flatMap(([screen, preset]) => SIZES.map((size) => shotFile(screen, preset, size)))
      .map((f) => `[${f.slice(0, 2)}](${dirName}/${f})`)
      .join(', ');
  const px = (label) => (m.units[label] ? `${m.units[label].body}px` : 'not measured');
  const jl = m.journal['projector large'];
  const jn = m.journal['projector normal'];
  const q = [];
  q.push(`Q1. Where the wide layout starts. Default as built: a screen at least 700px wide and held landscape gets the wide layout; a wide screen under 540px high (a phone on its side, such as 844 by 390) uses the compact version, which keeps the handoff (your decision of 2026-12-06). See ${see(['handoff', 'phoneWide'])} and compare any phone shot with its wide partner. Keep?`);
  q.push(`Q2. Text grows with the screen, like a slide. Default as built: sizes come from two reference frames (phone 400 by 700, wide 960 by 600). Measured in these shots: body text is ${px('projector normal')} on the 1920 by 1080 screen and ${px('projector large')} with Large text; on the phone it is ${px('phone normal')} and ${px('phone large')}. See ${see(['deck', 'projector'])}. Keep?`);
  q.push(`Q3. What Large text changes. Default as built: every word and the board zoom grow by 4/3; spacing stays the same. Compare each normal shot with its large partner, for example ${see(['deck', 'phone'])}. Keep?`);
  q.push(`Q4. The board camera. Default as built: zoom 1.75 (the smallest board label is about 12px on a phone); a touch becomes a drag after 8px; no coasting after a drag; the mouse wheel and the arrow keys pan. A picture shows the zoom only: ${see(['deck', 'phone'])}. Keep?`);
  q.push(`Q5. The handoff. Default as built: it also appears before the first turn (then without the recap); the whole screen is one tap target; taps are ignored until 400ms after it is first drawn on screen (your decision 2A); the background is a darker shade of the pilgrim's color so the cream text reads at 4.5:1 or better. See ${see(['handoff', 'phone'], ['handoff', 'phoneWide'])}. Keep?`);
  const prefixShots = SIZES.filter((size) => m.journal[`projector ${size}`] && m.journal[`projector ${size}`].prefix).map((size) => shotFile('journal', 'projector', size));
  const prefixSee = prefixShots.length > 0 ? ` The prefix shows in ${prefixShots.map((f) => `[${f.slice(0, 2)}](${dirName}/${f})`).join(', ')}.` : '';
  q.push(`Q6. The button that ends a turn. Default as built: "${PLAY.passTo('{name}')}" in both layouts; "Next Pilgrim" is gone. On a wide screen, when Continue on a question card ends the turn, the turn message starts "${PLAY.passPrefix('{name}').trim()}" (your decision of 2026-12-06). See ${see(['drawn', 'phone'], ['drawn', 'projector'])}.${prefixSee} Keep?`);
  q.push(`Q7. The Journal sheet on the phone also lists the standings, so who is trapped is said in words and not only by a colored dot. Default as built: standings above the journal lines. See ${see(['journal', 'phone'])} (a pilgrim is trapped in this game). Keep?`);
  q.push(`Q8. The setup screen. Default as built: the controls (pilgrim count, Quiz mode, Large text, Sound) come before the reading text; on phones Start is pinned to the bottom; wide screens use two columns. See ${see(['setup', 'phone'], ['setup', 'projector'])}. Keep?`);
  q.push(`Q9. Sound and Settings buttons. Default as built: both float at the top right of the board; every card, sheet and handoff has its own Sound button in the same spot; on wide screens cards and sheets start below it (your decision 1A); Settings cannot be opened while a question card or the handoff is open. See ${see(['deck', 'phone'], ['question', 'projector'], ['settings', 'phone'], ['settings', 'projector'])}. Keep?`);
  q.push(`Q10. Journal colors, changed for contrast. Default as built: each pilgrim's lines in a lighter tint of their color, a softer red for moves backward, tan for trapped turns; the gold pilgrim (number 4) has a dark number on its token. See ${see(['journal', 'phone'], ['journal', 'projector'])}. Keep?`);
  q.push(`Q11. Board labels. Default as built: every label has a thin dark outline so it reads over the road and other spaces; START is in the setback red; GLORIFICATION is at full strength. Sizes and positions did not change. See ${see(['deck', 'projector'], ['end', 'projector'])}. Keep?`);
  q.push('Q12. How the styles are built. Default as built: one small stylesheet (src/app.css) and one tokens module (src/ui/tokens.js); every other style stays inline in the components. Nothing to see in a picture. Keep?');
  q.push('Q13. Motion. Default as built: the timings listed under "What a picture cannot show"; a question card waits for the token to arrive (at most 1.25s after the tap); the end of a turn (move, celebration, pause, handoff) takes up to about 1.8s, and any tap skips to the end of it. No picture can show this. Keep?');
  q.push(`Q14. Celebrations. Default as built: the six listed under "What a picture cannot show", with a gentle pulse (not a penalty) when a pilgrim lands in a trap. The only one in a picture is the end screen's still rays (these shots use reduced motion): ${see(['end', 'projector'])}. Keep?`);
  q.push('Q15. Sound. Default as built: the ten cues listed under "What a picture cannot show", on by default with the speaker button to mute; no sound for a wrong answer or for Pass; an "Amen" cadence for reaching Glorification. No picture can show this. Keep?');
  const few = jl && jl.onScreen < 2 ? ' That is fewer than the default expected: the standings (with a trapped line), the turn message, the deck and the recap fill the panel, and the panel scrolls as a whole to reach the journal.' : '';
  q.push(`Q16. The wide journal with Large text and four pilgrims. Default as built: the UI-SPEC expected about two lines to show; when the side panel runs out of room it scrolls as a whole, with the deck kept above the fold. Measured at 1920 by 1080 in these shots (four pilgrims, one trapped): ${jl ? `with Large text the journal starts at y ${jl.top} of ${jl.win}, so ${jl.onScreen} of ${jl.lines} lines show without scrolling the panel (${jl.shown} fit in its own ${jl.height}px box)` : 'not measured'}${jn ? `; without Large text ${jn.onScreen} lines show` : ''}.${few} See ${see(['journal', 'projector'])}. Keep, or say what should give way?`);
  q.push(`Q17. All new wording, listed under "New wording" below. Most of it shows in ${see(['drawn', 'phone'], ['handoff', 'phone'], ['journal', 'phone'], ['settings', 'phone'], ['setup', 'phone'])}. Keep every line, or give the new words for any of them?`);
  q.push('Q18. The UI Considerations in the UI-SPEC (58 checks over 13 parts of the screen: long text, overflow, empty states, one or many items, errors, focus and taps). Default as built: each is covered by a test or an e2e check that Claude runs, and they all pass. These are checks, not one picture. Keep as they are?');
  return q;
}

// The extra questions: the compact handoff under the Sound button (when anything was found), and the screenshots in
// the repository.
function extraQuestions(dirName, m, firstNo, windowsId, totalBytes) {
  const q = [];
  let no = firstNo;
  const compact = ['phoneWide normal', 'phoneWide large'].map((k) => [k, m.handoff[k]]).filter(([, h]) => h && h.sound);
  const found = compact.filter(([, h]) => h.atRest.length > 0 || h.whileScrolling.length > 0 || h.discAtRest);
  if (found.length > 0) {
    const say = ([k, h]) => {
      const size = k.endsWith('large') ? 'Large text' : 'normal text';
      const rest = h.atRest.length > 0 ? `at rest the button covers ${h.atRest.map((e) => `"${plain(e.text)}" (line ${e.line.top} to ${e.line.bottom}px)`).join(', ')}` : 'at rest no text is under the button';
      const disc = h.discAtRest ? '; the token disc is under it at rest' : '';
      const scroll = h.scrolls ? `; the content is ${h.scrollHeight}px in a ${h.clientHeight}px window and scrolls${h.whileScrolling.length > 0 ? `, and ${h.whileScrolling.map((e) => `"${plain(e.text)}"`).join(', ')} passes under the button while scrolling` : ''}` : '; the content fits without scrolling';
      return `with ${size}, the Sound button is at ${h.sound.left} to ${h.sound.right}px across and ${h.sound.top} to ${h.sound.bottom}px down; ${rest}${disc}${scroll}`;
    };
    const ledger = windowsId ? ` Recorded in .planning/WINDOWS.md as entry ${windowsId}.` : ' Not yet recorded in .planning/WINDOWS.md.';
    q.push(`Q${no}. New finding: the handoff on a phone on its side (844 by 390) has its own Sound button at the top, 8u from the top edge, over the handoff's centered text. Measured in these shots: ${found.map(say).join('. And ')}. See ${SIZES.map((s) => `[${shotFile('handoff', 'phoneWide', s).slice(0, 2)}](${dirName}/${shotFile('handoff', 'phoneWide', s)})`).join(', ')}.${ledger} Nothing was changed. Default: accept it as it is, or say how it should move (for example: start the handoff text below the button, as on the wide cards in 1A).`);
    no += 1;
  }
  const mb = (totalBytes / 1e6).toFixed(1);
  q.push(`Q${no}. Keep these screenshots in the repository? Default: yes. The 40 files (${mb} MB) are committed with this sheet and become public when the release is pushed (plan 06-29). Nothing has been pushed yet; if you say no, they are taken out before the push.`);
  return q;
}

function wording() {
  const rows = [
    ['Button that ends a turn (both layouts), and the handoff heading', PLAY.passTo('{name}')],
    ['Start of the wide turn message after Continue ends a turn', PLAY.passPrefix('{name}').trim()],
    ['Handoff hint', PLAY.handoffHint],
    ['Recap label (handoff and wide panel)', PLAY.lastTurn],
    ['Journal row label (phone)', PLAY.journal],
    ['Standings label', PLAY.pilgrims],
    ['Trapped line in the standings', PLAY.trapped('{color}')],
    ['Chip name read by a screen reader', PLAY.chipName('{name}', '{n}', null)],
    ['Chip name read by a screen reader, trapped', PLAY.chipName('{name}', '{n}', '{color}')],
    ['Sheet close button', PLAY.closeSheet],
    ['Settings button name and sheet title', SETTINGS.title],
    ['Large text switch', `${SETTINGS.large} (${SETTINGS.on} / ${SETTINGS.off})`],
    ['Large text helper', SETTINGS.largeHelper],
    ['Sound switch and Sound button name', `${SETTINGS.sound} (${SETTINGS.on} / ${SETTINGS.off})`],
    ['Sound helper (setup only)', SETTINGS.soundHelper],
    ['Board name read by a screen reader', PLAY.boardLabel],
    ['Bonus floater over the token', PLAY.floater('{n}')],
  ];
  return [
    '| Where | Wording as shipped |',
    '|---|---|',
    ...rows.map(([a, b]) => `| ${a} | ${b.replace(/\|/g, '/')} |`),
    '',
    'Positions show as #{n} on screen. Unchanged from earlier phases: Draw Card with "Submit to Providence", Continue, and Play Again.',
  ];
}

const CANNOT_SHOW = [
  'Every screenshot was taken with reduced motion, so each shows the settled screen. Claude\'s motion, celebrations, sound and reduced-motion e2e groups check what follows; you are not asked to test it.',
  '',
  'Motion:',
  '',
  '- M1 Camera glide: the board view glides to the active pilgrim in 450 to 1100ms.',
  '- M2 Card flip: the deck narrows to an edge (175ms), then the drawn card widens from it (175ms).',
  '- M3 Token steps: the token walks space by space, 300 to 900ms in all.',
  '- M4 Token flight: on a character card the token lifts, flies straight to its space and lands, 500 to 1000ms.',
  '- M5 Shortcut ride: the token rides the dashed gold line, which brightens, 600ms.',
  '- M6 Sheet or card opens: rises 24u and fades in on a phone; fades in from 98% size on a wide screen; 240ms.',
  '- M7 Handoff appears: the color fades in and the disc grows, 300ms.',
  '- M8 Press: the deck and primary buttons shrink to 98% while pressed, 80ms.',
  '- M9 Active token pulse: a gold ring grows and fades every 1.6s while the deck waits.',
  '- M10 Switch knob: slides in 120ms.',
  '',
  'Celebrations:',
  '',
  '- C1 Shortcut: after the ride, a gold ring bursts at the destination.',
  '- C2 Right answer: a gold sheen sweeps once across the right answer and its check mark draws itself.',
  '- C3 Bonus steps: a small gold ring at each step and a "+2" (or "+1") that rises over the token and fades.',
  '- C4 Out of a trap: the trap ring bursts outward and the token hops before it walks.',
  '- C5 Into a trap: the trap ring pulses twice, gently. No shake, no red.',
  '- C6 Glorification: twelve gold rays turn behind the castle, three ring bursts, then the end block.',
  '',
  'Sound (on by default; the speaker button at the top right mutes it, and the choice is remembered on the device):',
  '',
  '- S1 Draw: a short rising tick.',
  '- S2 Step: a soft tap for each step (at most eight per move).',
  '- S3 Flight: a soft rise and fall as a character card moves a pilgrim.',
  '- S4 Question: two notes (A then E) when a question card opens.',
  '- S5 Trap: two low notes, falling, on landing in a trap.',
  '- S6 Freed: three rising notes (C, E, G) on drawing the escape color.',
  '- S7 Shortcut: five quick rising notes on a shortcut ride.',
  '- S8 Right answer: two bright notes (E then A).',
  '- S9 Pass: one soft note (G) when the handoff appears.',
  '- S10 Glorification: two soft organ chords, an "Amen" cadence.',
  '',
  'No sound plays for a wrong answer, for Pass, for switches or for dragging the board. Nothing loops.',
];

function sheet(dirName, m, games, windowsId, totalBytes, tail) {
  const date = new Date().toISOString().slice(0, 10);
  const q18 = questions(dirName, m);
  const extra = extraQuestions(dirName, m, 19, windowsId, totalBytes);
  const table = [
    '| No. | Screen | Device | Large text | Picture |',
    '|---|---|---|---|---|',
    ...SHOTS.map((s) => `| ${s.n} | ${SCREENS.find((x) => x.id === s.screen).title} | ${PRESET_NAME[s.preset]} | ${s.size === 'large' ? 'on' : 'off'} | [${s.file}](${dirName}/${s.file}) |`),
  ];
  const lines = [
    '# Phase 6 Sign-Off: the look of the game (D-24)',
    '',
    `Printed ${date} by \`node e2e/run.mjs signoff --out .planning/phases/06-phone-and-projector-play/${dirName}\` from the production build. Nothing has been pushed (D-25): the release is plan 06-29 and needs its own go-ahead.`,
    '',
    '## How to look at this',
    '',
    `Open [${dirName}/index.html](${dirName}/index.html) in a browser: it shows all 40 pictures grouped by screen, Large text off beside Large text on. Or use the links in the table below.`,
    '',
    `The phone shots are a 390 by 844 phone (iPhone 14 size, with its notch and home bar spaces). The wide shots are a 1920 by 1080 screen, the size of a projector or TV. The handoff is also shown once on a phone held on its side (844 by 390). Games: four pilgrims, deck ${games.main.code}; Quiz mode shots use deck ${games.quiz.code}.`,
    '',
    ...table,
    '',
    '## What you are approving',
    '',
    `The phone and wide layouts, the colors and type sizes, the handoff, the setup screen, the board look, and every default in Q1 to Q${q18.length + extra.length}. Motion and sound are described below because a picture cannot show them. You are not asked to play or test anything.`,
    '',
    '## How to answer',
    '',
    'Reply in chat with one of:',
    '',
    '- `approve`: the look ships as shown and every default below stands.',
    '- `edit:` followed by your changes: a question number with a new value, new wording, or a remark about a picture. Each edit is applied exactly and the pictures are taken again.',
    '',
    '## What a picture cannot show',
    '',
    ...CANNOT_SHOW,
    '',
    '## Questions',
    '',
    'Each question states the default as built. Answer only the ones you want to change.',
    '',
    ...[...q18, ...extra].flatMap((x) => [x, '']),
    '## New wording',
    '',
    ...wording(),
    '',
  ];
  return `${lines.join('\n')}\n${tail}`;
}

// The Reply section and status line of an existing sheet, kept as they are; a new sheet gets an empty Reply and the
// awaiting status.
function replyTail(path) {
  const fresh = `## Reply\n\n${AWAITING}\n`;
  if (!existsSync(path)) return fresh;
  const prev = readFileSync(path, 'utf8');
  const i = prev.search(/^## Reply[ \t]*\r?$/m);
  if (i < 0) return fresh;
  const tail = prev.slice(i);
  return /^Status: /m.test(tail) ? tail : `${tail.replace(/\s*$/, '\n\n')}${AWAITING}\n`;
}

// The WINDOWS.md ledger entry for the compact handoff finding, if one was recorded.
function windowsEntry(root) {
  const path = join(root, '.planning', 'WINDOWS.md');
  if (!existsSync(path)) return null;
  const row = readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .find((l) => /^\| \d+ \|/.test(l) && /compact handoff/i.test(l) && /Sound button/.test(l));
  return row ? Number(/^\| (\d+) \|/.exec(row)[1]) : null;
}

/* ═══════════════════ GROUP ═══════════════════ */

export default async function signoff(ctx) {
  if (!ctx.args || !ctx.args.out) throw new Error('the signoff group writes the sign-off sheet: run it with --out <dir>');
  const main = findMainGame();
  const quiz = findQuizGame();
  if (!main || !quiz) throw new Error('no seeded game was found for the sign-off');

  // Old captures from an earlier run are removed first, so the folder ends with exactly this run's files.
  for (const f of readdirSync(ctx.out)) if (/^\d\d-[a-z-]+-(phone|projector|phoneWide)-(normal|large)\.jpg$/.test(f)) unlinkSync(join(ctx.out, f));

  const tally = { files: {}, units: {}, journal: {}, handoff: {}, reveal: {} };
  for (const preset of ['phone', 'projector']) {
    for (const large of [false, true]) {
      await mainRun(ctx, main, preset, large, tally);
      await quizRun(ctx, quiz, preset, large, tally);
    }
  }
  for (const large of [false, true]) await compactRun(ctx, main, large, tally);

  const missing = SHOTS.filter((s) => !existsSync(join(ctx.out, s.file))).map((s) => s.file);
  const jpgs = readdirSync(ctx.out).filter((f) => f.endsWith('.jpg'));
  ctx.check(`all ${SHOTS.length} captures exist`, missing.length === 0, missing.join(', '));
  ctx.check(`the folder holds exactly ${SHOTS.length} JPEG files`, jpgs.length === SHOTS.length, `${jpgs.length} files`);
  const small = SHOTS.filter((s) => (tally.files[s.file] || 0) < MIN_BYTES).map((s) => s.file);
  ctx.check(`every capture is at least ${MIN_BYTES} bytes`, small.length === 0, small.join(', '));

  const dirName = basename(ctx.out);
  const total = SHOTS.reduce((n, s) => n + (existsSync(join(ctx.out, s.file)) ? statSync(join(ctx.out, s.file)).size : 0), 0);
  writeFileSync(join(ctx.out, 'index.html'), gallery(dirName));
  const sheetPath = join(dirname(ctx.out), SHEET);
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const text = sheet(dirName, tally, { main, quiz }, windowsEntry(root), total, replyTail(sheetPath));
  writeFileSync(sheetPath, text);
  const named = SHOTS.every((s) => text.includes(`${dirName}/${s.file}`));
  ctx.check('the sheet links every capture', named);
  ctx.check('the sheet has exactly one status line', text.split(/\r?\n/).filter((l) => /^Status: /.test(l)).length === 1);

  console.log(JSON.stringify({ signoff: { captures: Object.keys(tally.files).length, bytes: total, main: main.code, quiz: quiz.code, units: tally.units, journal: tally.journal, handoff: tally.handoff, reveal: tally.reveal } }));
}
