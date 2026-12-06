---
schema_version: 1
open_count: 6
waived_count: 0
fixed_count: 0
total_count: 6
last_updated: 2026-12-06T14:43:36.719Z
---

# Broken Windows Ledger

> Cross-phase defect register. With `workflow.windows_enforce` enabled, `/gsd-ship` blocks while `open_count > 0`.
> Waive with `gsd-tools windows waive <id> "<reason>"` (reason required).
> Mark fixed with `gsd-tools windows fixed <id>`.

| id | phase | kind | file | line | description | status | reason | recorded_at | resolved_at |
|----|-------|------|------|------|-------------|--------|--------|-------------|-------------|
| 1 | 04 | stub | src/content/questions.js |  | Only space 103 has a question record; the other 17 special spaces show the missing-record fallback (name and Continue) until plans 04-06 to 04-13 land (D-15, D-18: nothing ships before all 18 are signed off) | open |  | 2026-10-18T17:17:58.934Z |  |
| 2 | 4 | unrun-verify | .planning/phases/04-hard-questions-on-the-special-spaces/04-15-PLAN.md |  | Live two-deploy leg not run: page 2 finishing on A, Play Again hint, Start loads B (scratch script defect; covered by real-device UAT item 3) | open |  | 2026-10-19T01:26:07.162Z |  |
| 3 | 5 | todo | src/QuestionCard.jsx | 262 | Stray closing double quote shows after the BSB verse text for 2 Samuel 12:23, Luke 22:22 and Matthew 22:14; fix is a display-only trim here plus a renderToString test. User chose to ship Phase 5 without it. | open |  | 2026-10-22T17:42:43.232Z |  |
| 4 | 06 | stub | src/App.jsx | 310 | ui.large is hardcoded false, so data-large-text is always off and --t equals --u, until plan 06-13 adds the large-text state and switch (plan 06-05 step 2 asks for the constant) | open |  | 2026-12-06T14:07:47.760Z |  |
| 5 | 06 | unmet-truth | e2e/checks/camera.mjs |  | Plan 06-06 frame-gap gate fails: the draw that makes the longest jump (space 0 to 90) shows a largest frame gap of 117 to 150ms at 4x CPU throttle on phone and projector, limit 100ms. The long frame carries the draw itself and is also on the build before the camera; the glide's own frames are 33 to 83ms. will-change made no difference. The camera e2e group prints E2E FAIL until this is decided. | open |  | 2026-12-06T14:43:35.396Z |  |
| 6 | 06 | unmet-truth | src/layout/BoardViewport.jsx |  | Plan 06-06 Task 3 not started (plan halted at the Task 2 gate): no drag, wheel, arrow-key or Home panning, no snapKey, no user-select none. The board viewport is already a focus stop whose accessible name tells players to drag or use the arrow keys, and neither does anything yet. | open |  | 2026-12-06T14:43:36.719Z |  |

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
  },
  {
    "id": 2,
    "kind": "unrun-verify",
    "phase": "4",
    "file": ".planning/phases/04-hard-questions-on-the-special-spaces/04-15-PLAN.md",
    "line": null,
    "description": "Live two-deploy leg not run: page 2 finishing on A, Play Again hint, Start loads B (scratch script defect; covered by real-device UAT item 3)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-19T01:26:07.162Z",
    "resolved_at": null,
    "milestone": null
  },
  {
    "id": 3,
    "kind": "todo",
    "phase": "5",
    "file": "src/QuestionCard.jsx",
    "line": 262,
    "description": "Stray closing double quote shows after the BSB verse text for 2 Samuel 12:23, Luke 22:22 and Matthew 22:14; fix is a display-only trim here plus a renderToString test. User chose to ship Phase 5 without it.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-10-22T17:42:43.232Z",
    "resolved_at": null,
    "milestone": null
  },
  {
    "id": 4,
    "kind": "stub",
    "phase": "06",
    "file": "src/App.jsx",
    "line": 310,
    "description": "ui.large is hardcoded false, so data-large-text is always off and --t equals --u, until plan 06-13 adds the large-text state and switch (plan 06-05 step 2 asks for the constant)",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-12-06T14:07:47.760Z",
    "resolved_at": null,
    "milestone": null
  },
  {
    "id": 5,
    "kind": "unmet-truth",
    "phase": "06",
    "file": "e2e/checks/camera.mjs",
    "line": null,
    "description": "Plan 06-06 frame-gap gate fails: the draw that makes the longest jump (space 0 to 90) shows a largest frame gap of 117 to 150ms at 4x CPU throttle on phone and projector, limit 100ms. The long frame carries the draw itself and is also on the build before the camera; the glide's own frames are 33 to 83ms. will-change made no difference. The camera e2e group prints E2E FAIL until this is decided.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-12-06T14:43:35.396Z",
    "resolved_at": null,
    "milestone": null
  },
  {
    "id": 6,
    "kind": "unmet-truth",
    "phase": "06",
    "file": "src/layout/BoardViewport.jsx",
    "line": null,
    "description": "Plan 06-06 Task 3 not started (plan halted at the Task 2 gate): no drag, wheel, arrow-key or Home panning, no snapKey, no user-select none. The board viewport is already a focus stop whose accessible name tells players to drag or use the arrow keys, and neither does anything yet.",
    "status": "open",
    "reason": "",
    "recorded_at": "2026-12-06T14:43:36.719Z",
    "resolved_at": null,
    "milestone": null
  }
]
````
