---
phase: 03-honest-copy-on-a-tested-engine
plan: 03
subsystem: engine
tags: [reducer, useReducer, seeded-deck, event-log, vitest, replay]

requires:
  - phase: 03-honest-copy-on-a-tested-engine
    provides: "Characterization fixture and harness (03-01); seeded shuffle and deck codes (03-02)"
provides:
  - "src/game/board.js: textless board structure (colors, special-space indices, SPACES, findNext)"
  - "src/game/engine.js: canonicalDeck, initialState and a pure reducer (START, DRAW, NEXT, RESET) emitting structured events and carrying the RNG state"
  - "src/App.jsx on useReducer with a narrate function that rebuilds the legacy wording from events"
  - "Hook harness useReducer fake and deps-aware useMemo"
  - "Engine tests: three frozen decks, scripted quirks, guards, purity, engine-only replay of all fixture games"
affects: [03-04, 03-05, 03-06, 03-07, 03-08, 05]

actuals:
  tokens: 10400
  tasks: 2
  commits: 2
plan_head_before: e141c91974bb5c0b838b43096214ee4189d7859a

tech-stack:
  added: []
  patterns:
    - "Pure reducer over plain-data state; the seed is made in the event handler and carried in the START action"
    - "Engine emits structured events, the view turns them into text (narrate), so src/game never holds a string a player reads"
    - "Index tables carry no text; the view merges text by space index into VIEW_SPACES"
    - "Engine-only replay through the same vi.mock shuffle seam the characterization test uses"

key-files:
  created:
    - src/game/board.js
    - src/game/engine.js
    - src/game/engine.test.js
    - src/game/engine.replay.test.js
  modified:
    - src/App.jsx
    - src/test-utils/hookHarness.js

key-decisions:
  - "Deck, state and reducer live together in engine.js (Claude's Discretion): the canonical deck is a few lines and the reducer a thin switch, so separate deck.js and reducer.js would add imports without separating concerns"
  - "NEXT has no turn-state guard, only the phase guard the plan lists; the Next Pilgrim button already exists only while ts is next, so legacy behavior is unchanged"
  - "narrate returns {msg, log} without color; App adds PC[player] on stillTrapped, freed, jump and move lines, as legacy did"
  - "Events accumulate for the whole game in state.events; msg is the msg of the latest event that has one, the log is every event's log line in order"

patterns-established:
  - "Comments in src/game must not contain the banned randomness substring: the noMathRandom scan reads comments too"
  - "A scripted engine test builds a state with START, then replaces deck, di, players and stuck in a copied object"

requirements-completed: [ENG-01, ENG-02]

coverage:
  - id: D1
    description: "The race rules run in pure modules that import neither React nor any text and load in plain Node; App plays through useReducer"
    requirement: ENG-01
    verification:
      - kind: other
        ref: "node --input-type=module one-liner printed 'engine loads in node' (seed 0 deals s:blue, d:blue, l:108)"
        status: pass
      - kind: other
        ref: "grep -cE 'from (react|../content|../App)' src/game/board.js src/game/engine.js printed 0 for both"
        status: pass
    human_judgment: false
  - id: D2
    description: "The race plays exactly as before: the unchanged characterization test and fixture still pass against the engine-backed App"
    requirement: ENG-01
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#replays every recorded game with the same structure"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx#matches the curated traces, text included"
        status: pass
      - kind: other
        ref: "git diff --quiet <first 03-03 commit>^ HEAD -- src/App.characterization.test.jsx src/__fixtures__/legacy-trace.json printed 'characterization untouched in 03-03'"
        status: pass
    human_judgment: false
  - id: D3
    description: "Engine-only replay reproduces every fixture game digest and every curated trace step"
    requirement: ENG-01
    verification:
      - kind: unit
        ref: "src/game/engine.replay.test.js#reproduces every game structure digest and step count"
        status: pass
      - kind: unit
        ref: "src/game/engine.replay.test.js#reproduces every curated trace step by step"
        status: pass
    human_judgment: false
  - id: D4
    description: "A seed fixes the whole game; codes 222222, 226K78 and 4F2A9K deal their frozen decks, second decks and rng states"
    requirement: ENG-02
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#frozen decks (D-05)"
        status: pass
      - kind: unit
        ref: "src/game/engine.test.js#purity and determinism (ENG-02)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Guards, purity under deep-freeze and the quirks random play cannot reach (nowhere, trapped plus character card, win before shortcut) are pinned"
    requirement: ENG-01
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#DRAW rules pinned from the code"
        status: pass
      - kind: unit
        ref: "src/game/engine.test.js#guards (an empty or finished game does nothing)"
        status: pass
    human_judgment: false

duration: 7min
completed: 2026-10-04
status: complete
---

# Phase 3 Plan 03: Pure Seeded Engine Summary

**The race rules now live in a pure, seeded reducer (board.js and engine.js) that App drives with useReducer; the unchanged 180-game characterization test still passes and three deck codes are frozen**

Base SHA before the plan: `e141c91974bb5c0b838b43096214ee4189d7859a`.

## Performance

- **Duration:** about 7 min
- **Started:** 2026-10-04T21:03:48Z
- **Completed:** 2026-10-04T21:11Z
- **Tasks:** 2
- **Files modified:** 6 (4 created, 2 modified)

## Accomplishments

- `src/game/board.js`: `COLORS`, `NAMED_IDX`, `DOT_IDX`, `SHORTCUT_IDX`, `LANDMARK_IDX`, `FINAL_IDX`, `buildSpaces`, `SPACES`, `findNext`; no text, shapes `{i, color, type, to?, trap?}`.
- `src/game/engine.js`: `canonicalDeck` (legacy order, location cards built from `NAMED_IDX`), `initialState`, `reducer` with `START` (strict numP and seed validation), `DRAW`, `NEXT` (reshuffle at `di >= deck.length - 2`, continuing the seeded stream) and `RESET`; events `deal`, `stillTrapped`, `freed`, `jump`, `move`, `win`, `shortcut`, `trap`, `land`, `reshuffle`, `turn`.
- `src/App.jsx`: `useReducer(reducer,undefined,initialState)`; `begin(n)` dispatches `START` with `freshSeed()`; rules deleted; text tables renamed `NAMED_TEXT`, `DOT_TEXT`, `SHORTCUT_TEXT`, `LANDMARK_TEXT`, `FINAL_TEXT` (values byte-identical) and merged with board structure into `VIEW_SPACES`; `narrate(e, names)` reproduces every legacy template; markup and styles untouched; the Phase 2 `setSafeToReload(phase==="setup")` line is byte-identical.
- `src/test-utils/hookHarness.js`: `useReducer` fake and a deps-aware `useMemo`.
- Tests: 56 in `engine.test.js`, 3 in `engine.replay.test.js`.

## Verification output

- Tracer verify after Task 1: characterization, smoke and `src/game` all green (60 passed, 1 skipped recorder); `engine loads in node`; `characterization untouched in 03-03`.
- Final `npm test`: 12 files, 197 passed, 1 skipped (the recorder), about 30 s.
- `npx vitest run src/game`: 5 files, 103 passed.
- Acceptance greps: `useReducer(reducer,undefined,initialState)` 1, `type:"START",numP:n,seed:freshSeed()` 1, `updates.setSafeToReload(phase==="setup")` 1, `NAMED_TEXT` 4, `VIEW_SPACES` 3, `function (findNext|buildSpaces|baseDeck)` 0, react/content/App imports in board.js and engine.js 0 and 0, `useReducer` in the harness 1.
- Engine-only replay: all 180 fixture games match digest and step count; all 7 curated traces match step by step.
- Frozen vectors held on first run (no vector was touched): rng after the deal 3591614129 (222222), 3591737585 (226K78), 3650751556 (4F2A9K).

## Task Commits

1. **Task 1: rules into a pure seeded engine (tracer)** - `24ec496` (refactor)
2. **Task 2: freeze vectors, scripted quirks, guards, purity, replay** - `9dd8b89` (test)

**Plan metadata:** committed after this summary (docs).

## Files Created/Modified

- `src/game/board.js` - textless board structure and `findNext`
- `src/game/engine.js` - canonical deck, initial state, pure reducer, events
- `src/App.jsx` - `useReducer` wiring, text tables, `VIEW_SPACES`, `narrate`
- `src/test-utils/hookHarness.js` - `useReducer` fake, deps-aware `useMemo`
- `src/game/engine.test.js`, `src/game/engine.replay.test.js` - engine pins

## Decisions Made

- Deck, state and reducer share `engine.js` (see key-decisions); later phases may split without changing behavior.
- `players` handed to the view is memoized on `g.players`, so SVGBoard's scroll effect keyed on the current pilgrim only fires when positions change, as in legacy.
- Quirk checks from 03-01: `nowhere` is now pinned by a scripted test (`DRAW rules pinned from the code`); `playAgainKeepsOldState` is pinned by the `RESET` test ("returns to setup and changes nothing else").

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Header comment in engine.js tripped the no-Math.random scan**
- **Found during:** Task 1 verification
- **Issue:** My first draft of the engine header comment named the banned substring; `src/game/noMathRandom.test.js` scans comments too and failed.
- **Fix:** Reworded the comment to "no unseeded randomness".
- **Files modified:** src/game/engine.js
- **Verification:** `npx vitest run src/game` green before the Task 1 commit.
- **Committed in:** 24ec496 (fixed before the commit, never committed in the failing form)

**Total deviations:** 1 auto-fixed (1 bug in my own draft).
**Impact on plan:** none on scope or behavior.

## TDD Gate Compliance

Task 2 is marked `tdd="true"` but, as in 03-02, it pins code that Task 1 already shipped (the tracer), so no RED commit with a failing target test can exist: the tests pass on first run against the verified research vectors, which were not altered. In place of RED evidence I ran mutation checks against `engine.js` (restored with `git checkout -- src/game/engine.js`, `git diff --quiet` passed):
- Reshuffle threshold `deck.length - 2` to `- 3`: replay tests failed (2) and the NEXT threshold test failed.
- Drop the `'nowhere'` branch of the direction: the `nowhere` scripted test failed.
- Drop `card.type === 'location' ||` from the trapped check: no failure. This is an equivalent mutant, not a test gap: a location card has no `color`, so `undefined !== need` is already true. The explicit check stays for readability.

The `test(03-03)` commit follows the `refactor(03-03)` commit rather than preceding a `feat`.

## Issues Encountered

None. Git reports a CRLF-to-LF warning on `src/App.jsx` (pre-existing `.gitattributes` `eol=lf` rule); harmless.

## Known Stubs

None. The text tables still live in `src/App.jsx`; plan 03-05 moves them into the copy module as planned.

## Threat Flags

None. T-03-06 (StrictMode double invocation) is mitigated by the deep-freeze and run-twice tests; T-03-07 (deal order drift) by the three frozen decks and rng-state vectors; T-03-08 (extraction drift) by the untouched characterization test plus the engine-only replay.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 03-04 can wire `?seed=` and the handoff: `begin(n)` still takes one argument and always calls `freshSeed()`; it needs an optional replay seed. `START` already accepts any valid integer seed.
- Plan 03-05 moves `NAMED_TEXT`, `DOT_TEXT`, `SHORTCUT_TEXT`, `LANDMARK_TEXT`, `FINAL_TEXT` and the `narrate` templates into the copy module; `narrate(e, names)` is the only place that turns an event into text, so the swap is local.
- Plan 03-06 repoints `CURRENT_NAMES` in the characterization test at the copy module's names and adds `INTENTIONAL_COPY_CHANGES` entries; the fixture is never re-recorded.
- ENG-01 also spans plans through 03-06, so it was not marked complete in REQUIREMENTS.md (`requirements.ready-ids` reported 0 of 2 ready because sibling plans still declare both IDs).

## Self-Check: PASSED

- Files present: src/game/board.js, src/game/engine.js, src/game/engine.test.js, src/game/engine.replay.test.js, src/test-utils/hookHarness.js, src/App.jsx.
- Commits present: 24ec496, 9dd8b89; `git rev-list --count e141c91..HEAD` = 2 before this summary.
- `git diff --quiet <first 03-03 commit>^ HEAD -- src/App.characterization.test.jsx src/__fixtures__/legacy-trace.json` exits 0.

---
*Phase: 03-honest-copy-on-a-tested-engine*
*Completed: 2026-10-04*
