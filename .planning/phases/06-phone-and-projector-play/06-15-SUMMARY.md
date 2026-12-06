---
phase: 06-phone-and-projector-play
plan: 15
subsystem: ui
tags: [wake-lock, screen-wake-lock, react, playwright, e2e, vitest]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-04 src/ui/store.js singleton module; 06-12 handoff and onDismissHandoff; 06-14 Play Again flow; 06-01 e2e harness"
provides:
  - "createWakeLock({ nav, doc }) in src/ui/wakeLock.js: supported, acquire(), ensure(), release()"
  - "wake singleton in src/ui/store.js"
  - "App effect keyed on phase: wake.acquire() while play, wake.release() on cleanup; wake.ensure() on Draw and the handoff tap"
  - "openPage(ctx, preset, { init }) in e2e/lib/harness.mjs (addInitScript before the first navigation)"
  - "e2e wakelock group (33 checks): start, re-acquire, end and Play Again, unsupported, refused"
affects: [06-18, 06-20, 06-22, 06-26, 06-29]

actuals:
  tokens: 8000
  tasks: 2
  commits: 2
plan_head_before: 2113dccdc113cb87ace2547ed8f0a5d89f164bd0
plan_head_after: 41dcc54619a950adaaafa029d7fc55617e9bb8d2

tech-stack:
  added: []
  patterns:
    - "Injected browser globals with typeof guards in the store singleton; absent API means every call is a silent no-op"
    - "e2e init scripts (openPage init option) to spy on or remove a browser API before the app loads"

key-files:
  created:
    - src/ui/wakeLock.js
    - src/ui/wakeLock.test.js
    - e2e/checks/wakelock.mjs
  modified:
    - src/ui/store.js
    - src/App.jsx
    - e2e/lib/harness.mjs

key-decisions:
  - "The wake lock follows RESEARCH Pattern 6 as written: one lock at a time, re-request on visibilitychange to visible, release frees a late lock from an in-flight request; no UI, no console, every failure swallowed with a reason comment"
  - "wake.ensure() runs first in Draw and in dismissHandoff, not awaited, so a tap never waits on the lock"
  - "The e2e group runs on the phone preset so the handoff tap path is exercised; the refused scenario confirms the taps retry (8 refused requests over three turns)"

patterns-established:
  - "openPage init: pass a function to wrap or delete a browser API before page scripts run; read results from window.__wake-style counters"

requirements-completed: [LAY-06]

coverage:
  - id: D1
    description: "Wake lock wrapper: one lock at a time, back after hiding, release (also while a request is in flight), refusal swallowed, ensure gated by want, safe with no navigator, no wakeLock or no document; no import and no console"
    requirement: LAY-06
    verification:
      - kind: unit
        ref: "src/ui/wakeLock.test.js (21 cases)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Pressing Start takes one live screen lock in Chrome; none on setup; no wake-lock words on screen"
    requirement: LAY-06
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs wakelock (start: checks)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A lock the browser let go of is requested again when the tab is visible, not while hidden"
    requirement: LAY-06
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs wakelock (re-acquire: checks)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every lock released on the end screen; no request on a visible end screen or after Play Again; the next Start takes one"
    requirement: LAY-06
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs wakelock (end: checks)"
        status: pass
    human_judgment: false
  - id: D5
    description: "With the API removed or refusing, three turns play with no page error and Draw works"
    requirement: LAY-06
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs wakelock (unsupported: and refused: checks)"
        status: pass
    human_judgment: false

duration: 15min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 15: Screen Wake Lock Summary

**Silent Screen Wake Lock for the whole game: `createWakeLock({ nav, doc })` wired to the play phase, retried on Draw and the handoff tap, proven against Chrome's real API (33 e2e checks) and against fakes (21 unit cases).**

## Performance

- **Duration:** 15 min
- **Started:** 2026-12-06T18:46:07Z
- **Completed:** 2026-12-06T19:01:07Z
- **Tasks:** 2
- **Files modified:** 6 (3 created, 3 modified)

## Accomplishments

- `src/ui/wakeLock.js` (no imports, no console): `supported` is true only when `nav.wakeLock.request` is a function; `acquire()` adds one `visibilitychange` listener and requests; `ensure()` retries only when wanted and nothing is held or pending; `release()` removes the listener and frees the held lock, and a lock that resolves after release is freed at once. None of the three rejects.
- `src/ui/store.js` exports `wake` built with `typeof navigator` / `typeof document` guards (Node 24 reports unsupported).
- `src/App.jsx:38` effect: `if(phase!=="play")return;wake.acquire();return()=>{wake.release();};` keyed on `[phase]`. `wake.ensure()` at the start of `draw` (`src/App.jsx:59`) and `dismissHandoff` (`src/App.jsx:71`).
- `openPage` takes `init` (function or script) and applies it with `page.addInitScript` before the first navigation.
- e2e `wakelock` group, 33 checks, all on the `phone` preset.

## Wakelock JSON line and request counts

Final run (`npm run build && WAKE_NOTES=1 node e2e/run.mjs wakelock handoff phone`):

```
{"group":"wakelock","ok":true,"checks":33,"failed":[]}
{"group":"handoff","ok":true,"checks":118,"failed":[]}
{"group":"phone","ok":true,"checks":424,"failed":[]}
E2E OK
```

Request counts at each step (WAKE_NOTES):

| Step | Requests (cumulative) | Live locks |
|------|----------------------|------------|
| Setup screen | 0 | 0 |
| After Start (and the handoff tap) | 1 | 1 (type `screen`, released false) |
| Lock released by the page, tab hidden | 1 | 0 |
| Tab visible again | 2 | 1 |
| shortGame played to the end (9 draws, every Draw and handoff tap calling ensure) | 1 | 1 until the end screen |
| End screen | 1 | 0 (every sentinel released) |
| Visible tab on the end screen, then Play Again to setup | 1 | 0 |
| Start again | 2 | 1 |
| Unsupported (navigator.wakeLock deleted), three turns | 0 | 0, no page error |
| Refused (request rejects), three turns | 8 | 0, no page error, Draw works |

The refused count of 8 is Start (1), the first handoff tap (1), three Draws (3) and three turn-ending handoff taps (3): every tap retries.

## Task Commits

1. **Task 1: press Start and Chrome holds a screen wake lock (tracer)** - `7a180dc` (feat)
2. **Task 2: whole lock lifetime** - `41dcc54` (feat)

## Files Created/Modified

- `src/ui/wakeLock.js` - the wrapper
- `src/ui/wakeLock.test.js` - 21 cases with fake navigator, sentinels and document
- `src/ui/store.js` - `wake` singleton
- `src/App.jsx` - phase effect and two `ensure()` calls
- `e2e/lib/harness.mjs` - `init` option on `openPage`
- `e2e/checks/wakelock.mjs` - real-API checks

## Verification

- `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/ui`: 8 files, 193 passed, 1 skipped (Task 1).
- `node e2e/run.mjs wakelock smoke`: E2E OK (wakelock 7 checks at Task 1, smoke 6).
- `npx vitest run src/ui/wakeLock.test.js src/App.characterization.test.jsx src/App.flow.test.jsx`: 3 files, 82 passed, 1 skipped.
- `npm run build && node e2e/run.mjs wakelock handoff phone`: E2E OK (33, 118, 424).
- `npm test`: 37 files, 1416 passed, 1 skipped.
- Acceptance: `grep -c "wake.acquire" src/App.jsx` = 1; `src/ui/wakeLock.js` has no `import` and no `console`; 21 named cases (at least 10 required).

## TDD Notes (Task 2, tdd="true")

- **RED:** not observable in the usual way. Task 1 (the tracer) wrote the full RESEARCH Pattern 6 wrapper as the plan directs, so the 21 Task 2 cases passed on first run (unexpected GREEN, investigated: the behavior already existed by plan design). `workflow.tdd_mode` is false, so no RED/GREEN commit gate applies; the plan asked for one `feat` commit for Task 2.
- **Substitute evidence (mutation run):** each of seven mutants of `src/ui/wakeLock.js` was killed by the named cases, then the file was restored (git diff empty): no pending guard (3 cases fail), keep a late lock after release (1), no release listener (2), no hidden check (1), no catch on refusal (2), listener kept after release (1), ensure ignores want (2). For the e2e group, removing `wake.release()` from the App effect made `node e2e/run.mjs wakelock --expect-fail` fail exactly the three end checks (E2E EXPECTED-FAIL OK).
- **GREEN:** no code change to the wrapper was needed. **REFACTOR:** none.

## Decisions Made

See key-decisions in the frontmatter. No limit or threshold was changed.

## Deviations from Plan

None in the delivered code; the plan executed as written.

Process note: during the e2e mutation check I restored `src/App.jsx` with `git checkout -- src/App.jsx`, which also reverted the uncommitted Task 2 `ensure()` edits. I re-applied both edits, re-ran the fast gate, the three e2e groups and `npm test` on the restored file before the Task 2 commit. Nothing lost reached a commit.

## Issues Encountered

None.

## Known Stubs

None.

## Facts for later plans

- `wake` is exported from `src/ui/store.js` beside `layoutStore`. `wake.ensure()` is cheap and safe to call from any tap handler; it never throws and is never awaited.
- `openPage(ctx, preset, { init })`: `init` is passed to `page.addInitScript` before navigation. 06-20/06-26 can use the same hook to stub `AudioContext`; 06-29 can use it for storage stubs.
- The wakelock group uses `window.__wake = { count, sentinels }` and `setVisibility(page, state)` (redefines `document.visibilityState` and fires `visibilitychange`). `WAKE_NOTES=1` prints the request counts.
- `delete Navigator.prototype.wakeLock` in an init script makes the API absent in Chrome (the unsupported path); Playwright WebKit on Windows lacks it natively (RESEARCH).
- iPhone Safari and the Home Screen app were not checked (not testable here; silent fallback covers them, per the plan's flagged assumptions).
- docs/PWA.md line 36 is still stale (not in this plan's files); 06-27 or 06-29 should fix it.

## User Setup Required

None.

## Next Phase Readiness

LAY-06 holds in Chrome across Start, hiding, the end screen and Play Again; LAY requirements are ticked at phase close. Ready for 06-16.

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*

## Self-Check: PASSED
