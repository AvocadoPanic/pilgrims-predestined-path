---
phase: 05-a-question-every-third-draw
plan: 22
subsystem: content
status: complete
tags: [content, pool, heavy, warm, quiz, sources, signoff, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: heavy sub-batch a (plan 05-21), the approved line-up (heavy rows 23 to 31) and the sign-off sheet generator (plans 05-02, 05-10, 05-19, 05-21)
provides:
  - POOL[27] to POOL[30] (pool.pharaoh, pool.judas, pool.love-for-the-not-chosen, pool.many-called), heavy sub-batch b, each with every Phase 4 layer and a three-option quiz
  - 16 new CITES records and the sections newly pinned for them (wcf 5.6; dort none new; bsb Exodus 7:3, 8:15, 9:12, Luke 22:22, Ezekiel 33:11, Matthew 22:2, 22:3, 22:10, 22:14)
  - POOL_IDS in src/content/pool.test.js extended to thirty-one ids (WARM_POOL already held pool.judas and pool.love-for-the-not-chosen and is unchanged)
  - BATCHES['p5-heavy'] in scripts/signoff.mjs and the generated sheet 05-SIGNOFF-6-heavy.md for the whole heavy batch (rows 23 to 31), ending Status: awaiting sign-off
affects: [05-23, 05-27]

plan_head_before: b40a9d8268b556386d87ee96b7ea3dc6943b81ca
plan_head_after: d8cc40f77db17d1161340ce9534db07723e53b85
commits: 3

actuals:
  tokens: 38000
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A card that states a link its sources do not make (WCF 5.6 and Pharaoh, WCF 3.1 and Judas, Matthew 22:14 and the two calls) says in Go deeper that the sections do not name the person or the verse, and marks the link as the card's own"
    - "A card on a question whose key word the cited sections never use (God's love) answers with what the sections say and stops, as pool.babies-who-die does"
    - "A card question that holds a quoted phrase uses single quotes, because the build refuses a double quote in any plain string"

key-files:
  created:
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-6-heavy.md
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - scripts/signoff.mjs
    - sources/extracts/bsb.json
    - sources/extracts/wcf.json

key-decisions:
  - "Sub-batch b is rows 28 to 31 (pharaoh, judas, love-for-the-not-chosen, many-called), written warm. Judas and love-for-the-not-chosen are line-up weight heavy and already in WARM_POOL; pharaoh and many-called are line-up weight medium and warm by my choice, like pool.want-all-saved in plan 05-21, so they are not in WARM_POOL"
  - "No heavy-topic word is in any quip, plain answer, option text or note on the four cards, and no tone allowance or readability exception was added"
  - "Dort I.6 (planned for Pharaoh) and Romans 9:17 and 9:18 are not used, so the Pharaoh card stays on Pharaoh and does not turn to the non-elect"
  - "The end of Dort III/IV.9 ('The fault lies in themselves') is left out of the two cards that cite that section, because a worried reader may hear it as blame"
  - "The sheet's Q3 says plans 05-21 and 05-22 left no line out for want of a heavy-topic word"

requirements-completed: []

coverage:
  - id: D1
    description: "Every heavy row of the approved line-up (rows 23 to 31) is a pool card in line-up order, tone warm, with every Phase 4 layer and a three-option quiz, and POOL_IDS lists the same ids as POOL"
    requirement: QST-04
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#the pool list"
        status: pass
    human_judgment: false
  - id: D2
    description: "No quip, plain answer, option text or note on a heavy card holds a heavy-topic word, an exclamation mark or a satire word, and every WARM_POOL id present in POOL has tone warm"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool (toneOffenders) and the WARM_POOL test"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every quotation is an exact substring of its pinned edition, every citation resolves, no built file holds more stored source text than the shipped quotes, every gated string scores grade 8.0 or below with no exception, and the quiz, fairness, voice and retired-phrase rules hold"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "npm test: 23 files, 1009 passed, 1 skipped"
        status: pass
      - kind: other
        ref: "npm run sources:check exits 0 with OK for 211 sections, no DIFF, no MISSING, no FAIL"
        status: pass
  - id: D4
    description: "The heavy sheet is printed from the shipped data for the whole heavy batch and node scripts/signoff.mjs p5-heavy --check passes"
    requirement: QST-04
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs p5-heavy --check prints 'up to date'; src/content/signoff.test.js checks every committed sheet"
        status: pass
    human_judgment: false
  - id: D5
    description: "The user approves the wording, tone and doctrinal limits of the nine heavy cards at the heavy sign-off"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Heavy topics read by grieving and anxious people, and the fairness of what each card says and leaves unsaid, are approved only by the user (D-03); plan 05-23 puts the whole heavy batch to the user"

duration: 80min
completed: 2026-10-21
---

# Phase 5 Plan 22: Heavy Sub-batch B and the Heavy Sheet Summary

**Four warm pool cards (Pharaoh's hardening, Judas, God's love for those not chosen, "many are called, but few are chosen") that each say where their sources stop, and the generated sign-off sheet for all nine heavy cards.**

## Performance

- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files:** 5 modified (questions.js, pool.test.js, signoff.mjs, bsb.json, wcf.json), 1 created (the sheet) besides this summary
- **Commits:** 3 task commits
- `npm test`: 23 files, 1009 passed, 1 skipped (the skip is older than this plan).
- `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 821 passed, 1 skipped.
- `npm run sources:check`: exit 0, OK for 211 sections, no DIFF, no MISSING, no FAIL. The one informational line is `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (older than this plan).
- `node scripts/signoff.mjs p5-heavy --check`: up to date. The Task 3 completeness check printed `sheet complete`.

## Task Commits

1. **Task 1: first heavy card of the second half (pool.pharaoh)** - `f7f6588` (feat)
2. **Task 2: two more heavy cards (pool.judas, pool.love-for-the-not-chosen)** - `4b1eed3` (feat)
3. **Task 3: last heavy card and the heavy sheet (pool.many-called, BATCHES['p5-heavy'], 05-SIGNOFF-6-heavy.md)** - `d8cc40f` (feat)

**Plan metadata:** the docs commit follows this file.

## The four cards as committed

Each card has voice plain, tone warm, compare null, no exceptions, and a quiz of the right answer first then two wrong options, both kind error (no tradition option). Grades are the build's Flesch-Kincaid score (limit 8.0), in the order quip, answer, right option, wrong option 1 text, note, wrong option 2 text, note.

| id | Question (the line-up's line) | Grades | Wrong options |
|----|-------------------------------|--------|---------------|
| pool.pharaoh | Did God harden Pharaoh, or did Pharaoh harden himself? | 3.6, 6.1, 3.7, 1.5, 5.3, 4.2, 3.5 | "Only Pharaoh" (Exodus 7:3, 9:12); "Pharaoh a puppet" (Exodus 8:15, WCF 5.4) |
| pool.judas | Was Judas predestined to betray Jesus? | 4.3, 6.6, 6.7, 1.5, 4.3, 0.6, 5.8 | "Judas was forced" (WCF 3.1, Luke 22:22); "No plan at all" (Luke 22:22, WCF 5.4) |
| pool.love-for-the-not-chosen | Does God love people who are not chosen? | 2.6, 6.5, 4.7, 1.5, 0.5, 3.0, 5.6 | "Gifts for some" (Dort III/IV.9); "Tell no one else" (Dort II.5) |
| pool.many-called | What does 'many are called, but few are chosen' mean? (single quotes: a plain string may not hold double quotes) | 5.3, 6.6, 5.9, 6.8, 6.7, 4.4, 6.1 | "A small invitation" (Dort II.5, III/IV.8); "Good enough" (WCF 10.2) |

No score is 7.0 or above. The highest are 6.8 (pool.many-called, wrong option 1 text), 6.7 (pool.judas right option; pool.many-called wrong option 1 note) and 6.6 (the Judas and many-called answers).

Quips as shipped:

- pool.pharaoh: "The Bible says both. The Confession says God hardens as a righteous judge, and the sin is never his."
- pool.judas: "Jesus spoke of God's plan and of woe to the betrayer in one sentence. The Confession holds the same two things together."
- pool.love-for-the-not-chosen: "The Canons answer with what God does: he calls, he promises, and he gives. This card says no more than that."
- pool.many-called: "Many are called, few are chosen. The confession sections cited here never mention this verse, so we read it beside what they do say."

Verse blocks (each a whole BSB verse as stored, none shared with a fixed card): Exodus 9:12, Luke 22:22, Ezekiel 33:11, Matthew 22:14. Go deeper quotations (non-BSB): pharaoh WCF 5.6 twice; judas WCF 3.1 and WCF 5.4 (both existing quote cites); love Dort III/IV.8 and III/IV.9; many-called Dort III/IV.9 and WCF 10.1. Every plain answer names a trusted person and every card points to Christ somewhere (Judas, love and many-called in the answer; pharaoh in Go deeper through Dort II.5).

## The heavy sheet

`.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-6-heavy.md` (1263 lines): the nine heavy cards in line-up order, each with every layer, the pick and reveal views, the three options with kind, label and note, quotes beside matched source text, reading scores and tone-lexicon hits (none on any card). Four questions: Q1 wording (default none), Q2 read as an anxious child or grieving adult (default no change), Q3 lines left out for want of a heavy-topic word (default none allowed), Q4 whether any card says more than its sections (default no). It ends `Status: awaiting sign-off`.

## Lines left out

- **Nothing was dropped for a heavy-topic word**, in this plan or in 05-21 (see the sheet's Q3).
- Dort I.6 (planned for Pharaoh), Romans 9:17 and 9:18, John 17:12 and Luke 22:3 (Judas), John 3:16 (God's love) and Matthew 22:11 to 22:13 (many-called) are not cited. Reasons are in the judgment calls below.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Quip, answer and note drafts scored above the reading limit**
- **Found during:** Tasks 1 to 3, scoring each card with the build's counter before testing
- **Issue:** pool.pharaoh quip 9.1; pool.judas answer 8.2; pool.love-for-the-not-chosen wrong option 2 note 11.0; pool.many-called answer 8.0, right option 7.3, notes 11.6 and 9.5
- **Fix:** shortened or reworded each line (no exception added); the final scores are in the table
- **Files modified:** src/content/questions.js
- **Commit:** f7f6588, 4b1eed3, d8cc40f

**Total deviations:** 1 auto-fixed, caught before any commit. **Impact:** none on scope.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` on the second and third refresh (the live Vatican page for CCC 1037 returned different bytes: hash and `retrievedOn`). No card cites the Catechism. Only the CCC record changed, so I restored the file with `git checkout -- sources/registry.json` and committed no registry change. The registry is clean in the working tree.

## Authentication Gates

None.

## Known Stubs

None. The cards and quizzes are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-34 (a heavy card overstating or misquoting its sections) is mitigated as planned: V3 and V7 pass for every new quote and cite, the cards say where their sections stop, and every cited section is printed in full on the heavy sheet for Q2 and Q4. T-05-SC: no package was installed.

## Judgment calls for the heavy sign-off (plan 05-23)

Plan 05-21's list (items 1 to 25 in 05-21-SUMMARY.md) stands for rows 23 to 27. These are rows 28 to 31.

**Whole-batch calls for rows 28 to 31**

1. **Tone warm on two medium rows.** pool.pharaoh and pool.many-called are line-up weight medium and are warm by my choice (as pool.want-all-saved was); they are not in WARM_POOL, so a test does not hold them warm. The user may prefer wry, which changes no gate.
2. **Reading scores at 7.0 or above:** none. The highest is 6.8.
3. **Lines left out for a heavy-topic word:** none, in 05-21 and 05-22.
4. **Closing quote mark on verse blocks.** The BSB text for Luke 22:22 and Matthew 22:14 ends with a closing double quote (the verse closes Jesus' speech), so the verse block prints one with no opening mark, as 2 Samuel 12:23 did in 05-21. It is the stored text and the build requires the whole verse; the user may want the mark dropped, which needs the verse-block rule to allow it.
5. **Sources beyond the line-up's list.** pharaoh adds Exodus 7:3 and 8:15 (the theme note names 8:15 then 9:12; 7:3 is mine, to show God said beforehand he would harden) and Dort II.5 (the pointer to Christ); love adds Dort II.5 and an Ezekiel verse the line-up already named; many-called adds Matthew 22:2, 22:3 and 22:10 (references to the parable), WCF 3.8 and WCF 10.2. Dort I.6 (planned on pharaoh) is not used.

**pool.pharaoh**

6. **WCF 5.6 does not name Pharaoh.** The card says so in Go deeper and applies the Confession's passage on God hardening "wicked and ungodly" people as a judge to Pharaoh, the pairing the line-up made. That pairing is a reading, not a statement of the section.
7. **"In that order".** The line-up says both, in that order. The card says "later" only for the two verses as they stand in the text (Exodus 8:15, then 9:12), and adds 7:3 so the reader sees God had said beforehand he would harden Pharaoh's heart; the order is not stated as a rule.
8. **Go deeper keeps WCF 5.6's hard list in plain paraphrase:** God "withholds his grace", "sometimes withdraws gifts they had" and "gives them over to their own lusts, the temptations of the world and the power of Satan". A gentler paraphrase could stop after the quoted clause, but then the card would say less than the section.
9. **Uncited background:** the Lord is the speaker of Exodus 7:3 (the verse does not name him; 9:12 says "the LORD had said to Moses"), and "in its chapter on providence" (the chapter title is not in the stored section text).
10. **Error options.** "Only Pharaoh" (God had nothing to do with his hard heart) and "Pharaoh a puppet" (Only God did it, so Pharaoh had no part) are my statements of errors; neither names a living church.

**pool.judas**

11. **Neither Confession section names Judas.** The card says so; applying WCF 3.1 and 5.4 to Judas is the line-up's pairing. The two quotes are the same ones fixed card 80 (The Dark Wood) uses, so the cards overlap in what they quote.
12. **Wording close to the verse.** The quip and answer use "woe" and "the man who betrays him" from Luke 22:22. The card says nothing about Judas's end, about Satan entering him (Luke 22:3) or about John 17:12 (the theme note's other verse), because each invites a claim the sources here do not make.
13. **"The plan and the woe are in one sentence, and the verse does not explain how they fit"** and "look to Christ, who spoke these words" are the card's own framing, not a source's.
14. **Error "No plan at all"** says "Jesus did not see it coming". The note answers it with Luke 22:22 ("as it has been determined") and WCF 5.4; the claim about what Jesus knew goes no further than the verse.

**pool.love-for-the-not-chosen**

15. **The sections never use the word love.** Dort III/IV.8 and III/IV.9 speak of a sincere call, a serious promise and "various gifts". The card answers with those and says "this card says no more than that". A reader who wants a plain yes or no does not get one; the user may prefer a fuller pastoral line.
16. **"Gives gifts to those he calls"** is my paraphrase of "confers upon them various gifts", which the Canons say of those called by the gospel. The card reads it as true of everyone the gospel reaches.
17. **Left out by choice:** the end of Dort III/IV.9 ("The fault lies in themselves"), so a worried reader does not hear blame; and John 3:16 (row 8 holds it and its reading of "the world" is that card's question). The user may want either added.
18. **Ezekiel 33:11 is about "the wicked", not "the not chosen".** The card puts it beside the Canons and says "None of these sections says how this sincere call fits with God's choosing." The plain answer says God "wants the wicked to turn from their ways and live"; "the death of the wicked" is in the verse block and Go deeper only.
19. **Overlap.** The Go deeper quote "unfeignedly called" is the same cite pool.hyper-calvinism uses, and the card shares Dort III/IV.8 with pool.want-all-saved. The line-up allowed it (rows 25, 14 and 30 share that section). The question line says "not chosen", which no gate covers; the wrong option "Only the chosen should hear the gospel" uses "chosen".

**pool.many-called**

20. **The reading of the verse is the card's own.** None of Dort III/IV.8, III/IV.9, II.5 or WCF 10.1 mentions Matthew 22:14. The card says so (quip and Go deeper), then reads "many are called" as the call to everyone who hears and "few are chosen" as God drawing those he has predestined. The line-up's words "outward call" are not used; "effectual" appears only inside the WCF 10.1 quotation.
21. **Parable context is background.** "At the end of a parable about a wedding banquet" and the order of the pinned verses are mine (22:2, 22:3 and 22:10 are pinned; 22:11 to 22:13, the guest without wedding clothes and the outer darkness, are not cited). The user may want the whole parable named.
22. **The question uses single quotes** ("What does 'many are called, but few are chosen' mean?") because a plain string may not hold double quotes; the line-up has double quotes.
23. **WCF 10.1 paraphrase keeps "and those only"**; WCF 3.8's paragraph on humility and consolation is reused from pool.not-elect. The wrong option "Good enough" is an error no church teaches; its note says "God's free grace alone, not from anything in us", close to WCF 10.2's "not from any thing at all foreseen in man".

## Self-Check: PASSED

- Commits present on main: f7f6588, 4b1eed3 and d8cc40f (all ancestors of HEAD); `git rev-list --count b40a9d8..HEAD` was 3 before this file.
- Files present: `src/content/questions.js`, `src/content/pool.test.js`, `scripts/signoff.mjs`, `sources/extracts/bsb.json`, `sources/extracts/wcf.json` and `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-6-heavy.md`.
- Acceptance criteria re-run: POOL has thirty-one records and POOL_IDS equals their ids; the last four are heavy rows 28 to 31 in line-up order, each tone warm with compare null and a quiz of three options; every WARM_POOL id present in POOL has tone warm; BATCHES['p5-heavy'].pool lists the nine heavy ids in line-up order; the sheet passes --check and ends `Status: awaiting sign-off`.
- No em-dash, curly quote or banned phrase appears in any line this plan added to questions.js, pool.test.js or signoff.mjs (scripted scan after each task), nor in the sheet.
- `git status --short` shows `sources/registry.json` unchanged (restored after each refresh).
