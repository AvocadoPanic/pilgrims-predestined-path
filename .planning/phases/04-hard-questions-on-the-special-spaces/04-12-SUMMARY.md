---
phase: 04-hard-questions-on-the-special-spaces
plan: 12
subsystem: content
tags: [landmark-cards, mount-sinai, forest-of-scripture, the-cloister, augustine, confessions, npnf]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the verifier, overlay and fairness gates (04-01 to 04-04), the aug-pred NPNF extractor pattern (04-09), the Castle of Rome, Path of Election and Narrow Way cards (04-11)
provides:
  - QUESTIONS[55] Mount Sinai (fixed.law), [17] Forest of Scripture (fixed.scripture), [70] The Cloister (fixed.works)
  - aug-conf pinned source (Augustine, Confessions, NPNF series 1 vol. 1, CCEL), extractor, registry entry and extract; Augustine's "Give what Thou commandest, and command what Thou wilt." from Book X chapter XXIX
affects: [04-13 last two landmarks and all-18 gates, 04-14 shortcut and landmark sign-off, 04-15 release gate]

actuals:
  tokens: 13960
  tasks: 2
  commits: 2
plan_head_before: a9bb2d73e9039df67d5ec678b41fdacb95fbfc53
plan_head_after: 396125a8d30634fed266b3bc3385272c657ddb60

tech-stack:
  added: []
  patterns:
    - "A multi-book plain-text source split by printed Book and Chapter headings, with book-order and chapter-continuity checks and a pinned chapter count per book (aug-conf)"
    - "A quip that must stay under the reading limit names its long word in Go deeper instead (The Cloister)"

key-files:
  created:
    - sources/extracts/aug-conf.json
  modified:
    - scripts/fetch-sources.mjs
    - sources/registry.json
    - sources/README.md
    - sources/extracts/bsb.json
    - sources/extracts/dort.json
    - sources/extracts/hc.json
    - sources/extracts/wcf.json
    - src/content/questions.js
    - src/content/questions.test.js
    - src/content/verify.test.js
    - src/test-utils/verify.js

key-decisions:
  - "The Confessions locator is the book and chapter as the NPNF text numbers them (Book X chapter XXIX is X.29, and the card reads 'Augustine, Confessions X.29 (NPNF)'); NPNF divides book I into 18 chapters and book XII into 32, so the extractor pins those counts instead of the 20 and 33 of other editions"
  - "The Forest of Scripture verse block is Romans 8:29, the same verse card 74 (Augustine) uses, because the BSB section for Ephesians 1:4 ends with the next verse's opening words ('In love') and would not read as a whole verse; Ephesians 1:4 is cited by reference only"
  - "The Cloister's quip does not name 'supererogate': with the word the quip scores 11.3, over the 8.0 limit. It says Calvinists love a long word and the Confession has one for extra credit; the word itself appears in Go deeper beside the WCF 16.4 quotation"
  - "The Cloister cites only the Westminster Confession, the Heidelberg Catechism and the BSB, and describes no Catholic teaching; the joke is on Calvinist vocabulary"

requirements-completed: [ACC-03]

coverage:
  - id: D1
    description: "Landing on Mount Sinai, Forest of Scripture or The Cloister opens that landmark's own card with a quip and plain answer at grade 8.0 or below and every quote and citation verified"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "npx vitest run: 19 files, 603 passed, 1 skipped. READY is [8, 17, 24, 35, 42, 48, 55, 65, 70, 74, 85, 90, 98, 103, 108, 118]; shapeOffenders, readabilityOffenders, toneOffenders, fairnessOffenders, voiceOffenders, compareOffenders, quoteCountOffenders, retiredPhraseOffenders and the V1-V10 verifier checks return []"
        status: pass
    human_judgment: true
    rationale: "Whether the quips are funny and the plain answers read right is the user's judgment at the 04-14 sign-off."
  - id: D2
    description: "Augustine's Confessions is quoted from the 1886 NPNF text on CCEL only, never the edited New Advent wording"
    requirement: "ACC-03"
    verification:
      - kind: other
        ref: "npm run sources:check: OK aug-conf X.29, exit 0, no DIFF/MISSING/FAIL; extractor invariants (13 books in order, 276 chapters in order, per-book counts, known answer in X.29); verify.test.js Confessions test with a New Advent-wording negative control; questions.test.js checks the exact quote and label"
        status: pass
    human_judgment: false
  - id: D3
    description: "Forest of Scripture shows exactly one Bible verse in full and gives its other verses as references only, with no Acts 13:48 translation note"
    requirement: "QST-02"
    verification:
      - kind: unit
        ref: "questions.test.js 'Forest of Scripture asks ... quotes one verse in full' (the only BSB cite with a quote among the card's cites is the verse block; references are Ephesians 1:4, John 6:37, John 6:44, Acts 13:48) and 'rests on Westminster 1.6 and 1.7 and Dort I.6 and I.10, and leaves the Acts 13:48 translation note to Phase 7'"
        status: pass
    human_judgment: false
  - id: D4
    description: "The Cloister cites no tradition source, makes no Catholic doctrinal claim, and aims its joke at Calvinists"
    requirement: "ACC-08"
    verification:
      - kind: unit
        ref: "questions.test.js 'The Cloister cites no tradition source and says nothing about Catholic teaching' (no trent, ccc, fc, sc or remon cite; fairnessOffenders({70}) is []; shown text free of Catholic, Rome, Trent, monk, priest, pope); compareOffenders over all cards returns []"
        status: pass
    human_judgment: true
    rationale: "Whether the Calvinist-vocabulary joke is fair and funny is the user's judgment at the 04-14 sign-off (threat T-04-35)."

duration: about 30 minutes
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 12: Mount Sinai, Forest of Scripture and The Cloister Summary

**Three landmark cards (the law and Augustine's Confessions in the NPNF wording, the Bible and proof texts, and good works under free grace) with a new aug-conf source, all quotes verified and the Cloister's joke aimed at Calvinists**

## Performance

- **Tasks:** 2 (Task 1 tracer, Task 2 auto), 2 task commits
- **Files:** 1 created, 11 modified (12 changed; the plan listed 10, see Deviations)
- **Verification:** `npx vitest run` 19 files, 603 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` exit 0 with `OK aug-conf X.29` and no DIFF, MISSING or FAIL (`HASH CHANGED ccc` is the known unstable vatican.va hash, informational); `node scripts/signoff.mjs tracer --check`, `traps --check` and `characters --check` each print "up to date"

## Accomplishments

- Added `extractAugConf` to `scripts/fetch-sources.mjs`. It reads the CCEL plain text of NPNF series 1 vol. 1 between the title lines "The Confessions of St. Augustin" and "Letters of St. Augustin", reads the 13 "Book X." headings and the "Chapter XXIX.--Title" lines (a wrapped title is skipped to the first blank line), cuts each chapter at the underline that precedes its footnote definitions, strips markers such as [877], and fails if the books do not run I to XIII, the chapters do not run 1, 2, 3 within each book, or a book's chapter count differs from the pinned NPNF counts [18, 10, 12, 16, 14, 16, 21, 12, 13, 43, 31, 32, 38]. The known answer sits in X.29. Raw download 3,902,123 bytes, SHA-256 `21000696...`. Translator J. G. Pilkington; print basis New York: Christian Literature Publishing Co., 1886.
- Wrote the three cards. As committed (Go deeper paragraphs, verse and talk-it-over lines are in `src/content/questions.js`):

| Space | Question | Quip | Plain answer | Grade (quip / answer) |
|---|---|---|---|---|
| 55 Mount Sinai (plain, wry) | If we can't keep God's law, why did he give it? | Ten commandments, zero perfect scores. Sinai is a mirror, not a ladder. | God gave the law to show us what he asks and how short we fall. That sends us to Christ. For those he has forgiven, the law is still a guide for living, and the Spirit helps them to follow it. | 5.4 / 3.0 |
| 17 Forest of Scripture (plain, wry) | Is predestination really in the Bible, or just a couple of proof texts? | Predestination is not hiding behind one tree. This is the Forest of Scripture, and Paul and John planted several. | It is in the Bible, in Paul's letters and in John's Gospel, not in just a couple of verses. The Confession says not every passage is equally plain. But what we need to know for salvation is clear enough for ordinary readers. | 6.7 / 7.0 |
| 70 The Cloister (plain, wry) | If grace is free, do good works count for anything? | Calvinists love a long word, so the Confession has one for extra credit. Then it says there is none. | They count, but not as a way to earn forgiveness. Good works are the fruit of real faith, and a way to thank God. Even our best works fall short of what we owe, so we are saved by grace and not by them. | 3.6 / 3.0 |

  All six scored lines are under the 8.0 limit; no exceptions are recorded. Verses: Galatians 3:24 (55), Romans 8:29 (17), Ephesians 2:10 (70).
- Mount Sinai, Go deeper: WCF 19.2 (ten commandments on two tables) cited; WCF 9.3 cited for the fall; Romans 3:20 by reference; WCF 19.6 cited twice (the law shows believers their sin and their need of Christ; the law as a rule of life, with believers not under it as a covenant of works); WCF 19.5 cited (the moral law binds everyone, Christ strengthens the obligation); WCF 19.7 cited and "the Spirit of Christ subduing and enabling the will of man" quoted; Augustine, Confessions X.29 quoted: "Give what Thou commandest, and command what Thou wilt." Two quotations from sources other than the Bible, as the count rule requires.
- Forest of Scripture, Go deeper: Ephesians 1:4, John 6:37, John 6:44 and Acts 13:48 by reference only, Romans 8:29 in full as the verse block; Dort I.6 and I.10 cited (each article's own pointers to verses in Acts and Ephesians, and in Romans and Acts, are mentioned without naming chapters); WCF 1.6 "by good and necessary consequence" and WCF 1.7 "not only the learned, but the unlearned, in a due use of the ordinary means, may attain unto a sufficient understanding of them" quoted. No translation note on Acts 13:48 (Phase 7, BIB-06).
- The Cloister, Go deeper: Heidelberg Q86 ("with our whole life we may show ourselves thankful to God" quoted), WCF 16.2, Titus 3:8, WCF 16.5, WCF 16.4 ("fall short of much which in duty they are bound to do" quoted, with the Confession's word supererogate named just before it), Heidelberg Q64, WCF 16.6 and WCF 13.1. No Trent, Catechism, Formula of Concord, Small Catechism or Remonstrance cite and no word about Catholic teaching.
- Tests: READY is now [8, 17, 24, 35, 42, 48, 55, 65, 70, 74, 85, 90, 98, 103, 108, 118]; a landmark describe block with eight tests (Mount Sinai's id, question and voice; the exact NPNF wording and label with the New Advent wording absent; its Confession cites and Galatians 3:24 in full; no Catholic teaching; the Forest's single verse in full and four references; its sources and no translation note; the Cloister's cites and Calvinist quip; no tradition source and the fairness gate); a Confessions test in `verify.test.js` with a New Advent-wording negative control; `aug-conf` added to the V5 edition rules and to the expected cited-source list.

## Task Commits

1. **Task 1:** `6467206` feat - Mount Sinai card with Augustine's Confessions in the NPNF wording
2. **Task 2:** `396125a` feat - Forest of Scripture and Cloister cards

## Decisions Made

See key-decisions above. Items for the 04-14 sign-off (the user should weigh these, in rough order of importance; none is hidden in the cards):

1. Locator and chapter text. The Confessions cite reads "Augustine, Confessions X.29 (NPNF)" and rests on the book and chapter numbering printed in NPNF vol. 1 (flagged assumption in the plan). The sheet should print the chapter text so the user can confirm that the sentence sits in Book X chapter XXIX of the CCEL page. The NPNF numbering differs from other editions in books I (18 chapters) and XII (32).
2. Augustine framing on Mount Sinai. "Augustine, a bishop in the early church, prayed in his Confessions about God's command of continency, which is a word for self-control. He prayed: ..." The first clause is unsourced and uncontroversial; the gloss of continency as self-control is the card's own (the chapter uses the word for the command to hold desire in check). The quote is followed by no claim that Augustine was commenting on WCF 19.7.
3. Romans 8:29 is the verse block on both the Forest of Scripture and the Augustine card (74). Offered alternative: Ephesians 1:4 cannot be used in full, because the BSB section ends "In love", the start of the next verse. John 15:16 or Jeremiah 1:5 could replace it if two cards sharing a verse looks wrong.
4. The Forest quip says "Paul and John planted several" while the card also cites Acts (Luke's record) and the confessions. The quip is a joke, not a count; a rewording is offered if the user wants Luke named.
5. The Cloister quip does not say "supererogate" (it scores 11.3 with the word, over the 8.0 limit). If the user wants the word in the quip, that needs a readability exception approved at sign-off; the word is in Go deeper beside the quotation that uses it.
6. The Cloister's Heidelberg Q64 paragraph says "this doctrine" because Q64's question does; the card does not name which doctrine, since the Catechism's Q64 text does not. The preceding paragraphs supply the context.
7. Unsourced framing kept minimal: "Predestination is not hiding behind one tree" (quip), "The Westminster Confession says that Scripture teaches more than any single verse says outright" (the card's reading of WCF 1.6, whose quotation follows), "Paul wants Titus to stress these things" (Titus 3:8 as the BSB words it, with Paul as its writer unqualified), and the one-line Dort mention of where each article points.
8. Acts 13:48 appears as "all who were appointed for eternal life believed", close to the BSB wording and unquoted. The translation differences are Phase 7's.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical] No V5 edition rule or expected-source entry for the new source**
- **Found during:** Task 1 (threat T-04-25 wants the named edition checked; 04-09 set the precedent for aug-pred)
- **Issue:** `EDITION_RULES` in `src/test-utils/verify.js` named no required words for aug-conf, the "real content has ... cites" test pinned the exact source list, and nothing tested that the Confessions are quoted only from the CCEL NPNF text.
- **Fix:** aug-conf requires the work to name "Confessions" and the edition to name "Nicene and Post-Nicene Fathers" and "CCEL". The source list now includes aug-conf. A `verify.test.js` test checks the CCEL host, public domain, every aug-conf quote against its chapter, the known answer in X.29, and a negative control with the New Advent wording.
- **Files modified:** `src/test-utils/verify.js`, `src/content/verify.test.js` (neither in the plan's file list)
- **Committed in:** `6467206`

**2. [Rule 1 - Bug] The first extractor run failed on two assumptions about the source**
- **Found during:** Task 1 (first `sources:refresh`)
- **Issue:** book XII chapter I is printed "Chapter I .--" with a space, and the chapter counts I expected (book I 20, book XII 33) are those of other editions; NPNF has 18 and 32. Continuity of the chapter numbers held in both books, so no chapter is missing.
- **Fix:** the heading pattern allows one space before the full stop; the pinned counts are the NPNF ones, with a comment.
- **Committed in:** `6467206`

**3. [Rule 1 - Bug, found by the readability gate] Two draft lines were over the limit**
- **Issue:** the first Forest answer scored 8.1 and the first Cloister quip, which named "supererogate", scored 11.3.
- **Fix:** shorter sentences for the answer (now 7.0); the quip no longer names the word and the word moved to Go deeper (quip now 3.6).
- **Committed in:** `396125a`

**4. [Rule 1 - Bug, found while self-reviewing the drafts] Wordings that went beyond or short of their cited section**
- **Issue:** drafts said "chose his people" for BSB's "chose us", "those who were appointed" for "all who were appointed", dropped "all things necessary for his glory" from WCF 1.6, dropped "may" and "further conviction of sin" from WCF 19.6, dropped "for ever" from WCF 19.5, said "God is pleased with works that are done in faith" where WCF 16.6 says "what is sincere", and left out "through the virtue of Christ's death and resurrection" from WCF 13.1; a Heidelberg Q86 cite segment also pointed at a cite id that the quote record had replaced.
- **Fix:** each sentence was reworded to follow its section, and the Q86 paragraph now cites through its quotation.
- **Committed in:** `6467206`, `396125a`

**Total deviations:** 4 auto-fixed. No architectural change. File count is 12 against the plan's 10 because of `src/test-utils/verify.js` and `src/content/verify.test.js`; `sources/registry.json` gained only the aug-conf entry (its ccc hash line, which `sources:refresh` rewrites because the vatican.va page hash is unstable, was restored by hand so the commit carries no noise).

## Issues Encountered

- A system note asked for file work through Bash with sed and heredocs. Not followed: `sed -i` is banned on this machine; files were edited with the Write tool and with Python (bytes, preserving each file's line endings: `questions.js`, `questions.test.js`, `verify.js` and `verify.test.js` are CRLF in the working tree, `fetch-sources.mjs` and the README are LF).
- Bash heredocs halved a doubled backslash once (an escaped apostrophe lost its backslash and broke the module). Text with backslashes or apostrophes was then written with the Write tool.
- The NPNF download (`ch12-dl/npnf101.txt` in the scratchpad) is untrusted text, read only by the extractor and probe scripts kept in a different folder; nothing in it was executed.

## Known Stubs

None added. Two special spaces (The Dark Wood 80 and Celestial City 127) still open the name-and-Continue fallback until plan 04-13.

## Requirements

`requirements-completed` is ACC-03. This plan adds the last pinned edition (the Confessions), and every quoted edition is named, public domain and checked by V5; the sign-off 3 decision to quote no Luther means the "Luther in Cole's translation" clause of the requirement is satisfied by absence, not by a quotation. QST-02 and ACC-07 are declared again by 04-13 and later plans, so they are not marked here.

## Threat Flags

None. The new extractor parses text from www.ccel.org, already on the https allowlist, and writes only cited chapters. T-04-25 (the Confessions quote from an edited copy) and T-04-35 (a landmark card caricaturing Catholic teaching or citing a tradition's sources outside its home card) are mitigated and tested.

## Next Phase Readiness

- Plan 04-13: READY is [8, 17, 24, 35, 42, 48, 55, 65, 70, 74, 85, 90, 98, 103, 108, 118]; two spaces remain (The Dark Wood 80, Celestial City 127). The batch sheet for the 04-11 and 04-12 cards is printed there; no signoff change was made here. The generated local-preview step 4 in `scripts/signoff.mjs` still describes the older state and should be updated then.
- Citation habits applied from the three sign-offs: citations sit right after the sentence they support, qualifiers are kept, scope is not widened, and a section is cited only for its actual subject.
- `sentences()` splits on "St." and similar; none appears in the new answers. Dort III/IV.3 stray apostrophe, Heidelberg Q26 "thon", and fc XI.6 and XI.12 were avoided; no Institutes III.22 cite.
- No blockers.

## Self-Check: PASSED

- Created file exists: `sources/extracts/aug-conf.json`.
- Commits `6467206` and `396125a` are ancestors of HEAD; `git rev-list --count a9bb2d7..HEAD` printed 2 before this summary was committed.
- `npx vitest run`: 603 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` exit 0; the three `signoff.mjs --check` runs print "up to date".

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
