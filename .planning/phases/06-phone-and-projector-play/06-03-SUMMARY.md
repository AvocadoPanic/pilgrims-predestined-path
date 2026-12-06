---
phase: 06-phone-and-projector-play
plan: 03
subsystem: testing
status: complete
tags: [copy, lay-05, lay-04, trace-harness, characterization, comparator, vitest, acc-06]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-UI-SPEC.md Copywriting Contract and Integration Constraints; 06-RESEARCH.md Pitfalls 1 and 2; src/ui/ from plan 06-02 (the ownership tests now read it)"
  - phase: 03-engine-and-accuracy
    provides: "src/test-utils/trace.js, src/__fixtures__/legacy-trace.json and the copy guards in src/content/copy.test.js"
provides:
  - "src/content/copy.js: PLAY.passTo, passPrefix, handoffHint, lastTurn, journal, pilgrims, trapped, chipName, closeSheet, boardLabel, floater; new export SETTINGS (title, on, off, large, largeHelper, sound, soundHelper)"
  - "src/content/copy.test.js: VIEW_FILES and VIEW_TEXT (App.jsx plus every non-test file under src/layout and src/ui), eight new owned phrases, five FUNCTION_SAMPLES entries, the Phase 6 wording block"
  - "src/test-utils/trace.js: compareTrace option colorMap, compareScreens option unordered, export validateColorMap"
  - "src/test-utils/trace.test.js: 24 unit tests for the two options and the validator"
affects: [06-05, 06-07, 06-08, 06-21, 06-22, 06-28, every plan that adds a file under src/layout or src/ui, LAY-05, LAY-04]

plan_head_before: d6f300e9fd5ddfab17b36fae74bf081b2b8e050a
plan_head_after: f8eb28fe1d0167b4fec40b24d9329f1242257cff
commits: 4

actuals:
  tokens: 6519
  tasks: 2
  commits: 4

tech-stack:
  added: []
  patterns:
    - "Copy ownership over every view file: the owned-phrase tests read App.jsx and all non-test files under src/layout and src/ui as one text, comments included"
    - "Comparator options default off: a harness option changes nothing until a later plan passes it by name, and each option has a validator or a multiset rule so it cannot hide a difference"

key-files:
  created:
    - src/test-utils/trace.test.js
  modified:
    - src/content/copy.js
    - src/content/copy.test.js
    - src/test-utils/trace.js
    - src/ui/tokens.js

key-decisions:
  - "06-03: the ownership tests read raw file text, comments included, as they always have for App.jsx. A comment in a file under src/layout or src/ui must not spell an owned phrase (Pass to, Last turn, Large text and so on); two comments in src/ui/tokens.js were reworded to 'the large-text setting' for this reason"
  - "06-03: validateColorMap treats a recorded color with no entry as wanting itself, so a map that sends color a to an unmapped recorded color b is reported as two recorded colors wanting one current color. An entry that keeps its color (ACCENT to ACCENT) is fine"
  - "06-03: with a colorMap in use the mismatch message reads 'legacy X wants Y vs current Z'; with no map the message is the old one, character for character"
  - "06-03: an unordered screen sorts both run lists after exemptions and name normalization, then runs the same length and index comparison, so repeated runs are counted; its messages say 'sorted run N' because N is a position in the sorted list, not on screen"
  - "06-03: VIEW_FILES walks src/layout and src/ui recursively, so a file in a subfolder is read too"

requirements-completed: [LAY-05, LAY-04]

coverage:
  - id: D1
    description: "Every new on-screen word of Phase 6 exists once, in the copy module, with the UI-SPEC default wording: Pass to {name}, its prefix, the handoff hint, Last turn, Journal, Pilgrims, the trapped line, the chip name, Back to the board, the board name, the bonus floater and the seven settings strings"
    requirement: "LAY-05"
    verification:
      - kind: unit
        ref: "src/content/copy.test.js describe 'Phase 6 strings hold the UI-SPEC wording (LAY-05)' (9 tests)"
        status: pass
      - kind: other
        ref: "plan node check: imports src/content/copy.js and prints 'copy ok'"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every new string passes the existing guards: no retired phrase, no status word that labels a player (ACC-06), no em-dash, en-dash, curly quote or exclamation mark; a new copy function with no sample fails loudly"
    requirement: "LAY-05"
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#passes the typography check: no em-dash, en-dash, curly quote or exclamation mark (Phase 6 block)"
        status: pass
      - kind: unit
        ref: "src/content/copy.test.js#passes the retired-phrase scan and labels no player (ACC-06) (Phase 6 block)"
        status: pass
      - kind: unit
        ref: "src/content/copy.test.js describe 'guard layer 1: the copy module' and src/content/sourceScan.test.js"
        status: pass
    human_judgment: false
  - id: D3
    description: "No existing copy string changed: PLAY.header, PLAY.next and PLAY.logTitle equal their literals, the QUESTION_UI and QUIZ_UI toEqual locks still pass, and the 180 recorded games and the screen baselines pass with no new exemption"
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#leaves the three existing play strings as they were"
        status: pass
      - kind: integration
        ref: "npx vitest run src/App.characterization.test.jsx src/App.flow.test.jsx"
        status: pass
    human_judgment: false
  - id: D4
    description: "The copy-ownership tests read every view file, so a label typed into App.jsx or into a file under src/layout or src/ui fails the build"
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#reads App.jsx and every non-test file under src/layout and src/ui"
        status: pass
      - kind: other
        ref: "scratch check 1: 'Pass to ' appended to src/App.jsx as a string constant, npx vitest run src/content/copy.test.js reports 1 failed (no view file holds a copy of \"Pass to\"), file restored byte for byte"
        status: pass
      - kind: other
        ref: "scratch check 2: a new file src/ui/zzScratchOwned.jsx holding 'Last turn', same command reports 1 failed (no view file holds a copy of \"Last turn\"), file deleted"
        status: pass
    human_judgment: false
  - id: D5
    description: "compareTrace accepts a colorMap (recorded journal color to current journal color) and compares colors exactly as before when none is given; text, italics, structure and messages are still compared with a map in use"
    requirement: "LAY-04"
    verification:
      - kind: unit
        ref: "src/test-utils/trace.test.js describe 'compareTrace with no colorMap (the default)' and 'compareTrace with a colorMap' (10 tests)"
        status: pass
    human_judgment: false
  - id: D6
    description: "compareScreens accepts an unordered list of screens compared as sorted run lists, with exempt runs dropped and names normalized first; any other screen is still compared index by index"
    verification:
      - kind: unit
        ref: "src/test-utils/trace.test.js describe 'compareScreens with no unordered option (the default)' and 'compareScreens with an unordered screen' (8 tests)"
        status: pass
    human_judgment: false
  - id: D7
    description: "validateColorMap reports a map that sends two recorded colors to one current color and a key no recorded journal line uses, and returns [] for a one-to-one map"
    requirement: "LAY-04"
    verification:
      - kind: unit
        ref: "src/test-utils/trace.test.js describe 'validateColorMap' (6 tests)"
        status: pass
    human_judgment: false
  - id: D8
    description: "The recorded fixture src/__fixtures__/legacy-trace.json is not edited, the characterization test file is not changed, and no entry was added to INTENTIONAL_COPY_CHANGES"
    verification:
      - kind: other
        ref: "plan fixture guard command prints 'fixture untouched'; git diff d6f300e..HEAD --stat -- src/App.characterization.test.jsx is empty"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-12-06
---

# Phase 6 Plan 03: Phase 6 Copy and the Comparator Options Summary

**The Phase 6 words ("Pass to {name}" and 17 more) in the copy module behind every copy guard, ownership tests that read all view files, and two off-by-default trace comparator options (journal color map, unordered screen) with a validator that rejects a many-to-one map.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-12-06T09:22:46Z
- **Completed:** 2026-12-06T09:34:45Z
- **Tasks:** 2
- **Files modified:** 5 (1 created, 4 modified)

## Accomplishments

- LAY-05's wording exists under guard, ready for the Pass-to button and the handoff. No screen renders a new string yet.
- The ownership tests now cover `src/layout` and `src/ui`, so the later layout plans cannot type a label outside the copy module without `npm test` failing.
- The recorded-race harness can accept reviewed journal colors (plan 06-07) and a re-layered board (plan 06-21) when those plans pass the options. Until then it behaves exactly as before: the characterization and flow suites pass unchanged and the fixture is untouched.

## New copy keys

All in `src/content/copy.js`, which still imports nothing.

| Key | Value |
|-----|-------|
| `PLAY.passTo(name)` | `Pass to {name}` |
| `PLAY.passPrefix(name)` | `Pass to {name}. ` (ends with one space; the reducer's message follows it) |
| `PLAY.handoffHint` | `Tap to see the board.` |
| `PLAY.lastTurn` | `Last turn` |
| `PLAY.journal` | `Journal` |
| `PLAY.pilgrims` | `Pilgrims` |
| `PLAY.trapped(color)` | `Trapped: needs {color}` |
| `PLAY.chipName(name, at, trap)` | `{name}, space {at}`, plus `, trapped, needs {trap}` when `trap` is given |
| `PLAY.closeSheet` | `Back to the board` |
| `PLAY.boardLabel` | `Game board. Drag or use the arrow keys to look around.` |
| `PLAY.floater(n)` | `+{n}` |
| `SETTINGS.title` | `Settings` |
| `SETTINGS.on`, `SETTINGS.off` | `On`, `Off` |
| `SETTINGS.large` | `Large text` |
| `SETTINGS.largeHelper` | `Bigger words everywhere, on the board too.` |
| `SETTINGS.sound` | `Sound` |
| `SETTINGS.soundHelper` | `Soft sound effects. No music.` |

`PLAY.header`, `PLAY.next` ("Next Pilgrim" with its arrow) and `PLAY.logTitle` are unchanged, as is every SETUP, CARD, END, QUESTION_UI, QUIZ_UI and WAYSIDE value. Plan 06-07 retires `PLAY.next`.

Owned phrases added to the ownership list: `Pass to`, `Tap to see the board`, `Last turn`, `Back to the board`, `Large text`, `Bigger words`, `Soft sound effects`, `Game board.`

## Comparator contract (for plans 06-07 and 06-21)

```js
compareTrace(legacy, current, { legacyNames, currentNames, changes, colorMap = null })
compareScreens(legacy, current, { legacyNames, currentNames, changes, unordered = [] })
validateColorMap(map, recordedColors) // -> string[] of problems, [] when sound
```

- `colorMap`: only own keys are read. A recorded color with no entry must match exactly. Mismatch message with a map: `step N log[j].color: legacy X wants Y vs current Z`. With no map the message is the old one.
- `unordered`: names of screens. For those, both run lists are sorted (default string sort) after exempt runs are dropped and names normalized; mismatch messages say `sorted run N`.
- Both functions ignore option keys they do not know, so one `opts` object can carry `colorMap` and `unordered` to both.
- `validateColorMap`: one problem per current color that two or more recorded colors want (an unmapped recorded color wants itself), and one per key that is not in `recordedColors`. Repeats in `recordedColors` are fine, so the caller can pass one color per journal line.
- The eight journal colors in the fixture's curated traces, read this session: `#6a5a4a #c0392bcc #2874a6cc #c0392b #daa520 #1e8449cc #b7950bcc #8a6a4a`.

## Task Commits

1. **Deviation fix before Task 1: token comments** - `5174eb3` (refactor), `src/ui/tokens.js` only
2. **Task 1 (tracer): the new words through every copy guard** - `6d07e86` (feat), `src/content/copy.js` and `src/content/copy.test.js` only
3. **Task 2 (TDD): comparator options**
   - RED: `59d23d9` (test), `src/test-utils/trace.test.js` only, 20 of 24 failing
   - GREEN: `f8eb28f` (test, the plan's commit message), `src/test-utils/trace.js` only, 24 of 24 passing

Tracer gate after Task 1: the config is interactive with `human_verify_mode: end-of-phase` and the task's verify is automated only, so the verify was re-run (168 tests passed, "copy ok") and Task 2 went ahead.

## Verification results

| Check | Result |
|-------|--------|
| `npx vitest run src/content/copy.test.js src/content/sourceScan.test.js` | 2 files, 168 tests passed |
| Plan node check on `src/content/copy.js` | `copy ok` |
| `npx vitest run src/test-utils/trace.test.js src/App.characterization.test.jsx src/App.flow.test.jsx` | 3 files, 66 passed, 1 skipped (the fixture recorder, skipped by design) |
| Fixture guard command | `fixture untouched` |
| `npm test` | 26 files, 1107 passed, 1 skipped |
| `grep -c "passTo" src/content/copy.js` | 1 (at least 1 wanted) |
| `grep -c "colorMap" src/test-utils/trace.js` | 4 (at least 2 wanted) |
| `grep -c "unordered" src/test-utils/trace.js` | 3 (at least 2 wanted) |
| Test cases in `src/test-utils/trace.test.js` | 24 (at least 9 wanted), 193 lines (at least 40 wanted) |
| `copy.js` has no `import` | confirmed by reading the file and by the existing test `copy.js has no import statement at all` |

### Pasted-string check (Task 1 acceptance)

- `const SCRATCH_LABEL = 'Pass to ';` appended to `src/App.jsx`: `npx vitest run src/content/copy.test.js` reported `1 failed | 163 passed`, the failure being `no view file holds a copy of "Pass to"`. The file was restored from a byte copy and `git diff --quiet -- src/App.jsx` passed.
- A new file `src/ui/zzScratchOwned.jsx` holding `'Last turn'`: the same command reported `1 failed | 163 passed`, the failure being `no view file holds a copy of "Last turn"`. The file was deleted and the suite passed again (168 with the source scan).

### Fixture guard output

```
fixture untouched
```

The only commit that has ever touched `src/__fixtures__/legacy-trace.json` has a subject starting `test(03-01):`, and the working copy equals HEAD.

## TDD record (Task 2)

- **RED:** target test `src/test-utils/trace.test.js > compareTrace with a colorMap > matches a recorded color with its mapped current color` failed with `AssertionError: step 0 log[0].color: legacy #6a5a4a vs current #9a8a7a: expected 1 to be +0`. `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` (`target_test_failed`). Full run: 24 tests, 4 passed, 20 failed.
- **Semantic assessment:** the target ran and failed on its planned assertion, because `compareTrace` did not read `colorMap`. No load, syntax or fixture fault. The 4 tests that passed at RED pin behavior that already existed (the default comparison in both functions and a screen present on one side). The six `validateColorMap` failures were TypeErrors from an export that did not exist yet and were not the target.
- **GREEN:** `trace.js` gained the two options and the validator; `npx vitest run src/test-utils/trace.test.js` 24 passed.
- **REFACTOR:** none needed.
- Evidence files are in `.gsd/tdd-evidence/06-03/` (self-ignored).

## Files Created/Modified

- `src/content/copy.js` - eleven new `PLAY` keys and the `SETTINGS` export
- `src/content/copy.test.js` - `VIEW_FILES` and `VIEW_TEXT`, eight owned phrases, five function samples, the Phase 6 wording block, the new strings in the typography list
- `src/test-utils/trace.js` - `colorMap`, `unordered`, `validateColorMap`
- `src/test-utils/trace.test.js` - new, 24 tests on made-up traces and screens
- `src/ui/tokens.js` - two comments reworded (no value or export changed)

## Decisions Made

- The ownership tests read raw file text, comments included, the way they always have for `App.jsx`. Later plans that add files under `src/layout` or `src/ui` must keep owned phrases out of comments too.
- `validateColorMap` counts an unmapped recorded color as wanting itself. The journal color is the only sign of a line's type in a recorded step, so two recorded colors that end up wanting one current color would let a wrong line type go unseen, whether or not both have entries.
- The mismatch message with a map names all three colors (`legacy X wants Y vs current Z`); the message without a map is unchanged.
- An unordered screen is compared as a sorted list with the same length and index checks, which is a multiset comparison: a lost or doubled run is still reported.
- `VIEW_FILES` walks subfolders of `src/layout` and `src/ui`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Two comments in `src/ui/tokens.js` spelled the owned phrase "Large text"**
- **Found during:** Task 1 (first run of the widened ownership tests)
- **Issue:** The plan adds `'Large text'` to the owned list and has the ownership tests read every non-test file under `src/ui`. `src/ui/tokens.js` (plan 06-02, same wave) had two comments that named the setting as "Large text", so `no view file holds a copy of "Large text"` failed. It was the only failure.
- **Fix:** Reworded both comments to "the large-text setting". Comments only; no value or export changed. The test was left as the plan wrote it (raw text, comments included), which matches how `App.jsx` has always been read.
- **Files modified:** `src/ui/tokens.js` (outside this plan's `files_modified`)
- **Verification:** `npx vitest run src/content src/ui` passed (539 tests) after the change.
- **Committed in:** `5174eb3`, a separate commit so that the Task 1 commit lists only its two files.

**2. [Process] Task 2 has two commits, not one**
- **Found during:** Task 2
- **Issue:** The plan gives Task 2 a single commit holding both files; the TDD reference the executor follows requires the failing tests to be committed before the implementation.
- **Fix:** RED `59d23d9` (the test file), then GREEN `f8eb28f` under the plan's commit message (the comparator). Each lists only files the task names. The plan's message has the type `test`, so the GREEN commit is a `test(06-03)` commit, not a `feat(06-03)` one; `trace.js` is test support code.
- **Verification:** `git show --stat` for both commits.

**3. [Rule 2 - Missing check] `validateColorMap` also reports a collision with an unmapped recorded color**
- **Found during:** Task 2 (writing the tests)
- **Issue:** The plan asks for one problem per current color that two recorded colors map to. Read only over the map's entries, `{ a: 'b' }` with recorded colors `a` and `b` would pass, yet both colors would then want the current color `b`.
- **Fix:** Each recorded color's wanted color is its entry, or itself when it has none, and the collision check runs over those. An entry that keeps its color is still fine.
- **Files modified:** `src/test-utils/trace.js`, `src/test-utils/trace.test.js`
- **Verification:** `src/test-utils/trace.test.js#reports a mapped color that lands on a recorded color with no entry`
- **Committed in:** `59d23d9` (test), `f8eb28f` (implementation)

---

**Total deviations:** 3 (1 blocking fix in a neighboring file, 1 process, 1 added check)
**Impact on plan:** None on scope. The interfaces in the plan are as written. Plan 06-07's planned call, `validateColorMap(JOURNAL_COLOR_MAP, <every journal color in fixture.curated>)` with eight distinct targets, returns `[]` under the stricter rule.

## Issues Encountered

- **The Edit tool rewrote `src/content/copy.js` with CRLF line endings.** The repository sets `eol=lf`. The file was normalized back to LF before staging, and later edits to tracked files were made with small Node scripts. `git ls-files --eol` shows `w/lf` for all five files.
- **Test titles renamed.** With the ownership tests reading every view file, two titles that said "App.jsx" now say "no view file holds a copy of ..." and "the view renders from the copy module and keeps the build id". The two card-label blocks keep their titles.

## Known Stubs

None. No screen reads the new strings yet, by design: plans 06-05 and 06-07 onward render them.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plans 06-05 and 06-07 can import `PLAY.passTo`, `PLAY.passPrefix`, `PLAY.lastTurn`, `PLAY.pilgrims`, `PLAY.trapped`, `PLAY.chipName` and `SETTINGS`.
- Plan 06-07 can pass `colorMap` and check it with `validateColorMap`; plan 06-21 can pass `unordered: ['board']`.
- Any plan that adds a file under `src/layout` or `src/ui`: keep the owned phrases out of the file, comments included, or `npm test` fails.
- LAY-05 and LAY-04 are listed in `requirements-completed` because the template copies the plan's field. Neither is finished: LAY-05 needs the button and the handoff on screen, LAY-04 needs the rendered-color layers.
- All wording is the UI-SPEC default and can change at the D-24 sign-off (plan 06-28), in `copy.js` only.

## Self-Check: PASSED

- FOUND: src/content/copy.js, src/content/copy.test.js, src/test-utils/trace.js, src/test-utils/trace.test.js
- FOUND commits: 5174eb3, 6d07e86, 59d23d9, f8eb28f (all ancestors of HEAD)
- Commit count measured from the ledger: `git rev-list --count d6f300e..HEAD` = 4

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
