---
phase: 03-honest-copy-on-a-tested-engine
plan: 01
subsystem: testing
tags: [vitest, characterization-test, golden-trace, react-hooks-mock, lcg]

requires:
  - phase: 02-installable-pwa
    provides: "src/pwa/store.js singletons and the start handoff that App reads"
provides:
  - "No-DOM hook harness that drives the real src/App.jsx through complete games"
  - "Golden fixture recorded from the untouched legacy App (180 games, 7 curated full traces, 7 screen baselines)"
  - "Trace comparator with name normalization and the INTENTIONAL_COPY_CHANGES exemption list"
  - "Coverage manifest and nine listed quirks (eight asserted) for later plans to stay inside"
affects: [03-02, 03-03, 03-04, 03-05, 03-06, 03-07, 03-08]

actuals:
  tokens: 73800
  tasks: 2
  commits: 2
plan_head_before: 57de093e4d5c505ce3d2d98e553bd0342e2a9cc1

tech-stack:
  added: []
  patterns:
    - "Mocked React hooks as slot-indexed fakes, component called as a plain function, handlers found in the element tree"
    - "LCG-scripted Math.random so one stream can later feed the extracted engine"
    - "Golden fixture guarded by a sha256 of the source it was recorded from"

key-files:
  created:
    - src/test-utils/hookHarness.js
    - src/test-utils/trace.js
    - src/App.characterization.test.jsx
    - src/__fixtures__/legacy-trace.json
  modified: []

key-decisions:
  - "Tracer game is seed 39597 (s=5, 2 pilgrims), not 7921: 7921 never traps a pilgrim, so the plan's own stuck-template mutation check could not fail on it"
  - "Coverage and quirk checks read recorded structure and text only, so they keep working after App moves to a reducer"
  - "Curated list holds 7 games (first game per rule path plus first per pilgrim count); fixture is 265,521 bytes, no compaction needed"

patterns-established:
  - "Fixture never re-recorded after the legacy hash changes; later plans add INTENTIONAL_COPY_CHANGES entries instead"
  - "Heavy replay happens once in beforeAll with a 120 s timeout; individual tests read the shared result"

requirements-completed: [ENG-01]

coverage:
  - id: D1
    description: "npm test drives the real, untouched App through 180 complete 2, 3 and 4 pilgrim games and fails on any difference in structure, message, log line, card text or screen text"
    requirement: ENG-01
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#replays every recorded game with the same structure"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx#matches the curated traces, text included"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx#renders the same screen text"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every rule path is hit and pinned: jumps, trapped plus character or wrong double, freed, freed by double, both shortcuts, three traps, reshuffle, win, overshoot win"
    requirement: ENG-01
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#every rule path is hit by the replayed games"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx#the curated traces together cover every rule path"
        status: pass
    human_judgment: false
  - id: D3
    description: "Current quirks are pinned and listed, not fixed"
    requirement: ENG-01
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#pinned quirks"
        status: pass
    human_judgment: false
  - id: D4
    description: "Recorder refuses to write the fixture unless src/App.jsx still hashes to the legacy value"
    requirement: ENG-01
    verification:
      - kind: other
        ref: "App.jsx byte-identical to 04ee760 after both commits (git diff --quiet 04ee760 -- src/App.jsx)"
        status: pass
    human_judgment: true
    rationale: "The guard only fires when someone re-records from changed code; the passing runs show it does not block the legacy file, and a refusal path is reviewed by reading the test, not run."

duration: 8min
completed: 2026-10-04
status: complete
---

# Phase 3 Plan 01: Characterization Tests Summary

**No-DOM hook harness plus a hash-guarded golden fixture that replays 180 legacy games through the real src/App.jsx, so every later refactor is proven against the current behavior**

## Performance

- **Duration:** 8 min
- **Started:** 2026-10-04T20:46:34Z
- **Completed:** 2026-10-04T20:55:00Z
- **Tasks:** 2
- **Files modified:** 4 (all created)

## Accomplishments

- `src/test-utils/hookHarness.js`: mocked `useState`, `useRef`, `useMemo`, `useCallback`, `useEffect`, `useSyncExternalStore`; `textRuns`, `walk`, `find`, `findAll`, `renderIsolated`, `lcg`, a store mock. It never imports react.
- `src/test-utils/trace.js`: `extractStep` reads only the rendered tree; `compareTrace` and `compareScreens` use exact string equality after `normalizeNames` (The Elect to P1 and so on).
- `src/App.characterization.test.jsx` replays all 180 games (`seed = s*7919 + numP`, s 1..60, 2/3/4 pilgrims), compares 7 curated traces text included, asserts the coverage manifest, eight pinned quirks and the screen baselines.
- Both mutation checks fail the suite: changing the stuck log template, and changing the reshuffle threshold. `src/App.jsx` is byte-identical to 04ee760 after both.

## Task Commits

1. **Task 1: one legacy game pinned through the real App (tracer)** - `d28c49b` (test)
2. **Task 2: 180 games, every rule path, quirks, screens** - `83a65ff` (test)

**Plan metadata:** committed after this summary (docs).

## Per-path coverage (games out of 180)

forwardJump 178, backwardJump 147, trappedCharacter 21, trappedWrongDouble 30, freed 52, freedByDouble 7, shortcutNarrowWay 96, shortcutPathOfElection 54, trap35 30, trap65 28, trap98 22, reshuffle 47, win 180, overshootWin 139.

`freedByDouble` is 7 here, not the 19 RESEARCH reported: the check needs the double card visible after the draw, so a freeing double that also wins is not counted. Every path still has games.

## Curated games (full traces in the fixture)

7921/2 (70 steps), 7922/3 (92), 7923/4 (144), 23760/3 (124), 23761/4 (212), 39597/2 (108), 63355/3 (182). The 7 together cover every rule path (asserted).

## Measurements

- Fixture: 265,521 bytes (limit 1,048,576); no compaction needed.
- Characterization file: about 10.6 s (180 games replayed once in `beforeAll`); full `npm test` 37.8 s, 94 passed and 1 skipped (the recorder).
- No digest-only games were dropped; `games.length` is 180.
- Mutation 1 (stuck template `" - stuck (need "`): suite failed, "text mutation caught". Mutation 2 (`di>=deck.length-3`): suite failed, "rule mutation caught".

## Pinned quirks (listed in `PINNED_QUIRKS`)

Asserted over the curated traces: overshoot win (D-02), reshuffle at 76 draws discards two cards (D-03), trapped pilgrim ignores character cards (D-04), freed move writes no arrow line, trap landing writes no line of its own, plain landing message ends with a period and one trailing space, `BACKWARD` upper case, shortcut line starts with two spaces. Listed without assertion: `nowhere` (pinned by a scripted engine test in plan 03-03) and Play Again keeping old players and log.

## Decisions Made

- **Tracer game.** The plan names seed 7921, but its own Task 1 mutation check (change the stuck log template) cannot fail on a game with no trapped pilgrim, and 7921 has none. The tracer is seed 39597 (s=5, 2 pilgrims), the first 2-pilgrim game in seed order with a stuck line. Seed 7921 still supplies the board, play and end screen baselines in Task 2.
- Coverage and quirk checks read the recorded structure and text only, not hook slots, so they survive the move to `useReducer` in plan 03-03.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Tracer game could not satisfy the plan's own mutation check**
- **Found during:** Task 1
- **Issue:** Game 7921/2 has no trapped pilgrim, so changing `" — stuck (need "` could not fail the suite, and the verify command requires "text mutation caught".
- **Fix:** Used seed 39597 (2 pilgrims, includes stuck lines) as the Task 1 tracer game. Task 2 widened to all 180 games as planned.
- **Files modified:** src/App.characterization.test.jsx
- **Verification:** "text mutation caught" printed; `src/App.jsx` restored and `git diff --quiet` passed.
- **Committed in:** d28c49b

**2. [Rule 3 - Blocking] Default 5 s test timeout is shorter than a 180-game replay**
- **Found during:** Task 2
- **Issue:** The recorder and replay tests take about 10 s.
- **Fix:** 120 s timeouts on the recorder, the replay `beforeAll` and the two tests that use it; replay runs once and is shared.
- **Committed in:** 83a65ff

---

**Total deviations:** 2 auto-fixed (1 bug in the plan's verify, 1 blocking timeout)
**Impact on plan:** None on scope. No file outside the four listed was changed; `src/test-utils/trace.js` needed no edit in Task 2.

## Issues Encountered

None beyond the deviations. React 19 keeps `ref` in host element props, so `extractStep` finds the log container by its `ref` prop (the flagged assumption held; no title-run fallback needed). Effects never run under the harness, so the mount-time `consumeStartHandoff()` effect is not exercised here; plan 03-04 tests the handoff through the functions it calls.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Ready for 03-02. Plans that change `src/App.jsx` must keep `npx vitest run src/App.characterization.test.jsx` green, add wording changes only as `INTENTIONAL_COPY_CHANGES` entries, and never re-record the fixture (the recorder refuses once App.jsx no longer hashes to the legacy value).
- `CURRENT_NAMES` in the test file is the one constant plan 03-06 repoints at the copy module.

## Self-Check: PASSED

- Files present: src/test-utils/hookHarness.js, src/test-utils/trace.js, src/App.characterization.test.jsx, src/__fixtures__/legacy-trace.json.
- Commits present: d28c49b, 83a65ff; `git rev-list --count 57de093..HEAD` = 2.
- `git diff --quiet 04ee760 -- src/App.jsx` exits 0; package.json and package-lock.json unchanged since 954afec.

---
*Phase: 03-honest-copy-on-a-tested-engine*
*Completed: 2026-10-04*
