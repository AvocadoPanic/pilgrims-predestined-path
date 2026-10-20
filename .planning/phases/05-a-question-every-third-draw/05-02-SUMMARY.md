---
phase: 05-a-question-every-third-draw
plan: 02
subsystem: content-planning
tags: [lineup, pool-questions, sign-off, planning]

requires:
  - phase: 05-a-question-every-third-draw
    provides: research measurements of the 22-space placement and the pool exhaustion tail (05-RESEARCH.md)
provides:
  - 05-LINEUP.md, the approved 40-row pool line-up (4 core rows, then tulip, comfort, heavy and traditions at 9 each)
  - The pool size decision, gate 40 (POOL_SIZE_GATE = 40), for plan 05-03
  - The recorded user sign-off (D-02) that unblocks the content batches and the fatalism tracer card
affects: [05-03, 05-04, 05-06, 05-27]

status: complete
commits: 2
plan_head_before: 3b0a40ad22e6827ebf9e975c4b216e825e1b3ebe
plan_head_after: ac941d850d872e388b36ccb870d2f202be0b7997

actuals:
  tokens: 5227
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Line-up table contract: | # | id | Batch | Question line | Topic | Planned sources | Verse | Weight | Overlap | Draft | read by later content plans by id and in table order"

key-files:
  created:
    - .planning/phases/05-a-question-every-third-draw/05-LINEUP.md
  modified: []

key-decisions:
  - "Pool gate stays at 40 (Q1): the user approved the line-up with every default, so POOL_SIZE_GATE = 40"
  - "The rate per draw counts every card opened, including repeat visits to fixed spaces (Q2, RESEARCH A1)"
  - "Pool cards carry no comparison block; other traditions appear only in 'Not the Reformed answer' option notes (Q3)"
  - "A short 2-pilgrim game may not reach all four core questions; accepted (Q4)"
  - "The journal line '{name}: A Wayside Question' stays (Q5)"

requirements-completed: [QST-03, QST-04]
---

# Phase 5 Plan 02: Pool Line-up Sign-off Summary

**A 40-row pool line-up (core set in dealing order starting with pool.fatalism, then four themed batches) drafted with the measured density and exhaustion numbers, and approved by the user at a blocking-human checkpoint with every default standing.**

## What was done

- Task 1 (commit 007e46e): drafted `05-LINEUP.md` with the rows table, the 22-space placement, the rate and exhaustion tables, and Q1 to Q5 with defaults. The verify block passed at 40 rows.
- Task 2: blocking-human checkpoint (D-02). The user was shown the whole sheet and replied at the checkpoint, in the orchestrator session, on 2026-10-20.
- Task 3 (commit ac941d8): recorded the reply, the Q1 to Q5 answers and the status line in `05-LINEUP.md`.

## Row count

40 rows: core 4, tulip 9, comfort 9, heavy 9, traditions 9. Row 1 is `pool.fatalism`.

## The user's reply, verbatim

> approve

## Answers to Q1 to Q5

| Question | Answer | Result |
|----------|--------|--------|
| Q1. Pool size | Keep the gate at 40 | POOL_SIZE_GATE = 40 (plan 05-03 reads it) |
| Q2. What the rate counts | Keep the reading | Every card opened counts, repeat visits included |
| Q3. Comparison blocks | Keep | None on pool cards |
| Q4. Short games and the core set | Accept | A short 2-pilgrim game may miss some core questions |
| Q5. Any change | None | The "{name}: A Wayside Question" journal line stays |

## Applied changes

None. The table is as drafted.

## Final status line

`Status: approved` (the one status line in 05-LINEUP.md).

## Deviations from Plan

None. The plan executed as written. Task 1 ran in the earlier agent; this continuation handled Tasks 2 and 3 after the checkpoint.

Note on commit counting: plans 05-01, 05-05 and 05-07 committed to main between Task 1 and Task 3, so a raw `rev-list` count from `plan_head_before` is larger than this plan's own work. `commits: 2` counts only commits whose subject starts with `docs(05-02)` (007e46e, ac941d8). `plan_head_after` is HEAD when this summary was written, which is the sign-off commit.

## Known Stubs

None. The plan produces a planning document only.

## Threat Flags

None. No source files changed and no package was installed. Mitigation T-05-03 held: the status line was written only after the user's own reply at the blocking-human checkpoint.

## Self-Check

## Self-Check: PASSED

- FOUND: .planning/phases/05-a-question-every-third-draw/05-LINEUP.md
- FOUND: .planning/phases/05-a-question-every-third-draw/05-02-SUMMARY.md
- FOUND: 007e46e
- FOUND: ac941d8
