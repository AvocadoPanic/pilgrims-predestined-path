---
phase: 07-your-translation-even-offline
plan: 10
subsystem: content-ui
tags: [bible, translation, read-in-context, links, react, vitest, playwright, question-card]
requires:
  - phase: 07
    provides: "07-05: translations.js registry, NET_LINK, verseText and the verse block and inline quote this plan adds links to; 07-08: the BIBLE copy export; 07-01: BOOKS (28 book names to USFM codes)"
provides:
  - "src/content/translations.js: READERS (28 books to BSB slug and NET name), READER_HOSTS, readLink(id, loc)"
  - "A Read in context row under the verse label in Go deeper, and an inline link after the Romans 9:16 quote, both with target _blank, rel noopener noreferrer, data-read-link and the accessible name 'Read in context: {Reference}, on {host}'"
  - "copy.js BIBLE.readInContext and BIBLE.readInContextName"
  - "Build allow-list entries for https://biblehub.com/bsb/ and https://ebible.org/kjv/"
affects: [07-11 needs-internet label beside these links, 07-12 credits, 07-13 NET caps gate, 07-15 per-translation overflow re-run]
actuals:
  tokens: 14500
  tasks: 2
  commits: 3
plan_head_before: 35a99b19ceb6792f79bccead61fde64039751ebd
plan_head_after: be7004365e82e251a9f66553e199b58c679decbf
tech-stack:
  added: []
  patterns:
    - "Every external chapter href comes from one closed table keyed by translation id and book name; a loc that does not match the reference grammar, an unknown book or a chapter below 1 yields null and no anchor renders"
    - "One readAnchor helper in QuestionCard.jsx builds both the row link and the inline link, so the card source holds exactly two anchors (the NET label and the read link)"
key-files:
  created: []
  modified:
    - src/content/translations.js
    - src/content/translations.test.js
    - src/QuestionCard.jsx
    - src/QuestionCard.test.jsx
    - src/content/copy.js
    - src/content/copy.test.js
    - src/build-output.test.js
    - e2e/checks/translation.mjs
key-decisions:
  - "BSB read links go to the Bible Hub chapter page (D-22, user choice of 2026-12-19), not the Berean sites, which have no chapter pages. berean.bible stays in the BSB credits (plan 07-12)."
  - "readLink accepts a reference as '{Book} {chapter}' with an optional ':{verse}' or ':{verse}-{verse}' part and a chapter with no leading zero; anything else is null. The verse never enters the URL."
  - "The underline offset (2px) and thickness (1px) are hairline decoration, so the card's scale-unit test exempts those two declarations the way it exempts 1px and 2px borders."
requirements-completed: [BIB-02]
coverage:
  - id: D1
    description: "Each Go deeper verse block has a 'Read in context' row to the chapter on the reader for the picked translation (BSB Bible Hub, KJV eBible, NET netbible.org), 44u tall, with target _blank, rel noopener noreferrer, data-read-link and the name 'Read in context: {Reference}, on {host}'"
    requirement: BIB-02
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the Read in context row under the verse label (BIB-02, D-08, D-22, T-07-17, T-07-18)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs translation (52 checks, default and pick parts)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The closed reader table gives every one of the 99 card references a link of the right shape in all three translations; an unknown id (including esv), unknown book, chapter 0, non-numeric chapter or injected text gives null"
    requirement: BIB-02
    verification:
      - kind: unit
        ref: "src/content/translations.test.js#readLink: the Read in context chapter links (BIB-02, D-08, D-22, T-07-17)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The inline Romans 9:16 quote is followed by a space and an inline 'Read in context' text link; cite-only references, quotes missing from the store and non-scripture quotes carry none"
    requirement: BIB-02
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the inline Read in context link after the Romans 9:16 quote (BIB-02, D-08, UI-SPEC 'Inline quote')"
        status: pass
    human_judgment: false
  - id: D4
    description: "The built bundle passes its URL allow-list with exactly https://biblehub.com/bsb/ and https://ebible.org/kjv/ added (netbible.org came with 07-05)"
    requirement: BIB-02
    verification:
      - kind: unit
        ref: "src/build-output.test.js (no built html, css or js file holds a URL beyond the allowed list)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The wording lives in copy.js: exact strings, no banned typography or retired phrases, in the copy-wide scan, and QuestionCard.jsx holds no literal copy of 'Read in context'"
    requirement: BIB-02
    verification:
      - kind: unit
        ref: "src/content/copy.test.js (the read-in-context link wording; QuestionCard.jsx draws the read-in-context words from BIBLE)"
        status: pass
    human_judgment: false
duration: 23 min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 10: Read in context links to each translation's reader Summary

**Wherever verse words show on a card, a "Read in context" link now opens that chapter on the reader for the picked translation (BSB on Bible Hub, KJV on eBible, NET on netbible.org), with every href built from one closed table and none from stored or typed text.**

## Performance

- **Duration:** 23 min (about 19:52 to 20:15 local)
- **Tasks:** 2 of 2
- **Commits:** 3 task commits (Task 2 is a RED and a GREEN commit)
- **Files:** 8 modified, none created

## Accomplishments

- `src/content/translations.js`: `READERS` (the 28 book names to a BSB slug and a NET name, "psalms" and "Psalms" for Psalm), `READER_HOSTS`, and `readLink(id, loc)`. The loc is parsed with a strict reference pattern; the book must be an own key of both `READERS` and `BOOKS`; the chapter is a positive integer with no leading zero. BSB: `https://biblehub.com/bsb/<slug>/<chapter>.htm`. KJV: `https://ebible.org/kjv/<USFM><chapter>.htm` with two digits, three for Psalm. NET: `https://netbible.org/bible/<Name>+<chapter>`. No esv key (D-21).
- `QuestionCard.jsx`: one `readAnchor(translation, loc, style)` helper builds both links. The verse block gets a row under the label line (inline-flex, centered, 44u minimum height, Label size, TEXT, underlined). The Romans 9:16 inline quote ends `(Romans 9:16 (ABBR))`, a space, then the text link (no row height). A reference missing from the store, a cite-only segment and any non-scripture quote get no link.
- `copy.js`: `BIBLE.readInContext` and `BIBLE.readInContextName(ref, host)`.
- `build-output.test.js`: `https://biblehub.com/bsb/` and `https://ebible.org/kjv/` join the allow-list, with a comment naming the decisions (D-08, D-22), not the URLs.
- `e2e/checks/translation.mjs` now checks the read link's table href, target, rel, hook, accessible name, underline and 44u row height in the NET default part, and the KJV read href in the pick part.

## Task Commits

1. **Task 1 (tracer): link table, verse block row, allow-list, tests** - `2ef1070` (feat)
2. **Task 2 RED: inline read link tests** - `5f73fbc` (test)
3. **Task 2 GREEN: inline link and copy checks** - `be70043` (feat)

**Plan metadata:** the docs commit that follows this file.

## Verification

- Tracer gate: `npx vitest run src/content/translations.test.js src/QuestionCard.test.jsx src/content/copy.test.js src/build-output.test.js` passed (414 tests) before the Task 1 commit and was the verify for the tracer.
- Task 2 verify `npx vitest run src/QuestionCard.test.jsx src/content`: 13 files, 890 passed.
- `npm test`: 78 of 79 files passed, 2775 tests passed, 1 skipped. The one failure was a 5000 ms timeout in `src/layout/playScreen.test.jsx` ("mounts the empty status region exactly once ...") while the full suite ran in parallel; the file run alone passed 70 of 70. It is a load timeout in a file this plan does not touch.
- `node e2e/run.mjs translation card`: translation 52 checks, card 129 checks, E2E OK. `node e2e/run.mjs overflow`: 597 checks, E2E OK (the deeper panel is taller by the 44u row; every overflow part still passed).
- Acceptance: `grep -c "data-read-link" src/QuestionCard.jsx` prints 1 (at least 1); `grep -c "https://biblehub.com/bsb/" src/build-output.test.js` prints 1; translations.test.js covers all 99 references by 3 shape patterns plus the Romans 9:22, 1 Timothy 2:4, Psalm and Ezekiel cases and the null cases.
- Live reader checks were not run (the gate is shape only, per the plan). The URL patterns are the ones research Item 4 verified on 2026-12-18; I did not re-check them and did not go near any bot protection.

## TDD Gate Compliance

- RED (`5f73fbc`): the 4 positive behavior tests (a read link after the inline quote in bsb, kjv and net; its inline style) failed by the real vitest run on the planned assertion (`expected [] to have a length of 1 but got +0`, and no anchor found to read a style from). The three negative cases (cite-only, missing verse, non-scripture) passed already because they assert absence; the missing-feature signal is the four failures. No classifier record was written: the plan is `type: execute` and `workflow.tdd_mode` is not set, as in 07-04 and 07-05.
- GREEN (`be70043`): all pass. REFACTOR: none.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Existing card tests that forbade any extra anchor**
- **Found during:** Task 1
- **Issue:** "bsb and kjv: no anchor anywhere on the card" and "the card holds one anchor ... one href" (07-05) are false by design once the read link exists; the NET-label test counted every anchor in the block.
- **Fix:** The NET-label test filters out `data-read-link` anchors; the bsb and kjv test now expects exactly the one read link; the source test now expects two anchors and two `href=` in `QuestionCard.jsx` (`href={NET_LINK}` and `href={href}` from `readLink`), a stricter check that no href is built from quote or answer text, and that the only hrefs on a card are the NET label or a `readLink` URL.
- **Files modified:** src/QuestionCard.test.jsx
- **Committed in:** 2ef1070

**2. [Rule 1 - Bug] Scale-unit scan flagged the underline decoration**
- **Found during:** Task 1
- **Issue:** `text-underline-offset:2px` and `text-decoration-thickness:1px` (UI-SPEC values, plain numbers React renders in px) failed the "no padding, margin, ... in pixels" test, because the bsb deeper state now holds a link.
- **Fix:** The test exempts those two declarations as hairline decoration, the same way it exempts 1px and 2px borders.
- **Files modified:** src/QuestionCard.test.jsx
- **Committed in:** 2ef1070

**3. [Rule 3 - Blocking] The copy-wide scan needs sample arguments for a new function**
- **Found during:** Task 1
- **Issue:** `copy.test.js` throws for a copy function with no `FUNCTION_SAMPLES` entry, and the BIBLE key list assertion named only two keys.
- **Fix:** Added a `readInContextName` sample and extended the key list. The plan lists copy.test.js under Task 2; it had to move into Task 1 so that commit stayed green.
- **Files modified:** src/content/copy.test.js
- **Committed in:** 2ef1070

**4. [Rule 1 - Bug] The e2e translation group counted one anchor**
- **Found during:** Task 1 (before running e2e)
- **Issue:** The default part asserted the NET label is the only anchor on the open card and the pick part asserted zero anchors in the KJV block.
- **Fix:** Both now exclude `data-read-link` anchors and add the read link's own checks. The file is not in the plan's list.
- **Files modified:** e2e/checks/translation.mjs
- **Committed in:** 2ef1070

**5. [Rule 1 - Bug] A comment held the owned phrase**
- **Found during:** Task 2
- **Issue:** Two comments in `QuestionCard.jsx` quoted "Read in context", which the new no-literal-copy test forbids in that file.
- **Fix:** Reworded both comments.
- **Committed in:** be70043

**Total deviations:** 5 auto-fixed (4 bug, 1 blocking). **Impact:** none on scope; two extra files (copy.test.js moved earlier, e2e/checks/translation.mjs) were touched to keep each commit green.

## Decisions Made

- `readLink` accepts an optional verse part (`:22` or `:22-24`) and ignores it, so a future ranged reference still resolves to its chapter; a chapter with a leading zero or a sign is refused.
- The read link row is a plain div holding the anchor, so the anchor itself is the 44u inline-flex target.
- The row is absent whenever no verse words are shown (missing from the store, or no verse on the card), because a link to a chapter beside no quoted words has nothing to follow.

## Issues Encountered

- The full `npm test` run produced one load-related timeout in `playScreen.test.jsx`; see Verification. The brief's unrelated working-tree changes (Phase 6 plan files, `06-CONTEXT.md`, `.claude/plans/`, `.planning/intel/`) were left alone.

## Known Stubs

None.

## Threat Flags

None beyond the plan's register. T-07-17 (href construction): mitigated by the closed `READERS` table, the strict reference pattern, own-key checks, and tests over all 99 references plus injected text. T-07-18 (tabnabbing): every `target="_blank"` anchor carries `rel="noopener noreferrer"` (the card source test counts two of each), and the two new hosts are listed deliberately in the build allow-list.

## Next Phase Readiness

Plan 07-11 can add the "(needs internet)" label beside both link kinds using `data-read-link` as the hook. Plan 07-12 should keep berean.bible in the BSB credits, since the BSB chapter link goes to Bible Hub (D-22). Plan 07-15's per-translation overflow re-run should include the 44u row in the deeper panel.

## Self-Check: PASSED

- FOUND: src/content/translations.js (readLink, READERS, READER_HOSTS), src/QuestionCard.jsx (data-read-link), e2e/checks/translation.mjs
- FOUND commits: 2ef1070, 5f73fbc, be70043
