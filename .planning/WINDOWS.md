---
schema_version: 1
open_count: 1
waived_count: 0
fixed_count: 0
total_count: 1
last_updated: 2026-10-18T17:17:58.934Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 04 | stub | src/content/questions.js |  | Only space 103 has a question record; the other 17 special spaces show the missing-record fallback (name and Continue) until plans 04-06 to 04-13 land (D-15, D-18: nothing ships before all 18 are signed off) | open |  | 2026-10-18T17:17:58.934Z |  |

````json
[
  {
    "id": 1,
    "kind": "stub",
    "phase": "04",
    "file": "src/content/questions.js",
    "line": null,
    "description": "Only space 103 has a question record; the other 17 special spaces show the missing-record fallback (name and Continue) until plans 04-06 to 04-13 land (D-15, D-18: nothing ships before all 18 are signed off)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-18T17:17:58.934Z",
    "resolved_at": null,
    "milestone": null
  }
]
````
