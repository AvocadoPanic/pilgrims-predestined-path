---
phase: 05
review: 05-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "The right answer is the longest option on 81% of quiz cards, so Quiz mode can be won by length"
  - id: WR-02
    severity: warning
    disposition: open
    title: "The bonus note says \"moves ahead 2 spaces, to space N\" when the pilgrim moves 3 or 4 board spaces"
  - id: WR-03
    severity: warning
    disposition: open
    title: "`npm test` (and the deploy that runs it) depends on `.planning/` sheets, and a missing Phase 5 sheet passes silently"
  - id: WR-04
    severity: warning
    disposition: open
    title: "The \"frozen\" salted streams have no golden vector, and the pool order silently depends on the pool length"
  - id: WR-05
    severity: warning
    disposition: open
    title: "The `trace-pair` exemption lets any plain landing message be replaced by a wayside or rest message on any space"
  - id: WR-06
    severity: warning
    disposition: open
    title: "A source-text assertion stands in for a test of the mount effect, and two assertions are vacuous"
  - id: IN-01
    severity: info
    disposition: open
    title: "`scripts/simulate.mjs` runs its CLI on import, exports are unused, and its play loop duplicates the test's"
  - id: IN-02
    severity: info
    disposition: open
    title: "`QUIZ_UI.bonusMsg` is never visible to a player"
  - id: IN-03
    severity: info
    disposition: open
    title: "Stale \"settles at sign-off\" and \"plan 05-xx will\" comments"
  - id: IN-04
    severity: info
    disposition: open
    title: "Pool size above 999 is silently treated as \"no pool\""
  - id: IN-05
    severity: info
    disposition: open
    title: "Isaiah 55:1 joins the stray-quote family (extends the known BSB item)"
  - id: IN-06
    severity: info
    disposition: open
    title: "`onAnswer` defaults to a silent no-op while the pick view hides Continue"
open: 12
total: 12
recorded: 2026-10-22T18:23:27.690Z
---

# Phase 05: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| WR-05 | warning | open | - |
| WR-06 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
