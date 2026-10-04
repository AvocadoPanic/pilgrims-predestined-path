---
phase: 03-honest-copy-on-a-tested-engine
plan: 02
subsystem: engine
tags: [mulberry32, seeded-prng, deck-code, web-crypto, vitest, known-answer-tests]

requires:
  - phase: 03-honest-copy-on-a-tested-engine
    provides: "Characterization harness and the 180-game legacy fixture from plan 03-01"
provides:
  - "src/game/rng.js: frozen mulberry32 on explicit uint32 state, legacy Fisher-Yates with injected random source, seeded shuffle"
  - "src/game/seedCode.js: 6-character base-30 deck code, strict decode, Web Crypto fresh seeds with rejection sampling"
  - "Every deal and reshuffle in src/App.jsx comes from one seed; end screen shows 'Deck CODE'"
  - "Known-answer tests freezing the PRNG, the code format and a no-Math.random source scan"
affects: [03-03, 03-04, 03-05, 05]

actuals:
  tokens: 3200
  tasks: 2
  commits: 2
plan_head_before: d6563605065f18b27a08c5d4b75fd43d7565388a

tech-stack:
  added: []
  patterns:
    - "Explicit-state PRNG: functions take and return the uint32 state, so state lives in React state and survives reshuffles"
    - "Test seam by vi.mock of the shuffle: the production fisherYates loop runs on the harness LCG"
    - "Source-scan test that fails the build on a banned substring, with a minimum scanned-file count"

key-files:
  created:
    - src/game/rng.js
    - src/game/seedCode.js
    - src/game/rng.test.js
    - src/game/seedCode.test.js
    - src/game/noMathRandom.test.js
  modified:
    - src/App.jsx
    - src/App.characterization.test.jsx

key-decisions:
  - "Rules stay in App.jsx for now; this plan only changes where the deck order comes from (plan 03-03 moves the rules)"
  - "Fresh seed is created in begin(), which runs only from event handlers and the mount-time handoff, never in render or a state updater"
  - "The mocked shuffle in the characterization test returns the state it was given, so recorded games replay on the LCG stream card for card"

patterns-established:
  - "Frozen-contract header comment on rng.js: later randomness takes its own salted stream and never draws from the deck stream"
  - "INTENTIONAL_COPY_CHANGES entry 'deck-code-end' (screen) is the way new end-screen text is exempted without touching the fixture"

requirements-completed: [ENG-02, ENG-01]

coverage:
  - id: D1
    description: "Each game's deck and every reshuffle derive from one seed through mulberry32; the reshuffle continues the seeded stream"
    requirement: ENG-02
    verification:
      - kind: unit
        ref: "src/game/rng.test.js#shuffle draws exactly length - 1 floats and returns the state reached"
        status: pass
      - kind: unit
        ref: "src/game/rng.test.js#nextFloat has a known answer for seed 59137427"
        status: pass
    human_judgment: false
  - id: D2
    description: "The race plays exactly as before: the unchanged 180-game fixture replays card for card through the production shuffle loop"
    requirement: ENG-01
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#replays every recorded game with the same structure"
        status: pass
      - kind: other
        ref: "git diff --quiet HEAD -- src/__fixtures__/legacy-trace.json plus ancestry check printed 'fixture predates the refactor'"
        status: pass
    human_judgment: false
  - id: D3
    description: "Deck codes are 6 characters from the frozen alphabet; encode, decode and fresh-seed sampling are pinned by known answers"
    requirement: ENG-02
    verification:
      - kind: unit
        ref: "src/game/seedCode.test.js#encodeSeed encodes 123456 as 226K78"
        status: pass
      - kind: unit
        ref: "src/game/seedCode.test.js#freshSeed rejects values in the biased tail and keeps sampling"
        status: pass
    human_judgment: false
  - id: D4
    description: "No non-test source file uses Math.random, and the build fails if one does"
    requirement: ENG-02
    verification:
      - kind: unit
        ref: "src/game/noMathRandom.test.js#finds no Math.random in any non-test source file"
        status: pass
    human_judgment: false
  - id: D5
    description: "End screen shows the deck code as one small muted line styled like the setup build id, with no new buttons"
    requirement: ENG-02
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#renders the same screen text (with the deck-code-end exemption)"
        status: pass
    human_judgment: true
    rationale: "Final wording and placement of the 'Deck CODE' line is reviewed visually at the D-13 copy review."

duration: 10min
completed: 2026-10-04
status: complete
---

# Phase 3 Plan 02: Seeded Deck and Deck Code Summary

**Every deck and reshuffle now comes from one mulberry32 seed, the end screen shows a 6-character deck code, and the unchanged 180-game legacy fixture still replays card for card**

## Performance

- **Duration:** about 10 min
- **Started:** 2026-10-04T20:50:00Z (approximate; start time was not captured)
- **Completed:** 2026-10-04
- **Tasks:** 2
- **Files modified:** 7 (5 created, 2 modified)

## Accomplishments

- `src/game/rng.js` (frozen contract, D-05): `nextFloat`, `fisherYates`, `shuffle`; head comment states the separate-salted-stream rule for later randomness.
- `src/game/seedCode.js`: alphabet `23456789ABCDEFGHJKMNPQRSTVWXYZ`, `SEED_LEN = 6`, `SEED_COUNT = 729,000,000`, `encodeSeed`, strict `decodeSeed`, `freshSeed` (Web Crypto only, rejection sampling below 3,645,000,000).
- `src/App.jsx`: `buildDeck` became unshuffled `baseDeck`; `begin` creates the seed and deals; `next` reshuffles by continuing the seeded stream (same threshold, last two cards still discarded); end screen has one `"Deck "+encodeSeed(seed)` line in the build-id style.
- Characterization test: Math.random spy removed, `vi.mock('./game/rng.js')` feeds the harness LCG into the production `fisherYates`; one `deck-code-end` entry added to `INTENTIONAL_COPY_CHANGES`. Fixture untouched.
- Frozen by tests: 44 new tests in `src/game` (known answers, reference-closure equivalence over 5 seeds x 1000 outputs, 77-draw shuffle, code round trips, null rejections, fresh-seed sampling).

## Verification output

- KAT one-liner: `kat ok` (encodeSeed(123456) = 226K78, decodeSeed('4F2A9K') = 59137427, nextFloat(59137427) = [0.7843095315620303, 1890703240]).
- Mutation check: appending `export const leak = () => Math.random();` to rng.js made `noMathRandom.test.js` fail; file restored (`git diff --quiet` passed). Output: `random leak caught`.
- Exemption check (not committed): removing the `deck-code-end` entry fails "renders the same screen text", so the entry is needed and exercised.
- Fixture ancestry command printed `fixture predates the refactor`.
- Characterization run: file plus smoke test, 16 passed and 1 skipped (recorder), about 13.6 s. Full `npm test`: 10 files, 138 passed, 1 skipped, about 13.4 s.
- `grep -c buildDeck src/App.jsx` = 0; the build-id style object appears twice.

## Task Commits

1. **Task 1: seed to deck to end screen (tracer)** - `e6538f4` (feat)
2. **Task 2: freeze PRNG, code format and no-Math.random rule** - `78d2934` (test)

**Plan metadata:** committed after this summary (docs).

## Files Created/Modified

- `src/game/rng.js` - mulberry32, legacy loop with injected source, seeded shuffle
- `src/game/seedCode.js` - deck code alphabet, encode, decode, fresh seeds
- `src/App.jsx` - seeded deal and reshuffle, end-screen deck line
- `src/App.characterization.test.jsx` - shuffle seam and `deck-code-end` exemption
- `src/game/rng.test.js`, `src/game/seedCode.test.js`, `src/game/noMathRandom.test.js` - frozen contracts

## Decisions Made

- Followed the plan as specified; rules remain in App.jsx until plan 03-03.
- `rng` and `seed` are separate React state slots added after `winner`; the characterization checks read recorded structure and text only, so the extra slots did not affect them.

## Deviations from Plan

None - plan executed exactly as written.

One note on TDD form: Task 2 is marked `tdd="true"` but, as the plan itself states, it freezes code written in Task 1, so there is no RED commit. The tests passed on first run against the verified research vectors, which were not altered. This is the plan's intended flow, not a gate violation.

## TDD Gate Compliance

Task 2 has a single `test(03-02)` commit and no `feat` commit of its own because the implementation shipped in the Task 1 `feat(03-02)` commit (tracer). No RED-before-GREEN evidence exists for these tests by design; the known-answer vectors came from research and planning-time Node runs, and a mutation check proves the Math.random scan can fail.

## Issues Encountered

None. Git reports a CRLF-to-LF warning on `src/App.jsx` (autocrlf with a `.gitattributes` `eol=lf` rule); this is pre-existing and harmless.

## Known Stubs

None.

## Threat Flags

None. The deck code reveals only card order (T-04 accepted); fresh seeds use Web Crypto and are not secrets.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 03-03 can move the rules into the engine and call `shuffle(baseDeck(), state)`; it must keep the `vi.mock('./game/rng.js')` seam working or replace it with a seeded fixture, and add deck freeze vectors (first 10 cards for 3 codes) once a deck module exists.
- Plan 03-04 can wire `?seed=` and the handoff using `decodeSeed` and `freshSeed`; `begin` currently always calls `freshSeed()` and will need an optional replay seed.

## Self-Check: PASSED

- Files present: src/game/rng.js, src/game/seedCode.js, src/game/rng.test.js, src/game/seedCode.test.js, src/game/noMathRandom.test.js, src/App.jsx, src/App.characterization.test.jsx.
- Commits present: e6538f4, 78d2934; `git rev-list --count d656360..HEAD` = 2 before this summary.
- `git diff --quiet HEAD -- src/__fixtures__/legacy-trace.json` exits 0.

---
*Phase: 03-honest-copy-on-a-tested-engine*
*Completed: 2026-10-04*
