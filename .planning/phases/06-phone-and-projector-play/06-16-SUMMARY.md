---
phase: 06-phone-and-projector-play
plan: 16
subsystem: ui
tags: [contrast, wcag, lay-04, e2e, vitest, svg, react]

# Dependency graph
requires:
  - phase: 06-02
    provides: tokens.js palette, CONTRAST_PAIRS, contrast.js math, TEXT_COLORS, RETIRED_TEXT_COLORS, ORNAMENTS
  - phase: 06-13
    provides: Large text switch on setup and in the Settings sheet, data-large-text
  - phase: 06-15
    provides: the wakelock e2e group pattern and openPage({ init })
provides:
  - "e2e group contrast: in-browser walker over 42 screens (phone and 1920x1080, Large text off and on), 962 text elements, all at 4.5:1 or more"
  - "renderMatrix(): 54 renderToString entries, 10 states x their layouts x Large text"
  - "src/ui/colors.test.jsx: rendered allowlist for colors, sizes, weights, opacity, board labels and token inks"
  - "src/ui/styleScan.test.js: five source rules over the non-test .jsx files, each proven on a made-up string"
  - "Board labels in token fills over a 2.5-unit HALO halo; GLORIFICATION at full opacity; token numbers in pilgrim ink"
  - "CONTRAST_PAIRS rows for the trapped line and the trap dot on the deck back"
affects: [06-17, 06-18, 06-22, 06-25, 06-26, 06-28, 06-29]

# Actuals (#2632)
actuals:
  tokens: 15000
  tasks: 2
  commits: 3
plan_head_before: 1a03a576cea3da6b33cc87175209a3140bed8124
plan_head_after: 4520d47e207c9aded8d536f593e960cebcbf0f9e

tech-stack:
  added: []
  patterns:
    - "In-page contrast walker: direct text nodes, composited ancestor backgrounds, gradient stops as candidate backdrops, ancestor opacity folded into the ink"
    - "Render matrix in src/test-utils: states built by stepping the real reducer from fixed seeds, rendered per layout and Large setting"
    - "Source scan rules exported as small functions from the test file, each proven on a made-up string"

key-files:
  created:
    - e2e/checks/contrast.mjs
    - src/test-utils/renderMatrix.jsx
    - src/ui/colors.test.jsx
    - src/ui/styleScan.test.js
    - src/layout/SVGBoard.test.jsx
  modified:
    - src/layout/SVGBoard.jsx
    - src/ui/tokens.js
    - src/ui/contrast.test.js

key-decisions:
  - "The walker measures every rendered element with direct text, covered or not (text behind an open handoff or sheet is measured against its own backdrop); it skips SVG text, aria-hidden cross and star glyphs, emoji-only text, unseen text and disabled controls"
  - "Trap dot exemption: colors.test.jsx allows a board color only on the single U+25CF glyph and only in the three trap colors (orange, blue, green), each a CONTRAST_PAIRS mark. playScreen.test.jsx keeps its wider any-CHX exemption on purpose: colors.test.jsx renders the same screens in every layout, so a non-trap color on the dot still fails the build"
  - "Added CONTRAST_PAIRS text-on-deck-back (13.26) and dot-{orange,blue,green}-on-deck-back (5.39, 4.91, 5.27, min 3) with PRINTED rows; these four rows are not in the UI-SPEC table"
  - "The source scan adds a fifth rule from UI-SPEC test 2: a literal fill on svg text is flagged unless the text is an ornament glyph"
  - "Halo attributes are written on each label element (not a shared spread object) so a mutation of one label's paintOrder is a one-line diff the tests catch"

patterns-established:
  - "A new text color or backdrop must pass three layers: CONTRAST_PAIRS (math), colors.test.jsx (rendered), node e2e/run.mjs contrast (live page)"
  - "renderMatrix() is the place to add a new screen state for the render-level gates"

requirements-completed: [LAY-04]

coverage:
  - id: D1
    description: "Every word and number on every sign-off screen, on a phone and at 1920x1080, Large text off and on, measures at least 4.5:1 in the running app"
    requirement: LAY-04
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs contrast (42 screens, 962 elements, lowest 4.92, 152 checks)"
        status: pass
      - kind: e2e
        ref: "scratch mutation: system journal line #6a5a4a -> 22 failing checks, E2E FAIL"
        status: pass
    human_judgment: false
  - id: D2
    description: "npm test fails on an off-token text color, off-scale font size, weight other than 400/700, or dimming opacity, over 54 rendered states"
    requirement: LAY-04
    verification:
      - kind: unit
        ref: "src/ui/colors.test.jsx"
        status: pass
    human_judgment: false
  - id: D3
    description: "npm test fails when a .jsx file brings back a retired color, a literal text color or fill, a literal HTML font size or an off weight"
    requirement: LAY-04
    verification:
      - kind: unit
        ref: "src/ui/styleScan.test.js"
        status: pass
    human_judgment: false
  - id: D4
    description: "Board labels in token fills over a 2.5-unit dark halo, GLORIFICATION at full opacity, START in SETBACK, token numbers in pilgrim ink, text/size/weight/place unchanged"
    requirement: LAY-04
    verification:
      - kind: unit
        ref: "src/layout/SVGBoard.test.jsx"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx (board baseline text runs unchanged)"
        status: pass
      - kind: unit
        ref: "halo mutation paintOrder stroke -> normal: mutation caught"
        status: pass
    human_judgment: false

duration: 29min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 16: Contrast on Screen Summary

**LAY-04 now holds at four levels: the pair math of 06-02, a renderToString allowlist over 54 screen states, a source scan of every .jsx file, and an in-browser walker that measured 962 text elements on 42 screens at 4.5:1 or more; board labels moved to token fills over a 2.5-unit dark halo.**

## Performance

- **Duration:** 29 min
- **Started:** 2026-12-06T19:06:32Z
- **Completed:** 2026-12-06T19:35:04Z
- **Tasks:** 2
- **Files modified:** 8 (5 created, 3 modified)

## Accomplishments

- `node e2e/run.mjs contrast`: a walker inside the page measures every element that holds visible text against its composited backdrop and fails under 4.5:1. It walks setup, deck, the deck of a trapped pilgrim, a question card in its first state, a drawn card with Pass to, the handoff (first and later turn, phone), the Journal sheet (phone), the Settings sheet, the end screen, a quiz pick and a quiz reveal with Go deeper open, on `phone` and `projector`, with Large text off and on.
- `renderMatrix()` and `src/ui/colors.test.jsx`: 54 rendered states (setup, deck, deck-trapped, drawn, question, handoff-first, handoff-later, journal-sheet, settings-sheet, end) in phone, wide full and wide compact where each exists, Large text off and on, with every style value held to the tokens module.
- `src/ui/styleScan.test.js`: 13 non-test .jsx files scanned against five rules.
- Board labels: START `#e07a6e`, named and trap labels TEXT, landmark labels TEXT_MUTED, shortcut labels and GLORIFICATION `#daa520` at full opacity, each with `stroke="#0a0608"`, `strokeWidth={2.5}`, `paintOrder="stroke"`, `strokeLinejoin="round"`. Token numbers in `PILGRIMS[id].ink`.
- Open item from 06-07 closed: CONTRAST_PAIRS rows for the trapped line (TEXT) and the trap dot (board color) on the deck back.

## The contrast JSON line (final run, commit 4520d47)

```
{"contrast":{"screens":42,"elements":962,"min":4.5,"failed":0,"lowest":{"screen":"phone large off handoff first turn","elements":13,"lowest":{"ratio":4.92,"text":"Submit to Providence","color":"#9a8a7a","backdrop":"#2a1a2a"},"skipped":{"svg":69,"ornament":0,"emoji":0,"hidden":1,"disabled":0}},"failures":[]}}
{"group":"contrast","ok":true,"checks":152,"failed":[]}
{"group":"smoke","ok":true,"checks":6,"failed":[]}
E2E OK
```

The lowest ratio anywhere is 4.92, the deck sub-line (TEXT_MUTED) on the deck back's lightest stop, which is the `muted-on-deck-back` pair of 06-02. Per-screen element counts range from 10 (phone deck) to 55 (projector quiz reveal with Go deeper open).

## Fixes made

None were needed. The first walker run on the phone play screen, and then on all 42 screens, found no element under 4.5:1, so `playScreen.jsx`, `setupScreen.jsx`, `CardView.jsx` were not touched. The render matrix found no HTML finding either; every RED finding was on the board (fixed in `SVGBoard.jsx` as planned).

## Mutation outputs

1. **Walker (Task 1):** `journalStyle` system lines set to `#6a5a4a` in `src/ui/tokens.js` (backed up to the scratchpad, restored with `cp`, `cmp` confirmed). `node e2e/run.mjs contrast` exited 1 with `E2E FAIL`: 22 failing checks, `"failed":22` in the contrast line. Example: `{"screen":"phone large off Journal sheet","text":"<cross> The pilgrims set out. <cross>","color":"#6a5a4a","backdrop":"#1a0e16","ratio":2.84}`; 2.94 on the phone bar (`#140a10`), 2.84 in the wide journal (`#1a0e16`). Every phone screen showing the opening line in the Journal row and every projector play screen failed.
2. **Halo (Task 2):** the plan's command (first `paintOrder="stroke"` in SVGBoard.jsx, the START label, set to `"normal"`) printed `mutation caught`. Under it 2 tests failed: `SVGBoard.test.jsx > puts every label over a 2.5-unit dark halo ...` (`START: expected [ '#0a0608', '2.5', 'normal', 'round' ] to deeply equal [ '#0a0608', '2.5', 'stroke', 'round' ]`) and `colors.test.jsx > finds no color, size, weight, opacity, board label or token number outside the contract` (48 entries, one per board render). File restored and compared.

## TDD (Task 2)

- **RED** (`8ddb727`): `colors.test.jsx`, `styleScan.test.js` and `SVGBoard.test.jsx` failed 7 tests, all on the planned assertions: labels without a halo, START `#c0392b`, GLORIFICATION at opacity 0.7, token numbers `#fff`, and the source scan finding `#c0392b` and literal text fills in `SVGBoard.jsx`. Classifier: `RED_EVIDENCE_OK` (`target_test_failed`) on a JUnit XML report of the target `board labels (D-17) > puts every label over a 2.5-unit dark halo painted under the fill, with round joins`. Semantic assessment: the target ran and failed on its planned assertion (START label stroke, stroke-width, paint-order and linejoin all undefined) because no halo existed yet; no load, syntax or fixture fault. Vitest's `tap-flat` report was refused as malformed TAP (multi-line quoted YAML values), so the JUnit reporter was used.
- **GREEN** (`4520d47`): SVGBoard label fills, halo and token inks; all three files pass, full `npm test` 40 files, 1439 passed, 1 skipped.
- **REFACTOR:** none.

## Task Commits

1. **Task 1: in-browser contrast walker** - `899bb7d` (test)
2. **Task 2 RED: render matrix, source scan, board label tests** - `8ddb727` (test)
3. **Task 2 GREEN: AA board labels with a dark halo; deck-back contrast pairs** - `4520d47` (feat)

## Files Created/Modified

- `e2e/checks/contrast.mjs` - the contrast e2e group and in-page walker (`CONTRAST_NOTES=1` prints per-screen lows)
- `src/test-utils/renderMatrix.jsx` - `renderMatrix()`, `MATRIX_STATES`, `MATRIX_LAYOUTS`
- `src/ui/colors.test.jsx` - rendered allowlist over the matrix, with the rules proven on made-up HTML
- `src/ui/styleScan.test.js` - five source rules, file count and per-rule proofs
- `src/layout/SVGBoard.test.jsx` - label fills, halo, START, GLORIFICATION, token inks, text/size/weight/place pinned
- `src/layout/SVGBoard.jsx` - token label fills, halo on every label, opacity removed from GLORIFICATION, token ink
- `src/ui/tokens.js` - four new CONTRAST_PAIRS rows (deck back)
- `src/ui/contrast.test.js` - PRINTED rows and the six non-text marks

## Decisions Made

See key-decisions in the frontmatter. In short: the walker measures covered text too; the trap dot exemption is narrowed in the new matrix test and kept in playScreen.test.jsx; four deck-back pairs were added; the scan carries a fifth rule (literal svg text fill) from UI-SPEC test 2.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing coverage] Added CONTRAST_PAIRS rows for the deck back (open item from 06-07, assigned by the orchestrator)**
- **Found during:** Task 2
- **Issue:** the trapped line (TEXT) and the trap dot (board color) on the deck back had no contrast pair.
- **Fix:** `text-on-deck-back` (13.26, min 4.5) and `dot-orange/blue/green-on-deck-back` (5.39, 4.91, 5.27, min 3) in `tokens.js`; PRINTED rows and NON_TEXT_MARKS in `src/ui/contrast.test.js`, which is outside the plan's file list.
- **Files modified:** src/ui/tokens.js, src/ui/contrast.test.js
- **Verification:** `npx vitest run src/ui` green; contrast.test.js pins all 52 pairs.
- **Committed in:** 4520d47

**2. [Rule 3 - Test detail] Board label count threshold**
- **Found during:** Task 2 RED
- **Issue:** my first draft asserted more than 40 board labels; the board draws 30 word labels.
- **Fix:** threshold set to more than 25 in SVGBoard.test.jsx and colors.test.jsx before the RED commit.
- **Committed in:** 8ddb727

**3. [Rule 3 - Tooling] Escapes and line endings**
- The Write tool turned three `\u` escapes in the walker's emoji regex into literal characters; restored as ASCII escapes before the commit. New files were normalized to LF before staging (`git ls-files --eol`: `i/lf w/lf`).

**4. [Additions] Extra screens beyond the plan's list**
- The walker also covers the deck of a trapped pilgrim and both handoffs (first and later turn); the matrix adds a `deck-trapped` state. 42 screens and 54 entries against the 36 and 40 minimums.

---

**Total deviations:** 4 (1 orchestrator-assigned coverage addition, 2 tooling/test details, 1 scope addition within the plan's files)
**Impact on plan:** no screen fix was needed; one test file outside the plan's list (`src/ui/contrast.test.js`) changed for the assigned open item. 8 files changed in total.

## Issues Encountered

- The tdd-red-evidence classifier refused vitest's `tap-flat` output (multi-line quoted YAML). The JUnit reporter with the decoded test name gave `RED_EVIDENCE_OK`.

## Facts for later plans

- **New colors:** a new text color or backdrop needs a CONTRAST_PAIRS row with a PRINTED row in `src/ui/contrast.test.js`, must be in `TEXT_COLORS` to pass `colors.test.jsx`, and is checked live by `node e2e/run.mjs contrast` (06-25 floater, 06-29 release gate).
- **New screen states:** add them to `MATRIX_STATES` in `src/test-utils/renderMatrix.jsx` (each state name maps to the layouts it exists in). `colors.test.jsx` asserts the state list equals `MATRIX_STATES` and at least 40 entries.
- **New board text:** any svg `text` with letters or digits must have a TEXT_COLORS fill; a board label also needs `stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round"`. A token number sits in `<g data-token>` and must use the pilgrim ink. A "+2" floater (06-25) is a board label by these rules unless it is placed in a `g[data-token]`.
- **Source rules:** no `color:` with a quoted hex or rgb literal, no literal fill on svg text (ornament glyphs excepted), no `fontSize:` literal, `fontWeight` only 400, 700 or a condition between them, no retired color anywhere in .jsx. QuestionMarker.jsx is the only exemption, by name.
- **Walker:** skips SVG text, aria-hidden cross/star, emoji-only text, unseen text and disabled controls; folds ancestor opacity into the ink, so a fade-in that leaves text below opacity 1 at rest would fail it. The group runs about 1m50s. `CONTRAST_NOTES=1` prints per-screen element counts and lowest ratios.
- **Trap dot exemption:** `colors.test.jsx` allows a CHX color only on U+25CF and only orange, blue, green. playScreen.test.jsx still exempts any CHX on U+25CF.
- e2e groups still not exported as helpers: `playTo`, `readCard` in card.mjs are module-local (the notes call them reusable; they are not exported).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 06-17 (overflow backstops and the D-23 layout gate). WINDOWS entries 7 and 8 are unchanged by this plan.

## Self-Check: PASSED

- FOUND: e2e/checks/contrast.mjs, src/test-utils/renderMatrix.jsx, src/ui/colors.test.jsx, src/ui/styleScan.test.js, src/layout/SVGBoard.test.jsx
- FOUND commits: 899bb7d, 8ddb727, 4520d47 (ancestors of HEAD)
- Acceptance: contrast line 42 screens, 962 elements, no failure; walker mutation failed the group; `renderMatrix().length` asserted at least 40 with the nine states named; scan file count asserted with every rule proven; board baseline passes with no new harness entry; halo mutation printed "mutation caught".

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
