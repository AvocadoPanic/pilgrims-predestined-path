---
phase: 06-phone-and-projector-play
plan: 23
subsystem: ui
tags: [react, motion, css-animations, presenter, playwright, vitest]

requires:
  - phase: 06-phone-and-projector-play (plan 06-21)
    provides: presenter timeline (beatsFor, createPresenter, skipAll), flip beat and snapshot field
  - phase: 06-phone-and-projector-play (plan 06-22)
    provides: presenter wired into App (ui.motion, holding, mover), handoff hidden while holding
provides:
  - "M2 card flip: app.css keyframes ppp-flip-out and ppp-flip-in on [data-flip]; CardView prop flip ('out' shows the deck picture, 'in' marks the drawn face)"
  - "Rule 2 turn-end beat: a Continue group ends by MOTION.turnEndCap (1400ms, later beats overlap), then the 400ms hold, then the handoff or the camera glide"
  - "Rule 4 skip: src/ui/motion.js finishAnimations(doc); App settleMotion() first in every handler"
  - "On phone and compact a deck tap during the turn-end hold brings up the handoff and never draws past it"
affects: [06-24, 06-25, 06-26, 06-27]

actuals:
  tokens: 12000
  tasks: 2
  commits: 3
plan_head_before: 17e3bfc0c1cd65e13c3735aa2919a7a68056e035
plan_head_after: 9ebd36103fcd06d77fc1bed82fb21bbd071966b0

tech-stack:
  added: []
  patterns:
    - "Motion declared in src/app.css by attribute selector and keyframes; components only set data-* hooks"
    - "settleMotion() = presenter.skipAll() + finishAnimations(document) at the top of every action handler"

key-files:
  created:
    - src/ui/motion.js
  modified:
    - src/app.css
    - src/layout/CardView.jsx
    - src/layout/CardView.test.jsx
    - src/layout/playScreen.jsx
    - src/ui/presenter.js
    - src/ui/presenter.test.js
    - src/App.jsx
    - e2e/checks/motion.mjs

key-decisions:
  - "Deck tap during the turn-end hold on phone and compact: settle the motion and show the handoff instead of drawing (UI-SPEC: the handoff never draws, the move plays then the handoff appears; finishing the motion puts the handoff over the deck). Wide full density has no handoff, so there the tap draws at once."
  - "Continue-group cap lays later beats earlier by the overrun (each keeps its length) and cuts a beat still running at 1400ms, instead of scaling durations like the draw-group cap"

patterns-established:
  - "Every App action handler starts with settleMotion(); new handlers (06-26 Sound button, 06-25 celebrations) should do the same"
  - "e2e taps that need precise timing are made inside page.evaluate with element.click() and read in the next animation frames"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "On Draw the deck narrows and the drawn face widens (M2), the token sets out at the flip midpoint; with reduced motion no flip mark ever shows"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/layout/CardView.test.jsx#the flip (D-19 M2, plan 06-23)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs motion (parts g and f)"
        status: pass
    human_judgment: false
  - id: D2
    description: "After a Continue that moves the pilgrim the move plays (at most 1400ms), the view holds 400ms, then the handoff opens (phone) or the camera turns (projector); no move or Pass to: at once"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/ui/presenter.test.js#the 1400ms cap / the 400ms hold / the no-move case"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs motion (parts h, i, j)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A tap on any enabled control finishes all running motion and then acts; a deck tap during the hold on a phone shows the handoff and does not draw"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/ui/presenter.test.js#skipAll mid-group / a racing present() / finishAnimations"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs motion (parts k, l, m)"
        status: pass
    human_judgment: false

duration: 35min
completed: 2026-12-07
status: complete
---

# Phase 6 Plan 23: Card Flip, Turn-End Beat and Skip-on-Tap Summary

**The deck flips over to the drawn card (175ms out, 175ms in, from app.css), a bonus or shortcut plays and holds 400ms before the handoff or camera turn, and every tap first finishes all running motion through `settleMotion()` (presenter.skipAll plus the new `finishAnimations`).**

## Performance

- **Duration:** 35 min
- **Started:** 2026-12-07T00:10:48Z
- **Completed:** 2026-12-07T00:46:11Z
- **Tasks:** 2
- **Files modified:** 9 (1 created)

## Accomplishments

- M2 card flip: `@keyframes ppp-flip-out` and `ppp-flip-in` with `[data-flip="out"]` and `[data-flip="in"]` rules in `src/app.css`; `CardView` takes `flip` and shows the deck picture (a `div`, `aria-hidden`, no id, no control) while it narrows, then the drawn face marked `data-flip="in"`. A null flip renders the same markup and text runs as before (all curated traces pass).
- Rule 2: `beatsFor` caps a Continue group (a group opened by `shortcut` or `bonus`) at `timing.turnEndCap`; later beats move earlier by the overrun and overlap the ride, and a beat still running at the cap is cut there. The existing hold beat gives the 400ms hold after a move only. `present()` now finishes a still-playing group (`settle()`) before presenting new events.
- Rule 4: new `src/ui/motion.js` `finishAnimations(doc)` (imports nothing) finishes only animations whose computed `endTime` is finite, contains per-animation errors and does nothing without `getAnimations`. App's `settleMotion()` runs first in draw, next, continue, answer, play again, handoff dismissal, sheet open and close, and the quiz, large-text and sound toggles.
- The handoff question from 06-22 is settled: on a phone or in compact density, a deck tap while the view holds the move that ended the turn calls `settleMotion` only (the `onDraw` passed to the play screen is `settleMotion` in that state), so the handoff appears at once over the deck and no card is drawn. The tap lands before the handoff opens, so the handoff's 400ms guard is untouched.

## Task Commits

1. **Task 1: the deck flips to the drawn card (tracer)** - `8a99bde` (feat)
2. **Task 2: turn-end beat and taps that finish motion** - `2f9821e` (test, RED) and `9ebd361` (feat, GREEN)

## Measurements (motion e2e, production build)

From the `{"motion": ...}` JSON line of the `node e2e/run.mjs motion handoff` run (motion 99 checks, handoff 121 checks, E2E OK):

| What | Phone | Projector |
|------|-------|-----------|
| Flip-out first seen after the Draw tap | 7ms | 21ms |
| Flip-in first seen | 207ms | 221ms |
| Flip mark at 600ms | none, face shows "Red" | none, face shows "Red" |
| Token first movement sample | 257ms | 254ms |
| Bonus Continue (deck 222224, +2 from 14 to 16): card closed | 8ms | - |
| Token on the bonus space | 308ms | 305ms |
| Handoff opened (phone) / camera turned to the next pilgrim (projector) | 708ms | 771ms |
| Handoff recap | "Christian: right answer, +2 to #16" | - |
| Continue with no move: handoff opened | 5ms | - |
| Deck tapped 154ms into the bonus hold | handoff up at once, no card drawn, still open 300ms later | - |
| Pass to tapped 102ms into a draw (flip "out", token not yet moving) | - | turn passed, no flip mark and token on space 6 at 119ms |
| Draw 100ms into the camera glide back to pilgrim 1 | - | glide was running; drawn at once |

Motion parts all true: phone a, b, c, d, e, f, g, h, j, m; projector a, b, c, d, e, f, i, k, l.

## Verification

- `npx vitest run src/layout/CardView.test.jsx src/App.characterization.test.jsx src/App.flow.test.jsx src/QuestionCard.test.jsx`: 4 files, 190 passed, 1 skipped.
- `npx vitest run src/ui/presenter.test.js src/ui src/App.characterization.test.jsx src/App.flow.test.jsx`: 13 files, 348 passed, 1 skipped.
- `npm test`: 45 files, 1619 passed, 1 skipped.
- `node e2e/run.mjs motion look`: motion 70, look 38, E2E OK (Task 1).
- `node e2e/run.mjs motion handoff`: motion 99, handoff 121, E2E OK (Task 2).
- Full sweep of all 15 groups: 14 passed (smoke 6, shell 126, camera 102, wide 103, phone 424, card 81, setup 61, large-text 85, wakelock 33, contrast 155, overflow 281, sound 86, look 38, motion 99). Handoff failed once there (see Issues); rerun alone it passed 121/121.
- Acceptance: `grep -c ppp-flip-out src/app.css` = 2; `src/ui/motion.js` has no import; presenter.test.js has named cases for the 1400ms cap, the 400ms hold, the no-move case, skipAll mid-group and a racing present().

## TDD Gate Compliance (Task 2)

- RED `2f9821e`: 8 of 42 presenter tests failed. The cap cases failed on their assertions (group end 1600 and 2000 vs 1400; the hold case `done` 4 vs 5 at 1400ms); the five `finishAnimations` cases failed because `src/ui/motion.js` did not exist (loaded at run time in the RED commit so only those cases failed). Semantic assessment: the cap failures are the planned behavior missing; the motion.js failures are the module missing, as expected before GREEN. The no-move, NEXT, skipAll-mid-group and racing-present cases passed at RED: 06-21 already had that behavior, and they now pin it.
- GREEN `9ebd361`: all 42 pass; the test now imports `motion.js` statically. No refactor commit.

## Decisions Made

- Deck tap during the hold shows the handoff instead of drawing. UI-SPEC "Interaction Contract" Continue row and line 402 say the move plays and then the handoff appears, and the handoff never draws. Rule 4 says finish the motion, then act; once the hold is finished the handoff covers the deck, so the tap has nothing to draw through. The deck is not disabled or hidden; only its effect in that state changes. Wide full density has no handoff and draws at once (check l).
- The Continue cap shifts beats, it does not scale them: rule 2 says overlap, and anything still running at 1400ms is cut. With today's numbers (ride 600, a bonus of at most 2 spaces = 300ms) no real Continue reaches the cap; 06-25's ring and floater will.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug in the plan's check design] Draw-during-glide check (l) moved to its own run on the character-card deck**
- **Found during:** Task 2 e2e
- **Issue:** the plan chained (e) onto (d) on the color deck. Spaces 0 and 6 sit in the same clamped corner view on the projector, so passing to pilgrim 1 on space 0 moved no camera and there was no glide to tap into (`glidingAtDraw: false`).
- **Fix:** `recordGlideDraw` uses the character-card deck (pilgrim 0 flies to space 42; that turn ends with Continue because space 42 opens a card), then taps Draw 100ms into the glide back to space 0, and first checks that a transition is running on the stage.
- **Files modified:** e2e/checks/motion.mjs
- **Committed in:** 9ebd361

**2. [Rule 2 - Missing check] Added check (m): a deck tap during the hold on a phone**
- **Found during:** Task 2 (orchestrator brief: the next pilgrim must always see the handoff before they can draw)
- **Fix:** taps the deck 150ms after the bonus Continue; asserts the handoff comes up at once, no card is drawn, and the handoff is still open 300ms later.
- **Files modified:** e2e/checks/motion.mjs, src/App.jsx
- **Committed in:** 9ebd361

**3. [Rule 1 - Wording] A comment in App.jsx said "the last turn", which matches the owned phrase "Last turn" case-insensitively; reworded to "the previous turn" before commit.**

---

**Total deviations:** 3 auto-fixed (2 check design, 1 wording). **Impact on plan:** no scope change; every plan check is present, (l) runs on a deck where a glide exists.

## Issues Encountered

- In the full 15-group sweep, the handoff group's tablet tap-guard probe failed once: the raw tap sent right after Start reached the page 517ms after the handoff opened, so the 400ms guard correctly let it through and two follow-on checks failed. The same code passed the handoff group 121/121 twice when it ran alone or second (taps 76 to 88ms after open). Nothing this plan changed runs between Start and that tap. Treated as the known busy-machine timing flake (phase notes on the cold first frame), not a regression.

## Known Stubs

None added. `effects` and `endHold` in the presenter snapshot stay empty on purpose for 06-25 (from 06-21).

## Facts for later plans

- 06-24: the flip is `[data-flip]` in app.css; M8 press uses `data-press`, which the flip-out picture does not carry. The handoff still appears with no fade; when 06-24 adds M7, note that `settleMotion()` in `dismissHandoff` and on the deck will finish that fade too (finite animation).
- 06-24/06-26: every new action handler should start with `settleMotion()` (module-level in App.jsx). `toggleSound`, `openSheet` and `closeSheet` are now App functions (the play screen gets `onToggleSound: toggleSound`, `onOpenSheet: openSheet`, `onCloseSheet: closeSheet`; setup gets `toggleSound`).
- 06-25: celebrations that join a Continue group must fit the 1400ms cap; `beatsFor` already shifts later beats earlier and cuts at the cap for groups headed by `shortcut` or `bonus`.
- On phone and compact the `onDraw` given to the play screen is `settleMotion` (not `draw`) while `holding` and a handoff is due. Anything that reads `actions.onDraw` identity should expect that.
- e2e motion helpers added: `recordBonus(ctx, preset, game, { deckTapMs })`, `recordPlainContinue`, `recordSkips`, `recordGlideDraw`, `playSteps`, `motionOn`; the recorder now notes `closedAt`, `handoffAt` and `recap`, and `flipOutAt`, `flipInAt`, `flipSeen`, `flipAtDone`, `faceAtDone`. None are exported.
- The tap-guard start question (deferred-items.md) is unchanged.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 06-24 (small surface motions, rule 7, reduced-motion proof).

## Self-Check: PASSED

- FOUND: src/ui/motion.js, .planning/phases/06-phone-and-projector-play/06-23-SUMMARY.md
- FOUND commits: 8a99bde, 2f9821e, 9ebd361 (ancestors of HEAD)

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-07*
