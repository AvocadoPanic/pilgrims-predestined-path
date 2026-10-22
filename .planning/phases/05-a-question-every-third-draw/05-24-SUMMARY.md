---
phase: 05-a-question-every-third-draw
plan: 24
subsystem: content
status: complete
tags: [content, pool, traditions, quiz, sources, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the approved line-up (traditions rows 32 to 40), the heavy sign-off (plan 05-23) and the pool card rules (plans 05-04, 05-15)
provides:
  - POOL[31] to POOL[35] (pool.lutherans, pool.arminians, pool.catholics-predestination, pool.trent-assurance, pool.foreknew), traditions sub-batch a (the first ceil(9/2) = 5 of the 9 traditions rows, rows 32 to 36), each with every Phase 4 layer and a three-option quiz
  - 21 new CITES records and the sections newly pinned for them (fc none new; trent Session VI ch. IX; bsb Romans 8:33, 8:16, 11:2, Titus 3:5, Ephesians 1:5, 1 Peter 1:1, 1:2)
  - POOL_IDS in src/content/pool.test.js extended to thirty-six ids

affects: [05-25, 05-26, 05-27]

plan_head_before: 3a33f8e2eeb8c308200ceccab6ce109bda39ecfa
plan_head_after: 0260c2a761fd8a1462b7d63ab31a53b39147f7ba
commits: 3

actuals:
  tokens: 7500
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A tradition's own sources (Formula of Concord, Small Catechism by reference, Trent, Remonstrance) and the Catechism by reference appear only in that tradition's option note; the Reformed layers say what Reformed Christians hold, and every tradition note ends with at most one uncited Reformed gloss"
    - "A card question that holds a quoted word uses single quotes, and a question may not name a verse (the typed-citation gate refuses 'Romans 8:29' in a plain string), so row 36 asks about Romans 8"
    - "A section cited both as a bare reference and as a quotation gets two cite ids (the V7 rule), and a new quotation never changes an existing cite, so no approved sheet drifts"

key-files:
  created: []
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - sources/extracts/bsb.json
    - sources/extracts/trent.json

key-decisions:
  - "Sub-batch a is rows 32 to 36, in line-up order, all tone wry (none is a line-up heavy row, so WARM_POOL is unchanged)"
  - "Row 34 uses Ephesians 1:5 as its verse block, because Romans 8:30 (planned) is already the verse block of pool.individual-or-church"
  - "Row 36 asks What does 'foreknew' mean in Romans 8?, because the build refuses a typed verse reference such as Romans 8:29 in any plain string, including the question"
  - "The Catechism sentence on row 34 says God predestines no one to be lost, not 'to hell', so the Catholic note holds no heavy-topic word and no tone allowance is needed"
  - "No readability exception, tone allowance or fairness allowance was added; every gated string is 8.0 or below"

requirements-completed: []

coverage:
  - id: D1
    description: "The first half of the approved traditions rows (rows 32 to 36) are pool cards in line-up order with every Phase 4 layer and a three-option quiz, and POOL_IDS lists the same ids as POOL"
    requirement: QST-04
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#the pool list"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each other tradition is stated only in a tradition-kind option note from its own sources (Formula of Concord and Small Catechism, Trent and the Catechism by reference, Remonstrance), the Reformed layers cite none of them, no word of Luther is quoted, and the Catechism is never quoted"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool (quizOffenders, compareOffenders, fairnessOffenders) and V2, V3, V4"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every quotation is an exact substring of its pinned edition, every citation resolves, every gated string scores 8.0 or below with no exception, and shape, tone, voice, quote-count and retired-phrase rules hold"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "npm test: 23 files, 1009 passed, 1 skipped (first run)"
        status: pass
      - kind: other
        ref: "npm run sources:check exits 0 with OK for 219 sections, no DIFF, no MISSING, no FAIL"
        status: pass
  - id: D4
    description: "The user approves the fairness and wording of each tradition's statement, and the substitutions and own readings listed below, at the traditions sign-off"
    requirement: QST-06
    verification: []
    human_judgment: true
    rationale: "Whether a card states Lutheran, Arminian and Catholic teaching fairly is approved only by the user (D-03, plan 05-26)"

duration: 40min
completed: 2026-10-21
---

# Phase 5 Plan 24: Traditions Sub-batch A Summary

**Five pool cards on the other Christian traditions (Lutherans, Arminians, Catholics on predestination, Trent on assurance, and what "foreknew" means), each stating the other side only in its own option note from its own sources.**

## Performance

- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files:** 4 modified (questions.js, pool.test.js, bsb.json, trent.json); no file created besides this summary
- **Commits:** 3 task commits
- `npm test` (first run, no retry needed): 23 files, 1009 passed, 1 skipped (the skip is older than this plan).
- `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 821 passed, 1 skipped.
- `npm run sources:check`: exit 0, OK for 219 sections, no DIFF, no MISSING, no FAIL. The one informational line is `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (older than this plan).

## Task Commits

1. **Task 1: first traditions card (pool.lutherans)** - `54ae636` (feat)
2. **Task 2: two more traditions cards (pool.arminians, pool.catholics-predestination)** - `7970413` (feat)
3. **Task 3: last traditions cards of the first half (pool.trent-assurance, pool.foreknew)** - `0260c2a` (feat)

**Plan metadata:** the docs commit follows this file.

## The five cards as committed

Each card has voice plain, tone wry, compare null, no exceptions, and a quiz of the right answer first, then a tradition option and an error option. Grades are the build's Flesch-Kincaid score (limit 8.0), in the order quip, answer, right option, wrong option 1 text, note, wrong option 2 text, note.

| id | Question | Grades | Wrong options |
|----|----------|--------|---------------|
| pool.lutherans | Where do Lutherans and Reformed agree and disagree? | 5.8, 7.7, 5.8, 7.0, 7.6, 5.9, 6.0 | Lutheran (Small Catechism by reference, Epitome XI.4 quoted, XI.3 cited); "No difference" (WCF 3.7) |
| pool.arminians | How do Arminians differ, and are they still Christians? | 3.1, 6.2, 6.9, 6.3, 3.6, 6.4, 6.9 | Arminian (Remonstrance Art. I, III and IV quoted); "Outside the church" (WCF 25.2) |
| pool.catholics-predestination | Do Catholics believe in predestination? | 2.1, 6.5, 6.7, 7.0, 7.1, 3.8, 5.8 | Catholic (Trent canon XVII quoted, CCC 1037 by reference); "Only the Reformed" (WCF 3.1) |
| pool.trent-assurance | What does the Council of Trent say about being sure of salvation? | 6.8, 6.9, 3.0, 6.8, 6.1, 5.8, 6.5 | Catholic (Trent ch. XII and ch. IX quoted, ch. IX cited); "Careless certainty" (WCF 18.3) |
| pool.foreknew | What does 'foreknew' mean in Romans 8? | 2.8, 7.4, 5.9, 5.0, 5.3, 2.8, 2.3 | Arminian (Remonstrance Art. I quoted); "Limited knowledge" (WCF 3.2) |

Scores at 7.0 or above: pool.lutherans answer 7.7, Lutheran option text 7.0 and note 7.6; pool.catholics-predestination Catholic option text 7.0 and note 7.1; pool.foreknew answer 7.4. All are below the 8.0 limit; no exception was added.

Verse blocks (each a whole BSB verse as stored, none shared with another card's verse block): Romans 8:33, Titus 3:5, Ephesians 1:5, Romans 8:16, 1 Peter 1:2. Go deeper quotations (non-BSB): lutherans WCF 3.5 and 3.7; arminians WCF 3.5 and 10.1; catholics-predestination WCF 3.1 and 18.2; trent-assurance WCF 18.2 and 18.3; foreknew WCF 3.2 and 3.5.

Quips as shipped:

- pool.lutherans: "Same grace, same Savior, and a long list of footnotes about election."
- pool.arminians: "An argument inside the family. Both sides say we are saved by grace through Christ."
- pool.catholics-predestination: "Catholics use the word too. What they mean by it is best heard from the Council of Trent, not from this card."
- pool.trent-assurance: "Trent says do not presume. The Confession says a believer can know. Same Bible, two very different assurance policies."
- pool.foreknew: "Foreknew has two famous readings. One says God saw faith coming. The other says God set his love on his people first."

## Lines left out

- Trent canon XVI (planned on row 35): left out; the note keeps to chapters IX and XII and the canon speaks of perseverance, not of being sure of grace.
- Dort I.9 is cited once on row 36 (planned) and not quoted, because pool.foreseen-faith already quotes it.
- Remonstrance Art. V is not cited anywhere: it leaves falling away open (04-13), so no card states an Arminian view of it.
- Dort I (planned on row 33) and Dort I.9 on row 33 are not used; the Reformed side of row 33 rests on WCF only.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Question line named a verse, which the typed-citation gate refuses**
- **Found during:** drafting Task 3
- **Issue:** the line-up question for row 36 is "What does "foreknew" mean in Romans 8:29?". V7 refuses "Romans 8:29" (a typed verse reference) and a double quote in any plain string, including the question
- **Fix:** the question is What does 'foreknew' mean in Romans 8? (single quotes, chapter only); Romans 8:29 appears in Go deeper as a { cite } segment
- **Files modified:** src/content/questions.js
- **Commit:** 0260c2a

**2. [Rule 1 - Bug] Verse conflict on row 34**
- **Found during:** Task 2, checking every planned verse against the shipped verse blocks
- **Issue:** row 34 planned Romans 8:30, which pool.individual-or-church already ships as its verse block
- **Fix:** Ephesians 1:5 is the verse block instead; Romans 8:30 is not cited on the card. The other four planned verses (Romans 8:33, Titus 3:5, Romans 8:16, 1 Peter 1:2) are not verse blocks of any shipped card
- **Files modified:** src/content/questions.js
- **Commit:** 7970413

**3. [Rule 1 - Bug] Drafts scored above the reading limit**
- **Found during:** Tasks 1 to 3, scoring each card with the build's counter before testing
- **Issue:** pool.lutherans answer 8.7, Lutheran option text 9.1 and note 8.4; pool.catholics-predestination Catholic option text 9.3 and note 10.1; pool.trent-assurance quip 9.4, answer 8.5 and right option 9.2
- **Fix:** shortened or reworded each line (no exception added); the final scores are in the table
- **Files modified:** src/content/questions.js
- **Commit:** 54ae636, 7970413, 0260c2a

**Total deviations:** 3 auto-fixed, caught before any commit. **Impact:** none on scope.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` on the second and third refresh (the live Vatican page for CCC 1037 returned different bytes: hash and `retrievedOn`). Only the CCC record changed, so I restored the file with `git checkout -- sources/registry.json` and committed no registry change. The CCC record was used as it stands (card 34 cites `ccc-1037`) and was not re-pinned. One BSB fetch and one CCC fetch failed once each and succeeded on retry.

## Authentication Gates

None.

## Known Stubs

None. The cards and quizzes are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-37 (a tradition note that misstates its tradition) is mitigated as planned: quizOffenders, V3 and compareOffenders pass for every new quote and cite, and each cited section is printed in full on the traditions sheet (plan 05-25) for the user's check at plan 05-26. T-05-38: the Catechism is cited by reference only (V2, V4 pass). T-05-SC: no package was installed.

## Judgment calls for the traditions sign-off (plan 05-26)

**Whole-batch calls for rows 32 to 36**

1. **Reading scores at 7.0 or above.** pool.lutherans answer 7.7, Lutheran option text 7.0 and note 7.6; pool.catholics-predestination Catholic option text 7.0 and note 7.1; pool.foreknew answer 7.4. All are under the 8.0 limit and none has an exception.
2. **Sources beyond the line-up's list.** Row 32 adds the Small Catechism (by reference, no word quoted) and WCF 3.8, 9.3 and 3.7; row 33 adds WCF 11.2, 10.1, 17.1 and 25.2; row 34 adds WCF 3.1, 10.1 and 18.2 to 18.3; row 35 adds WCF 18.3; row 36 adds Romans 11:2 and 1 Peter 1:1 and WCF 3.2. Trent canon XVI (row 35) and Remonstrance Art. V are left out.
3. **Tone.** All five cards are wry, none is a heavy row, and no heavy-topic word is in any quip, answer, option text or note (the Catechism line says "to be lost", not "to hell").
4. **Every tradition note ends with one uncited Reformed sentence.** Each is a short statement of what Reformed churches say, with no citation; the user may want any cut.

**pool.lutherans (row 32)**

5. **Fairness of the Lutheran statement.** The option text and note state the Lutheran view of election from two Epitome sections only: election "extends only to the good and beloved children of God", and God's foreknowledge is not the cause why anyone is lost. The Small Catechism is paraphrased ("cannot come to Christ by his own reason or strength"), never quoted. The user should check that this is how a Lutheran would put it.
6. **The Lutheran option is a true statement labeled "Not the Reformed answer".** It is wrong only as the answer to "where do they agree and disagree" (the right answer says they agree on grace and speak differently about election). A reader could take the label to mean the Lutheran view is false.
7. **Claims about Lutherans in the Reformed layers without a citation.** The plain answer and Go deeper say "Lutherans speak of election as reaching only God's own children", which the Epitome quote in the option note backs. With Quiz mode off, a player sees the claim without the citation, as the plan's theme note allows.
8. **"Reformed churches say God passes by the rest of mankind"** puts WCF 3.7 (with its quoted "to pass by, and to ordain them to dishonor and wrath for their sin") in Go deeper. It is the Reformed side of the real difference, and it is the hardest line on the card; the user may want it softened.
9. **Own readings and quip.** "Same Savior" in the quip and Go deeper and "part ways on how to speak about election" (the phrase already approved on the Martin Luther card) are the card's own framing, not a source's.

**pool.arminians (row 33)**

10. **"Yes, they are Christians" is the card's own reading.** The plain answer says so; Go deeper reads WCF 25.2 (the visible Church is all who profess the true religion) as including Arminians and says that reading is its own, since the Confession does not name them. The user should rule on whether to state this at all.
11. **Fairness of the Arminian statement.** The note quotes the Remonstrance of 1610 on three points (the decision to save those who believe, grace "not irresistible", and "be born again of God in Christ") and keeps to what the text says. Art. V leaves falling away open (04-13), so the card says Arminians differ on "how to speak of perseverance" and states no Arminian view of it.
12. **The error option "Outside the church" states a claim no one is quoted as making.** It is my statement of a possible error ("anyone who disagrees about election is outside the church"); the user may find it a straw man.
13. **The error note points to the Arminian note** for the Remonstrance's words on grace, because an error note may not cite a tradition's own source.

**pool.catholics-predestination (row 34)**

14. **Verse substitution.** Planned Romans 8:30; shipped Ephesians 1:5 ("He predestined us for adoption as His sons through Jesus Christ, according to the good pleasure of His will,"), because Romans 8:30 is the verse block of pool.individual-or-church. Ephesians 1:5 is not a verse block of any card (Ephesians 1:4 is pool.foreseen-faith's). Old: Romans 8:30. New: Ephesians 1:5. Why: it names predestination directly and is free.
15. **Fairness of the Catholic statement.** The note gives canon XVII's whole condemned claim (grace attained only by those predestined unto life, and the rest, though called, receiving no grace as predestined unto evil), not only its second half. The option text gives the second half ("those who are called but get no grace are predestined to evil"); the first half is in the note. The user should check that the option text does not understate the canon.
16. **The Catechism paraphrase.** "God predestines no one to be lost" stands for CCC 1037's "predestines no one to go to hell", reworded to avoid a heavy-topic word; "being lost takes a willful turning from God that lasts to the end" paraphrases the same paragraph. The extract's own note says the user compares the paraphrase with the printed page at sign-off.
17. **"Catholic teaching speaks of predestination" and "the two traditions do not mean the same thing by the word in every way"** are the card's own summary of canon XVII and chapter XII (which use the word predestinate); the Catholic note quotes only canon XVII. The line-up marks this row "first candidate to drop at Q1".
18. **Closing Reformed gloss** ("God calls those he has predestinated to life, and those only, and passes by the rest") sets WCF 10.1 and 3.7 against canon XVII. It is accurate to the Confession and is the sharpest contrast on the card.
19. **Error option "Only the Reformed"** says no church but the Reformed uses the word and that they say God predestines people to sin. It misstates Reformed teaching on purpose (WCF 3.1 refutes it) and misstates no Catholic teaching.

**pool.trent-assurance (row 35)**

20. **Fairness of Trent's statement.** The note quotes ch. XII ("except by special revelation, it cannot be known whom God hath chosen unto Himself") and ch. IX ("no one can know with a certainty of faith, which cannot be subject to error, that he has obtained the grace of God"), and adds that ch. IX says no pious person ought to doubt the mercy of God, the merit of Christ and the power of the sacraments. The last is a paraphrase of "the virtue and efficacy of the sacraments".
21. **Quip.** "Trent says do not presume" is a summary of ch. XII and ch. IX, and "assurance policies" is a pun on insurance; the user may find either too light for a council text.
22. **Overlap with row 34 and the Castle of Rome card.** This card quotes WCF 18.2 and 18.3 and Trent ch. XII, which the Castle of Rome card also uses; the line-up allows it (rows 34 and 35 and card 118 share this ground).

**pool.foreknew (row 36)**

23. **Question line changed.** The line-up gives "What does "foreknew" mean in Romans 8:29?"; the build refuses a typed verse reference and a double quote in a plain string, so the card asks What does 'foreknew' mean in Romans 8?
24. **Verse substitution.** Planned 1 Peter 1:2 (kept); Romans 8:29 appears only as a reference, because it is the verse block of two fixed cards. No verse was substituted on this row.
25. **The Reformed reading is the card's own.** "God set his love on his people beforehand" and the use of Romans 11:2 and 1 Peter 1:1 as pointers are exegesis, not a confession's words; the card says so in Go deeper. What the confessions state is that election was not founded upon foreseen faith (WCF 3.5, Dort I.9) and that God knows all that may come to pass (WCF 3.2).
26. **The Arminian option is the card's reading of Remonstrance Art. I.** Art. I says God decided to save those who "shall believe"; it does not use the word foreknew, and the note says so ("reading the two together is this card's own step"). The option text "God foreknew who would believe by his grace" is that reading.
27. **Overlap with pool.foreseen-faith (row 7).** Both cards use WCF 3.5 and Dort I.9 and a Remonstrance Art. I option; this card quotes other words ("without any foresight of faith or good works", WCF 3.2) and the Remonstrance article's other clause.

## Self-Check: PASSED

- Commits present on main: 54ae636, 7970413 and 0260c2a (all ancestors of HEAD); `git rev-list --count 3a33f8e..HEAD` was 3 before this file.
- Files present: `src/content/questions.js`, `src/content/pool.test.js`, `sources/extracts/bsb.json` and `sources/extracts/trent.json`.
- Acceptance criteria re-run: POOL has thirty-six records and POOL_IDS equals their ids; the last five are traditions rows 32 to 36 in line-up order, each compare null with a quiz of three options; fairnessOffenders, compareOffenders, quizOffenders and every other content rule over QUESTIONS and POOL return [].
- No em-dash, curly quote or banned phrase appears in any line this plan added to questions.js or pool.test.js (scripted scan).
- `git status --short` shows `sources/registry.json` unchanged (restored after each refresh).
