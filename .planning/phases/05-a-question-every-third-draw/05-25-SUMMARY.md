---
phase: 05-a-question-every-third-draw
plan: 25
subsystem: content
status: complete
tags: [content, pool, traditions, quiz, sources, signoff, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: traditions sub-batch a (plan 05-24), the approved 40-row line-up, the pool card rules and the sign-off generator
provides:
  - POOL[36] to POOL[39] (pool.synod-of-dort, pool.calvinists-argue, pool.common-grace, pool.angels), traditions sub-batch b, each with every Phase 4 layer and a three-option quiz; POOL now holds all 40 line-up rows in table order
  - 19 new CITES records and the sections newly pinned for them (wcf 31.4; bsb Ephesians 4:3, 2 Timothy 2:24, Matthew 5:45, Acts 14:17, Psalm 145:9, 1 Timothy 5:21)
  - POOL_IDS in src/content/pool.test.js extended to forty ids
  - BATCHES['p5-traditions'] in scripts/signoff.mjs and the generated sheet 05-SIGNOFF-7-traditions.md for rows 32 to 40 (status: awaiting sign-off)

affects: [05-26, 05-27]

plan_head_before: 1631b4a24d21b3462e857f24bd4edb42f299995d
plan_head_after: c54019cefbbcaa014799f3ef8875f4d9814eeafa
commits: 3

actuals:
  tokens: 48900
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A card with no tradition-kind option (calvinists-argue, common-grace, angels) uses two error options; a card that names a historical document (synod-of-dort) keeps the Remonstrance in the Arminian option note only"
    - "Where the line-up's planned section number does not match the pinned edition, the card cites the number the pinned extract carries and the sheet says so (WCF 31.4, not 31.3)"
    - "A BSB verse that ends in a curly quote (Acts 14:17) is cited by reference only, never quoted, so no non-ASCII quote enters a card"

key-files:
  created:
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-7-traditions.md
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - scripts/signoff.mjs
    - sources/extracts/bsb.json
    - sources/extracts/wcf.json

key-decisions:
  - "Sub-batch b is rows 37 to 40 in line-up order; none is a line-up heavy row, so WARM_POOL is unchanged"
  - "Row 38 cites WCF 31.4, because the pinned 1647 text (Schaff) numbers the 'may err' sentence as chapter 31 section 4, bracketed [III.]; section 31.3 there is the 'It belongeth to synods' sentence"
  - "Row 37 claims no date, place or event; it says only that the Canons and the five Remonstrance articles take up the same matters, which a reader can check against the printed texts"
  - "The sheet carries five questions (the plan's four plus Q5, a list of the calls made inside cards in 05-24 and 05-25), so the 05-26 answer needs no other file"
  - "No readability exception, tone allowance or fairness allowance was added; every gated string is 8.0 or below"

requirements-completed: []

coverage:
  - id: D1
    description: "Every traditions row of the approved line-up is a pool card in line-up order; POOL_IDS equals the line-up ids in table order (40 rows), each card with every Phase 4 layer and a three-option quiz labeled per D-11"
    requirement: QST-04
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#the pool list"
        status: pass
      - kind: other
        ref: "line-up check script prints: pool matches line-up: 40"
        status: pass
    human_judgment: false
  - id: D2
    description: "Other traditions are stated only in a tradition-kind option note from their own source (the Remonstrance on row 37), the Reformed layers cite none of them, and the three error-only cards cite no tradition source"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool (quizOffenders, compareOffenders, fairnessOffenders) and V2, V3, V4"
        status: pass
    human_judgment: false
  - id: D3
    description: "The traditions sheet is printed from the shipped data for rows 32 to 40 with every layer, pick and reveal views, options, the cited sections in full and reading scores, and passes --check"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/signoff.test.js"
        status: pass
      - kind: other
        ref: "node scripts/signoff.mjs p5-traditions --check prints: up to date: 05-SIGNOFF-7-traditions.md"
        status: pass
    human_judgment: false
  - id: D4
    description: "The user approves the fairness and wording of each tradition's statement, the substitutions and the own readings at the traditions sign-off"
    requirement: QST-06
    verification: []
    human_judgment: true
    rationale: "Whether a card states Lutheran, Arminian and Catholic teaching fairly is approved only by the user (D-03, plan 05-26)"

duration: 35min
completed: 2026-10-21
---

# Phase 5 Plan 25: Traditions Sub-batch B and the Traditions Sheet Summary

**Four pool cards (the Synod of Dort, why Calvinists argue, common grace, angels) that complete the 40-row pool, plus the traditions sign-off sheet for rows 32 to 40 printed from the shipped data.**

## Performance

- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files:** 5 modified (questions.js, pool.test.js, signoff.mjs, bsb.json, wcf.json) and 1 created (the sheet), plus this summary
- **Commits:** 3 task commits
- `npm test`: 23 files, 1009 passed, 1 skipped (first run, no retry needed; the skip is older than this plan).
- `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 821 passed, 1 skipped.
- `npm run sources:check`: exit 0, no DIFF, no MISSING, no FAIL. The one informational line is `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (older than this plan).
- Line-up check: `pool matches line-up: 40`.
- `node scripts/signoff.mjs p5-traditions --check`: `up to date: 05-SIGNOFF-7-traditions.md`; the sheet ends with `Status: awaiting sign-off`, holds no em-dash, en-dash or curly quote, and carries every phrase the plan's check lists.

## Task Commits

1. **Task 1: first card of the second traditions half (pool.synod-of-dort)** - `e54f687` (feat)
2. **Task 2: two more traditions cards (pool.calvinists-argue, pool.common-grace)** - `72c13d3` (feat)
3. **Task 3: last traditions card, the full pool and the traditions sheet (pool.angels, BATCHES['p5-traditions'], 05-SIGNOFF-7-traditions.md)** - `c54019c` (feat)

**Plan metadata:** the docs commit follows this file.

## The four cards as committed

Each card has voice plain, tone wry, compare null, no exceptions. Grades are the build's Flesch-Kincaid score (limit 8.0), in the order quip, answer, right option, wrong option 1 text, note, wrong option 2 text, note.

| id | Question | Grades | Wrong options |
|----|----------|--------|---------------|
| pool.synod-of-dort | What did the Synod of Dort decide, and why? | 2.5, 7.3, 7.0, 6.9, 5.8, 6.9, 1.2 | Arminian (Remonstrance Art. I and IV quoted); "Forced faith" (Dort III/IV.12 quoted) |
| pool.calvinists-argue | Why do Calvinists argue about this so much? | 5.9, 5.9, 4.9, 4.8, 5.8, 5.8, 3.9 | "Win every debate" (Dort I.14 quoted, WCF 3.8 cited); "Nothing left to settle" (WCF 31.4 quoted and cited) |
| pool.common-grace | If God saves only his chosen, why is he kind to everyone? | 1.2, 6.1, 5.5, 5.8, 3.2, 2.3, 5.1 | "Kind means saved" (Dort III/IV.4 quoted); "No real kindness" (Matthew 5:45 and Psalm 145:9 cited, WCF 16.7 quoted) |
| pool.angels | Are angels predestined too? | 3.1, 6.1, 7.2, 6.5, 3.7, 4.2, 4.8 | "Only people" (WCF 3.3 quoted, 1 Timothy 5:21 cited); "A changing number" (WCF 3.4 quoted) |

Scores at 7.0 or above: pool.synod-of-dort answer 7.3 and right option 7.0; pool.angels right option 7.2. All are below the 8.0 limit; no exception was added.

Verse blocks (each a whole BSB verse as stored, none shared with another card's verse block): Ephesians 4:3, 2 Timothy 2:24, Matthew 5:45, 1 Timothy 5:21. Go deeper quotations (non-BSB): synod-of-dort Dort I.7 and V.3; calvinists-argue Dort I.14 and WCF 31.4; common-grace Dort III/IV.4 and WCF 16.7; angels WCF 3.3.

Quips as shipped:

- pool.synod-of-dort: "Many articles, one steady theme. God saves, and he gets the credit."
- pool.calvinists-argue: "Calvinists can turn one verse into a three-hour debate. The confessions ask for care, then admit that even councils can be wrong."
- pool.common-grace: "The rain does not check the church roll first. God sends sun and rain on everyone, saved or not."
- pool.angels: "Even the angels are in the plan. Paul calls some of them elect, so the word is not only for people."

## Lines left out

- Row 37: the line-up's phrase "a reply to the five Remonstrant articles" is not stated as history. The card says the two documents take up the same matters. No dates, places or events are used, and no Remonstrance text is cited in the Reformed layers.
- Row 39: no claim about who first used the name common grace, and no Dutch Reformed history (the line-up says the Dutch Reformed tradition names it; no pinned source says so).
- Row 40: WCF 3.3's second clause (others foreordained to everlasting death) is not quoted; Go deeper says the section speaks of the others and the card does not go into it.
- Acts 14:17 is cited by reference only, because the BSB text ends in a curly quote mark.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The line-up's WCF 31.3 is section 31.4 in the pinned edition**
- **Found during:** Task 2, reading the refreshed extract
- **Issue:** the line-up plans WCF 31.3 for "councils may err". In the pinned 1647 text (Schaff) the extractor's 31.3 is "[II.] It belongeth to synods and councils, ministerially, to determine controversies of faith", and the "may err, and many have erred" sentence is 31.4 ("[III.]")
- **Fix:** the card cites and quotes WCF 31.4; the sheet's Q5(c) says so. Temporary probe cites for 31.1 to 31.3 were removed before committing, so only 31.4 was added to the extract
- **Files modified:** src/content/questions.js, sources/extracts/wcf.json
- **Commit:** 72c13d3

**2. [Rule 1 - Bug] Drafts scored above the reading limit**
- **Found during:** Tasks 2 and 3, scoring each card with the build's counter before testing
- **Issue:** pool.calvinists-argue wrong option 1 text 11.7 and wrong option 2 text 8.5; pool.angels wrong option 2 note 8.4
- **Fix:** shortened or reworded each line (no exception added); the final scores are in the table
- **Files modified:** src/content/questions.js
- **Commit:** 72c13d3, c54019c

**3. [Rule 2 - Missing critical functionality] A fifth sheet question for the judgment calls**
- **Found during:** Task 3
- **Issue:** the plan names Q1 to Q4 but also tells the sheet to carry the sub-batch lists; the calls made inside the cards of 05-24 and 05-25 would otherwise be visible only in two summaries
- **Fix:** Q5 lists them (verse substitution on row 34, the row 36 question line, WCF 31.4, the row 37 history limit, the uncited name on row 39, the row 40 quotation, the Catechism paraphrase, the own readings); Q2 and Q3 print their lists (tradition options by tradition, all nine quips) from the shipped data
- **Files modified:** scripts/signoff.mjs
- **Commit:** c54019c

**Total deviations:** 3 auto-fixed, all caught before the commit they fall in. **Impact:** none on scope.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` on the Task 3 refresh (the CCC record: hash and `retrievedOn`, live Vatican page drift). It was the only registry change, so I restored the file with `git checkout -- sources/registry.json` and committed no registry change. The CCC record was not re-pinned. The Task 1 and 2 refreshes left the registry unchanged.

## Authentication Gates

None.

## Known Stubs

None. The cards, quizzes and the sheet are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-39 (a tradition note that misstates its tradition, or a missed line-up row) is mitigated as planned: quizOffenders, V3, compareOffenders and fairnessOffenders pass; the line-up check prints `pool matches line-up: 40`; every cited section is printed in full on the traditions sheet for the user's check in plan 05-26. T-05-SC: no package was installed.

## Judgment calls for the traditions sign-off (plan 05-26)

**Rows 37 to 40, whole batch**

1. **Reading scores at 7.0 or above.** pool.synod-of-dort answer 7.3 and right option 7.0; pool.angels right option 7.2. All are under 8.0 and none has an exception.
2. **Tone.** All four cards are wry, none is a heavy row, and no heavy-topic word is in any gated string. Rows 38 and 40 use two error options (no tradition option); only row 37 has a tradition option.
3. **Every tradition note ends with one uncited Reformed sentence** (row 37 only here). It is a short statement of what Reformed churches say; the user may want it cut.

**pool.synod-of-dort (row 37)**

4. **History limit and the line-up's "reply to the Remonstrance".** The card claims no date, place or event. It says the Canons and the five Remonstrance articles take up the same matters, so they can be read side by side, which the printed texts show. A reader may expect the card to say the Canons answer the Remonstrance; it does not, because no pinned text says so.
5. **Own framing.** "The written decisions of the Synod", "four matters in order", "the third and fourth heads, which are printed together" (from the edition's locators III/IV), and "holding a teaching firmly and holding it in peace can go together" (the Ephesians 4:3 reading, marked as the card's own) are the card's framing, not a source's words.
6. **Fairness of the Arminian option.** It reads "It sided with the Remonstrance: God chose those who would believe, and grace can be resisted." The note quotes Art. I ("those who ... shall believe on this his Son Jesus") and Art. IV ("it is not irresistible") and states plainly that the view is not what the Canons say. The option text is false of the Synod and true of the Remonstrance as a summary of two articles; the user should check that it is fair to Arminians.
7. **The error option "Forced faith"** states a claim no church is quoted as making; it is my statement of a possible error, answered by Dort III/IV.12.
8. **Verse.** Planned Ephesians 4:3, used (no change).

**pool.calvinists-argue (row 38)**

9. **Section number.** Planned WCF 31.3; shipped WCF 31.4 (pinned text numbers the sentence 31.4, see Deviation 1). Old: 31.3. New: 31.4.
10. **Self-satire.** The quip ("a three-hour debate"), the answer ("Calvinists like to get things right"), the note line ("None of this has stopped Calvinists from arguing") and the Go deeper line ("A Calvinist who wins the argument and loses the kindness has missed the point") are light and aimed at Calvinists only. They are my own wit, not a source's words.
11. **Overlap.** The card quotes Dort I.14's "discretion and piety" clause; the Wisdom card (108) quotes other words of I.14, and the arrogant-calvinists card (row 17) covers pride, not arguing.
12. **Verse.** Planned 2 Timothy 2:24, used (no change).

**pool.common-grace (row 39)**

13. **The name common grace is uncited.** The answer and the right option say "Reformed Christians call this common grace". No pinned text uses the phrase, and the card makes no claim about its origin or about the Dutch Reformed tradition, which the line-up mentions.
14. **Sources beyond the line-up.** Adds Acts 14:17 and Psalm 145:9 as references (not quoted) beside the planned Matthew 5:45. Dort III/IV.4 and WCF 16.7 are the same sections the total-depravity card (row 10) uses, for different words and a different question.
15. **Own reading.** "That is why Reformed Christians keep this kindness apart from saving grace" and "it is a reason for thanks, and for kindness in return" are the card's own inference from III/IV.4.
16. **Verse.** Planned Matthew 5:45, used (no change).

**pool.angels (row 40)**

17. **WCF 3.3 is quoted only in part.** The card quotes "some men and angels are predestinated unto everlasting life" and says in Go deeper that the same section speaks of the others as foreordained to everlasting death, without going into it. The user may want the second clause stated more fully or left out.
18. **Own reading.** Setting 1 Timothy 5:21 (the phrase "elect angels") beside the Confession is the card's own pairing, and the card says so; it makes no claim that the Confession's authors used that verse.
19. **Overlap.** The card quotes WCF 3.4's number clause (also on the limited-seats card, row 13) in an error note only.
20. **Verse.** Planned 1 Timothy 5:21, used (no change).

**Whole traditions batch, rows 32 to 40 (from the two sub-batch summaries, also printed as Q5 on the sheet)**

21. Row 34 verse substitution (Ephesians 1:5 for Romans 8:30), row 36 question line without the typed verse, the Catechism paraphrase on row 34, the Arminians-are-Christians reading on row 33, the Remonstrance note that the article does not use the word foreknew (row 36), and the own readings on the Lutheran card are listed in 05-24-SUMMARY.md and carried into the sheet. The Lutheran and Arminian rows rest only on the Formula of Concord and Remonstrance text printed on the sheet (Q4).

## Self-Check: PASSED

- Commits present on main: e54f687, 72c13d3 and c54019c (all ancestors of HEAD); `git rev-list --count 1631b4a..HEAD` was 3 before this file.
- Files present: `src/content/questions.js`, `src/content/pool.test.js`, `scripts/signoff.mjs`, `sources/extracts/bsb.json`, `sources/extracts/wcf.json` and `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-7-traditions.md`.
- Acceptance criteria re-run: POOL has forty records and equals the line-up ids in table order; the last four are traditions rows 37 to 40, each compare null with a quiz of three options; the sheet passes --check and ends with `Status: awaiting sign-off`.
- No em-dash, en-dash, curly quote or banned phrase appears in any line this plan added under src/ or scripts/ or in the sheet (scripted scan).
- `git status --short` shows `sources/registry.json` unchanged (restored after the Task 3 refresh).
