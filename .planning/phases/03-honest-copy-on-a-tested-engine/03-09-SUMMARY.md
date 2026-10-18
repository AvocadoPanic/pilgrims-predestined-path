---
phase: 03-honest-copy-on-a-tested-engine
plan: 09
subsystem: pwa
tags: [pwa, service-worker, update-flow, start-handoff, gap-closure]
gap_ids: [G-03-2]
status: complete
requires:
  - phase: 03-honest-copy-on-a-tested-engine
    provides: "Start-with-update flow (src/pwa/startWithUpdate.js), update controller (src/pwa/updates.js), start handoff (src/pwa/startHandoff.js)"
provides:
  - "isActivationPending() on the update controller: true while a worker is waiting or the active worker is activating"
  - "Progress-aware Start fallback: first check at 4 s, rechecks every 0.5 s while activation is pending, hard cap 15 s from the press"
  - "Fake-timer matrix for slow activation and controller progress cases"
  - "docs/PWA.md: Start-wait rules, two-deploy step 9, slow-worker rehearsal record"
affects: [verify-work, 04]
actuals:
  tokens: 3900
  tasks: 3
  commits: 3
plan_head_before: bb34ee0151407ac5ae61d52969b262f9dc7be8f1
plan_head_after: 1277d0c406109fe617bfd9565e0933088e9a4070
tech-stack:
  added: []
  patterns:
    - "Elapsed wait is the sum of scheduled delays (no Date.now), so the cap lands exactly under fake timers"
    - "Optional method on an injected object: only an exact true from a function counts, everything else keeps the old rule"
key-files:
  created: []
  modified:
    - src/pwa/updates.js
    - src/pwa/updates.test.js
    - src/pwa/startWithUpdate.js
    - src/pwa/startWithUpdate.test.js
    - docs/PWA.md
key-decisions:
  - "Progress-aware fallback (first check 4 s, recheck 500 ms, cap 15 s) chosen over simply raising the 4 s budget: a dead update still begins the game at 4 s and the wait follows worker progress, which is the root cause"
  - "UPDATE_MAX_WAIT_MS is 15000: the top of the UAT's 10-15 s range and about twice the 4-8 s activation inferred for UAT run 1; well inside the handoff's 2-minute age limit"
  - "UPDATE_RECHECK_MS is 500 so a late takeover is noticed within half a second"
  - "An updates object without isActivationPending (the hook harness mockStore) keeps the plain 4 s rule, so App.jsx, hookHarness.js and App.flow.test.jsx needed no edit"
requirements-completed: [PWA-04, ENG-02]
coverage:
  - id: D1
    description: "With an update waiting, Start still reloads once onto the new build when the waiting worker takes 5 s to start, and the reloaded page begins the chosen 3-pilgrim game from the handoff"
    requirement: "PWA-04"
    verification:
      - kind: unit
        ref: "src/pwa/startWithUpdate.test.js#keeps waiting past the first check while the new worker is activating, so a reload at 5 s still lands"
        status: pass
      - kind: e2e
        ref: "scratch harness g032-tracer (Chrome 155, delaysw=5000): reloaded true, new bundle, game-began-handoff numP 3, takeover 5028 ms after click"
        status: pass
    human_judgment: false
  - id: D2
    description: "Start cannot wedge: the game begins on the current build at the 15 s cap, and a late takeover does not reload it"
    requirement: "PWA-04"
    verification:
      - kind: unit
        ref: "src/pwa/startWithUpdate.test.js#begins at exactly the cap when the worker never finishes, with the count current at that moment"
        status: pass
      - kind: e2e
        ref: "scratch harness g032-cap (Chrome 155, delaysw=20000): game began 15131 ms after click, no reload, old bundle, no errors"
        status: pass
    human_judgment: false
  - id: D3
    description: "Dead-update paths keep the 4 s rule and every begin path marks the page unsafe before begin"
    requirement: "ENG-02"
    verification:
      - kind: unit
        ref: "src/pwa/startWithUpdate.test.js (apply throws, apply rejects, check throws, no check, non-true return, worker gone mid-wait, cap)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Phone or installed-app behaviour of Start with a slow worker"
    verification: []
    human_judgment: true
    rationale: "Only desktop Chrome headless was rehearsed; the installed-app part of UAT test 2 is re-tested by /gsd-verify-work"
duration: 14min
completed: 2026-10-17
---

# Phase 3 Plan 09: Progress-aware Start fallback (G-03-2) Summary

**Start now rechecks every 0.5 s while the new service worker is still waiting or activating (15 s cap), so a worker that takes over after 5 s reloads onto the new build instead of the game beginning on the old one at 4 s.**

## Performance

- **Duration:** about 14 min
- **Started:** 2026-10-17T21:27 (local)
- **Completed:** 2026-10-17T21:41 (local)
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- `isActivationPending()` on the update controller reads the live registration (waiting worker, or active worker in `activating`) with no listeners or timers.
- `createStartWithUpdate` keeps the 4 s first check, then rechecks every 500 ms while activation is pending, capped at 15 s from the press by summed scheduled delays. Failed apply, a throwing or absent check, or a non-`true` return still begins at 4 s. Every begin path still runs `clear()`, then `setSafeToReload(false)`, then `begin`.
- Fake-timer matrix (worker gone mid-wait, exact cap, reload during wait, failed apply, throwing/absent/non-true check, cancel, second press, custom timings, defaults) and controller cases (no registration, waiting, activating, settled, live reads, no side effects).
- Two real Chrome runs (scratch harness, local production builds that both contain the fix) and docs/PWA.md updates.

## Chrome runs (scratch, nothing committed)

Scratch path actually used (G): `C:/Users/James/AppData/Local/Temp/claude/C--Users-James-github-pilgrims-predestined-path/584414ec-7bc3-4747-9443-c6a7f42b648f/scratchpad/g032`. Browser: Chrome/155.0.8059.41 headless.

Tracer (5 s hold, `g032-tracer`), PASS:

```
PASS {"r":{"round":1,"from":"A","to":"B","hint":true,"reloaded":true,"bundleBefore":"index-CWUQ8Qd9.js","bundleAfter":"index-C1Qw0oLK.js","setupAfter":false,"waitingAfter":false},"held":true,"ccMs":5028,"began":false,"handoffBegin":{"ev":"game-began-handoff","numP":3,"bundle":"index-C1Qw0oLK.js"}}
```

Cap (20 s hold, `g032-cap`), PASS:

```
PASS {"r":{"round":1,"from":"A","to":"B","hint":true,"reloaded":false,"bundleBefore":"index-QplAeYra.js","bundleAfter":"index-QplAeYra.js","setupAfter":false,"waitingAfter":false},"gameBeganMs":15131,"held":true,"handoffBegin":false,"errs":0}
```

Task 3 did not need to re-run the tracer as `g032-tracer-2`: `git log ee28bfd..HEAD -- src/pwa/startWithUpdate.js src/pwa/updates.js` printed nothing (Task 2 changed tests only). Ports 4180 and 9333 had no listeners before or after each run, and no chrome.exe or preview process from the runs remained.

## Mutation checks (Task 2)

- `activationPending()` forced to false in `startWithUpdate.js`: 7 tests failed (reload at 5 s, worker gone mid-wait, cap, reload during wait, cancel during wait, second press, custom timings). Restored; `git diff --quiet` clean.
- `'activating'` clause dropped in `updates.js`: 2 tests failed (activating worker, live reads). Restored; `git diff --quiet` clean.

## Task Commits

1. **Task 1: tracer, 5 s slow worker still reloads Start onto the new build** - `ee28bfd` (fix)
2. **Task 2: fake-timer matrix and controller cases** - `634e9b9` (test)
3. **Task 3: docs/PWA.md Start-wait section, step 9, rehearsal record** - `1277d0c` (docs)

**Plan metadata:** committed after this file (docs: complete plan)

## Files Created/Modified

- `src/pwa/updates.js` - `isActivationPending()`
- `src/pwa/startWithUpdate.js` - `UPDATE_MAX_WAIT_MS`, `UPDATE_RECHECK_MS`, progress-aware fallback
- `src/pwa/startWithUpdate.test.js` - "slow activation (G-03-2)" describe block
- `src/pwa/updates.test.js` - "activation progress (G-03-2)" describe block
- `docs/PWA.md` - Start with an update waiting, step 9, Slow-worker rehearsal record

## Decisions Made

See `key-decisions` above. The fix is progress-aware rather than a larger fixed budget; 15 s cap and 500 ms recheck are recorded there with the reasoning.

## Deviations from Plan

None - plan executed exactly as written. The TDD RED step was run (the new test failed on the old code at 4000 ms) but, as the tracer task specifies, test and source went into one commit rather than a separate RED commit.

## Issues Encountered

- A Python `write_text` on Windows rewrote four working-tree files with CRLF; they were converted back to LF before the docs commit. Content was identical to HEAD, so no commit was affected.
- `git status` kept listing the four `src/pwa` files as modified after that, although `git diff HEAD` is empty (stat-cache or line-ending noise, no content change).

## Known Stubs

None.

## Threat Flags

None. No new endpoint, storage key or worker takeover; `vite.config.js`, `src/App.jsx`, `src/content/copy.js`, `src/test-utils/hookHarness.js` and `src/App.flow.test.jsx` are unchanged against the plan commit (`bb34ee0`).

## Release note

Nothing was pushed (main is 12+ commits ahead of origin/main before the metadata commit). The fix reaches players only with the next owner-approved push, and because the Start flow runs in the build the player already has, it first applies to the update after that release (docs/PWA.md, "Start with an update waiting").

## Verification

- `npm test`: 15 files passed, 362 tests passed, 1 skipped.
- `npm run build`: succeeds.

## Self-Check: PASSED

- Files present: `src/pwa/updates.js`, `src/pwa/startWithUpdate.js`, both test files, `docs/PWA.md`.
- Commits `ee28bfd`, `634e9b9`, `1277d0c` are ancestors of HEAD.
