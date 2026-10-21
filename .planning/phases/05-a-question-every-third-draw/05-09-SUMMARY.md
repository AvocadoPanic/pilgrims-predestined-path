---
phase: 05-a-question-every-third-draw
plan: 09
subsystem: signoff
status: complete
tags: [signoff, tracer, quiz, edge, playwright-core, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the pool card, the quiz pick and reveal views and the Quiz mode switch (plans 05-05, 05-06)
  - phase: 05-a-question-every-third-draw
    provides: the quiz bonus on Continue (plan 05-08)
provides:
  - BATCHES['p5-tracer'] in scripts/signoff.mjs, with the pick and reveal views printed on Phase 5 pool sheets
  - 05-SIGNOFF-1-tracer.md, the generated tracer sheet with the user's verbatim reply, the Q1 to Q10 answers and Status: approved
  - a real-browser check (Edge 155 headless, local production preview) of focus, scroll, overflow and marker backstops, 43 checks, none failed
affects: [05-10, 05-27]

plan_head_before: f8f2bb87e242155747ba3dc10b0ecac5f88bb740
plan_head_after: 48fc2f0e54946888a2092760e60079cf62522fe2
commits: 2

actuals:
  tokens: 10700
  tasks: 3
  commits: 2

tech-stack:
  added: []
  patterns:
    - "A sign-off sheet is generated from shipped data and the reply is the only hand-written part below the generated markers; npm test reruns the --check drift test for every committed sheet"
    - "The browser check lives in the scratchpad (playwright-core outside the repo), never in package.json or the lockfile"

key-files:
  created:
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-1-tracer.md
  modified:
    - scripts/signoff.mjs
    - src/content/signoff.test.js

key-decisions:
  - "The user's reply was 'approve': every UI default Q1 to Q9 kept, no wording change (Q10), no readability exception, no source file changed"
  - "Marker contrast is recorded as 'approved as built (no separate contrast comment given)'"

patterns-established:
  - "Tracer gate: the first card of a content batch is signed off at a blocking-human checkpoint before any other card or option set is written (D-03)"

requirements-completed: [QST-03, QUIZ-02, QUIZ-03, QUIZ-04]

coverage:
  - id: D1
    description: "The tracer sheet prints the fatalism card, its three quiz options, the pick and reveal views, reading scores and every cited section beside the paraphrase"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/content/signoff.test.js (drift check for every committed sheet; three tests added for the p5-tracer batch)"
        status: pass
      - kind: other
        ref: "node scripts/signoff.mjs p5-tracer --check prints 'up to date'"
        status: pass
    human_judgment: false
  - id: D2
    description: "Focus, page scroll, body overflow and the six-color question marker hold in a real Edge window on the production preview"
    requirement: QUIZ-02
    verification:
      - kind: automated_ui
        ref: "playwright-core 1.63.0 scratch script, headless Edge 155: ok true, 43 checks, 0 failed; screenshots markers.png and markers-zoom.png in the scratchpad"
        status: pass
    human_judgment: false
  - id: D3
    description: "The user approves the fatalism card, the three options with their notes and the Phase 5 UI defaults"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Doctrine-facing wording and UI defaults are approved only by the user (D-03); a model reading them does not count (D-09). Reply 'approve' recorded 2026-10-21 at the blocking-human checkpoint."

duration: 135min
completed: 2026-10-21
---

# Phase 5 Plan 09: Tracer Sign-Off Summary

**The fatalism tracer card, its three quiz options and the Phase 5 UI defaults are approved by the user as written ("approve", 2026-10-21), with a generated sheet that the build keeps in step with the shipped text and a 43-check Edge run of the tracer path with no failures.**

## Performance

- **Duration:** about 135 min, including the wait at the blocking-human checkpoint
- **Started:** 2026-10-21T00:36:38Z
- **Completed:** 2026-10-21T02:52:36Z
- **Tasks:** 3 (Task 1 auto, Task 2 blocking-human checkpoint, Task 3 auto)
- **Files modified:** 3 (one sheet created, two edited)

## Accomplishments

- Printed the tracer sheet for pool.fatalism with every layer, the pick view, the reveal view, reading scores (quip grade 4.2, plain answer grade 6.4) and each cited section in full beside its paraphrase.
- Ran the tracer path in headless Edge 155 against the local production preview and got `ok: true`.
- Recorded the user's verbatim reply, the Q1 to Q10 answers (all defaults kept), no applied edits, no exception, and exactly one `Status: approved` line. Plan 05-10 and the release can now start.

## Task Commits

1. **Task 1: Print the tracer sheet and check the tracer path in Edge** - `37193e2` (docs)
2. **Task 2: D-03 tracer sign-off** - blocking-human checkpoint, no commit; the user replied `approve`
3. **Task 3: Record the tracer sign-off** - `48fc2f0` (docs)

No `fix(05-09)` commit: the browser check found no source defect, and the reply asked for no edit. `git status --short src` printed nothing after Task 3.

**Plan metadata:** the final docs commit follows this file.

## Browser check result (Task 1)

Edge 155 headless, local production preview, scratch playwright-core@1.63.0 outside the repo:

```json
{"ok":true,"code":"22223G","numP":2,"poolDraw":1,"restDraw":2,"checks":{"total":43,"failed":[]},"bodyOverflowed":true,"screenshot":"C:\\Users\\James\\AppData\\Local\\Temp\\claude\\C--Users-James-github-pilgrims-predestined-path\\87ef5cf1-b8e6-4ce7-8ebb-5a0969c972df\\scratchpad\\ppp-pwacheck\\markers.png","zoomScreenshot":"C:\\Users\\James\\AppData\\Local\\Temp\\claude\\C--Users-James-github-pilgrims-predestined-path\\87ef5cf1-b8e6-4ce7-8ebb-5a0969c972df\\scratchpad\\ppp-pwacheck\\markers-zoom.png","errors":[]}
```

Screenshots (scratchpad, not committed):

- C:\Users\James\AppData\Local\Temp\claude\C--Users-James-github-pilgrims-predestined-path\87ef5cf1-b8e6-4ce7-8ebb-5a0969c972df\scratchpad\ppp-pwacheck\markers.png
- C:\Users\James\AppData\Local\Temp\claude\C--Users-James-github-pilgrims-predestined-path\87ef5cf1-b8e6-4ce7-8ebb-5a0969c972df\scratchpad\ppp-pwacheck\markers-zoom.png

## The user's reply (verbatim)

Given directly in the orchestrator session at the blocking-human checkpoint, 2026-10-21:

> approve

### Answers to Q1 to Q10

| Question | Answer |
|---|---|
| Q1. The board marker | Default kept |
| Q2. The shared name "A Wayside Question" | Default kept |
| Q3. The landing and rest lines | Default kept |
| Q4. The Quiz mode switch and helper text | Default kept |
| Q5. The pick view | Default kept |
| Q6. The reveal | Default kept |
| Q7. The trap lines | Default kept |
| Q8. The bonus feedback | Default kept |
| Q9. Quiz mode kept out of the seed link and deck code | Default kept |
| Q10. Wording changes on the fatalism card | None |

Applied edits: none. Exceptions: none. Marker contrast verdict: approved as built (no separate contrast comment given). Final status line in the sheet: `Status: approved`.

## Files Created/Modified

- `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-1-tracer.md` - the generated sheet plus the recorded reply and status
- `scripts/signoff.mjs` - `BATCHES['p5-tracer']`, pick and reveal views on Phase 5 pool sheets, one preview sentence telling the reader to switch Quiz mode On
- `src/content/signoff.test.js` - three tests for the tracer batch

## Decisions Made

- Followed the plan's "approve" branch: no source change. Recorded the contrast verdict as given, without adding a comment the user did not make.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug, in the check's wording, not in app code] Page scroll assertion**
- **Found during:** Task 1
- **Issue:** The plan asserted `document.scrollingElement.scrollTop` is 0 after a wheel over the card body. The first run failed with 32. Measured: the play page is 832px tall in a 1280x800 window and Start leaves the page scrolled 32px before any card opens; the wheel changes nothing (32 before and after) and the card body does scroll (1792 of 3107).
- **Fix:** The check now asserts "page did not move" and "card body scrolled". The passing rerun is the JSON line above.
- **Files modified:** scratch quiz-check.mjs only (not in the repo)
- **Out of scope:** the 32px starting offset is pre-existing layout and belongs to Phase 6; not changed.

**2. [Scope] Tests and a preview sentence outside the plan's file list**
- Added 3 tests in `src/content/signoff.test.js` (this script's own test file) and one preview sentence on pool sheets telling the reader to switch Quiz mode On. Both are in `37193e2`.

**3. [Machine rule slip] `sed -i` on a scratch file**
- Used once on the scratch file `quiz-check.mjs` in the scratchpad. The file was not truncated and no repo file was touched. A first full run also hit a 180s Edge launch timeout; the rerun was fine.

## Issues Encountered

None beyond the deviations above.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or trust-boundary file access. The scratch playwright-core install stayed outside `package.json` and the lockfile (T-05-SC).

## Next Phase Readiness

Plan 05-10 may start: the sheet carries `Status: approved`. The fatalism card is the approved voice for the rest of the pool. Phone checks (iOS Safari toolbars, the installed app) stay queued for the end-of-phase UAT in plan 05-27.

## Self-Check: PASSED

- FOUND: scripts/signoff.mjs, src/content/signoff.test.js, 05-SIGNOFF-1-tracer.md
- FOUND commits: 37193e2, 48fc2f0
- `npm test`: 23 files passed, 986 tests passed, 1 skipped. `node scripts/signoff.mjs p5-tracer --check`: up to date. `grep -cE '^Status: '` on the sheet prints 1.
