---
phase: 06-phone-and-projector-play
plan: 24
subsystem: ui
tags: [react, motion, css-animations, reduced-motion, playwright, vitest]

requires:
  - phase: 06-phone-and-projector-play (plan 06-23)
    provides: app.css flip keyframes, settleMotion/finishAnimations, the presenter hold
  - phase: 06-phone-and-projector-play (plans 06-09, 06-10, 06-11, 06-12, 06-18)
    provides: data-variant/data-frame (Sheet), data-shell/data-question-space (card), data-knob, data-handoff/data-disc, data-press on the deck
provides:
  - "M6 sheet and card open: ppp-rise (phone) and ppp-fade-scale (wide), 240ms cubic-bezier(0.22,1,0.36,1)"
  - "M7 handoff: ppp-fade on the dialog and ppp-grow on its disc, 300ms ease-out"
  - "M8 press: [data-press] transform transition 80ms, scale 0.98 on :active"
  - "M9 waiting pulse: SVGBoard prop pulse draws circle[data-pulse] in the active token group; ppp-pulse 1600ms looping"
  - "M10 knob: [data-knob] transition rule (see Deviations: the inline transition still wins)"
  - "src/layout/motionCss.test.js source pins on app.css; e2e reduced-motion group (43 checks); motion group part (n)"
affects: [06-25, 06-26, 06-27, 06-29]

actuals:
  tokens: 8400
  tasks: 1
  commits: 1
plan_head_before: 67e4cb6367e77b6db3c6553f73abd1ed16f98d8f
plan_head_after: d6bb8935b1f05a6faea562f910df18c59418de6e

tech-stack:
  added: []
  patterns:
    - "Every motion is a keyframe or transition in src/app.css attached by an attribute selector; the one reduced-motion rule is the last rule in the file"
    - "Reduced-motion backstop: sample document.getAnimations() in animation frames and judge each animation's endTime minus localTime"

key-files:
  created:
    - src/layout/motionCss.test.js
    - e2e/checks/reduced-motion.mjs
  modified:
    - src/app.css
    - src/layout/SVGBoard.jsx
    - src/layout/playScreen.jsx
    - e2e/checks/motion.mjs
    - .planning/phases/06-phone-and-projector-play/deferred-items.md

key-decisions:
  - "The pulse ring is drawn after the token's own circles and before its number, so e2e queries for '[data-token] circle' still find the token disc and the number stays a direct child"
  - "The handoff 400ms tap guard is unchanged; how the new 300ms fade relates to it is recorded in deferred-items.md under the open tap-guard question, for the user"
  - "The focus-ring rule moved above the keyframes so the reduced-motion block is the last rule in app.css (no behavior change)"

patterns-established:
  - "A new looping animation must cycle no faster than 500ms and a one-shot one must be at most 1600ms, or motionCss.test.js fails"
  - "e2e reads of a just-mounted animated element wait two frames: a 0.01ms reduced-motion pass is pending (drawn at its first keyframe) until Chrome commits a frame"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "Sheets and the question card rise (phone) or fade in from 0.98 (wide) in 240ms; the handoff fades in and its disc grows in 300ms; pressed buttons and the deck give to 0.98; closing is instant"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/layout/motionCss.test.js#gives each surface the motion of the UI-SPEC table (M6 to M10)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs motion (part n)"
        status: pass
    human_judgment: false
  - id: D2
    description: "While the deck waits, the active token shows a gold ring that grows 11 to 16 units and fades every 1600ms; none once the game is over"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/layout/motionCss.test.js#the waiting ring the stylesheet pulses (M9)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs motion (part n) and reduced-motion (ring checks)"
        status: pass
    human_judgment: false
  - id: D3
    description: "With reduced motion, nothing runs longer than 200ms after a draw, a bonus Continue or a win, on phone and projector; the card, the handoff and the end block appear within 300ms; the pulse ring is a still ring"
    requirement: LAY-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs reduced-motion"
        status: pass
      - kind: unit
        ref: "src/layout/motionCss.test.js#has exactly one reduced-motion block, and it is the last rule in the file"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-12-07
status: complete
---

# Phase 6 Plan 24: Surface Motions and the Reduced-Motion Proof Summary

**Sheets and question cards rise or fade in, the handoff fades in with a growing disc, pressed buttons give, and the waiting pilgrim's token pulses with a gold ring. All of it lives in `src/app.css` by attribute selector. The new reduced-motion e2e group shows that nothing runs longer than 0.01ms with reduced motion on.**

## Performance

- **Duration:** about 25 min
- **Started:** 2026-12-07T00:57:50Z
- **Completed:** 2026-12-07T01:23Z
- **Tasks:** 1
- **Files modified:** 7 (2 created)

## Accomplishments

- `src/app.css`: keyframes `ppp-rise` (translateY of `calc(24 * var(--u, 1px))` and opacity 0, to none and 1), `ppp-fade-scale`, `ppp-fade`, `ppp-grow` and `ppp-pulse` (scale 1 and 0.8 opacity, to 1.45 and 0). Rules: the card frame `[data-question-space]` in `dialog[data-shell="sheet"][open]` and `[data-frame]` in `dialog[data-variant="bottom"][open]` rise; the overlay and center versions fade from scale 0.98; `dialog[data-handoff][open]` fades and its `[data-disc]` grows; `[data-press]` / `[data-press]:active`; `[data-knob]`; `[data-pulse]` with `transform-box: fill-box; transform-origin: center`. The reduced-motion block is now the last rule; the focus ring moved above the keyframes.
- `SVGBoard` takes `pulse` (default false). When it is true, the active token group gets `<circle data-pulse aria-hidden r=11 fill=none stroke=ACCENT stroke-width=1.5 opacity=0.6>`, drawn after the disc and gem and before the number.
- `playScreen.jsx` `board()` passes `pulse` = `game.phase==="play" && game.ts==="draw" && !mo.holding`.
- `src/layout/motionCss.test.js` (9 tests): the eight keyframes are each defined once and are the only ones; every attribute selector is present with its motion values; there is exactly one `prefers-reduced-motion` block and nothing follows it; there are no class selectors, no `@import`, no `url(` and no outline removal; each animation is at most 1600ms (breathe 6s aside), loops are at least 500ms, and transitions are at most 240ms. It also renders SVGBoard and checks that the ring markup appears only when `pulse` is true. QuestionCard.jsx still has none of its forbidden words.
- `e2e/checks/reduced-motion.mjs` (43 checks): see the JSON line below. The motion group gains part (n): with motion on, the phone handoff has one running finite `ppp-fade` and its disc one `ppp-grow`, the Settings sheet frame one `ppp-rise` (phone) or `ppp-fade-scale` (projector), and the waiting ring runs `ppp-pulse` with endTime Infinity.

## Reduced-motion JSON line

From `node e2e/run.mjs reduced-motion motion card handoff phone` (E2E OK). The per-moment `ring` and `worst` fields were left out here to keep the line short:

```
{"reducedMotion":{"decks":{"draw":"222224","bonus":"222224","win":"2223FC"},"everyMs":50,"recordMs":2000,"limitMs":200,"phone":{"draw":{"maxLeftMs":0.01,"samples":38,"animationsSeen":42,"cardMs":37,"cardClosedMs":null,"handoffMs":null,"endMs":null},"bonus":{"maxLeftMs":0.01,"samples":41,"animationsSeen":106,"cardMs":null,"cardClosedMs":3,"handoffMs":3,"endMs":null},"win":{"maxLeftMs":0.01,"samples":41,"animationsSeen":2,"cardMs":null,"cardClosedMs":9,"handoffMs":null,"endMs":9,"ringsAfter":0}},"projector":{"draw":{"maxLeftMs":0.01,"samples":39,"animationsSeen":43,"cardMs":39,"cardClosedMs":null,"handoffMs":null,"endMs":null},"bonus":{"maxLeftMs":0.01,"samples":41,"animationsSeen":18,"cardMs":null,"cardClosedMs":47,"handoffMs":null,"endMs":null},"win":{"maxLeftMs":0.01,"samples":40,"animationsSeen":1,"cardMs":null,"cardClosedMs":9,"handoffMs":null,"endMs":9,"ringsAfter":0}},"longestRemainingMs":0.01}}
```

**Longest remaining animation time seen: 0.01ms** (the reduced-motion transition length) at all six moments. Typical worst entries: `transform on div` (camera stage), `transform on rect[data-lantern]` and `background-color on li`. The pulse ring was present and still (no running animation, transform none, opacity 0.6, identical 300ms apart) before the draw, after the bonus Continue and before the winning draw on both presets. No ring was left after the win.

Surfaces with motion on (motion part n): phone handoff `ppp-fade` 1 running finite, disc `ppp-grow` 1, ring `ppp-pulse` running with end Infinity, sheet `ppp-rise` 1 (read 13ms after the tap). Projector: ring `ppp-pulse`, sheet `ppp-fade-scale` 1 (20ms).

## Task Commits

1. **Task 1: the small motions, the waiting pulse and the reduced-motion proof** - `d6bb893` (feat)

## Verification

- `npx vitest run src/layout src/ui src/QuestionCard.test.jsx src/App.characterization.test.jsx`: 24 files, 610 passed, 1 skipped (before the ring render test was added; motionCss.test.js has 9 tests after it).
- `npx vitest run src/build-output.test.js`: 13 passed.
- `npm test`: 46 files, 1628 passed, 1 skipped.
- `npm run build && node e2e/run.mjs reduced-motion motion card handoff phone`: reduced-motion 43, motion 107, card 81, handoff 121, phone 424, E2E OK.
- Extra, because the required reading asked for it: `node e2e/run.mjs contrast look sound`: contrast 155, look 38, sound 86, E2E OK. The handoff tap-guard check passed in its group.
- The group can fail: with the reduced-motion block cut from app.css (backup copy, then restored and compared with `cmp`), `node e2e/run.mjs reduced-motion --expect-fail` printed E2E EXPECTED-FAIL OK. `ppp-breathe` was reported as never ending, and the ring checks read a scaled, fading ring.

## Decisions Made

- The ring sits after the token's disc and gem and before its number. The camera, look, phone, large-text and motion e2e groups read `[data-token] circle` as the token disc, and the number must stay a direct child.
- The pulse shows only while `ts` is `draw` and nothing is held. The ring therefore appears when the deck is ready and is gone during a move, an open card and the end screen.
- The tap guard was not changed. Deferred-items.md now explains how the fade relates to it: the guard still covers the whole first 400ms after opening, but on a cold first frame it ends while the handoff is still partly see-through. That is the same open design question, left to the user.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Check timing] The first pulse-ring read waits two frames**
- **Found during:** Task 1 e2e (projector win moment, first run)
- **Issue:** the ring mounted in the commit that passed the turn still had its 0.01ms reduced-motion pass pending, so for one frame it was drawn at its first keyframe (opacity 0.8, scale 1).
- **Fix:** `ringStill` waits two animation frames before its first read. One frame at 0.8 instead of 0.6 is not a flash and not motion.
- **Files modified:** e2e/checks/reduced-motion.mjs
- **Commit:** d6bb893

**2. [Rule 2 - Missing check] The ring render test went into motionCss.test.js**
- The plan's file list has no SVGBoard or playScreen test file. A short `renderToString` test of the `pulse` prop was added to `motionCss.test.js` so the hook the stylesheet targets is pinned by a unit test as well as e2e.

**3. [Rule 1 - Wording] `playSteps` in e2e/checks/motion.mjs is now exported** so the reduced-motion group can reuse it. No behavior change.

### Not changed (noted)

- **M10 easing:** `src/layout/controls.jsx` (not in this plan's files) still sets an inline `transition: left 120ms ease` on the knob. Inline styles outrank the new `[data-knob] { transition: left 120ms ease-out }` rule, so the knob slides in 120ms with `ease`, not `ease-out`. Reduced motion still cuts it, because that rule is `!important`. To use the stylesheet rule, a later plan that edits controls.jsx can drop the inline `transition` (only the tokens test pins `MOTION.knob`).
- The optional 120ms opacity fade for dialogs under reduced motion was not built (the plan's flagged assumption).

**Total deviations:** 3 auto-fixed (1 check timing, 1 added test, 1 export). **Impact on plan:** none on scope.

## Issues Encountered

None. Every e2e run passed on its first attempt apart from the ring-read timing described above.

## Known Stubs

None added. The presenter's `effects` and `endHold` stay empty on purpose for 06-25 (from 06-21).

## Facts for later plans

- **06-25 (celebrations):** the reduced-motion group is the backstop the plan says 06-25 reruns. Its three moments are `draw` (firstQuestion), `bonus` (quizBonus) and `win` (shortGame, final draw), each sampled 2s at 50ms. Any new animation must have at most 200ms left under reduced motion. Looping ones are cut to one 0.01ms pass by the global rule. A new keyframe must be added to `KEYFRAMES` in `src/layout/motionCss.test.js`, and each keyframe may be used by exactly one `animation:` declaration (the test counts them). Loops must be at least 500ms, one-shots at most 1600ms, transitions at most 240ms. Keep the reduced-motion block last.
- **Pulse:** `SVGBoard` prop `pulse`; ring `[data-token][data-active="true"] [data-pulse]`. It is the third circle in the token group, so `querySelector('[data-token] circle')` still returns the disc. With motion on it has one infinite animation, which `finishAnimations` correctly skips.
- **Handoff fade:** with motion on, `dialog[data-handoff][open]` has a 300ms `ppp-fade` that `settleMotion()` finishes on any tap. The tap guard is still 400ms from showModal; see deferred-items.md.
- **Surfaces start transparent:** with motion on, a sheet frame, a card frame or the handoff starts at opacity 0 for its first frame (fill `both`). An e2e check that reads sizes or contrast on those surfaces with motion on should wait 300ms or finish animations first. Reduced-motion runs (the default context) are not affected.
- **e2e helpers:** `playSteps` is exported from e2e/checks/motion.mjs. `recordSurfaces` (not exported) reads animations on an element right after a tap, polling with setTimeout(0).
- **M10:** the knob's inline transition still wins over the stylesheet rule (see Deviations).

## User Setup Required

None.

## Next Phase Readiness

Ready for 06-25 (celebrations), which reruns the reduced-motion group.

## Self-Check: PASSED

- FOUND: src/layout/motionCss.test.js, e2e/checks/reduced-motion.mjs, .planning/phases/06-phone-and-projector-play/06-24-SUMMARY.md
- FOUND commit: d6bb893 (ancestor of HEAD)

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-07*
