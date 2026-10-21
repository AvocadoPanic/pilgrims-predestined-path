---
phase: 05-a-question-every-third-draw
plan: 18
subsystem: content
status: complete
tags: [content, pool, comfort, quiz, sources, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the tulip batch approved with no edits (plans 05-15 to 05-17) and the approved voice for cards, options and notes
provides:
  - POOL[13] to POOL[17] (pool.hyper-calvinism, pool.sin-freely, pool.who-else-is-elect, pool.arrogant-calvinists, pool.depressing), comfort sub-batch a, each with every Phase 4 layer and a three-option quiz
  - 27 new CITES records and the sections newly pinned for them (dort III/IV.8, I.13, V.12, V.13; bsb Isaiah 55:1, Romans 6:1, 6:2, 8:38, 8:39, 14:4, Matthew 7:21, 1 Corinthians 4:7)
  - POOL_IDS in src/content/pool.test.js extended to eighteen ids
affects: [05-19, 05-20, 05-27]

plan_head_before: 9e34fe147df3607b71eaa34f6775c867d0fe8d8c
plan_head_after: 277908c13529febdbcb32c37d9c859adb28b944c
commits: 3

actuals:
  tokens: 7500
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "A section is pinned by adding a bare reference cite, running sources:refresh, reading the stored text, then writing the card and its quotes; a placeholder cite is removed or used before the commit, because V7 reports an unused cite as an orphan"
    - "A quote cite already pins its own section, so a separate bare cite for the same section is added only when a card paraphrases the section without quoting it"
    - "A card that cites a section a fixed card also cites quotes other words of it and gives it a different job (assurance about oneself rather than humility about secrets)"

key-files:
  created: []
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - sources/extracts/bsb.json
    - sources/extracts/dort.json

key-decisions:
  - "All five sub-batch a rows are weight light, so every card is tone wry and WARM_POOL is unchanged"
  - "The comfort batch has nine rows, so sub-batch a is rows 14 to 18 of the line-up (hyper-calvinism, sin-freely, who-else-is-elect, arrogant-calvinists, depressing); rows 19 to 22 are plan 05-19's"
  - "pool.arrogant-calvinists adds Dort I.7 and V.12 to the line-up's planned sources (Dort I.13, WCF 3.8), because they speak of merit and pride directly"
  - "The hyper-Calvinism label is defined in the card's own words with no citation, because no registered source defines it; no living group is named"
  - "Heidelberg Q64 is cited as a close question about free grace, not as the election objection itself"

requirements-completed: [QST-04, QUIZ-03]

coverage:
  - id: D1
    description: "The first five comfort rows of the approved line-up (rows 14 to 18) are pool cards in line-up order, and POOL_IDS lists the same ids as POOL"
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
        ref: "npm run sources:check exits 0 with OK for 175 sections, no DIFF, no MISSING, no FAIL"
        status: pass
    human_judgment: false
  - id: D3
    description: "The user approves the wording of the five comfort cards, the framing lines and the judgment calls listed under Notes for the comfort sign-off"
    requirement: QUIZ-03
    verification: []
    human_judgment: true
    rationale: "Doctrine-facing wording and tone toward a reader with doubts are approved only by the user (D-03); plan 05-20 puts the whole comfort batch to the user"

duration: 25min
completed: 2026-10-21
---

# Phase 5 Plan 18: Comfort Sub-batch A Summary

**Five comfort pool cards (hyper-Calvinism, sinning freely, labeling who else is elect, Calvinist arrogance, and where the comfort is) with quizzes, every quotation pinned and every string at grade 7.4 or below.**

## Performance

- **Duration:** about 25 min
- **Completed:** 2026-10-21
- **Tasks:** 3 (Task 1 tracer, Tasks 2 and 3 auto)
- **Files modified:** 4 (questions.js, pool.test.js, two extracts); no file created

## Accomplishments

- Wrote pool.hyper-calvinism (Task 1) and ran the tracer gate (sources:check plus the content, game and card suites) green before the other four.
- Wrote pool.sin-freely and pool.who-else-is-elect (Task 2), then pool.arrogant-calvinists and pool.depressing (Task 3).
- `npm test`: 23 files, 1009 passed, 1 skipped (the skip is older than this plan). `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 821 passed, 1 skipped.
- `npm run sources:check`: exit 0, OK for 175 sections, no DIFF, no MISSING, no FAIL. The one informational line is `NOTE inst chapter 22 cannot be split into sections (OCR numbering)` (older than this plan).

## Task Commits

1. **Task 1: first comfort card (pool.hyper-calvinism)** - `6b195dd` (feat)
2. **Task 2: two more comfort cards (pool.sin-freely, pool.who-else-is-elect)** - `4ff2530` (feat)
3. **Task 3: last comfort cards of the first half (pool.arrogant-calvinists, pool.depressing)** - `277908c` (feat)

**Plan metadata:** the docs commit follows this file.

## The five cards as committed

Each card has voice plain, tone wry, no comparison block, no exceptions, and a quiz of the right answer first then two wrong options, both of kind error (no tradition option: the Remonstrance, Trent and the Lutheran sources say nothing these five questions could fairly set against the Reformed answer, and line-up Q3 keeps traditions to the traditions batch). Grades are the build's Flesch-Kincaid score (limit 8.0). Order of grades: quip, answer, right option, wrong option 1 text, note, wrong option 2 text, note.

| id | Question (the line-up's line) | Grades | Wrong options |
|----|-------------------------------|--------|---------------|
| pool.hyper-calvinism | What is hyper-Calvinism, and is it the same thing? | 7.2, 7.0, 6.4, 5.1, 4.8, 5.1, 4.8 | error "Same thing" (Dort II.5); error "Stricter Calvinism" (Dort III/IV.8) |
| pool.sin-freely | If I'm elect, can I just sin freely? | 6.5, 3.6, 3.0, 3.0, 5.5, 3.2, 5.1 | error "Free pass" (Dort I.13, HC Q64); error "Never sin again" (WCF 17.3) |
| pool.who-else-is-elect | Can I tell who else is elect? | 4.8, 6.7, 3.0, 3.1, 7.0, 5.4, 7.4 | error "Judging by looks" (Matthew 7:21, Dort III/IV.7); error "Nobody can be sure" (WCF 3.8) |
| pool.arrogant-calvinists | Doesn't believing this make Calvinists arrogant? | 4.9, 6.6, 3.1, 2.3, 5.8, 5.4, 5.9 | error "Chosen for merit" (Dort I.7); error "Immune to pride" (WCF 3.8) |
| pool.depressing | Isn't all this depressing? Where is the comfort? | 7.0, 4.2, 4.3, 3.8, 5.1, 0.7, 4.0 | error "Just avoid it" (Dort I.6); error "Earned comfort" (HC Q1) |

Quips as shipped:

- pool.hyper-calvinism: "Calvinism did not need an extra shot of anything. The Confession says the gospel is freely offered to sinners, and the hyper version leaves that out."
- pool.sin-freely: "The Heidelberg Catechism saw this loophole coming in 1563. Its answer to the same worry begins with No."
- pool.who-else-is-elect: "No clipboard came with the doctrine. If you catch yourself sorting the pews into elect and not elect, put the pencil down."
- pool.arrogant-calvinists: "A Calvinist who brags has misread the doctrine. It says we were chosen for nothing we did, so there is nothing left to brag about."
- pool.depressing: "Calvinists are known for a solemn face, but the Heidelberg Catechism does not open with a warning. It opens with comfort."

Verse blocks: Isaiah 55:1, Romans 6:2, Matthew 7:21, 1 Corinthians 4:7, Romans 8:38 (each a whole BSB verse as stored, none shared with a fixed card). Go deeper quotations (two per card, all non-BSB): hyper-calvinism WCF 7.3 and Dort III/IV.8; sin-freely Dort I.13 and V.13; who-else-is-elect Dort III/IV.7 and WCF 3.8; arrogant-calvinists Dort I.13 and WCF 3.8; depressing HC Q1 and Dort I.6.

## Verification output

`npm run sources:check` after the last task: exit 0, `OK` for 175 sections, no `DIFF`, no `MISSING`, no `FAIL`. Only the older `NOTE inst chapter 22` line prints.

## Deviations from Plan

None - plan executed as written. One slip of my own was caught before the commit that held it and needs no deviation record: a bare cite added to pin Dort III/IV.8 was an orphan once a quote cite on the same section existed (V7 reported it), so it was removed.

**Total deviations:** 0.

### Source drift left uncommitted

`sources:refresh` rewrote `sources/registry.json` once during this plan (the Task 3 refresh): the live Vatican page for CCC 1037 returned different bytes again (`rawSha256` `6c2fdf58...` against the committed `d82d75ea...`, `retrievedOn` 2026-10-21). No card in this plan cites the Catechism. I restored the file with `git checkout -- sources/registry.json` and committed no registry change. The refreshes in Tasks 1 and 2 left the registry unchanged, and the last `sources:check` printed no `HASH CHANGED` line. Whoever next touches the CCC record (plan 05-27 or the release check) should decide whether to pin a new hash. One side effect worth knowing: with the changed registry in the working tree, `src/content/signoff.test.js` fails (the sheets print registry data), so the restore is also needed for a green `npm test`.

## Authentication Gates

None.

## Known Stubs

None. The cards and quizzes are complete data; nothing is wired to a placeholder.

## Threat Flags

None. No network endpoint, auth path or schema changed. T-05-29 (quotation accuracy) is mitigated as planned: V3 exact-substring matching passes for every new quote, V7 segment rules and the quiz citation rules pass, and no error note cites a tradition's own source. Every quoted section is printed in full on the comfort sheet that plan 05-19 generates. T-05-SC: no package was installed.

## Notes for the comfort sign-off (plan 05-20)

These are the judgment calls and framing lines of this plan's five cards. Plan 05-19 will add its own for rows 19 to 22.

1. **No source defines "hyper-Calvinism".** The first Go deeper paragraph says the name is used for views that go beyond the confessions, some of which hold that the gospel should not be offered to everyone, or that only people who show signs of being chosen are called to believe. That sentence has no citation, because no registered source uses the word. It is the card's own account of a label, and the user should check it is fair. No living group or church is named.
2. **The hyper-Calvinism quip and its first error.** "Calvinism did not need an extra shot of anything" and "the hyper version leaves that out" aim at a view, not a person. The "Same thing" error ("It is just another name for Calvinism, so the gospel is not really meant for everyone") states a charge critics make, labeled as an error and answered from Dort II.5. The "Stricter Calvinism" error names the common misreading of "hyper" as "more strongly Calvinist".
3. **Heidelberg Q64 is not about election by name.** The line-up says the Catechism asks this very objection. Q64 asks whether free grace makes people "careless and profane". The card says "a close question about the teaching of free grace" and the quip says "the same worry", and the 1563 date is the registry's year for the Catechism. That Q64 answers the justification-by-faith doctrine of Q62 and Q63 is my knowledge of the Catechism, not something the pinned Q64 text shows (inference). The Cloister card already cites Q64 for good works; this card cites it with a bare cite and quotes Dort instead.
4. **Dort I.13 is quoted in part and the rest paraphrased.** The quote is "so far from encouraging remissness in the observance of the divine commands". The same sentence goes on to say that remissness and carnal security are "the usual effects of rash presumption or of idle and wanton trifling with the grace of election, in those who refuse to walk in the ways of the elect". The card paraphrases that, keeping "in the just judgment of God" and "usual". It reads as a rebuke to careless people. Say whether that suits a card a doubting reader may open.
5. **The card's own gloss on WCF 17.3.** "A believer who sins does not get away with it. The cost is real." The Confession lists displeasure, grief to the Spirit, loss of comforts, hardened hearts, wounded consciences, hurt to others and temporal judgments; the card names four of those and adds the two sentences above.
6. **Dort III/IV.7 is applied to labeling individuals.** The Canons write of God's judgments "displayed in others, to whom this grace is not given", in a passage about nations and peoples. The line-up asks for this application (the habit of labeling people), and the card's last sentence of the first paragraph, "the right response to grace is thanks, not a list of who is in and who is out", is the card's own reading.
7. **"The Confession says nothing about reading anyone else's standing."** This is a negative claim about WCF 3.8, true of the pinned text but not a quotation. The paragraph after the quote ("An effectual vocation is God's calling a person to faith") is plain wording.
8. **Matthew 7:21 and Romans 14:4.** The card says "People cannot read that from the outside. It is a good reason to leave the verdict to God." That is the card's reading of Jesus's words, which are also a warning to the self-assured. The last Go deeper paragraph ("None of this should make anyone anxious about their own faith") is there to soften it. Romans 14:4 is a reference the line-up did not plan; Matthew 7:1 was pinned briefly and dropped.
9. **The who-else-is-elect quip.** "No clipboard came with the doctrine. If you catch yourself sorting the pews into elect and not elect, put the pencil down." It aims at the habit of labeling, never at a player or a church by name, and "pews" may sound like a dig at congregations.
10. **"Nobody can be sure" is an error option on a card about others.** It answers "if we cannot tell about others, nobody can be sure about themselves" with WCF 3.8 (assurance runs from a person's own calling). Its note ("We cannot read other people, but we can know our own standing") scores 7.4.
11. **Two sources the line-up did not plan on pool.arrogant-calvinists.** Dort I.7 ("neither better nor more deserving than others", one common misery) and Dort V.12 (certainty of perseverance as "the real source of humility", no pride). Both speak to arrogance directly. Queen Wisdom (108) also cites WCF 3.8 for humility; this card quotes "humility, diligence, and abundant consolation" and Queen Wisdom quotes "handled with special prudence and care", so no words repeat.
12. **The self-critique in the arrogance answer.** "...though Calvinists have not always lived up to it." The quip is "A Calvinist who brags has misread the doctrine". Both aim at Calvinists, as the plan requires; the user decides whether the answer's last clause is too much of a concession.
13. **"Immune to pride" note.** "...which shows that it can be mishandled" is an inference from WCF 3.8's "handled with special prudence and care", not something the Confession says.
14. **pool.depressing is the most tender card of the five and is tone wry.** Its row weight is light, so no tone constraint was triggered and WARM_POOL is unchanged. The answer ends "If it weighs on you, talk it over with a parent or a pastor", and the quip's joke is aimed at Calvinists' solemn faces. The user may prefer to make it warm (the gate would then forbid an exclamation mark or a satire word in any of its strings; none uses one today).
15. **Dort I.6 attaches the comfort to election and reprobation together.** The card's Go deeper says "the teaching of election and reprobation" so as not to hide that, and uses "devout believers" for the Canons' "holy and pious souls". The error option "Just avoid it" quotes the same words.
16. **Romans 8:38 stops mid-sentence.** The BSB plain text ends the verse with a comma and the sentence runs into verse 39, so the verse block ends "nor any powers,". Verse 39 is a reference and the Go deeper paragraph names its words. This is the same situation as Ephesians 1:4 and Romans 2:15 on earlier cards.
17. **Option labels not yet approved:** Same thing, Stricter Calvinism, Free pass, Never sin again, Judging by looks, Nobody can be sure, Chosen for merit, Immune to pride, Just avoid it, Earned comfort. "Never sin again" and "Immune to pride" are caricatures of perfectionism and of a doctrine that cures pride by itself; neither is the name of a living church's position.
18. **No tone allowance and no readability exception** was added. The highest scores are 7.4 (the "Nobody can be sure" note), 7.2 (the hyper-Calvinism quip), 7.1 and under elsewhere; the syllable counter may undercount, as the sheets say.

## Self-Check: PASSED

- Commits present on main: 6b195dd, 4ff2530 and 277908c (all ancestors of HEAD); `git rev-list --count 9e34fe1..HEAD` was 3 before this file.
- Files present: `src/content/questions.js`, `src/content/pool.test.js`, `sources/extracts/bsb.json`, `sources/extracts/dort.json`.
- Acceptance criteria re-run: POOL has eighteen records and POOL_IDS equals their ids; the last five are the comfort rows 14 to 18 in line-up order with the line-up's question lines; each has compare null and a quiz of three options; `npm run sources:check` has no DIFF or MISSING; the content, game, card, flow and characterization suites pass; full `npm test` passes (1009 passed, 1 skipped).
- No em-dash or curly quote appears in any line this plan added (scripted scan from the first new card to the end of questions.js), and none of the banned phrases from the global word list in the card strings or this file.

Ready for 05-19 (comfort sub-batch b and the comfort sheet).
