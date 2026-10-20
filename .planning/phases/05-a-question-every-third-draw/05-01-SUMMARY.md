---
phase: 05-a-question-every-third-draw
plan: 01
subsystem: game-engine
tags: [react, vitest, seeded-rng, svg, characterization]

requires:
  - phase: 03-game-engine
    provides: seeded reducer, frozen deck stream, recorded legacy race and the INTENTIONAL_COPY_CHANGES harness
  - phase: 04-fixed-space-questions
    provides: the question card shell and its missing-record branch (name and Continue)
provides:
  - QUESTION_IDX and the orthogonal question flag on 22 normal spaces
  - saltedState and saltedShuffle, seeded streams that never touch the deck stream
  - engine pool state (state.pool, state.qn), the pool branch in draw, wayside and rest events
  - question record shape { qn, at, kind, pid, again, to }
  - QuestionMarker (gold ? in the space's own circle) and the WAYSIDE copy block
  - harness exemption kinds trace-pair and trace-added-log
affects: [05-02, 05-03, 05-04, 05-05, 05-06, 05-07, 05-08, 05-09]

actuals:
  tokens: 7232
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Overlay flag on a board space (question: true) beside color and type, never a new type"
    - "Salted RNG stream: murmur3 finalizer over seed ^ salt, own nextFloat chain, never the deck stream"
    - "Harness exemptions that can only add text: trace-pair needs both sides to match, trace-added-log drops added current lines and flags a legacy line that matches"

key-files:
  created:
    - src/QuestionMarker.jsx
    - src/QuestionMarker.test.jsx
  modified:
    - src/game/board.js
    - src/game/rng.js
    - src/game/engine.js
    - src/content/questions.js
    - src/content/copy.js
    - src/content/copy.test.js
    - src/App.jsx
    - src/test-utils/trace.js
    - src/App.characterization.test.jsx
    - src/game/engine.test.js
    - src/game/rng.test.js
    - src/App.flow.test.jsx

key-decisions:
  - "The pool stays empty in the running app (POOL = []), so every question space is a rest stop until plan 05-06 writes the first card (D-02)"
  - "A pool landing opens the existing card shell through its missing-record branch until plan 05-05 adds the pool header"
  - "The card mount is keyed by the question counter qn, so an event appended while a card is open cannot remount it"

patterns-established:
  - "New pool behavior is reached in engine tests by giving START a pool size; the app passes pool: { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) }"
  - "Exemption ids for the wayside and rest text: wayside-msg, rest-msg, wayside-log, rest-log, wayside-log-screen, rest-log-screen, setup-wayside-rule"

requirements-completed: [QST-01, QST-03]

coverage:
  - id: D1
    description: "22 question spaces carry the question flag, keep their color and the type normal, and draw a gold ? in their own circle with the accessible name 'Space {n}, {color}, question space'"
    requirement: QST-01
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#every flagged space keeps its color and the type normal, and no other space carries the key"
        status: pass
      - kind: unit
        ref: "src/QuestionMarker.test.jsx"
        status: pass
      - kind: integration
        ref: "src/App.flow.test.jsx#the board draws one marker per question space, each named from the copy module"
        status: pass
    human_judgment: false
  - id: D2
    description: "Seeded pool order (index 0 first, core next, rest after), no repeats, rest stop when the pool is used up, no reshuffle"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#the question pool (QST-03, D-04, D-07)"
        status: pass
      - kind: unit
        ref: "src/game/rng.test.js#salted streams (D-09)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The deck stream is untouched: frozen seeds, the 180 recorded legacy games and the curated traces replay card for card, with text differences only through the named exemptions"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#FROZEN_DECKS seed $seed: a 40-card pool changes no card, position or rng"
        status: pass
      - kind: integration
        ref: "src/App.characterization.test.jsx"
        status: pass
    human_judgment: false
  - id: D4
    description: "The wording of the wayside landing message, the rest message and the rules line (a default that the user settles at the tracer sign-off in plan 05-09)"
    verification: []
    human_judgment: true
    rationale: "Tone and wording are a judgment call; no test can decide whether the lines are funny and kind"

duration: 13min
completed: 2026-10-20
status: complete
commits: 2
plan_head_before: 007e46ee72d5139fc164dfb2de7562c876a30e41
plan_head_after: e86b812b553c8936fa0498b358df4bae27ed23de
---

# Phase 5 Plan 01: Question spaces, seeded pool deal and rest stop Summary

**22 flagged question spaces drawn as a gold "?" in their own colored circle, a seeded pool order on its own salted stream that never touches the deck, and a rest stop when the pool is empty, all replayed card for card against the recorded legacy race.**

## Performance

- **Duration:** 13 min
- **Started:** 2026-10-20T22:04:51Z
- **Completed:** 2026-10-20T22:17:35Z
- **Tasks:** 2
- **Files modified:** 14 (2 created, 12 modified)

## Accomplishments

- Board: `QUESTION_IDX` (22 spaces) flags normal spaces with `question: true`; color, type, `findNext` and the legacy-oracle board test are unchanged.
- RNG: `saltedState` (murmur3 finalizer over `seed ^ salt`) and `saltedShuffle` were appended to `src/game/rng.js` with 0 deleted lines (`git show --numstat` reports `27 0`). The streams call the module's own `nextFloat` and `fisherYates`, never the exported `shuffle`.
- Engine: `SALT_POOL = 0x504f4f4c`, `state.pool { order, next }`, `state.qn`, a START `pool: { size, core }` payload, and the pool branch in `draw`. A landing with pool left emits `wayside`, sets `ts: 'question'` and opens a record with `kind: 'pool'` and the dealt `pid`; with the pool used up it emits `rest`, sets `ts: 'next'` and opens no card. Fixed cards gain `qn`, `kind: 'fixed'`, `pid: null`.
- View: `QuestionMarker` replaces the circle pair on flagged spaces (shadow radius 10, space circle radius 9, gold "?" with a dark halo, `role="img"` with the accessible name). The How to Play box gains the `WAYSIDE.rulesLine` sentence, START carries the pool payload, and the card mount is keyed by `"q"+g.question.qn`.
- Harness: two new exemption kinds, `trace-pair` and `trace-added-log`, with seven named ids (wayside-msg, rest-msg, wayside-log, rest-log, wayside-log-screen, rest-log-screen, setup-wayside-rule). The fixture `src/__fixtures__/legacy-trace.json` is untouched.
- Tests: 42 new tests; full suite 664 passed, 1 skipped (baseline before the plan: 622 passed, 1 skipped). The build passes.

## Task Commits

1. **Task 1: gold ? space on the board, seeded pool deal and rest stop (tracer)** - `077aecd` (feat)
2. **Task 2: pin the pool rules, the salted streams and the marker** - `e86b812` (test)

**Plan metadata:** recorded in the docs commit that follows this file.

## Files Created/Modified

- `src/game/board.js` - `QUESTION_IDX` and the orthogonal `question` flag
- `src/game/rng.js` - `saltedState`, `saltedShuffle` (append only)
- `src/game/engine.js` - `SALT_POOL`, `poolOrder`, pool and `qn` state, wayside and rest branch, record shape
- `src/content/questions.js` - `POOL = []`, `POOL_CORE = 4`
- `src/content/copy.js` - `WAYSIDE` block and the `wayside` and `rest` narrate cases
- `src/QuestionMarker.jsx` - the gold "?" marker group
- `src/App.jsx` - marker on flagged spaces, rules line, START pool payload, card key by `qn`
- `src/test-utils/trace.js` - `trace-pair` and `trace-added-log` handling
- `src/App.characterization.test.jsx` - the seven exemption entries and the `fromCopy` helper
- `src/game/engine.test.js`, `src/game/rng.test.js`, `src/QuestionMarker.test.jsx`, `src/content/copy.test.js`, `src/App.flow.test.jsx` - the pins

## Mutation check

`landed.question === true` replaced by `false` in `src/game/engine.js`, then `npx vitest run src/game/engine.test.js`:

```
mutation caught (vitest rc=1)
 Tests  9 failed | 83 passed (92)
```

The file was restored and `git diff --quiet -- src/game/engine.js` succeeded afterwards.

## Decisions Made

- The pool is empty in the running app, so in play every question space is a rest stop; the first pool card waits for the approved line-up sheet (D-02, plan 05-06).
- Until plan 05-05 adds the pool card header, a pool record opens the card shell's existing missing-record branch (name and Continue), which only engine tests reach.
- The marker is drawn in place of the circle pair with two `!sp.question&&` conditionals rather than a fragment, so every other space is drawn exactly as before.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Existing engine tests asserted the old question record shape and a landing that is now a question space**
- **Found during:** Task 1 (tracer verify)
- **Issue:** Three assertions used `toEqual({ at, again, to })` on `state.question`, which now also carries `qn`, `kind` and `pid`. One test (`a freeing double still moves to the second next space of its color`) lands on space 46 from 35, which is a flagged question space, so its event list became `['freed', 'land', 'rest']`.
- **Fix:** Changed the three `toEqual` calls to `toMatchObject` with the same fields, and the event expectation to `['freed', 'land', 'rest']` with a comment naming QST-01. The plan said to change only the key whitelist line in this file during Task 1; these edits were required for the Task 1 verify (`src/game`) to pass.
- **Files modified:** `src/game/engine.test.js`
- **Verification:** `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx` passed (481 passed, 1 skipped).
- **Commit:** `077aecd`

**Total deviations:** 1 auto-fixed (1 Rule 1). **Impact:** none on behavior; the assertions now describe the extended record and the new landing.

## Issues Encountered

None that remain. A first attempt to write a multi-line Node edit script through a shell heredoc failed to parse; nothing was applied by it, and the script was rewritten with the Write tool.

## Known Stubs

- `src/content/questions.js` `POOL = []`: intentionally empty until plan 05-06 writes the first pool card (D-02 allows no pool card before the line-up sheet from plan 05-02 is approved). In the running app every question space is a rest stop until then. The plan's goal (board marker, seeded deal, rest stop through the real reducer) is met; plan 05-06 resolves the stub.

## Threat Flags

None. No network endpoint, auth path, file access or schema change at a trust boundary was added. T-05-01 is mitigated (fixture untouched, both new exemption kinds can only add text). T-05-02 is mitigated (the rest branch returns `ts: 'next'`, the pool branch opens a record the shell renders, both pinned and the branch mutation is caught). T-05-SC: no package installed, `package.json` and `package-lock.json` unchanged.

## Next Phase Readiness

Plan 05-02 (line-up sheet) is independent of these files. Plans 05-03 to 05-06 build on `QUESTION_IDX`, the pool state and the record shape. No blockers.

## Self-Check: PASSED

- Files found: `src/QuestionMarker.jsx`, `src/QuestionMarker.test.jsx`, `src/game/board.js`, `src/game/rng.js`, `src/game/engine.js`, `src/content/questions.js`, `src/content/copy.js`, `src/test-utils/trace.js`
- Commits found on HEAD: `077aecd`, `e86b812`
- Acceptance criteria re-run: flags ok, fixture untouched, build passes, `landed.question === true` appears once, `engine.js` imports only `./rng.js` and `./board.js`, `questions.js` has no import, `rng.js` 0 deleted lines, mutation caught.
