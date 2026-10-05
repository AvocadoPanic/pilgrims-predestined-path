---
phase: 03-honest-copy-on-a-tested-engine
plan: 07
subsystem: content
tags: [copy, sign-off, d-13, accuracy]
status: complete
requires:
  - phase: 03-honest-copy-on-a-tested-engine
    provides: "Rewritten copy, ANCHORS, EPIGRAPH_SOURCE and the phrase guard (03-06)"
provides:
  - "03-COPY-SIGNOFF.md: old-versus-new sheet for all Phase 3 player-facing copy, the user's verbatim reply and 'Status: approved'"
affects: [03-08, 04]
actuals:
  tokens: 9000
  tasks: 3
  commits: 2
plan_head_before: d066613cd77edefda95433c96599e71b2b0a65b7
tech-stack:
  added: []
  patterns: []
key-files:
  created:
    - .planning/phases/03-honest-copy-on-a-tested-engine/03-COPY-SIGNOFF.md
  modified: []
key-decisions:
  - "D-13 satisfied: the user replied 'Approve' in chat at the blocking-human checkpoint; the drafted copy ships as written and every default stands"
  - "Q1: 'Path of Election' and its shortcut message stay; Phase 4 owns the special-space content pass"
  - "Q2: confession anchors stay off screen, in the unrendered ANCHORS export only"
  - "Q3: Play Again stays 'Play Again (God ordains the means; you are the means)'"
requirements-completed: []
coverage:
  - id: D1
    description: "The user saw every changed or added line of player-facing copy, old and new, with anchors and verified source wording, before any push"
    requirement: ACC-05
    verification:
      - kind: other
        ref: ".planning/phases/03-honest-copy-on-a-tested-engine/03-COPY-SIGNOFF.md (Table 1, Table 2, Questions Q1 to Q6)"
        status: pass
    human_judgment: true
    rationale: "Sign-off is the user's own judgment; recorded verbatim as 'Approve' on 2026-10-05"
  - id: D2
    description: "No source file changed at sign-off and the suite stays green"
    verification:
      - kind: unit
        ref: "npm test: 15 files, 340 passed, 1 skipped"
        status: pass
---

# Phase 3 Plan 07: D-13 Copy Sign-Off Summary

The D-13 sign-off sheet was prepared from the code as it stands, the user approved the drafted copy as written, and the reply and defaults are recorded in `03-COPY-SIGNOFF.md`, which now ends "Status: approved". No source file changed.

## What was done

- **Task 1 (ba5a930):** built `03-COPY-SIGNOFF.md` from `git show 04ee760:src/App.jsx` (old) and `src/content/copy.js` (new): 15 changed-line rows, 4 added-line rows, the D-16 epigraph record, the D-17 TULIP check, Q1 to Q6, the 03-06 flags, the retired-phrase list and local preview steps.
- **Task 2 (checkpoint, blocking-human):** the user replied in chat on 2026-10-05, verbatim: **"Approve"**. Per the sheet's "How to answer", that selects the defaults.
- **Task 3 (0c9be8f):** recorded the reply, the date and the answers in the sheet; set the final line to "Status: approved". Apply-edits step skipped because the reply was "approve".

## The reply and the answers

Reply, verbatim: `Approve`

| Question | Answer (default selected) |
|----------|---------------------------|
| Q1 | Keep "Path of Election" and its message (option a, with option c's note: Phase 4 owns the special-space pass) |
| Q2 | Anchors stay off screen |
| Q3 | Keep "Play Again (God ordains the means; you are the means)" |
| Q4 | No other line changes |
| Q5 | No em-dash changes (E1 to E9 stay as legacy wording) |
| Q6 | Keep the current Total Depravity gloss |

Applied edits: none. The final status line is `Status: approved`.

## Deviations from Plan

None. The plan executed as written; the reply was "approve", so Task 3 step 1 applied and no source edit, test exemption or guard change was made.

## Deferred and open items

- **Q1:** "Path of Election" name and the "finds" shortcut message, for Phase 4's special-space content pass.
- **Q5:** nine legacy em-dashes on eight lines of `src/content/copy.js` still render on screen and conflict with the user's global writing rule. The user did not ask for changes, so they stay. The sheet holds proposed replacements E1 to E9 if wanted later.
- **03-06 flags:** the Remonstrant comparisons in the unrendered `ANCHORS` notes are unsourced; the jokes (pawn line, end-screen line, Play Again, lottery line, "Drawing your own card does not count") are approved by this reply but their tone is bounded further in Phase 4; the grade 6 to 8 reading level (ACC-07) was judged by eye, not measured; the Bunyan Slough helper joke was not used.
- **Requirements:** ACC-04, ACC-05 and ACC-06 stay open here. They are still declared by plan 03-08, and `requirements.ready-ids` reports them not ready until it completes, so none are marked complete by this plan.

## Verification

- `npm test`: 15 test files passed, 340 tests passed, 1 skipped.
- `git status --short src` prints nothing; no `fix(03-07)` commit exists.
- `grep -E '^Status: approved$'` on the sheet prints the line, and it is the only `Status:` line.
- The fixture history check (`git log -- src/__fixtures__/legacy-trace.json`, count of non-`test(03-01):` subjects) prints 0, so the fixture was never re-recorded.

## Known Stubs

None.

## Threat Flags

None.

## Self-Check: PASSED

- FOUND: .planning/phases/03-honest-copy-on-a-tested-engine/03-COPY-SIGNOFF.md
- FOUND commits: ba5a930, 0c9be8f
