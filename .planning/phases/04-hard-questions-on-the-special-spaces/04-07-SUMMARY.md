---
phase: 04-hard-questions-on-the-special-spaces
plan: 07
subsystem: content
tags: [signoff, trap-cards, checkpoint, warm-tone]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the three trap cards and the generated 04-SIGNOFF-2-traps.md (04-06)
provides:
  - D-15 second sign-off: the user's verbatim approval of cards 35, 65 and 98, with Q1 to Q3 answered
  - "Status: approved" in 04-SIGNOFF-2-traps.md, which unlocks the character batch (04-08)
affects: [04-08 character batch, 04-12, 04-13, 04-15 release gate]

actuals:
  tokens: 4200
  tasks: 2
  commits: 1
plan_head_before: 6acd5c2c8e23b00e28f318248357d568fa30cb7f
plan_head_after: a7f82c62e515382c4c6adf213542dddbcdf25cca

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - .planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-2-traps.md

key-decisions:
  - "Trap cards 35, 65 and 98 ship as drafted: the user replied Approve at the blocking-human checkpoint on 2026-10-18"
  - "Q1: keep Schaff's English for the Heidelberg Catechism and the Canons of Dort; Q2: keep the John of the Cross credit line; Q3: no wording change"

requirements-completed: []

coverage:
  - id: D1
    description: "The user read the three trap cards beside their sources and approved them; the reply is recorded verbatim with the date and exactly one status line"
    requirement: "QST-02"
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs traps --check prints 'up to date: 04-SIGNOFF-2-traps.md'; grep -cE '^Status: ' on the sheet prints 1 and the line is 'Status: approved'"
        status: pass
    human_judgment: true
    rationale: "Whether the warm cards read gently to an anxious reader is the user's judgment; it was given as 'Approve' at this plan's checkpoint."
  - id: D2
    description: "No source, script or registry file changed, and the full suite and build still pass"
    requirement: "ACC-07"
    verification:
      - kind: unit
        ref: "npx vitest run: 19 files, 567 passed, 1 skipped; npm run build succeeds; git status --short src scripts sources prints nothing"
        status: pass
    human_judgment: false

duration: about 10 minutes (excluding the wait for the user's reply)
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 07: Trap Batch Sign-Off Summary

**The user approved the Slough of Despond, Dark Night of the Soul and Valley of the Shadow cards exactly as drafted, with the Schaff English for Heidelberg and Dort and the John of the Cross credit kept, and the sheet now ends "Status: approved"**

## Performance

- **Tasks:** 2 (Task 1 blocking-human decision, Task 2 auto), 1 commit before the closing docs commit
- **Files:** 1 modified (the sheet); no file under `src/`, `scripts/` or `sources/` changed
- **Verification:** `node scripts/signoff.mjs traps --check` prints "up to date: 04-SIGNOFF-2-traps.md"; `npm run build` succeeds; `npx vitest run` 19 files, 567 passed, 1 skipped

## The user's reply

Given by the user at this plan's blocking-human checkpoint on 2026-10-18, verbatim:

> Approve

Answers (the defaults in the sheet stand):

- Q1: keep Schaff's English for the Heidelberg Catechism and the Canons of Dort.
- Q2: keep the John of the Cross credit line as worded.
- Q3: no wording changes; no line read as a joke at someone struggling.

Applied edits: none. Exceptions: none (all six scored lines are at or under grade 6.6 against the 8.0 limit). Final status line: `Status: approved`.

## Raised at the checkpoint, approved as printed

Six citation notes were shown to the user with the sheet. The card text was not changed. Each is recorded in the sheet under "Raised at the checkpoint, approved as printed":

1. Card 35 plain answer "faith and love growing": Dort I.12's fruits list omits love (it comes from WCF 18.1 and 18.3), and "growing" is the card's own word; it could invite self-inspection in an anxious reader.
2. Card 35 Go deeper paragraph 3: the long-wait sentence (WCF 18.3) sits before the 18.3 citation.
3. Card 65: WCF 18.4 concerns assurance being shaken, applied to felt faith; Dort V.6 concerns falls into sin rather than dryness.
4. Card 98 paragraph 1: Heidelberg Q26 "evil he sends" is paraphrased as "hardship", next to "never the author of evil" (WCF 5.4), with no bridge.
5. Card 98 paragraph 2: Q28 "no creature" is widened to "nothing".
6. Schaff names no Heidelberg translator, and the Dort English is the abridged Reformed (Dutch) Church in America text with the positive articles only.

## Task Commits

1. **Task 1:** no commit (checkpoint; the reply was received from the user)
2. **Task 2:** `a7f82c6` docs - record the trap batch sign-off

There is no `fix(04-07)` commit because there were no edits.

## Decisions Made

See key-decisions above. The trap cards are now the user's, and plan 04-15 (release) must still refuse to start without this status line.

## Deviations from Plan

None - plan executed exactly as written along the `approve` path (steps 1 and 4 and 5; steps 2 and 3 did not apply).

## Issues Encountered

- An MCP server note asked for file work through Bash with sed and heredocs. Not followed: the user's rules ban `sed -i`; the sheet was edited with the Edit tool.

## Requirements not marked complete

`requirements-completed` is empty on purpose. QST-02 is declared again by plans 04-08, 04-09, 04-12, 04-13, 04-14 and 04-15, and ACC-07 by 04-12 and 04-13, so neither is finished by this plan. The plan's frontmatter lists both, but marking them here would show them complete while 14 of the 18 cards are still unwritten.

## Known Stubs

None added. The 14 other special spaces still open the name-and-Continue fallback (plans 04-08 to 04-13).

## Threat Flags

None. No code, endpoint or file access changed.

## Next Phase Readiness

- Plan 04-08 can start: the trap sign-off status is `Status: approved`.
- Carry the six notes above forward when writing later cards. In particular: keep paraphrases close to the cited section's own words (notes 4 and 5), put a citation after the sentence that rests on it (note 2), and do not widen a confession's scope when applying it (note 3).
- Heidelberg and Dort stay on Schaff's English, so the Cloister card (plan 04-12) uses the same registry entries.
- No blockers.

## Self-Check: PASSED

- The sheet exists and ends with exactly one `Status: approved` line (`grep -cE '^Status: '` prints 1).
- Commit `a7f82c6` is an ancestor of HEAD.
- `git status --short src scripts sources` prints nothing.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
