---
phase: 06-phone-and-projector-play
plan: 08
status: complete
subsystem: testing
tags: [vitest, renderToString, playwright, e2e, layout, legibility]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-07: viewModel, playScreen, the wide e2e group at projector size"
provides:
  - "src/layout/viewModel.test.js: pins on recap, next pilgrim (2, 3, 4), trap, setback and stuck lines, purity"
  - "src/layout/playScreen.test.jsx: render pins on 7 reducer states in wide-full (order, four sizes, TEXT_COLORS, rows, aria-current, trapped line, recap, end block)"
  - "e2e/checks/wide.mjs: laptop and projector checks with four pilgrims and the mirror driver, trap and shortGame scenarios (103 checks)"
affects: [06-09, 06-12, 06-13, 06-16, 06-18]

tech-stack:
  added: []
  patterns:
    - "Render pins build states with the real reducer from fixed seeds and a tap() driver (DRAW / CONTINUE / NEXT)"
    - "e2e wide group compares the page to viewModel(mirror.state) for active row, turn message, journal and recap"

key-files:
  created:
    - src/layout/viewModel.test.js
    - src/layout/playScreen.test.jsx
  modified:
    - e2e/checks/wide.mjs

key-decisions:
  - "The text-color rule on rendered HTML exempts exactly one thing: the standings trap dot (U+25CF) in a CHX board color, which the trace contract reads by that color"
  - "The panel fold is the panel's own visible box with scrollTop 0; Play Again on the end screen is held to the same rule"
  - "No playScreen.jsx change was needed: every pin passed on the 06-07 code, and mutation runs showed the pins fail when the code is broken"

actuals:
  tokens: 8450
  tasks: 1
  commits: 1
plan_head_before: 8e0478eda2ab7c63f7e795c1be8c2d03a7c69891
plan_head_after: 2deae55

duration: about 16 min
completed: 2026-12-06
---

# Phase 6 Plan 08: Wide screen pins and laptop/projector legibility Summary

Render pins on seven real reducer states plus a 103-check browser group at 1366x650 and 1920x1080 measure Body at 19.5px / 32.4px and Label at 15.17px / 25.2px. With four pilgrims nothing scrolls, the deck and the Pass-to button sit above the panel fold, and a double tap acts once.

## What was built

- **`src/layout/viewModel.test.js`** (15 tests): a fresh game has no recap, one system line, players in id order with name, fill, ink, field, tint and `trap: null`, and next is pilgrim 1. A plain move by pilgrim 0 makes the recap equal the last line. After a rest stop (pool size 0) the recap is the move line, not the system rest line. Across a 600-tap four-pilgrim game the recap is always the newest line that is not a system line, and at least one state ends on a system line. Trap, BACKWARD jump (`setback`) and `stillTrapped` (`stuck`) are each found by seed search. Next is the pilgrim after cur for 2, 3 and 4 pilgrims, and every pilgrim is visited. The purity check runs viewModel on a deep-frozen state, which must leave the state unchanged and give equal output for a structured clone.
- **`src/layout/playScreen.test.jsx`** (11 tests): renders `playScreen` with `renderToString` in `wide-full` on 7 states: fresh 2, after a plain draw, fresh 3, four pilgrims mid-game, trapped in orange after Continue, stillTrapped, and ended. It checks that the HTML runs standings list, MESSAGE paragraph (exactly one), `#draw-card`, then the journal title. Outside the svg, every font-size is one of `FONT_SIZES` and every inline text color is in `TEXT_COLORS` (trap dot exempt). There is one row per pilgrim with name and `#position`, and only the cur row has `aria-current`. The trapped row holds `PLAY.trapped('orange')` plus the dot in `CHX.orange`, and an untrapped game has no trapped line. The recap is absent before the first draw and appears once after it with the recap text. The end screen has the title, the winner line, Play Again and the deck code, with no deck and no recap, and the standings and journal stay. A final test asserts at least 5 rendered states.
- **`e2e/checks/wide.mjs`**: runs at `laptop` and `projector` with four pilgrims (deck code `encodeSeed(7)`), plus the `trap` and `shortGame` scenarios at both presets.

## Verification output

- Fast gate `npx vitest run src/layout src/ui`: 8 files, 149 passed.
- `npm test`: 32 files, 1225 passed, 1 skipped.
- `npm run build && node e2e/run.mjs wide camera shell smoke`:
  ```
  {"group":"wide","ok":true,"checks":103,"failed":[]}
  {"group":"camera","ok":true,"checks":102,"failed":[]}
  {"group":"shell","ok":true,"checks":126,"failed":[]}
  {"group":"smoke","ok":true,"checks":6,"failed":[]}
  E2E OK
  ```
- The wide JSON line prints counts only. To see the check names and details, I ran the group once with a temporary print wrapper that was not committed. 51 checks are named `laptop ...`, 51 `projector ...`, and 1 is the scenario lookup. Measured values:
  - laptop: Body 19.5px, Label 15.1667px. Root 650/650 and page 650/650 do not scroll. Deck bottom 370.6 and Pass-to bottom 473.4, both within the panel bottom of 650 with scrollTop 0. Play Again on the end screen ends at 387.7. After 30 turns the journal is at scrollTop 697 + 114 = 811 = scrollHeight.
  - projector: Body 32.4px, Label 25.2px. Root and page 1080/1080. Deck bottom 615.5 and Pass-to bottom 786.6, both within 1080. Play Again ends at 644.3. After 30 turns the journal is at 1158 + 190 = 1348 = scrollHeight.
  - A double tap on Pass to moved `aria-current` exactly one row (1 to 2). A double tap on the deck drew one card (`di` up by 1; journal and turn message match the mirror).
- Mutation runs, each reverted with a byte copy (`git status` clean afterwards):
  - Breaking `playScreen.jsx` with a 15px journal line, a non-token color on `#position`, the trapped line removed and `aria-current` on every row made 3 render tests fail.
  - Making the recap ignore the system filter and fixing `next` to pilgrim 1 made 6 tests fail.

## Fix made in playScreen.jsx

None. The plan allowed a fix "whatever the tests expose", and no test exposed anything, so `src/layout/playScreen.jsx` is unchanged. The plan listed 4 files and this plan changed 3.

## Deviations from Plan

**1. Executor model (D-22).** The plan says the executor runs on `claude-fable-5-2`. The orchestrator dispatched this run on Opus 5.5. No UI code was written (only tests and an e2e group), so the D-22 concern did not come up. Recorded for the orchestrator.

**2. [Rule 1 - Bug, in my own test] The long-game recap pin did not fail when it should.** As first written, it did not fail when the recap stopped skipping system lines, because the seeded game never ended a state on a system line. It now uses an empty pool, so rest stops happen, and it asserts that at least one state ends on a system line. Fixed before the commit.

**Total deviations:** 1 process note, 1 test-strength fix inside the task. No behavior change to the game.

## Facts later plans need

- **Test drivers.** `tap(s)` is DRAW when `ts` is draw, CONTINUE when it is question, NEXT otherwise. `find(numP, wanted, opts)` searches seeds from 1. Both are local to each test file (no shared helper). Use them for further render pins.
- **Pool size 0.** `START` with pool `{ size: 0, core: 0 }` turns every question space into a rest stop. This is the cheap way to get system lines mid-game.
- **Color-rule exemption.** The text-color rule exempts only the standings trap dot. Plan 06-16 (contrast pairs for the deck-back trapped line and dot) should keep or narrow this exemption on purpose.
- **Recap and Pass-to prefix.** The wide group's recap check reads the span whose text is `PLAY.lastTurn` and its next sibling. If 06-12 adds the "Pass to {name}." message prefix in full density, the check that compares the turn message to `viewModel(mirror.state).msg` (`checkMirror`) will fail after a Continue that passes the turn. It needs the prefix-aware expectation then.
- **Large text.** The four-pilgrim deck `encodeSeed(7)` reaches a plain landing on the first draw (Christian, Double Green to #7). The laptop journal leaves 114px of scroll room at normal text. Large text (06-13) will shrink it, and the UI-SPEC allows the panel to scroll a few units with the deck and Pass-to still above the fold. `aboveFold` requires panel scrollTop 0 and a bottom inside the panel box, so it stays valid then.
- **Debug print.** For a check-by-check printout, wrap `ctx.check` in the group's default export. The runner prints only counts.

## Issues Encountered

- Python `write_text` on Windows wrote CRLF into two files, and the Write tool turned a backslash-u escape for U+25CF into the literal glyph. All three files were normalized to LF and ASCII before staging (`git ls-files --eol`: `i/lf w/lf`).

## Known Stubs

None added.

## Next Phase Readiness

The wide screen is pinned. 06-09 (phone layout), 06-12 (handoff and the Pass-to prefix) and 06-13 (settings and large text) will see `npm test` and the `wide` group fail if they break the order, the type rules, the recap, the next-pilgrim label or the fold.

## Self-Check: PASSED

- FOUND: src/layout/viewModel.test.js, src/layout/playScreen.test.jsx, e2e/checks/wide.mjs
- FOUND: 2deae55 (ancestor of HEAD)
