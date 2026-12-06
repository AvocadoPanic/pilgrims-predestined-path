---
phase: 06-phone-and-projector-play
plan: 13
subsystem: ui
tags: [react, large-text, settings, accessibility, e2e, playwright]

requires:
  - phase: 06-phone-and-projector-play
    provides: "rootProps and --t/--u (06-02, 06-05), switchRow and setup controls block (06-11), Sheet (06-09), handoff (06-12), question card on text units (06-10)"
provides:
  - "App state large, ui.large, setup.large, actions toggleLarge and onToggleLarge"
  - "Setup Large text switch row (second role=switch, helper id large-help)"
  - "Settings button (#settings-button, 44u, gear icon, aria-label Settings) over the board's top right corner in every layout, play and end"
  - "Settings sheet (dialog[data-sheet=settings]) with the Large text switch (helper id settings-large-help)"
  - "GearIcon in src/layout/icons.jsx"
  - "e2e large-text group (85 checks)"
affects: [06-14, 06-16, 06-17, 06-20, 06-26, 06-27]

actuals:
  tokens: 14000
  tasks: 2
  commits: 2
plan_head_before: 2cc33a3fb2612ada1dc69a66e51a8c07931fd115
plan_head_after: 56e42e9347215f6c41051659b67e20da763df4bd

tech-stack:
  added: []
  patterns:
    - "Board holder: board() wraps BoardViewport in a positioned flex div that takes the viewport's old flex values and carries the floating icon buttons (boardButtons)"
    - "Settings sheet built by settingsSheet(ui, actions, variant) in every layout branch, after the journal sheet and before the handoff"

key-files:
  created:
    - src/layout/icons.jsx
    - e2e/checks/large-text.mjs
  modified:
    - src/App.jsx
    - src/layout/setupScreen.jsx
    - src/layout/playScreen.jsx
    - src/layout/playScreen.test.jsx
    - src/App.characterization.test.jsx

key-decisions:
  - "Large text is App view state beside quiz, outside the reducer; the mount effect reads a.large and onStart passes getLarge, both inert until 06-14"
  - "The Settings button lives in a top-right flex holder (8u gap) so 06-26 can add Sound beside it"
  - "The compact (844x390) action row with Large text is measured, not judged, in large-text; the fix belongs to 06-17's overflow backstop (WINDOWS entry 8)"

patterns-established:
  - "Icons are components in src/layout/icons.jsx: aria-hidden svg, 24 viewBox, currentColor stroke 2, no fill, sized u(24)"

requirements-completed: [LAY-03]

coverage:
  - id: D1
    description: "Large text switch on setup: second switch, off by default, makes --t 1.3333 --u; Body 18px to 24px on the phone and 32.4px to 43.2px at 1080p; the board stage is 1.75 text units per board unit after Start"
    requirement: LAY-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs large-text#phone setup / projector setup / phone play / projector play"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx#setup-large-text-switch"
        status: pass
    human_judgment: false
  - id: D2
    description: "Settings button and sheet in every layout; Large text applies mid-game with sizes x1.3333, focus to the switch on open and back to the button after Escape, game state unchanged"
    requirement: LAY-03
    verification:
      - kind: unit
        ref: "src/layout/playScreen.test.jsx#the Settings button / the Settings sheet / Large text on the play screen"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs large-text#phone mid-game / projector mid-game"
        status: pass
    human_judgment: false
  - id: D3
    description: "Settings cannot be opened while a question card or the phone handoff is open; the next question card's heading is 24t and Body 18t with Large text"
    requirement: LAY-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs large-text#mid-game card / handoff"
        status: pass
    human_judgment: false

duration: 32min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 13: Large Text Switch and Settings Sheet Summary

**One App state value, `large`, sets --t to 1.3333 --u from a setup switch or an in-game Settings sheet (gear button over the board), so every word and the board zoom grow by a third with no restart and no change to the game.**

## Performance

- **Duration:** about 32 min
- **Started:** 2026-12-06T18:00:51Z
- **Completed:** 2026-12-06T18:29:38Z (code; SUMMARY after)
- **Tasks:** 2
- **Files modified:** 7

## Accomplishments

- Setup: a second switch row after Quiz mode (label, On/Off, helper "large-help"), disabled while an update applies. Quiz mode stays the first `role="switch"`.
- App: `const[large,setLarge]=useState(false)`; `ui.large` reaches `rootProps` (WINDOWS entry 4 fixed); `setup.large`, `actions.toggleLarge`, play `actions.onToggleLarge`; mount effect has `if(a.large)setLarge(true)` on the same single line; `onStart` passes `getLarge`.
- Play: `#settings-button` (44u disc, `rgba(20,10,16,0.85)` backing, 1px `rgba(240,230,211,0.25)` border, ELEV_1, TEXT color, GearIcon) at 8u from the board's top and right edges in phone, wide full and wide compact, on play and end screens. It opens `Sheet name="settings"` (bottom on a phone, center otherwise) holding the switch row and the "Back to the board" footer.
- e2e `large-text` group, 85 checks: setup switch, unit ratio, Body size, board zoom and labels, the 844x390 setup, mid-game sizes, focus and Escape, unchanged state against the mirror, the next card's type, Settings blocked by the card and the handoff, the phone action row reservation, and the 844x390 handoff.

## Measured sizes (LARGE_NOTES=1 node e2e/run.mjs large-text)

| Where | Off | On |
|---|---|---|
| phone setup: --u, --t | 1, 1 | 1, 1.3333 |
| phone setup: epigraph Body | 18px | 24.0px |
| phone play: turn message | 18px | 24.0px |
| phone play: board px per board unit | 1.75 | 2.33 (stage 2146.6px) |
| phone: smallest 7-unit board label | 16px | 21px (mid-game switch); least after Start 21px |
| phone mid-game: Journal row label (bar) | 14px | 18.67px |
| phone Settings sheet title | 14px | 18.67px |
| phone question card: heading / quip / Continue | | 32.0 / 24.0 / 24.0px |
| projector setup: --u, --t | 1.8, 1.8 | 1.8, 2.4 |
| projector setup: epigraph Body | 32.4px | 43.2px |
| projector play: turn message | 32.4px | 43.2px |
| projector play: board px per board unit | 3.15 | 4.2 (stage 3863.9px) |
| projector: 7-unit board label | 29px | 39px |
| projector mid-game: active standings name (panel) | 32.4px | 43.2px |
| projector Settings sheet title | 25.2px | 33.6px |
| projector question card: heading / quip / Continue | | 57.6 / 43.2 / 43.2px |

Measurements the orchestrator asked for, all with Large text on:

- **844x390 wide setup, right column:** column 326px tall holds 563px of content (controls block 521px); Start is 73.6px tall (its label wraps) and sits at 454 to 528px, below the 390px window. The setup root becomes the scroller (scrollHeight 595 in 390); scrolling it 138px brings Start fully on screen (316 to 390px) and Start begins a game. Checked in large-text.
- **844x390 compact handoff (with recap):** content 407px in a 390px surface button with `overflow-y: auto`; the dialog fills the window exactly; scrolling 17px brings the hint to 328 to 382px. Checked in large-text.
- **Phone action row (390x844):** reserved min-height 176px (`max(96u, 68u + 78t + 4px)`), deck row 175.98px, row after a draw 175.98px. The tallest drawn card over all 12 color/double variants is the green one ("Common grace" flavor, two lines) at 175.98px in a 216px-wide card, so ACTION_ROW_H still holds. Location cards were not substituted (inferred to be no taller: icon line 31px against the 32px swatch, names at most 18 characters).
- **Compact (844x390) action row:** the same 176px reservation, but the card is 175px wide and the tallest variant ("Light of divine illumination.") needs 207px. The row grows on a draw; recorded only (WINDOWS entry 8, owner 06-17).

large-text JSON line: `{"group":"large-text","ok":true,"checks":85,"failed":[]}`

## Task Commits

1. **Task 1: Large text switch on setup enlarges text and the board** - `1e32608` (feat)
2. **Task 2: in-game Settings sheet with Large text** - `56e42e9` (feat)

## Files Created/Modified

- `src/App.jsx` - large state, ui.large, toggleLarge/onToggleLarge, mount-effect and onStart hooks for 06-14
- `src/layout/setupScreen.jsx` - second switch row in the controls block
- `src/layout/playScreen.jsx` - board holder with the Settings button, settingsSheet in all three layouts
- `src/layout/icons.jsx` - GearIcon
- `src/layout/playScreen.test.jsx` - Settings button, sheet and data-large-text pins
- `src/App.characterization.test.jsx` - entry `setup-large-text-switch`
- `e2e/checks/large-text.mjs` - the large-text group

## Decisions Made

- See key-decisions. The tracer gate (Task 1) re-ran its automated verify (`large-text setup camera`, E2E OK) before Task 2.

## Deviations from Plan

### Auto-fixed Issues

None in product code.

### Scope notes

- **[Rule 2 - test scope] Extra measurements in large-text:** the orchestrator asked for the 844x390 setup, the compact handoff and the phone action row with Large text. They are parts of the large-text group (compactSetup, compactHandoff, actionRow); the compact action row is recorded but not judged because the compact panel overflow is plan 06-17's backstop.
- **Card Body source:** the first state of a non-quiz card has no answer paragraph, so the Body check reads the italic quip paragraph (BODY_TEXT) and Continue.

**Total deviations:** 0 product fixes. **Impact on plan:** none.

## Issues Encountered

- Two e2e flakes seen while two e2e runs overlapped or the machine was busy: handoff "a tap at once leaves the handoff open 300ms later (tap guard)" (tablet once, phone once; the tap landed after the 400ms guard, then the next tap timed out) and camera "projector glide frame gap" (116.7ms over the 100ms limit). Bisected the handoff one by running the group on the Task 1 playScreen (pass) and twice on the Task 2 code (pass both); a single-handoff probe showed the tap at 97ms ignored. The final runs on the committed code: large-text, handoff, phone, card all pass in one run; camera passed on rerun; setup, wide, shell and smoke passed. The tap-guard check has a timing margin of about 300ms and can fail under load.

## Facts later plans need

- **06-14 (carry-through):** App already reads `a.large` in the mount effect (`if(a.large)setLarge(true)`) and passes `getLarge:()=>large` to `startFlow.start`; startHandoff.js and startWithUpdate.js do not know `large` yet. The mount-effect line still holds `consumeStartHandoff()`, `handoffStart(h,replaySeed)` and `begin(a.numP,a.code,a.quiz)`.
- **Settings sheet:** `settingsSheet(ui, actions, variant)` in playScreen.jsx; Sheet `name="settings"`, `openerId="settings-button"`, title `SETTINGS.title`, close `PLAY.closeSheet`. The switch is the first button in the frame, so focus lands on it. App's `sheet` state is not cleared for `settings` when the layout becomes wide-full (only `journal` is). 06-20 adds the Sound switch row after the Large text row inside the `<div style={{display:"flex",flexDirection:"column",gap:u(4)}}>`; give its helper a distinct id.
- **Settings button:** `#settings-button` inside `boardButtons(actions)`: a `position:absolute; top:8u; right:8u; display:flex; gap:8u` holder after the BoardViewport inside the board holder. 06-26 puts the Sound button in the same holder (before Settings, per the UI-SPEC "Sound and Settings" row). `ICON_BUTTON` holds the 44u disc style.
- **Board holder:** `board(game, ui, actions, style)` now takes actions; the viewport inside gets `flex:1 1 auto; min-width:0; min-height:0`. e2e selectors on `[data-camera-target]` are unchanged.
- **Large text sizes:** --t = 1.3333 on phones (1px --u), 2.4px at 1080p. Board labels: phone 21px, projector 39px for the 7-unit landmark labels.
- **844x390 with Large text:** setup root scrolls 138px to reach Start; compact handoff content scrolls 17px inside the surface button; the compact action row needs 207px for the tallest drawn card against 176px reserved (WINDOWS entry 8, for 06-17).
- **large-text.mjs helpers (module-level):** `plainFirst()`, `readMid(page, PLAY.pilgrims)`, `readCardType(page)`, `clickSettingsSpot(page)`, `camRest(page)`, `checkBoard(...)`. `LARGE_NOTES=1` prints every measured size.
- **WINDOWS.md:** entry 4 fixed; entry 8 added (compact Large text action row).
- **Owned phrases:** no "Large text" or "Bigger words" literal was added under src/layout, src/ui or App.jsx; code uses `SETTINGS.large` and `SETTINGS.largeHelper`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 06-14 (Large text through Play Again and the update handoff).

## Self-Check: PASSED

- FOUND: src/layout/icons.jsx, e2e/checks/large-text.mjs
- FOUND commits: 1e32608, 56e42e9 (ancestors of HEAD)
- vitest: 36 files, 1345 passed, 1 skipped
- e2e on the committed code: large-text 85/85, handoff 118/118, phone 424/424, card 81/81, setup 61/61, camera 102/102 (rerun), wide 103/103, shell 126/126, smoke 6/6

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
