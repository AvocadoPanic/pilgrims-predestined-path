---
phase: 06-phone-and-projector-play
plan: 25
subsystem: ui
tags: [react, svg, css-animations, reduced-motion, presenter, playwright, vitest]

requires:
  - phase: 06-phone-and-projector-play (plans 06-21 to 06-23)
    provides: the presenter (beatsFor, createPresenter, snapshot fields effects and endHold), turnEndCap, settleMotion
  - phase: 06-phone-and-projector-play (plan 06-24)
    provides: app.css motion rules by attribute selector, motionCss.test.js pins, the reduced-motion e2e group, playSteps
provides:
  - "Presenter effects: kinds ring, ring-small, floater, burst, hop, pulse, rays; flag still; endHold on a win"
  - "SVGBoard prop effects; layers g[data-effects=back] (rays, behind the castle) and g[data-effects=front] (over the tokens); data-effect, data-still, data-hop"
  - "app.css keyframes ppp-ring, ppp-ring-small, ppp-float, ppp-hop, ppp-trap-pulse, ppp-rays, ppp-sheen, ppp-check"
  - "End block held on the end screen while ui.motion.holding or ui.motion.endHold"
  - "e2e group celebrations (125 checks); reduced-motion group extended to 82 checks"
affects: [06-26, 06-27, 06-29]

actuals:
  tokens: 18600
  tasks: 3
  commits: 4
plan_head_before: 201dc65d9c17fe13012bf007d6f431d60cadc4e7
plan_head_after: 7ce3c03c916b5481af366f970820051076c8a7ad

tech-stack:
  added: []
  patterns:
    - "Celebrations are plain data on the presenter snapshot, each with its own removal timer beside the motion timers; the board only draws them and app.css only moves them"
    - "An effect that must move a token without replacing its inline transform animates the CSS translate property"

key-files:
  created:
    - e2e/checks/celebrations.mjs
  modified:
    - src/ui/presenter.js
    - src/ui/presenter.test.js
    - src/layout/SVGBoard.jsx
    - src/layout/SVGBoard.test.jsx
    - src/layout/playScreen.jsx
    - src/layout/motionCss.test.js
    - src/app.css
    - e2e/checks/reduced-motion.mjs

key-decisions:
  - "Effects run on their own timers, so an effect can outlast the move it marks (the shortcut ring fades while the token is at rest); skipAll and reset clear them, so any tap removes every effect"
  - "A Continue group's effects are cut at turnEndCap (1400ms) from the group's start, per UI-SPEC Motion rule 2"
  - "The escape burst and hop start with the freed draw (time 0 of its group), before the steps at the flip midpoint; beatsFor timing is unchanged"
  - "Reduced motion: one still ring per move group (shortcut plus bonus in one Continue gives one ring, at the bonus destination), removed after 600ms by a timer; still rays stay until a tap settles motion"
  - "The hop animates the CSS translate property on g[data-token], because a transform animation would replace the token's inline transform"
  - "The rays are drawn in their own aria-hidden layer before the castle, so they sit behind it"
  - "The sheen only plays for a right pick: the selector is [data-quiz-result=correct] [data-correct=true], since the correct option also carries data-correct after a wrong answer or a Pass"
  - "On the phone, an empty row of the action row's height stands in for the held end block, so the board does not resize under the glide to Glorification"

patterns-established:
  - "A new effect kind needs: a presenter beat in effectsFor (and stillEffectsFor if it has a reduced variant), a shape in SVGBoard effectShape, a keyframe in KEYFRAMES and a rule in EFFECT_RULES in motionCss.test.js"
  - "animation: none declarations are left out of the one-animation-per-keyframe count in motionCss.test.js"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "C1: a shortcut ride ends with a gold ring at the destination, gone after 500ms"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/ui/presenter.test.js#shortcut: a gold ring at the destination when the ride ends, removed 500ms later"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs celebrations (phone and projector shortcut)"
        status: pass
    human_judgment: false
  - id: D2
    description: "C2: after a right answer the correct block's sheen (600ms) and the check mark's draw (300ms) run once; nothing runs after a wrong answer or a Pass"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/layout/motionCss.test.js#the right-answer sheen peaks at alpha 0.12 over the block, in gold, and needs no url"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs celebrations (phone right answer, wrong answer, Pass)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs contrast card"
        status: pass
    human_judgment: false
  - id: D3
    description: "C3 to C6: bonus floater and small rings, escape burst and hop, a gentle two-pass trap pulse with no red and no page movement, Glorification rays and three rings with the end block held until 1200ms after arrival"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/ui/presenter.test.js#createPresenter: celebrations"
        status: pass
      - kind: unit
        ref: "src/layout/SVGBoard.test.jsx#the celebrations layer (D-19)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs celebrations"
        status: pass
    human_judgment: false
  - id: D4
    description: "Reduced motion: one still ring for a shortcut, a bonus and an escape (gone within 1s), nothing for a trap, still rays on a win, the end block at once, nothing sampled with more than 200ms left"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/ui/presenter.test.js#reduce mode cases"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs reduced-motion"
        status: pass
    human_judgment: false
  - id: D5
    description: "No effects or end hold in the hook harness or under renderToString; recorded games and the end screen baseline unchanged"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "npx vitest run src/App.characterization.test.jsx src/App.flow.test.jsx; npm test"
        status: pass
    human_judgment: false
  - id: D6
    description: "Whether the celebrations feel right from the back row of a room (size, brightness, timing taste)"
    verification: []
    human_judgment: true
    rationale: "Visual taste on a real projector; the user runs no UAT, so this stays a judgment item for the phase verifier"

duration: 37min
completed: 2026-12-07
status: complete
---

# Phase 6 Plan 25: Celebrations Summary

**The presenter now emits celebration effects as plain data: a gold ring where a shortcut ride lands, a "+2" floater and small rings on bonus steps, a burst and a token hop on escape, a soft two-pass pulse on a trap, and rays plus three rings at Glorification with the end block held 1200ms after arrival. The board draws them in aria-hidden layers, app.css moves them, the right answer shines once on the card, and with reduced motion each becomes a still mark or nothing.**

## Performance

- **Duration:** about 37 min
- **Started:** 2026-12-07T01:29:13Z
- **Completed:** 2026-12-07T02:06Z
- **Tasks:** 3 (4 commits: Task 2 is TDD with a RED commit)
- **Files modified:** 9 (1 created)

## Accomplishments

- `src/ui/presenter.js`: `EFFECT_MS`, `WIN_RINGS`, `WIN_RINGS_APART`, `END_HOLD_MS` exported. `effectsFor` plans effects from beats with motion; `stillEffectsFor` plans the reduced variants. Effects and the end hold live on their own timers (`fxTimers`) next to the motion timers; `skipAll`, `reset`, a new game and a racing `present()` clear them. Ids come from a per-presenter counter.
- `src/layout/SVGBoard.jsx`: prop `effects`. `g[data-effects="back"]` (before the castle, holds `rays`) and `g[data-effects="front"]` (after the tokens), both `aria-hidden="true"` and `pointer-events="none"`, empty at rest. A `hop` effect sets `data-hop` on that pilgrim's `g[data-token]`. Still effects carry `data-still` (ring r16 at 0.8; rays at 0.5).
- `src/layout/playScreen.jsx`: passes `effects={mo.effects}`; the end block shows only when `!(mo.holding || mo.endHold)`. On the phone an empty `div[data-end-wait]` of `ACTION_ROW_H` takes its place while held.
- `src/app.css`: the eight new keyframes and their rules, all before the reduced-motion block; `[data-still] { animation: none; }` after the effect rules.
- Tests: 12 new presenter cases, 5 new SVGBoard cases, 4 new motionCss cases (16 keyframes pinned). `npm test`: 46 files, 1649 passed, 1 skipped.

## Measured removal times

From `node e2e/run.mjs celebrations reduced-motion contrast card` (E2E OK). The longest stay for each effect kind, over both presets (all under 3000ms):

```
"removalMs":{"ring":500,"floater":916,"ring-small":250,"pulse":799,"burst":516,"rays":2398}
```

Phone moments from the celebrations JSON line:

- shortcut (deck 2222NC, to 60): ring first at 630ms, stayed 499ms.
- bonus (222224, +2 to 16): floater "+2" at 13ms for 916ms; small rings at 163ms and 329ms, 250ms and 234ms.
- right answer: at 40ms `ppp-sheen` (end 600) and `ppp-check` (end 300) running on the block and its check; at 1006ms neither is running.
- wrong answer, Pass: effects layer stayed empty; the card's only animation was the finished `ppp-rise`.
- trap (2223Z4, space 98): one pulse at 500ms for 799ms; nothing red; the screen root did not move.
- freed: burst at 1ms for 516ms; token `data-hop` from 1ms to 317ms.
- win (2223FC): token at 133 at 465ms; rays at 498ms for 2398ms; rings at 498, 798 and 1098ms; camera on 133 from 198ms; end block at 1697ms (1232ms after arrival). Projector: arrival 470ms, end block 1702ms.

## Reduced-motion JSON line (trimmed)

```
{"reducedMotion":{"decks":{"draw":"222224","bonus":"222224","win":"2223FC","shortcut":"2222NC","trap":"2223Z4"},"recordMs":2000,"limitMs":200,
 "phone":{"bonus":{"maxLeftMs":0.01,"handoffMs":9,"effects":[{"kind":"ring","still":true,"first":9,"gone":625}]},
          "win":{"maxLeftMs":0.01,"endMs":9,"effects":[{"kind":"rays","still":true,"first":9,"gone":null}]},
          "shortcut":{"maxLeftMs":0.01,"effects":[{"kind":"ring","still":true,"first":15,"gone":630}]},
          "trap":{"maxLeftMs":0.01,"effects":[]},
          "escape":{"maxLeftMs":0.01,"effects":[{"kind":"ring","still":true,"first":26,"gone":659}]}},
 "projector":{...same checks passed...},"longestRemainingMs":0.01}}
```

## Task Commits

1. **Task 1: a gold ring bursts at the end of a shortcut (tracer)** - `1796fbd` (feat)
2. **Task 2: bonus, freedom, trap pulse, Glorification, reduced variants** - `91c5ac6` (test, RED) and `b6e8c6d` (feat, GREEN)
3. **Task 3: effect keyframes, the right-answer sheen, reduced-motion proof** - `7ce3c03` (feat)

## Verification

- `npx vitest run src/ui src/layout src/App.characterization.test.jsx src/App.flow.test.jsx`: 24 files, 554 passed, 1 skipped (after Task 2).
- `npx vitest run src/layout src/ui src/QuestionCard.test.jsx src/App.characterization.test.jsx`: 24 files, 632 passed, 1 skipped (after Task 3). `src/build-output.test.js`: 13 passed.
- `npm test`: 46 files, 1649 passed, 1 skipped.
- Task 1: `node e2e/run.mjs celebrations motion`: celebrations 10, motion 107, E2E OK. Tracer re-verified before expansion.
- Task 2: `node e2e/run.mjs celebrations motion handoff`: 116, 107, 121, E2E OK.
- Task 3: `npm run build && node e2e/run.mjs celebrations reduced-motion contrast card`: 125, 82, 155, 81, E2E OK.
- Final code: `node e2e/run.mjs motion handoff`: 107, 121, E2E OK. Every e2e run passed on its first attempt.

## TDD Gate Compliance

Task 2: RED `91c5ac6` (10 of the 12 new cases failed; the shortcut case already passed from Task 1 and the no-effect case passes trivially), GREEN `b6e8c6d` (54 presenter tests pass). No refactor commit.

## Decisions Made

See key-decisions in the frontmatter. The two with the most effect on later plans: effects are cleared by any tap (every App handler calls `settleMotion()`), and a Continue group's effects end by 1400ms from its start.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] motionCss.test.js updated in Task 1**
- **Found during:** Task 1. The plan said the test would still pass, but it pins the full keyframe list and the animation count, so adding `ppp-ring` failed it.
- **Fix:** added `ppp-ring` to `KEYFRAMES` in the Task 1 commit (6 files instead of 5). Task 3 did the full update.
- **Commit:** 1796fbd

**2. [Rule 1 - Bug] The hop uses the `translate` property on the token group, not a transform on an inner group**
- **Issue:** the plan put `data-hop` on the token group and the animation on "a token's inner group". There is no inner group, and the digit must stay a direct child of `g[data-token]`. A `transform` animation on the token group would replace its inline placement transform.
- **Fix:** `[data-token][data-hop] { animation: ppp-hop ... }` with keyframes on `translate`, which adds to the inline transform.
- **Commit:** 7ce3c03

**3. [Rule 1 - Bug] The sheen selector requires a right pick**
- **Issue:** `li[data-correct="true"]` is also present after a wrong answer or a Pass (the reveal marks the right option), so a plain `[data-correct="true"]` rule would celebrate a wrong answer.
- **Fix:** `[data-quiz-result="correct"] [data-correct="true"]` (and its `polyline`). QuestionCard.jsx not edited.
- **Commit:** 7ce3c03

**4. [Rule 1 - Bug] The end block is also held while the winning move plays, and the phone bar keeps its height**
- **Issue:** endHold starts when `present()` runs (in an effect after the render), so the first render after the winning draw would show the end block for a frame; and removing the action row at once would grow the board under the glide.
- **Fix:** hold while `holding || endHold`; on the phone an empty `div[data-end-wait]` of the action row's height takes the place of the held block. Neither is ever true with reduced motion, in the harness or under renderToString.
- **Commit:** b6e8c6d

**5. [Rule 2 - Missing check] The burst shares `ppp-ring` through a CSS variable**
- The plan asked for both "reuse ppp-ring" and "a 2.7 end scale". The keyframe ends at `scale(var(--ring-end, 2.8))` and the burst rule sets `--ring-end: 2.7`; one `animation:` declaration covers both selectors, as the one-declaration-per-keyframe rule requires.
- **Commit:** 7ce3c03

**6. [Rule 2 - Missing check] The rays are 2400ms, over the 1600ms one-shot limit**
- The UI-SPEC gives 2400ms. motionCss.test.js now allows exactly 2400ms for `ppp-rays` and keeps the 1600ms limit for every other one-shot.

**Total deviations:** 6 auto-fixed (1 blocking, 3 bugs, 2 test-rule adjustments). **Impact on plan:** no scope added; all needed for the stated behavior.

## Issues Encountered

None. Every e2e run passed on its first attempt.

## Known Stubs

None.

## Facts for later plans

- **06-26 (sound):** attach cues where the presenter adds effects: `effectsFor` in src/ui/presenter.js has one branch per moment (ride end = S7, bonus floater = S2, freed flip = S6, trap arrival = S5, win arrival = S10). The right-answer sheen (C2, S8) is CSS only, triggered by the ANSWER result, not a presenter effect.
- **Effects in the snapshot:** `pres.effects` reaches `ui.motion.effects` (App.jsx already passed it). Shape `{ id, kind, at, player?, n?, still? }`. Any App handler (they all call `settleMotion()`) removes every effect at once, including the reduced-motion still rays on the end screen.
- **endHold:** true from the winning `present()` until 1200ms after the timeline's arrival; never in reduce mode. playScreen holds the end block on `holding || endHold`. The phone uses `div[data-end-wait]` (aria-hidden, no text) as a placeholder while held.
- **e2e:** `escapeSteps(game)` is exported from e2e/checks/celebrations.mjs (steps after the trap scenario's landing up to the escape draw: `{ steps, who, trap }`). The celebrations group records with motion on for 4s per moment (about 3 minutes for the group).
- **SVGBoard layers:** `[data-effects]` matches two groups (back and front); count children over both.
- **06-27/06-29 contrast:** the floater is gold (`ACCENT`) on the `HALO` stroke, an existing pair; it only appears with motion on, so the contrast group (reduced motion) never sees it.

## User Setup Required

None.

## Next Phase Readiness

Ready for 06-26 (sound for each celebration).

## Self-Check: PASSED

- FOUND: e2e/checks/celebrations.mjs, src/ui/presenter.js, src/layout/SVGBoard.jsx, src/app.css, .planning/phases/06-phone-and-projector-play/06-25-SUMMARY.md
- FOUND commits (ancestors of HEAD): 1796fbd, 91c5ac6, b6e8c6d, 7ce3c03

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-07*
