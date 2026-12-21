---
phase: 07-your-translation-even-offline
plan: 14
subsystem: content-signoff
tags: [d-13, wording-signoff, bible, translations, vitest, checkpoint]
requires:
  - phase: 07
    provides: "07-06 and 07-07: the rewritten card sentences and their before/after tables; 07-12 and 07-13: the credits wording and the three difference notes; 07-03: the offline note"
provides:
  - "07-WORDING-SIGNOFF.md: the D-13 sheet (65 After lines across 30 card blocks, three difference notes with why sentences, offline note, KJV notice, ESV line, regenerated Phase 4 and 5 sheets), closed with the user's reply and Status: approved"
  - "wordingSignoff.test.js: every After line equals or sits verbatim inside a shipped string, every Before line no longer ships, a closed sheet needs a dated quoted reply and exactly one valid Status line"
affects: [07-16 look sign-off (wording is final), 07-17 release (D-13 gate is open)]
actuals:
  tokens: 14000
  tasks: 3
  commits: 3
plan_head_before: 1781e22986c94dc2da099da09f092d34d1d89f1c
plan_head_after: 61755d4f50e0079a9aa4c46636a0ecc6ccde35c0
tech-stack:
  added: []
  patterns:
    - "A sign-off sheet is pinned to the shipped strings by a test that reads its After lines, so approval cannot drift from what ships"
key-files:
  created:
    - .planning/phases/07-your-translation-even-offline/07-WORDING-SIGNOFF.md
    - src/content/wordingSignoff.test.js
  modified: []
key-decisions:
  - "The user replied 'approve' on 2026-12-20; no edits, so no source string changed and the Phase 4 and 5 sheet regeneration was only checked (all eleven batches pass scripts/signoff.mjs --check)."
requirements-completed: [BIB-06, BIB-03, PWA-05]
coverage:
  - id: D1
    description: "Every After line on the D-13 sheet is, verbatim, a string the app ships, and every Before line no longer ships"
    requirement: BIB-06
    verification:
      - kind: unit
        ref: "src/content/wordingSignoff.test.js"
        status: pass
    human_judgment: false
  - id: D2
    description: "The user approved the rewritten sentences, difference notes, offline note, KJV notice and ESV line in writing before anything in Phase 7 is released"
    requirement: BIB-03
    verification: []
    human_judgment: true
    rationale: "Wording approval is the user's own judgment (D-13); the reply is recorded verbatim with its date on the sheet"
duration: 20min
completed: 2026-12-20
status: complete
---

# Phase 7 Plan 14: D-13 wording sign-off Summary

**One blocking wording sheet covering every sentence Phase 7 rewrote, tied by a test to the strings the app ships, and approved by the user on 2026-12-20 with no edits.**

## Performance

- **Duration:** about 20 min of executor time across two sessions, plus the wait for the user's reply
- **Completed:** 2026-12-20
- **Tasks:** 3 (task 2 was the blocking-human checkpoint)
- **Files modified:** 2 created, 0 source strings changed

## Accomplishments

- The D-13 sheet lists 30 card blocks (8 fixed, 22 pool) with Before and After, the three difference notes and their why sentences, the offline note, the KJV notice and the ESV link-out line, and the list of regenerated Phase 4 and 5 sheets.
- `wordingSignoff.test.js` fails when an After line is not a shipped string, when a Before line still ships, or when a closed sheet lacks a dated quoted reply or has more than one Status line (T-07-25).
- The user's reply is recorded verbatim under "Reply" with the date, and the sheet ends with `Status: approved`.

## Task Commits

1. **Task 1: Write the D-13 sheet and the test that ties it to what ships** - `33fc713` (docs)
2. **Task 2: D-13 sign-off** - no commit; the reply was `approve` (2026-12-20)
3. **Task 3: Apply the reply and close the sheet** - `61755d4` (docs)

**Plan metadata:** the commit that adds this SUMMARY and the STATE and ROADMAP updates.

_Note: plan 07-15 ran while this plan waited at its checkpoint, so `0cf850b`, `9ac9a96` and `066fd56` sit between 07-14's own commits. The `commits: 3` figure counts only 07-14's commits (the two above plus the metadata commit); a raw `git rev-list` from `plan_head_before` also counts those three 07-15 commits._

## Files Created/Modified

- `.planning/phases/07-your-translation-even-offline/07-WORDING-SIGNOFF.md` - the sheet, the reply and the status line
- `src/content/wordingSignoff.test.js` - ties the sheet to the shipped strings

## Decisions Made

- Reply was `approve`, so Task 3 applied no edits. The Phase 4 and 5 sheets were checked, not regenerated, because every batch (`tracer`, `traps`, `characters`, `places`, `p5-tracer`, `p5-core`, `p5-fixed-quiz`, `p5-tulip`, `p5-comfort`, `p5-heavy`, `p5-traditions`) already passes `node scripts/signoff.mjs <batch> --check`.

## Deviations from Plan

None - plan executed exactly as written. The plan's `--check` instruction names no batch; the script requires one, so each batch was checked in turn.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Wording is final, so the look sign-off (07-16) can show the approved text.
- Approval releases nothing; the release is plan 07-17 with its own go-ahead.

---
*Phase: 07-your-translation-even-offline*
*Completed: 2026-12-20*
