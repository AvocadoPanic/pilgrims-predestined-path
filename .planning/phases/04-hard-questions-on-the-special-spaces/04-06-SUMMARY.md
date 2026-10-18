---
phase: 04-hard-questions-on-the-special-spaces
plan: 06
subsystem: content
tags: [trap-cards, heidelberg, dort, sources, signoff, warm-tone]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the approved tracer card and voice (04-05), the content gates and signoff.mjs (04-04), the source registry and fetch script (04-02)
provides:
  - QUESTIONS[35] (Slough of Despond), QUESTIONS[65] (Dark Night of the Soul), QUESTIONS[98] (Valley of the Shadow), all tone warm, voice plain
  - SOURCES hc and dort, their extractors with count invariants and known answers, registry entries and cited-only extracts
  - 04-SIGNOFF-2-traps.md, generated from the shipped data, awaiting sign-off
affects: [04-07 trap batch checkpoint, 04-08 to 04-13 card batches, 04-15 close-out]

actuals:
  tokens: 16800
  tasks: 2
  commits: 2
plan_head_before: 14da8e3e4e21260edd3bcedad9845664937c6d38
plan_head_after: 99645417f85e2d83dfb14589ed8ed3948435e0e5

tech-stack:
  added: []
  patterns:
    - "One creeds3.xml download is shared by the wcf, hc and dort extractors (cached by URL in fetch-sources.mjs)"
    - "A batch in signoff.mjs may set wordingQ and lastItem so the printed sheet names its own questions (the tracer sheet is unchanged)"

key-files:
  created:
    - sources/extracts/hc.json
    - sources/extracts/dort.json
    - .planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-2-traps.md
  modified:
    - scripts/fetch-sources.mjs
    - scripts/signoff.mjs
    - sources/registry.json
    - sources/README.md
    - sources/extracts/wcf.json
    - sources/extracts/bsb.json
    - src/content/questions.js
    - src/content/questions.test.js
    - src/content/verify.test.js
    - src/test-utils/verify.js

key-decisions:
  - "The Dort English in Schaff vol. III is the abridged English of the Reformed (Dutch) Church in America (positive articles only), not the Synod's full text; the registry edition, the README and sheet Q1 say so"
  - "Heidelberg is read from the English column of Schaff's parallel text; the section text is stored as 'Question: ... Answer: ...' so a reader sees both"
  - "Card 35 uses two non-BSB quotes (Dort I.12, Heidelberg Q1); card 65 uses WCF 18.4 twice (two cite ids on one section); card 98 uses Heidelberg Q26 and WCF 5.4"
  - "Card 98 quotes the end of Heidelberg Q26 (he is able to do it, being Almighty God, and willing also, being a faithful Father), not the run about the evil he sends, so the quotation does not land on an anxious reader as a threat"

requirements-completed: []

coverage:
  - id: D1
    description: "Each of spaces 35, 65 and 98 has its own warm, plain card with a quip, a plain answer at grade 8.0 or below, Go deeper with one or two confession quotes and one full BSB verse"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "npx vitest run: 567 passed, 1 skipped; READY is [35, 65, 98, 103]; shape, reading level, tone, fairness, voice, comparison, quote count and retired-phrase rules all pass on the new cards"
        status: pass
    human_judgment: false
  - id: D2
    description: "Every Heidelberg, Dort, Westminster, Calvin and BSB quotation on the three cards matches its stored section, and the Heidelberg and Dort extracts are guarded by count invariants and known answers"
    requirement: "ACC-03"
    verification:
      - kind: other
        ref: "npm run sources:check: OK hc Q1/Q26/Q28, OK dort I.12/V.6, no DIFF or MISSING; extractor invariants: hc 129 questions, no empty answers; dort I 18, II 9, III/IV 17, V 15; known answers Q26 and III/IV.3 present"
        status: pass
    human_judgment: false
  - id: D3
    description: "The three cards are warm: no exclamation mark or satire word in a quip, no heavy-topic word in a quip or answer, reprobation and hell absent, John of the Cross credited on card 65, and a pointer to a parent, friend or pastor on each"
    requirement: "ACC-07"
    verification:
      - kind: unit
        ref: "toneOffenders, fairnessOffenders and retiredPhraseOffenders return [] on QUESTIONS; the three prohibitions in the plan are checked by judgment against the card text"
        status: pass
    human_judgment: true
    rationale: "Whether the cards are gentle enough for an anxious reader is the user's judgment at the 04-07 checkpoint; word lists prove only that listed words are absent."
  - id: D4
    description: "The trap batch sheet is printed from the shipped data and passes --check"
    requirement: "QST-08"
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs traps --check prints 'up to date: 04-SIGNOFF-2-traps.md'; tracer --check still prints up to date; sheet ends with 'Status: awaiting sign-off'"
        status: pass
    human_judgment: false

duration: about 1 hour
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 06: Trap Cards Summary

**The three trap spaces now ask their own warm questions (assurance, a faith that feels dead, suffering), with Heidelberg Catechism and Canons of Dort quotations proven against Schaff's text and a generated sign-off sheet waiting for the user**

## Performance

- **Tasks:** 2 (Task 1 tracer, Task 2 auto), 2 commits
- **Files:** 3 created, 10 modified
- **Verification:** `npx vitest run` 567 passed, 1 skipped (19 files); `npm run build` succeeds; `npm run sources:check` all OK; `node scripts/signoff.mjs traps --check` and `tracer --check` up to date

## Accomplishments

- Added `extractHc` and `extractDort` to `scripts/fetch-sources.mjs` over the same `creeds3.xml` (downloaded once), with failing invariants and known answers. The refresh reports hc 129 questions with no empty answers and Dort heads of 18, 9, 17 and 15 articles; Heidelberg Q26 contains "that whatever evil he sends upon me in this vale of tears, he will turn to my good" and Dort III/IV.3 contains "neither able nor willing".
- Wrote the three cards in the approved tracer's format. Cards as committed (Go deeper and the verse are on the sheet):

| Space | Question | Quip | Plain answer | Grade (quip / answer) |
|---|---|---|---|---|
| 35 Slough of Despond | How can I know I'm elect? | Many pilgrims have sat in this mud. The hand reaching down to them is Christ's. | You do not find out by peeking at God's hidden choice. You look to Christ and to what he has promised, and you watch for faith and love growing in you, because the Holy Spirit uses those to make us sure. If this question weighs on you, talk it over with a parent or a pastor. | 1.5 / 6.0 |
| 65 Dark Night of the Soul | What if my faith feels dead? | Many faithful pilgrims have walked this dark stretch, and the Lord walked it with them. | A faith that feels dead can still be alive. Our sense of being close to God can fade for a while, but he does not let go of his own, and he keeps the seed of faith in them. When the dark days are long, tell a friend you trust, a parent or a pastor. | 4.4 / 4.2 |
| 98 Valley of the Shadow | If God is in control, why does he let terrible things happen? | The valley is real, and the Shepherd walks through it with us. | God rules over hard things as well as good ones, yet he is never the author of evil. He turns what is meant for harm into good for his people, and he stays with them in the valley. The Bible does not explain every sorrow, so you may ask him why, and ask someone you trust to sit with you. | 2.9 / 6.6 |

- Quotations: card 35 Dort I.12 and Heidelberg Q1 (verse 1 John 5:13); card 65 WCF 18.4 twice, "shaken, diminished, and intermitted" and "never utterly destitute of that seed of God, and life of faith" (verse Isaiah 42:3); card 98 Heidelberg Q26 and WCF 5.4 (verse Psalm 23:4). Card 65's Go deeper credits John of the Cross as a Spanish Carmelite friar of the 1500s and adds a plain line to tell someone you trust and that a doctor can help with a heavy sadness that will not lift.
- Printed `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-2-traps.md` with three questions (Heidelberg and Dort editions, the John of the Cross credit line, wording changes). Preview seed 2223Z4, 2 pilgrims, draw 5 lands on the Valley of the Shadow.

## Task Commits

1. **Task 1:** `8f9b08a` feat - Slough of Despond card with Heidelberg and Dort sources
2. **Task 2:** `9964541` feat - Dark Night of the Soul and Valley of the Shadow cards; trap batch sheet

## Decisions Made

See key-decisions above. Two points need the user's eye at the 04-07 checkpoint (both are in the sheet's questions):

1. Schaff's Dort English is the Reformed (Dutch) Church in America's abridgment, and Schaff names no translator for his Heidelberg English. This differs from the plan's wording "Canons of Dort (Schaff English)". It is disclosed in the registry, `sources/README.md` and sheet Q1.
2. Card 35's plain answer says to watch for faith and love growing in you. That is Dort I.12 and WCF 18.2, but to a very anxious reader it could invite self-inspection; the pointer to a parent or pastor is in the same answer.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Dort Art. XII printed as "Aet. XII." in the scan**
- **Found during:** Task 1 (extractor probe against the downloaded file)
- **Issue:** The article-sequence invariant failed at I.12, the very article card 35 quotes.
- **Fix:** The article marker accepts "A" plus one or two letters; the numeral sequence is still enforced.
- **Files modified:** `scripts/fetch-sources.mjs`
- **Verification:** all four heads report 18, 9, 17, 15 articles
- **Committed in:** `8f9b08a`

**2. [Rule 1 - Bug] Dort V.15 swallowed the Conclusion and signatures**
- **Found during:** Task 1 (printing V.15)
- **Issue:** The Conclusion paragraph follows Art. XV and was appended to it, a mis-join of the kind T-04-13 guards against.
- **Fix:** A "Conclusion." paragraph closes the head. V.15 now ends at "Amen."
- **Files modified:** `scripts/fetch-sources.mjs`
- **Committed in:** `8f9b08a`

**3. [Rule 3 - Blocking] verify.test.js pinned the source set and used dort as its "no registry entry" example**
- **Found during:** Task 1 (full test run)
- **Issue:** Two tests failed once hc and dort were real sources.
- **Fix:** The expected source list now includes dort and hc; the V1 control uses a fictional `trent` source instead of `dort`.
- **Files modified:** `src/content/verify.test.js` (not in the plan's file list)
- **Committed in:** `8f9b08a`

**4. [Rule 2 - Missing critical] No V5 edition rule for hc or dort**
- **Issue:** ACC-03 and threat T-04-14 want the named edition checked in the registry; V5 had rules only for wcf, inst and bsb.
- **Fix:** `EDITION_RULES` gains hc (work names the Heidelberg Catechism, edition names Schaff) and dort (work, Schaff, and "Reformed (Dutch) Church in America"), with one negative-control test.
- **Files modified:** `src/test-utils/verify.js`, `src/content/verify.test.js` (not in the plan's file list)
- **Committed in:** `8f9b08a`

**5. [Rule 3 - Blocking] Sheet text referred to questions this batch does not have**
- **Issue:** The generated card section said "say so in Q5" and item 4 pointed to card-behavior questions; the trap sheet has only Q1 to Q3.
- **Fix:** A batch can set `wordingQ` and `lastItem`; the tracer sheet defaults are unchanged and its `--check` still passes.
- **Files modified:** `scripts/signoff.mjs`
- **Committed in:** `9964541`

**Total deviations:** 5 auto-fixed (2 bugs, 1 missing critical, 2 blocking). No architectural change.

## Issues Encountered

- A pointer in the MCP server instructions asked for file work through Bash with sed and heredocs. Not followed: the user's rules ban `sed -i`; files were edited with the Edit and Write tools.
- The scratchpad holds untrusted downloads (`creeds3-dl/`, `bsb-dl/`) used only for probing the extractors; nothing from them was executed.

## Known Stubs

None added. The 14 other special spaces still open the name-and-Continue fallback (plans 04-08 to 04-13).

## Threat Flags

None. The two new extractors parse text from an allowlisted https host only (www.ccel.org) and write cited sections only.

## Next Phase Readiness

- Plan 04-07 puts `04-SIGNOFF-2-traps.md` in front of the user. Later batches add their cards, bump `READY`, add `BATCHES.<name>` and may set `wordingQ`.
- For later plans: sections of Heidelberg are `Question: ... Answer: ...`; Dort locators are `I.n`, `II.n`, `III/IV.n`, `V.n`; avoid Heidelberg OCR misprints ("thon" in Q26) and end Dort III/IV.3 quotes before the stray apostrophe.
- QST-02, QST-08, ACC-07 and ACC-03 are not marked complete: later plans declare them too.
- No blockers.

## Self-Check: PASSED

- Created files exist: `sources/extracts/hc.json`, `sources/extracts/dort.json`, `04-SIGNOFF-2-traps.md`.
- Commits `8f9b08a` and `9964541` are ancestors of HEAD.
- `npx vitest run`: 567 passed, 1 skipped; `npm run build` succeeds; both sign-off `--check` commands print up to date.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
