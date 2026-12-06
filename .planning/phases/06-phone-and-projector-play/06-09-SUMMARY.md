---
phase: 06-phone-and-projector-play
plan: 09
subsystem: ui
status: complete
tags: [layout, phone, bottom-bar, chips, journal-sheet, dialog, compact-density, safe-area, e2e, lay-01]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-05: rootProps and the layout store; 06-06: BoardViewport (ResizeObserver snap); 06-07: playScreen, viewModel, CardView, PLAY.passTo; 06-08: the wide render pins and the wide e2e group"
provides:
  - "src/layout/playScreen.jsx: phoneScreen (chip strip, board viewport, bottom bar) and compactScreen (board left, panel right) beside the unchanged wide full-density tree"
  - "src/layout/Sheet.jsx: default export Sheet({ name, title, variant, openerId, onClose, closeLabel, children, extra })"
  - "src/ui/dialog.js: openDialog(dialog, ...targets)"
  - "App: sheet state (null | 'journal'), ui.sheet, actions.onOpenSheet(name) and actions.onCloseSheet(); a wide full-density window closes a Journal sheet"
  - "Element id journal-row; attributes data-strip, data-bar, data-action-row, data-sheet, data-variant, data-frame, data-scrim, data-sheet-body, data-journal-lines"
  - "e2e/checks/phone.mjs: the phone group (424 checks) on phone, phoneSmall, tablet and phoneWide, the trap and short-game scenarios and the 844 to 750 resize"
affects: [06-10, 06-12, 06-13, 06-16, 06-17, 06-18, 06-22, 06-26, 06-28, LAY-01]

plan_head_before: f349dd7e45b53c6934f3cbf21362da5a06691fd6
plan_head_after: a15d06e26ca1bea088dc68cbc213c0a60ce3baae
commits: 3

actuals:
  tokens: 19592
  tasks: 3
  commits: 3

estimate_note: "tokens is chars/4 over git diff f349dd7..a15d06e (78366 chars, 7 files, 1116 insertions and 51 deletions). commits counts the three task commits; the docs commit for this SUMMARY comes after."

tech-stack:
  added: []
  patterns:
    - "A layout branch is a plain function (phoneScreen, compactScreen) beside the wide tree; shared parts (board, standings, end block, message style, question card) are plain functions returning the same elements, so the wide full-density tree the harness reads is unchanged"
    - "Rows of the phone bar reserve their tallest normal height (Journal row two Label lines, message two Body lines, action row the tallest card), so the board viewport keeps one size through a turn and a camera glide is never cut short by a resize"
    - "A dismissable native dialog: no cancel handler (Escape closes), a scrim-target click closes, the close event calls onClose once and returns focus to the opener by id on the next tick"
    - "A child that scrolls a region inside a dialog uses a passive effect while the dialog opens in a layout effect, so the region is laid out when it scrolls"

key-files:
  created:
    - src/ui/dialog.js
    - src/layout/Sheet.jsx
    - src/layout/Sheet.test.jsx
    - e2e/checks/phone.mjs
  modified:
    - src/layout/playScreen.jsx
    - src/layout/playScreen.test.jsx
    - src/App.jsx

key-decisions:
  - "06-09: the phone action row is reserved at max(96u, 68u + 78t + 4px), the height of a drawn color card whose flavor line wraps, with line height 1.3 set on the row; the Journal row reserves two Label lines. Without the reservation the bar changed height on Draw and Pass and the camera group failed (resize: the draw before it was a glide; phone glide; snap-back in place)"
  - "06-09: compact density uses the phone action row (drawn card and the Pass-to button side by side) in its panel, so a whole turn fits 844x390 with the panel unscrolled (Pass-to bottom at 337px of 390)"
  - "06-09: the Journal row's text is 'Journal', a space, then the newest line, so its accessible name reads as two words"
  - "06-09: the end screen's bar scroll (60dvh, overflow auto) applies only on the end screen; during play the bar has no max height"

patterns-established:
  - "Sheet is the dialog surface for 06-13 (Settings) and takes the Sound button through extra (06-26)"
  - "phone.mjs helpers read, checkFill, checkMirror, playTurns, journalSheet and ended are the base for 06-12 (handoff), 06-13 (large text) and 06-17 (shortWide)"

requirements-completed: [LAY-01]

coverage:
  - id: D1
    description: "Phone layout: chip strip with the top safe area, board viewport, fixed bottom bar with the bottom safe area; a whole turn with no page or root scroll and every control on screen when tapped"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs phone (phone: after Start, 8 mirrored turns, insets 47 and 34)"
        status: pass
      - kind: unit
        ref: "src/layout/playScreen.test.jsx#the phone play screen"
        status: pass
    human_judgment: false
  - id: D2
    description: "Bar and board viewport keep one height through a turn, so camera glides on the phone are not cut short"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs phone (board viewport and bar kept one height) and camera (phone glide, resize, snap-back)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Journal row and Journal sheet: newest line in the bar; sheet with standings, journal scrolled to newest, closed by button, Escape and scrim tap with focus back on the Journal row"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs phone (phone Journal sheet, phone trap, phoneWide Journal sheet)"
        status: pass
      - kind: unit
        ref: "src/layout/Sheet.test.jsx"
        status: pass
    human_judgment: false
  - id: D4
    description: "End block in the bar under the Journal row; bar at most 60% of the window, scrolling inside; Play Again returns to setup"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs phone (phone end, phoneSmall end)"
        status: pass
      - kind: unit
        ref: "src/layout/playScreen.test.jsx#the phone end screen"
        status: pass
    human_judgment: false
  - id: D5
    description: "Compact density at 844x390: chips, Journal row, message and action row in the panel, no recap, centered Journal sheet"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs phone (phoneWide)"
        status: pass
      - kind: unit
        ref: "src/layout/playScreen.test.jsx#compact density"
        status: pass
    human_judgment: false
  - id: D6
    description: "Small and large phone sizes (320x568 with four pilgrims, 768x1024 with unit 1.46) and the 844 to 750 resize"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs phone (phoneSmall, tablet, phone resize)"
        status: pass
    human_judgment: false
  - id: D7
    description: "How the phone bar and the Journal sheet look"
    verification: []
    human_judgment: true
    rationale: "No test judges the look; Claude viewed screenshots at 390x844 and 320x568 during this plan, and plan 06-28 produces the D-24 sheet screenshots"

duration: 22min
completed: 2026-12-06
---

# Phase 6 Plan 09: Phone Play Layout Summary

**On a phone the play screen is now a strip of pilgrim chips, the board viewport and a fixed bottom bar (Journal row, turn message, deck or drawn card beside a "Pass to" button), with the journal and standings one tap away in a native-dialog Journal sheet; a phone on its side gets a compact panel, and the game ends in the bar.**

## Performance

- **Duration:** about 22 min
- **Started:** 2026-12-06T16:25:58Z
- **Completed:** 2026-12-06T16:47:46Z
- **Tasks:** 3 (all committed)
- **Files:** 7 (4 created, 3 modified)

## Accomplishments

- `src/layout/playScreen.jsx`: `playScreen` sends `phone` to `phoneScreen` and `wide-compact` to `compactScreen`; the wide full-density tree is the same element tree as before (standings, end block, board and question card are now plain functions that return the same elements).
  - Phone: the root is a flex column. The strip (`data-strip`) is SURFACE_LOW, min-height 48u content box, with `env(safe-area-inset-top)` above it and a DIVIDER rule below. It holds a `ul` named "Pilgrims" of chips that wrap. Each chip is an `li` with `aria-label` from `PLAY.chipName` and `aria-current` when active (gold ring plus ELEV_1). Inside is the keyed row `div`: TokenDisc, `#position` (Label 700) and the trap dot. The board viewport is `flex: 1 1 auto; min-height: 0`. The bar (`data-bar`) has a gold top rule, an upward shadow, 8u padding with `max(8u, env(safe-area-inset-bottom))` at the bottom, and three rows 8u apart: the Journal row, the message `p`, and the action row (`data-action-row`). The action row shows the deck alone, or the drawn card (flex 1) with the Pass-to button (flex 0 0 40%, min 112u), or the drawn card alone under a question.
  - End: the end block replaces the message and action rows (the message stays as a visually hidden live region). The bar gets `max-height: 60dvh; overflow-y: auto`.
  - Compact: the board viewport is on the left. The panel (`aside`, as wide, gap 8u) holds the chip strip (min 44u), the Journal row, the message and the phone action row, or the end block. There is no recap and no journal panel, and the Journal sheet is centered.
- `src/layout/Sheet.jsx` and `src/ui/dialog.js`: the dialog reset copied from the card, `data-sheet`, `data-variant`, `aria-labelledby` its h2, a scrim child and a frame (`data-frame`, hatch 0.04, ELEV_2, gold 2px edge). The frame holds the title (Label 700, uppercase, ACCENT), a scrolling body and a pinned SURFACE_LOW footer with the full-width secondary close button. Bottom: 100% wide, max 85dvh, top corners 12u. Center: `min(480u, 100vw - 64u)`. No `outline` anywhere.
- Journal sheet body: the "Pilgrims" label, the same standings rows as the wide panel, a DIVIDER, then `JournalLines`, a small component with its own ref (`data-journal-lines`) that scrolls to the newest line.
- `src/App.jsx`: `const[sheet,setSheet]=useState(null)`, passed as `ui.sheet`; `onOpenSheet: setSheet`, `onCloseSheet: () => setSheet(null)`. An effect clears a `journal` sheet when the layout becomes `wide-full`.

## Task Commits

1. **Task 1: phone layout (tracer)**: `3ccffb8` feat(06-09): phone play layout with chip strip and fixed bottom bar
2. **Task 2: Journal row and sheet**: `867ebad` feat(06-09): Journal row and Journal sheet
3. **Task 3: end block, compact density, sizes**: `a15d06e` feat(06-09): end block in the bar and compact density

Tracer gate: auto mode off, human_verify_mode end-of-phase, automated-only verify. The tracer verify was re-run (phone, camera and wide groups E2E OK) before expanding.

## Verification output

- `npm test`: 33 files, 1246 passed, 1 skipped.
- `npx vitest run src/layout src/ui src/App.characterization.test.jsx src/App.flow.test.jsx src/content`: 17 files, 713 passed, 1 skipped. The 06-07 flow test that counts one `ref` in the wide play tree still passes. `INTENTIONAL_COPY_CHANGES` is unchanged.
- `npm run build && node e2e/run.mjs phone wide camera shell`:
  ```
  {"group":"phone","ok":true,"checks":424,"failed":[]}
  {"group":"wide","ok":true,"checks":103,"failed":[]}
  {"group":"camera","ok":true,"checks":102,"failed":[]}
  {"group":"shell","ok":true,"checks":126,"failed":[]}
  E2E OK
  ```
- Measured with the group's notes (`PHONE_NOTES=1 node e2e/run.mjs phone`):

  | Preset | Board viewport | Bar | Strip |
  |--------|----------------|-----|-------|
  | phone 390x844, insets 47/34 | 435.8px | 312.2px | 96px (47 inset + 48 + 1) |
  | phoneSmall 320x568, 4 pilgrims | 232.8px | 286.2px | 49px (one row) |
  | tablet 768x1024 (u 1.46), 4 pilgrims | 537.5px | 415.3px | 71.2px |
  | phoneWide 844x390 (compact) | 506.4 by 390px | n/a (panel) | Pass-to bottom at 337.2px |
  | phone end | n/a | 368.8 of 844px, no inner scroll | |
  | phoneSmall end | n/a | 340.8 of 568px (60%), scrolls inside | |
  | phone resized 844 to 750 | shrank by exactly 94px, token re-centered | bottom edge at 750 | |

- Mutation run: with the action row set back to a plain `min-height: 96u`, the phone group failed both "kept one height" checks (board heights 547, 511.2, 542, 493). The camera group failed "resize: the draw before it was a glide", the phone glide and the snap-back in place. The file was restored byte for byte.
- Screenshots viewed (not committed): at 390x844 and 320x568 the deck, a plain landing with "Double Green" beside "Pass to Faithful", and the open Journal sheet.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The bar changed height through a turn and cut camera glides short**
- **Found during:** Task 1
- **Issue:** The deck is about 100px tall and a drawn color card whose flavor line wraps is about 150px. A Journal line could also grow from one line to two. So the bar changed height on Draw and on Pass. Each change resized the board viewport, and the BoardViewport ResizeObserver snapped the camera with a 0ms transition. This was the 06-07 failure mode again.
- **Fix:** The action row reserves `max(96u, 68u + 78t + 4px)` with line height 1.3 set on the row (CardView text inherits it). The Journal row reserves two Label lines (`max(44u, 8u + 2px + 39.2t)`). Both are "at least" values, so they stay inside the plan's minimums. New e2e checks confirm that the board viewport and the bar keep one height through every turn.
- **Files modified:** src/layout/playScreen.jsx, e2e/checks/phone.mjs
- **Commit:** 3ccffb8, 867ebad

**2. [Scope note] Task 2 also staged e2e/checks/phone.mjs**
- Task 2's acceptance criteria are e2e phone checks (sheet contents, focus, the three ways out), so the group file went into that commit with the five files the action named.

**3. [Design choice inside the plan's words] Compact density uses the phone action row**
- The plan names "the action area" for the compact panel. Using the wide arrangement (card, then a 56u button below) put the panel about 8px over 390. The phone row puts card and button side by side, so the Pass-to button ends at 337px with the panel unscrolled. The panel keeps `overflowY: auto` as the backstop.

**4. Executor model (D-22).** The plan names `claude-fable-5-2`; this run is on Opus, which the user's 2026-12-06 amendment of D-22 allows (orchestrator notes). Not a deviation in effect.

**Total deviations:** 1 auto-fixed bug (Rule 1), 1 scope note, 1 design choice, 1 process note. **Impact:** no change to game state, copy or the wide full-density tree.

## Facts later plans need

- **Element hooks:** `#journal-row` (opener id for the Journal sheet), `[data-strip]`, `[data-bar]`, `[data-action-row]`, `dialog[data-sheet="journal"]` with `data-variant` bottom or center, `[data-frame]`, `[data-scrim]`, `[data-sheet-body]`, `[data-journal-lines]`. The phone tree has two `ul[aria-label="Pilgrims"]` while the Journal sheet is open (the chips come first).
- **Reserved heights:** if 06-13 (Large text) or 06-16 changes CardView's text or line heights, update `ACTION_ROW_H` in playScreen.jsx (68u of frame, swatch and gaps, plus 78t of text at line height 1.3, plus 4px of border). The phone group's "kept one height" checks and the camera group fail if the reservation falls short. With Large text the row grows by design, and only wrapping should change it mid-turn.
- **Sheet API:** `Sheet({ name, title, variant, openerId, onClose, closeLabel, children, extra })`. It opens in a layout effect and focuses the first `button` in the frame. Children that scroll themselves should use a passive effect. `extra` renders after the scrim inside the dialog (06-26 Sound button). The Settings sheet (06-13) can reuse it with `name="settings"`; App's `sheet` state already allows `'settings'`, but only a `journal` sheet is cleared on `wide-full`.
- **Handoff (06-12):** `dismissHandoff` in the harness is already called after every Pass to and Continue in `playTurns`, so the phone group should keep passing once the handoff exists. The camera centering helpers in phone.mjs read `[data-token][data-active="true"] circle`.
- **Question card (06-10):** the phone render tests strip `<dialog>` before the type-size rule because QuestionCard still uses px sizes. Once 06-10 moves the card onto `t`, that strip can go.
- **phone.mjs reuse:** `otherPhone(ctx, preset)` plays three turns with four pilgrims, so 06-17 can add `shortWide` the same way. `ended(ctx, preset, game)` scrolls only the bar to reach Play Again, and Play Again returns to setup.
- **Debug print:** `PHONE_NOTES=1 node e2e/run.mjs phone` prints the measured heights as one JSON line before the group line.

## Known Stubs

None added. The `extra` prop has no caller yet; 06-26 supplies the Sound button.

## Issues Encountered

- None blocking. A first screenshot script (later deleted) used a deck code whose first draw opened a question card, so it could not reach the Journal row. Rerun with the four-pilgrim deck `222229`.

## Self-Check: PASSED

- FOUND: src/ui/dialog.js, src/layout/Sheet.jsx, src/layout/Sheet.test.jsx, e2e/checks/phone.mjs
- FOUND: 3ccffb8, 867ebad, a15d06e (ancestors of HEAD)
- `git rev-list --count f349dd7..a15d06e` = 3
