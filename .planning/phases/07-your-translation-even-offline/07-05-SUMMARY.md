---
phase: 07-your-translation-even-offline
plan: 05
subsystem: content-ui
tags: [bible, translation, net, react, vitest, playwright, question-card]
requires:
  - phase: 07
    provides: "07-01: the BSB, KJV and NET verse stores keyed by card reference; 07-04: the play-screen slots and App ui fields this plan extends"
provides:
  - "src/content/translations.js: registry (bsb, kjv, net; NET the default), NET_LINK, isTranslation, verseText"
  - "Translation as App view state with the root hook data-translation"
  - "The verse block in the deeper panel and the inline Romans 9:16 quote read the current translation's words and label them with its abbreviation; the NET label links to netbible.org"
  - "Cite-only scripture references print the bare reference with no abbreviation (cardCiteLabel)"
  - "Build guard allows https://netbible.org and treats every BSB store verse as shipped on purpose"
  - "e2e translation group, part default"
affects: [07-08 picker and stored choice, 07-09 persistence, 07-10 read-in-context links, 07-12 credits, 07-13 NET caps gate]
actuals:
  tokens: 13400
  tasks: 2
  commits: 3
plan_head_before: 2fcf30865a51f60e66de1e19b5c98fd20144131f
plan_head_after: a980ff47d63f1ee5e8a9f301a1275cfb2da500ba
tech-stack:
  added: []
  patterns:
    - "Only the verses export of each store is imported, so each store's meta (with its source URLs) stays out of the bundle"
    - "A scripture record (src bsb) keeps its quote field for the Phase 4 and 5 sign-off checks; the card reads the store instead"
key-files:
  created:
    - src/content/translations.js
    - src/content/translations.test.js
    - e2e/checks/translation.mjs
  modified:
    - src/QuestionCard.jsx
    - src/QuestionCard.test.jsx
    - src/App.jsx
    - src/layout/shell.js
    - src/layout/shell.test.jsx
    - src/layout/playScreen.jsx
    - src/build-output.test.js
    - src/content/questions.test.js
    - src/content/pool.test.js
key-decisions:
  - "The NET link style sets color and underline only (offset 2px, thickness 1px as plain numbers); it sets no font size or weight, because the style scan forbids literal values and an anchor keeps its line's size and weight by default."
  - "An id that is not one of the three reads as the NET inside the card, so a bad prop never shows a missing-store card."
  - "A scripture record whose store has no text renders the bare citation with no data-verse-translation hook."
requirements-completed: [BIB-02, BIB-04]
coverage:
  - id: D1
    description: "A first-time player's Go deeper verse block shows the stored NET words with a (NET) label linked to netbible.org, opened in a new tab with noopener noreferrer"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the verse block follows the translation (BIB-02, BIB-04, D-06, D-09)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (12 checks)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Verse block and inline Romans 9:16 quote render the current translation's words with its abbreviation; a switch is a re-render with no game event"
    requirement: BIB-02
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#inline quotes and cite-only references follow the translation (BIB-02, D-12, UI-SPEC default 5)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Cite-only references print the bare reference; a reference missing from the chosen store prints the bare citation and never another translation's words; a card with no verse has no block, label or link"
    requirement: BIB-02
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx (cite-only, missing-verse and no-verse cases)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The root carries data-translation; the translation is App view state and never reaches the reducer, deck, seed or start handoff"
    requirement: BIB-02
    verification:
      - kind: unit
        ref: "src/layout/shell.test.jsx#data-translation is present when ui carries a translation and absent otherwise (D-09)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (root data-translation net)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The built bundle passes its URL allow-list with https://netbible.org added, and its stored-source-text check accepts every BSB store verse as shipped on purpose"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/build-output.test.js"
        status: pass
    human_judgment: false
duration: 48 min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 05: Cards speak a translation, NET by default Summary

**A card's Go deeper verse block and its one inline quote now read the stored words of the current translation (BSB, KJV or NET, NET by default) with the abbreviation after them, the NET label is a link to netbible.org, and a bare scripture reference no longer claims a translation.**

## Performance

- **Duration:** 48 min (about 22:35Z to 23:23Z)
- **Tasks:** 2 of 2
- **Commits:** 3 task commits (Task 2 is a RED and a GREEN commit)
- **Files:** 12 touched (3 created, 9 modified)

## Accomplishments

- `src/content/translations.js`: `TRANSLATION_IDS` (bsb, kjv, net), `DEFAULT_TRANSLATION` ('net'), `TRANSLATIONS` (abbreviations and the names Berean Standard Bible, King James Version, NET Bible), `NET_LINK`, an own-property `isTranslation` and `verseText(id, loc)`. It imports only the `verses` export of each store, so the stores' `meta` source URLs stay out of the bundle. No ESV entry (D-21).
- `App.jsx` holds `translation` as view state beside the big-type and Graphics settings and puts it on the `ui` object only; `rootProps` writes `data-translation`; `playScreen` passes it to `QuestionCard`. Nothing reaches the reducer, deck, seed or start handoff.
- `QuestionCard.jsx`: the verse block prints the store string untouched, labelled "{Reference} (ABBR)" with `data-verse-translation`; the NET abbreviation is an anchor (`https://netbible.org`, `target="_blank"`, `rel="noopener noreferrer"`, TEXT, underlined). The inline Romans 9:16 quote renders as `"{words}" (Romans 9:16 (ABBR))` in a span with the same hook. A cite-only scripture reference renders "(Acts 27:22)" in every translation, with no abbreviation, anchor or hook. A reference missing from the chosen store renders the bare citation alone. Non-scripture quotes and cites are untouched. `cardCiteLabel` is exported and also feeds the heresy and error row citations.
- `build-output.test.js`: `https://netbible.org` joins `ALLOWED_URL_TEXT`, and every BSB store verse is added to the shipped-quote set of the stored-source-text check.
- `e2e/checks/translation.mjs` (part default): a seeded phone game, first card opened to its deeper panel, 12 checks that the root says net, the block holds exactly the stored NET words, the label reads "{Reference} (NET)", the one anchor has the right href, target and rel, is underlined and keeps its line's size and weight, and no page error occurs.

## Task Commits

1. **Task 1 (tracer): registry, App state, verse block, root hook, guard, browser check** - `19e1adb` (feat)
2. **Task 2 RED: inline quote and cite-only cases** - `9c8df42` (test)
3. **Task 2 GREEN: translation-aware segments, cardCiteLabel** - `a980ff4` (feat)

**Plan metadata:** the docs commit that follows this file.

## Verification

- `npm test`: 75 files, 2565 passed, 1 skipped.
- `npx vitest run src/content/translations.test.js src/QuestionCard.test.jsx src/layout/shell.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx src/build-output.test.js` (Task 1 verify): 260 passed, 1 skipped.
- `npx vitest run src/QuestionCard.test.jsx src/content src/App.characterization.test.jsx src/App.flow.test.jsx` (Task 2 verify): 861 passed, 1 skipped.
- `node e2e/run.mjs translation card`: translation 12 checks, card 129 checks, E2E OK (run twice, before and after Task 2; the first translation run was before the style-scan fix, the second after).
- `node e2e/run.mjs overflow`: 597 checks, E2E OK. An earlier run of `translation card overflow` in one process ended with "Target crashed" inside overflow after translation and card had passed; overflow alone then passed in full, so the crash is a browser fault, not a card change.
- Acceptance: `grep -c data-verse-translation src/QuestionCard.jsx` prints 1, `grep -c "https://netbible.org" src/build-output.test.js` prints 1, `grep -c cardCiteLabel src/QuestionCard.jsx` prints 2; `git diff --quiet -- src/content/questions.js src/__fixtures__/legacy-trace.json src/game/rng.js` exits 0.

## TDD Gate Compliance

- RED (`9c8df42`): the plan's 10 behavior tests (inline quote in bsb, kjv and net; cite-only in all three; a quote missing from the kjv store; quiz option notes; `cardCiteLabel`) plus the updated "(Acts 27:22)" expectation failed by the real vitest run. Semantic assessment: each failed on the planned assertion, not on a setup fault. The old renderer printed the quote from the record's own `quote` field with the "(BSB)" suffix, so the expected store words and the "(Romans 9:16 (ABBR))" label were absent, and `cardCiteLabel` was missing from the module. The 152 other tests in the file passed. One RED case I first wrote against the wrong card (the Romans 9:16 quote sits in a Path of Election quiz option note, not its comparison body) was corrected before the commit. No classifier record was written: the plan is `type: execute` and `workflow.tdd_mode` is not set, as in 07-04.
- GREEN (`a980ff4`): all pass. REFACTOR: none.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Existing tests that read the BSB quote moved into Task 1**
- **Found during:** Task 1
- **Issue:** The plan lists `questions.test.js` and `pool.test.js` under Task 2, but their verse-block checks (`CITES[...].quote` looked up in rendered cards) break as soon as the verse block reads a store and the default is NET, which would leave Task 1's commit red.
- **Fix:** Task 1 sets `translation: 'bsb'` in those two files' render helpers and reads `verseText('bsb', loc)`; Task 2 only changed `pool.test.js`'s cite-label expectation to `cardCiteLabel`.
- **Files modified:** src/content/questions.test.js, src/content/pool.test.js
- **Committed in:** 19e1adb, a980ff4

**2. [Rule 1 - Bug] Comments that tripped the copy-ownership scan**
- **Found during:** Task 1 (`npm test`)
- **Issue:** My comments in `App.jsx` ("Large text") and `QuestionCard.jsx` ("Go deeper") contain owned UI phrases, which `copy.test.js` forbids in view files.
- **Fix:** Reworded both comments.
- **Committed in:** 19e1adb

**3. [Rule 1 - Bug] Link style tripped the style scans**
- **Found during:** Task 1 (`npm test`)
- **Issue:** `fontSize: 'inherit'` and `fontWeight: 'inherit'` fail `styleScan.test.js`, and `'2px'`/`'1px'` literals fail the card's scale-unit test.
- **Fix:** The link style sets only color and underline, with offset and thickness as plain numbers (React adds px). An anchor keeps its line's size and weight by default, which the e2e check confirms by computed style.
- **Committed in:** 19e1adb

**4. [Rule 1 - Bug] An old card test forbade any anchor**
- **Found during:** Task 1
- **Issue:** "the card holds no anchor element and no href" (T-04-02) is false by design now.
- **Fix:** Replaced with a stricter test: exactly one anchor in the source, its href is `NET_LINK`, target and rel are fixed, no state of the BSB or KJV card holds a link, and the NET card holds one only after the deeper panel opens, with every href equal to `NET_LINK`.
- **Committed in:** 19e1adb

**Total deviations:** 4 auto-fixed (3 bug, 1 blocking). **Impact:** none on scope.

## Decisions Made

- The inline Romans 9:16 quote lives in a Path of Election quiz option note (it is not in that card's deeper or comparison body), so it shows only in the quiz reveal; the tests read it there.
- `data-verse-translation` is omitted when a store lacks the reference, since no words of that translation are on screen.

## Issues Encountered

- The first combined e2e run (`translation card overflow`) ended with a Chrome "Target crashed" in overflow; see Verification.
- The brief's pre-existing unrelated working-tree changes (Phase 6 plan files, `06-CONTEXT.md`, `.claude/plans/`, `.planning/intel/`) were left alone.

## Known Stubs

None.

## Threat Flags

None. The only new external surface is the NET label link planned as T-07-09 (fixed href, `rel="noopener noreferrer"`); verse text renders as React text children (T-07-08, a test escapes markup in a doctored store); the URL allow-list gains only `https://netbible.org` (T-07-10).

## Next Phase Readiness

Plan 07-08 can replace the `translation` initialiser in `App.jsx` with the stored read and add the picker; 07-10 can add "Read in context" rows under the verse label and after the inline label; 07-13 gates every NET quotation count. Existing e2e groups still see the BSB-keyed card checks pass under the NET default, but the plan 07-08 harness should pin `ppp:translation` before first navigation as UI-SPEC says.

## Self-Check: PASSED

- FOUND: src/content/translations.js, src/content/translations.test.js, e2e/checks/translation.mjs
- FOUND commits: 19e1adb, 9c8df42, a980ff4
