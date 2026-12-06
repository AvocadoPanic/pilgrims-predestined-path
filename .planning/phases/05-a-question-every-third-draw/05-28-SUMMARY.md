---
phase: 05-a-question-every-third-draw
plan: 28
subsystem: ui
status: complete
tags: [focus, dialog, accessibility, quiz, gap-closure, G-05-2]

requires:
  - phase: 05-a-question-every-third-draw
    provides: "The quiz pick card and the Phase 4 card in src/QuestionCard.jsx (plans 05-01 to 05-27) and UAT gap G-05-2"
provides:
  - "openCard(dialog, ...targets): the one place the question dialog is shown and the first usable focus target is focused"
  - "firstRef on option A (pick state) and on the Show the answer / Show answer again button (Phase 4 view)"
  - "A forced close reopens on the target of the state on screen: option A, the reveal button, the result line or the answer paragraph"
affects: [phase-5 verification, G-05-2 closure]

plan_head_before: 51a9a28db2bf2a603a05af2fe56f07a74fcb0b87
plan_head_after: b3a53edb0a898d419a058b948b408b6ac4b928c3
commits: 2

actuals:
  tokens: 1856
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Show the modal and then focus explicitly, with the focus targets passed in spec priority order; React clears a ref when its element unmounts, so the first non-null ref is always the target of the state on screen"

key-files:
  created: []
  modified:
    - src/QuestionCard.jsx
    - src/QuestionCard.test.jsx

key-decisions:
  - "Explicit focus() after showModal, not React's autofocus prop: React DOM 19 does not write the autofocus attribute on the client and calls focus() during commit, before the mount effect shows the dialog, so the prop cannot work here"
  - "focus() is called with no options (no preventScroll), so the browser scrolls the focused first control into view and Enter can never commit a choice the player cannot see"

requirements-completed: [QUIZ-02]

coverage:
  - id: D1
    description: "A quiz card opening in the pick state focuses option A whether or not the body overflows, in Chrome and Edge, for fixed and pool cards; the focused option lies inside the visible body"
    requirement: "QUIZ-02"
    verification:
      - kind: other
        ref: "focus-check.mjs all: ok true, 128 checks, errors []; pick mode at 1280x1100 (no overflow) and 320x568 (overflow) in Chrome 157 and Edge 158"
        status: pass
      - kind: unit
        ref: "src/QuestionCard.test.jsx describe 'first focus when the card opens (G-05-2, UI-SPEC)'"
        status: pass
    human_judgment: false
  - id: D2
    description: "A Phase 4 card (Quiz mode off, or a repeat landing) focuses Show the answer or Show answer again when it opens with an overflowing body"
    verification:
      - kind: other
        ref: "focus-check.mjs all: phase4 mode at 320x280 in Chrome 157 and Edge 158, pool 11 first, fixed 17 first, fixed 17 again"
        status: pass
      - kind: unit
        ref: "src/QuestionCard.test.jsx describe 'first focus when the card opens (G-05-2, UI-SPEC)'"
        status: pass
    human_judgment: false
  - id: D3
    description: "A forced close reopens the dialog on the spec's target for its state; Tab order, Escape, Pass focus, Show the answer focus and the Continue focus restore are unchanged"
    verification:
      - kind: other
        ref: "focus-check.mjs all: forced close in pick (option A), after Pass (result line), after a Phase 4 reveal (answer paragraph); Tab x3, Shift+Tab x3, Escape x2, Continue returns focus to #draw-card"
        status: pass
    human_judgment: false
---

# Phase 5 Plan 28: First focus on option A (G-05-2) Summary

**One exported `openCard` helper shows the question dialog and then focuses the first usable target (option A, the Phase 4 reveal button, the result line or the answer paragraph), so an overflowing card body no longer takes first focus in Chrome and Edge.**

## Performance

- **Tasks:** 2 of 2
- **Files modified:** 2 (src/QuestionCard.jsx, src/QuestionCard.test.jsx)
- **Commits:** bcdce37 (Task 1), b3a53ed (Task 2); nothing pushed

## Accomplishments

- `openCard(dialog, ...targets)` returns early for a missing dialog, an open dialog or a dialog with no `showModal` function; otherwise it shows the dialog and calls `focus()` on the first target that has a focus function. The mount effect and `onClose` both call `openCard(dialogRef.current, firstRef.current, resultRef.current, answerRef.current)`, and the source holds exactly one `showModal()` call.
- `firstRef` sits on option A in the pick state (Pass carries none) and on the Show the answer / Show answer again button in the Phase 4 view. It sits on nothing in any reveal state, so after a pick or Pass the result line is the next target, and after a Phase 4 reveal the answer paragraph is.
- The scratch browser check `focus-check.mjs` (kept in the scratchpad, never committed) drives the production preview in Chrome and Edge for both modes.

## Task Commits

1. **Task 1: option A takes focus when a quiz card opens** - `bcdce37` (fix)
2. **Task 2: the Phase 4 card focuses its reveal button on open** - `b3a53ed` (fix)

The plan is type execute with `tdd="true"` tasks and one commit per task, so each task's RED run (unit and browser) was recorded here and committed together with its GREEN change.

## RED evidence

Seeds and viewports: pick mode used seed 226K78 at 1280 by 1100 (card 17, no overflow) and then 320 by 568 (pool 11, pool 20, fixed 108, all overflowing); phase4 mode used seed 2225MC at 320 by 280 (pool 11 first, fixed 17 first, fixed 17 again, all overflowing). Browsers: Google Chrome 157 (Chrome channel) and Microsoft Edge 158 (user agents `Chrome/157.0.0.0` and `Chrome/158.0.0.0 Edg/158.0.0.0`).

- **Task 1 browser RED (before the fix):** in both Chrome and Edge, on every overflowing pick card (pool 11, pool 20, fixed 108) focus was on the body scroller DIV (`isScroller: true`), not option A. The 1280 by 1100 card (fixed 17, no overflow) focused option A. Tab from the scroller landed on A, B, C instead of B, C, Pass, Shift+Tab x3 ended on BODY, and a forced close in pick or after Pass reopened on the scroller. 18 checks failed in total (9 per browser), exactly the UAT's G-05-2 prediction. Drift reproduced in both browsers.
- **Task 1 unit RED:** 8 failures: five `openCard` cases (not a function), the pick-state and trapped-pick ref-owner cases, and the single-call-site source case. The reveal-state "no firstRef" case passed before the fix, as expected.
- **Task 2 browser RED:** in both Chrome and Edge, on all three Phase 4 cards (pool 11 first, fixed 17 first, fixed 17 again) at 320 by 280 focus was on the body scroller DIV, not the reveal button; 6 failures (3 per browser). The same drift as the quiz card, which answers the UAT's open item about the Phase 4 card. The answer-paragraph focus after Show the answer and after a forced close already passed (that path was fixed by `openCard` in Task 1).
- **Task 2 unit RED:** 3 failures (first state, repeat state, quiz-not-ready record under quiz true).

## Final verification

- `npx vitest run src/QuestionCard.test.jsx`: 96 passed.
- `npm test`: 23 files, 1027 passed, 1 skipped.
- `node focus-check.mjs all` final line (card detail trimmed; every card entry is `open`, `modal` true, focus on a BUTTON, `visible` true):
  `{"ok":true,"mode":"all","browsers":[chrome/pick, edge/pick, chrome/phase4, edge/phase4],"checks":[{"passCount":128,"failCount":0}],"errors":[]}`
  Pick: option A focused at 1280 by 1100 (overflow false) and on pool 11, pool 20 and fixed 108 at 320 by 568 (overflow true, visible true); Tab ran A, B, C, Pass and Shift+Tab returned to A; Escape twice left the card open; forced close in pick reopened on option A; Pass moved focus to the result line; forced close after Pass reopened on the result line, not the scroller; Continue closed the card and returned focus to the draw button. Phase 4: the reveal button focused on pool 11 first, fixed 17 first and fixed 17 again; Show the answer focused the answer paragraph; a forced close after the reveal reopened on that paragraph.
- Acceptance greps: one `export function openCard`; one non-comment `showModal()`; two `openCard(...)` call sites; `G-05-2` in the test file; `package.json` and `package-lock.json` unchanged; `git status --porcelain -- src` empty after the final commit.

## Deviations from Plan

None - plan executed exactly as written, with two notes on execution:

- The Phase 4 unit cases were written during Task 1's RED step and then held back and added in Task 2, so the Task 1 commit contains no failing test (the plan places them in Task 2 step 3).
- The planner's note of Chrome 158 was Chrome 157 on this machine's `chrome` channel (the Chrome directory also holds 158.0.8127.108); both Chrome and Edge reproduced and then passed.

## Authentication gates

None.

## Known Stubs

None.

## Threat Flags

None. `openCard` adds no input handling and stores nothing. T-05-46 is mitigated and unit-tested (early returns and skipped targets). T-05-47 is accepted as planned. T-05-SC: playwright-core 1.63.0 was installed in the scratchpad only after the registry check printed version 1.63.0 and no install scripts; `package.json` and the lockfile are unchanged.

## Release note

Nothing was pushed. The live site keeps the focus drift until the next release push the user approves.

## Self-Check: PASSED

- src/QuestionCard.jsx and src/QuestionCard.test.jsx exist and carry the changes.
- Commits bcdce37 and b3a53ed are on local main.
