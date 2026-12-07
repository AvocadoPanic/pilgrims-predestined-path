---
phase: 06-phone-and-projector-play
plan: 26
subsystem: ui
tags: [react, web-audio, presenter, dialog, e2e, playwright]

requires:
  - phase: 06-19
    provides: sound engine (soundStore.play, ten cue ids, 70ms step gap, refuses a cue still sounding)
  - phase: 06-20
    provides: Sound button, shared sound state, toggleSound, data-sound
  - phase: 06-25
    provides: presenter effect branches and timeline (beats, groups, caps)
provides:
  - presenter beats carry cue ids; createPresenter onCue option; exported uiCues, STEP_CUES, STEP_CUE_GAP
  - App cue effect for the question chime, the right answer and the handoff note
  - SoundButton placement prop (board, dialog-phone, dialog-wide)
  - a Sound button inside the question card, the Journal sheet, the Settings sheet and the handoff
  - renderMatrix({ sound }) with sound on by default
  - e2e sound group 177 checks (step ticks, question chime, dialog Sound buttons on phone, compact and projector)
affects: [06-27, 06-29]

actuals:
  tokens: 17600
  tasks: 2
  commits: 2
plan_head_before: d8b06e43b74bb3cdbc7ad897ea828f75f15c5116
plan_head_after: 003876820a0ec07cc1c0714e5167fba0eb8adb01

tech-stack:
  added: []
  patterns:
    - "Sound cues ride the presenter's own timers (motion timers), so skipAll and a new present() drop the cues not yet heard"
    - "Screen-owned cues come from a pure diff (uiCues) of { qn, result, handoffKey, trapCue } in one App effect"
    - "A dialog's controls are passed through its extra prop; dialogs keep their own files untouched"

key-files:
  created: []
  modified:
    - src/ui/presenter.js
    - src/ui/presenter.test.js
    - src/ui/store.js
    - src/App.jsx
    - src/layout/SoundButton.jsx
    - src/layout/playScreen.jsx
    - src/layout/sound.test.jsx
    - src/test-utils/renderMatrix.jsx
    - e2e/checks/sound.mjs
    - e2e/checks/handoff.mjs
    - e2e/checks/phone.mjs

key-decisions:
  - "A dialog's Sound button sits over the board's own Sound button: right 60u (phone) and min(340u, 40vw) + 60u + right safe area (wide), not the plan's 8u, which is where Settings sits; e2e measures it within 2px of the board button on phone, compact and projector"
  - "Step ticks: the first 8 steps of a walk, and a tick less than 70ms after the previous one is left out (walks faster than 70ms a step tick fewer than 8)"
  - "A freed pilgrim hears freed on the escape flip and then step ticks for the walk out; a zero-distance jump has no flight cue"
  - "A card on a trap space skips the question chime (the trap cue just sounded), per the plan's flagged assumption"

patterns-established:
  - "onCue: presenter side effect called at each sounding beat start; reduced motion calls each cue once at present(), one step per walk"
  - "uiCues(prev, next): pure diff for S4, S8, S9"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "Every timeline cue (step, flight, shortcut, freed, trap, glory) fires at its beat; at most 8 ticks at least 70ms apart; reduced motion plays each once; skipAll drops unheard cues"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/ui/presenter.test.js#createPresenter: sound cues"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs sound (cues: step ticks)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Question chime when a card opens (not on a trap card), right-answer notes on a correct result, one note when a handoff appears"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/ui/presenter.test.js#uiCues"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs sound (cues: question chime within 300ms; Start plays only the handoff note)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A Sound button inside the question card, both sheets and the handoff: last in tab order, toggles the shared setting, dialog stays open, handoff not dismissed by it"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/layout/sound.test.jsx#the Sound button inside every dialog"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs sound handoff card contrast motion"
        status: pass
    human_judgment: false
  - id: D4
    description: "Whether the cues sound pleasant and fit the game"
    verification: []
    human_judgment: true
    rationale: "Cues are identified by wave type and starting pitch, not by listening; taste is not testable here (plan Flagged Assumptions)"

duration: 42min
completed: 2026-12-07
status: complete
---

# Phase 6 Plan 26: Sound cues on the timeline and the dialog Sound buttons Summary

**Presenter beats now carry sound cues (step ticks, flight, shortcut, freed, trap, glory) fired on the motion timeline, App plays the question chime, right answer and handoff note from a pure uiCues diff, and every dialog carries its own Sound button fixed over the board's.**

## Performance

- **Duration:** 42 min
- **Started:** 2026-12-07T02:12:04Z
- **Completed:** 2026-12-07T02:54:00Z
- **Tasks:** 2
- **Files modified:** 11

## Accomplishments

- `createPresenter({ ..., onCue })`: beats carry `cue`; motion mode schedules each cue at its beat start on the motion timers (walk ticks: first 8 steps, never under 70ms apart); reduced motion calls each cue once at `present()` with one step per walk. `skipAll()` and a racing `present()` drop cues not yet heard. A throwing `onCue` never stops the motion.
- `uiCues(prev, next)` exported from `src/ui/presenter.js`; one App effect (useEffect + useRef only) plays S4 / S8 / S9. Effects never run in the harness, so the 180 recorded games request no cue.
- `src/ui/store.js`: `onCue: (id) => soundStore.play(id)`.
- `SoundButton` `placement` prop; `playScreen.jsx` `dialogSound(ui, actions)` passed as `extra` to QuestionCard, both Sheets and Handoff (nothing when sound is `none`).
- `renderMatrix({ sound = 'on' })`: every matrix state renders with sound on, so the color, type and contrast gates cover the Sound controls (setup row and button too).

## Task Commits

1. **Task 1: step ticks and the question chime on the motion timeline** - `c7a5a20` (feat)
2. **Task 2: Sound button inside the card, the sheets and the handoff** - `0038768` (feat)

## Sound JSON line

Last `SOUND_NOTES=1 node e2e/run.mjs sound` run (177 checks, all passed):

- step ticks: `{"spaces":6,"ticks":6,"gapsMs":[120,120,99,109,101]}` (6 triangle 392 Hz ticks after the 900 Hz draw sweep, all at least 70ms apart)
- question chime: `{"offsetsMs":[0,0]}` (sine 440 and 659 Hz started in the same ms the card dialog opened; E5 scheduled 90ms after A4)
- dialog sound buttons: phone `["handoff","journal","settings","question card"]`, phoneWide `["handoff","journal","settings","question card"]`, projector `["settings","question card"]`
- handoff: a Sound tap 600ms after it opened leaves it open; a tap on the field then dismisses it (both checks passed on phone and phoneWide)

Plan verification: `node e2e/run.mjs sound handoff card contrast motion` E2E OK (177 / 121 / 81 / 155 / 107). `npm test`: 46 files, 1679 passed, 1 skipped (pre-existing skip). Also run: smoke, shell, camera, wide, setup, large-text, wakelock, overflow, reduced-motion, celebrations all green; phone and look green on a rerun (see Issues).

## Files Created/Modified

- `src/ui/presenter.js` - cue ids on beats, `cuePlan`, `stillCues`, `uiCues`, `STEP_CUES`, `STEP_CUE_GAP`, `onCue`
- `src/ui/presenter.test.js` - 17 cue cases and 7 `uiCues` cases
- `src/ui/store.js` - presenter `onCue` to `soundStore.play`
- `src/App.jsx` - import `uiCues`; cue effect keyed on the shown card's qn, result, trap flag and the shown handoff key
- `src/layout/SoundButton.jsx` - `placement` prop, `PLACEMENT` table, no id on dialog copies
- `src/layout/playScreen.jsx` - `dialogSound`, `extra` on the four dialogs
- `src/layout/sound.test.jsx` - Settings row test filters the copy out; dialog last-button, sibling, no-id and sound-none tests
- `src/test-utils/renderMatrix.jsx` - `sound` option, `onToggleSound` and `toggleSound` no-ops
- `e2e/checks/sound.mjs` - spy records first scheduled pitch, `frequency.value` and page time; step-tick, chime and dialog checks
- `e2e/checks/handoff.mjs`, `e2e/checks/phone.mjs` - selector and tap-point fixes for the new dialog button

## Decisions Made

See key-decisions. The position decision is the main one: the plan's coordinates (right 8u) put the copy over the Settings button's spot, while the UI-SPEC's stated reason ("which is where the board's own button sits") and this plan's own e2e check ("within 2px of the board's own Sound button") both require the board Sound button's spot, which is 60u from the right because Settings sits to its right.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Dialog Sound button position follows the board's Sound button, not the stated 8u**
- **Found during:** Task 2
- **Issue:** `right: u(8)` (phone) and `right: calc(min(340u, 40vw) + 8u)` (wide) is where the Settings disc sits; the board's Sound button is the first of two 44u discs 8u apart, so the plan's own "within 2px of the board's Sound button" check would fail and the copy would not cover the dimmed board button.
- **Fix:** `right: u(60)` on phone; `calc(min(340u, 40vw) + 60u + env(safe-area-inset-right))` on wide. Top as planned.
- **Files modified:** src/layout/SoundButton.jsx
- **Verification:** e2e "sits on the board's own Sound button (within 2px)" passes for all 10 surfaces on phone, phoneWide and projector
- **Committed in:** 0038768

**2. [Rule 1 - Bug] Existing sound checks broke on the new behavior**
- **Found during:** Tasks 1 and 2
- **Issue:** "Start plays nothing" is false on a phone now (the handoff after Start plays S9); "one switch named Sound on the play screen" and the Settings-row locator matched the new dialog copy too.
- **Fix:** Start check now expects exactly one sine at 392 Hz; the board-button count excludes dialogs; the Settings row locator excludes the labelled icon switch.
- **Files modified:** e2e/checks/sound.mjs
- **Committed in:** c7a5a20, 0038768

**3. [Rule 3 - Blocking] Other e2e groups hit the dialog Sound button**
- **Found during:** Task 2 full run
- **Issue:** handoff.mjs tapped `dialog[data-handoff] > button` (now two buttons, strict-mode error); phone.mjs's scrim tap at (width/2, 8) landed on the compact Journal sheet's Sound button and toggled sound instead of closing the sheet.
- **Fix:** surface selector `> button:not([role="switch"])`; scrim tap at (8, 8).
- **Files modified:** e2e/checks/handoff.mjs, e2e/checks/phone.mjs (outside the plan's file list)
- **Verification:** handoff 121 and phone 424 checks pass
- **Committed in:** 0038768

**4. [Rule 1 - Accuracy] The spy records the first scheduled pitch, not only `frequency.value`**
- **Issue:** `frequency.value` can still read the default 440 Hz before the first render quantum applies `setValueAtTime`, which would make a 440 Hz check pass on any oscillator.
- **Fix:** the spy wraps `frequency.setValueAtTime` and records its first value as `freq` (and still records `value`); checks match on `freq`.
- **Committed in:** c7a5a20

### Other notes

- Implementation in Task 1 was written alongside its tests rather than strictly after a red run; all named cue cases exist and pass.
- The plan said "the three on the projector"; wide full density has no Journal sheet and no handoff, so the projector has two surfaces (Settings, question card). Compact density (phoneWide) was added with all four surfaces, since it is the other `dialog-wide` layout.
- On the projector a tall question overlay reaches 16u from the top, so the fixed Sound copy (top 8u, beside the panel) can sit over the card frame's top edge near its right side. That is the spot the UI-SPEC asks for; noted for 06-27's overflow and look checks.

**Total deviations:** 4 auto-fixed (3 Rule 1, 1 Rule 3). **Impact on plan:** needed for the plan's own checks and for the existing e2e groups; no scope added beyond test fixes.

## Issues Encountered

- First full run: `look` projector frame gap read 150ms (the known projector flake, notes line 56) and passed on the rerun; `phone` failed on the scrim tap (fixed above).

## For later plans

- 06-27: `createPresenter` takes `onCue`; `uiCues` and `STEP_CUES` / `STEP_CUE_GAP` are exported. Spy helpers in e2e/checks/sound.mjs: `spyAudio` records `{ type, when, freq, value, at }`; `readOscillators`, `near`, `probeDialog`, `tabLandsLast`, `dialogChecks` are module-local (export them to reuse). `findColorMove` and `playSteps` come from motion.mjs.
- Locators: a dialog's Sound copy is `dialog ... button[role="switch"][aria-label="Sound"]` with no id; the board button keeps `#sound-button`. `getByRole('switch', { name: 'Sound' })` now matches two elements whenever a dialog is open. The handoff surface button is `dialog[data-handoff] > button:not([role="switch"])`.
- The Settings sheet holds three switches when sound is supported: Large text row, Sound row, then the round Sound copy.
- Cue ownership: S1 draw handler; S2, S3, S5, S6, S7, S10 presenter; S4, S8, S9 App effect via `uiCues`. A trap card plays S5, not S4.
- `renderMatrix()` now renders with sound on; pass `{ sound: 'none' }` or `'off'` for other cases.
- docs/PWA.md was not touched (still needs the `ppp:sound` key and the line-36 handoff shape fix).

## User Setup Required

None.

## Next Phase Readiness

Ready for 06-27 (browser proof of the full cue map and the silence rules, and the stored-preference docs).

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-07*

## Self-Check: PASSED
