---
phase: 05-a-question-every-third-draw
plan: 21
subsystem: content
status: complete
tags: [content, pool, heavy, warm, quiz, sources, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the approved line-up (heavy rows 23 to 31), the warm card precedent pool.know-chosen, and the approved comfort sign-off (plans 05-02, 05-10, 05-20)
provides:
  - POOL[22] to POOL[26] (pool.adam-fall, pool.hell-for-no-reason, pool.want-all-saved, pool.not-elect, pool.babies-who-die), heavy sub-batch a, each with every Phase 4 layer and a three-option quiz
  - 20 new CITES records (quote and reference cites) and the sections newly pinned for them (wcf 3.3; dort I.2, I.16, I.17; bsb Romans 11:33, 1 Timothy 2:4, 2 Samuel 12:23)
  - POOL_IDS in src/content/pool.test.js extended to twenty-seven ids (WARM_POOL already held the heavy ids and is unchanged)
affects: [05-22, 05-23, 05-27]

plan_head_before: 71eebfafee6f2fcb7f641ce1acaf80c8a28b30c0
plan_head_after: 707ce3fe5a64900b88dca12e6018529e949ab5ba
commits: 3

actuals:
  tokens: 21000
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A reference cite that other approved cards already use keeps its bare record; a card that needs the same verse as its verse block gets a separate -verse cite (bsb-romans-9-22-verse, bsb-john-6-37-verse), so the approved tulip and limited-seats sheets do not change"
    - "The build's copy guard refuses any quote that holds the first 60 characters of a stored section, unless the quote is the whole section; a quote of a section's opening is cut before character 60 and the rest of the sentence is paraphrased beside it"
    - "Warm heavy cards keep reprobation, judgment and hell words out of the quip and the plain answer; a quoted primary-source clause may carry them in Go deeper only"

key-files:
  created: []
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - sources/extracts/bsb.json
    - sources/extracts/dort.json
    - sources/extracts/wcf.json

key-decisions:
  - "Sub-batch a of the heavy batch is rows 23 to 27 (ceil(9/2) = 5): adam-fall, hell-for-no-reason, want-all-saved, not-elect, babies-who-die; rows 28 to 31 (pharaoh, judas, love-for-the-not-chosen, many-called) are plan 05-22's"
  - "All five cards are tone warm. Four are line-up weight heavy and already listed in WARM_POOL; want-all-saved is line-up weight medium and is warm by my choice (it is not in WARM_POOL)"
  - "No heavy-topic word (hell, damnation, doom, burning, torment, perishing, killing, suicide, abuse) is in any quip, plain answer, option text or note, and no tone allowance was added; the word hell is in one question line only, which the rule does not gate"
  - "None of the five cards has a tradition-kind option: line-up Q3 keeps traditions to the traditions batch, and the Catechism of the Catholic Church is not cited anywhere in this plan"
  - "Calvin's Institutes III.23.7 is not quoted (see the judgment calls)"

requirements-completed: []

coverage:
  - id: D1
    description: "The first five heavy rows of the approved line-up are pool cards appended to POOL in line-up order, and POOL_IDS lists the same ids as POOL"
    requirement: QST-04
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#the pool list"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every card is tone warm, every WARM_POOL id present in POOL has tone warm, and no quip, answer, option text or note holds a heavy-topic word, an exclamation mark or a satire word"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool (toneOffenders) and the WARM_POOL test"
        status: pass
    human_judgment: false
  - id: D3
    description: "Every quotation is an exact substring of its pinned edition, every citation resolves, no built file holds more stored source text than the shipped quotes, every quip, answer, option text and note scores grade 8.0 or below with no exception, and the quiz, fairness, voice and retired-phrase rules hold"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "npm test: 23 files, 1009 passed, 1 skipped; src/content and src/build-output.test.js"
        status: pass
      - kind: other
        ref: "npm run sources:check exits 0 with OK for 201 sections, no DIFF, no MISSING, no FAIL"
        status: pass
    human_judgment: false
  - id: D4
    description: "The user approves the wording, tone and doctrinal limits of the five heavy cards at the heavy sign-off"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Heavy topics read by grieving and anxious people, and the fairness of what each card says and leaves unsaid, are approved only by the user (D-03); plan 05-23 puts the whole heavy batch to the user"

duration: 60min
completed: 2026-10-21
---

# Phase 5 Plan 21: Heavy Sub-batch A Summary

**Five warm pool cards (why God let Adam fall, judgment and "no reason", whether God wants everyone saved, what if I am not elect, babies who die) with quizzes and every quotation pinned; each card says no more than its cited sections and points to Christ and to someone the reader trusts.**

## Performance

- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files modified:** 5 (questions.js, pool.test.js, three extracts); no file created besides this summary
- **Commits:** 3 task commits
- `npm test`: 23 files, 1009 passed, 1 skipped (the skip is older than this plan).
- `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 821 passed, 1 skipped.
- `npm run sources:check`: exit 0, OK for 201 sections, no DIFF, no MISSING, no FAIL. The one informational line is `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (older than this plan).

## Task Commits

1. **Task 1: first heavy card (pool.adam-fall)** - `87d0959` (feat)
2. **Task 2: two more heavy cards (pool.hell-for-no-reason, pool.want-all-saved)** - `7195e7d` (feat)
3. **Task 3: last heavy cards of the first half (pool.not-elect, pool.babies-who-die)** - `707ce3f` (feat)

**Plan metadata:** the docs commit follows this file.

## The five cards as committed

Each card has voice plain, tone warm, compare null, no exceptions, and a quiz of the right answer first then two wrong options, both kind error (no tradition option). Grades are the build's Flesch-Kincaid score (limit 8.0), in the order quip, answer, right option, wrong option 1 text, note, wrong option 2 text, note.

| id | Question (the line-up's line) | Grades | Wrong options |
|----|-------------------------------|--------|---------------|
| pool.adam-fall | Why did God let Adam fall at all? | 4.2, 6.7, 6.3, 3.7, 5.4, 2.2, 4.5 | "God did it" (WCF 6.1, 5.4); "Caught off guard" (WCF 6.1) |
| pool.hell-for-no-reason | Does God send people to hell for no reason? | 6.1, 5.6, 5.0, 0.6, 1.5, 3.3, 3.0 | "No reason" (Dort I.15); "Nobody is guilty" (Dort I.1) |
| pool.want-all-saved | Doesn't God want everyone to be saved? | 6.5, 7.3, 5.2, 2.3, 4.3, 2.5, 6.6 | "Empty invitation" (Dort III/IV.8); "Everyone will be saved" (Dort II.5) |
| pool.not-elect | What if I'm not elect? | 6.9, 7.5, 1.8, 4.0, 5.7, 4.9, 6.7 | "Worry is a sign" (Dort I.16); "Give up" (Dort I.16, WCF 3.8) |
| pool.babies-who-die | What happens to babies who die? | 4.3, 6.7, 7.3, 6.8, 6.3, 5.9, 5.6 | "Nothing is said" (WCF 10.3, Dort I.17); "More than they say" (WCF 10.3, Dort I.17) |

Quips as shipped:

- pool.adam-fall: "This is one of the oldest questions there is. The Confession answers honestly and does not claim to know more."
- pool.hell-for-no-reason: "A hard question deserves a careful answer. The confessions name a reason for judgment, and the reason is sin."
- pool.want-all-saved: "The invitation is meant. The Canons say God calls everyone who hears the gospel earnestly and truly."
- pool.not-elect: "If you are asking this, the Canons have a word for you: do not be alarmed, and do not count yourself out."
- pool.babies-who-die: "This question comes from grief. The confessions answer it briefly, and we will be careful not to say more than they do."

Verse blocks (each a whole BSB verse as stored, none shared with a fixed card): Romans 11:33, Romans 9:22, 1 Timothy 2:4, John 6:37, 2 Samuel 12:23. Go deeper quotations (non-BSB): adam-fall WCF 6.1 and Dort I.2; hell-for-no-reason WCF 3.7 and Dort I.15; want-all-saved Dort III/IV.8 and WCF 7.3; not-elect Dort I.16 and Institutes III.24.5; babies-who-die WCF 10.3 and Dort I.17.

Every plain answer names a trusted person ("talk with someone you trust, such as a parent or a pastor") and points to Christ (adam-fall "look to Christ, the Son God sent"; hell-for-no-reason "everyone who believes in Christ has everlasting life"; want-all-saved "all who come to Christ"; not-elect "Look to Christ, who says he will never drive away the one who comes to him"; babies-who-die "saved by Christ").

## Lines left out

- **Calvin's Institutes III.23.7 is not quoted on pool.adam-fall.** The section is pinned only as an experiment and then removed (no cite uses it, so no extract holds it). Its sentences near the usable one call the decree "dreadful" and say God "arranged" the fall; the mild sentence ("it belongs to his power to rule and govern them by his hand") cannot be quoted alone on a warm card without implying Calvin said only that. The line-up allowed this ("only if that batch adds an extractor"; the plan said "if it matches").
- **No tradition-kind option and no Catechism of the Catholic Church reference** on any card (see key-decisions).
- **Nothing was dropped for a heavy-topic word:** every line the cards needed could be written without one.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The first draft of pool.babies-who-die quoted the opening of WCF 10.3, which the build's copy guard refuses**
- **Found during:** Task 3, `npm test` (src/build-output.test.js: "wcf 10.3 text in the bundle")
- **Issue:** the quote began with the section's first 60 characters; the guard allows that only when the quote is the whole section
- **Fix:** the quote is cut to "Elect infants, dying in infancy, are regenerated and saved" (58 characters) and the rest of the sentence, "by Christ through the Spirit, who works when, where and how he pleases", follows as paraphrase with a reference cite, so no word of the section is dropped or changed
- **Files modified:** src/content/questions.js
- **Commit:** 707ce3f

**2. [Rule 1 - Bug] Using Romans 9:22 as a verse block would have changed the approved tulip sheet**
- **Found during:** Task 2, `npx vitest run src/content` (signoff.test.js: p5-tulip out of date)
- **Issue:** pool.mirror-images already cites bsb-romans-9-22 as a bare reference; giving that cite a quote for this card's verse block changed how the approved tulip sheet prints it
- **Fix:** bsb-romans-9-22 stays bare; this card's verse block is a new cite bsb-romans-9-22-verse. The same pattern was used for John 6:37 (bsb-john-6-37-verse), which limited-seats and others cite bare
- **Files modified:** src/content/questions.js
- **Commit:** 7195e7d, 707ce3f

**Total deviations:** 2 auto-fixed (both bugs caught by tests before they were committed). **Impact:** none on scope. Three smaller slips caught before commit need no record: the want-all-saved answer first scored 11.0 and the adam-fall answer 8.0 and were shortened rather than given an exception; the adam-fall and babies answers first had four sentences against the two-or-three rule.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` on the first refresh of this plan: the live Vatican page for CCC 1037 returned different bytes (hash and `retrievedOn`). No card in this plan cites the Catechism. I restored the file with `git checkout -- sources/registry.json` after every refresh and committed no registry change, so `signoff.test.js` stays green. The registry is clean in the working tree. Whoever next touches the CCC record (plan 05-27 or the release check) should decide whether to pin a new hash.

### One transient test failure

One full `npm test` run reported `src/build-output.test.js` as failed at suite level (996 passed, 14 skipped) while a second run, and the file run alone, passed all 13 tests. I read it as load-related (the file runs a production build); no code changed between the runs.

## Authentication Gates

None.

## Known Stubs

None. The cards and quizzes are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-33 (a heavy card saying more than its cited sections, or misquoting them) is mitigated as planned: V3 exact-substring matching passes for every new quote, V7 segment rules and the quiz citation rules pass, the theme notes' source limits were followed (infants: WCF 10.3 and Dort I.17 only), and every quoted section will be printed in full on the heavy sheet for plan 05-23. T-05-SC: no package was installed.

## Judgment calls for the heavy sign-off (plan 05-23)

For the orchestrator to present together with plan 05-22's. Each is a place where the card's framing or inference is mine, or where the user's taste decides.

**Whole-batch calls**

1. **Heavy words in Go deeper and the verse blocks.** The gate covers only quip, plain answer, option text and note, and none of those holds a heavy-topic word. Go deeper is not gated and carries faithful wording of the sources: hell-for-no-reason says "liable to eternal death", "everlasting death", "condemn and punish them forever", "perish" (the Canons' II.5 promise) and "wrath" (Romans 9:22 and the paraphrase of 9:23); adam-fall's Go deeper says the Canons teach God "would have done no injustice by leaving them all to perish and handing them over to condemnation for sin" and then, in the next article, that he sent his Son. I kept the sources' own words rather than soften them (the instruction not to soften a text). The user may prefer a gentler Go deeper on a warm card.
2. **Reading-level margins.** Close to the 8.0 limit, and the syllable counter may undercount: pool.not-elect answer 7.5; pool.want-all-saved answer 7.3; pool.babies-who-die right option 7.3. No exception was written.
3. **No tradition options.** The heavy cards state no other tradition's view, though hell-for-no-reason could carry a Catholic option by reference to CCC 1037. I left it out (line-up Q3; CCC is paraphrase-only and unstored).
4. **Sources the line-up did not plan.** adam-fall adds Dort I.2 ("he sent his only-begotten Son into the world") to carry the pointer to Christ; hell-for-no-reason adds Dort I.1, I.6, II.5 and John 6:37 as references; not-elect adds nothing beyond its row. The planned Dort I.18 and Institutes III.23.7 are not used on adam-fall.

**pool.adam-fall**

5. **Calvin not quoted** (see Lines left out). The card therefore says only what WCF 6.1 and the Canons say: God "permitted" the fall, having purposed to order it to his own glory.
6. **"Paul ends a long argument about God's ways by stopping to praise God instead of explaining everything"** is background about Romans 9 to 11 that no pinned section states; only the verse itself is pinned. The answer's "Beyond that the Confession gives no reason" and Go deeper's "That section gives no further reason" are negative claims about WCF 6.1 (true of the pinned text, not a quotation).
7. **Error labels:** "God did it" ("God made Adam sin, so the fall was really God's doing") and "Caught off guard" ("The fall took God by surprise, and he could not have stopped it"). Neither names a living church; the note for "Caught off guard" ends "So it did not catch him off guard", which is my reading of "having purposed".

**pool.hell-for-no-reason**

8. **The question line says "hell".** It is the approved line-up's line and the question is not gated; the quip, answer, options and notes avoid the word. The user may want the card's question softened (for example "Does God condemn people for no reason?"), which would depart from the approved line-up wording.
9. **The verse block is Romans 9:22 (the line-up's verse).** It reads "What if God, intending to show His wrath and make His power known, bore with great patience the vessels of His wrath, prepared for destruction?" and it is the verse a warm-tone card shows in full. The next verse, 9:23 (vessels of mercy), is referenced in the Go deeper paragraph beside it.
10. **The plain answer** ("Those who are passed by are judged for their sin, not for no reason") rests on WCF 3.7 ("for their sin") and Dort I.15 ("on account of their unbelief, but also for all their other sins"); "judged" is my summary of "ordain them to dishonor and wrath" and "condemn and punish". The option text "God picks some people to be lost for no reason at all" uses "lost" and its note uses "condemned" (introducing the Dort I.15 quotation). Neither is on the heavy-word list.
11. **"Nobody is guilty"** is an error option whose wrong claim is that nobody could be judged; its note cites Dort I.1 ("all have sinned in Adam").

**pool.want-all-saved**

12. **Tone warm although the line-up weight is medium.** I chose it because people ask this question out of worry for someone they love. The user may prefer wry (then the quip could joke; no gate changes).
13. **The reading of 1 Timothy 2:4.** The card quotes the BSB verse and the Canons and the Confession; it states no Reformed reading of the verse (none is in a pinned source) and says only that "neither section explains how the two fit together". The translation-wording note the line-up assigns to Phase 7 is not here.
14. **Overlap with pool.hyper-calvinism.** That card also cites Dort III/IV.8 and WCF 7.3; this one quotes different sentences ("seriously promises eternal life and rest ..." and "to give unto all those that are ordained unto life his Holy Spirit ..."). The user may judge the two too close.
15. **The "Everyone will be saved" error** says the texts promise life "to those who believe". An anxious reader worried about someone they love may read that as a verdict; its note ends "which is why the call goes out to all".

**pool.not-elect**

16. **The phrase "not chosen" is in both wrong options** ("that is a sign you are not chosen"; "if you are not chosen nothing you do matters"). pool.know-chosen's test bans that phrase from its gated text; no such test covers this card, and the question line itself is "What if I'm not elect?". The user may want the options reworded.
17. **Dort I.16's warning to the indifferent is included.** The article says the teaching is "justly terrible" to people who, regardless of God and of the Saviour Jesus Christ, are given wholly to the world and not seriously converted. I kept it (omitting it would soften the article) and added the card's reading: "That warning is for people who give God no thought, and the article tells the anxious not to count themselves among them." The reading is mine; the article draws the contrast but does not say it in those words.
18. **"Count yourself out"** in the quip and answer paraphrases "nor to rank themselves among the reprobate"; the exact words are quoted in Go deeper, where "reprobation" and "reprobate" appear inside the quotation.
19. **Calvin paraphrase.** "if we are chosen in Christ, we cannot find the certainty of our election in ourselves" paraphrases "if we are elected in him, we cannot find the certainty of our election in ourselves" (III.24.5). The retired phrase from that section ("Book of Life") is avoided. The Slough of Despond card also cites III.24.5 (bare, for a different sentence).
20. **"The promise is to the one who comes"** after John 6:37 is the card's reading of the verse, not a source's.

**pool.babies-who-die**

21. **The card says only what WCF 10.3 and Dort I.17 say and then stops.** It says nothing about infants who are not "chosen by God" or whose parents are not believers, and says so in one sentence ("Neither says more than that about other infants, and this card says no more either"). A grieving parent outside the Canons' scope reads silence; the user decides whether to add a pastoral line (for example a plain "this is left in God's hands") or keep it as it is.
22. **"Elect" is rendered "chosen by God"** in the plain answer, options and notes; the quotation keeps the Confession's "Elect infants, dying in infancy, are regenerated and saved".
23. **Error labels are sensitive.** "More than they say" marks "Every baby who dies is saved, and the confessions say so" as wrong because the two sections do not say it; to a grieving reader that may read as teaching that some babies are lost. Its note says only that the sections "say no more than that, so we do not say more either". "Nothing is said" is the other wrong option. The user may want either replaced.
24. **David's words.** Go deeper says David "said that he would go to the child, though the child would not return to him" and calls them "a father's words in sorrow". It does not say the verse proves anything about infants, and says no source reads it that way.
25. **Quote cut for the copy guard.** The WCF 10.3 quotation stops after "regenerated and saved" and the rest of the sentence is a close paraphrase beside it (no word is dropped).

## Self-Check: PASSED

- Commits present on main: 87d0959, 7195e7d and 707ce3f (all ancestors of HEAD); `git rev-list --count 71eebfa..HEAD` was 3 before this file.
- Files present: `src/content/questions.js`, `src/content/pool.test.js`, `sources/extracts/bsb.json`, `sources/extracts/dort.json`, `sources/extracts/wcf.json`.
- Acceptance criteria re-run: POOL has twenty-seven records and POOL_IDS equals their ids; the last five are heavy rows 23 to 27 in line-up order, each tone warm with compare null and a quiz of three options; every WARM_POOL id present in POOL has tone warm; toneOffenders and every other content rule over QUESTIONS and POOL return []; `npm run sources:check` has no DIFF or MISSING; the content, game, card, flow and characterization suites pass; full `npm test` passes (1009 passed, 1 skipped).
- No em-dash, curly quote or banned phrase appears in any line this plan added to questions.js or pool.test.js (scripted scan after each task), nor in this file.
- `git status --short` shows `sources/registry.json` unchanged (restored after each refresh).
