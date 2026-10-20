---
phase: 05-a-question-every-third-draw
plan: 05
subsystem: quiz-mode
tags: [react, vitest, seeded-rng, quiz, accessibility, render-tests]

requires:
  - phase: 05-a-question-every-third-draw
    provides: question record { qn, at, kind, pid, again, to }, saltedShuffle, POOL and WAYSIDE.name (plan 05-01)
  - phase: 04-fixed-space-questions
    provides: the question card shell, its four states and its missing-record branch
provides:
  - Quiz mode switch on setup (role switch, off by default) and the quiz flag in START
  - SALT_OPTIONS and a seeded option order stored in every first-landing question record
  - the ANSWER action (accepted once, only while a quiz card is open, appends no event)
  - the pick and reveal views, the pool card header (D-06) and the data-question-kind and data-quiz-result hooks
  - QUIZ_UI strings
affects: [05-06, 05-07, 05-08, 05-09, 05-12, 05-13]

actuals:
  tokens: 14559
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "The view never shuffles: the option order is a salted permutation stored in the record when the card opens, so a double render, a re-render after the pick and a seeded replay show the same order"
    - "One quizActive() check shared by the pure view and the shell; anything that fails it (no quiz, fewer than 3 options, bad order, repeat landing) renders the Phase 4 card, so a pilgrim is never stuck behind an overlay"
    - "File-local content mock (vi.mock with importOriginal) to render the default shell through its real record lookup without touching the real QUESTIONS or POOL"

key-files:
  created: []
  modified:
    - src/game/engine.js
    - src/QuestionCard.jsx
    - src/App.jsx
    - src/content/copy.js
    - src/App.characterization.test.jsx
    - src/App.flow.test.jsx
    - src/game/engine.test.js
    - src/QuestionCard.test.jsx
    - src/content/copy.test.js

key-decisions:
  - "Authored option index 0 is the right answer; the stored order maps displayed position to authored index, and ANSWER receives the displayed position (the contract every later option set depends on)"
  - "The switch's state word is aria-hidden so the accessible name is exactly Quiz mode, and aria-checked carries the state for assistive technology while the visible word and knob position carry it for everyone else"
  - "The Pilgrims row loses its 14px bottom margin and the switch carries the 16px gap above it, so both new gaps sit on the declared 16px scale without margin-collapse guesswork"
  - "The default shell is tested through a file-local mock of the content module (one extra space record and one pool record with a quiz) instead of mutating the real QUESTIONS or POOL"

patterns-established:
  - "A record that carries quiz fields is safe on old shapes: the shell reads question.quiz, order, pick, result and trapped with defaults, so a record without them renders the Phase 4 card"

requirements-completed: [QUIZ-01, QUIZ-02, QUIZ-03, QUIZ-05]

coverage:
  - id: D1
    description: "Quiz mode switch on setup: a real role=switch button, off by default, label, state word and helper line, disabled while an update applies, flag carried into START only as exactly true"
    requirement: QUIZ-01
    verification:
      - kind: integration
        ref: "src/App.flow.test.jsx#Quiz mode on the card (QUIZ-01, QUIZ-02) setup shows an off switch named Quiz mode, and a tap turns it on"
        status: pass
      - kind: unit
        ref: "src/game/engine.test.js#quiz records and ANSWER START with quiz true sets state.quiz, and only exactly true does"
        status: pass
      - kind: integration
        ref: "src/App.characterization.test.jsx (screen entry setup-quiz-switch)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Pick state: three lettered options in the stored seeded order, the prompt, trapped line on 35, 65 and 98, Pass in the footer, no quip, no answer, no Continue, no timer"
    requirement: QUIZ-02
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#quiz views (QUIZ-02, QUIZ-03) pick: three lettered options in the stored order, the prompt and Pass; no quip, no answer, no Continue"
        status: pass
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the card source holds no timer, clock, score or penalty"
        status: pass
    human_judgment: false
  - id: D3
    description: "Reveal marks the right option with a check icon, a 2px gold border and the words Correct answer with the quip beside it, labels each wrong option, tags the pick with Your pick, and shows the plain answer, Go deeper and Continue"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#quiz views (QUIZ-02, QUIZ-03) reveal correct / reveal wrong / reveal of a tradition option / reveal after Pass"
        status: pass
    human_judgment: false
  - id: D4
    description: "ANSWER is recorded once, ignores invalid and repeated picks and a non-quiz card, appends no event, and a wrong answer or Pass leaves position and trap state as plain CONTINUE would"
    requirement: QUIZ-05
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#quiz records and ANSWER (a second ANSWER returns the same state object; invalid picks; a wrong answer or Pass costs nothing; a wrong answer on a trap leaves the pilgrim trapped)"
        status: pass
      - kind: mutation
        ref: "result check replaced by true in engine.js, engine.test.js fails (1 failed, 119 passed)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Option order is a seeded permutation stored in the record: each position holds the right option 28% to 39% of the time over 3000 seeds, the pool and deck streams are unchanged by quiz mode"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#over 3000 seeds the right option is shown in each of the three positions between 28% and 39% of the time"
        status: pass
      - kind: unit
        ref: "src/game/engine.test.js#quiz on does not change a deck, a position or the stream across a whole game"
        status: pass
    human_judgment: false
  - id: D6
    description: "Pool card header: the shell reads POOL[pid], the header shows a gold ? and A Wayside Question, data-question-kind on the card and dialog; a missing pool record shows the name and Continue; fixed cards are unchanged apart from data-question-kind"
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#pool card header (D-06) / the default shell with quiz records"
        status: pass
    human_judgment: false
  - id: D7
    description: "Focus lands on option A when the dialog opens, focus moves to the result line after a pick, the 320 by 568 layout, the gold ? contrast and the look of the pick and reveal states in a real browser"
    verification: []
    human_judgment: true
    rationale: "Native dialog focus, scrolling and visual weight cannot be asserted under renderToString; plan 05-09 checks them in a real browser (UI backstops U03, U04, U24, U25)"

duration: 14min
completed: 2026-10-20
status: complete
commits: 2
plan_head_before: 8c7fd1b4c034c794a3839af6473543cf524304c2
plan_head_after: 47bf970c1d873b3625904d3f1a0115fd8d310a0c
---

# Phase 5 Plan 05: Quiz mode switch, seeded option order, ANSWER and the quiz views Summary

**A Quiz mode switch on setup, a seeded option order stored in each first-landing question record, a once-only ANSWER action and the pick and reveal views (right answer marked by icon and words, wrong options labeled, no penalty), plus the pool card header, with every quiz-off card still the Phase 4 card.**

## Performance

- **Duration:** 14 min
- **Started:** 2026-10-20T22:21:07Z
- **Completed:** 2026-10-20T22:35:05Z
- **Tasks:** 2 (one tracer, one tests-on-existing-code)
- **Files modified:** 9 (0 created, 9 modified)

## Accomplishments

- Engine: `SALT_OPTIONS = 0x4f505453`, `state.quiz` (true only for exactly `true`), a module-private `cardRecord` that every card-opening branch now uses (record adds `quiz`, `order`, `pick`, `result`, `trapped`), and `answer()` behind `case 'ANSWER'`. The result check `state.question.result === null` is written once.
- Card: `quizReady`, `cardState` with the `pick` value, a shared `quizActive` check, the pick view (prompt, trapped line, `role="group"` labelled by the prompt, three lettered option buttons, Pass in the pinned footer) and the reveal view (result line with focus, three blocks in the same order, check icon plus "Correct answer" plus quip on the right one, error name or "Not the Reformed answer" on the others, "Your pick" tag, answer, Go deeper, Continue). The shell now reads `POOL[question.pid]` for pool records, shows the gold "?" and the shared name, and puts `data-question-kind` and `data-quiz-result` on the card and the dialog.
- App: `quiz` state, the switch between the Pilgrims row and Start (`role="switch"`, `aria-describedby="quiz-help"`, `disabled={applying}`), `begin(n, code, q)` sending `quiz:q===true`, and the `answer` dispatch passed to the card. `QUIZ_UI` holds every new label.
- Tests: full suite 754 passed, 1 skipped (baseline before the plan: 664 passed, 1 skipped), so 90 new tests. The build passes and `src/__fixtures__/legacy-trace.json` is untouched.

## Task Commits

1. **Task 1: switch, START, ANSWER, pick and reveal views (tracer)** - `eba63ca` (feat)
2. **Task 2: pin the quiz rules, the render matrix and the quiz labels** - `47bf970` (test)

**Plan metadata:** recorded in the docs commits that follow this file.

## Mutation check

`state.question.result === null` replaced by `true` in `src/game/engine.js`, then `npx vitest run src/game/engine.test.js`:

```
mutation caught
 Tests  1 failed | 119 passed (120)
```

The failing test is `a second ANSWER returns the same state object, whatever it carries`. The file was restored and `git diff --quiet -- src/game/engine.js` succeeded afterwards.

## Measured distribution of the right option (3000 seeds)

First landing on Brother Adam (space 8) with Quiz mode on, seeds 1 to 3000, counting the displayed position of authored index 0:

| Position | Count | Share |
|----------|-------|-------|
| A (0) | 986 | 32.87% |
| B (1) | 1000 | 33.33% |
| C (2) | 1014 | 33.80% |

All three sit inside the 28% to 39% band the test enforces.

## Decisions Made

- Authored option index 0 is the right answer; `ANSWER` carries the displayed position and the reducer maps it through the stored order. This convention is the costly-to-reverse contract named in Task 1.
- The state word beside the switch is `aria-hidden`, so a screen reader hears "Quiz mode, switch, off" from the name and `aria-checked` and never "Quiz mode Off" followed by the state again.
- Until plans 05-06, 05-12 and 05-13 add options and pool cards, no record in the running app has a quiz, so every card (and every question space) behaves as in Phase 4 even with the switch on; the views are proven by render tests on test-local records.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] An existing engine test asserted the pool record with `toEqual` and the old shape**
- **Found during:** Task 1 (tracer verify, `src/game`)
- **Issue:** `a pool landing emits move, land and wayside...` compared `state.question` to `{ qn, at, kind, pid, again, to }`; the record now also carries `quiz`, `order`, `pick`, `result` and `trapped`.
- **Fix:** Changed that one `toEqual` to `toMatchObject` with the same fields (the same treatment plan 05-01 gave three similar assertions). The file is a Task 2 file in the plan, so it was staged in the Task 1 commit because the Task 1 verify needs it.
- **Files modified:** `src/game/engine.test.js`
- **Verification:** `npx vitest run src/game` passed
- **Commit:** `eba63ca`

**2. [Rule 3 - Blocking] Two comments in `QuestionCard.jsx` held label text that an existing scan forbids**
- **Found during:** Task 1 verify, then Task 2 verify
- **Issue:** The existing scan `App.jsx and QuestionCard.jsx hold no copy of "Go deeper"` matched a comment I wrote; the new `QUIZ_UI` scan then matched a second comment holding "Correct answer".
- **Fix:** Reworded both comments ("deeper-panel toggle", "correct-answer words"). The first fix is in `eba63ca`, the second in `47bf970` (so `QuestionCard.jsx` is staged in the Task 2 commit as well as Task 1).
- **Files modified:** `src/QuestionCard.jsx`
- **Verification:** `npx vitest run src/content` passed
- **Commit:** `eba63ca`, `47bf970`

**Total deviations:** 2 auto-fixed (1 Rule 1, 1 Rule 3). **Impact:** none on behavior.

### Notes on plan details

- The Pilgrims row's bottom margin went from 14px to 0 so the switch's 16px top margin is the whole gap (the plan asks for 16px between the row and the switch and between the helper and Start, and says the rest of the setup look stays). The helper carries `margin: 8px 0 16px`.
- Task 2 is marked `tdd="true"` but writes tests over code that Task 1 already shipped (the plan's own order), so there is no RED commit before a feat commit for it. The plan is `type: execute`, so no plan-level TDD gate applies. The `feat(05-05)` and `test(05-05)` commits both exist.

## Issues Encountered

None that remain. `QuestionCard.jsx` is stored with LF line endings while four other edited files are CRLF; an early edit helper converted `engine.js` to CRLF by mistake and it was converted back before the first commit, so no file's line-ending style changed.

## Known Stubs

None added by this plan. No record in `QUESTIONS` or `POOL` carries a `quiz` yet, so Quiz mode on shows the Phase 4 card in the running app. That is the plan's stated intermediate state (D-01, nothing ships before the phase release), resolved by plans 05-06, 05-12 and 05-13.

## Threat Flags

None. No network endpoint, auth path, file access or schema change at a trust boundary was added. T-05-07 is mitigated (`answer()` accepts only 0, 1, 2 or `'pass'`, only while a quiz card is open and only once; each case is tested and the mutation is caught). T-05-08 is mitigated (option text and notes are React text nodes through `segments()`; the Phase 4 no-raw-HTML test still covers the card file). T-05-09 is mitigated (CONTINUE is unguarded, the pick state always shows Pass, a malformed quiz renders the Phase 4 card). T-05-SC: no package installed, `package.json` and `package-lock.json` unchanged.

## Next Phase Readiness

Plan 05-06 (first pool card) can rely on the `POOL[question.pid]` lookup and the pool header. Plan 05-07 carries the quiz flag through the start-after-update handoff and Play Again; plan 05-08 adds the bonus move on a correct answer. The real-browser checks (focus on open, focus on the result line, 320 by 568 layout, gold "?" contrast) wait for plan 05-09. No blockers.

## Self-Check: PASSED

- Files found: `src/game/engine.js`, `src/QuestionCard.jsx`, `src/App.jsx`, `src/content/copy.js`, `src/App.characterization.test.jsx`, `src/App.flow.test.jsx`, `src/game/engine.test.js`, `src/QuestionCard.test.jsx`, `src/content/copy.test.js`
- Commits found on HEAD: `eba63ca`, `47bf970`
- Acceptance criteria re-run: `state.question.result === null` appears once in `engine.js`; `quiz: action.quiz === true` and `case 'ANSWER'` present; `QUIZ_UI` exported with the contract strings and `QUESTION_UI` unchanged (the lock test passes); `quizReady`, `role="group"`, `POOL[question.pid]`, `data-question-kind` and `WAYSIDE.name` present in `QuestionCard.jsx`; `role="switch"`, `aria-describedby="quiz-help"`, `quiz:q===true` and `type:"ANSWER"` present in `App.jsx`; `setup-quiz-switch` present in the characterization test; fixture untouched; build passes; mutation caught; `npm test` 754 passed, 1 skipped.
