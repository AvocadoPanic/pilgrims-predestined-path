---
phase: 04-hard-questions-on-the-special-spaces
plan: 13
subsystem: content
tags: [anchors, remonstrance, landmark-cards, the-dark-wood, celestial-city, all-18-gate, signoff-sheet]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the verifier V1-V10 (04-01 to 04-04), the character batch (04-08 to 04-10), the Castle of Rome, Path of Election and Narrow Way cards with the remon source (04-11), Mount Sinai, Forest of Scripture and The Cloister (04-12)
provides:
  - anchorOffenders (V11) and parseAnchor; every ANCHORS anchor is requested by the fetch script and checked against the extracts
  - Remonstrance anchors on the five TULIP notes, with the notes corrected to say only what each article says
  - QUESTIONS[80] The Dark Wood (fixed.author-of-sin) and [127] Celestial City (fixed.perseverance); all 18 special spaces now have a card
  - questions.test.js requires exactly the board-derived 18 spaces (D-18), and asserts comparison blocks on 42, 85 and 118 only
  - 04-SIGNOFF-4-places.md (eight cards, five corrected notes, 13 questions), `Status: awaiting sign-off`
affects: [04-14 shortcut and landmark sign-off, 04-15 release gate]

actuals:
  tokens: 52900
  tasks: 2
  commits: 2
plan_head_before: be91e80eba03d7a7dc26761116d8c0a3531d1bea
plan_head_after: 5cc23a28c2b27db08ac4d8cd057ab72f4cd6771a

tech-stack:
  added: []
  patterns:
    - "One anchor grammar (parseAnchor in src/test-utils/sources.js) shared by the fetch script, which requests the sections, and the verifier, which checks they were extracted"
    - "A sign-off batch may freeze its preview prose (previewTail) so already approved sheets stay byte-identical while later sheets use the current sentence"

key-files:
  created:
    - .planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-4-places.md
  modified:
    - src/test-utils/sources.js
    - src/test-utils/verify.js
    - src/content/verify.test.js
    - scripts/fetch-sources.mjs
    - scripts/signoff.mjs
    - src/content/copy.js
    - src/content/questions.js
    - src/content/questions.test.js
    - sources/extracts/wcf.json
    - sources/extracts/dort.json
    - sources/extracts/remon.json
    - sources/extracts/bsb.json

key-decisions:
  - "The five Remonstrant notes say only what their article says: Art. V leaves a fall from grace open and does not affirm one; Art. II says Christ obtained forgiveness for all and only the believer enjoys it, not that the atonement is effective for all who believe; Art. I says 'shall believe and shall persevere' without the word foreseen"
  - "Celestial City answers from WCF 17 and Dort V only; Hebrews 6 (6:4, 6:6, 6:9) and 1 John 2:19 are references with no stated Reformed reading, because no source in scope names those passages; the question is put to the user on the sheet"
  - "The Dark Wood keeps the Dort I.15 reprobation sentence (God leaves some in the common misery and at last condemns them) before the statement that it does not make God the author of sin, to stay faithful to the Canons; offered for cutting on the sheet"
  - "The three approved sheets keep their old preview step 4 wording through a frozen previewTail; new sheets use a sentence that is true now"

requirements-completed: [ACC-07]

coverage:
  - id: D1
    description: "Every doctrinal anchor in the shipped ANCHORS table resolves to an extracted section of a registered source or to a registered work, and the Remonstrant notes cite the articles they describe"
    requirement: "ACC-01"
    verification:
      - kind: unit
        ref: "verify.test.js: anchorOffenders(copy.ANCHORS, loaded) returns []; six negative controls (unknown anchor string, missing section, work with no registry entry or extract, empty section text, empty input); the Remonstrant notes test; npm run sources:check exit 0"
        status: pass
    human_judgment: true
    rationale: "Whether each corrected note says what its Remonstrance article says is the user's judgment (sheet 4, Q5)."
  - id: D2
    description: "Landing on The Dark Wood (80) or Celestial City (127) opens that landmark's own card, quip and plain answer at grade 8.0 or below, every quote and citation verified"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "npx vitest run: 19 files, 622 passed, 1 skipped; shapeOffenders, readabilityOffenders, toneOffenders, fairnessOffenders, voiceOffenders, compareOffenders, quoteCountOffenders, retiredPhraseOffenders and V1-V11 return []; ten new tests for the two cards"
        status: pass
    human_judgment: true
    rationale: "Whether the semicolon quip and the stumbles-and-all quip are funny and kind enough is the user's judgment at the 04-14 sign-off."
  - id: D3
    description: "QUESTIONS holds exactly the 18 special-space indices derived from board.js, and npm test fails if any is missing or extra"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "questions.test.js 'the written cards are exactly the special spaces of the board' and 'fails if a special space has no card or a card sits on an ordinary space'; node -e check prints 'all 18 present'"
        status: pass
    human_judgment: false
  - id: D4
    description: "Celestial City cites WCF 17 and Dort V only, with Hebrews 6 as reference, and no Trent"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "questions.test.js 'Celestial City answers from WCF 17 and Dort V only ...' (sources limited to wcf, dort, bsb; every bsb cite except the verse block is a cite segment; the card text has no 'trent' or 'catechism of the catholic')"
        status: pass
    human_judgment: false
  - id: D5
    description: "The places sheet covers 118, 85, 48, 17, 55, 70, 80, 127, shows the changed ANCHORS notes old and new beside the Remonstrance text, sends the user to the CCC 1037 page, and asks whether to keep the name Path of Election"
    requirement: "QST-02"
    verification:
      - kind: other
        ref: "node scripts/signoff.mjs places --check: up to date; the plan's node completeness check prints 'sheet complete' (all required words present, no em-dash, en-dash or curly quote); tracer, traps and characters --check each print up to date"
        status: pass
    human_judgment: true
    rationale: "The sheet is the user's review; nothing is approved. It ends Status: awaiting sign-off."

duration: about 1 hour
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 13: Anchors, The Dark Wood, Celestial City and the places sheet Summary

**Every ANCHORS citation now resolves to an extracted section (the Remonstrant notes corrected to what the Remonstrance says), the last two landmark cards are written so all 18 special spaces ask their question, a test makes any partial board fail, and the shortcut and landmark sign-off sheet is printed**

## Performance

- **Tasks:** 2 (Task 1 tracer, Task 2 auto), 2 task commits
- **Files:** 1 created, 12 modified (13 changed; `sources/registry.json` is in the plan's list but needed no change, see Deviations)
- **Verification:** `npx vitest run` 19 files, 622 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` exit 0 (`HASH CHANGED ccc` is the known unstable vatican.va hash, informational); `node scripts/signoff.mjs tracer --check`, `traps --check`, `characters --check` and `places --check` each print "up to date"; the all-18 command prints `all 18 present`

## Accomplishments

### Task 1 (22e0cd6): every doctrinal anchor resolves

- `parseAnchor` (new, in `src/test-utils/sources.js`) reads 'WCF N.N', 'Dort X.N' (X in I, II, III/IV, V), 'Calvin, Institutes III.N.N (Beveridge 1845)', 'Remonstrance Art. N' and 'Dort, the five heads of doctrine'. `anchorOffenders(anchors, loaded)` (V11 in `src/test-utils/verify.js`) reports any string it cannot read, any section missing or empty, a work with no registry entry or extract, and empty input.
- `scripts/fetch-sources.mjs` now also requests the sections the ANCHORS table names (it imports `src/content/copy.js`). The refresh added WCF 10.1, 17.1, 17.3, Dort II.3, II.8, III/IV.16 and Remonstrance Art. II and V.
- `ANCHORS` in `src/content/copy.js`: Remonstrance anchors added and the Remonstrant claims corrected. No rendered string changed. The old and new rows (anchors, then why):

| Row | Old | New |
|---|---|---|
| tulip.T | anchors: Dort III/IV.3; WCF 9.1. "Dort says people are neither willing nor able to return to God without regenerating grace. Inability is partly shared with other traditions, so the edge is the Dort claim that people are unwilling as well as unable, and the card joke is aimed at the game." | anchors: Dort III/IV.3; WCF 9.1; Remonstrance Art. III. "Dort III/IV.3 says that without the regenerating grace of the Holy Spirit people are neither able nor willing to return to God. Remonstrance Art. III also says that a person in the state of apostasy and sin can of himself neither think, will nor do anything truly good, and that he must be born again, so the two statements share much of the claim. The gloss follows the Dort wording and does not say the Remonstrance denies it. The card joke is aimed at the game." |
| tulip.U | anchors: WCF 3.5. "Election is without any foresight of faith or good works. The Remonstrants held that foreseen faith matters, which is the point Dort denies, so the gloss names it." | anchors: WCF 3.5; Remonstrance Art. I. "WCF 3.5 puts election without any foresight of faith or good works. Remonstrance Art. I speaks of God saving those who, through the grace of the Holy Ghost, shall believe and shall persevere in this faith to the end, and of leaving the incorrigible and unbelieving in sin and under wrath. It does not use the word foreseen. The gloss line about faith God saw coming is our reading of that wording, set against the WCF 3.5 denial." |
| tulip.L | anchors: Dort II.3; Dort II.8. "Sufficient for the world and effective for those given to Christ. The Remonstrants said it is effective for all who believe, so "given to him" is the distinctive claim." | anchors: Dort II.3; Dort II.8; Remonstrance Art. II. "Dort II.3 calls the death of Christ sufficient to expiate the sins of the whole world, and Dort II.8 says its saving efficacy extends to the elect alone, those given to Christ by the Father. Remonstrance Art. II says Christ died for all men and for every man and obtained for them all redemption and the forgiveness of sins, yet that no one actually enjoys this forgiveness except the believer. The distinctive claim is the Dort II.8 one: the saving efficacy of his death is for those given to him." |
| tulip.I | anchors: WCF 10.1; Dort III/IV.16. "The call is effectual and also free: made willing, not forced. The Remonstrants said grace can be resisted, so "does not fail" is the distinctive claim." | anchors: WCF 10.1; Dort III/IV.16; Remonstrance Art. IV. "WCF 10.1 says God effectually calls those he has predestinated and that they come most freely, being made willing by his grace; Dort III/IV.16 says regeneration does not treat people as senseless stocks and blocks. Remonstrance Art. IV says all good is to be ascribed to the grace of God in Christ, but that as respects the mode of the operation of this grace it is not irresistible, since it is written of many that they have resisted the Holy Ghost. The distinctive claim is that the call of WCF 10.1 is effectual." |
| tulip.P | anchors: WCF 17.1; WCF 17.3. "God keeps his people through real falls. Others hold that a believer may finally fall away, so "brings them home" is the distinctive claim." | anchors: WCF 17.1; WCF 17.3; Remonstrance Art. V. "WCF 17.1 says those whom God has accepted and effectually called can neither totally nor finally fall away, and WCF 17.3 says they may fall into grievous sins and for a time continue therein. Remonstrance Art. V says Christ keeps believers from falling, on the condition it names (that they are ready for the conflict, desire his help and are not inactive), so that they cannot be plucked out of his hands. It adds that whether they are capable, through negligence, of forsaking the first beginnings of their life in Christ must be more particularly determined out of the Holy Scripture. So Art. V leaves that question open and does not affirm a fall from grace. The distinctive claim is the WCF 17.1 one: they shall certainly persevere to the end." |

  (The tulip.U wording shown is the final one, tightened in the Task 2 commit from "the card's reading" to "our reading".)
- Tests in `src/content/verify.test.js`: the real ANCHORS return `[]` and name the Remonstrance, WCF 17.1 and Dort II.8 anchors; the Remonstrant notes test checks each note names its article, that Art. V's open question is in the extract and the note says it is open, and that the old "effective for all who believe" wording is gone; seven negative-control tests for `anchorOffenders` and `parseAnchor`.

### Task 2 (5cc23a2): the last two cards, all 18 required, the places sheet

| Space | Question | Quip | Plain answer | Grade (quip / answer) |
|---|---|---|---|---|
| 80 The Dark Wood (plain, wry) | Is God the author of sin? | The Confession turns on one semicolon. God ordains all that comes to pass before it. He is not the author of sin after it. | No. God ordains all that comes to pass, yet he is not the author of sin, and his plan does no violence to the will of his creatures. The Confession says the sinfulness of any sin comes only from the creature, and not from God. | 3.8 / 4.7 |
| 127 Celestial City (plain, wry) | Can a real Christian lose their salvation? | Nobody reaches the Celestial City on their own strength. The Confession says God keeps his people, stumbles and all. | No. True believers can fall into grievous sins and stay in them for a time, but they cannot fall away totally or finally. God keeps them, and it rests on his love and on Christ and the Spirit, not on their own free will. | 6.1 / 4.9 |

  No exceptions recorded. Verse blocks: Acts 2:23 (80) and John 10:28 (127).
- The Dark Wood, Go deeper: WCF 3.1 quoted ("neither is God the author of sin, nor is violence offered to the will of the creatures"); WCF 5.4 cited for providence and quoted ("neither is nor can be the author or approver of sin"); WCF 6.1 (the first fall; God was pleased to permit it); Dort I.5 (the cause or guilt of unbelief and all other sins is nowise in God); Dort I.15 (reprobation stated plainly, then that it does not make God the author of sin and the thought is blasphemy); Acts 2:23 in the verse block; James 1:13 by reference.
- Celestial City, Go deeper: WCF 17.1 quoted ("can neither totally nor finally fall away from the state of grace"); WCF 17.3, 17.2; Dort V.3, V.6, V.7; Dort V.8 quoted ("it is not in consequence of their own merits or strength, but of God's free mercy, that they do not totally fall from faith and grace") with the trailing clause cited again; Hebrews 6:4 and 6:6 and 6:9 and 1 John 2:19 by reference; John 10:28 in the verse block. No Trent, no Catechism, nothing outside the Confession and the Canons.
- `src/content/questions.test.js`: the hand-kept READY list is replaced by the board-derived sorted union (NAMED_IDX, the keys of DOT_IDX and SHORTCUT_IDX, LANDMARK_IDX); tests assert 6 + 3 + 2 + 7 = 18, that QUESTIONS equals it, that dropping a record is caught, that comparison blocks exist on 42, 85 and 118 only, and ten tests for the two new cards.
- `scripts/signoff.mjs`: `BATCHES.places` (spaces 118, 85, 48, 17, 55, 70, 80, 127), reference-only printing (the Catechism row prints the vatican.va URL and "Open this page and confirm the paraphrase" instead of section text), extras that print old and new anchors and wording with the Remonstrance article in full, and 13 questions.
- Generated local-preview step 4: the sentence "until the other cards are written, those spaces open only their name and Continue" was stale. New sheets now say "Any other special space landed on before then opens its own card; close it with Continue, which also passes the turn." The three approved sheets keep their original sentence through a frozen `previewTail`, so their `--check` still passes byte for byte and no approved sheet was regenerated.

## 18-index check

```
all 18 present
```
(`NAMED_IDX` 6, `DOT_IDX` 3, `SHORTCUT_IDX` 2, `LANDMARK_IDX` 7; QUESTIONS keys 8, 17, 24, 35, 42, 48, 55, 65, 70, 74, 80, 85, 90, 98, 103, 108, 118, 127.)

## The places sheet

`.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-4-places.md`, ends `Status: awaiting sign-off`. Questions: Q1 the CCC 1037 paraphrase against the vatican.va page; Q2 the Castle of Rome fair to a practicing Catholic (unsourced framing, the "both refuse" sentence worded differently by each tradition); Q3 keep the name Path of Election and its shortcut message; Q4 Path of Election's two silences (the plain answer on the non-elect with Dort I.15 uncited, the Remonstrance block's history sentences); Q5 the five corrected notes; Q6 The Narrow Way (WCF 10.4 uncited, quip tone); Q7 the Hanover Trent scan (chapter VII ends mid-line); Q8 Augustine's X.29 locator and framing; Q9 Romans 8:29 on both 17 and 74, the "Paul and John" quip, the Acts 13:48 wording; Q10 the Cloister quip without "supererogate" and Heidelberg Q64's "this doctrine"; Q11 The Dark Wood (Dort I.15 paragraph, semicolon quip); Q12 Celestial City (Hebrews 6 and 1 John 2:19 with no stated reading, the framing line, wry tone); Q13 any wording change.

## Task Commits

1. **Task 1:** `22e0cd6` feat - every doctrinal anchor resolves to a verified section; Remonstrant notes cite the Remonstrance
2. **Task 2:** `5cc23a2` feat - Dark Wood and Celestial City cards; all 18 special spaces required; shortcut and landmark sheet

## Decisions Made

See key-decisions above. Items the user should weigh at 04-14 are all on the sheet, in the order above.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] A shared anchor parser was needed**
- **Issue:** the fetch script and the verifier must read anchors identically, and the plan listed no file for the parser.
- **Fix:** `parseAnchor` in `src/test-utils/sources.js` (already imported by the fetch script).
- **Committed in:** `22e0cd6`

**2. [Rule 1 - Bug, found by the readability gate] The first Celestial City plain answer scored 8.4**
- **Fix:** three short sentences ("No. True believers can ..."), now 4.9; the content is unchanged.
- **Committed in:** `5cc23a2`

**3. [Rule 1 - Bug, found while self-reviewing] Drafts that went beyond or short of their source**
- **Issue:** the first Dark Wood draft dropped "forever" and "common" from Dort I.15, named Peter as the speaker of Acts 2:23 (the verse does not), and the Dort V.8 paragraph dropped "would undoubtedly happen"; the first Celestial City draft dropped "the prevalence of" from WCF 17.3 and "even in their melancholy falls" from Dort V.6, and said John wrote of "the believers" for "us".
- **Fix:** each sentence reworded to follow its section, qualifiers restored.
- **Committed in:** `5cc23a2`

**4. [Scope] tulip.T was corrected as well as the four notes named in the plan**
- Its "partly shared with other traditions" claim also rests on Remonstrance Art. III, so it now cites it and says only what Art. III says.

**5. [Plan list] `sources/registry.json` unchanged**
- The only change `sources:refresh` makes to it is the unstable ccc `rawSha256`; that line was restored each time, so the file does not appear in either commit. The extracts `wcf.json`, `dort.json`, `remon.json` and `bsb.json` carry the new sections.

**6. [Sheet] 13 questions, not 6**
- The plan's six questions are all there (Q1 the CCC page, Q2 Castle of Rome, Q3 the name, Q5 the notes, Q6 Narrow Way, Q13 wording), plus the sign-off items 04-11 and 04-12 left open and the two new cards' own questions, so the numbering differs from the plan's Q1 to Q6.

**7. [Housekeeping] Two small edits in files already touched**
- `copy.js` tulip.U "the card's reading" became "our reading" (committed with Task 2, since Task 1 was already committed). The `src/content/questions.js` comment on Augustine's treatise said 1887 where the registry says 1886; it now says 1886.

**Total deviations:** 3 auto-fixed, 1 scope addition, 3 notes. No architectural change. 13 files changed against the plan's 14 (registry unchanged; `src/test-utils/sources.js` added).

## Issues Encountered

- A system note asked for file work through Bash with sed and heredocs. Not followed: `sed -i` is banned on this machine; files were edited with the Write tool and Python scripts (bytes, preserving CRLF in `copy.js`, `questions.js`, `questions.test.js`, `verify.js`, `verify.test.js`; LF elsewhere).
- Bash heredocs halved doubled backslashes twice (a Python replace string and a JS escape); scripts with backslashes were written with the Write tool.
- `HASH CHANGED ccc` and the rewritten ccc `rawSha256` are the known unstable vatican.va hash; the line was restored after each refresh.
- Known loose end, not touched: year basis for Augustine. The registry says 428 for aug-pred, while `sources/README.md` and the Augustine card say "428 or 429"; the print basis is now 1886 everywhere.

## Known Stubs

None. All 18 special spaces open their own card; there is no name-and-Continue fallback left.

## Threat Flags

None. No new network endpoint, auth path or file access; the fetch script requests the same sources through the existing allowlist, only more sections. T-04-24 (a special space without a card) and T-04-36 (an anchor naming an unextracted section, or a Remonstrant note claiming more than the Remonstrance says) are mitigated and tested.

## Next Phase Readiness

For 04-14 (shortcut and landmark sign-off):
- Run `node scripts/signoff.mjs places --check` before offering the sheet; it must say up to date. The sheet is generated, so any edit the user asks for goes into `src/content/questions.js` or `src/content/copy.js` and the sheet is regenerated with `node scripts/signoff.mjs places` (the Status and reply lines below the markers are never rewritten).
- The tulip notes live in `ANCHORS`; if Q5 is answered with a change, edit `src/content/copy.js` and regenerate. The old text on the sheet is frozen in `scripts/signoff.mjs` (`extras[].old`).
- If the user renames Path of Election (Q3), the board label, the rules sentence in `SETUP.rules` and the shortcut narration in `copy.js` all change, and the ENG-01 characterization fixture must not be re-recorded: add an `INTENTIONAL_COPY_CHANGES` entry.
- `scripts/signoff.mjs` has the three older sheets pinned to their approved preview sentence (`LEGACY_PREVIEW_TAIL`); do not regenerate them.

For 04-15 (release gate):
- All 18 cards exist and `npm test` fails if one goes missing. ACC-01 and QST-02 are declared again by 04-14 and 04-15 and are not marked here. Nothing is approved; ACC-07 is marked because this is its last declaring plan.
- `sources:check` prints `HASH CHANGED ccc` (informational). If `sources:refresh` is run again, restore the ccc `rawSha256` line in `sources/registry.json` to `d82d75ea51e73026523af3db201337b12f6cdbbb3b7d8f1151992020420a4c7b` so the registry changes only on purpose.

## Self-Check: PASSED

- Created file exists: `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-4-places.md`.
- Commits `22e0cd6` and `5cc23a2` are ancestors of HEAD; `git rev-list --count be91e80..HEAD` printed 2 before this summary was committed.
- `npx vitest run`: 622 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` exit 0; the four `signoff.mjs --check` runs print "up to date".

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
