---
phase: 04-hard-questions-on-the-special-spaces
plan: 09
subsystem: content
tags: [character-cards, augustine, npnf, lady-geneva, queen-wisdom, signoff-sheet]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the first character batch (Brother Adam, John Knox, Martin Luther), the verifier, overlay and sign-off tooling (04-01 to 04-08)
provides:
  - QUESTIONS[74] Augustine (narrated), [90] Lady Geneva (first person), [108] Queen Wisdom (first person); all six character spaces now ask their own question
  - aug-pred pinned source (Augustine, On the Predestination of the Saints, NPNF series 1 vol. 5, CCEL), extractor, registry entry and extract
  - batch extras in scripts/signoff.mjs and BATCHES.characters, and the generated sheet 04-SIGNOFF-3-characters.md for all six character cards
affects: [04-10 character sign-off, 04-11 Castle of Rome, 04-12 Mount Sinai, 04-13 all-18 gates, 04-15 release gate]

actuals:
  tokens: 12650
  tasks: 2
  commits: 2
plan_head_before: 27c234def5e763da277105bf5cf383ffc485ff1f
plan_head_after: 799e2d90dd9f2ba0efe64a355a460338922d6aa6

tech-stack:
  added: []
  patterns:
    - "A plain-text source split by printed chapter headings with a known-answer run and a chapter-continuity check (aug-pred)"
    - "Sign-off batch extras: a change outside the cards printed as old and new wording beside each other"

key-files:
  created:
    - sources/extracts/aug-pred.json
    - .planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-3-characters.md
  modified:
    - scripts/fetch-sources.mjs
    - scripts/signoff.mjs
    - sources/registry.json
    - sources/README.md
    - sources/extracts/bsb.json
    - sources/extracts/dort.json
    - sources/extracts/hc.json
    - sources/extracts/wcf.json
    - src/content/questions.js
    - src/content/questions.test.js
    - src/content/verify.test.js
    - src/test-utils/verify.js

key-decisions:
  - "Augustine is quoted from the CCEL NPNF text only (chapter 19, plus WCF 3.5); the locator is the chapter number printed in that text, so the card reads 'Augustine, On the Predestination of the Saints 19 (NPNF)'"
  - "No Calvin year and no Aquinas on the Augustine card; the 'more than a thousand years before Calvin' figure rests on the NPNF date (428 or 429) and is put to the user as a sign-off question"
  - "Lady Geneva's Go deeper reads WCF 25.2 only from its own words (everyone who professes the true religion, with their children, not a named denomination) and never cites 25.6"
  - "The sheet asks nine questions: the plan's five, split so the 04-08 points (door-scene quip, unsourced last sentence of the Lutheran block, the John 6:44 quotation mark, sc reference-only) each get an answer"

requirements-completed: []

coverage:
  - id: D1
    description: "Landing on Augustine, Lady Geneva or Queen Wisdom opens that character's own card in the decided voice; with plan 04-08 all six character spaces ask their question"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "npx vitest run: 19 files, 576 passed, 1 skipped. READY is [8, 24, 35, 42, 65, 74, 90, 98, 103, 108]; voiceOffenders, shapeOffenders, toneOffenders, fairnessOffenders, quoteCountOffenders, retiredPhraseOffenders return []"
        status: pass
    human_judgment: true
    rationale: "Whether the quips are funny and the plain answers read right is the user's judgment at the 04-10 character sign-off."
  - id: D2
    description: "Augustine's only quoted words are verified against the NPNF text on CCEL; no Aquinas, Calvin-on-Augustine or unverified date is on the card"
    requirement: "QST-10"
    verification:
      - kind: other
        ref: "npm run sources:check: OK aug-pred 19, OK aug-pred 36, no DIFF/MISSING/FAIL; extractor invariants: 43 chapters in order, known answer inside chapter 19; verify.test.js Augustine test with a one-word negative control; questions.test.js checks the card's cited sources are aug-pred, wcf, dort"
        status: pass
    human_judgment: false
  - id: D3
    description: "Lady Geneva explains WCF 25.2's visible church and no card cites WCF 25.6"
    requirement: "ACC-03"
    verification:
      - kind: unit
        ref: "questions.test.js 'Lady Geneva explains ...'; verify.test.js 'WCF 25.6 is not cited'; editionOffenders rejects 25.6"
        status: pass
    human_judgment: true
    rationale: "Whether the explanation reads right is sign-off question Q4."
  - id: D4
    description: "The character batch sheet is generated from the shipped data for all six cards, shows the old and new Martin Luther description, and --check passes"
    requirement: "ACC-03"
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs characters --check, tracer --check and traps --check each print 'up to date'; the plan's sheet-completeness script prints 'sheet complete'"
        status: pass
    human_judgment: false

duration: about 25 minutes
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 09: Second Character Batch Summary

**Augustine (narrated, quoted only from the CCEL NPNF text), Lady Geneva (first person, with the WCF 25.2 visible-church explanation) and Queen Wisdom (first person) now ask their questions, and the character sheet for all six cards is ready for sign-off**

## Performance

- **Tasks:** 2 (Task 1 tracer, Task 2 auto), 2 task commits
- **Files:** 2 created, 12 modified (14 changed; the plan listed 12, see Deviations)
- **Verification:** `npx vitest run` 19 files, 576 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` exit 0, no DIFF, MISSING or FAIL; `node scripts/signoff.mjs characters --check`, `tracer --check` and `traps --check` all print "up to date"

## Accomplishments

- Added `extractAugPred` to `scripts/fetch-sources.mjs`. It reads the CCEL plain text of NPNF series 1 vol. 5 between the lower-case headings "a treatise on the predestination of the saints." and "a treatise on the gift of perseverance.", splits chapters 1 to 43 on their printed "Chapter N" lines (a wrapped title is skipped to the first blank line), cuts each chapter at the underline that precedes its footnote definitions, strips footnote markers such as [3484], and fails if the chapters do not run 1, 2, 3 in order or if there are not 43. The known answer ("between grace and predestination there is only this difference ... while grace is the donation itself") sits in chapter 19, which the NPNF text titles "In What Respects Predestination and Grace Differ". The raw download is 3,756,609 bytes with SHA-256 `bf3dd167...` (matches the research). The translator is recorded as Robert Ernest Wallis (the NPNF contents page marks this treatise as his), revised by B. B. Warfield; the CCEL print basis is 1886.
- Wrote the three cards. As committed (Go deeper, verse and talk-it-over lines are in `src/content/questions.js`):

| Space | Question | Quip | Plain answer | Grade (quip / answer) |
|---|---|---|---|---|
| 74 Augustine (narrated) | Didn't Calvin just invent all this? | Augustine wrote a whole book on this more than a thousand years before Calvin. Someone should check the dates. | No. Augustine taught more than a thousand years before Calvin that God's grace comes first and that God prepares it ahead of time. Calvin taught it too, but he did not start it. | 3.6 / 3.4 |
| 90 Lady Geneva (first person) | Are Calvinists the only ones going to heaven? | I am a city, not a club. The crowd around the throne comes from every nation and tribe, and nobody there is checking membership cards. | No. The church God gathers comes from the whole human race, and it is bigger than any one denomination, the Reformed churches included. Only God knows everyone who belongs to it. | 5.8 / 5.9 |
| 108 Queen Wisdom (first person) | Isn't it arrogant to claim to know God's secret plans? | I have been around since before the hills, and even I do not ask for the secret folder. I read the part God handed us. | It would be arrogant to claim to know God's secret plans, and the Reformed confessions say not to try. They point us to what God has told us in his Word, and ask us to teach it with care and humility. The secret things stay with him. | 3.9 / 4.8 |

  All six scored lines are under the 8.0 limit; no exceptions.
- Quotations (all through cite records): card 74 Augustine ch. 19 and WCF 3.5 ("without any foresight of faith or good works"), with Augustine ch. 36 cited for his reply to the Pelagian, verse Romans 8:29; card 90 Heidelberg Q54 ("out of the whole human race, from the beginning to the end of the world") and WCF 25.2 ("consists of all those, throughout the world, that profess the true religion, and of their children"), WCF 25.1, 25.2, 25.4 and 25.5 cited, verse Revelation 7:9; card 108 WCF 3.8 ("handled with special prudence and care") and Dort I.14 ("without vainly attempting to investigate the secret ways of the Most High"), WCF 3.8 and Dort III/IV.7 cited, verse Deuteronomy 29:29. No Institutes III.21 or III.22 cite, no WCF 25.6, no Aquinas, no Calvin year.
- Lady Geneva's Go deeper paragraphs 3 and 4 give the explanation the plan requires: the section's own words name everyone throughout the world who professes the true religion with their children, no denomination, and nothing in it limits the church to Reformed churches.
- `scripts/signoff.mjs`: batches may carry `extras` (label, where, old, new), printed in a "Changes outside the cards" section; `BATCHES.characters` covers spaces 8, 24, 42, 74, 90, 108 with `wordingQ: 'Q9'` and a `lastItem`. The old Martin Luther description ("Here I stand. Sola fide.", from the parent of the 850cd91 Task 2 commit) is held only in this script and the sheet; the new one is read from `copy.js` at run time.
- Sheet `04-SIGNOFF-3-characters.md` (74 KB, ends `Status: awaiting sign-off`) asks nine questions: Q1 Luther quotation source (keep quoting no Luther / allow the Small Catechism in Schaff's English / other), Q2 the new Luther board description, Q3 John Knox (no Knox quotation), Q4 Lady Geneva's WCF 25.2 explanation and plain answer, Q5 the Luther card's door-scene quip and the deliberately unsourced last sentence of the Lutheran block, Q6 the lone opening quotation mark on the John 6:44 verse block (Ephesians 2:1 offered), Q7 Augustine's sourcing, the "more than a thousand years" wording and the "did not agree on every detail" line, Q8 Queen Wisdom's "since before the hills" quip (Proverbs 8:25), Q9 any wording change on the six cards. Defaults on `approve` keep everything.

## Task Commits

1. **Task 1:** `0ff41ac` feat - Augustine card quoted from the NPNF text
2. **Task 2:** `799e2d9` feat - Lady Geneva and Queen Wisdom cards; character batch sheet

## Decisions Made

See key-decisions above. Items for the 04-10 character sign-off are the nine sheet questions. Two the user should weigh most:

1. The Augustine citation reads "Augustine, On the Predestination of the Saints 19 (NPNF)", with a bare chapter number. A "ch." in the label would read more clearly; that is a one-line change to `SOURCES['aug-pred'].label` and the registry, offered only if the user dislikes the bare number.
2. The phrase "more than a thousand years before Calvin" is true on any reckoning (the NPNF text dates the treatise 428 or 429; Calvin lived in the 1500s), but Calvin's dates are not in a pinned source. Q7 puts it to the user.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] No V5 edition rule or test for the new source**
- **Found during:** Task 1 (threat T-04-33 wants the named edition checked, and 04-08 set the precedent for fc and sc)
- **Issue:** `EDITION_RULES` in `src/test-utils/verify.js` named no required words for aug-pred, and nothing tested that Augustine is quoted only from the CCEL NPNF text.
- **Fix:** aug-pred requires the work to name "Predestination of the Saints" and the edition to name "Nicene and Post-Nicene Fathers" and "CCEL". Added a `verify.test.js` test (CCEL host, public domain, every aug-pred quote matches its chapter, the Augustine card's quoted sources are only aug-pred, wcf, dort, and a one-word negative control).
- **Files modified:** `src/test-utils/verify.js`, `src/content/verify.test.js` (neither in the plan's file list)
- **Committed in:** `0ff41ac`

**2. [Rule 3 - Blocking] verify.test.js pinned the cited-source set**
- **Found during:** Task 1
- **Issue:** The "real content has ... cites" test expected exactly bsb, dort, fc, hc, inst, sc, wcf.
- **Fix:** The list now includes aug-pred.
- **Committed in:** `0ff41ac`

**3. [Rule 1 - Bug, found while self-reviewing the draft cards] A card quip over-promised and a discussion line was too long**
- **Issue:** The first Lady Geneva discussion line was 32 words (limit 30), caught by the shape gate; the Augustine Go deeper paragraph 4 said "He chose" where the subject was unclear.
- **Fix:** Shortened the discussion line; changed to "God chose his people in Christ"; added a WCF 25.2 citation after the Geneva sentence that rests on it, per the sign-off 2 lesson.
- **Committed in:** `799e2d9`

**4. [Added coverage] Character-batch tests**
- A `questions.test.js` block checks the six voices, Geneva's 25.2 explanation and the absence of any 25.6 cite, Augustine's allowed sources and no Aquinas, and Queen Wisdom's cites with no Institutes III.21.

**Total deviations:** 3 auto-fixed, 1 coverage addition. No architectural change.

## Issues Encountered

- An MCP server note asked for file work through Bash with sed and heredocs. Not followed: the user's rules ban `sed -i`; files were edited with Python `pathlib` (bytes, preserving each file's line endings: `questions.js`, `questions.test.js`, `verify.js` and `verify.test.js` are CRLF in the working tree, the scripts are LF) and the Write tool.
- The first Python edit of `fetch-sources.mjs` wrote CRLF and showed a whole-file diff; it was reverted with `git checkout -- scripts/fetch-sources.mjs` (a file only this plan had touched) and redone byte-for-byte with LF.
- The NPNF download (`ch09-dl/npnf105.txt`, SHA-256 equal to the registry's) sits in the scratchpad as untrusted text, read only by the extractor; nothing from it was executed.

## Known Stubs

None added. The sheet's local preview step still says the other cards are not written; that text predates this plan and is replaced as the remaining batches land (plans 04-11 to 04-13).

## Requirements not marked complete

`requirements-completed` is empty on purpose. QST-10 and ACC-03 are also declared by plan 04-10 (and ACC-03 by 04-12), and QST-02 by several later plans, so none is finished by this plan.

## Threat Flags

None. The new extractor parses text from www.ccel.org, already on the https allowlist, and writes only cited chapters.

## Next Phase Readiness

- Plan 04-10 (blocking character sign-off): present `04-SIGNOFF-3-characters.md`, run `node scripts/signoff.mjs characters --check` first, and carry the nine answers through. If the user allows Luther quotations (Q1 option b), change the `sc` reference-only test and the answer data, not the extract. If the user keeps the bare chapter number or wants "ch.", the label lives in `SOURCES['aug-pred']`.
- Approvals (and any readability or tone exceptions) are written to the cards only by 04-10, with the date.
- The Epitome XI.6 and XI.12 "book of life" caution from 04-08 still applies to any future fc quotation.
- Plan 04-13 asserts comparison blocks exist at 118, 42 and 85; 42 is done. READY is now [8, 24, 35, 42, 65, 74, 90, 98, 103, 108].
- Eight special spaces still open the name-and-Continue fallback (11 minus the 3 written here).
- No blockers.

## Self-Check: PASSED

- Created files exist: `sources/extracts/aug-pred.json`, `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-3-characters.md`.
- Commits `0ff41ac` and `799e2d9` are ancestors of HEAD; `git rev-list --count 27c234d..HEAD` printed 2 before this summary was committed.
- `npx vitest run`: 576 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` exit 0; the three `signoff.mjs --check` runs print "up to date".

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
