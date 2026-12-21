---
phase: 07-your-translation-even-offline
plan: 09
subsystem: ui
tags: [bible, translation, settings, large-text, localstorage, react, vitest, playwright]
requires:
  - phase: 07
    provides: "07-08: translationControl with idPrefix, setTranslation, translationStore, the e2e translation option; Phase 6 settings sheet and Large text switch"
provides:
  - "Settings sheet translation group after Graphics, in its own wrapper with a 16u top margin, ids settings-translation-label and settings-translation-help"
  - "play action onSetTranslation, sharing the one App state with the setup control"
  - "src/ui/largeTextStore.js: ppp:large store (exact 'on' reads on, writes 'on' or 'off', memory fallback); singleton largeTextStore in src/ui/store.js"
  - "App reads the stored Large text setting before the first render; one setLarge setter writes it for the setup switch, the Settings switch and the start handoff"
  - "e2e: translation part mid-game (10 checks), large-text part remembered (9 checks)"
affects: [07-10 read-in-context links, 07-12 credits button, 07-15 per-translation overflow re-run]
actuals:
  tokens: 14000
  tasks: 2
  commits: 3
plan_head_before: 6ed5bf68a72308a366899d5f5261496f970c35d0
plan_head_after: f8734b1941cd261df5f0eab2b9bbf5a8c07c829f
tech-stack:
  added: []
  patterns:
    - "largeTextStore copies settingsStore: exact-string read, never parsed or trimmed, memory fallback when storage is blocked or full"
    - "One App setter (setLarge) is the only writer of the store; toggleLarge computes the new value from state, so no side effect runs inside a state updater"
key-files:
  created:
    - src/ui/largeTextStore.js
    - src/ui/largeTextStore.test.js
  modified:
    - src/layout/playScreen.jsx
    - src/layout/playScreen.test.jsx
    - src/App.jsx
    - src/App.flow.test.jsx
    - src/ui/store.js
    - e2e/checks/translation.mjs
    - e2e/checks/large-text.mjs
key-decisions:
  - "The Large text setter is named setLarge and wraps the store write plus the state set. The existing source check on the handoff mount effect (if(a.large)setLarge(true)) stays valid, and the handoff also writes the store, so the two never disagree."
  - "The Settings translation control writes through the same setTranslation as setup, so picking NET removes ppp:translation (07-08's rule) from either place."
  - "The flow test file resets the in-memory Large text singleton after every test, because with no window the singleton keeps a toggle for the whole file."
requirements-completed: [BIB-01, BIB-05]
coverage:
  - id: D1
    description: "The Settings sheet holds the three-button translation group after Graphics (Quiz mode, Large text, Sound, Graphics, translation) in its own wrapper with a 16u margin; the Graphics 12u margin is unchanged; the first switch is still Quiz mode"
    requirement: BIB-01
    verification:
      - kind: unit
        ref: "src/layout/playScreen.test.jsx (translation group after Graphics, ids, wrapper margin, closed sheet has none)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (part mid-game, group, ids and first switch checks)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A pick in Settings applies to the next card that opens and changes nothing else: same cards drawn, same journal row and token positions right after the switch, ppp:translation cleared for NET, setup control shares the state after Play Again"
    requirement: BIB-01
    verification:
      - kind: unit
        ref: "src/App.flow.test.jsx (the translation choice in the Settings sheet: stored and shared, next card speaks the pick, seeded replay draws the same cards)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (part mid-game: journal row, token transforms, next card data-verse-translation net with the NET words)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Large text is remembered under ppp:large: setup and Settings toggles write exactly 'on' or 'off', only exact 'on' reads on, blocked or foreign storage reads off and the toggle still works, and a return visit paints data-large-text and the 4/3 text unit on the first frame"
    requirement: BIB-05
    verification:
      - kind: unit
        ref: "src/ui/largeTextStore.test.js (24 cases: exact on, foreign values, writes, blocked, full, null, throwing getter, no parse or trim); src/App.flow.test.jsx (first render on, toggles write, Settings shares state, second visit, one setter)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs large-text (part remembered, 9 checks, first painted root read by a mutation observer)"
        status: pass
    human_judgment: false
duration: 55min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 09: Mid-game translation switch and remembered Large text Summary

**The Settings sheet gains the same three-button translation control (own wrapper, 16u margin, shared state with setup), and Large text is kept under ppp:large and read before the first render so a return visit paints the larger text on the first frame.**

## Performance

- **Duration:** about 55 min (wall clock including the full vitest runs and three browser runs)
- **Completed:** 2026-12-19
- **Tasks:** 2 of 2
- **Commits:** 3 (tracer feat, TDD RED test, TDD GREEN feat)
- **Files:** 9 touched (2 created, 7 modified)

## Accomplishments

- `settingsSheet` in `src/layout/playScreen.jsx` renders `translationControl({ value: ui.translation, idPrefix: "settings", onPick: actions.onSetTranslation })` in a new wrapper after the Graphics wrapper. The Graphics wrapper keeps its shipped 12u margin. The sheet and playScreen contract comments name the new `ui.translation` and `actions.onSetTranslation`.
- `src/App.jsx` passes `onSetTranslation: setTranslation` in the play actions. Settings cannot open while a card or the handoff is open, so a card on screen never changes; only the next card that opens speaks the pick.
- `src/ui/largeTextStore.js`: `LARGE_KEY = 'ppp:large'` and `createLargeTextStore({ storage })` with `readLarge()` (true only for the exact string 'on' or after a write this visit) and `writeLarge(on)` (stores 'on' or 'off'). The module never parses, trims or shows the value. The singleton `largeTextStore` is in `src/ui/store.js` (null storage with no window).
- `src/App.jsx` initialises Large text with `useState(()=>largeTextStore.readLarge())`. `setLarge` writes the store then sets state; the setup switch, the Settings switch and the start handoff all go through it. `toggleLarge` computes `!large` once, so no write happens inside a state updater and StrictMode cannot double-write.
- e2e: translation part "mid-game" (a seeded game with a verse card after three plain draws; Settings, press NET, close; journal row and token transforms unchanged; stored key cleared; next card carries data-verse-translation net with the stored NET words). large-text part "remembered" (on, reload, off, reload, foreign value 'true', toggle over it; the first painted root is read by a mutation observer installed before the reload).

## Task Commits

1. **Task 1 (tracer): Settings translation group, App action, render and flow tests, mid-game browser check** - `07607b6` (feat)
2. **Task 2 RED: failing store and flow tests with a skeleton store that answers wrongly** - `eb57b91` (test)
3. **Task 2 GREEN: largeTextStore, App wiring, remembered browser check** - `f8734b1` (feat)

**Plan metadata:** the docs commit that follows this file.

## TDD record (Task 2)

- RED: `src/ui/largeTextStore.test.js` and the new "Large text is remembered on the device" block in `src/App.flow.test.jsx`. A skeleton store (`readLarge` always false, `writeLarge` a no-op) was committed with them so the suite loaded and failed on its assertions: 14 failed (9 store cases, 5 flow cases), 77 passed. Each failing case named the planned behavior (exact 'on' read, writes, first-render flag, shared Settings state, single setter). The plan frontmatter is `type: execute`, so the `tdd-red-evidence` classifier was not required; the semantic check was done by reading the failure messages.
- GREEN: the real store and the App wiring; 308 passed in the focused run.
- REFACTOR: none needed.

## Verification

- `npx vitest run src/layout/playScreen.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx` (Task 1 verify): 142 passed, 1 skipped.
- `npx vitest run src/ui/largeTextStore.test.js src/App.flow.test.jsx src/App.characterization.test.jsx src/pwa` (Task 2 verify): 308 passed, 1 skipped.
- `node e2e/run.mjs translation large-text phone`: translation 47 checks, large-text 95, phone 424, `E2E OK`.
- `npm test`: 79 files, 2747 passed, 1 skipped, on the final run.
- Acceptance: `grep -c onSetTranslation src/layout/playScreen.jsx` prints 3; `grep -c "const\[large,setLarge\]=useState(false)" src/App.jsx` prints 0; `grep -c ppp:large src/ui/largeTextStore.js` prints 1; the playScreen test asserts the five-row Settings order and the 16u margin; `git diff --quiet -- src/__fixtures__/legacy-trace.json src/game/rng.js` exits 0.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Existing flow tests leaked Large text through the in-memory singleton**
- **Found during:** Task 2 GREEN (3 existing flow tests failed after the App read the store)
- **Issue:** With no window the singleton keeps a toggle in memory for the whole test file, so a test that turned Large text on made later tests start with it on.
- **Fix:** The file-level `afterEach` in `src/App.flow.test.jsx` resets the store to off; every test starts as a first visit.
- **Files modified:** src/App.flow.test.jsx
- **Committed in:** f8734b1

**2. [Rule 1 - Bug] The copy-ownership scan caught "Large text" in two comments**
- **Found during:** Task 2 (`npm test`, `copy.test.js` "no view file holds a copy of Large text")
- **Issue:** The comments in `src/ui/largeTextStore.js` and `src/ui/store.js` spelled the copy-owned phrase.
- **Fix:** Reworded to "big-type setting".
- **Files modified:** src/ui/largeTextStore.js, src/ui/store.js
- **Committed in:** f8734b1

**3. [Rule 3 - Blocking] The hook harness runs no effects, so the handoff mount effect cannot be exercised end to end**
- **Found during:** Task 2 RED (planning the handoff behavior case)
- **Issue:** The behavior line "an update reload with large true still starts with Large text on" needs the mount effect, which the harness never runs.
- **Fix:** Covered the way the existing handoff tests do: a source check that the mount effect still calls `setLarge(true)` through the one setter that writes the store, plus the e2e remembered part. `src/pwa/startHandoff.js` and `startWithUpdate.js` are unchanged and their suites pass.
- **Committed in:** eb57b91

**Total deviations:** 3 auto-fixed (2 bug, 1 blocking). **Impact:** none on scope.

## Decisions Made

- The setter keeps the name `setLarge` (a wrapper over a renamed `setLargeState`) so the existing source check on the mount effect line stays true and the handoff path writes the store with no second code path.
- The Settings control uses the same `setTranslation` as setup, so 07-08's rule (picking NET removes `ppp:translation`) holds from either place; the e2e mid-game part asserts the key is cleared.

## Issues Encountered

- One `npm test` run before the comment fix failed only the copy-ownership case (deviation 2); the next run passed. No timing flake from the 07-08 notes appeared in this plan's runs ("mounts the empty status region" passed every time).
- The pre-existing unrelated working-tree changes (Phase 6 plan files, `06-CONTEXT.md`, `.claude/plans/`, `.planning/intel/`) were left alone.

## Known Stubs

None.

## Threat Flags

None. T-07-15 (tampering with ppp:large) is mitigated by the exact 'on' read, tested with 17 foreign values and a throwing storage. T-07-16 (mid-game switch) holds: the translation is App view state only, the seeded replay draws the same cards, and the e2e part shows the journal row and token transforms equal before and after the switch.

## Next Phase Readiness

Plan 07-10 can add the read-in-context links on the card; the translation reaches the card through the same `ui.translation`. Plan 07-12's credits button can join the Settings group as another element of the `translationControl` array. Large text, Graphics and the translation are now all remembered under `ppp:` keys, which is the surface 07-15's per-translation overflow re-run reads.

## Self-Check: PASSED

- FOUND: src/ui/largeTextStore.js, src/ui/largeTextStore.test.js
- FOUND commits: 07607b6, eb57b91, f8734b1
