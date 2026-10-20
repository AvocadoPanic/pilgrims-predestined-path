---
phase: 05-a-question-every-third-draw
plan: 03
subsystem: game-engine
tags: [vitest, simulation, seeded-rng, density-gate]

requires:
  - phase: 05-a-question-every-third-draw
    provides: QUESTION_IDX (22 spaces), the pool branch with wayside and rest events, START pool payload (plan 05-01); POOL_SIZE_GATE = 40 from the approved line-up (plan 05-02)
provides:
  - scripts/simulate.mjs with heat, place and tables modes over the real reducer
  - src/test-utils/poolGate.js, the one place POOL_SIZE_GATE lives
  - src/game/density.test.js, the seeded rate gate, the exhaustion gate and the placement constraints
affects: [05-08, 05-27]

requirements-completed: [QST-01, QST-04]

actuals:
  tokens: 4345
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Seeded whole-game simulation on the real reducer (seeds g*7919+13), shared by a script and a test with the same DRAW, CONTINUE, NEXT loop"
    - "Placement checks written as pure offender-list functions with negative controls, so a check that cannot fail is caught"

key-files:
  created:
    - scripts/simulate.mjs
    - src/test-utils/poolGate.js
    - src/game/density.test.js
  modified: []

key-decisions:
  - "The gated rate counts every card opened, including repeat visits to fixed spaces (RESEARCH A1, line-up Q2); the first-visit rate is logged beside it in every run"
  - "NEAR_SPECIAL_OK ships empty: the 22-space set is at least 2 from every special, so no exception was needed and board.js is unchanged"

patterns-established:
  - "The exhaustion gate uses POOL_SIZE_GATE, not POOL.length, because src/game tests may not import content; plan 05-27 adds the POOL.length >= gate content test"

coverage:
  - id: D1
    description: "Cards opened per draw stays in 0.30 to 0.36 for 2, 3 and 4 pilgrims on 300 seeded games each, Quiz mode off, pool at the gate size"
    requirement: QST-01
    verification:
      - kind: unit
        ref: "src/game/density.test.js#holds cards opened per draw between 0.30 and 0.36 for 2, 3 and 4 pilgrims, quiz off (QST-01)"
        status: pass
      - kind: command
        ref: "node scripts/simulate.mjs tables"
        status: pass
    human_judgment: false
  - id: D2
    description: "Fewer than 1% of 4000 seeded 4-pilgrim games reach a rest stop at the gate size; a 12-card pool fails the gate"
    requirement: QST-04
    verification:
      - kind: unit
        ref: "src/game/density.test.js#lets fewer than 1% of 4000 four-pilgrim games reach a rest stop at the gate size (QST-04)"
        status: pass
      - kind: command
        ref: "POOL_SIZE_GATE mutated to 12, npx vitest run src/game/density.test.js: mutation caught"
        status: pass
    human_judgment: false
  - id: D3
    description: "Hard exclusions and the distance-2 preference for the question spaces, with a reviewed NEAR_SPECIAL_OK that ships empty and negative controls for every check"
    requirement: QST-01
    verification:
      - kind: unit
        ref: "src/game/density.test.js#keeps every question space inside the hard exclusions, with no exception (CONTEXT)"
        status: pass
      - kind: unit
        ref: "src/game/density.test.js#puts every question space at least 2 from the 18 specials unless NEAR_SPECIAL_OK records why not"
        status: pass
      - kind: unit
        ref: "src/game/density.test.js#catches a placement that breaks a rule (negative controls for the checks above)"
        status: pass
    human_judgment: false
  - id: D4
    description: "scripts/simulate.mjs re-measures the shipped placement and regenerates a busiest-per-slice set using only Node built-ins and repo modules"
    requirement: QST-01
    verification:
      - kind: command
        ref: "node scripts/simulate.mjs place --k 22 prints the shipped 22-space set exactly"
        status: pass
    human_judgment: false

duration: 7min
completed: 2026-10-20
status: complete
commits: 2
plan_head_before: fba174416f4ec8fdf2c8e8f09153f66534f35f45
plan_head_after: 21d31b9c4539c1722611497f1d8877ce1ffb5841
---

# Phase 5 Plan 03: Density and exhaustion gates Summary

**A committed simulation script and a seeded density test put the one-in-three question rate (0.324 / 0.327 / 0.329 for 2, 3 and 4 pilgrims) and the pool-exhaustion bound (0 of 4000 four-pilgrim games reach a rest stop at a 40-card pool) inside `npm test`, with the shipped 22-space placement unchanged.**

## Performance

- **Duration:** 7 min
- **Started:** about 2026-10-20T22:58:00Z (not recorded at start; estimated from the first test run)
- **Completed:** 2026-10-20T23:05:00Z
- **Tasks:** 2
- **Files modified:** 3 (3 created, 0 modified)

## Accomplishments

- `scripts/simulate.mjs` plays whole games on the real reducer with seeds `g*7919+13` and three modes: `heat` (landing frequency per space per draw), `place --k K` (busiest-per-slice candidate set) and `tables` (rates for the shipped `QUESTION_IDX`, the 4-pilgrim exhaustion tail, a last-line JSON object, exit code 1 when a gate fails). Its import lines name only `../src/game/*` and `../src/test-utils/poolGate.js`.
- `place --k 22` reproduces the shipped set exactly, so research's placement is now regenerated by code.
- `src/game/density.test.js` gates the rate band, the exhaustion bound and the placement rules, and logs the first-visit rate beside the gated rate on every run.
- Setting `POOL_SIZE_GATE` to 12 fails both seeded gates (4-pilgrim rate 0.298, rest fraction 0.45), so a small pool cannot ship.

## Task Commits

1. **Task 1: placement and exhaustion simulation on the real reducer (tracer)** - `19ec933` (feat)
2. **Task 2: gate the question rate, the pool exhaustion tail and the placement** - `21d31b9` (test)

**Plan metadata:** recorded in the docs commit that follows this file.

## Tracer feedback gate

Task 1 is `type="tracer"` with an automated-only `<verify>` and `human_verify_mode` of `end-of-phase`, so the gate re-ran the tracer verify before Task 2: `node scripts/simulate.mjs tables` exited 0 with `"ok":true`. Logged: tracer verified end-to-end, expanding.

## Measured outputs

`node scripts/simulate.mjs tables` (exit 0, about 1.4 s):

```
tables: shipped QUESTION_IDX (22 spaces), pool 40, Quiz mode off
rate per draw over 300 games per pilgrim count (seeds g*7919+13)
  2 pilgrims: 13722 draws; all cards opened 0.324; first visits plus pool cards 0.315
  3 pilgrims: 17150 draws; all cards opened 0.327; first visits plus pool cards 0.312
  4 pilgrims: 19193 draws; all cards opened 0.329; first visits plus pool cards 0.310
4-pilgrim exhaustion tail over 4000 games: P(pool landings > n)
  n = 24: 2.025%
  n = 26: 0.925%
  n = 28: 0.600%
  n = 30: 0.200%
  n = 32: 0.125%
  n = 35: 0.025%
  n = 40: 0.000%
  most pool landings in one game: 38
  games with a rest stop at pool 40: 0 of 4000 (0.000%; limit 1.000%)
{"ok":true,"gate":40,"rates":{"2":0.3239,"3":0.3266,"4":0.3293},"firstVisit":{"2":0.3153,"3":0.3124,"4":0.3105},"restGames4p":0,"tailGames":4000,"tail":{"24":0.02025,"26":0.00925,"28":0.006,"30":0.002,"32":0.00125,"35":0.00025,"40":0}}
```

These agree with 05-RESEARCH.md (0.323 / 0.328 / 0.330 per draw; 4-pilgrim tail 1.895% above 24, 0.900% above 26, 0.200% above 30, 0 above 40). The tail differs a little at n = 28 (0.600% here against 0.470% in 20,000 games) because 4000 games sample the tail more coarsely.

`node scripts/simulate.mjs place --k 22` (exit 0, 2000 games per pilgrim count):

```
place: 73 candidates (normal, not 0, 60, 97 or 126 up, at least 2 from each of 18 specials)
place --k 22: 2000 games per pilgrim count
[5, 11, 14, 20, 26, 30, 37, 44, 46, 52, 61, 63, 72, 77, 83, 87, 96, 101, 105, 110, 114, 120]
count 22
  2 pilgrims: rate per draw 0.323 (fixed 0.146 + placed 0.178); first visits and pool only 0.313
  3 pilgrims: rate per draw 0.329 (fixed 0.147 + placed 0.182); first visits and pool only 0.314
  4 pilgrims: rate per draw 0.329 (fixed 0.144 + placed 0.185); first visits and pool only 0.309
```

The output set is identical to the shipped `QUESTION_IDX`, which is the cross-check against research's set.

Placement check (third verify command of Task 1), exit 0:

```
placement ok
```

Together with the tables line, this shows the band is reachable under the hard exclusions and the distance preference with no exception, before the gate was written.

Density test log lines (`npx vitest run src/game/density.test.js --reporter=verbose`):

```
QST-01 2 pilgrims: 0.324 cards opened per draw (gated, every card including repeat visits); first visits plus pool cards 0.315; 13722 draws in 300 games, pool 40
QST-01 3 pilgrims: 0.327 cards opened per draw (gated, every card including repeat visits); first visits plus pool cards 0.312; 17150 draws in 300 games, pool 40
QST-01 4 pilgrims: 0.329 cards opened per draw (gated, every card including repeat visits); first visits plus pool cards 0.310; 19193 draws in 300 games, pool 40
QST-04 4 pilgrims, pool 40: 0 of 4000 games reached a rest stop (0.000%; target under 0.5%, limit 1%); most pool landings in one game 38
```

## Mutation check

`POOL_SIZE_GATE = 40` rewritten to `12` in `src/test-utils/poolGate.js`, then `npx vitest run src/game/density.test.js`:

```
mutation caught
 x holds cards opened per draw ... (QST-01): AssertionError: 4 pilgrims: expected 0.2979211170739332 to be greater than or equal to 0.3
 x lets fewer than 1% of 4000 four-pilgrim games reach a rest stop ... (QST-04): AssertionError: expected 0.45 to be less than 0.01
```

The file was restored and `git diff --quiet -- src/test-utils/poolGate.js` succeeded afterwards.

## Did QUESTION_IDX change?

No. The shipped 22-space placement passed the rate gate and the exhaustion gate, so `src/game/board.js` is unchanged and the characterization and replay suites did not need a re-run for a board change. `NEAR_SPECIAL_OK` ships empty (`const NEAR_SPECIAL_OK = {}`); no space sits nearer than 2 to a special, so no exception was recorded.

## Verification

- `npx vitest run src/game/density.test.js src/game/engine.test.js src/content/copy.test.js`: 3 files, 245 tests passed.
- `npm test`: 21 files, 802 passed, 1 skipped (the skip is the baseline skip carried from earlier phases).
- `src/__fixtures__/legacy-trace.json` untouched.

## Decisions Made

- The gated rate counts every card opened, repeat visits included, as the approved line-up's Q2 answer says; the first-visit reading (0.315 / 0.312 / 0.310) is printed beside it in every test run and every `tables` run, so the choice stays visible. All three first-visit rates also sit inside the band.
- The test reuses the script's method with its own small play loop instead of importing from `scripts/`, so the test does not depend on a script file and keeps the engine.replay loop shape.
- The placement rules are pure offender-list functions, each with negative controls in the last test, so a check that always passes would be caught.

## Deviations from Plan

### TDD note (not a rule deviation)

Task 2 is `tdd="true"`, but it gates behavior that plan 05-01 already shipped. The tests therefore pass on first run (an expected green, not a wrong test). The evidence that they can fail is the mutation check above (both seeded gates fail with a 12-card pool) and the negative-control test for the placement checks. No `feat` commit follows the `test` commit because no implementation changed; the plan names this commit as `test(05-03)`.

Otherwise: None - plan executed exactly as written.

**Total deviations:** 0 auto-fixed. **Impact:** none.

## Issues Encountered

None.

## Known Stubs

None. No placeholder values or empty data sources in the files created.

## Threat Flags

None. No network endpoint, auth path, file access or schema change at a trust boundary was added. T-05-04 is mitigated (seeds fixed by formula, game counts and thresholds fixed in the test, gate size in one module, mutation proves a small pool fails, hard exclusions take no exception, `NEAR_SPECIAL_OK` is empty and rejects stale entries). T-05-SC: no package installed, `package.json` and `package-lock.json` unchanged.

## Next Phase Readiness

Plan 05-08 adds the quiz-on rate and bonus properties to `src/game/density.test.js` and can reuse `playGame`. Plan 05-27 adds the content test that `POOL.length` is at least `POOL_SIZE_GATE`, which together with this plan gives the shipped exhaustion bound. No blockers.

## Self-Check: PASSED

- FOUND: scripts/simulate.mjs, src/test-utils/poolGate.js, src/game/density.test.js
- FOUND: commits 19ec933, 21d31b9
