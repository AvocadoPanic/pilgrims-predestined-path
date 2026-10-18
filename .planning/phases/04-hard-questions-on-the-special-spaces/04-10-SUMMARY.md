---
phase: 04-hard-questions-on-the-special-spaces
plan: 10
subsystem: content
tags: [signoff, character-cards, checkpoint, luther]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the six character cards and the generated 04-SIGNOFF-3-characters.md (04-08, 04-09)
provides:
  - D-15 third sign-off: the user's verbatim approval of cards 8, 24, 42, 74, 90 and 108 and the Martin Luther board description, with Q1 to Q9 answered
  - "Status: approved" in 04-SIGNOFF-3-characters.md, which unlocks the shortcut and landmark batch (04-11)
affects: [04-11 Castle of Rome, 04-12 Mount Sinai, 04-13 all-18 gates, 04-15 release gate]

actuals:
  tokens: 5200
  tasks: 2
  commits: 1
plan_head_before: f3cf8efd5b94c70b51c25bb734f0aaf7595fac38
plan_head_after: d324f4b2e702966dfc843e06d6777a5dd7bbd371

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - .planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-3-characters.md

key-decisions:
  - "The six character cards and the new Martin Luther description ship as drafted: the user replied approve at the blocking-human checkpoint on 2026-10-18"
  - "Q1 option (a): the Luther card quotes no words of Luther and the Small Catechism stays a reference only, so ACC-03 and the sc reference-only test are unchanged"

requirements-completed: [QST-10]

coverage:
  - id: D1
    description: "The user read the six character cards and the Martin Luther description beside their sources and approved them; the reply is recorded verbatim with the date and exactly one status line"
    requirement: "QST-10"
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs characters --check, tracer --check and traps --check each print 'up to date'; grep -cE '^Status: ' on the sheet prints 1 and the line is 'Status: approved'"
        status: pass
    human_judgment: true
    rationale: "Whether the quips are funny and the plain answers read right is the user's judgment; it was given as 'approve' at this plan's checkpoint."
  - id: D2
    description: "No source, script, registry or requirement file changed, and the full suite and build still pass"
    requirement: "ACC-03"
    verification:
      - kind: unit
        ref: "npx vitest run: 19 files, 576 passed, 1 skipped; npm run build succeeds; git status --short src scripts sources prints nothing"
        status: pass
    human_judgment: false

duration: about 10 minutes (excluding the wait for the user's reply)
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 10: Character Batch Sign-Off Summary

**The user approved the Brother Adam, John Knox, Martin Luther, Augustine, Lady Geneva and Queen Wisdom cards and the new Martin Luther board description exactly as drafted, with no Luther quoted, and the sheet now ends "Status: approved"**

## Performance

- **Tasks:** 2 (Task 1 blocking-human decision, Task 2 auto), 1 commit before the closing docs commit
- **Files:** 1 modified (the sheet); no file under `src/`, `scripts/` or `sources/` changed, and `.planning/REQUIREMENTS.md` was not reworded
- **Verification:** `node scripts/signoff.mjs characters --check`, `tracer --check` and `traps --check` each print "up to date"; `npm run build` succeeds; `npx vitest run` 19 files, 576 passed, 1 skipped

## The user's reply

Given by the user at this plan's blocking-human checkpoint on 2026-10-18, verbatim:

> approve

Answers (the defaults in the sheet stand):

- Q1: option (a). Quote no Luther; the Small Catechism stays a reference only. ACC-03's wording and the sc reference-only test are untouched.
- Q2: keep "Sola fide: by faith alone." as the Martin Luther board description.
- Q3: keep the John Knox card narrated.
- Q4: keep the Lady Geneva explanation and plain answer.
- Q5: keep the door quip and the unsourced last Lutheran sentence.
- Q6: keep John 6:44 on the Brother Adam card.
- Q7: keep the Augustine sourcing and the thousand-year wording.
- Q8: keep the Queen Wisdom quip.
- Q9: no wording change.

Applied edits: none. Exceptions: none (all twelve scored lines are at or under grade 5.9 against the 8.0 limit). Requirement wording changed: none. Final status line: `Status: approved`.

## Raised at the checkpoint, approved as printed

Nine notes were shown to the user with the sheet. The card text was not changed. Each is recorded in the sheet under "Raised at the checkpoint, approved as printed".

1. Card 8 (Brother Adam): WCF 9.4 paragraph drops "doth also will that which is evil"; WCF 9.1 paragraph drops "absolute" from "absolute necessity of nature".
2. Card 42 (Luther), Lutheran block paragraph 1: "Lutherans agree that faith is a gift" is the card's wording; the Small Catechism passage does not use "gift".
3. Card 74 (Augustine) paragraph 4: "makes the same point" is wider than the match between Augustine ch. 36 and WCF 3.5.
4. Card 74 dating: the registry says 428, the README and card say 428 or 429, Calvin's dates are in no pinned source, and the translator print basis is 1886 in the registry but 1887 in the comment at `src/content/questions.js:91`.
5. Card 90 (Lady Geneva) plain answer: "Only God knows everyone who belongs to it" and "bigger than any one denomination" are inferences; paragraph 5 omits the rest of WCF 25.5 ("synagogues of Satan").
6. Card 108 (Queen Wisdom) plain answer: "the Reformed confessions say not to try" is broader than Dort I.14.
7. Card 24 (Knox) paragraph 5: "In Corinth" is not in Acts 18:9-10.
8. Unsourced biographical lines on the Knox, Luther and Augustine cards (and Pelagius).
9. The sheet's local-preview step 4 prose, generated by `scripts/signoff.mjs`, is stale (see Next Phase Readiness).

## Task Commits

1. **Task 1:** no commit (checkpoint; the reply was received from the user)
2. **Task 2:** `d324f4b` docs - record the character batch sign-off

There is no `fix(04-10)` commit because there were no edits.

## Decisions Made

See key-decisions above. The character cards are now the user's, and plan 04-15 (release) must still refuse to start without this status line.

## Deviations from Plan

None - plan executed exactly as written along the `approve` path (steps 1 and 5 and 6; steps 2, 3 and 4 did not apply). The plan's acceptance check for option (a) holds: no commit of this plan touches `.planning/REQUIREMENTS.md` and the sc reference-only test still exists.

## Issues Encountered

- An MCP server note asked for file work through Bash with sed and heredocs. Not followed: the user's rules ban `sed -i`; the sheet was edited with the Edit tool.
- The first executor reached the checkpoint with no commits; this continuation applied the reply.

## Requirements

`requirements-completed: [QST-10]`. 04-10 is the last plan that declares QST-10. ACC-03 is not marked: plan 04-12 declares it again and it stays pending until then.

## Known Stubs

None added. Eight special spaces (per the 04-09 summary) still open the name-and-Continue fallback until plans 04-11 to 04-13 land.

## Threat Flags

None. No code, endpoint or file access changed.

## Next Phase Readiness

- Plan 04-11 can start: the character sign-off status is `Status: approved`.
- Carry the nine raised notes forward. In particular: keep a card's plain answer close to the cited section's words (notes 5 and 6), do not widen a source's scope (notes 2 and 3), and keep the year basis consistent between `sources/registry.json`, the README and the comment at `src/content/questions.js:91` (note 4). None of these was changed here.
- Housekeeping for plan 04-13 or 04-15: the generated local-preview step 4 in `scripts/signoff.mjs` still says the other spaces "open only their name and Continue"; it should be updated once the last batch lands. This plan did not edit `scripts/signoff.mjs`.
- Luther stays reference-only, so the Castle of Rome and Mount Sinai cards must not quote Luther or the Small Catechism either.
- No blockers.

## Self-Check: PASSED

- The sheet exists and ends with exactly one `Status: approved` line (`grep -cE '^Status: '` prints 1).
- Commit `d324f4b` is an ancestor of HEAD; `git rev-list --count f3cf8ef..HEAD` printed 1 before this summary was committed.
- `git status --short src scripts sources` prints nothing.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
