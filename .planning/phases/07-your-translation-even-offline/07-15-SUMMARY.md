---
phase: 07-your-translation-even-offline
plan: 15
subsystem: pwa-offline
tags: [pwa, precache, offline, workbox, playwright, overflow, docs]
requires:
  - phase: 07
    provides: "07-03 and 07-04: the e2e offline group and its harness options; 07-08: the --translation flag; 07-11: the offline label store; 07-12: the credits sheet; 07-13: the all-cards render test"
provides:
  - "vite.config.js includeAssets: favicon.svg and apple-touch-icon-180x180.png join the precache"
  - "src/build-output.test.js: the two icons are in the precache list, and every QUESTIONS and POOL card id plus all 99 stored verses of bsb, kjv and net are found inside a script the sw.js list names"
  - "e2e offline group part whole-game (laptop and phone): reload with the network off, every same-origin request answered by the worker, every precached URL fetched in the page with status 200 and the built byte length, every font face loaded, a seeded game with a verse card in BSB, KJV and NET, credits from Settings and from setup"
  - "e2e overflow group also runs the longest card that shows a difference note, chosen by its own rendered length in the run's translation"
  - "docs/PWA.md: sections for ppp:translation, ppp:large and ppp:offline-note, standing rule 6 rewritten, a dated font line under the seed rehearsal record"
affects: [07-16 and 07-17 (two-deploy and live checks read the precache), phase verification]
actuals:
  tokens: 9600
  tasks: 2
  commits: 2
plan_head_before: 33fc7134961d67d6c192be74335e7f2fe5bb94e3
plan_head_after: 9ac9a96de32648373972dd3cee43a9ee3a7ebb65
tech-stack:
  added: []
  patterns:
    - "Offline proof as a four-link chain: ids and verses in a precached script (build test), every precached URL served by the worker offline (browser), every card rendered in each translation (unit), one seeded browser game in all three translations"
    - "After a reload under Playwright's offline emulation the page is toggled offline again so navigator.onLine is false, as it is in a real offline browser"
key-files:
  created: []
  modified:
    - vite.config.js
    - src/build-output.test.js
    - e2e/checks/offline.mjs
    - e2e/checks/overflow.mjs
    - docs/PWA.md
key-decisions:
  - "The built byte length is read from the e2e server (Node fetch of each listed URL), because the run harness does not hand a group the dist folder and run.mjs is outside this plan's file list. The server returns the dist file unchanged, so the length is the built file's size."
  - "The difference-note card was added to overflow part (d) only (4 presets, Large text), not to the sound parts (e) and (f), to keep a 15 minute group from growing much while still putting a whole-verse block and a note on screen together."
  - "Requests that fail with ERR_ABORTED during the reload are not counted as failures (an in-flight request of the page being replaced); every other failure, and every same-origin response not from the worker, fails the check."
requirements-completed: [PWA-03]
coverage:
  - id: D1
    description: "favicon.svg and apple-touch-icon-180x180.png are in the precache beside every woff2 and every assets/*.js file, with sw.js, scope, manifest id, cleanupOutdatedCaches and prompt mode unchanged"
    requirement: PWA-03
    verification:
      - kind: unit
        ref: "src/build-output.test.js#favicon.svg and apple-touch-icon-180x180.png are in the precache, and every listed file is in the build"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs offline (whole-game: the precache list names the built files, including the two icons; the two icons are served offline)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every question card id and all 99 stored verses of bsb, kjv and net are inside an assets/*.js file named in the sw.js precache"
    requirement: PWA-03
    verification:
      - kind: unit
        ref: "src/build-output.test.js#every question card id and every stored verse of bsb, kjv and net is inside a script named in the precache"
        status: pass
    human_judgment: false
  - id: D3
    description: "With the network off after one visit, every same-origin request of the reloaded page comes from the service worker, every precached URL is served with status 200 and the built byte length, and all self-hosted font faces load"
    requirement: PWA-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs offline (whole-game laptop and phone; 123 checks)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Offline, a seeded game reaches a verse card in BSB, then KJV, then NET after Settings picks, each with its words and its label line; the credits sheet opens from Settings and from setup with three notices, the ESV line and the offline label on every link"
    requirement: PWA-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs offline (whole-game laptop and phone)"
        status: pass
      - kind: unit
        ref: "src/QuestionCard.allCards.test.jsx (every card in each translation, Go deeper open)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The long-card overflow backstop with whole verses passes in the KJV and the NET, including the longest card that carries a difference note"
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs overflow --translation kjv; node e2e/run.mjs overflow --translation net (648 checks each, E2E OK)"
        status: pass
    human_judgment: false
  - id: D6
    description: "docs/PWA.md documents the three Phase 7 keys, states what the precache now holds and corrects the font note"
    verification:
      - kind: other
        ref: "grep -c for ppp:offline-note, ppp:translation and ppp:large in docs/PWA.md (each 1 or more)"
        status: pass
    human_judgment: false
  - id: D7
    description: "A tapped external link while offline opens the browser's own offline page, and the (needs internet) labels wrap at 320 by 568 with Large text while offline"
    verification: []
    human_judgment: true
    rationale: "The browser's own offline page cannot be opened or asserted by Playwright (it is browser chrome, not page content), so no check was invented. The 320 by 568 Large text wrap is covered by the overflow group (online) and the credits-fit part of the translation group, but not with the offline labels showing; see Issues Encountered."
duration: 51 min
completed: 2026-12-20
status: complete
---

# Phase 7 Plan 15: Whole game offline Summary

**After one visit the whole game works with the network off: icons join the precache, the build test proves every card id and all 297 stored verses ship in a precached script, and Chrome plays a seeded game offline in BSB, KJV and NET with every precached URL served by the worker.**

## Performance

- **Duration:** about 51 min (most of it three overflow runs of about 15 min each)
- **Started:** 2026-12-20T02:49:43Z
- **Completed:** 2026-12-20T03:40Z
- **Tasks:** 2 of 2
- **Files modified:** 5 (no files created)

## Accomplishments

- `vite.config.js`: `includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png']`. Only files are added; the globs, `sw.js`, scope, manifest id, `cleanupOutdatedCaches` and prompt mode are unchanged.
- `src/build-output.test.js`: two new cases. One requires both icons, `index.html` and every listed file to exist in the build. The other reads every `assets/*.js`, requires each to be in the precache set, and requires each of the 58 card ids and each of the 99 stored verses of bsb, kjv and net to appear in the joined script text (raw, JSON-escaped, and `\uXXXX` forms). Failure messages list card ids, or the translation and references, never verse text.
- `e2e/checks/offline.mjs` part `whole-game` (laptop, then phone): reads the `sw.js` list and the built size of each URL from the server; goes offline and reloads; requires every same-origin response `fromServiceWorker()`, nothing outside the origin and no failed request; fetches all 17 precached URLs from inside the page and requires 200, the built length and a worker response for each; loads every `document.fonts` face; plays a seeded game to a verse card in BSB, picks KJV then NET in Settings and checks each next card's `data-verse-translation`, words and label line; opens the credits from Settings and, after a reload, from setup, with three notices equal to `NOTICES`, one ESV link-out and the offline label after every link. The group went from 69 to 123 checks.
- `e2e/checks/overflow.mjs`: the longest card that shows a "Where translations differ" note, ranked by its own text plus the stored verse of the run's translation plus the note, is run through part (d) (four presets, Large text) in addition to the two existing cards. Part (d) went from 100 to 150 checks.
- `docs/PWA.md`: sections "Bible translation preference", "Large text preference" and "Offline note" in the existing per-key style; rule 6 now says what the precache holds and how it is checked; the line about Large text no longer says it is unstored; a dated line under the seed rehearsal record says all woff2 files are precached and `fontMissesOffline` now reads 0 (the 2026-10-04 record is untouched).

## Task Commits

1. **Task 1 (tracer): icons in the precache, build proof, offline whole-game run, overflow re-runs** - `9ac9a96` (feat)
2. **Task 2: PWA notes** - `0cf850b` (docs)

Task 2 was committed first, while the first overflow run was still going, because it touches only docs. Tracer gate: `npx vitest run src/build-output.test.js src/QuestionCard.allCards.test.jsx` (35 passed) and `node e2e/run.mjs offline` (123 checks) passed, and the offline group failed as intended when `includeAssets` was emptied (the build test failed on `favicon.svg in the precache` and the offline group failed its icon and fetch checks); the file was restored byte for byte.

## Verification

- `npx vitest run src/build-output.test.js src/QuestionCard.allCards.test.jsx`: 2 files, 35 tests passed.
- `node e2e/run.mjs offline`: 123 checks, E2E OK.
- `node e2e/run.mjs overflow --translation kjv`: 648 checks, E2E OK. `node e2e/run.mjs overflow --translation net`: 648 checks, E2E OK. A baseline NET run before my change to the group passed too (597 checks).
- `npm test`: 84 files, 2912 passed, 1 skipped.
- Acceptance: `grep -c "includeAssets" vite.config.js` prints 1; `grep -c "favicon.svg" src/build-output.test.js` prints 2; `grep -c` of `ppp:offline-note`, `ppp:translation` and `ppp:large` in `docs/PWA.md` each print 1; rule 6 no longer says offline completeness belongs to a later phase.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Offline emulation leaves navigator.onLine true after a reload**
- **Found during:** Task 1, first offline run
- **Issue:** after `page.reload()` with `context.setOffline(true)`, the new document reports `navigator.onLine === true` (measured: `data-online` "true"), so the credits sheet showed no `(needs internet)` labels. A real offline browser reports false at load, so this is the emulation, not the product.
- **Fix:** an `offlineAgain` helper switches the emulation off and on after each reload, so the open page gets its offline event, then waits for `data-online` "false". The reload and every request under test still happen with the network off.
- **Files modified:** e2e/checks/offline.mjs
- **Committed in:** 9ac9a96

**2. [Rule 2 - Missing critical] The overflow re-run had no card with a difference note**
- **Found during:** Task 1, step 4
- **Issue:** the group's longest card (fixed.rome) and the tallest tagged card carry no difference note, so the plan's "whole-verse block and a difference note" case was not on screen in any translation. The existing card choice did not depend on BSB lengths (card length counts the card's own text, and the verse adds 70 to 160 characters to a card of 2,000 to 5,000), so no selection fix was needed, only this added card.
- **Fix:** `diffNoteKey` picks the longest note-carrying card by its own length in the run's translation (fixed.scripture in BSB, KJV and NET) and runs it in part (d).
- **Files modified:** e2e/checks/overflow.mjs
- **Committed in:** 9ac9a96

**Total deviations:** 2 auto-fixed (1 blocking, 1 missing critical). **Impact:** none on product code; both are test-side.

## Issues Encountered

- **Backstops not fully closed.** 07-11 left two backstops to this plan.
  1. The 320 by 568 Large text offline wrap of the "(needs internet)" labels is NOT covered. The overflow group never goes offline, and the offline group's whole-game part runs at laptop and 390 by 844 phone widths without Large text. The credits-fit part of the translation group is online. The labels are ordinary inline text with `overflow-wrap`, and credits-fit shows the credits body scrolling without sideways overflow online, but nothing measures the labels' own wrap at 320 wide offline. This stays open for the 07-16 sign-off or a later check.
  2. The browser's own offline page on a tapped external link cannot be automated (it is browser chrome, not page content). No check was invented. It is recorded as the human-judgment deliverable D7.
- Known flakes did not fire: `scenery.test.js` and the `playScreen.test.jsx` status-region case passed in the full `npm test` run, and no e2e run crashed.
- The overflow group takes about 15 minutes per translation, so the three runs account for most of the duration. A baseline NET run was made first to confirm the group passed unchanged.
- The working tree's pre-existing untracked and modified files (Phase 6 plans, `.claude/plans/`, `.planning/intel/` and others) were left alone; the files owned by 07-14 were not touched.

## Known Stubs

None.

## Threat Flags

None. T-07-26 holds: only same-origin build output is precached, `includeAssets` adds two public files, `cleanupOutdatedCaches` is kept and no runtime caching was added. T-07-27 holds: the offline run records every request and requires same-origin ones from the worker, and the build test's URL allow-list is unchanged.

## Next Phase Readiness

07-16 and 07-17 can rely on the precache holding the two icons, every script and every font. The 07-17 live check should also request `favicon.svg` and `apple-touch-icon-180x180.png` from the live host. The offline label wrap at 320 by 568 with Large text is the one backstop still open.

## Self-Check: PASSED

- FOUND: vite.config.js, src/build-output.test.js, e2e/checks/offline.mjs, e2e/checks/overflow.mjs, docs/PWA.md
- FOUND commits: 0cf850b, 9ac9a96 (both ancestors of HEAD)
