// Device presets and page helpers for the e2e check groups. Every group imports from here through ctx.
// The page under test is the real production build served by e2e/run.mjs.
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETUP, PLAY, QUESTION_UI } from '../../src/content/copy.js';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
export const BASE = '/';

// The Content Security Policy and Permissions-Policy of https://pilgrims.519green.net (Phase 8, D-17, D-18). They live here
// once: the local e2e server sends them, the headers group compares the live origin with them, and src/deploy.vhost.test.js
// fails when deploy/nginx/pilgrims.vhost.conf carries a different byte. Never loosen the CSP to make a check pass: if the
// app needs another source, add that exact source and no more. frame-ancestors only works as a header, which is how it is sent.
export const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
export const PERMISSIONS_POLICY = 'camera=(), microphone=(), geolocation=(), payment=(), usb=()';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

// A production build of the repository. Child process, not vite.build(): the dev React bundle must never be what gets
// tested. sha (when given) becomes GITHUB_SHA, so the setup footer shows its first 7 characters, as on the live site.
// outDir (when given) is the folder to build into; otherwise a fresh temporary folder. env (when given) is merged into the
// child's environment after NODE_ENV (the moved group passes PPP_BASE this way, never on a command line). config (when
// given) is a Vite config file path, relative to the repository, built instead of vite.config.js. Returns the folder.
export function buildSite({ sha, outDir, env: extraEnv, config } = {}) {
  const dir = outDir || join(mkdtempSync(join(tmpdir(), 'ppp-site-')), 'dist');
  const viteBin = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const env = { ...process.env, NODE_ENV: 'production' };
  if (sha !== undefined) env.GITHUB_SHA = sha;
  if (extraEnv !== undefined) Object.assign(env, extraEnv);
  const args = [viteBin, 'build'];
  if (config !== undefined) args.push('--config', resolve(ROOT, config));
  args.push('--outDir', dir, '--emptyOutDir', '--logLevel', 'silent');
  execFileSync(process.execPath, args, { cwd: ROOT, env, stdio: 'pipe' });
  return dir;
}

// Serves one build folder on 127.0.0.1 at base (BASE, '/', unless the caller names another, as the moved group does for the old
// address), and refuses any path that resolves outside the folder. notFoundPage (a file name in the current folder) is what a
// missing file under base answers with, still status 404, as GitHub Pages does with 404.html; null keeps the plain 404.
// switchTo(dir) replaces the folder, so one origin can serve build A and then build B, as a deploy does.
// sw.js and index.html are sent with Cache-Control no-cache (the browser must ask again each time, as it does for a
// worker update check); everything else with no-store. Every response, the misses included, carries the agreed
// Content-Security-Policy and Permissions-Policy (CSP, PERMISSIONS_POLICY), so every e2e group runs under the policy the
// new origin sends.
// Returns { baseUrl, switchTo(dir), close() }.
export async function serveSwitchable(dirA, { base = BASE, notFoundPage = null } = {}) {
  let root = resolve(dirA);
  const policy = { 'content-security-policy': CSP, 'permissions-policy': PERMISSIONS_POLICY };
  const server = createServer((req, res) => {
    const miss = (code) => {
      res.writeHead(code, { 'content-type': 'text/plain', ...policy });
      res.end(String(code));
    };
    const missingFile = () => {
      const page = notFoundPage === null ? null : resolve(root, notFoundPage);
      if (page === null || !existsSync(page) || !statSync(page).isFile()) return miss(404);
      res.writeHead(404, { 'content-type': TYPES['.html'], 'cache-control': 'no-store', ...policy });
      res.end(readFileSync(page));
    };
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    } catch {
      return miss(400);
    }
    if (!path.startsWith(base)) return miss(404);
    const here = root;
    let file = resolve(here, path.slice(base.length));
    if (file !== here && !file.startsWith(here + sep)) return miss(404);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file) || !statSync(file).isFile()) return missingFile();
    const name = basename(file);
    const cache = name === 'sw.js' || name === 'index.html' ? 'no-cache' : 'no-store';
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': cache, ...policy });
    res.end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return {
    baseUrl: `http://127.0.0.1:${server.address().port}${base}`,
    switchTo(dir) {
      root = resolve(dir);
    },
    close: () => new Promise((ok) => server.close(ok)),
  };
}

const PHONE_INSETS = { top: 47, bottom: 34, left: 0, right: 0 };
const mobile = (width, height, deviceScaleFactor, insets) => ({ width, height, deviceScaleFactor, isMobile: true, hasTouch: true, ...(insets ? { insets } : {}) });
const desktop = (width, height) => ({ width, height, deviceScaleFactor: 1, isMobile: false, hasTouch: false });

// The seven viewports of the Phase 6 UI-SPEC "Verification Hooks". Only the 390 by 844 phone carries safe-area insets.
export const PRESETS = {
  phone: mobile(390, 844, 3, PHONE_INSETS),
  phoneSmall: mobile(320, 568, 2),
  phoneWide: mobile(844, 390, 3),
  shortWide: mobile(667, 375, 2),
  tablet: mobile(768, 1024, 2),
  laptop: desktop(1366, 650),
  projector: desktop(1920, 1080),
};

// Opens a fresh browser context for one preset and loads the app.
// Returns { page, context, cdp, errors }; errors collects page errors and console errors.
// init: a function or script source run in the page before any of its own scripts (addInitScript), applied before
// the first navigation.
// serviceWorkers: 'block' (the default, so every group tests the page and not a cached copy) or 'allow' (update checks).
// graphics: the stored Graphics choice (ppp:graphics) the app finds on its first load. 'classic' by default, because
// the existing groups assert the SVG board and the Phase 6 camera; a group that wants the 3D road passes 'high' or
// 'low', and 'auto' removes the key. The value is written once per page (the page's own sessionStorage remembers that
// it was), so a reload inside the same page keeps whatever the app stored since. run.mjs hands the groups a ctx.openPage that
// fills in the --graphics flag's value (classic when the flag is absent) for a call that gives no graphics of its own.
// offlineNote: the stored one-time offline note flag (ppp:offline-note, D-14) the app finds on its first load. 'shown' by
// default, so no group but the offline group ever sees the note over its own checks; 'unset' removes the key, for the
// group that checks the note itself. Written in the same once-per-page init script as the graphics pin.
// translation: the stored Bible translation (ppp:translation, D-09) the app finds on its first load. 'bsb' by default, so every
// existing group keeps reading the BSB words it checks against and only the translation groups see the NET (the app's own
// default); 'kjv' and 'net' pin that choice, and 'default' removes the key, for the group that checks the first-visit default
// itself. Written in the same once-per-page init script as the graphics pin. run.mjs fills the --translation flag's value
// (bsb when the flag is absent) for a call that gives no translation of its own.
// beforeGoto: an async function (page, context) run after the page is made and before the first navigation, for routes and
// request listeners that must exist before the app's own first requests (the idle prefetch of the 3D chunk starts at load).
export async function openPage(ctx, presetName, { seed, motion = false, query = '', init, serviceWorkers = 'block', graphics = 'classic', offlineNote = 'shown', translation = 'bsb', beforeGoto } = {}) {
  const preset = PRESETS[presetName];
  if (!preset) throw new Error(`unknown preset: ${presetName}`);
  if (serviceWorkers !== 'block' && serviceWorkers !== 'allow') throw new Error(`serviceWorkers must be 'block' or 'allow': ${serviceWorkers}`);
  if (!['auto', 'high', 'low', 'classic'].includes(graphics)) throw new Error(`graphics must be auto, high, low or classic: ${graphics}`);
  if (offlineNote !== 'shown' && offlineNote !== 'unset') throw new Error(`offlineNote must be 'shown' or 'unset': ${offlineNote}`);
  if (!['bsb', 'kjv', 'net', 'default'].includes(translation)) throw new Error(`translation must be bsb, kjv, net or default: ${translation}`);
  const context = await ctx.browser.newContext({
    viewport: { width: preset.width, height: preset.height },
    deviceScaleFactor: preset.deviceScaleFactor,
    isMobile: preset.isMobile,
    hasTouch: preset.hasTouch,
    reducedMotion: motion ? 'no-preference' : 'reduce',
    serviceWorkers,
  });
  const page = await context.newPage();
  await page.addInitScript(({ choice, note, bible }) => {
    try {
      if (sessionStorage.getItem('ppp-e2e-graphics-pinned')) return;
      sessionStorage.setItem('ppp-e2e-graphics-pinned', '1');
      if (choice === 'auto') localStorage.removeItem('ppp:graphics');
      else localStorage.setItem('ppp:graphics', choice);
      if (note === 'unset') localStorage.removeItem('ppp:offline-note');
      else localStorage.setItem('ppp:offline-note', 'shown');
      if (bible === 'default') localStorage.removeItem('ppp:translation');
      else localStorage.setItem('ppp:translation', bible);
    } catch {
      // storage blocked: the app reads auto and shows the note once
    }
  }, { choice: graphics, note: offlineNote, bible: translation });
  // Every page records Content Security Policy violations: window.__pppCsp holds "<violatedDirective> <blockedURI>" per event,
  // and each one is also a console error ("CSP violation: ..."), so the errors collector of every group sees it (D-17).
  await page.addInitScript(() => {
    if (!Array.isArray(window.__pppCsp)) window.__pppCsp = [];
    document.addEventListener('securitypolicyviolation', (e) => {
      const text = `${e.violatedDirective} ${e.blockedURI}`;
      window.__pppCsp.push(text);
      console.error(`CSP violation: ${text}`);
    });
  });
  if (init !== undefined) await page.addInitScript(init);
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  const cdp = await context.newCDPSession(page);
  if (preset.insets) {
    try {
      await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: preset.insets });
    } catch {
      errors.push('safe-area override unavailable');
    }
  }
  if (beforeGoto !== undefined) await beforeGoto(page, context);
  const url = ctx.baseUrl + (seed ? `?seed=${seed}` : '') + query;
  await page.goto(url, { waitUntil: 'load' });
  return { page, context, cdp, errors };
}

// When the pass-the-device screen is open: wait out its short guard time, tap it and wait until it is gone.
// Otherwise does nothing (the screen only exists in builds that have it).
// The guard runs 400ms from the handoff's first painted frame (user decision 2A), and a cold first frame can come 260 to
// 350ms after the dialog opens, so a tap 450ms after it opened may still be refused. A refused tap does nothing, so
// this taps again (up to six times) until the handoff closes.
export async function dismissHandoff(page) {
  const handoff = page.locator('dialog[data-handoff][open]');
  if ((await handoff.count()) === 0) return;
  await page.waitForTimeout(450);
  for (let i = 0; i < 6; i++) {
    if ((await handoff.count()) === 0) return;
    await handoff.first().click({ timeout: 2000 }).catch(() => {});
    const gone = await handoff.first().waitFor({ state: 'detached', timeout: i === 5 ? 5000 : 250 }).then(() => true, () => false);
    if (gone) return;
  }
}

// Leaves the Quiz mode switch on the setup screen in the wanted state, whatever the default is: reads aria-checked and
// taps the switch only when it differs (Quiz mode starts on, D-14).
export async function setQuizMode(page, on) {
  const sw = page.getByRole('switch', { name: /quiz mode/i });
  const checked = (await sw.getAttribute('aria-checked')) === 'true';
  if (checked !== (on === true)) await sw.click();
}

// Picks the pilgrim count, sets Quiz mode to the wanted state (off unless asked) and Large text on when asked, presses
// Start and waits for the draw button.
export async function startGame(page, { pilgrims = 2, quiz = false, large = false } = {}) {
  await page.getByRole('button', { name: String(pilgrims), exact: true }).click();
  await setQuizMode(page, quiz);
  if (large) await page.getByRole('switch', { name: /large text/i }).click();
  await page.getByRole('button', { name: SETUP.start }).click();
  await page.waitForSelector('#draw-card', { state: 'attached' });
  // The board is a lazy chunk on the 3D tiers: until it loads the play screen shows its loading board, which has no
  // [data-camera-target]. Every board (Classic, High or Low) carries that attribute, so a group that reads the board after
  // Start finds it on every tier. A chunk that never loads ends on the Classic board, which has it too.
  await page.waitForSelector('[data-camera-target]', { state: 'attached', timeout: 20000 }).catch(() => {});
  await dismissHandoff(page);
}

export async function draw(page) {
  await page.locator('#draw-card').click();
}

// Clicks the first visible button that passes the turn (its label is PLAY.passTo with the next pilgrim's name).
export async function passTurn(page) {
  const prefix = PLAY.passTo('');
  const starts = (t) => t.trimStart().startsWith(prefix);
  const buttons = page.locator('button:visible');
  const n = await buttons.count();
  for (let i = 0; i < n; i++) {
    const b = buttons.nth(i);
    if (starts(await b.innerText())) {
      await b.click();
      await dismissHandoff(page);
      return;
    }
  }
  throw new Error('no pass button is visible');
}

// Clicks Continue inside the open question dialog, then dismisses the pass-the-device screen if one appears.
export async function continueCard(page) {
  await page.locator('dialog[open]').getByRole('button', { name: QUESTION_UI.continue }).click();
  await dismissHandoff(page);
}

// Relative luminance (0 black to 1 white) of the pixels in a clip of the page: { mean, variance, min, max }. The clip is
// a page.screenshot (the composited page, so a WebGL canvas is included without preserveDrawingBuffer), decoded inside
// the page with createImageBitmap and a 2D canvas; no new dependency. clip is { x, y, width, height } in CSS px.
export async function samplePixels(page, clip) {
  const png = await page.screenshot({ clip, type: 'png' });
  return page.evaluate(async (b64) => {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    g.drawImage(bitmap, 0, 0);
    const data = g.getImageData(0, 0, canvas.width, canvas.height).data;
    const lin = (v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    let sum = 0;
    let sumSq = 0;
    let min = 1;
    let max = 0;
    const n = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      const y = 0.2126 * lin(data[i]) + 0.7152 * lin(data[i + 1]) + 0.0722 * lin(data[i + 2]);
      sum += y;
      sumSq += y * y;
      if (y < min) min = y;
      if (y > max) max = y;
    }
    const mean = sum / n;
    return { mean, variance: Math.max(0, sumSq / n - mean * mean), min, max };
  }, png.toString('base64'));
}

// Pixel value of one --u or --t unit, measured with a hidden probe child of [data-screen] (body when there is none).
export async function unitPx(page, name) {
  const v = name === 't' || name === '--t' ? '--t' : '--u';
  return page.evaluate((cssVar) => {
    const host = document.querySelector('[data-screen]') || document.body;
    const probe = document.createElement('div');
    probe.style.cssText = `position:absolute;visibility:hidden;height:0;width:calc(100 * var(${cssVar}))`;
    host.appendChild(probe);
    const px = probe.getBoundingClientRect().width / 100;
    probe.remove();
    return px;
  }, v);
}
