---
phase: 06-phone-and-projector-play
plan: 07
subsystem: ui
status: complete
tags: [layout, side-panel, view-model, pass-to, recap, journal-colors, trace-harness, e2e, lay-02, lay-04, lay-05]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-02: tokens (SIZE, t, u, SURFACE, PILGRIMS, journalStyle, VISUALLY_HIDDEN); 06-03: PLAY.passTo, lastTurn, pilgrims, trapped, compareTrace colorMap and validateColorMap; 06-05: rootProps and the layout store; 06-06: BoardViewport, SVGBoard, BOARD_POINTS, snapKey"
provides:
  - "src/layout/viewModel.js: VIEW_SPACES and viewModel(g) -> { phase, cur, ts, seed, players, card, winner, msg, log, recap, next, question }; pure, no React"
  - "src/layout/playScreen.jsx: playScreen({ game, ui, actions, refs }) as a plain function, with the small components TokenDisc and RecapLine"
  - "src/layout/CardView.jsx: the deck and drawn card moved out of App.jsx, text runs and order unchanged"
  - "App.jsx keeps state, stores, effects and handlers and returns playScreen(...) for play and end"
  - "JOURNAL_COLOR_MAP (exported from src/App.characterization.test.jsx) and the colorMap option switched on"
  - "INTENTIONAL_COPY_CHANGES entries pass-to-button and standings-trapped-line"
  - "e2e/checks/wide.mjs: the wide group at 1920x1080 (8 checks)"
  - "PLAY.next removed; QuestionCard receives layout ('sheet' or 'overlay')"
affects: [06-08, 06-09, 06-10, 06-12, 06-13, 06-16, 06-24, 06-28, LAY-02, LAY-04, LAY-05]

plan_head_before: d3e82741d4190518d3c227374f31efbad9166c83
plan_head_after: 7e99851e29da592e9eba7fd1615ab04683d03ee6
commits: 2

actuals:
  tokens: 12697
  tasks: 2
  commits: 2

estimate_note: "tokens is chars/4 over git diff d3e8274..7e99851 (50788 chars, 12 files, 458 insertions and 139 deletions); a good share is the old play tree and CardView leaving App.jsx. commits counts the two task commits; the docs commit for this SUMMARY comes after."

tech-stack:
  added: []
  patterns:
    - "A screen is a plain function fed by a pure view model: viewModel(g) derives everything shown from the reducer state, playScreen builds the tree App returns, so the hook harness reads every region straight from App's element tree"
    - "Text a screen must not add to the recorded run order (token digits, the recap) lives inside small child components, which the harness never calls"
    - "A journal entry carries the pilgrim id, not a color; journalStyle turns { type, player } into the AA color in one place"
    - "A layout region that must not move the board (the phone panel) has a fixed size, so new content never fires the board's ResizeObserver mid-glide"

key-files:
  created:
    - src/layout/viewModel.js
    - src/layout/playScreen.jsx
    - src/layout/CardView.jsx
    - e2e/checks/wide.mjs
  modified:
    - src/App.jsx
    - src/App.characterization.test.jsx
    - src/App.flow.test.jsx
    - src/content/copy.js
    - src/content/copy.test.js
    - e2e/lib/harness.mjs
    - e2e/seeds.mjs
    - scripts/signoff.mjs

key-decisions:
  - "06-07: the phone stack (until plan 06-09) gives the panel a fixed 55% of the height instead of 'at most 55%'; with a growing panel each new journal line resized the board viewport and cut the camera glide to 0ms (camera e2e caught it)"
  - "06-07: the Phase 4 and Phase 5 sign-off sheets keep the turn button label they were signed against (a local constant in scripts/signoff.mjs), so `signoff --check` stays byte-identical after PLAY.next was retired"
  - "06-07: JOURNAL_COLOR_MAP maps the eight recorded colors one to one: #6a5a4a to TEXT_MUTED, the four pilgrim colors at cc alpha to the four tints, #c0392b to SETBACK, #daa520 to ACCENT (identity), #8a6a4a to STUCK; a test asserts the key set equals the recorded set and validateColorMap returns []"
  - "06-07: the standings li carries aria-current and the React list key; the keyed row div inside it keeps the shape the trace reads (key, #position span, bullet span, trapped line span)"

patterns-established:
  - "playScreen({ game, ui, actions, refs }) is the contract later plans extend (phone layout 06-09, handoff 06-12, settings 06-13)"

requirements-completed: [LAY-02, LAY-05, LAY-04]

coverage:
  - id: D1
    description: "Wide play screen: board viewport left, side panel right (standings, turn message, deck, journal), no root or page scroll, turn message at 32.4px at 1920x1080"
    requirement: LAY-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs wide camera shell (wide group, 8 checks)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The 180 recorded games replay through the new screen with the same structure; text passes only through the named additions and the journal color map"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#replays every recorded game with the same structure"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx#matches the curated traces, text included"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx#renders the same screen text"
        status: pass
    human_judgment: false
  - id: D3
    description: "Journal lines in AA colors, with the map proven one to one over the recorded colors"
    requirement: LAY-04
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx#the journal color map is one to one over every journal color the fixture recorded"
        status: pass
    human_judgment: false
  - id: D4
    description: "'Pass to {name}' names players[(cur + 1) mod count] for 2, 3 and 4 pilgrims and one click makes that pilgrim active; PLAY.next retired"
    requirement: LAY-05
    verification:
      - kind: unit
        ref: "src/App.flow.test.jsx#the Pass-to button names the pilgrim who plays next (LAY-05, D-11)"
        status: pass
      - kind: other
        ref: "node --input-type=module -e (PLAY.next undefined and PLAY.passTo('Hopeful')) prints 'label retired'"
        status: pass
    human_judgment: false
  - id: D5
    description: "Play tree has one ref element and one MESSAGE paragraph; end tree keeps standings rows, journal and one MESSAGE paragraph, with no deck"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/App.flow.test.jsx#the play and end trees keep the shape the recorded games read (LAY-02)"
        status: pass
    human_judgment: false
  - id: D6
    description: "Recap line look and the panel's visual balance at 1080p (D-12 deviation disclosed in the plan: the newest non-system line)"
    verification: []
    human_judgment: true
    rationale: "No test judges how the panel reads; the plan routes this to the D-24 sheet screenshots in plan 06-28, which Claude produces"

duration: 22min
completed: 2026-12-06
---

# Phase 6 Plan 07: Wide Play Screen Summary

**The play and end screens are now a plain `playScreen` function over a pure `viewModel(g)`: at 1920x1080 the board fills the left and a 340u side panel on the slide scale holds the standings, the turn message, the deck with a gold "Pass to {name}" button, the recap line and an AA-colored journal, and the 180 recorded games still replay through it.**

## Performance

- **Duration:** about 22 min
- **Started:** 2026-12-06T15:38:40Z
- **Completed:** 2026-12-06T16:00:24Z
- **Tasks:** 2 (both committed)
- **Files modified:** 12 (4 created, 8 modified)

## Accomplishments

- `src/layout/viewModel.js`: `VIEW_SPACES` moved here and `viewModel(g)` holds every derivation App made (pilgrim names, the location card's name and icon, the winner, `msg` and `log` from `narrate`), with journal entries carrying `player` for the five pilgrim-owned event types, plus `recap` (newest non-system line) and `next` (`players[(cur + 1) % count]`). No React import.
- `src/layout/CardView.jsx`: the deck and drawn card moved out of App.jsx with the same text runs and order; sizes on Body or Label, colors on TEXT, TEXT_MUTED or ACCENT (only TEXT on a drawn face), full width, min-height 96u; a textless trap dot sits beside the escape line.
- `src/layout/playScreen.jsx`: the wide arrangement (root `display: flex`, safe-area padding left and right, visually hidden `h1`, full-bleed `BoardViewport`, then the `aside` panel `min(340u, 40vw)` on SURFACE with a 0.04 hatch, EDGE_LIGHT and a gold left rule). Panel order: standings `ul` named "Pilgrims" (TokenDisc, name, `#position`, trap dot and trapped line; active row SURFACE_HIGH with a gold ring and `aria-current`), the one MESSAGE `p` (`aria-live="polite"`, two lines reserved), the action area (160u: CardView, then the primary Pass-to button with `data-press`), `RecapLine`, then the journal (`ref`, `data-journal`, sticky title, own scroll, pinned to the newest line). On the end screen the end block replaces the action area and recap, and the message stays as a visually hidden live region.
- `src/App.jsx` keeps the seven faked hooks, state, stores, effects and handlers and returns `playScreen({ game: viewModel(g) ... })`.
- Harness: `JOURNAL_COLOR_MAP` with `colorMap` in `opts` and a one-to-one test; drivers press the button whose text starts with `Pass to `; two named additions; new flow tests.
- `e2e/checks/wide.mjs` (projector): no root or page scroll, panel right of the board, panel order standings, message, deck, journal, all inside the panel, message 32.4px.

## Task Commits

1. **Task 1: wide play screen from a pure view model, with AA journal colors** - `fdf2832` (feat)
2. **Task 2: Pass to label, recap line and end block in the side panel** - `7e99851` (feat)

## Harness additions (three, all named)

- `colorMap: JOURNAL_COLOR_MAP` in the characterization `opts`, proven one to one by `validateColorMap` (returns `[]`) and by the key set equalling the colors recorded in `fixture.curated`.
- `pass-to-button` (screen): legacy `/^Next Pilgrim →$/`, current `fromCopy(PLAY.passTo)`.
- `standings-trapped-line` (screen): legacy null, current built from `PLAY.trapped` for orange, blue and green.

INTENTIONAL_COPY_CHANGES gained exactly these two entries; Task 1 added none.

## Verification output

- Fast gate (`npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx src/layout src/ui`): 22 files, 989 passed, 1 skipped. Full suite: 30 files, 1199 passed, 1 skipped.
- Fixture guard: `fixture untouched`.
- `node e2e/run.mjs wide camera shell`:
  ```
  {"group":"wide","ok":true,"checks":8,"failed":[]}
  {"group":"camera","ok":true,"checks":102,"failed":[]}
  {"group":"shell","ok":true,"checks":126,"failed":[]}
  E2E OK
  ```
  The smoke group also passed (6 checks).
- `label retired` from the Task 2 node check; `grep -c "Pass to " src/App.flow.test.jsx` is 3.
- `node scripts/signoff.mjs p5-core --check`: `up to date`.

## Decisions Made

See `key-decisions` in the frontmatter. In short: a fixed 55% phone panel so the board never resizes mid-glide; sign-off sheets keep the old label locally; the color map is one to one and tested; `aria-current` sits on the `li`, the keyed row `div` inside it keeps the trace shape.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The phone stack resized the board on every draw and cut the glide short**
- **Found during:** Task 2 (camera e2e after the recap line arrived)
- **Issue:** with the panel at `maxHeight: 55%`, each new journal line and the recap line grew the panel and shrank the board viewport; its ResizeObserver then re-centered with a 0ms transition, so the phone glide checks failed ("glide 0ms from space 0 to 90").
- **Fix:** the phone panel is a fixed `55%` (`flex: 0 0 55%`), still within the plan's "at most 55%".
- **Files modified:** src/layout/playScreen.jsx
- **Commit:** 7e99851

**2. [Rule 3 - Blocking] Removing PLAY.next broke the e2e pass helper and the sign-off sheet check**
- **Found during:** Task 2
- **Issue:** `e2e/lib/harness.mjs` `passTurn` called `PLAY.next.replace(...)`, and `scripts/signoff.mjs` printed `PLAY.next` into the Phase 4 and 5 sheets, so `src/content/signoff.test.js` reported every sheet out of date.
- **Fix:** `passTurn` matches the prefix `PLAY.passTo('')`; `signoff.mjs` holds the label the sheets were signed with in a local `SIGNED_NEXT_LABEL`, so regenerated sheets stay byte-identical. The comment in `e2e/seeds.mjs` now says Pass-to button.
- **Files modified:** e2e/lib/harness.mjs, scripts/signoff.mjs, e2e/seeds.mjs (three files beyond the plan's nine)
- **Commit:** 7e99851

**Total deviations:** 2 auto-fixed (1 bug, 1 blocking). **Impact:** no behavior change to the game; the plan's file budget grew by three files, all one-line or two-line follow-ons of retiring `PLAY.next`.

## Issues Encountered

- One camera run of twelve after the phone fix failed "phone drag: a 200px touch drag moves the board 200px" (the read caught the stage at 180px with one transition still running); the other eleven runs passed all 102 checks. It looks like a read-timing flake in the drag check (06-06 notes reads can be one frame stale); not changed here. Before the phone fix, one projector run also showed a 116ms glide frame gap; the twelve runs after it did not.
- Contrast data: the deck's trapped line is TEXT on the deck back and its trap dot is a CHX color on the deck back. TEXT on `#2a1a2a` is far above 4.5, but `CONTRAST_PAIRS` has no row for either pair yet. Left for the render and color scan work (plan 06-16), since adding a pair also needs its PRINTED row and a tokens change outside this plan.

## Known Stubs

None added. The phone arrangement is the interim stack the plan flags until plan 06-09; `const ui={layout,large:false}` in App.jsx stays the open WINDOWS.md item 4 for plan 06-13.

## Next Phase Readiness

Ready for 06-08 (render-test pins and the 1366x650 laptop in the wide group). `playScreen` is the entry point for 06-09 (phone layout), 06-12 (handoff and the "Pass to {name}." prefix, which will need its own INTENTIONAL_COPY_CHANGES entry) and 06-13 (settings and large text).

## Self-Check: PASSED

- FOUND: src/layout/viewModel.js, src/layout/playScreen.jsx, src/layout/CardView.jsx, e2e/checks/wide.mjs
- FOUND: fdf2832, 7e99851 (both ancestors of HEAD)
