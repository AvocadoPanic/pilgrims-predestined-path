---
phase: 06-phone-and-projector-play
plan: 05
subsystem: ui
status: complete
tags: [layout, matchmedia, usesyncexternalstore, scale-units, css-custom-properties, setup-screen, e2e, lay-01, lay-02]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-01: e2e runner, seven presets, unitPx; 06-02: tokens (rootScaleStyle, SCALE, PAGE_GRADIENT, FONT, TEXT); 06-03: copy ownership rules for view files; 06-04: fixed screen roots with data-screen, root keys, safe center, the green shell group"
provides:
  - "src/ui/layoutStore.js: createLayoutStore({ matchMedia }) -> { subscribe, getSnapshot, getServerSnapshot }, snapshot 'phone' | 'wide-full' | 'wide-compact'; WIDE_QUERY and SHORT_QUERY"
  - "src/ui/store.js: the layoutStore singleton, safe to load in Node"
  - "src/layout/shell.js: rootProps(screen, ui) -> data-screen, data-layout, data-density (wide only), data-large-text and the fixed root style with --u and --t"
  - "src/layout/setupScreen.jsx: setupScreen({ ui, setup, actions }), a plain function App calls; holds rich()"
  - "src/App.jsx: reads the layout with useSyncExternalStore, builds ui = { layout, large: false }, spreads rootProps on the play and end root"
  - "e2e/checks/shell.mjs: 126 checks; layout, density and unit size at all seven presets and a resize walk with no reload"
affects: [06-06, 06-07, 06-09, 06-11, 06-13, 06-14, every later plan that writes a size in u() or t() or builds a screen function, LAY-01, LAY-02]

plan_head_before: 5e3bddbebb0760446ffaaa6067517b364cc924e8
plan_head_after: f307d762356573c243ec50a1a59fadf50bcfd81e
commits: 3

actuals:
  tokens: 10849
  tasks: 2
  commits: 3

estimate_note: "tokens is chars/4 over the added and removed lines of git diff 5e3bddb..f307d76 (43395 chars), nine files; the plan estimated 55000"

tech-stack:
  added: []
  patterns:
    - "A screen is a plain function ({ ui, setup or view, actions }) that App calls and returns; it is never rendered as a component, so the hook harness reads its text runs"
    - "Every screen root spreads rootProps(screen, ui) and adds only its own overflowY, padding and flex rules"
    - "A browser-reading store takes its browser function as an argument (matchMedia), answers a fixed default without it, and its singleton lives in src/ui/store.js behind typeof window guards"

key-files:
  created:
    - src/ui/layoutStore.js
    - src/ui/layoutStore.test.js
    - src/ui/store.js
    - src/layout/shell.js
    - src/layout/shell.test.jsx
    - src/layout/setupScreen.jsx
  modified:
    - src/App.jsx
    - src/App.smoke.test.jsx
    - e2e/checks/shell.mjs

key-decisions:
  - "06-05: the layout store registers each subscriber on both media query lists directly (no fan-out set); a list that cannot take listeners makes subscribe a no-op and the layout is still read on each render"
  - "06-05: rootProps gives the root overflow hidden; each screen adds overflowY auto, so a root scrolls down only. Measured at all seven presets on setup and play: scrollWidth equals clientWidth, so nothing is cut off sideways today"
  - "06-05: setupScreen keeps key 'setup' and justifyContent 'safe center' on its root (the two 06-04 fixes); App keeps key 'game' on the play and end root"
  - "06-05: ui.large is the constant false in App until plan 06-13 adds the state and the switch; recorded as an open stub in .planning/WINDOWS.md (entry 4)"
  - "06-05: the shell group's resize walk changes the layout or the density at every step and reads the root only after it reports the wanted layout plus two frames, never in the tick of the resize"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "The layout is phone, wide-full or wide-compact from the two media queries, with the breakpoint at exactly 700px landscape and the density line at exactly 540px high; a square window is phone"
    requirement: "LAY-02"
    verification:
      - kind: unit
        ref: "src/ui/layoutStore.test.js#layout by viewport (D-06, Edge LAY-02 adjacency): eleven named cases 390x844, 320x568, 768x1024, 800x800, 699x360, 700x360, 844x390, 700x539, 700x540, 1366x650, 1920x1080"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs shell smoke -> {\"group\":\"shell\",\"ok\":true,\"checks\":126,\"failed\":[]} ; checks 'resize to 699x360', 'resize to 700x360', 'resize to 700x540', 'resize to 700x539', 'resize to 800x800' in the real browser"
        status: pass
    human_judgment: false
  - id: D2
    description: "With no matchMedia (Node, the hook harness, renderToString), with a matchMedia that throws, and with one that returns nothing, the layout is wide at full density and nothing throws (T-06-59)"
    requirement: "LAY-02"
    verification:
      - kind: unit
        ref: "src/ui/layoutStore.test.js#createLayoutStore with no matchMedia (Edge LAY-02 empty) and #createLayoutStore with a matchMedia that fails (T-06-59)"
        status: pass
      - kind: other
        ref: "node --input-type=module -e \"import('./src/ui/store.js') ...\" prints 'store ok in node'"
        status: pass
      - kind: unit
        ref: "src/layout/shell.test.jsx#the layout store singleton (Edge LAY-02 empty, T-06-59)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The app root carries data-screen, data-layout, data-density (wide only) and data-large-text, and sets --u and --t inline, on setup, play and end"
    requirement: "LAY-02"
    verification:
      - kind: unit
        ref: "src/layout/shell.test.jsx#rootProps (UI-SPEC \"Verification Hooks\", D-06, D-08)"
        status: pass
      - kind: integration
        ref: "src/App.smoke.test.jsx#puts the layout attributes and the two scale units on the setup root (D-06, D-08)"
        status: pass
      - kind: e2e
        ref: "e2e/checks/shell.mjs: '<preset> <screen>: data-layout is ... and data-density is ...' and '<preset> <screen>: data-large-text is off' for seven presets; setup, play and end on phone and projector, setup and play on the other five"
        status: pass
    human_judgment: false
  - id: D4
    description: "One layout unit measures 1px at 390x844, 320x568 and 844x390, 1.46px at 768x1024, 1.08px at 1366x650 and 1.8px at 1920x1080 (D-08)"
    requirement: "LAY-02"
    verification:
      - kind: e2e
        ref: "e2e/checks/shell.mjs: '<preset> <screen>: one layout unit is Npx' within 0.02 for phone, phoneSmall, tablet, phoneWide, laptop, projector; measured values in the table below"
        status: pass
    human_judgment: false
  - id: D5
    description: "The layout and the units follow rotation and resizing with no reload, on the setup screen and on the play screen"
    requirement: "LAY-02"
    verification:
      - kind: e2e
        ref: "e2e/checks/shell.mjs: resize walk 390x844 -> 844x390 -> 699x360 -> 700x360 -> 700x540 -> 700x539 -> 800x800 -> 1366x650 -> 768x1024, then 844x390 on the play screen, 'resize: the page was never reloaded'"
        status: pass
      - kind: e2e
        ref: "mutation run (file restored byte for byte): a store whose subscribe does nothing fails 7 of the 126 checks, all in the resize walk; node e2e/run.mjs shell --expect-fail printed E2E EXPECTED-FAIL OK"
        status: pass
      - kind: unit
        ref: "src/ui/layoutStore.test.js#subscribers"
        status: pass
    human_judgment: false
  - id: D6
    description: "The setup screen is built by the plain function setupScreen; its text, order and controls are unchanged and the four recorded setup baselines pass with INTENTIONAL_COPY_CHANGES unchanged"
    requirement: "LAY-01"
    verification:
      - kind: integration
        ref: "npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx (16 files, 860 passed, 1 skipped); git diff 5e3bddb..HEAD on src/App.characterization.test.jsx and src/__fixtures__ is empty"
        status: pass
      - kind: e2e
        ref: "e2e/checks/shell.mjs: the 06-04 checks still pass on the moved root: 'the start of the screen is not cut off above the window' and 'setup: the screen opens at its start after Play Again' on phone and projector"
        status: pass
    human_judgment: false

duration: 15min
completed: 2026-12-06
---

# Phase 6 Plan 05: Layout Store, Scale Units and the Setup Screen Function Summary

**The fixed root now knows its layout: a matchMedia store answers phone, wide-full or wide-compact, `rootProps` writes that onto the root with the two scale units `--u` and `--t`, and the setup screen is a plain function in `src/layout/setupScreen.jsx` with no change to what it shows.**

## Performance

- **Duration:** 15 min
- **Started:** 2026-12-06T13:52:52Z
- **Completed:** 2026-12-06T14:08:11Z
- **Tasks:** 2
- **Files modified:** 9 (6 created, 3 modified)

## Accomplishments

- `createLayoutStore` reads `(orientation: landscape) and (min-width: 700px)` and `(max-height: 539.98px)` and answers one of three strings. With no `matchMedia`, or one that throws, it answers `wide-full`.
- `rootProps(screen, ui)` gives every screen root the same attributes and the same fixed style, with `--u` and `--t` inline.
- `App` reads the layout with `useSyncExternalStore` next to the two existing store reads, and both screen roots are built from `rootProps`.
- The setup tree moved out of `App` into `setupScreen({ ui, setup, actions })`, element for element. `rich()` moved with it.
- The `shell` browser group grew from 43 to 126 checks: layout, density and unit size at all seven presets, and a resize walk on one page that is never reloaded.

## Shell JSON line

```
{"group":"shell","ok":true,"checks":126,"failed":[]}
{"group":"smoke","ok":true,"checks":6,"failed":[]}
E2E OK
```

Run on the committed tree (`f307d76`) after `npm run build`.

The 126 checks:

| Part | Checks |
|------|--------|
| Seed helper found a short game | 1 |
| Full walk on phone and projector (setup, play, end, back to setup) | 66: the 21 from plan 06-04 per preset, plus 4 per screen (layout and density, large text off, unit size, text unit equals layout unit) |
| phoneSmall, tablet, phoneWide, laptop: setup root and play root | 36: 4 per screen, plus no page error |
| shortWide (667x375): setup root and play root | 5: layout and density and large text off per screen, plus no page error; the unit is not pinned there |
| Resize walk | 18: opens as phone, 8 resizes, unit size and text unit at 3 of them, one resize on the play screen, never reloaded, no page error |

## Measured unit sizes per preset

Read from the production build with a temporary probe group (run once, then deleted; never committed). The same values came back on the setup root and on the play root.

| Preset | Window | data-layout | data-density | `--u` measured | `--t` measured | UI-SPEC value |
|--------|--------|-------------|--------------|----------------|----------------|---------------|
| phone | 390x844 | phone | absent | 1px | 1px | 1px |
| phoneSmall | 320x568 | phone | absent | 1px | 1px | 1px |
| tablet | 768x1024 | phone | absent | 1.4628125px | 1.4628125px | 1.46px |
| shortWide | 667x375 | phone | absent | 1px | 1px | not listed |
| phoneWide | 844x390 | wide | compact | 1px | 1px | 1px |
| laptop | 1366x650 | wide | full | 1.08328125px | 1.08328125px | 1.08px |
| projector | 1920x1080 | wide | full | 1.8px | 1.8px | 1.8px |

Other facts from the same probe, on every preset and both screens: the root computes `overflow-x: hidden`, `overflow-y: auto`, `color: rgb(240, 230, 211)` and the EB Garamond font stack; `scrollWidth` equals `clientWidth`.

After a resize (from the shell group itself): 844x390 gives 1px, 1366x650 gives 1.08px and 768x1024 gives 1.46px, each within 0.02.

## Task Commits

1. **Task 1: The layout store, the scale units and the root attributes** (TDD)
   - RED: `98ada9c` (test) - 34 of 40 tests failing against skeleton modules
   - GREEN: `2c80b72` (feat) - all 40 passing
2. **Task 2: Wire the root and move the setup screen into a plain screen function** - `f307d76` (refactor)

### RED evidence (Task 1)

- **RED:** target test `src/ui/layoutStore.test.js > layout by viewport (D-06, Edge LAY-02 adjacency) > 700x360 is wide-compact` failed with `AssertionError: expected '' to be 'wide-compact'`. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`).
- **Semantic assessment:** the target ran and failed on its own planned assertion: the skeleton store answered an empty string. No load, syntax or fixture fault; 40 tests were discovered in the full run. The 6 that passed in RED pin things that already held: the viewport meta and `src/app.css` from plan 06-04, a `subscribe` that does not throw, the count of the eleven cases, the test fake refusing an unknown query, and the no-import rule on a skeleton with no import.
- Reports are in `.gsd/tdd-evidence/06-05/` (self-ignored): `red.tap` is the unedited full run, `red-target.tap` the target rerun alone with the same reporter.

## Verification results

| Check | Result |
|-------|--------|
| `npx vitest run src/ui/layoutStore.test.js src/layout/shell.test.jsx src/ui` | 4 files, 78 passed |
| Node check on `src/ui/store.js` | prints `store ok in node`, exit 0 |
| `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx` | 16 files, 860 passed, 1 skipped (the fixture recorder, skipped by design) |
| Fixture guard | prints `fixture untouched` |
| `npm run build && node e2e/run.mjs shell smoke` | shell 126 of 126, smoke 6 of 6, `E2E OK`, exit 0 |
| `npx vitest run src/build-output.test.js` | 13 passed |
| `npm test` | 28 files, 1148 passed, 1 skipped (1107 before this plan) |
| `grep -c "data-layout" src/layout/shell.js` | 1 |
| `grep -c import src/ui/layoutStore.js`, `grep -c window src/ui/layoutStore.js` | 0 and 0 |
| `git diff 5e3bddb..HEAD` on `src/App.characterization.test.jsx` and `src/__fixtures__` | empty (INTENTIONAL_COPY_CHANGES unchanged) |
| `git ls-files --eol` on the nine files | all `i/lf w/lf` |
| Mutation: `subscribe` made a no-op, `node e2e/run.mjs shell --expect-fail` | 7 of 126 fail, all in the resize walk; `E2E EXPECTED-FAIL OK`; file restored byte for byte |

## Files Created/Modified

- `src/ui/layoutStore.js` - new: `WIDE_QUERY`, `SHORT_QUERY`, `createLayoutStore`. No import and no browser global
- `src/ui/layoutStore.test.js` - new: 28 tests with a fake `matchMedia` over a viewport object
- `src/ui/store.js` - new: the `layoutStore` singleton
- `src/layout/shell.js` - new: `rootProps(screen, ui)`
- `src/layout/shell.test.jsx` - new: 12 tests (attributes, style, renderToString, the store in Node, the 06-04 shell files)
- `src/layout/setupScreen.jsx` - new: `setupScreen` and `rich()`
- `src/App.jsx` - the layout read at :309, `ui` at :310, the setup return at :339, `rootProps` on the play and end root at :342; the setup tree, `rich()` and four unused copy imports removed
- `src/App.smoke.test.jsx` - one new test on the server-rendered setup root
- `e2e/checks/shell.mjs` - `LAYOUTS`, `RESIZES`, `checkLayout`, `checkUnit`, `layoutAtPreset`, `resizeWalk`

## Decisions Made

- **Subscribers go straight onto both lists.** RESEARCH Pattern 2 does this and it makes "no listener remains after unsubscribe" true with no bookkeeping. A resize that changes both queries calls a subscriber twice; the snapshot is a plain string, so React renders once.
- **`overflow: hidden` on the root, `overflowY: auto` per screen**, as the interface block states. The root no longer scrolls sideways. Nothing is wider than the root at any of the seven presets today (measured).
- **`color: TEXT` on the root** comes from the interface block. Reading the source, the only HTML text with no color of its own is the icon on a drawn location card (`src/App.jsx:273`), and every icon is an emoji, so nothing changes color on screen. This is an inference from the source, not a measurement.
- **`toggleQuiz` is defined in App** (`setQuiz(v=>!v)`) and passed in `actions`; the switch calls it with no argument.
- **The mount-effect line is untouched** (`src/App.jsx:325`), so the flow test that reads it still passes.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] A media query list that cannot take listeners no longer breaks `subscribe`**
- **Found during:** Task 1 (writing the tests for T-06-59)
- **Issue:** The plan guards a missing or throwing `matchMedia`. A `matchMedia` that returns nothing, or a list with no `addEventListener` (old browsers have only `addListener`), would still have thrown: the first inside the factory, the second inside `subscribe`, which React calls during mount. Either leaves a blank page, the outcome T-06-59 is there to prevent.
- **Fix:** The factory answers `wide-full` when either list is missing. When a list has no `addEventListener`, `subscribe` returns a no-op and `getSnapshot` still reads the live layout.
- **Files modified:** `src/ui/layoutStore.js`, `src/ui/layoutStore.test.js`
- **Verification:** tests "answers wide-full when matchMedia returns nothing" and "still reads the layout, and does not throw on subscribe, when a list cannot take listeners"
- **Committed in:** `98ada9c` (tests), `2c80b72` (code)

**2. [Rule 2 - Missing check] The shell group checks more than the plan's list**
- **Found during:** Task 2
- **Issue:** The plan lists layout, density and unit per preset and three resizes. That would not have looked at the play and end roots (built by `App`, not by `setupScreen`), at the 540px density line or the square window in a real browser, or at whether the units follow a resize.
- **Fix:** Layout checks run on setup, play and end for phone and projector and on setup and play for the other five presets. The resize walk has eight steps (the plan's three, plus 700x540, 700x539, 800x800, 1366x650 and 768x1024), checks the unit where the two formulas differ, and turns the play screen on its side once. Each root is also checked for `data-large-text="off"` and for `--t` equal to `--u`.
- **Files modified:** `e2e/checks/shell.mjs`
- **Committed in:** `f307d76`

### Other differences from the plan text

- **Task 1 has two commits, not one.** The task is `tdd="true"`, so it has a RED commit (`test(06-05)`) and a GREEN commit under the plan's message. The RED commit holds skeleton versions of the three modules so that the tests load and fail on their own assertions instead of on a missing file.
- **Four copy imports left `src/App.jsx`** (`SETUP`, `UPDATE`, `INSTALL`, `QUIZ_UI`): after the move nothing in `App` reads them.
- **The codebase map was not updated.** The workflow step amends a commit to do it, which this run does not do. `src/layout/` is a new folder the map does not know.

---

**Total deviations:** 2 auto-fixed (1 missing critical, 1 missing check)
**Impact on plan:** No file outside the plan's nine changed. The contracts in the interface block are as written.

## Issues Encountered

- **A missing module is not a valid RED.** With no `layoutStore.js`, `store.js` or `shell.js` on disk both test files fail at load, which the RED classifier refuses. Skeleton modules made the failure an assertion failure.
- **No stale read this time.** The warning from plan 06-04 (a read in the same tick as a resize can return the old value) was handled up front: the resize walk waits for the root to report the wanted layout, then two frames, before it measures a unit. The first browser run was green.

## Known Stubs

| File | Line | Stub | Reason |
|------|------|------|--------|
| `src/App.jsx` | 310 | `const ui={layout,large:false};` | Step 2 of this plan asks for the constant. `data-large-text` is always `off` and `--t` equals `--u` until plan 06-13 adds the state and the switch. Recorded in `.planning/WINDOWS.md` as entry 4 (open); plan 06-13 should mark it fixed. |

`rootProps` and the tokens already handle `large: true` (unit tests cover it); only the source of the value is missing.

## Threat Flags

None. No input, storage, network or new endpoint. T-06-59 is mitigated as planned and one step further (deviation 1).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Later plans can write sizes with `u()` and `t()`: both custom properties are on the root of every screen and measure the UI-SPEC values.
- A new screen function follows `setupScreen`: take `{ ui, ... }`, spread `rootProps(screen, ui)`, add `overflowY` if the screen may be taller than the window, and keep a key on the root.
- `ui` has two fields today, `layout` and `large`. `layout` is `'phone'`, `'wide-full'` or `'wide-compact'`; under the hook harness and `renderToString` it is always `'wide-full'`.
- `data-sound` is not set (plan 06-20), and `large` is the constant false (plan 06-13).
- The setup screen still uses its old pixel sizes and retired colors; this plan moved it and changed nothing inside it. The board box on the play screen still has `maxHeight: calc(100vh - 140px)`.
- LAY-01 and LAY-02 are listed in `requirements-completed` because the template copies the plan's field. Neither is finished.
- `06-05-PLAN.md` is still untracked, like the other Phase 6 plan files; this executor did not commit it.

## Self-Check: PASSED

- FOUND: src/ui/layoutStore.js, src/ui/layoutStore.test.js, src/ui/store.js, src/layout/shell.js, src/layout/shell.test.jsx, src/layout/setupScreen.jsx, src/App.jsx, src/App.smoke.test.jsx, e2e/checks/shell.mjs
- FOUND commits: 98ada9c, 2c80b72, f307d76 (all ancestors of HEAD)
- Commit count measured from the ledger: `git rev-list --count 5e3bddb..HEAD` = 3
- `gsd_run check evaluation-scope --plan 06-05 --commits-only`: status resolved, 3 commits on this branch
- TDD gate: a `test(06-05)` commit precedes the `feat(06-05)` commit

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
