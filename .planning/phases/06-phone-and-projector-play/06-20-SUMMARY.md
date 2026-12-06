---
phase: 06-phone-and-projector-play
plan: 20
subsystem: ui
tags: [react, web-audio, localstorage, settings, e2e, playwright]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-19 sound store (on/off/none snapshot, strict remembered mute under ppp:sound), SoundButton, ui.sound and toggleSound wiring in App"
  - phase: 06-phone-and-projector-play
    provides: "06-11 setup switch rows, 06-13 Settings sheet"
provides:
  - "Sound switch row on setup (helper 'sound-help') and in the Settings sheet (no helper)"
  - "Floating round Sound button on the phone setup screen (#setup-sound-button)"
  - "data-sound on the app root: on, off or none"
  - "src/layout/sound.test.jsx render pins for on, off and none"
  - "e2e sound group: shared state, persistence, five foreign values, blocked storage, no Web Audio, hidden tab"
affects: [06-26, 06-27, 06-29]

actuals:
  tokens: 9308
  tasks: 1
  commits: 1
plan_head_before: a4c803a162f716aa61186ae5ed6a7564598d4c92
plan_head_after: 96f1a288b4e28133b743e3919e830a2e5a001a9e

tech-stack:
  added: []
  patterns:
    - "A Sound control renders only when ui.sound is 'on' or 'off'; 'none' (no Web Audio, and always in Node) leaves no trace"
    - "The floating setup Sound button is the last element of the phone setup root, so the quiz switch stays the first role=switch"

key-files:
  created:
    - src/layout/sound.test.jsx
    - .planning/phases/06-phone-and-projector-play/deferred-items.md
  modified:
    - src/layout/shell.js
    - src/layout/setupScreen.jsx
    - src/layout/playScreen.jsx
    - e2e/checks/sound.mjs
    - e2e/checks/large-text.mjs

key-decisions:
  - "The setup Sound switch is not disabled while an update is applied (Quiz mode and Large text are): sound is a device preference that the start handoff does not carry"
  - "The phone setup Sound button is position fixed at 8u from the right edge and 8u below the top safe area, placed after the Start bar in document order"

patterns-established:
  - "e2e storage presets: openPage({ init: script source }) sets localStorage before the app reads it; a preset 'off' control proves the preset lands"
  - "e2e hidden tab: override document.visibilityState and document.hidden with configurable own properties, then delete them to restore"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "Sound switch row on setup with the helper, the phone floating Sound button, and the Settings Sound row; all flip one state"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/layout/sound.test.jsx (30 tests)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs sound (shared: checks)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The mute survives a reload (stored 'off', page starts muted with the slash icon); five foreign stored values start with sound on; blocked storage still flips the control with no page error"
    requirement: LAY-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs sound (persistence, foreign, blocked storage checks)"
        status: pass
    human_judgment: false
  - id: D3
    description: "No Web Audio: no element named Sound on setup, in play or in Settings, and data-sound none; hidden tab: a Draw starts no oscillator"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/layout/sound.test.jsx#sound none"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs sound (unsupported, hidden tab checks)"
        status: pass
    human_judgment: false

duration: 23min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 20: Sound Controls on Setup and in Settings Summary

**Sound switch on setup (with a floating round button on phones) and in Settings, all bound to the one sound store, data-sound on the root, and Chrome proof that the mute survives a reload while foreign stored values, blocked storage and a browser without Web Audio change nothing**

## Performance

- **Duration:** 23 min
- **Started:** 2026-12-06T21:35:32Z
- **Completed:** 2026-12-06T21:59:00Z
- **Tasks:** 1
- **Files modified:** 6 (5 planned plus e2e/checks/large-text.mjs)

## Accomplishments

- `rootProps` adds `data-sound` (`on`, `off`, `none`) when `ui.sound` is defined (`src/layout/shell.js`).
- Setup: a third switch row, Sound, after Large text inside `[data-setup-block="controls"]`, helper "Soft sound effects. No music." with id `sound-help`. On a phone, `SoundButton` with id `setup-sound-button` floats at the top right (`position: fixed`, `calc(8u + env(safe-area-inset-top))`, `calc(8u + env(safe-area-inset-right))`). It is the last child of the setup root.
- Settings sheet: a Sound switch row under Large text, with no helper (UI-SPEC: the helper is on setup only).
- With `ui.sound` `none` (no Web Audio, and always in Node) none of these render, so the recorded baselines and the render matrix are unchanged.
- `src/layout/sound.test.jsx`: 30 render tests across phone, wide-full and wide-compact for on, off and none, on setup, in play and in the Settings sheet.
- `e2e/checks/sound.mjs`: 64 new checks (group total 86).

## Verification

- `npx vitest run src/layout src/ui src/App.characterization.test.jsx src/App.flow.test.jsx src/App.smoke.test.jsx`: 23 files, 477 passed, 1 skipped.
- `npm test`: 44 files, 1560 passed, 1 skipped.
- `npm run build && node e2e/run.mjs sound setup large-text contrast`: E2E OK. sound 86, setup 61, large-text 85, contrast 155 (42 screens, 970 text elements, lowest 4.92).
- Also run: smoke 6, shell 126, camera 102, wide 103, phone 424, card 81, wakelock 33, overflow 281, look 38, all passed. handoff failed (see Issues Encountered); it fails the same way without this plan's source changes.

The sound JSON line (`SOUND_NOTES=1 node e2e/run.mjs sound`):

```
{"notes":[{"step":"load","contexts":0},{"step":"first draw","oscillators":1,"state":"running"},{"step":"muted draw","oscillators":0},{"step":"unmuted draw","oscillators":1},{"step":"persistence","stored":"off","afterReload":"off"},{"step":"foreign","results":[{"value":"off","root":"off"},{"value":"OFF","root":"on"},{"value":"0","root":"on"},{"value":"false","root":"on"},{"value":"{\"muted\":true}","root":"on"},{"value":"","root":"on"}]},{"step":"hidden draw","oscillators":0}]}
{"group":"sound","ok":true,"checks":86,"failed":[]}
```

Stored values tested in Chrome under `ppp:sound`, each preset by an init script before the app loads:

| Stored value | Page starts with | Expected |
|---|---|---|
| `off` (control) | muted, data-sound off | muted |
| `OFF` | sound on | on |
| `0` | sound on | on |
| `false` | sound on | on |
| `{"muted":true}` | sound on | on |
| empty string | sound on | on |

Each foreign case also checks that the value is still stored unchanged after load, and that the page logs no error.

## Task Commits

1. **Task 1: Sound controls on setup and in Settings, the root attribute, and the browser proof of persistence** - `96f1a28` (feat)

## Files Created/Modified

- `src/layout/shell.js` - `data-sound` on the root.
- `src/layout/setupScreen.jsx` - Sound switch row and the phone floating Sound button.
- `src/layout/playScreen.jsx` - Sound row in the Settings sheet.
- `src/layout/sound.test.jsx` - render pins (new).
- `e2e/checks/sound.mjs` - shared state, persistence, foreign values, blocked storage, unsupported, hidden tab.
- `e2e/checks/large-text.mjs` - the Settings switch locator now picks the Large text switch by name.

## Decisions Made

- The setup Sound switch stays enabled while an update is applied. Quiz mode and Large text are disabled then because the start handoff carries them; sound is a device preference that it does not carry.
- The floating setup button comes after the Start bar in document order, so it never becomes the first `role="switch"` and existing `nth(1)` selectors on setup still find Large text.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] large-text e2e locator would hit Playwright strict mode**
- **Found during:** Task 1
- **Issue:** `e2e/checks/large-text.mjs` clicked `dialog[data-sheet="settings"] button[role="switch"]`. With the Sound row the sheet holds two switches, and a strict-mode locator fails on two matches.
- **Fix:** both uses now call `getByRole('switch', { name: SETTINGS.large, exact: true })` inside the sheet.
- **Files modified:** e2e/checks/large-text.mjs (not in the plan's file list)
- **Verification:** large-text group 85/85.
- **Committed in:** 96f1a28

**2. [Rule 1 - Bug] A comment named an owned copy phrase**
- **Found during:** Task 1 (`npm test`)
- **Issue:** a new comment in setupScreen.jsx contained the quiz switch label, which `src/content/copy.test.js` forbids in the view sources.
- **Fix:** the comment was reworded before the commit.
- **Committed in:** 96f1a28

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 bug). **Impact:** one test file outside the list got a locator change. Nothing beyond the plan's scope was added.

## Issues Encountered

- **e2e handoff group fails, and the failure predates this plan.** `phone handoff: a tap at once leaves the handoff open 300ms later (tap guard)` failed in 3 of 3 runs with nothing else running. The group then threw while waiting for `dialog[data-handoff][open] > button`, after 13 checks. One run had `setupScreen.jsx`, `playScreen.jsx` and `shell.js` set back to a4c803a (the pre-plan source; restored from a temp copy afterwards), and it failed the same way. Logged in `deferred-items.md` and as WINDOWS.md entry 10 (open, kind unmet-truth). The cause has not been diagnosed.

## Known Stubs

None.

## Facts for Later Plans

- **Ids and hooks:** root `data-sound` (`on|off|none`); setup row helper id `sound-help`; phone setup floating button id `setup-sound-button` (play screen keeps `sound-button`). The Settings Sound row has no id and no helper. To find it: `dialog[data-sheet="settings"]` then `getByRole('switch', { name: SETTINGS.sound, exact: true })`.
- **Switch order:** setup switches in document order are Quiz mode, Large text, Sound, then the floating button on phones. The Settings sheet has Large text, then Sound. `Sheet`'s `extra` slot is still unused; 06-26 adds the Sound button to dialogs there. After that, a `getByRole('switch', { name: 'Sound' })` inside the Settings dialog would match two elements unless it is scoped further.
- **e2e/checks/sound.mjs helpers (module-level, not exported):** `states(page)` (aria-checked of every Sound control plus data-sound), `agree(s, on)`, `setupRow`, `settingsRow`, `stored`, `iconOf(page, id)`, `openSettings`, `closeSettings`, `presetScript(value)`, plus the 06-19 helpers `spyAudio`, `readAudio`, `running`, `quiet`, `finishTurn`.
- **06-27:** the overflow check that the Sound button is visible above the sheet can use `#sound-button`. On the phone setup screen the floating button is `#setup-sound-button`.
- **06-29 / docs:** `docs/PWA.md` still does not mention `ppp:sound`. That fix goes with the line-36 handoff-shape fix.
- **Handoff tap guard:** see Issues Encountered. Re-check it before treating any handoff change as a regression.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 06-21. The handoff e2e failure is open in WINDOWS.md entry 10.

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*

## Self-Check: PASSED
