---
phase: 05-a-question-every-third-draw
plan: 10
subsystem: content
status: complete
tags: [content, pool, core-set, quiz, signoff, sources, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the approved fatalism tracer card (POOL[0]), the quiz record shape and the p5-tracer sheet conventions (plans 05-06, 05-09)
  - phase: 05-a-question-every-third-draw
    provides: the approved line-up of 40 rows with core rows 2 to 4 (plan 05-02)
provides:
  - POOL[1] to POOL[3] (pool.pray-for-others, pool.share-the-gospel, pool.know-chosen), each with every Phase 4 layer and a three-option quiz
  - 16 new CITES records, the stored sections they resolve against, and the core-set tests in src/content/pool.test.js (CORE_COUNTERPARTS, WARM_POOL, POOL_IDS for the core four)
  - BATCHES['p5-core'] in scripts/signoff.mjs with the fixed counterpart printed under each card and one preview game per card
  - 05-SIGNOFF-2-core.md, the generated core sheet, Status awaiting sign-off
affects: [05-11, 05-12, 05-13, 05-27]

plan_head_before: 6844c22472d8bc099fb827cdb48ea2508b507190
plan_head_after: b51e286215554388ed8e2d7b4d2f4172a1676870
commits: 2

actuals:
  tokens: 22400
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "A core card is proved different from its fixed counterpart by test: normalized question, quip and plain answer differ, the verse differs, and the two Go deeper layers share no (source, section) pair"
    - "A multi-card sign-off batch prints one preview game per card, because each pool card opens in a different game and the pick view names that game's deck code"

key-files:
  created:
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-2-core.md
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - scripts/signoff.mjs
    - sources/extracts/bsb.json
    - sources/extracts/dort.json
    - sources/extracts/hc.json
    - sources/extracts/wcf.json

key-decisions:
  - "The three cards use the approved line-up's sources and verses (WCF 21.3 and 21.4, Heidelberg Q116, Romans 10:1; WCF 7.3, Dort II.5, Acts 16:31; Dort V.9 and V.10, WCF 16.2, 2 Peter 1:10), which share nothing with Sea of Providence, John Knox or Slough of Despond"
  - "pool.know-chosen is tone warm (the plan's direction; the line-up weight column says medium) and is the first entry of WARM_POOL beside the six heavy line-up rows"
  - "None of the three cards has a tradition-kind option: every wrong option is an error with a label, so no tradition is described and no tradition source is cited"

patterns-established:
  - "CORE_COUNTERPARTS in pool.test.js and P5_CORE_COUNTERPARTS in scripts/signoff.mjs hold the same pairs, and a test asserts BATCHES['p5-core'].counterparts equals CORE_COUNTERPARTS"

requirements-completed: [QST-03, QUIZ-03]

coverage:
  - id: D1
    description: "The core four are the first four pool cards in line-up order, and every game deals the fatalism card first and the other three on the next three pool landings in a seed-set order"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#the core set (QST-03, D-04)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each new core card differs from its fixed counterpart in question, quip, plain answer, verse and Go deeper sections, and no option repeats a counterpart option when the counterpart has a quiz"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#the core set (QST-03, D-04) per-pair tests"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every quotation is an exact substring of its pinned edition, every citation resolves, every quip, answer, option text and note scores grade 8.0 or below, and the quiz shape and tone rules hold"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool"
        status: pass
      - kind: other
        ref: "npm run sources:check prints OK for every section, no DIFF or MISSING"
        status: pass
    human_judgment: false
  - id: D4
    description: "The core sheet is printed from the shipped data and passes --check"
    requirement: QUIZ-03
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs p5-core --check prints 'up to date: 05-SIGNOFF-2-core.md'; src/content/signoff.test.js drift check"
        status: pass
    human_judgment: false
  - id: D5
    description: "The user approves the wording of the three cards, their options and notes, the counterpart contrast and the warm card"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Doctrine-facing wording is approved only by the user (D-03); a model reading it does not count (D-09). Plan 05-11 puts the sheet to the user."

duration: 18min
completed: 2026-10-21
---

# Phase 5 Plan 10: The Core Set Summary

**Three core cards (why pray for someone, share the gospel with a hopeless case, how to tell whether I am chosen) written as POOL[1] to POOL[3] with quizzes, each proved different from its fixed counterpart by test and printed on a generated sign-off sheet beside it.**

## Performance

- **Duration:** about 18 min
- **Started:** 2026-10-21T02:58:10Z
- **Completed:** 2026-10-21T03:16:16Z
- **Tasks:** 2 (Task 1 tracer, Task 2 auto)
- **Files modified:** 8 (one sheet created, seven edited)

## Accomplishments

- Wrote the why-pray card (Task 1), ran the tracer gate (sources:check plus the content, game, card, flow and characterization suites) green, and committed it before the other two.
- Wrote the share-the-gospel card and the warm how-can-I-tell card, then the core-set tests, then the `p5-core` batch and its sheet. `npm test`: 23 files, 1007 passed, 1 skipped (the skip was there before this plan).
- The tracer sheet (05-SIGNOFF-1-tracer.md) still matches the shipped data after the pool grew from one card to four, so the approved sheet needed no regeneration.

## Task Commits

1. **Task 1: why-pray card with its quiz, cites and sources** - `a8bf3a2` (feat)
2. **Task 2: why-evangelize and how-can-I-know cards, counterpart tests, core sheet** - `b51e286` (feat)

**Plan metadata:** the final docs commit follows this file.

## The three cards as committed

Each card has voice plain, no comparison block, and a quiz of the right answer first then two error options. Grades are the build's Flesch-Kincaid score (limit 8.0); no exception is recorded on any card.

### pool.pray-for-others (tone wry), beside Sea of Providence (103)

- Question: If someone's salvation is already settled, why pray for them?
- Quip (grade 1.5): God already knows Aunt Carol's name. He still wants you to say it.
- Plain answer (grade 4.3): Because God tells us to pray for all sorts of people, and he works through our prayers. Paul prayed for the salvation of his own people. So praying for someone does not argue with God's plan; it is one of the ways we take part in it.
- Go deeper rests on WCF 21.3, WCF 21.4 (quoted: "for all sorts of men living, or that shall live hereafter"), Romans 10:1 and Heidelberg Q116 (quoted: "the chief part of the thankfulness which God requires of us"). Verse block: Romans 10:1 (BSB). Talk it over: Who is someone you could pray for this week? What would you ask God for them?
- Quiz: right (grade 4.2): Because God tells us to pray for all sorts of people, and he works through our prayers. Error "Why bother" (text 3.0, note 5.4, cites WCF 21.3 and 21.4): It is pointless. If they are chosen they will be saved anyway, and if not, prayer cannot help. Error "Prayer as lever" (text 3.8, note 4.3, cites WCF 21.3): Because your prayers decide whether they are saved.

### pool.share-the-gospel (tone wry), beside John Knox (24)

- Question: Should I share the gospel with someone who seems hopeless?
- Quip (grade 3.0): Nobody asked you to check the guest list. You were asked to hand out the invitations.
- Plain answer (grade 5.1): Yes. The promise of the gospel and the call to repent and believe go to everyone, and God is the one who makes people willing to believe. So nobody is too hopeless to be told.
- Go deeper rests on WCF 7.3 (quoted: "freely offered unto sinners life and salvation by Jesus Christ", and cited again for the Spirit making people willing), Canons of Dort II.5 (quoted: "ought to be declared and published to all nations") and Acts 16:30. Verse block: Acts 16:31 (BSB). Talk it over: Who is someone you think would never listen? What is one kind way you could share good news with them anyway?
- Quiz: right (grade 3.0): Yes. The good news is for everyone, and God is the one who makes people willing to believe. Error "Write them off" (text 3.7, note 6.7, cites Dort II.5): No. If they seem hopeless, God has probably not chosen them. Error "Up to you" (text 3.8, note 7.6, cites WCF 7.3): Yes, and it is up to you to talk them into believing.

### pool.know-chosen (tone warm), beside Slough of Despond (35)

- Question: How can I tell whether I'm one of God's chosen?
- Quip (grade 5.2): You do not need a secret message from heaven. God has already written the promises down.
- Plain answer (grade 6.4): You will not find out by searching for a secret message about God's plans. Look to Christ and the promises God has given in his Word, and notice the faith and the wish to do right that God grows in you. If this worry feels heavy, talk with someone you trust, such as a parent or a pastor.
- Go deeper rests on Canons of Dort V.9, Canons of Dort V.10 (quoted: "springs from faith in God's promises, which he has most abundantly revealed in his Word for our comfort"), WCF 16.2 (quoted: "fruits and evidences of a true and lively faith") and 2 Peter 1:10. Verse block: 2 Peter 1:10 (BSB). Talk it over: Who is someone you trust that you could talk with when you feel unsure about something big?
- Quiz: right (grade 7.3): By trusting in Christ and God's promises, and by noticing the faith and good desires God grows in you. Error "Secret message" (text 3.7, note 6.7, cites Dort V.10): By waiting for a special sign or message from God. Error "No doubts allowed" (text 4.5, note 4.5, cites Dort V.9): By never having a single doubt.
- Reprobation and hell appear nowhere in the quip, answer, options or notes (a test asserts it), and the answer names a trusted person.

## Verification output

`npm run sources:check`: every section printed `OK`; no `DIFF` and no `MISSING`. Two informational lines, neither a failure: `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (pre-existing) and `HASH CHANGED ccc` (see Deviations).

`node scripts/signoff.mjs p5-core --check`: `up to date: 05-SIGNOFF-2-core.md`. The sheet passes the plan's content check (every needed phrase present, no em-dash or curly quote) and ends with `Status: awaiting sign-off`.

Sheet path: `C:/Users/James/github/pilgrims-predestined-path/.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-2-core.md`

Preview games printed on the sheet (each opens its card in the pick view with Quiz mode on): deck 22223G draw 2 (pool.pray-for-others), deck 22226R draw 2 (pool.share-the-gospel), deck 22227R draw 2 (pool.know-chosen), all with 2 pilgrims.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The sheet's Preview locally section named only one game for a three-card batch**
- **Found during:** Task 2, reading the generated sheet
- **Issue:** `previewLines` called `findPoolPreview(poolIds)` once, so a multi-card sheet gave one preview game, while each card's pick view printed its own deck code (22223G, 22226R, 22227R). Two of the three deck codes could not be found in the preview steps.
- **Fix:** with more than one pool id, each card gets its own preview game under a `Card N (id)` heading and the Quiz mode hint is printed once after them. With exactly one id the output is unchanged, which keeps the approved tracer sheet byte for byte (`node scripts/signoff.mjs p5-tracer --check` still reports up to date).
- **Files modified:** scripts/signoff.mjs
- **Commit:** b51e286

**2. [Rule 2 - Missing critical functionality] Two guards beyond the plan's list**
- **Found during:** Task 2
- **Issue:** the plan asks that a new card differ from its counterpart in wording and verse. The line-up also promises that the counterpart's sources stay with the counterpart, and nothing tested that, and nothing tied the batch's counterpart map to CORE_COUNTERPARTS.
- **Fix:** added a test that the two Go deeper layers share no (source, section) pair, a test that `BATCHES['p5-core'].pool` and `.counterparts` equal the core ids and CORE_COUNTERPARTS, and a test that the warm card keeps reprobation and hell words out of its gated text and points to a trusted person.
- **Files modified:** src/content/pool.test.js
- **Commit:** b51e286

**3. [Plan reading] Sources and tone follow the approved line-up, not the plan's candidate lists**
- The plan's card directions name candidate sources (for example WCF 3.6 for the why-pray card, Dort I.3 for evangelism, WCF 18.2 or Dort I.12 for assurance). The line-up the user approved names others, and the plan itself says to avoid the counterparts' sources, so the cards use the line-up's. The plan's `tone warm` direction for row 4 wins over the line-up's weight "medium".

**Total deviations:** 2 auto-fixed (1 bug, 1 missing guard) and 1 reading note. **Impact:** none on scope; every change is inside the plan's files.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` once: the live Vatican page for CCC 1037 returned different bytes (hash and size), so the registry entry for `ccc` changed (retrievedOn 2026-10-20). No card in this plan cites the Catechism, and the earlier two refreshes did not see a change, so the page looks dynamic. I restored the file (`git checkout -- sources/registry.json`) rather than commit an unrelated record change. As a result `npm run sources:check` prints `HASH CHANGED ccc` (informational, exit 0) and any later `sources:refresh` will rewrite that record again. Whoever next touches the CCC record (plan 05-27 or the release check) should decide whether to pin the new hash.

## Authentication Gates

None.

## Known Stubs

None. The cards, quizzes and sheet are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-17 (quotation accuracy) is mitigated as planned: V3 exact-substring matching passes for every new quote, V7 segment rules and the quiz citation rules pass, and every quoted section is printed in full on the sheet. T-05-SC: no package was installed.

## Notes for the sign-off (plan 05-11)

These lines are the card's own framing or inference rather than a restatement of one cited sentence, so they deserve the user's eye:

- pool.pray-for-others, quip: "He still wants you to say it" rests on WCF 21.3 saying prayer is required.
- pool.share-the-gospel, Go deeper paragraph 4 says "Someone once asked Paul and Silas" (Acts 16:30 does not name the asker) and "it comes with a promise" (the verse's "you will be saved").
- pool.know-chosen, Go deeper paragraph 3 ends "Fruit comes after faith. It does not earn it." and paragraph 4 says Peter's advice "fits what the Canons say: assurance comes in measure, and it can grow." Both are readings of the cited sections, not quotations. The "Christ" in the plain answer is not tied to a cited section of this card, because the sources that name Christ for assurance (Heidelberg Q1, Institutes III.24.5, WCF 18) belong to the Slough card.
- The options "Secret message" and "No doubts allowed" and their notes are the only places the anxious reader meets what the card calls wrong; read them as that reader would.
- Two scores are near the limit, which the syllable counter may undercount: pool.know-chosen right option 7.3 and pool.share-the-gospel "Up to you" note 7.6.

## Self-Check: PASSED

- Created file present: `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-2-core.md` (FOUND).
- Commits present on main: a8bf3a2 and b51e286 (both ancestors of HEAD).
- Acceptance criteria re-run: POOL has four records whose ids equal the line-up core rows in order and POOL[3].tone is warm; pool.test.js exports CORE_COUNTERPARTS and WARM_POOL and contains `describe('the core set`; the sheet exists, passes --check and ends with `Status: awaiting sign-off`.
- Plan verification re-run: `npm run sources:check` has no DIFF or MISSING; `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx` 15 files passed; full `npm test` 23 files, 1007 passed, 1 skipped.

Ready for 05-11 (the core sign-off with the user).
