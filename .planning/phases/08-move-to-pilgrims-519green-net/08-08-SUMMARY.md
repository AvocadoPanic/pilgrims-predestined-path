---
phase: 08-move-to-pilgrims-519green-net
plan: 08
subsystem: infra
tags: [moved-notice, redirect, service-worker, github-pages, e2e]

requires:
  - phase: 08-move-to-pilgrims-519green-net
    provides: "08-01 PPP_BASE and e2e --url; 08-03 CSP on the local e2e server; 08-07 release A live on the new origin"
provides:
  - "moved/redirect.js, moved/index.html: the We moved page with a Go now link, redirecting after 4000 ms with the query and hash kept"
  - "moved/sw.js: custom stub that unregisters, deletes only ppp: caches and the game's own Workbox precache, reloads open windows, no fetch handler"
  - "vite.moved.config.js: old base build into dist-moved, sw.js from moved/sw.js with no precache list, old-id manifest, 404.html copy"
  - "e2e moved group (fresh visit, bare base, missing path, no script, installed copy) and harness options buildSite env/config, serveSwitchable base/notFoundPage"
  - ".github/workflows/moved.yml: dispatch-only Pages deploy of the moved build with a live stub check"
affects: [08-09, 08-10]

plan_head_before: a1e1bde913dd9a85e04061c8e70c145fbfdb915d
plan_head_after: 8fd3cb8f3e1022f682fe67a8629c8bef157c01db

actuals:
  tokens: 8300
  tasks: 3
  commits: 5

tech-stack:
  added: []
  patterns:
    - "custom classic worker stub built by vite-plugin-pwa injectManifest with no injectionPoint (no precache list)"
    - "worker source and built file run under node:vm with one fake self and a fake Cache Storage"

key-files:
  created:
    - moved/redirect.js
    - moved/index.html
    - moved/sw.js
    - vite.moved.config.js
    - e2e/checks/moved.mjs
    - src/moved.test.js
    - .github/workflows/moved.yml
  modified:
    - e2e/lib/harness.mjs

key-decisions:
  - "The stub names the game's Workbox precache explicitly ('workbox-precache-v2-' + its own scope) besides the ppp: prefix, because vite.config.js sets no cacheId (D-12 as amended 2026-12-21)"
  - "No meta refresh and no build:moved npm script; with scripts off the visible Go now link is the fallback"

requirements-completed: []

coverage:
  - id: D1
    description: "A visitor to the old base, a seed link or a missing path sees the note and a visible Go now link on the old address, then lands on https://pilgrims.519green.net/ with the query and hash unchanged, 3 to 10 s after the page loads"
    requirement: HOST-04
    verification:
      - kind: command
        ref: "node e2e/run.mjs moved --no-build: fresh visit delay 4082 to 4134 ms; bare base and missing path (404 status, seed kept) land on the new address"
        status: pass
    human_judgment: false
  - id: D2
    description: "An installed old copy updates to the stub, unregisters, loses only its ppp: cache and the game's precache, reloads once and lands on the new address with its seed; another project's two caches survive"
    requirement: HOST-04
    verification:
      - kind: command
        ref: "moved group installed copy: registrations 1 to 0, arrivals 1, caches after = other-project:keep and the other project's precache; npx vitest run src/moved.test.js (stub cases on moved/sw.js and the built sw.js)"
        status: pass
    human_judgment: false
  - id: D3
    description: "With scripts off the page shows We moved, the Go now link to the new address and the settings sentence, and stays on the old address"
    requirement: HOST-04
    verification:
      - kind: command
        ref: "moved group no script: 5 checks pass, still on the old base after 6 s"
        status: pass
    human_judgment: false
  - id: D4
    description: "moved.yml runs only by hand, tests before building the moved config, uploads dist-moved, pins every action to a commit and checks the live stub; nothing is pushed or dispatched"
    requirement: HOST-04
    verification:
      - kind: command
        ref: "src/moved.test.js 'moved.yml' describe (4 tests); git fetch origin then ancestor test printed 'not pushed'"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-12-23
status: complete
---

# Phase 8 Plan 08: The moved page, redirect and custom stub worker Summary

**The old address now has a locally proven last version: a page that shows "We moved" and a "Go now" link for 4 seconds then replaces itself with https://pilgrims.519green.net/ plus the visitor's own query and hash, and a custom worker stub that sends installed copies there while deleting only this game's caches; a dispatch-only workflow can deploy it to Pages, and nothing has been pushed or dispatched.**

## What was built

- `moved/redirect.js` exports `NEW_ORIGIN`, `REDIRECT_DELAY_MS` (4000) and `target(search, hash)`. The scheme and host are constants; the query and hash are appended only when they start with `?` and `#`. In a browser it sets the href of `#moved-link`, fills `#moved-wait` through `textContent` and calls `location.replace` once inside one `setTimeout`. No storage, no HTML insertion.
- `moved/index.html` holds the heading "We moved", the new address, the sentence that saved settings (names, sound, graphics, translation, Large text) stayed behind, the reinstall sentence, the visible "Go now" link and the empty waiting line. No inline script, no meta refresh.
- `vite.moved.config.js` builds it at `/pilgrims-predestined-path/` into `dist-moved`, copies `index.html` to `404.html` after the bundle, and runs VitePWA with `strategies: 'injectManifest'`, `injectionPoint: undefined`, `injectRegister: false` and the old-id manifest. The built-in `selfDestroying` option is not used.
- `moved/sw.js` is the stub: install skips waiting; activate unregisters, deletes caches whose name starts with `ppp:` or equals `workbox-precache-v2-` plus its own scope (all deletes awaited), then navigates each window client to its own URL. No fetch handler.
- `e2e/lib/harness.mjs`: `buildSite({ env, config })` and `serveSwitchable(dir, { base, notFoundPage })`; existing callers are unchanged.
- `e2e/checks/moved.mjs`: fresh visit, bare base, missing path, no script and installed copy, 20 checks.
- `src/moved.test.js`: 21 tests.
- `.github/workflows/moved.yml`: "Moved notice to GitHub Pages", dispatch only.

## Verification

- `node e2e/run.mjs moved --no-build`: `ok:true`, 20 checks, `E2E OK`. Fresh visit redirect came 4082 to 4134 ms after load; installed copy landed in about 5.2 to 5.6 s with exactly one navigation to the new address; after it a probe page found zero registrations and exactly `other-project:keep` and the other project's precache.
- `npx vitest run src/moved.test.js`: 21 passed. `npx vitest run src/build-output.test.js`: 25 passed (real build and kill-switch guard unchanged).
- Full suite `npx vitest run`: 89 files, 3008 passed, 1 skipped (was 88 files, 2987 passed, 1 skipped; the difference is `src/moved.test.js`).
- fails_when proofs by mutation (each reverted afterwards): redirect delay set to 0 failed the moved group; the stub's `isOurCache` forced to `true` failed 2 stub unit tests and the installed-copy cache check (`[]` left instead of the other project's two); an added `push:` trigger in moved.yml failed the "runs only when dispatched by hand" test.
- Not pushed: `git fetch origin` then the ancestor test printed "not pushed".

## Task Commits

1. **Task 1 (tracer): the visitor parts** - `9a5f9d5` feat(08-08)
2. **Task 2 (tdd): the stub** - RED `d7b0852` test(08-08) (8 failed, ENOENT), GREEN `a916247` feat(08-08); no refactor needed
3. **Task 3: no-script visit, page tests, workflow** - `7dea88a` ci(08-08), `8fd3cb8` test(08-08)

The documentation commit with this SUMMARY, STATE.md and ROADMAP.md follows and is not pushed; it goes out with build B in plan 08-09.

## Deviations from Plan

**1. [Process] Task 3 commit order swapped.** The plan lists the test commit before the ci commit. `src/moved.test.js` reads `.github/workflows/moved.yml`, so the test commit alone would have failed on a checkout of that commit. The workflow was committed first.

**2. [Rule 1 - Bug] A scripted file write emptied e2e/checks/moved.mjs.** A Python edit hit a cp1252 encoding error on the box-drawing characters in the file's comments after truncating it. I rewrote the whole file with the Write tool (ASCII dashes in the section comments, same content plus the installed-copy part). Nothing was committed in the broken state.

No other deviations.

## Issues Encountered

- One transient failure of the installed-copy part, seen only on the first run of the mutated stub (the page did not reach the new address within 75 s). The same mutation on a second run failed on the cache check as intended, and the unmutated stub passed in every other run (four runs of the final group, 5.2 to 5.6 s each). Cause not found; watch for it when plan 08-09 reruns the group.

## Requirements

- HOST-04 left unmarked. This plan proves it locally; the live proof (dispatch at gate 3 and the live-moved check against the real Pages address) is plan 08-10.

## Authentication Gates

None.

## User Setup Required

None. `dist-moved` is not yet in `.gitignore`; plan 08-09 adds it.

## Known Stubs

None. (`moved/sw.js` is intentionally a stub worker, not a stub in the unfinished sense.)

## Threat Flags

None. The moved page copies only the visitor's own query and hash after a constant origin (T-08-31, asserted with hostile input), sets no HTML (T-08-32), reaches Pages only by dispatch (T-08-33, asserted in the workflow test), unregisters before navigating with no fetch handler (T-08-34, one navigation checked), touches no storage (T-08-35) and deletes only this game's caches (T-08-43, checked on a fake store and in Chrome).

## Self-Check: PASSED

- Created files exist: moved/redirect.js, moved/index.html, moved/sw.js, vite.moved.config.js, e2e/checks/moved.mjs, src/moved.test.js, .github/workflows/moved.yml.
- Commits 9a5f9d5, d7b0852, a916247, 7dea88a, 8fd3cb8 are ancestors of HEAD.
- moved group `E2E OK`; src/moved.test.js 21 passed; full suite 3008 passed.
