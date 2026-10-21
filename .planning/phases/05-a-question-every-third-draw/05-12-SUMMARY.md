---
phase: 05-a-question-every-third-draw
plan: 12
subsystem: content
status: complete
tags: [content, quiz, fixed-cards, traps, characters, sources, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the quiz record shape, quizOffenders with fixedRequired, and the approved option voice (plans 05-04, 05-06, 05-09 to 05-11)
provides:
  - quiz on QUESTIONS[35], [65], [98], [8], [24], [42], [74], [90], [108] (three options each, right answer first, two labeled wrong options with verified notes)
  - three new CITES records (wcf-18.4-revived, dort-I.14-published) built on sections already stored, so no source refresh was needed
  - QUIZ_READY in src/content/pool.test.js listing the nine spaces, so npm test fails if any of those cards loses its quiz
affects: [05-13, 05-14, 05-27]

plan_head_before: ad482a8fc1effe7d8433519f8a4a80f78e443a0d
plan_head_after: 1869c3069dca17e91227a435fc8b8036bd742045
commits: 3

actuals:
  tokens: 2500
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A tradition-kind option states the owner in its note (the card only prints 'Not the Reformed answer'), quotes that tradition's own pinned text, and adds a one-sentence gloss of the Reformed answer without citing a Reformed source"
    - "Notes reuse stored sections: quotations that already have a CITES record are reused as { quote } segments, and a new quotation is a new CITES record on an already stored section"

key-files:
  created: []
  modified:
    - src/content/questions.js
    - src/content/pool.test.js

key-decisions:
  - "Slough of Despond (35) gets one error ('Feelings decide') and one Catholic option from Trent Session VI ch. XII, worded as card 118's approved comparison already words it"
  - "Brother Adam (8) gets an Arminian option stated from Remonstrance Art. III (grace needed) and Art. IV (not irresistible); Martin Luther (42) gets an Arminian option stated from Art. I"
  - "Lady Geneva's second wrong option is the error 'Doctrine exam' (only people who understand all five points will be there)"
  - "No source refresh was run: every section the nine notes cite was already stored, so sources/registry.json and sources/extracts were not touched and the CCC record was not rewritten"

requirements-completed: [QUIZ-03]

coverage:
  - id: D1
    description: "Nine fixed cards carry a three-option quiz: right answer first, consistent with the card's approved plain answer, then two wrong options labeled per D-11 and each with a note citing a stored section"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool (quizOffenders with fixedRequired QUIZ_READY)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every option text and note scores grade 8.0 or below; trap cards stay warm; every note citation resolves and every quotation is an exact substring of its pinned edition"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js (readability, tone, fairness, voice rules) and src/content/verify.test.js (V2, V3, V7)"
        status: pass
      - kind: other
        ref: "npm run sources:check exits 0 with no DIFF or MISSING"
        status: pass
    human_judgment: false
  - id: D3
    description: "No approved Phase 4 layer changed and every Phase 4 sheet still prints byte for byte"
    requirement: QUIZ-03
    verification:
      - kind: other
        ref: "layer check prints 'layers unchanged'; node scripts/signoff.mjs tracer, traps, characters, places, p5-tracer and p5-core --check all print 'up to date'"
        status: pass
    human_judgment: false
  - id: D4
    description: "The fairness and wording of each wrong option, above all the Catholic and Arminian options and the warm trap cards, is correct and fair"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Doctrine-facing wording is approved only by the user (D-03, D-09). Plan 05-14 puts every option to the user on the fixed-quiz sheet."

duration: about 10min
completed: 2026-10-21
---

# Phase 5 Plan 12: Fixed-card quizzes for the traps and characters Summary

**Three-option quizzes on the three trap cards and the six character cards, each wrong option named or labeled by its owner and explained from a stored source, with QUIZ_READY now requiring all nine.**

## Performance

- **Duration:** about 10 min
- **Completed:** 2026-10-21T03:54:00Z (approx.)
- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files modified:** 2 (src/content/questions.js, src/content/pool.test.js)

## Accomplishments

- Wrote the Slough of Despond quiz first (tracer), ran the gates end to end (sources:check, content and card suites, all four Phase 4 sheets, then the full suite) and committed it before expanding.
- Added the other eight quizzes in two commits. Every wrong option is either an error that no living tradition teaches, or a position another tradition holds, labeled by its owner and stated from that tradition's own pinned text.
- `npm test`: 23 files, 1007 passed, 1 skipped (the skip was there before this plan).

## Task Commits

1. **Task 1: Slough of Despond (35)** - `8f8eefe` (feat)
2. **Task 2: Dark Night (65), Valley (98), Brother Adam (8), John Knox (24)** - `818818e` (feat)
3. **Task 3: Martin Luther (42), Augustine (74), Lady Geneva (90), Queen Wisdom (108)** - `1869c30` (feat)

**Plan metadata:** the docs(05-12) commit follows this file.

## The options as committed

Grades are the build's Flesch-Kincaid score (limit 8.0), shown as text/note; the right answer has a text only. No readability or tone exception is recorded on any card. A { quote } segment prints the quoted words in quotation marks plus its citation, so the note grades below count the plain words only.

### 35 Slough of Despond (warm, plain voice)
- Right (4.7): Look to Christ and what he has promised, not to a hidden list of the chosen.
- Error "Feelings decide" (0.5/3.8): By how sure you feel today. Note cites WCF 18.4 (quoted: "shaken, diminished, and intermitted") and WCF 18.2.
- Catholic (3.7/6.4): You cannot know for sure unless God tells you himself. Note: "This is the Catholic view." Trent Session VI ch. XII (quoted: "except by special revelation, it cannot be known whom God hath chosen unto Himself"), then one sentence on the Reformed answer.

### 65 Dark Night of the Soul (warm)
- Right (2.9): God keeps the seed of faith alive, even when it feels dead.
- Error "Never real" (1.3/3.6): Then it was never real faith in the first place. Note quotes WCF 18.4 ("never utterly destitute of that seed of God, and life of faith").
- Error "Try harder" (0.5/4.4): Bring it back by trying harder. It is all up to you. Note quotes WCF 18.4 ("by the operation of the Spirit, this assurance may in due time be revived") and cites Dort V.6.

### 98 Valley of the Shadow (warm)
- Right (7.3): God rules over suffering, he is never its author, and he works it for the good of his people.
- Error "Blind chance" (5.1/5.3): Nobody is in charge. Terrible things just happen. Note quotes Heidelberg Q26.
- Error "God is cruel" (3.8/5.5): God sends terrible things because he is cruel. Note quotes WCF 5.4 ("neither is nor can be the author or approver of sin") and cites WCF 5.7.

### 8 Brother Adam (first person)
- Right (3.0): No. Left alone, nobody wants God, but when God changes the heart, you choose him gladly.
- Arminian (1.6/5.9): You need God's grace first, but you can still resist it. Note cites Remonstrance Art. III and quotes Art. IV ("it is not irresistible").
- Error "No grace needed" (-0.5/4.2): Yes. Anyone can choose God any time, with no help from him. Note cites John 6:44 and quotes WCF 9.3.

### 24 John Knox (narrated)
- Right (7.6): God gathers his people through the message we tell, so telling someone is never wasted.
- Error "Means not needed" (3.2/4.6): It is not needed. God will save his chosen with or without a messenger. Note cites WCF 3.6 and quotes WCF 14.1 ("ordinarily wrought by the ministry of the Word").
- Error "Pick and choose" (3.8/5.2): Tell only the people who look as if God has chosen them. Note cites Acts 18:9, Acts 18:10 and Dort II.5.

### 42 Martin Luther (narrated; Lutheran comparison block)
- Right (2.8): You are the one who believes, and God is the one who gives you faith.
- Error "Faith as a work" (2.6/2.8): Faith is your own good work, and it earns your salvation. Note cites WCF 11.2 and quotes WCF 11.1 ("which faith they have not of themselves, it is the gift of God").
- Arminian (5.8/5.0): God chooses to save the people who will believe and keep on believing. Note quotes Remonstrance Art. I in full ("those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end") after "God decided in Christ to save".

### 74 Augustine (narrated)
- Right (3.2): No. Augustine taught that grace comes first more than a thousand years before Calvin.
- Error "Calvin's invention" (-0.8/3.8): Yes. Calvin made it up in the 1500s. Note quotes Augustine, On the Predestination of the Saints ch. 19.
- Error "A Bible-free idea" (4.5/5.2): It has no root in the Bible. It is only human philosophy. Note cites Ephesians 1:4 and Augustine ch. 36.

### 90 Lady Geneva (first person)
- Right (5.8): No. The church God gathers comes from every nation, and it is bigger than any one denomination.
- Error "Club membership" (2.5/6.7): Yes. Only people who belong to a Reformed church will be there. Note quotes Heidelberg Q54 and cites WCF 25.2.
- Error "Doctrine exam" (4.2/6.5): Yes. Only people who understand all five points of Calvinism will be there. Note cites WCF 25.1 and WCF 25.5.

### 108 Queen Wisdom (first person)
- Right (0.1): God's secret plans stay his. We hold to what he has shown us in his Word.
- Error "Secret knowledge" (5.8/6.8): We can tell who is chosen if we watch people closely enough. Note quotes Dort I.14 ("without vainly attempting to investigate the secret ways of the Most High") and cites Dort III/IV.7.
- Error "Never mention it" (5.8/5.3): We should never speak about election at all, since it is a secret. Note quotes Dort I.14 ("it is still to be published in due time and place in the Church of God") and cites WCF 3.8.

## Verification output

`npm run sources:check`: every section printed `OK`; no `DIFF` and no `MISSING` after each task; exit 0. The only other lines were `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (pre-existing) and `HASH CHANGED ccc`, which printed after Task 2 and did not print after Task 3 (the live Vatican page is dynamic).

`npx vitest run src/content src/QuestionCard.test.jsx src/App.flow.test.jsx`: 8 files, 586 passed. `quizOffenders` with `fixedRequired: QUIZ_READY` (the nine spaces) returns `[]`.

`for b in tracer traps characters places; do node scripts/signoff.mjs $b --check; done`: all four `up to date`; `p5-tracer` and `p5-core` also `up to date`.

Layer check against the `docs(05-11)` commit: `layers unchanged` (only `quiz` was added to the nine records).

## CCC record

This plan cites no Catechism paragraph and ran no `sources:refresh`. Every section the notes cite (Trent ch. XII, Remonstrance Art. I, III and IV, and the Reformed sections) was already stored, so `sources/registry.json` and `sources/extracts/*.json` are unchanged and the CCC registry record was not rewritten. The open item from plan 05-10 (the CCC 1037 hash differs from the live page) is untouched and still belongs to plan 05-27.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A test-harness control failed as soon as QUIZ_READY was non-empty**
- **Found during:** Task 1
- **Issue:** `the clone alone, with no fixed cards, is still read by every rule` runs every rule over `{}` plus the clone. The quiz rule in `RULES` always passes `fixedRequired: QUIZ_READY`, so with `[35]` it reported `space 35 quiz: is missing` for a question set that has no fixed cards at all.
- **Fix:** that one test now calls the quiz rule without a required list (a comment says why). `RULES.quizOffenders` is unchanged, so the shipped-data test still enforces QUIZ_READY. No rule or gate was weakened.
- **Files modified:** src/content/pool.test.js
- **Commit:** 8f8eefe

**Total deviations:** 1 auto-fixed (1 bug in a test control). **Impact:** none on scope; plan 05-13 inherits the fix.

## Authentication Gates

None.

## Known Stubs

None. Every option and note is complete data.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-20 is mitigated as planned: each of the three tradition-kind options (Catholic on 35, Arminian on 8 and 42) cites that tradition's own pinned source, and the note says only what the cited section says. T-05-SC: no package was installed.

## Notes for the sign-off (plan 05-14)

These lines are my framing or reading rather than a restatement of one cited sentence, so they deserve the user's eye:

- **35 Catholic option:** the closing sentence ("Reformed churches say a believer can be sure, since assurance rests on God's promises") is a gloss with no citation, because a tradition note may cite only its own sources and Scripture. The note repeats card 118's approved wording of Trent ch. XII. A reader who is anxious about assurance meets "You cannot know for sure" as an option; it is labeled "Not the Reformed answer" and stated as the Catholic view.
- **8 Arminian option:** "it is not irresistible" is Art. IV's own wording about the mode of grace's working; the note reads "it" as grace, which is what the article's sentence says. "Nobody can do anything truly good without grace" paraphrases Art. III.
- **42 Arminian option:** the quote is Art. I verbatim. "God's choice is of believers" is my reading of Art. I (the chosen are described as those who shall believe), and the Reformed sentence after it is a gloss. Art. I does not mention foreknowledge, so the note does not either.
- **65 and 98:** "Then it was never real faith" and "God sends terrible things because he is cruel" are the ideas the cards exist to correct; each note answers it at once. Tone gates pass (no exclamation mark, no satire word, no heavy-topic word), but the warm wording is a judgment call.
- **"No grace needed", "Club membership", "Doctrine exam", "Never mention it":** I chose these as errors no living church teaches. I cannot rule out that some small group holds one of them; the sheet should let the user veto any.
- **74 note:** "Paul wrote" follows the card's own wording for Ephesians.
- **Near the limit:** 24 right answer 7.6 and 98 right answer 7.3, which the syllable counter may undercount.

## Self-Check: PASSED

- No file was created by this plan other than this summary; the two modified files exist.
- Commits `8f8eefe`, `818818e` and `1869c30` are ancestors of HEAD (`git rev-list --count ad482a8..HEAD` printed 3 before this summary).
- Acceptance criteria re-run: QUESTIONS[35].quiz has three options and QUIZ_READY is exactly `[35, 65, 98, 8, 24, 42, 74, 90, 108]`; `quizOffenders` returns `[]`; the layer check printed `layers unchanged`.
- Plan verification re-run: `npm run sources:check` exit 0, no DIFF or MISSING; content and card suites pass including the Phase 4 sheet drift test; full `npm test` 23 files, 1007 passed, 1 skipped.
