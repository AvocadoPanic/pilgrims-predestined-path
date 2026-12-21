---
phase: 07-your-translation-even-offline
plan: 13
subsystem: content-notes
tags: [bible, translations, difference-note, net-designation, acc-01, bib-04, react, vitest]
requires:
  - phase: 07
    provides: "07-05: translations.js registry, NET_LINK, verseText; 07-06 and 07-07: verse stores and the translation-neutral prose test; 07-10 and 07-11: the NET label anchor and NeedsInternet; 07-12: copy.js BIBLE exports and the OWNED scan"
provides:
  - "copy.js DIFFERENCES: heading, three notes (Acts 13:48, Romans 9:22, 1 Timothy 2:4), parts(note) and line(note)"
  - "QuestionCard DifferenceNote (data-diff-note), rendered after the verse block and before Talk it over on every card whose Go deeper cites or shows one of the three verses"
  - "differences.test.js: phrase-in-stored-verse proof, grouping, join, picker order, NET designation and copy rules, plus per-card render checks over the real content"
  - "QuestionCard.allCards.test.jsx: BIB-04 gate over every QUESTIONS and POOL card in the NET, and a stored-text check in all three translations"
  - "verify.test.js: ACC-01 verification-record gate for every shown verse and every note phrase (store meta plus cross-check entry)"
affects: [07-14 D-13 sign-off sheet (the three lines and the reworded 1 Timothy why sentence), 07-15 and 07-16 (copy.js and QuestionCard.jsx owners)]
actuals:
  tokens: 11000
  tasks: 3
  commits: 3
plan_head_before: 4d587ab398fba088d605156a6f8055ace45ed162
plan_head_after: e5c95f2579d10686060211e3b25223eb60eb9ace
tech-stack:
  added: []
  patterns:
    - "copy.js has no import, so the NET designation is a plain { net: true } marker that the card renders as the verse label's linked (NET)"
    - "Phase-wide gates written as pure offender helpers inside the test file, each proved by doctored inputs that name the card or reference and never print verse text"
key-files:
  created:
    - src/content/differences.test.js
    - src/QuestionCard.allCards.test.jsx
  modified:
    - src/content/copy.js
    - src/content/copy.test.js
    - src/QuestionCard.jsx
    - src/QuestionCard.test.jsx
    - src/content/verify.test.js
key-decisions:
  - "The 1 Timothy 2:4 why sentence was reworded because the UI-SPEC wording reads at grade 10 and the plan's readability rule caps it at 8.0. New text: 'Each word can mean every person or people of every kind, and that is what this card asks.' (grade 7.2, one sentence, same meaning). It goes to the user on the D-13 sheet."
  - "The offline label after a NET anchor in an inline quote sits after the closing parenthesis and span, so the allCards offline check accepts an optional ')' and '</span>' between the anchor and the label; the 07-10 markup is unchanged."
  - "Cards are rendered in their answered quiz view when they carry a valid quiz, so the notes on the other options (which can quote NET words) are inside the BIB-04 count as well as Go deeper."
requirements-completed: [BIB-06, BIB-04]
coverage:
  - id: D1
    description: "Each of Acts 13:48, Romans 9:22 and 1 Timothy 2:4 has a fixed 'Where translations differ' block in Go deeper on every card that cites or shows it (q17, pool.mirror-images, pool.hell-for-no-reason, pool.want-all-saved), identical in BSB, KJV and NET, and no other card renders one"
    requirement: BIB-06
    verification:
      - kind: unit
        ref: "src/content/differences.test.js (every card that cites or shows one of the three verses renders exactly that note)"
        status: pass
      - kind: unit
        ref: "src/QuestionCard.test.jsx (the note on the scripture card)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every quoted phrase is in that translation's stored verse text, case-insensitively; groups follow picker order and join 'A', 'A and B', 'A, B and C'"
    requirement: BIB-06
    verification:
      - kind: unit
        ref: "src/content/differences.test.js (phrase check, grouping, order)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every NET quotation on every card (verse block, inline quote, NET group of a note) is followed by one linked '(NET)' to netbible.org, before the next quotation, with the offline label while offline; a doctored card or note is reported by name"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/QuestionCard.allCards.test.jsx (every NET quotation on every card is followed by a linked (NET))"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every verse a card can show and every note phrase has a verification record: store meta (edition, URL, retrievedAt) plus crosscheck.json entry (source, URL, checkedOn, hash per reference)"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/content/verify.test.js (every verse the cards can show and every difference-note phrase has a verification record)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The three lines and why sentences are funny where the voice allows, theologically fair and approved wording"
    requirement: BIB-06
    verification: []
    human_judgment: true
    rationale: "Final wording is approved by the user on the D-13 sheet (plan 07-14); no test judges tone or fairness."
duration: 25 min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 13: Where translations differ Summary

**A fixed "Where translations differ" note now sits in Go deeper on the four cards that use Acts 13:48, Romans 9:22 and 1 Timothy 2:4, each phrase proved against the stored BSB, KJV and NET text and each NET group followed by the linked "(NET)", with phase-wide gates that fail the build if any NET quotation lacks its link or any shown verse or note phrase lacks its verification record.**

## Performance

- **Duration:** about 25 min
- **Tasks:** 3 of 3
- **Commits:** 3 (Task 1 tracer, Task 2, Task 3)
- **Files:** 2 created, 5 modified

## Accomplishments

- `copy.js` `DIFFERENCES`: heading, the three notes, `parts(note)` (strings plus `{ net: true }` markers) and `line(note)` (plain text with "(NET)"). The lines read exactly: `Acts 13:48: "appointed" in BSB and NET (NET); "ordained" in KJV.`, `Romans 9:22: "prepared for destruction" in BSB and NET (NET); "fitted to destruction" in KJV.`, `1 Timothy 2:4: "everyone" in BSB; "all men" in KJV; "all people" in NET (NET).`
- `QuestionCard.jsx`: `deeperRefs(card)` reads the scripture segments of the deeper and comparison bodies plus the verse block; `DifferenceNote` renders after the verse block and before Talk it over with the compare block's treatment, the marker rendered as the verse label's NET anchor (href `NET_LINK`, `_blank`, `noopener noreferrer`) followed by `NeedsInternet`. It takes no translation prop.
- Claims checked against the committed stores: BSB and NET both read "appointed" (Acts 13:48) and "prepared for destruction" (Romans 9:22); KJV reads "ordained" and "fitted to destruction"; 1 Timothy 2:4 reads "everyone" (BSB), "all men" (KJV), "all people" (NET). The note text also repeats no five-word run from any one translation (translationNeutral rule).
- `differences.test.js`: phrase-in-store proof, partition of the three ids, grouping and join cases (one group of three, two, one, lone NET), semicolon join and final period, NET designation helper with doctored builders, picker-order helper with doctored notes, copy rules (ASCII, retired phrases, status words, reading level, one sentence, no other translation named, no ranking words, no Greek or Hebrew, phrases not verses) and per-card render checks over the real content in all three translations.
- `QuestionCard.allCards.test.jsx`: every QUESTIONS and POOL card rendered in the NET with Go deeper open (answered quiz view when the card has a quiz). Counts NET quotations (verse blocks, inline quotes, NET note groups) against linked "(NET)" anchors, checks order and the offline label, flags unlinked "(NET)" text, and checks all three translations show their stored text with no fallback. Doctored cases: lost verse-label anchor, dropped note marker, wrong href, missing stored text.
- `verify.test.js`: `verificationOffenders` and a describe naming "store meta plus cross-check entry"; doctored cases for a note ref in no store, an empty edition, a missing cross-check entry, a future date, a dropped hash and an absent phrase.

## Task Commits

1. **Task 1 (tracer): Acts 13:48 note with its linked (NET), proved against the stores** - `071da54` (feat)
2. **Task 2: all three notes on every card that uses them, grouping, join and copy rules** - `a44ea4b` (test)
3. **Task 3: BIB-04 and ACC-01 phase-wide gates** - `e5c95f2` (test)

**Plan metadata:** the docs commit that follows this file.

## Verification

- Task 1 gate: `npx vitest run src/content/differences.test.js src/QuestionCard.test.jsx src/content/copy.test.js` passed (3 files, 423 tests). Tracer re-run end to end before expanding.
- Task 2: `npx vitest run src/content src/QuestionCard.test.jsx` passed (14 files, 965 tests).
- Task 3: `npx vitest run src/QuestionCard.allCards.test.jsx src/content/verify.test.js src/content/differences.test.js` passed (3 files, 129 tests).
- `npm test`: 83 files passed, 2901 tests passed, 1 skipped, no flake this run.
- Acceptance: `grep -c "data-diff-note" src/QuestionCard.jsx` 1; `grep -c "DIFFERENCES" src/content/copy.js` 2; `grep -c "netbible.org" src/QuestionCard.allCards.test.jsx` 2; `grep -c "crosscheck.json" src/content/verify.test.js` 2.

## TDD Gate Compliance

The plan is `type: execute` and `workflow.tdd_mode` is not set, as in 07-04 through 07-12, so no classifier record was written. Task 2 was run test first: of its new cases, one failed on the planned assertion (the 1 Timothy 2:4 why sentence at grade 10 against the 8.0 limit) and one failed on a defect in the test's own designation walker (it assumed one string per group; the builder merges adjacent text). The walker was rewritten; the why sentence was reworded (deviation 1). The other Task 2 and Task 3 cases pass at first run because Task 1 had built the component and the gates are tests only; their ability to fail is shown by the doctored cases in the same files. No separate RED commit exists; this is recorded here for the end-of-phase review.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 1 Timothy 2:4 why sentence failed the reading-level rule**
- **Found during:** Task 2
- **Issue:** the UI-SPEC sentence ("Each word can be heard as every single person or as people of every kind, which is the very thing this card is about.") scores grade 10; the plan's behavior list requires at or under READABILITY_MAX (8.0).
- **Fix:** reworded to "Each word can mean every person or people of every kind, and that is what this card asks." (grade 7.2, one sentence, same meaning). The Acts (5.8) and Romans (7.8) sentences are unchanged. The user sees the change on the D-13 sheet.
- **Files modified:** src/content/copy.js, src/content/copy.test.js
- **Commit:** a44ea4b

**2. [Rule 3 - Blocking] copy.test.js edited in Task 1**
- **Found during:** Task 1 verify
- **Issue:** `flattenCopy` throws for any copy function without sample arguments, so the new `parts` and `line` functions failed the whole file; the plan lists copy.test.js for Task 2 only.
- **Fix:** added `parts` and `line` samples and the DIFFERENCES import to copy.test.js in the Task 1 commit.
- **Commit:** 071da54

**3. [Rule 1 - Bug] A code comment held the owned label "Go deeper"**
- **Found during:** Task 1 verify
- **Issue:** `copy.test.js` forbids the string in QuestionCard.jsx, comments included.
- **Fix:** the comment now says "deeper panel".
- **Commit:** 071da54

**Total deviations:** 3 auto-fixed. **Impact:** none on scope; one copy sentence changed and needs D-13 approval.

## Decisions Made

- See key-decisions above: the reworded sentence, the offline-label check shape, and the answered-quiz-view render for the BIB-04 count.

## Issues Encountered

None in the final run. The inline-quote offline label sits after the closing parenthesis of the label (07-10 markup), which the first version of the allCards offline check did not allow; the check was corrected, not the markup.

## Known Stubs

None.

## Threat Flags

None. T-07-24: every phrase is proved against the stored verse and the stores are cross-checked (07-02). T-07-33: the allCards gate and the ACC-01 describe fail on a missing link or record. T-07-34: the note's anchor is the verse label's anchor, href from `NET_LINK`, `_blank` with `noopener noreferrer`.

## Next Phase Readiness

07-14 can put the three lines and the reworded 1 Timothy why sentence on the D-13 sheet, with a note that the "(NET)" after each NET group is there because NET's terms ask for it after every quotation. `DIFFERENCES.line(note)` gives the sheet its exact text.

## Self-Check: PASSED

- FOUND: src/content/differences.test.js, src/QuestionCard.allCards.test.jsx
- FOUND commits: 071da54, a44ea4b, e5c95f2
