---
phase: 05-a-question-every-third-draw
plan: 19
subsystem: content
status: complete
tags: [content, pool, comfort, quiz, sources, signoff, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: comfort sub-batch a (plan 05-18, rows 14 to 18) and the approved voice for cards, options and notes
provides:
  - POOL[18] to POOL[21] (pool.which-card-i-draw, pool.why-make-plans, pool.god-changes-mind, pool.christians-still-sin), comfort sub-batch b, each with every Phase 4 layer and a three-option quiz
  - 29 new CITES records and the sections newly pinned for them (wcf 2.1, 5.1, 13.2; hc Q27; dort V.1, V.2; bsb Proverbs 16:9, 16:33, James 4:13, 4:15, Numbers 23:16, 23:19, Exodus 32:11, 32:14, 1 Samuel 15:11, 15:29, 1 John 1:8, 1:9, Romans 7:19)
  - POOL_IDS in src/content/pool.test.js extended to twenty-two ids
  - BATCHES['p5-comfort'] in scripts/signoff.mjs and the comfort sign-off sheet 05-SIGNOFF-5-comfort.md (all nine comfort cards), passing --check
affects: [05-20, 05-27]

plan_head_before: dac959d5ff97466c99daf0fe31999c4a59292936
plan_head_after: d07c3feb0876c660bf9ce13af8fd6ec6a0f63fca
commits: 3

actuals:
  tokens: 5500
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A section is pinned by adding a bare reference cite, running sources:refresh, reading the stored text, then writing the card and its quotes; a pinning cite that no card uses is removed before the commit, because V7 reports an orphan"
    - "A bare cite and a quote cite may sit on the same section when the card quotes some words and only refers to the section elsewhere (wcf-5.1 and wcf-5.1-govern; wcf-2.1 and three quote cites on it)"
    - "questions.js has CRLF line endings in the working tree (autocrlf), so scripted string replacement must handle CRLF; the Edit tool does"

key-files:
  created:
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-5-comfort.md
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - scripts/signoff.mjs
    - sources/extracts/bsb.json
    - sources/extracts/dort.json
    - sources/extracts/hc.json
    - sources/extracts/wcf.json

key-decisions:
  - "The comfort batch has nine rows (14 to 22), so this plan wrote rows 19 to 22 (which-card-i-draw, why-make-plans, god-changes-mind, christians-still-sin) and then printed one sheet for all nine"
  - "All four rows are tone wry and WARM_POOL is unchanged: the line-up weights are light (19, 20, 22) and medium (21), and none is heavy"
  - "Heidelberg Q27 ('not by chance') is added to the card-draw card, and Heidelberg Q28 and James 4 to the plans card, beyond the line-up's planned sources, because each says the thing the card needs"
  - "The comfort cards have no tradition-kind option: the Remonstrance, Trent and the Lutheran sources say nothing these questions could fairly set against the Reformed answer, and line-up Q3 keeps traditions to the traditions batch"
  - "BATCHES['p5-comfort'] has four questions: wording, error labels, jokes aimed at Calvinists and the game, and the anxious reader"

requirements-completed: [QST-04, QUIZ-03]

coverage:
  - id: D1
    description: "Every comfort row of the approved line-up (rows 14 to 22) is a pool card in line-up order, and POOL_IDS lists the same ids as POOL"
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
        ref: "npm run sources:check exits 0 with OK for 194 sections, no DIFF, no MISSING, no FAIL"
        status: pass
    human_judgment: false
  - id: D3
    description: "The comfort sheet is printed from the shipped data for all nine cards and node scripts/signoff.mjs p5-comfort --check passes"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/signoff.test.js (checks every committed sheet against the data)"
        status: pass
      - kind: other
        ref: "node scripts/signoff.mjs p5-comfort --check prints up to date"
        status: pass
    human_judgment: false
  - id: D4
    description: "The user approves the wording of the nine comfort cards, the framing lines and the judgment calls listed under Notes for the comfort sign-off"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Doctrine-facing wording and tone toward a reader with doubts are approved only by the user (D-03); plan 05-20 puts the whole comfort batch to the user"

duration: 35min
completed: 2026-10-21
---

# Phase 5 Plan 19: Comfort Sub-batch B and the Comfort Sheet Summary

**Four comfort pool cards (which card I draw, why make plans, whether God changes his mind, why Christians still sin) with quizzes and every quotation pinned, plus the nine-card comfort sign-off sheet that passes its check.**

## Performance

- **Duration:** about 35 min
- **Completed:** 2026-10-21
- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files modified:** 7 (questions.js, pool.test.js, signoff.mjs, four extracts); one file created (the sheet)

## Accomplishments

- Wrote pool.which-card-i-draw (Task 1) and ran the tracer gate (sources:check plus the content, game and card suites) green before the other three.
- Wrote pool.why-make-plans and pool.god-changes-mind (Task 2), then pool.christians-still-sin (Task 3).
- Registered BATCHES['p5-comfort'] with all nine comfort ids in line-up order and printed 05-SIGNOFF-5-comfort.md (1265 lines). The sheet ends with `Status: awaiting sign-off`, has no em-dash or curly quote, and carries none of the banned phrases.
- `npm test`: 23 files, 1009 passed, 1 skipped (the skip is older than this plan). `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 821 passed, 1 skipped.
- `npm run sources:check`: exit 0, OK for 194 sections, no DIFF, no MISSING, no FAIL. The one informational line is `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (older than this plan). Two earlier checks in this plan (after Tasks 1 and 2) also printed `HASH CHANGED ccc` with exit 0; see Source drift below.
- Sheet path: `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-5-comfort.md`.

## Task Commits

1. **Task 1: first card of the second comfort half (pool.which-card-i-draw)** - `b50e1d4` (feat)
2. **Task 2: two more comfort cards (pool.why-make-plans, pool.god-changes-mind)** - `35d96ae` (feat)
3. **Task 3: last comfort card and the comfort sheet (pool.christians-still-sin, BATCHES['p5-comfort'], the sheet)** - `d07c3fe` (feat)

**Plan metadata:** the docs commits follow this file.

## The four cards as committed

Each card has voice plain, tone wry, no comparison block, no exceptions, and a quiz of the right answer first then two wrong options, both of kind error (no tradition option). Grades are the build's Flesch-Kincaid score (limit 8.0). Order of grades: quip, answer, right option, wrong option 1 text, note, wrong option 2 text, note.

| id | Question (the line-up's line) | Grades | Wrong options |
|----|-------------------------------|--------|---------------|
| pool.which-card-i-draw | Does God decide which card I draw? | 3.7, 6.4, 4.4, -1.1, 5.8, 0.6, 5.5 | error "Pure chance" (Heidelberg Q27, WCF 5.1); error "Rigged shuffle" (WCF 5.2) |
| pool.why-make-plans | If God has planned my life, why make plans? | 4.2, 5.6, 1.6, 1.5, 5.5, 2.3, 2.8 | error "Pointless plans" (WCF 3.1, Proverbs 16:9); error "Plans in charge" (Proverbs 16:9, James 4:15) |
| pool.god-changes-mind | Does God change his mind when we pray? | 3.9, 5.2, 2.4, 1.5, 6.7, 0.7, 6.5 | error "Surprised God" (WCF 5.2); error "Cold and distant" (WCF 2.1) |
| pool.christians-still-sin | Why do Christians still sin if grace changes the heart? | 5.0, 4.8, 5.8, 3.0, 6.3, 3.3, 7.8 | error "Grace failed" (WCF 13.1, 13.2); error "Try harder" (WCF 13.1, 13.2) |

Quips as shipped:

- pool.which-card-i-draw: "Calvinists believe God governs every draw. They still groan when the card sends them to the Slough."
- pool.why-make-plans: "God has planned your week, and the plan includes you checking the bus schedule."
- pool.god-changes-mind: "Calvinists say God never changes his mind. They still pray for sunshine on picnic day."
- pool.christians-still-sin: "Calvinists did not need a study to learn that Christians still sin. The Westminster Confession said so in 1647."

Verse blocks: Proverbs 16:33, Proverbs 16:9, Numbers 23:19, 1 John 1:8 (each a whole BSB verse as stored, none shared with a fixed card). Go deeper quotations (non-BSB): which-card-i-draw WCF 5.1 and Heidelberg Q27; why-make-plans WCF 3.1 and Heidelberg Q28; god-changes-mind WCF 2.1 (two quotes); christians-still-sin WCF 13.2 and Dort V.2.

## Verification output

`npm run sources:check` after the last task: exit 0, `OK` for 194 sections, no `DIFF`, no `MISSING`, no `FAIL`. Only the older `NOTE inst chapter 22` line prints. `node scripts/signoff.mjs p5-comfort --check` prints `up to date`, and the plan's sheet check prints `sheet complete`.

## Deviations from Plan

None - plan executed as written. Two slips of my own were caught before the commits that held them and need no deviation record: a scripted insert missed because questions.js has CRLF line endings (redone with the Edit tool), and the christians-still-sin plain answer first scored 8.5 and was shortened to 4.8 rather than given an exception.

**Total deviations:** 0.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` on most refreshes in this plan: the live Vatican page for CCC 1037 returns different bytes run to run. No card in this plan cites the Catechism. I restored the file with `git checkout -- sources/registry.json` after every refresh and committed no registry change. With the registry restored, `sources:check` printed `HASH CHANGED ccc` (exit 0) after Tasks 1 and 2 and no such line after Task 3, so the live bytes differed between runs. While a changed registry sits in the working tree `src/content/signoff.test.js` fails, so the restore is also needed for a green `npm test`. Whoever next touches the CCC record (plan 05-27 or the release check) should decide whether to pin a new hash.

## Authentication Gates

None.

## Known Stubs

None. The cards, quizzes and sheet are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-30 (quotation accuracy) is mitigated as planned: V3 exact-substring matching passes for every new quote, V7 segment rules and the quiz citation rules pass, and no error note cites a tradition's own source. Every quoted section is printed in full on the comfort sheet. T-05-SC: no package was installed.

## Notes for the comfort sign-off (plan 05-20)

These are the judgment calls and framing lines of this plan's four cards, to be presented with plan 05-18's eighteen.

1. **Sources the line-up did not plan.** pool.which-card-i-draw adds Heidelberg Q27 (it says all things "come not by chance, but by his fatherly hand"), pool.why-make-plans adds Heidelberg Q28 and James 4:13 and 4:15, pool.god-changes-mind adds Exodus 32:11, 32:14, Numbers 23:16 and 1 Samuel 15:11 and 15:29, and pool.christians-still-sin adds 1 John 1:9 and Romans 7:19 as references. Heidelberg Q28 is also cited as a reference on the Valley of the Shadow card; this card quotes other words of it.
2. **Card draw: the lot and a game of cards.** The Go deeper line "an old way of settling a matter, like drawing straws" is the card's own gloss on Proverbs 16:33. The last paragraph, "None of this makes a card a message to the player, and a bad draw is not a verdict on anyone. The Confession says only that his rule reaches even the least thing", is a negative claim about WCF 5.1 (true of the pinned text, not a quotation) and is also the card's reassurance. Scripture records lots used to learn God's will elsewhere (Acts 1:26 is one); the card does not address that and says nothing about divination.
3. **Card draw quip.** "They still groan when the card sends them to the Slough" aims at Calvinists, and at the Slough of Despond space of the game, not at a person's real struggle. The user decides whether naming the Slough is too close to the trap card.
4. **Card draw error labels.** "Pure chance" is the view the Heidelberg Catechism rules out in its own words. "Rigged shuffle" ("God sets each card by hand, so the shuffle is only for show") is a caricature that ignores second causes; no living church is named. The note says "The shuffle is a real cause, and his rule works through it", which is the card's reading of WCF 5.2.
5. **Plans: "hold the plans loosely".** The answer's "we plan with care and hold the plans loosely, trusting him with the result" is the card's summary of Proverbs 16:9 and James 4:15; neither text says it in those words. "Plans in charge" caricatures presumption ("If I plan well enough, God must make it happen").
6. **Plans: the Catechism line.** "It lets us be patient in adversity and thankful in prosperity, and" is a paraphrase of Heidelberg Q28 that runs straight into the quotation "for what is future have good confidence in our faithful God and Father".
7. **God changes his mind: the central interpretive claim is not from a pinned source.** The answer and Go deeper say "Reformed readers take that as God speaking in human terms" (and "Reformed readers have taken that to mean that when Scripture says God regretted or relented, it describes his dealings with us in human terms"). That is my knowledge of the tradition (Calvin's Institutes Book I discusses it, and Book I is not one of the pinned extracts), not something WCF 2.1 states. The only pinned grounding is the Confession's "without body, parts, or passions". The user should decide whether to keep the sentence, soften it or drop it.
8. **God changes his mind: Scripture set side by side.** The card sets Exodus 32:14 (the Lord relented after Moses sought his favor) and 1 Samuel 15:11 (the Lord regrets making Saul king) beside Numbers 23:19 and 1 Samuel 15:29 (God does not change his mind). Putting 15:11 and 15:29 in one chapter is a fact of the text; reading them together is the card's choice. Balaam's words are introduced as "a message God put in his mouth" from Numbers 23:16.
9. **God changes his mind is weight medium and tone wry.** The quip, "They still pray for sunshine on picnic day", aims at Calvinists. The user may prefer a warm tone; the gate would then forbid an exclamation mark or a satire word in its strings (none uses one today).
10. **Error labels for this card.** "Surprised God" says prayer gives God new information; its note rests on WCF 5.2 ("certainly and without fail" paraphrases "immutably and infallibly"). "Cold and distant" quotes WCF 2.1, "the rewarder of them that diligently seek him", to answer the charge that an unchanging God does not care. No view from the Remonstrance or any other tradition is stated; open theism and similar views are not addressed.
11. **Still sinning: Romans 7:19.** The card says "Paul describes a struggle many believers know" and does not say whether Paul speaks as a believer or before conversion, a question Christians have long disagreed about.
12. **Still sinning: the quip dates the Confession to 1647.** The date is the registry's edition year for the Westminster Confession (the 1647 second edition); the Assembly's work began earlier.
13. **Still sinning: wording changes made for reading level.** The card says "sins of weakness" for the Canons' "sins of infirmity" and "the weakness of the flesh" for "the infirmities of the flesh", and glosses WCF 13.1's "the dominion of the whole body of sin is destroyed" as "the rule of sin over them is broken". These are paraphrases beside the cites, not quotations.
14. **Still sinning: the "Grace failed" error is a view some people have heard preached.** Its text ("A Christian who still sins was never changed at all") could worry an anxious reader, which is why its note answers with "Remaining sin is not proof that nothing changed". Its note scores 6.3; the "Try harder" note scores 7.8, the highest in this plan.
15. **No tone allowance and no readability exception** was added. WARM_POOL is unchanged. The highest scores in the plan are 7.8 (the "Try harder" note), 6.7 and 6.5 (the god-changes-mind notes), 6.4 (the card-draw answer); the syllable counter may undercount, as the sheet says.
16. **Option labels not yet approved:** Pure chance, Rigged shuffle, Pointless plans, Plans in charge, Surprised God, Cold and distant, Grace failed, Try harder.
17. **The sheet's four questions.** Q3 asks whether the light cards aim their jokes at Calvinists and the game, never at anyone's doubts, and Q4 asks whether any card would worry an anxious reader. Its text names the card draw, the plans, the picnic sunshine and Christians-still-sin cards as the light ones, and comfort, who else is elect, God changing his mind and still sinning as the likeliest to worry a reader.

## Self-Check: PASSED

- Commits present on main: b50e1d4, 35d96ae and d07c3fe (all ancestors of HEAD); `git rev-list --count dac959d..HEAD` was 3 before this file.
- Files present: `src/content/questions.js`, `src/content/pool.test.js`, `scripts/signoff.mjs`, `sources/extracts/bsb.json`, `sources/extracts/dort.json`, `sources/extracts/hc.json`, `sources/extracts/wcf.json`, and `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-5-comfort.md`.
- Acceptance criteria re-run: POOL has twenty-two records and POOL_IDS equals their ids; the last nine are the comfort rows 14 to 22 in line-up order with the line-up's question lines; each has compare null and a quiz of three options; BATCHES['p5-comfort'].pool lists all nine ids; the sheet passes --check and ends with `Status: awaiting sign-off`; `npm run sources:check` has no DIFF or MISSING; the content, game, card, flow and characterization suites pass; full `npm test` passes (1009 passed, 1 skipped).
- No em-dash or curly quote appears in any line this plan added to questions.js, pool.test.js or signoff.mjs, nor in the sheet (scripted scan), and none of the banned phrases from the global word list in the card strings, the sheet or this file.

Ready for 05-20 (the comfort sign-off, with the heavy batch next).
