---
phase: 07-your-translation-even-offline
plan: 03
subsystem: pwa-ui
tags: [pwa, service-worker, offline, react, vitest, playwright]
requires:
  - phase: 02
    provides: update controller and the registerSW wiring in src/pwa
provides:
  - offline-ready snapshot on the update controller (onOfflineReady plus controlled-at-load)
  - ppp:offline-note shown-once flag store
  - OfflineNote pill with a visible-time clock, and the setup slots with a polite status region
  - e2e group "offline" (setup parts) and a harness pin that keeps the note out of every other group
affects: [07-04 play slots, 07-11 needs-internet label, 07-14 wording sheet]
actuals:
  tokens: 11900
  tasks: 2
  commits: 2
plan_head_before: 701d9d7131f503e71f426726f9950801313862f8
plan_head_after: 76ddf7a8c7be372eba2b2939997595edb52d8512
tech-stack:
  added: []
  patterns:
    - "Strict-string localStorage flag store with memory fallback (same shape as settingsStore)"
    - "Visible-time clock: a timer whose cleanup banks elapsed time, stopped while paused or while the tab is hidden"
key-files:
  created:
    - src/ui/offlineNoteStore.js
    - src/ui/offlineNoteStore.test.js
    - src/layout/OfflineNote.jsx
    - e2e/checks/offline.mjs
  modified:
    - src/pwa/updates.js
    - src/pwa/updates.test.js
    - src/pwa/store.js
    - src/ui/store.js
    - src/App.jsx
    - src/layout/setupScreen.jsx
    - src/layout/setupScreen.test.jsx
    - src/content/copy.js
    - src/content/copy.test.js
    - src/test-utils/hookHarness.js
    - e2e/lib/harness.mjs
key-decisions:
  - "Both triggers feed one snapshot in the update controller: onOfflineReady for a first install, and a non-null navigator.serviceWorker.controller at start for a returning player."
  - "The flag is written the moment the note first shows, before it is displayed, so a second trigger or a reload can never show it twice."
  - "The note's clock also pauses while the tab is hidden, so 8 seconds means 8 seconds the player could see."
requirements-completed: [PWA-05]
duration: 18 min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 03: Ready to play offline note on setup Summary

**A one-time "Ready to play offline" pill on the setup screen, fed by two readiness triggers on the update controller, guarded by a strict ppp:offline-note flag, announced once through a persistent polite status region, and proven on a real service worker in headless Chrome.**

## Performance

- **Duration:** 18 min
- **Tasks:** 2 of 2
- **Files:** 15 touched (4 created, 11 modified)

## Accomplishments

- `createUpdateController` takes `nav` and exposes `getOfflineReady` and `getServerOfflineReady`. The plugin's `onOfflineReady` and a page that loads already controlled both flip one snapshot and notify once. The registerSW options gained only that callback: no takeover, no worker change.
- `offlineNoteStore` reads `ppp:offline-note` as shown only for the exact string `shown`; blocked or full storage keeps the flag in memory for the visit; the module imports nothing. Singleton in `src/ui/store.js` with no storage when there is no window.
- `OfflineNote` is a component (so it adds no text run to recorded screens) with the board loading plate look, `aria-hidden`, not focusable, tap to remove, an 8 second visible-time clock, then a 400 ms fade (120 ms under reduced motion).
- `App.jsx` shows the note when the game is offline-ready, the screen is at rest and the flag is unset, writing the flag first. `settleMotion` also removes it. `offlineNote`, `offlineNotePaused` and `onOfflineNoteDone` reach both screens; the play screen ignores them until plan 07-04.
- `setupScreen.jsx` places the pill as the first row of the phone bottom bar and of the wide footer, and mounts a visually hidden `role="status"` `aria-live="polite"` region (`data-offline-status`) in both arrangements, empty until the note shows.
- `e2e/checks/offline.mjs` (19 checks) drives a real worker: first-visit note with exact copy, flag written, status region, aria-hidden and in-flow, tap removes it, no note after a controlled reload, and the controlled-at-load trigger on a laptop with the flag cleared, gone after about 8 visible seconds. `openPage` gained `offlineNote` ('shown' by default) so no other group sees the note.

## Verification

- `npm test`: 70 files, 2445 passed, 1 skipped.
- `node e2e/run.mjs offline setup`: `offline` 19 checks ok, `setup` 144 checks ok, E2E OK.
- Acceptance greps: `onOfflineReady` in updates.js 3 (>= 1), `offlineNote` in harness.mjs 4 (>= 1); the build-output "worker takeover is forbidden" case still passes.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Hook harness store mock lacked the new snapshot methods**
- **Found during:** Task 1 verification (50 App tests failed: `updates.getOfflineReady is not a function`)
- **Issue:** `mockStore()` in `src/test-utils/hookHarness.js` builds the fake `updates` store the no-DOM App tests render against, so App's new `useSyncExternalStore(updates.subscribe, updates.getOfflineReady, ...)` call threw.
- **Fix:** added `getOfflineReady` and `getServerOfflineReady` (both false: no service worker in the harness, so nothing renders and the status region stays empty, per edge E5).
- **Files modified:** src/test-utils/hookHarness.js (not in the plan's `files_modified`)
- **Commit:** 4f49624

**2. [Rule 1 - Bug] Copy-owned phrase "Large text" spelled in a comment**
- **Found during:** Task 1 verification
- **Issue:** the OfflineNote header comment said "with Large text", which the ownership scan forbids in layout files.
- **Fix:** reworded to "when the type is enlarged".
- **Files modified:** src/layout/OfflineNote.jsx
- **Commit:** 4f49624

**Total deviations:** 2 auto-fixed (1 blocking, 1 bug). **Impact:** none on scope; one extra test-support file touched.

## Decisions Made

- Showing is allowed on play and end screens exactly as the plan states, though the play screen has no slot until plan 07-04. In the gap between plans, readiness arriving mid-game would write the flag with nothing drawn. This only exists in unpushed work (D-18: one push at 07-17), and 07-04 closes it.
- The clock also stops while the tab is hidden (UI-SPEC says "visible time"); this is an addition inside the pill component only.

## Known Stubs

None. The play screen ignoring the new `ui` fields is an intentional hand-off to plan 07-04, not a stub.

## Threat Flags

None. No new endpoint, auth path or file access. T-07-05 (foreign flag values) is mitigated and tested (11 foreign values, throwing and full storage). T-07-06 is mitigated: only `onOfflineReady` was added; a test pins the exact set of registerSW callbacks, and the build-output takeover guard still passes.

## Next Phase Readiness

Plan 07-04 can add the play-screen slots, the pause under dialogs and the camera check on top of `offlineNote`, `offlineNotePaused`, `onOfflineNoteDone`, `OfflineNote` and the e2e `offline` group. Plan 07-11 adds `needsInternet` to the `OFFLINE` copy group.

## Self-Check: PASSED

All created files exist and commits 4f49624 and 76ddf7a are on HEAD.
