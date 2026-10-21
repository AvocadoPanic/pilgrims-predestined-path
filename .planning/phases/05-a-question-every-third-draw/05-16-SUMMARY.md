---
phase: 05-a-question-every-third-draw
plan: 16
subsystem: content
status: complete
tags: [content, pool, tulip, quiz, sources, signoff, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the first five tulip cards (plan 05-15, POOL[4] to POOL[8]) and the approved voice for cards, options and notes (sign-offs 1 to 3)
provides:
  - POOL[9] to POOL[12] (pool.total-depravity, pool.individual-or-church, pool.why-the-cross, pool.limited-seats), tulip sub-batch b, each with every Phase 4 layer and a three-option quiz
  - 23 new CITES records and the sections newly pinned for them (wcf 3.4, 6.4, 16.7; dort I.11, III/IV.4; bsb Romans 2:15, 8:30, Ephesians 1:7, Luke 14:22, 14:23)
  - BATCHES['p5-tulip'] in scripts/signoff.mjs and the generated sheet 05-SIGNOFF-4-tulip.md for all nine tulip cards
  - POOL_IDS in src/content/pool.test.js extended to thirteen ids
affects: [05-17, 05-27]

plan_head_before: 8ec516153d024d444ce30c68140f5873607d619c
plan_head_after: babc2c697b07d037d9a4074da04e927da3925417
commits: 3

actuals:
  tokens: 6757
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A { quote } segment already prints its own citation, so a { cite } for the same section is not placed straight after it; the cite goes after the paraphrase and the quote after it"
    - "An Arminian option note quotes the whole condition of Remonstrance Art. I through 'even to the end' when the option is about who is chosen, so no word of the article is trimmed"
    - "A line-up question line with double quotes is written with single quotes, because V7 rejects a double quote in any plain string"

key-files:
  created:
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-4-tulip.md
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - scripts/signoff.mjs
    - sources/extracts/bsb.json
    - sources/extracts/dort.json
    - sources/extracts/wcf.json

key-decisions:
  - "All four sub-batch b rows are tone wry (none is weight heavy), so WARM_POOL is unchanged"
  - "pool.individual-or-church adds WCF 25.1 to the line-up's planned sources (Dort I.7, WCF 3.4), because it is the one section that joins persons and church"
  - "pool.total-depravity, pool.why-the-cross and pool.limited-seats carry no Arminian option: Remonstrance Art. III agrees on inability, and Art. II and Art. I say nothing the card could fairly set against the other two"
  - "The question line of pool.total-depravity uses single quotes where the line-up has double quotes (V7 gate)"

requirements-completed: [QST-04, QUIZ-03]

coverage:
  - id: D1
    description: "Every tulip row of the approved line-up (rows 5 to 13) is a pool card in line-up order, and POOL_IDS and BATCHES['p5-tulip'].pool list the same nine ids"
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
        ref: "npm run sources:check prints OK for 162 sections, no DIFF, no MISSING, no FAIL"
        status: pass
    human_judgment: false
  - id: D3
    description: "05-SIGNOFF-4-tulip.md is printed from the shipped data for all nine tulip cards and `node scripts/signoff.mjs p5-tulip --check` passes"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/signoff.test.js (checkBatch for every committed sheet)"
        status: pass
      - kind: other
        ref: "node scripts/signoff.mjs p5-tulip --check prints: up to date: 05-SIGNOFF-4-tulip.md"
        status: pass
    human_judgment: false
  - id: D4
    description: "The user approves the wording of the nine tulip cards, the Arminian option notes and the framing lines listed under Notes for the tulip sign-off"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Doctrine-facing wording is approved only by the user (D-03); a model reading it does not count (D-09). Plan 05-17 puts the whole tulip batch to the user."

duration: 20min
completed: 2026-10-21
---

# Phase 5 Plan 16: Tulip Sub-batch B and the Tulip Sheet Summary

**Four more tulip pool cards (total depravity, individuals or church, why the cross, limited seats) with quizzes, every quotation pinned and every string at grade 7.9 or below, and the nine-card tulip sign-off sheet printed from the shipped data.**

## Performance

- **Duration:** about 20 min
- **Started:** 2026-10-21T08:30:20Z
- **Completed:** 2026-10-21T08:50:00Z
- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files modified:** 6 edited, 1 created (the generated sheet)

## Accomplishments

- Wrote pool.total-depravity (Task 1) and ran the tracer gate (sources:check plus the content, game and card suites) green before the other three.
- Wrote pool.individual-or-church and pool.why-the-cross (Task 2), then pool.limited-seats, `BATCHES['p5-tulip']` and the sheet (Task 3).
- `npm test`: 23 files, 1009 passed, 1 skipped (the skip was there before this plan). `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 821 passed, 1 skipped.
- The three approved sheets (tracer, core, fixed quiz) still match the shipped data; none needed regeneration.

## Task Commits

1. **Task 1: first card of the second tulip half (pool.total-depravity)** - `f4aaa19` (feat)
2. **Task 2: two more tulip cards (pool.individual-or-church, pool.why-the-cross)** - `244ff54` (feat)
3. **Task 3: last tulip card and the tulip sheet (pool.limited-seats, p5-tulip)** - `babc2c6` (feat)

**Plan metadata:** the docs commit follows this file.

## The four cards as committed

Each card has voice plain, tone wry, no comparison block, no exceptions, and a quiz of the right answer first then two wrong options. Grades are the build's Flesch-Kincaid score (limit 8.0). Order of grades: quip, answer, right option, wrong option 1 text, note, wrong option 2 text, note.

| id | Question (the line-up's line) | Grades | Wrong options |
|----|-------------------------------|--------|---------------|
| pool.total-depravity | Does 'total depravity' mean everyone is as bad as possible? | 7.2, 3.5, 4.8, 3.0, 7.9, 3.7, 7.1 | error "As bad as possible" (cites Dort III/IV.4, WCF 16.7); error "Basically good" (cites WCF 9.3, Romans 3:20) |
| pool.individual-or-church | Is election about individuals or about the church as a group? | 6.3, 6.4, 5.6, 2.4, 6.1, 5.2, 5.3 | tradition arminian (Remonstrance Art. I); error "Chosen alone" (WCF 25.1, Dort I.7) |
| pool.why-the-cross | If God chose us, why did Jesus need to die? | 3.3, 5.3, 2.1, 4.6, 5.4, 1.2, 2.9 | error "Cross not needed" (WCF 3.6, 8.5); error "Cross wins God over" (Dort II.8) |
| pool.limited-seats | Are there only so many seats in heaven? | 5.8, 5.5, 5.3, 3.3, 5.5, 3.0, 3.1 | error "First come, first served" (WCF 3.4, John 6:37); error "Number left open" (WCF 3.4, Dort I.11) |

Quips as shipped:

- pool.total-depravity: "Your kind neighbor is not a secret monster. Total depravity says sin touches every part of us, not that anyone is as bad as possible."
- pool.individual-or-church: "Election is not a list of loners. The Canons speak of a certain number of persons, and the Confession gathers them all into one church."
- pool.why-the-cross: "A plan with no road goes nowhere. The Confession says God chose his people for glory and chose the way there too: the cross."
- pool.limited-seats: "Heaven has no sold-out sign. The number is certain, as the Confession says, yet Jesus says he will never drive away anyone who comes."

Verse blocks: Romans 2:15, Romans 8:30, Ephesians 1:7, Luke 14:22 (each a whole BSB verse as stored, none shared with a fixed card). Go deeper quotations (two per card, all non-BSB): total-depravity WCF 6.4 and Dort III/IV.4; individual-or-church Dort I.7 and WCF 3.4; why-the-cross WCF 3.6 and Dort II.8; limited-seats WCF 3.4 and Dort I.11.

## The tulip sheet

`.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-4-tulip.md`, 1261 lines, generated by `node scripts/signoff.mjs p5-tulip` for the nine cards in line-up order (blame-me, mirror-images, foreseen-faith, died-for-whom, irresistible-grace, total-depravity, individual-or-church, why-the-cross, limited-seats). It prints every layer, the pick and reveal views, the three options with kind, label and note, quotes in bold beside their sections, paraphrases beside the cited sections in full and the reading scores. It carries four questions (wording, error labels, the five Arminian options, the setup-screen TULIP glosses printed in full). `node scripts/signoff.mjs p5-tulip --check` prints `up to date`, the plan's text check prints `sheet complete`, and the sheet ends with `Status: awaiting sign-off`. No stop for approval was made, as instructed.

## Verification output

`npm run sources:check` after the last task: `OK` for 162 sections, no `DIFF`, no `MISSING`, no `FAIL`. Two informational lines, neither a failure: `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (pre-existing) and `HASH CHANGED ccc` (see below).

## Deviations from Plan

None - plan executed as written. Two slips of my own were caught before the first commit that held them and need no deviation record: a string with an unescaped apostrophe (a parse error, fixed at once) and a quote segment followed directly by a cite for the same section on pool.limited-seats (the sheet would print the citation twice; the cite now follows the paraphrase).

**Total deviations:** 0.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` on every run: the live Vatican page for CCC 1037 returned different bytes again (`rawSha256` `6c2fdf58...` against the committed `d82d75ea...`, `retrievedOn` 2026-10-21). No card in this plan cites the Catechism. I restored the file with `git checkout -- sources/registry.json` after each refresh and committed no registry change. `npm run sources:check` therefore prints `HASH CHANGED ccc` (informational, exit 0). Whoever next touches the CCC record (plan 05-27 or the release check) should decide whether to pin the new hash.

## Authentication Gates

None.

## Known Stubs

None. The cards and quizzes are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-26 (quotation accuracy) is mitigated as planned: V3 exact-substring matching passes for every new quote, V7 segment rules and the quiz citation rules pass, and the tradition-kind note cites only the Remonstrance. Every quoted section is printed in full on the tulip sheet for the user's check in plan 05-17. T-05-SC: no package was installed.

## Notes for the tulip sign-off (plan 05-17)

These are the judgment calls and framing lines of this plan's four cards and the sheet. Plan 05-15's own list (its SUMMARY, "Notes for the tulip sign-off") covers the first five cards and goes to the user with these.

1. **Quote marks in a question line.** The line-up's row 10 is `Does "total depravity" mean everyone is as bad as possible?`. The V7 gate rejects a double quote in any plain string, the question line included, so the card reads `Does 'total depravity' mean everyone is as bad as possible?`. The words are the line-up's; only the quote marks differ.
2. **"No" on total depravity rests on two sections that never say "as bad as possible".** pool.total-depravity's answer says some light of nature remains and people still do things that are good for others. That is the card's summary of Dort III/IV.4 (glimmerings of natural light, regard for virtue and good order) and WCF 16.7 (works of the unregenerate may be of good use to themselves and others). The card does not hide the strong side: Go deeper quotes WCF 6.4 ("utterly indisposed, disabled, and made opposite to all good, and wholly inclined to all evil") first, and says Dort and WCF 16.7 call that light and those works unable to save or to please God. Say whether the balance is fair.
3. **Scores close to the limit.** pool.total-depravity's first error note scores 7.9, its quip 7.2 and its second note 7.1. The syllable counter may undercount, as the sheet says.
4. **Romans 2:15 as the verse block.** The BSB plain text ends the verse with no punctuation (the sentence runs into verse 16), so the block stops mid-sentence, as Ephesians 1:4 did on plan 05-15's card. Paul says it of people who do not have the law; the card says "Paul speaks of a conscience at work in people who do not have the law" and sets Romans 3:20 beside it. That pairing is the card's own reading, not a quotation.
5. **"Basically good" and "As bad as possible" as error labels.** Neither is the name of a position a living church holds. The first is a caricature of the view that people can turn to God without grace (WCF 9.3 and Romans 3:20 answer it), the second of the misreading the card exists to correct. No Arminian option was offered: the setup screen's own T anchor note says Remonstrance Art. III agrees that a person cannot do truly good things without grace.
6. **The Arminian option on pool.individual-or-church is the card's reading of Art. I.** "A group. God chose those who believe in Christ and keep believing, and each person joins them by faith." The Remonstrance never uses the words group, church or corporate. It speaks of those who believe and persevere. The note quotes the whole condition, "those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end", with nothing cut. Plan 05-15's foreseen-faith note quotes only through "this his Son Jesus" and leaves out "and shall persevere"; the two cards now treat the article differently, and you may want them to match.
7. **WCF 25.1 is a source the line-up did not plan.** The row names Dort I.7 and WCF 3.4. WCF 25.1 (the invisible church "consists of the whole number of the elect ... gathered into one, under Christ the head thereof") is the section that joins persons and church, so the answer, a Go deeper paragraph and the "Chosen alone" note rest on it. It is also on the Castle of Rome card. The card keeps WCF 25.1 as a reference, never a quotation in Go deeper.
8. **The corporate reading has no source of its own.** The Go deeper paragraph that says "Some readers prefer to speak of election mainly as God's choice of a people in Christ" is plain wording with no citation, because the corporate reading is not one of the three registered traditions and Go deeper may not cite a tradition's source (line-up Q3). It then sets Paul's plural "chose us in Christ" (Ephesians 1:4, a reference) against the persons of Dort and the Westminster Confession. Say whether that states the corporate reading fairly.
9. **"Angels and men" in the WCF 3.4 paragraph.** pool.individual-or-church says "the angels and men who are predestined are 'particularly and unchangeably designed'", keeping the Confession's own words rather than leaving the angels out. Row 40 (pool.angels) comes later in the traditions batch.
10. **Romans 8:30 is on two rows.** The line-up gives it to row 11 (this card) and to row 34 (pool.catholics-predestination). Both are pool cards, so no fixed card repeats it, but the traditions batch will need a different verse block or an explicit approval of the repeat.
11. **pool.why-the-cross has two errors and no tradition option.** "Cross not needed" (God chose us, so nothing else was needed) and "Cross wins God over" (Jesus died to persuade a reluctant God). The second is the card's name for a common misreading of substitution, answered from Dort II.8 ("sovereign counsel and most gracious will and purpose of God the Father"). The answer's claim that Christ "fully satisfied God's justice" restates WCF 8.5 in plain words.
12. **"Chose the way there too" and "choosing and redeeming belong together".** The quip's wording stands for WCF 3.6's "appointed ... foreordained all the means". The last Go deeper paragraph of pool.why-the-cross says Paul wrote the verse block in the same passage as "chose us in Christ" (Ephesians 1:4 and 1:7 are three verses apart) and that the letter keeps the two together. The second half is the card's reading.
13. **pool.limited-seats joins the Confession and Jesus's words in one answer.** The answer says the number cannot grow or shrink (WCF 3.4, Dort I.11) and "is not a limit that locks anyone out, because Jesus says he will never drive away the one who comes" (John 6:37, a reference). Neither confession says the number is not a ceiling; that is the card's reading, and Go deeper's third paragraph says plainly that neither text speaks of "a ceiling that turns people away".
14. **The banquet parable.** Luke 14:22 is the verse block and Luke 14:23 a reference. The card says the master sends the servant out again so that his house will be full and ends "The picture is of a host who wants a full house". That is a description of the parable, with no claim about who the banquet stands for. The verse block carries its own single quotes ('Sir,' and the servant's reply), as stored.
15. **"Number left open" is an error, not a tradition.** It says God has no one in particular in mind, so the number can change. The Remonstrance article speaks of those who believe and never of a number, so no Arminian option was written here; saying that "a number can change" is Arminian would put words in the article.
16. **Quips that aim at a habit or a picture.** "Your kind neighbor is not a secret monster" (total-depravity), "not a list of loners" (individual-or-church), "a plan with no road goes nowhere" (why-the-cross) and "no sold-out sign" (limited-seats). None is aimed at a person or a church. The user decides.
17. **No tone allowance and no readability exception** was added. The option labels (As bad as possible, Basically good, Chosen alone, Cross not needed, Cross wins God over, First come first served, Number left open) are new and not yet approved. The sheet's Q2 prints all thirteen labels of the batch, and its Q4 prints the five setup-screen TULIP glosses; I read the T and L glosses against the new cards and found no contradiction (inference, not a check by a test).

## Self-Check: PASSED

- Commits present on main: f4aaa19, 244ff54 and babc2c6 (all ancestors of HEAD); `git rev-list --count 8ec5161..HEAD` was 3 before this file.
- Files present: `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-4-tulip.md`, `src/content/questions.js`, `src/content/pool.test.js`, `scripts/signoff.mjs`.
- Acceptance criteria re-run: POOL has thirteen records and POOL_IDS equals their ids; the last four are the tulip rows 10 to 13 in line-up order with the line-up's question lines (row 10 with single quotes, see Notes); each has compare null and a quiz of three options; BATCHES['p5-tulip'].pool lists all nine tulip ids in line-up order; `npm run sources:check` has no DIFF or MISSING; the content, game, card, flow and characterization suites pass; `node scripts/signoff.mjs p5-tulip --check` passes; the sheet ends with `Status: awaiting sign-off`; full `npm test` passes (1009 passed, 1 skipped, the skip being older than this plan).
- No em-dash or curly quote appears in any line this plan added (scripted scan of the diff), and none of the banned phrases from the global word list.

Ready for 05-17 (the tulip sign-off with the user).
