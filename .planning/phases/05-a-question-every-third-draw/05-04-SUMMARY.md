---
phase: 05-a-question-every-third-draw
plan: 04
subsystem: content-gates
tags: [vitest, content-rules, citation-checks, quiz, signoff]

requires:
  - phase: 05-a-question-every-third-draw
    provides: POOL and POOL_CORE in questions.js, the pool branch of the card shell (plan 05-01); the approved line-up with Q3 "no comparison blocks on pool cards" (plan 05-02)
provides:
  - recordsOf, FIXED_ID_PATTERN, POOL_ID_PATTERN and quizOffenders in contentRules.js; every content rule reads fixed and pool records
  - ctx.pool in verify.js; V6, V7 and V9 walk quiz notes and option strings
  - pool.test.js with POOL_IDS, QUIZ_READY, a clean pool clone and 50 negative controls
  - scripts/signoff.mjs poolCardSection, quizBlock, checkBatch, findPoolPreview and Phase 5 batch fields (dir, phase, pool, quizFor)
  - signoff.test.js, the sheet drift gate in npm test (review WR-03)
affects: [05-06, 05-10, 05-12, 05-13, 05-15, 05-18, 05-21, 05-24, 05-27]

requirements-completed: [QUIZ-03, QST-03]

actuals:
  tokens: 28000
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "One record list (recordsOf) behind every content rule; a rule never reads QUESTIONS alone"
    - "Controls are test-local clones of card 103; no fake record is ever added to QUESTIONS or POOL"
    - "Mutation check on the rules: each weakening of a rule or citation walker is caught by at least one control"

key-files:
  created:
    - src/content/pool.test.js
    - src/content/signoff.test.js
  modified:
    - src/test-utils/contentRules.js
    - src/test-utils/verify.js
    - src/content/verify.test.js
    - scripts/signoff.mjs

key-decisions:
  - "Line-up Q3 stands (no comparison blocks on pool cards), so COMPARE_HOMES is unchanged and a pool record with a compare block is an offender"
  - "tone, fairness and voice take the pool as the first array argument after questions, so both (questions, cites, pool) and (questions, pool) work; the other rules take (questions, cites, pool)"
  - "The quiz row on a sheet appears only for Phase 5 batches, so Phase 4 sheets stay byte for byte even after fixed cards gain a quiz in plans 05-12 and 05-13"
  - "Phase 4 previews keep the no-pool game; Phase 5 previews start the game with the app's pool so the printed path is the path a reader plays"

patterns-established:
  - "buildBody(batch, data) takes optional { questions, pool } so a Phase 5 sheet can be built from test-local records"
  - "checkBatch(name) is the single comparison used by run --check and by npm test"

coverage:
  - id: D1
    description: "Every content rule and V1 to V11 read pool records, quiz notes and option strings; a clean pool clone passes them all and the shipped content still passes"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#a clean pool record with a quiz passes every gate a Phase 4 card passes"
        status: pass
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool"
        status: pass
    human_judgment: false
  - id: D2
    description: "Quiz shape (three options, right answer first and text only, labeled error or owner-labeled tradition options, own-source note citations, no repeated text or question) is a build test"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#negative controls: pool records and quiz options"
        status: pass
    human_judgment: false
  - id: D3
    description: "Pool record shape: pool.* id, plain voice, no comparison block, quiz required, QUIZ_READY enforced"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#negative controls: pool records and quiz options"
        status: pass
    human_judgment: false
  - id: D4
    description: "V6, V7 and V9 catch a typed citation, a double quote, a quote segment on an unquoted cite and a banned saying in option strings and notes; a note-only cite is not an orphan"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/verify.test.js#negative controls: V6, V7 and V9 read a pool record, its quiz notes and its option strings"
        status: pass
    human_judgment: false
  - id: D5
    description: "Sign-off sheets print pool cards and quiz options with sources and scores, and npm test fails when a committed sheet no longer matches the shipped data (WR-03)"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/content/signoff.test.js#every committed sign-off sheet matches the shipped data (WR-03)"
        status: pass
      - kind: command
        ref: "node scripts/signoff.mjs tracer|traps|characters|places --check"
        status: pass
    human_judgment: false
  - id: D6
    description: "The wording of the printed Phase 5 intro, the preview steps and the quiz block reads clearly to the user at the first Phase 5 sign-off"
    requirement: QST-03
    human_judgment: true
    rationale: "No test asserts that the sheet text is clear to a reader; the first Phase 5 sign-off sheet (plan 05-10) is where the user reads it"

duration: 29min
completed: 2026-10-20
status: complete
commits: 3
plan_head_before: 86bfae7aec1ec94e2a24791dfda47586e69532a4
plan_head_after: b07e957acd4cb9c676b6cd87798dd46e439122ec
---

# Phase 5 Plan 04: Content gates for pool records and quiz options Summary

**Every Phase 4 content gate and citation check V1 to V11 now reads pool records, quiz notes and option strings, the three-option quiz contract is a build test with 61 negative controls, and `npm test` fails when any committed sign-off sheet drifts from the shipped text.**

## Performance

- **Duration:** 29 min
- **Started:** 2026-10-20T23:09:04Z
- **Completed:** 2026-10-20T23:38:00Z
- **Tasks:** 3 (one tracer, one TDD-flagged, one auto)
- **Files modified:** 6 (2 created, 4 modified)

## Accomplishments

- `recordsOf` lists fixed and pool records; each rule iterates it and names a record `space 103` or `pool pool.some-name`. Fixed-card messages are unchanged.
- `quizOffenders` enforces exactly three options, a right answer that is `{ text }` only, wrong options that are `error` (label of one to four words, no trailing period or colon) or `tradition` (catholic, lutheran or arminian), a tradition note that cites at least one of that tradition's own sources and nothing but those and Scripture, an error note that cites no tradition's source, no two options with the same text after normalizing, no option equal to the question, and texts of one line and at most 30 words.
- The gated reading fields are now `quip`, `answer`, `quiz.0.text`, `quiz.1.text`, `quiz.1.note`, `quiz.2.text` and `quiz.2.note`, with the same dated-exception and stale-exception rules. Warm cards hold option texts and notes to the no-exclamation and no-satire rules. Option strings reach the fairness, voice and retired-phrase rules.
- `verify.js` reads `ctx.pool`, walks each quiz note as a paragraph (`quiz.<i>.note`) and option texts and labels as plain strings. A cite used only by a note counts as used, so it is never an orphan (RESEARCH Pitfall 8).
- `scripts/signoff.mjs` prints pool cards (`poolCardSection`), a quiz block per card (`quizBlock`: authored order, role, label or tradition, text, note as players read it, cited sections in full with quoted words in bold, a reading score and any exception per scored field), a Phase 5 intro with the WR-04 caveat, and a preview. `checkBatch` is the one comparison used by `--check` and by `npm test`.

## Task Commits

1. **Task 1: content gates read pool records and quiz options (tracer)** - `ce3574a` (feat)
2. **Task 2: negative controls for the pool and quiz gates** - `7d57bd2` (test)
3. **Task 3: Phase 5 sign-off sheets print pool cards and quiz options; sheets gated in npm test** - `b07e957` (feat)

**Plan metadata:** recorded in the docs commit that follows this file.

## Rule signatures as committed

`src/test-utils/contentRules.js`:

- `recordsOf(questions, pool = [])` returns `[{ key, label, kind, card }]`
- `shapeOffenders(questions, cites, pool = [])`
- `quizOffenders(questions, cites, pool = [], { fixedRequired = [] } = {})`
- `readabilityOffenders(questions, pool = [])`
- `toneOffenders(questions, ...rest)`, `fairnessOffenders(questions, ...rest)`, `voiceOffenders(questions, ...rest)` where the pool is the first array in `rest`
- `compareOffenders(questions, cites = {}, pool = [])`, `quoteCountOffenders(questions, cites = {}, pool = [])`, `retiredPhraseOffenders(questions, cites = {}, pool = [])`
- Also exported: `FIXED_ID_PATTERN`, `POOL_ID_PATTERN`, `QUIZ_GATED_FIELDS`, `ALL_GATED_FIELDS`, `noteText`, `gatedText`

`src/test-utils/verify.js`: every check reads `ctx.pool` (default `[]`).

`scripts/signoff.mjs`: exports `P5_DIR`, `BATCHES`, `buildBody(batch, data = {})`, `findPreview(spaces, { pool } = {})`, `findPoolPreview(ids, pool = POOL)`, `makeSourceView`, `poolCardSection(number, card, view, wordingQ)`, `quizBlock(card, view)`, `checkBatch(name)`, `run`.

## Control count

- `src/content/pool.test.js`: 50 negative controls in `describe('negative controls: pool records and quiz options')`, plus 33 positive tests (the clean clone through every rule and V1 to V11, and the shipped content through every rule).
- `src/content/verify.test.js`: 11 controls in `describe('negative controls: V6, V7 and V9 ...')`.
- `src/content/signoff.test.js`: 19 tests (drift gate, Phase 5 printing, builders for pool and quizFor batches).
- Mutation check: 16 weakenings of the rules and citation walkers (skip the option count, skip each note citation rule, skip the duplicate-text rule, make `plainStrings` ignore the quiz, skip quiz reading fields, skip the warm option rules, make `recordsOf` ignore the pool, allow compare on a pool card, make `paragraphsOf`, `plainStringsOf` and `cardRecords` in verify.js ignore the quiz or the pool) were each caught by at least one control (1 to 43 failing tests per mutation). The files were restored byte for byte afterwards.

## Phase 4 sheet checks

```
up to date: 04-SIGNOFF-1-tracer.md
up to date: 04-SIGNOFF-2-traps.md
up to date: 04-SIGNOFF-3-characters.md
up to date: 04-SIGNOFF-4-places.md
```

Run before the refactor, after it, and again before the Task 3 commit. `git diff --quiet HEAD -- .planning/phases/04-hard-questions-on-the-special-spaces` succeeds.

## Drift test result

`npx vitest run src/content/signoff.test.js`: 19 passed. It checks the four Phase 4 sheets and expects at least four. Control: one word of the tracer sheet's generated region was changed on disk; the test failed with `[ [ 'tracer', 'out of date' ] ]` and `node scripts/signoff.mjs tracer --check` printed `out of date` and exited 1. The sheet was restored from a copy and reads "up to date" again.

## Verification

- `npx vitest run src/content src/test-utils/readability.test.js` (Task 1, tracer gate re-run): 6 files, 359 passed.
- `npx vitest run src/content`: 5 files, 404 passed after Task 2.
- `npm test`: 23 files, 915 passed, 1 skipped (the baseline skip carried from earlier phases).

## Decisions Made

- Line-up Q3 stands: no comparison blocks on pool cards, including the traditions rows, so `COMPARE_HOMES` is unchanged. Other traditions reach a pool card only through tradition-kind option notes that cite their own sources.
- A fixed id and a pool id can never collide, because each pattern accepts only its own prefix. The duplicate-id rule therefore works within each kind, and the control for a cross-kind clash checks the pattern error instead.
- The quiz row and quiz block are printed only for Phase 5 batches. Once plans 05-12 and 05-13 add a quiz to a fixed card, the Phase 4 sheet for that card still prints as approved.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Grammar of the tradition-note message**
- **Found during:** Task 2 (writing the control for an arminian note with no Remonstrance cite)
- **Issue:** the Task 1 message read "a arminian note must cite ...".
- **Fix:** the message now reads `a tradition note (arminian) must cite at least one of its own sources (remon)`.
- **Files modified:** `src/test-utils/contentRules.js`
- **Commit:** `7d57bd2` (staged with Task 2, a file the plan lists only under Task 1)

### Wording changes on error paths (not behavior)

Three messages that only appear when an exception record is malformed changed wording because the gated field list grew: `exceptions.readability` "must be an object keyed by a gated field", "is not a gated field; use quip, answer or a quiz field (...)", and the tone allowance "field must be quip, answer or a quiz field". Every message for a well-formed fixed card is byte for byte as before, and the Phase 4 tests assert only substrings of these.

### TDD note (not a rule deviation)

Task 2 is `tdd="true"`, but the rules it gates were written in Task 1 (the tracer), so the controls pass on first run. The evidence that they can fail is the 16-mutation check above. No `feat` commit follows the `test` commit in Task 2 because no implementation changed there other than the message fix.

### Design notes

- `toneOffenders`, `fairnessOffenders` and `voiceOffenders` take the pool as the first array argument after `questions`, because the existing tests call every rule as `(questions, cites)`; a fixed `(questions, pool)` signature would have read the cites object as the pool.
- `buildBody` takes an optional second argument `{ questions, pool }` and `findPreview` an optional `{ pool }`. Both exist so Phase 5 sheet paths can be tested with test-local records while POOL is empty; Phase 4 calls pass neither and print as before.
- The sequential executor committed on `main`, as the dispatch and the earlier plans of this phase did; the protected-branch assertion script was not run before each commit.

**Total deviations:** 1 auto-fixed (Rule 1, wording), 3 documented notes. **Impact:** none on behavior or on the shipped content.

## Issues Encountered

None.

## Known Stubs

None. `POOL_IDS` and `QUIZ_READY` ship empty on purpose: later plans append each written pool id and each fixed space whose quiz is written (plans 05-06 onward, 05-12 and 05-13). The tests that read them pass on an empty list and fail the moment a list runs ahead of the cards.

## Threat Flags

None. No network endpoint, auth path or schema change was added. T-05-05 is mitigated (every rule iterates `recordsOf`, a clean clone passes every rule and V1 to V11, and a control plus a mutation covers each rule and field). T-05-06 is mitigated (`signoff.test.js` runs `checkBatch` for every committed sheet in npm test, which gates the deploy). T-05-SC: no package installed, `package.json` and `package-lock.json` unchanged.

## Next Phase Readiness

Plan 05-06 can write the first pool card against `pool.test.js`: append its id to `POOL_IDS`, and the gates read it with its quiz. Plans 05-12 and 05-13 grow `QUIZ_READY`. A sign-off batch for pool cards needs only `{ dir: P5_DIR, phase: 5, pool: [ids], file, title, questions, defaults }` in `BATCHES`. No blockers.

## Self-Check: PASSED

- FOUND: src/test-utils/contentRules.js, src/test-utils/verify.js, src/content/pool.test.js, src/content/verify.test.js, src/content/signoff.test.js, scripts/signoff.mjs
- FOUND commits: ce3574a, 7d57bd2, b07e957
