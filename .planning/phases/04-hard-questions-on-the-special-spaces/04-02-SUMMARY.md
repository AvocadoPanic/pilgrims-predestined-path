---
phase: 04-hard-questions-on-the-special-spaces
plan: 02
subsystem: testing
tags: [citation-verification, fold-v1, vitest, node-fetch, ccel, schaff, beveridge, bsb]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: src/content/questions.js (SOURCES, CITES, QUESTIONS[103]) from plan 04-01
provides:
  - scripts/fetch-sources.mjs with sources:refresh and sources:check (pinned download, extractors for wcf, inst and bsb, idempotent writes)
  - sources/registry.json and sources/extracts/{wcf,inst,bsb}.json (edition, rights, https url, retrieval date, raw SHA-256 and size; cited sections with checkedOn and flags)
  - src/test-utils/sources.js (fold-v1, matchQuote, loadSources, sectionOf)
  - src/test-utils/verify.js (checks V1 to V10 as pure functions returning sorted offender lists)
  - src/content/verify.test.js (real-content assertions plus 23 negative controls) and a source-free bundle test
  - CITES.epigraph, the setup-screen epigraph's own cite record
affects: [04-03 rights notes and record-shape tests, 04-05 tracer sign-off, 04-06 to 04-13 card batches, phase 5 pool, phase 7 translations]

actuals:
  tokens: 18540
  tasks: 2
  commits: 3
plan_head_before: 321f8a8ffce6a33f7414a1e90ceb5cdf7d103ef8
plan_head_after: efe36b09381e71459582b2e1d5fb66b6de4d46fb

tech-stack:
  added: []
  patterns:
    - "Evidence lives in a top-level sources/ folder the app never imports; tests read it with node:fs"
    - "Both sides of a quotation are folded (fold-v1) and matched as ordered, case-sensitive runs inside the cited section only"
    - "Every check returns a sorted list of offender strings and treats empty input as an offender, so it cannot pass by checking nothing"
    - "Each check has a negative control: a deep-cloned context with one doctored field that must fail and name the doctored id"
    - "A refresh rewrites a file only when its content changes, so a section keeps its checkedOn date while its text is unchanged"

key-files:
  created:
    - scripts/fetch-sources.mjs
    - sources/registry.json
    - sources/extracts/wcf.json
    - sources/extracts/inst.json
    - sources/extracts/bsb.json
    - src/test-utils/sources.js
    - src/test-utils/verify.js
    - src/content/verify.test.js
  modified:
    - src/content/questions.js
    - src/build-output.test.js
    - package.json

key-decisions:
  - "Schaff's CCEL ThML has no italic English section text; the printed English is the 1647 text and American variants show only in [Am. ed.] footnotes, so those sections get an informational americanVariantNoted flag and V5 refuses italic text (americanAlteration) and WCF 25.6"
  - "A cite segment may point at the card's own deeper.verse cite; every other cite segment must point at a cite without a quote"
  - "Institutes Book III chapter 22 is not split (OCR damage) and emits no sections, so III.22.x cannot be cited yet"
  - "V5 also requires the registry to name the edition: wcf 1647 and Schaff, inst Beveridge, bsb Berean Standard Bible"

patterns-established:
  - "Pinned source ids match /^[a-z-]+$/; downloads go only into an mkdtemp directory from an https host allowlist with redirects refused"
  - "Known-answer runs in the fetch script are containment checks against the extracted sections"

requirements-completed: [ACC-01, ACC-02, ACC-03]

coverage:
  - id: D1
    description: "Every quotation and citation that ships has a complete verification record (registry fields, https url, retrieval date, SHA-256 and size, section text and checkedOn), and npm test fails when any part is missing"
    requirement: "ACC-01"
    verification:
      - kind: unit
        ref: "src/content/verify.test.js#V1 registryOffenders finds nothing wrong in the real content"
        status: pass
      - kind: unit
        ref: "src/content/verify.test.js#V2 sectionOffenders finds nothing wrong in the real content"
        status: pass
      - kind: unit
        ref: "src/content/verify.test.js#negative controls: every check fails on the mistake it exists to catch"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each shipped quotation (the Sea of Providence quotes, its full BSB verse and the setup epigraph) matches the cited section of its named edition word for word after fold-v1; a one-word change, a case change, an empty quote and a copyrighted source all fail"
    requirement: "ACC-02"
    verification:
      - kind: unit
        ref: "src/content/verify.test.js#V3 quoteOffenders finds nothing wrong in the real content"
        status: pass
      - kind: unit
        ref: "src/content/verify.test.js#V10 epigraphOffenders finds nothing wrong in the real content"
        status: pass
      - kind: integration
        ref: "one-word mutation of the wcf-5.3 quote makes npx vitest run src/content/verify.test.js fail (output: mutation caught)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Westminster is cited from the 1647 text in Schaff vol. III (WCF 25.6 and italic sections refused), Calvin from Beveridge (1845) and Scripture from the public-domain BSB"
    requirement: "ACC-03"
    verification:
      - kind: unit
        ref: "src/content/verify.test.js#V5 editionOffenders finds nothing wrong in the real content"
        status: pass
      - kind: unit
        ref: "src/content/verify.test.js#V4 rightsOffenders finds nothing wrong in the real content"
        status: pass
    human_judgment: false
  - id: D4
    description: "Quotation marks reach a card only through a verified quote segment: a typed citation, a double quote in plain text, an unknown id, an orphan cite, an over-long quote and a misattributed saying all fail the build"
    requirement: "ACC-01"
    verification:
      - kind: unit
        ref: "src/content/verify.test.js#V7 segmentOffenders finds nothing wrong in the real content"
        status: pass
      - kind: unit
        ref: "src/content/verify.test.js#V8 lengthOffenders finds nothing wrong in the real content"
        status: pass
      - kind: unit
        ref: "src/content/verify.test.js#V9 misattributionOffenders finds nothing wrong in the real content"
        status: pass
    human_judgment: false
  - id: D5
    description: "No registry url, rawSha256 value or stored source text beyond the shipped quotes appears in the built bundle"
    verification:
      - kind: integration
        ref: "src/build-output.test.js#no built file holds a registry url, a rawSha256 value or stored source text beyond the shipped quotes"
        status: pass
    human_judgment: false
  - id: D6
    description: "The fetch script refreshes and checks the pinned sources, and a second refresh with no new cite changes nothing under sources/"
    verification:
      - kind: other
        ref: "npm run sources:check (OK on all 7 sections, exit 0); npm run sources:refresh > /dev/null && test -z \"$(git status --porcelain -- sources)\" printed refresh idempotent"
        status: pass
    human_judgment: false
  - id: D7
    description: "The meaning of each paraphrase on card 103 matches the section it cites"
    requirement: "ACC-01"
    verification: []
    human_judgment: true
    rationale: "The build proves the cited sections exist and the quotes are verbatim; whether a plain-language paraphrase says what the section says is confirmed only by the user beside the section text at the plan 04-05 sign-off (D-09, Pitfall 9)."

duration: 27min
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 02: Citation Verification Pipeline Summary

**Pinned Schaff 1647 WCF, Beveridge Institutes and BSB excerpts with a full registry record, fold-v1 exact-substring matching, ten sorted offender checks (V1 to V10) and 23 negative controls in npm test, proven on the Sea of Providence card and the setup epigraph**

## Performance

- **Duration:** 27 min
- **Started:** 2026-10-18T17:19:00Z (approximate; the start time was not captured at launch)
- **Completed:** 2026-10-18T17:51:00Z
- **Tasks:** 2
- **Files modified:** 11 (8 created, 3 modified)

## Accomplishments

- `npm run sources:refresh` and `sources:check` download the three pinned sources into a temp directory (https allowlist: www.ccel.org and bereanbible.com, redirects refused), extract the cited sections, run the section-count and known-answer checks, and write only what changed.
- `sources/registry.json` records work, edition, translator, year, rights, url, retrievedOn, rawSha256, rawBytes, extractor, label, suffix, fold and notes for wcf, inst and bsb; `sources/extracts/*.json` hold the seven cited sections.
- `fold-v1` and `matchQuote` (ordered, case-sensitive runs inside the cited section, rejecting empty, ellipsis-only and wordless quotes) live in `src/test-utils/sources.js`; the checks V1 to V10 live in `src/test-utils/verify.js`.
- `src/content/verify.test.js` asserts every check is empty on the real content, that offender lists are sorted, and that 23 doctored copies each fail with the doctored id named.
- The setup epigraph now has `CITES.epigraph` (inst III.24.5) and V10 ties `SETUP.epigraph.quote` and its attribution to it.
- A one-word change to the shipped WCF 5.3 quote fails the suite; the bundle test confirms no registry url, hash or extract text ships.

## Task Commits

1. **Task 1: tracer, quotations and citations on card 103 and the epigraph proven against pinned editions** - `c380699` (feat)
2. **Task 2 RED: negative controls and the bundle test** - `7f6c849` (test)
3. **Task 2 GREEN: V8 length and V9 misattribution checks** - `efe36b0` (feat)

**Plan metadata:** recorded in the docs commit that follows this file (docs: complete plan).

## Registry Entries

| id | work | edition and translator | year | rights | rawBytes | rawSha256 |
|----|------|------------------------|------|--------|----------|-----------|
| wcf | The Westminster Confession of Faith | English text of the 1647 second edition, modernized spelling, in Schaff, The Creeds of Christendom vol. III (1877), CCEL | 1647 | public-domain | 6107301 | 756adf1ddd466d237221c76b99d25d55cab7e83d08914f28a289c3b90dccddf3 |
| inst | Institutes of the Christian Religion | Calvin Translation Society edition (Edinburgh, 1845), CCEL; trans. Henry Beveridge | 1845 | public-domain | 4618688 | b527a27e234bc4a8cdbbbfb82d9243677d645d35f82d4762faf5e3f8cfc4085e |
| bsb | Berean Standard Bible | BSB, dedicated to the public domain 30 April 2023, bereanbible.com; Berean Bible Translation Committee | 2023 | public-domain | 4331393 | 2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96 |

All three have `retrievedOn` 2026-10-18, `fold` "fold-v1", label and suffix equal to `SOURCES` in questions.js (wcf "WCF" and ""; inst "Calvin, Institutes" and "(Beveridge)"; bsb "" and "(BSB)"). The hash prefixes match the ones RESEARCH recorded, so the files are the ones it opened.

## Full Extracted Text of Every Cited Section (for the D-09 sign-off)

All seven have `checkedOn` 2026-10-18 and `flags: []`.

**WCF 3.6**
As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto. Wherefore they who are elected, being fallen in Adam, are redeemed by Christ, are effectually called unto faith in Christ by his Spirit working in due season; are justified, adopted, sanctified, and kept by his power through faith unto salvation. Neither are any other redeemed by Christ, effectually called, justified, adopted, sanctified, and saved, but the elect only.

**WCF 5.2**
Although in relation to the foreknowledge and decree of God, the first cause, all things come to pass immutably and infallibly, yet by the same providence he ordereth them to fall out, according to the nature of second causes, either necessarily, freely, or contingently.

**WCF 5.3**
God, in his ordinary providence, maketh use of means, yet is free to work without, above, and against them, at his pleasure.

**Calvin, Institutes III.20.3 (Beveridge)**
But some one will say, Does he not know without a monitor both what our difficulties are, and what is meet for our interest, so that it seems in some measure superfluous to solicit him by our prayers, as if he were winking, or even sleeping, until aroused by the sound of our voice? Those who argue thus attend not to the end for which the Lord taught us to pray. It was not so much for his sake as for ours. He wills indeed, as is just, that due honour be paid him by acknowledging that all which men desire or feel to be useful, and pray to obtain, is derived from him. But even the benefit of the homage which we thus pay him redounds to ourselves. Hence the holy patriarchs, the more confidently they proclaimed the mercies of God to themselves and others felt the stronger incitement to prayer. It will be sufficient to refer to the example of Elijah, who being assured of the purpose of God had good ground for the promise of rain which he gives to Ahab, and yet prays anxiously upon his knees, and sends his servant seven times to inquire (1 Kings 18:42); not that he discredits the oracle, but because he knows it to be his duty to lay his desires before God, lest his faith should become drowsy or torpid. Wherefore, although it is true that while we are listless or insensible to our wretchedness, he wakes and watches for use and sometimes even assists us unasked; it is very much for our interest to be constantly supplicating him; first, that our heart may always be inflamed with a serious and ardent desire of seeking, loving and serving him, while we accustom ourselves to have recourse to him as a sacred anchor in every necessity; secondly, that no desires, no longing whatever, of which we are ashamed to make him the witness, may enter our minds, while we learn to place all our wishes in his sight, and thus pour out our heart before him; and, lastly, that we may be prepared to receive all his benefits with true gratitude and thanksgiving, while our prayers remind us that they proceed from his hand. Moreover, having obtained what we asked, being persuaded that he has answered our prayers, we are led to long more earnestly for his favour, and at the same time have greater pleasure in welcoming the blessings which we perceive to have been obtained by our prayers. Lastly, use and experience confirm the thought of his providence in our minds in a manner adapted to our weakness, when we understand that he not only promises that he will never fail us, and spontaneously gives us access to approach him in every time of need, but has his hand always stretched out to assist his people, not amusing them with words, but proving himself to be a present aid. For these reasons, though our most merciful Father never slumbers nor sleeps, he very often seems to do so, that thus he may exercise us, when we might otherwise be listless and slothful, in asking, entreating, and earnestly beseeching him to our great good. It is very absurd, therefore, to dissuade men from prayer, by pretending that Divine Providence, which is always watching over the government of the universes is in vain importuned by our supplications, when, on the contrary, the Lord himself declares, that he is "nigh unto all that call upon him, to all that call upon him in truth" (Ps. 145:18). No better is the frivolous allegation of others, that it is superfluous to pray for things which the Lord is ready of his own accord to bestow; since it is his pleasure that those very things which flow from his spontaneous liberality should be acknowledged as conceded to our prayers. This is testified by that memorable sentence in the psalms to which many others corresponds: "The eyes of the Lord are upon the righteous, and his ears are open unto their cry," (Ps. 34:15). This passage, while extolling the care which Divine Providence spontaneously exercises over the safety of believers, omits not the exercise of faith by which the mind is aroused from sloth. The eyes of God are awake to assist the blind in their necessity, but he is likewise pleased to listen to our groans, that he may give us the better proof of his love. And thus both things are true, "He that keepeth Israel shall neither slumber nor sleep," (Ps. 121:4); and yet whenever he sees us dumb and torpid, he withdraws as if he had forgotten us.

**Calvin, Institutes III.24.5 (Beveridge)** (the setup epigraph is the sentence beginning "Christ, then, is the mirror")
First, if we seek for the paternal mercy and favor of God, we must turn our eyes to Christ, in whom alone the Father is well pleased (Mt. 3:17). When we seek for salvation, life, and a blessed immortality, to him also must we retake ourselves, since he alone is the fountain of life and the anchor of salvation, and the heir of the kingdom of heaven. Then what is the end of election, but just that, being adopted as sons by the heavenly Father, we may by his favor obtain salvation and immortality? How much soever you may speculate and discuss you will perceive that in its ultimate object it goes no farther. Hence, those whom God has adopted as sons, he is said to have elected, not in themselves, but in Christ Jesus (Eph. 1:4); because he could love them only in him, and only as being previously made partakers with him, honor them with the inheritance of his kingdom. But if we are elected in him, we cannot find the certainty of our election in ourselves; and not even in God the Father, if we look at him apart from the Son. Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election. For since it is into his body that the Father has decreed to ingraft those whom from eternity he wished to be his, that he may regard as sons all whom he acknowledges to be his members, if we are in communion with Christ, we have proof sufficiently clear and strong that we are written in the Book of Life. Moreover, he admitted us to sure communion with himself, when, by the preaching of the gospel, he declared that he was given us by the Father, to be ours with all his blessings (Rom. 8:32). We are said to be clothed with him, to be one with him, that we may live, because he himself lives. The doctrine is often repeated, "God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life," (John 3:16). He who believes in him is said to have passed from death unto life (John 5:24). In this sense he calls himself the bread of life, of which if a man eat, he shall never die (John 6:35). He, I say, was our witness, that all by whom he is received in faith will be regarded by our heavenly Father as sons. If we long for more than to be regarded as sons of God and heirs, we must ascend above Christ. But if this is our final goal, how infatuated is it to seek out of him what we have already obtained in him, and can only find in him? Besides, as he is the Eternal Wisdom, the Immutable Truth, the Determinate Counsel of the Father, there is no room for fear that any thing which he tells us will vary in the minutest degree from that will of the Father after which we inquire. Nay, rather he faithfully discloses it to us as it was from the beginning, and always will be. The practical influence of this doctrine ought also to be exhibited in our prayers. For though a belief of our election animates us to involve God, yet when we frame our prayers, it were preposterous to obtrude it upon God, or to stipulate in this way, "O Lord, if I am elected, hear me." He would have us to rest satisfied with his promises, and not to inquire elsewhere whether or not he is disposed to hear us. We shall thus be disentangled from many snares, if we know how to make a right use of what is rightly written; but let us not inconsiderately wrest it to purposes different from that to which it ought to be confined.

**BSB Acts 27:22**
But now I urge you to keep up your courage, because you will not experience any loss of life, but only of the ship.

**BSB Acts 27:31**
But Paul said to the centurion and the soldiers, "Unless these men remain with the ship, you cannot be saved."

(The BSB file uses curly quotes; the stored text is folded to straight ones. The III.24.5 section contains the words "Book of Life" in the stored evidence only; sources/ is outside src/, so the banned-phrase scan never reads it and the epigraph quote does not contain them.)

## Verification Output

`npm run sources:check` (exit 0, no DIFF or MISSING):

```
OK bsb Acts 27:22
OK bsb Acts 27:31
NOTE inst chapter 22 cannot be split into sections (OCR numbering), so none of its sections can be cited
OK inst III.20.3
OK inst III.24.5
OK wcf 3.6
OK wcf 5.2
OK wcf 5.3
```

Idempotency, run after the Task 1 commit: `npm run sources:refresh > /dev/null && test -z "$(git status --porcelain -- sources)" && echo "refresh idempotent"` printed `refresh idempotent`.

Mutation (`maketh use of means` changed to `maketh use of the means` in src/content/questions.js, suite run, file restored, `git diff --quiet` confirmed): printed `mutation caught`. The failing line was `V3 wcf-5.3: the words "maketh use of the means, yet is free to work without, above, and against them, at his pleasure" are not in wcf 5.3`.

Full suite after Task 2: `npm test` gave **422 passed, 1 skipped (16 files)**, up from 377 passed, 1 skipped (15 files) after plan 04-01. The tracer gate (Task 1 `<verify>` only `<automated>` in end-of-phase mode) was re-run end to end after the commit: sources:check clean, `npx vitest run src/content src/game src/App.flow.test.jsx` 254 passed, refresh idempotent. Tracer verified end-to-end, then Task 2 began.

## TDD Record for Task 2

- **RED** (`7f6c849`): V8 and V9 were placeholder exports returning empty lists, the 23 negative controls and the bundle test were written. Command `npx vitest run --reporter=tap-flat src/content/verify.test.js src/build-output.test.js`, exit 1, 57 tests, 53 passed, 4 failed (the V8 and V9 targets). `gsd_run check tdd-red-evidence` returned `RED_EVIDENCE_OK` (reason `target_test_failed`, format tap). Semantic assessment: the target test ran and failed on the planned assertion (`lengthOffenders` must name wcf-5.3 for a 41-word quote; it returned an empty list), for the intended reason, not a load or fixture fault. The other 50 tests were green because they test checks V1 to V7 and V10, which already existed from Task 1.
- **GREEN** (`efe36b0`): V8 and V9 implemented; the same command passes 57 of 57.
- **REFACTOR:** none needed.
- The plan asked for one `test(04-02)` commit; RED/GREEN were split as the TDD reference prescribes. The RED commit message says "24 negative controls"; the real count is 23 (verified by counting the `it(` blocks in that describe).

## Files Created/Modified

- `scripts/fetch-sources.mjs` - SOURCE_SPECS, extractors, checks, refresh and `--check` modes
- `sources/registry.json`, `sources/extracts/wcf.json`, `sources/extracts/inst.json`, `sources/extracts/bsb.json` - generated evidence, never edited by hand
- `src/test-utils/sources.js` - fold-v1, matchQuote, loadSources, sectionOf (pure ASCII source)
- `src/test-utils/verify.js` - V1 to V10, BANNED_QUOTES, MAX_QUOTE_WORDS
- `src/content/verify.test.js` - real-content checks, 23 negative controls, fold and matchQuote tests
- `src/build-output.test.js` - bundle holds no registry url, hash or stored source text
- `src/content/questions.js` - `CITES.epigraph`
- `package.json` - `sources:refresh` and `sources:check` scripts only; dependencies unchanged

## Decisions Made

- Followed the plan's contracts for the registry, extract and check shapes.
- V5 additionally requires the registry to name the edition (wcf "1647" and "Schaff", inst "Beveridge", bsb "Berean Standard Bible"), so a registry edit cannot quietly change which edition a card claims.
- `sources:check` prints `NOTE` lines for chapters the extractor cannot split; they are information, not failures.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Research assumption about Schaff's italics is false in the pinned file**
- **Found during:** Task 1 (WCF extractor)
- **Issue:** RESEARCH and the plan say an `i` element inside a section's English text marks an American alteration. In the CCEL ThML, no English section text is italic anywhere in the Confession (only chapter titles are). The American differences appear instead in 26 footnotes that read "[Am. ed. ...]" (and "[Amer. ed. ...]"), while the printed English is the 1647 text. WCF 25.6 prints the Antichrist clause, which confirms the main text is 1647. So the italic test alone would be a gate that never fires.
- **Fix:** The extractor still flags italic section text `americanAlteration` (V5 refuses it). It also flags a section with an "Am. ed." footnote `americanVariantNoted`, which is information for the sign-off sheet and is not refused, because the 1647 wording is what players see. The WCF registry `notes` field states the finding. Sections 15.6, 16.4 and 21.5 carry the new flag; none of 3.6, 5.2 and 5.3 does.
- **Files modified:** scripts/fetch-sources.mjs, sources/registry.json
- **Verification:** extractor run over all 33 chapters; V5 negative control with a hand-added `americanAlteration` flag fails
- **Committed in:** c380699

**2. [Rule 3 - Blocking] WCF and Institutes extraction needed fixes the plan did not list**
- **Found during:** Task 1 (extractors)
- **Issue:** (a) Chapters V and XII print their first section without the numeral "I.", so chapter 5 had 0 sections and chapter 12 had 0. (b) The row right after "Chapter N." is always the title, but only chapter 1's title cell carries a center style. (c) Two footnote marks are `<sup>` elements that would have left a stray "&" in the text. (d) Institutes chapter 22 has OCR damage: its text runs section 2 into section 1 ("object of it2. That"), so no run of 11 sections exists; chapter 21's summary prints section 1 as "l.".
- **Fix:** skip the title row by position; accept an unnumbered first section; drop `<sup>` elements; skip a chapter whose text cannot be split to the summary's section count and report it as a NOTE, so none of its sections can be cited (emitting merged text would let a section 2 quote pass under locator 22.1). Chapter 21 splits correctly because its text run is the only run.
- **Files modified:** scripts/fetch-sources.mjs
- **Verification:** WCF chapter counts 33 chapters, 8 sections in chapter 3, 7 in chapter 5; Institutes 25 chapters; known-answer runs pass
- **Committed in:** c380699

**3. [Rule 1 - Bug] V7 rule contradicted the committed card 103**
- **Found during:** Task 1 (first run of the real-content assertions)
- **Issue:** The plan says cite segments must point at cites without a quote, but plan 04-01's card uses `bsb-acts-27-31` both as the verse block (it carries the quote) and as the reference `{ cite }` in the Acts paragraph.
- **Fix:** V7 lets a cite segment point at a cite that is also a card's `deeper.verse`; every other cite segment must still point at a cite without a quote, and a negative control covers that.
- **Files modified:** src/test-utils/verify.js
- **Verification:** V7 clean on real content; V7 control with `{ cite: 'wcf-5.3' }` fails
- **Committed in:** c380699

**4. [Rule 2 - Missing Critical] Edition names are checked, not only flags**
- **Found during:** Task 1 (V5 design)
- **Issue:** ACC-03 says WCF comes from the 1647 text in Schaff, Calvin from Beveridge and Scripture from the BSB. The plan's V5 checked only the flag and 25.6, so a registry edit could change the named edition without failing.
- **Fix:** V5 also requires the registry fields that name those editions (rules listed under Decisions Made), with a negative control.
- **Files modified:** src/test-utils/verify.js, src/content/verify.test.js
- **Verification:** control "registry that names the wrong edition" passes by failing V5
- **Committed in:** c380699 and 7f6c849

---

**Total deviations:** 4 auto-fixed (2 Rule 1, 1 Rule 2, 1 Rule 3)
**Impact on plan:** No scope change to the deliverables. Deviation 1 means the italics gate is a dormant safety net and the real ACC-03 protection is that the pinned file prints the 1647 text; the user should know this when reading the "American alterations refused" claim.

## Issues Encountered

- The Bash tool did not preserve backslash escapes in a heredoc-fed Node patch script; the script failed before writing anything and the edits were redone with the Edit tool.
- Edit-tool saves converted `src/content/questions.js`, `package.json` and `src/build-output.test.js` to LF working copies (they had been CRLF). The repository stores LF (`.gitattributes` `eol=lf`), so `git diff` shows only the intended lines.
- One stray no-op `sed -i` against `/dev/null` was typed during exploration (machine rule: never use `sed -i`); it touched no file.
- The final state commands (advance-plan through roadmap) exceeded the 120 s foreground limit once and ran in the background; all of them completed (exit 0).

## Known Stubs

None. Placeholder exports for V8 and V9 existed only in the RED commit and were replaced in the next commit.

## Open Item for the Next Plans

- Institutes III.22.x cannot be cited until the extractor can split that chapter (see deviation 2); plan 04-06 onward should avoid it or extend the extractor.
- ACC-01 and ACC-03 are still declared by sibling plans in this phase (the rights notes and refresh guide of 04-03 and the later batches), so only ACC-02 was marked complete at this plan's close.
- The paraphrase meanings on card 103 are for the user to confirm beside the section texts above at plan 04-05.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 04-03 can write `sources/README.md`, the rights notes and the refresh guide, and retire the old free-form `EPIGRAPH_SOURCE` and its test now that V10 exists.
- Plan 04-05's sign-off sheet can print the section texts above beside each paraphrase.
- No blockers.

## Self-Check: PASSED

- Created files exist: scripts/fetch-sources.mjs, sources/registry.json, sources/extracts/wcf.json, sources/extracts/inst.json, sources/extracts/bsb.json, src/test-utils/sources.js, src/test-utils/verify.js, src/content/verify.test.js.
- Commits exist on HEAD: c380699, 7f6c849, efe36b0 (`evaluation-scope --commits-only` lists them).
- `npm test`: 422 passed, 1 skipped; `npm run sources:check` clean; refresh idempotent; mutation caught.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
