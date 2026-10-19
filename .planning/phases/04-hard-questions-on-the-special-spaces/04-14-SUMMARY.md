---
phase: 04-hard-questions-on-the-special-spaces
plan: 14
subsystem: content
tags: [signoff, shortcut-cards, landmark-cards, checkpoint, castle-of-rome, path-of-election]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the eight shortcut and landmark cards, the five corrected ANCHORS notes and the generated 04-SIGNOFF-4-places.md (04-11, 04-12, 04-13)
provides:
  - D-15 fourth sign-off: the user's verbatim approval of cards 118, 85, 48, 17, 55, 70, 80 and 127 and the five ANCHORS notes, with Q1 to Q13 answered
  - "Status: approved" in 04-SIGNOFF-4-places.md; all four batch sheets now carry an approval line, which unlocks plan 04-15
affects: [04-15 release gate]

actuals:
  tokens: 6500
  tasks: 2
  commits: 1
plan_head_before: 81eb71b370cfc8ec0c439bc9fb5ceffeec626700
plan_head_after: af25c9894effac779064891bb8cca525d87b93f9

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - .planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-4-places.md

key-decisions:
  - "The eight shortcut and landmark cards and the five ANCHORS notes ship as drafted: the user replied approve at the blocking-human checkpoint on 2026-10-18"
  - "Q3: the space keeps the name Path of Election and its shortcut message; no rename, so no INTENTIONAL_COPY_CHANGES entries and the characterization fixture is untouched"

requirements-completed: [QST-06, ACC-08]

coverage:
  - id: D1
    description: "The user read the eight shortcut and landmark cards and the five corrected ANCHORS notes beside their sources and approved them; the reply is recorded verbatim with the date and exactly one status line"
    requirement: "QST-06"
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs tracer, traps, characters and places --check each print 'up to date'; grep -cE '^Status: ' on the sheet prints 1 and the line is 'Status: approved'; the loop over all four sheets prints 'all four batches approved'"
        status: pass
    human_judgment: true
    rationale: "Whether the Castle of Rome is fair to a practicing Catholic, whether the CCC 1037 paraphrase states the paragraph fairly, and whether the quips are funny are the user's judgment; given as 'approve' at this plan's checkpoint."
  - id: D2
    description: "Satire stays aimed at Calvinists and Catholic and Arminian teaching stays in those traditions' own sources; the user confirmed the Castle of Rome framing, the 'both refuse' sentence and the quip (Q2) and the Remonstrance notes (Q5)"
    requirement: "ACC-08"
    verification:
      - kind: other
        ref: "04-SIGNOFF-4-places.md Q2 and Q5 answers; compareOffenders and fairnessOffenders still pass inside npx vitest run"
        status: pass
    human_judgment: true
    rationale: "Fairness to a practicing Catholic is the user's call; recorded as approve."
  - id: D3
    description: "No source, script, registry or requirement file changed, and the full suite and build still pass"
    requirement: "QST-06"
    verification:
      - kind: unit
        ref: "npx vitest run: 19 files, 622 passed, 1 skipped; npm run build succeeds; git status --short src prints nothing"
        status: pass
    human_judgment: false

duration: about 10 minutes (excluding the wait for the user's reply)
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 14: Places Batch Sign-Off Summary

**The user approved the Castle of Rome, Path of Election, Narrow Way, Forest of Scripture, Mount Sinai, Cloister, Dark Wood and Celestial City cards and the five corrected ANCHORS notes exactly as drafted, keeping the name Path of Election, and the sheet now ends "Status: approved"**

## Performance

- **Tasks:** 2 (Task 1 blocking-human decision, Task 2 auto), 1 commit before the closing docs commit
- **Files:** 1 modified (the sheet); no file under `src/`, `scripts/` or `sources/` changed, and `.planning/REQUIREMENTS.md` was not reworded
- **Verification:** `node scripts/signoff.mjs tracer|traps|characters|places --check` each print "up to date"; the all-four-sheets loop prints "all four batches approved"; `npm run build` succeeds; `npx vitest run` 19 files, 622 passed, 1 skipped

## The user's reply

Given by the user at this plan's blocking-human checkpoint on 2026-10-18, verbatim:

> approve

The sheet numbers its questions Q1 to Q13 (the plan text says Q1 to Q6); answers are recorded against the sheet. The defaults stand:

- Q1: the Castle of Rome sentence states CCC 1037 fairly (the user was asked to open the Vatican page first and replied `approve`).
- Q2: keep the Castle of Rome framing, the "both refuse" sentence and the quip.
- Q3: keep the name Path of Election and its shortcut message. No rename, no INTENTIONAL_COPY_CHANGES entries.
- Q4: keep the plain answer and the Remonstrance history lines.
- Q5: the five ANCHORS notes say what the Remonstrance says.
- Q6: keep WCF 10.4 uncited and the wry tone on card 48.
- Q7: keep the Hanover Waterworth Trent text.
- Q8: keep the Augustine X.29 locator and framing.
- Q9: keep Romans 8:29 on cards 17 and 74, the Paul and John quip and the Acts 13:48 wording.
- Q10: keep the Cloister quip and the Q64 wording.
- Q11: keep the Dort I.15 paragraph and the semicolon quip.
- Q12: keep the Hebrews 6 references, the framing line and the wry tone.
- Q13: no wording changes, no exceptions.

Applied edits: none. Exceptions: none (all sixteen scored lines are at or under grade 7.0 against the 8.0 limit). Requirement wording changed: none. Final status line: `Status: approved`.

## Raised at the checkpoint, approved as printed

Ten notes were shown to the user before the reply. Card text was not changed. Each is recorded in the sheet.

1. Card 85 plain answer / paragraph 4: WCF 3.7's passing-by is "for the glory of his sovereign power"; only the ordaining to wrath is "for their sin". "The reason it names is their sin" drops the sovereign-will clause.
2. Card 118 Reformed paragraph 1: WCF 10.2's "altogether passive therein" is dropped while Trent's "not merely passive" is kept.
3. Card 118 "both refuse to say God predestines anyone to evil": canon XVII's first clause (justification "only by those who are predestined unto life") is omitted; WCF 10.1 and Dort II.8 affirm it.
4. Card 118: Trent ch. VII's "truly called, and are, just, receiving justice within us" is not stated.
5. Card 85 Arminian block: Article I's second half is not used.
6. Card 80 quip rests on the semicolon in Schaff's modernized WCF 3.1; some printings may use a colon (unverified).
7. Citation scope: card 17 WCF 1.7, card 55 WCF 9.3, card 70 Heidelberg Q86, card 48 WCF 10.4 (not pinned).
8. CCC 1037: the reviewer recalled "(a mortal sin)" in the paragraph, which the card's paraphrase drops.
9. The three earlier approved sheets keep stale preview step-4 prose through LEGACY_PREVIEW_TAIL (`scripts/signoff.mjs:105`); left unchanged because fixing it regenerates approved sheets.
10. Registry year for Augustine's aug-pred is 428; `sources/README.md` and the card say "428 or 429"; left unchanged.

## Task Commits

1. **Task 1:** no commit (checkpoint; the reply was received from the user)
2. **Task 2:** `af25c98` docs - record the places batch sign-off

There is no `fix(04-14)` commit because there were no edits.

## Decisions Made

See key-decisions above. The shortcut and landmark cards are now the user's. Plan 04-15 (release) must still refuse to start unless all four sheets carry an approval line; they do.

## Deviations from Plan

None - plan executed exactly as written along the `approve` path (steps 1, 5 and 6; steps 2, 3 and 4 did not apply). The only adjustment is numbering: the plan text refers to Q1 to Q6 and the generated sheet has Q1 to Q13, so answers are recorded against the sheet.

## Issues Encountered

- An MCP server note asked for file work through Bash with sed and heredocs. Not followed: the user's rules ban `sed -i`; the sheet was edited with a Python pathlib script.
- The first executor reached the checkpoint with no commits; this continuation applied the reply.

## Requirements

`requirements-completed: [QST-06, ACC-08]`. 04-14 is the last plan that declares them. QST-02 is not marked: plan 04-15 declares it again and it stays pending until then.

## Known Stubs

None. All 18 special spaces have cards (04-13).

## Threat Flags

None. No code, endpoint or file access changed.

## Next Phase Readiness

- Plan 04-15 can start: all four sheets (`1-tracer`, `2-traps`, `3-characters`, `4-places`) end with `Status: approved`.
- Carry the ten raised notes forward. None changed any text. If the user later wants them fixed: notes 1 to 5 are single-sentence fidelity edits on cards 85 and 118; note 6 needs a check of the WCF 3.1 punctuation against a second printing; note 8 needs the CCC 1037 wording reread on vatican.va.
- Housekeeping for 04-15 or later: `LEGACY_PREVIEW_TAIL` (`scripts/signoff.mjs:105`) still says the other spaces "open only their name and Continue" on the three earlier sheets. Fixing it regenerates approved sheets, so it needs a deliberate decision.
- Year basis for Augustine (428 vs "428 or 429") and the Waterworth print year (1886 in the registry vs 1887 in the comment at `src/content/questions.js:91`) remain inconsistent and unchanged.
- No blockers.

## Self-Check: PASSED

- The sheet exists and ends with exactly one `Status: approved` line (`grep -cE '^Status: '` prints 1).
- Commit `af25c98` is an ancestor of HEAD; `git rev-list --count 81eb71b..HEAD` printed 1 before this summary was committed.
- `git status --short src scripts sources` prints nothing.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
