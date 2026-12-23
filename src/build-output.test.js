import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BANNED_PHRASES, normalize } from './test-utils/bannedPhrases.js';
import { fold, loadSources } from './test-utils/sources.js';
import { CITES, POOL, QUESTIONS } from './content/questions.js';
import { verseText } from './content/translations.js';
import { verses as bsbVerses } from './content/verses/bsb.js';
import { verses as kjvVerses } from './content/verses/kjv.js';
import { verses as netVerses } from './content/verses/net.js';

const BASE = '/';
const VITE_BIN = join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
let out;

beforeAll(() => {
  out = mkdtempSync(join(tmpdir(), 'ppp-dist-'));
  // Child process, not vite.build(): Vitest sets NODE_ENV=test, which would ship the dev React bundle.
  execFileSync(process.execPath, [VITE_BIN, 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'silent'], {
    env: { ...process.env, NODE_ENV: 'production' },
    stdio: 'pipe',
  });
}, 120_000);

afterAll(() => rmSync(out, { recursive: true, force: true }));

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);

const htmlUrls = () => {
  const html = readFileSync(join(out, 'index.html'), 'utf8');
  return [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
};

const cssUrls = () =>
  walk(out)
    .filter((p) => p.endsWith('.css'))
    .flatMap((f) =>
      [...readFileSync(f, 'utf8').matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)].map((m) => m[1]));

const ORIGIN = 'https://pilgrims.519green.net';
const MANIFEST_URL = `${ORIGIN}${BASE}manifest.webmanifest`;
const readManifest = () => JSON.parse(readFileSync(join(out, 'manifest.webmanifest'), 'utf8'));
const underBase = (u) => u.origin === ORIGIN && u.pathname.startsWith(BASE);
const png = (file) => {
  const b = readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), colorType: b[25], hasTrns: b.includes(Buffer.from('tRNS')) };
};
const opaque = (p) => !(p.hasTrns || p.colorType === 4 || p.colorType === 6);
const fileUnderBase = (url) => join(out, decodeURIComponent(new URL(url).pathname.slice(BASE.length)));

// An emergency kill-switch deploy flips this together with KILL_SWITCH in vite.config.js
// (the two-key procedure in docs/PWA.md), so a single accidental flip fails CI.
const EXPECT_KILL_SWITCH = false;

describe('production build output', () => {
  // At the '/' base a plain startsWith(BASE) is true of every path, so the check names what must not happen: a protocol-relative
  // '//host/x' URL, and any scheme ('http:', 'https:', 'data:').
  it('index.html references only same-origin root-relative URLs', () => {
    const urls = htmlUrls();
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) {
      expect(u.startsWith('/'), `${u} starts with /`).toBe(true);
      expect(u.startsWith('//'), `${u} is protocol-relative`).toBe(false);
      expect(/^[A-Za-z][A-Za-z0-9+.-]*:/.test(u), `${u} carries a scheme`).toBe(false);
    }
  });

  it('no built file mentions fonts.googleapis.com, and no built CSS holds a protocol-relative url()', () => {
    for (const f of walk(out).filter((p) => /\.(html|css|js)$/.test(p))) {
      const t = readFileSync(f, 'utf8');
      expect(t.includes('fonts.googleapis.com'), f).toBe(false);
    }
    for (const f of walk(out).filter((p) => p.endsWith('.css'))) {
      expect(/url\(\s*["']?\/\//.test(readFileSync(f, 'utf8')), f).toBe(false);
    }
  });

  it('no built html, css, js or webmanifest file names the old project-site base', () => {
    const hits = [];
    for (const f of walk(out).filter((p) => /\.(html|css|js|webmanifest)$/.test(p))) {
      if (readFileSync(f, 'utf8').includes('/pilgrims-predestined-path/')) hits.push(f.slice(out.length));
    }
    expect(hits).toEqual([]);
  });

  it('every root-relative URL in index.html and built CSS names a file in the build output', () => {
    const urls = [...htmlUrls(), ...cssUrls()].filter((u) => u.startsWith('/') && !u.startsWith('//'));
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) expect(existsSync(join(out, u.slice(BASE.length))), u).toBe(true);
  });

  it('index.html loads its script and stylesheet from content-hashed names', () => {
    const urls = htmlUrls();
    expect(urls.some((u) => /^\/assets\/index-[A-Za-z0-9_-]+\.js$/.test(u))).toBe(true);
    expect(urls.some((u) => /^\/assets\/index-[A-Za-z0-9_-]+\.css$/.test(u))).toBe(true);
  });
});

describe('PWA build output', () => {
  it('manifest scope, start_url and id stay under the base path', () => {
    const m = readManifest();
    expect(m.scope, 'scope').toBe('/');
    expect(m.start_url, 'start_url').toBe('/');
    expect(m.id, 'id').toBe('/');
    expect(underBase(new URL(m.scope, MANIFEST_URL)), 'scope').toBe(true);
    expect(underBase(new URL(m.start_url, MANIFEST_URL)), 'start_url').toBe(true);
    // id resolves against the origin, not the manifest URL (RESEARCH Pitfall 3)
    expect(underBase(new URL(m.id, ORIGIN)), 'id').toBe(true);
    expect(m.display).toBe('standalone');
  });

  it('manifest carries the decided name, description, colors and orientation', () => {
    const m = readManifest();
    expect(m.name).toBe("The Pilgrim's Predestined Path");
    expect(m.short_name).toBe("Pilgrim's Path");
    expect(m.description).toBe('A board game of Reformed theology for 2 to 4 players on one screen');
    expect(m.theme_color).toBe('#0a0608');
    expect(m.background_color).toBe('#0a0608');
    expect(m.orientation).toBe('any');
    expect(m).not.toHaveProperty('screenshots');
  });

  it('manifest declares 192, 512 any and a separate 512 maskable icon at the right size', () => {
    const icons = readManifest().icons.map((i) => ({ ...i, url: new URL(i.src, MANIFEST_URL) }));
    for (const i of icons) expect(underBase(i.url), i.src).toBe(true);
    const pick = (size, purpose) => icons.find((i) => i.sizes === size && (i.purpose ?? 'any') === purpose);
    for (const [size, purpose] of [['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']]) {
      const i = pick(size, purpose);
      expect(i, `${size} ${purpose}`).toBeTruthy();
      const p = png(fileUnderBase(i.url));
      expect(`${p.w}x${p.h}`, i.src).toBe(size);
    }
  });

  it('manifest icons 192, 512 and maskable are opaque', () => {
    const icons = readManifest().icons.map((i) => ({ ...i, url: new URL(i.src, MANIFEST_URL) }));
    const pick = (size, purpose) => icons.find((i) => i.sizes === size && (i.purpose ?? 'any') === purpose);
    for (const [size, purpose] of [['192x192', 'any'], ['512x512', 'any'], ['512x512', 'maskable']]) {
      const i = pick(size, purpose);
      expect(i, `${size} ${purpose}`).toBeTruthy();
      expect(opaque(png(fileUnderBase(i.url))), `${i.src} opaque`).toBe(true);
    }
  });

  it('index.html links a 180x180 opaque apple-touch-icon and the manifest under the base', () => {
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    const href = html.match(/<link[^>]+rel="apple-touch-icon"[^>]+href="([^"]+)"/)?.[1];
    expect(href?.startsWith(BASE)).toBe(true);
    const p = png(join(out, href.slice(BASE.length)));
    expect([p.w, p.h]).toEqual([180, 180]);
    expect(p.hasTrns || p.colorType === 4 || p.colorType === 6).toBe(false);
    expect(html).toContain(`rel="manifest" href="${BASE}manifest.webmanifest"`);
    expect(html).toContain(`name="apple-mobile-web-app-title" content="Pilgrim's Path"`);
  });

  it('sw.js is the real generateSW worker and registers under the base scope', () => {
    const sw = readFileSync(join(out, 'sw.js'), 'utf8');
    if (EXPECT_KILL_SWITCH) {
      expect(sw).toContain('unregister');
      expect(sw).not.toContain('precacheAndRoute');
      return;
    }
    expect(sw).toContain('precacheAndRoute');
    expect(sw).toContain('cleanupOutdatedCaches');
    expect(sw).not.toContain('registration.unregister');
    // Prompt mode: the worker legitimately carries a SKIP_WAITING message handler, which is the only place skipWaiting should appear.
    expect(sw, 'prompt-mode SKIP_WAITING handler').toMatch(/"SKIP_WAITING"\s*===\s*\w+\.data\.type/);
    expect(sw, 'unconditional skipWaiting is forbidden').not.toMatch(/(^|[;,{}])\s*self\.skipWaiting\(\)/);
    expect(sw, 'worker takeover is forbidden (docs/PWA.md rule 4)').not.toContain('clientsClaim');
    const js = walk(join(out, 'assets'))
      .filter((f) => f.endsWith('.js'))
      .map((f) => readFileSync(f, 'utf8'))
      .join(' ');
    expect(js, 'the bundle registers /sw.js').toMatch(/["'\x60]\/sw\.js["'\x60]/);
    expect(js, 'the bundle registers with scope /').toMatch(/scope:["'\x60]\/["'\x60]/);
  });
});

// D-04, D-07, T-06.1-03, T-06.1-04: the type is self-hosted, the precache holds it and every chunk, and no built file
// names a host the page could ask for anything. The URLs below are the only ones the bundle carries today: four XML
// namespace identifiers React compares strings against (never fetched), the XHTML namespace identifier three.js hands to
// createElementNS (a name, never fetched), the prefix of React's error message link, and the documentation link inside
// one of Workbox's error messages (text in a thrown error, never requested), and the NET label's link target: the NET
// terms require the "(NET)" label that follows quoted words, and it is a link to netbible.org (Phase 7, BIB-04).
const ALLOWED_URL_TEXT = [
  'http://www.w3.org/1998/Math/MathML',
  'http://www.w3.org/1999/xhtml',
  'http://www.w3.org/1999/xlink',
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/XML/1998/namespace',
  'https://react.dev/errors/',
  'https://bit.ly/wb-precache',
  'https://netbible.org',
  // The read-in-context readers for the BSB and the KJV (Phase 7, D-08 and D-22).
  'https://biblehub.com/bsb/',
  'https://ebible.org/kjv/',
  // The Bible credits panel (Phase 7, D-07, D-21, D-22, D-23): the BSB credit link, the netbible.com link and the NET notice's own
  // "http://netbible.com" text, and the one ESV link-out. 'https://netbible.org' and 'https://ebible.org/kjv/' are listed above.
  'https://berean.bible',
  'https://netbible.com',
  'http://netbible.com',
  'https://www.esv.org/',
];
const FORBIDDEN_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'unpkg.com'];
const precacheUrls = () => [...readFileSync(join(out, 'sw.js'), 'utf8').matchAll(/url:"([^"]+)"/g)].map((m) => m[1]);

describe('self-hosted type and the precache', () => {
  const woff2 = () => walk(out).filter((p) => p.endsWith('.woff2')).map((p) => p.slice(out.length + 1).replaceAll('\\', '/'));

  it('dist holds woff2 files for Cinzel and Alegreya Sans', () => {
    expect(woff2().filter((f) => /cinzel/.test(f)).length).toBeGreaterThanOrEqual(1);
    expect(woff2().filter((f) => /alegreya-sans/.test(f)).length).toBeGreaterThanOrEqual(3);
  });

  it('every woff2 and every assets/*.js file is named in the sw.js precache list, and the Cinzel and Alegreya Sans files are among them', () => {
    const listed = precacheUrls();
    const jsFiles = walk(join(out, 'assets')).filter((f) => f.endsWith('.js')).map((f) => `assets/${f.slice(join(out, 'assets').length + 1).replaceAll('\\', '/')}`);
    expect(jsFiles.length).toBeGreaterThan(0);
    for (const f of [...woff2(), ...jsFiles]) expect(listed, f).toContain(f);
    expect(listed.some((f) => /cinzel.*\.woff2$/.test(f)), 'cinzel in the precache').toBe(true);
    expect(listed.some((f) => /alegreya-sans.*\.woff2$/.test(f)), 'alegreya-sans in the precache').toBe(true);
  });

  // PWA-03: the two icons index.html links are precached beside the scripts and fonts (includeAssets in vite.config.js).
  // The list is read as a set, so the order workbox writes it in does not matter.
  it('favicon.svg and apple-touch-icon-180x180.png are in the precache, and every listed file is in the build', () => {
    const listed = new Set(precacheUrls());
    expect(listed.has('favicon.svg'), 'favicon.svg in the precache').toBe(true);
    expect(listed.has('apple-touch-icon-180x180.png'), 'apple-touch-icon-180x180.png in the precache').toBe(true);
    expect(listed.has('index.html'), 'index.html in the precache').toBe(true);
    for (const f of listed) expect(existsSync(join(out, f)), `${f} exists in the build`).toBe(true);
  });

  // PWA-03 and D-18: every question and every verse works offline because it ships inside a precached script. The app has
  // no hook to open an arbitrary card, so this is link 1 of the chain in plan 07-15 (every card id and every stored verse is
  // inside a precached assets/*.js file); the browser fetch of every precached URL is link 2 (e2e offline) and the render of
  // every card in each translation is link 3 (QuestionCard.allCards.test.jsx). Messages name the card id, or the translation
  // and the reference, never the verse text.
  it('every question card id and every stored verse of bsb, kjv and net is inside a script named in the precache', () => {
    const listed = new Set(precacheUrls());
    const scripts = walk(join(out, 'assets')).filter((f) => f.endsWith('.js')).map((f) => `assets/${f.slice(join(out, 'assets').length + 1).replaceAll('\\', '/')}`);
    expect(scripts.length).toBeGreaterThan(0);
    for (const s of scripts) expect(listed.has(s), `${s} in the precache`).toBe(true);
    const held = scripts.map((s) => readFileSync(join(out, s), 'utf8')).join('\n');
    // A string literal in the bundle is the text with its quote and backslash escapes, and with every non-ASCII character
    // either raw or as a \uXXXX escape, so each of those forms counts as a hit.
    const ascii = (s) => s.replace(/[\u0080-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
    const forms = (s) => {
      const esc = JSON.stringify(s).slice(1, -1);
      return [s, esc, ascii(s), ascii(esc)];
    };
    const found = (s) => forms(s).some((f) => held.includes(f));

    const cards = [...Object.values(QUESTIONS), ...POOL];
    expect(cards.length).toBeGreaterThan(0);
    const missingCards = cards.filter((c) => typeof c.id !== 'string' || c.id.length === 0 || !found(c.id)).map((c) => String(c.id));
    expect(missingCards, 'card ids missing from the precached scripts').toEqual([]);

    const stores = { bsb: bsbVerses, kjv: kjvVerses, net: netVerses };
    for (const [id, store] of Object.entries(stores)) {
      const refs = Object.keys(store);
      expect(refs.length, `${id} verse count`).toBe(99);
      const missing = refs.filter((ref) => typeof store[ref] !== 'string' || store[ref].length === 0 || !found(store[ref]));
      expect(missing, `${id} verses missing from the precached scripts`).toEqual([]);
    }
  });

  it('keeps cleanupOutdatedCaches in the worker and the manifest id, scope and colors as decided (docs/PWA.md rules 1 and 3)', () => {
    expect(readFileSync(join(out, 'sw.js'), 'utf8')).toContain('cleanupOutdatedCaches');
    const m = readManifest();
    expect(m.id).toBe(BASE);
    expect(m.scope).toBe(BASE);
    expect(m.start_url).toBe(BASE);
    expect(m.theme_color).toBe('#0a0608');
    expect(m.background_color).toBe('#0a0608');
  });

  it('no built html, css or js file holds a URL beyond the allowed list, and none names a font or CDN host', () => {
    const hits = [];
    for (const f of walk(out).filter((p) => /\.(html|css|js)$/.test(p))) {
      const t = readFileSync(f, 'utf8');
      for (const host of FORBIDDEN_HOSTS) if (t.includes(host)) hits.push(`${host} in ${f.slice(out.length)}`);
      for (const m of t.matchAll(/https?:\/\/[A-Za-z0-9._~:/?#@!$&*+,;=%-]+/g)) {
        if (!ALLOWED_URL_TEXT.some((a) => m[0].startsWith(a))) hits.push(`${m[0]} in ${f.slice(out.length)}`);
      }
    }
    expect(hits).toEqual([]);
  });
});

// D-04, T-06.1-08: three.js is bundled into its own lazily loaded chunk and never fetched from a CDN. The entry chunk
// (the script index.html loads) must hold no renderer, so a Classic-only device and the setup screen never pay for it.
describe('the 3D road is a lazy chunk (D-04)', () => {
  const assetScripts = () => walk(join(out, 'assets')).filter((f) => f.endsWith('.js'));
  const entryScript = () => {
    const url = htmlUrls().find((u) => /\/assets\/index-[A-Za-z0-9_-]+\.js$/.test(u));
    return join(out, url.slice(BASE.length));
  };

  it('splits the scripts into at least two content-hashed assets/*.js files', () => {
    const scripts = assetScripts();
    expect(scripts.length).toBeGreaterThanOrEqual(2);
    for (const f of scripts) expect(/-[A-Za-z0-9_-]{8}\.js$/.test(f), f).toBe(true);
  });

  it('exactly one script holds the WebGLRenderer, and it is not the one index.html loads', () => {
    const holders = assetScripts().filter((f) => readFileSync(f, 'utf8').includes('WebGLRenderer'));
    expect(holders.length).toBe(1);
    expect(holders[0]).not.toBe(entryScript());
    expect(readFileSync(entryScript(), 'utf8').includes('WebGLRenderer')).toBe(false);
  });

  it('index.html does not preload the renderer chunk', () => {
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    const lazy = assetScripts().filter((f) => readFileSync(f, 'utf8').includes('WebGLRenderer'));
    for (const f of lazy) expect(html.includes(f.slice(f.lastIndexOf('assets')).replaceAll('\\', '/')), f).toBe(false);
  });

  it('no file in the build output names cdn.jsdelivr or unpkg', () => {
    const hits = [];
    for (const f of walk(out)) {
      const t = readFileSync(f).toString('latin1');
      for (const host of ['cdn.jsdelivr', 'unpkg']) if (t.includes(host)) hits.push(`${host} in ${f.slice(out.length)}`);
    }
    expect(hits).toEqual([]);
  });
});

// Guard layer 3: the shipped files. Reuses the build from the beforeAll above; never builds a second time.
describe('copy guard in the build output', () => {
  const scanned = () => walk(out).filter((p) => /\.(js|html|webmanifest)$/.test(p));

  it('scans the bundle and index.html (Edge ACC-05 empty)', () => {
    const files = scanned();
    expect(files.some((f) => f.endsWith('.js'))).toBe(true);
    expect(files.some((f) => f === join(out, 'index.html'))).toBe(true);
    expect(files.length).toBeGreaterThanOrEqual(2);
  });

  // T-04-08: the verification evidence under sources/ is for the build, never for players or the precache.
  it('no built file holds a registry url, a rawSha256 value or stored source text beyond the shipped quotes', () => {
    const { registry, extracts } = loadSources(process.cwd());
    const entries = Object.entries(registry);
    expect(entries.length).toBeGreaterThan(0);
    const built = scanned().map((f) => readFileSync(f, 'utf8'));
    expect(built.length).toBeGreaterThan(0);
    const quotes = new Set(Object.values(CITES).filter((c) => typeof c.quote === 'string').map((c) => fold(c.quote)));
    // Every BSB store verse ships on purpose, whole (Phase 7, D-08 of Phase 4): the card shows the stored words of the chosen translation.
    for (const loc of Object.keys(bsbVerses)) quotes.add(fold(verseText('bsb', loc)));
    let sections = 0;
    for (const [id, e] of entries) {
      expect(typeof e.url === 'string' && e.url.length > 0, `${id} url`).toBe(true);
      expect(typeof e.rawSha256 === 'string' && e.rawSha256.length === 64, `${id} rawSha256`).toBe(true);
      for (const text of built) {
        expect(text.includes(e.url), `${id} url in the bundle`).toBe(false);
        expect(text.includes(e.rawSha256), `${id} rawSha256 in the bundle`).toBe(false);
      }
    }
    for (const [id, ex] of Object.entries(extracts)) {
      for (const [loc, s] of Object.entries(ex.sections)) {
        sections += 1;
        if (s.referenceOnly === true) {
          // A copyrighted work is a reference-only record: no text is stored, so there is none to find in the bundle.
          expect(s.text, `${id} ${loc} reference-only record stores text`).toBeUndefined();
          for (const text of built) expect(text.includes(s.url), `${id} ${loc} url in the bundle`).toBe(false);
          continue;
        }
        if (quotes.has(fold(s.text))) continue; // a whole verse is shipped on purpose (D-08)
        const head = fold(s.text).slice(0, 60);
        for (const text of built) expect(text.includes(head), `${id} ${loc} text in the bundle`).toBe(false);
      }
    }
    expect(sections).toBeGreaterThan(0);
  });

  // D-21, T-07-23: no ESV text, notice or fetch step ships. The one ESV address is the credits panel's link-out (D-23).
  it('no built file holds the Crossway API host, and every esv.org string is the credits link-out', () => {
    const hits = [];
    for (const f of walk(out)) {
      const text = readFileSync(f).toString('latin1');
      if (/api\.esv\.org/i.test(text)) hits.push(`api.esv.org in ${f.slice(out.length)}`);
      if (/crossway/i.test(text)) hits.push(`crossway in ${f.slice(out.length)}`);
      for (const m of text.matchAll(/[A-Za-z0-9._~:/?#@!$&*+,;=%-]*esv\.org[A-Za-z0-9._~:/?#@!$&*+,;=%-]*/gi)) {
        // The link-out's own text, "Read the ESV on esv.org", is the one other mention: it has no scheme and sits in the copy.
        if (m[0] !== 'https://www.esv.org/' && m[0] !== 'esv.org') hits.push(`${m[0]} in ${f.slice(out.length)}`);
      }
    }
    expect(hits).toEqual([]);
    const all = walk(out).filter((f) => /\.js$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n');
    expect(all.split('https://www.esv.org/').length - 1, 'the link-out is built in').toBeGreaterThanOrEqual(1);
  });

  it('no built .js, .html or .webmanifest file holds a retired phrase', () => {
    const hits = [];
    for (const f of scanned()) {
      const text = normalize(readFileSync(f, 'utf8'));
      for (const phrase of BANNED_PHRASES) if (text.includes(phrase)) hits.push(`${phrase} in ${f.slice(out.length)}`);
    }
    expect(hits).toEqual([]);
  });
});
