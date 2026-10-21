---
phase: 05-a-question-every-third-draw
plan: 15
subsystem: content
status: complete
tags: [content, pool, tulip, quiz, sources, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the approved line-up of 40 rows with the tulip batch (plan 05-02) and the approved voice for cards, options and notes (sign-offs 1 to 3)
provides:
  - POOL[4] to POOL[8] (pool.blame-me, pool.mirror-images, pool.foreseen-faith, pool.died-for-whom, pool.irresistible-grace), tulip sub-batch a, each with every Phase 4 layer and a three-option quiz
  - 27 new CITES records and the sections newly pinned for them (wcf 3.2, 8.5, 8.8; dort I.9, III/IV.12; bsb Romans 9:19, 9:20, 9:22, 9:23, John 3:16, Psalm 110:3; Remonstrance Art. I and II, Dort I.5, I.6, I.10, I.15, II.3, II.5, II.8, III/IV.16 and WCF 3.1, 3.5, 3.7, 5.4, 6.1, 10.1, 10.2 were already stored)
  - POOL_IDS in src/content/pool.test.js extended to nine ids
affects: [05-16, 05-17, 05-27]

plan_head_before: 8d8e645571676d17f441df0447aabca46ee6219b
plan_head_after: 1128acea6f0cd1592e7986123ab22e7cd7b7a1be
commits: 3

actuals:
  tokens: 6850
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Where an Arminian option states the view of a tulip card, its note quotes only the Remonstrance article the option rests on, then closes with one uncited plain sentence for the Reformed side"
    - "A Go deeper paragraph may not type a Bible reference, even as 'John 3:16 is shown below'; the verse block is introduced as 'the verse shown below'"

key-files:
  created: []
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - sources/extracts/bsb.json
    - sources/extracts/dort.json
    - sources/extracts/wcf.json

key-decisions:
  - "All five sub-batch a rows are tone wry (none is weight heavy), so WARM_POOL is unchanged"
  - "Four of the five cards carry one Arminian tradition option quoted from Remonstrance Art. I, II or IV; pool.blame-me has two error options, because no tradition owns a wrong answer to the blame question"
  - "pool.foreseen-faith uses its own verse cite bsb-ephesians-1-4-verse (with the quote) beside the existing bsb-ephesians-1-4 reference, following the John 6:44 and John 6:44-ref pattern"

requirements-completed: [QST-04, QUIZ-03]

coverage:
  - id: D1
    description: "The first five tulip rows of the approved line-up are POOL[4] to POOL[8] in table order, each with compare null and a three-option quiz, and POOL_IDS equals the ids of POOL"
    requirement: QST-04
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#the pool list"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every quotation is an exact substring of its pinned edition, every citation resolves, every quip, answer, option text and note scores grade 8.0 or below with no exception, and the quiz, tone, fairness and voice rules hold"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool"
        status: pass
      - kind: other
        ref: "npm run sources:check prints OK for every section (152 lines), no DIFF and no MISSING"
        status: pass
    human_judgment: false
  - id: D3
    description: "The user approves the wording of the five cards, the Arminian option notes and the framing lines listed under Notes for the tulip sign-off"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Doctrine-facing wording is approved only by the user (D-03); a model reading it does not count (D-09). Plan 05-17 puts the whole tulip batch to the user."

duration: 17min
completed: 2026-10-21
---

# Phase 5 Plan 15: Tulip Sub-batch A Summary

**Five tulip pool cards (blame, mirror images, foreseen faith, died for whom, irresistible grace) written as POOL[4] to POOL[8] with quizzes, four of them with an Arminian option quoted from the Remonstrance, every quotation pinned and every string at grade 7.2 or below.**

## Performance

- **Duration:** about 17 min
- **Started:** 2026-10-21T08:10:00Z
- **Completed:** 2026-10-21T08:27:00Z
- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files modified:** 5 (all edited, none created)

## Accomplishments

- Wrote the blame-me card (Task 1) and ran the tracer gate (sources:check plus the content, game and card suites) green before the other four.
- Wrote mirror-images and foreseen-faith (Task 2), then died-for-whom and irresistible-grace (Task 3). `npm test`: 23 files, 1009 passed, 1 skipped (the skip was there before this plan).
- The three approved sheets (tracer, core, fixed quiz) still match the shipped data after the pool grew from four cards to nine, so none needed regeneration.

## Task Commits

1. **Task 1: first tulip card (pool.blame-me)** - `f52e6fa` (feat)
2. **Task 2: two more tulip cards (pool.mirror-images, pool.foreseen-faith)** - `041cbe0` (feat)
3. **Task 3: last tulip cards of the first half (pool.died-for-whom, pool.irresistible-grace)** - `1128ace` (feat)

**Plan metadata:** the docs commit follows this file.

## The five cards as committed

Each card has voice plain, tone wry, no comparison block, no exceptions, and a quiz of the right answer first then two wrong options. Grades are the build's Flesch-Kincaid score (limit 8.0). Order of grades: quip, answer, right option, wrong option 1 text, note, wrong option 2 text, note.

| id | Question (the line-up's line) | Grades | Wrong options |
|----|-------------------------------|--------|---------------|
| pool.blame-me | If God ordained everything, how can he blame me? | 5.9, 6.1, 0.2, 0.9, 4.2, 2.6, 3.0 | error "Plan excuses me" (cites WCF 5.4, Dort I.5); error "God makes me sin" (cites WCF 3.1, James 1:13) |
| pool.mirror-images | Are election and reprobation two mirror images? | 4.9, 2.2, 3.7, 4.8, 3.4, 0.8, 4.8 | error "Equal causes" (Dort I.5, I.6); tradition arminian (Remonstrance Art. I) |
| pool.foreseen-faith | Did God choose me because he knew I would believe? | 3.4, 3.2, 1.3, 2.3, 3.7, 0.7, 4.8 | tradition arminian (Remonstrance Art. I); error "Earned it" (WCF 3.5, Dort I.9) |
| pool.died-for-whom | Did Jesus die for everyone or only for the elect? | 4.2, 6.9, 1.6, 6.2, 6.3, 4.9, 5.3 | tradition arminian (Remonstrance Art. II); error "Gospel not for all" (Dort II.5, II.3) |
| pool.irresistible-grace | If grace is irresistible, does God drag people in against their will? | 7.2, 3.2, 3.1, 6.9, 6.9, 3.2, 3.9 | tradition arminian (Remonstrance Art. IV); error "Dragged in" (WCF 10.1, Dort III/IV.16) |

Quips as shipped:

- pool.blame-me: "Blaming the decree makes a poor alibi. The Confession says the sinfulness of sin comes from the creature, never from God."
- pool.mirror-images: "Symmetry looks tidy on a whiteboard. The Canons will not draw it that way: one is a gift, and the other is a judgment on sin."
- pool.foreseen-faith: "God did not pick his team after watching tryouts. The Confession says his choice was not based on faith or good deeds he saw coming."
- pool.died-for-whom: "'Limited' is the TULIP word that needs the most explaining. The short version: the cross is enough for the whole world."
- pool.irresistible-grace: "Irresistible sounds like a kidnapping. The Confession describes a change of heart instead, and then the person walks in gladly."

Verse blocks: Romans 9:20, Romans 9:23, Ephesians 1:4, John 3:16, Psalm 110:3 (each a whole BSB verse, none shared with a fixed card). Go deeper quotations (one or two per card, all non-BSB): blame-me WCF 5.4 and Dort I.5; mirror-images Dort I.6 and WCF 3.7; foreseen-faith WCF 3.2 and Dort I.9; died-for-whom Dort II.3 and II.8; irresistible-grace WCF 10.1 and Dort III/IV.12.

## Verification output

`npm run sources:check` after the last task: `OK` for 152 sections, no `DIFF`, no `MISSING`, no `FAIL`. Two informational lines, neither a failure: `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (pre-existing) and `HASH CHANGED ccc` (see Deviations).

`npm test`: 23 files, 1009 passed, 1 skipped. `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 821 passed, 1 skipped.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] A typed Bible reference in the died-for-whom Go deeper text**
- **Found during:** Task 3, first test run
- **Issue:** the last paragraph opened "John 3:16 is shown below." The V7 rule rejects a typed citation in a plain string, so five verify tests failed (the pool clone tests share the shipped pool).
- **Fix:** the paragraph now opens "The verse shown below is among the best known in the Bible."
- **Files modified:** src/content/questions.js
- **Commit:** 1128ace (the fix landed before the task commit)

**Total deviations:** 1 auto-fixed (1 bug). **Impact:** none on scope.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` on every run: the live Vatican page for CCC 1037 returned different bytes again (hash `6c2fdf58...` against the committed `d82d75ea...`, `retrievedOn` 2026-10-21). No card in this plan cites the Catechism. I restored the file with `git checkout -- sources/registry.json` after each refresh and committed no registry change. As a result `npm run sources:check` prints `HASH CHANGED ccc` (informational, exit 0). Whoever next touches the CCC record (plan 05-27 or the release check) should decide whether to pin the new hash.

## Authentication Gates

None.

## Known Stubs

None. The cards and quizzes are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-25 (quotation accuracy) is mitigated as planned: V3 exact-substring matching passes for every new quote, V7 segment rules and the quiz citation rules pass, and the tradition-kind notes cite only the Remonstrance. Every quoted section is to be printed in full on the tulip sheet by plan 05-16. T-05-SC: no package was installed.

## Notes for the tulip sign-off (plan 05-17)

These are the judgment calls and framing lines of this plan's five cards. Each is the card's own wording or an inference rather than a restatement of one cited sentence, so each deserves the user's eye.

1. **Arminian options say "Yes" where the article does not use the question's words.** pool.foreseen-faith's option answers "Did God choose me because he knew I would believe?" with "Yes. God decided to save the people who would believe in his Son, through his grace." Remonstrance Art. I speaks of those who "shall believe" and never uses "foreknew" or "foresaw" (the setup screen's own anchor note for the U says the same). The note quotes only the words of the article through "this his Son Jesus" and leaves out "and shall persevere", which the option text also omits. pool.mirror-images has the Arminian option "Yes. God saves those who believe and leaves those who do not believe in their sin"; the Remonstrance does not use the word mirror, and the quoted words run on to "and to condemn them as alienate from Christ" so the option is not softened. Say whether both read as fair statements of the Remonstrants.
2. **One reading rests on an editorial bracket.** pool.foreseen-faith, Go deeper paragraph 5: "The Canons read it to mean that we were chosen to be holy, and not because we already were." This rests on Dort I.9 in Schaff's English, which prints "'He hath chosen us [not because we were, but] that we should be holy'". The bracketed words are the edition's insertion, not Paul's.
3. **The Ephesians 1:4 verse block ends "In love".** The BSB plain text divides the sentence there (verse 5 begins "He predestined us"), and the build requires the block to be the whole verse as stored. The reader sees a verse that stops mid-sentence.
4. **Paul's reply in Romans 9.** pool.blame-me, last Go deeper paragraph: "He does not offer a theory. He reminds the one asking who God is." This is a reading of Romans 9:19 and 9:20, not a quotation. pool.mirror-images, last paragraph, sets the verse before the verse block (God "bears with great patience the vessels of his wrath", Romans 9:22) beside the block (vessels of mercy "prepared in advance for glory", Romans 9:23) and draws no conclusion from the difference in wording.
5. **Quips that aim at a habit.** "Poor alibi" (blame-me), "whiteboard symmetry" (mirror-images), "tryouts" (foreseen-faith), "the word that needs the most explaining" (died-for-whom) and "kidnapping" (irresistible-grace) are each aimed at a habit of speech or of explaining, and none at the doctrine, but the user decides. pool.irresistible-grace's quip scores 7.2, close to the limit, and the syllable counter may undercount.
6. **"Reprobation" in a question line.** pool.mirror-images keeps the approved line-up's word. The answer and options say "passed by" and "judgment on sin", and no hell or damnation word appears on the card.
7. **Plain-answer claims that go a little past one sentence of a source.** pool.blame-me: "I do it willingly" (WCF 3.1 on no violence to the will; WCF 9.1). pool.mirror-images: "left in the sin they chose" (Dort I.15, "willfully plunged themselves"). pool.died-for-whom: "it works without fail" (WCF 8.8, "certainly and effectually"; Dort II.8, "infallibly"). pool.irresistible-grace Go deeper paragraph 4: "the word irresistible does not mean the will is skipped. It means that when God works in this way, his grace does not fail" is the card's summary of Dort III/IV.12 and 16 and WCF 10.1.
8. **Psalm 110:3.** The verse block is the Psalm's line about willing people on the day of battle. The card says only that it "pictures God's people as willing" and that the Confession and Canons "say where that willingness comes from"; it makes no claim about the Psalm's original setting or its messianic reading.
9. **Option note phrasing for the Reformed side.** Each Arminian note ends with one uncited plain sentence for the Reformed view ("faith itself is God's gift", "God's choice comes first, and that faith follows from it", "differ on what his death was meant to do", "God's call changes the will, so it does not fail"). Tradition notes may cite only their own sources and Scripture, so these carry no citation of their own; they restate cards' Go deeper layers.
10. **Shared sections by design.** WCF 3.7 and Dort I.15 (also on Path of Election and The Dark Wood), Dort III/IV.16 (fatalism), Dort II.5 (share-the-gospel) and Dort I.10 (Forest of Scripture) appear here as the line-up planned. No question line, quip, plain answer or verse block repeats a fixed card's.
11. **No tone allowance and no readability exception** was added. The tone and option labels (Plan excuses me, God makes me sin, Equal causes, Earned it, Gospel not for all, Dragged in) are new and not yet approved.

## Self-Check: PASSED

- Commits present on main: f52e6fa, 041cbe0 and 1128ace (all ancestors of HEAD).
- Acceptance criteria re-run: POOL has nine records and POOL_IDS equals their ids; POOL[4] to POOL[8] are the first five tulip rows of the line-up in table order with the line-up's question lines; each has compare null and a quiz of three options (right then error, tradition or both); `npm run sources:check` has no DIFF or MISSING; the content, game, card, flow and characterization suites pass; full `npm test` passes (1009 passed, 1 skipped, the skip being older than this plan).
- No em-dash or curly quote appears in any line this plan added (scripted scan of the diff).

Ready for 05-16 (the rest of the tulip batch and its sign-off sheet).
