import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Script, runInNewContext } from 'node:vm';
import { NEW_ORIGIN, REDIRECT_DELAY_MS, target } from '../moved/redirect.js';

// Tests of the moved build (Phase 8, plan 08-08, HOST-04): the custom stub worker's cache filter, run on its source and on the
// built sw.js against a fake Cache Storage (D-12 as amended 2026-12-21), and the build output and workflow shape.
const root = process.cwd();
const VITE_BIN = join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const SCOPE = 'https://avocadopanic.github.io/pilgrims-predestined-path/';
const OURS_PRECACHE = `workbox-precache-v2-${SCOPE}`;
const OTHER_PRECACHE = 'workbox-precache-v2-https://avocadopanic.github.io/other-project/';
const DEEPER_PRECACHE = `workbox-precache-v2-${SCOPE}deeper/`;
const CACHES = ['ppp:test', OURS_PRECACHE, OTHER_PRECACHE, DEEPER_PRECACHE, 'other-project:data', 'pppx:not-ours'];
const CLIENT_URLS = [SCOPE, `${SCOPE}?seed=226K78`];

// Runs a classic worker script in a sandbox whose only global is one fake self, and returns what it did.
function runWorker(source, { scope = SCOPE, names = CACHES, clientUrls = CLIENT_URLS } = {}) {
  const calls = [];
  const store = new Set(names);
  const handlers = {};
  const self = {
    registration: {
      scope,
      unregister: async () => {
        calls.push('unregister');
        return true;
      },
    },
    skipWaiting: () => {
      calls.push('skipWaiting');
      return Promise.resolve();
    },
    addEventListener: (type, fn) => {
      handlers[type] = fn;
    },
    caches: {
      keys: async () => [...store],
      delete: async (name) => {
        calls.push(`delete ${name}`);
        await new Promise((done) => setTimeout(done, 5));
        store.delete(name);
        calls.push(`deleted ${name}`);
        return true;
      },
    },
    clients: {
      matchAll: async () => clientUrls.map((url) => ({
        url,
        navigate: async (u) => {
          calls.push(`navigate ${u}`);
        },
      })),
    },
  };
  runInNewContext(source, { self });
  return {
    calls,
    handlers,
    left: () => [...store].sort(),
    activate: async () => {
      let waited = null;
      handlers.activate({ waitUntil: (p) => { waited = p; } });
      await waited;
    },
    install: () => {
      let waited = null;
      handlers.install({ waitUntil: (p) => { waited = p; } });
      return waited;
    },
  };
}

// The three stub cases, run on whatever worker source the getter returns.
function stubCases(getSource) {
  it('deletes exactly the ppp: cache and this game\'s own Workbox precache, and keeps every other cache', async () => {
    const w = runWorker(getSource());
    await w.activate();
    expect(w.left()).toEqual([DEEPER_PRECACHE, OTHER_PRECACHE, 'other-project:data', 'pppx:not-ours'].sort());
    expect(w.calls.filter((c) => c.startsWith('delete ')).sort()).toEqual([`delete ${OURS_PRECACHE}`, 'delete ppp:test'].sort());
  });

  it('unregisters once, before any delete; finishes every delete before the first navigate; navigates each window once, to its own url', async () => {
    const w = runWorker(getSource());
    await w.activate();
    expect(w.calls.filter((c) => c === 'unregister')).toHaveLength(1);
    const firstDelete = w.calls.findIndex((c) => c.startsWith('delete '));
    expect(w.calls.indexOf('unregister')).toBeLessThan(firstDelete);
    const firstNavigate = w.calls.findIndex((c) => c.startsWith('navigate '));
    const lastDeleted = w.calls.map((c, i) => (c.startsWith('deleted ') ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    expect(lastDeleted).toBeGreaterThan(-1);
    expect(firstNavigate).toBeGreaterThan(lastDeleted);
    expect(w.calls.filter((c) => c.startsWith('navigate ')).sort()).toEqual(CLIENT_URLS.map((u) => `navigate ${u}`).sort());
  });

  it('skips waiting on install and registers no fetch handler', async () => {
    const w = runWorker(getSource());
    await w.install();
    expect(w.calls).toContain('skipWaiting');
    expect(Object.keys(w.handlers).sort()).toEqual(['activate', 'install']);
    expect(w.handlers.fetch).toBeUndefined();
  });
}

describe('moved/sw.js source', () => {
  stubCases(() => readFileSync(join(root, 'moved', 'sw.js'), 'utf8'));
});

describe('the moved build', () => {
  let out;
  beforeAll(() => {
    out = mkdtempSync(join(tmpdir(), 'ppp-moved-'));
    // Child process, not vite.build(): Vitest sets NODE_ENV=test.
    execFileSync(process.execPath, [VITE_BIN, 'build', '--config', join(root, 'vite.moved.config.js'), '--outDir', out, '--emptyOutDir', '--logLevel', 'silent'], {
      env: { ...process.env, NODE_ENV: 'production' },
      stdio: 'pipe',
    });
  }, 120_000);
  afterAll(() => rmSync(out, { recursive: true, force: true }));

  describe('built sw.js', () => {
    stubCases(() => readFileSync(join(out, 'sw.js'), 'utf8'));

    it('is a classic script with no precache list, no import and no export', () => {
      const src = readFileSync(join(out, 'sw.js'), 'utf8');
      expect(() => new Script(src)).not.toThrow();
      expect(src).not.toContain('precacheAndRoute');
      expect(src).not.toContain('importScripts');
      expect(/^\s*(import|export)\b/m.test(src)).toBe(false);
    });
  });

  it('keeps the old manifest id and scope', () => {
    const manifest = JSON.parse(readFileSync(join(out, 'manifest.webmanifest'), 'utf8'));
    expect(manifest.id).toBe('/pilgrims-predestined-path/');
    expect(manifest.scope).toBe('/pilgrims-predestined-path/');
  });

  it('writes 404.html as an exact copy of index.html', () => {
    expect(readFileSync(join(out, '404.html'), 'utf8')).toBe(readFileSync(join(out, 'index.html'), 'utf8'));
  });

  it('builds a page with the note, the Go now link, an empty waiting line, one module script and no register script', () => {
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    expect(html).toContain('We moved');
    expect(html).toContain('<a id="moved-link" href="https://pilgrims.519green.net/">Go now</a>');
    expect(html).toMatch(/<p id="moved-wait"><\/p>/);
    const scripts = html.match(/<script\b[^>]*>/g) ?? [];
    expect(scripts).toHaveLength(1);
    expect(scripts[0]).toMatch(/type="module"/);
    expect(scripts[0]).toMatch(/\ssrc="\/pilgrims-predestined-path\/assets\/[^"]+\.js"/);
    expect(html).not.toContain('registerSW');
  });

  it('builds a script that holds the new origin, the delay and one replace, and no innerHTML', () => {
    const assets = readdirSync(join(out, 'assets')).filter((f) => f.endsWith('.js'));
    expect(assets).toHaveLength(1);
    const js = readFileSync(join(out, 'assets', assets[0]), 'utf8');
    expect(js).toContain(NEW_ORIGIN);
    expect(js).toContain('setTimeout');
    expect(js).toContain('location.replace');
    expect(js).not.toContain('innerHTML');
  });
});

describe('moved/redirect.js', () => {
  const source = readFileSync(join(root, 'moved', 'redirect.js'), 'utf8');

  it('copies the query and the hash after the constant origin', () => {
    expect(target('?seed=226K78&a=1', '#top')).toBe('https://pilgrims.519green.net/?seed=226K78&a=1#top');
    expect(target('', '')).toBe(NEW_ORIGIN);
    expect(target(undefined, undefined)).toBe(NEW_ORIGIN);
  });

  it('keeps the origin whatever the query and hash hold', () => {
    for (const [search, hash] of [['?x=@evil.example/', '#//evil.example'], ['//evil.example', 'x'], ['?', '#'], ['?a=https://evil.example/', '#@evil.example']]) {
      expect(new URL(target(search, hash)).origin).toBe('https://pilgrims.519green.net');
    }
  });

  it('waits about 4 seconds, then calls replace once, inside the timer', () => {
    expect(REDIRECT_DELAY_MS).toBe(4000);
    expect(REDIRECT_DELAY_MS).toBeGreaterThanOrEqual(3000);
    expect(REDIRECT_DELAY_MS).toBeLessThanOrEqual(5000);
    expect(source.split('location.replace(')).toHaveLength(2);
    expect(source.split('setTimeout(')).toHaveLength(2);
    expect(source.indexOf('setTimeout(')).toBeLessThan(source.indexOf('location.replace('));
    expect(source).toMatch(/setTimeout\(\(\) => location\.replace\(to\), REDIRECT_DELAY_MS\)/);
  });

  it('sets the waiting line through textContent and uses no html, eval or storage', () => {
    expect(source).toMatch(/wait\.textContent\s*=/);
    for (const banned of ['innerHTML', 'document.write', 'eval', 'localStorage', 'sessionStorage', 'indexedDB', 'try {', 'catch']) {
      expect(source, banned).not.toContain(banned);
    }
  });
});

describe('moved/index.html copy', () => {
  const html = readFileSync(join(root, 'moved', 'index.html'), 'utf8');

  it('holds no em dash and no curly quote', () => {
    expect(/[\u2014\u2018\u2019\u201C\u201D]/.test(html)).toBe(false);
  });

  it('holds the settings sentence, the reinstall sentence and the Go now link', () => {
    expect(html).toContain('Your saved settings (pilgrim names, sound, graphics, Bible translation and Large text) stayed at the old address, so set them again on the new one.');
    expect(html).toContain('If you installed the game on a phone or computer, remove that copy and install it again from the new address.');
    expect(html).toContain('>Go now</a>');
  });
});

describe('.github/workflows/moved.yml', () => {
  const yml = readFileSync(join(root, '.github', 'workflows', 'moved.yml'), 'utf8');
  const lines = yml.split(/\r?\n/);
  const topBlock = (key) => {
    const at = lines.findIndex((l) => l === `${key}:`);
    const out = [];
    for (let i = at + 1; at >= 0 && i < lines.length && (lines[i] === '' || /^\s/.test(lines[i])); i++) out.push(lines[i]);
    return out.join('\n');
  };

  it('runs only when dispatched by hand', () => {
    const on = topBlock('on');
    expect(on).toContain('workflow_dispatch:');
    for (const t of ['push', 'pull_request', 'schedule', 'workflow_run', 'release']) {
      expect(on, t).not.toMatch(new RegExp(`^\\s*${t}\\s*:`, 'm'));
    }
  });

  it('tests, then builds the moved config, in that order, after npm ci', () => {
    const at = ['npm ci', 'npm test', 'vite build --config vite.moved.config.js'].map((s) => yml.indexOf(s));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect(at[0]).toBeLessThan(at[1]);
    expect(at[1]).toBeLessThan(at[2]);
  });

  it('uploads dist-moved to Pages and checks the live stub', () => {
    expect(yml).toContain('path: ./dist-moved');
    expect(yml).toContain('actions/deploy-pages');
    expect(yml).toContain('Check the moved notice on Pages');
    expect(yml).toContain("'unregister'");
    expect(yml).toContain("'ppp:'");
  });

  it('pins every action to a commit with a version comment and keeps checkout credentials out of git', () => {
    const uses = lines.filter((l) => /^\s*-?\s*(id: \w+\s+)?uses:/.test(l) || /\buses:/.test(l));
    expect(uses.length).toBeGreaterThanOrEqual(5);
    for (const l of uses) expect(l, l).toMatch(/uses: [\w./-]+@[0-9a-f]{40} # v\d/);
    const checkout = yml.slice(yml.indexOf('actions/checkout'), yml.indexOf('actions/setup-node'));
    expect(checkout).toContain('persist-credentials: false');
  });
});
