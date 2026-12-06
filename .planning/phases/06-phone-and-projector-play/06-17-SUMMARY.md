---
phase: 06-phone-and-projector-play
plan: 17
subsystem: ui
tags: [overflow, layout, large-text, e2e, playwright, lay-01, lay-02, lay-03, d-23]

requires:
  - phase: 06-16
    provides: "contrast e2e group, board labels with a dark halo"
  - phase: 06-13
    provides: "Large text switch, the compact action row measurement (WINDOWS entry 8)"
  - phase: 06-10
    provides: "question card shells and the card group's longest-card flow"
provides:
  - "e2e group overflow: parts (a) to (d), 281 checks, prints an {\"overflow\": ...} line with the parts and board viewport heights"
  - "Compact density panel order: chips, turn message, action row (or end block), then the Journal row; panel padding 8u; chip list without vertical padding in the panel"
  - "contrast group: computed-style halo check on every board label on the phone (155 checks)"
  - "card.mjs exports longest(ctx, game, preset, { large })"
  - "D-23 layout gate: all twelve e2e groups pass in one pair of runs on the production build"
affects: [06-18, 06-22, 06-26, 06-27, 06-29]

actuals:
  tokens: 9000
  tasks: 1
  commits: 1
plan_head_before: 83aa234942a4acd0612ce6a5e99dd8096ac4db85
plan_head_after: cd46b084c38245ab9107ad7dfba73bd423ce8339

tech-stack:
  added: []
  patterns:
    - "Stress measurement inside the page: replace a node's text (turn message, drawn card lines), measure, then put the original child nodes back before React touches them"
    - "Part-scoped checks: a wrapped ctx.check counts checks and failures per part so the group can print which parts passed"

key-files:
  created:
    - e2e/checks/overflow.mjs
  modified:
    - e2e/checks/contrast.mjs
    - e2e/checks/card.mjs
    - src/layout/playScreen.jsx
    - src/layout/playScreen.test.jsx

key-decisions:
  - "Compact density puts the Journal row after the action row (the wide panel's order, where the journal also follows the deck and Pass to) and uses 8u panel padding, so the deck and Pass to sit inside a 390px window with Large text and four pilgrims"
  - "The plan's 70-character turn message cannot occur on a phone or in compact density: the longest message the reducer can show is 61 characters. Part (a) measures the real state and the game's longest message (61); the wide parts use the Pass to prefix plus that message (81)"
  - "The tallest drawn card at 320x568 with Large text (board 99px) is recorded, not judged, and opened as WINDOWS entry 9 because fixing it trades the constant action row height against the 120px board floor"

patterns-established:
  - "An overflow backstop reports its measured sizes in its own JSON line, so the layout proof carries numbers, not only ok:true"

requirements-completed: [LAY-01, LAY-02, LAY-03, LAY-04]

coverage:
  - id: D1
    description: "320x568 and 844x390 with Large text, four pilgrims, the longest turn message: no page or root scroll, phone bar controls on screen, compact deck/drawn card/Pass to on screen with the panel unscrolled and the Journal row and message reached by panel scroll alone, board viewport at least 120px"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs overflow#(a)"
        status: pass
    human_judgment: false
  - id: D2
    description: "667x375 phone layout: every control on screen when tapped, a whole turn played, Journal and Settings sheet controls on screen"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs overflow#(b)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Laptop and projector, Large text, four pilgrims with a trapped line: deck and Pass to inside the side panel unscrolled"
    requirement: LAY-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs overflow#(c)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Longest card with Large text: only the body scrolls on 320x568 and 390x844 with the footer on screen and the sheet top at or below 15%; the card stays inside the window on laptop and projector"
    requirement: LAY-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs overflow#(d)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Every board label carries the halo in computed style on the phone (stroke rgb(10, 6, 8), 2.5px, paint-order stroke)"
    requirement: LAY-04
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs contrast#phone board"
        status: pass
    human_judgment: false
  - id: D6
    description: "D-23 layout gate: all twelve e2e groups pass on the production build"
    verification:
      - kind: e2e
        ref: "npm run build && node e2e/run.mjs overflow contrast card phone wide; node e2e/run.mjs shell smoke camera setup handoff large-text wakelock"
        status: pass
    human_judgment: false

duration: 28min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 17: Extreme-Size Overflow Backstops Summary

**A new overflow e2e group drives the smallest and most crowded screens (320x568, 844x390, 667x375, Large text, four pilgrims, the longest message and card). A compact-density reorder keeps the deck and Pass to above the fold. All twelve e2e groups pass on the production build, which is the D-23 layout gate.**

## Performance

- **Duration:** about 28 min
- **Started:** 2026-12-06T19:41:13Z
- **Completed:** 2026-12-06T20:08:53Z
- **Tasks:** 1
- **Files modified:** 5 (1 created, 4 modified)

## Accomplishments

- `e2e/checks/overflow.mjs`, four parts:
  - (a) phoneSmall and phoneWide with Large text, four pilgrims, deck `22253K`, played with the mirror to a trapped pilgrim's deck and then to a still-trapped draw (59 characters). Each state is measured three ways: as shown, with the game's longest message (61 characters), and, after a draw, also with the tallest drawn card.
  - (b) shortWide in the phone layout: a draw, a Pass to and a Continue, each control on screen when tapped. The Journal and Settings sheets also keep their controls on screen.
  - (c) laptop and projector with Large text and four pilgrims, a trapped line in the standings, the real message and an 81-character message.
  - (d) the card group's longest-card flow with Large text on phoneSmall, phone, laptop and projector.
- Compact density fix in `playScreen.jsx`. The panel order is now chips, message, action row (or end block), Journal row. Panel padding is 8u, and the chip list has no vertical padding in the panel. Before: panel content 451px in 390px, and focusing the deck scrolled the panel 45px. After: content 394px, deck and Pass to at 140 to 316px with the panel unscrolled. The card is now 184px wide and its tallest face is 176px, inside the reserved row, so WINDOWS entry 8 is fixed.
- `contrast.mjs`: on the phone, all board labels report stroke `rgb(10, 6, 8)`, stroke-width `2.5px` and paint-order `stroke` in computed style. This adds 3 checks; the group now has 155.
- `card.mjs`: `longest` is exported with a `{ large }` option. The card group's own run is unchanged (81 checks).

## The layout proof (D-23), commit cd46b08 code

Run 1: `npm run build && node e2e/run.mjs overflow contrast card phone wide` (exit 0)

```
{"overflow":{"deck":"22253K","longestMessage":61,"parts":{"a":{"checks":141,"failed":0,"result":"passed"},"b":{"checks":31,"failed":0,"result":"passed"},"c":{"checks":58,"failed":0,"result":"passed"},"d":{"checks":50,"failed":0,"result":"passed"}},"boardViewport":{"phoneSmall deck":{"real":139,"longestMessage":139},"phoneSmall Pass to":{"real":137,"longestMessage":137,"tallestCard":{"view":99,"row":216.2,"card":{"height":216.2,"width":174.4,"flavor":"Common grace — rain on just and unjust."}}},"phoneWide deck":{"real":390,"longestMessage":390},"phoneWide Pass to":{"real":390,"longestMessage":390,"tallestCard":{"view":390,"row":176,"card":{"height":176,"width":184.4,"flavor":"The blood of the covenant."}}},"shortWide":40}}}
{"group":"overflow","ok":true,"checks":281,"failed":[]}
{"contrast":{"screens":42,"elements":962,"min":4.5,"failed":0,...}}
{"group":"contrast","ok":true,"checks":155,"failed":[]}
{"group":"card","ok":true,"checks":81,"failed":[]}
{"group":"phone","ok":true,"checks":424,"failed":[]}
{"group":"wide","ok":true,"checks":103,"failed":[]}
E2E OK
```

Run 2: `node e2e/run.mjs shell smoke camera setup handoff large-text wakelock` (exit 0)

```
{"group":"shell","ok":true,"checks":126,"failed":[]}
{"group":"smoke","ok":true,"checks":6,"failed":[]}
{"group":"camera","ok":true,"checks":102,"failed":[]}
{"group":"setup","ok":true,"checks":61,"failed":[]}
{"group":"handoff","ok":true,"checks":118,"failed":[]}
{"group":"large-text","ok":true,"checks":85,"failed":[]}
{"group":"wakelock","ok":true,"checks":33,"failed":[]}
E2E OK
```

`npm test`: 40 files, 1439 passed, 1 skipped.

## Measured board viewport heights

| Screen | As shown | Longest message | Tallest card |
|---|---|---|---|
| 320x568, Large text, 4 pilgrims, deck | 139px | 139px | n/a |
| 320x568, Large text, 4 pilgrims, Pass to | 137px | 137px | 99px (recorded, WINDOWS 9) |
| 844x390 compact, Large text, 4 pilgrims | 390px (board beside the panel) | 390px | 390px |
| 667x375 phone layout, normal text | 40px | n/a | n/a |

At 320x568 the bar is 343 to 345px tall and the chips take two rows. The 61-character message fits in two lines (72px) at 304px wide. At 667x375 the board viewport is 40px. Part (b) does not set a floor (UI-SPEC: "not tuned for it"), and every control there was on screen.

## Task Commits

1. **Task 1: extreme-size backstops and the full layout run** - `cd46b08` (test)

## Files Created/Modified

- `e2e/checks/overflow.mjs` - the overflow group. `OVERFLOW_NOTES=1` prints every measured state.
- `e2e/checks/contrast.mjs` - `boardHalo`, the computed-style halo check
- `e2e/checks/card.mjs` - `longest` exported with `{ large }`
- `src/layout/playScreen.jsx` - compact panel order and padding, `chips(game, padY)`
- `src/layout/playScreen.test.jsx` - the compact order pin follows the new order

## Decisions Made

See key-decisions. The compact reorder matches the wide panel's rule ("the deck and Pass-to button come before the journal, so they are always above the fold"). It applies at every text size, so compact has one layout. With normal text everything was already on screen in both orders.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Compact density hid the deck and Pass to below the fold with Large text**
- **Found during:** Task 1 (first overflow run)
- **Issue:** 451px of panel content in a 390px window. The deck bottom was at 434px unscrolled, and focus on the deck scrolled the panel 45px.
- **Fix:** the Journal row moved after the action row and end block, panel padding went from 16u to 8u (the same as its gaps), and the chip list in the panel lost its vertical padding. No text was truncated or shrunk.
- **Files modified:** src/layout/playScreen.jsx, src/layout/playScreen.test.jsx (the order pin; outside the plan's file list)
- **Verification:** overflow (a) passes. The phone group's phoneWide part and the large-text compact parts still pass.
- **Committed in:** cd46b08

**2. [Rule 3 - Unreachable precondition] The 70-character turn message**
- **Issue:** over whole two- to four-pilgrim games, the longest message the reducer shows with a deck or drawn card is 61 characters (a still-trapped line naming Christiana, Double Yellow and orange). Only the wide layout's "Pass to {name}. " prefix takes a message past 70.
- **Handling:** part (a) checks that the real Pass-to state's message is at least 58 characters. It then replaces the message with the game's longest message (61, found by the group itself) and measures again. Parts (c) use the prefix plus that message (81 characters, checked at least 70). No limit changed: the 120px floor, the 15% sheet line and the above-the-fold rules are as planned.
- I also measured a 78-character message at 320x568 in the first run. The phone can never show that message; it made the board 101px.

**3. [Rule 3 - Reuse] card.mjs export**
- `longest` was module-local; it is now exported with a `{ large }` option, which is outside the plan's file list. The card group's behavior is unchanged.

**4. [Addition] Tallest drawn card**
- Part (a) also puts each color and double card face into the drawn card. In compact density this is judged, which closes WINDOWS entry 8. On the 320x568 phone it is recorded (see Issues).

**Total deviations:** 4 (1 bug fix in the screen, 1 unreachable precondition handled by measuring the game's maximum, 1 helper export, 1 added measurement)
**Impact on plan:** 5 files changed instead of 3.

## Issues Encountered

- **WINDOWS entry 9 (new, open):** at 320x568 with Large text the phone action row reserves 176px, which is sized for the 216px-wide card on a 390 phone. The drawn card there is 174px wide. The tallest face ("Common grace" flavor) needs 216px, so the row grows on that draw, and with four pilgrims the board drops to 99px. The real game states measured stay at 137 to 139px (row 176 to 178px, so even the real draw grows the row by 2px). Two fixes are possible, and they conflict. Reserving the taller row makes the board too short on every turn. Keeping the row lets the board resize during a draw. This needs a user decision.
- The heredoc and Python edits wrote one backspace byte and CRLF line endings. Both were fixed before the commit: no control bytes, and `git ls-files --eol` shows i/lf w/lf.
- There were no e2e flakes in either run.

## Facts later plans need

- **Compact panel order** (06-26, 06-27): chips, message, action row or end block, then `#journal-row`. Panel padding is 8u. `chips(game, padY)` defaults to 4u (phone strip); compact passes 0.
- **overflow group:** about 4 to 5 minutes. Deck `22253K` (four pilgrims, still-trapped message after 33 taps) is found by `trappedFour()`. `longestMessage()` plays 600 four-pilgrim games and returns the 61-character message. `passThenQuestion()` finds a two-pilgrim deck with a Pass to before the first question. `measurePage` swaps in text and puts the original nodes back. Reuse it for any stress measurement.
- **Wide full density** with Large text and four pilgrims, trapped: Pass to ends at 528.7px of 650 on the laptop and 878.5px of 1080 on the projector, with the panel unscrolled. The panel content is 754 and 1253px, so the panel scrolls only for the journal.
- **contrast group** now has 155 checks, 3 of them the phone board halo.
- **06-27 (Sound button above the sheet):** part (d) runs `longest` with Large text. Add the Sound button visibility to `longest` in card.mjs, and both groups pick it up.
- **06-29:** the twelve group lines above are the layout baseline for the release gate.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

The layout half of phase 6 is proven in emulation (D-23), so 06-18 and the game-feel plans can start. WINDOWS entry 9 is open for a user decision. Entry 7 (slow Draw frame, owner 06-22) is unchanged.

## Self-Check: PASSED

- FOUND: e2e/checks/overflow.mjs
- FOUND commit: cd46b08 (ancestor of HEAD)
- Acceptance: the overflow line reports parts a to d passed with the 320x568 and 844x390 board viewport heights; all twelve group lines have "ok":true; `npm test` passes.

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
