---
phase: 04-hard-questions-on-the-special-spaces
plan: 03
subsystem: testing
tags: [vitest, render-tests, content-schema, mutation-check, sources, docs]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: QuestionView, cardState, continueTurn and QUESTIONS[103] (04-01); CITES.epigraph, verify.js V1 to V10 and sources/ (04-02)
provides:
  - src/test-utils/contentRules.js with words, sentences and shapeOffenders (the record-shape rule for every card)
  - src/content/questions.test.js with READY = [103], the shape gate on the real QUESTIONS and 13 negative controls
  - src/QuestionCard.test.jsx with renderToString tests of every card state, the fallback, region order, citations, the shell, continueTurn and source checks
  - QUESTION_UI pinned to the UI-SPEC strings and kept out of App.jsx and QuestionCard.jsx
  - one kind of verification record for every quotation (EPIGRAPH_SOURCE retired; V10 and the inst III.24.5 extract are the record)
  - sources/README.md (rights per source, MIT note, reference-only handling) and docs/SOURCES.md (add a cite, fold-v1, checks, refresh, reading DIFF, MISSING and HASH CHANGED)
affects: [04-04 reading level gate and sign-off sheets, 04-05 tracer sign-off, 04-06 to 04-13 card batches, phase 5 pool]

actuals:
  tokens: 12500
  tasks: 3
  commits: 3
plan_head_before: 4044503df3b577ac3506c9493c061c31c08e3c0b
plan_head_after: 983e86cfadd182f5a727c3d6929be5f3f94b361b

tech-stack:
  added: []
  patterns:
    - "A shape rule returns a sorted list of messages that each name the space and the field, and an empty set of cards is itself an offender"
    - "Every rule has a negative control on a structuredClone of the real records with one doctored field"
    - "Card view tests render the pure QuestionView with renderToString and read decoded HTML for order and attributes; a mutation check proves the tests notice a broken hook"
    - "A fallback test passes card undefined explicitly, so it stays valid after every space has a record"

key-files:
  created:
    - src/test-utils/contentRules.js
    - src/content/questions.test.js
    - src/QuestionCard.test.jsx
    - sources/README.md
    - docs/SOURCES.md
  modified:
    - src/content/copy.js
    - src/content/copy.test.js
    - src/QuestionCard.jsx

key-decisions:
  - "shapeOffenders also requires card keys to be whole numbers and compare to be null or a well formed block; the doctored-copy tests live in questions.test.js beside the READY list"
  - "The fallback render test passes card undefined at space 35 instead of reading QUESTIONS[35], so it keeps meaning after the trap batch is written"
  - "docs/SOURCES.md describes HASH CHANGED as information (the script prints it but only DIFF and MISSING fail the check), matching scripts/fetch-sources.mjs"

patterns-established:
  - "READY = [103] in questions.test.js: each batch plan extends the list; plan 04-13 replaces it with the list derived from board.js"
  - "Owned card labels are scanned out of App.jsx and QuestionCard.jsx by string, so even a comment that spells a label fails the scan"

requirements-completed: [QST-02, QST-05, QST-07, QST-09, ACC-01, ACC-03]

coverage:
  - id: D1
    description: "A card record that is missing a layer, has an answer outside two to three sentences, a quip or prompt over one line, an unresolved cite id or a malformed segment fails npm test and names the space and field"
    requirement: "QST-05"
    verification:
      - kind: unit
        ref: "src/content/questions.test.js#the record shape gate (QST-02, QST-05)"
        status: pass
      - kind: unit
        ref: "src/content/questions.test.js#negative controls: each rule fails on the mistake it exists to catch"
        status: pass
      - kind: other
        ref: "empty-quip mutation of src/content/questions.js makes npx vitest run src/content/questions.test.js fail (output: mutation caught)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The cards that exist are exactly the READY spaces, each one a special space on the board, with unique ids"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "src/content/questions.test.js#which spaces open a card (QST-02)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every card-view rule of plan 04-01 (four states, fallback, region order, quoted phrases with citations, no empty parentheses, comparison block and shortcut note only where they belong, wrapping, no link or raw HTML, one-tap Continue with focus return) is pinned by a render or source test"
    requirement: "QST-09"
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx (29 tests)"
        status: pass
      - kind: other
        ref: "data-card-state mutation of src/QuestionCard.jsx makes npx vitest run src/QuestionCard.test.jsx fail (output: mutation caught)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The card labels come only from QUESTION_UI, match the UI-SPEC wording and pass the typography and retired-phrase checks; App.jsx and QuestionCard.jsx type none of them"
    requirement: "QST-07"
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#QUESTION_UI holds the UI-SPEC wording"
        status: pass
      - kind: unit
        ref: "src/content/copy.test.js#the play screen and the card type none of the card labels"
        status: pass
    human_judgment: false
  - id: D5
    description: "The epigraph's only verification record is the inst III.24.5 extract; the old free-form record is gone and the two epigraph tests are unchanged"
    requirement: "ACC-01"
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#epigraph (ACC-04)"
        status: pass
      - kind: unit
        ref: "src/content/verify.test.js#V10 epigraphOffenders finds nothing wrong in the real content"
        status: pass
    human_judgment: false
  - id: D6
    description: "A reader of the repository can see where each pinned text comes from, what rights it carries, that the MIT license does not cover the excerpts, and how to refresh and check them"
    requirement: "ACC-03"
    verification: []
    human_judgment: true
    rationale: "These are prose documents (sources/README.md and docs/SOURCES.md). Tests prove they exist; whether they are clear to a first-time reader is a human reading."

duration: 8min
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 03: Card Shape and View Tests, One Verification Record Summary

**A malformed card record now fails npm test through shapeOffenders (13 negative controls), 29 render tests pin every card state and view rule of plan 04-01, the free-form epigraph record is retired in favor of the inst III.24.5 extract, and sources/README.md plus docs/SOURCES.md record rights and the refresh guide**

## Performance

- **Duration:** 8 min
- **Started:** 2026-10-18T17:55:14Z
- **Completed:** 2026-10-18T18:03:31Z
- **Tasks:** 3
- **Files modified:** 8 (5 created, 3 modified)

## Accomplishments

- `shapeOffenders(questions, cites)` returns a sorted list of messages that each name the space and the field. It covers id pattern and uniqueness, voice and tone, empty question, quip and discussion prompt (one line, 30 words at most), answer sentence count (two or three), Go deeper body paragraphs and segments, cite ids that resolve, quote segments whose cite has a quote, the BSB verse with a quote, and the comparison block.
- `questions.test.js` pins `READY = [103]` (compared as whole numbers), the 18 board indices, unique ids, the exact tracer question, and 13 negative controls on cloned records.
- `QuestionCard.test.jsx` renders first, revealed, deeper, again and again-plus-revealed, the region order, quoted phrases with their derived citations, a quote followed by a cite, the lutheran comparison block position, the shortcut note, the missing-record fallback, the dialog shell and `continueTurn` under fake timers. Source checks forbid the raw-HTML prop, anchors, `href`, an engine import, the harness message color, truncation, clamping and motion.
- `QUESTION_UI` is pinned to the UI-SPEC strings, joins the typography and banned-phrase scans, and App.jsx and QuestionCard.jsx are checked to hold none of the labels or any card text.
- `EPIGRAPH_SOURCE` and its test are gone; `ANCHORS.epigraph.why` and the header comment of copy.js name the inst III.24.5 extract. No rendered string changed.
- `sources/README.md` and `docs/SOURCES.md` are written in plain words with no em-dashes.

## Task Commits

1. **Task 1 (tracer): a malformed card record fails npm test** - `8ff6f12` (test)
2. **Task 2: pin the four card states, the fallback and one-tap Continue** - `a3cd262` (test)
3. **Task 3: one kind of record, rights notes and refresh guide** - `983e86c` (refactor)

**Plan metadata:** recorded in the docs commits that follow this file.

## Test Counts and Verification

- Before the plan: 422 passed, 1 skipped (16 files). After: **487 passed, 1 skipped (18 files)** (`npm test`, which includes the build-output test).
- New: `questions.test.js` 23 tests, `QuestionCard.test.jsx` 29 tests; `copy.test.js` gained 14 and lost 1 (the old epigraph record test), now 93.
- Task 1 verify: `npx vitest run src/content/questions.test.js src/content` gave 151 passed (4 files).
- Task 2 verify: `npx vitest run src/QuestionCard.test.jsx src/content src/App.flow.test.jsx` gave 209 passed (6 files).
- Task 3 verify: `npm test` green; the old-record check printed `single record`.
- **Mutation 1 (Task 1):** the first `quip:` string of `src/content/questions.js` emptied; `npx vitest run src/content/questions.test.js` failed; the file was restored and `git diff --quiet -- src/content/questions.js` succeeded. Output: `mutation caught`.
- **Mutation 2 (Task 2):** every `data-card-state` in `src/QuestionCard.jsx` changed to `data-card-stat`; `npx vitest run src/QuestionCard.test.jsx` failed; the file was restored and `git diff --quiet -- src/QuestionCard.jsx` succeeded. Output: `mutation caught`.
- Tracer gate: Task 1's `<verify>` held only `<automated>` commands in end-of-phase mode, so both were run end to end after the work and before the commit; both passed, then Tasks 2 and 3 followed.

## Files Created/Modified

- `src/test-utils/contentRules.js` - `words`, `sentences`, `shapeOffenders` (test support)
- `src/content/questions.test.js` - READY, the gate and its negative controls
- `src/QuestionCard.test.jsx` - render, shell, `continueTurn` and source tests of the card
- `src/content/copy.test.js` - QUESTION_UI checks added; EPIGRAPH_SOURCE import, DATA_EXPORTS entry and test removed
- `src/content/copy.js` - EPIGRAPH_SOURCE removed; header comment and `ANCHORS.epigraph.why` updated
- `src/QuestionCard.jsx` - one comment reworded (see deviation 1)
- `sources/README.md`, `docs/SOURCES.md` - rights notes and the refresh guide

## Decisions Made

- `shapeOffenders` also reports a card key that is not a whole number and a `compare` that is neither null nor a well formed block. These go slightly past the list in the plan and cost nothing.
- The fallback test passes `card: undefined` at space 35 rather than reading `QUESTIONS[35]`, because plan 04-07 will write that card and the test would otherwise stop testing the fallback.
- `docs/SOURCES.md` treats `HASH CHANGED` as information, because `scripts/fetch-sources.mjs` prints it but only `DIFF` and `MISSING` make the check fail.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] A code comment in QuestionCard.jsx spelled a card label**
- **Found during:** Task 2 (the label scan of QuestionCard.jsx)
- **Issue:** The plan requires that QuestionCard.jsx hold none of 'Show the answer', 'Go deeper' and the other owned labels. A comment ("Owns the reveal and Go deeper state") contained 'Go deeper', so the scan failed. No rendered text was involved.
- **Fix:** Reworded the comment to "reveal and deeper-panel state".
- **Files modified:** src/QuestionCard.jsx
- **Verification:** the Task 2 vitest run passes; the data-card-state mutation still prints `mutation caught`. The edit was staged before the mutation run so `git diff --quiet -- src/QuestionCard.jsx` could succeed as the plan's command requires.
- **Committed in:** a3cd262

**2. [Rule 1 - Bug] The plan quoted a source literal that the file does not contain**
- **Found during:** Task 2 (source checks)
- **Issue:** The plan says QuestionCard.jsx "contains `overflowWrap:\"break-word\"`", but the file writes `overflowWrap: 'break-word'` (a space, single quotes). A literal `includes` would have failed on correct code.
- **Fix:** The test uses `/overflowWrap:\s*['"]break-word['"]/` and also checks that the rendered HTML carries `overflow-wrap:break-word`.
- **Files modified:** src/QuestionCard.test.jsx
- **Committed in:** a3cd262

---

**Total deviations:** 2 auto-fixed (1 Rule 1, 1 Rule 3)
**Impact on plan:** No change to the deliverables. Deviation 1 touches one comment in a file the plan did not list.

### Plan-structure note (not a rule deviation)

Tasks 1 and 2 are marked `tdd="true"`, but they pin behavior that plan 04-01 already built, so the new tests passed on their first run and there is no separate RED commit. The mutation check in each task's `<verify>` stands in for RED: breaking the thing under test makes the new tests fail, restoring it makes them pass. This is a `type: execute` plan with `workflow.tdd_mode` off, so no plan-level TDD gate section applies.

## Issues Encountered

- The plan's read_first says `questions.js` has a header comment with the CardRecord and Segment shapes. The file has a short header and inline comments, not a full shape comment, so the shape rule was taken from RESEARCH Pattern 2 and the committed card 103. Plan 04-04 or a later batch plan could add the shape comment if wanted.
- `sentences()` splits on a stop followed by whitespace and a capital letter, so an abbreviation such as "St. Paul" in an answer would count as two sentences. Later batch authors should reword rather than loosen the rule.
- `grep -P` is unavailable in this Git Bash (non-UTF-8 locale), so the typography scan of the new files was run with a Node one-liner instead; it found no em-dash, en-dash or curly quote.

## Known Stubs

None added by this plan. Only space 103 has a record; the other 17 special spaces still open the missing-record fallback, which is the intentional stub recorded by plan 04-01 and resolved by plans 04-06 to 04-13.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 04-04 can add the reading-level gate and the sign-off generator on top of `shapeOffenders`, and add its "Sign-off sheets" section to `docs/SOURCES.md`.
- Every batch plan extends `READY` in `src/content/questions.test.js` and must pass `shapeOffenders`, V1 to V10 and the QuestionCard tests; plan 04-13 swaps `READY` for the list derived from board.js.
- No blockers.

## Self-Check: PASSED

- Created files exist: src/test-utils/contentRules.js, src/content/questions.test.js, src/QuestionCard.test.jsx, sources/README.md, docs/SOURCES.md.
- Commits exist on HEAD: 8ff6f12, a3cd262, 983e86c (`evaluation-scope --commits-only` lists them).
- `npm test`: 487 passed, 1 skipped; both mutations caught; `single record` printed.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
