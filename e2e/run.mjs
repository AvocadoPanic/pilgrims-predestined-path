// Builds the production bundle, serves it on 127.0.0.1, opens it in the installed Chrome (Edge as fallback)
// and runs named check groups from e2e/checks/<group>.mjs.
//
//   node e2e/run.mjs <group> [<group> ...] [--expect-fail] [--browser chrome|msedge] [--out <dir>]
//
// Prints one JSON line per group, then E2E OK or E2E FAIL. With --expect-fail the run exits 0 and prints
// E2E EXPECTED-FAIL OK only when at least one check failed and no group threw (proof that a group can fail).
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PRESETS, openPage } from './lib/harness.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const ROOT = resolve(HERE, '..');
const BASE = '/pilgrims-predestined-path/';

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

function parseArgs(argv) {
  const args = { groups: [], expectFail: false, browser: null, out: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--expect-fail') args.expectFail = true;
    else if (a === '--browser') args.browser = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a.startsWith('--')) throw new Error(`unknown flag: ${a}`);
    else args.groups.push(a);
  }
  return args;
}

function build(outDir) {
  const viteBin = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  // Child process, not vite.build(): the dev React bundle must never be what gets tested.
  execFileSync(process.execPath, [viteBin, 'build', '--outDir', outDir, '--emptyOutDir', '--logLevel', 'silent'], {
    cwd: ROOT,
    env: { ...process.env, NODE_ENV: 'production' },
    stdio: 'pipe',
  });
}

// Serves only the build folder, only under BASE, and refuses any path that resolves outside the folder.
function serve(dir) {
  const root = resolve(dir);
  const server = createServer((req, res) => {
    const miss = (code) => {
      res.writeHead(code, { 'content-type': 'text/plain' });
      res.end(String(code));
    };
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    } catch {
      return miss(400);
    }
    if (!path.startsWith(BASE)) return miss(404);
    let file = resolve(root, path.slice(BASE.length));
    if (file !== root && !file.startsWith(root + sep)) return miss(404);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file) || !statSync(file).isFile()) return miss(404);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(readFileSync(file));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

async function launch(chromium, wanted) {
  const channels = wanted ? [wanted] : ['chrome', 'msedge'];
  const notes = [];
  for (const channel of channels) {
    try {
      return await chromium.launch({ channel });
    } catch (e) {
      notes.push(`${channel}: ${String(e.message).split('\n')[0]}`);
    }
  }
  throw new Error(`no browser could be launched (${notes.join('; ')})`);
}

async function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.log(e.message);
    console.log('E2E FAIL');
    return 1;
  }
  if (args.groups.length === 0) {
    console.log('usage: node e2e/run.mjs <group> [<group> ...] [--expect-fail] [--browser chrome|msedge] [--out <dir>]');
    console.log('E2E FAIL');
    return 1;
  }
  if (!existsSync(join(HERE, 'node_modules', 'playwright-core'))) {
    console.log('run first: npm --prefix e2e ci --ignore-scripts');
    return 2;
  }
  const missing = args.groups.filter((g) => !/^[A-Za-z0-9_-]+$/.test(g) || !existsSync(join(HERE, 'checks', `${g}.mjs`)));
  if (missing.length > 0) {
    console.log(JSON.stringify({ error: 'unknown group', groups: missing }));
    console.log('E2E FAIL');
    return 1;
  }

  const { chromium } = await import('playwright-core');
  const tmp = mkdtempSync(join(tmpdir(), 'ppp-e2e-'));
  const dist = join(tmp, 'dist');
  let server = null;
  let browser = null;
  let anyFailed = false;
  let anyThrew = false;
  try {
    build(dist);
    server = await serve(dist);
    const baseUrl = `http://127.0.0.1:${server.address().port}${BASE}`;
    browser = await launch(chromium, args.browser);
    const out = args.out ? resolve(args.out) : join(tmp, 'out');
    mkdirSync(out, { recursive: true });

    for (const name of args.groups) {
      const results = [];
      const check = (checkName, ok, detail) => {
        results.push({ name: checkName, ok: ok === true, detail: detail === undefined ? '' : String(detail) });
      };
      let threw = null;
      try {
        const mod = await import(pathToFileURL(join(HERE, 'checks', `${name}.mjs`)).href);
        await mod.default({ browser, baseUrl, PRESETS, openPage, check, out, args });
      } catch (e) {
        threw = String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e);
      }
      const failed = results.filter((r) => !r.ok).map(({ name: n, detail }) => ({ name: n, detail }));
      const ok = threw === null && failed.length === 0;
      if (!ok) anyFailed = true;
      if (threw !== null) anyThrew = true;
      const line = { group: name, ok, checks: results.length, failed };
      if (threw !== null) line.threw = threw;
      console.log(JSON.stringify(line));
    }
  } catch (e) {
    anyFailed = true;
    anyThrew = true;
    console.log(JSON.stringify({ error: String(e && e.message ? e.message : e) }));
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server) await new Promise((ok) => server.close(ok));
    rmSync(tmp, { recursive: true, force: true });
  }

  if (args.expectFail) {
    if (anyFailed && !anyThrew) {
      console.log('E2E EXPECTED-FAIL OK');
      return 0;
    }
    console.log('E2E FAIL');
    return 1;
  }
  console.log(anyFailed ? 'E2E FAIL' : 'E2E OK');
  return anyFailed ? 1 : 0;
}

process.exitCode = await main();
