---
phase: "2"
slug: "installable-with-safe-updates"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-09-30"
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.2, Node environment (no jsdom) |
| **Config file** | `vite.config.js` (`test.include: ['src/**/*.test.{js,jsx}']`) |
| **Quick run command** | `npx vitest run src/pwa src/App.smoke.test.jsx` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~15 seconds (full suite includes the production-build test) |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/pwa src/App.smoke.test.jsx`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green, then `npm run build && npm run preview` DevTools check (Application > Manifest: no errors, identity under the base)
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 02-01-T1 | 02-01 | 1 | PWA-04, PWA-01 | - | Update offered on setup, applied on Start | tracer | `npm test` + build emits sw.js/manifest | yes | ✅ green |
| 02-01-T2 | 02-01 | 1 | PWA-04 | - | Game in another tab never reloaded | unit | `npx vitest run src/pwa` | yes | ✅ green |
| 02-01-T3 | 02-01 | 1 | PWA-01 | - | Manifest id/scope and worker stay under base (SC5) | build | `npx vitest run src/build-output.test.js` | yes | ✅ green |
| 02-02-T1 | 02-02 | 2 | PWA-01, PWA-02 | supply chain | Generator packages vetted before npx run | checkpoint | `npm view` legitimacy loop | n/a | ✅ green |
| 02-02-T2 | 02-02 | 2 | PWA-01, PWA-02 | - | Built game installable with own icons | tracer | icon size check + `npm test` | yes | ✅ green |
| 02-02-T3 | 02-02 | 2 | PWA-01, PWA-02 | - | Install row on Chromium, Share line on iOS | unit | `npx vitest run src/pwa src/App.smoke.test.jsx` | yes | ✅ green |
| 02-03-T1 | 02-03 | 3 | PWA-04 | - | Kill switch rehearsed; docs/PWA.md written | script | `killswitch.mjs` + docs key grep | yes | ✅ green |
| 02-03-T2 | 02-03 | 3 | PWA-01 | - | Deploy smoke-checks live PWA files | ci | `npm run build` + dist file check | yes | ✅ green |
| 02-04-T1 | 02-04 | 4 | PWA-01, PWA-02 | - | Push gate for release A | checkpoint | git ancestry check | n/a | ✅ green |
| 02-04-T2 | 02-04 | 4 | PWA-01, PWA-02 | - | Live PWA files and install UI on release A | live | deploy run + live file/installable checks | n/a | ✅ green |
| 02-05-T1 | 02-05 | 5 | PWA-04 | - | Push gate for release B | checkpoint | git diff gate | n/a | ✅ green |
| 02-05-T2 | 02-05 | 5 | PWA-04 | - | Live two-deploy: offer, Start apply, untouched game | live | `live-update.mjs` + deploy run | n/a | ✅ green |
| 02-06-T1 | 02-06 | 1 | PWA-04 | CR-01 | Blocked storage still opens and starts the game | tracer | `npx vitest run src/pwa/startHandoff.test.js` | yes | ✅ green |
| 02-06-T2 | 02-06 | 1 | PWA-04 | - | Start-with-update never wedges, never fires twice | unit | `npx vitest run src/pwa/startWithUpdate.test.js` | yes | ✅ green |
| 02-06-T3 | 02-06 | 1 | PWA-04 | - | "Loading the new version..." and locked choices | smoke + manual | `npx vitest run src/App.smoke.test.jsx` (see Manual-Only) | yes | ✅ green |
| 02-07-T1 | 02-07 | 2 | PWA-01, PWA-04 | WR-02 | CI refuses takeover worker (clientsClaim, skipWaiting) or transparent icon | build | `npx vitest run src/build-output.test.js` | yes | ✅ green |
| 02-07-T2 | 02-07 | 2 | PWA-01 | WR-03 | Ignored errors in install.js explained | unit | `npx vitest run src/pwa/install.test.js` | yes | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `src/pwa/install.test.js`: covers PWA-01, PWA-02 (install row mode, beforeinstallprompt stash, appinstalled)
- [x] `src/pwa/updates.test.js`: covers PWA-04 (SC3, SC4, D-05 visibility throttle, onNeedReload gating)
- [x] `src/pwa/startHandoff.test.js`: covers D-01 (round trip, expiry, invalid JSON, numP validation)
- [x] Extend `src/build-output.test.js` with the SC5 manifest, sw.js and icon assertions
- [x] Extend `src/App.smoke.test.jsx` to assert the build id footer (`dev` under Vitest)

No new test framework needed.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Install on Android Chrome and desktop Chrome/Edge opens the game at the live URL in its own window | PWA-01 / SC1 | Needs a real browser install flow on the live site | Visit live URL, click Install on setup, launch the installed app |
| iPhone/iPad Home Screen icon is the game art, label "Pilgrim's Path", opens the game; row hidden when launched from Home Screen | PWA-02 / SC2 | No iOS device in automation | Safari: Share > Add to Home Screen, launch from icon |
| Two-deploy update check: hint on setup after a new deploy, Start loads the new build, mid-game deploy never reloads | PWA-04 / SC3 / SC4 | Requires two real deploys | Checklist in `docs/PWA.md` |
| App start-flow wiring while an update loads: pilgrim buttons and Start disabled, "Loading the new version..." shown, timer cancelled on unmount (review IN-01) | PWA-04 | Driving a click needs jsdom or a testing library, a new dev dependency; helper logic is unit-tested in `startWithUpdate.test.js` | Two-deploy check in `docs/PWA.md`; passed as 02-UAT.md test 5 (2026-10-04) |
| Kill-switch rehearsal (`selfDestroying: true`) unregisters the worker and clears caches, one reload per window | D-15 | DevTools inspection on a local build + preview | Steps in `docs/PWA.md`; nothing self-destroying is deployed |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-10-04

---

## Validation Audit 2026-10-04

| Metric | Count |
|--------|-------|
| Gaps found | 2 |
| Resolved | 1 |
| Escalated | 1 |

- Resolved: PWA-04 takeover guard now also asserts the prompt-mode SKIP_WAITING handler is present and no unconditional `self.skipWaiting()` exists (`src/build-output.test.js:144-146`). Mutation check: adding `skipWaiting: true` to the workbox block fails the test.
- Escalated to Manual-Only (user decision): App start-flow wiring (review IN-01).
