// Builds the production bundle, serves it on 127.0.0.1, opens it in the installed Chrome (Edge as fallback)
// and runs named check groups from e2e/checks/<group>.mjs.
//
//   node e2e/run.mjs <group> [<group> ...] [--expect-fail] [--browser chrome|msedge] [--out <dir>] [--no-build]
//                    [--push] [--redeploy --run <id>]
//
// Prints one JSON line per group, then E2E OK or E2E FAIL. With --expect-fail the run exits 0 and prints
// E2E EXPECTED-FAIL OK only when at least one check failed and no group threw (proof that a group can fail).
// --no-build skips the default build and server (ctx.baseUrl is then null): for groups that build and serve their own
// sites (two-deploy) or open the live site (live-update). --push, --redeploy and --run <id> are only read by
// live-update (ctx.args.push, ctx.args.redeploy, ctx.args.run).
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PRESETS, openPage, buildSite, serveSwitchable } from './lib/harness.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url));

function parseArgs(argv) {
  const args = { groups: [], expectFail: false, browser: null, out: null, noBuild: false, push: false, redeploy: false, run: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--expect-fail') args.expectFail = true;
    else if (a === '--browser') args.browser = argv[++i];
    else if (a === '--out') args.out = argv[++i];
    else if (a === '--no-build') args.noBuild = true;
    else if (a === '--push') args.push = true;
    else if (a === '--redeploy') args.redeploy = true;
    else if (a === '--run') args.run = argv[++i] ?? null;
    else if (a.startsWith('--')) throw new Error(`unknown flag: ${a}`);
    else args.groups.push(a);
  }
  return args;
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
    console.log('usage: node e2e/run.mjs <group> [<group> ...] [--expect-fail] [--browser chrome|msedge] [--out <dir>] [--no-build] [--push] [--redeploy --run <id>]');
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
    let baseUrl = null;
    if (!args.noBuild) {
      buildSite({ outDir: dist });
      server = await serveSwitchable(dist);
      baseUrl = server.baseUrl;
    }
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
    if (server) await server.close();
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
