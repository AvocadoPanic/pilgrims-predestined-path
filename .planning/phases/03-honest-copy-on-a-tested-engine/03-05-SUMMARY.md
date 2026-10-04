---
phase: 03-honest-copy-on-a-tested-engine
plan: 05
subsystem: content
tags: [copy-module, verbatim-move, react, vitest, characterization]

requires:
  - phase: 03-honest-copy-on-a-tested-engine
    provides: "Pure engine and event vocabulary with App-side narrate and text tables (03-03); seed links (03-04); unchanged characterization fixture (03-01)"
provides:
  - "src/content/copy.js: the single module for every player-facing string, moved verbatim, importing nothing"
  - "src/content/copy.test.js: ownership, import-rule and shape tests"
  - "src/App.jsx rendering all text from the copy module"
affects: [03-06, 03-07, 03-08]

actuals:
  tokens: 9900
  tasks: 2
  commits: 2
plan_head_before: 5d7b6575dc030201407722a93b735c4c1f5c1424

tech-stack:
  added: []
  patterns:
    - "One copy module: game modules never import it, it imports nothing, the view merges text into board structure by space index"
    - "Rich text stored as plain segment arrays (string, {em}, {strong}); App renders them through a plain function rich(), not a component, so the harness text runs stay flat"
    - "Multi-line copy with <br/> (title, TULIP rows, end lines) is stored as arrays and rendered with keyed Fragments so the element sequence is identical to the legacy markup"

key-files:
  created:
    - src/content/copy.js
    - src/content/copy.test.js
  modified:
    - src/App.jsx

key-decisions:
  - "rich() is a plain function returning a keyed array, not a <Rich> component: the hook harness never calls function components, so a component would hide the paragraph text from the screen comparison"
  - "TULIP rows are {letter, rest} objects and the end lines a string array; both render through keyed Fragments so b, text, br order is exactly the legacy one"
  - "Pure ornament glyphs (the cross above the setup title, the star on the end screen, the cross on the card back, the dot marker and the stuck dot) stay in App markup; they are decoration, not words, and moving them would change no text run"
  - "narrate's land case looks the space up through a private specialAt() over SPACE_TEXT instead of VIEW_SPACES, so copy.js needs no board import; the final space is omitted there because reaching it always emits win, never land"

patterns-established:
  - "The ownership test lists strings App.jsx must not contain; plan 03-06 and 03-07 add to it as copy changes"

requirements-completed: [ACC-05, ENG-01]

coverage:
  - id: D1
    description: "Every player-facing string lives in src/content/copy.js and App.jsx renders references to it"
    requirement: ACC-05
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#copy module owns the words"
        status: pass
    human_judgment: false
  - id: D2
    description: "The move is verbatim: the unchanged characterization test matches every message, log line, card text and screen (including setupUpdate, setupInstall, setupIos)"
    requirement: ENG-01
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx"
        status: pass
      - kind: other
        ref: "git diff --quiet <first 03-05 commit>^ HEAD -- src/App.characterization.test.jsx src/__fixtures__/legacy-trace.json printed 'verbatim move needed no exemptions'"
        status: pass
    human_judgment: false
  - id: D3
    description: "src/game imports nothing from src/content, and copy.js has no import statement"
    requirement: ACC-05
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#import rule"
        status: pass
    human_judgment: false
  - id: D4
    description: "Rich text is plain segment arrays and every narrate event type returns an object"
    requirement: ACC-05
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#copy shape"
        status: pass
    human_judgment: false

duration: 8min
completed: 2026-10-04
status: complete
---

# Phase 3 Plan 05: Copy Module Summary

**Every word the player sees now lives in src/content/copy.js, moved byte for byte from App.jsx, with the 180-game characterization fixture and test untouched and still green**

Base SHA before the plan: `5d7b6575dc030201407722a93b735c4c1f5c1424`.

## Performance

- **Duration:** about 8 min
- **Completed:** 2026-10-04T21:32Z
- **Tasks:** 2 (one tracer, one auto)
- **Files:** 3 (2 created, 1 modified)

## Accomplishments

- `src/content/copy.js` exports: `PLAYER_NAMES`, `SPACE_TEXT` (named, dot, shortcut, landmark, final), `FLAVORS`, `cardLabel`, `narrate`, `CARD` (draw, submit, needToEscape, goTo, nextColor), `BOARD` (start, glorification), `SETUP` (titleLines, tagline, epigraph, howToPlay, rules, note, tulip, pilgrims, start, replaying), `UPDATE` (waiting, loading), `INSTALL` (button, ios), `PLAY` (header, next, logTitle) and `END` (title, winner, lines, playAgain, deck). 12 exports, no imports.
- `src/App.jsx` imports those and holds no copy. `VIEW_SPACES` is built from board `SPACES` plus `SPACE_TEXT` by index with the same legacy `special` shapes. The `{__BUILD_ID__}` footer and `updates.setSafeToReload(phase==="setup")` are unchanged.
- `src/content/copy.test.js`: 45 tests in three describes (`copy module owns the words` with 25 forbidden-string checks plus 2, `import rule`, `copy shape`).
- Fidelity check beyond the test: every non-ASCII run in the old setup/play/end markup and in the old text tables, `cardLabel` and `narrate` appears in copy.js (only the box-drawing comment dividers do not, and they stay in App).

## Verification output

- Tracer verify after Task 1: characterization, flow and smoke green (31 passed, 1 skipped recorder); `copy module loads`.
- Task 2 verify: `npx vitest run src/content ...` 4 files, 76 passed, 1 skipped; `verbatim move needed no exemptions`.
- Final `npm test`: 14 files, 298 passed, 1 skipped (the recorder).
- Acceptance greps: no `NAMED_TEXT|DOT_TEXT|LANDMARK_TEXT|FLAVORS|PN` constants in App (0); `^import` in copy.js (0); no `dangerouslySetInnerHTML` (0).

## Task Commits

1. **Task 1: narrate the race from the copy module (tracer)** - `2628f84` (refactor)
2. **Task 2: move every screen string into the copy module verbatim** - `68a4b48` (refactor)

**Plan metadata:** committed after this summary (docs).

## Deviations from Plan

None - plan executed exactly as written. The plan's wording "a tiny local `Rich` helper" became a lowercase plain function `rich()` for the harness reason in key-decisions; the segment format and rendered runs are as specified.

## Known Stubs

None.

## Threat Flags

None. T-03-14 (wording drift) is mitigated by the untouched fixture and test; T-03-15 (rich text as HTML) by segments rendered as React elements with no `dangerouslySetInnerHTML` and the shape test.

## Issues Encountered

None. Git reports the pre-existing CRLF-to-LF warning on `src/App.jsx`.

## Next Phase Readiness

- Plan 03-06 rewrites values in copy.js only, adds `INTENTIONAL_COPY_CHANGES` entries and repoints `CURRENT_NAMES` at `PLAYER_NAMES`; the anchors export it mentions is not added yet.
- ACC-05 and ENG-01 are still declared by sibling plans 03-06 to 03-08 where applicable, so requirement completion depends on `requirements.ready-ids`.

## Self-Check: PASSED

- Files present: src/content/copy.js, src/content/copy.test.js, src/App.jsx.
- Commits present: 2628f84, 68a4b48; `git rev-list --count 5d7b657..HEAD` = 2 before this summary.
- `git diff --quiet <first 03-05 commit>^ HEAD -- src/App.characterization.test.jsx src/__fixtures__/legacy-trace.json` exits 0.

---
*Phase: 03-honest-copy-on-a-tested-engine*
*Completed: 2026-10-04*
