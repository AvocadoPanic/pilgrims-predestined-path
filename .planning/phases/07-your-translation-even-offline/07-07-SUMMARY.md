---
phase: 07-your-translation-even-offline
plan: 07
subsystem: content
tags: [bible, translation, neutral-prose, vitest, signoff, pool-cards]
requires:
  - phase: 07
    provides: "07-06: translationNeutral.test.js with the QUESTIONS block live and the POOL block as it.todo; 07-05: verseText"
provides:
  - "src/content/translationNeutral.test.js: POOL block live, one case per pool card (40 cards), same five-word rule as QUESTIONS; no it.todo left"
  - "Pool-card prose rewritten so no sentence shares a five-word run with exactly one translation's text of a verse the card cites or shows"
  - "Regenerated bodies of Phase 5 sign-off sheets 1, 4, 5, 6 and 7"
  - "The before/after table below, the D-13 input for pool cards"
affects: [07-13 difference notes, 07-14 D-13 sign-off sheet]
actuals:
  tokens: 62700
  tasks: 2
  commits: 2
plan_head_before: 582609aad8c6591be8875e4dcc451af34e91df8e
plan_head_after: c70b85e
tech-stack:
  added: []
  patterns:
    - "POOL cards run through the same echoOffenders check as QUESTIONS; the stale-exception check now covers both lists"
key-files:
  created: []
  modified:
    - src/content/translationNeutral.test.js
    - src/content/questions.js
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-1-tracer.md
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-4-tulip.md
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-5-comfort.md
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-6-heavy.md
    - .planning/phases/05-a-question-every-third-draw/05-SIGNOFF-7-traditions.md
key-decisions:
  - "EXCEPTIONS stays empty: all 40 flagged prose strings were paraphrased, none had to name a translation's wording."
  - "Translation-specific titles were paraphrased too (BSB 'Glory of Israel' in 1 Samuel 15:29 became 'the God of Israel'), since a title that only one translation uses is an echo."
requirements-completed: [BIB-06]
coverage:
  - id: D1
    description: "The POOL block of the echo test is live; a pool card whose prose copies one translation fails, a stale exception fails"
    requirement: BIB-06
    verification:
      - kind: unit
        ref: "src/content/translationNeutral.test.js (40 pool cases, 18 fixed cases, doctored cases, exception check)"
        status: pass
    human_judgment: false
  - id: D2
    description: "All 40 pool cards read the same whichever translation is picked: 40 prose strings rewritten across 22 cards, keeping cites, meaning and tone"
    requirement: BIB-06
    verification:
      - kind: unit
        ref: "npx vitest run src/content (readability, tone, fairness, retired-phrase, V1 to V12 gates)"
        status: pass
    human_judgment: true
    rationale: "The user approves every rewrite through the D-13 sheet (plan 07-14); a test cannot judge whether a paraphrase keeps the card funny and accurate."
  - id: D3
    description: "The signed-off Phase 5 sheets still match what ships (WR-03)"
    verification:
      - kind: unit
        ref: "src/content/signoff.test.js#each sheet that exists is up to date"
        status: pass
    human_judgment: false
duration: 14 min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 07: Pool cards read the same in every translation Summary

**The POOL block of the five-word echo test is live, and 40 prose strings across 22 pool cards were rewritten as neutral paraphrase so no pool card's plain answer depends on one translation's wording.**

## Performance

- **Duration:** about 14 min
- **Tasks:** 2 of 2
- **Commits:** 2 task commits
- **Files:** 7 touched (2 hand-edited, 5 script-generated sheets)

## Accomplishments

- `translationNeutral.test.js`: the POOL `it.todo` is replaced by one `it` per pool card (the card id is in the name), using the same `echoOffenders`, `unexcused` and `N = 5` rule as the fixed cards. The stale-exception check now reads fixed and pool cards. No `it.todo` is left.
- Task 1 (tracer) rewrote `pool.want-all-saved` (1 Timothy 2:4), the card the scout named. It keeps the claim that God's desire and call are sincere toward all. `grep -c "wants everyone to be saved" src/content/questions.js` prints 1 (the untouched BSB record).
- Task 2 rewrote the 38 other flagged strings on 21 more cards (table below). Every `{ cite }` and `{ quote }` segment, CITES record and confession reference is unchanged; only the connecting prose moved.
- The Phase 5 sheets whose bodies changed were regenerated with `node scripts/signoff.mjs <batch>` and confirmed with `--check`. Reply and status lines untouched.

## Task Commits

1. **Task 1 (tracer): POOL block live, pool.want-all-saved rewrite, 05-SIGNOFF-6-heavy** - `a5aeb1d` (feat)
2. **Task 2: every other pool-card offender, sheets 1, 4, 5, 6 and 7** - `c70b85e` (feat)

## Before and after (input to the D-13 sheet, plan 07-14)

Rows show the changed sentence or sentences of each prose string (a string is one text segment of a card, so some start or end mid-sentence; trailing spaces precede a cite segment). "Echoed" names the translation whose exact wording the old text reused, and the verse. Rows 26 and 27 are Task 1.

| # | Card id | Field path | Before | After | Echoed |
|---|---------|-----------|--------|-------|--------|
| 1 | pool.fatalism | deeper.body[3][2] | In the very next verse, shown below, he gives the reason: God is the one at work in them, to will and to act. | In the very next verse, shown below, he gives the reason: God is the one at work in them, shaping both what they want and what they do. | BSB, Philippians 2:13 |
| 2 | pool.mirror-images | deeper.body[4][0] | In the verse before the one shown below, God bears with great patience the vessels of his wrath | In the verse before the one shown below, God is very patient with those he calls vessels of wrath | BSB, Romans 9:22 |
| 3 | pool.mirror-images | deeper.body[4][2] | In the verse shown below, God makes known the riches of his glory to the vessels of his mercy, whom he prepared in advance for glory. | In the verse shown below, God shows how great his glory is to those he calls vessels of mercy, the people he got ready ahead of time for that glory. | BSB, Romans 9:23 (and KJV) |
| 4 | pool.foreseen-faith | deeper.body[4][0] | Paul writes that God chose us in Christ before the foundation of the world, to be holy and blameless | Paul writes that, in Christ, God chose us before the world was made, so that we would be holy and without fault | NET and BSB, Ephesians 1:4 |
| 5 | pool.died-for-whom | deeper.body[4][0] | It says that everyone who believes in him will have eternal life | It says that whoever puts their trust in him will have eternal life | NET, John 3:16 |
| 6 | pool.total-depravity | deeper.body[4][0] | In the verse shown below, they show that the work of the law is written on their hearts. Yet the same letter says that no one will be justified in God's sight by works of the law | In the verse shown below, they show that what the law asks is written within them. Yet the same letter says that nobody is justified by keeping the law | BSB, Romans 2:15 and 3:20 |
| 7 | pool.total-depravity | quiz.options[2].note[2] | , and Paul says no one will be justified by works of the law | , and Paul says nobody is justified by keeping the law | BSB, Romans 3:20 |
| 8 | pool.individual-or-church | deeper.body[3][0] | Paul writes in the plural when he says that God chose us in Christ before the foundation of the world | Paul writes in the plural when he says that, in Christ, God chose us before the world was made | NET, Ephesians 1:4 |
| 9 | pool.individual-or-church | quiz.options[1].note[0] | The Remonstrance of 1610 says that God decided, before the foundation of the world, to save in Christ | The Remonstrance of 1610 says that God decided, before the world was made, to save in Christ | BSB, Ephesians 1:4 |
| 10 | pool.limited-seats | deeper.body[4][0] | A servant tells his master that what he ordered has been done, and that there is still room | A servant tells his master that the order has been carried out, and that there is still room | BSB, Luke 14:22 |
| 11 | pool.who-else-is-elect | deeper.body[2][0] | In the verse shown below, Jesus says that not everyone who calls him Lord will enter the kingdom of heaven, but only the one who does the will of his Father | In the verse shown below, Jesus says that not everyone who calls him Lord will get into the kingdom of heaven, yet only people who do what his Father wills | BSB and NET, Matthew 7:21 |
| 12 | pool.who-else-is-elect | deeper.body[3][0] | He asks who we are to judge someone else's servant, and says that the servant stands or falls before his own master | He asks who we are to pass judgment on a servant who belongs to someone else, and says that the servant stands or falls in the eyes of his own master | BSB and NET, Romans 14:4 |
| 13 | pool.who-else-is-elect | quiz.options[1].note[0] | Jesus says that not everyone who calls him Lord will enter the kingdom of heaven | Jesus says that not everyone who calls him Lord will get into the kingdom of heaven | BSB, Matthew 7:21 |
| 14 | pool.depressing | deeper.body[3][0] | Nothing in all creation, including death, life, angels, powers, height and depth, will be able to separate believers from the love of God in Christ Jesus our Lord | Nothing in all creation, including death, life, angels, powers, height and depth, will be able to separate believers from the love God has shown in Christ Jesus our Lord | NET, Romans 8:39 |
| 15 | pool.which-card-i-draw | deeper.body[3][0] | The lot is cast into the lap, but its every decision is from the Lord | The lot is tossed into the lap, but whatever it decides comes from the Lord | BSB, Proverbs 16:33 |
| 16 | pool.why-make-plans | answer | Proverbs says a person plans his course, but the Lord determines his steps | Proverbs says we may plan our way, but the Lord sets our steps | NET and BSB, Proverbs 16:9 |
| 17 | pool.why-make-plans | deeper.body[2][0] | A person plans his course, but the Lord determines his steps | We may plan our way, but the Lord sets our steps | NET and BSB, Proverbs 16:9 |
| 18 | pool.why-make-plans | deeper.body[3][0] | James writes to people who say they will go to a city, spend a year there and make a profit | James writes to people who say they will travel to a city, stay for a year and make a profit | BSB and NET, James 4:13 |
| 19 | pool.why-make-plans | quiz.options[1].note[2] | Proverbs says a person plans his course, and the Lord determines his steps | Proverbs says we may plan our way, and the Lord sets our steps | NET and BSB, Proverbs 16:9 |
| 20 | pool.why-make-plans | quiz.options[2].note[0] | Proverbs says a person plans his course, but the Lord determines his steps | Proverbs says we may plan our way, but the Lord sets our steps | NET and BSB, Proverbs 16:9 |
| 21 | pool.god-changes-mind | deeper.body[2][2] | , that God is not a man, that he should change his mind | , that God is not a man who reverses himself | BSB, Numbers 23:19 |
| 22 | pool.god-changes-mind | deeper.body[2][6] | , the Lord relented from the calamity he had threatened | , the Lord relented and did not bring the disaster he had threatened | BSB, Exodus 32:14 |
| 23 | pool.god-changes-mind | deeper.body[3][2] | , and later Samuel says that the Glory of Israel does not lie or change his mind, for he is not a man | , and later Samuel says that the God of Israel never lies or reverses himself, for he is not a man | BSB, 1 Samuel 15:29 |
| 24 | pool.christians-still-sin | deeper.body[4][0] | John says that if we say we have no sin, we deceive ourselves | John says that if we claim to be free of sin, we are fooling ourselves | BSB, 1 John 1:8 |
| 25 | pool.hell-for-no-reason | deeper.body[4][0] | In the verse shown below he asks what if God bore with great patience those he calls the vessels of his wrath. The next verse speaks of the vessels of his mercy, and of the riches of his glory made known to them | In the verse shown below he asks what if God was very patient with those he calls vessels of wrath. The next verse speaks of vessels of mercy, and of his rich glory being shown to them | BSB, Romans 9:22 and 9:23 |
| 26 | pool.want-all-saved | answer | The Bible says God wants everyone to be saved, and the Canons say his call to all is sincere, with life promised to all who come to Christ | The Bible says it is God's desire that all people be rescued, and the Canons say his call to all is sincere, with life promised to all who come to Christ | BSB, 1 Timothy 2:4 |
| 27 | pool.want-all-saved | deeper.body[0][0] | The First Letter to Timothy says that God wants everyone to be saved and to come to the knowledge of the truth | The First Letter to Timothy says that it is God's desire for all people to be rescued and to learn the truth | BSB, 1 Timothy 2:4 |
| 28 | pool.judas | answer | Jesus says the Son of Man will go as it has been determined, and he adds woe to the man who betrays him | Jesus says the Son of Man goes the way that was decided for him, and he adds woe to the man who betrays him | BSB, Luke 22:22 |
| 29 | pool.judas | deeper.body[0][0] | In the verse shown below, Jesus says that the Son of Man will go as it has been determined, and in the same sentence he says woe to the man who betrays him | In the verse shown below, Jesus says that the Son of Man goes the way that was decided for him, and in the same sentence he says woe to the man who betrays him | BSB, Luke 22:22 |
| 30 | pool.love-for-the-not-chosen | answer | In Ezekiel, God says he wants the wicked to turn from their ways and live | In Ezekiel, God says he wants the wicked to leave their evil paths and live | BSB, Ezekiel 33:11 |
| 31 | pool.love-for-the-not-chosen | deeper.body[3][0] | In the verse shown below, God says through Ezekiel that he takes no pleasure in the death of the wicked, but wants them to turn from their ways and live | In the verse shown below, God says through Ezekiel that he takes no pleasure in the death of the wicked, but wants them to leave their evil paths and live | BSB, Ezekiel 33:11 |
| 32 | pool.many-called | deeper.body[0][2] | His servants go to call those he had invited, but they refuse to come | His servants go to bring in the people he had already invited, but they refuse to come | BSB, Matthew 22:3 |
| 33 | pool.many-called | deeper.body[0][4] | Later the servants gather everyone they can find, both evil and good, and the wedding hall is filled with guests | Later the servants bring in everyone they can find, bad and good alike, and the wedding hall fills up with guests | BSB, Matthew 22:10 |
| 34 | pool.foreknew | deeper.body[0][0] | Paul says that those God foreknew he also predestined to be conformed to the image of his Son | Paul says that God also predestined those he foreknew to be conformed to the image of his Son | BSB, Romans 8:29 |
| 35 | pool.foreknew | deeper.body[1][0] | Paul writes that God did not reject his people, whom he foreknew | Paul writes that God has not pushed away his own people, the ones he foreknew | BSB, Romans 11:2 |
| 36 | pool.synod-of-dort | deeper.body[5][0] | Paul asks believers to keep the unity of the Spirit through the bond of peace | Paul asks believers to keep the unity of the Spirit, with peace as the bond that holds them together | BSB, Ephesians 4:3 |
| 37 | pool.calvinists-argue | deeper.body[3][0] | Paul says that a servant of the Lord must not be quarrelsome | Paul says that those who serve the Lord must never be quarrelsome | BSB, 2 Timothy 2:24 |
| 38 | pool.common-grace | deeper.body[0][0] | In the verse shown below, Jesus says that the Father causes his sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous | In the verse shown below, Jesus says that the Father lets his sun rise on the evil and the good, and sends rain on the righteous and the unrighteous | BSB, Matthew 5:45 |
| 39 | pool.common-grace | deeper.body[1][0] | Paul tells a crowd that God has not left himself without testimony, because he gives rain from heaven and fruitful seasons | Paul tells a crowd that God has never left people without signs of his goodness, because he gives rain from heaven and fruitful seasons | BSB, Acts 14:17 |
| 40 | pool.common-grace | deeper.body[1][2] | A psalm says that the LORD is good to all, and his compassion rests on all he has made | A psalm says that the LORD is good to everyone, and his kindness reaches everything he has made | BSB and KJV, Psalm 145:9 |

Sheets regenerated: `05-SIGNOFF-1-tracer.md`, `05-SIGNOFF-4-tulip.md`, `05-SIGNOFF-5-comfort.md`, `05-SIGNOFF-6-heavy.md` and `05-SIGNOFF-7-traditions.md` (heavy in both commits, the rest in Task 2). `05-SIGNOFF-2-core.md` and `05-SIGNOFF-3-fixed-quiz.md` were checked and were already current. Plan 07-14 tells the user that approving the D-13 sheet approves these bodies.

Rows the reviewer should read twice, because the paraphrase touches a theological term:
- Rows 21 to 23 (God changes his mind): the card contrasts "relented" with "does not change his mind". "Reverses himself" keeps the contrast; row 22 keeps the word "relented".
- Rows 28 and 29 (Judas): "was decided for him" keeps the passive of "has been determined" and does not name God as the agent, as the verse does not.
- Rows 26 and 27 (1 Timothy 2:4): "all people" is kept; the paraphrase does not narrow it to "all kinds of people".
- Row 34 (Romans 8:29): the word "foreknew" stays, because the whole card is about it.

## Verification

- `npx vitest run src/content/translationNeutral.test.js`: 62 passed, 0 todo.
- `npx vitest run src/content src/QuestionCard.test.jsx`: 13 files, 861 passed (includes `signoff.test.js`, WR-03).
- `node scripts/signoff.mjs <batch> --check` for p5-tracer, p5-core, p5-fixed-quiz, p5-tulip, p5-comfort, p5-heavy, p5-traditions and the four Phase 4 batches: all "up to date".
- `npm test`: 78 files, 2705 passed, 1 skipped, 0 failed. No flaky retry was needed in this run.
- `grep -c "wants everyone to be saved" src/content/questions.js` prints 1; `grep -c "it.todo" src/content/translationNeutral.test.js` prints 0.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Early rewrites still carried a five-word BSB or NET run**
- **Found during:** Task 2 (translationNeutral.test.js after the first batch of edits)
- **Issue:** Three first-draft rewrites kept a run one translation uses: "kingdom of heaven but only" (who-else-is-elect), "thrown into the lap but" (which-card-i-draw, NET) and "of Israel does not lie" (god-changes-mind, BSB). A fourth pass was needed on who-else-is-elect for a dangling "will".
- **Fix:** Reworded to "heaven, yet only people who do what his Father wills", "tossed into the lap", and "the God of Israel never lies or reverses himself".
- **Files modified:** src/content/questions.js
- **Committed in:** c70b85e

**Total deviations:** 1 auto-fixed. **Impact:** none on scope.

**Rewrite count:** 40 prose strings (38 in Task 2 plus 2 in Task 1), above the plan's 25-sentence flag. The plan said to report the count and continue; nothing is deferred. `EXCEPTIONS` stayed empty. The readability, retired-phrase, status-word and V1 to V12 gates passed on the first run after the edits; `pool.test.js` needed no change because no case pins rewritten wording.

## Decisions Made

- No exceptions: every flagged string could be paraphrased without naming a translation's wording.
- Translation-specific titles count as echoes: "Glory of Israel" (BSB) became "the God of Israel", and "the vessels of his wrath / mercy" (BSB) became "those he calls vessels of wrath / mercy", a form no single translation owns as a five-word run.

## Issues Encountered

- Task 1's commit leaves `translationNeutral.test.js` red for the other 21 pool cards, as the plan sequences it (their rewrites are Task 2). Task 2 ends fully green.
- The shell loop that regenerated sheets by checking `--check` output once ran against stderr (the check prints "out of date" to stderr), so it was rerun with an unconditional `node scripts/signoff.mjs <batch>`, which only rewrites a sheet's generated region.
- Neither of the two flaky tests named in the dispatch brief (a one-off failure in a full run, and "mounts the empty status region" in playScreen.test.jsx) appeared in this plan's runs.

## Known Stubs

None.

## Threat Flags

None. No quote record, cite id or confession reference changed (T-07-35); every before/after pair is recorded above for the user's D-13 sheet (T-07-36); the sheets were regenerated by script only.

## Next Phase Readiness

Plan 07-13 (difference notes) can rely on every card, fixed and pool, passing the five-word echo rule. Plan 07-14 can build the D-13 sheet from this table and the 07-06 table.

## Self-Check: PASSED

- FOUND: src/content/translationNeutral.test.js (no it.todo)
- FOUND commits: a5aeb1d, c70b85e
