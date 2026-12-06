---
phase: 06-phone-and-projector-play
plan: 04
subsystem: ui
status: complete
tags: [layout, page-shell, viewport, css, reduced-motion, focus-ring, e2e, lay-01, lay-02]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-01: e2e runner, presets, harness helpers, seed helper and the red shell group; 06-02: tokens (not read yet); 06-03: copy ownership rules for App.jsx comments"
provides:
  - "src/app.css: body reset, one reduced-motion rule, one :focus-visible ring; loaded from src/main.jsx after fonts.css"
  - "index.html viewport meta: width=device-width, initial-scale=1.0, viewport-fit=cover"
  - "src/App.jsx: both screen roots are position fixed, inset 0, height 100dvh, border-box, overflowY auto, and carry data-screen (setup, play, end)"
  - "Root keys: key=\"setup\" on the setup root and key=\"game\" on the play and end root, so a screen opens at its own start"
  - "e2e/checks/shell.mjs: green; 43 checks over setup, play and end on the phone and projector presets"
affects: [06-05, 06-07, 06-09, every later plan that lays out a screen inside the root, LAY-01, LAY-02]

plan_head_before: f62d337d95a427ac28d8508852557d853ac6cb6d
plan_head_after: f0583ab58a8745328c9954183ce7c95f277e0875
commits: 2

actuals:
  tokens: 2503
  tasks: 1
  commits: 2

estimate_note: "tokens is chars/4 over the added and removed lines of git diff f62d337..f0583ab (10012 chars), six files"

tech-stack:
  added: []
  patterns:
    - "One fixed, full-window root per screen that scrolls inside itself; the page never scrolls"
    - "A screen root has its own key, so React mounts a fresh element per screen and no scroll position carries over"
    - "src/app.css holds only what an inline style cannot say: no class selector, no layout rule, no url() and no @import"

key-files:
  created:
    - src/app.css
  modified:
    - index.html
    - src/main.jsx
    - src/App.jsx
    - e2e/checks/shell.mjs
    - e2e/README.md

key-decisions:
  - "06-04: the setup root uses justifyContent 'safe center', not 'center': with plain centering in a fixed-height scrolling root the first 167px of the setup screen sat above the window on a 390x844 phone, out of reach of any scrolling"
  - "06-04: the setup root has key 'setup' and the play and end root has key 'game'; with no keys React reused one element for both screens and the setup screen opened 85px down after Play Again on the phone"
  - "06-04: the shell group also plays a short game to the end screen (found by the seed helper) and checks the end screen and the way back to setup, because the must-have names setup, play and end"
  - "06-04: e2e reads taken in the same tick as a style change can return the old value, because the emulated reduced-motion setting turns on the new 0.01ms transition rule; wait a frame before reading a computed style that just changed"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "The page itself never scrolls and has no margin: on the setup, play and end screens, at 390x844 and at 1920x1080, the body margin is 0px and the document is no taller than the window"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs shell smoke -> {\"group\":\"shell\",\"ok\":true,\"checks\":43,\"failed\":[]} ; checks '<preset> <screen>: body margin is 0px' and '<preset> <screen>: page is no taller than the viewport' for phone and projector, setup, play and end"
        status: pass
    human_judgment: false
  - id: D2
    description: "The app root is one fixed, full-window element that carries data-screen (setup, play, end); content taller than the window scrolls inside the root, so Start, the draw button and Play Again can be reached on a 390x844 phone"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "e2e/checks/shell.mjs: 'one root carries data-screen <screen>', 'the root is fixed and fills the window', 'Start can be brought into the window by scrolling the root', 'the draw button can be brought into the window by scrolling the root', 'Play Again can be brought into the window by scrolling the root' (page scroll stays 0)"
        status: pass
      - kind: e2e
        ref: "e2e/checks/shell.mjs: 'the start of the screen is not cut off above the window' on all three screens; red on the plan-literal root (first child top -167.03125 on phone setup), green with safe center"
        status: pass
    human_judgment: false
  - id: D3
    description: "A screen opens at its own start: after Start and after Play Again the root's scroll position is 0"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "e2e/checks/shell.mjs: 'play: the screen opens at its start after Start' and 'setup: the screen opens at its start after Play Again'; the second was red with no root keys (root scrollTop 85 on phone), green with them"
        status: pass
    human_judgment: false
  - id: D4
    description: "The viewport meta is exactly width=device-width, initial-scale=1.0, viewport-fit=cover; src/app.css is imported after fonts.css and holds one reduced-motion rule and one focus-visible ring (2px solid #f0e6d3, offset 2px); the build still emits one hashed stylesheet under the base path"
    requirement: "LAY-02"
    verification:
      - kind: other
        ref: "grep -c 'viewport-fit=cover' index.html = 1; grep -c 'app.css' src/main.jsx = 1; index.html:6 read back"
        status: pass
      - kind: integration
        ref: "npx vitest run src/build-output.test.js (13 tests)"
        status: pass
      - kind: e2e
        ref: "temporary browser probe (deleted, not committed) on the production build: the stylesheet holds exactly the body reset, the reduced-motion media rule and the :focus-visible rule; a Tab-focused button computes outline solid 2px rgb(240, 230, 211), offset 2px"
        status: pass
    human_judgment: false
  - id: D5
    description: "The browser's own zoom is not blocked: no scaling limit or zoom-off flag in the viewport meta, and nothing added that intercepts pinch gestures (D-04)"
    verification:
      - kind: other
        ref: "static only: grep -ciE 'user-scalable|maximum-scale|minimum-scale' index.html = 0; git diff f62d337..f0583ab adds no event listener; body touch-action is manipulation. A synthetic pinch could not confirm it in the browser (see Issues Encountered)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The recorded race and every existing test still pass with INTENTIONAL_COPY_CHANGES unchanged"
    verification:
      - kind: integration
        ref: "npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx (16 files, 859 passed, 1 skipped); npm test (26 files, 1107 passed, 1 skipped); git diff on src/App.characterization.test.jsx and src/__fixtures__ is empty"
        status: pass
    human_judgment: false

duration: 13min
completed: 2026-12-06
---

# Phase 6 Plan 04: Fixed Page Shell Summary

**Both screen roots are now fixed to the window and scroll inside themselves, a new `src/app.css` removes the body margin, and the `shell` browser group that was red on purpose passes with 43 checks on a 390x844 phone and a 1920x1080 screen.**

## Performance

- **Duration:** 13 min
- **Started:** 2026-12-06T13:34:10Z
- **Completed:** 2026-12-06T13:47:28Z
- **Tasks:** 1 (tracer)
- **Files modified:** 6 (1 created, 5 modified)

## Accomplishments

- The 8px white gutter is gone (body margin 0px) and the document is never taller than the window, on setup, play and end, at both sizes.
- `index.html` asks for `viewport-fit=cover` and still carries no zoom limit.
- `src/app.css` exists with the body reset, one reduced-motion rule and one focus ring, and is loaded after `fonts.css`.
- The setup root and the play and end root are `position: fixed; inset: 0; height: 100dvh; box-sizing: border-box; overflow-y: auto` and carry `data-screen`.
- On the phone, Start, the draw button and Play Again can each be brought into the window by scrolling the root alone; the page scroll stays 0.

## Shell JSON line

```
{"group":"shell","ok":true,"checks":43,"failed":[]}
{"group":"smoke","ok":true,"checks":6,"failed":[]}
E2E OK
```

`node e2e/run.mjs shell --expect-fail` now prints `E2E FAIL` and exits 1, as the plan requires.

The 43 checks: one for the seed helper finding a short game, then 21 per preset (phone, projector):

| Screen | Checks |
|--------|--------|
| setup | one root with `data-screen="setup"`; body margin 0px; page no taller than the viewport; root fixed and filling the window; start of the screen not cut off; Start reachable by scrolling the root |
| play | opens at its start after Start; one root with `data-screen="play"`; margin; page height; root fills the window; start not cut off; draw button reachable |
| end | one root with `data-screen="end"`; margin; page height; root fills the window; start not cut off; Play Again reachable |
| back to setup | opens at its start after Play Again; no page error in the whole run |

The end screen is reached by playing the `shortGame` scenario from `e2e/seeds.mjs` (found at run time by the real reducer, no deck code typed into the check).

## Task Commits

1. **Task 1 (tracer): the page does not scroll and has no margin** - `6592b92` (feat): `index.html`, `src/app.css`, `src/main.jsx`, `src/App.jsx`, `e2e/checks/shell.mjs`
2. **README example (deviation 4)** - `f0583ab` (docs): `e2e/README.md`

Tracer gate: the config is interactive with `human_verify_mode: end-of-phase` and the task's verify is automated only. All three verify commands were run on the final tree, the one that was committed. The plan has no expansion task.

## Verification results

| Check | Result |
|-------|--------|
| `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx` | 16 files, 859 passed, 1 skipped (the fixture recorder, skipped by design) |
| `npx vitest run src/build-output.test.js` | 13 passed |
| `node e2e/run.mjs shell smoke` | shell 43 of 43, smoke 6 of 6, `E2E OK`, exit 0 |
| `node e2e/run.mjs shell --expect-fail` | `E2E FAIL`, exit 1 |
| `npm test` | 26 files, 1107 passed, 1 skipped (same counts as after plan 06-01) |
| `grep -c "viewport-fit=cover" index.html` | 1 |
| `grep -c "app.css" src/main.jsx` | 1 |
| `git diff` on `src/App.characterization.test.jsx` and `src/__fixtures__` | empty (INTENTIONAL_COPY_CHANGES unchanged) |
| `git ls-files --eol` on the six files | all `i/lf w/lf` |

Facts read from the production build with a temporary probe group (run, then deleted; never committed):

- At 1920x1080 the setup screen fits and is centered: first child 31.84px from the top and 31.84px from the bottom, computed `justify-content: safe center`.
- The built stylesheet holds, besides the four font faces, exactly three rules: the body reset, the reduced-motion media rule and `:focus-visible`.
- Body computes `touch-action: manipulation` and `overscroll-behavior: none`; the html background is `rgb(10, 6, 8)`.
- After a resize from 390x844 or 1920x1080 to 844x390 the root is 844 by 390 (read 500ms later; see Issues Encountered for the read taken at once).
- A button focused with Tab computes `outline: solid 2px rgb(240, 230, 211)` and `outline-offset: 2px`.

## Files Created/Modified

- `src/app.css` - new: `html, body` margin and background, body overscroll, text-size-adjust and touch-action, one `prefers-reduced-motion` rule, one `:focus-visible` ring
- `index.html` - viewport meta gains `viewport-fit=cover`
- `src/main.jsx` - `import './app.css';` on the line after `import './fonts.css';`
- `src/App.jsx` - the two root elements (fixed, full window, inner scroll, `data-screen`, a key each, `safe center` on setup) and one comment that says why
- `e2e/checks/shell.mjs` - rewritten: setup, play and end; reachability by scrolling the root; start-of-screen and scroll carry-over checks
- `e2e/README.md` - the run example no longer passes `--expect-fail` to the shell group

## Decisions Made

- **`safe center` on the setup root.** See deviation 1. Where the setup screen fits the window it is centered as before (measured at 1920x1080); where it does not, it starts at the top of the root. This is an inference, not a measurement: a browser that does not know the `safe` keyword should drop the declaration, which leaves the content starting at the top, still reachable. Only the installed Chrome was run.
- **A key per screen root.** See deviation 2. Play and end share one key, so nothing remounts when a game ends.
- **`height: 100dvh` together with `inset: 0`,** as the plan and the UI-SPEC state. Chrome sizes the root from the height. Plan 06-05's `rootProps` contract lists the same pair.
- **The comment in `src/App.jsx`** explains the keys and `safe center` in three lines. It holds none of the owned copy phrases (the ownership tests pass).
- **Plan 06-05 moves the setup block into `setupScreen`.** The key and `safe center` have to move with it; the two shell checks named in deviations 1 and 2 go red on the phone preset if either is lost.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Plain centering cut off the start of the setup screen**
- **Found during:** Task 1, first browser run of the plan-literal change
- **Issue:** The plan keeps `justifyContent:"center"` on the setup root and gives the root a fixed height with inner scrolling. On the 390x844 phone the setup content is taller than the root, so centering pushed it 167px above the window, where scrolling cannot reach. The new check reported `phone setup: the start of the screen is not cut off above the window`, detail `first child top -167.03125`. The game title was out of reach.
- **Fix:** `justifyContent:"safe center"` on the setup root. No child changed.
- **Files modified:** `src/App.jsx`
- **Verification:** the same check passes on phone and projector; the probe shows the screen still centered at 1920x1080
- **Committed in:** `6592b92`

**2. [Rule 1 - Bug] One shared root element kept the last screen's scroll position**
- **Found during:** Task 1, same run
- **Issue:** Both returns of `App` start with a `div` in the same place, so React reused one element for setup and for play and end. Its scroll position carried over. The check reported `phone setup: the screen opens at its start after Play Again`, detail `root scrollTop 85 (the end screen was scrolled to 85)`. This is the old 32px offset after Start in a new place: it did not show after Start on the phone only because today's play screen happens to fit 844px.
- **Fix:** `key="setup"` on the setup root and `key="game"` on the play and end root.
- **Files modified:** `src/App.jsx`
- **Verification:** both scroll checks pass on phone and projector
- **Committed in:** `6592b92`

**3. [Rule 2 - Missing check] The shell group also covers the end screen, the root itself and the start of each screen**
- **Found during:** Task 1
- **Issue:** The plan's step 5 lists setup and after Start. The must-have and the success criterion name setup, play and end, and say the root is fixed and carries `data-screen`. With only the listed checks, the end screen and the two bugs above would have gone unseen.
- **Fix:** The group plays the `shortGame` scenario to the end screen and runs the same screen checks there, checks the root's position, size and `data-screen`, and adds the start-of-screen and scroll carry-over checks and a no-page-error check.
- **Files modified:** `e2e/checks/shell.mjs`
- **Committed in:** `6592b92`

**4. [Rule 1 - Bug] The README told the reader to run the shell group with `--expect-fail`**
- **Found during:** Task 1, after the group went green
- **Issue:** `e2e/README.md` (plan 06-01) gave `node e2e/run.mjs shell --expect-fail` as a run example. That command now prints `E2E FAIL`.
- **Fix:** The example is `node e2e/run.mjs shell smoke`. The sentence that explains the flag is unchanged.
- **Files modified:** `e2e/README.md` (outside this plan's `files_modified`)
- **Committed in:** `f0583ab`, a separate commit so the task commit lists only its five files

---

**Total deviations:** 4 auto-fixed (3 bugs, 1 missing check)
**Impact on plan:** Deviations 1 and 2 are what make the must-haves true on a phone. No child element of either root changed and no file outside the plan changed apart from one README line.

## Issues Encountered

- **A read taken in the same tick as a style change returns the old value.** The e2e harness emulates `prefers-reduced-motion: reduce` unless a check asks for motion, which turns on the new rule that gives every element a 0.01ms transition. Right after `setViewportSize` the root still measured its old height (844 or 1080 against a 390 window), and right after a Tab press the focused button still showed the outline it had before (solid 3px in the button's own gold, offset 0). 100ms to 500ms later both were right (root 390 tall; outline 2px `rgb(240, 230, 211)`, offset 2px). A fresh probe element reads the right `100dvh` at once. Plan 06-05's resize checks should wait a frame before reading a computed size or style that has just changed.
- **Pinch zoom could not be confirmed in the browser.** A synthetic pinch (`Input.synthesizePinchGesture`, scale factor 2) on the phone preset left `visualViewport.scale` at 1 on the app, on the app with body `touch-action` set back to `auto`, and on a plain control page with none of this project's styles. The tool therefore cannot tell a page that allows zoom from one that blocks it. The zoom prohibition rests on static evidence only: the meta has no scaling limit and the diff adds no event listener. That `touch-action: manipulation` still allows pinch zoom is from the CSS definition of the value, not from a run. A real-phone pinch is not testable by Claude and is dropped under the project's testing rule.
- **Working copies of `index.html` and `src/App.jsx` had CRLF line endings** before this plan (`i/lf w/crlf`). Both were normalized to LF before staging; the committed content was LF already.
- **The play screen fits a 390x844 phone today.** The earlier 876px page height came from the root's `min-height: 100vh` plus its own padding plus the body margin, not from the content. The draw button is in the window without scrolling.

## Known Stubs

None.

## Threat Flags

None. `src/app.css` has no `url()` and no `@import` (T-06-09; the build test still passes with one hashed stylesheet under the base path). The viewport meta gained only `viewport-fit=cover`, and the shell group proves Start and the draw button reachable on the phone (T-06-08).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 06-05 can spread `rootProps(screen, ui)` on these roots. It must keep the key on each root and `safe center` (or an equal fix) on the setup root when it moves the setup block into `setupScreen`; the shell group guards both on the phone preset.
- Plan 06-05 adds `data-layout`, `data-density`, `data-large-text` and the two scale units; this plan set none of them.
- Until plans 06-07 and 06-09 give each layout its final regions, the setup and end screens scroll inside the root on a phone. The page never scrolls.
- The board box inside the play screen still has `maxHeight: calc(100vh - 140px)` and its own scrolling; no child of either root was changed.
- LAY-01 and LAY-02 are listed in `requirements-completed` because the template copies the plan's field. Neither is finished: `requirements.ready-ids` reports both blocked by sibling plans, and nothing was marked complete in REQUIREMENTS.md.
- `06-04-PLAN.md` is still untracked, like the other Phase 6 plan files; this executor did not commit it.

## Self-Check: PASSED

- FOUND: src/app.css, index.html, src/main.jsx, src/App.jsx, e2e/checks/shell.mjs, e2e/README.md
- FOUND commits: 6592b92, f0583ab (both ancestors of HEAD)
- Commit count measured from the ledger: `git rev-list --count f62d337..HEAD` = 2
- `gsd_run check evaluation-scope --plan 06-04 --commits-only`: status resolved, 2 commits on this branch

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
