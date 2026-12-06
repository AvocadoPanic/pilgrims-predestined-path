---
phase: 05-a-question-every-third-draw
verified: 2026-12-05T23:10:00Z
status: passed
score: 8/8 must-haves verified
covered_files:
  - .planning/phases/05-a-question-every-third-draw/05-01-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-01-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-02-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-02-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-03-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-03-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-04-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-04-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-05-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-05-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-06-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-06-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-07-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-07-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-08-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-08-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-09-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-09-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-10-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-10-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-11-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-11-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-12-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-12-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-13-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-13-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-14-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-14-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-15-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-15-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-16-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-16-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-17-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-17-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-18-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-18-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-19-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-19-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-20-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-20-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-21-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-21-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-22-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-22-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-23-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-23-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-24-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-24-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-25-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-25-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-26-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-26-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-27-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-27-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-28-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-28-SUMMARY.md
  - scripts/simulate.mjs
  - src/App.jsx
  - src/QuestionCard.jsx
  - src/QuestionCard.test.jsx
  - src/QuestionMarker.jsx
  - src/content/copy.js
  - src/content/pool.test.js
  - src/content/questions.js
  - src/game/board.js
  - src/game/density.test.js
  - src/game/engine.js
  - src/game/rng.js
covered_digest: "v4:sha256:e759eba095933ee6c6873f4e1ecf032ea9c8036bf511ae61c67d9ee618660fc5"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 5/5
  gaps_closed:
    - "G-05-2: when a quiz card opens in the pick state, focus starts on option A (also the Phase 4 card's first control)"
  gaps_remaining: []
  regressions: []
---

# Phase 5: A Question Every Third Draw Verification Report

**Phase Goal:** As a player, I want to face a question on about one draw in three, with an optional quiz, so that each game covers the core questions.
**Verified:** 2026-12-05T23:10:00Z
**Status:** passed
**Re-verification:** Yes, after gap closure (plan 05-28, UAT gap G-05-2)

The earlier report (2026-10-22) passed all five ROADMAP success criteria and was `human_needed` only because four device and assistive-technology checks had not been done. Since then Claude ran those checks in a real browser (05-UAT.md). Two passed, one found a real defect (G-05-2), and one needs a physical phone and was dropped. Plan 05-28 fixed G-05-2. This pass confirms the fix in the code, re-checks that nothing else moved, and settles the status.

## UAT outcome (05-UAT.md, status: complete)

| # | Item | Result | How |
|---|------|--------|-----|
| 1 | Quiz card on a phone in portrait | pass | Claude, live site, Chrome 157, 390x620 and 320x568 same-origin iframes. Real iPhone Safari and the installed app not testable by Claude; dropped per user |
| 2 | Keyboard and screen reader on desktop | issue (G-05-2), now fixed in code | Claude, real key presses. Tab order, Escape, result-line focus and focus return all passed; first focus landed on the scrolling body DIV when the body overflowed (6 of 6 samples). NVDA and Narrator speech not testable by Claude; dropped per user |
| 3 | Gold ? marker legibility on six colors | pass | Claude, 3x render, all six colors including yellow; physical phone dropped per user |
| 4 | Update offer on a real device | skipped (dropped) | Needs a real phone; not testable by Claude, dropped per user. The desktop two-deploy path was scripted at release (103 checks, none failed) |

Status decision: the user runs no UAT and items Claude cannot test are dropped, so the dropped items (real iPhone Safari, screen-reader speech, real-device service-worker update) are not human-verification items. Nothing is left pending, so the status is `passed`, not `human_needed`.

## Goal Achievement

### Observable Truths

ROADMAP success criteria 1 to 5 (the contract), plus the three plan 05-28 truths that close G-05-2.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A seeded simulation holds the rate at 0.30 to 0.36 questions per draw; question spaces carry a marker and keep their color | VERIFIED (regression check) | Engine, board, density tests unchanged since release `6619b0d` (`git diff --stat 6619b0d HEAD -- src scripts package.json vite.config.js .github public index.html` lists only `src/QuestionCard.jsx` and `src/QuestionCard.test.jsx`). Full suite re-run by the orchestrator: 23 files, 1027 passed, 1 skipped. Prior measured 0.324 / 0.327 / 0.329 |
| 2 | Pool deal with no repeats, core set first, rest stop when exhausted, under 1% of 4-player games run out | VERIFIED (regression check) | `src/game/engine.js`, `src/content/questions.js`, `src/content/pool.test.js` unchanged; release gates and exhaustion run (0 of 4000) in the passing suite |
| 3 | Quiz mode toggle off by default; pick one of 3 or Pass; no timer | VERIFIED (regression check) | `src/App.jsx` and `engine.js` unchanged; `App.flow.test.jsx` in the passing suite. UAT item 1 also exercised the pick view live |
| 4 | Reveal marks the right option by icon and text; each wrong option names its misconception; wrong or Pass costs nothing and the answer is shown | VERIFIED (regression check) | `src/QuestionCard.jsx` reveal path (`revealBody`, line 165) unchanged in behavior; 96 QuestionCard tests pass (re-run in this pass). UAT item 1: pick then Go deeper then Continue moved Christian +2 and passed the turn |
| 5 | Correct answer moves 2 plain spaces; cap 132; none while trapped; no new question | VERIFIED (regression check) | `board.js`, `engine.js` unchanged; bonus tests in the passing suite. UAT item 1 live: "right answer, +2 to #7" |
| 6 | G-05-2: a quiz card opening in the pick state puts first focus on option A whether or not the body overflows | VERIFIED | `src/QuestionCard.jsx:156` puts `ref={i === 0 ? firstRef : undefined}` on option A only; `:323` creates `firstRef`; `:387` passes it to `QuestionView`; `:337` mount effect calls `openCard(dialogRef.current, firstRef.current, resultRef.current, answerRef.current)`. `openCard` (`:76-81`) calls `showModal()` and then `focus()` on the first target with a focus function, so the browser's dialog focusing steps (which chose the overflowing scroller) no longer decide. Unit tests (describe at `src/QuestionCard.test.jsx:910`) pin the order (`['showModal','a']`), the fall-through, the open-dialog guard and which control carries `firstRef` in each state; 96 of 96 pass in this pass. Executor's scratch Chrome 157 and Edge 158 run (`focus-check.mjs`, not committed): 128 checks, 0 failed, option A focused at 1280x1100 and on three overflowing cards at 320x568. Tab order A, B, C, Pass and Escape unchanged |
| 7 | The Phase 4 card (Quiz mode off or a repeat landing) focuses "Show the answer" or "Show answer again" when it opens, and the Phase 4 view had the same drift | VERIFIED | `src/QuestionCard.jsx:248` puts `ref={firstRef}` on the reveal button, only before the reveal (the answer paragraph at `:244` carries `answerRef` after it). Covered by the same unit describe and by the executor's phase4 mode at 320x280 in both browsers (pool 11, fixed 17 first, fixed 17 again) |
| 8 | A forced close reopens on the spec's target for the state on screen (option A, reveal button, result line, answer paragraph) and nothing else about focus changes | VERIFIED | `onClose` (`:354-356`) calls the same `openCard(...)` with the ref order first, result, answer; React clears a ref on unmount, so the first non-null ref is the state's target. `:343-350` (answer and result focus effects) and `continueTurn` (`:69-73`, focus back to `#draw-card`) are untouched. Executor browser run covers forced close in pick, after Pass and after a Phase 4 reveal, plus Continue returning focus to the draw button |

**Score:** 8/8 truths verified (0 present but behavior-unverified).

Behavior note: truths 6 to 8 are ordering and focus invariants, so presence alone was not accepted. The invariant (show the dialog, then focus the first usable target, in that order) is exercised by passing unit tests I re-ran. Real-browser confirmation is the executor's scratch run, which I did not repeat; the plan 05-28 summary reports it and it matches the UAT's reproduction of the original drift (same two browsers, same overflow condition). This verifier read the code path end to end and found no way for the explicit `focus()` to lose to the scroller.

### Deferred Items

None.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/QuestionCard.jsx` | exports `openCard`; `firstRef` on option A and on the reveal button | VERIFIED | `export function openCard` at `:76`; one `showModal()` call site (`:78`); two `openCard(...)` calls (`:337`, `:355`); `firstRef` at `:156`, `:248`, `:323`, `:387` |
| `src/QuestionCard.test.jsx` | First-focus tests carrying `G-05-2` | VERIFIED | describe at `:910`; passes |
| Phase 5 engine, board, content, marker, App | unchanged since release | VERIFIED | git diff since `6619b0d` shows only the two files above |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `QuestionCard` mount effect and `onClose` | `openCard` | `openCard(dialogRef.current, firstRef.current, resultRef.current, answerRef.current)` | WIRED | `:337`, `:355` |
| `QuestionCard` | `QuestionView` | `firstRef={firstRef}` | WIRED | `:387`; see Warning W1 (no committed test guards this line) |
| `QuestionView` | option A / reveal button | `ref={i === 0 ? firstRef : undefined}` / `ref={firstRef}` | WIRED | `:156`, `:248` |
| `App.jsx` | `QuestionCard` | unchanged mount keyed per card, so the mount effect runs once per card | WIRED | not modified |

### Data-Flow Trace (Level 4)

Not applicable to the 05-28 change (focus control, no rendered data). Earlier Level 4 results (pool text, option order, result line, bonus note all FLOWING) stand; the data path files are unchanged since release.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| QuestionCard suite incl. G-05-2 describe | `npx vitest run src/QuestionCard.test.jsx` | 1 file, 96 passed | PASS |
| Full suite | run by orchestrator: `npm test` | 23 files, 1027 passed, 1 skipped | PASS (reported, not re-run) |
| Production build | run by orchestrator: `npm run build` | passed | PASS (reported, not re-run) |
| Source drift since release | `git diff --stat 6619b0d HEAD -- src scripts ...` | only `QuestionCard.jsx`, `QuestionCard.test.jsx` | PASS |
| No debt markers in the changed file | grep for `TBD|FIXME|XXX|TODO|HACK` in `src/QuestionCard.jsx` | none | PASS |

### Probe Execution

Step 7c: SKIPPED. No `scripts/*/tests/probe-*.sh` exists and no plan declares one.

### Requirements Coverage

Union of the 28 plans' `requirements:` fields, cross-checked against `.planning/REQUIREMENTS.md` (all eight are `[x]` and mapped to Phase 5 in the traceability table, lines 124 to 138). No orphans: REQUIREMENTS.md maps exactly QST-01, QST-03, QST-04, QUIZ-01 to QUIZ-05 to Phase 5, and every one appears in at least one plan (05-27 declares all eight). QST-06 is cited in plan truth text (comparison-card wording) but belongs to Phase 4 in REQUIREMENTS.md and is in no plan's `requirements:` field.

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| QST-01 | 05-01, 05-03, 05-08, 05-27 | About one draw in three; visible marker; color kept | SATISFIED | Truth 1 |
| QST-03 | 05-01, 05-02, 05-04, 05-06, 05-09 to 05-11, 05-27 | Pool, no repeats, core set first, rest stop | SATISFIED | Truth 2 |
| QST-04 | 05-02, 05-03, 05-15 to 05-26, 05-27 | Pool large enough, under 1% run out | SATISFIED | Truth 2 (40 cards, 0 of 4000) |
| QUIZ-01 | 05-05, 05-07, 05-27 | Quiz toggle, off by default | SATISFIED | Truth 3 |
| QUIZ-02 | 05-05, 05-09, 05-27, 05-28 | Pick one of 3 or Pass, no timer | SATISFIED | Truth 3, and now truth 6 (first focus on option A) |
| QUIZ-03 | 05-04 to 05-06, 05-09 to 05-26, 05-27 | Right option by icon and text; wrong options name misconceptions | SATISFIED | Truth 4 (tradition-kind wording per decision D-11, as in the prior report) |
| QUIZ-04 | 05-08, 05-09, 05-27 | Correct answer moves 2 plain spaces, cap 132, none while trapped | SATISFIED | Truth 5 |
| QUIZ-05 | 05-05, 05-27 | No penalty; answer still shown | SATISFIED | Truth 4 |

### Anti-Patterns Found

None in the files changed by 05-28. No stubs, empty handlers or debt markers.

### Warnings (advisory, none blocks the goal)

- **W1 (05-REVIEW.md WR-01).** No committed test checks that `QuestionCard` passes `firstRef` into `QuestionView` (`:387`). Deleting that line would leave 96 tests green and bring the overflow drift back. I confirmed the line is present now. Suggested follow-up: the one-line source assertion the review proposes.
- **W2 (IN-01).** The source-text tests that count `showModal()` and match the literal `openCard(...)` call are format-sensitive.
- **W3 (IN-02).** `focus()` runs with default scroll, so on a very short viewport a tall question heading could scroll above option A. Unmeasured; a design note, consistent with the UI spec.
- **W4 (not pushed).** `origin/main` is still `6619b0d`; local `main` is 18 commits ahead. The live site keeps the focus drift until the user approves a release push (05-28-SUMMARY.md, Release note). The code goal is met locally; the fix is not yet live.
- **Carried forward, unchanged:** the open 05-REVIEW-DISPOSITION.md rows (12 open, including WR-01 option-length tell on the quiz, WR-02 "plain spaces" bonus wording, and the stray-quote BSB display defect), which weaken quality but do not falsify a success criterion, as in the prior report.

### Human Verification Required

None. Real iPhone Safari, the installed Home Screen app, NVDA or Narrator speech and a real-device service-worker update cannot be tested by Claude and were dropped by the user's rule ("You do all testing. If you can't do it we don't need it."), so they are recorded as dropped in 05-UAT.md rather than handed over.

### Gaps Summary

No gaps. G-05-2 is closed in code: `openCard` shows the dialog and then focuses option A (or the Phase 4 reveal button, the result line, or the answer paragraph, by state), the change is covered by passing unit tests, and the five ROADMAP success criteria and all eight requirement IDs still hold with no source change to the engine, board, content or App since the verified release. Remaining items are advisory warnings (W1 to W4); the most useful follow-ups are a one-line test for W1 and the release push for W4.

---

_Verified: 2026-12-05T23:10:00Z_
_Verifier: Claude (gsd-verifier)_
