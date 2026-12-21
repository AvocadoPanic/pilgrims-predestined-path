---
phase: 07-your-translation-even-offline
plan: 08
subsystem: ui
tags: [bible, translation, picker, localstorage, react, vitest, playwright, setup-screen]
requires:
  - phase: 07
    provides: "07-05: translations.js registry and the translation view state in App.jsx; 07-03 and 07-04: the offline note, openPage option pattern in the harness"
provides:
  - "src/ui/translationStore.js: ppp:translation store (strict exact-id read, memory fallback, default never written); singleton translationStore in src/ui/store.js"
  - "translationControl in src/layout/controls.jsx: label, role group of three equal-column buttons (BSB, KJV, NET) and a helper naming the full name"
  - "A translation block on the setup screen (own block after controls on a phone, after names in the wide reading column)"
  - "App reads the stored pick before the first render; setTranslation writes then re-reads"
  - "copy.js BIBLE (label, helper); harness openPage option translation (default bsb) and run.mjs --translation flag"
affects: [07-09 settings sheet and persistence, 07-10 read-in-context links, 07-12 credits button, 07-13 NET caps gate, 07-15 per-translation overflow re-run]
actuals:
  tokens: 12000
  tasks: 2
  commits: 2
plan_head_before: d7ae8af63d978ed17f59995442ba40b5ca4c79d9
plan_head_after: 4fa43b2c91c0f025587771b4dd5d5ff4dafee3b5
tech-stack:
  added: []
  patterns:
    - "Store modelled on graphicsStore: exact-string allow-list read, writes only allowed values, in-memory pick when storage is blocked"
    - "Existing e2e groups pinned to BSB by the harness, so only the translation groups see the NET default"
key-files:
  created:
    - src/ui/translationStore.js
    - src/ui/translationStore.test.js
    - src/layout/controls.test.jsx
  modified:
    - src/ui/store.js
    - src/App.jsx
    - src/layout/controls.jsx
    - src/layout/setupScreen.jsx
    - src/layout/setupScreen.test.jsx
    - src/layout/shell.js
    - src/content/copy.js
    - src/content/copy.test.js
    - src/App.characterization.test.jsx
    - e2e/lib/harness.mjs
    - e2e/run.mjs
    - e2e/checks/translation.mjs
    - e2e/checks/setup.mjs
key-decisions:
  - "Picking the default (NET) removes ppp:translation instead of writing it, so the default is never stored and a player who returns to NET holds no stale pick."
  - "The picker is its own setup block: after the controls block on a phone, after the names block in the wide reading column, so the wide controls column keeps its height and the 1366 by 650 laptop checks are unchanged."
  - "The harness pins ppp:translation to bsb once per page (the existing sessionStorage guard), so a reload inside a page keeps whatever the app stored; 'default' removes the key."
requirements-completed: [BIB-01, BIB-05]
coverage:
  - id: D1
    description: "Setup screen has a Bible translation control with three buttons BSB, KJV, NET in fixed order, each a pressed-state button named 'ABBR, Full name', in a role group named by the label and described by the helper that names the picked full name"
    requirement: BIB-01
    verification:
      - kind: unit
        ref: "src/layout/controls.test.jsx (order, aria-labels, group wiring, helper per id, unknown values press NET, disabled, three equal columns)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (part pick, 12 picker checks)"
        status: pass
    human_judgment: false
  - id: D2
    description: "A pick applies at once, is stored under ppp:translation, and is read before the first render, so a reload shows it pressed on the first frame; the default NET is never written; only exact ids are honoured, blocked storage keeps the pick for the visit"
    requirement: BIB-05
    verification:
      - kind: unit
        ref: "src/ui/translationStore.test.js (foreign values, blocked and full storage, no JSON.parse, Number( or parseInt in the module)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (pick KJV, first card speaks KJV, reload keeps KJV, picking NET clears the key)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The translation block is its own setup block in the right place in each arrangement, disabled while an update applies, and the translation never reaches game state"
    requirement: BIB-01
    verification:
      - kind: unit
        ref: "src/layout/setupScreen.test.jsx (the translation block on setup); src/App.characterization.test.jsx; src/App.flow.test.jsx"
        status: pass
    human_judgment: false
  - id: D4
    description: "At 1280 by 650 with two pilgrims the setup root does not scroll, Start and the translation block are fully inside the window; at 320 by 568 with Large text no picker label is clipped and the three buttons keep one row"
    requirement: BIB-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs translation (part fit, 11 checks)"
        status: pass
    human_judgment: false
duration: 85min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 08: Bible translation picker on setup, remembered on the device Summary

**Setup gains a three-button translation picker (BSB, KJV, NET) in its own block, the pick is stored under ppp:translation and read before the first render, and the existing e2e groups are pinned to BSB so only the translation groups see the NET default.**

## Performance

- **Duration:** about 85 min (wall clock including the full vitest and browser runs)
- **Completed:** 2026-12-19 (local evening)
- **Tasks:** 2 of 2
- **Commits:** 2 task commits
- **Files:** 16 touched (3 created, 13 modified)

## Accomplishments

- `src/ui/translationStore.js`: `TRANSLATION_KEY` and `createTranslationStore({ storage })`. The read accepts only the three exact ids (own-property check from the registry), so 'esv', 'BSB', ' net', 'net ', '', 'toString' and '__proto__' all read as NET. The module never parses or trims a stored value. A throwing, full or missing storage keeps the pick in memory for the visit. The singleton `translationStore` is in `src/ui/store.js`.
- `App.jsx` initialises `translation` with `translationStore.readTranslation()` (replacing the 07-05 `DEFAULT_TRANSLATION` initialiser) and adds `setTranslation(id)`: settle motion, write, re-read into state. It is passed in the setup actions only. Nothing reaches the reducer, deck, seed or start handoff.
- `translationControl` in `controls.jsx` returns label, group and helper. The group is `display: grid` with `repeat(3, minmax(0, 1fr))` and an 8u gap. Buttons show the abbreviation and carry `aria-label` "ABBR, Full name", `aria-pressed`, the Graphics selected and unselected styles, 44u minimum height. The helper is `BIBLE.helper(full name)`, not a live region.
- `setupScreen.jsx`: a `translation` block built once. Phone order: title, controls, translation, epigraph, how to play, TULIP, footer. Wide reading column: title, names, translation, epigraph, how to play, TULIP. The controls column is unchanged.
- Copy: `BIBLE = { label: 'Bible translation', helper: (fullName) => 'Verses show in the ' + fullName + '. Change it any time.' }`.
- Harness: `openPage` option `translation` ('bsb' default, 'kjv', 'net', 'default' removes the key) in the existing once-per-page init script; `run.mjs --translation bsb|kjv|net|default` fills it for calls that give none.
- Tests: `translationStore.test.js` (37 cases), new `controls.test.jsx`, a setup-block suite in `setupScreen.test.jsx`, BIBLE wording tests and `OWNED` additions in `copy.test.js`, the `setup-translation-control` characterization entry, and the e2e translation group now has 37 checks (default 12, pick 14, fit 11).

## Task Commits

1. **Task 1 (tracer): store, App, control, setup block, harness pin, browser check** - `a2b5833` (feat)
2. **Task 2: render, copy and fit tests, the --translation flag** - `4fa43b2` (test)

**Plan metadata:** the docs commit that follows this file.

## Verification

- `npx vitest run src/ui/translationStore.test.js src/layout src/App.flow.test.jsx src/App.characterization.test.jsx src/App.smoke.test.jsx src/content/copy.test.js` (Task 1 verify): passed (one timeout in `playScreen.test.jsx` under 17 parallel workers; the file passes alone, 67 tests).
- `npx vitest run src/layout src/content/copy.test.js src/App.characterization.test.jsx` (Task 2 verify): 600 passed, 1 skipped.
- `node e2e/run.mjs translation setup wide --translation bsb`: translation 37 checks, setup 144, wide 103, E2E OK.
- `npm test`: 78 files, all tests passing on the final run. One earlier full run had a single failing test in one file that did not reproduce on rerun (a timing timeout under load, the same file family as above).
- Acceptance: `grep -c "ppp:translation" src/ui/translationStore.js` prints 1, `grep -c translationControl src/layout/controls.jsx` prints 1 (before the test file), `grep -c setup-translation-control src/App.characterization.test.jsx` prints 1, `grep -c "\-\-translation" e2e/run.mjs` prints 5. `git diff --quiet -- src/__fixtures__/legacy-trace.json src/game/rng.js` exits 0.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The setup e2e check counted the translation group's pressed button as a count button**
- **Found during:** Task 1 (`node e2e/run.mjs translation setup`)
- **Issue:** `e2e/checks/setup.mjs` counted pressed buttons excluding only the Graphics group, so it read 2 pressed.
- **Fix:** Excluded `[data-translation-option]` as well. `e2e/checks/setup.mjs` is not in the plan's file list.
- **Verification:** `node e2e/run.mjs setup wide` passes (144 and 103 checks).
- **Committed in:** a2b5833

**2. [Rule 1 - Bug] Comments held the owned phrase "Bible translation"**
- **Found during:** Task 1
- **Issue:** Adding "Bible translation" to the copy-ownership list means no view file, comments included, may spell it. App.jsx, controls.jsx, store.js and a comment in `src/layout/shell.js` did.
- **Fix:** Reworded the comments to "translation". `shell.js` (comment only) is not in the plan's file list.
- **Committed in:** a2b5833

**3. [Rule 3 - Blocking] A function-valued copy export needs a sample in the copy-wide scan**
- **Found during:** Task 1
- **Issue:** `flattenCopy` fails loudly for a copy function with no sample arguments, and `BIBLE.helper` is one.
- **Fix:** Added a `helper` sample (the three full names) to `FUNCTION_SAMPLES` in `copy.test.js`; the wording tests that the plan assigns to Task 2 were added in Task 2.
- **Committed in:** a2b5833

**4. [Rule 1 - Bug] The setup render test expected two pressed buttons**
- **Found during:** Task 1
- **Fix:** `setupScreen.test.jsx` now expects three (count, Graphics, translation).
- **Committed in:** a2b5833

**Total deviations:** 4 auto-fixed (3 bug, 1 blocking). **Impact:** none on scope.

## Decisions Made

- Pressing NET removes `ppp:translation` rather than writing "net". The plan's Populated line says each button "stores that exact value", but its truths also say the default NET is never written (D-06, D-09); the two cannot both hold for NET, so the store follows the never-written rule and clears an earlier KJV or BSB pick. The tests and the e2e pick part check this.
- The harness writes `ppp:translation` = 'bsb' once per page, guarded by the existing sessionStorage flag, so the pick check's reload sees what the app stored and not a fresh pin.

## Issues Encountered

- `playScreen.test.jsx` "mounts the empty status region exactly once" timed out once in a 17-worker parallel run and in one `npm test` run; it passes alone and on rerun. It is not touched by this plan.
- The brief's pre-existing unrelated working-tree changes (Phase 6 plan files, `06-CONTEXT.md`, `.claude/plans/`, `.planning/intel/`) were left alone.

## Known Stubs

None.

## Threat Flags

None. T-07-13 (storage tampering) is mitigated by the exact-match read, the own-property id check and the foreign-value tests. T-07-14 (determinism) holds because the translation is view state only; the characterization and flow suites stay green.

## Next Phase Readiness

Plan 07-09 can add the Settings-sheet copy of the control (`translationControl` takes `idPrefix`) and the Large text persistence. Plan 07-12 can add the credits button as a fourth element of the returned array. The 07-15 per-translation overflow re-run can use `--translation kjv|net`.

## Self-Check: PASSED

- FOUND: src/ui/translationStore.js, src/ui/translationStore.test.js, src/layout/controls.test.jsx
- FOUND commits: a2b5833, 4fa43b2
