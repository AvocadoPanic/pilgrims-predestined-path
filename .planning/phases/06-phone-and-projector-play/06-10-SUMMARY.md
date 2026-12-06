---
phase: 06-phone-and-projector-play
plan: 10
subsystem: ui
status: complete
tags: [question-card, bottom-sheet, overlay, scale-units, tokens, e2e, longest-card, lay-01, lay-02]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-02: src/ui/tokens.js (SIZE, u, colors, ELEV_2); 06-07: playScreen passes layout sheet or overlay to QuestionCard; 06-01: the e2e harness and seeds"
provides:
  - "src/QuestionCard.jsx: QuestionCard({ question, onContinue, onNext, onAnswer, layout = 'overlay', extra = null }) and QuestionView({ ..., layout = 'overlay' }); dialog attribute data-shell sheet or overlay"
  - "Card sizes on the scale: type SIZE.label/body/heading/display (14t, 18t, 24t, 32t), every padding, gap, min height, radius and letter-spacing in u; borders 1px and 2px"
  - "Overlay frame min(640u, 100vw - 64u) by at most 100dvh - 32u; sheet frame 100% wide by at most min(85dvh, 100dvh - top inset - 108u), top corners 12u, footer bottom padding max(16u, bottom inset)"
  - "Attribute hooks for 06-24: data-press on Continue, data-correct=\"true\" on the right option's li in the quiz reveal"
  - "e2e/checks/card.mjs: the card group (81 checks); CARD_NOTES=1 prints measured frames"
  - "e2e/seeds.mjs: cardChars, longestCards and the longestCard scenario (2223W9, fixed.rome at space 118, 5445 characters)"
affects: [06-17, 06-22, 06-24, 06-26, 06-27, 06-28, LAY-01, LAY-02]

plan_head_before: 46f28be954f33466ba0a7e6d0fce0cd3ebfa8bb2
plan_head_after: b63867a4edc4ed5c8086430c2e4fbb20b3e8b5be
commits: 3

actuals:
  tokens: 14912
  tasks: 3
  commits: 3

estimate_note: "tokens is chars/4 over git diff 46f28be..b63867a (59648 chars, 5 files, 578 insertions and 75 deletions). commits counts the three task commits; the docs commit for this SUMMARY comes after."

tech-stack:
  added: []
  patterns:
    - "One card, two shells: the shell is a layout prop that picks a scrim style and a frame style; the content and states are shared"
    - "A size that must follow the room is written through u() or SIZE from src/ui/tokens.js; only 1px and 2px borders stay in pixels"

key-files:
  created:
    - e2e/checks/card.mjs
  modified:
    - src/QuestionCard.jsx
    - src/QuestionCard.test.jsx
    - src/layout/playScreen.test.jsx
    - e2e/seeds.mjs

key-decisions:
  - "06-10: the question card reads FONT, colors, hatch, gold fill, CTA ink and ELEV_2 from src/ui/tokens.js; its own LOOK block keeps only aliases (FOOTER_BG = SURFACE_LOW, MUTED = TEXT_MUTED, DIVIDER = 1px solid + the token color) and the card border"
  - "06-10: the check icon's 16 and the verse rule's 4 are layout units (u(16) as width and height in the svg style, u(4) as the verse rule width), as the plan lists them"
  - "06-10: longestCard ranks cards by question, quip, answer, deeper body, comparison body, quiz option texts and notes; a quote segment counts its quotation and citation label as rendered"
  - "06-10: the phone render tests hold the open card to the type and color rules; only the dialog reset's color:inherit is set aside"

patterns-established:
  - "card.mjs helpers playTo (scenario taps on page and mirror, quiz answers included), readCard and checkSheet are the base for 06-17 (Large text run of the longest card) and 06-27 (Sound button above the sheet)"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "Phone question card is a bottom sheet: bottom edge on the window's bottom, full width, top edge at or below 15% and the top inset plus 108u, Continue in the pinned footer on screen"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs card (phone sheet, phoneSmall and phone longest card)"
        status: pass
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the sheet and overlay shells (D-05, D-09)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The card stays a card only Continue closes: Escape and taps on the dimmed strip do nothing, a drag on the strip does not move the board, one Continue passes the turn"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs card (phone sheet: Escape, strip tap, strip drag, one Continue)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Wide overlay min(640u, 100vw - 64u), centered within 2px, inside the window, wider than 560px at 1366x650 and 1920x1080; heading 24t and body 18t measured"
    requirement: LAY-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs card (laptop, projector and phoneWide overlay)"
        status: pass
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the card is on the scale units"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every card size on the scale: four font sizes in t, text colors from TEXT_COLORS, no px except 1px and 2px borders, over seven states in both shells"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the card is on the scale units"
        status: pass
      - kind: unit
        ref: "src/layout/playScreen.test.jsx#uses only the four type sizes and only text colors from TEXT_COLORS outside the board, the open card included"
        status: pass
    human_judgment: false
  - id: D5
    description: "Longest card (fixed.rome, quiz reveal, Go deeper open): body scrolls alone at 320x568 and 390x844 with the footer on screen; inside the window at 1366x650 and 1920x1080; focus on the result line after the pick; pick-state Tab order A, B, C, Pass"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs card (phoneSmall, phone, laptop, projector longest card)"
        status: pass
    human_judgment: false
  - id: D6
    description: "How the sheet and the overlay look"
    verification: []
    human_judgment: true
    rationale: "No test judges the look; plan 06-28 produces the D-24 screenshots"

duration: 19min
completed: 2026-12-06
---

# Phase 6 Plan 10: Question Card Shells Summary

**On a phone the question card now rises as a full-width bottom sheet with Continue pinned under the thumb and a strip of the dimmed board above it; on a laptop or projector it is a centered card up to 640 layout units wide; and every size inside it is on the scale units from the tokens module.**

## Performance

- **Duration:** about 19 min
- **Started:** 2026-12-06T16:51:47Z
- **Completed:** 2026-12-06T17:10:59Z
- **Tasks:** 3 (all committed)
- **Files:** 5 (1 created, 4 modified)

## Accomplishments

- `src/QuestionCard.jsx`
  - `QuestionCard` takes `layout` (default `'overlay'`) and `extra` (default `null`, rendered after the scrim inside the dialog). The dialog carries `data-shell="sheet"` or `"overlay"`; any layout other than `'sheet'` is the overlay. `QuestionView` takes the same `layout`.
  - Sheet: the scrim is `alignItems: flex-end`, padding 0. The frame is 100% wide with `maxHeight: min(85dvh, calc(100dvh - env(safe-area-inset-top) - 108u))`, 2px borders on the top and sides only, and radius `12u 12u 0 0`. The footer's bottom padding is `max(16u, env(safe-area-inset-bottom))`.
  - Overlay: the frame is `min(640u, calc(100vw - 64u))` wide, at most `calc(100dvh - 32u)` tall, with 12u corners and the shadow `ELEV_2`. The scrim padding is 16u.
  - LOOK block: font, colors, hatch, gold fill, CTA ink and shadow come from `src/ui/tokens.js`. The four sizes are `SIZE.label/body/heading/display`, and every padding, margin, gap, width, height, min height, radius and letter-spacing goes through `u()`. Borders stay 1px and 2px.
  - Hooks for 06-24: `data-press=""` on Continue, and `data-correct="true"` on the right option's `li` in the quiz reveal.
  - Unchanged: states, order, copy, focus (the 05-28 `openCard` focus after `showModal` still has its two call sites), `onCancel`/`onClose`, the `sent` guard, three `outline: 'none'`, one `setTimeout(`, no `<a>`, no engine import, and no motion words.
- `e2e/checks/card.mjs`, the new `card` group (81 checks): the phone sheet (position, Escape, strip tap, strip drag, one Continue passes the turn), the laptop, projector and phoneWide overlay, and the longest card on phoneSmall, phone, laptop and projector.
- `e2e/seeds.mjs`: `cardChars(card)`, `longestCards()` and the scenario `longestCard`. It uses Quiz mode, 2 pilgrims and answers right along the way. It reaches one of the three longest cards in the fewest draws: **deck code `2223W9`, 6 steps, card `fixed.rome` at space 118, 5445 characters**. The next two are `fixed.fairness` (space 85, 4424) and `fixed.perseverance` (space 127, 4170).

## Task Commits

1. **Task 1: bottom sheet on phones (tracer)**: `7147520` feat(06-10): question card as a bottom sheet on phones
2. **Task 2: sizes on the scale, wider overlay**: `7e44678` feat(06-10): card sizes on the scale units and a wider centered overlay
3. **Task 3: longest card at every size**: `b63867a` test(06-10): longest card in both shells at every size

Tracer gate: auto mode off, human_verify_mode end-of-phase, automated-only verify. Before expanding, the tracer verify was run again (vitest green, card group E2E OK).

## Verification output

- `npx vitest run src/QuestionCard.test.jsx src/App.characterization.test.jsx src/App.flow.test.jsx src/content src/layout`: 14 files, 733 passed, 1 skipped.
- `npm test`: 33 files, 1264 passed, 1 skipped.
- `node e2e/seeds.mjs`: exit 0. The `longestCard` code is `2223W9` (6 characters). The five earlier scenarios are unchanged (222224, 222224, 2222NC, 2223Z4, 2223FC).
- `npm run build && node e2e/run.mjs card shell smoke`:
  ```
  {"group":"card","ok":true,"checks":81,"failed":[]}
  {"group":"shell","ok":true,"checks":126,"failed":[]}
  {"group":"smoke","ok":true,"checks":6,"failed":[]}
  E2E OK
  ```
- Regression after Task 2: `node e2e/run.mjs phone wide`: phone 424 checks, wide 103 checks, E2E OK.
- Measured (`CARD_NOTES=1 node e2e/run.mjs card`):

  | Preset | Card | Frame | Type |
  |--------|------|-------|------|
  | phone 390x844, insets 47/34 | first question | top 455.6, 390 wide, 388.4 tall | |
  | laptop 1366x650 | first question | 693.3 wide (640u at 1.0833), left 336.3 | heading 26px, quip 19.5px |
  | projector 1920x1080 | first question | 1152 wide (640u at 1.8), left 384 | heading 43.2px, quip 32.4px |
  | phoneWide 844x390 | first question | 640 wide, top 22.3, 345.4 tall | heading 24px |
  | phoneSmall 320x568 | longest, deeper | top 108 (19% of 568), 460 tall; body 5566 of 330 | |
  | phone 390x844 | longest, deeper | top 155 (47 + 108u at u = 1px), 689 tall; body 4459 of 560 | |
  | laptop 1366x650 | longest, deeper | top 17.3, 615.3 tall | |
  | projector 1920x1080 | longest, deeper | top 28.8, 1022.4 tall | |

- Mutation runs (each file restored byte for byte afterwards):
  - Sheet scrim back to the centered scrim: "the sheet's bottom edge is the window's bottom edge" and "the sheet spans the window's width" failed.
  - Overlay width back to `min(560px, ...)` and heading back to `24px`: the laptop and projector "wider than the old 560px cap" checks and the heading-size checks failed.
  - Card body `overflowY: visible`: the phoneSmall and phone footer, wheel-scroll and Continue checks failed.

## Test assertions changed on purpose

- `src/QuestionCard.test.jsx` "the note wraps in the footer": `font-size:14px` became `font-size:calc(14 * var(--t))`, `margin-bottom:8px` became `margin-bottom:calc(8 * var(--u))`, and the test name's "8px" became "8u". No other existing assertion changed.
- `src/layout/playScreen.test.jsx`: `withoutDialog` (which removed the whole card dialog before the type and color rules) is now `withoutDialogReset`. It removes only the dialog reset's `color:inherit`, so the open card on the phone is held to the four sizes and TEXT_COLORS. The test also asserts `data-shell="sheet"`.
- Added: "the sheet and overlay shells (D-05, D-09)" (6 tests) and "the card is on the scale units" (12 tests). The second block runs the FONT_SIZES and TEXT_COLORS rules over seven states (first, revealed with Go deeper, again, quiz pick, quiz reveal with Go deeper, quiz reveal wrong, fallback with no record) in both shells. It also checks the overlay frame string, the scrim padding, the no-px rule, the two motion hooks and that the source reads tokens.

## Deviations from Plan

**1. [Orchestrator note, scope] src/layout/playScreen.test.jsx edited in Task 2**
- The phase notes ask 06-10 to remove the phone render tests' card-dialog skip once the card is on `t`. The plan's file list does not name that test file. The dialog reset's `color:inherit` is not a TEXT_COLORS entry, so I narrowed the skip to that one declaration instead of removing it. Committed in `7e44678`. playScreen.jsx itself was not touched.

**2. [Test detail] The hatch texture is exempt from the card's no-px test**
- `HATCH` from the tokens module draws its stripes at 8px and 9px. It is a shared texture token, not a layout size, so the "no px except borders" test sets aside `background:repeating-linear-gradient(`.

**3. Executor model (D-22).** The plan names `claude-fable-5-2`. This run is on Opus, which the user's 2026-12-06 amendment of D-22 allows (orchestrator notes). Not a deviation in effect.

**Total deviations:** 1 scope note, 1 test detail, 1 process note. **Impact:** no change to card content, states, copy, focus or game state.

## Facts later plans need

- **Hooks:** `dialog[data-shell="sheet"|"overlay"]`. The card frame is `dialog[data-shell] [data-card-state]` (the first descendant carrying it; it also carries `data-question-space`). Its children are the hatch, then the scrolling body, then the footer. `data-press=""` is on Continue, and `li[data-correct="true"]` marks the right option in the quiz reveal. 06-24 can animate the sheet with `dialog[data-shell="sheet"] [data-card-state]` and the overlay the same way.
- **`extra`:** rendered as the last child of the dialog, after the scrim, so it is last in tab order. It has no caller yet; 06-26 passes the Sound button. `playScreen.jsx` does not pass `extra` today, so 06-26 must add it there.
- **Units in the dialog:** `--u` and `--t` inherit into the dialog from the app root. On phones `--u` is 1px (the `max(1px, ...)` floor), so the 390x844 sheet top is 47 + 108 = 155px. With Large text (06-13/06-17), only `--t` grows, so the sheet's height limit does not change and only the body's scroll length grows.
- **card.mjs reuse (06-17, 06-27):** `playTo(page, game, mm)` replays a scenario's taps (draw, pass, answer, cont) on the page and in the mirror. `readCard(page)` returns the frame, body, footer, buttons, scroll positions, focus, heading and quip sizes. `checkSheet(ctx, label, c, unit, topInset)` checks the sheet's position. `longest(ctx, game, preset)` runs the whole longest-card flow, so a Large text run can call `startGame(page, { large: true, ... })` in a copy of it.
- **Scenario:** `findScenario('longestCard')` returns `{ code: '2223W9', numP: 2, quiz: true, steps, card: { key: 'fixed:118', id: 'fixed.rome', at: 118, chars: 5445 } }`.
- **Wheel scroll:** on the phone presets `page.mouse.wheel` scrolls the card body in Chrome even with `hasTouch`. The body opens already scrolled in the deeper state (scrollTop 1483 at 320x568), because focus moved to the result line and Go deeper expanded below it.

## Known Stubs

None. `extra` has no caller yet. That is the planned hand-off to 06-26, not a stub that blocks this plan's goal.

## Issues Encountered

- A first mutation attempt used Python's default cp1252 read on a UTF-8 file and changed nothing. In the same run the e2e build failed once with no message. An immediate manual build succeeded, and every later run built cleanly. I take it to be a passing file lock.
- The Edit tool left the three touched files with CRLF in the working tree. They were normalized to LF before Task 2 (`git ls-files --eol` shows i/lf w/lf).

## Next Phase Readiness

Ready for 06-11 and later plans. 06-17 adds the Large text run of the longest-card check, 06-24 the card motion through the new hooks, and 06-26/06-27 the Sound button through `extra`.

## Self-Check: PASSED

- FOUND: e2e/checks/card.mjs, src/QuestionCard.jsx, src/QuestionCard.test.jsx, src/layout/playScreen.test.jsx, e2e/seeds.mjs
- FOUND: 7147520, 7e44678, b63867a (ancestors of HEAD)
- `git rev-list --count 46f28be..b63867a` = 3
- Acceptance: `grep -c data-shell src/QuestionCard.jsx` = 1; `grep -c "outline: 'none'"` = 3; `grep -c 560px` = 0; one `setTimeout(`

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
