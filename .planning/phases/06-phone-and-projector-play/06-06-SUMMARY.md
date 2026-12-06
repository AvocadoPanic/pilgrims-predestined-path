---
phase: 06-phone-and-projector-play
plan: 06
subsystem: ui
status: halted
tags: [camera, board, css-transform, resizeobserver, glide, e2e, cpu-throttle, spike, lay-01, lay-02]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-01: e2e runner, presets, mirror driver; 06-02: tokens (CAMERA_ZOOM, MOTION, BG, CHX); 06-03: PLAY.boardLabel and the copy ownership rules; 06-04 and 06-05: fixed screen roots, rootProps, --u and --t"
provides:
  - "src/ui/camera.js: BOARD_W, BOARD_H, cameraOffset, glideMs, clampDrag (pure, no import). isTap is NOT there yet (Task 3)"
  - "src/layout/SVGBoard.jsx: the board moved out of App.jsx (default export) and BOARD_POINTS; tokens carry data-token and data-active"
  - "src/layout/BoardViewport.jsx: BoardViewport({ target, targetIndex, label, glide, style, children }); zoomed stage, glide on a new target, instant re-center on a new size. No snapKey, drag, wheel or keys yet (Task 3)"
  - "e2e/checks/camera.mjs: 76 checks; following, label height, resize, reduced motion and the frame-gap spike"
affects: [06-07, 06-09, every plan that depends on 06-06, LAY-01, LAY-02]

plan_head_before: faf863c67a52bce75067d9b34a00e18586960eb5
plan_head_after: c67c53ed7715178dd1ecdbf22d4736287930ca74
commits: 3

actuals:
  tokens: 14595
  tasks: 2
  commits: 3

estimate_note: "tokens is chars/4 over the added and removed lines of git diff faf863c..c67c53e (58381 chars), seven files; about 14000 of those chars are the board code moving from App.jsx to SVGBoard.jsx. The plan estimated 100000 for three tasks; two were done"

tech-stack:
  added: []
  patterns:
    - "Camera = pure math in src/ui/camera.js plus one CSS transform with a CSS transition on a stage sized in text units; React does not render the board again for a glide"
    - "A prop change that must start a transition is handled by setting state during render, so the new place and its transition time reach the page in one commit"
    - "A size change is read by one ResizeObserver and applied with flushSync, so the new place is on the page in the frame of the resize"
    - "An e2e group installs its page-side readers once (window.__cam) and reads positions from bounding boxes, so a reading is true mid-glide"

key-files:
  created:
    - src/ui/camera.js
    - src/ui/camera.test.js
    - src/layout/BoardViewport.jsx
    - src/layout/BoardViewport.test.jsx
    - src/layout/SVGBoard.jsx
    - e2e/checks/camera.mjs
  modified:
    - src/App.jsx

key-decisions:
  - "06-06: HALTED after Task 2. The frame-gap gate fails as written (largest gap 117 to 150ms at 4x CPU throttle on phone and projector, limit 100ms) and the plan says to stop and not raise the limit. Task 3 (drag, wheel, keys, snap-back) is not started"
  - "06-06: the long frame is the one that carries the draw, not the glide: the same draw on the build before the camera (faf863c) shows 50 to 150ms, and once the stage is moving the largest gap is 33 to 83ms"
  - "06-06: will-change: transform on the stage made no difference to the gate (117 to 133ms with it) and is left off"
  - "06-06: the stage offset is rounded to whole CSS px and never past the far board edge; cameraOffset itself stays exact"
  - "06-06: the camera e2e group counts a board edge as centered only when the active token is in the view on that edge's side of the middle; a view stuck in a corner fails (30 checks fail in the mutation run)"
  - "06-06: the board container lost its 560px max width (the plan keeps flex, min-width, border and radius only); its height is min(60dvh, calc(100dvh - 140px)) until plans 06-07 and 06-09"

requirements-completed: []

coverage:
  - id: D1
    description: "The board is drawn at 1.75 text units per board unit: a 7-unit landmark label is at least 12px high on the 390x844 phone and at least 21px high at 1920x1080; the art, label sizes and positions are unchanged"
    requirement: "LAY-02"
    verification:
      - kind: e2e
        ref: "e2e/checks/camera.mjs: 'phone: the board is drawn at 1.75 text units per board unit', 'phone: a 7-unit landmark label is at least 12px high', and the same two for projector (21px)"
        status: pass
      - kind: integration
        ref: "npx vitest run src/App.characterization.test.jsx (the board baseline; git diff faf863c..HEAD on that file and src/__fixtures__ is empty)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The view is centered on the active pilgrim on both axes and never leaves the board rectangle, after Start and after six draws and turn changes, on phone and projector; data-camera-target names the space"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "e2e/checks/camera.mjs: '<preset> after <tap> N: data-camera-target is the active pilgrim's space' and '... the active token is in the middle of the view, or the view is at a board edge', 13 positions per preset"
        status: pass
      - kind: unit
        ref: "src/ui/camera.test.js#cameraOffset (D-03, UI-SPEC \"Board Camera\": Target and Bounds)"
        status: pass
      - kind: e2e
        ref: "mutation run: a camera stuck at translate(0, 0) fails 30 of 76 checks; node e2e/run.mjs camera --expect-fail printed E2E EXPECTED-FAIL OK; file restored byte for byte"
        status: pass
    human_judgment: false
  - id: D3
    description: "A new target glides in clamp(450ms, 0.9ms x distance, 1100ms) with cubic-bezier(0.22,1,0.36,1); a resize re-centers in the same frame with a 0ms transition; with reduced motion nothing animates"
    requirement: "LAY-01"
    verification:
      - kind: unit
        ref: "src/ui/camera.test.js#glideMs (UI-SPEC \"Board Camera\": Glide); src/layout/BoardViewport.test.jsx#moves the stage with a transition on transform only"
        status: pass
      - kind: e2e
        ref: "e2e/checks/camera.mjs: 'resize to 390x750: the active token is centered in the frame of the resize', '... the stage transition is 0ms for that update', '<preset> reduced motion: nothing animates for longer than 200ms after a draw', '<preset> glide: the view glides for 450 to 1100ms and ends centered on space 90'"
        status: pass
    human_judgment: false
  - id: D4
    description: "A glide across the longest jump shows no frame gap over 100ms at 4x CPU throttle, at 390x844 DPR 3 and at 1920x1080"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "e2e/checks/camera.mjs: '<preset> glide: the largest frame gap at 4x CPU throttle is at most 100ms' fails on both presets: phone 116.8, 116.5, 116.8ms; projector 116.8, 116.5, 150.1ms (three runs on the committed tree)"
        status: fail
    human_judgment: true
    rationale: "The gate fails as written. The long frame carries the draw, is on the pre-camera build too, and the glide's own frames are 33 to 83ms. Whether to re-scope the gate, cut the draw frame first, or change the limit is the user's call; the plan forbids the executor from raising it."
  - id: D5
    description: "Drag, wheel and arrow-key panning with snap-back on the next draw (Task 3)"
    requirement: "LAY-01"
    verification: []
    human_judgment: true
    rationale: "Not built. The plan stopped at the Task 2 gate before Task 3 started."

duration: 33min
completed: 2026-12-06
---

# Phase 6 Plan 06: Board Camera Summary (halted at the smoothness gate)

**The board is now shown through a zoomed view that follows the active pilgrim, glides to each new place and re-centers at once on a resize, on the phone and at 1080p. The plan stopped after Task 2: the frame-gap gate fails as written (117 to 150ms against a 100ms limit), `will-change` does not help, and the plan says to stop and report. Task 3 (drag, wheel, keys, snap-back) is not started.**

## Blocker: the frame-gap gate

The plan's rule (Task 2 step 4): record animation frames for 1300ms from the draw that moves a pilgrim at least 60 spaces, at 4x CPU throttle; the largest gap must be at most 100ms; if over, try `will-change: transform`; if still over, stop and report; do not raise the limit.

The draw used: deck `22223E`, first draw, a character card from space 0 to space 90 (glide 768ms). The question card for that space opens on the same tap.

### Measured (largest gap between two animation frames, ms)

| Tree | will-change | Phone 390x844 DPR 3 | Projector 1920x1080 |
|------|-------------|---------------------|---------------------|
| Task 2 work, first runs | off | 133.2, 116.7, 133.2 | 99.9, 133.7, 133.1 |
| Same, stage given `will-change: transform` | on | 116.6, 133.4 | 133.2, 116.6 |
| Committed tree `c67c53e`, three runs | off | 116.8, 116.5, 116.8 | 116.8, 116.5, 150.1 |

Gaps come in steps of about 16.7ms (one frame), so 117, 133 and 150 are seven, eight and nine frames. One projector run measured 99.9ms; every other run is over the limit.

**`will-change` decision: not needed for the glide and no help for the gate. It is off** (RESEARCH A2 stands: left out).

### Where the long frame is

Every run has the same shape. From the committed tree, run 1, the first six gaps:

- phone: `16.3 116.8 16.6 33.8 16.6 16.0`, then 16 to 17ms to the end
- projector: `116.8 17.4 65.9 17.1 32.9 16.4`, then 16 to 17ms to the end

The long gap ends 114 to 147ms after the tap. It is the frame that carries the draw. Once the stage has been seen to move, the largest gap is:

| | Phone | Projector |
|---|-------|-----------|
| Largest gap once the stage is moving (three runs) | 33.8, 32.8, 33.1 | 65.9, 67.0, 82.8 |

These numbers are in `camera-glide.json` (written when the group runs with `--out <dir>`), as `largestGapMs`, `largestGapAtMs`, `largestGapWhileMovingMs` and the full `gapsMs` list. They are recorded, not judged.

### What causes it (measured with two throwaway probes, deleted, never committed)

1. **The long frame is React's click handler for the draw.** Chrome's long-animation-frame entries name one script in that frame, `DIV#root.onclick`: 88 to 119ms at 4x throttle, of which 54 to 79ms is style and layout forced from inside the handler.
2. **Turning the stage transition off changes nothing.** With `transition: none` forced on the stage, the same draw shows 133ms (phone) and 83ms (projector).
3. **The build before this plan has the same frame.** `faf863c` built to a scratch folder, same deck, same draw, same throttle, three runs each:

| Build | Phone largest gap | Projector largest gap | Click handler script (forced layout inside) |
|-------|-------------------|-----------------------|---------------------------------------------|
| `faf863c` (no camera) | 100, 150, 50 | 133, 133, 83 | 69 to 134ms (47 to 96ms) |
| this plan (will-change was on in that build) | 117, 117, 100 | 133, 117, 133 | 92 to 122ms (71 to 88ms) |

4. **Smaller draws are cheaper.** A short move with a card opening: 59ms handler on the phone (largest gap 66ms), 95ms on the projector (100ms). A short move with no card: 60ms (67ms) and under 50ms.

Inference, not measured: the forced layout inside the handler most likely comes from the question card's `showModal()` and `focus()` (`src/QuestionCard.jsx`, `openCard`) and from the journal line `lr.current.scrollTop=lr.current.scrollHeight` (`src/App.jsx:77`), because React runs effects in the same task as a click. I did not profile which call it is.

### What this means

- The risk the gate was written for (T-06-12, a huge zoomed SVG stalling a phone) did not show up: the glide's own frames are 33ms on the phone and 66 to 83ms at 1080p, and the camera adds no cost to the draw frame that the baseline does not already have.
- The gate as written still fails, because its window starts at the tap and the tap's own frame is over 100ms at 4x throttle, with or without the camera.

### Choices for the user (the executor may not pick)

| Option | What it is | Effect |
|--------|------------|--------|
| A | Judge the glide's own frames: the largest gap from the first frame in which the stage moves. Keep 100ms. | Passes today (33 to 83ms). The draw frame becomes its own item. |
| B | Keep the gate as written and cut the draw frame first, then measure again. Candidates: keep the static board art out of each draw's render (the split 06-PATTERNS.md already names for SVGBoard), and move the card's `showModal` and `focus` out of the click task. | Touches `src/layout/SVGBoard.jsx` and `src/QuestionCard.jsx`; the second is outside this plan's files and carries the 05-28 focus fix. |
| C | Keep the window and change the limit. | The plan forbids the executor from doing this. |

After the choice, Task 3 can run as planned; nothing in it depends on the gate's number.

## Performance

- **Duration:** 33 min
- **Started:** 2026-12-06T14:13:51Z
- **Stopped:** 2026-12-06T14:47:00Z
- **Tasks:** 2 of 3 (Task 1 done; Task 2 built, its gate fails; Task 3 not started)
- **Files modified:** 7 (6 created, 1 modified)

## Accomplishments

- `src/ui/camera.js` holds the camera math with no import: where the stage goes (`cameraOffset`), how long a glide takes (`glideMs`) and what a drag may be (`clampDrag`).
- The board moved out of `App.jsx` into `src/layout/SVGBoard.jsx`, drawing what it drew before. The legacy auto-scroll effect and its ref are gone. Each token group carries `data-token`, and the active one `data-active="true"`.
- `BoardViewport` shows the board at 1.75 text units per board unit, centered on the active pilgrim's space, never past a board edge, and centered on any axis where the board is smaller than the view.
- A new target glides for `clamp(450ms, 0.9ms x distance, 1100ms)` with `cubic-bezier(0.22,1,0.36,1)`. A new size (resize, rotation, a new text unit) re-centers in the same frame with a 0ms transition.
- The `camera` browser group checks all of that on the phone and at 1080p (76 checks), and holds the frame-gap spike.

## Camera JSON line

Run 1 of three on the tree committed as `c67c53e`:

```
{"group":"camera","ok":false,"checks":76,"failed":[{"name":"phone glide: the largest frame gap at 4x CPU throttle is at most 100ms","detail":"largest frame gap 116.8ms, ending 120ms after the draw, over 72 frames in 1300ms (33.8ms once the stage is moving), glide 768ms from space 0 to 90, the stage was seen in 44 places"},{"name":"projector glide: the largest frame gap at 4x CPU throttle is at most 100ms","detail":"largest frame gap 116.8ms, ending 115ms after the draw, over 70 frames in 1300ms (65.9ms once the stage is moving), glide 768ms from space 0 to 90, the stage was seen in 42 places"}]}
E2E FAIL
```

The other two groups on the same tree:

```
{"group":"shell","ok":true,"checks":126,"failed":[]}
{"group":"smoke","ok":true,"checks":6,"failed":[]}
E2E OK
```

The 76 camera checks:

| Part | Checks | Result |
|------|--------|--------|
| Seed helper found a game that reaches a question | 1 | pass |
| Phone: zoom, label at least 12px, centering after Start and after each of 12 taps (6 draws, 6 turn changes), reduced motion, six turns played, no page error | 31 | pass |
| Projector: the same, label at least 21px | 31 | pass |
| Resize 390x844 to 390x750 with motion on: the draw before it glided, the viewport changed size, centered in the frame of the resize, 0ms transition, still centered two frames later, no page error | 6 | pass |
| A draw of at least 60 spaces was found | 1 | pass |
| Glide per preset: glides 450 to 1100ms and ends centered; largest frame gap at most 100ms; no page error | 6 | 4 pass, 2 fail (the two frame-gap checks) |

Measured on the phone after Start: view 372 by 506, stage 1610 by 1890 at `translate(0px, -1384px)`, shortest 7-unit label 16px high. Projector: view 1682 by 648, stage 2898 by 3402, shortest 7-unit label 29px high. Laptop (probe only): stage 1744 by 2047.5, label 17px.

## Task Commits

1. **Task 1: zoomed board, centered on the active pilgrim (tracer)** - `57c153d` (feat)
2. **Task 2: glide, bounds, resize and the spike** (TDD)
   - RED: `908ca01` (test) - 10 of 30 tests failing against skeleton `glideMs` and `clampDrag`
   - GREEN: `c67c53e` (feat) - all 30 passing; the browser group fails only its two frame-gap checks
3. **Task 3: drag, wheel, keys and snap-back** - not started

### RED evidence (Task 2)

- **RED:** target test `src/ui/camera.test.js > glideMs (UI-SPEC "Board Camera": Glide) > is 450ms for no distance` failed with `AssertionError: expected +0 to be 450`. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`).
- **Semantic assessment:** the target ran and failed on its own planned assertion: the skeleton `glideMs` returned 0. No load, syntax or fixture fault; 30 tests were discovered. The 20 that passed in RED pin what Task 1 had already built, or hold for a pass-through `clampDrag`. The other 9 failures were the rest of the planned behavior.
- Reports are in `.gsd/tdd-evidence/06-06/` (self-ignored): `red.tap` is the unedited full run, `red-target.tap` the target rerun alone.

## Verification results

| Check | Result |
|-------|--------|
| Task 1 fast gate: `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx` | 16 files, 860 passed, 1 skipped |
| Task 1: `node e2e/run.mjs camera shell` (at `57c153d`) | camera 8 of 8, shell 126 of 126, `E2E OK` |
| Tracer gate (end-of-phase mode, automated verify only) | verify passed on the committed tree; expansion started |
| Task 2 fast gate: `npx vitest run src/ui/camera.test.js src/layout/BoardViewport.test.jsx` | 2 files, 30 passed |
| Task 2: `node e2e/run.mjs camera` | **E2E FAIL**: 74 of 76 pass, the two frame-gap checks fail (three runs) |
| `npm test` | 30 files, 1178 passed, 1 skipped (1148 before this plan) |
| `node e2e/run.mjs shell smoke` | shell 126 of 126, smoke 6 of 6, `E2E OK` |
| Mutation: camera stuck at `translate(0, 0)`, `node e2e/run.mjs camera --expect-fail` | 31 of 76 fail (30 centering, 1 frame gap); `E2E EXPECTED-FAIL OK`; file restored byte for byte |
| `git diff faf863c..HEAD` on `src/App.characterization.test.jsx` and `src/__fixtures__` | empty (INTENTIONAL_COPY_CHANGES unchanged, fixture untouched) |
| `grep -cw scrollTo src/App.jsx`; `grep -ci scroll src/layout/SVGBoard.jsx` | 0 and 0 (see deviation 2 for the plain `grep -c`) |
| `git ls-files --eol` on the seven files | all `i/lf w/lf` |
| Plan-level: `node e2e/run.mjs camera shell smoke` prints `E2E OK` | **not met** (camera fails its gate) |

## Files Created/Modified

- `src/ui/camera.js` - new: `BOARD_W`, `BOARD_H`, `cameraOffset`, `glideMs`, `clampDrag`
- `src/ui/camera.test.js` - new: 22 tests (both research sample offsets, an oversized view, drags past every edge, a grid of targets, the three `glideMs` values, `clampDrag`)
- `src/layout/BoardViewport.jsx` - new: the viewport, the stage, the measuring effect and the glide
- `src/layout/BoardViewport.test.jsx` - new: 8 server-render tests
- `src/layout/SVGBoard.jsx` - new: `WAYPOINTS`, `interpPath`, `getAngle`, `SVGBoard` and `BOARD_POINTS`, moved from `App.jsx`
- `src/App.jsx` - the board code, the local `CHX` and `CDK` and the `pts` memo removed; `BoardViewport` wraps `SVGBoard` at :132
- `e2e/checks/camera.mjs` - new: the `camera` group

## Decisions Made

- **Stop at the gate.** The plan's instruction is explicit, so Task 3 was not started even though it does not depend on the number.
- **Commit the Task 2 work.** The RED commit left skeleton functions and ten failing tests at HEAD; the GREEN commit makes `npm test` pass again. The failing frame-gap check is committed as written, with the 100ms limit.
- **State during render for a new target.** `BoardViewport` remembers the target its last change was made for and, when the props name a new one, sets state while rendering. The new transform and its transition time land in one commit, which is what makes the browser use the new time for that move.
- **`flushSync` in the ResizeObserver callback.** A plain state update there is applied a frame later; the resize check reads the stage inside the frame of the resize and passes.
- **Whole-pixel offsets.** The stage's translate is rounded to whole CSS px so a resting board is not drawn between two pixels (text at 1080p, DPR 1). The rounding never moves a larger stage past its far edge. `cameraOffset` stays exact.
- **The viewport already has `role`, `aria-label` and `tabIndex` from Task 1**, because App passes the label in Task 1 and the interface block puts them on the outer element.
- **`maxWidth: 560px` is gone from the board container.** The plan lists what to keep (flex, min-width, border, radius); the board now takes the row beside the controls (1682px wide at 1080p).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's centering rule would pass a broken camera**
- **Found during:** Task 1 (writing the first browser check)
- **Issue:** The plan accepts "the stage sits at a bound on that axis". A camera stuck at `translate(0, 0)` sits at the left and top bounds, so it would pass every centering check while the pilgrim is off screen.
- **Fix:** An edge counts only when the active token is inside the view and on that edge's side of the middle.
- **Files modified:** `e2e/checks/camera.mjs`
- **Verification:** the mutation run (30 centering checks fail for a stuck camera)
- **Committed in:** `57c153d`

**2. [Rule 2 - Missing check] The resize is read in the frame it happens**
- **Found during:** Task 2
- **Issue:** The plan asks that a resize leaves the token centered with a 0ms transition. Read some frames later, a view that glided or lagged a frame would pass too. Under the default reduced-motion context every transition is 0.01ms, so the check would also be empty there.
- **Fix:** The resize check runs with motion on, after a draw that glided, and a second ResizeObserver (made after the app's, so it runs after it) records the camera inside the frame of the resize.
- **Files modified:** `e2e/checks/camera.mjs`
- **Committed in:** `c67c53e`

### Other differences from the plan text

- **Task 3 was not executed** (the plan's own stop rule). Missing as a result: `isTap`, the `snapKey` prop and the `snap` state in App, pointer, wheel and key handlers, `user-select: none`, and the drag, tap, snap-back, wheel, key, Home and accessible-name checks.
- **Acceptance criterion `grep -c "scrollTo" src/App.jsx` is 1, not 0.** The one match is `scrollTop` on the journal line (`src/App.jsx:77`), which is not board code; the plan's count of 3 at `af5e2ff` included it. There is no `scrollTo` call or name left (`grep -cw scrollTo` is 0). Rewriting the journal line to satisfy the grep would be a change outside the task.
- **Task 2 has two commits**, a RED `test(06-06)` and the GREEN `feat(06-06)` under the plan's message, because the task is `tdd="true"`. The RED commit holds skeleton `glideMs` and `clampDrag` so the tests fail on assertions, not on a missing export.
- **The browser group writes `camera-glide.json`** when run with `--out`, so the spike's numbers can be read without parsing a failure message.
- **The camera targets the space, as the plan says, not the token disc.** The UI-SPEC says "the center of the active pilgrim's token". The disc is drawn 6 units left and 12 up from the space center, plus 12 right and 4 up per token already on the space (`src/layout/SVGBoard.jsx`, the token circle). With two pilgrims that is inside the 10% tolerance. Reading the geometry (not measured): a fourth token on one space is 30 units right of the space center, 52px on a phone, which is more than 10% of a 372px view.
- **The codebase map was not updated.** The workflow step amends a commit to do it, which this run does not do.

---

**Total deviations:** 2 auto-fixed (1 bug in a planned check, 1 missing check)
**Impact on plan:** Tasks 1 and 2 are as the interface block states, minus `isTap` and `snapKey`. The plan is incomplete by its own stop rule.

## Issues Encountered

- **The frame-gap gate** (above).
- **A zero duration vanishes from the shorthand.** `stage.style.transition` reads back as `transform cubic-bezier(...)` when the time is 0ms, so the group reads `transitionDuration` and turns it into a number.
- **The gate is noisy.** Results move in whole frames between runs (117, 133, 150); one projector run came in at 99.9ms. A single run near the limit proves little either way.

## Known Stubs

None in the rendered output. Unfinished behavior from the halt is recorded in `.planning/WINDOWS.md`:

| Entry | Kind | What |
|-------|------|------|
| 5 | unmet-truth | The frame-gap gate fails (117 to 150ms against 100ms); the camera group prints `E2E FAIL` until this is decided |
| 6 | unmet-truth | Task 3 not started. The board viewport is already a focus stop whose accessible name says to drag or use the arrow keys, and neither does anything yet |

Nothing ships before the phase release (D-25), so entry 6 is not on the live site.

## Threat Flags

None. No new input handler exists yet (they are Task 3), no storage, network or endpoint.

- T-06-11 (camera state reaching the reducer): mitigated as planned. The camera reads positions and writes one CSS transform; the characterization suite passes unchanged.
- T-06-12 (a huge zoomed SVG stalling a phone): the mitigation ran and, by its own rule, stopped the plan. The numbers say the stall is not the zoomed SVG (see the blocker section); the disposition is open until the user decides.
- T-06-10 (drag and wheel handlers): not applicable yet, no handler exists.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **Blocked:** plans that depend on 06-06 should wait for the decision above. Once it is made, Task 3 can run on top of `c67c53e` and this summary should be rewritten as complete.
- What later plans can already rely on: `BOARD_POINTS` and `SVGBoard` from `src/layout/SVGBoard.jsx`; `BoardViewport` sized by its caller through `style`; `data-camera-target`, `data-token` and `data-active`; the stage as the viewport's first child.
- The zoom follows `--t`, so the board will grow with the large-text setting with no board change. That path is built (a new stage size re-centers at once) but only a window resize was exercised; large text itself arrives in plan 06-13.
- `node e2e/run.mjs camera` exits 1 until the gate is settled. `npm test`, `shell` and `smoke` are green.
- LAY-01 and LAY-02 are not marked complete by this plan.
- `06-06-PLAN.md` is still untracked, like the other Phase 6 plan files; this executor did not commit it.

## Self-Check: PASSED (for a halted plan)

- FOUND: src/ui/camera.js, src/ui/camera.test.js, src/layout/BoardViewport.jsx, src/layout/BoardViewport.test.jsx, src/layout/SVGBoard.jsx, src/App.jsx, e2e/checks/camera.mjs
- FOUND commits: 57c153d, 908ca01, c67c53e (all ancestors of HEAD)
- Commit count measured from the ledger: `git rev-list --count faf863c..HEAD` = 3
- `gsd_run check evaluation-scope --plan 06-06 --commits-only`: status resolved, 3 commits on this branch
- TDD gate: a `test(06-06)` commit precedes the Task 2 `feat(06-06)` commit
- Not met, and stated above rather than hidden: the Task 2 browser verify, the plan-level `E2E OK`, and all of Task 3

---
*Phase: 06-phone-and-projector-play*
*Halted: 2026-12-06*
