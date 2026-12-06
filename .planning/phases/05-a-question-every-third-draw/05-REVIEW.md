---
phase: 05-a-question-every-third-draw
reviewed: 2026-12-05T00:00:00Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - src/QuestionCard.jsx
  - src/QuestionCard.test.jsx
findings:
  critical: 0
  warning: 1
  info: 2
  total: 3
  necessity: 0
status: issues_found
---

# Phase 5: Code Review Report (incremental, gap plan 05-28)

**Reviewed:** 2026-12-05
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found

## Summary

Incremental review of the change since c5856400 (commits bcdce37 and b3a53ed): the new exported `openCard(dialog, ...targets)` helper, the `firstRef` prop on `QuestionView`, and the two call sites (mount effect and `onClose`). Read in full both files and the plan (05-28-PLAN.md). Ran `npx vitest run src/QuestionCard.test.jsx`: 96 of 96 pass.

The production logic is correct as traced:

- Refs are attached before effects run, so `firstRef.current` is set when the mount effect runs.
- Under StrictMode the second mount-effect run sees `dialog.open === true` and does nothing.
- `firstRef` has one owner at a time (option A in the pick state, the reveal button in the Phase 4 pre-reveal state). After a reveal React nulls it, so `onClose` falls through to `resultRef`, then `answerRef`, as the plan specifies.
- `mounted.current` guards the `onClose` path after Continue.
- The mount-effect focus and the `[result]` / `[revealed]` focus effects do not conflict.
- `showModal()` is now called in exactly one place.

No bugs or security issues found in the production code. One regression-coverage gap and two minor items follow.

## Warnings

### WR-01: The shell wiring of `firstRef` is not covered by any committed test

**File:** `src/QuestionCard.jsx:323,387` (tests: `src/QuestionCard.test.jsx:910-1034`)
**Issue:** The G-05-2 fix works only if the default export creates `firstRef` (line 323), passes it to `QuestionView` (`firstRef={firstRef}`, line 387) and hands `firstRef.current` to `openCard` (lines 337, 355). The new tests check three pieces separately: `openCard` against fakes, `QuestionView` with a test-supplied `firstRef`, and a source-string match that the `openCard(...)` call appears twice. Nothing checks that `QuestionCard` passes `firstRef` into `QuestionView`. I grepped `src/*.test.jsx` and found no other `firstRef` reference. If someone deletes or renames line 387, all 96 tests still pass. First focus then silently falls back to `resultRef` or `answerRef` (both null on open), so no target is focused. `showModal()` then picks first focus, which reintroduces the overflow drift on small screens. The plan's only end-to-end check (the Playwright `focus-check.mjs`) is a scratch file that is never committed, so it cannot guard against this regression.
**Fix:** Add a source assertion beside the existing one, for example in the last test of the describe:
```js
expect(card).toMatch(/<QuestionView[\s\S]*?firstRef=\{firstRef\}/);
```
Or render `QuestionCard` to a tree with a stubbed `useRef` and assert the `QuestionView` element's `props.firstRef` is the same ref object.

## Info

### IN-01: Source-text tests are format-sensitive

**File:** `src/QuestionCard.test.jsx:1029-1033`
**Issue:** The test counts `/\.showModal\(\)/g` over the raw source, so it also counts comments and string literals. A future comment such as "calls dialog.showModal()" would fail it although behavior is unchanged. The plan's own shell check strips `//` comment lines first, but the test does not. The second assertion matches the literal text `openCard(dialogRef.current, firstRef.current, resultRef.current, answerRef.current)`. A prettier pass, a line wrap or a renamed ref breaks the test while behavior stays correct. The test also cannot detect a call site that is later moved inside a conditional.
**Fix:** Strip comment lines before matching, as the plan's shell check does: `const code = card.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n')`. Prefer a behavioral check, such as a stub dialog that records `showModal` calls through a rendered shell.

### IN-02: Focusing option A with default scroll may hide the question on very short viewports (unverified)

**File:** `src/QuestionCard.jsx:75-81`
**Issue:** `first.focus()` runs with default scroll, which is a deliberate choice in the plan so a keyboard player cannot commit an unseen option. On a short viewport (the plan's 320 by 568 case) the browser scrolls the body just far enough to show option A. If the question heading and quip are tall (long question text), the heading can scroll above the visible area while the first control is highlighted. The dialog's accessible name is only the space title (`aria-labelledby` points at `q-title-*`), so a screen reader that lands on option A hears the option without the question. This is consistent with the UI-SPEC, and a no-overflow card already focused option A natively. I did not measure it in a browser, so treat it as a design note.
**Fix:** If it shows up in the browser check, add `aria-describedby` on the dialog pointing at the question `h3` id, or scroll the body to the top after focusing with `preventScroll: true`.

---

_Reviewed: 2026-12-05_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
