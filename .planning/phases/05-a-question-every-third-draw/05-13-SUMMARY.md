---
phase: 05-a-question-every-third-draw
plan: 13
subsystem: content
status: complete
tags: [content, quiz, fixed-cards, shortcuts, landmarks, sources, signoff, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the quiz record shape, quizOffenders with fixedRequired, the nine trap and character quizzes, and the sign-off sheet generator (plans 05-04, 05-09 to 05-12)
provides:
  - quiz on QUESTIONS[103], [48], [85], [17], [55], [70], [80], [118], [127] (three options each, right answer first, two labeled wrong options with verified notes)
  - five new CITES records on Trent Session VI (ch. VII, XIV, XV and XVI), three of them with quotations, and three new sections in sources/extracts/trent.json
  - QUIZ_READY in src/content/pool.test.js derived from the board's 18 special spaces, with a test that every fixed record carries a three-option quiz
  - BATCHES['p5-fixed-quiz'] in scripts/signoff.mjs and the sheet 05-SIGNOFF-3-fixed-quiz.md covering all 18 fixed cards in board order
affects: [05-14, 05-27]

plan_head_before: d35a4eae4790d39e594e4766dc803bf863d5d4d6
plan_head_after: 31fbed8b962672dbad2956c83f4b333ee3107045
commits: 3

actuals:
  tokens: 9900
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A tradition-kind option states the owner in its note, quotes that tradition's own pinned text in its own words, and closes with one uncited sentence that says what Reformed churches say"
    - "An error note may cite Reformed sources, Augustine, Calvin and Scripture, never a tradition's own source; where an error is about a tradition (Nothing in common) the note points to Go deeper for that tradition's words instead of citing them"
    - "A quiz-only sheet (quizFor with no pool card and no full card) replaces the 'wording of every layer' line and may carry its own preview path note"

key-files:
  created:
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-3-fixed-quiz.md
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - src/content/questions.test.js
    - src/content/signoff.test.js
    - src/QuestionCard.test.jsx
    - scripts/signoff.mjs
    - sources/extracts/trent.json

key-decisions:
  - "The Narrow Way gets two named errors (Ignorance saves, Punished for not hearing) and no Catholic option, because the Church's own words on people who never hear are Catechism paragraph 847 and the source check can pin only paragraph 1037; the sheet asks the user (Q5)"
  - "The Cloister, Castle of Rome and Celestial City each get a Catholic option stated from Trent Session VI (ch. XVI, ch. VII, ch. XV with ch. XIV), with the quoted words in Trent's own English and one uncited Reformed gloss"
  - "Path of Election gets an Arminian option stated from Remonstrance Art. I (quoted in full, as on Martin Luther's note) and the error Unfair God"
  - "QUIZ_READY is derived from NAMED_IDX, DOT_IDX, SHORTCUT_IDX and LANDMARK_IDX, so a board that gains a special space fails the build until its card has a quiz"
  - "The fixed-quiz sheet tells the reader to switch Quiz mode On and tap Pass then Continue on earlier cards, because the quiz only shows with Quiz mode on"

requirements-completed: [QUIZ-03]

coverage:
  - id: D1
    description: "Every one of the 18 fixed cards carries a three-option quiz: right answer first and consistent with the card's approved plain answer, then two wrong options labeled per D-11 with a note citing stored sections"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every fixed card carries a quiz (QUIZ-03) and every content rule passes on the shipped cards and the shipped pool (quizOffenders with fixedRequired QUIZ_READY, 18 spaces)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every option text and note scores grade 8.0 or below with no exception; every note citation resolves and every quotation is an exact substring of its pinned edition; Catholic and Arminian notes cite only that tradition's own sources and Scripture"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js (readability, tone, fairness, voice rules) and src/content/verify.test.js (V2, V3, V4, V7)"
        status: pass
      - kind: other
        ref: "npm run sources:check exits 0 with no DIFF or MISSING after each task"
        status: pass
    human_judgment: false
  - id: D3
    description: "No approved Phase 4 layer changed, and the four Phase 4 sheets and both earlier Phase 5 sheets still print byte for byte"
    requirement: QUIZ-03
    verification:
      - kind: other
        ref: "layer check against the docs(05-11) commit prints 'layers unchanged'; node scripts/signoff.mjs tracer, traps, characters, places, p5-tracer, p5-core and p5-fixed-quiz --check all print 'up to date'"
        status: pass
    human_judgment: false
  - id: D4
    description: "The fixed-quiz sheet prints all 18 cards in board order with each option's kind, label, note, cited sections in full with quoted words in bold, and reading scores, and ends with Status: awaiting sign-off"
    requirement: QUIZ-03
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs p5-fixed-quiz --check; sheet content and typography check from the plan's verify block prints 'sheet complete'; src/content/signoff.test.js (every committed sheet is up to date)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The fairness and wording of every wrong option, above all the four Catholic and three Arminian options, the error labels, the warm trap-card options and the omission of a Catholic option on The Narrow Way"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Doctrine-facing wording is approved only by the user (D-03, D-09). Plan 05-14 puts every option to the user on the fixed-quiz sheet."

duration: about 30min
completed: 2026-10-21
---

# Phase 5 Plan 13: Fixed-card quizzes for the shortcuts and landmarks, and the fixed-quiz sheet Summary

**Three-option quizzes on the nine shortcut and landmark cards (three Catholic options stated from Trent in Waterworth's English, one Arminian option from Remonstrance Art. I), a build rule that all 18 fixed cards carry a quiz, and one sign-off sheet that prints every fixed-card option for review.**

## Performance

- **Duration:** about 30 min
- **Completed:** 2026-10-21T04:20:00Z (approx.)
- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files modified:** 7, plus 1 created (the sheet)

## Accomplishments

- Wrote the Sea of Providence quiz first (tracer), ran the gates end to end (sources:check, content and card suites, all six existing sheet checks, the layer check) and committed it before expanding.
- Added The Narrow Way, Path of Election, Forest of Scripture and Mount Sinai in one commit, and The Cloister, The Dark Wood, Castle of Rome and Celestial City in the last, with `npm run sources:refresh` adding three Trent sections.
- Replaced the growing QUIZ_READY list with the board-derived 18, and added a test that every fixed record has three options and one that the quiz rule fails when a fixed card loses its quiz.
- Registered `BATCHES['p5-fixed-quiz']` and printed `05-SIGNOFF-3-fixed-quiz.md` (about 122 KB, 18 cards in board order, status `awaiting sign-off`).
- `npm test`: 23 files, 1009 passed, 1 skipped (the skip was there before this plan).

## Task Commits

1. **Task 1: Sea of Providence (103)** - `537b374` (feat)
2. **Task 2: The Narrow Way (48), Path of Election (85), Forest of Scripture (17), Mount Sinai (55)** - `6fc9e1f` (feat)
3. **Task 3: The Cloister (70), The Dark Wood (80), Castle of Rome (118), Celestial City (127); all 18 required; the sheet** - `31fbed8` (feat)

**Plan metadata:** the docs(05-13) commits follow this file.

## The options as committed

Grades are the build's Flesch-Kincaid score (limit 8.0), shown as text/note; the right answer has a text only. No readability or tone exception is recorded on any card. A { quote } segment prints the quoted words plus the citation, so the note grades count the plain words only.

### 103 Sea of Providence (plain, wry)
- Right (3.5): Prayer is one of the ways God carries out his plan, and he tells us to pray.
- Error "Pointless prayer" (3.7/4.4): Prayer is pointless, since God's mind is already made up. Note cites WCF 3.6 and quotes Calvin, Institutes III.20.3.
- Error "Talking God round" (1.7/7.2): Prayer is how we change God's mind and get him to drop his plan. Note cites Acts 27:22 and 27:31 and WCF 21.3.

### 48 The Narrow Way (plain, wry)
- Right (5.4): Scripture names no other way than Christ, and God sends messengers to tell the good news.
- Error "Ignorance saves" (4.8/6.9): Nobody who never heard can be lost, since they did nothing wrong. Note cites Acts 4:12, Romans 10:14 and Genesis 18:25.
- Error "Punished for not hearing" (7.6/6.3): God punishes people for turning down Jesus, even if they never heard of him. Note cites Romans 5:12 and Dort III/IV.7.
- No tradition option (see the first judgment call below).

### 85 Path of Election (plain, wry; Arminian comparison block)
- Right (1.7): No one deserves to be saved, so choosing some is mercy. It is a gift, not a prize.
- Arminian (3.5/4.8): God chose to save those who, by his grace, would believe and hold on to the end. Note quotes Remonstrance Art. I in full after "God decided to save in Christ", then one uncited Reformed sentence.
- Error "Unfair God" (2.3/3.2): Yes. Everyone is owed the same chance, so God is unfair to skip anyone. Note cites Romans 9:14 and quotes Romans 9:16.

### 17 Forest of Scripture (plain, wry)
- Right (4.9): It runs through many passages in Paul and John, so it does not rest on one verse.
- Error "One proof text" (4.0/3.4): It rests on one verse, which was stretched to cover the whole idea. Note cites Ephesians 1:4, John 6:37 and Dort I.10.
- Error "Invented later" (4.2/6.5): No one taught it before the 1500s, so it cannot be in the Bible. Note cites Ephesians 1:4 and Dort I.6.

### 55 Mount Sinai (plain, wry)
- Right (3.2): It shows us our need of Christ, and it guides the life of thanks that follows.
- Error "Saved by rule-keeping" (4.9/7.3): God gave it so that people could earn salvation by keeping the rules. Note cites Romans 3:20 and WCF 19.6.
- Error "Law is useless" (5.9/6.3): Once you are forgiven, the law no longer matters, so you can ignore it. Note cites WCF 19.5 and quotes WCF 19.7.

### 70 The Cloister (plain, wry)
- Right (5.2): Works never earn salvation, but they are the fruit of real faith and a way to thank God.
- Catholic (6.3/7.4): Good works done in God's grace truly earn eternal life, though even that merit is his gift. Note cites Trent ch. VIII (nothing before justification earns it), quotes ch. XVI ("truly merited eternal life", and "will have the things which are His own gifts be their merits"), then one uncited Reformed sentence.
- Error "Works do not matter" (4.2/4.4): Works do not matter at all, so it makes no difference how you live. Note quotes WCF 16.2 ("fruits and evidences of a true and lively faith") and cites Heidelberg Q64.

### 80 The Dark Wood (plain, wry)
- Right (3.7): No. God rules over evil without doing evil, and the blame belongs to the one who sins.
- Error "God does evil" (0.6/3.7): Yes. If God planned everything, then he is the one who does the wrong. Note quotes WCF 3.1 and cites James 1:13.
- Error "Out of control" (0.7/6.1): No. God just stands back and lets evil happen, and has no say in it. Note cites WCF 5.4 and Acts 2:23.

### 118 Castle of Rome (plain, wry; Catholic comparison block)
- Right (3.6): They share much, but they differ on how a person is made right with God.
- Catholic (6.0/5.9): To be made right with God is to be renewed inside, and not only forgiven. Note quotes Trent ch. VII ("not remission of sins merely, but also the sanctification and renewal of the inward man"), then one uncited Reformed sentence.
- Error "Nothing in common" (6.8/6.9): They have nothing in common, because Catholics do not believe in grace. Note cites WCF 10.2 and points to Go deeper for Trent's own words.

### 127 Celestial City (plain, wry)
- Right (1.5): No. God keeps his people to the end, even when they stumble.
- Catholic (0.4/7.3): Yes. A grave sin can cost a person the grace of God, though it can be won back. Note quotes Trent ch. XV ("by any other mortal sin whatever, though faith be not lost"), cites ch. XIV (those who have fallen may be justified again), then one uncited Reformed sentence.
- Error "License to sin" (0.8/7.1): No. Once you are saved, you can sin as much as you like and nothing changes. Note cites WCF 17.3 and Dort V.7.

## Verification output

`npm run sources:check`: every section printed `OK`; no `DIFF` and no `MISSING` after each task; exit 0. The other lines were `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (pre-existing) and `HASH CHANGED ccc`, which printed after Tasks 1 and 2 and did not print after Task 3 (the live Vatican page is dynamic).

`npm run sources:refresh` (once, in Task 3): wrote only `sources/extracts/trent.json` (three new sections, ch. XIV, XV and XVI, checked 2026-10-21; the existing Trent sections are byte for byte as before). It wrote no registry record.

`npx vitest run src/content src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 9 files, 603 passed, 1 skipped. `quizOffenders` with `fixedRequired: QUIZ_READY` (18 spaces) returns `[]`.

`for b in tracer traps characters places p5-tracer p5-core p5-fixed-quiz; do node scripts/signoff.mjs $b --check; done`: all `up to date`.

Layer check against the `docs(05-11)` commit: `layers unchanged` (only `quiz` was added to the 18 records across plans 05-12 and 05-13).

Sheet: `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-3-fixed-quiz.md`, status `awaiting sign-off`. Its preview game reaches Martin Luther (space 42) on draw 1 of deck 22222H with 2 pilgrims; the other cards are reached by playing with Quiz mode on.

## CCC record

This plan cites no Catechism paragraph. The single `sources:refresh` run wrote no registry record: `sources/registry.json` and `sources/extracts/ccc.json` are unchanged, so no CCC hash change was committed. `HASH CHANGED ccc` printed in two of the three `--check` runs and not in the third, because the live vatican.va page returns different bytes from run to run. The open item from plan 05-10 still belongs to plan 05-27.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Tests used card 103 as "a card with no quiz"**
- **Found during:** Task 1
- **Issue:** Five tests in `src/QuestionCard.test.jsx` and `src/content/signoff.test.js` took the shipped Sea of Providence record as the card that has no quiz. Once it had one, they failed. The same would have happened to any card chosen once all 18 carry a quiz.
- **Fix:** `QuestionCard.test.jsx` builds its `CARD` from a copy of QUESTIONS[103] with the quiz taken off, and its module mock gains a record 9998 with no quiz for the default-shell test. `signoff.test.js` takes the quiz off a copy in the two tests that need a card without one. No rule or gate changed; the tests still check what they checked.
- **Files modified:** src/QuestionCard.test.jsx, src/content/signoff.test.js
- **Commit:** 537b374

**2. [Rule 1 - Bug] A Phase 4 test refused the word Trent anywhere on Celestial City**
- **Found during:** Task 3
- **Issue:** `questions.test.js` ("Celestial City answers from WCF 17 and Dort V only") searched the whole record for "trent" to prove D-13 (no Trent in the layers). The record now carries a quiz whose Catholic option is stated from Trent, as this plan directs.
- **Fix:** the test strips `quiz` from the record before the search, with a comment. The approved layers are still refused any Trent or Catechism text.
- **Files modified:** src/content/questions.test.js
- **Commit:** 31fbed8

**3. [Rule 2 - Missing critical functionality] The sheet's first intro line and preview path would have misled the reader**
- **Found during:** Task 3
- **Issue:** the generated intro told the reader they were approving "the wording of every layer", but this sheet prints only the question and the options, and the preview path note told the reader to keep Quiz mode off, which would hide every quiz.
- **Fix:** in `scripts/signoff.mjs`, a quiz-only batch prints its own first line, and a batch may carry a `pathNote` that replaces the default one. Existing sheets print byte for byte as before (all six `--check` runs pass).
- **Files modified:** scripts/signoff.mjs
- **Commit:** 31fbed8

### Departure from the plan's drafting directions

**4. The Narrow Way has no Catholic option** (see the first judgment call below). The plan's directions suggested one from the Catechism; the plan's own flagged assumption lets the executor choose other options that meet D-11. I added an extra sheet question (Q5) so the user decides.

**Total deviations:** 3 auto-fixed (2 bugs in tests, 1 missing sheet text) and 1 departure from a drafting direction. **Impact:** none on scope; three files outside the plan's list changed (the three test files), each for the reason above.

## Authentication Gates

None.

## Known Stubs

None. Every option and note is complete data.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-21 is mitigated as planned: each of the four Catholic and three Arminian options cites that tradition's own pinned source (Trent in Waterworth's English, the Remonstrance in Schaff's), no option cites or quotes the copyrighted Catechism, the fairness denylist passes, and the sheet prints every cited section in full. T-05-22 is mitigated: the layer check prints `layers unchanged` and all Phase 4 sheets still match. T-05-SC: no package was installed.

## Notes for the sign-off (plan 05-14)

These are my framing or my reading rather than a restatement of one cited sentence, so they deserve the user's eye:

1. **The Narrow Way has no Catholic option.** The Church's own words on people who do not know the gospel through no fault of their own are Catechism paragraph 847 (I read the vatican.va page and confirmed that paragraph 847 is there, but stored nothing). The source check can confirm only paragraph 1037 on one page, and paragraph 847 sits on a different page, so citing it would need the fetch script and registry extended first. I did not cite it unchecked. If the user wants it, that is a separate change. Sheet Q5 asks.
2. **Two errors on The Narrow Way.** "Ignorance saves" overstates the Catholic teaching in paragraph 847 (which says such people "may" be saved on conditions), so its note names no tradition and cites Scripture only. "Punished for not hearing" is a caricature objection rather than a position anyone teaches, and its note grounds judgment in sin (Romans 5:12) and Dort III/IV.7. Both are judgment calls on whether they are fair names for real errors.
3. **The Cloister, Catholic option.** The option text says works "truly earn eternal life". Trent says the justified have "truly merited eternal life" if they depart in grace. "Earn" is my plain word for "merit", and the option adds "though even that merit is his gift" to match Trent's own sentence (ch. XVI). The note first says Trent denies that anything before justification earns the grace of justification (ch. VIII), so the option is not read as "Catholics say works earn the first grace". The closing Reformed sentence has no citation.
4. **Castle of Rome, Catholic option.** As an answer to "How do they differ?" it states one side only ("renewed inside, and not only forgiven"), labeled "Not the Reformed answer", from Trent ch. VII verbatim. The right answer names only the justification difference, not assurance (the approved plain answer names both). The error "Nothing in common" puts "Catholics do not believe in grace" in an option text; its note cannot cite Trent (an error note may not cite a tradition's source), so it points to Go deeper on the same card.
5. **Celestial City, Catholic option.** "Grave sin" is my plain word for Trent's "mortal sin" (the quotation keeps Trent's term). The note says that those who have fallen may be justified again (ch. XIV) and does not name the sacrament that chapter names. D-13 said no Trent on this card's layers; the quiz now brings Trent to the card, as this plan directs, and the layers are untouched.
6. **Path of Election, Arminian option.** "Would believe" is my reading of Art. I's "shall believe"; the note quotes Art. I in full, the same words Martin Luther's note quotes. The Reformed sentence ("God's choice rests on nothing he saw in us") is an uncited gloss of WCF 3.5. The error "Unfair God" says everyone is "owed the same chance", which is not an Arminian claim; the label is meant as the caricature.
7. **"Out of control" on The Dark Wood.** The text says God "has no say in it". Some traditions teach that God permits sin without ordaining it, so the exaggeration is what makes it an error; the note cites WCF 5.4 ("not a bare permission") and Acts 2:23. If the user thinks this names a real tradition's view unfairly, it should be reworded.
8. **Other labels that name real errors:** "Pointless prayer", "Talking God round", "One proof text", "Invented later", "Saved by rule-keeping", "Law is useless", "Works do not matter", "God does evil", "License to sin". I cannot rule out that some small group holds one of them; the sheet lets the user veto any (Q2).
9. **Warm trap cards.** This plan wrote no option for a trap card, but sheet Q4 asks about the two hardest (the Slough of Despond Catholic option and the Dark Night error), written in plan 05-12.
10. **Near the limit:** "Punished for not hearing" text 7.6, "Cloister" Catholic note 7.4, Celestial City Catholic note 7.3, "Saved by rule-keeping" note 7.3, "Talking God round" note 7.2, "License to sin" note 7.1. The syllable counter may undercount.
11. **Preview.** The sheet's preview game reaches only Martin Luther (draw 1); the other 17 cards are reached by playing with Quiz mode On. The path note on the sheet says to tap Pass and then Continue on every earlier card.

## Self-Check: PASSED

- Files created and modified all exist (checked with `[ -f ]`): the sheet, questions.js, pool.test.js, questions.test.js, signoff.test.js, QuestionCard.test.jsx, signoff.mjs and trent.json.
- Commits `537b374`, `6fc9e1f` and `31fbed8` are ancestors of HEAD (`git rev-list --count d35a4ea..HEAD` printed 3 before this summary).
- Acceptance criteria re-run: every QUESTIONS record has a three-option quiz; QUIZ_READY is derived from the board and has 18 entries; the sheet exists, passes `--check` and ends with `Status: awaiting sign-off`; the four Phase 4 sheets still print "up to date"; the layer check printed "layers unchanged".
- Plan verification re-run: `npm run sources:check` exit 0, no DIFF or MISSING; content, card, flow and characterization suites pass; all seven sheet checks pass; full `npm test` 23 files, 1009 passed, 1 skipped.
