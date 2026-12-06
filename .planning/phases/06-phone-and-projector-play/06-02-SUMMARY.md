---
phase: 06-phone-and-projector-play
plan: 02
subsystem: ui
status: complete
tags: [design-tokens, contrast, wcag, lay-04, scale-units, palette, vitest]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-UI-SPEC.md (Scale Units, Spacing, Typography, Color, Contrast contract, Controls depth tokens, Motion table) and 06-RESEARCH.md Patterns 1 and 7"
provides:
  - "src/ui/tokens.js: scale helpers t(n) and u(n), SCALE, rootScaleStyle, SIZE, FONT_SIZES, FONT_WEIGHTS, SPACE, RADIUS, surfaces, text colors, fills, depth tokens, PILGRIMS, CHX, CDK, CAMERA_ZOOM, MOTION, VISUALLY_HIDDEN, journalStyle"
  - "CONTRAST_PAIRS (48 entries), FORBIDDEN_PAIRS (3), ORNAMENTS (2), TEXT_COLORS (12), RETIRED_TEXT_COLORS (9)"
  - "src/ui/contrast.js: parseColor, flatten, luminance, ratio, pairRatio, failingPairs"
  - "The LAY-04 math gate: npm test fails when any contract pair computes under its minimum"
affects: [06-04 to 06-27 (every plan that styles a screen), colors.test.js allowlist, the retired-color source scan, LAY-04]

plan_head_before: af5e2ffbeb4f218827b18afa88f4ad2431d8dfdb
plan_head_after: 0d56d0d7755d123e8c1abfff7b768eb3e527064e
commits: 4

actuals:
  tokens: 8534
  tasks: 2
  commits: 4

tech-stack:
  added: []
  patterns:
    - "Contrast contract as data: each text color and its backdrop is one { id, fg, bg, min } entry beside the tokens it is built from, so a palette change is gated without touching the test"
    - "Sizes are calc() strings from t(n) and u(n) over two root custom properties (--t, --u); inline styles stay"
    - "Pairs that depend on the pilgrim palette are generated from PILGRIMS, with ids by pilgrim index"

key-files:
  created:
    - src/ui/tokens.js
    - src/ui/contrast.js
    - src/ui/contrast.test.js
    - src/ui/tokens.test.js
  modified: []

key-decisions:
  - "06-02: flatten rounds each mixed channel to the 8-bit pixel a screen paints; that is what reproduces the UI-SPEC figures for tinted fills (5.41 and 5.90), where unrounded math gives 5.40 and 5.88"
  - "06-02: contrast.test.js pins every ratio the UI-SPEC contract table prints, by pair id, and the id sets must match, so a pair cannot be added or dropped without a row"
  - "06-02: TEXT_COLORS is tied to the gate both ways: every allowed text color is the foreground of a 4.5 pair, and every 4.5 foreground is on the list"
  - "06-02: SETBACK on HALO is one entry (setback-on-halo) serving both the SETBACK row and the board-labels row of the contract; pilgrim pairs are named by index (pilgrim-N-tint-on-high, text-on-pilgrim-N-field, pilgrim-N-ink-on-fill)"
  - "06-02: failingPairs throws on a pair with no id or no numeric minimum, and luminance refuses a color with alpha, because either would otherwise pass the gate unjudged"

requirements-completed: [LAY-04]

coverage:
  - id: D1
    description: "Every text color and backdrop of the design contract is an entry of CONTRAST_PAIRS, and npm test fails when one computes under its minimum (4.5 for text, 3 for the three trap dot marks)"
    requirement: "LAY-04"
    verification:
      - kind: unit
        ref: "src/ui/contrast.test.js describe 'contrast contract (LAY-04)' (6 tests)"
        status: pass
      - kind: other
        ref: "plan mutation command: TEXT_MUTED set to the retired #6a5a4a, npx vitest run src/ui/contrast.test.js exits 1, file restored byte for byte, prints 'mutation caught'"
        status: pass
    human_judgment: false
  - id: D2
    description: "The printed ratios of the UI-SPEC contrast table are reproduced to two decimals, all 48, including the six the plan names (15.17, 5.26, 5.41, 5.05, 5.51, 4.72)"
    requirement: "LAY-04"
    verification:
      - kind: unit
        ref: "src/ui/contrast.test.js#reproduces every ratio the contract table prints"
        status: pass
      - kind: unit
        ref: "src/ui/contrast.test.js#reproduces the six ratios the plan names to two decimals"
        status: pass
    human_judgment: false
  - id: D3
    description: "Gate edges: exact minimum passes and a hundredth below fails, ratios compared unrounded, empty table fails, unparseable colors throw, failing pairs sorted by id, ratio symmetric"
    requirement: "LAY-04"
    verification:
      - kind: unit
        ref: "src/ui/contrast.test.js describe 'contrast gate edges' and 'contrast math' (11 tests)"
        status: pass
    human_judgment: false
  - id: D4
    description: "One source for sizes and colors: t(n), u(n), the two root formulas, four font sizes, spacing, radii, depth tokens, the pilgrim palette, the motion table and journalStyle, pinned by test; renderToString emits the custom properties and calc() values unchanged"
    verification:
      - kind: unit
        ref: "src/ui/tokens.test.js describe 'scale units', 'palette', 'motion', 'text color allowlists', 'journalStyle', 'module rules' (21 tests)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Board space colors CHX and CDK are character for character what src/App.jsx holds (D-19)"
    verification:
      - kind: unit
        ref: "src/ui/tokens.test.js#leaves the board space colors as they are (T-06-05)"
        status: pass
      - kind: other
        ref: "node check: 'export ' + App.jsx line 14 and line 15 each occur verbatim in src/ui/tokens.js"
        status: pass
    human_judgment: false

duration: 16min
completed: 2026-12-06
---

# Phase 6 Plan 02: Design Tokens and the Contrast Gate Summary

**The UI-SPEC palette, scale units and contrast table as one tokens module, with a WCAG ratio test over 48 text and backdrop pairs that turns `npm test` red when a color regresses.**

## Performance

- **Duration:** 16 min
- **Started:** 2026-12-06T09:02:52Z
- **Completed:** 2026-12-06T09:18:24Z
- **Tasks:** 2
- **Files modified:** 4 (all new, all under `src/ui/`)

## Accomplishments

- `src/ui/contrast.js` holds the WCAG 2 math: color parsing (3-digit and 6-digit hex in either case, `rgb()`, `rgba()`), alpha flattening, relative luminance with the 0.04045 threshold, the ratio, and `failingPairs`, which reports entries under their minimum sorted by id.
- `src/ui/tokens.js` holds every value of the design contract under the names plans 06-04 to 06-27 use, and depends on no other module.
- `CONTRAST_PAIRS` covers every row of the UI-SPEC contrast contract. The test reproduces all 48 printed ratios to two decimals.
- No screen changed. No file outside `src/ui/` changed.

### Figures the plan asked for

| Item | Value |
|------|-------|
| `CONTRAST_PAIRS` entry count | 48 (45 text pairs at 4.5, 3 trap dot marks at 3) |
| Lowest ratio and its id | 4.72 (4.7171 unrounded), `pilgrim-2-ink-on-fill`: white on the Hopeful token fill `#1e8449` |
| Next lowest | 4.92 `muted-on-deck-back`, then 5.00 `pilgrim-1-tint-on-high` |
| `FORBIDDEN_PAIRS` | `muted-on-card-face` 3.32, `muted-on-pilgrim-0-field` 2.05, `accent-on-pilgrim-0-field` 3.06 (all under 4.5, as the contract requires) |
| `TEXT_COLORS` | 12 unique colors |

### Mutation output

The plan's mutation command (swap `TEXT_MUTED` for the retired `#6a5a4a`, run the contrast test, restore the file, compare with `cmp`) was run three times: after Task 1, at the tracer gate, and on the final file. Each run printed:

```
mutation caught
```

Vitest exited 1 under the mutation. On the final file three tests failed (`no pair is under its minimum`, the six named ratios, the full table) and seven pairs were reported, sorted by id: `muted-on-bg` 3.04, `muted-on-correct-tint` 2.53, `muted-on-deck-back` 2.48, `muted-on-halo` 3.04, `muted-on-high` 2.66, `muted-on-low` 2.94, `muted-on-surface` 2.84.

Nine further mutations were run with a scratch script, each restored byte for byte and each caught by `npx vitest run src/ui`: a board color changed, a text minimum lowered to 3, the ornament list widened to three glyphs, the contract table emptied, a pilgrim tint set back to its token fill, the wide formula put back on `vh`, the exact-minimum comparison changed to `<=`, the rounding removed from `flatten`, and the luminance divisor altered.

## Task Commits

1. **Task 1 (tracer): one pair through tokens, math and test** - `79b2ee8` (feat)
2. **Task 2 (TDD): the whole contract as data**
   - RED: `58febe1` (test) - 26 of 38 tests failing
   - GREEN: `6a6983c` (feat) - 38 of 38 passing
   - REFACTOR: `0d56d0d` (refactor) - ornament glyphs written as escapes, code points pinned

Tracer gate: `human_verify_mode` is `end-of-phase` and the tracer's verify is automated only, so both verify commands were re-run after the Task 1 commit. Both passed, and Task 2 started.

## TDD record (Task 2)

- **RED:** target test `src/ui/contrast.test.js > contrast contract (LAY-04) > has at least 40 pairs with unique ids (Edge LAY-04 empty)` failed with `AssertionError: expected 15 to be greater than or equal to 40`. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`).
- **Semantic assessment:** the target ran and failed on its own planned assertion (15 Task 1 pairs, at least 40 wanted). No load, syntax or fixture fault; 38 tests were discovered in the full run. The `tokens.test.js` failures that were TypeErrors came from exports that did not exist yet and were not the target.
- **GREEN:** `tokens.js` filled in and `flatten` rounded; `npx vitest run src/ui` 38 passed.
- **REFACTOR:** `ORNAMENTS` rewritten as `✠` and `✦` escapes; tests still 38 passed.

## Files Created/Modified

- `src/ui/tokens.js` - design tokens, scale helpers, palette, board colors, motion table, contrast pairs, allowlists, `journalStyle`
- `src/ui/contrast.js` - WCAG luminance, ratio, alpha flattening, the failing-pair report
- `src/ui/contrast.test.js` - the LAY-04 math gate (17 tests)
- `src/ui/tokens.test.js` - pins on the scale strings, palette, board colors, motion and the stand-alone rule (21 tests)

## Decisions Made

- **Rounding in `flatten`.** See deviation 1.
- **Every printed ratio is pinned.** The plan named six ratios; the test pins all 48 by pair id and requires the id sets to match. This is the T-06-04 mitigation (pinned ratios and entry count) carried to the whole table.
- **Minimums.** A test asserts that the only entries with a minimum other than 4.5 are the three trap dot marks, at 3.
- **`TEXT_COLORS` tied to the gate both ways,** so the later allowlist scan (`colors.test.js`) cannot allow a text color that no pair checks.
- **Pair ids.** Pilgrim pairs are generated from `PILGRIMS` and named by index, so the gate follows the palette and no pilgrim name sits outside the copy module. `setback-on-halo` is one entry for both contract rows that list it.
- **`rootScaleStyle`** treats any layout string other than `phone` as wide, as the plan states; Large text is read as truthy.
- **`journalStyle`** accepts a pilgrim id only when it is an integer inside `PILGRIMS`; anything else falls back to `TEXT_MUTED`.
- **Gradients are built from their stops** (`GOLD_FILL` from `ACCENT` and `#c49520`, `DECK_BACK` from `#1a0a1a` and `#2a1a2a`), and the contrast pairs read the same stop constants, so the gate checks the colors the fill really uses.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `flatten` rounds each channel to the 8-bit pixel**
- **Found during:** Task 2 (RED, while checking the printed ratios against the math)
- **Issue:** The plan's action text gave the flatten formula with no rounding. Unrounded, ACCENT on the 0.2 gold tint over SURFACE_HIGH computes to 5.3995 (5.40) and over SURFACE to 5.8755 (5.88). The must-have and the UI-SPEC print 5.41 and 5.90, which are the ratios against the painted pixels `#48311f` and `#402c18`.
- **Fix:** `flatten` rounds `fg * a + bg * (1 - a)` per channel. With that, all 48 printed ratios match to two decimals (also 5.01 for the correct tint and 8.96 for the card face). Ratios themselves are still compared unrounded.
- **Files modified:** `src/ui/contrast.js` (in the plan's `files_modified`, not in Task 2's own file list)
- **Verification:** tests `flattens an alpha color over its backdrop to the 8-bit pixel a screen shows` and `reproduces every ratio the contract table prints`; the "flatten no longer rounds" mutation is caught
- **Committed in:** `6a6983c`

**2. [Rule 2 - Missing critical] The gate refuses pairs it cannot judge**
- **Found during:** Task 1
- **Issue:** A pair with no `min` compares `ratio < undefined`, which is false, so it would pass. A color with alpha handed straight to `ratio` would give a number for a color nobody sees.
- **Fix:** `failingPairs` throws on a missing id or a non-numeric minimum; `luminance` and a backdrop refuse a color whose alpha is below 1; a tint alpha outside 0 to 1 throws.
- **Files modified:** `src/ui/contrast.js`
- **Verification:** test `throws on a pair it cannot judge instead of skipping it (Edge LAY-04 encoding)`
- **Committed in:** `79b2ee8` (tests added in `58febe1`)

**3. [Process] Task 2 has three commits, not the one the plan names**
- **Found during:** Task 2
- **Issue:** The plan gives Task 2 a single `feat` commit; the TDD reference the executor follows requires a `test` commit before the `feat` commit.
- **Fix:** RED `58febe1`, GREEN `6a6983c` under the plan's commit message, and a small REFACTOR `0d56d0d`.

---

**Total deviations:** 3 (1 bug, 1 missing critical, 1 process)
**Impact on plan:** The rounding fix is what makes the must-have ratios true. No scope added beyond `src/ui/`.

## Issues Encountered

- **TAP report rejected by the RED classifier.** The full RED run (`npx vitest run src/ui --reporter=tap-flat`) was classified `INVALID_RED (invalid_record)`: Vitest writes multi-line `toEqual` diffs into the YAML blocks, which the classifier reads as malformed TAP. Per the TDD reference the report was left unedited and the target test was rerun alone with the same reporter, which returned `RED_EVIDENCE_OK`. Both reports are in `.gsd/tdd-evidence/06-02/` (self-ignored).
- **One test premise was wrong before the RED commit.** `compares ratios unrounded` first used a delta of 0.001, which changes the two-decimal rounding of 5.2646. It now uses 0.0001. Fixed before `58febe1`.
- **Escapes decoded on write.** The file-writing tool turned the `✠` and `✦` escapes into the literal glyphs. The values were correct; `0d56d0d` restores the escapes so the module is ASCII outside its section dividers, and the test now also asserts the two code points.

## Verification

- `npx vitest run src/ui`: 2 files, 38 tests passed.
- `npx vitest run src/content/sourceScan.test.js src/game/noMathRandom.test.js`: 6 tests passed (the new files trip neither scan).
- `npm test`: 25 files, 1065 passed, 1 skipped (the skip predates this plan).
- `git diff --name-only af5e2ff..0d56d0d`: only the four `src/ui/` files.
- `tokens.js` and `contrast.js` contain no `import` (asserted by `tokens.test.js`).

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plans 06-04 to 06-27 can read sizes and colors from `src/ui/tokens.js` under the names in this plan's interface block.
- LAY-04 has its first of three layers (the math test). The rendered-output allowlist and the retired-color source scan come in later plans and read `TEXT_COLORS`, `RETIRED_TEXT_COLORS` and `ORNAMENTS` from here. LAY-04 is listed in `requirements-completed` because the template copies the plan's field; the requirement is not finished until those layers exist.
- `src/App.jsx` still holds its own `CHX`, `CDK` and `PC`; nothing reads the tokens module yet.
- The white ink on the Hopeful token (4.72) is the tightest pair in the contract. A change to that fill needs care.
- `06-02-PLAN.md` is still untracked, like the other Phase 6 plan files; this executor did not commit it.

## Self-Check: PASSED

- FOUND: src/ui/tokens.js, src/ui/contrast.js, src/ui/contrast.test.js, src/ui/tokens.test.js
- FOUND: 79b2ee8, 58febe1, 6a6983c, 0d56d0d (all ancestors of HEAD)
- `gsd_run check evaluation-scope --plan 06-02 --commits-only`: status resolved, 4 commits on this branch
- TDD gate: `test(06-02)` commit 58febe1 precedes `feat(06-02)` commit 6a6983c

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
