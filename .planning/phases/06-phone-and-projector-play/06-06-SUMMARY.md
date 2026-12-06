---
phase: 06-phone-and-projector-play
plan: 06
subsystem: ui
status: complete
tags: [camera, board, css-transform, resizeobserver, glide, drag, pointer-capture, wheel, keyboard, e2e, cpu-throttle, spike, lay-01, lay-02]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-01: e2e runner, presets, mirror driver; 06-02: tokens (CAMERA_ZOOM, MOTION, BG, CHX); 06-03: PLAY.boardLabel and the copy ownership rules; 06-04 and 06-05: fixed screen roots, rootProps, --u and --t"
provides:
  - "src/ui/camera.js: BOARD_W, BOARD_H, cameraOffset, glideMs, clampDrag, isTap (pure, no import)"
  - "src/layout/SVGBoard.jsx: the board moved out of App.jsx (default export) and BOARD_POINTS; tokens carry data-token and data-active"
  - "src/layout/BoardViewport.jsx: BoardViewport({ target, targetIndex, snapKey, label, glide, style, children }); zoomed stage on its own compositor layer, glide on a new target or snapKey, instant re-center on a new size, drag, wheel, arrow keys and Home"
  - "App state snap, bumped by the Draw tap; BoardViewport gets snapKey={snap+\":\"+cur}"
  - "e2e/checks/camera.mjs: 102 checks; following, label height, resize, reduced motion, drag, tap, snap-back, wheel, keys, accessible name and the frame-gap spike (judged per option A)"
affects: [06-07, 06-09, 06-18, 06-21, 06-22, LAY-01, LAY-02]

plan_head_before: faf863c67a52bce75067d9b34a00e18586960eb5
plan_head_after: 3611ee3851c96185157912e8ae7c83143226d432
commits: 8

actuals:
  tokens: 20261
  tasks: 3
  commits: 8

estimate_note: "tokens is chars/4 over the added and removed lines of git diff faf863c..3611ee3 under src and e2e (81043 chars, seven files); about 14000 of those chars are the board code moving from App.jsx to SVGBoard.jsx. The 8 commits are 5 code or test commits and 3 docs commits (the halted summary, the halt in state, the ledger)"

tech-stack:
  added: []
  patterns:
    - "Camera = pure math in src/ui/camera.js plus one CSS transform with a CSS transition on a stage sized in text units; React does not render the board again for a glide"
    - "A prop change that must start a transition is handled by setting state during render, so the new place and its transition time reach the page in one commit (a new target and a new snapKey both go this way)"
    - "A size change is read by one ResizeObserver and applied with flushSync, so the new place is on the page in the frame of the resize"
    - "Pan input lives on the viewport element only: React pointer and key handlers, plus one non-passive wheel listener that prevents the default only when the board used the wheel"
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
    - .planning/WINDOWS.md

key-decisions:
  - "06-06: the plan halted after Task 2 at the frame-gap gate (117 to 150ms against 100ms, measured from the tap). The user chose option A on 2026-12-06 (\"A Opus\"): judge the glide's own frames from the first frame in which the stage moves, keep the 100ms limit, leave src/QuestionCard.jsx alone"
  - "06-06: the slow draw frame (React's click handler for Draw, also on the build before the camera) is WINDOWS.md entry 7, owned by plan 06-22 (its question card waits for the token, which moves showModal out of the draw tap)"
  - "06-06: will-change: transform is ON for the stage. Under option A the projector still failed on some runs (117 to 200ms in the first moving frames, on the tree before Task 3 as well); those frames carry no script and almost no style or layout. With will-change the largest moving gap was 17 to 100ms over 20 probe samples, and the plan's step 4 names will-change as the remedy"
  - "06-06: a new target or a new snapKey drops the drag with a glide timed from the place the view shows now; a resize drops it at once; Home glides back"
  - "06-06: the wheel listener is non-passive on the viewport and prevents the default only when the board moved, so a wheel at a board edge and a ctrl-wheel pinch stay with the browser"
  - "06-06: the stage offset is rounded to whole CSS px and never past the far board edge; cameraOffset itself stays exact"
  - "06-06: the camera e2e group counts a board edge as centered only when the active token is in the view on that edge's side of the middle; a view stuck in a corner fails"
  - "06-06: the board container lost its 560px max width (the plan keeps flex, min-width, border and radius only); its height is min(60dvh, calc(100dvh - 140px)) until plans 06-07 and 06-09"

requirements-completed: [LAY-01, LAY-02]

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
        ref: "Task 1 mutation run: a camera stuck at translate(0, 0) fails 30 of 76 checks; node e2e/run.mjs camera --expect-fail printed E2E EXPECTED-FAIL OK"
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
    description: "Once the stage moves, a glide across the longest jump shows no frame gap over 100ms at 4x CPU throttle, at 390x844 DPR 3 and at 1920x1080 (option A, user decision 2026-12-06)"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "e2e/checks/camera.mjs: '<preset> glide: once the stage moves, the largest frame gap at 4x CPU throttle is at most 100ms'; final tree, three runs: phone 17.2, 33.3, 33.3ms; projector 66.9, 50.4, 67.2ms"
        status: pass
    human_judgment: false
  - id: D5
    description: "A touch drag pans 1:1 inside the bounds without scrolling the page or firing pointercancel; a 4px touch is a tap; the next Draw brings the view back, also when the draw leaves the pilgrim in place; a wheel pans; ArrowRight and ArrowUp pan 48px; Home re-centers; the accessible name is PLAY.boardLabel"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "e2e/checks/camera.mjs: 'phone drag: ...' (5 checks), 'phone tap: a 4px touch leaves the view where it was', 'phone snap-back: after the next draw', 'phone snap-back in place: ...' (5 checks), 'projector wheel: ...' (2), 'projector keys: ...' (4), 'projector: the board viewport's accessible name is the board label'"
        status: pass
      - kind: unit
        ref: "src/ui/camera.test.js#isTap and #clampDrag at each edge of the board; src/layout/BoardViewport.test.jsx#keeps a drag from selecting the board text"
        status: pass
      - kind: e2e
        ref: "mutation A (snapKey ignored): 2 snap-back-in-place checks fail; mutation B (no pointer move, wheel or keys): 5 checks fail (drag, wheel, ArrowRight, ArrowUp, snap-back drag); both E2E EXPECTED-FAIL OK, file restored byte for byte"
        status: pass
    human_judgment: false
  - id: D6
    description: "Pinch zoom stays with the browser on a real iPhone (touch-action: pinch-zoom, iOS Safari 13 and later)"
    requirement: "LAY-01"
    verification: []
    human_judgment: true
    rationale: "Cannot be checked here (no real iPhone); dropped per the project rule that Claude does all testing. Browser-compat data is the only source."

duration: 57min
completed: 2026-12-06
---

# Phase 6 Plan 06: Board Camera Summary

**The board is shown through a zoomed view (1.75 text units per board unit) that follows the active pilgrim, glides to each new place, re-centers at once on a resize, and can be dragged, wheeled or arrow-keyed to look around; the next Draw or Home brings it back. On the phone and at 1080p, with the glide's own frames at 17 to 67ms at 4x CPU throttle on the final tree.**

## Halt history and the user's decision

The plan halted once, after Task 2, at its frame-gap gate (Task 2 step 4: record frames for 1300ms from the draw that moves a pilgrim at least 60 spaces, at 4x CPU throttle; largest gap at most 100ms; try `will-change` if over; stop if still over; do not raise the limit).

What the halted run measured (deck `22223E`, first draw, space 0 to 90, glide 768ms):

| Tree | will-change | Phone 390x844 DPR 3 | Projector 1920x1080 |
|------|-------------|---------------------|---------------------|
| Task 2 work, first runs | off | 133.2, 116.7, 133.2 | 99.9, 133.7, 133.1 |
| Same, stage given `will-change: transform` | on | 116.6, 133.4 | 133.2, 116.6 |
| Committed tree `c67c53e`, three runs | off | 116.8, 116.5, 116.8 | 116.8, 116.5, 150.1 |

The long gap was the frame that carries the draw: Chrome's long-animation-frame entries named one script in it, `DIV#root.onclick`, 88 to 119ms, 54 to 79ms of it forced style and layout. The build before this plan (`faf863c`) had the same frame (phone 100 to 150ms, projector 83 to 133ms). Once the stage was moving, the largest gap was 33 to 83ms. Three options went to the user: A judge the glide's own frames, B cut the draw frame first, C change the limit.

**The user's decision, verbatim, 2026-12-06: "A Opus"**

Option A: judge the glide's own frames, from the first frame in which the stage moves, and keep the 100ms limit. Do not raise the limit. Do not touch `src/QuestionCard.jsx`. Record the slow draw frame as its own open item.

## What the continuation did

1. **Gate changed per option A** (`b249613`). The check now takes the largest gap from the first frame in which the stage is seen at a new place to the end of the record, with the 100ms limit unchanged. It also requires that judged part to run at least as long as the glide, so a record that misses the glide cannot pass. The gap from the tap is still in the check detail and in `camera-glide.json` (`largestGapMs`), not judged.
2. **Re-run, four times** on that tree, all `E2E OK`, 76 of 76:

| Run | Phone: largest gap once moving | Projector: largest gap once moving | Phone from the tap (not judged) | Projector from the tap (not judged) |
|-----|-----|-----|-----|-----|
| 1 | 66.7 | 83.5 | 83.2 | 99.8 |
| 2 | 33.5 | 67.0 | 149.8 | 100.0 |
| 3 | 33.3 | 83.1 | 116.6 | 116.5 |
| 4 | 49.7 | 66.5 | 116.6 | 66.5 |

   WINDOWS.md entry 5 was marked fixed and entry 7 recorded (`12c07c7`).
3. **Task 3 built** (`3611ee3`); see below. Its first full run failed the projector glide once (117ms once moving), which led to the `will-change` finding below. WINDOWS.md entry 6 marked fixed after the commit.

### The second long frame, and `will-change`

On the first Task 3 run the projector failed the option A gate once: 117ms once moving. A throwaway probe group (six recordings per preset per run, deleted afterwards, never committed) gave:

| Tree | Phone, largest once moving (ms) | Projector, largest once moving (ms) |
|------|------|------|
| Task 3, no will-change | 166.1, 33.2, 33.2, 33.9, 49.5, 33.5 | 100.3, 67.0, 66.7, 66.6, 83.3, 83.8 |
| Before Task 3 (`b249613` source), no will-change | 82.7, 33.3, 33.2, 49.8, 17.1, 66.9 | 99.7, 83.4, 84.3, 100.1, 84.0, 66.6 |
| Task 3, no will-change, second probe | 183, 48.9, 50.1, 34.6, 33.7 | 116.5, 67.2, 83.3, 82.8, 82.9 |
| Task 3, will-change on | 66.9, 34.0, 17.0, 33.5, 17.0 | 99.7, 66.9, 67.2, 33.3, 66.8 |
| Task 3, will-change on, second probe | 66.9, 33.6, 33.5, 50.2, 49.5 | 82.9, 49.5, 50.2, 49.9, 50.2 |

- The over-limit frames are on the tree before Task 3 too, so Task 3 did not cause them. The gate was marginal on the projector under option A: the four green runs above were 66 to 84ms, but about one sample in six landed at 100 to 117ms.
- Long-animation-frame entries for those frames (projector, five recordings) list **no script**, with 1 to 7ms of render and 0 to 1ms of style and layout, lasting 72 to 205ms and starting 86 to 186ms after the tap. The click-handler frame before them is the draw, as before (64 to 129ms). Inference, not measured: the main thread is waiting on the compositor to raster the large stage as it starts to move. That is the glide's own cost, not the draw's.
- With `will-change: transform` on the stage, 20 samples: largest 99.7ms (the first, cold recording), most 17 to 67ms. The plan's step 4 names `will-change` as the remedy when the gate is over, so **it is on**. The halted run had found it no help, but that was against the draw frame, which it does not touch.
- Memory (RESEARCH A2): the stage was already promoted to a layer for every glide. `will-change` keeps it promoted between glides. Chrome rasters tiles near the viewport, not the whole stage. Not measured on a phone.

### Final tree: `npm run build && node e2e/run.mjs camera shell smoke`, three runs

```
{"group":"camera","ok":true,"checks":102,"failed":[]}
{"group":"shell","ok":true,"checks":126,"failed":[]}
{"group":"smoke","ok":true,"checks":6,"failed":[]}
E2E OK
```

| Run | Phone once moving | Projector once moving | Phone from the tap (not judged) | Projector from the tap (not judged) |
|-----|------|------|------|------|
| 1 | 17.2 | 66.9 | 116.4 | 133.2 |
| 2 | 33.3 | 50.4 | 99.6 | 149.8 |
| 3 | 33.3 | 67.2 | 133.7 | 99.9 |

The judged window ran 1149 to 1198ms each time (the glide is 768ms), starting 118 to 160ms after the tap.

## Performance

- **Duration:** 57 min (33 min to the halt, 24 min in the continuation)
- **Started:** 2026-12-06T14:13:51Z; halted 14:47; resumed 15:02:12Z
- **Completed:** 2026-12-06T15:26:03Z
- **Tasks:** 3 of 3
- **Files modified:** 7 source and test files (6 created, 1 modified), plus `.planning/WINDOWS.md`

## Accomplishments

- `src/ui/camera.js` holds the camera math with no import: where the stage goes (`cameraOffset`), how long a glide takes (`glideMs`), what a drag may be (`clampDrag`) and when a movement is a tap (`isTap`).
- The board moved out of `App.jsx` into `src/layout/SVGBoard.jsx`, drawing what it drew before. The legacy auto-scroll effect and its ref are gone. Each token group carries `data-token`, and the active one `data-active="true"`.
- `BoardViewport` shows the board at 1.75 text units per board unit, centered on the active pilgrim's space, never past a board edge, and centered on any axis where the board is smaller than the view.
- A new target glides for `clamp(450ms, 0.9ms x distance, 1100ms)` with `cubic-bezier(0.22,1,0.36,1)`. A new size re-centers in the same frame with a 0ms transition.
- A one-finger drag pans 1:1 inside the board (primary pointer, `setPointerCapture`, under 8 CSS px is a tap, no inertia). A wheel over the board pans it, and a wheel the board used does not scroll the screen. Arrow keys pan 48px and Home glides back. The next Draw tap and a new turn bring a dragged view back with a glide, even when the draw leaves the pilgrim where it was.
- The `camera` browser group checks all of that on the phone and at 1080p (102 checks) and holds the frame-gap spike.

## Task Commits

1. **Task 1: zoomed board, centered on the active pilgrim (tracer)**: `57c153d` (feat)
2. **Task 2: glide, bounds, resize and the spike** (TDD)
   - RED: `908ca01` (test): 10 of 30 tests failing against skeleton `glideMs` and `clampDrag`
   - GREEN: `c67c53e` (feat): all 30 passing; the browser group then failed only its two frame-gap checks (the halt)
   - Halt records: `837f2c2` (docs, halted summary), `595c6cb` (docs, state)
   - Option A: `b249613` (test): gate judged from the first moving frame
   - Ledger: `12c07c7` (docs): entry 5 fixed, entry 7 recorded
3. **Task 3: drag, wheel, keys and snap-back**: `3611ee3` (feat), which also turns `will-change` on

### RED evidence (Task 2)

- **RED:** target test `src/ui/camera.test.js > glideMs (UI-SPEC "Board Camera": Glide) > is 450ms for no distance` failed with `AssertionError: expected +0 to be 450`. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`).
- **Semantic assessment:** the target ran and failed on its own planned assertion: the skeleton `glideMs` returned 0. Reports are in `.gsd/tdd-evidence/06-06/` (self-ignored).

## Verification results

| Check | Result |
|-------|--------|
| Task 1 fast gate (characterization, smoke, flow, game, content, QuestionCard) | 16 files, 860 passed, 1 skipped (again on the final tree) |
| Task 2 fast gate: `npx vitest run src/ui/camera.test.js src/layout/BoardViewport.test.jsx` | passed |
| Task 2: `node e2e/run.mjs camera` under option A (`b249613`) | 76 of 76, `E2E OK`, four runs |
| Task 3 fast gate: camera, BoardViewport, characterization, flow tests | 4 files, 87 passed, 1 skipped |
| Task 3: `npm run build && node e2e/run.mjs camera shell smoke` | camera 102 of 102, shell 126 of 126, smoke 6 of 6, `E2E OK`, three runs |
| `npx vitest run src/ui src/layout` | 6 files, 123 passed |
| `npm test` | 30 files, 1193 passed, 1 skipped (1148 before this plan) |
| Mutation A, snapKey ignored, `--expect-fail` | 2 of 102 fail (both snap-back-in-place checks); `E2E EXPECTED-FAIL OK` |
| Mutation B, no pointer move, wheel or keys, `--expect-fail` | 5 of 102 fail (drag, wheel, ArrowRight, ArrowUp, the in-place drag); `E2E EXPECTED-FAIL OK`; file restored byte for byte |
| `grep -c setPointerCapture` and `pinch-zoom` in BoardViewport.jsx; listeners on window or document | 2 and 2; none (one `addEventListener`, for `wheel` on the viewport element) |
| `git diff faf863c..HEAD` on `src/App.characterization.test.jsx` and `src/__fixtures__` | empty |
| `grep -cw scrollTo src/App.jsx`; `grep -ci scroll src/layout/SVGBoard.jsx` | 0 and 0 |
| Owned copy phrases in src/layout, src/ui, App.jsx | none added; one existing match, "Large text" in a test name in `src/ui/tokens.test.js` (last changed in 0d56d0d, earlier plan), left alone |
| `git ls-files --eol` on the touched files | all `i/lf w/lf`; no CR bytes, no typographic dashes or quotes |

## Files Created/Modified

- `src/ui/camera.js`: `BOARD_W`, `BOARD_H`, `cameraOffset`, `glideMs`, `clampDrag`, `isTap`
- `src/ui/camera.test.js`: 34 tests (the research samples, bounds, glide times, clampDrag at each edge, isTap at 7.9 and 8)
- `src/layout/BoardViewport.jsx`: the viewport, the stage, measuring, glide, snap-back, drag, wheel, keys
- `src/layout/BoardViewport.test.jsx`: 11 server-render tests
- `src/layout/SVGBoard.jsx`: `WAYPOINTS`, `interpPath`, `getAngle`, `SVGBoard` and `BOARD_POINTS`, moved from `App.jsx`
- `src/App.jsx`: board code moved out; `BoardViewport` wraps `SVGBoard`; `snap` state bumped by Draw and passed as `snapKey`
- `e2e/checks/camera.mjs`: the `camera` group
- `.planning/WINDOWS.md`: entries 5 and 6 fixed, entry 7 added

## Decisions Made

- **Option A, as the user chose it.** Gate limit unchanged; `src/QuestionCard.jsx` untouched.
- **will-change on.** See above. The plan's remedy, applied when the option A gate was found to fail sometimes for a reason that is the glide's own.
- **Snap-back covers a draw that does not move the pilgrim.** A new target already drops the drag. `snapKey` adds the Draw tap and the turn. The e2e group finds a game where a trapped pilgrim draws the wrong color (deck `222223`, 48 taps in, space 98), so the check proves `snapKey` itself. Mutation A shows it fails without it.
- **Glide time for a snap-back** is `glideMs` of the distance from what the view shows now (old target moved by the drag) to the new target. Home uses the drag's length in board units.
- **Wheel**: line-mode deltas count 16px a line, page-mode a view. The ctrl key (trackpad pinch, browser zoom) is left alone. The default is prevented only when the board moved, so a wheel at a board edge still reaches the page.
- **Mouse drags** use the left button only. Keys with Alt, Ctrl or Meta are left to the browser.
- Earlier decisions from Tasks 1 and 2 stand: state during render for a new target, `flushSync` in the ResizeObserver callback, whole-pixel offsets, no 560px max width on the board container.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The plan's centering rule would pass a broken camera**
- **Found during:** Task 1
- **Issue:** "the stage sits at a bound" lets a camera stuck at `translate(0, 0)` pass while the pilgrim is off screen.
- **Fix:** an edge counts only when the active token is inside the view on that edge's side of the middle.
- **Files modified:** `e2e/checks/camera.mjs`
- **Committed in:** `57c153d`

**2. [Rule 2 - Missing check] The resize is read in the frame it happens**
- **Found during:** Task 2
- **Fix:** the resize check runs with motion on, after a draw that glided, and reads the camera inside the frame of the resize.
- **Files modified:** `e2e/checks/camera.mjs`
- **Committed in:** `c67c53e`

**3. [Rule 1 - Bug, plan step 4 remedy] The glide's own first frames were over the limit on some runs**
- **Found during:** Task 3 (first full run after option A)
- **Issue:** projector 117ms once moving. Probes showed the same on the tree before Task 3 (99.7 to 117ms), in frames with no script.
- **Fix:** `will-change: transform` on the stage, as Task 2 step 4 directs. The limit is unchanged.
- **Files modified:** `src/layout/BoardViewport.jsx`, `src/layout/BoardViewport.test.jsx`
- **Verification:** 20 probe samples at 17 to 100ms; three full runs green
- **Committed in:** `3611ee3`

**4. [Rule 2 - Missing check] Snap-back proven where only snapKey can do it**
- **Found during:** Task 3
- **Issue:** the plan's snap-back check (drag, then the next Draw) passes even without `snapKey`, because that draw moves the pilgrim and a new target already drops the drag.
- **Fix:** a second phone check with a draw that leaves the pilgrim on its space.
- **Files modified:** `e2e/checks/camera.mjs`
- **Committed in:** `3611ee3`

### Other differences from the plan text

- **Acceptance criterion `grep -c "scrollTo" src/App.jsx` is 1, not 0.** The match is `scrollTop` on the journal line, not board code; `grep -cw scrollTo` is 0.
- **Task 2 has two commits** (RED and GREEN) because it is `tdd="true"`.
- **Task 3 touched `src/layout/BoardViewport.test.jsx`**, outside its five listed files: tests for `user-select`, `snapKey` and `will-change`.
- **Wheel uses `addEventListener` on the viewport element**, because React's `onWheel` is passive and cannot prevent the screen from scrolling. No listener on `window` or `document`.
- **The camera targets the space, not the token disc.** With two pilgrims that is inside the 10% tolerance. By the geometry (not measured), a fourth token on one space is 52px right of center on a phone.
- **The codebase map was not updated.** That step amends a commit, which this run does not do.
- **`06-06-PLAN.md` is still untracked**, like the other Phase 6 plan files.

---

**Total deviations:** 4 auto-fixed (2 bugs, 2 missing checks). **Impact on plan:** all three tasks are as the interface block states; the frame-gap gate is judged as the user chose (option A).

## Issues Encountered

- **The gate is noisy.** Results move in whole frames (17, 33, 50, 67, 83, 100ms) between runs, and the first recording in a browser is the slowest. A single run near the limit proves little either way.
- **The draw frame** (WINDOWS.md entry 7, open): the Draw tap's own frame is 66 to 150ms at 4x throttle, on this build and on the build before the camera. Plan 06-22 owns it. Plan 06-18 reuses this measurement and should keep judging from the first moving frame.
- **A zero duration vanishes from the shorthand.** `stage.style.transition` reads back without the time when it is 0ms, so the group reads `transitionDuration`.

## Known Stubs

None from this plan. WINDOWS.md entries 5 and 6 (the halt) are fixed. Entry 7 is the draw frame above.

## Threat Flags

None beyond the plan's register.

- T-06-10 (drag and wheel handlers): mitigated. Handlers are on the viewport only; capture is released on up and cancel; no `window` or `document` listener; no `preventDefault` on a touch event (only on a used wheel and on arrow keys and Home). The group proves the page does not scroll and no `pointercancel` fires.
- T-06-11 (camera state reaching the reducer): mitigated. The `snap` counter is App view state; the characterization suite passes unchanged.
- T-06-12 (a huge zoomed SVG stalling a phone): mitigated by the option A gate (17 to 67ms on the final tree), with `will-change` on.

## User Setup Required

None.

## Next Phase Readiness

- Plans 06-07 onward can rely on `BOARD_POINTS`, `SVGBoard`, `BoardViewport` (sized by its caller through `style`), `snapKey`, `data-camera-target`, `data-token`, `data-active`, and the stage as the viewport's first child.
- UI-SPEC also asks for a snap-back when the handoff is dismissed. The handoff does not exist yet; the plan that adds it can bump the same `snap` state.
- The zoom follows `--t`, so the board will grow with Large text with no board change; large text itself arrives in plan 06-13.
- Pinch zoom on a real iPhone cannot be checked here (coverage D6).

## Self-Check: PASSED

- FOUND: src/ui/camera.js, src/ui/camera.test.js, src/layout/BoardViewport.jsx, src/layout/BoardViewport.test.jsx, src/layout/SVGBoard.jsx, src/App.jsx, e2e/checks/camera.mjs
- FOUND commits: 57c153d, 908ca01, c67c53e, 837f2c2, 595c6cb, b249613, 12c07c7, 3611ee3 (all ancestors of HEAD)
- Commit count measured from the ledger: `git rev-list --count faf863c..HEAD` = 8 before this summary's commit
- Plan-level verification: `node e2e/run.mjs camera shell smoke` prints `E2E OK` (three runs); `npm test` and `npx vitest run src/ui src/layout` pass

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
