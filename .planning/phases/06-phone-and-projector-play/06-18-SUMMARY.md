---
phase: 06-phone-and-projector-play
plan: 18
subsystem: ui
tags: [react, svg, css, look, e2e, playwright]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-16 board label halos and contrast gates; 06-17 overflow backstops and the D-23 layout gate; 06-06 camera frame-gap spike (option A)"
provides:
  - "Board look: lantern light on the active token, three-stroke road, gem highlights, filter-free token shadows, breathing Glorification glow"
  - "Deck restyled as a card back (row layout, gold glow while onDraw is set, data-press) and the drawn card as a card face (data-drawn, stacked swatches)"
  - "e2e look group (38 checks) and named exports of the camera group's page helpers and frame-gap spike"
affects: [06-19, 06-22, 06-24, 06-25, 06-27]

actuals:
  tokens: 14000
  tasks: 2
  commits: 2
plan_head_before: 3001da5215738852dc41d0749f516b8025c6f491
plan_head_after: 5fe655aa4e82586bdc443164d07d57afd6cb09bf

tech-stack:
  added: []
  patterns:
    - "Board light and depth are SVG gradients only; no SVG filter anywhere in the camera layer"
    - "Board element moved by an inline CSS transform with a transition (lantern), so reduced motion makes it a jump"
    - "e2e check groups may import named helpers from another group (look imports camera)"

key-files:
  created:
    - src/layout/CardView.test.jsx
    - e2e/checks/look.mjs
  modified:
    - src/layout/SVGBoard.jsx
    - src/layout/SVGBoard.test.jsx
    - src/app.css
    - src/layout/CardView.jsx
    - e2e/checks/camera.mjs
    - e2e/checks/large-text.mjs
    - e2e/checks/overflow.mjs

key-decisions:
  - "The lantern centers on the active token's drawn center (space point offset -6, -12, by stack order), not the bare space point, so it sits on the pilgrim and the 2px e2e check holds"
  - "Glow gradient peak raised from 0.35 to 0.5 with the rect at opacity 0.7, so the resting and reduced-motion glow is unchanged (0.35) and ppp-breathe (0.7 to 1) gives 0.35 to 0.5"
  - "Gem overlays are drawn inside each stroke (r minus half the stroke width), so strokes stay unchanged"
  - "Drawn card: 12u padding, 8u gap after the mark, no gap between text lines, double swatches stacked; the first try (16u padding and gap) made a Double Green card 151.5px at 320x568 against the 150px reserved row and 191px against 176px with Large text on a 390 phone"

patterns-established:
  - "data-space={i} on each plain space fill circle; question spaces are read through QuestionMarker's second circle"
  - "data-drawn on the drawn card; data-swatch on each swatch; the card's text sits in one column span"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "Board: lantern, three-stroke road, gem highlights, filter-free token shadows, every space fill equal to CHX, no new text"
    requirement: LAY-01
    verification:
      - kind: unit
        ref: "src/layout/SVGBoard.test.jsx#the look keeps the board (D-19)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs look (no filter in the stage, lantern within 2px of the active token)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Glorification glow breathes with motion on and is static under reduced motion"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs look (breathe animation running and endless; nothing past 200ms under reduced motion)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Deck as a card back and drawn card as a card face, text runs and order unchanged, at least 96u, steady action row"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/layout/CardView.test.jsx"
        status: pass
      - kind: integration
        ref: "src/App.characterization.test.jsx (recorded cardText runs)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs look phone large-text overflow"
        status: pass
    human_judgment: false
  - id: D4
    description: "No change to play, contrast or glide smoothness"
    requirement: LAY-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs smoke shell camera wide setup phone handoff large-text wakelock contrast overflow card look (E2E OK)"
        status: pass
      - kind: unit
        ref: "npm test (1459 passed, 1 skipped)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Whether the lantern, gems and card faces look good on a real phone and projector"
    verification: []
    human_judgment: true
    rationale: "Visual taste; the user runs no UAT, so this is recorded for the phase verifier and the UI review, not for a human test"

duration: 53min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 18: The Look, Board and Cards Summary

**SVG-only lantern light that glides onto the active token, a three-stroke road, gem highlights over every space and token, filter-free token shadows and a breathing Glorification glow; the deck restyled as a gold-edged card back and the drawn card as a tinted card face, with every space color, text run and e2e gate unchanged.**

## Performance

- **Duration:** 53 min
- **Started:** 2026-12-06T20:14:56Z
- **Completed:** 2026-12-06T21:08:08Z
- **Tasks:** 2
- **Files modified:** 9 (2 created)

## Accomplishments

- `src/layout/SVGBoard.jsx`: both SVG filters removed; gradients `gem` and `lantern` added; a 2900-unit `rect[data-lantern]` (aria-hidden, no pointer events) between the background art and the road, moved by `transform: translate(...)` with a 700ms `MOTION.glide.ease` transition; road strokes 26/22/16; `data-space` on each plain disc with a gem overlay inside its stroke; per token a shadow ellipse (rx 8, ry 3, 9 below), the token and a gem overlay; `data-breathe` on the glow rect.
- `src/app.css`: `@keyframes ppp-breathe` (opacity 0.7 to 1) and `[data-breathe] { animation: ppp-breathe 6s ease-in-out infinite alternate; }`; the existing reduced-motion rule stops it.
- `src/layout/CardView.jsx`: deck and drawn card in one row; deck glow only while `onDraw` is a function; `data-press` on the deck; `data-drawn` and `data-swatch` hooks.
- Tests: 8 new SVGBoard tests (all 134 fills against CHX, no filter, gems, road, lantern, shadows, glow, no new text) and 11 CardView tests.
- `e2e/checks/look.mjs`: 38 checks on phone and projector.

## Look JSON line and frame gaps

Final full run (all 13 groups, production build):

```
{"look":"frame-gap","throttle":4,"limitMs":100,"seed":"22223E","from":0,"to":90,"phone":{"largestGapWhileMovingMs":17,"movingFromMs":154,"movingSpanMs":1148,"largestGapFromTapMs":116.5,"glideMs":768,"frames":74},"projector":{"largestGapWhileMovingMs":83.4,"movingFromMs":148,"movingSpanMs":1165,"largestGapFromTapMs":99.8,"glideMs":768,"frames":67}}
```

Judged (option A, from the first moving frame, limit 100ms): phone 17ms, projector 83.4ms. Other look runs: phone 17.2/33.6/33.3/17/33.6, projector 66.6/83.4/100/83.9/82.9.

Extra frame-gap batches with a scratch group (recordGlide repeated; not committed), largest gap while moving in ms:
- HEAD board (before this plan), projector: run 1 `66.8, 66.8, 66.7, 66.6, 66.7, 66.4, 66.6, 66.7`; run 2 `133.1, 99.8, 17.1, 66.6, 66.7, 49.9, 50, 83.8`. Phone: `183.2, 33.2, 17.1, 17, 50, 34, 17.2, 17.3`.
- New board, projector: `116.2, 82.8, 66.5, 66.7, 99.9, 133, 66.4, 33.9` and `83.6, 49.9, 83.8, 66.4, 49.8`. Phone: `200.1, 17.2, 32, 49.9, 100, 33, 17.5, 17.1`.
- Variants with no breathe, no lantern transition, neither, or no gems gave the same spread (17 to 150ms, with outliers mostly in the first recording after launch).

Reading (inferred): the projector preset sits near the limit before and after this plan, and the spread on this machine is as wide on the old board as on the new one, so no added paint cost could be told apart from noise. The camera group failed once in this session (projector 116.4ms, the known flake in the phase notes) and passed on every later run, including the final full run.

## Task Commits

1. **Task 1: Board light and depth (tracer)** - `019c5fc` (feat)
2. **Task 2: Deck as a card back, drawn card as a card face** - `5fe655a` (feat)

Tracer gate: auto mode off, human_verify_mode end-of-phase, verify automated only, so the verify was re-run (fast gate green, look and camera pass, contrast pass) and the plan expanded to Task 2.

## Files Created/Modified

- `src/layout/SVGBoard.jsx` - lantern, road, gems, shadows, breathe hook, no filters
- `src/layout/SVGBoard.test.jsx` - look tests
- `src/app.css` - ppp-breathe keyframes and rule
- `src/layout/CardView.jsx` - card back and card face
- `src/layout/CardView.test.jsx` - new
- `e2e/checks/look.mjs` - new look group
- `e2e/checks/camera.mjs` - named exports only (THROTTLE, GAP_LIMIT_MS, install, readCamera, settle, activeSpace, tap, findLongJump, recordGlide)
- `e2e/checks/large-text.mjs`, `e2e/checks/overflow.mjs` - read the drawn card's text from its new column

## Decisions Made

See key-decisions in the frontmatter.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] camera.mjs gained named exports**
- **Found during:** Task 1
- **Issue:** The plan asks look.mjs to repeat the camera group's frame-gap measurement; the helpers were module-private.
- **Fix:** `export` on nine existing declarations; no behavior change. camera.mjs was not in files_modified.
- **Committed in:** 019c5fc

**2. [Rule 1 - Bug] Lantern centered on the token, not the space point**
- **Found during:** Task 1
- **Issue:** The interface says "the active pilgrim's point" (`BOARD_POINTS[position]`), but the plan's e2e check wants the lantern within 2px of the active token, and tokens sit 6 left and 12 up of the point (23px on a phone). The mutation run showed 23 to 42px apart with the space point.
- **Fix:** The lantern uses the token's drawn center (same formula as the token).
- **Committed in:** 019c5fc

**3. [Rule 1 - Bug] Drawn card overflowed the reserved phone action row**
- **Found during:** Task 2 (`phone` group: phoneSmall board and bottom bar changed height by 1.5px)
- **Issue:** The one-row layout narrows the text column by the swatch width, so long cards wrapped more: 151.5px at 320x568 (row 150px) and 191.4px with Large text at 390x844 (row 176px).
- **Fix:** Drawn card padding 12u, mark gap 8u, no gap between text lines, double swatches stacked. Measured tallest card after the fix: 129.3 (320 normal), 105.9 (390 normal), 163.2 (390 large), 124.1 (844x390 normal), 107.7 (667x375 large). ACTION_ROW_H and the text sizes are unchanged.
- **Committed in:** 5fe655a

**4. [Rule 3 - Blocking] large-text and overflow groups found no card text spans**
- **Found during:** Task 2
- **Issue:** Both groups read the drawn card's three text spans as direct children of the card; they are now in a text column. overflow's (a) scenario draws a character card (two text spans now, icon beside them).
- **Fix:** Both read the column; overflow measures a character card as a color card by putting a 32u swatch in place of the emoji and adding a third span, then undoes both.
- **Committed in:** 5fe655a

**5. [Scope] Location go-to line no longer italic**
- The plan's step 3 sets the go-to line as Label (not italic); the text run is unchanged.

---

**Total deviations:** 4 auto-fixed (2 Rule 1, 2 Rule 3), plus one plan-directed style change.
**Impact on plan:** Needed to meet the plan's own checks and the existing layout gates. No limit or reserved height was changed.

## Issues Encountered

- Frame-gap noise on this machine (see above). One camera-group failure at 116.4ms on projector mid-session; passed on rerun and in the final run.
- Python `write_text` on Windows wrote CRLF once; normalized before staging (all files are LF in the index and work tree).

## Facts for later plans

- `SVGBoard` contracts: `rect[data-lantern]` (inline `transform` and a fixed 700ms transition; plan 06-22 can tie it to the token's move time via the `LANTERN_MS` constant in SVGBoard.jsx), `rect[data-breathe]` (glow, opacity attr 0.7), `circle[data-space]` on plain discs, `url(#gem)` overlays. Token group order: ellipse, token circle, gem circle, number; `[data-token] circle` still finds the token circle first.
- `CardView` hooks: deck `#draw-card[data-press]` (06-24 can animate it), drawn card `[data-drawn]`, swatches `[data-swatch]`, text in one column span (last span child of the card).
- Drawn card spacing (12u padding, 8u gap) was sized against ACTION_ROW_H; a change to CardView text, padding or the swatch must be re-measured with the phone, large-text and overflow groups.
- WINDOWS 9 (open, untouched in status): with Large text at 320x568 the tallest card is now 211.7px (was 216) against 176px, board 104px in the overflow scenario (was 99 with four pilgrims). Compact 844x390 with Large text: tallest 187.4px (was 207).
- WINDOWS 7 (open): the look runs record 33 to 117ms from the tap on phone; still owned by 06-22.
- `e2e/checks/look.mjs` prints `{"look":"frame-gap",...}` every run; `LOOK_NOTES=1` also prints card sizes.
- `node e2e/run.mjs smoke shell camera wide setup phone handoff large-text wakelock contrast overflow card look` passed in full (E2E OK) at 5fe655a.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 06-19.

## Self-Check: PASSED

- Files exist: src/layout/CardView.test.jsx, e2e/checks/look.mjs, src/layout/SVGBoard.jsx, src/layout/CardView.jsx, src/app.css
- Commits on main: 019c5fc, 5fe655a
- Fixture guard printed "fixture untouched"; npm test 1459 passed, 1 skipped; full e2e E2E OK

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
