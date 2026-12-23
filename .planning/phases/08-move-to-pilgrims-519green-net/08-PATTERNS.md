# Phase 8: Move to pilgrims.519green.net - Pattern Map

**Mapped:** 2026-12-21
**Files analyzed:** 27 new or modified
**Analogs found:** 18 with an in-repo analog / 27 (the rest are server-side files; their analogs are the live broadside units and nginx blocks quoted in 08-RESEARCH.md, not repo files)

All in-repo analog paths below were confirmed git-tracked (`git ls-files` over `.github scripts e2e docs src public vite.config.js package.json`). `deploy/` and `moved/` do not exist yet.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `vite.config.js` (base `/`, id from base, `PPP_BASE` env) | config | transform | itself, lines 22-34 | exact (modify) |
| `vite.moved.config.js` | config | transform | `vite.config.js` (whole file) | role-match |
| `package.json` (`build:moved` script) | config | batch | `package.json` scripts block (line 9) | exact |
| `moved/index.html`, `moved/404.html` | component (static page) | request-response | root `index.html` (`%BASE_URL%` usage) | partial |
| `moved/redirect.js` | utility | transform | `src/game/seedCode.js` (pure encode/decode, unit-tested) | partial |
| `src/moved.test.js` | test | transform | `src/build-output.test.js` | exact |
| `src/build-output.test.js` (rewrite for base `/`) | test | transform | itself, lines 14-100 | exact (modify) |
| `src/deploy.test.js` | test | transform (text pins) | `src/build-output.test.js` + `src/content/signoff.test.js` (pins script output) | role-match |
| `src/deploy.script.test.js` | test | batch (spawns bash) | `src/build-output.test.js` `execFileSync` child-process pattern | role-match |
| `src/App.flow.test.jsx`, `src/game/seedCode.test.js`, `src/content/signoff.test.js`, `scripts/signoff.mjs` (string edits) | test/script | transform | themselves | exact (modify) |
| `e2e/lib/harness.mjs` (BASE, `base` option, CSP header and listener) | utility | request-response | itself, lines 12, 37-74, 111-140 | exact (modify) |
| `e2e/run.mjs` (`--url`) | utility | request-response | itself, `parseArgs` lines 30-54, `--no-build` branch 106-111 | exact (modify) |
| `e2e/checks/headers.mjs` | test (e2e) | request-response | `e2e/checks/offline.mjs` (fetch-and-compare parts) | role-match |
| `e2e/checks/moved.mjs` | test (e2e) | event-driven | `e2e/checks/two-deploy.mjs` (build A, serve, switch to B, `waitForWorker`) | role-match |
| `e2e/checks/live-update.mjs` (WR-01, constants) | test (e2e) | request-response | itself, lines 55-75, 235-238 | exact (modify) |
| `.github/workflows/deploy.yml` (rewrite) | config (CI) | batch | itself | exact (modify) |
| `.github/workflows/moved.yml` | config (CI) | batch | current `deploy.yml` (Pages steps) | exact |
| `deploy/bin/pilgrims-pull.sh`, `deploy/bin/pilgrims-rollback.sh` | utility (script) | batch / file-I/O | `deploy.yml` curl retry loops; `scripts/fetch-sources.mjs` for the "pinned download + check" idea | partial |
| `deploy/systemd/pilgrims-pull.service`, `.timer` | config | event-driven | none in repo; live `questboard-autodeploy` units (RESEARCH Pattern 3) | no repo analog |
| `deploy/nginx/pilgrims.vhost.conf` | config | request-response | none in repo; RESEARCH Pattern 2 block, fourmothers vhost on broadside | no repo analog |
| `deploy/README.md` | doc | n/a | `docs/PWA.md` | role-match |
| `docs/PWA.md`, `.claude/CLAUDE.md`, `.planning/REQUIREMENTS.md`, `.planning/PROJECT.md`, `.planning/ROADMAP.md` | doc | n/a | themselves (Phase 7 `PWA-03` amendment style) | exact (modify) |

## Pattern Assignments

### `vite.config.js` (config, modify)

**Analog:** itself.

Current lines to change (`vite.config.js:22-34`):
```js
export default defineConfig(({ command }) => ({
  base: '/pilgrims-predestined-path/',
  ...
      manifest: {
        id: '/pilgrims-predestined-path/',
```
Change to `const BASE = process.env.PPP_BASE || '/'` at module scope next to `KILL_SWITCH` (line 7 style: UPPER_SNAKE const plus a comment pointing at docs/PWA.md), then `base: BASE` and `id: BASE`. Keep `selfDestroying: KILL_SWITCH` (line 29) and the `// Kill switch: see docs/PWA.md` comment untouched; the moved build must NOT use this file's flag (RESEARCH Alternatives). Use `process.env`, never `--base` on the CLI from git-bash (MSYS rewrites `/` to `/Program Files/Git/`).

### `vite.moved.config.js` (config, transform)

**Analog:** `vite.config.js` (all). Copy the import block (lines 1-3), `defineConfig` shape, the `manifest` object (lines 32-46, same name/colors/icons, `id` and `base` = `'/pilgrims-predestined-path/'`), and set `VitePWA({ selfDestroying: true, ... })` with no `workbox` globs. Add `build: { outDir: 'dist-moved', rollupOptions: { input: { index: 'moved/index.html', 404: 'moved/404.html' } } }`. Do not import `buildId`; the moved pages carry no build id. Cite `node_modules/vite-plugin-pwa/dist/index.js:173-196` for the stub in a comment.

### `package.json` (config)

**Analog:** scripts block at line 9 onward (`"sources:refresh": "node scripts/fetch-sources.mjs"`). Add `"build:moved": "vite build --config vite.moved.config.js"` in the same one-line-per-script style.

### `moved/index.html`, `moved/404.html` (static page)

**Analog:** root `index.html` (uses `%BASE_URL%` and `/src/main.jsx` entry). Copy the head (charset, viewport, theme-color `#0a0608`, favicon link); replace the body with the "We moved" copy, an `<a id="moved-link">`, a `<noscript>` link and `<meta http-equiv="refresh">` to the bare new origin, and `<script type="module" src="./redirect.js">`. Both files identical in behavior. Copy rules: no em dashes, ASCII quotes. Note that the CSP on Pages is not controlled, but keep the script external anyway.

### `moved/redirect.js` (utility, transform)

**Analog:** RESEARCH "Moved redirect target" code example (use verbatim); style match `src/game/seedCode.js` (pure exported helper, side effect guarded). Constants for scheme and host; set `a.href` and `textContent` only, never `innerHTML`.

### `src/moved.test.js` and `src/build-output.test.js` (tests)

**Analog:** `src/build-output.test.js:14-57`.

**Child-process build, not `vite.build()`** (lines 15-25), copy for the moved build with `--config vite.moved.config.js`:
```js
const VITE_BIN = join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
beforeAll(() => {
  out = mkdtempSync(join(tmpdir(), 'ppp-dist-'));
  // Child process, not vite.build(): Vitest sets NODE_ENV=test, which would ship the dev React bundle.
  execFileSync(process.execPath, [VITE_BIN, 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'silent'], {
    env: { ...process.env, NODE_ENV: 'production' }, stdio: 'pipe' });
}, 120_000);
afterAll(() => rmSync(out, { recursive: true, force: true }));
```
**Constants to rewrite** (lines 14, 44-47, 53): `BASE='/'`, `ORIGIN='https://pilgrims.519green.net'`. Because `underBase` (line 47) and `startsWith(BASE)` (line 63) become vacuous, tighten per RESEARCH Pattern 1 (`startsWith('/') && !startsWith('//')`, explicit `m.scope/start_url/id === '/'`, line 70 regex replaced by "every root-absolute `url(/...)` names a file", lines 82-83 regex to `^\/assets\/index-...`, scope regex at line 160). Keep `EXPECT_KILL_SWITCH = false` (line 57) untouched. `src/moved.test.js` asserts the moved `sw.js` contains `unregister` and no `precacheAndRoute`, base is the old path, and `redirect.js` `target('?seed=226K78&a=1', '#top')` keeps both.

### `src/deploy.test.js` (test, text pins)

**Analog:** `src/build-output.test.js` style (`describe`/`it`, `readFileSync` of repo files) and `src/content/signoff.test.js:174` (pins a script's output string). Read `deploy/nginx/pilgrims.vhost.conf`, `.github/workflows/deploy.yml`, and the exported CSP constant from `e2e/lib/harness.mjs`; assert byte-equal CSP, every D-15..D-18 header, gzip types, manifest mime, workflow has `npm test` before `npm run build`, no `deploy-pages` in `deploy.yml`, actions pinned by 40-hex SHA, `contents: write` only in the release job.

### `src/deploy.script.test.js` (test, batch)

**Analog:** `src/build-output.test.js:21` (`execFileSync(process.execPath, ...)`); here spawn `bash deploy/bin/pilgrims-pull.sh` with env overrides (base URL pointed at a local file server, temp dirs). Skip with a message on plain win32 (git-bash `ln -s` copies); run under WSL or CI. Cover: sha mismatch, tar traversal, failed marker stops loop, prune to 3, rollback flip.

### `e2e/lib/harness.mjs` (modify)

**Analog:** itself.

**Constant and server** (lines 12, 42-65). Change `BASE` to `'/'`; make the signature `serveSwitchable(dirA, { base = BASE } = {})` and replace the two uses of `BASE` at lines 55, 57, 68 with `base`. Add the CSP string as `export const CSP = "default-src 'self'; ..."` and send it in the `res.writeHead` headers at line 63:
```js
res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': cache });
```
**Violation listener**: add a second `page.addInitScript` after line 140 in `openPage` (same once-per-call style as the graphics pin at lines 127-140) that registers `document.addEventListener('securitypolicyviolation', e => (window.__csp ||= []).push(e.blockedURI + '|' + e.violatedDirective))`. `errors` is already the collector returned from `openPage`; push to it or expose `__csp` for groups.

### `e2e/run.mjs` (modify)

**Analog:** itself. Add to `parseArgs` (line 30-54) following the `--out` pattern:
```js
else if (a === '--url') args.url = argv[++i];
```
add `url: null` to the `args` literal (line 31); in `main` (lines 106-111) extend the build branch:
```js
if (args.url) baseUrl = args.url.endsWith('/') ? args.url : args.url + '/';
else if (!args.noBuild) { buildSite({ outDir: dist }); server = await serveSwitchable(dist); baseUrl = server.baseUrl; }
```
Update the header comment (lines 1-21) and the usage line (line 83).

### `e2e/checks/headers.mjs` (e2e group)

**Analog:** `e2e/checks/offline.mjs` (default export `async function (ctx)`, `ctx.check(name, ok, detail)`, fetch against `ctx.baseUrl`); header comment style at lines 1-29 (group name, run command, per-part description). Use Node `fetch` (no browser) for headers; assert D-15 to D-18 values, gzip with `accept-encoding: gzip`, manifest content-type, and the http to https 301 (`redirect: 'manual'`).

### `e2e/checks/moved.mjs` (e2e group)

**Analog:** `e2e/checks/two-deploy.mjs` plus `harness.mjs` `buildSite({ outDir })` and `serveSwitchable` (switchTo). Import `waitForWorker` the way `offline.mjs:30` does (`import { waitForWorker } from './two-deploy.mjs';`). Build A with `PPP_BASE=/pilgrims-predestined-path/` (needs `buildSite` to accept an env override), M with `vite.moved.config.js`, serve both with `{ base }`, install A's worker with `ctx.openPage(ctx, 'phone', { serviceWorkers: 'allow' })`, `switchTo(M)`, `registration.update()`, assert zero registrations, empty caches, navigation to `https://pilgrims.519green.net/?seed=...` intercepted with `page.route`.

### `e2e/checks/live-update.mjs` (modify)

**Analog:** itself, lines 62-71 constants (`LIVE`, `RELEASED`, `DEPLOY_WORKFLOW`, `SMOKE_STEP`):
```js
export const LIVE = 'https://avocadopanic.github.io/pilgrims-predestined-path/';
const LIVE_WAIT_MS = 9 * 60 * 1000;
const RELEASED = '7a0986d24af9871d040390826af8e1c91e3b5854';
const DEPLOY_WORKFLOW = 'Deploy to GitHub Pages';
const SMOKE_STEP = 'Smoke check live PWA files';
```
Change `LIVE` to `https://pilgrims.519green.net/`, workflow and step names to the rewritten ones, `LIVE_WAIT_MS` to 15 minutes, drop `RELEASED` (require `headSha === origin`). WR-01 at lines 235-238: remove the `translationOnA === null` assertion, keep recording it (RESEARCH "WR-01 fix" snippet), and update the "A is the 6.1 build" comments (lines 29-32, 235).

### `.github/workflows/deploy.yml` (rewrite)

**Analog:** itself. Keep verbatim: `on.push.branches/paths-ignore` (lines 3-11), `concurrency` shape (lines 18-20, group renamed `release`), the three SHA-pinned steps (lines 29-36):
```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
- uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0
  with:
    node-version: 24
    cache: npm
- run: npm ci
- run: npm test
- run: npm run build
```
Drop `pages: write`, `id-token: write`, the `environment` block and the three Pages actions (lines 37-42). Reuse the retry-loop pattern for the live job (lines 47-53 and 59-71: `for i in 1 2 3 4 5 6; do ... curl -fsS -o /dev/null "${BASE_URL}${f}?cb=${GITHUB_RUN_ID}" ...; sleep 10; done`), swapping the grep target to `assets/index-` (no base prefix) and adding `favicon.svg` and the header asserts from RESEARCH "CI live tail". Build/release/live job split and `gh release create` flow: RESEARCH Pattern 3.

### `.github/workflows/moved.yml` (new)

**Analog:** current `deploy.yml` (before rewrite). Copy lines 13-20 (permissions with `pages: write`, `id-token: write`; concurrency group `pages`), the `environment: github-pages` block (22-26) and steps 29-42 (checkout, setup-node, `npm ci`, configure-pages, upload-pages-artifact with `path: ./dist-moved`, deploy-pages). Replace `on:` with `workflow_dispatch:` only, replace `npm run build` with `npm run build:moved`, keep `npm test`. Keep the same three Pages action SHAs (`45bfe019...`, `fc324d35...`, `368f8252...`).

### `deploy/bin/pilgrims-pull.sh` and `pilgrims-rollback.sh` (utility, batch)

**Analog (partial):** the `deploy.yml` curl retry loop (lines 59-71) for retry-with-sleep and `-fsS`; behavioural spec is RESEARCH Pattern 3 "Server pull script" steps 1-8. No shell script exists in the repo to copy header conventions from; use `#!/usr/bin/env bash`, `set -euo pipefail`, LF (`.gitattributes` forces it), env-overridable paths (`PILGRIMS_ROOT`, `PILGRIMS_BASE_URL`, `PILGRIMS_SMOKE_RESOLVE`) so `src/deploy.script.test.js` can drive it. Relative symlink target; `mv -T current.new current`; `failed/<sha>` marker; no `sed -i`.

### `deploy/systemd/*` and `deploy/nginx/pilgrims.vhost.conf` (no repo analog)

Use RESEARCH Pattern 2 (nginx block) and Pattern 3 (units) verbatim as the source text; they mirror broadside's live `questboard-autodeploy.timer/service` and the fourmothers static vhost (not in this repo, read-only on the server). Wrap the vhost in `# BEGIN pilgrims-vhost` / `# END pilgrims-vhost` markers (the box's convention). The CSP string in the vhost must be byte-equal to the `CSP` export in `e2e/lib/harness.mjs` (pinned by `src/deploy.test.js`).

### `docs/PWA.md` and requirement docs (modify)

**Analog:** `docs/PWA.md` section layout (`## Deploy policy` line 122, `## Kill switch` line 180 with `### Side effects` line 186 and `### Procedure` line 192, `## Rehearsal record` line 200). Add a "Moved to pilgrims.519green.net" section and a second-use note under the kill switch; edit lines 7, 8, 189 and rule 2 prose for the new URLs and base. For REQUIREMENTS: follow the Phase 7 `PWA-03` amendment style (append a "superseded 2026-12-21 by HOST-01 to HOST-03" note to `DEPL-02` and `DEPL-03`, keep `[x]`).

## Shared Patterns

### Text and copy rules
**Apply to:** `moved/*.html`, docs, comments, README. No em dashes, ASCII straight quotes, none of the banned AI-isms; 2-space indent, LF line endings.

### Child-process build in tests
**Source:** `src/build-output.test.js:15-27` and `e2e/lib/harness.mjs:28-35` (`buildSite`). Never `vite.build()` under Vitest (dev React bundle). Reuse `buildSite`; extend it with an `env` option for `PPP_BASE` and a `config` option for `vite.moved.config.js`.

### Two-key kill-switch guard
**Source:** `vite.config.js:6-7` and `src/build-output.test.js:55-57`. Leave both false and untouched; the moved build is a separate config so this guard keeps protecting the real build.

### Check-group shape
**Source:** `e2e/checks/offline.mjs:30-48`: default-export async function taking `ctx`, `ctx.openPage(ctx, preset, opts)`, `ctx.check(name, ok, detail)`, header comment listing each part. Applies to `headers.mjs` and `moved.mjs`.

### SHA-pinned actions
**Source:** `.github/workflows/deploy.yml:29-42`. All workflow `uses:` lines pinned by commit SHA with a version comment. New pins from RESEARCH: `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2`, `actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2`.

### Guard clauses over try/catch
**Source:** `.claude/CLAUDE.md` Conventions. Early returns, optional chaining; no try/catch in game code. Applies to `moved/redirect.js`.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `deploy/nginx/pilgrims.vhost.conf` | config | request-response | No nginx config in the repo; use RESEARCH Pattern 2 |
| `deploy/systemd/pilgrims-pull.service`, `.timer` | config | event-driven | No unit files in the repo; use RESEARCH Pattern 3 (mirrors broadside's `questboard-autodeploy`) |
| `deploy/bin/*.sh` | utility | batch | No shell scripts in the repo; use RESEARCH step list, `deploy.yml` retry loop for style |

## Metadata

**Analog search scope:** `.github/`, `scripts/`, `e2e/`, `src/` (tests), `docs/`, `vite.config.js`, `package.json`, `public/`; RESEARCH.md for server-side material.
**Files read:** 08-CONTEXT.md, 08-RESEARCH.md, deploy.yml, vite.config.js, e2e/run.mjs, e2e/lib/harness.mjs (1-140), src/build-output.test.js (1-100), e2e/checks/offline.mjs (1-60), e2e/checks/live-update.mjs (55-75), scripts/signoff.mjs (1-60).
**Pattern extraction date:** 2026-12-21
