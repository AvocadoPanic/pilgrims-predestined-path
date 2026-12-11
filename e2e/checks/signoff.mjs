// Sign-off group (D-24 in Phase 6, D-18 in Phase 6.1): the screenshots the user approves before the look ships, and the
// sheet that asks the questions. It plays seeded games in the production build and captures the screens on the 390 by 844
// phone (device pixel ratio 3, safe-area insets 47 and 34) and at 1920 by 1080, with Large text off and on, plus the
// handoff once at 844 by 390 (compact density).
//
//   node e2e/run.mjs signoff --out .planning/phases/06.1-the-cinematic-road/signoff
//
// The edition comes from the folder above --out: its name up to the first hyphen is the prefix, and the sheet is
// <prefix>-SIGNOFF.md one folder up.
//   prefix 06 (Phase 6, the legacy edition): 40 files named NN-<screen>-<preset>-<normal|large>.jpg on the Classic board, as
//     the Phase 6 sheet was printed, so that sheet stays reproducible.
//   any other prefix (06.1 here, the cinematic edition): 128 files named NNN-<screen>-<preset>-<high|classic>-<normal|large>.jpg,
//     sixteen screens at both Graphics tiers. The setup, play, question, quiz, handoff, Journal, Settings and end captures are
//     taken with reduced motion (the harness default) and a settled picture; the trap, shortcut and finale frames are taken
//     with motion on at a stated moment (timing jitter between runs is expected and not judged).
// index.html (the gallery) goes into --out. An existing "Reply" section and its status line are kept as they are, so the
// sheet can be regenerated after an edit. The group fails when a capture is under 20 kB or missing, or the total is not
// the edition's.
//
// Tuning aids (the group is then partial: no total checks and no sheet or gallery are written):
//   PPP_SIGNOFF_ONLY=<text>[,<text>]   runs only the runs whose label holds a text, for example "high phone normal main"
//   PPP_SIGNOFF_SHOTS=<screen>[,...]   captures only those screens, for example "setup,deck"
//
// While the handoff is on screen it also measures what lies under the handoff's own Sound button (at rest and while
// its content scrolls); the numbers go into the Phase 6 sheet. They are recorded, not judged.
import { existsSync, readFileSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dismissHandoff, unitPx, setQuizMode } from '../lib/harness.mjs';
import { mirror, findScenario } from '../seeds.mjs';
import { encodeSeed } from '../../src/game/seedCode.js';
import { SETUP, PLAY, QUESTION_UI, SETTINGS, GRAPHICS, BOARD_LOADING, QUIZ_UI } from '../../src/content/copy.js';
import { QUESTIONS, POOL, CITES, citeLabel } from '../../src/content/questions.js';
import { tagOf } from '../../src/content/tags.js';

const PILGRIMS = 4;
const MIN_BYTES = 20000;
const AWAITING = 'Status: awaiting sign-off';
// The deck is "late" when the pilgrim whose turn it is stands at or past this space (the sky is lifted, the rain a drizzle).
const LATE_AT = 100;

// The screens of the Phase 6 edition, in sheet order, with the presets each is captured on.
const LEGACY_SCREENS = [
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
// The sixteen screens of the Phase 6.1 edition (the UI-SPEC "Verification Hooks" D-18 list).
const SCREENS_61 = [
  { id: 'setup', title: 'Setup' },
  { id: 'deck', title: 'Play, the deck at the first turn (the darkest storm)' },
  { id: 'drawn', title: 'Play, a drawn card and Pass to' },
  { id: 'late', title: 'Play, a late seeded game (lifted sky, drizzle)' },
  { id: 'trap', title: 'A trap push-in frame (motion on)' },
  { id: 'shortcut', title: 'A shortcut tracking frame (motion on)' },
  { id: 'question', title: 'A question card, first state' },
  { id: 'quiz-pick', title: 'Quiz mode, pick' },
  { id: 'quiz-reveal', title: 'Quiz mode, a Named wrong answer picked, Go deeper open (tags shown)' },
  { id: 'handoff', title: 'Handoff (a later turn, with the recap)', presets: ['phone', 'phoneWide'] },
  { id: 'journal', title: 'Journal (phone: the Journal sheet; wide: the side panel)' },
  { id: 'settings', title: 'Settings sheet (with Graphics)' },
  { id: 'finale-1', title: 'The finale, 1 second in (motion on)' },
  { id: 'finale-3', title: 'The finale, 3 seconds in (motion on)' },
  { id: 'finale-6', title: 'The finale, 6 seconds in (motion on)' },
  { id: 'end', title: 'End block' },
];
const FINALE_AT = [
  ['finale-1', 1000],
  ['finale-3', 3000],
  ['finale-6', 6000],
];
const SIZES = ['normal', 'large'];
const TIER_NAME = { high: 'High (the 3D road)', classic: 'Classic (the flat map)' };
const PRESET_NAME = { phone: 'phone 390 by 844', projector: 'wide 1920 by 1080', phoneWide: 'phone on its side 844 by 390 (compact)' };

// The edition this run prints (set once by the group from --out).
let ED = null;

function edition(outDir) {
  const prefix = basename(dirname(outDir)).split('-')[0];
  const legacy = prefix === '06';
  const screens = legacy ? LEGACY_SCREENS : SCREENS_61;
  const tiers = legacy ? [null] : ['high', 'classic'];
  const pad = legacy ? 2 : 3;
  const list = [];
  for (const s of screens) for (const preset of s.presets || ['phone', 'projector']) for (const tier of tiers) for (const size of SIZES) list.push({ screen: s.id, preset, tier, size });
  const shots = list.map((s, i) => ({ ...s, n: i + 1, file: `${String(i + 1).padStart(pad, '0')}-${s.screen}-${s.preset}${s.tier ? `-${s.tier}` : ''}-${s.size}.jpg` }));
  const pattern = legacy ? /^\d\d-[a-z-]+-(phone|projector|phoneWide)-(normal|large)\.jpg$/ : /^\d{3}-[a-z0-9-]+-(phone|projector|phoneWide)-(high|classic)-(normal|large)\.jpg$/;
  return {
    legacy,
    prefix,
    sheet: `${prefix}-SIGNOFF.md`,
    screens,
    tiers,
    shots,
    pattern,
    shotFile: (screen, preset, tier, size) => shots.find((s) => s.screen === screen && s.preset === preset && (s.tier || null) === (tier || null) && s.size === size).file,
  };
}

const ONLY_RUNS = process.env.PPP_SIGNOFF_ONLY ? process.env.PPP_SIGNOFF_ONLY.split(',').map((s) => s.trim()).filter(Boolean) : null;
const ONLY_SHOTS = process.env.PPP_SIGNOFF_SHOTS ? process.env.PPP_SIGNOFF_SHOTS.split(',').map((s) => s.trim()).filter(Boolean) : null;
const PARTIAL = ONLY_RUNS !== null || ONLY_SHOTS !== null;
const wanted = (screen) => ONLY_SHOTS === null || ONLY_SHOTS.includes(screen);
const runWanted = (label) => ONLY_RUNS === null || ONLY_RUNS.some((t) => label.includes(t));

// One variant of a run: the device, the Graphics tier (null in the Phase 6 edition, which is the Classic board) and the text size.
function variant(preset, tier, large) {
  const size = large ? 'large' : 'normal';
  return { preset, tier, large, size, graphics: tier || 'classic', label: `${tier ? `${tier} ` : ''}${preset} ${size}`, key: `${tier || 'classic'}-${preset}` };
}

/* ═══════════════════ SEEDED GAMES ═══════════════════ */

const stuckAny = (s) => Object.values(s.stuck || {}).some(Boolean);
const NAMED_TAGS = ['heresy', 'error'];

// The options of the card a question state is on.
const optionsOf = (q) => {
  const rec = q.kind === 'pool' ? POOL[q.pid] : QUESTIONS[q.at];
  return rec && rec.quiz && Array.isArray(rec.quiz.options) ? rec.quiz.options : [];
};
// A card whose reveal shows a Named heresy or Named error row and an Another tradition row (the D-18 quiz reveal).
const showsNamedAndTradition = (q) => {
  const tags = optionsOf(q).map(tagOf);
  return tags.some((t) => NAMED_TAGS.includes(t)) && tags.includes('tradition');
};

// A four-pilgrim game (Quiz mode off) that passes a question card and a plain landing, has a turn start with some
// pilgrim trapped after at least six turns (the journal moment), and ends: the one with the fewest taps in seeds 1 to
// 3000. The journal moment is that turn start. With late, the game must also have a turn start where the pilgrim whose turn
// it is stands at or past LATE_AT (the late moment).
function findMainGame(late) {
  let best = null;
  for (let seed = 1; seed <= 3000; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: PILGRIMS });
    let steps = 0;
    let ends = 0;
    let question = false;
    let plain = false;
    let journal = false;
    let lateSeen = false;
    let ok = true;
    while (m.state.phase === 'play') {
      if (++steps > 600) {
        ok = false;
        break;
      }
      const s = m.state;
      if (s.ts === 'draw' && ends >= 6 && stuckAny(s)) journal = true;
      if (s.ts === 'draw' && s.players[s.cur].position >= LATE_AT) lateSeen = true;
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
    if (!ok || !question || !plain || !journal || (late && !lateSeen)) continue;
    if (best === null || steps < best.steps) best = { code, numP: PILGRIMS, quiz: false, steps };
  }
  return best;
}

// The characters a reader sees in a list of segments: plain text, a quotation with its citation, a citation label.
function segmentChars(list) {
  if (!Array.isArray(list)) return 0;
  return list.reduce((n, seg) => {
    if (typeof seg === 'string') return n + seg.length;
    const id = seg.quote !== undefined ? seg.quote : seg.cite;
    const rec = CITES[id];
    if (!rec) return n;
    const label = citeLabel(id) || '';
    return n + (seg.quote !== undefined && rec.quote ? rec.quote.length + 2 : 0) + (label ? label.length + 2 : 0);
  }, 0);
}
// How much the Named and tradition rows of a card put on the screen at a reveal: their text, notes, names and citation labels.
function revealWeight(q) {
  const options = optionsOf(q);
  return options.reduce((n, o) => (['heresy', 'error', 'tradition'].includes(tagOf(o)) ? n + o.text.length + segmentChars(o.note) + (o.name || '').length + (o.cite ? (citeLabel(o.cite) || '').length : 0) : n), 0);
}

// A four-pilgrim game in Quiz mode whose first quiz card comes in the fewest draws. With tagged, the card must show a Named
// heresy or Named error row and an Another tradition row in its reveal, and it is the one of those cards whose two rows are
// the shortest (so a phone can show both in one picture), reached within 30 draws where a seed allows.
function findQuizGame(tagged) {
  let best = null;
  const found = [];
  for (let seed = 1; seed <= 3000; seed++) {
    const code = encodeSeed(seed);
    const m = mirror({ code, numP: PILGRIMS, quiz: true });
    let draws = 0;
    for (let k = 0; k < (tagged ? 160 : 400) && m.state.phase === 'play'; k++) {
      const s = m.state;
      if (s.ts === 'draw') {
        m.draw();
        draws += 1;
        const q = m.state.question;
        if (m.state.ts === 'question' && q.quiz === true && q.result === null && q.again === false && Array.isArray(q.order)) {
          if (tagged) {
            if (showsNamedAndTradition(q)) found.push({ code, draws, weight: revealWeight(q) });
          } else {
            if (best === null || draws < best.draws) best = { code, numP: PILGRIMS, quiz: true, draws };
            break;
          }
        }
      } else if (s.ts === 'question') m.cont();
      else m.pass();
    }
    if (!tagged && best && best.draws === 1) break;
  }
  if (!tagged) return best;
  const near = found.filter((f) => f.draws <= 30);
  const pool = near.length > 0 ? near : found;
  pool.sort((a, b) => a.weight - b.weight || a.draws - b.draws);
  return pool.length > 0 ? { code: pool[0].code, numP: PILGRIMS, quiz: true, draws: pool[0].draws, weight: pool[0].weight } : null;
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

// Waits (at most ms) until the 3D board, when the page has one, shows a settled picture: the canvas faded in, the frame meter
// reporting, no directed shot, the camera on the active space and the sky steady for 400 ms. A page without a 3D board (setup,
// the Classic board) is settled at once. Returns false on a timeout.
async function worldSettled(page, ms = 15000) {
  const end = Date.now() + ms;
  let prev = null;
  let since = 0;
  while (Date.now() < end) {
    const s = await page.evaluate(() => {
      const w = document.querySelector('[data-camera-target]');
      const canvas = w ? w.querySelector(':scope > canvas') : null;
      if (!w || !canvas) return { board: false };
      return {
        board: true,
        ready: parseFloat(getComputedStyle(canvas).opacity) >= 0.99 && w.hasAttribute('data-frame-ms') && w.getAttribute('data-shot') === 'none' && w.getAttribute('data-view-focus') === w.getAttribute('data-camera-target'),
        daylight: w.getAttribute('data-daylight'),
      };
    });
    if (!s.board) return true;
    if (s.ready && s.daylight === prev) {
      if (since === 0) since = Date.now();
      if (Date.now() - since >= 400) return true;
    } else {
      since = 0;
    }
    prev = s.daylight;
    await page.waitForTimeout(100);
  }
  return false;
}

// Turns motion on and waits two frames, so the motion store has heard the change before the next tap.
async function setMotion(page, on) {
  await page.emulateMedia({ reducedMotion: on ? 'no-preference' : 'reduce' });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

// The median of the screenshot times so far on this device and tier (ms), or a guess before there is one: a moment frame
// starts its capture half that early so the picture lands on the stated moment.
function latency(tally, V) {
  const list = (tally.lat[V.key] || []).slice().sort((a, b) => a - b);
  return list.length > 0 ? list[Math.floor(list.length / 2)] : 400;
}

// Writes one JPEG now and checks it.
async function capture(ctx, page, tally, screen, V) {
  const file = ED.shotFile(screen, V.preset, V.tier, V.size);
  const path = join(ctx.out, file);
  const t0 = Date.now();
  await page.screenshot({ path, type: 'jpeg', quality: 85 });
  const took = Date.now() - t0;
  (tally.lat[V.key] ||= []).push(took);
  const bytes = existsSync(path) ? statSync(path).size : 0;
  tally.files[file] = bytes;
  ctx.check(`${file}: written and at least ${MIN_BYTES} bytes`, bytes >= MIN_BYTES, `${bytes} bytes`);
  return took;
}

// A settled screen: the fonts ready, no finite animation running, and (at High) the 3D picture steady.
async function shoot(ctx, page, tally, screen, V) {
  if (!wanted(screen)) return;
  await page.waitForTimeout(150);
  await quiet(page);
  if (V.tier === 'high') ctx.check(`${V.label} ${screen}: the 3D picture was settled before the capture`, await worldSettled(page));
  await capture(ctx, page, tally, screen, V);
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
  await setQuizMode(page, game.quiz === true);
  if (large) await page.getByRole('switch', { name: /large text/i }).click();
  await page.waitForSelector(`[data-screen="setup"][data-large-text="${large ? 'on' : 'off'}"]`, { timeout: 5000 });
}

// Start: waits for the draw button and for the board (a lazy chunk on the 3D tiers, so the wait can be long), checks the
// tier the page really draws, then dismisses the first handoff.
async function start(ctx, page, V, handoffs) {
  await page.getByRole('button', { name: SETUP.start }).click();
  await page.waitForSelector('#draw-card', { state: 'attached' });
  await page.waitForSelector('[data-camera-target]', { state: 'attached', timeout: 20000 }).catch(() => {});
  const tier = await page.evaluate(() => document.querySelector('[data-screen]')?.getAttribute('data-tier') ?? null);
  ctx.check(`${V.label}: the page draws the ${V.graphics} tier`, tier === V.graphics, `data-tier ${tier}`);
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

// The main game on one device, tier and text size: setup, the deck, a drawn card with Pass to and the Settings sheet, a
// question card, the handoff of a later turn (phone), the journal moment, the late moment (Phase 6.1) and the end screen.
async function mainRun(ctx, game, V, tally) {
  const { preset, large } = V;
  const label = V.label;
  const handoffs = preset === 'phone';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: V.graphics });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await setUp(page, game, large);
    await shoot(ctx, page, tally, 'setup', V);
    await start(ctx, page, V, handoffs);
    const t = await unitPx(page, 't');
    const u = await unitPx(page, 'u');
    tally.units[label] = { u: Math.round(u * 10000) / 10000, t: Math.round(t * 10000) / 10000, body: Math.round(18 * t * 10) / 10 };
    ctx.check(`${label}: the text unit is ${large ? '4/3 of' : 'equal to'} the layout unit`, Math.abs(t / u - (large ? 4 / 3 : 1)) < 0.01, `t ${t}px, u ${u}px`);
    await shoot(ctx, page, tally, 'deck', V);

    const done = { drawn: false, question: false, handoff: !handoffs, journal: false, late: ED.legacy };
    let ends = 0;
    for (let n = 0; mm.state.phase === 'play'; n++) {
      if (n > 600) throw new Error(`${label}: the main game did not end`);
      const s = mm.state;
      if (!done.drawn && s.ts === 'next') {
        ctx.check(`${label} drawn: the drawn card shows and the deck is gone`, (await page.locator('[data-drawn]').count()) > 0 && (await page.locator('#draw-card').count()) === 0);
        await shoot(ctx, page, tally, 'drawn', V);
        await openSheet(page, 'settings', '#settings-button');
        await shoot(ctx, page, tally, 'settings', V);
        await closeSheet(page, 'settings');
        done.drawn = true;
      }
      if (!done.question && s.ts === 'question') {
        const state = await page.locator('dialog[data-shell][open]').first().getAttribute('data-card-state');
        ctx.check(`${label} question: the card is in its first state`, state === 'first', state);
        await shoot(ctx, page, tally, 'question', V);
        done.question = true;
      }
      if (!done.late && s.ts === 'draw' && s.players[s.cur].position >= LATE_AT) {
        const daylight = await page.evaluate(() => document.querySelector('[data-camera-target]')?.getAttribute('data-daylight') ?? null);
        tally.late[label] = { position: s.players[s.cur].position, daylight };
        await shoot(ctx, page, tally, 'late', V);
        done.late = true;
      }
      if (!done.journal && s.ts === 'draw' && ends >= 6 && stuckAny(s)) {
        if (handoffs) {
          await openSheet(page, 'journal', '#journal-row');
          await shoot(ctx, page, tally, 'journal', V);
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
          await shoot(ctx, page, tally, 'journal', V);
        }
        done.journal = true;
      }
      const onHandoff = !done.handoff
        ? async () => {
            await page.waitForSelector('dialog[data-handoff][open] [data-recap]', { timeout: 5000 });
            await quiet(page);
            tally.handoff[label] = await page.evaluate(measureHandoff);
            await shoot(ctx, page, tally, 'handoff', V);
            done.handoff = true;
          }
        : null;
      if (await tap(page, mm, { handoffs, onHandoff })) ends += 1;
      // A partial run (a tuning aid) stops once every screen it was asked for, that this run can reach, is on disk.
      if (ONLY_SHOTS !== null) {
        const here = { setup: true, deck: true, drawn: done.drawn, settings: done.drawn, question: done.question, handoff: done.handoff && handoffs, journal: done.journal, late: done.late && !ED.legacy };
        const reachable = ONLY_SHOTS.filter((x) => x in here);
        if (reachable.length > 0 && reachable.every((x) => here[x])) return;
      }
    }
    if (ONLY_SHOTS !== null && !wanted('end')) return;
    await page.waitForSelector('[data-end-wait]', { state: 'detached', timeout: 5000 });
    await shoot(ctx, page, tally, 'end', V);
    ctx.check(`${label}: every screen of the main game was captured`, Object.values(done).every(Boolean), JSON.stringify(done));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Quiz mode: the first quiz card in its pick state, then answered with Go deeper open (right in Phase 6; a Named wrong option
// in Phase 6.1, on a card whose reveal shows a Named heresy or Named error row and an Another tradition row).
async function quizRun(ctx, game, V, tally) {
  const { preset, large } = V;
  const label = `${V.label} quiz`;
  const handoffs = preset === 'phone';
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: V.graphics });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await setUp(page, game, large);
    await start(ctx, page, V, handoffs);
    for (let n = 0; ; n++) {
      if (n > 400 || mm.state.phase !== 'play') throw new Error(`${label}: no quiz card was reached`);
      const q = mm.state.question;
      if (mm.state.ts === 'question' && q.quiz === true && q.result === null) break;
      await tap(page, mm, { handoffs });
    }
    await page.waitForSelector('dialog[data-shell][data-card-state="pick"]', { timeout: 5000 });
    await shoot(ctx, page, tally, 'quiz-pick', V);
    // The Phase 6 picture answers right. The Phase 6.1 picture picks the Named wrong option, so the picked row (neutral, never
    // red) and the Named heresy or Named error chip both show.
    const q = mm.state.question;
    const wrongPick = ED.legacy ? -1 : q.order.findIndex((src) => src !== 0 && NAMED_TAGS.includes(tagOf(optionsOf(q)[src])));
    if (!ED.legacy) ctx.check(`${label}: a Named wrong option is on the card`, wrongPick >= 0, JSON.stringify(q.order));
    const pick = wrongPick >= 0 ? wrongPick : mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(pick).click();
    mm.answer(pick);
    await page.waitForSelector(`dialog[data-shell][data-quiz-result="${wrongPick >= 0 ? 'wrong' : 'correct'}"]`, { timeout: 5000 });
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.waitForSelector('dialog[data-shell][data-card-state="deeper"]', { timeout: 5000 });
    // Opening Go deeper leaves the card body wherever focus put it. The Phase 6 picture starts the body at the right answer. The
    // Phase 6.1 picture scrolls so the later of the Named heresy or Named error row and the Another tradition row ends at the
    // bottom of the card body: the tag chip of each row sits under its text, so both chips show (the right answer is the
    // third row, just below).
    tally.reveal[label] = await page.evaluate((tagged) => {
      const dialog = document.querySelector('dialog[data-shell][open]');
      const rows = tagged ? [...dialog.querySelectorAll('li[data-tag]')] : [];
      const want = rows.filter((li) => ['heresy', 'error', 'tradition'].includes(li.getAttribute('data-tag')));
      const block = want.length > 0 ? want[want.length - 1] : dialog.querySelector('[data-correct="true"]');
      if (!block) return null;
      let sc = block.parentElement;
      while (sc && !(sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      if (!sc) return { scrolls: false };
      const inView = (li) => {
        const chip = li.querySelector('[data-tag-chip]');
        const r = chip ? chip.getBoundingClientRect() : null;
        const box = sc.getBoundingClientRect();
        return r !== null && r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
      };
      if (tagged) {
        // First try the earlier of the two rows at the top of the card body; when its partner's chip is out of view, the later
        // row at the bottom.
        sc.scrollTop += want[0].getBoundingClientRect().top - sc.getBoundingClientRect().top - 8;
        if (!want.every(inView)) {
          const topPlace = sc.scrollTop;
          sc.scrollTop += block.getBoundingClientRect().bottom - (sc.getBoundingClientRect().bottom - 8);
          // Neither place shows both (a tall row on a small screen): the Named row, which is the one the picture is for, stays.
          if (!want.every(inView)) sc.scrollTop = topPlace;
        }
      } else sc.scrollTop += block.getBoundingClientRect().top - sc.getBoundingClientRect().top - 8;
      const out = { scrolls: true, scrollTop: Math.round(sc.scrollTop), scrollHeight: sc.scrollHeight, clientHeight: sc.clientHeight };
      if (tagged) out.rows = rows.map((li) => ({ tag: li.getAttribute('data-tag'), chipInView: inView(li) }));
      return out;
    }, !ED.legacy);
    if (!ED.legacy) {
      const rows = (tally.reveal[label] && tally.reveal[label].rows) || [];
      const tags = rows.map((x) => x.tag);
      tally.reveal[label] = { ...(tally.reveal[label] || {}), tags };
      ctx.check(`${label}: the reveal shows a Named heresy or Named error row and an Another tradition row`, tags.some((x) => NAMED_TAGS.includes(x)) && tags.includes('tradition'), JSON.stringify(tags));
      const shown = (want) => rows.some((x) => want(x.tag) && x.chipInView);
      // On the phone with Large text the two rows are taller than the card body, so that one picture shows the Named row only.
      const both = !(preset === 'phone' && large);
      ctx.check(`${label}: the tag chip of the Named row${both ? ' and of the Another tradition row are' : ' is'} in view in the picture`, shown((t) => NAMED_TAGS.includes(t)) && (!both || shown((t) => t === 'tradition')), JSON.stringify(rows));
    }
    await shoot(ctx, page, tally, 'quiz-reveal', V);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Compact density (844 by 390): the handoff of the first later turn, captured and measured.
async function compactRun(ctx, game, V, tally) {
  const label = V.label;
  const { page, context, errors } = await ctx.openPage(ctx, V.preset, { seed: game.code, graphics: V.graphics });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await setUp(page, game, V.large);
    await start(ctx, page, V, true);
    let shot = false;
    for (let n = 0; !shot; n++) {
      if (n > 60 || mm.state.phase !== 'play') throw new Error(`${label}: no later handoff was reached`);
      await tap(page, mm, {
        handoffs: true,
        onHandoff: async () => {
          await page.waitForSelector('dialog[data-handoff][open] [data-recap]', { timeout: 5000 });
          await quiet(page);
          tally.handoff[label] = await page.evaluate(measureHandoff);
          await shoot(ctx, page, tally, 'handoff', V);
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

// Installed in the page before a motion frame: records when the moment starts (start) and, for the trap, when a question card
// first stands open (card). mode is what marks the moment: 'trap' or 'shortcut' (the 3D wrapper's data-shot), 'pulse' (the
// Classic trap ring) or 'ride' (the Classic dashed shortcut line at full opacity).
const WATCH_MOMENT = (mode) => {
  const rec = { start: null, card: null, stop: false };
  window.__moment = rec;
  const hit = () => {
    if (mode === 'trap' || mode === 'shortcut') return document.querySelector('[data-camera-target]')?.getAttribute('data-shot') === mode;
    if (mode === 'pulse') return document.querySelector('[data-effect="pulse"]') !== null;
    return document.querySelector('[data-shortcut-line][opacity="1"]') !== null;
  };
  const look = () => {
    const now = performance.now();
    if (rec.start === null && hit()) rec.start = now;
    if (rec.start !== null && rec.card === null && document.querySelector('dialog[data-shell][open]')) rec.card = now;
  };
  new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-shot', 'opacity', 'open'] });
  const tick = () => {
    look();
    if (!rec.stop) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// The moment each directed frame is taken at, in ms from the start of its shot or effect, and what marks it. High: the trap
// push-in is deepest at 0.6 of its 1400 ms, the shortcut is mid-ride at 600 of 1200. Classic: the trap ring is part way out,
// the dashed line is mid-ride.
const MOMENT = {
  trap: { high: { mode: 'trap', at: 840 }, classic: { mode: 'pulse', at: 250 } },
  shortcut: { high: { mode: 'shortcut', at: 600 }, classic: { mode: 'ride', at: 250 } },
};

// A trap or shortcut frame: the scenario is replayed with reduced motion to the move before, motion is turned on, the move is
// made and the picture is taken at the stated moment. A trap space is a question space, so the question card opens at the
// start of the push-in and the picture shows the card over the push-in, as in play.
async function momentRun(ctx, game, kind, V, tally) {
  const label = `${V.label} ${kind}`;
  const handoffs = V.preset === 'phone';
  const { page, context, errors } = await ctx.openPage(ctx, V.preset, { seed: game.code, graphics: V.graphics });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz === true });
    await setUp(page, game, V.large);
    await start(ctx, page, V, handoffs);
    const steps = kind === 'trap' ? game.steps.slice(0, -1) : game.steps;
    for (let i = 0; i < steps.length; i++) await tap(page, mm, { handoffs });
    ctx.check(`${label}: the game is ready for the ${kind} move`, kind === 'trap' ? mm.state.ts === 'draw' : mm.state.ts === 'question', `ts ${mm.state.ts}`);
    await quiet(page);
    ctx.check(`${label}: the 3D picture was settled before the move`, await worldSettled(page));
    await setMotion(page, true);
    const m = MOMENT[kind][V.tier];
    await page.evaluate(WATCH_MOMENT, m.mode);
    if (kind === 'trap') {
      await page.locator('#draw-card').click();
      mm.draw();
    } else {
      await page.locator('dialog[data-shell][open]').getByRole('button', { name: QUESTION_UI.continue }).click();
      mm.cont();
    }
    const lat = latency(tally, V);
    const want = Math.max(0, m.at - lat / 2);
    await page.waitForFunction(({ ms, useCard }) => {
      const r = window.__moment;
      return r.start !== null && (performance.now() - r.start >= ms || (useCard && r.card !== null));
    }, { ms: want, useCard: false }, { timeout: 20000, polling: 'raf' });
    const took = await capture(ctx, page, tally, kind, V);
    const after = await page.evaluate(() => {
      const r = window.__moment;
      r.stop = true;
      const now = performance.now();
      return { sinceStart: Math.round(now - r.start), cardAt: r.card === null ? null : Math.round(r.card - r.start), shot: document.querySelector('[data-camera-target]')?.getAttribute('data-shot') ?? null, card: document.querySelector('dialog[data-shell][open]') !== null };
    });
    // The picture was taken somewhere between the end of the wait and the end of the capture; its middle is the best guess.
    const at = Math.max(0, after.sinceStart - Math.round(took / 2));
    (tally.moments[kind] ||= []).push({ label, tier: V.tier, preset: V.preset, at, took, cardAt: after.cardAt });
    // The shot has ended by the time the capture call returns on a slow page, so the picture's own moment (the middle of the
    // capture) is what is judged: it must fall inside the shot.
    const length = { trap: 1400, shortcut: 1200 }[kind];
    ctx.check(`${label}: the frame was taken while the move played (${at} ms in, ${took} ms to capture)`, V.tier === 'high' ? at <= length : after.sinceStart < 3000, JSON.stringify(after));
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Installed in the page before the winning draw: records (in window.__arrival.at) when the finale starts. At High that is
// the wrapper saying data-finale playing; at Classic it is the first rays element (the Phase 6 Glorification effect).
const WATCH_ARRIVAL = (tier) => {
  const rec = { at: null, stop: false };
  window.__arrival = rec;
  const look = () => {
    if (rec.at !== null) return;
    const hit = tier === 'classic' ? document.querySelector('[data-effect="rays"]') !== null : document.querySelector('[data-camera-target]')?.getAttribute('data-finale') === 'playing';
    if (hit) rec.at = performance.now();
  };
  new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-finale'] });
  const tick = () => {
    look();
    if (!rec.stop && rec.at === null) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// The finale at 1, 3 and 6 seconds after it starts: the short seeded game is replayed with reduced motion to the move before
// the win, motion is turned on and the winning draw is tapped.
async function finaleRun(ctx, game, V, tally) {
  const label = `${V.label} finale`;
  const handoffs = V.preset === 'phone';
  const { page, context, errors } = await ctx.openPage(ctx, V.preset, { seed: game.code, graphics: V.graphics });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: false });
    await setUp(page, game, V.large);
    await start(ctx, page, V, handoffs);
    for (let i = 0; i < game.steps.length - 1; i++) await tap(page, mm, { handoffs });
    await quiet(page);
    ctx.check(`${label}: the 3D picture was settled before the winning draw`, await worldSettled(page));
    await setMotion(page, true);
    await page.evaluate(WATCH_ARRIVAL, V.tier);
    await page.locator('#draw-card').click();
    mm.draw();
    ctx.check(`${label}: the winning draw ended the game`, mm.state.phase === 'end', mm.state.phase);
    for (const [screen, at] of FINALE_AT) {
      if (!wanted(screen)) continue;
      const lat = latency(tally, V);
      await page.waitForFunction(({ ms }) => window.__arrival.at !== null && performance.now() - window.__arrival.at >= ms, { ms: Math.max(0, at - lat / 2) }, { timeout: 30000, polling: 'raf' });
      const took = await capture(ctx, page, tally, screen, V);
      const end = await page.evaluate(() => Math.round(performance.now() - window.__arrival.at));
      (tally.moments[screen] ||= []).push({ label, tier: V.tier, preset: V.preset, at: Math.max(0, end - Math.round(took / 2)), took });
    }
    await page.evaluate(() => {
      window.__arrival.stop = true;
    });
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

/* ═══════════════════ GALLERY AND SHEET (shared) ═══════════════════ */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Text measured from the page goes into the sheet: straight quotes and hyphens only.
const plain = (s) => String(s).replace(/[\u2014\u2013]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
const mdLink = (dirName, f) => `[${f.split('-')[0]}](${dirName}/${f})`;

// The Phase 6 gallery, as printed for that sheet.
function legacyGallery(dirName) {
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
    `<p>40 screenshots of the production build, grouped by screen. Each pair is Large text off, then on. Click a picture to open it at full size. The questions are in ${esc(ED.sheet)}, one folder up from ${esc(dirName)}/.</p>`,
  ];
  const body = [];
  for (const s of ED.screens) {
    body.push(`<h2>${esc(s.title)}</h2>`);
    for (const preset of s.presets || ['phone', 'projector']) {
      const cls = preset === 'phone' ? 'phone' : 'wide';
      body.push(`<p>${esc(PRESET_NAME[preset])}</p>`);
      body.push(`<div class="row ${cls}">`);
      for (const size of SIZES) {
        const f = ED.shotFile(s.id, preset, null, size);
        body.push(`<figure><a href="${esc(f)}"><img src="${esc(f)}" alt="${esc(`${s.title}, ${PRESET_NAME[preset]}, Large text ${size === 'large' ? 'on' : 'off'}`)}"></a><figcaption>${esc(f)}</figcaption></figure>`);
      }
      body.push('</div>');
    }
  }
  return [...head, ...body, '</body>', '</html>', ''].join('\n');
}

// The Phase 6.1 gallery: for each screen, each device, a row per Graphics tier with Large text off then on.
function gallery(dirName) {
  const head = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<title>Phase 6.1 sign-off: the cinematic road</title>',
    '<style>',
    'body{background:#0a0608;color:#f0e6d3;font-family:Georgia,serif;margin:24px;}',
    'h1{font-size:28px;}h2{font-size:22px;margin-top:40px;border-top:1px solid #4a3a2a;padding-top:16px;}',
    '.row{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin-bottom:16px;}',
    'figure{margin:0;}figcaption{font-size:14px;color:#c4b49a;margin-top:4px;}',
    'img{display:block;border:1px solid #4a3a2a;}',
    '.phone img{width:300px;}.wide img{width:900px;}',
    'a{color:#d9b46a;}',
    '</style>',
    '</head>',
    '<body>',
    '<h1>Phase 6.1 sign-off: the cinematic road</h1>',
    `<p>${ED.shots.length} screenshots of the production build, grouped by screen. For each device there is a row for High (the 3D road) and a row for Classic (the flat map); each row is Large text off, then on. Click a picture to open it at full size. The questions are in ${esc(ED.sheet)}, one folder up from ${esc(dirName)}/.</p>`,
  ];
  const body = [];
  for (const s of ED.screens) {
    body.push(`<h2>${esc(s.title)}</h2>`);
    for (const preset of s.presets || ['phone', 'projector']) {
      const cls = preset === 'phone' ? 'phone' : 'wide';
      body.push(`<p>${esc(PRESET_NAME[preset])}</p>`);
      for (const tier of ED.tiers) {
        body.push(`<p>${esc(TIER_NAME[tier])}</p>`);
        body.push(`<div class="row ${cls}">`);
        for (const size of SIZES) {
          const f = ED.shotFile(s.id, preset, tier, size);
          body.push(`<figure><a href="${esc(f)}"><img src="${esc(f)}" alt="${esc(`${s.title}, ${PRESET_NAME[preset]}, ${TIER_NAME[tier]}, Large text ${size === 'large' ? 'on' : 'off'}`)}"></a><figcaption>${esc(f)}</figcaption></figure>`);
        }
        body.push('</div>');
      }
    }
  }
  return [...head, ...body, '</body>', '</html>', ''].join('\n');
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

/* ═══════════════════ THE PHASE 6 SHEET (legacy edition) ═══════════════════ */

// The default as built for each item of the Phase 6 UI-SPEC "Defaults to review", plus the measured numbers.
function legacyQuestions(dirName, m) {
  const see = (...pairs) =>
    pairs
      .flatMap(([screen, preset]) => SIZES.map((size) => ED.shotFile(screen, preset, null, size)))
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
  const prefixShots = SIZES.filter((size) => m.journal[`projector ${size}`] && m.journal[`projector ${size}`].prefix).map((size) => ED.shotFile('journal', 'projector', null, size));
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
function legacyExtraQuestions(dirName, m, firstNo, windowsId, totalBytes) {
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
    q.push(`Q${no}. New finding: the handoff on a phone on its side (844 by 390) has its own Sound button at the top, 8u from the top edge, over the handoff's centered text. Measured in these shots: ${found.map(say).join('. And ')}. See ${SIZES.map((s) => `[${ED.shotFile('handoff', 'phoneWide', null, s).slice(0, 2)}](${dirName}/${ED.shotFile('handoff', 'phoneWide', null, s)})`).join(', ')}.${ledger} Nothing was changed. Default: accept it as it is, or say how it should move (for example: start the handoff text below the button, as on the wide cards in 1A).`);
    no += 1;
  }
  const mb = (totalBytes / 1e6).toFixed(1);
  q.push(`Q${no}. Keep these screenshots in the repository? Default: yes. The 40 files (${mb} MB) are committed with this sheet and become public when the release is pushed (plan 06-29). Nothing has been pushed yet; if you say no, they are taken out before the push.`);
  return q;
}

function legacyWording() {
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

const LEGACY_CANNOT_SHOW = [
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

function legacySheet(dirName, m, games, windowsId, totalBytes, tail) {
  const date = new Date().toISOString().slice(0, 10);
  const q18 = legacyQuestions(dirName, m);
  const extra = legacyExtraQuestions(dirName, m, 19, windowsId, totalBytes);
  const table = [
    '| No. | Screen | Device | Large text | Picture |',
    '|---|---|---|---|---|',
    ...ED.shots.map((s) => `| ${s.n} | ${ED.screens.find((x) => x.id === s.screen).title} | ${PRESET_NAME[s.preset]} | ${s.size === 'large' ? 'on' : 'off'} | [${s.file}](${dirName}/${s.file}) |`),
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
    ...LEGACY_CANNOT_SHOW,
    '',
    '## Questions',
    '',
    'Each question states the default as built. Answer only the ones you want to change.',
    '',
    ...[...q18, ...extra].flatMap((x) => [x, '']),
    '## New wording',
    '',
    ...legacyWording(),
    '',
  ];
  return `${lines.join('\n')}\n${tail}`;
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

/* ═══════════════════ THE PHASE 6.1 SHEET ═══════════════════ */

// What the build measured for the frame-rate gate (the e2e group fps, hardware renderer), from 06.1-21-SUMMARY.md.
const FRAME_RATES = [
  'High at 1280 by 720: median 59.9 frames a second, slowest tenth 59.5.',
  'High at 1920 by 1080: median 59.9, slowest tenth 30.0 (large screens are drawn at 85 percent, see the taste calls).',
  'Low at 390 by 844 (pixel ratio 2): median 60.2, slowest tenth 59.9.',
  'Measured on an Intel HD Graphics 4600 (ANGLE, Direct3D 11), an old integrated GPU; a newer phone or laptop should do better. The gate is a median of 30 and a slowest tenth of 24.',
];

const MOTION_NOTES = [
  'Every picture except the trap, shortcut and finale frames was taken with reduced motion, so it shows a settled screen. Claude\'s cinematic, camera, look, sound, motion, reduced-motion, celebrations and fps e2e groups check what follows; you are not asked to test it.',
  '',
  '- The walk, the flight and the ride: the pilgrim walks stone by stone with a small bob, flies on a high arc on a character card and rides a gold ribbon on a shortcut. A picture is one instant.',
  '- The directed shots: a skippable 2 second opening shot on turn one (from behind the start toward the city), the shortcut side shot (1.2 s), the flight shot (up to 1.2 s) and the trap push-in (1.4 s). Any tap skips a shot; reduced motion has none. The trap and shortcut pictures are single frames of them.',
  '- The storm and its flash limit: rain, drifting mist and lightning that stops once the leader passes space 88; at most 2 flashes in any second, and no flash at all under reduced motion. No picture here shows a flash.',
  '- The finale timeline: about 7 seconds. The rain ends in the first second, letterbox bars slide in, the light rises from 1 to 4 s while the camera lifts toward the city, and the end block fades in at 6.0 s. The three finale pictures are frames at about 1, 3 and 6 seconds. Classic keeps its Phase 6 finale (gold rays and three rings), which is over within about 3 seconds.',
  '- The rain bed and thunder: a soft rain sound that follows the sky (full in the dark, a third when it lifts, none at the win) and a low thunder after each bolt. On by default with the speaker button to mute; nothing plays before the first tap. Under reduced motion the rain keeps playing and thunder is silent.',
];

// The judgment calls of each 06.1 SUMMARY ("Taste calls for the D-18 sign-off"), one line each, by plan.
const TASTE = [
  ['07 (question card and sheets)', [
    'The space name on the card is Cinzel at 24 text units with no uppercase, so the card header is visibly larger and a long name wraps.',
    'The quip is muted italic under the question, in the card and in the right row of a reveal.',
    'The Journal and Settings sheet titles are Cinzel in gold, not an uppercase label.',
    'Quiz option text stays at weight 400 (as in Phase 6); the UI-SPEC role map lists it at 700. Say if you want 700.',
    'Reveal rows take the same 12 unit corners and letter chip as the pick rows; their border colors are unchanged so the answer colors keep their meaning.',
    'On a phone an option row can stay gold after a tap; the card moves to the reveal at once, so it never lingers.',
  ]],
  ['09 (setup and the Graphics control)', [
    'Wide setup is a little tighter (8 unit gaps and margins, a narrower reading column) so the Graphics rows fit without scrolling at 650px high.',
    'The Graphics control is four equal segments, the chosen one in a gold tint with a 2px gold border; it wraps to 2 by 2 on a narrow screen and with Large text.',
    'While the 3D road loads, the storm fills the board area and after 800 ms a small plate says "Laying the road...".',
    'The setup status line says what Start will draw ("Now showing: High" on a capable device under Auto) before a game starts.',
  ]],
  ['10 (the camera)', [
    'The follow shot stands 7.5 (phone) or 11 (wide) units from the pilgrim, 52 or 50 degrees up, aimed 3 units ahead, so the pilgrim sits a little below the middle and the road to come rises above.',
    'The wide view is more distant than the sketch (50 degrees up against about 21), so the road reads as a tall corridor.',
    'Dragging down looks further ahead (the road follows the finger); one sign flips it.',
    'An arrow key glides about 450 ms for 2 spaces; drag and wheel are 1 to 1 with no glide.',
    'The camera faces the chord 3 spaces ahead, so it starts turning a little before a bend.',
    'Large text moves the whole shot 0.85 times closer, so the pilgrim keeps its place and everything is 18 percent bigger.',
  ]],
  ['11 (plates and markers)', [
    'Plates are low glass with a gold hairline, a bold label, 8 unit corners and the Classic board\'s color per space; named spaces carry their emoji.',
    'At most 4 plates show (Glorification and START first, then the active space, then those ahead, then behind); a plate that would clip the board rectangle is dropped, not shortened.',
    'A plate rises above the pilgrims standing on its space, so START floats over the group.',
    'A marker fades out when its pilgrim\'s head leaves the board rectangle instead of sticking to the edge.',
    'Markers are plain number discs over the hood, ringed in gold for the active pilgrim.',
    'The world fades in over 400 ms from the page gradient, so there is a brief dark frame (instant under reduced motion).',
  ]],
  ['12 (glass surfaces)', [
    'The side panel is rounded 16 units on its two left corners only; square edges are the alternative.',
    'The deck has gold rays (5 degree wedges every 15, 0.16 opacity) and an inset outline; the origin and period can be tuned if they look busy.',
    'Draw Card is Cinzel in bright gold over an italic muted "Submit to Providence".',
    'The active standings row\'s ring is bright gold (it was plain gold).',
    'Each standings row gained a 4 unit progress bar and gap, so the side panel may scroll a little sooner with four pilgrims at the smallest wide window.',
    'The sticky Journal title sits on a slightly darker band.',
    'Backdrop blur was planned only for the projector at High (plan 21 later took it off the side panel and the scrims).',
  ]],
  ['13 (light and the city)', [
    'The first turn is the darkest (exposure 0.55, fog #10141f); the road and jewels still read.',
    'The city is flat stone with gold cone roofs, cream lit windows and a lit door, 16 units across and about 15 high; from space 133 it fills the top half and its upper towers are cut off.',
    'A soft gold glow on the board rectangle\'s edge stands in for a horizon the camera does not show; whether it reads as the city is your call.',
    'The road leans toward the city by up to 35 percent on bends (the picture tilts up to about 28 degrees); one constant switches it off.',
    'The sun stands behind the city at -2 to 14 degrees; the light that reads the road keeps a high fixed angle.',
    'The light pillar over the city is gold and additive, 1.5 to 2.8 units wide and 160 high, brightest at its foot.',
  ]],
  ['14 (celebrations)', [
    'The walk bobs 0.12 units per stone with linear steps and a last step that eases out; a fast walk can look busy.',
    'The flight is a 1.2 unit parabola; the shortcut ride hovers 0.2 units over a straight gold ribbon, which can cross grass and the road.',
    'Rings are dim additive gold rings on the stone (500 ms, a smaller 250 ms one per bonus step); one still ring under reduced motion.',
    'The trap pulse is a wide white ring that brightens and fades twice in 800 ms. No red, no shake.',
    'Sparks are 24 white-gold points for 500 ms and render as small squares.',
    'Rays are a twelve-wedge sunburst at the city gate, white-hot at the finale\'s light, 2.4 s long.',
    'The waiting ring under the active figurine swells and fades every 1.6 s (still under reduced motion).',
    'The "+n" floater sits one marker height above the marker and can overlap a plate for 900 ms.',
  ]],
  ['15 (the land)', [
    'Cobbles are six stones across a 1.2 unit road with dark mortar, a paler flat strip and a wet shine; they are small at the follow camera and could be 1.5 times bigger.',
    'Plinths are warm gray in two sizes with 8-faceted jewels in flat shading; they read slightly milky in the dark.',
    'The question mark and rune ring float 0.64 units over the jewel (a gilded hook, stem and dot, and a turning ring of twelve cut marks); the plan said carved, this hovers.',
    'Pilgrims are a long cloak, hood, ivory face, staff and a small lantern with a soft halo; from the follow camera they look like chess pieces.',
    'Grass is 22000 dark blades 0.24 units tall, swaying; denser or taller reads as more lush and costs more.',
    'Trees are 300 dark low-poly broadleaf and pine, with extra around the Forest of Scripture and the Dark Wood.',
    'Landmarks are blocky forms at 0.8 scale; Mount Sinai is 4.6 units tall with a white cap and glowing tablets.',
    'Mist is five soft banks at 0.2 opacity drifting 1.6 units over about 90 s; it is barely visible in the dark.',
    'The pond is a very dark disc with a stone rim.',
  ]],
  ['16 (directed shots)', [
    'The opening shot (D-21) lasts 2000 ms from its first drawn frame: 1000 ms on the establishing view, then 1000 ms easing down onto the follow pose. It is a straight swoop with no orbit, ignores Large text, and could be longer or hold longer.',
    'The opening picture: the start and pilgrims at the bottom, Mount Sinai and the winding road going into fog in the middle, the glowing city and its light pillar at the top; on a phone the city sits under the top glass strip.',
    'The shortcut side shot swings 60 degrees to the side of the ride, drops to a 30 degree pitch, tracks the pilgrim along the ribbon and swings back (out in the first 25 percent, back in the last 25 percent of 1200 ms).',
    'The flight shot follows the flying pilgrim and rises to 1.25 times its height at the middle, then settles; its length is the flight plus 200 ms.',
    'The trap push-in comes in to 65 percent of the follow distance at a 38 degree pitch by 60 percent of its 1400 ms, then slowly back out; the figurine sinks 0.15 units and rises as the camera eases out; two mud rings (#8a7650, never red) spread.',
  ]],
  ['17 (weather)', [
    'Flash strength: the peak lifts the frame to about 5.5 times its resting brightness (plan 21 measured 6.2 and 6.6 after the post chain) and never goes white; five constants set it.',
    'Rhythm: bolts come 4 to 9 seconds apart, half with a second pulse 420 ms later; the first comes 4 to 9 s after the board appears.',
    'Rain is 3200 thin streaks (1920 on Low), leaning slightly and fading out between 10 and 26 units; at the road\'s scale it reads as a light fall.',
    'Mist thins as the light rises (0.20 opacity at full rain, 0.15 at 0.35).',
    'The lightning\'s point light stands 5 to 14 units ahead of the camera, to one side and higher up; how close a bolt feels is mostly this and the flash strength.',
  ]],
  ['18 (storm sound)', [
    'Thunder is a noise body at peak 0.20 plus a 55 Hz sub at 0.10, a 10 ms attack and a 1.8 s decay. The 0.20 is above the 0.12 single-cue maximum of Phase 6; the mix still sits under that cue\'s chord (0.576). Taking it under 0.12 is one constant.',
    'Thunder follows a bolt by 400 ms (close) to 1600 ms (far), one per bolt (none for the second pulse).',
    'The rain bed is a 900 to 3500 Hz band at 0.04 times the rain density with a slow 0.17 Hz sway and 1 s ramps when the density changes.',
    'The finale thunder is 0.10, 0.6 s after the finale starts.',
    'Rain keeps playing under reduced motion (only thunder is silent); the Sound switch silences it.',
  ]],
  ['19 (contrast)', ['None new; this plan changed no visible value, token or backing.']],
  ['20 (the finale)', [
    'The last picture: the camera ends 1.4 times farther out at a 22 degree pitch, aimed at the city walls; the winner stands just above the bottom bar, the gate and towers fill the picture and on wide the keep\'s tip is cropped.',
    'Brightness: the finale caps exposure at 1.0, narrows the sun\'s glare and draws the rays at 0.2 opacity (the first pass burned the sky white); the light pillar still reads white above the towers.',
    'The key light climbs toward the city side and gains 90 percent; the hemisphere light gains 35 percent.',
    'The letterbox bars are the page background color, 8 percent of the board rectangle each, easing in over 1.2 s from 0.5 s, and they stay on the end screen.',
    'The end block fades in over 800 ms only after the timeline ran; after a tap it is simply there.',
    'Under reduced motion the finale keeps the follow camera and shows no bars.',
  ]],
  ['21 (frame rate)', [
    'Large screens are drawn at 85 percent across (any drawing buffer over 1.5 million pixels, so 1080p and up) and upscaled, so the picture is a little soft there; the knob is one constant.',
    'There is no anti-aliasing on High (it cost about 32 ms a frame at 1080p), so edges can show stair steps; a cheap FXAA step is the likely answer if you dislike it.',
    'The backdrop blur behind the side panel and the dialog scrims is gone, so that glass looks flatter; restoring it adds about 5 ms to each frame at 1080p.',
    'Bloom has threshold 0.85 with three soft levels; the jewels glow a little, the lanterns and the city windows more.',
    'The grade eases from gloom (cool shadows, saturation 0.90, vignette and grain) to glory (warm lights, saturation 1.12, lighter vignette) with contrast 1.06 throughout; the finale sky and the late game read a little darker than in plan 20.',
    'Glows blend in linear light now, so rain, mist, halos, rings and the pillar can read brighter or hotter than before; the lightning stays within plan 17\'s limits.',
    'There is one soft sun shadow (figurines and stones cast it; the road, verge and stones take it); trees and ground cast none.',
    'The ground and verge are matte and the scene buffer\'s blue channel has 10 bits; watch the dark sky and fog for banding.',
    'The tints of individual trees and blades moved (the seeded stream is read in region order); the same game still shows the same land.',
  ]],
  ['22 (judgment calls, not look)', [
    'The side panel\'s glass is flatter than plan 12 drew it, following plan 21; the look check now asserts it.',
    'Under reduced motion a frame counts as still when two samples a second apart agree to under 1 percent in luminance.',
    'The tallest tagged reveal (fixed.perseverance) is the card the overflow checks use.',
    'The sound checks of Phase 6 run at Classic although the cues are the same at every tier.',
  ]],
];

// What the build knows that the user should hear but that is not a look question (06.1-22-SUMMARY.md "Unfixed: needs another file").
const KNOWN_ISSUES = [
  'phone group, "phone resize" (2 checks): it reads the flat board, so it fails at High; no group tests the 3D camera re-centering after a mid-game window resize.',
  'large-text group, the "play" and "mid-game" board checks (8 checks): they measure the flat board; the 3D plates at Large text are measured by the cinematic group, which passes.',
  'handoff group, "late first frame" (4 checks): on the 3D tiers the world\'s first frame blocks the page, so a tap right after Start takes about 1.4 to 2.0 seconds to register on this machine (limit 400 ms); Classic passes.',
  'card group, "phone answer tags" row styling (1 check): the check reads the rows while the pointer still hovers the third row, which only shows at High; a one-line test fix.',
];

const TAGS_NOTE = 'The judgment calls behind the answer tags (which wrong option got which tag and why) are in 06.1-TAGS.md. They are not asked here (D-17).';

function newWording() {
  const rows = [
    ['Graphics label (setup and Settings)', GRAPHICS.label],
    ['Graphics options', `${GRAPHICS.options.auto}, ${GRAPHICS.options.high}, ${GRAPHICS.options.low}, ${GRAPHICS.options.classic}`],
    ['Graphics helper', GRAPHICS.helper],
    ['Graphics status', `${GRAPHICS.nowShowing('{High, Low or Classic}')}`],
    ['Board loading plate (after 800 ms)', BOARD_LOADING],
    ['Quiz mode row in Settings (unchanged text)', `${QUIZ_UI.switchLabel} (${QUIZ_UI.on} / ${QUIZ_UI.off})`],
    ['Question card prompt (unchanged)', QUIZ_UI.prompt],
    ['Board name read by a screen reader (unchanged)', PLAY.boardLabel],
    ['Sound switch (unchanged)', `${SETTINGS.sound} (${SETTINGS.on} / ${SETTINGS.off})`],
    ['Large text switch (unchanged)', `${SETTINGS.large} (${SETTINGS.on} / ${SETTINGS.off})`],
  ];
  return [
    '| Where | Wording as shipped |',
    '|---|---|',
    ...rows.map(([a, b]) => `| ${a} | ${plain(b).replace(/\|/g, '/')} |`),
    '',
    'Unchanged from earlier phases: Draw Card with "Submit to Providence", Continue, Pass to {name}, Play Again. The words of the answer tags and of the tag rule in How to Play are not listed because they are not asked (D-17); the tags show in the quiz pictures and the rule is on the setup screen.',
  ];
}

// The sixteen questions, one per item of the UI-SPEC "Defaults to review", each with its default as built and the pictures.
function questions(dirName, m) {
  // see: the pictures of screens on devices, for the given tiers (High only unless said), Large text off then on. Pictures with
  // consecutive numbers are written as a range ("033 to 040").
  const see = (pairs, tiers = ['high']) => {
    const files = pairs.flatMap(([screen, preset]) => tiers.flatMap((tier) => SIZES.map((size) => ED.shotFile(screen, preset, tier, size))));
    const items = [...new Set(files)].map((f) => ({ f, n: ED.shots.find((x) => x.file === f).n })).sort((a, b) => a.n - b.n);
    const out = [];
    for (let i = 0; i < items.length; ) {
      let j = i;
      while (j + 1 < items.length && items[j + 1].n === items[j].n + 1) j += 1;
      if (j - i >= 2) out.push(`${mdLink(dirName, items[i].f)} to ${mdLink(dirName, items[j].f)}`);
      else for (let k = i; k <= j; k++) out.push(mdLink(dirName, items[k].f));
      i = j + 1;
    }
    return out.join(', ');
  };
  const both = ['high', 'classic'];
  const q = [];
  q.push(`Q1. Glass over a full-bleed world. Default as built: the 3D canvas fills the whole screen behind everything, the top strip, the bottom bar and the side panel are glass over it (opacity 0.88 to 0.94), and the camera is centered on the board rectangle, not on the space between the strip and the bar as in Phase 6. One change from the plan: the blur behind the side panel and behind card and sheet scrims was taken out to hold the frame rate, so those surfaces read flatter. See ${see([['deck', 'phone'], ['deck', 'projector']])}. Keep?`);
  q.push(`Q2. The palette. Default as built: antique gold #d9b46a replaces #daa520; glass at 0.88, 0.92 and 0.94 opacity; muted text #c3b8a2; the setback red #ff9a8f; the Phase 6 hatch pattern is retired. See ${see([['drawn', 'phone'], ['drawn', 'projector']], both)}. Keep?`);
  q.push(`Q3. The type. Default as built: Cinzel (one bold face) only for names, short titles and the words Draw Card; Alegreya Sans for every sentence, button label and the question text, in regular, italic and bold (quiz option text is regular, not bold). See ${see([['quiz-pick', 'phone'], ['quiz-pick', 'projector']])}. Keep?`);
  q.push(`Q4. The sky and the light. Default as built: the sky brightens with the leading pilgrim (0.08 at the start up to 0.5 near Glorification), never goes back down and eases over 2 seconds; lightning stops once the leader passes space 88; rain never stops before the win. The first turn is the darkest storm, a late game is lifted with a drizzle. See the first turn ${see([['deck', 'phone'], ['deck', 'projector']])} and a late game ${see([['late', 'phone'], ['late', 'projector']])}. Classic has no sky, so only High is shown. Keep?`);
  q.push('Q5. Lightning. Default as built: at most two pulses a bolt (the second 420 ms after the first), bolts 4 to 9 seconds apart and never closer than 2.5 seconds, so at most 2 flashes in any second; the flash lifts the picture to about 6 times its resting brightness without going white; no flashes at all under reduced motion. These pictures use reduced motion, so none shows a flash. Keep?');
  q.push(`Q6. The camera. Default as built: the follow shot stands 7.5 units from the pilgrim and 52 degrees up on a phone (field of view 58), 11 units and 50 degrees on a wide screen (field of view 40); it aims 3 units ahead and leans up to 35 percent toward the Celestial City on bends; a drag pans along the road only, the arrow keys move 2 spaces, Home returns, and Large text moves the camera 0.85 times closer. See ${see([['deck', 'phone'], ['deck', 'projector'], ['drawn', 'phone'], ['drawn', 'projector']])}. Keep?`);
  q.push(`Q7. Directed shots. Default as built: a shortcut ride shot of 1200 ms (the camera swings 60 degrees to the side), a flight shot of up to 1200 ms, a trap push-in of 1400 ms (in to 65 percent of the distance at a 38 degree pitch), and a skippable 2 second opening shot on turn one (D-21). A picture is one frame: the trap ${see([['trap', 'phone'], ['trap', 'projector']], both)}; the shortcut ${see([['shortcut', 'phone'], ['shortcut', 'projector']], both)}. Keep?`);
  q.push(`Q8. Labels and markers. Default as built: at most 4 space plates show (Glorification and START first, then the active space and the nearest special spaces), and each pilgrim carries a number marker in its color over the hood, ringed in gold for the active one. See ${see([['deck', 'phone'], ['deck', 'projector'], ['late', 'projector']])}. Keep?`);
  q.push(`Q9. Standings bars. Default as built: each pilgrim in the standings has a thin progress bar along the road; it is decoration only, the space is also said in words. See ${see([['journal', 'phone'], ['journal', 'projector']], both)}. Keep?`);
  q.push(`Q10. The finale. Default as built: about 7 seconds. The rain ends in the first second, letterbox bars slide in from 0.5 s, the light rises from 1 to 4 s while the camera lifts toward the city, and the end block comes up at 6.0 s in its Phase 6 place (the action bar on a phone, the side panel on a wide screen), not as a full-screen card; a tap anywhere skips to the end. Classic keeps the Phase 6 gold rays and rings. The frames are at about ${m.at['finale-1']}, ${m.at['finale-3']} and ${m.at['finale-6']}: ${see([['finale-1', 'phone'], ['finale-1', 'projector'], ['finale-3', 'phone'], ['finale-3', 'projector'], ['finale-6', 'phone'], ['finale-6', 'projector']], both)}; then the end block ${see([['end', 'phone'], ['end', 'projector']], both)}. Keep?`);
  q.push('Q11. The rain sound under reduced motion. Default as built: the soft rain bed keeps playing when the device asks for reduced motion (only flashes and thunder stop), and the speaker button mutes it. No picture can show this. Keep?');
  q.push(`Q12. The Graphics control. Default as built: four buttons (Auto, High, Low, Classic) on the setup screen and in Settings, with the line "${plain(GRAPHICS.nowShowing('High'))}" saying what is drawn, and no message when Auto steps down on a slow device. See ${see([['setup', 'phone'], ['setup', 'projector'], ['settings', 'phone'], ['settings', 'projector']], both)}. Keep?`);
  q.push(`Q13. Picked wrong answers. Default as built: a wrong answer you picked stays neutral gray, never red; red is used only on the Named heresy chip. See ${see([['quiz-reveal', 'phone'], ['quiz-reveal', 'projector']], both)} (a Named wrong answer is picked in these pictures: its row is marked "Your pick" in a neutral border and the right row is the green one). On a phone with Large text the Named row is taller than the card body, so that picture shows the Named row and the Another tradition row is in the others. Keep?`);
  q.push(`Q14. Two lines of wording. Default as built: the tag rule is one line in How to Play on the setup screen (its words are not asked, D-17), and the loading plate says "${BOARD_LOADING}" after 800 ms of loading. The setup pictures (${see([['setup', 'phone'], ['setup', 'projector']], both)}) show the top of the screen only and the plate shows only while the road loads, so neither line is in a picture. Keep?`);
  q.push('Q15. Loading. Default as built: from the setup screen the 3D road is fetched in the background; while it loads the storm backdrop fills the board area (never the flat map), so Start never waits and the Classic board does not flash before the 3D road. The loading group checks this; no picture can show it. Keep?');
  q.push('Q16. Offline and install. Default as built: the self-hosted fonts are in the offline cache, and the installed app\'s theme and background color stay #0a0608. No picture can show this. Keep?');
  return q;
}

// "1.0 s", or "1.0 to 1.2 s" over the runs that took that frame.
function span(list, key = 'at') {
  const ms = (list || []).map((x) => x[key]);
  if (ms.length === 0) return 'not taken';
  const a = (Math.min(...ms) / 1000).toFixed(1);
  const b = (Math.max(...ms) / 1000).toFixed(1);
  return a === b ? `${a} s` : `${a} to ${b} s`;
}

function sheet(dirName, m, games, totalBytes, tail) {
  const date = new Date().toISOString().slice(0, 10);
  m.at = { 'finale-1': span(m.moments['finale-1']), 'finale-3': span(m.moments['finale-3']), 'finale-6': span(m.moments['finale-6']) };
  const qs = questions(dirName, m);
  const mb = (totalBytes / 1e6).toFixed(1);
  const table = [
    '| No. | Screen | Device | Graphics | Large text | Picture |',
    '|---|---|---|---|---|---|',
    ...ED.shots.map((s) => `| ${s.n} | ${ED.screens.find((x) => x.id === s.screen).title} | ${PRESET_NAME[s.preset]} | ${s.tier === 'high' ? 'High' : 'Classic'} | ${s.size === 'large' ? 'on' : 'off'} | [${s.file}](${dirName}/${s.file}) |`),
  ];
  const lines = [
    '# Phase 6.1 Sign-Off: the cinematic road (D-18)',
    '',
    `Printed ${date} by \`node e2e/run.mjs signoff --out .planning/phases/06.1-the-cinematic-road/${dirName}\` from the production build. Nothing has been pushed (D-19): the release is plan 06.1-24 and needs its own go-ahead.`,
    '',
    '## How to look at this',
    '',
    `Open [${dirName}/index.html](${dirName}/index.html) in a browser: it shows all ${ED.shots.length} pictures grouped by screen, with High (the 3D road) and Classic (the flat map) in separate rows and Large text off beside Large text on. Or use the links in the table below.`,
    '',
    `The phone pictures are a 390 by 844 phone (iPhone 14 size, pixel ratio 3, with its notch and home bar spaces). The wide pictures are a 1920 by 1080 screen, the size of a projector or TV. The handoff is also shown once on a phone held on its side (844 by 390). Games: four pilgrims, deck ${games.main.code}; Quiz mode pictures use deck ${games.quiz.code}; the trap frame uses deck ${games.trap.code}, the shortcut frame deck ${games.shortcut.code} and the finale deck ${games.win.code} (two pilgrims each).`,
    '',
    `The ${ED.shots.length} pictures are ${mb} MB. They are committed with this sheet and become public when the release is pushed (plan 06.1-24). Nothing has been pushed yet; if you would rather keep them out of the repository, say so in your reply and they are taken out before the push.`,
    '',
    ...table,
    '',
    '## What you are approving',
    '',
    `The 3D road at High, the Classic board's new look, the palette and type, the setup storm, the question card and the way the answer tags look, the handoff, the sheets, the finale frames and every default in Q1 to Q${qs.length}. Motion, the storm and sound are described below because a picture cannot show them. You are not asked to play or test anything.`,
    '',
    'Not asked: the wording or accuracy of the answer tags (D-17). They ship on source checks and tests; they appear here only inside the quiz pictures.',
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
    ...MOTION_NOTES,
    '',
    `The trap frames were taken about ${span(m.moments.trap && m.moments.trap.filter((x) => x.tier === 'high'))} into the 1.4 s push-in at High (the deepest point is 0.8 s; a trap space is a question space, so the question card opens over the push-in at once, as in play) and the shortcut frames about ${span(m.moments.shortcut && m.moments.shortcut.filter((x) => x.tier === 'high'))} into the 1.2 s ride; at Classic the trap frame is the ring part way out and the shortcut frame is taken while the token rides the dashed line and the view follows it. Small timing differences from run to run are expected.`,
    '',
    'Measured frame rates (the fps e2e group, 06.1-21-SUMMARY.md):',
    '',
    ...FRAME_RATES.map((x) => `- ${x}`),
    '',
    '## Questions',
    '',
    'Each question states the default as built. Answer only the ones you want to change.',
    '',
    ...qs.flatMap((x) => [x, '']),
    '## Taste calls made while building',
    '',
    'Judgment calls the plans made where the spec left room, taken from the "Taste calls" part of each plan summary, one line each. Each is a single constant or a small edit if you want it different; name the plan and the line in your reply.',
    '',
    ...TASTE.flatMap(([plan, items]) => [`Plan ${plan}:`, '', ...items.map((x) => `- ${x}`), '']),
    TAGS_NOTE,
    '',
    '## Known issues at High (not look questions)',
    '',
    'Four sets of checks still fail when the Phase 6 groups run at High (06.1-22-SUMMARY.md, "Unfixed"). They are test or timing gaps, not things to approve; they go to a follow-up plan.',
    '',
    ...KNOWN_ISSUES.map((x) => `- ${x}`),
    '',
    '## New wording',
    '',
    ...newWording(),
    '',
  ];
  return `${lines.join('\n')}\n${tail}`;
}

/* ═══════════════════ GROUP ═══════════════════ */

export default async function signoff(ctx) {
  if (!ctx.args || !ctx.args.out) throw new Error('the signoff group writes the sign-off sheet: run it with --out <dir>');
  ED = edition(ctx.out);
  const main = findMainGame(!ED.legacy);
  const quiz = findQuizGame(!ED.legacy);
  if (!main || !quiz) throw new Error('no seeded game was found for the sign-off');
  const trap = ED.legacy ? null : findScenario('trap');
  const shortcut = ED.legacy ? null : findScenario('shortcut');
  const win = ED.legacy ? null : findScenario('shortGame');
  if (!ED.legacy && (!trap || !shortcut || !win)) throw new Error('no seeded trap, shortcut or short game was found for the sign-off');

  // Old captures from an earlier run are removed first, so the folder ends with exactly this run's files.
  if (!PARTIAL) for (const f of readdirSync(ctx.out)) if (ED.pattern.test(f)) unlinkSync(join(ctx.out, f));

  const tally = { files: {}, units: {}, journal: {}, handoff: {}, reveal: {}, late: {}, moments: {}, lat: {} };
  // One run: errors are checks, not a stop, so one bad page does not cost the rest of a long run.
  const attempt = async (label, fn) => {
    if (!runWanted(label)) return;
    try {
      await fn();
    } catch (e) {
      ctx.check(`${label}: the run finished`, false, String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e));
    }
  };
  for (const tier of ED.tiers) {
    for (const preset of ['phone', 'projector']) {
      for (const large of [false, true]) {
        const V = variant(preset, tier, large);
        await attempt(`${V.label} main`, () => mainRun(ctx, main, V, tally));
        await attempt(`${V.label} quiz`, () => quizRun(ctx, quiz, V, tally));
        if (!ED.legacy) {
          await attempt(`${V.label} trap`, () => momentRun(ctx, trap, 'trap', V, tally));
          await attempt(`${V.label} shortcut`, () => momentRun(ctx, shortcut, 'shortcut', V, tally));
          await attempt(`${V.label} finale`, () => finaleRun(ctx, win, V, tally));
        }
      }
    }
  }
  for (const tier of ED.tiers) {
    for (const large of [false, true]) {
      const V = variant('phoneWide', tier, large);
      await attempt(`${V.label} compact`, () => compactRun(ctx, main, V, tally));
    }
  }

  const dirName = basename(ctx.out);
  const total = ED.shots.reduce((n, s) => n + (existsSync(join(ctx.out, s.file)) ? statSync(join(ctx.out, s.file)).size : 0), 0);
  if (PARTIAL) {
    console.log(JSON.stringify({ signoff: { partial: true, captures: Object.keys(tally.files).length, bytes: total, moments: tally.moments, late: tally.late, reveal: tally.reveal, lat: tally.lat } }));
    return;
  }
  const missing = ED.shots.filter((s) => !existsSync(join(ctx.out, s.file))).map((s) => s.file);
  const jpgs = readdirSync(ctx.out).filter((f) => f.endsWith('.jpg'));
  ctx.check(`all ${ED.shots.length} captures exist`, missing.length === 0, missing.join(', '));
  ctx.check(`the folder holds exactly ${ED.shots.length} JPEG files`, jpgs.length === ED.shots.length, `${jpgs.length} files`);
  const small = ED.shots.filter((s) => (tally.files[s.file] || 0) < MIN_BYTES).map((s) => s.file);
  ctx.check(`every capture is at least ${MIN_BYTES} bytes`, small.length === 0, small.join(', '));

  writeFileSync(join(ctx.out, 'index.html'), ED.legacy ? legacyGallery(dirName) : gallery(dirName));
  const sheetPath = join(dirname(ctx.out), ED.sheet);
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const text = ED.legacy
    ? legacySheet(dirName, tally, { main, quiz }, windowsEntry(root), total, replyTail(sheetPath))
    : sheet(dirName, tally, { main, quiz, trap, shortcut, win }, total, replyTail(sheetPath));
  writeFileSync(sheetPath, text);
  const named = ED.shots.every((s) => text.includes(`${dirName}/${s.file}`));
  ctx.check('the sheet links every capture', named);
  ctx.check('the sheet has exactly one status line', text.split(/\r?\n/).filter((l) => /^Status: /.test(l)).length === 1);

  console.log(JSON.stringify({ signoff: { captures: Object.keys(tally.files).length, bytes: total, main: main.code, quiz: quiz.code, units: tally.units, journal: tally.journal, handoff: tally.handoff, reveal: tally.reveal, late: tally.late, moments: tally.moments } }));
}
