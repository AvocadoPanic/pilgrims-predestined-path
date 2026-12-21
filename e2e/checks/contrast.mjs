// Contrast of what players really see (LAY-04, SC3, D-17). A walker runs inside the page and measures every element
// that holds visible text against what is painted behind it, with the computed styles the browser used. Every word
// and number must reach 4.5:1. The screens are the UI-SPEC sign-off list, on the 390 by 844 phone and at 1920 by
// 1080, with Large text off and on: setup, play with the deck, the deck of a trapped pilgrim, a question card in its
// first state, a drawn card with Pass to, the handoff (first and later turn, phone only), the Journal sheet (phone
// only), the Settings sheet, the end screen, a quiz pick and a quiz reveal with Go deeper open.
//
// What the walker leaves out, and why (each is a line below, so widening one is a visible diff):
// - SVG text: the board labels are checked by src/layout/SVGBoard.test.jsx and src/ui/colors.test.jsx.
// - The two ornament glyphs (cross and star) when aria-hidden, and text made only of emoji: art, not words.
// - Text that is not shown: no box, visibility hidden, or clipped to 1px by the visually hidden style.
// - Text inside a disabled control (WCAG exempts it).
// The backdrop is found by walking up the ancestors: a translucent background is composited over what is behind
// it, every color stop of a gradient is a candidate backdrop, and the page color #0a0608 is used when nothing
// opaque is found. The lowest ratio over the candidates is the element's ratio. Opacity on the element or an
// ancestor fades the text toward its backdrop, so dimming text with opacity fails here too.
//
// Over the scene (plan 06.1-19, GFX-05): when the chain reaches no opaque layer but the page itself, and the outermost
// translucent layer (or the text itself, when it has none) lies over the 3D canvas, or over the board's rectangle on the
// Classic board, the page color is NOT what is behind the text: the scene is, and the scene can be a white lightning frame
// or black night. The candidates are then the chain composited over #ffffff and over #000000, and the lower ratio is the
// answer, the same worst case as worstCase() in src/ui/contrast.js. The walk runs at High and at Classic on every screen,
// and a second part samples the real canvas pixels behind the plates and panels during lightning frames.
//
// One more assertion reads the board itself on the phone: every board label (svg text with a letter or digit, outside
// the pilgrim tokens) carries the dark halo in its computed style, not only in the markup: stroke HALO, 2.5 wide,
// painted first (paint-order: stroke).
//
// Lightning (plan 06.1-19, task 2): at High with motion on, a seeded first turn (daylight 0.08, where bolts strike) is watched
// until two pulses have fired. In every animation frame within 700 ms of a pulse, after the world has drawn it, the real canvas
// pixels behind each visible plate and each glass panel (the element's box plus a 16 px margin) are read, and the brightest
// one is kept. The text over that backing is then judged against that pixel with the unit gate's own flatten and ratio, and
// must reach 4.5:1 and at least the floor the walker's rule gives it (white or black behind it, whichever is worse), which
// shows the rule is conservative.
//
// Phase 7 (plan 07-16, D-18): setup with the Bible translation picker, the Bible credits sheet from setup (top and scrolled to its
// end), the offline note pill on setup, a Go deeper card with a verse block and a difference note, the Settings sheet with the
// picker and the credits sheet stacked above it (top and end). Each is walked at Classic and High, on the phone and at 1920 by
// 1080, with Large text off and on.
//
// CONTRAST_NOTES=1 prints the lowest ratio of every screen.
import { dismissHandoff, unitPx, startGame, setQuizMode, continueCard } from '../lib/harness.mjs';
import { flatten, ratio, worstCase } from '../../src/ui/contrast.js';
import { findScenario, mirror } from '../seeds.mjs';
import { SETUP, PLAY, QUESTION_UI } from '../../src/content/copy.js';
import { ORNAMENTS, BG, HALO } from '../../src/ui/tokens.js';
import { findCardGame, deeperRefs, replay, openDeeper } from './bible-signoff.mjs';

const MIN = 4.5;
// The group fails when it measured fewer elements or walked fewer screens than this: an empty walk cannot pass.
// Both tiers were walked on the first passing run (plan 06.1-19): 90 screens, 2314 text elements, 1112 of them over the scene.
// The minimums are those counts less 10 percent.
const LEAST_ELEMENTS = 2082;
const LEAST_SCREENS = 81;
const LEAST_SCENE = 1000;
// Phase 7 (plan 07-16): per variant, setup (1), credits from setup (2), the note (1), the card (1), Settings (1) and the credits above it (2).
// Eight variants (two tiers, two devices, Large text off and on) make 64 walks.
const LEAST_PHASE7 = 64;

// Two frames, so what is read afterwards belongs to the screen that was just rendered.
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

// Runs in the page. Returns { elements, skipped, lowest, failures, unreadable }.
function walkPage({ ornaments, min, fallback }) {
  const parse = (s) => {
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(String(s).trim());
    if (!m) return null;
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a };
  };
  const hexToRgb = (h) => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16), a: 1 });
  // Same formulas as src/ui/contrast.js: flatten to the 8-bit pixel, WCAG luminance, lighter over darker.
  const over = (f, b) => {
    const mix = (x, y) => Math.round(x * f.a + y * (1 - f.a));
    return { r: mix(f.r, b.r), g: mix(f.g, b.g), b: mix(f.b, b.b), a: 1 };
  };
  const lum = (c) => {
    const lin = (v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  };
  const ratio = (a, b) => {
    const x = lum(a);
    const y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const hex = (c) => '#' + [c.r, c.g, c.b].map((v) => v.toString(16).padStart(2, '0')).join('');
  const say = (c) => (c.a === 1 ? hex(c) : `${hex(c)}@${c.a}`);
  const EMOJI = /^[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D\u20E3\s]+$/u;

  const ownText = (el) =>
    [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join('')
      .trim();

  // Hidden from view: no box, not visible, or inside an element clipped to 1px or less with overflow hidden.
  const unseen = (el) => {
    const cs = getComputedStyle(el);
    if (cs.visibility !== 'visible' || cs.display === 'none') return true;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return true;
    for (let a = el; a; a = a.parentElement) {
      const s = getComputedStyle(a);
      const b = a.getBoundingClientRect();
      if (s.display === 'none') return true;
      if (s.overflow === 'hidden' && (b.width <= 1 || b.height <= 1)) return true;
      if (s.clip === 'rect(0px, 0px, 0px, 0px)') return true;
    }
    return false;
  };

  // The scene: the 3D canvas when there is one, otherwise the Classic board's rectangle. Anything translucent over it is
  // judged over a white pixel and over a black one.
  const sceneEl = [...document.querySelectorAll('canvas')].find((c) => c.getBoundingClientRect().width > 1) || document.querySelector('[data-camera-target]');
  const sr = sceneEl ? sceneEl.getBoundingClientRect() : null;
  const scene = sr && sr.width > 1 && sr.height > 1 ? { left: sr.left, top: sr.top, right: sr.right, bottom: sr.bottom } : null;
  const WHITE = { r: 255, g: 255, b: 255, a: 1 };
  const BLACK = { r: 0, g: 0, b: 0, a: 1 };

  const out = {
    elements: 0,
    scene: 0,
    plates: 0,
    markers: 0,
    floaters: 0,
    tagChips: 0,
    loading: 0,
    skipped: { svg: 0, ornament: 0, emoji: 0, hidden: 0, disabled: 0 },
    lowest: null,
    lowestScene: null,
    failures: [],
    unreadable: [],
  };
  for (const el of document.querySelectorAll('body *')) {
    const text = ownText(el);
    if (text === '') continue;
    if (el instanceof SVGElement) {
      out.skipped.svg += 1;
      continue;
    }
    if (ornaments.includes(text) && el.closest('[aria-hidden="true"]')) {
      out.skipped.ornament += 1;
      continue;
    }
    if (EMOJI.test(text)) {
      out.skipped.emoji += 1;
      continue;
    }
    if (unseen(el)) {
      out.skipped.hidden += 1;
      continue;
    }
    if (el.closest('button:disabled, input:disabled, select:disabled, fieldset:disabled')) {
      out.skipped.disabled += 1;
      continue;
    }
    const short = text.length > 40 ? text.slice(0, 40) : text;
    const cs = getComputedStyle(el);
    const fg = parse(cs.color);
    if (fg === null) {
      out.unreadable.push({ text: short, what: `color ${cs.color}` });
      continue;
    }
    // Opacity of the element and every ancestor fades the text.
    let opacity = 1;
    for (let a = el; a; a = a.parentElement) opacity *= parseFloat(getComputedStyle(a).opacity);
    const ink = { ...fg, a: fg.a * opacity };
    // A plate, marker or floater caught half way through its fade is not a steady state: the caller looks again.
    const fadable = el.closest('[data-plate], [data-marker], [data-floater]') !== null;
    const midFade = fadable && opacity < 0.98;

    // The layers behind the text, nearest first, until one is opaque. layerEl is the outermost translucent layer's element
    // (the text itself when there is none) and opaqueEl the element that ended the walk.
    const layers = [];
    let opaque = false;
    let opaqueEl = null;
    let layerEl = el;
    let bad = null;
    for (let a = el; a && !opaque; a = a.parentElement) {
      const s = getComputedStyle(a);
      const img = s.backgroundImage;
      if (img && img !== 'none') {
        const stops = (img.match(/rgba?\([^)]*\)/g) || []).map(parse);
        if (stops.length === 0 || stops.some((c) => c === null)) {
          bad = `background-image ${img.slice(0, 80)}`;
          break;
        }
        layers.push(stops);
        if (stops.every((c) => c.a === 1)) {
          opaque = true;
          opaqueEl = a;
          break;
        }
        layerEl = a;
      }
      const bc = parse(s.backgroundColor);
      if (bc === null) {
        bad = `background-color ${s.backgroundColor}`;
        break;
      }
      if (bc.a > 0) {
        layers.push([bc]);
        if (bc.a === 1) {
          opaque = true;
          opaqueEl = a;
        } else layerEl = a;
      }
    }
    if (bad !== null) {
      out.unreadable.push({ text: short, what: bad });
      continue;
    }
    // Over the scene: the walk ended at the page itself, at the screen's own backdrop (an opaque element that holds the
    // canvas, which is painted above it) or nowhere, and the outermost translucent layer lies over the canvas, so that
    // backdrop is hidden and the scene's white or black is what is behind it.
    let overScene = false;
    if (scene !== null && (!opaque || opaqueEl === document.body || opaqueEl === document.documentElement || opaqueEl.contains(sceneEl))) {
      const b = layerEl.getBoundingClientRect();
      overScene = b.right > scene.left && b.left < scene.right && b.bottom > scene.top && b.top < scene.bottom;
    }
    if (overScene && opaque) layers.pop();
    let backs = overScene ? [WHITE, BLACK] : opaque ? [] : [hexToRgb(fallback)];
    for (let i = layers.length - 1; i >= 0; i--) {
      const next = [];
      for (const stop of layers[i]) {
        if (stop.a === 1) next.push(stop);
        else for (const b of backs) next.push(over(stop, b));
      }
      const seen = new Set();
      backs = next.filter((c) => {
        const k = hex(c);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    }
    let worst = null;
    for (const b of backs) {
      const r = ratio(over(ink, b), b);
      if (worst === null || r < worst.ratio) worst = { ratio: r, backdrop: hex(b) };
    }
    out.elements += 1;
    const now = { ratio: Math.round(worst.ratio * 100) / 100, text: short, color: say(ink), backdrop: worst.backdrop };
    if (overScene) {
      out.scene += 1;
      if (out.lowestScene === null || worst.ratio < out.lowestScene.ratio) out.lowestScene = now;
    }
    if (el.closest('[data-plate]')) out.plates += 1;
    if (el.closest('[data-marker]')) out.markers += 1;
    if (el.closest('[data-floater]')) out.floaters += 1;
    if (el.closest('[data-tag-chip]')) out.tagChips += 1;
    if (el.closest('[data-board-loading]')) out.loading += 1;
    if (out.lowest === null || worst.ratio < out.lowest.ratio) out.lowest = now;
    if (worst.ratio < min) out.failures.push({ ...now, scene: overScene, fading: midFade });
  }
  return out;
}

// At High the plates, markers and floaters fade in and out as the camera moves, and the opening shot and the walks of the
// figurines change what is on the road. A walk waits for the shot to be over and for nothing to be half way through a fade;
// on the Classic board there is nothing to wait for. Gives up after 4 s: the walker then judges what is there.
async function quiet(page) {
  await settle(page);
  const high = await page.evaluate(() => document.querySelector('[data-camera-target]')?.getAttribute('data-tier') === 'high');
  if (!high) return;
  await page
    .waitForFunction(
      () => {
        const w = document.querySelector('[data-camera-target]');
        if (!w || w.getAttribute('data-shot') !== 'none') return false;
        return ![...document.querySelectorAll('[data-plate], [data-marker], [data-floater]')].some((e) => {
          const o = parseFloat(getComputedStyle(e).opacity);
          return o > 0.02 && o < 0.98;
        });
      },
      null,
      { timeout: 4000, polling: 100 },
    )
    .catch(() => {});
  await settle(page);
}

// Walks the page as it is now and records one screen. Exported for the live check in live-update.mjs.
export async function walk(ctx, page, label, tally, { quick = false, now = false } = {}) {
  if (now) {
    // read the page as it is: a screen that lasts under a second is gone by the time two frames have passed
  } else if (quick) await settle(page);
  else await quiet(page);
  let r = null;
  // A plate caught in a fade is looked at again (up to 5 times, 250 ms apart); a failure that is not a fade is final.
  for (let i = 0; i < 5; i++) {
    r = await page.evaluate(walkPage, { ornaments: ORNAMENTS, min: MIN, fallback: BG });
    if (r.failures.length === 0 || !r.failures.every((f) => f.fading)) break;
    await page.waitForTimeout(250);
    await settle(page);
  }
  tally.screens += 1;
  tally.elements += r.elements;
  tally.scene += r.scene;
  tally.plates += r.plates;
  tally.markers += r.markers;
  tally.floaters += r.floaters;
  tally.tagChips += r.tagChips;
  tally.loading += r.loading;
  tally.failures.push(...r.failures.map((f) => ({ screen: label, ...f })));
  tally.lows.push({ screen: label, elements: r.elements, scene: r.scene, lowest: r.lowest, lowestScene: r.lowestScene, skipped: r.skipped });
  ctx.check(`${label}: the walker measured some text`, r.elements > 0, `${r.elements} element(s)`);
  ctx.check(`${label}: every color and backdrop could be read`, r.unreadable.length === 0, JSON.stringify(r.unreadable));
  ctx.check(`${label}: every word and number measures at least ${MIN}:1 (${r.elements} elements, ${r.scene} over the scene)`, r.failures.length === 0, JSON.stringify(r.failures));
  return r;
}

// Taps that move the game on, each mirrored in the reducer beside the page. On a phone each turn change opens the
// handoff: onHandoff (when given) runs while it is open, then the handoff is dismissed.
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

async function tap(page, mm, { phone, onHandoff = null }) {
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
  } else if (turnEnds && phone) {
    await page.waitForSelector('dialog[data-handoff][open]', { timeout: 5000 });
    if (onHandoff) await onHandoff();
    await dismissHandoff(page);
  }
  if (now.phase !== 'end' && now.ts === 'draw') await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 });
  if (now.phase !== 'end' && now.ts === 'next') await page.waitForSelector('#draw-card', { state: 'detached', timeout: 5000 });
  await settle(page);
}

// At High: the 3D board has mounted and drawn its first frame, so the plates and markers can show. The wrapper says its daylight
// from the moment it mounts, before the world exists (plan 06.1-34 builds the world in stages after a 700 ms hold, and its first
// frame comes 2.2 to 4.4 s after Start), so data-daylight alone does not say the world is up: the canvas turns opaque in the
// world's onReady, on its first frame, and that is the signal the cinematic group waits for too.
async function worldUp(page) {
  await page.waitForFunction(
    () => {
      const w = document.querySelector('[data-camera-target][data-tier="high"]');
      const c = w === null ? null : w.querySelector('canvas');
      return w !== null && w.hasAttribute('data-daylight') && c !== null && c.style.opacity === '1';
    },
    null,
    { timeout: 20000 },
  );
}

// Opens the setup screen, sets the count, Quiz mode and Large text, walks setup when asked, and presses Start.
async function begin(ctx, page, game, { label, large, tally, walkSetup, phone, tier, onFirstHandoff = null }) {
  await page.getByRole('button', { name: String(game.numP), exact: true }).click();
  await setQuizMode(page, game.quiz === true);
  if (large) await page.getByRole('switch', { name: /large text/i }).click();
  await page.waitForSelector(`[data-screen="setup"][data-large-text="${large ? 'on' : 'off'}"]`, { timeout: 5000 });
  if (walkSetup) await walk(ctx, page, `${label} setup`, tally);
  await page.getByRole('button', { name: SETUP.start }).click();
  await page.waitForSelector('#draw-card', { state: 'attached' });
  if (phone) {
    await page.waitForSelector('dialog[data-handoff][open]', { timeout: 5000 });
    if (onFirstHandoff) await onFirstHandoff();
    await dismissHandoff(page);
  }
  if (tier === 'high') await worldUp(page);
  await settle(page);
}

// Opens a sheet with its button, walks it, and closes it again with its close button.
async function sheet(ctx, page, name, opener, label, tally) {
  await page.locator(opener).click();
  await page.waitForSelector(`dialog[data-sheet="${name}"][open]`, { timeout: 5000 });
  await walk(ctx, page, label, tally);
  await page.locator(`dialog[data-sheet="${name}"]`).getByRole('button', { name: PLAY.closeSheet, exact: true }).click();
  await page.waitForSelector(`dialog[data-sheet="${name}"]`, { state: 'detached', timeout: 5000 });
}

// The short game: setup, the first handoff, the deck, a question card in its first state, the later handoff, a drawn
// card with Pass to, the Journal sheet, the Settings sheet, then on to the end screen.
async function shortGame(ctx, game, preset, large, tier, tally) {
  const phone = preset === 'phone';
  const label = `${tier} ${preset} large ${large ? 'on' : 'off'}`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: tier });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await begin(ctx, page, game, { label, large, tally, walkSetup: true, phone, tier, onFirstHandoff: () => walk(ctx, page, `${label} handoff first turn`, tally) });
    const t = await unitPx(page, 't');
    const u = await unitPx(page, 'u');
    ctx.check(`${label}: the text unit is ${large ? '1.3333' : '1'} layout units`, Math.abs(t / u - (large ? 1.3333 : 1)) < 0.01, `t ${t}px, u ${u}px`);
    await walk(ctx, page, `${label} deck`, tally);

    let walkedQuestion = false;
    let walkedLater = false;
    let walkedDrawn = false;
    for (let n = 0; mm.state.phase === 'play'; n++) {
      if (n > 200) throw new Error('the short game did not end');
      const s = mm.state;
      if (!walkedQuestion && s.ts === 'question') {
        await walk(ctx, page, `${label} question first state`, tally);
        walkedQuestion = true;
      }
      if (!walkedDrawn && s.ts === 'next') {
        await walk(ctx, page, `${label} drawn card with Pass to`, tally);
        if (phone) await sheet(ctx, page, 'journal', '#journal-row', `${label} Journal sheet`, tally);
        await sheet(ctx, page, 'settings', '#settings-button', `${label} Settings sheet`, tally);
        walkedDrawn = true;
      }
      const onHandoff = phone && !walkedLater ? async () => {
        await walk(ctx, page, `${label} handoff later turn`, tally);
        walkedLater = true;
      } : null;
      await tap(page, mm, { phone, onHandoff });
    }
    ctx.check(`${label}: the short game passed a question card and a drawn card on the way`, walkedQuestion && walkedDrawn && (walkedLater || !phone));
    await walk(ctx, page, `${label} end`, tally);
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The trap game: play on until the trapped pilgrim's turn comes round, then walk the deck with its trapped line.
async function trappedDeck(ctx, game, preset, large, tier, tally) {
  const phone = preset === 'phone';
  const label = `${tier} ${preset} large ${large ? 'on' : 'off'}`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: tier });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await begin(ctx, page, game, { label, large, tally, walkSetup: false, phone, tier });
    for (let n = 0; !(mm.state.ts === 'draw' && mm.state.stuck[mm.state.cur]); n++) {
      if (n > 60 || mm.state.phase !== 'play') throw new Error('no trapped deck was reached');
      await tap(page, mm, { phone });
    }
    const shown = await page.locator('#draw-card').innerText();
    ctx.check(`${label}: the deck shows the trapped line`, shown.includes(String(mm.state.stuck[mm.state.cur])), JSON.stringify(shown));
    await walk(ctx, page, `${label} deck of a trapped pilgrim`, tally);
    ctx.check(`${label} trapped deck: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// Quiz mode: the first quiz card in its pick state, then answered right with Go deeper open.
async function quiz(ctx, game, preset, large, tier, tally) {
  const phone = preset === 'phone';
  const label = `${tier} ${preset} large ${large ? 'on' : 'off'}`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: tier });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await begin(ctx, page, game, { label, large, tally, walkSetup: false, phone, tier });
    for (const step of game.steps) {
      if (step.a !== 'draw' && step.a !== 'pass' && step.a !== 'cont') throw new Error(`the contrast group cannot play step ${JSON.stringify(step)}`);
      await tap(page, mm, { phone });
    }
    await page.waitForSelector('dialog[data-shell][data-card-state="pick"]', { timeout: 5000 });
    await walk(ctx, page, `${label} quiz pick`, tally);
    const right = mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(right).click();
    mm.answer(right);
    await page.waitForSelector('dialog[data-shell][data-quiz-result="correct"]', { timeout: 5000 });
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.goDeeper }).click();
    await page.waitForSelector('dialog[data-shell][data-card-state="deeper"]', { timeout: 5000 });
    const reveal = await walk(ctx, page, `${label} quiz reveal with Go deeper open`, tally);
    ctx.check(`${label} quiz reveal: the tag chips were measured (${reveal.tagChips} element(s))`, reveal.tagChips > 0, `${reveal.tagChips} element(s)`);
    ctx.check(`${label} quiz: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// ─── Phase 7 surfaces (plan 07-16, D-18) ───

// Turns Large text on from the setup screen's switch and waits for the root to show it.
async function largeOn(page, large) {
  if (!large) return;
  await page.getByRole('switch', { name: /large text/i }).click();
  await page.waitForSelector('[data-screen][data-large-text="on"]', { timeout: 5000 });
}

// The credits sheet that is open: walked at its top, then at its end (the body taken to the bottom).
async function walkCredits(ctx, page, label, tally) {
  await page.waitForSelector('dialog[data-sheet="credits"][open]', { timeout: 5000 });
  await walk(ctx, page, `${label} top`, tally, { quick: true });
  await page.evaluate(() => {
    const b = document.querySelector('dialog[data-sheet="credits"][open] [data-sheet-body]');
    b.scrollTop = b.scrollHeight;
  });
  await walk(ctx, page, `${label} end`, tally, { quick: true });
}

// Setup with the translation block (the phone and the wide arrangement), then the credits sheet from setup.
async function phase7Setup(ctx, preset, large, tier, tally) {
  const label = `${tier} ${preset} large ${large ? 'on' : 'off'} phase 7`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { graphics: tier, translation: 'default' });
  try {
    await page.waitForSelector('[data-translation-group]', { state: 'attached', timeout: 10000 });
    await largeOn(page, large);
    await settle(page);
    const block = await page.evaluate(() => document.querySelector('[data-setup-block="translation"] [data-translation-group]') !== null && document.querySelector('#setup-credits-link') !== null);
    ctx.check(`${label}: setup holds the picker and the Bible credits button`, block);
    await walk(ctx, page, `${label} setup with the translation block`, tally);
    await page.locator('#setup-credits-link').click();
    await walkCredits(ctx, page, `${label} credits sheet from setup`, tally);
    ctx.check(`${label} setup: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The offline note pill on setup: the worker script is held until the page stands, so the pill arrives on a settled screen and is
// walked while it is there (it stays 8 seconds).
async function phase7Note(ctx, preset, large, tier, tally) {
  const label = `${tier} ${preset} large ${large ? 'on' : 'off'} phase 7`;
  let release = () => {};
  const gate = new Promise((done) => {
    release = done;
  });
  const { page, context, errors } = await ctx.openPage(ctx, preset, {
    graphics: tier,
    translation: 'default',
    serviceWorkers: 'allow',
    offlineNote: 'unset',
    beforeGoto: async (_p, c) => c.route('**/sw.js', async (route) => {
      await gate;
      await route.continue();
    }),
  });
  try {
    await page.waitForSelector('[data-translation-group]', { state: 'attached', timeout: 10000 });
    await largeOn(page, large);
    await settle(page);
    release();
    await page.locator('[data-offline-note]').waitFor({ state: 'attached', timeout: 30000 });
    await walk(ctx, page, `${label} offline note on setup`, tally, { quick: true });
    const still = await page.locator('[data-offline-note]').count();
    ctx.check(`${label}: the offline note pill was on the page while it was walked`, still === 1, String(still));
    ctx.check(`${label} offline note: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    release();
    await context.close();
  }
}

// A card with a verse block and a difference note (Go deeper open), then Settings with the picker, then the credits sheet above it.
async function phase7Game(ctx, game, preset, large, tier, tally) {
  const phone = preset === 'phone';
  const label = `${tier} ${preset} large ${large ? 'on' : 'off'} phase 7`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: tier, translation: 'default' });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await begin(ctx, page, game, { label, large, tally, walkSetup: false, phone, tier });
    await replay(page, game, mm);
    await openDeeper(page);
    const shown = await page.evaluate(() => ({ verse: document.querySelectorAll('dialog[open] [data-verse-translation]').length, note: document.querySelectorAll('dialog[open] [data-diff-note]').length }));
    ctx.check(`${label}: the card shows a verse block and a difference note`, shown.verse >= 1 && shown.note >= 1, JSON.stringify(shown));
    await walk(ctx, page, `${label} Go deeper card with a verse block and a difference note`, tally);
    await continueCard(page);
    mm.cont();
    await page.waitForSelector('#draw-card', { state: 'attached', timeout: 5000 });
    await settle(page);
    await page.locator('#settings-button').click();
    await page.waitForSelector('dialog[data-sheet="settings"][open]', { timeout: 5000 });
    const picker = await page.evaluate(() => document.querySelector('dialog[data-sheet="settings"][open] [data-translation-group]') !== null);
    ctx.check(`${label}: the Settings sheet holds the picker`, picker);
    await walk(ctx, page, `${label} Settings sheet with the translation group`, tally);
    await page.locator('#settings-credits-link').click();
    await walkCredits(ctx, page, `${label} credits sheet above Settings`, tally);
    ctx.check(`${label} game: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The loading plate (plan 06.1-09, D-02): at High with the 3D chunk held back, the board area shows the storm backdrop
// and, 800 ms after it, a plate saying the board is coming. The plate is walked while it is up.
async function loadingPlate(ctx, preset, large, tally) {
  const label = `high ${preset} large ${large ? 'on' : 'off'}`;
  const HELD_MS = 6000;
  const hold = async (page) => {
    await page.route(/Board3D/, async (route) => {
      await new Promise((done) => setTimeout(done, HELD_MS));
      await route.continue().catch(() => {});
    });
  };
  const { page, context, errors } = await ctx.openPage(ctx, preset, { graphics: 'high', beforeGoto: hold });
  try {
    await page.waitForSelector('[data-screen="setup"]');
    if (large) await page.getByRole('switch', { name: /large text/i }).click();
    await page.getByRole('button', { name: SETUP.start }).click();
    await page.waitForSelector('[data-board-loading] [role="status"]', { timeout: 5000 });
    const r = await walk(ctx, page, `${label} loading plate`, tally);
    ctx.check(`${label} loading plate: the plate's words were measured (${r.loading} element(s))`, r.loading > 0, `${r.loading} element(s)`);
    ctx.check(`${label} loading plate: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The floater (plan 06.1-14): the "+n" of a right quiz answer's bonus, ACCENT on a LOW plate above the marker. It lives
// 900 ms while it rises and fades, so the page's animations are switched off (it stands at full opacity) and it is walked.
async function floater(ctx, game, preset, tally) {
  const phone = preset === 'phone';
  const label = `high ${preset} large off`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: true });
  try {
    const mm = mirror({ code: game.code, numP: game.numP, quiz: game.quiz });
    await begin(ctx, page, game, { label, large: false, tally, walkSetup: false, phone, tier: 'high' });
    for (const step of game.steps) {
      if (step.a !== 'draw' && step.a !== 'pass' && step.a !== 'cont') throw new Error(`the contrast group cannot play step ${JSON.stringify(step)}`);
      await tap(page, mm, { phone });
    }
    await page.waitForSelector('dialog[data-shell][data-card-state="pick"]', { timeout: 5000 });
    const right = mm.rightOption();
    await page.locator('dialog[open] [role="group"] button').nth(right).click();
    mm.answer(right);
    await page.waitForSelector('dialog[data-shell][data-quiz-result="correct"]', { timeout: 5000 });
    // Every animation and transition is cut to its end state first, so the floater stands at full opacity and no dialog is
    // caught half open; only the page's own styles are changed, never what the walker measures.
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
    await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.continue }).click();
    // The floater lives 900 ms and shows only while its pilgrim's marker is on the board, which the camera's glide to the next
    // pilgrim can end first: it is walked in the first frame that shows it, with no frame pair waited out before the walk.
    await page.waitForFunction(() => [...document.querySelectorAll('[data-floater]')].some((e) => e.style.visibility === 'visible'), null, { timeout: 8000, polling: 'raf' });
    const r = await walk(ctx, page, `${label} floater`, tally, { quick: true, now: true });
    ctx.check(`${label} floater: the floater's words were measured (${r.floaters} element(s))`, r.floaters > 0, `${r.floaters} element(s)`);
    ctx.check(`${label} floater: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// ─── Lightning frames (plan 06.1-19, task 2) ───

const WRAPPER = '[data-camera-target]';
// How long after a pulse the frames are read, in ms: the envelope rises in 60 ms and falls with a 380 ms time constant.
const FLASH_WINDOW_MS = 700;
const LIGHTNING_PULSES = 2;
const LIGHTNING_WAIT_MS = 45000;

// Runs in the page, from a requestAnimationFrame callback registered after the world's own, so each read is of the frame the
// world just drew. For each visible [data-plate] and [data-glass] element it keeps the brightest canvas pixel seen within
// FLASH_WINDOW_MS of a pulse (window.__lightning.peaks[key]) with the words that sit on that backing: their ink and the
// translucent layers from the word up to the element. A word with an opaque layer or an image between it and the element is
// not over the canvas, so it is not listed.
const LIGHTNING_PROBE = ({ sel, windowMs, pulses }) => {
  const wrap = document.querySelector(sel);
  const canvas = wrap.querySelector(':scope > canvas');
  const probe = document.createElement('canvas');
  const g = probe.getContext('2d', { willReadFrequently: true });
  const lut = new Float64Array(256);
  for (let v = 0; v < 256; v++) {
    const c = v / 255;
    lut[v] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }
  const parse = (str) => {
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(String(str).trim());
    if (!m) return null;
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a };
  };
  const wordsOn = (T) => {
    const words = [];
    for (const el of [T, ...T.querySelectorAll('*')]) {
      if (el instanceof SVGElement) continue;
      const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
      if (text === '') continue;
      const cs = getComputedStyle(el);
      const fg = parse(cs.color);
      if (fg === null || cs.visibility !== 'visible' || el.getBoundingClientRect().width < 2) continue;
      let opacity = 1;
      for (let a = el; a; a = a.parentElement) opacity *= parseFloat(getComputedStyle(a).opacity);
      const layers = [];
      let over = true;
      for (let a = el; a; a = a.parentElement) {
        const s = getComputedStyle(a);
        const bc = parse(s.backgroundColor);
        if ((s.backgroundImage && s.backgroundImage !== 'none') || bc === null || bc.a === 1) {
          over = false;
          break;
        }
        if (bc.a > 0) layers.push(bc);
        if (a === T) break;
      }
      if (over) words.push({ text: text.slice(0, 30), ink: { ...fg, a: fg.a * opacity }, layers });
    }
    return words;
  };
  const rec = { stop: false, done: false, pulses: 0, frames: 0, peaks: {}, skippedBlank: 0 };
  window.__lightning = rec;
  let last = Number(wrap.getAttribute('data-flash-count') ?? '0');
  let flashAt = null;
  const tick = (now) => {
    if (rec.stop) return;
    requestAnimationFrame(tick);
    const n = Number(wrap.getAttribute('data-flash-count') ?? '0');
    if (n > last) {
      rec.pulses += n - last;
      last = n;
      flashAt = now;
    }
    if (flashAt === null) return;
    if (now - flashAt > windowMs) {
      if (rec.pulses >= pulses) rec.done = true;
      return;
    }
    rec.frames += 1;
    const c = canvas.getBoundingClientRect();
    const kx = canvas.width / c.width;
    const ky = canvas.height / c.height;
    let glass = 0;
    for (const T of document.querySelectorAll('[data-plate], [data-glass]')) {
      const isPlate = T.hasAttribute('data-plate');
      const key = isPlate ? `plate ${T.getAttribute('data-plate')}` : `glass ${glass++} ${T.tagName.toLowerCase()}`;
      const cs = getComputedStyle(T);
      const r = T.getBoundingClientRect();
      if (cs.visibility !== 'visible' || parseFloat(cs.opacity) < 0.98 || r.width < 2 || r.height < 2) continue;
      const x0 = Math.max(c.left, r.left - 16);
      const y0 = Math.max(c.top, r.top - 16);
      const x1 = Math.min(c.right, r.right + 16);
      const y1 = Math.min(c.bottom, r.bottom + 16);
      if (x1 <= x0 || y1 <= y0) continue;
      const sx = Math.floor((x0 - c.left) * kx);
      const sy = Math.floor((y0 - c.top) * ky);
      const sw = Math.max(1, Math.min(canvas.width - sx, Math.ceil((x1 - x0) * kx)));
      const sh = Math.max(1, Math.min(canvas.height - sy, Math.ceil((y1 - y0) * ky)));
      const f = Math.min(1, Math.sqrt(1.2e6 / (sw * sh)));
      probe.width = Math.max(1, Math.round(sw * f));
      probe.height = Math.max(1, Math.round(sh * f));
      g.drawImage(canvas, sx, sy, sw, sh, 0, 0, probe.width, probe.height);
      const d = g.getImageData(0, 0, probe.width, probe.height).data;
      let best = -1;
      let at = 0;
      let any = 0;
      for (let i = 0; i < d.length; i += 4) {
        any += d[i] + d[i + 1] + d[i + 2];
        const l = 0.2126 * lut[d[i]] + 0.7152 * lut[d[i + 1]] + 0.0722 * lut[d[i + 2]];
        if (l > best) {
          best = l;
          at = i;
        }
      }
      if (any === 0) {
        rec.skippedBlank += 1;
        continue;
      }
      const old = rec.peaks[key];
      if (old === undefined) rec.peaks[key] = { key, kind: isPlate ? 'plate' : 'glass', lum: best, pixel: { r: d[at], g: d[at + 1], b: d[at + 2], a: 1 }, words: wordsOn(T), frames: 1 };
      else {
        old.frames += 1;
        if (best > old.lum) {
          old.lum = best;
          old.pixel = { r: d[at], g: d[at + 1], b: d[at + 2], a: 1 };
        }
      }
    }
  };
  requestAnimationFrame(tick);
};

const hex2 = (c) => '#' + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

// The ratio of one word against the sampled pixel, and its floor: the worst of a white and a black pixel behind the same
// layers (the rule the walker applies). Both go through src/ui/contrast.js.
function judgeWord(word, pixel) {
  let bg = pixel;
  for (let i = word.layers.length - 1; i >= 0; i--) bg = flatten(word.layers[i], bg);
  const sampled = ratio(flatten(word.ink, bg), bg);
  let floorBack = 'scene';
  for (let i = word.layers.length - 1; i >= 0; i--) floorBack = { color: hex2(word.layers[i]), alpha: word.layers[i].a, over: floorBack };
  const floor =
    word.layers.length > 0
      ? worstCase(word.ink, floorBack, word.text)
      : Math.min(...[{ r: 255, g: 255, b: 255, a: 1 }, { r: 0, g: 0, b: 0, a: 1 }].map((p) => ratio(flatten(word.ink, p), p)));
  return { sampled, floor };
}

async function lightning(ctx, preset, game, tally) {
  const label = `high ${preset} lightning`;
  const { page, context, errors } = await ctx.openPage(ctx, preset, { seed: game.code, graphics: 'high', motion: true });
  try {
    await startGame(page, { pilgrims: game.numP, quiz: game.quiz });
    await worldUp(page);
    await page.waitForFunction(() => document.querySelector('[data-camera-target]')?.getAttribute('data-shot') === 'none', null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const daylight = await page.evaluate((sel) => Number(document.querySelector(sel)?.getAttribute('data-daylight')), WRAPPER);
    await page.evaluate(LIGHTNING_PROBE, { sel: WRAPPER, windowMs: FLASH_WINDOW_MS, pulses: LIGHTNING_PULSES });
    await page.waitForFunction(() => window.__lightning.done === true, null, { timeout: LIGHTNING_WAIT_MS }).catch(() => {});
    const rec = await page.evaluate(() => {
      window.__lightning.stop = true;
      return window.__lightning;
    });
    const rows = [];
    let lowest = null;
    let lowestFloor = null;
    for (const peak of Object.values(rec.peaks)) {
      for (const word of peak.words) {
        const { sampled, floor } = judgeWord(word, peak.pixel);
        rows.push({ key: peak.key, text: word.text, pixel: hex2(peak.pixel), sampled: Number(sampled.toFixed(2)), floor: Number(floor.toFixed(2)) });
        if (lowest === null || sampled < lowest.sampled) lowest = rows[rows.length - 1];
        if (lowestFloor === null || floor < lowestFloor) lowestFloor = floor;
      }
    }
    const peaks = Object.values(rec.peaks);
    const brightest = peaks.length ? Math.max(...peaks.map((p) => p.lum)) : 0;
    const below = rows.filter((r) => r.sampled < MIN);
    const underFloor = rows.filter((r) => r.sampled < r.floor - 0.01);
    ctx.detail[`lightning ${preset}`] = {
      daylight,
      pulses: rec.pulses,
      frames: rec.frames,
      backings: peaks.length,
      words: rows.length,
      brightestPixelLuminance: Number(brightest.toFixed(3)),
      lowestSampled: lowest,
      lowestFloor: lowestFloor === null ? null : Number(lowestFloor.toFixed(2)),
    };
    tally.lightning[preset] = ctx.detail[`lightning ${preset}`];
    ctx.check(`${label}: the page is at daylight 0.08 on the first turn (${daylight})`, daylight <= 0.4, String(daylight));
    ctx.check(`${label}: at least one lightning frame was sampled (${rec.pulses} pulse(s), ${rec.frames} frame(s) read, ${rec.skippedBlank} blank)`, rec.pulses >= 1 && rec.frames >= 1, JSON.stringify(ctx.detail[`lightning ${preset}`]));
    ctx.check(`${label}: plates and panels were sampled (${peaks.filter((p) => p.kind === 'plate').length} plate(s), ${peaks.filter((p) => p.kind === 'glass').length} panel(s)) with ${rows.length} word(s) on them`, peaks.some((p) => p.kind === 'plate') && peaks.some((p) => p.kind === 'glass' && p.words.length > 0) && rows.length >= 3, JSON.stringify(ctx.detail[`lightning ${preset}`]));
    ctx.check(`${label}: every word behind the brightest lightning pixel reaches ${MIN}:1 (lowest ${lowest ? lowest.sampled : 'none'})`, rows.length > 0 && below.length === 0, JSON.stringify(below.slice(0, 5)));
    ctx.check(`${label}: no sampled ratio is under the worst-case floor the walker used (lowest floor ${lowestFloor === null ? 'none' : lowestFloor.toFixed(2)})`, underFloor.length === 0, JSON.stringify(underFloor.slice(0, 5)));
    ctx.check(`${label}: no page or console error`, errors.length === 0, errors.join(' | '));
    if (process.env.CONTRAST_NOTES) console.log(JSON.stringify({ lightningRows: { preset, rows } }));
  } finally {
    await context.close();
  }
}

// The board labels SVGBoard draws are more than this many; fewer means the selector missed them.
const LEAST_LABELS = 25;

// '#0a0608' to 'rgb(10, 6, 8)', the form getComputedStyle reports.
const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

// On the phone, after Start: every board label's computed stroke, stroke width and paint order.
async function boardHalo(ctx) {
  const label = 'phone board';
  const { page, context, errors } = await ctx.openPage(ctx, 'phone');
  try {
    await startGame(page, { pilgrims: 4 });
    await settle(page);
    const labels = await page.evaluate(() =>
      [...document.querySelectorAll('[data-camera-target] svg text')]
        .filter((t) => /[A-Za-z0-9]/.test(t.textContent) && !t.closest('g[data-token]'))
        .map((t) => {
          const cs = getComputedStyle(t);
          return { text: t.textContent, stroke: cs.stroke, width: cs.strokeWidth, order: cs.paintOrder };
        }),
    );
    const want = rgb(HALO);
    const bad = labels.filter((l) => l.stroke !== want || l.width !== '2.5px' || l.order.split(' ')[0] !== 'stroke');
    ctx.check(`${label}: more than ${LEAST_LABELS} board labels were read`, labels.length > LEAST_LABELS, `${labels.length} label(s)`);
    ctx.check(
      `${label}: every board label has the ${HALO} halo stroke, 2.5px wide, with paint-order stroke in its computed style (${labels.length} labels)`,
      labels.length > 0 && bad.length === 0,
      JSON.stringify(bad.slice(0, 5)),
    );
    ctx.check(`${label}: no page error`, errors.length === 0, errors.join(' | '));
  } finally {
    await context.close();
  }
}

// The group records where each case starts in its check count (detail.caseStarts) and, on a throw, the case and the
// contrast.mjs line that was waiting (detail.threwIn): quick task 261213-ht7's three timeouts could not be placed in a case.
export default async function contrast(base) {
  let counted = 0;
  const ctx = { ...base, check: (...a) => { counted++; return base.check(...a); } };
  const caseStarts = [];
  base.detail.caseStarts = caseStarts;
  const inCase = async (label, run) => {
    caseStarts.push([label, counted]);
    try {
      await run();
    } catch (e) {
      const at = String((e && e.stack) || '').split(/\r?\n/).find((l) => l.includes('contrast.mjs')) || null;
      base.detail.threwIn = { label, checksBefore: counted, at: at === null ? null : at.trim() };
      throw e;
    }
  };
  await inCase('boardHalo', () => boardHalo(ctx));
  const short = findScenario('shortGame');
  const trap = findScenario('trap');
  const bonus = findScenario('quizBonus');
  if (!short || !trap || !bonus) throw new Error('a scenario was not found');
  const tally = { screens: 0, elements: 0, scene: 0, plates: 0, markers: 0, floaters: 0, tagChips: 0, loading: 0, failures: [], lows: [], lightning: {} };
  for (const tier of ['classic', 'high']) {
    for (const preset of ['phone', 'projector']) {
      for (const large of [false, true]) {
        const at = `${tier} ${preset} large ${large ? 'on' : 'off'}`;
        await inCase(`${at} shortGame`, () => shortGame(ctx, short, preset, large, tier, tally));
        await inCase(`${at} trappedDeck`, () => trappedDeck(ctx, trap, preset, large, tier, tally));
        await inCase(`${at} quiz`, () => quiz(ctx, bonus, preset, large, tier, tally));
      }
    }
  }
  // Phase 7 (plan 07-16): a short seeded game that reaches the first card with a difference note.
  const diffGame = findCardGame((c) => deeperRefs(c).has('Acts 13:48'), false);
  if (!diffGame) throw new Error('no seeded game reaches a card with a difference note');
  const before7 = tally.screens;
  for (const tier of ['classic', 'high']) {
    for (const preset of ['phone', 'projector']) {
      for (const large of [false, true]) {
        const at = `${tier} ${preset} large ${large ? 'on' : 'off'}`;
        await inCase(`${at} phase7 setup`, () => phase7Setup(ctx, preset, large, tier, tally));
        await inCase(`${at} phase7 note`, () => phase7Note(ctx, preset, large, tier, tally));
        await inCase(`${at} phase7 game`, () => phase7Game(ctx, diffGame, preset, large, tier, tally));
      }
    }
  }
  const phase7Screens = tally.screens - before7;
  ctx.check(`the Phase 7 walk covered at least ${LEAST_PHASE7} screens`, phase7Screens >= LEAST_PHASE7, `${phase7Screens} screens`);
  for (const preset of ['phone', 'projector']) {
    for (const large of [false, true]) await inCase(`${preset} loadingPlate large ${large ? 'on' : 'off'}`, () => loadingPlate(ctx, preset, large, tally));
    await inCase(`${preset} floater`, () => floater(ctx, bonus, preset, tally));
    await inCase(`${preset} lightning`, () => lightning(ctx, preset, short, tally));
  }
  ctx.check(`the walk covered at least ${LEAST_SCREENS} screens`, tally.screens >= LEAST_SCREENS, `${tally.screens} screens`);
  ctx.check(`the walk measured at least ${LEAST_ELEMENTS} text elements`, tally.elements >= LEAST_ELEMENTS, `${tally.elements} elements`);
  ctx.check(`the walk judged at least ${LEAST_SCENE} text elements over the scene`, tally.scene >= LEAST_SCENE, `${tally.scene} elements`);
  ctx.check(`the walk measured space plates, pilgrim markers, a floater and the loading plate`, tally.plates > 0 && tally.markers > 0 && tally.floaters > 0 && tally.loading > 0, `${tally.plates} plate, ${tally.markers} marker, ${tally.floaters} floater, ${tally.loading} loading element(s)`);
  const lowest = tally.lows.filter((l) => l.lowest !== null).sort((a, b) => a.lowest.ratio - b.lowest.ratio)[0] || null;
  const lowestScene = tally.lows.filter((l) => l.lowestScene !== null).sort((a, b) => a.lowestScene.ratio - b.lowestScene.ratio)[0] || null;
  console.log(JSON.stringify({ contrast: { tiers: ['classic', 'high'], screens: tally.screens, elements: tally.elements, overScene: tally.scene, plates: tally.plates, markers: tally.markers, floaters: tally.floaters, tagChips: tally.tagChips, loading: tally.loading, min: MIN, failed: tally.failures.length, lowest, lowestScene, lightning: tally.lightning, failures: tally.failures } }));
  if (process.env.CONTRAST_NOTES) console.log(JSON.stringify({ notes: tally.lows }));
}
