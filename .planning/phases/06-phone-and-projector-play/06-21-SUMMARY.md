---
phase: 06-phone-and-projector-play
plan: 21
subsystem: ui
tags: [react, svg, css-transitions, motion, presenter, prefers-reduced-motion, vitest, playwright]

requires:
  - phase: 06-18
    provides: the board look (lantern, gem tokens, filter-free shadows) and the look e2e group
  - phase: 06-20
    provides: Sound controls; the store.js singleton pattern
provides:
  - "Persistent token layer in SVGBoard: one g[data-token] per pilgrim after every space and label, placed by a CSS transform with a 240ms linear transition"
  - "SVGBoard props shownPositions, tokenMs, lift, ride (all optional; players keeps the true positions)"
  - "src/ui/presenter.js: beatsFor (events to timed beats) and createPresenter (view-only timeline store)"
  - "createMotionStore and REDUCED_QUERY in src/ui/layoutStore.js; motionStore and presenter singletons in src/ui/store.js"
  - "src/layout/boardPoints.js: BOARD_POINTS in plain JavaScript (SVGBoard re-exports it)"
  - "Characterization harness option unordered: ['board'] switched on"
  - "e2e motion group (9 checks)"
affects: [06-22, 06-23, 06-24, 06-25, 06-26]

actuals:
  tokens: 15755
  tasks: 2
  commits: 4
plan_head_before: 181019ee1a9ddd6f1fbe177cd80b323979f79f84
plan_head_after: 86959b2c5bbfb086c863304b39c08be73f0b64f6

tech-stack:
  added: []
  patterns:
    - "Token motion as a CSS transform transition on a persistent keyed SVG group; reduced motion handled by the app.css 0.01ms rule"
    - "View-only timeline: a pure, import-free presenter over an injected scheduler, exposed as a useSyncExternalStore store"
    - "e2e motion timing sampled in animation frames, never before the third frame after the tap"

key-files:
  created:
    - src/ui/presenter.js
    - src/ui/presenter.test.js
    - src/layout/boardPoints.js
    - e2e/checks/motion.mjs
  modified:
    - src/layout/SVGBoard.jsx
    - src/layout/SVGBoard.test.jsx
    - src/App.characterization.test.jsx
    - src/ui/layoutStore.js
    - src/ui/layoutStore.test.js
    - src/ui/store.js

key-decisions:
  - "Lift is part of the token group's own transform (translate(x px, y px) scale(s)) instead of a nested group, because src/ui/colors.test.jsx requires the token digit to be a direct child of g[data-token]"
  - "The turn hold (400ms) applies only when the group just before the turn, in the same present() call, moved a token; a Pass to presented after the move has finished gets a 0ms hold (UI-SPEC rules 2 and 3)"
  - "A freed draw has no move event, so the freed event carries the steps, to the following land or trap space (or the last space on a win)"
  - "present() with new events while a timeline runs ends the running one first (rule 4) and starts the new events from the true positions after the earlier ones"
  - "The board geometry moved to src/layout/boardPoints.js so store.js (and the Node check) can read BOARD_POINTS without JSX"

patterns-established:
  - "Presenter snapshot at rest: { done, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: false }"
  - "Beats: { kind, event (index in the events passed), player, path, ms, at (ms from the group start), group }"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "Tokens are one persistent layer over the board and glide to a new space (240ms CSS transform), jumping under reduced motion"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/layout/SVGBoard.test.jsx#the token layer (D-19 motion)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs motion camera look"
        status: pass
    human_judgment: false
  - id: D2
    description: "Board screen baseline compared as an unordered list; every run still present, fixture untouched"
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#renders the same screen text"
        status: pass
      - kind: other
        ref: "fixture guard command in 06-21-PLAN.md Task 1 verify"
        status: pass
    human_judgment: false
  - id: D3
    description: "Presenter: every reducer event has a timed beat, draw groups end by 1250ms, reduce mode resolves at once with no timer"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/ui/presenter.test.js"
        status: pass
      - kind: other
        ref: "node --input-type=module -e (store.js import check) prints presenter ok in node"
        status: pass
    human_judgment: false
  - id: D4
    description: "Motion store answers reduce with no, a failing or a matching matchMedia, full otherwise"
    verification:
      - kind: unit
        ref: "src/ui/layoutStore.test.js#createMotionStore"
        status: pass
    human_judgment: false

duration: 35min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 21: Token Layer and Motion Timeline Summary

**Tokens now live in one persistent SVG layer and glide 240ms between spaces through a CSS transform (a jump under reduced motion), and a pure, import-free presenter turns every reducer event into timed flip, steps, flight, ride and hold beats that resolve at once wherever motion is reduced.**

## Performance

- **Duration:** about 35 min
- **Started:** about 2026-12-06T22:50Z (estimated from the first test run)
- **Completed:** 2026-12-06T23:25Z
- **Tasks:** 2 (tracer + TDD)
- **Files modified:** 10 (9 planned plus src/layout/boardPoints.js)

## Accomplishments

- `SVGBoard` draws the spaces as a memoized layer (keyed on `spaces`, `pts`, `ride`) and the tokens after every space, label and the title: one `g[data-token]` per pilgrim keyed by id, drawn around its origin, placed by `transform: translate(Xpx, Ypx) scale(S)` with `transition: transform {tokenMs}ms linear` (default 240). Shared spaces keep the old fan-out by order in `players`. New optional props `shownPositions`, `tokenMs`, `lift` (scale 1.25), `ride` (that shortcut line at opacity 1, lines now carry `data-shortcut-line={i}`). The lantern centers on the token where it is drawn.
- `presenter.js`: `beatsFor(events, positions, timing)` and `createPresenter({ schedule, clear, timing, isReduced })`, table-tested for every event type with fake timers plus a sweep over 12 real seeded games (4 pilgrims, quiz off and on) that checks every event has a beat, draw groups end by 1250ms, token paths end on the reducer's positions, and the same events give the same beats.
- `createMotionStore` / `REDUCED_QUERY`; `motionStore` and `presenter` singletons in `store.js` (distance = straight line between space centers in board units, bonus over plain spaces, last space `FINAL_IDX`). In Node the store answers `reduce` and the presenter's first snapshot has `done` 0 and `shown` null.
- e2e `motion` group: on the phone with motion on, the first color-card draw of deck `222223` (space 0 to 6) shows 4 to 5 samples strictly between the two spaces and ends on the destination within 2px; with reduced motion every sample is on the destination.

## Task Commits

1. **Task 1: persistent token layer that glides between spaces** - `375d5d0` (feat)
2. **Task 2 RED: failing tests for the presenter and the motion store** - `9b62646` (test)
3. **Task 2 GREEN: presenter timeline and the reduced-motion store** - `2c172c0` (feat)
4. **Fix: motion check samples in animation frames after the draw paints** - `86959b2` (fix)

## Files Created/Modified

- `src/layout/SVGBoard.jsx` - token layer, memoized space layer, new props, lantern on the drawn token, imports BOARD_POINTS
- `src/layout/boardPoints.js` - the waypoints, interpPath and BOARD_POINTS (moved out of SVGBoard.jsx)
- `src/layout/SVGBoard.test.jsx` - seven token-layer cases
- `src/App.characterization.test.jsx` - `unordered: ['board']` with its reason
- `src/ui/presenter.js`, `src/ui/presenter.test.js` - the timeline and its tests
- `src/ui/layoutStore.js`, `src/ui/layoutStore.test.js` - the motion store and its tests
- `src/ui/store.js` - `motionStore`, `presenter`
- `e2e/checks/motion.mjs` - the motion group

## Verification Results

- `npx vitest run` (whole suite): 45 files, 1602 passed, 1 skipped.
- Fixture guard: `fixture untouched`. `git diff 181019e HEAD -- src/game/` is empty (engine untouched).
- `node e2e/run.mjs motion camera look`: E2E OK (motion 9, camera 102, look 38 checks). Look frame-gap at 4x throttle: phone 17.4ms, projector 66.4ms while moving (an earlier run on the same code read 99.8ms on the projector, inside the known 17 to 150ms swing).
- The motion JSON line of the final run:
  `{"motion":{"seed":"222223","from":0,"to":6,"everyMs":50,"recordMs":600,"glide":{"start":"120.8,1755.3","end":"410.9,1761.1","before":"120.8,1755.3","samples":["76ms 181.4,1756.5","142ms 261.7,1758.1","159ms 281.8,1758.5","209ms 342.1,1759.7","259ms 402.5,1761.0","308ms 410.9,1761.1",...,"608ms 410.9,1761.1"],"between":5},"reduced":{"end":"410.9,1761.1","samples":["59ms 410.9,1761.1",...,"608ms 410.9,1761.1"]}}}`
  with `{"group":"motion","ok":true,"checks":9,"failed":[]}`: the in-between samples (5) and the reduced-motion jump both passed.
- Deleted-label check (acceptance): with `{BOARD.glorification}` removed from the title in a scratch copy, the board baseline failed under the unordered comparison: `screen board: legacy 47 runs vs current 46 runs`, then `screen board sorted run 11: legacy "GLORIFICATION" vs current "John Knox"` and so on. The file was restored from a backup and compared byte for byte.
- Glide mutation: with `TOKEN_MS=0` in a scratch copy, the motion group failed `motion on: at least two samples lie strictly between space 0 and space 6` (0 of 12); `--expect-fail` printed `E2E EXPECTED-FAIL OK`. Restored and `git diff --quiet` clean.
- Motion group stable: 3 of 3 runs green after the sampling fix.

## TDD Gate Compliance

- RED `9b62646`: 33 tests failed on their assertions against a do-nothing stub of presenter.js (not committed) and a layoutStore.js without createMotionStore; the 28 existing layoutStore tests passed. Semantic assessment: every new case ran and failed on its planned assertion (beats empty, snapshot empty, `createMotionStore is not a function`); none failed on load. The `gsd check tdd-red-evidence` classifier returned `INVALID_RED` / `invalid_record` with "Non-TAP data in report, Malformed TAP" for vitest's `tap-flat` output; `workflow.tdd_mode` is false in config, so the gate is advisory and this is recorded, not worked around.
- GREEN `2c172c0` follows RED. Two test corrections went in with GREEN: the win case expected `[0, 0]` where the presenter rightly starts from the true positions `[0, 130]`, and the real-game sweep moved to four pilgrims (seed 3) so a `reshuffle` is reached.

## Decisions Made

See key-decisions above. The beat list carries one field beyond the interface block, `group`, so the presenter can play groups one after another.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Board geometry moved to a plain .js module**
- **Found during:** Task 2 (store.js)
- **Issue:** `store.js` needs BOARD_POINTS for the flight distance, but it lived in `SVGBoard.jsx`; the plan's Node check (`node -e "import('./src/ui/store.js')"`) cannot load JSX.
- **Fix:** `src/layout/boardPoints.js` holds the waypoints, `interpPath` and `BOARD_POINTS`; SVGBoard imports and re-exports it, so `playScreen.jsx` and the tests are unchanged.
- **Files modified:** src/layout/boardPoints.js (new), src/layout/SVGBoard.jsx
- **Commit:** 2c172c0

**2. [Rule 1 - Bug] Lift scale on the token group's transform, not a nested group**
- **Found during:** Task 1
- **Issue:** A nested scale group would make the token digit's parent a plain `g`, and `src/ui/colors.test.jsx` (render matrix) treats a text whose parent lacks `data-token` as a board label needing a halo, so it would fail.
- **Fix:** the group's transform is `translate(Xpx, Ypx) scale(1 | 1.25)`; the scale shares the `tokenMs` transition.
- **Commit:** 375d5d0

**3. [Rule 1 - Bug] e2e motion check read the token before the draw was painted**
- **Found during:** plan verification (second run of the motion group)
- **Issue:** the first sample, taken two animation frames after the click (18ms), saw the old place under reduced motion: Chrome had not yet started the 0.01ms transition.
- **Fix:** samples are taken in animation frames at each 50ms mark, never before the third frame after the click. A TOKEN_MS=0 mutation still fails the glide check.
- **Commit:** 86959b2

**4. [Plan wording] Task 2 committed as RED then GREEN**
- The plan's step 5 names one `feat` commit; the task is `tdd="true"`, so the tests went in first as `test(06-21)` and the code as `feat(06-21)`.

---

**Total deviations:** 3 auto-fixed (1 blocking, 2 bugs) plus one commit split. **Impact:** no scope added; 10 files changed in total.

## Known Stubs

- `effects: []` and `endHold: false` in every presenter snapshot (src/ui/presenter.js `rest`): intentional per the plan's interface; plan 06-25 fills them with the celebrations. Not a defect, so not added to WINDOWS.md.

## Facts for Later Plans (06-22 to 06-26)

- **App does not use the presenter yet.** SVGBoard's tokens glide today only because their transform changes and the default `tokenMs` is 240.
- **Call `presenter.present(nextState.events, nextState.players)` before the render that shows the new positions** (for example in the Draw/Continue/Pass handler with the next state). If it runs in an effect after render, the board first renders the true destination with the rest snapshot (`shown: null`, `tokenMs: 0`), then jumps back to `shown`, a one-frame flash. In the hook harness the motion store answers reduce, so `present` resolves at once and the tree is final (rule 6).
- `present` presents only events past its own count; calling it again with the same list does nothing; a shorter list is a new game (resets). New events while a timeline runs end the running one first.
- Snapshot at rest: `done` = events presented, `shown: null`, `tokenMs: 0`. While playing, `shown` starts at the positions before the events (so tokens hold through the first half of the 350ms flip), `focus` is the token beat's destination, `flip` goes `'out'` then `'in'` then null, `lift`/`ride` are set for the flight/ride. Holding the card: `state.events.length > snapshot.done`.
- Beat timings: steps at the flip midpoint (175ms), `clamp(300, 110 x n, 900)` shared evenly; flight `clamp(500, 0.6 x straight distance, 1000)`; ride 600; hold 400 only after a group in the same call that moved a token. A jump to the pilgrim's own space is a flight of 0ms.
- `LANTERN_MS` is still a fixed 700ms; the lantern now follows `shownPositions`, so it moves with each step.
- Token geometry: the token is drawn around the group origin; disc center = space center + (-6 + 12*fan, -12 - 4*fan) board units. e2e can read a token's place from `[data-token][data-active="true"] circle` relative to `[data-camera-target] > div`.
- `e2e/checks/motion.mjs` exports `findColorMove()`; its sampler pattern (rAF, first sample at frame 3 or later) is the one to reuse for steps, flight and ride timing.
- The look frame-gap on the projector read 99.8ms once during this plan (limit 100); a camera or look failure there should be re-run once before being treated as a regression (phase notes).

## Issues Encountered

- The TDD evidence classifier cannot parse vitest 5's `tap-flat` output (see TDD Gate Compliance).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 06-22 (wire the presenter into App and the screen: steps, flight, ride, camera follow, the card wait).

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*

## Self-Check: PASSED
