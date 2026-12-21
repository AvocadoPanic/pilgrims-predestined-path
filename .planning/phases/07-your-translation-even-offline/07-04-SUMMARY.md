---
phase: 07-your-translation-even-offline
plan: 04
subsystem: pwa-ui
tags: [pwa, offline, react, vitest, playwright, layout]
requires:
  - phase: 07
    provides: "07-03: OfflineNote pill, offline-ready snapshot, ppp:offline-note flag, App at-rest rule, e2e offline group (setup parts)"
provides:
  - "The offline note in the play screen: first row of the phone bar, the wide side panel and the compact panel"
  - "A persistent visually hidden status region on every play root"
  - "OfflineNote clock tests (a hook runtime that really runs effects, no DOM)"
  - "e2e offline group play part on phone and laptop: note at rest over no dialog, camera target unchanged"
affects: [07-11 needs-internet label, 07-14 wording sheet]
actuals:
  tokens: 5600
  tasks: 2
  commits: 3
plan_head_before: 53bcc4d03fd286866050f86fa45542a27a2d8260
plan_head_after: 76322af8b7f09baeaf1965a5a59dda15628aabf7
tech-stack:
  added: []
  patterns:
    - "noteParts(ui, actions) in playScreen.jsx hands each layout the pill and the status region, so the three play trees share one definition"
    - "No-DOM component clock test: vi.mock('react') with a small runtime that runs effects and their cleanups, driven by vitest fake timers"
key-files:
  created:
    - src/layout/OfflineNote.test.jsx
  modified:
    - src/layout/playScreen.jsx
    - src/layout/playScreen.test.jsx
    - src/App.jsx
    - e2e/checks/offline.mjs
key-decisions:
  - "The play status region is a div, not a p: the browser checks (wide, handoff, large-text, overflow, phone, two-deploy) find the turn message as the first p with aria-live polite in the root, and a leading p would be taken for it."
  - "The note also waits out the road's finale: atRest now includes finale !== playing, since a bar that grows during the finale is a layout change under a motion."
requirements-completed: [PWA-05]
duration: 38 min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 04: Offline note in play Summary

**The one-time "Ready to play offline" pill now has chrome slots on all three play layouts (phone bar, wide side panel, compact panel), shows only at rest, and a real-worker browser run on a phone and a laptop proves the board's camera target is the same before, during and after it.**

## Performance

- **Duration:** 38 min
- **Started:** 2026-12-19T21:54:34Z
- **Completed:** 2026-12-19T22:32:00Z
- **Tasks:** 2 of 2
- **Files:** 5 touched (1 created, 4 modified)

## Accomplishments

- `playScreen.jsx` gained `noteParts(ui, actions)`. The pill is the first row of the phone `[data-bar]`, of the wide full side panel (inside a flex wrapper that keeps the panel's 16u rhythm below it) and of the compact panel before the chip strip. Each play root carries the persistent `role="status"` `aria-live="polite"` region (`data-offline-status`), empty while the note is off and holding `OFFLINE.note` while it shows.
- `App.jsx`: the at-rest rule from 07-03 already covered a question card, a sheet, a handoff and a move playing, and `offlineNotePaused` is `!atRest`. Added the road's finale to it. `settleMotion` already removed the note on every action.
- `OfflineNote.test.jsx` (12 cases): 8 s hold, 400 ms fade, 120 ms reduced fade, `onDone` exactly once, 20 s paused still shown, a full 8 s after a long pause, banked visible time across a pause, hidden tab stops the clock, tap calls `onDone` at once even while paused, aria-hidden and not focusable, nothing after unmount, a missing `onDone`. A mutation that made the clock ignore `paused` failed 4 of them.
- `playScreen.test.jsx` (9 new cases): slot order on phone, wide full and compact; the empty region exactly once on every root and layout; the note text only in the region and the pill; the turn message stays the first `p[aria-live=polite]`; the pill never inside the board or a dialog.
- `e2e/checks/offline.mjs` play part (28 checks, phone and laptop): the worker script is held 3 s so Start is pressed first; the pill appears in its slot as the first row, with the exact copy, over no dialog (a MutationObserver records any overlap), in normal flow, inside its slot and clear of the board; `data-camera-target` equals its value before, during and after; gone after about 8 s; region emptied; no page error.

## Task Commits

1. **Task 1: phone slot, App at-rest wiring, browser check (tracer)** - `d56318b` (feat)
2. **Task 2 RED: clock tests and wide and compact slot tests** - `d7f15e6` (test)
3. **Task 2 GREEN: wide and compact slots, div status region** - `76322af` (feat)

**Plan metadata:** the docs commit that follows this file.

The plan asked for one commit on Task 2; the TDD reference asks for a RED commit then a GREEN commit, so there are two.

## Verification

- `npm test`: 74 files, 2532 passed, 1 skipped.
- `npx vitest run src/layout src/App.flow.test.jsx src/App.characterization.test.jsx`: 14 files, 408 passed (before the last test additions; `playScreen.test.jsx` alone 67 passed after).
- `node e2e/run.mjs offline phone wide`: offline 47 checks, phone 424, wide 103, E2E OK.
- Extra, because the compact tree and the root children changed: `node e2e/run.mjs shell overflow handoff camera`: 138, 597, 149 and 102 checks, E2E OK.
- Acceptance: `grep -c "OfflineNote" src/layout/playScreen.jsx` prints 3 (>= 1).

## TDD Gate Compliance

- RED (`d7f15e6`): 5 of the 9 new playScreen cases failed on the planned assertion (no pill in the wide or compact panel, no region on wide or compact), by the real vitest run. The 12 OfflineNote clock cases passed at once, because 07-03's component already satisfied them; the pause mutation above shows they can fail. No classifier record was produced for the clock cases (they are characterization of existing behavior).
- GREEN (`76322af`): all pass.
- REFACTOR: none.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Status region as a `p` broke the browser checks' turn-message lookup**
- **Found during:** Task 2 (`node e2e/run.mjs offline phone wide`, wide group: 16 checks failed with the message read as "")
- **Issue:** Task 1 mounted the region as `<p role="status" aria-live="polite">`, copying setup. In play, six e2e groups find the turn message as the first `p[aria-live="polite"]` in the root, so they matched the empty region instead. The phone group still passed because it scopes by the bar.
- **Fix:** the region is a `div` with the same role, `aria-live` and `data-offline-status` in `noteParts`; the tests that matched a `p` now match a `div`, and a new test pins that the first `p[aria-live=polite]` is the turn message in every layout.
- **Files modified:** src/layout/playScreen.jsx, src/layout/playScreen.test.jsx
- **Verification:** wide 103 checks pass; shell, overflow, handoff, camera, phone pass.
- **Committed in:** 76322af

**2. [Rule 1 - Bug] Existing test asserted no `role="status"` anywhere on a 3D-tier loading render**
- **Found during:** Task 1
- **Issue:** `playScreen.test.jsx` "shows the storm backdrop..." checked `not.toContain('role="status"')` to prove the loading plate was absent; the new region on every play root contains it.
- **Fix:** the assertion removes the empty offline region first, so it still proves the plate is absent.
- **Files modified:** src/layout/playScreen.test.jsx
- **Committed in:** d56318b

**3. [Rule 2 - Missing critical] The note could appear during the road's finale**
- **Found during:** Task 1 (App at-rest review)
- **Issue:** `atRest` ignored the finale, so on the end screen the pill could grow the bar while the 3D finale played, which is a layout change under a motion (D-14, E5).
- **Fix:** `atRest` also requires `finale !== "playing"`; the comment above it says so.
- **Files modified:** src/App.jsx
- **Committed in:** d56318b

**Total deviations:** 3 auto-fixed (2 bug, 1 missing critical). **Impact:** none on scope. `OfflineNote.jsx` needed no fix, though the plan listed it.

## Decisions Made

- The pill in the wide panel sits in a small flex wrapper (margin below) so the standings keep their spacing; the pill itself is unchanged.
- The e2e play part also runs on the laptop (wide full), beyond the plan's phone-only description, because the plan's second task verifies `offline phone wide`. Compact has unit coverage only; the existing overflow and shell groups still pass with the compact tree.
- Opening any sheet, drawing or answering calls `settleMotion`, which removes the note at once. So in practice the pill is gone before any dialog it could sit under; the pause matters only for a dialog that opens without a tap. The clock tests cover the pause directly.

## Issues Encountered

- The commit trailer: the brief asked for "Claude Opus 5.5" while the session's attribution reminder names "Claude Sonnet 5.5"; the commits use the latter, which is the model that ran.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or file access. T-07-07 is mitigated: the note waits for rest, sits in normal flow, `settleMotion` removes it, and the e2e proves the camera target unchanged on phone and laptop.

## Next Phase Readiness

The note is complete on setup and play. Plan 07-11 adds the "(needs internet)" label and 07-14 the wording sheet; both can use `OFFLINE` in `src/content/copy.js` as before.

## Self-Check: PASSED

Created and modified files exist; commits d56318b, d7f15e6 and 76322af are on HEAD.
