import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Script, runInNewContext } from 'node:vm';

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
});
