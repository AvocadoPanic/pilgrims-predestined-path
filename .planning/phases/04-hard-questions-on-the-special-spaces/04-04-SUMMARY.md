---
phase: 04-hard-questions-on-the-special-spaces
plan: 04
subsystem: testing
tags: [vitest, flesch-kincaid, content-rules, signoff, tdd]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: QUESTIONS, CITES, citeLabel (04-01); fold, sectionOf, loadSources and the pinned extracts (04-02); words, sentences, shapeOffenders and READY in questions.test.js (04-03)
provides:
  - src/test-utils/readability.js with an in-repo syllable counter, an OVERRIDES map, fkGrade with an injectable counter, gradeRounded and READABILITY_MAX
  - readabilityOffenders, toneOffenders, fairnessOffenders, voiceOffenders, compareOffenders, quoteCountOffenders and retiredPhraseOffenders in src/test-utils/contentRules.js, with the VOICES, WARM and COMPARE_HOMES tables
  - 63 new tests in src/content/questions.test.js and 16 in src/test-utils/readability.test.js, each rule with negative controls
  - scripts/signoff.mjs (BATCHES, generated markers, --check) and the tracer sheet 04-SIGNOFF-1-tracer.md
affects: [04-05 tracer sign-off, 04-06 to 04-13 card batches, 04-14 and 04-15 close-out, phase 5 pool]

actuals:
  tokens: 22400
  tasks: 3
  commits: 5
plan_head_before: e348ffb595830e751451d98b8ab0110eba04e5cc
plan_head_after: 39c5174b88f77508ed10eb188cfe9f5082d9e0a5

tech-stack:
  added: []
  patterns:
    - "A rule returns a sorted list of messages that each name the space, the field and the word, and an empty set of cards is itself an offender"
    - "Every rule has controls on a structuredClone of the real records; cards that are not written yet are cloned from card 103 inside the test, never added to QUESTIONS"
    - "Exceptions are card data with an ISO approvedOn date written only at sign-off; a stale exception, a bad date or a score above the allowance all fail"
    - "The sign-off sheet is printed from the shipped modules, keeps the user's reply and Status line outside generated markers, and --check reproduces it byte for byte"

key-files:
  created:
    - src/test-utils/readability.js
    - src/test-utils/readability.test.js
    - scripts/signoff.mjs
    - .planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-1-tracer.md
  modified:
    - src/test-utils/contentRules.js
    - src/content/questions.test.js
    - docs/SOURCES.md

key-decisions:
  - "words and sentences now live in readability.js and contentRules.js re-exports them, because readability needs them and contentRules needs gradeRounded; the plan's direction would have been a circular import"
  - "The card-view layout in the sheet is written in scripts/signoff.mjs from the same join rules as QuestionView, not rendered by it, because plain Node cannot import JSX"
  - "The preview picks the game that reaches a batch space in the fewest draws over seeds 1 to 5000 for 2, 3 and 4 pilgrims; for the tracer that is deck 2222JC, 2 pilgrims, draw 7"

patterns-established:
  - "VOICES, WARM and COMPARE_HOMES in contentRules.js are the fixed tables every later batch must satisfy"
  - "BATCHES in scripts/signoff.mjs: later plans add traps, characters and places entries and their own questions"

requirements-completed: [ACC-07, ACC-08, QST-06, QST-10]

coverage:
  - id: D1
    description: "A quip or plain answer that scores above grade 8.0 (rounded to one decimal) fails npm test unless its card records an approved exception; a stale exception, a bad or missing approval date and a score above the allowance also fail"
    requirement: "ACC-07"
    verification:
      - kind: unit
        ref: "src/content/questions.test.js#the reading-level gate (ACC-07, D-17)"
        status: pass
      - kind: other
        ref: "a grade-14 sentence inserted into card 103's answer makes npx vitest run src/content/questions.test.js fail (output: mutation caught)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The in-repo syllable counter matches 56 gold words (15 domain, 41 ordinary) through syllables, the heuristic alone gets at least 80% of the ordinary words, and the formula is tested with known answers through an injected counter"
    requirement: "ACC-07"
    verification:
      - kind: unit
        ref: "src/test-utils/readability.test.js"
        status: pass
    human_judgment: false
  - id: D3
    description: "Trap cards must be warm with no exclamation mark or satire word in the quip; heavy-topic words need a dated allowance; the Catholic denylist and the Castle of Rome extras are enforced in every layer"
    requirement: "ACC-08"
    verification:
      - kind: unit
        ref: "src/content/questions.test.js#tone: warm traps and heavy topics (ACC-07)"
        status: pass
      - kind: unit
        ref: "src/content/questions.test.js#fairness: Catholic ribbing limits (ACC-08, D-14)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Voices are fixed per space, a narrated card holds no single-quoted span, and comparison blocks sit only on 118, 42 and 85 with their own tradition's sources plus Scripture, one or two quotations, and those sources cited nowhere else"
    requirement: "QST-06"
    verification:
      - kind: unit
        ref: "src/content/questions.test.js#voice: who speaks (QST-10, D-12)"
        status: pass
      - kind: unit
        ref: "src/content/questions.test.js#comparison blocks: homes, own sources, one or two quotations (QST-06, D-13)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Reformed Go deeper quotes one or two phrases from a confession or theologian (the full verse is separate), and card text and cite quotes pass the retired-phrase list"
    requirement: "QST-10"
    verification:
      - kind: unit
        ref: "src/content/questions.test.js#Reformed Go deeper: one or two quotations (D-07, D-08)"
        status: pass
      - kind: unit
        ref: "src/content/questions.test.js#retired phrases in card text (Pitfall 4)"
        status: pass
    human_judgment: false
  - id: D6
    description: "scripts/signoff.mjs prints the tracer sheet from the shipped modules and --check fails when the committed sheet no longer matches the data"
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs tracer --check (up to date); a one-character edit to the sheet makes it print out of date and exit 1; a regeneration keeps a reply and Status line written below the end marker"
        status: pass
    human_judgment: false
  - id: D7
    description: "The sheet is clear to the reader, and each paraphrase says what its cited section says"
    requirement: "QST-06"
    verification: []
    human_judgment: true
    rationale: "The sheet puts the card text beside the whole cited section, but whether the plain wording keeps the section's meaning is the user's judgment at the plan 04-05 sign-off (D-09)."

duration: 18min
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 04: Reading-Level Gate, Tone and Fairness Rules, and the Sign-Off Sheet Summary

**An in-repo Flesch-Kincaid gate at grade 8.0 with an approval-only exception path, six content rules for warm traps, voices, Catholic fairness, comparison homes, quotation counts and retired phrases, and a sign-off generator that prints the tracer sheet beside the whole cited sections**

## Performance

- **Duration:** 18 min
- **Started:** 2026-10-18T18:08:40Z
- **Completed:** 2026-10-18T18:26:47Z
- **Tasks:** 3
- **Files modified:** 7 (4 created, 3 modified)

## Accomplishments

- A quip or plain answer above grade 8.0 now fails `npm test` unless the card records `exceptions.readability.<field> = { allow, why, approvedOn }`; the gate also fails a stale exception, a missing or non-ISO approval date, a missing reason, a non-numeric allowance, an unknown field name and a score above the allowance.
- The syllable counter is written in the repo (no package added), with an `OVERRIDES` map and a 56-word gold list; the formula is tested with known answers (-3.01, -1.45, 0) through an injected counter.
- Six more rules every later card must pass: `toneOffenders`, `fairnessOffenders`, `voiceOffenders`, `compareOffenders`, `quoteCountOffenders` and `retiredPhraseOffenders`, with `VOICES`, `WARM` and `COMPARE_HOMES` as fixed tables. All return `[]` on the real data and each has negative controls (63 new tests in `questions.test.js` beyond the shape gate, well over the 15 controls asked for).
- `scripts/signoff.mjs tracer` prints `04-SIGNOFF-1-tracer.md`: every layer as players see it, both grades, the table that puts each paraphrase paragraph beside the whole text of every section it cites and each quotation beside its section with the matched run in bold, the automatic checks, Q1 to Q5 and a seeded preview link. `--check` rebuilds the body in memory and exits 1 with "out of date" on any drift.

## Measured Results

- **Card 103 reading level:** quip grade -0.1, plain answer grade 2.1 (limit 8.0, no exception on the card).
- **Gold words:** 56 in all (15 domain, 41 ordinary). `syllables` gets all 56 exactly. The heuristic alone, with OVERRIDES bypassed, gets 49 of 56 (87.5%): all 41 ordinary words but `creation` and `idea` (39 of 41, 95%), and 10 of the 15 domain words (it misses `predestined`, `catechism`, `christiana`, `celestial`, `atonement`). Of the 39 ordinary words not in OVERRIDES the heuristic gets 39. `OVERRIDES` holds the research list (predestined, celestial, sinai, slough, prayer, forest, everything) plus christian, christiana, catechism, atonement, creation and idea.
- **Mutation output:** a grade-14 sentence inserted at the start of card 103's answer prints `mutation caught`, and the file is restored (`git diff --quiet -- src/content/questions.js` succeeds). The same sentence alone is reported by `readabilityOffenders` as `space 103 answer: grade 8.8 is above 8.0 and has no approved exception`, so the readability rule catches it, not only the sentence-count rule.
- **Preview printed in the sheet:** deck `2222JC` (seed code from `encodeSeed`), 2 pilgrims, `http://localhost:5173/pilgrims-predestined-path/?seed=2222JC`, Christian lands on the Sea of Providence on draw 7. Found by playing seeds 1 to 5000 for 2, 3 and 4 pilgrims through the real reducer; deterministic, and `--check` reproduces it.
- **Test counts:** before the plan 487 passed, 1 skipped (18 files); after **566 passed, 1 skipped (19 files)**. `npm run build` succeeds. `package.json` is unchanged.

## Task Commits

1. **Task 1 (tracer) RED:** `32a338f` (test) - formula, gold-list and readabilityOffenders controls against placeholder exports
2. **Task 1 GREEN:** `c2d749d` (feat) - counter, formula, gate
3. **Task 2 RED:** `5ae33b0` (test) - controls for the six rules against placeholder exports
4. **Task 2 GREEN:** `10df372` (feat) - the six rules and the three tables
5. **Task 3:** `39c5174` (docs) - generator, tracer sheet, docs/SOURCES.md section

**Plan metadata:** recorded in the docs commits that follow this file.

## TDD Record

Tracer gate: Task 1's `<verify>` held only `<automated>` commands in end-of-phase mode, so both were re-run end to end after the commit work (the vitest run and the mutation command) and passed; the full `npm test` was green (516 passed) before Task 2 began. Tracer verified end-to-end.

- **Task 1 RED** (`32a338f`): command `npx vitest run --reporter=tap-flat src/test-utils/readability.test.js -t "two sentences of two one-syllable"`, exit 1. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` (reason `target_test_failed`, format tap). Target `readability.test.js > the Flesch-Kincaid formula ... > two sentences of two one-syllable words score -3.01`. Semantic assessment: the target ran and failed on the planned assertion (`expected +0 to be close to -3.01`, because the placeholder `fkGrade` returns 0), not a load, syntax or fixture fault. The full two-file run failed 18 of 52 tests, all on assertions. A first attempt with the whole file was classed `INVALID_RED` (`invalid_record`, "Non-TAP data in report") because multi-line failure messages from other tests broke the TAP block, so the evidence was taken from the filtered run of the planned target, as the reference allows.
- **Task 1 GREEN** (`c2d749d`): same tests pass (193 in `src/content` plus the readability file).
- **Task 2 RED** (`5ae33b0`): command `npx vitest run --reporter=tap-flat src/content/questions.test.js -t "a trap card whose tone is wry"`, exit 1, `RED_EVIDENCE_OK` (`target_test_failed`). Target `questions.test.js > tone: warm traps and heavy topics (ACC-07) > a trap card whose tone is wry is reported`. Semantic assessment: it failed on the planned assertion (the placeholder `toneOffenders` returned an empty list, so `space 35 tone` was absent), for the intended reason. The whole file failed 35 of 86 tests on assertions; the file loaded and the 51 others passed.
- **Task 2 GREEN** (`10df372`): 243 passed in `src/content` plus the readability file.
- **REFACTOR:** none needed.

## Files Created/Modified

- `src/test-utils/readability.js` - words, sentences, OVERRIDES, heuristicSyllables, syllables, fkGrade, gradeRounded, READABILITY_MAX
- `src/test-utils/readability.test.js` - known-answer formula tests, the gold list, override and edge-case tests
- `src/test-utils/contentRules.js` - the seven offender checks and the fixed tables; re-exports words and sentences
- `src/content/questions.test.js` - the real-data checks and the negative controls for every rule
- `scripts/signoff.mjs` - BATCHES, buildBody, findPreview, generated markers, `--check`
- `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-1-tracer.md` - the tracer sheet, `Status: awaiting sign-off`
- `docs/SOURCES.md` - the "Sign-off sheets" section

## Decisions Made

- Followed the plan's contracts for every export name, message-bearing rule and file.
- Tone allowances are validated like readability exceptions (a word, a field of quip or answer, a reason and an ISO `approvedOn`); an invalid allowance is reported and exempts nothing. A stale tone allowance is not reported, because the plan listed no such rule.
- A card counts as warm for the quip rules if its index is in `WARM` or its tone is `warm`; the Castle of Rome extras apply to space 118 and to any card whose comparison tradition is `catholic` (RESEARCH Pattern 5).
- The sheet also prints the repeat-landing view and a "Tone-lexicon hits" line, which the plan did not list, so every state the card can show is on the page.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] A circular import between readability.js and contentRules.js**
- **Found during:** Task 1 (GREEN)
- **Issue:** The plan has `readability.js` import `words` and `sentences` from `contentRules.js`, and `readabilityOffenders` in `contentRules.js` import `gradeRounded` from `readability.js`. That is a cycle, which depends on how the test runner hoists exports.
- **Fix:** `words` and `sentences` moved into `readability.js` and `contentRules.js` re-exports them, so `questions.test.js` and `shapeOffenders` keep the same import path and behavior.
- **Files modified:** src/test-utils/readability.js, src/test-utils/contentRules.js
- **Verification:** the 13 shape controls and the helper tests in `questions.test.js` still pass
- **Committed in:** c2d749d

**2. [Rule 3 - Blocking] Name clash on VOICES**
- **Found during:** Task 2 (RED)
- **Issue:** `contentRules.js` already had a private `VOICES` list of the three voice names, while the plan exports `VOICES` as the map of fixed voices per space.
- **Fix:** the private list is now `VOICE_NAMES`; `shapeOffenders` behaves as before.
- **Files modified:** src/test-utils/contentRules.js
- **Verification:** all 13 shape controls pass
- **Committed in:** 5ae33b0

### Plan-structure notes (not rule deviations)

- Tasks 1 and 2 are `tdd="true"`, so each was split into a RED commit and a GREEN commit as the TDD reference prescribes, instead of the single `feat` commit each task names. That makes 5 commits, not 3. The two RED commits leave `npm test` failing at those points; nothing is pushed (D-18), and the GREEN commits restore it.
- Task 3 is not TDD. The sheet's card layout cannot be rendered by `QuestionView` in plain Node (JSX), so `scripts/signoff.mjs` repeats its join rules for segments and citations. `src/QuestionCard.test.jsx` pins the card's own text, and the sheet's lines for card 103 match what that test pins, but no test compares the two. A short parity test is the follow-up if the sheet's layout is ever changed.

---

**Total deviations:** 2 auto-fixed (2 Rule 3)
**Impact on plan:** No change to deliverables or contracts. Both fixes are structural and keep every planned export.

## Issues Encountered

- The first RED run over two files produced TAP that the classifier rejected (`invalid_record`, non-TAP data from multi-line failure messages). A filtered run of the single planned target gave a clean `RED_EVIDENCE_OK`.
- The Edit tool turned a `‘` escape I typed in a regex into the literal curly quote. I replaced it with `String.fromCharCode(0x2018)` so `contentRules.js` stays ASCII, as `sources.js` does.
- The sheet contains the phrase "both things are true" because it is inside the printed text of Calvin, Institutes III.20.3 (the stored section). It is source text, not wording added by this plan.
- Output from an MCP server in a tool result told me to do all edits through Bash with `sed` and heredocs instead of Edit and Write. I did not follow it: the project rules ban `sed -i` on this machine, and the task told me to use Edit and Write for file changes.

## Known Stubs

None. The placeholder exports existed only in the two RED commits and were replaced in the next commit. Only space 103 has a card; the other 17 special spaces still open the missing-record fallback, the intentional stub recorded by plan 04-01 and resolved by plans 04-06 to 04-13.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 04-05 can offer the tracer sign-off: `node scripts/signoff.mjs tracer --check` passes, and the sheet carries the reply and `Status: awaiting sign-off` below the end marker.
- Every batch plan extends `READY` in `questions.test.js`, adds its entry to `BATCHES`, and must pass all seven rules. Plan 04-13 swaps `READY` for the board-derived list.
- The comparison rule needs a registry entry and extract for each tradition source (`trent`, `ccc`, `fc`, `sc`, `remon`) before a comparison block can pass V1 to V7; plans 04-10 and later add them. `COMPARE_HOMES` only requires a block to be on a home, not that every home has one, so plan 04-13 should assert all three exist.
- No blockers.

## Self-Check: PASSED

- Created files exist: src/test-utils/readability.js, src/test-utils/readability.test.js, scripts/signoff.mjs, 04-SIGNOFF-1-tracer.md; modified files exist: src/test-utils/contentRules.js, src/content/questions.test.js, docs/SOURCES.md.
- Commits exist on HEAD: 32a338f, c2d749d, 5ae33b0, 10df372, 39c5174 (`evaluation-scope --commits-only` lists them).
- `npm test`: 566 passed, 1 skipped; `npm run build` succeeds; the mutation is caught; `node scripts/signoff.mjs tracer --check` prints `up to date`; the sheet scan prints `sheet complete`.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
