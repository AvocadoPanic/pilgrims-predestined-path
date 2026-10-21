---
phase: 05-a-question-every-third-draw
plan: 08
subsystem: quiz-mode
status: complete
tags: [react, vitest, reducer, quiz, bonus, seeded-simulation]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the density harness and the 0.30 to 0.36 gate (plan 05-03)
  - phase: 05-a-question-every-third-draw
    provides: the quiz record, ANSWER, the pick and reveal views and the Quiz mode switch (plan 05-05)
  - phase: 05-a-question-every-third-draw
    provides: quiz flag carried through start-after-update (plan 05-07)
provides:
  - bonusWalk and QUIZ_BONUS_STEPS in board.js (up to 2 plain spaces, never past 132)
  - question record field bonus (preview computed when the card opens) and the bonus event applied by CONTINUE after any shortcut hop
  - QUIZ_UI bonus notes, bonus turn message and journal line, and narrate case bonus
  - card footer note chosen from the record's preview, with data-bonus on the card and the dialog
  - journal type bonus drawn in the pilgrim's color
affects: [05-09, 05-13, 05-27]

plan_head_before: 886733d0e373c00fcc44247200c5e4e54d8cc4e4
plan_head_after: d992dac5497b906fbc0d4e2ac7aaa4af554c3ac6
commits: 2

actuals:
  tokens: 9100
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "A move that the view announces is computed once by the reducer when the card opens and recomputed by the same pure function when it is applied; a seeded property test proves the two agree"
    - "continueQuestion has one exit: hop, then bonus, then a single returned state"

key-files:
  created: []
  modified:
    - src/game/board.js
    - src/game/engine.js
    - src/content/copy.js
    - src/content/copy.test.js
    - src/QuestionCard.jsx
    - src/App.jsx
    - src/App.flow.test.jsx
    - src/game/engine.test.js
    - src/game/density.test.js
    - src/QuestionCard.test.jsx

key-decisions:
  - "The preview is stored as bonus on the record: null off quiz or on a repeat landing, { trapped: true, hop: null, steps: 0, to: at } on a trap, else { trapped: false, hop, steps, to } walked from the shortcut destination when there is one"
  - "CONTINUE recomputes the walk from the pilgrim's current position instead of reading the stored to, so the bonus stays correct if the position ever differs from the record; the property test proves they agree in every seeded game"
  - "A correct answer with no room on a shortcut card shows the Phase 4 shortcut note and then the too-short note (two paragraphs); a record with no bonus at all falls back to the Phase 4 shortcut note"
  - "data-bonus reads 'none' on a correct reveal whose record carries no bonus, so the hook is present whenever the result is correct"

patterns-established:
  - "Copy functions added to an existing copy object need FUNCTION_SAMPLES entries and the object's exact-shape test split into labels plus function checks"

requirements-completed: [QUIZ-04, QST-01]

coverage:
  - id: D1
    description: "bonusWalk counts up to 2 plain spaces (normal, no question marker), skips traps, shortcuts, named, landmark and question spaces, and never passes 132"
    requirement: QUIZ-04
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#the quiz bonus (QUIZ-04, D-13 to D-16) bonusWalk tests (4, 33, 97, 130, 131, 132 and every space from 0 to 133)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A correct answer moves the pilgrim on CONTINUE (hop first on 48 and 85), once; wrong, Pass, no answer, trapped and repeat landings move no one"
    requirement: QUIZ-04
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#the quiz bonus (QUIZ-04, D-13 to D-16)"
        status: pass
      - kind: mutation
        ref: "q.result === 'correct' replaced by q.result !== 'pass' in engine.js; 5 engine tests fail, engine.js restored"
        status: pass
    human_judgment: false
  - id: D3
    description: "The preview in the record equals the applied move across 300 seeded always-right games per pilgrim count (2, 3, 4), with no win, no card space and 1 or 2 steps only"
    requirement: QUIZ-04
    verification:
      - kind: unit
        ref: "src/game/density.test.js#applies each bonus exactly as the card previewed it over 300 seeded games per pilgrim count"
        status: pass
    human_judgment: false
  - id: D4
    description: "With Quiz mode on and every answer right, cards opened per draw stays in 0.30 to 0.36 for 2, 3 and 4 pilgrims"
    requirement: QST-01
    verification:
      - kind: unit
        ref: "src/game/density.test.js#holds cards opened per draw between 0.30 and 0.36 with Quiz mode on and every answer right"
        status: pass
    human_judgment: false
  - id: D5
    description: "The footer note names the move before Continue (2 steps, 1 step, no room, shortcut then walk, trapped), wraps, and is absent for wrong, Pass, the pick view and cards without a quiz; the journal line and chip show the result after Continue"
    requirement: QUIZ-04
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the bonus note in the footer (QUIZ-04, D-13 to D-16)"
        status: pass
      - kind: integration
        ref: "src/App.flow.test.jsx#a right answer on a card with room shows the move, and Continue moves the pilgrim and writes the journal line (QUIZ-04)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The bonus is worded only as steps on the road: no merit, grace or status words in any bonus line, no em-dash or curly quote"
    requirement: QUIZ-04
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#the bonus wording (QUIZ-04, D-13 to D-16)"
        status: pass
    human_judgment: true
    rationale: "The test scans for a word list; whether the bonus lines read as a game reward and not as a sign of favor is a judgment the sign-off of plan 05-09 covers"
---

# Phase 5 Plan 08: Quiz Bonus Summary

**A right answer in Quiz mode moves the pilgrim up to 2 plain spaces on Continue, after any shortcut hop, with the move shown in the card footer first and a pilgrim-colored journal line after.**

## Performance

- **Duration:** about 23 min
- **Started:** 2026-10-21T00:05:00Z (approximate; the start time was not captured to the second)
- **Completed:** 2026-10-21T00:29:00Z
- **Tasks:** 2
- **Files modified:** 10

## Accomplishments

- `bonusWalk(from, steps = 2)` in `src/game/board.js` counts only `type === 'normal'` spaces with no question marker, stops after `steps` counted spaces and never goes past 132, so a bonus cannot win the game or open a card.
- The question record now carries `bonus` (computed by the reducer when the card opens). `continueQuestion` has a single exit: shortcut hop first, then, for a quiz card with `result === 'correct'`, no trap and a first landing, a walk from the pilgrim's current position that appends `{ type: 'bonus', player, from, to, steps }`.
- `QUIZ_UI` gained `bonusNote`, `noRoom`, `shortcutBonus`, `trappedCorrect`, `bonusMsg` and `bonusLog`; `narrate` handles `bonus`; App's `COLORED` list includes `bonus`.
- `QuestionView` takes a `bonus` prop and picks one of the notes in the footer (Label 14, muted, 8px above Continue, wrapping); the card and the dialog carry `data-bonus` as `2`, `1` or `none` once the result is correct. The view computes nothing.
- Tests pin the walk, the cap, the shortcut order, the trapped rule, the preview contract and the quiz-on rate.

## Measured results

Quiz-on rate with the always-right driver (300 games per pilgrim count, gated pool of 40, band 0.30 to 0.36):

| Pilgrims | Cards opened per draw | Draws | Cards opened |
|----------|-----------------------|-------|--------------|
| 2 | 0.326 | 11783 | 3839 |
| 3 | 0.336 | 14967 | 5031 |
| 4 | 0.337 | 16927 | 5700 |

Quiz-off rates from plan 05-03 are unchanged (0.324, 0.327, 0.329). The bonus shortens games (2-pilgrim draws fell from 13722 to 11783) and nudges the rate up slightly, still inside the band.

Property test (every CONTINUE checked against the record the card opened with):

| Pilgrims | Quiz cards answered right | Bonus events | After a shortcut hop | Right answers on a trap | Violations |
|----------|---------------------------|--------------|----------------------|-------------------------|------------|
| 2 | 3765 | 3651 | 187 | 114 | 0 |
| 3 | 4842 | 4725 | 230 | 117 | 0 |
| 4 | 5391 | 5266 | 242 | 125 | 0 |

No game in 900 reached the 132 cap with room for only 1 step (`0 cut to 1 step`), so the 1-step and no-room cases are pinned by scripted tests (a pilgrim set on 131 and on 132) and by the render tests, not by the seeded games.

Mutation: `q.result === 'correct'` replaced by `q.result !== 'pass'` in `src/game/engine.js`. The verify command printed `mutation caught`; 5 engine tests failed (wrong answer moves no one, Continue with no answer moves no one, wrong answer on a shortcut makes the hop and no bonus, and two earlier quiz tests that assert a wrong answer or no answer changes no position). `engine.js` was restored and `git diff --quiet` confirmed it unchanged.

Final `npm test`: 23 files, 983 passed and 1 skipped. `npm run build` passes. `src/__fixtures__/legacy-trace.json` untouched ("fixture untouched").

## Task Commits

1. **Task 1: tracer, bonus walk, preview, CONTINUE, narration, footer note and journal** - `5b67261` (feat)
2. **Task 2: pin the walk, cap, shortcut order, trapped rule and quiz-on rate** - `d992dac` (test)

## Files Created/Modified

- `src/game/board.js` - `QUIZ_BONUS_STEPS`, `bonusWalk`
- `src/game/engine.js` - `bonusPreview`, `bonus` on the record, single-exit `continueQuestion`
- `src/content/copy.js` - QUIZ_UI bonus strings, narrate case `bonus`
- `src/content/copy.test.js` - FUNCTION_SAMPLES, bonus events in `sampleEvents`, exact-shape test split, new bonus wording describe
- `src/QuestionCard.jsx` - `bonus` prop, footer notes, `data-bonus`
- `src/App.jsx` - `bonus` added to `COLORED`
- `src/App.flow.test.jsx` - bonus flow test (answer right, Continue, journal line and chip)
- `src/game/engine.test.js` - describe `the quiz bonus`
- `src/game/density.test.js` - always-right driver, quiz-on rate and preview property tests
- `src/QuestionCard.test.jsx` - footer-note render tests

## Decisions Made

See `key-decisions` above. The one worth restating: CONTINUE recomputes the walk instead of trusting the stored `to`, and the property test is what proves preview and applied move agree (RESEARCH Pitfall 6).

## TDD note (Task 2)

Task 2 carries `tdd="true"` but its behavior was implemented in Task 1 (the plan orders the tracer first), so there was no RED state to commit: the new tests passed on first run apart from two mistakes in the tests themselves (an events-history assertion and an over-broad `height:` regex), fixed before the commit. The mutation check stands in for RED evidence: with the correctness condition weakened, five tests fail. No separate `test(...)` RED commit exists for this task and no `refactor` commit was needed. The plan did not set `type: tdd`, so the plan-level gate sequence does not apply.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Existing QUIZ_UI exact-shape and count tests rejected the new function members**
- **Found during:** Task 1
- **Issue:** `copy.test.js` compared `QUIZ_UI` with `toEqual` against a strings-only object and counted exactly 18 strings; adding the plan's functions would fail both (and `collect` throws for a function with no sample).
- **Fix:** split the exact-shape test into function and string checks plus the labels object, added FUNCTION_SAMPLES entries as the plan specifies, and set the count to 18 labels + 2 plain bonus strings + 2 + 2 + 8 + 8 sampled lines.
- **Files modified:** `src/content/copy.test.js`
- **Commit:** `5b67261`

No other deviations. The plan said Task 1 changes `copy.test.js` by adding samples only; the two test edits above were required by the plan's own additions.

**Total deviations:** 1 auto-fixed (1 blocking). **Impact:** none on behavior.

## Issues Encountered

- This shell tool halves doubled backslashes in heredoc payloads, which turned `\\b` and `\\d` into a backspace character and `d` in two test files during editing. Both were caught by the failing flow test and a control-character scan, fixed, and re-verified (no control characters remain in any changed file).

## Known Stubs

None added. The density model gives every card a quiz because the reducer does not read content; in the running app only P01 and the fixed cards carry quiz options until plan 05-13, which the plan flags as an accepted assumption.

## Threat Flags

None. The only trust boundary the plan names (quiz result to movement, T-05-14) is mitigated and tested: the walk counts plain spaces only, stops at 132, applies once inside the single exit, and the property test plus the mutation check both catch a bonus that wins, lands on a card space, fires twice or follows a wrong answer.

## Next Phase Readiness

Ready for 05-09. UI-SPEC default 13 stands (one tap applies the bonus and passes the turn; the preview note and the journal line carry the feedback, accepted by the user 2026-10-20).

## Self-Check: PASSED

- Files exist: `src/game/board.js`, `src/game/engine.js`, `src/content/copy.js`, `src/QuestionCard.jsx`, `src/App.jsx` and the five test files all present.
- Commits `5b67261` and `d992dac` are ancestors of HEAD; `git rev-list --count 886733d..HEAD` printed 2 before this SUMMARY commit.
- Acceptance criteria: `grep -c "q.result === 'correct'" src/game/engine.js` prints 1; `type: 'bonus'` present once; `data-bonus` and `QUIZ_UI.bonusNote` present in `QuestionCard.jsx`; `"bonus"` in App's `COLORED`; QUIZ_UI has all six new members; describe `the quiz bonus` names 132, 48, 85 and trapped; mutation printed `mutation caught` and left `engine.js` unchanged.
