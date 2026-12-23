// Builds the production bundle, serves it on 127.0.0.1, opens it in the installed Chrome (Edge as fallback)
// and runs named check groups from e2e/checks/<group>.mjs.
//
//   node e2e/run.mjs <group> [<group> ...] [--expect-fail] [--browser chrome|msedge] [--out <dir>] [--no-build]
//                    [--push] [--redeploy --run <id>] [--dispatch] [--gl swiftshader] [--graphics auto|high|low|classic]
//                    [--translation bsb|kjv|net|default] [--url <origin>]
//
// Prints one JSON line per group, then E2E OK or E2E FAIL. With --expect-fail the run exits 0 and prints
// E2E EXPECTED-FAIL OK only when at least one check failed and no group threw (proof that a group can fail).
// --no-build skips the default build and server (ctx.baseUrl is then null): for groups that build and serve their own
// sites (two-deploy) or open the live site (live-update). --push, --redeploy and --run <id> are only read by
// live-update (ctx.args.push, ctx.args.redeploy, ctx.args.run). --dispatch is only read by live-moved: it dispatches the
// moved workflow once (ctx.args.dispatch).
// --gl swiftshader launches Chrome with software GL (--use-angle=swiftshader --enable-unsafe-swiftshader) for a
// rendering that does not depend on this machine's GPU (ctx.args.gl); without it Chrome uses the hardware GL.
// --graphics auto|high|low|classic is the Graphics choice every ctx.openPage call opens with when the caller gives none
// (ctx.args.graphics; classic when the flag is absent, as the harness's own default is, D-02). A call that passes its own
// graphics keeps it, so a group that pins a tier is not moved by the flag.
// --translation bsb|kjv|net|default is the stored Bible translation every ctx.openPage call opens with when the caller gives
// none (ctx.args.translation; bsb when the flag is absent, as the harness's own default is, so the existing groups keep
// reading the BSB words they check; 'default' removes the stored key so the app shows its own default, the NET). A call that
// passes its own translation keeps it.
// --url <origin> skips the build and server and runs the groups against that origin, for example the live site.
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { PRESETS, openPage, buildSite, serveSwitchable } from './lib/harness.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url));

function parseArgs(argv) {
  const args = { groups: [], expectFail: false, browser: null, out: null, noBuild: false, push: false, redeploy: false, run: null, dispatch: false, gl: null, graphics: 'classic', translation: 'bsb', url: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--expect-fail') args.expectFail = true;
    else if (a === '--browser') args.browser = argv[++i];
    else if (a === '--gl') {
      args.gl = argv[++i];
      if (args.gl !== 'swiftshader') throw new Error(`unknown --gl value: ${args.gl} (only swiftshader)`);
    } else if (a === '--graphics') {
      args.graphics = argv[++i];
      if (!GRAPHICS_TIERS.includes(args.graphics)) throw new Error(`unknown --graphics value: ${args.graphics} (auto, high, low or classic)`);
    } else if (a === '--translation') {
      args.translation = argv[++i];
      if (!TRANSLATION_PINS.includes(args.translation)) throw new Error(`unknown --translation value: ${args.translation} (bsb, kjv, net or default)`);
    } else if (a === '--url') {
      args.url = argv[++i];
      let u = null;
      try {
        u = new URL(args.url);
      } catch {
        u = null;
      }
      if (u === null || (u.protocol !== 'https:' && u.protocol !== 'http:')) throw new Error(`unknown --url value: ${args.url} (an http or https origin)`);
    } else if (a === '--out') args.out = argv[++i];
    else if (a === '--no-build') args.noBuild = true;
    else if (a === '--push') args.push = true;
    else if (a === '--redeploy') args.redeploy = true;
    else if (a === '--run') args.run = argv[++i] ?? null;
    else if (a === '--dispatch') args.dispatch = true;
    else if (a.startsWith('--')) throw new Error(`unknown flag: ${a}`);
    else args.groups.push(a);
  }
  return args;
}

const GRAPHICS_TIERS = ['auto', 'high', 'low', 'classic'];
const TRANSLATION_PINS = ['bsb', 'kjv', 'net', 'default'];
const SOFTWARE_GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

async function launch(chromium, wanted, gl) {
  const channels = wanted ? [wanted] : ['chrome', 'msedge'];
  const notes = [];
  for (const channel of channels) {
    try {
      return await chromium.launch({ channel, ...(gl === 'swiftshader' ? { args: SOFTWARE_GL } : {}) });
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
    console.log('usage: node e2e/run.mjs <group> [<group> ...] [--expect-fail] [--browser chrome|msedge] [--out <dir>] [--no-build] [--push] [--redeploy --run <id>] [--dispatch] [--gl swiftshader] [--graphics auto|high|low|classic] [--translation bsb|kjv|net|default] [--url <origin>]');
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
    if (args.url) {
      baseUrl = args.url.endsWith('/') ? args.url : `${args.url}/`;
    } else if (!args.noBuild) {
      buildSite({ outDir: dist });
      server = await serveSwitchable(dist);
      baseUrl = server.baseUrl;
    }
    browser = await launch(chromium, args.browser, args.gl);
    const out = args.out ? resolve(args.out) : join(tmp, 'out');
    mkdirSync(out, { recursive: true });

    // ctx.openPage: the harness's openPage with the flag's tier as the default for a call that names none.
    const openWithDefault = (c, preset, opts = {}) =>
      openPage(c, preset, { ...opts, graphics: opts.graphics === undefined ? args.graphics : opts.graphics, translation: opts.translation === undefined ? args.translation : opts.translation });

    for (const name of args.groups) {
      const results = [];
      const check = (checkName, ok, detail) => {
        results.push({ name: checkName, ok: ok === true, detail: detail === undefined ? '' : String(detail) });
      };
      // A group may record facts about the run here (the cinematic group names the WebGL renderer); they are printed
      // on its JSON line as detail.
      const detail = {};
      let threw = null;
      try {
        const mod = await import(pathToFileURL(join(HERE, 'checks', `${name}.mjs`)).href);
        await mod.default({ browser, baseUrl, PRESETS, openPage: openWithDefault, check, out, args, detail });
      } catch (e) {
        threw = String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e);
      }
      const failed = results.filter((r) => !r.ok).map(({ name: n, detail }) => ({ name: n, detail }));
      const ok = threw === null && failed.length === 0;
      if (!ok) anyFailed = true;
      if (threw !== null) anyThrew = true;
      const line = { group: name, ok, checks: results.length, failed };
      if (Object.keys(detail).length > 0) line.detail = detail;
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
