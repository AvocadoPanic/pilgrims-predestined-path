---
phase: 02-installable-with-safe-updates
verified: 2026-10-04T16:30:00Z
status: passed
score: 6/6 must-haves verified
covered_files:
  - .github/workflows/deploy.yml
  - .planning/REQUIREMENTS.md
  - .planning/ROADMAP.md
  - .planning/phases/02-installable-with-safe-updates/02-01-PLAN.md
  - .planning/phases/02-installable-with-safe-updates/02-01-SUMMARY.md
  - .planning/phases/02-installable-with-safe-updates/02-02-PLAN.md
  - .planning/phases/02-installable-with-safe-updates/02-02-SUMMARY.md
  - .planning/phases/02-installable-with-safe-updates/02-03-PLAN.md
  - .planning/phases/02-installable-with-safe-updates/02-03-SUMMARY.md
  - .planning/phases/02-installable-with-safe-updates/02-04-PLAN.md
  - .planning/phases/02-installable-with-safe-updates/02-04-SUMMARY.md
  - .planning/phases/02-installable-with-safe-updates/02-05-PLAN.md
  - .planning/phases/02-installable-with-safe-updates/02-05-SUMMARY.md
  - .planning/phases/02-installable-with-safe-updates/02-06-PLAN.md
  - .planning/phases/02-installable-with-safe-updates/02-06-SUMMARY.md
  - .planning/phases/02-installable-with-safe-updates/02-07-PLAN.md
  - .planning/phases/02-installable-with-safe-updates/02-07-SUMMARY.md
  - .planning/phases/02-installable-with-safe-updates/02-UAT.md
  - .planning/phases/02-installable-with-safe-updates/COVERAGE.md
  - docs/PWA.md
  - index.html
  - scripts/pwa-assets.config.mjs
  - src/App.jsx
  - src/App.smoke.test.jsx
  - src/build-output.test.js
  - src/main.jsx
  - src/pwa/install.js
  - src/pwa/startHandoff.js
  - src/pwa/startHandoff.test.js
  - src/pwa/startWithUpdate.js
  - src/pwa/startWithUpdate.test.js
  - src/pwa/store.js
  - src/pwa/updates.js
  - vite.config.js
covered_digest: "v1:sha256:c74c6cab9d96094009751b1887ea366ab4cdf6e06b51a1f48da4e578b6d22b68"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 6/6
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  human_items_resolved_by: 02-UAT.md (6 of 6 pass, 2026-10-04)
gaps: []
deferred: []
advisory: []
coincidental_reliance_items: []
---

# Phase 2: Installable, With Safe Updates Verification Report

**Phase Goal:** As a player, I want to install the game on my phone or computer and get new versions between games, so that it opens like an app and an update never ends a game in progress.
**Verified:** 2026-10-04T16:30:00Z
**Status:** passed
**Re-verification:** Yes. Previous status was `human_needed` (6/6 truths, six human items). The human items are resolved by `02-UAT.md`; the codebase was regression-checked.

## Re-verification Summary

The previous report had no open gaps, only six human items: push and deploy, Android install, desktop install, iPhone/iPad Add to Home Screen, setup-screen device update, and in-game no-reload. `02-UAT.md` (status complete, 6 passed, 0 issues, 0 pending) records all six as `pass`. I read it and did not re-list the items as outstanding. I did not re-perform the device checks; they are human-run evidence recorded in the UAT file. Everything else was re-checked against the code.

Delta since the previous verification (`adcfb7a`): `git diff --stat adcfb7a HEAD` touches only `02-UAT.md` (new) and `COVERAGE.md` (opt-out reason shortened). No source file changed, so the earlier code-level verification stands; I re-ran the suite and the live checks to confirm rather than assume.

## Observable Truths (ROADMAP success criteria are the contract)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC1 | Android or desktop Chromium: setup screen shows Install button; installed app opens the game under the base path | VERIFIED | `src/App.jsx:433` renders "Install this game" for `installMode==="prompt"`. Live `manifest.webmanifest` returns 200 `application/manifest+json`; build test checks scope, start_url and id. UAT items 2 and 3 pass on a real Android device and desktop Chrome/Edge (install, own window, gold cross, button gone inside the app, no re-offer after dismissal) |
| SC2 | iPhone Safari: Share, Add to Home Screen instructions; own icon; hidden when installed | VERIFIED | `src/App.jsx:434` shows the instruction line for `installMode==="ios"`; `public/apple-touch-icon-180x180.png` exists and the build test asserts 180x180 opaque. UAT item 4 passes on a real iPhone/iPad (icon is the gold cross labelled "Pilgrim's Path", opens the game, nothing shown when installed) |
| SC3 | After a deploy, a returning player is offered the update on setup and accepting loads the new version | VERIFIED | `src/pwa/startWithUpdate.js` read in full: UI locked, handoff saved in try/catch, 4000 ms fallback armed before `updates.apply()`, apply wrapped in try/catch. `App.jsx:341` calls `startFlow.start`; `App.jsx:432` shows "A new version will load when you start." / "Loading the new version..."; `App.jsx:340` consumes the handoff on mount to restore pilgrim count. 13 fake-timer tests pass. UAT item 5 passes on a real device |
| SC4 | A game in progress never reloads; update offered at setup instead | VERIFIED | `App.jsx:329` `setSafeToReload(phase==="setup")`; fallback path calls `updates.setSafeToReload(false)` before `begin` (`startWithUpdate.js:32`). Built `dist/sw.js`: `skipWaiting` x1 (inside the `SKIP_WAITING` message handler), `clientsClaim` x0 (grepped this run). UAT item 6 passes on a real device |
| SC5 | Live manifest, worker and icons under the base; build test fails if scope, start_url, id leave the path or a required icon is missing | VERIFIED | `src/build-output.test.js` passes inside `npm test` this run. Live fetch this run: `manifest.webmanifest` 200, `sw.js` 200 `application/javascript`, `pwa-192x192.png` 200 `image/png` under the base. Deploy run 37071082235 conclusion `success`, headSha `281b728` (confirmed with `gh run view`) |
| CR | Update/install code must not stop the game opening in any browser the game opened in before | VERIFIED | `src/pwa/startHandoff.js:4-11` `defaultStorage()` wraps the `sessionStorage` read in try/catch; `save`, `clear`, `consume` guard `if (!storage)` inside their `try`. `startWithUpdate.js` wraps `save` in try/catch so a blocked storage cannot wedge Start. Tests cover the throwing getter. Unchanged since the previous verification, which reproduced it with a Node script |

**Score:** 6/6 truths verified, 0 behavior-unverified. The behavior-dependent truths (SC3, SC4, CR) have passing named-behavior tests (fake-timer suite, gating tests in `updates.test.js`, throwing-getter tests) plus real-device UAT.

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/pwa/startHandoff.js` | Validated one-shot handoff that cannot throw | VERIFIED | Read this run; guarded |
| `src/pwa/startWithUpdate.js` | Tested start-with-update helper | VERIFIED | 68 lines, wired at `App.jsx:331,332,341` |
| `src/pwa/startWithUpdate.test.js`, `startHandoff.test.js` | Fake-timer and throwing-getter tests | VERIFIED | Pass in the 79-test run |
| `src/App.jsx` | Applying state, install row, update hint | VERIFIED | `App.jsx:329-341,432-434` |
| `src/build-output.test.js` | SC5 gate plus takeover and icon-opacity guards | VERIFIED | Passes; see WR-01 note below |
| `vite.config.js`, `src/pwa/updates.js`, `store.js`, `install.js`, `src/main.jsx`, `index.html`, `docs/PWA.md`, `scripts/pwa-assets.config.mjs`, `.github/workflows/deploy.yml` | As in earlier verifications | VERIFIED | Present; none changed since `adcfb7a` |
| `public/` (192, 512, maskable-512, apple-touch-180, favicon.svg) | Required icons | VERIFIED | All five present on disk and the 192 is served live |

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| App.jsx | startWithUpdate | `createStartWithUpdate({updates, save, clear, onApplyingChange})` | WIRED | `App.jsx:331` |
| App.jsx | startFlow.start / cancel | `onStart` and unmount cleanup | WIRED | `App.jsx:341`, `332` |
| App.jsx | startHandoff | `consumeStartHandoff()` mount effect | WIRED | `App.jsx:340` |
| App.jsx | updates | `setSafeToReload(phase==="setup")` | WIRED | `App.jsx:329` |
| startWithUpdate | updates | `apply`, `isReloading`, `setSafeToReload` | WIRED | `startWithUpdate.js:25,32,51` |

## Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| Update hint (`App.jsx:432`) | `updateWaiting`, `applying` | workbox callbacks via `updates.getSnapshot`; helper's `onApplyingChange` | Yes | FLOWING |
| Install row (`App.jsx:433-434`) | `installMode` | `beforeinstallprompt`, `appinstalled`, matchMedia, navigator | Yes | FLOWING |

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full suite, run once | `npm test` | 6 files, 79 tests passed | PASS |
| Worker takeover tokens in built worker | `grep -o "skipWaiting\|clientsClaim" dist/sw.js` | `skipWaiting` x1, `clientsClaim` x0 | PASS |
| Live site serves the new bundle | fetch live `index.html` | `index-lZCzVWMc.js`, matches UAT note | PASS |
| Live PWA files | `curl` manifest, sw.js, pwa-192x192.png | 200, 200, 200 with correct types | PASS |
| Deploy of pushed commits | `gh run view 37071082235` | `success`, headSha `281b728` | PASS |
| Remote state | `git ls-remote origin main` | `281b728`; local HEAD `e0541fc` is the docs-only UAT commit on top | PASS (no source unpushed) |

## Probe Execution

Step 7c: SKIPPED. No `probe-*.sh` exists and no plan declares one.

## Requirements Coverage

PLAN frontmatter IDs: 02-01 [PWA-04, PWA-01], 02-02 [PWA-01, PWA-02], 02-03 [PWA-04, PWA-01], 02-04 [PWA-01, PWA-02], 02-05 [PWA-04], 02-06 [PWA-04, PWA-01, PWA-02], 02-07 [PWA-01, PWA-04]. Union is PWA-01, PWA-02, PWA-04, which matches the ROADMAP Phase 2 line and the task. All three are in REQUIREMENTS.md (lines 23, 24, 26) and the traceability table maps them to Phase 2. PWA-03 and PWA-05 map to Phase 7. No orphaned requirements.

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|--------------|-------------|--------|----------|
| PWA-01 | 02-01, 02-02, 02-03, 02-04, 02-06, 02-07 | Install from an Install button on setup (Android or desktop Chromium) | SATISFIED | `App.jsx:433`, `install.js`, manifest and icon build tests; UAT items 2 and 3 pass on devices |
| PWA-02 | 02-02, 02-04, 02-06 | iPhone "Share, then Add to Home Screen" instructions | SATISFIED | `App.jsx:434`, install-mode unit tests, apple-touch-icon build test; UAT item 4 pass on iPhone/iPad |
| PWA-04 | 02-01, 02-03, 02-05, 02-06, 02-07 | Update offered on setup or end screen; never reloads during play | SATISFIED | `updates.js`, `startWithUpdate.js`, gating and fake-timer tests; UAT items 1, 5 and 6 pass |

**Action for the orchestrator (planning bookkeeping, not a gap):** `.planning/REQUIREMENTS.md` still shows PWA-01, PWA-02 and PWA-04 as `[ ]` / "Pending" (lines 23, 24, 26, 113, 114, 116). They were held pending device UAT on purpose (commit `adcfb7a`). That condition is now met, so all three should flip to `[x]` / "Complete" together. REQUIREMENTS.md is in `covered_files`, so if it is edited after this report, re-run `verification.fingerprint` and refresh `covered_digest`.

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/build-output.test.js` | 141-145 | Guard forbids `clientsClaim` but would not fail on `workbox.skipWaiting: true` (review WR-01) | Warning | Regression-guard hardening only. Current `vite.config.js` and built `sw.js` are correct (grep above). Not a phase must-have; SC5 does not require it. Fold into the next phase that edits `vite.config.js` or `build-output.test.js` |
| `src/App.jsx`, `src/pwa/startWithUpdate.js` | 341, 21 | App-level wiring of start flow untested; blocked `reload()` leaves setup locked (review IN-01 to IN-03) | Info | Coverage and robustness notes; real-device UAT 5 exercised the wiring |
| `src/build-output.test.js` | 101-129 | Duplicated icon code (IN-04) | Info | Cleanup |

No `TBD`, `FIXME` or `XXX` markers in the phase's source, config, workflow or docs files (grep, no hits). No stubs found in the files read.

## Human Verification Required

None outstanding. All six items from the previous report are resolved by `02-UAT.md` (6 passed, 0 issues, 0 pending, 0 blocked).

## Gaps Summary

No gaps. The phase goal is achieved: the game installs on Android, desktop Chromium and iOS with its own icon; new versions are offered on the setup screen and load when the player starts; a game in progress never reloads; and a browser that blocks storage still opens the game. The code is wired and covered by a passing 79-test suite, the pushed commits are live and the deploy succeeded, and real-device UAT passed 6 of 6. The one carried item is the non-blocking WR-01 hardening note above.

---

_Verified: 2026-10-04T16:30:00Z_
_Verifier: Claude (gsd-verifier)_

## Post-Verification Addendum 2026-10-04

After this report was written, `/gsd-validate-phase 02` added two assertions to `src/build-output.test.js:144-146` (commit cfa8f8b): the prompt-mode SKIP_WAITING handler must be present and no unconditional `self.skipWaiting()` may appear in `dist/sw.js` (review WR-01). Test-only change; no implementation file changed. Setting `workbox.skipWaiting: true` was confirmed to fail the test, and `npx vitest run src/build-output.test.js` passes (10/10). `covered_digest` was recomputed with `verification.fingerprint` to cover this change; status is unchanged.
