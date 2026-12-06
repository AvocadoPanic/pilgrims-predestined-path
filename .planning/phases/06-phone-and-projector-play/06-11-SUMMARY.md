---
phase: 06-phone-and-projector-play
plan: 11
subsystem: ui
tags: [react, layout, setup-screen, type-scale, contrast, e2e, playwright]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-05 setupScreen function and rootProps; 06-02 tokens (SIZE, FONT_SIZES, TEXT_COLORS, RETIRED_TEXT_COLORS); 06-08/06-09 play bar frame"
provides:
  - "Setup screen on the four sizes and the AA palette in two arrangements (phone column with Start in a bottom bar; wide two columns)"
  - "switchRow and countButtons, plain element builders in src/layout/controls.jsx"
  - "src/layout/setupScreen.test.jsx render pins over 24 variants"
  - "e2e setup group (phone, phoneSmall, laptop, projector), 61 checks"
affects: [06-13 large text switch, 06-20 sound switch and floating setup Sound button, 06-29 two-deploy check]

actuals:
  tokens: 9500
  tasks: 2
  commits: 2
plan_head_before: 2d3df86f7500f983aa52d59f3c573d148836ad30
plan_head_after: 1441475dd309c2f4cb20301bf56d9c01eca86809

tech-stack:
  added: []
  patterns:
    - "Shared controls are plain functions returning element arrays, so the hook harness sees their props and text runs"
    - "Setup blocks marked with data-setup-block for e2e reads; scroll regions marked data-setup-scroll / data-setup-reading"

key-files:
  created:
    - src/layout/controls.jsx
    - src/layout/setupScreen.test.jsx
    - e2e/checks/setup.mjs
  modified:
    - src/layout/setupScreen.jsx
    - src/App.characterization.test.jsx

key-decisions:
  - "Epigraph, How to Play and TULIP are SURFACE blocks like the controls block: MESSAGE (the epigraph color) has contrast pairs on SURFACE, LOW and HIGH only, and the UI-SPEC color table puts setup blocks on SURFACE"
  - "The Install button follows the UI-SPEC secondary-button rule (transparent, 1px TEXT_MUTED border, TEXT label at Label size, 44u)"
  - "The setup root keeps overflowY auto and justifyContent safe center in both arrangements as a last resort (the App smoke test pins both); the e2e group proves the root and the page do not scroll at 390x844, 320x568, 1366x650 and 1920x1080"
  - "Section labels on setup are h2 (they were h3 under the h1)"

patterns-established:
  - "switchRow({ label, on, onWord, offWord, helper, helperId, disabled, onToggle }) returns [button, helper p]; wrap the pair in one div so a flex gap treats it as one row"
  - "countButtons({ value, disabled, onPick }) returns the 2, 3, 4 buttons with aria-pressed strings"

requirements-completed: [LAY-01, LAY-02, LAY-04]

coverage:
  - id: D1
    description: "Phone setup: one scrolling column (title, controls, epigraph, rules, TULIP, footer) with Start in a bottom bar that touches the bottom edge; Start stays on screen when the column is scrolled to its end; page and root do not scroll"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs setup (phone, phoneSmall)"
        status: pass
      - kind: unit
        ref: "src/layout/setupScreen.test.jsx#holds Start in the phone bar and at the bottom of the wide controls block"
        status: pass
    human_judgment: false
  - id: D2
    description: "Wide setup: two columns, at most 1120u, 48u apart; the reading column scrolls on its own, the right column (controls with Start, then footer) does not"
    requirement: LAY-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs setup (laptop, projector)"
        status: pass
      - kind: unit
        ref: "src/layout/setupScreen.test.jsx#lets only the reading column scroll on a wide screen, and only the column on a phone"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every setup word on the four sizes, weights 400/700, TEXT_COLORS only, no retired color; body 18px on a phone, 19.5px on a laptop, 32.4px at 1080p; no text under 14px; every button at least 44px"
    requirement: LAY-04
    verification:
      - kind: unit
        ref: "src/layout/setupScreen.test.jsx#uses only the four type sizes and the two weights"
        status: pass
      - kind: unit
        ref: "src/layout/setupScreen.test.jsx#colors text only from TEXT_COLORS, and no retired color appears anywhere"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs setup (body size, 14px and 44px checks at four presets)"
        status: pass
    human_judgment: false
  - id: D4
    description: "No setup wording change; the four recorded setup baselines pass with one reviewed harness change (setup-tulip-rows current side); the Quiz mode switch, quiz-help, the start flow (disabled controls and the loading line while applying) keep working"
    verification:
      - kind: unit
        ref: "npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx"
        status: pass
      - kind: unit
        ref: "src/layout/setupScreen.test.jsx#disables Start, the count buttons and the switch while an update is applied, and says it is loading"
        status: pass
    human_judgment: false
  - id: D5
    description: "Block order on phones (controls before reading text) and the two-column wide arrangement look right to the user"
    verification: []
    human_judgment: true
    rationale: "UI-SPEC defaults the user reviews at the D-24 sign-off (Flagged Assumptions in the plan); geometry is measured, taste is not"

duration: 15min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 11: Setup Screen on the Scale Summary

**Setup screen rebuilt on the four type sizes and the AA palette: on a phone a single scrolling column with the controls first and Start pinned in a bottom bar; on a wide screen two columns with a self-scrolling reading column and a fixed controls column; switchRow and countButtons shared in src/layout/controls.jsx.**

## Performance

- **Duration:** about 15 min
- **Started:** 2026-12-06T17:15:05Z
- **Completed:** 2026-12-06T17:30:00Z
- **Tasks:** 2 (Task 1 tracer, Task 2 auto)
- **Files modified:** 5

## Accomplishments

- `src/layout/controls.jsx`: `switchRow` (row-wide `role="switch"` button, 44u by 24u track, 16u knob with `data-knob` sliding in `MOTION.knob` ms, Body label, Label state word `aria-hidden`, Label helper `p`) and `countButtons` (44u discs, Body 700, `aria-pressed` strings, gold tint and ring when picked). Disabled controls keep 0.6 opacity.
- `src/layout/setupScreen.jsx`: six blocks (title, controls, epigraph, rules, TULIP, footer). Every font size is `SIZE.*`; weights 400/700; colors TEXT, TEXT_MUTED, ACCENT, MESSAGE, CTA_INK. Start: GOLD_FILL, CTA_INK, Body 700 uppercase, 48u, GLOW_GOLD, `data-press`. TULIP rows are three runs (letter in ACCENT 700, " name:" in TEXT 700, " gloss" in TEXT_MUTED).
- Phone: `[data-setup-scroll]` column (padding 16u plus the top safe area, inner max-width 560u, blocks 16u apart) and `[data-setup-bar]` (the play bar frame: SURFACE_LOW, gold top rule, shadow, bottom safe area) holding the update line and a full-width Start.
- Wide: page padding 32u (plus left/right safe areas), `[data-setup-columns]` max 1120u with a 48u gap; `[data-setup-reading]` (flex 1.3, own `overflowY: auto`) and `[data-setup-side]` (flex 1, no overflow) holding the controls block with Start at its bottom and then the footer.
- Render tests (11 tests, 24 variants) and the `setup` e2e group (61 checks).

## Task Commits

1. **Task 1: setup screen on the scale with Start pinned on phones (tracer)** - `1971dfb` (feat)
2. **Task 2: pin the setup screen in both arrangements** - `1441475` (test)

Tracer gate: interactive run, `human_verify_mode` end-of-phase, automated-only verify; the three Task 1 verify commands were re-run green before Task 2.

## Verification results

- `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx`: 16 files, 884 passed, 1 skipped (the skip is pre-existing).
- `npx vitest run src/layout src/ui src/App.characterization.test.jsx src/App.smoke.test.jsx`: 12 files, 200 passed, 1 skipped.
- `npm test`: 34 files, 1275 passed, 1 skipped.
- Fixture guard: `fixture untouched`.
- `npm run build && node e2e/run.mjs setup shell smoke`:
  ```
  {"group":"setup","ok":true,"checks":61,"failed":[]}
  {"group":"shell","ok":true,"checks":126,"failed":[]}
  {"group":"smoke","ok":true,"checks":6,"failed":[]}
  E2E OK
  ```
- Extra regression run: `node e2e/run.mjs phone wide`: phone 424 checks ok, wide 103 checks ok.
- Mutation check: the render tests run against the previous setupScreen.jsx (temporary copy, deleted afterwards) failed 8 of 11; the 3 that passed pin behavior the old screen already had (quiz switch, disabled while applying, install/replay/build lines).

Measured with `SETUP_NOTES=1 node e2e/run.mjs setup`:

| Preset | Body | Smallest text | Lowest button | Start | Scroll |
|--------|------|---------------|---------------|-------|--------|
| phone 390x844 | 18px | 14px (tagline) | 44px | 374x48 at top 762, bar 753..844 (91px) | column 1929 in 753 |
| phoneSmall 320x568 | 18px | 14px | 44px | 304x48 at top 512, bar 503..568 (65px) | column 2257 in 503 |
| laptop 1366x650 | 19.5px | 15.2px | 47.7px | 451x52 at top 260 | reading 1173 in 581; side 581 in 581 |
| projector 1920x1080 | 32.4px | 25.2px | 79.2px | 659x86 at top 466 | reading 2042 in 965; side 965 in 965 |

## Changed harness entry

`src/App.characterization.test.jsx`, `INTENTIONAL_COPY_CHANGES` entry `setup-tulip-rows`, current side only:

```js
// LAY-04: each row is three runs (letter, name, gloss), so the current side drops the name run and the gloss run.
current: new RegExp('^(' + SETUP.tulip.flatMap((r) => [escapeRe(' ' + r.name + ':'), escapeRe(' ' + r.gloss)]).join('|') + ')$'),
```

The legacy side is unchanged. The other three setup baselines (setupUpdate, setupInstall, setupIos) pass with no change.

## Files Created/Modified

- `src/layout/controls.jsx` - switchRow and countButtons
- `src/layout/setupScreen.jsx` - the setup screen in phone and wide arrangements
- `src/layout/setupScreen.test.jsx` - render pins
- `src/App.characterization.test.jsx` - setup-tulip-rows current side
- `e2e/checks/setup.mjs` - the setup e2e group

## Decisions Made

- Epigraph, How to Play and TULIP sit on SURFACE blocks (padding 24u, radius 12u, 1px DIVIDER, EDGE_LIGHT), the same frame as the controls block. MESSAGE has no contrast pair on BG, and the UI-SPEC color table lists setup blocks under SURFACE.
- Install is a secondary button with a TEXT label at Label size, 44u high (UI-SPEC accent section names Install as secondary).
- The root keeps `overflowY: auto` and `justifyContent: "safe center"` (pinned by src/App.smoke.test.jsx:47-48); the arrangements are sized so it never scrolls at the measured presets.
- Setup section labels are `h2`.

## Deviations from Plan

None - plan executed exactly as written. The executor ran on Opus per the user's 2026-12-06 amendment to D-22 (not a deviation).

## Issues Encountered

- A first draft of a setupScreen.jsx comment named the "How to Play" section by its copy text, which `src/content/copy.test.js` (owned copy phrases) rejects for view files. The comment now says "rules". Caught by the fast gate before the Task 1 commit.

## Facts for later plans

- **06-13 (Large text) and 06-20 (Sound):** add switch rows inside the controls block (`[data-setup-block="controls"]`) after the Quiz mode row, each as `<div>{switchRow({...})}</div>`; the block's flex gap is 16u. Quiz mode must stay the first `role="switch"`. Do not put the words of the owned copy phrases (e.g. "Large text") in comments under src/layout.
- In the wide arrangement Start is the last child of the controls block (`{wide&&start}`); on the phone it is in `[data-setup-bar]` after the update line. A new control row goes before Start in both.
- e2e hooks: `[data-setup-scroll]` (phone column), `[data-setup-bar]`, `[data-setup-columns]`, `[data-setup-reading]`, `[data-setup-side]`, `[data-setup-block="title|controls|epigraph|how|tulip|footer"]`, `[data-setup-start]`, `[data-setup-update]`.
- e2e/checks/setup.mjs exports nothing; its `read(page)` and `typeAndTargets` are module-level helpers that 06-13 can extend with a Large text pass. `SETUP_NOTES=1` prints measured sizes.
- The floating setup Sound button (UI-SPEC phone setup) is not built here; 06-20 owns it.
- The count buttons are fixed 44u discs; with Large text the number becomes 24t inside the same disc.
- Wide compact density (844x390) uses the same two-column arrangement. Its right column is about 315px of content in 326px of room at normal text (estimated from units, not measured); with Large text it will overflow and the root becomes the last-resort scroller. 06-13 should measure it.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 06-12 and for 06-13 (Large text joins the controls block).

## Self-Check: PASSED

- FOUND: src/layout/controls.jsx, src/layout/setupScreen.jsx, src/layout/setupScreen.test.jsx, e2e/checks/setup.mjs
- FOUND: 1971dfb, 1441475 (ancestors of HEAD; evaluation-scope resolves both for 06-11)

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
