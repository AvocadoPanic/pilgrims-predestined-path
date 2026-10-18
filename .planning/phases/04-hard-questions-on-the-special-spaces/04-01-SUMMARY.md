---
phase: 04-hard-questions-on-the-special-spaces
plan: 01
subsystem: ui
tags: [react, reducer, dialog, vitest, content-schema]

requires:
  - phase: 03-honest-copy-on-a-tested-engine
    provides: pure reducer in src/game/engine.js, copy module, characterization fixture and harness
provides:
  - asked map, question record, CONTINUE action and the question turn state in the reducer
  - QuestionCard (native dialog shell plus pure QuestionView with four states and a fallback)
  - src/content/questions.js (SOURCES, CITES, citeLabel, QUESTIONS) with the first record, Sea of Providence (103)
  - QUESTION_UI labels in src/content/copy.js
  - test drivers that settle an open card, and 15 engine tests for the question rules
affects: [04-02 verifier, 04-03 card-view and record-shape tests, 04-04 reading level gate, 04-05 tracer sign-off, 04-06 to 04-13 card batches, phase 5 quiz and pool]

actuals:
  tokens: 9300
  tasks: 2
  commits: 2
plan_head_before: db1d838857198a8d0a4de5f54408ea92459b4924
plan_head_after: ea7fe798b7d8670cbd8f38dd45bbebda52e2929d

tech-stack:
  added: []
  patterns:
    - "Pure view plus stateful shell: QuestionView renders from props, QuestionCard owns reveal and Go deeper state and the dialog"
    - "Citation text is derived from CITES and SOURCES by citeLabel, never typed on a card"
    - "Cards keyed by event count and space index so a new card always opens in its first state"
    - "Test drivers settle an open card (CONTINUE) before recording a step, so the legacy fixture is never re-recorded"

key-files:
  created:
    - src/QuestionCard.jsx
    - src/content/questions.js
  modified:
    - src/game/engine.js
    - src/App.jsx
    - src/content/copy.js
    - src/game/engine.test.js
    - src/game/engine.replay.test.js
    - src/App.characterization.test.jsx
    - src/App.flow.test.jsx

key-decisions:
  - "Shortcut landings emit land at DRAW and shortcut at CONTINUE; the pilgrim waits on 48 or 85 while the card is open"
  - "Continue is one tap: the shell calls onContinue (CONTINUE) then onNext (NEXT); the characterization driver settles with CONTINUE alone so step pairing matches the legacy fixture"
  - "The card shell guards Continue with a once-only flag so a stale second tap cannot pass the turn twice"
  - "A missing record renders the space name and Continue only, so play never stalls behind an empty overlay"

patterns-established:
  - "Reducer question state: ts 'question', question { at, again, to }, asked { [space]: true } per game"
  - "Content module is data only, imports nothing, and is never imported by src/game"

requirements-completed: [QST-02, QST-05, QST-07, QST-08, QST-09]

coverage:
  - id: D1
    description: "Reducer opens a question on every special-space landing, marks the space asked, waits in ts 'question', and CONTINUE closes it (hopping on a shortcut); NEXT and DRAW are ignored while a card is open"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#question cards (QST-07, QST-08, QST-09, D-04, D-05)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Repeat landing on an asked space, by any pilgrim, gives again: true; START clears asked"
    requirement: "QST-07"
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#a second pilgrim landing on an asked space later gets again: true, and the asked map is per game (QST-07)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A trap opens its card once on the landing draw and never on a stillTrapped turn"
    requirement: "QST-08"
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#stillTrapped draws open no card and go straight to waiting for the next pilgrim (QST-08)"
        status: pass
    human_judgment: false
  - id: D4
    description: "A shortcut keeps the pilgrim on 48 or 85 while the card is open and CONTINUE moves them to 60 or 97"
    requirement: "QST-09"
    verification:
      - kind: unit
        ref: "src/game/engine.test.js#a shortcut keeps the pilgrim on 48 or 85 while the card is open, and CONTINUE hops even for the repeat view"
        status: pass
    human_judgment: false
  - id: D5
    description: "The race is unchanged card for card: 180 legacy games, curated traces, screen baselines and the engine-only replay still match the untouched fixture"
    verification:
      - kind: integration
        ref: "npx vitest run src/App.characterization.test.jsx src/game/engine.replay.test.js"
        status: pass
    human_judgment: false
  - id: D6
    description: "The card for Sea of Providence shows the four states (first, revealed, deeper, again) with layered reveal, plain-text citations and the missing-record fallback"
    requirement: "QST-05"
    verification: []
    human_judgment: true
    rationale: "Render tests for the card views are plan 04-03 Task 2; this plan checked the states once with renderToString in a scratch run. The look and wording are signed off by the user in plan 04-05 (D-15)."

duration: 9min
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 01: Question Card Tracer Summary

**Reducer question state (asked map, question record, CONTINUE) with a native-dialog QuestionCard and the Sea of Providence card record, one tap on Continue passing the turn, and the 180-game legacy race unchanged**

## Performance

- **Duration:** 9 min
- **Started:** 2026-10-18T17:08:56Z
- **Completed:** 2026-10-18T17:17:41Z
- **Tasks:** 2
- **Files modified:** 9 (2 created, 7 modified)

## Accomplishments

- Landing on any of the 18 special spaces now sets `ts: 'question'`, records the space in `asked`, and waits; `CONTINUE` closes the card (making the shortcut hop on 48 and 85) and `NEXT`/`DRAW` return the same state object while a card is open.
- `QuestionCard` mounts over the play screen as a native `<dialog>` opened with `showModal()` (guarded for StrictMode, Escape prevented, forced close reopens), with `QuestionView` rendering first, revealed, deeper and again states plus the name-and-Continue fallback.
- `src/content/questions.js` holds the schema (SOURCES, CITES, citeLabel, QUESTIONS) and the first record, Sea of Providence (103), with citations built from records (`WCF 5.3`, `Calvin, Institutes III.20.3 (Beveridge)`, `Acts 27:31 (BSB)`).
- Four test drivers settle an open card in the same commit as the engine change; `legacy-trace.json` is untouched (its only commit is `test(03-01)`), and the engine-only replay, characterization and screen baselines pass.
- 15 new engine tests pin repeat landings, trap timing, shortcut deferral, BACKWARD and nowhere character landings, winning draws and the reducer guards.

## Task Commits

1. **Task 1: End-to-end tracer, land on Sea of Providence, read the card, Continue passes the turn** - `e2218b9` (feat)
2. **Task 2: Pin the engine rules** - `ea7fe79` (test)

**Plan metadata:** recorded in the docs commit that follows this file (docs: complete plan).

## Test Counts and Verification

- Baseline before the plan: 362 passed, 1 skipped (15 files). After: **377 passed, 1 skipped (15 files)**. `engine.test.js` went from 56 to 71 tests (15 new, three old-behavior tests rewritten as two-step tests).
- Task 1 verify: `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content` gave 238 passed, 1 skipped; `npm run build` succeeded; the fixture check printed `fixture untouched`.
- Task 2 verify: `npx vitest run src/game src/App.flow.test.jsx` gave 152 passed.
- Mutation check (the single `state.ts === 'question'` guard in `next()` replaced by `false`): output `mutation caught`; the failing test was `question cards ... > NEXT and DRAW while a card is open return the same object, and a second CONTINUE changes nothing`; `engine.js` restored and `git diff --quiet -- src/game/engine.js` succeeded afterwards.
- Tracer gate: `<verify>` carried only `<automated>` commands in end-of-phase mode, re-run end to end after the commit with the full `npm test` (377 passed). Tracer verified end-to-end.

## Card 103 Draft Wording as Committed

Wording is a draft for the user's sign-off in plan 04-05 (D-15); quotes are verified in plan 04-02.

- Question: "If God has already decided everything, why pray?"
- Quip: "Yes, God knew you were going to ask. That is why he told you to."
- Answer: "God plans how things happen as well as what happens. Prayer is one of the ways he works, and he tells us to pray. Praying also teaches us to trust him."
- Go deeper, paragraph 1: "God does not only decide where the road ends. He decides the steps along it too (WCF 3.6). Everything happens as he plans, and he plans for it to happen through real causes, including our free choices (WCF 5.2)."
- Go deeper, paragraph 2: "In his usual way of working, God "maketh use of means, yet is free to work without, above, and against them, at his pleasure" (WCF 5.3)."
- Go deeper, paragraph 3: "Calvin heard this objection too. Why did the Lord teach us to pray? "It was not so much for his sake as for ours." (Calvin, Institutes III.20.3 (Beveridge))"
- Go deeper, paragraph 4: "Paul shows how it works on a ship in a storm. God promised that no one on board would die (Acts 27:22 (BSB)). Then Paul told the soldiers that the sailors had to stay on board or they could not be saved (Acts 27:31 (BSB)). The promise and the means went together."
- Verse block: Acts 27:31 (BSB), whole verse.
- Discussion prompt: "What is something you would pray for and also work for?"
- voice `plain`, tone `wry`, `compare: null`, `exceptions: {}`, id `fixed.providence`.

## Files Created/Modified

- `src/game/engine.js` - `asked`, `question`, `continueQuestion`, `CONTINUE` case, NEXT guard, shortcut landing deferral
- `src/QuestionCard.jsx` - `cardState`, `continueTurn`, pure `QuestionView`, default `QuestionCard` shell on a native dialog
- `src/content/questions.js` - sources, atomic cite records, `citeLabel`, record 103
- `src/content/copy.js` - `QUESTION_UI` label strings
- `src/App.jsx` - `id="draw-card"`, `settle` handler, keyed `QuestionCard` mount (CRLF preserved)
- `src/game/engine.test.js` - `stepOf` helper, three old-behavior tests rewritten, 15 new `question cards` tests
- `src/game/engine.replay.test.js`, `src/App.characterization.test.jsx`, `src/App.flow.test.jsx` - drivers settle an open card

## Decisions Made

- Followed the plan's contracts exactly (`question { at, again, to }`, shortcut `land` at DRAW and `shortcut` at CONTINUE, one-tap Continue).
- Added a once-only flag in the card shell around `continueTurn` (see deviations) so the "turn passes exactly once" truth holds even if a stale tap arrives.
- Fallback state for a missing record keeps the normal `data-card-state` value (derived from props) rather than inventing a fifth state.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Once-only guard on Continue in the card shell**
- **Found during:** Task 1 (QuestionCard shell)
- **Issue:** `continueTurn` runs `onContinue` then `onNext`. A second call on the same mounted card (a stale handler or a double tap before unmount) would dispatch `CONTINUE` (ignored) and then `NEXT` again, passing a second turn. The plan truth "the turn passes exactly once" needs this to hold at the shell, not only by the card unmounting.
- **Fix:** a `sent` ref in `QuestionCard`; `settle` returns early after the first call.
- **Files modified:** src/QuestionCard.jsx
- **Verification:** reducer-level double CONTINUE is pinned in engine tests; the shell guard is exercised by the scratch render and will be pinned by plan 04-03's card tests.
- **Committed in:** e2218b9

---

**Total deviations:** 1 auto-fixed (1 missing critical)
**Impact on plan:** No scope change; a few lines inside the planned shell.

### Plan-structure note (not a rule deviation)

Task 2 is marked `tdd="true"`, but its behavior already existed from the Task 1 tracer, so the new tests were green on first run and there was no separate RED commit. The plan's own mutation check stands in for RED: replacing the NEXT guard makes the new tests fail, and restoring it makes them pass. This is a `type: execute` plan, so no plan-level TDD gate section applies.

## Known Stubs

| File | Reason |
|------|--------|
| `src/content/questions.js` | Only space 103 has a record. The other 17 special spaces open the missing-record fallback (name and Continue). Intentional: tracer first (D-15), and nothing is pushed before all 18 are signed off (D-18). Resolved by plans 04-06 to 04-13. Recorded in `.planning/WINDOWS.md`. |

## Issues Encountered

- A stray `cat > /dev/null` in one scratch command waited on stdin until the shell timed out; no files were affected.
- `git diff` prints a CRLF warning for `src/App.jsx` and `src/App.flow.test.jsx` (working copies are CRLF, the repository stores LF); edits preserved each file's existing endings.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 04-02 can verify the quotes in `CITES` (the `wcf-5.3` quote is the phrase it mutates) and plan 04-03 can write card-view and record-shape tests against `QuestionView`, `cardState`, `continueTurn` and the `data-*` hooks.
- Plan 04-05 is the user's sign-off of the card 103 wording and the Edge check of native `<dialog>` (Research A4); no other card should be written before it.
- No blockers.

## Self-Check: PASSED

- Created files exist: src/QuestionCard.jsx, src/content/questions.js.
- Commits exist on HEAD: e2218b9, ea7fe79.
- `npm test`: 377 passed, 1 skipped; `npm run build` succeeded; fixture untouched.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
