---
phase: 04-hard-questions-on-the-special-spaces
plan: 11
subsystem: content
tags: [comparison-cards, castle-of-rome, path-of-election, narrow-way, shortcut, trent, remonstrance, reference-only]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the verifier, overlay and fairness gates (04-01 to 04-04), the shortcut engine (QST-09), the approved character batch (04-10)
provides:
  - QUESTIONS[118] Castle of Rome (Catholic comparison from Trent, CCC 1037 by reference only), [85] Path of Election (Arminian comparison from the Remonstrance), [48] The Narrow Way
  - trent (Council of Trent, Session VI, Waterworth 1848, Hanover scan), remon (Remonstrance of 1610, Schaff English) and ccc (reference-only, copyrighted) pinned sources, with extractors and known answers
  - V2 reference-only handling: a copyrighted source is kept as { referenceOnly, url, note, checkedOn } with no text, and the reverse cases are offenders
affects: [04-12 Mount Sinai and the remaining landmarks, 04-13 all-18 gates and batch sheet, 04-14 shortcut and landmark sign-off, 04-15 release gate]

actuals:
  tokens: 16650
  tasks: 2
  commits: 2
plan_head_before: 4dd8d195d0359a63fd3461c1351767c4a08df82e
plan_head_after: 16644e25ddf6325f453e82b7a2b3aaa3223a2d43

tech-stack:
  added: []
  patterns:
    - "A reference-only record for a copyrighted work: the page is downloaded to confirm the paragraph exists, only a hash, size, url and note are kept, and the verifier refuses stored text there"
    - "One registry id for a source that holds both chapters and canons (trent), instead of trent and trent-canons"
    - "A three-column ThML reader (Dutch, Latin, English) with an article-order invariant (remon)"

key-files:
  created:
    - sources/extracts/trent.json
    - sources/extracts/ccc.json
    - sources/extracts/remon.json
  modified:
    - scripts/fetch-sources.mjs
    - sources/registry.json
    - sources/README.md
    - sources/extracts/bsb.json
    - sources/extracts/dort.json
    - sources/extracts/wcf.json
    - src/test-utils/verify.js
    - src/content/verify.test.js
    - src/content/questions.js
    - src/content/questions.test.js
    - src/build-output.test.js

key-decisions:
  - "Trent comes from one Hanover page (ct06.html), which names Waterworth 1848, holds both the decree chapters and the canons, and so needs one registry id (trent), not two; src/test-utils/contentRules.js is unchanged"
  - "The Castle of Rome comparison quotes Session VI ch. VIII (faith is the root of justification) and ch. XII (no certainty about the predestinate without special revelation); canon IV and canon XVII and ch. V, VII are cited. Chapter VIII replaces canon IV as a quotation so the card states in Trent's own words that Catholic teaching also calls justification free"
  - "WCF 10.4 is not cited at all on The Narrow Way; WCF 10.3 is cited for exactly what it says, with a sentence that the Confession does not say who the other elect persons are"
  - "WCF 21.2 (worship and the saints) is left out of the Castle of Rome Reformed layer; the card says there are other differences, such as in worship, and does not describe the Catholic side of them, which no cited source would support"
  - "The ccc registry year is 1992 (promulgation) because the vatican.va page names no edition year; it is put to the user as a sign-off note"

requirements-completed: []

coverage:
  - id: D1
    description: "Castle of Rome opens a card that keeps the space name and icon, shows the Reformed explanation, then a Catholic comparison with two Trent quotations and CCC 1037 cited by paragraph, and a quip about Latin"
    requirement: "QST-06"
    verification:
      - kind: unit
        ref: "npx vitest run: 19 files, 594 passed, 1 skipped. questions.test.js 'the Castle of Rome card' (7 tests); compareOffenders, fairnessOffenders, toneOffenders, readabilityOffenders, quoteCountOffenders, retiredPhraseOffenders return []"
        status: pass
    human_judgment: true
    rationale: "Whether the Catholic statement is fair and the Latin quip is the right joke is the user's judgment at the 04-14 sign-off."
  - id: D2
    description: "The Catechism of the Catholic Church is copyrighted: its registry entry says so, no text of it is stored or quoted, and the fetch script only confirms that paragraph 1037 is on the vatican.va page"
    requirement: "ACC-01"
    verification:
      - kind: unit
        ref: "verify.test.js: ccc rights 'copyrighted', no ccc cite carries a quote, the extract holds exactly checkedOn, flags, note, referenceOnly, url; V2 negative controls for stored text, a missing referenceOnly, a missing url or note, and a reference-only record on a public-domain source; V4 and V5 controls. The plan's third check prints 'ccc reference only'; npm run sources:check prints 'OK ccc 1037'"
        status: pass
    human_judgment: true
    rationale: "Whether the one-line paraphrase of paragraph 1037 matches the printed page is for the user to confirm at sign-off (research Open Question 2)."
  - id: D3
    description: "Path of Election states the Arminian position from the Remonstrance fairly (Art. I and Art. IV quoted, Art. III cited) and, after Continue, the pilgrim takes the shortcut to 97; The Narrow Way shows its card first and then hops to 60"
    requirement: "QST-09"
    verification:
      - kind: unit
        ref: "questions.test.js 'the Path of Election and The Narrow Way cards' (6 tests, including the shortcut note above Continue on 48 and 85 and its absence on 118); engine.test.js already pins the 48 to 60 and 85 to 97 hop"
        status: pass
    human_judgment: true
    rationale: "Whether the Narrow Way quip is gentle enough, and whether the Arminian block reads as that tradition would put it, is the user's judgment."
  - id: D4
    description: "The Remonstrance is read from the English column only, with five articles in order, the two known answers in place, and no Dutch or Latin word or closing remark in any article"
    requirement: "ACC-03"
    verification:
      - kind: other
        ref: "npm run sources:check: OK remon Art. I, Art. III, Art. IV, exit 0; verify.test.js Remonstrance test with a one-word negative control"
        status: pass
    human_judgment: false

duration: about 50 minutes
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 11: Castle of Rome, Path of Election and The Narrow Way Summary

**Castle of Rome compares the traditions with Catholic teaching quoted from Trent (Waterworth 1848) and the Catechism cited by paragraph only; Path of Election states the Arminian position in the Remonstrance's words; The Narrow Way answers the unreached question gently; and a copyrighted source can now sit in the evidence store as a reference with no text**

## Performance

- **Tasks:** 2 (Task 1 tracer, Task 2 auto), 2 task commits
- **Files:** 3 created, 11 modified (14 changed; the plan listed 13, see Deviations)
- **Verification:** `npx vitest run` 19 files, 594 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` exit 0 with `OK ccc 1037`, `OK remon Art. I`, `OK trent ...` lines and no DIFF, MISSING or FAIL; `node scripts/signoff.mjs tracer --check`, `traps --check` and `characters --check` each print "up to date"; `git diff` of `src/test-utils/contentRules.js` is empty

## Accomplishments

- Added `extractTrent` (HTML to text, chapters I to XVI and canons I to XXXIII of Session VI read by their printed headings, page markers dropped, a word cut by a page break joined), `extractCcc` (checks that paragraphs 1033 to 1037 each open a paragraph on the vatican.va page and returns a record with no text) and `extractRemon` (third column of the three-column table, articles in order, closing dashes end Article V) to `scripts/fetch-sources.mjs`, with the https allowlist widened to `history.hanover.edu` and `www.vatican.va`, known answers (ch. XII, canon XVII, canon IV, Art. I, Art. IV) and invariants (16 chapters, 33 canons, 5 articles, no text on any ccc record).
- `src/test-utils/verify.js` V2: a section of a copyrighted source must be `{ referenceOnly: true, url, note, checkedOn }` with no text; stored text on a copyrighted source, a reference-only record on a public-domain source, a missing https url or note, and `referenceOnly` set to anything but true are all offenders. V5 edition rules added for trent, ccc and remon.
- The three cards, as committed (Go deeper, verse, comparison and talk-it-over lines are in `src/content/questions.js`):

| Space | Question | Quip | Plain answer | Grade (quip / answer) |
|---|---|---|---|---|
| 118 Castle of Rome (plain, wry) | How do Reformed and Catholic Christians differ? | The moat is full of Latin. The drawbridge is full of good questions. | They agree that grace comes first, and that God does not predestine anyone to evil. They differ on how a sinner is made right with God and on how sure a believer can be. A good way to learn more is to ask a Catholic friend what they believe, in their own words. | 1.5 / 5.8 |
| 85 Path of Election (plain, wry, shortcut to 97) | Isn't it unfair that God chooses some and not others? | Free shortcut, no line. Complaints go to Romans 9. | No one deserves to be saved, because everyone has sinned. So God does no wrong when he shows mercy to some, and no one is left out who was owed a place. Election is a gift, not a prize for being better. | 2.2 / 4.2 |
| 48 The Narrow Way (plain, wry and gentle, shortcut to 60) | What about people who never hear the gospel? | The way is narrow, so God keeps sending messengers to point at it. | The Bible says that salvation comes through Christ alone, and it also says that the Judge of all the earth does what is right. It does not tell us how God deals with each person who has never heard, so we should not pretend to know. It does tell us to send messengers with the good news, and that part is ours. | 4.9 / 6.2 |

  All six scored lines are under the 8.0 limit; no exceptions are recorded. Verses: Romans 5:1 (118), Romans 9:16 (85), Romans 10:15 (48).
- Castle of Rome, Reformed layer: shared ground (WCF 10.2 grace comes first; WCF 3.1 and the WCF 5.4 quotation, God is not the author of sin), the first difference (WCF 11.1, 11.2: justification), the second (WCF 18.2, 18.3: assurance), and a line that other differences exist. Comparison, catholic: Trent ch. V (prevenient grace; a person can reject it but cannot move himself to justice by free will alone) and a canon IV cite (the will, moved and excited by God, co-operates); ch. VIII quoted ("faith is the beginning of human salvation, the foundation, and the root of all Justification") and cited again for "justified freely", ch. VII (justification includes sanctification and renewal); ch. XII quoted (no certainty about the predestinate except by special revelation); canon XVII cited; CCC 1037 cited as a one-sentence paraphrase. No WCF 25.6, no Luther, no word on the fairness denylist, no "hell" in the quip or plain answer.
- Path of Election, Reformed layer: Dort I.1 quoted ("God would have done no injustice by leaving them all to perish"), I.7 cited and quoted ("neither better nor more deserving than others"), WCF 3.5, WCF 3.7 only gently with "The reason it names is their sin", Romans 9:14 and Dort I.18. Comparison, arminian: Remonstrance Art. I quoted, Art. III cited, Art. IV cited and "it is not irresistible" quoted, with a line that the Remonstrance is a statement from 1610.
- The Narrow Way, Go deeper: Matthew 7:14 and Acts 4:12 cited, WCF 14.1 quoted ("ordinarily wrought by the ministry of the Word"), WCF 10.3 cited with a plain statement that the Confession does not say who the other elect persons are, Genesis 18:25, Dort III/IV.7 and I.3, Romans 10:14. WCF 10.4 is not cited.
- Tests: READY is now [8, 24, 35, 42, 48, 65, 74, 85, 90, 98, 103, 108, 118]; seven Castle of Rome tests, six Path of Election and Narrow Way tests (renders the shortcut note above Continue on 48 and 85 and not on 118, and the Arminian block after the Reformed explanation and before the verse), a Trent test, a Remonstrance test, a Catechism test and two new negative-control tests (V2; V4 and V5) with several cases each.

## Task Commits

1. **Task 1:** `feaea13` feat - Castle of Rome card with the Catholic position in Trent's words
2. **Task 2:** `16644e2` feat - Path of Election and Narrow Way cards with the Arminian position in the Remonstrance's words

## Decisions Made

See key-decisions above. Notes for the 04-14 sign-off (the user should weigh these, in rough order of importance; none is hidden in the cards):

1. CCC 1037. The Castle of Rome comparison paraphrases paragraph 1037 in one sentence ("God predestines no one to go to hell, and this takes a deliberate turning away from God that lasts to the end"). The user must open the vatican.va page and confirm the paraphrase. The registry year is 1992 (promulgation) only because the page names no edition year.
2. Trent text. The page is a student scan of Waterworth's 1848 translation (Hanover College); it is the registry's pinned edition, and the extractor drops its page markers. The two Trent quotations are 15 words (ch. VIII) and 14 words (ch. XII).
3. Unsourced framing on the Castle of Rome comparison: "a general council of the Catholic Church in the 1500s", "the Church's catechism today", and the opening that Trent's sixth session set out teaching on justification. None rests on a cited section; each is uncontroversial. Offer to cut.
4. "Both refuse to say that God predestines anyone to evil." The Catholic evidence is one canon (XVII) plus CCC 1037 (hell, not sin); the Reformed evidence is WCF 3.1 and 5.4 (author of sin). The two traditions word this differently, and the Reformed confessions also teach reprobation (WCF 3.7, Dort I.15), which the Castle of Rome card does not hide but does not repeat.
5. The Narrow Way. The plain answer says Scripture "does not tell us how God deals with each person who has never heard." WCF 10.4's last clause is the Confession's most direct statement on the subject and is deliberately uncited; a gentler paraphrase of it can be added on request. The quip is wry-gentle; the user can ask for 'warm' (flagged assumption in the plan).
6. Path of Election: the plain answer does not mention those who are not chosen; the Go deeper cites WCF 3.7 ("pass by ... ordain them to dishonor and wrath for their sin") with the reason it names. Dort I.15 is not cited.
7. Remonstrance block: "Dutch ministers who became known as the Remonstrants" and "The Canons of Dort were written in answer to it" are historical framing not in a cited section (Schaff's headnote supports the second in substance). "Arminians confess that no one is saved without grace" rests on Art. I and III.
8. Quotation choice at 118: the plan listed canon IV for quotation; chapter VIII is quoted instead and canon IV is cited, so the card says in Trent's own words that justification is free and that faith is its root (ACC-08).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The build-output test read `s.text` on every stored section**
- **Found during:** Task 1 (first full test run, after the ccc extract was written)
- **Issue:** `src/build-output.test.js` iterated over every extract section and called `fold(s.text)`; a reference-only record has no text, so the guard failed (`ccc 1037 text in the bundle`).
- **Fix:** A reference-only section is now checked to hold no text and its url is checked not to be in the bundle; text sections are unchanged.
- **Files modified:** `src/build-output.test.js` (not in the plan's file list)
- **Committed in:** `feaea13`

**2. [Rule 3 - Blocking] Two existing verify tests pinned the old source set**
- **Found during:** Task 1
- **Issue:** The "real content has ... cites" test listed the exact source ids, and the V1 negative control used `trent` as the id with no registry entry, which now exists.
- **Fix:** The list now includes ccc, remon and trent; the control uses an id that is never in the registry (`nosuch`).
- **Committed in:** `feaea13`, `16644e2`

**3. [Rule 1 - Bug, found while self-reviewing the drafts] Four wordings that went beyond their cited section**
- **Issue:** the first Castle of Rome draft dropped "in adults" from Trent ch. V and framed canon XVII as a reply to "the charge"; the first Remonstrance draft dropped "in the state of apostasy and sin" from Art. III; the first Narrow Way draft said the space's name "comes from" Matthew 7:14 and put Sodom (not in Genesis 18:25) on a verse cite.
- **Fix:** each sentence was reworded to follow its section's words, with the qualifier restored or the claim removed, before the commit.
- **Committed in:** `feaea13`, `16644e2`

**4. [Added coverage] Reference-only negative controls and card tests**
- V2, V4 and V5 controls for the new cases, Trent, Remonstrance and Catechism checks, and the two card-level describe blocks listed above.

**Total deviations:** 3 auto-fixed, 1 coverage addition. No architectural change. File count is 14 against the plan's 13 because of `src/build-output.test.js`; `trent-canons` was not needed because the Hanover page holds both chapters and canons.

## Issues Encountered

- A system note asked for file work through Bash with sed and heredocs. Not followed: `sed -i` is banned on this machine; files were edited with the Edit tool and with Python `pathlib` (bytes, preserving each file's line endings: `questions.js`, `questions.test.js`, `verify.js` and `verify.test.js` are CRLF in the working tree, the rest LF).
- The Bash tool halved doubled backslashes inside heredocs, which silently changed a regular expression in a probe script. Scripts with backslashes were written with the Write tool instead.
- The vatican.va page's SHA-256 changed between two downloads a few minutes apart (the page evidently carries dynamic content). The size is the same. The registry's `rawSha256` for ccc is therefore not a stable fingerprint of the paragraph; `sources:check` reports `HASH CHANGED ccc` as information only (not a failure), and a `sources:refresh` will rewrite that line. The paragraph check does not depend on it.
- The downloads (Trent, the Catechism page, creeds3.xml, the BSB) sit in the scratchpad `ch11-dl` folder as untrusted text, read only by the extractors and by probe scripts kept in a different folder; nothing in them was executed. The Catechism page text was read once, to confirm the paragraph and write the paraphrase; none of it is in the repository, a commit message or this summary beyond the paragraph number.

## Known Stubs

None added. Five special spaces (Mount Sinai 55, The Cloister 70, The Dark Wood 80, Forest of Scripture 17, Celestial City 127) still open the name-and-Continue fallback until plans 04-12 and 04-13.

## Requirements not marked complete

`requirements-completed` is empty on purpose. QST-06 and QST-09 are declared again by later plans, and ACC-08 and ACC-01 are declared by 04-12 to 04-15, so none is finished by this plan.

## Threat Flags

None. The new extractors read text from `history.hanover.edu`, `www.vatican.va` and `www.ccel.org` (the first two added to the https allowlist), parse it as text, and write only cited sections; the vatican.va page is parsed only for the presence of five paragraph openings. T-04-21 (Catechism text in the public repo), T-04-22 (Trent from an unattributed copy) and T-04-23 (Dutch or Latin mixed into the English articles) are mitigated and tested.

## Next Phase Readiness

- Plan 04-12 (Mount Sinai and the other landmarks): READY is [8, 24, 35, 42, 48, 65, 74, 85, 90, 98, 103, 108, 118]; five spaces remain. `COMPARE_HOMES` and `TRADITION_SOURCES` need no change.
- Plan 04-13 asserts comparison blocks at 118, 42 and 85 (all three exist) and replaces READY with the board-derived list. The sheet for this batch is printed there; no signoff change was made here. The generated local-preview step 4 in `scripts/signoff.mjs` still describes the older state and should be updated then.
- Citation habits applied from the three sign-offs: citations sit right after the sentence they support, qualifiers are kept, scope is not widened, and a comparison cites only that tradition's own sources.
- `sentences()` splits on "St." and similar; none appears in the new answers. Dort III/IV.3 stray apostrophe, Heidelberg Q26 "thon" and fc XI.6 and XI.12 were avoided.
- No blockers.

## Self-Check: PASSED

- Created files exist: `sources/extracts/trent.json`, `sources/extracts/ccc.json`, `sources/extracts/remon.json`.
- Commits `feaea13` and `16644e2` are ancestors of HEAD; `git rev-list --count 4dd8d19..HEAD` printed 2 before this summary was committed.
- `npx vitest run`: 594 passed, 1 skipped; `npm run build` succeeds; `npm run sources:check` exit 0; the three `signoff.mjs --check` runs print "up to date".

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
