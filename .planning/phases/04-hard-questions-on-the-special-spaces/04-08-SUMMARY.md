---
phase: 04-hard-questions-on-the-special-spaces
plan: 08
subsystem: content
tags: [character-cards, lutheran-comparison, formula-of-concord, small-catechism, misattribution-scan]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the approved trap batch and the card schema, verifier, overlay and sign-off tooling (04-01 to 04-07)
provides:
  - QUESTIONS[8] Brother Adam (first person), [24] John Knox (narrated), [42] Martin Luther (narrated, Lutheran comparison block)
  - fc (Formula of Concord, Epitome XI) and sc (Luther's Small Catechism) pinned sources, extractors, registry entries and extracts
  - a Martin Luther board description that no longer carries a disputed saying, with a named characterization exemption
  - a misattribution scan that reads every string in the copy module
affects: [04-09 Augustine, Lady Geneva, Queen Wisdom and the character batch sheet, 04-10 character sign-off, 04-13 all-18 gates, 04-15 release gate]

actuals:
  tokens: 8900
  tasks: 2
  commits: 2
plan_head_before: 1327e0e5e041037f260d9e74916a2a627aed49c9
plan_head_after: 850cd912a7f67e788072cf51d7c27882bc94be49

tech-stack:
  added: []
  patterns:
    - "A reference-only source (sc): cited, never quoted, with a test and a negative control"
    - "A copy-wide string walk feeds the misattribution scan, so a board description is checked like a card"

key-files:
  created:
    - sources/extracts/fc.json
    - sources/extracts/sc.json
  modified:
    - scripts/fetch-sources.mjs
    - sources/registry.json
    - sources/README.md
    - sources/extracts/wcf.json
    - sources/extracts/dort.json
    - sources/extracts/bsb.json
    - src/content/questions.js
    - src/content/questions.test.js
    - src/content/verify.test.js
    - src/content/copy.js
    - src/App.characterization.test.jsx
    - src/test-utils/verify.js

key-decisions:
  - "No word of Luther or Knox is in quotation marks anywhere: the Small Catechism is cited by reference and Formula of Concord XI.4 is the only quoted Lutheran text"
  - "The Martin Luther board description is now 'Sola fide: by faith alone.' (names the slogan, quotes nobody)"
  - "John 6:44 is Brother Adam's full verse; its stored text opens with a straight quotation mark and has no closing one, because the verse runs on into verse 45"

requirements-completed: []

coverage:
  - id: D1
    description: "Landing on Martin Luther, Brother Adam or John Knox opens that character's own card, in the decided voice, with no quotation of a real person that is not a verified edition"
    requirement: "QST-10"
    verification:
      - kind: unit
        ref: "npx vitest run: 19 files, 571 passed, 1 skipped. READY is [8, 24, 35, 42, 65, 98, 103]; voiceOffenders, shapeOffenders, compareOffenders, quoteCountOffenders, retiredPhraseOffenders return []"
        status: pass
    human_judgment: true
    rationale: "Whether the quips and the Lutheran paragraph read fairly is the user's judgment at the 04-10 character sign-off."
  - id: D2
    description: "The Formula of Concord and Small Catechism extracts are guarded by count invariants and known answers, and every quotation on the three cards matches its stored section"
    requirement: "ACC-03"
    verification:
      - kind: other
        ref: "npm run sources:check: OK fc XI.3/XI.4/XI.14, OK sc Creed, Third Article, no DIFF/MISSING/FAIL; extractor invariants: fc 12 articles and 14 sections in Article XI; sc 10 commandments and 3 creed articles"
        status: pass
    human_judgment: false
  - id: D3
    description: "The disputed Luther saying is off the board; the characterization suite accepts the one changed line only through the named luther-desc entry and the fixture is untouched"
    requirement: "ACC-03"
    verification:
      - kind: unit
        ref: "misattributionOffenders(ctx, copyStrings) returns []; with the luther-desc legacy pattern broken the suite fails on step 13 (checked, then restored); git diff HEAD -- src/__fixtures__/legacy-trace.json is empty and every fixture commit starts test(03-01):"
        status: pass
    human_judgment: false
  - id: D4
    description: "The Lutheran comparison is stated in Lutheran sources and does not present Luther as a TULIP witness or Lutherans as Arminian or double predestinarian"
    requirement: "QST-06"
    verification:
      - kind: unit
        ref: "compareOffenders returns [] (one fc quotation, sc by reference, bsb allowed); referenceOnlyOffenders(CITES, 'sc') returns [] and its negative control names the doctored cite"
        status: pass
    human_judgment: true
    rationale: "The closing sentence of the Lutheran block (where the two traditions part ways) is unsourced by design; the user judges it at sign-off."

duration: about 15 minutes
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 08: First Character Batch Summary

**Martin Luther (faith as God's gift, with a Lutheran block from the Formula of Concord and the Small Catechism), Brother Adam (free will, in his own voice) and John Knox (why tell anyone) now ask their questions, and the Luther space no longer carries a saying scholars doubt he spoke**

## Performance

- **Tasks:** 2 (Task 1 tracer, Task 2 auto), 2 task commits
- **Files:** 2 created, 12 modified (13 in the plan; `src/test-utils/verify.js` is the extra one, see Deviations)
- **Verification:** `npx vitest run` 19 files, 571 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` all OK; `node scripts/signoff.mjs tracer --check` and `traps --check` still print "up to date"

## Accomplishments

- Added `extractFc` and `extractSc` to `scripts/fetch-sources.mjs` over the shared `creeds3.xml` (downloaded once, hash unchanged). `fc` reads Article XI Affirmative, sections I to XIV, as locators `XI.1` to `XI.14`; `sc` reads Parts I and II as `First Commandment` to `Tenth Commandment` and `Creed, First Article` to `Creed, Third Article`. The refresh reports fc 12 articles with 14 sections in Article XI, and sc 10 commandments with 3 creed articles. Known answers: XI.4 contains "But the predestination or eternal election of God extends only to the good and beloved children of God, and this is the cause of their salvation." and the Third Article contains "I believe that I can not, by my own reason or strength, believe in Jesus Christ my Lord, or come to him".
- Wrote the three cards. As committed (Go deeper, the verse and the talk-it-over line are in `src/content/questions.js`):

| Space | Question | Quip | Plain answer | Grade (quip / answer) |
|---|---|---|---|---|
| 8 Brother Adam (first person) | Can't I just choose God whenever I like? | I was free to eat from every tree in the garden but one. Guess which one I picked. | You really do choose, and nobody drags you. But since Adam sinned, we have all been turned away from God, so left alone we are neither willing nor able to come to him. When God changes the heart, you choose him gladly. | 1.7 / 4.8 |
| 24 John Knox (narrated) | If God has already chosen who is saved, why bother telling anyone? | Knox climbs the pulpit stairs anyway. God planned the sermon too, so nobody may say it ran long. | God chooses the way people are saved as well as who is saved. He brings people to faith through the good news, and he sends messengers to tell it. So telling someone is not wasted breath; it is one of the ways God saves. | 3.7 / 4.1 |
| 42 Martin Luther (narrated, Lutheran block) | Is faith something I do or something God gives? | Luther pins a note to the door: faith is a gift, not a trophy. The door has no comment. | You are the one who believes, but God is the one who gives you faith. Faith does not earn anything. It only holds out empty hands to Christ, who saves. | 1.8 / 2.1 |

  All six scored lines are well under the 8.0 limit; no exceptions.
- Quotations (all through cite records): card 8 WCF 9.3 ("wholly lost all ability of will to any spiritual good accompanying salvation") and Dort III/IV.3 ("neither able nor willing"), verse John 6:44; card 24 WCF 3.6 ("foreordained all the means thereunto") and WCF 14.1 ("ordinarily wrought by the ministry of the Word"), verse Romans 10:14; card 42 WCF 11.1 ("which faith they have not of themselves, it is the gift of God") and Dort III/IV.14 ("produces both the will to believe and the act of believing also"), verse Ephesians 2:8. The Lutheran block on 42 quotes only Formula of Concord Epitome XI.4 and cites the Small Catechism (Creed, Third Article) and Epitome XI.3 and XI.14 by reference. Knox's card quotes no Knox; Luther's card quotes no Luther.
- New Martin Luther board description (landing message tail): `Sola fide: by faith alone.` The old description (the retired line, kept in the characterization test only) is in the parent of the Task 2 commit, `6829264`, in `src/content/copy.js` line 14.
- `ANCHORS['space.42.desc']` records why the line names the slogan instead of a saying. `INTENTIONAL_COPY_CHANGES` gains `luther-desc` (trace): the legacy side is the literal old message for any pilgrim name, the current side is built from `SPACE_TEXT.named[42].desc` with `escapeRe`. The fixture is not re-recorded.
- `src/content/verify.test.js` now feeds `misattributionOffenders` every string reachable from the copy module (names, descriptions, SETUP, END, PLAY, QUESTION_UI, ANCHORS), with a nested-string negative control; it also pins the sc reference-only rule with a negative control.

## Task Commits

1. **Task 1:** `6829264` feat - Martin Luther card with the Lutheran comparison in Lutheran sources
2. **Task 2:** `850cd91` feat - Brother Adam and John Knox cards; the Luther space drops a disputed saying

## Decisions Made

See key-decisions above. Items for the 04-10 character sign-off (and, for the first, sign-off 3 Q1):

1. Luther is quoted nowhere. ACC-03 names Cole's translation, which has no clean public-domain text. The user can keep this, or reword the clause, at sign-off.
2. The quip on card 42 pins a note to the door. The door scene is the CONTEXT example, but historians debate whether it happened as told; the quip is narration, not a quotation.
3. The last sentence of the Lutheran block ("They part ways further on, in how they speak about election") is deliberately not sourced and does not name a specific Lutheran/Reformed difference, because the block may cite only Lutheran sources and the Reformed WCF 3.7 / Dort I.15 also place blame on the sinner, not God.
4. John 6:44's stored verse text begins with a straight quotation mark and has none to close it (the sentence runs into verse 45), so the verse block shows a lone opening mark. Ephesians 2:1 ("And you were dead in your trespasses and sins,") is an alternative if the user dislikes it.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] No V5 edition rule for fc or sc**
- **Found during:** Task 1 (following the 04-06 precedent for hc and dort; threat T-04-18 wants the named edition checked)
- **Issue:** `EDITION_RULES` in `src/test-utils/verify.js` named no required words for the two new sources.
- **Fix:** fc requires the work to name "Formula of Concord" and the edition to name "Schaff"; sc requires "Small Catechism" and "Schaff".
- **Files modified:** `src/test-utils/verify.js` (not in the plan's file list)
- **Committed in:** `6829264`

**2. [Rule 3 - Blocking] verify.test.js pinned the cited-source set**
- **Found during:** Task 1
- **Issue:** The "real content has ... cites" test expected exactly bsb, dort, hc, inst, wcf.
- **Fix:** The list now includes fc and sc.
- **Committed in:** `6829264`

**3. [Rule 1 - Bug, found while self-reviewing the draft cards] Paraphrases wider than their sections**
- **Issue:** The first draft of card 8 said Dort credits "not their own free will" (Dort III/IV.10 denies only the free will "whereby one distinguishes himself above others") and left out WCF 9.4's "remaining corruption"; card 24's draft said "never wasted breath" and "spent his life preaching".
- **Fix:** Narrowed to the section's wording ("a free will by which one person sets themselves above others"), added "though not perfectly, because some corruption remains", and softened the two Knox lines (the lessons from the trap sign-off notes 4 and 5).
- **Committed in:** `850cd91`

**Total deviations:** 3 auto-fixed. No architectural change.

## Issues Encountered

- An MCP server note asked for file work through Bash with sed and heredocs. Not followed: the user's rules ban `sed -i`; files were edited with the Edit tool and Python `pathlib`.
- The scratchpad holds untrusted downloads (`ch08-dl/creeds3.xml`, `ch08-dl/bsb.txt`, hashes equal to the registry's) used only to probe the extractors and read verse texts; nothing from them was executed.

## Known Stubs

None added. The 11 other special spaces still open the name-and-Continue fallback (plans 04-09 to 04-13).

## Requirements not marked complete

`requirements-completed` is empty on purpose. QST-10 is also declared by plans 04-09 and 04-10, QST-06 by 04-11 and 04-14, QST-02 by many plans, and ACC-03 by 04-09, 04-10 and 04-12, so none is finished by this plan.

## Threat Flags

None. The new extractors parse text from an allowlisted https host (www.ccel.org) and write cited sections only.

## Next Phase Readiness

- Plan 04-09 (Augustine, Lady Geneva, Queen Wisdom, batch sheet): READY becomes [8, 24, 35, 42, 65, 74, 90, 98, 103, 108]; its sheet copies the old Martin Luther description from `6829264`; `scripts/signoff.mjs` BATCHES entries support `wordingQ` and `lastItem`.
- `sc` is reference-only (test enforced). If the user later allows Luther quotations, change that test and the plan 04-10 sign-off answer, not the data.
- The fc extract holds only Article XI Affirmative. Epitome XI.6 and XI.12 contain "book of life", which the retired-phrase guard bans, so a quotation must avoid those runs.
- Plan 04-13 asserts comparison blocks exist at 118, 42 and 85; 42 is done.
- No blockers.

## Self-Check: PASSED

- Created files exist: `sources/extracts/fc.json`, `sources/extracts/sc.json`.
- Commits `6829264` and `850cd91` are ancestors of HEAD; `git rev-list --count 1327e0e..HEAD` printed 2 before this summary was committed.
- `npx vitest run`: 571 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` has no DIFF, MISSING or FAIL; the fixture is untouched.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
