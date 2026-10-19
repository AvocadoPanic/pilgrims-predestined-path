---
phase: 04
review: 04-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "`aria-controls` points at an element that does not exist while the panel is collapsed (confirmed), and a test asserts it"
  - id: WR-02
    severity: warning
    disposition: open
    title: "The dialog shell's behaviour has no test at all"
  - id: WR-03
    severity: warning
    disposition: open
    title: "Nothing in CI ties the approved sign-off sheets to the shipped card text"
  - id: WR-04
    severity: warning
    disposition: open
    title: "The syllable counter systematically undercounts, so the grade-8 gate is weaker than the tests imply"
  - id: IN-01
    severity: info
    disposition: open
    title: "Comment says ANCHORS \"ships in the bundle\"; it does not"
  - id: IN-02
    severity: info
    disposition: open
    title: "Dead and speculative code"
  - id: IN-03
    severity: info
    disposition: open
    title: "The same helpers are written three or four times"
  - id: IN-04
    severity: info
    disposition: open
    title: "The bundle-leak test checks only a 60-character prefix and can mis-fire on long quotes"
  - id: IN-05
    severity: info
    disposition: open
    title: "`matchQuote` has no minimum run length and does not police ellipsis omissions"
  - id: IN-06
    severity: info
    disposition: open
    title: "Source refresh script has no request timeout or size cap, and extractors are untested"
  - id: IN-07
    severity: info
    disposition: open
    title: "Fixed-height and `showModal` fallbacks on the card can leave the game with no way to continue"
  - id: IN-08
    severity: info
    disposition: open
    title: "Status-panel message for a shortcut is overwritten, and the landing message has a trailing space"
open: 12
total: 12
recorded: 2026-10-19T02:08:15.482Z
---

# Phase 04: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| WR-01 | warning | open | - |
| WR-02 | warning | open | - |
| WR-03 | warning | open | - |
| WR-04 | warning | open | - |
| IN-01 | info | open | - |
| IN-02 | info | open | - |
| IN-03 | info | open | - |
| IN-04 | info | open | - |
| IN-05 | info | open | - |
| IN-06 | info | open | - |
| IN-07 | info | open | - |
| IN-08 | info | open | - |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
