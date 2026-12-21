---
phase: 07
review: 07-REVIEW.md
titles: json
findings:
  - id: WR-01
    severity: warning
    disposition: open
    title: "live-update check asserts build A is the 6.1 build, so it fails on every future release run"
  - id: WR-02
    severity: warning
    disposition: open
    title: "fetch-verses.mjs host allowlist is checked after the request and on only one of five fetch paths"
  - id: WR-03
    severity: warning
    disposition: open
    title: "A partial or failed fetch run rewrites books.js without the NET byte table"
  - id: WR-04
    severity: warning
    disposition: open
    title: "A deploy-gating unit test reads a file inside a phase directory that /gsd-cleanup moves"
  - id: IN-01
    severity: info
    disposition: open
    title: "Circular import chain across e2e check modules"
  - id: IN-02
    severity: info
    disposition: open
    title: "deeperRefs is copied into three files, and the e2e copies decide which cards get tested"
  - id: IN-03
    severity: info
    disposition: open
    title: "NET label link has the accessible name \"(NET)\" with no purpose or new-tab notice"
  - id: IN-04
    severity: info
    disposition: open
    title: "Source-text assertions in App.flow.test.jsx pin formatting, not behavior"
  - id: IN-05
    severity: info
    disposition: open
    title: "Smaller e2e and tooling nits"
  - id: IN-06
    severity: info
    disposition: open
    title: "Impossible-state guard (necessity): translation ids are re-validated at four internal layers"
  - id: IN-07
    severity: info
    disposition: open
    title: "Impossible-state guard (necessity): callback typeof checks for props App always supplies"
open: 11
total: 11
recorded: 2026-12-21T02:51:03.301Z
---

# Phase 07: Code Review Disposition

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

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
Re-running the gate keeps every row it can. A row the current review no longer reports is kept and its Source cell flagged, so a finding does not leave this record silently. ONE exception: when a finding id is REUSED by a different finding, the earlier decision cannot keep a row — the id is taken — and it is dropped. A RECORDED decision (anything but `open`) is named on the console when that happens; a row still at `open` is replaced silently, because `open` records no decision to lose.
