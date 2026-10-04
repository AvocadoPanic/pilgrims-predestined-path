---
phase: "2"
slug: "installable-with-safe-updates"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-04"
---

# Phase 2: Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| npm registry to developer machine | vite-plugin-pwa, workbox and rollup enter node_modules and the lockfile; the icon generator and playwright-core run from npx cache or the scratchpad only | Third-party code (build-time) |
| sessionStorage on the shared avocadopanic.github.io origin to App | The start handoff is read back after a reload; any project page on the origin could write the key | Pilgrim count only (non-sensitive) |
| Browser storage policy to App | Whether reading sessionStorage throws is up to the browser and the player's settings | None (availability) |
| Deployed sw.js to every visitor's browser | A worker persists on devices and decides which build they run; the kill switch is the only remote recovery | Cached app shell |
| Browser install events to App | beforeinstallprompt and appinstalled come from the browser; the app decides when prompt() runs | None |
| public/ assets to every visitor | Committed icons are served to and cached by installed clients | Static images |
| Push to main to the Actions runner and live site | The workflow decides which pushes publish; PAGE_URL comes from the deploy step output | Build artifacts, URL string |
| Local repository to public origin | Everything pushed becomes public and permanent | Source and planning commits |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-02-SC | Tampering | vite-plugin-pwa@^1.3 + workbox; scratch playwright-core | high | mitigate | Registry checks before install; caret pin in `package.json`; lockfile committed; `git ls-files` shows no ppp-pwacheck; playwright-core absent from `package.json` | closed |
| T-02-01 | Tampering | `src/pwa/startHandoff.js` consumeStartHandoff | medium | mitigate | `ppp:` key, JSON.parse in try/catch, `MAX_AGE_MS = 2 * 60 * 1000`, numP validated, key removed on read (`startHandoff.js:1-2`; `startHandoff.test.js`) | closed |
| T-02-02 | Denial of service | Update apply path wiping a game in progress | high | mitigate | `registerType: 'prompt'` in `vite.config.js`; `updates.setSafeToReload(phase==="setup")` at `App.jsx:329`; apply only via Start flow (`App.jsx:341`); `updates.test.js`, `startWithUpdate.test.js`; UAT test 6 | closed |
| T-02-03 | Tampering | Manifest identity and worker scope | high | mitigate | `id: '/pilgrims-predestined-path/'` and `cleanupOutdatedCaches: true` in `vite.config.js`; base-scope and EXPECT_KILL_SWITCH assertions in `src/build-output.test.js` | closed |
| T-02-04 | Information disclosure | Build id footer exposes commit SHA | low | accept | See Accepted Risks Log | closed |
| T-02-05 | Denial of service | registration.update() rejecting offline | low | mitigate | `.catch(() => {})` on update() in `src/pwa/updates.js`; rejecting-update test in `updates.test.js` | closed |
| T-02-SC2 | Tampering | npx @vite-pwa/assets-generator@1.0.2 with sharp install script | high | mitigate | Blocking-human legitimacy gate (02-02 Task 1); exact pin; `--ignore-scripts`; generator absent from `package.json` and lockfile | closed |
| T-02-06 | Spoofing | Install prompt shown without player action | medium | mitigate | `promptInstall` wired only to the Install button in `App.jsx`; store never calls prompt() itself (`install.test.js` "never calls prompt() on its own") | closed |
| T-02-07 | Information disclosure | UA and touch-point detection for the iOS row | low | accept | See Accepted Risks Log | closed |
| T-02-08 | Tampering | Icon or manifest URLs resolving outside the base | medium | mitigate | Manifest icon and apple-touch-icon base/size assertions in `src/build-output.test.js` | closed |
| T-02-09 | Denial of service | Kill-switch stub reloading windows and clearing caches | medium | mitigate | `KILL_SWITCH = false` in `vite.config.js`; two-key procedure (KILL_SWITCH + EXPECT_KILL_SWITCH) in `docs/PWA.md`; local-only rehearsal | closed |
| T-02-10 | Tampering | Deploy cancelled mid-run by a newer push | medium | mitigate | `cancel-in-progress: false` in `.github/workflows/deploy.yml` | closed |
| T-02-11 | Tampering | Script injection via page URL in smoke step | low | mitigate | `PAGE_URL` passed through `env:` in `.github/workflows/deploy.yml` | closed |
| T-02-12 | Denial of service | Needed redeploy skipped on docs-only push | low | accept | See Accepted Risks Log | closed |
| T-02-13 | Tampering | Unpinned or changed workflow actions | low | mitigate | Every `uses:` in `deploy.yml` pinned to a 40-character SHA (0 unpinned at audit) | closed |
| T-02-14 | Repudiation | Push of release A without owner consent | high | mitigate | Blocking-human checkpoint with recorded reply (02-04-SUMMARY) | closed |
| T-02-15 | Tampering | Shipping an unchangeable worker or manifest identity | high | mitigate | SC5 build gate on the exact pushed app files; rehearsed kill switch shipped in A (02-04-SUMMARY) | closed |
| T-02-16 | Information disclosure | Pushing untracked or unintended files | medium | mitigate | Only commits pushed; `.claude/plans` confirmed absent on GitHub (02-04-SUMMARY) | closed |
| T-02-17 | Denial of service | Live PWA files missing or off-base | medium | mitigate | Live file fetch and installability probe (02-04); CI "Smoke check live PWA files" step passed on run 37071082235 | closed |
| T-02-18 | Repudiation | Push of release B without owner consent | high | mitigate | Blocking-human checkpoint with recorded reply (02-05-SUMMARY); the 2026-10-02 gap-closure push was explicitly approved by the owner during UAT | closed |
| T-02-19 | Denial of service | B's deploy reloading a live game | high | mitigate | Live script showed zero navigations on the mid-game tab (02-05-SUMMARY); real-device UAT test 6 passed | closed |
| T-02-20 | Tampering | Scratch script pushing early, twice or with force | medium | mitigate | Single `git push origin main` after A-READY, origin/main confirmed (02-05-SUMMARY) | closed |
| T-02-21 | Information disclosure | Pushing untracked files (release B) | medium | mitigate | Changed-file list shown; `.claude/plans` 404 on GitHub (02-05-SUMMARY) | closed |
| T-02-06-01 | Denial of service | startHandoff default storage read on mount | high | mitigate | `defaultStorage()` wraps the sessionStorage read in try/catch and returns null (`startHandoff.js:4-11`); throwing-getter tests in `startHandoff.test.js` | closed |
| T-02-06-02 | Denial of service | Start button wedged after failed save or apply | medium | mitigate | `UPDATE_FALLBACK_MS` fallback armed before apply; save/apply/clear wrapped (`startWithUpdate.js`; 13 tests in `startWithUpdate.test.js`) | closed |
| T-02-06-03 | Tampering | Late controlling event after fallback begins the game | high | mitigate | setSafeToReload(false) before begin (`startWithUpdate.test.js` order test); unmount `startFlow.cancel()` at `App.jsx:332` | closed |
| T-02-06-04 | Tampering | Handoff value written by another project on the origin | low | mitigate | Validation unchanged (numP 2-4, max 2 minutes, key removed on read); `startHandoff.test.js` | closed |
| T-02-06-05 | Information disclosure | Storage fallback when sessionStorage is blocked | low | mitigate | `defaultStorage` returns null; `startHandoff.js` contains no `localStorage` reference | closed |
| T-02-07-01 | Tampering | Workbox options gaining a worker takeover | high | mitigate | `src/build-output.test.js` asserts no `clientsClaim`, the prompt-mode SKIP_WAITING handler present and no unconditional `self.skipWaiting()`; `skipWaiting: true` mutation proven to fail (2026-10-04, commit cfa8f8b) | closed |
| T-02-07-02 | Tampering | Transparent install icon shipped by a regeneration | low | mitigate | Opacity test over 192, 512 and maskable icons in `src/build-output.test.js` | closed |
| T-02-07-03 | Repudiation | Swallowed matchMedia and prompt() errors leave no trace | low | accept | See Accepted Risks Log | closed |

*Status: open · closed · open (below high threshold, non-blocking)*
*Severity: critical > high > medium > low; only open threats at or above workflow.security_block_on (high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-02-01 | T-02-04 | The repository and its commit SHAs are public; the footer reveals nothing an attacker lacks | Plan-time disposition, 02-01-PLAN | 2026-09-30 |
| AR-02-02 | T-02-07 | UA and touch values are read locally to choose a line of text; nothing is stored or sent | Plan-time disposition, 02-02-PLAN | 2026-09-30 |
| AR-02-03 | T-02-12 | `workflow_dispatch` stays available and is documented in `docs/PWA.md` (D-17) | Plan-time disposition, 02-03-PLAN | 2026-09-30 |
| AR-02-04 | T-02-07-03 | Swallowing is intended and tested; comments at `src/pwa/install.js:38-40,65-67` record what is ignored and why; sufficient at ASVS L1 for a client-only UI hint | Plan-time disposition, 02-07-PLAN | 2026-10-02 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-04 | 31 | 31 | 0 | gsd-secure-phase orchestrator (L1 grep-depth; register authored at plan time, auditor skipped per short-circuit rule) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-04
