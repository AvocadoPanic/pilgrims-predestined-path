---
phase: 07-your-translation-even-offline
plan: 12
subsystem: ui-credits
tags: [bible, credits, notices, offline, sheet, esv-link-out, react, vitest, playwright]
requires:
  - phase: 07
    provides: "07-05: translations.js registry and NET_LINK; 07-08: translationControl and the setup translation block; 07-09: the Settings group; 07-11: NeedsInternet and ui.online; 07-02: the verse terms README"
provides:
  - "translations.js NOTICES (three verbatim notices), CREDIT_LINKS (berean.bible, ebible.org, netbible.org, netbible.com) and ESV_LINK (the esv.org home page)"
  - "copy.js BIBLE.credits (button, title, intro, headings, ESV sentence and link text, close label)"
  - "src/layout/CreditsSheet.jsx: the Bible credits Sheet, three data-credits-section blocks in picker order and the one data-esv-link line"
  - "translationControl fourth element, the credits button (id {idPrefix}-credits-link, data-credits-link, aria-haspopup dialog, onCredits)"
  - "App state credits (null, setup or settings), actions onOpenCredits(from) and onCloseCredits, ui.credits; credits open counts as not at rest for the offline note"
  - "Credits stack above the Settings sheet in the phone, compact and wide play trees"
  - "Build guards: the allow-list gains the credits URLs; no built file holds the Crossway API host or an esv.org string other than the link-out"
affects: [07-13 NET caps gate, 07-14 and 07-15 (copy.js, translations.js and build-output.test.js owners), 07-16 and 07-17 sign-off sheet (notice wording)]
actuals:
  tokens: 60000
  tasks: 2
  commits: 3
plan_head_before: 2aeb9de70f7a226ba76f04e9da30da1ee96785fe
plan_head_after: 9f2397a20ae56e60fa584c7bcc4bfb2692d57420
tech-stack:
  added: []
  patterns:
    - "A second modal dialog rendered after the first in the same tree, so the browser stacks it above; its own boolean state beside ui.sheet so the sheet below stays open"
    - "Legal notice text kept in one registry module and asserted equal to the rendered panel and to a literal copy in the test"
key-files:
  created:
    - src/layout/CreditsSheet.jsx
    - src/layout/CreditsSheet.test.jsx
  modified:
    - src/content/translations.js
    - src/content/translations.test.js
    - src/content/copy.js
    - src/content/copy.test.js
    - src/layout/controls.jsx
    - src/layout/controls.test.jsx
    - src/layout/setupScreen.jsx
    - src/layout/playScreen.jsx
    - src/App.jsx
    - src/App.characterization.test.jsx
    - src/build-output.test.js
    - e2e/checks/translation.mjs
key-decisions:
  - "data-esv-link sits on the ESV anchor, not on its row: the plan's e2e line asks for the hooked element to carry the href, while the UI-SPEC says link row. The anchor is inside the row, so both readings find one element."
  - "The credits button stays enabled while an update applies (the picker buttons disable). Reading notices changes nothing, and a disabled button would hide the notices from a player waiting on an update."
  - "The setup credits sheet takes the setup root's Sound button as its extra, fixed at the same corner and with no id, so setup-sound-button keeps its id alone."
  - "Comments in view files say 'credits button' and 'credits sheet' instead of the owned phrase 'Bible credits', which the Task 2 OWNED list forbids in any view file."
requirements-completed: [BIB-03]
coverage:
  - id: D1
    description: "A Bible credits button sits under the picker on setup and in Settings (outlined, aria-haspopup dialog, ids setup-credits-link and settings-credits-link) and opens one credits sheet; the panel is not on the end screen and not on the question card"
    requirement: BIB-03
    verification:
      - kind: unit
        ref: "src/layout/controls.test.jsx (credits button cases) and src/layout/CreditsSheet.test.jsx (where the credits sheet is built)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (credits-setup and credits-settings parts)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Three sections in picker order, each notice equal to NOTICES, each with its link rows, then exactly one ESV link-out to https://www.esv.org/; no ESV notice, option, text or Crossway reference"
    requirement: BIB-03
    verification:
      - kind: unit
        ref: "src/layout/CreditsSheet.test.jsx, src/content/translations.test.js (notices literal, no esv id, no esv.js, fetch script has no Crossway host or Authorization key)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (credits-setup: notices equal NOTICES in the browser, one data-esv-link, one esv.org anchor on the page)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Opened from Settings the credits sheet is a second dialog above Settings; Escape, a scrim tap and Close each shut only it, Settings stays open and focus returns to settings-credits-link; from setup focus returns to setup-credits-link"
    requirement: BIB-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs translation (credits-setup Escape and focus; credits-settings phone and laptop, three ways out)"
        status: pass
      - kind: unit
        ref: "src/layout/CreditsSheet.test.jsx (credits renders after Settings in every layout, none for credits setup on a play screen)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every credits link has target _blank, rel noopener noreferrer and, while offline, the (needs internet) label; the text is bundled so the panel works offline"
    requirement: BIB-03
    verification:
      - kind: unit
        ref: "src/layout/CreditsSheet.test.jsx (offline label beside each credits link: five labels offline, none online)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The bundle allow-list gains exactly berean.bible, netbible.com, http://netbible.com and the esv.org link-out; no built file holds the Crossway API host and every esv.org string is the link-out"
    requirement: BIB-03
    verification:
      - kind: unit
        ref: "src/build-output.test.js (allow-list; no built file holds the Crossway API host, and every esv.org string is the credits link-out)"
        status: pass
    human_judgment: false
  - id: D6
    description: "At 320 by 568 with Large text the credits body scrolls inside its frame with Close pinned and in the window, nothing scrolls sideways and no notice is cut"
    requirement: BIB-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs translation (credits-fit part)"
        status: pass
    human_judgment: false
  - id: D7
    description: "The notice wording is correct against the publishers' own pages, in particular the drafted KJV sentence (Cambridge's online page was unreadable)"
    requirement: BIB-03
    verification: []
    human_judgment: true
    rationale: "The BSB and NET strings are verbatim from 07-RESEARCH Item 2. The KJV wording is a drafted sentence (research A6) that goes to the user on the D-13 sign-off sheet; no test can judge it against a primary source."
duration: 75 min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 12: Bible credits panel Summary

**One offline "Bible credits" sheet, opened from setup or Settings, prints the three verbatim notices (BSB, KJV with the UK Crown patent sentence, NET) with their publisher links and one closing "Read the ESV on esv.org" link-out, stacks above Settings, and is guarded by build tests so no ESV text or Crossway API reference can ship.**

## Performance

- **Duration:** about 75 min including the full vitest and browser runs
- **Tasks:** 2 of 2
- **Commits:** 3 (Task 1 tracer; Task 2 RED and GREEN)
- **Files:** 2 created, 12 modified

## Accomplishments

- `translations.js`: `NOTICES` (BSB, KJV and NET strings exactly as the plan and UI-SPEC print them, the NET one with the registered and copyright signs as `®` and `©` escapes), `CREDIT_LINKS` and `ESV_LINK`. Comments cite D-21, D-22 and D-23 by number, so `grep -c "https://www.esv.org/" src/content/translations.js` prints 1.
- `copy.js`: `BIBLE.credits` exactly as the contract.
- `CreditsSheet.jsx`: a `Sheet` named `credits` (title, close label and opener id `${from}-credits-link`). Intro, then for each translation id a `data-credits-section` block (accent heading, notice, 44u link rows each followed by `NeedsInternet`), separated by 1px DIVIDER rules, then the ESV sentence and one 44u link row with `data-esv-link` on the anchor. The ESV line has no heading, accent or section hook.
- `translationControl` gains `onCredits` and the credits button as its fourth element (Install button style; stays enabled while an update applies).
- `App.jsx`: `credits` state beside `sheet`; `openCredits(from)` settles motion; `closeSheet` also clears it; credits open is not at rest for the offline note. Both action sets carry `onOpenCredits` and `onCloseCredits`.
- `setupScreen.jsx` renders the sheet for `ui.credits === "setup"` (bottom on a phone, center when wide) with the root's Sound button as its extra. `playScreen.jsx` renders it after `settingsSheet` in the phone, compact and wide trees for `ui.credits === "settings"`, so it is the later modal and stacks above Settings.
- Guards: allow-list adds `https://berean.bible`, `https://netbible.com`, `http://netbible.com`, `https://www.esv.org/`; a build-output case fails on the Crossway API host, on any "crossway" text and on any esv.org string other than the link-out and its link text; `translations.test.js` pins the notice strings literally, the absence of an esv id, of `verses/esv.js` and of a Crossway host or Authorization header key in `scripts/fetch-verses.mjs`.
- e2e `translation` group: parts `credits-setup`, `credits-settings` (phone and laptop, Escape, scrim and Close) and `credits-fit` (320 by 568, Large text). Group total 95 checks.

## Task Commits

1. **Task 1 (tracer): tables, copy, button, sheet, App state, allow-list, browser check** - `d9c6d4f` (feat)
2. **Task 2 RED: failing tests for credits stacking above Settings and the D-21 guards** - `7c81ebe` (test)
3. **Task 2 GREEN: credits stack above Settings** - `9f2397a` (feat)

**Plan metadata:** the docs commit that follows this file.

## Verification

- Task 1 gate: `npx vitest run src/layout src/content src/App.flow.test.jsx src/App.characterization.test.jsx src/build-output.test.js` passed (28 files, 1198 tests) and `node e2e/run.mjs translation setup` passed (translation 72 checks, setup 144) before the Task 1 commit.
- Task 2: `npx vitest run src/layout src/content src/build-output.test.js` passed except the known `playScreen.test.jsx` status-region timeout (5000 ms in a parallel run); that file passes alone (70 tests). `node e2e/run.mjs translation phone wide`: translation 95, phone 424, wide 103, E2E OK. `node e2e/run.mjs offline`: 69 checks, E2E OK.
- `npm test`: 80 of 81 files passed; the one failure was `src/board3d/scenery.test.js` "places identical arrays on two builds" (5466 ms, a load timeout, not touched by this plan), which passes alone (18 tests).
- Acceptance: `src/layout/CreditsSheet.jsx` exists; `grep -c "https://www.esv.org/" src/content/translations.js` prints 1; the credits-setup and credits-settings parts pass.

## TDD Gate Compliance

- RED (`7c81ebe`): by the real vitest run, 2 of the new cases failed on the planned assertion in `CreditsSheet.test.jsx` (the credits sheet is absent after the Settings sheet when `ui.credits` is "settings", and the Settings credits sheet carries no Sound extra); and the browser group failed with a 5000 ms timeout waiting for `dialog[data-sheet="credits"][open]` after pressing the Settings credits button. The other new cases passed at RED because Task 1 had already built the sheet, the button, the tables and the allow-list (render content, ordering, ESV line, offline label, controls, notice literals, no-ESV guards, copy wording, the build guard), so they are regression guards and not RED evidence. No classifier record was written: the plan is `type: execute` and `workflow.tdd_mode` is not set, as in 07-04, 07-05, 07-10 and 07-11.
- GREEN (`9f2397a`): all pass. REFACTOR: none.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Existing picker tests assumed three buttons and three returned elements**
- **Found during:** Task 1 verify
- **Issue:** the credits button is a fourth button and fourth element, so 21 `controls.test.jsx` cases and the BIBLE key-list case in `copy.test.js` failed.
- **Fix:** `controls.test.jsx` now scopes its button reader to `data-translation-option` buttons and expects four parts (`label, group, help, credits`); `copy.test.js` lists `credits` among the BIBLE keys. Both files are in the plan's list for Task 2 only; the Task 1 verify needed them.
- **Committed in:** d9c6d4f

**2. [Rule 1 - Bug] Comments in view files held the phrase "Bible credits"**
- **Found during:** Task 1, before adding the Task 2 OWNED entries
- **Issue:** the OWNED list (Task 2) forbids the string in any view file, comments included.
- **Fix:** reworded comments in `App.jsx`, `controls.jsx` and `setupScreen.jsx` to "credits sheet" and "credits button".
- **Committed in:** d9c6d4f

**3. [Rule 2 - Missing critical] "no Authorization header" needed a precise check**
- **Found during:** Task 2
- **Issue:** `scripts/fetch-verses.mjs` line 14 says "no Authorization header is sent" in a comment, so a plain text match for the word would fail on honest code.
- **Fix:** the guard looks for an `authorization` key followed by a colon, and asserts every `headers: {...}` object holds only `'User-Agent': USER_AGENT`. No change to the script.
- **Committed in:** 7c81ebe

**Total deviations:** 3 auto-fixed. **Impact:** none on scope. The stacking render tests live in `CreditsSheet.test.jsx` (a listed file) and use `playScreen`, so `playScreen.test.jsx` was not touched.

## Decisions Made

- `data-esv-link` is on the anchor so the e2e and render checks read `href` from the element that carries the hook.
- The credits button is not disabled while `applying` is true.
- Setup's credits sheet reuses the setup Sound button style as its dialog Sound control, id-less.

## Issues Encountered

- `playScreen.test.jsx` "mounts the empty status region exactly once" timed out at 5000 ms in two parallel runs and passes alone, as the brief predicted. `scenery.test.js` timed out once in the full `npm test` run and passes alone.
- `node e2e/run.mjs ... --no-build` fails with "invalid URL" because no site is built; the groups were run with the default build.

## Known Stubs

None.

## Threat Flags

None. T-07-21 holds because the panel renders `NOTICES` and a render test, a literal-string test and an in-browser check all assert equality; the KJV wording still needs the user's D-13 look. T-07-22: every anchor carries `rel="noopener noreferrer"` and every href is a registry constant (test and e2e). T-07-23: no esv id, store or fetch step, and the build test finds no Crossway host and no esv.org text but the link-out.

## Next Phase Readiness

07-13 can add the NET caps gate; the notices and link text it may need to quote are in `translations.js`. 07-14 and 07-15 edit `copy.js`, `translations.js` and `build-output.test.js` after this plan. The 07-15 per-translation overflow re-run can open the credits sheet from either place (`#setup-credits-link`, `#settings-credits-link`). The KJV notice wording goes to the user on the D-13 sheet.

## Self-Check: PASSED

- FOUND: src/layout/CreditsSheet.jsx, src/layout/CreditsSheet.test.jsx
- FOUND commits: d9c6d4f, 7c81ebe, 9f2397a
