# Phase 4: Hard Questions on the Special Spaces - Research

**Researched:** 2026-10-18
**Domain:** Question-card content schema, mechanical citation verifier, reading-level gate, and an overlay wired into a pure seeded reducer (React 19.3 / Vite 8.3 / Vitest 5.0, static GitHub Pages, public-domain source texts)
**Confidence:** HIGH on engine integration (prototyped in a scratch copy and run against the real suites), HIGH on source locations (every text below was opened this session), MEDIUM on readability accuracy, MEDIUM-LOW on the Catholic-source licensing call (see Open Questions)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Card on the board**
- **D-01:** The question card is an overlay centered on the board, with the board dimmed behind it. Phase 6 may turn it into a phone bottom sheet (LAY-01); keep the card a self-contained component so that change is local.
- **D-02:** Play waits while the card is open. Someone taps Continue, then the turn moves on. No auto-dismiss.
- **D-03:** On first view the card shows the space name, the question and the quip. The plain answer sits behind a "Show the answer" tap; "Go deeper" is collapsed until opened. (User chose this over showing the answer at once; it also gives Phase 5's quiz a natural place to sit between question and answer.)
- **D-04:** "Already asked" (QST-07) is tracked for the whole table, per game: once any pilgrim has landed on a space, every later landing on it that game, by anyone, shows only the quip and a "Show answer again" button. Nothing is remembered across games (PROJECT.md Out of Scope).
- **D-05:** Any landing on a character space asks its question, including a character card that moves the pilgrim backward. Character spaces are reachable only by character cards (`src/game/board.js:5`), so without this their six cards would never show.
- **D-06:** Already fixed by requirements, restated so the planner does not reopen them: a trap asks once on landing, not on each turn spent stuck (QST-08); a shortcut shows its card first and moves the pilgrim along the shortcut after Continue (QST-09).

**Quotation and verification**
- **D-07:** Each card's Go deeper quotes one or two short key phrases from a confession or theologian word for word. Everything else is plain-language paraphrase with section references. Every quoted phrase is a whitespace-normalized exact substring of a cached copy of its named public-domain edition (Pitfall 9); a phrase that does not match is shown without quotation marks as paraphrase, or cut.
- **D-08:** Each card quotes one key Bible verse in full in Go deeper, in BSB (roadmap note: BSB until Phase 7); other verses appear as references only. This keeps Phase 7's four-translation work at about one verse per card.
- **D-09:** A paraphrase is confirmed in two steps: the build checks that every cited section exists in the cached source text and has a verification record (ACC-01), and the sign-off file shows each paraphrase next to the actual text of the section it cites, so the user confirms the meaning. The model's own reading is never the check (Pitfall 9).
- **D-10:** Citations show to players as plain text (e.g. "WCF 5.3", "Calvin, Institutes III.20.3 (Beveridge)"). No links to sources on the card. Verse "read in context" links arrive with BIB-02 in Phase 7.

**Question line-up and voices**
- **D-11:** The 18 fixed questions are the research drafts F01 to F18 in `.planning/research/FEATURES.md` ("Question Bank", "Fixed slots"), one per space as listed there. The assignments are locked; the wording is polished at sign-off.
- **D-12:** Character voices split by kind. Brother Adam, Lady Geneva and Queen Wisdom (biblical or personified figures) speak their quip in the first person. Martin Luther, Augustine and John Knox are narrated in the third person (e.g. "Luther nails a note to the door: ..."), and any words inside quotation marks on their cards are real, located in a named public-domain edition, and verified under D-07. No invented quotation is attributed to a real person (QST-10).
- **D-13:** Comparison cards (QST-06) live on three home spaces: Castle of Rome states the Catholic position (Trent, Catechism of the Catholic Church), Martin Luther the Lutheran position (Book of Concord), Path of Election the Arminian position (Remonstrance and Arminian sources). Each tradition is stated from its own sources. Every other card is framed "What Reformed Christians say" only.
- **D-14:** The space keeps the name "Castle of Rome" and its icon. Its card does the reframing: a fair comparison in the Church's own words and a culture-level joke Catholics would tell themselves (ACC-08). Never the Mass, Mary, the pope as a person, or the WCF 25.6 "Antichrist" clause.

**Writing and sign-off**
- **D-15:** Tracer first. One card, Sea of Providence ("If God has already decided everything, why pray?"), goes end to end through the schema, verifier, overlay and the user's sign-off before any other card is written. The other 17 follow in themed batches: the 3 warm trap cards; the 6 character cards; the 2 shortcuts and 6 remaining landmarks. Each batch is a blocking human sign-off (the Phase 3 D-13 copy sign-off rule carries forward).
- **D-16:** Each batch is reviewed in a sign-off markdown file in the phase folder, following the pattern of `03-COPY-SIGNOFF.md`. For each card it shows every layer, each quote with the matched source text, each paraphrase beside the section text it cites, and the reading-level score. The user approves or edits in the file, and the file is committed with the work.
- **D-17:** Reading level (ACC-07) is a build test: a quip or plain answer scoring above grade 8 (Flesch-Kincaid) fails the build, unless the card carries a recorded exception the user approved at sign-off (long proper nouns like "Westminster" and "predestination" inflate scores).
- **D-18:** One release at the end. Cards stay unpushed until all 18 are signed off and the phase verifies, then a single push behind the user's explicit go-ahead. Players never see a board where only some special spaces ask questions.

### Claude's Discretion
- Content schema shape and file layout (e.g. where card records and verification records live), provided quote text and citation are one atomic record (Pitfall 9) and copy stays out of game modules (Phase 3 pattern: `src/content/copy.js` imports nothing, game modules never import copy).
- Where the cached public-domain source texts live, how they are fetched and pinned, and the whitespace-normalization rules for the substring match. Keep them out of the shipped app bundle unless a card renders them.
- How the overlay state fits the existing reducer and engine (`src/game/engine.js` `reducer`), and how the shortcut move is deferred until after Continue, provided the Phase 3 characterization suite (`src/App.characterization.test.jsx`, `src/__fixtures__/legacy-trace.json`) and seeded replay keep passing: card draws and final positions must be unchanged.
- Readability formula details beyond the grade-8 threshold, and how exceptions are recorded.
- Tone-rule checks for the warm trap cards (Slough, Dark Night, Valley) and ACC-08 Catholic ribbing, within the Voice rules in FEATURES.md.
- Exact wording of every quip, answer, Go deeper and discussion prompt, subject to D-15 sign-off. Research quips (FEATURES.md "Sample quips") are a starting point, not decisions.
- Test environment stays Vitest node with `renderToString`; no jsdom (user declined it in Phase 2).

### Deferred Ideas (OUT OF SCOPE)
- Links from citations to online sources: not chosen (D-10); verse context links come with BIB-02 in Phase 7.
- A setup switch for quips-only fast games: offered, not chosen.
- Renaming Castle of Rome: offered, not chosen (D-14).
- Short "Others say" notes on every card where traditions differ: offered, not chosen (D-13).
- Reviewed todo (not folded): 2026-09-29 Game-feel UI pass with Fable 5.1; stays deferred until after Phase 6.

Not in this phase (CONTEXT domain boundary): new generic question spaces, the pool and the one-in-three density (Phase 5), quiz mode (Phase 5), phone bottom sheet, Large text and projector layout (Phase 6), the translation picker and offline Bible text (Phase 7).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| QST-02 | Each of the 18 named, trap, shortcut and landmark spaces shows its own themed question | Board indices confirmed in `src/game/board.js:5-8`; mapping F01..F18 to indices in "Question line-up"; engine hangs the overlay off the landing branch (Pattern 1) |
| QST-05 | Quip, plain 2-3 sentence answer, expandable Go deeper with citations and a discussion line | Content schema (Pattern 2); `QuestionCard` split into a pure view plus a stateful container so `renderToString` can test every state (Pattern 6) |
| QST-06 | "What Reformed Christians say" framing; Catholic, Lutheran, Arminian positions from their own sources | Comparison blocks on spaces 118, 42, 85 backed by Trent (Waterworth), Small Catechism and Formula of Concord Epitome (Schaff), Remonstrance (Schaff); CCC handled as paraphrase-only (Source Editions, Open Question 2) |
| QST-07 | Second landing on an asked fixed space shows quip plus "Show answer again" | `asked` map in reducer state, `question.again` flag (Pattern 1) |
| QST-08 | Trap asks once on landing, not on each turn stuck | `stillTrapped` branch returns before any landing logic (`src/game/engine.js:51-55`), so it never opens a card; engine test listed in Validation Architecture |
| QST-09 | Shortcut shows its card, then moves the pilgrim | Deferred move in a new `CONTINUE` action; prototype keeps all 180 recorded games identical (Pattern 1) |
| QST-10 | Six character spaces speak in character; no invented quotation attributed to a real person | Voice field per card, `{quote: id}` segments as the only way a double quote reaches the screen, misattributed-quote denylist (Pattern 5) |
| ACC-01 | Every quotation and citation has a verification record; build fails if missing | Registry plus extract files plus verifier checks V1-V10 (Pattern 3) |
| ACC-02 | Public-domain quotations checked by exact substring match | `fold()` plus ordered-run matcher, proven in a scratch run including negative controls (Code Examples) |
| ACC-03 | Named public-domain editions | Source Editions table: Schaff vol. III for WCF 1647, Dort, Heidelberg, Formula Epitome, Small Catechism, Remonstrance; Beveridge; Waterworth; NPNF via CCEL; BSB. Luther (Cole) is not resolvable today (Open Question 1) |
| ACC-07 | Quips and plain answers at about grade 6-8; heavy topics warm | FK gate with counter benchmark, rounded-score rule, exception record, tone lexicon (Patterns 4 and 5) |
| ACC-08 | Satire aimed at Calvinists; good-natured Catholic ribbing; Catholic teaching never misstated | Ribbing denylist, Catholic claims must carry Trent/CCC cites, sign-off shows each claim beside the Church's text (Pattern 5) |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

Project `.claude/CLAUDE.md` and the user's global `CLAUDE.md` both apply; none contradicts a recommendation below.

- GSD workflow: file-changing work starts through a GSD command (`/gsd-execute-phase` for planned phase work). This research touched only the scratchpad and this file.
- Keep React + Vite; no TypeScript, no CSS framework, inline styles in `src/App.jsx`; Vitest in the node environment with `renderToString`, no jsdom (CONTEXT discretion, Phase 2 decision).
- Copy discipline: `src/content/copy.js` imports nothing; game modules never import content (enforced by `src/content/copy.test.js:55-75`).
- Guard layers already live: `src/test-utils/bannedPhrases.js`, `src/content/copy.test.js`, `src/content/sourceScan.test.js`, `src/build-output.test.js`. New card text is scanned by layers 2 and 3 automatically (see Pitfall 3).
- Global rules that apply to every file written in this phase, including card text and generated sign-off sheets: no em-dashes, ASCII straight quotes and apostrophes only, none of the banned AI-isms listed in the global CLAUDE.md "Word choice" section.
- Machine rules: never `sed -i` (use Edit/Write or Node scripts); never run `find`, `ls -R` or `grep -r` rooted at `/` or a drive root; do not commit, push or amend unless asked (D-18 makes the single push an explicit user go-ahead).
- Repo files mix line endings: `src/App.flow.test.jsx` is CRLF, `src/game/engine.js` is LF, `src/App.jsx` is mixed. Edits that match multi-line strings must tolerate `\r?\n` (this bit the scratch prototype once).

## Summary

The phase has three independent hard parts, and all three are now de-risked. (1) **Engine integration.** A new turn state `ts: 'question'`, an `asked` map, a `question` record and a `CONTINUE` action fit the existing reducer in about 30 changed lines. I prototyped it in a scratch copy of the repo (node_modules junctioned, nothing in the real tree touched): with the engine change, a stub `QuestionCard` in `App.jsx`, and a one-line "settle" step added to the four test drivers, 13 of 14 test files pass unchanged in behavior, including `App.characterization.test.jsx` (180 recorded games, curated traces, screen text, pinned quirks) and `engine.replay.test.js`. Only four tests in `src/game/engine.test.js` fail, and all four assert the old immediate shortcut move or the old `ts: 'next'` after a special landing, which are the intended behavior changes. Card draws, final positions, log lines and messages are unchanged because the shortcut message and log line are emitted at `CONTINUE` and the drivers fold `CONTINUE` into the draw step.

(2) **Source texts.** One public-domain edition covers most of what the cards cite: Philip Schaff, *The Creeds of Christendom*, vol. III (CCEL, "Rights: Public Domain"). It contains the Westminster Confession as the 1647 text with the American alterations marked in italics (closing the "re-check against 1646/1647" gap, and giving a mechanical way to detect an American-revision section), the Canons of Dort in English, the Heidelberg Catechism (German/English), the Formula of Concord Epitome with Article XI on election, Luther's Small Catechism, and the Five Arminian Articles in English. Calvin (Beveridge), Trent (Waterworth 1848), Augustine (NPNF via CCEL) and the BSB are all fetchable from stable URLs and were opened. Two things are not available as clean public-domain text: Luther's *Bondage of the Will* in Cole's translation (CCEL has Atherton's 1931 edition; archive.org has noisy Google OCR of 1823), and the Catechism of the Catholic Church (copyrighted; paraphrase with a manual record only).

(3) **Verifier and gates.** Verification is an atomic cite record (source id, locator, optional quote) checked against a committed excerpt cache under a new top-level `sources/` folder (not in `src/`, not in `public/`, so it never reaches the bundle or the service worker precache). A tiny `fold()` plus ordered-run matcher was run in a scratch file and correctly passes real quotes and fails a one-word change and a case change. Flesch-Kincaid needs only a formula plus a syllable counter; I benchmarked the `syllable` package (112 of 126 gold words) against an in-repo heuristic (106 of 126) and both leave roughly 0.7 grade of noise on real sentences, so the gate must print its score and rely on the sign-off exception path rather than claim exactness.

**Primary recommendation:** Build the verifier, `sources/` cache, reducer change and the pure `QuestionView` first (Wave 0), prove them on the Sea of Providence tracer with WCF 3.6/5.2/5.3, Calvin III.20.3 and BSB Acts 27:22/27:31 (all texts verified verbatim below), and generate every sign-off sheet from the same data with a script so the user reviews exactly what ships.

## Architectural Responsibility Map

This app is a static client; there is no API tier. Tiers here are the real seams in the repo.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| "Is this a first or repeat landing; is a card open; is a shortcut move pending" | Game engine (`src/game/engine.js`, pure reducer) | none | Must be seeded, replayable and reset by Play Again (CONTEXT code insights); the engine imports no text |
| Which question belongs to a space, all wording, all citations | Content data (`src/content/questions.js`, imports nothing) | none | Phase 3 pattern: copy outside game modules, merged in the view by space index |
| Overlay rendering, reveal and disclosure state | Browser view (`src/QuestionCard.jsx`, local `useState`) | `App.jsx` mounts it | Reveal and Go-deeper state is per card instance and must not enter the engine (Phase 5 quiz will sit between question and answer) |
| Verification of quotes, citations, reading level, tone | Build/test tier (Vitest under `npm test`) | CI (`deploy.yml` already runs `npm test` before build) | A failing test blocks the deploy, which is how ACC-01/02/07 become "the build fails" |
| Fetching and extracting source texts | Dev script tier (`scripts/fetch-sources.mjs`, run by hand, needs network) | none | CI must stay offline and deterministic, so it reads only committed excerpts |
| Cached source evidence (excerpts, registry, pins) | Repo data folder `sources/` (not bundled) | none | D-07 and Claude's Discretion: out of the shipped bundle unless a card renders it |
| Human sign-off of every layer | Generated markdown in the phase folder (`scripts/signoff.mjs`) | the user | D-16; generated from data so it cannot drift from what ships |

## Standard Stack

### Core (already installed; no new runtime dependency)

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react / react-dom | 19.3.0 | Overlay component | Installed [VERIFIED: `npm ls --depth=0`, 2026-10-18] |
| vite | 8.3.1 | Build; `sources/` is never imported so it is never bundled | Installed [VERIFIED: `npm ls`] |
| vitest | 5.0.2 | Verifier, readability, tone, engine and flow tests under `npm test` | Installed [VERIFIED: `npm ls`]; registry shows 5.0.5 available, upgrading is out of scope |
| Node | 24.15.0 local, `>=22.12.0` engines | Fetch/extract script uses built-in `fetch`, `node:fs`, `node:crypto`; no dependency | [VERIFIED: `node --version`; `package.json` engines] |

### Supporting (optional)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| syllable | 5.0.1 (devDependency, ESM-only, MIT) | Dictionary-backed syllable estimate for the readability gate | Recommended if the planner wants fewer homegrown rules. Benchmark: 112 of 126 gold words correct vs 106 of 126 for an in-repo heuristic. Both are approximate; wrap with a domain override table either way [VERIFIED: scratch benchmark 2026-10-18; CITED: github.com/words/syllable README] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `syllable` | In-repo 40-line counter plus override table | Zero new packages (matches "minimal dependency footprint"); about 5 points lower on my gold list; needs its own gold-word unit test. Either is acceptable; pick one and test the counter against a gold list |
| `flesch-kincaid` package | The formula in 6 lines | The package only applies the formula to counts; no value over the formula |
| `text-readability` | none | Seam verdict SUS (no source repository); do not use |
| An XML parser dependency for ThML | Targeted regex over pinned, committed-hash input | The input is a fixed 6 MB file whose structure I inspected; extraction runs by hand and is checked by section-count invariants. A parser adds a dependency for a script that runs a few times |
| Native `<dialog>` + `showModal()` | Hand-rolled focus trap and `inert` | Native dialog gives focus containment, top layer and Escape handling for free. It cannot be exercised without a DOM, so keep the tested surface in the pure view [ASSUMED browser support: current evergreen browsers] |

**Installation (only if `syllable` is chosen):**
```bash
npm install --save-dev syllable@5.0.1
```
Gate the install behind a `checkpoint:human-verify` task, because I found the package from training knowledge before the seam and the README confirmed it (see audit).

**Version verification:** `npm view syllable version` returned 5.0.1, modified 2022-11-02, dependencies `@types/pluralize`, `normalize-strings`, `pluralize`; no `postinstall` script [VERIFIED: npm registry].

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| syllable | npm | latest release 2022-11-02 | 33,369/wk | github.com/words/syllable | OK | Approved if chosen; optional; add `checkpoint:human-verify` before install |
| pluralize (dep of syllable) | npm | 2019-05-25 | 23,423,991/wk | n/a in seam output | OK | Transitive |
| normalize-strings (dep of syllable) | npm | 2021-02-17 | 35,278/wk | n/a in seam output | OK | Transitive |
| @types/pluralize (dep of syllable) | npm | 2023-11-07 | 2,406,773/wk | n/a in seam output | OK | Transitive |
| flesch-kincaid | npm | 2022-11-01 | 1,707/wk | github.com/words/flesch-kincaid | OK | Not needed; formula is trivial |
| text-readability | npm | 2025-03-06 | 12,793/wk | none | SUS | Not used. Flagged: no source repository |

**Packages removed due to SLOP verdict:** none.
**Packages flagged SUS:** text-readability (not recommended; if anyone proposes it, insert `checkpoint:human-verify`).
Verdicts come from `gsd_run query package-legitimacy check --ecosystem npm ...` [VERIFIED: seam, 2026-10-18]. No `postinstall` script on any of them.

## Source Editions (answers "open the texts; do not assume")

Everything in the "Opened" column was fetched with `curl` on 2026-10-18 into the scratchpad and read, not summarized by a model. Raw-file sizes and the first 16 hex characters of SHA-256 are recorded so an executor can spot drift; CCEL regenerates files, so a hash change is a prompt to re-diff the extracts, not by itself a failure.

| Id | Edition to name on the card and in the registry | Rights | Pinned fetch URL | Format and extraction notes | Opened and verified |
|----|--------------------------------------------------|--------|------------------|------------------------------|---------------------|
| `wcf` | Westminster Confession of Faith, English text of the 1647 second edition ("The Humble Advice ... Printed at London; and reprinted at Edinburgh by Evan Tyler ... 1647"), spelling and punctuation modernized, in Philip Schaff, *The Creeds of Christendom*, vol. III (1877; CCEL print basis 1889 Baker reprint) | Public domain (CCEL header "Rights: Public Domain"; Schaff d. 1893) | `https://www.ccel.org/ccel/s/schaff/creeds3.xml` (ThML, 6,107,301 bytes, sha256 `756adf1ddd466d23...`) | ThML `div3` id `iv.xvii.ii`, titled "The Westminster Confession of Faith, A.D. 1647. With the American Alterations." English cells are `<td>` without `lang="LA"`; Latin cells carry `lang="LA"`. A section is often split across two cells at a page break, so join cells until the next section numeral. Proof texts sit in `<note>` and must be dropped. **Schaff's header says American-revision changes "are inserted in their proper places, and marked by italics. Minor changes are indicated in footnotes."** So any cited section whose cell contains `<i>` (other than a chapter title) is an American alteration and must fail the verifier (closes the chapter 20/23/25/31 gap mechanically). Do not parse the plain-text export: it interleaves the Latin column mid-sentence (for example 25.6 reads "nor can the Pope of Rome, in any VI. Ecclesiae caput ... sense be head thereof") | WCF 3.6, 5.2, 5.3, 25.2 text read in the cells. A first naive numeral-reset parser I tried miscounted chapters (34 instead of 33, with chapter 1 split) for two reasons seen in the cells: some Latin cells lack the `lang="LA"` attribute (cell 5 begins "II. <i>Sacrae Scripturae, nomine, seu Verbi Dei scripti ...</i>", with a ligature), and chapter 1 includes a table of Bible book names ("Genesis.", "Ecclesiastes.", ...). The executor must drop those cells (skip cells whose text is mostly italic Latin, and the book-list table) and validate the result by chapter count (33) and per-chapter section counts |
| `dort` | Canons of Dort, English text in Schaff vol. III (Schaff calls it 'the English abridgment, as adopted by the Reformed Dutch Church in America'; the scan shows every article of all four Heads, and I did not find the Rejection of Errors in English, which is an inference from the headings I listed) | Public domain | same file, `div2` id `iv.xvi` | In the plain-text export each article starts "Art. N." under "FIRST HEAD OF DOCTRINE", "SECOND HEAD", "THIRD AND FOURTH HEADS", "FIFTH HEAD". Known OCR artifact: III/IV Art. 3 prints "neither able nor willing'" with a stray apostrophe. Validate by article counts I:18, II:9, III/IV:17, V:15 (last article numbers seen in the scan) | III/IV Art. 3 and Head II Arts. 3-5 read |
| `hc` | Heidelberg Catechism, German with parallel English, in Schaff vol. III | Public domain | same file, `div2` id `iv.vi` | Parallel German and English text (the ThML markup of this div was not inspected; confirm the English-cell selector while writing the extractor). Q26 English reads "that whatever evil he sends upon me in this vale of tears, he will turn to my good". **Do not use** the standalone CCEL page `https://www.ccel.org/creeds/heidelberg-cat.html`: it names no translator or rights and its wording differs ("make whatever evils he sends upon me, in this valley of tears turn out to my advantage") | Q1, Q26, Q27 read in the plain-text export |
| `fc` | Formula of Concord, Epitome, Art. XI "Of the Eternal Predestination and Election of God", Schaff's "new English translation made for this work from the German and Latin compared" | Public domain | same file, `div2` id `iii.iv` | Article XI sections I-VIII English read; XI.4 reads "But the predestination or eternal election of God extends only to the good and beloved children of God, and this is the cause of their salvation." The Solid Declaration is omitted from Schaff | Read |
| `sc` | Luther's Small Catechism, Schaff vol. III English | Public domain | same file, `div2` id `iii.iii` | Creed, Third Article: "I believe that I can not, by my own reason or strength, believe in Jesus Christ my Lord, or come to him; but the Holy Ghost has called me through the Gospel, enlightened me by his gifts, and sanctified and preserved me in the true faith". Note "can not" is two words | Read |
| `remon` | The Five Arminian Articles (Remonstrance, 1610), English translation made for Schaff's edition | Public domain | same file, `div2` id `iv.xv` | Art. I English: "That God, by an eternal, unchangeable purpose in Jesus Christ his Son, before the foundation of the world, hath determined, out of the fallen, sinful race of men, to save in Christ, for Christ's sake, and through Christ, those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith, through this grace, even to the end". Text runs Dutch, Latin, English in sequence and the plain-text export interleaves them (ThML markup not inspected; confirm the selector while writing the extractor) | Art. I and II read |
| `inst` | Calvin, *Institutes of the Christian Religion*, trans. Henry Beveridge (Calvin Translation Society, 1845), CCEL | Public domain (CCEL header "Rights: Public Domain", "Beveridge, Henry (Translator)") | `https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt` (4,618,688 bytes, sha256 `b527a27e234bc4a8...`) | Plain text. "BOOK THIRD." heading at line 22065 and "BOOK FOURTH." at 41576; "CHAPTER 20." at line 35022 is Book III and the next "CHAPTER 20." at 60291 is Book IV, so chapter numbers repeat in every Book and Book III must be parsed by its line range; sections appear as "N. text". Strip footnote markers such as "[463]". Phase 3 already matched III.24.5 here (`EPIGRAPH_SOURCE`, `src/content/copy.js:185-194`) | III.20.3 and III.24.5 read: "Those who argue thus attend not to the end for which the Lord taught us to pray. It was not so much for his sake as for ours." |
| `trent` | Canons and Decrees of the Council of Trent, ed. and trans. J. Waterworth (London: Dolman, 1848) | Public domain | Decree chapters: `https://history.hanover.edu/texts/trent/CT06D1.html`. Chapters and canons together: `https://www.papalencyclicals.net/councils/trent/sixth-session.htm` | Hanover's index page states "Ed. and trans. J. Waterworth (London: Dolman, 1848)". The papalencyclicals page carries "[Page 40]" style markers inside sentences (strip them) and has the canons. Hanover is plain wrapped text (whitespace normalization handles it) | Session VI ch. XII ("except by special revelation, it cannot be known whom God hath chosen unto Himself"), canon IV, canon XVI, canon XVII ("predestined unto evil") read |
| `aug` | Augustine in *Nicene and Post-Nicene Fathers*, series 1 (Schaff, ed., 1886-87), via CCEL: vol. 5 *Anti-Pelagian Writings*, vol. 1 *Confessions and Letters* | Public domain (CCEL "Rights: Public Domain") | `https://www.ccel.org/ccel/schaff/npnf105/cache/npnf105.txt` (3,756,609 bytes, `bf3dd167062eb4e9...`) and `.../npnf101/cache/npnf101.txt` (3,902,123 bytes, `210006964fc4eaae...`) | Strip bracketed footnote numbers like "[877]". Predestination of the Saints: "between grace and predestination there is only this difference, that predestination is the preparation for grace, while grace is the donation itself". Confessions X.29: "Give what Thou commandest, and command what Thou wilt." **Prefer CCEL over New Advent**: New Advent's copy says "Revised and edited for New Advent by Kevin Knight" and prints "Give what You command, and command what You will", a modernized text that would fail a match against the 1887 edition | Both sentences read in CCEL |
| `bsb` | Berean Standard Bible | Public domain: file header "This text of God's Word has been dedicated to the public domain."; licensing page "officially placed into the public domain as of April 30, 2023" | `https://bereanbible.com/bsb.txt` (4,331,393 bytes, `2ac3af1de52d4e68...`) | Tab-separated lines "Book C:V<TAB>text" under a 3-line header; text uses curly quotes (U+201C/U+201D) so `fold()` is required. Acts 27:22 "But now I urge you to keep up your courage, because you will not experience any loss of life, but only of the ship." and Acts 27:31 "But Paul said to the centurion and the soldiers, "Unless these men remain with the ship, you cannot be saved."" | Read |
| `ccc` | Catechism of the Catholic Church, English, vatican.va | **Copyrighted** (vatican.va CCC pages carry "Copyright (c) Libreria Editrice Vaticana") | `https://www.vatican.va/content/catechism/en/part_one/section_two/chapter_three/article_12/iv_hell.html` | CCC 1037, paraphrased, text not reproduced because it is copyrighted: nobody is predestined by God to hell; ending there takes a deliberate, unrepented turn away from God in grave sin that lasts to the end. Do not cache the text in this public MIT repo and do not put it in quotation marks. Use as a reference-only cite with a manual record (Open Question 2). The same teaching is available as a public-domain quote from Trent canon XVII | Read |
| `summa` | Aquinas, *Summa Theologiae*, Fathers of the English Dominican Province | Translation public domain; New Advent adds "Online Edition Copyright 2017 by Kevin Knight" on its presentation | `https://www.newadvent.org/summa/1023.htm` | I q.23 a.3 "Whether God reprobates any man?" answers "God does reprobate some" and frames it as permitting defects. Optional: D-13 does not require Aquinas. If used, treat as Wave-2 and check New Advent for editorial changes first | Read |
| Luther, *Bondage of the Will* (Cole) | **Unresolved** | See below | none acceptable today | CCEL `https://www.ccel.org/ccel/luther/bondage.html` is Henry Atherton's edition (Sovereign Grace Union, 1931; preface: "Cole's translation has been used with slight alterations from Vaughan"), so it is not Cole's text and its 1931 editorial changes may still be under copyright. archive.org has Google scans of Cole 1823 (for example `martinlutheronb00colegoog`, `bondagewill00colegoog`, `bub_gb_4CkBAAAAQAAJ`), but the OCR is too noisy to substring-match: a sample line reads "gE> oyer to'the Beotimfflits of the sceptics, if the invio- lafale authority of the holy soiptures" | Read |

### Rejected or unusable sources (so nobody re-tries them)
- `https://www.ccel.org/creeds/westminster-confession.html` returns a CCEL "Page Not Found".
- Wikisource "Confession of Faith Ratification Act 1690" has the unrevised confession but with punctuation stripped ("GOD in his ordinary providence maketh use of means yet is free to work without above and against them at his pleasure"), so quotes from it would not read as the Confession reads anywhere else. Wikisource's 1946 Carruthers transcription of the 1646 manuscript is a modern editor's work (rights unclear). Neither is needed once Schaff is used.
- OPC/American-revision WCF pages: the 25.6 text there omits the Antichrist clause (Pitfall 9), so they are the wrong edition for ACC-03.
- Project Gutenberg: searches for "westminster confession of faith", "heidelberg catechism" and "bondage of the will" returned no matching books.

### Pinning and caching design (recommended)
- New top-level folder `sources/`, outside `src/` and `public/` so Vite never bundles it and Workbox never precaches it. Vitest's `include` is `src/**/*.test.{js,jsx}` (`vite.config.js`), so tests live in `src/` and read `sources/` through `node:fs`, exactly as `src/content/sourceScan.test.js` reads the repo root.
- `sources/registry.json`: one entry per source id with `work`, `edition` (the string shown in the sign-off), `translator`, `year`, `rights` (`public-domain` or `copyrighted`), `url`, `retrievedOn` (ISO date), `rawSha256`, `rawBytes`, `extractor` id, and `label` (the on-card prefix, for example "WCF"). Missing field = test failure (ACC-01).
- `sources/extracts/<id>.json`: `{ "sections": { "<locator>": { "text": "...", "checkedOn": "YYYY-MM-DD", "flags": [] } } }`, containing only the sections the cards cite, whitespace collapsed to single spaces, footnote markers and page markers removed, and `flags` such as `americanAlteration`. Excerpt-level caching keeps the repo small (a few hundred KB) while still being the exact text of the cited section, which is also what the D-09 sign-off sheet prints beside each paraphrase. Do not hash the committed excerpts (git `autocrlf` rewrites files); hash only the raw downloads.
- `scripts/fetch-sources.mjs` (`npm run sources:refresh`, manual, network): downloads the pinned URLs, records `rawSha256`, runs one extractor per source, fails loudly if a requested locator does not exist upstream (this is the "section exists" check at the source), and rewrites `sources/extracts/*.json`. A second mode (`sources:check`) re-downloads and compares extracts without writing. Neither runs in CI.
- `sources/README.md`: the repo is public and MIT-licensed (`gh repo view`: visibility PUBLIC, license mit). State that the excerpts are public-domain works, not MIT-licensed by this project, and list each source's rights line, so Pitfall 5 (notice placement) is handled.
- Copyrighted sources (`ccc`) have a registry entry with `rights: "copyrighted"`, no extract text, and a manual record (`{ "checkedOn": ..., "how": "manual", "note": ... }`). The verifier forbids a `quote` on any cite whose source is not `public-domain`.

## Architecture Patterns

### System Architecture Diagram

```
 DEV / BUILD (offline in CI)                           RUNTIME (browser)
 ---------------------------                           -----------------
 scripts/fetch-sources.mjs  --network-->  CCEL, Hanover, bereanbible, ...
        | extract + record sha256
        v
 sources/registry.json  +  sources/extracts/*.json      (never bundled)
        |                          |
        |   read by Vitest         |
        v                          v
 src/content/*.test.js  <-- reads --  src/content/questions.js  (CITES + QUESTIONS, data only)
   verifier V1-V10                         |  imported by
   readability, tone, QST-10 guards        v
   engine/flow/characterization      src/QuestionCard.jsx  <--props--  src/App.jsx
        |                                   ^   (pure QuestionView + stateful shell)      |
 npm test (blocks deploy.yml) --------------+                                            | dispatch
                                                                                          v
 pilgrim draws -> DRAW -> engine.draw():                                          src/game/engine.js
   color/character card -> move -> special space?                                  (pure reducer, seeded)
        no  -> ts 'next' ---------------------------------------> [Next Pilgrim]
        yes -> asked[to]? again flag; ts 'question'; question={at,again,to?}
              (shortcut: pilgrim stays on the shortcut space)
                    |
        App mounts QuestionCard(question) over the dimmed board
          first landing: name + question + quip ; [Show the answer] ; [Go deeper]
          repeat landing: name + quip ; [Show answer again]
                    |
              [Continue] -> CONTINUE: apply deferred shortcut move + 'shortcut' event
                    -> ts 'next' -> [Next Pilgrim] -> NEXT (turn passes)
```

### Recommended Project Structure
```
sources/                      # NEW, not bundled; evidence for the verifier
  README.md                   # rights notes; repo is public MIT
  registry.json               # editions, urls, rights, sha256, labels
  extracts/                   # one JSON per source id, cited sections only
scripts/
  fetch-sources.mjs           # NEW, manual, network; extractors per source
  signoff.mjs                 # NEW, prints the D-16 sheet from data
src/
  content/
    questions.js              # NEW data: CITES + QUESTIONS keyed by space index; imports nothing
    questions.test.js         # NEW shape, 18-space coverage, voice, tone, QST-10
    verify.test.js            # NEW verifier V1-V10 and negative controls
  game/engine.js              # CHANGED: asked, question, CONTINUE (Pattern 1)
  QuestionCard.jsx            # NEW: pure QuestionView + stateful shell
  QuestionCard.test.jsx       # NEW: renderToString of every view state
  test-utils/
    sources.js                # NEW: fold(), matchQuote(), loadSource()
    readability.js            # NEW: fkGrade(), syllable counter + overrides
    readability.test.js       # NEW: gold-word and gold-sentence tests
docs/SOURCES.md               # NEW: how to refresh and what a mismatch means
```
`copy.js` gains only short UI labels (for example the button words) as plain string exports; the card content does not go into `copy.js` (Pitfall 4).

### Pattern 1: Engine integration (prototyped, then run against the real suites)

**What:** Add one turn state, two state fields and one action. All edits are in `src/game/engine.js`.
**State shape today** [VERIFIED: `src/game/engine.js:19`]: `return { phase: 'setup', players: [], deck: [], di: 0, cur: 0, card: null, ts: 'draw', stuck: {}, winner: null, rng: 0, seed: null, events: [] };` and the reducer cases are `'START'`, `'DRAW'`, `'NEXT'`, `'RESET'` [VERIFIED: `src/game/engine.js:106-118`]. The shortcut branch to change is [VERIFIED: `src/game/engine.js:80-83`]: `if (landed.type === 'shortcut' && card.type !== 'location') { events.push({ type: 'shortcut', player: who, at: to, to: landed.to }); return done({ players: placed(state.players, landed.to), ts: 'next' }); }`.

**Behavior:**
1. `initialState()` and `start()` add `asked: {}` and `question: null`. `RESET` keeps its current shape (it spreads the old state; `START` rebuilds everything), so "asked" clears on Play Again exactly like `stuck` does.
2. `draw()`, after the win check, computes `special = landed.type !== 'normal'`. That covers `named`, `dot`, `shortcut`, `landmark`; `final` never reaches here because `to >= FINAL_IDX` returned first.
3. `again = special && state.asked[to] === true`; `asked` gains `[to]: true`.
4. Shortcut landing (non-location card): push `{ type: 'land', player, at }`, place the pilgrim **on the shortcut space**, set `ts: 'question'`, `question: { at: to, again, to: landed.to }`. The old `shortcut` event is no longer emitted here.
5. Trap landing: unchanged events (`move`, `trap`), `stuck` set as today, plus `ts: 'question'`, `question: { at, again, to: null }`.
6. Any other special landing (`named`, `landmark`): unchanged events, `ts: 'question'`, `question: { at, again, to: null }`. A character card onto the pilgrim's own space ('nowhere') still emits `jump` then `land`, so it opens a repeat card; that matches D-05 ("any landing").
7. `CONTINUE` (new, valid only when `phase === 'play' && ts === 'question' && question`): if `question.to !== null`, move the current pilgrim to `question.to` and push `{ type: 'shortcut', player, at, to }`; then `ts: 'next'`, `question: null`.
8. `next()` returns the state unchanged while `ts === 'question'`, so a stray `NEXT` cannot skip a card.
9. The `stillTrapped` branch returns before any of this (`src/game/engine.js:51-55`), which is why QST-08 holds with no extra code, and why a trapped pilgrim who draws a character card never "lands" on it.
10. Shortcut destinations 60 and 97 are plain spaces (not in `NAMED_IDX`, `DOT_IDX`, `SHORTCUT_IDX` or `LANDMARK_IDX`), so a deferred move never needs a second card. Pin this with a one-line test.

Board constants for the 18 spaces, verbatim [VERIFIED: `src/game/board.js:5-8`]:
`export const NAMED_IDX = [8, 24, 42, 74, 90, 108];`
`export const DOT_IDX = { 35: 'orange', 65: 'blue', 98: 'green' };`
`export const SHORTCUT_IDX = { 48: 60, 85: 97 };`
`export const LANDMARK_IDX = [17, 55, 70, 80, 103, 118, 127];`
That is 6 + 3 + 2 + 7 = 18, and `SPACE_TEXT` in `src/content/copy.js:9-34` has the same 18 keys (checked by `copy.test.js:80-86`).

**Why no new log lines or messages:** the characterization suite compares per-step log lines and messages. The shortcut message and log line were produced by the `shortcut` event; they are now produced by the same event at `CONTINUE`. The draw step now also logs a `land` message for the shortcut space (message only, no log line, because `narrate('land')` returns `log: null`). After the driver folds `CONTINUE` into the draw step, the step's last message is still the shortcut message and its log lines are still `[move line, shortcut line]`.

**Test-driver changes required (all four are the same idea: "settle" a question before recording the step).** Verified by running the full suite in a scratch copy:

| File | Where | Change |
|------|-------|--------|
| `src/game/engine.replay.test.js` | `playGame`, line 44 `s = reducer(s, { type: s.ts === 'draw' ? 'DRAW' : 'NEXT' });` | After it: `if (s.ts === 'question') s = reducer(s, { type: 'CONTINUE' });` before `out.push(structure(s))` |
| `src/App.characterization.test.jsx` | `playGame` loop (lines 136-153), after `tree = render(App)` and before the `trees.firstDraw` capture | Find the card by props, `find(tree, e => typeof e.type === 'function' && 'onContinue' in e.props)`, call `props.onContinue()`, `tree = render(App)` |
| `src/App.flow.test.jsx` | `playToEnd` (lines 77-94) | Same find-and-continue after each draw; without it `cardView(tree).props.onDraw` is undefined, no "Next Pilgrim" button exists, and the loop returns early as if the game ended |
| `src/game/engine.test.js` | `playOut` line 59 and the purity loop near line 447 | Map `s.ts === 'question'` to `CONTINUE` |

Four tests in `engine.test.js` must be rewritten because they assert the old behavior: "a character card naming the pilgrim's own space logs 'nowhere' and lands there" (asserts `ts: 'next'`, line 221), "landing on 48 by a color card ends on 60 with a shortcut event" (lines 286-295), "landing on 85 ends on 97" (lines 297-302), and the deep-freeze purity test (its loop cannot advance from `ts: 'question'`). Rewrite them as two-step tests (DRAW leaves the pilgrim on 48/85 with `ts: 'question'`; CONTINUE moves to 60/97 and appends the `shortcut` event). In the scratch run everything else passed: 13 of 14 files (build-output excluded because it needs `dist/`), 346 tests.

**Components that stay opaque to the harness.** `extractStep` finds the message line by `p` with `style.color === '#c4a85a'` and the journal by the first element with a `ref` prop (`src/test-utils/trace.js:70-73`). `QuestionCard` must be a function component (so `walk` does not descend into it) and must carry its own refs and colors inside itself. Do not render overlay markup inline in `App.jsx`.

### Pattern 2: Content schema (atomic cite records, segments)

A single module `src/content/questions.js` (data only, imports nothing, never imported by `src/game`). Keep it out of `copy.js` for two reasons found in the existing tests: `copy.test.js:363-379` asserts that no string reachable from the copy exports carries a `WCF`/`Dort` citation and that the epigraph attribution is the only on-screen citation, and `collect()` throws on any new function export without sample arguments.

```js
// src/content/questions.js  (shape; wording is for sign-off, not decided here)
export const CITES = {
  // quote kind: text is verbatim from a public-domain edition
  'wcf-5.3':     { src: 'wcf', loc: '5.3', quote: 'maketh use of means, yet is free to work without, above, and against them, at his pleasure' },
  'inst-3.20.3': { src: 'inst', loc: 'III.20.3', quote: 'It was not so much for his sake as for ours.' },
  'bsb-acts-27-31': { src: 'bsb', loc: 'Acts 27:31', quote: 'Unless these men remain with the ship, you cannot be saved.' },
  // reference kind: paraphrase support, no quote; section must exist and be shown at sign-off
  'wcf-3.6': { src: 'wcf', loc: '3.6' },
};

export const QUESTIONS = {
  103: {
    id: 'fixed.providence',
    kind: 'fixed',               // Phase 5 adds 'pool'
    frame: 'reformed',           // 'reformed' | 'comparison'
    voice: 'plain',              // 'plain' | 'first-person' | 'narrated'
    tone: 'wry',                 // 'wry' | 'warm' (traps 35, 65, 98 must be 'warm')
    question: 'If God has already decided everything, why pray?',
    quip: '...',                 // one line
    answer: '...',               // 2-3 sentences, plain, no irony
    deeper: {
      body: [                    // paragraphs; a segment is a string or a one-key object
        ['Plain explanation text ', { cite: 'wcf-3.6' }, ' more text. ', { quote: 'inst-3.20.3' }],
      ],
      verse: 'bsb-acts-27-31',   // exactly one full verse (D-08); other verses are { cite } references
      discuss: '...',            // one line
    },
    compare: null,               // or { tradition: 'catholic' | 'lutheran' | 'arminian', body: [...] }
    exceptions: {},              // { readability: { quip?: {...}, answer?: {...} }, tone: { allow: [...] } }
  },
};
```

Rules the schema enforces:
- A double quote character never appears in a plain string segment. Quotation marks reach the screen only through a `{ quote: id }` segment, which renders the record's own text, so quote text and citation cannot diverge (Pitfall 9) and no invented quotation can be attributed to a real person (QST-10).
- The on-card citation text is derived, not typed: `label + loc` from the registry (for example `WCF 5.3`, `Calvin, Institutes III.20.3 (Beveridge)`, `Acts 27:31 (BSB)`), so a typed "WCF 5.4" next to a 5.3 quote is impossible.
- Any citation-shaped text in a plain segment (`/\b(WCF|Dort|HC|Institutes|Summa|Trent|CCC|Remonstrance)\b/`) fails; citations enter only through `{ cite }` and `{ quote }`.
- Every id referenced must resolve; every cite must be used at least once (orphans fail, to keep the evidence cache honest).
- Card `question` text for the tracer is the CONTEXT string: "If God has already decided everything, why pray?".
- Voices: 8, 90, 108 `first-person`; 24, 42, 74 `narrated` (D-12). Comparison blocks only on 118 (`catholic`), 42 (`lutheran`), 85 (`arminian`) (D-13); the schema test fails a `compare` anywhere else.
- Line-up (locked by D-11, indices from `board.js`): F01 Brother Adam 8; F02 John Knox 24; F03 Martin Luther 42; F04 Augustine 74; F05 Lady Geneva 90; F06 Queen Wisdom 108; F07 Slough of Despond 35; F08 Dark Night of the Soul 65; F09 Valley of the Shadow 98; F10 The Narrow Way 48; F11 Path of Election 85; F12 Forest of Scripture 17; F13 Mount Sinai 55; F14 The Cloister 70; F15 The Dark Wood 80; F16 Sea of Providence 103; F17 Castle of Rome 118; F18 Celestial City 127 [VERIFIED: `.planning/research/FEATURES.md` Fixed slots table, and `SPACE_TEXT` keys].
- Draft-ref corrections the planner must carry into authoring: F17 lists "WCF ... 25.6" in FEATURES.md; D-14 forbids that clause, so drop 25.6 from F17. F05 cites WCF 25.2, whose 1647 text includes "the house and family of God, out of which there is no ordinary possibility of salvation" [VERIFIED: Schaff cell, 25.2]; the card must explain that "visible Church" there means all who profess the true religion and their children, not one denomination.

### Pattern 3: Verifier (Vitest, offline)

Checks, all in `src/content/verify.test.js` reading `sources/` and `src/content/questions.js`:

| # | Check | Fails when |
|---|-------|-----------|
| V1 | Registry completeness | a source used by any cite lacks `work`, `edition`, `rights`, `url` (https), `retrievedOn` (ISO date), `rawSha256` (64 hex) or `label` |
| V2 | Section exists | `extracts[src].sections[loc]` is missing, or `checkedOn` is not an ISO date no later than today |
| V3 | Exact quote | `matchQuote(cite.quote, section.text)` fails (see Code Examples); runs joined by " ... " must each match, in order |
| V4 | Rights gate | a cite with a `quote` points at a source whose `rights` is not `public-domain` |
| V5 | Edition gate | a cited WCF section has `flags` containing `americanAlteration` (italic text inside the section) |
| V6 | Verse gate | a BSB cite's quote is not equal, after `fold()`, to the verse text in the extract; abbreviation "(BSB)" is part of the derived label |
| V7 | Segment integrity | a `{ quote }` or `{ cite }` id does not resolve, a cite is unused, a plain segment contains `"`, or contains citation-shaped text |
| V8 | Length gate | a quote exceeds 40 words (D-07 says "short key phrases"; the number is a recommendation, A1) |
| V9 | Misattribution denylist | any card string contains an entry from a `banned-quotes` list seeded from Pitfall 7 (Luther "Here I stand, I can do no other", the apple-tree line, "Sin boldly", Spurgeon "trace his hand", Augustine "In essentials unity", "Pray as if everything depended on God") |
| V10 | Epigraph record | `SETUP.epigraph.quote` (minus its surrounding straight quotes) is not matched by its cite record, or the attribution string differs from the derived label |
| V11 | Section-count invariants | an extractor reports the wrong number of WCF chapters (33) or Dort articles (18, 9, 17, 15); run inside the fetch script, not in CI |

Every check needs a **negative control**: a unit test that feeds the verifier a doctored cite (one word changed, wrong locator, missing registry field, missing `checkedOn`) and asserts failure. Without these the gate can silently pass everything.

Migration of the Phase 3 epigraph (ACC-01 names it explicitly): add `epigraph` as a quote cite on `inst` III.24.5, make `copy.test.js:320-329` ("EPIGRAPH_SOURCE records the edition...") and `EPIGRAPH_SOURCE` itself go away in the same plan, and keep the existing epigraph tests at `copy.test.js:304-318` as they are.

`ANCHORS` (`src/content/copy.js:164-182`) is never rendered but ships in the bundle, and the Phase 3 sign-off flagged its Remonstrant comparisons as unsourced summaries. Recommended: resolve every locator it names (WCF, Dort, Calvin) through the same registry in a test, and either source or delete the Remonstrant sentences (Open Question 4).

### Pattern 4: Reading level (ACC-07, D-17)

- Formula: `0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59`. Words match `/[A-Za-z][A-Za-z'-]*/g`. Sentences split on `.`, `!`, `?` followed by whitespace and a capital letter, quote or parenthesis. Computed for the quip and the plain answer **separately**, as D-17 words it.
- Compare the score **rounded to one decimal** against 8.0 (fail when the rounded score is above 8.0), so the sign-off sheet and the test always agree. Print the one-decimal score in the sheet.
- Exceptions live on the card (`exceptions.readability.answer = { allow: 9.1, why: 'Westminster, predestination', approvedOn: 'YYYY-MM-DD' }`). The test fails when (a) a score is over 8.0 with no exception, (b) an exception exists but the score is 8.0 or lower (stale), or (c) the score is above the recorded `allow`. The user approves exceptions at sign-off, which is when `approvedOn` is written.
- Syllable counter: benchmark on 126 domain words I wrote with expected counts (for example predestination 5, providence 3, catechism 4, Westminster 3, Christiana 4). `syllable@5.0.1` got 112, an in-repo heuristic with override table got 106. Typical misses: "preacher", "preaching", "area", "poem", "society". Applied to seven sample sentences, the two counters differed by at most 0.7 grade (for example 5.6 vs 6.3, 3.7 vs 3.2). Both gate roughly as well; whichever is chosen, put the known domain words in an `OVERRIDES` map (predestined 4, Christian 3, celestial 4, Sinai 2, slough 1, prayer 1, forest 2, everything 3) and test the counter against a gold list in `readability.test.js`.
- Short texts are volatile (a 10-word quip is one sentence), so do not treat a pass at 7.9 as safer than a fail at 8.1; the exception path exists for this.
- Scope: quip and plain answer only. Go deeper may quote 1647 English and is not gated (D-17, ACC-07).

### Pattern 5: Tone, voice and fairness guards

All are cheap lexical tests plus the blocking human sign-off; none replaces the sign-off.
- **Warm traps:** cards 35, 65, 98 must have `tone: 'warm'`; their quip must contain no `!` and none of a small satire list (heuristic: cage, smug, lecture, stoic, surprise party; A2). Dark Night of the Soul is a Carmelite term from John of the Cross (Pitfall 14), so the Go deeper credits him; the sign-off sheet shows that line.
- **Heavy-topic lexicon** over quip and plain answer on every card: `/\b(hell|damn\w*|doom\w*|burn\w*|torment\w*|perish\w*|kill\w*|suicid\w*|abus\w*)\b/i`, with a per-card `exceptions.tone.allow` list recorded at sign-off. Reprobation and hell stay in Go deeper only (Pitfall 17).
- **Catholic ribbing (ACC-08):** on the Castle of Rome card and any card with `compare.tradition === 'catholic'`, quip and plain answer must not match `/\b(mass|mary|pope\w*|papist\w*|romanist\w*|antichrist|idolat\w*|whore|inquisition|purgatory|indulgence\w*)\b/i`. The Catholic block must carry at least one cite from `trent` (quotable) and may carry a reference-only `ccc` cite. The sign-off prints each Catholic claim beside the Waterworth text it rests on. Allowed joke territory per FEATURES.md: Latin, standing-sitting-kneeling, long liturgies, fish fries, guilt, patron saints for everything; seeded example "The moat is full of Latin. The drawbridge is full of good questions."
- **Fair statements, with the public-domain quote that carries each side:**
  - Catholic: Trent Session VI ch. XII (no one can know whom God has chosen "except by special revelation"), canon XVII (rejecting that those not predestined to life are "predestined unto evil"), canon IV (free will "moved and excited by God"). CCC 1037 as a reference-only cite.
  - Lutheran: Small Catechism, Creed, Third Article (faith is not from "my own reason or strength"); Formula of Concord Epitome XI.4 (election "extends only to the good and beloved children of God"). Lutherans are neither Arminian nor double-predestinarian; do not present Luther as a TULIP witness (Pitfall 14).
  - Arminian: Remonstrance Art. I (election of those who "shall believe ... and shall persevere"). Phase 3 flagged the Remonstrant comparisons in `ANCHORS` as unsourced; this quote is the source.
- **Voices (QST-10):** first-person for Adam, Geneva and Wisdom; narrated for Luther, Augustine and Knox. A schema test requires `voice: 'narrated'` on 24, 42, 74. Nothing located for Knox in this research, so the Knox card should carry no quotation of Knox. The Luther card may quote the Small Catechism sentence above as Luther's own confession text.

### Pattern 6: QuestionCard (D-01 to D-04), shaped for the hook harness and `renderToString`

- Two exports in `src/QuestionCard.jsx`: a **pure view** `QuestionView({ card, again, revealed, deeperOpen, onReveal, onToggleDeeper, onContinue })` and a **shell** that owns `useState` for `revealed` and `deeperOpen`. `renderToString(<QuestionView .../>)` can then cover every state with no DOM (CONTEXT: Vitest node, no jsdom). Reset shell state per card with a `key` made of the turn counter and space index so a second card never inherits the first card's reveal.
- `App.jsx` mounts `<QuestionCard question={g.question} onContinue={...}/>` only when `ts === 'question'`, and hides the "Next Pilgrim" button in that state (the existing condition is `ts==="next"&&<button onClick={next} ...>`, `src/App.jsx:394`, so it hides itself).
- First landing shows the space name, the question and the quip; "Show the answer" reveals the plain answer; "Go deeper" is a disclosure (button with `aria-expanded`, or `<details>`). Repeat landing shows name, quip and "Show answer again". Every card carries the frame label "What Reformed Christians say" (QST-06); comparison blocks carry their own tradition label.
- Accessibility basics for the UI-SPEC: dialog semantics (`role="dialog"`, `aria-modal`, labelled by the space name), focus moved to the first control on open and returned to the Draw or Next control on close, background not reachable (native `<dialog>` + `showModal()` or `inert`), no Escape-to-dismiss because D-02 says no auto-dismiss, `prefers-reduced-motion` respected, body text at least 16 px (the existing UI is 9-11 px; contrast checks are Phase 6, LAY-04).
- All visible words live in a content module (a few UI labels as plain exports in `copy.js`), because `copy.test.js:40-42` asserts `App.jsx` holds none of the owned strings and a new label such as "Continue" must follow the same rule.
- Phase 7 will replace the one BSB verse per card with the translation picker; keep the verse as `{ quote: 'bsb-...' }` through a `verse` field so the swap is one lookup.

### Pattern 7: Sign-off sheet generator (D-16)
`scripts/signoff.mjs <batch>` prints markdown to the phase folder (for example `04-SIGNOFF-1-tracer.md`): per card, the question, every layer verbatim, each quote with the matched extract text (matched run in bold), each `{ cite }` paraphrase paragraph beside the full text of the section it cites, quip and answer FK scores, any exception, tone lexicon hits, and `americanAlteration` flags. This repeats the Phase 3 approach, where the sheet was "printed from `src/content/copy.js` by Node" (`03-COPY-SIGNOFF.md` line 7). Four blocking checkpoints: tracer, traps, characters, shortcuts + landmarks. Approvals are written into the committed file.

### Suggested slicing for the planner (MVP mode, tracer first)
1. **Wave 0 foundation:** `sources/` skeleton and fetch script for `wcf`, `inst`, `bsb` only; `fold`/`matchQuote`; schema validators with fixtures; engine change plus the four driver edits and the four rewritten engine tests; readability util and gold tests.
2. **Wave 1 tracer:** Sea of Providence card (103), `QuestionView`/shell mounted in `App.jsx`, generated sign-off 1. Blocking user sign-off.
3. **Wave 2 batches, each ending in a blocking sign-off:** traps 35, 65, 98 (adds `hc`, `dort`, `inst` III.24.5; warm tone checks); characters 8, 24, 42, 74, 90, 108 (adds `sc`, `fc`, `aug`; voice checks); shortcuts 48, 85 and landmarks 17, 55, 70, 80, 118, 127 (adds `trent`, `remon`, CCC manual record; comparison checks).
4. **Wave 3 close-out:** epigraph record migration and `EPIGRAPH_SOURCE` removal, `ANCHORS` decision, `docs/SOURCES.md`, full `npm test`, build, local two-deploy rehearsal, `/gsd-verify-work`, then one push behind the user's explicit go-ahead (D-18).

### Anti-Patterns to Avoid
- **Putting card text in `copy.js`:** trips the on-screen-citation tests (`copy.test.js:363-379`) and the function-sample check. Use `questions.js`.
- **Verifying against the whole raw file by `includes`:** a quote that exists elsewhere in the work would pass under the wrong locator. Match inside the cited section only.
- **Typing citation strings next to quotes:** derive the label from `src` + `loc`.
- **Keeping reveal/disclosure state in the reducer:** it would change replayed state for no gameplay reason and complicate Phase 5's quiz.
- **A new log line per question:** the characterization suite compares log lines, and the journal is not the place for doctrine.
- **Caching the CCC text, or New Advent's edited Fathers, as "the edition":** see Source Editions.
- **Running `fetch-sources` in CI:** the build must not depend on five external hosts.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Quote matching | Eyeballing, or a model's reading | `fold()` + ordered-run matcher tested with negative controls | Pitfall 9: near-verbatim quotes that differ by a word pass a read-through |
| Citation text | Typed "WCF 5.3" strings | Derived from registry `label` + `loc` | Prevents locator/quote mismatch by construction |
| Bible verse text | Retyping verses | Extract from `bsb.txt` by script | BSB is a single TSV with exact "Book C:V" keys |
| Sign-off sheets | Hand-assembled markdown | `scripts/signoff.mjs` | The user must review exactly what ships; Phase 3 printed its sheet with Node for the same reason |
| Syllables | A fresh rule set per edit | `syllable` or one tested counter plus override map | Counting is deceptively irregular; keep one tested implementation |
| Modal focus and top layer | Custom focus trap | Native `<dialog>.showModal()` or `inert` | Smaller surface to get wrong [ASSUMED support] |
| Seeded replay | New RNG or state outside the reducer | Existing `shuffle`/mulberry32 stream and pure reducer | `asked`/`question` are derived from actions, so replay is free |

**Key insight:** every check in this phase is cheap if the data is atomic (cite records, segments, derived labels) and expensive if prose and citations are free text.

## Common Pitfalls

### Pitfall 1: Test drivers stall at `ts: 'question'`
**What goes wrong:** Four drivers choose `DRAW` when `ts === 'draw'` and otherwise `NEXT` or click "Next Pilgrim". With the new state, `NEXT` is a no-op and the button is absent, so loops either spin to the 3000-action throw (`engine.test.js`, `engine.replay.test.js`) or exit early as if the game ended (`App.characterization.test.jsx:144-146` breaks when no Next button; `App.flow.test.jsx:88-89` returns).
**Why:** the state machine gained a state the drivers do not know.
**How to avoid:** add the settle step in all four files in the same plan as the engine change; do not re-record `legacy-trace.json` (`App.characterization.test.jsx:31-33` forbids it).
**Warning signs:** "game did not finish" or a step-count mismatch in the digest test.

### Pitfall 2: Shortcut message order
**What goes wrong:** Emitting the `shortcut` event at DRAW (as today) while the pilgrim has not moved shows "finds X, shortcut to #60!" before the move.
**How to avoid:** emit it at `CONTINUE`; the folded step then matches the legacy message and log lines. Keep `trapLandingHasNoOwnLine` and the other pinned quirks (`App.characterization.test.jsx:247-349`) green by adding no new log lines.

### Pitfall 3: The banned-phrase guard will flag legitimate content
**What goes wrong:** `src/test-utils/bannedPhrases.js:5-26` bans, after normalization, among others `'book of life'`, `'iii.21.5'`, `'always ordained'`, `'god preordained'`, `'the decree is sealed'`. `sourceScan.test.js` scans every non-test file in `src/` (`scannedFiles()`, lines 16-24), and the build-output test scans the bundle. A card that cites Calvin III.21.5, or a quote containing "Book of Life" (Calvin's III.24.5 passage and the Formula's Epitome XI.6 both contain it), will fail the build.
**How to avoid:** choose quote runs that avoid those phrases (the epigraph quote already does), cite III.21.x only by another section, and if a quote truly needs a banned phrase, add a narrow, documented allowlist in `bannedPhrases.js` rather than loosening the list. `STATUS_WORDS` (line 32) only applies to names, narration and the end screen, so "elect" is fine on cards.

### Pitfall 4: `copy.test.js` assumptions about citations
**What goes wrong:** `copy.test.js:370` flags any copy string matching `/\b(WCF|Dort)\s+[0-9IVX]/` and lines 376-379 require the epigraph attribution to be the only on-screen citation among copy strings.
**How to avoid:** keep card content outside `copy.js` (done in Pattern 2). Add a parallel flatten-and-scan test over `questions.js` so new content gets the same banned-phrase layer 1.

### Pitfall 5: Extraction gotchas in the cached texts
- Schaff WCF cells break mid-sentence at page boundaries ("fallen in" / "Adam, are redeemed"); "work without," / "above, and against them, at his pleasure." Join before matching.
- The plain-text exports of Schaff interleave Latin and English; use the ThML.
- CCEL texts include footnote markers ("[463]", "[877]") and Trent pages include "[Page 40]"; strip before matching.
- `institutes.txt` repeats chapter numbers in every Book (CHAPTER 20 is both Book III prayer and Book IV civil government); restrict Book III to the lines between "BOOK THIRD." and "BOOK FOURTH.", and skip the per-chapter summary lines that also start with a section number.
- Dort III/IV Art. 3 has a stray apostrophe ("willing'"); choose a quote run that ends before it or record the artifact.
- Schaff writes "can not" and "Holy Ghost"; quote verbatim, do not modernize.

### Pitfall 6: Typography conflicts between sources and the project rules
**What goes wrong:** BSB uses curly quotes and em-dashes (for example Genesis 1:5 joins "morning" and "the first day" with an em-dash); the global rule bans both in written output, and the Phase 3 typography test (`copy.test.js:382-410`) rejects them in copy strings.
**How to avoid:** `fold()` maps curly quotes to straight, en/em dash to "-", the ellipsis character to "...", removes soft hyphens and zero-width marks, collapses whitespace, and applies NFC. Both the quote and the extract are folded before comparison; shipped quote text is stored already folded. Word content is untouched. Record the fold name in the registry so the rule is part of the verification record.

### Pitfall 7: New Advent text is edited
**What goes wrong:** `https://www.newadvent.org/fathers/110110.htm` ends "Revised and edited for New Advent by Kevin Knight" and prints "Give what You command, and command what You will"; CCEL's NPNF text prints "Give what Thou commandest, and command what Thou wilt." A card naming "NPNF1" but quoting New Advent would be a false edition.
**How to avoid:** use CCEL for NPNF works; name the edition as it is.

### Pitfall 8: Windows line endings and hashes
Git `autocrlf` rewrites committed text; hash only the raw downloads (stored in the registry), keep excerpt JSON strings single-line, and make `fold()` treat `\r` as whitespace.

### Pitfall 9: Harness collisions from the overlay
`extractStep` treats the first `p` with color `#c4a85a` as the message and the first element with a `ref` as the journal (`src/test-utils/trace.js:70-73`). Inline overlay markup in `App.jsx` that reuses that color or carries a `ref` would be picked up. Keep the overlay a separate function component.

### Pitfall 10: Update handoff and in-progress games
`ppp:start-after-update` carries only `{numP, seed}` (`src/App.flow.test.jsx:222-223`), and a game in progress is never reloaded (Phase 2). The new engine fields are created by `START`, so nothing about `asked`/`question` needs to survive a reload.

### Pitfall 11: Pushing early
`deploy.yml` redeploys on any non-docs push (`paths-ignore`: `.planning/**`, `docs/**`, `**/*.md`, `.claude/**`), so a `sources/` or `scripts/` push also deploys. D-18 says nothing is pushed until all 18 are signed off. Do not add `sources/**` to `paths-ignore`; the JSON still changes test inputs.

### Pitfall 12: Short-text readability noise
See Pattern 4. A 0.7-grade counter difference can flip a borderline quip; the exception record and the printed score are the control.

## Code Examples

### `fold()` and the ordered-run matcher (scratch-verified)
```js
// Run in a scratch file on 2026-10-18: real quotes pass; a one-word change and a case change fail;
// BSB's curly-quoted Acts 27:31 passes against a straight-quoted card string.
// Code points are built with String.fromCharCode so the source file stays pure ASCII.
const chars = (...codes) => new RegExp('[' + codes.map((c) => String.fromCharCode(c)).join('') + ']', 'g');
const MAP = [
  [chars(0x2018, 0x2019, 0x02BC), "'"],        // curly single quotes, modifier apostrophe
  [chars(0x201C, 0x201D), '"'],                  // curly double quotes
  [chars(0x2013, 0x2014, 0x2212), '-'],          // en dash, em dash, minus sign
  [chars(0x2026), '...'],                        // ellipsis character
  [chars(0x00AD, 0x200B, 0xFEFF), ''],           // soft hyphen, zero-width space, BOM
  [chars(0x00A0), ' '],                          // no-break space
];
export function fold(s) {
  let t = String(s).normalize('NFC');
  for (const [re, to] of MAP) t = t.replace(re, to);
  return t.replace(/\s+/g, ' ').trim();
}
// A quote is verbatim runs joined by " ... ". Each run must be an exact, case-sensitive substring, in order.
export function matchQuote(quote, sectionText) {
  const hay = fold(sectionText);
  const runs = fold(quote).split(/\s*\.\.\.\s*/).filter(Boolean);
  let from = 0;
  for (const run of runs) {
    const at = hay.indexOf(run, from);
    if (at < 0) return { ok: false, failedRun: run };
    from = at + run.length;
  }
  return { ok: true, runs: runs.length };
}
```
Observed: `matchQuote('foreordained all the means thereunto', wcf36)` ok; `'hath appointed the elect ... all the means thereunto'` ok with 2 runs; `'foreordained all of the means thereunto'` fails; `'FOREORDAINED all the means'` fails.

### Reducer sketch for the landing block (prototype, then 13 of 14 files green)
```js
// inside draw(), replacing the block after the win check (src/game/engine.js:79-89)
const landed = SPACES[to];
const special = landed.type !== 'normal';
const again = special && state.asked[to] === true;
const asked = special ? { ...state.asked, [to]: true } : state.asked;
if (landed.type === 'shortcut' && card.type !== 'location') {
  events.push({ type: 'land', player: who, at: to });
  return done({ players: placed(state.players, to), asked, ts: 'question', question: { at: to, again, to: landed.to } });
}
if (landed.type === 'dot') {
  events.push({ type: 'trap', player: who, at: to, color: landed.trap });
  return done({ players: placed(state.players, to), stuck: { ...stuck, [who]: landed.trap }, asked, ts: 'question', question: { at: to, again, to: null } });
}
events.push({ type: 'land', player: who, at: to });
return done({ players: placed(state.players, to), asked, ...(special ? { ts: 'question', question: { at: to, again, to: null } } : { ts: 'next' }) });

function proceed(state) { // action CONTINUE
  if (state.phase !== 'play' || state.ts !== 'question' || !state.question) return state;
  const q = state.question, who = state.cur;
  if (q.to === null) return { ...state, ts: 'next', question: null };
  const players = state.players.map((p, i) => (i === who ? { ...p, position: q.to } : p));
  return { ...state, players, ts: 'next', question: null, events: [...state.events, { type: 'shortcut', player: who, at: q.at, to: q.to }] };
}
// next(): add `|| state.ts === 'question'` to its first guard.
```
Pure and non-mutating, so StrictMode's double invocation and the deep-freeze purity test are unaffected.

### Flesch-Kincaid with a pluggable counter
```js
export const sentences = (t) => t.split(/(?<=[.!?])\s+(?=[A-Z"'(])/).filter((s) => /[A-Za-z]/.test(s));
export const words = (t) => t.match(/[A-Za-z][A-Za-z'-]*/g) || [];
export function fkGrade(t, syl) {
  const ss = sentences(t), ws = words(t);
  if (!ss.length || !ws.length) return 0;
  const n = ws.reduce((a, w) => a + syl(w), 0);
  return 0.39 * (ws.length / ss.length) + 11.8 * (n / ws.length) - 15.59;
}
// syl = (w) => OVERRIDES[w.toLowerCase()] ?? syllable(w)
```
Measured on the draft register: "Yes, God knew you were going to ask. That is why he told you to." scores -0.9; the TULIP T gloss scores 2.3 to 2.8; WCF 3.1 paraphrased in confession language scores 14.1 to 14.5, which shows why Go deeper is out of scope for the gate.

### Section text the tracer will quote (verbatim from the opened sources)
- WCF 3.6: "As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto."
- WCF 5.2: "Although in relation to the foreknowledge and decree of God, the first cause, all things come to pass immutably and infallibly, yet by the same providence he ordereth them to fall out, according to the nature of second causes, either necessarily, freely, or contingently."
- WCF 5.3: "God, in his ordinary providence, maketh use of means, yet is free to work without, above, and against them, at his pleasure."
- Calvin III.20.3: "Those who argue thus attend not to the end for which the Lord taught us to pray. It was not so much for his sake as for ours."
- BSB Acts 27:22 and 27:31 as quoted in Source Editions.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| BSB licensed freely but not public domain | BSB public domain (file header "dedicated to the public domain"; licensing page "as of April 30, 2023") | 2023-04-30 | Verses can be cached in this MIT repo with no notice requirement beyond courtesy [VERIFIED: bereanbible.com] |
| Mechanical verification impossible for 19th-century translations on noisy scans | CCEL proofed texts for Beveridge, NPNF and Schaff; Google OCR remains unusable | n/a | Choose CCEL-proofed editions only |
| American-revision WCF everywhere online | Schaff prints 1647 text with American changes italicized | 1877 | Italic detection gives a mechanical edition check |

**Deprecated/outdated for this project:** CCEL standalone Heidelberg page (no provenance); New Advent for any quotation that names a printed edition; the OPC WCF for ACC-03; `EPIGRAPH_SOURCE` as a free-form record once the registry exists.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Quote cap of 40 words and the segment/derived-label rules are my design suggestions, not from CONTEXT | Pattern 3 | Low; the planner can set another cap |
| A2 | Satire and heavy-topic word lists are heuristics I wrote; they will have false positives and misses | Pattern 5 | Low; sign-off remains the real check |
| A3 | "Continue" only dismisses the card and applies the deferred shortcut; the existing "Next Pilgrim" button then advances the turn (two taps) | Pattern 1, Pattern 6 | Medium; D-02 reads "taps Continue, then the turn moves on" and could mean one tap. The engine supports either because `CONTINUE` and `NEXT` stay separate actions; the view can dispatch both. Needs the user's call (Open Question 3) |
| A4 | Native `<dialog>.showModal()` works in the browsers this game targets | Standard Stack, Pattern 6 | Low; fall back to `inert` plus manual focus |
| A5 | CCC English text cannot be reproduced in this public repo without permission; short quotation might be fair use but is not needed | Source Editions | Medium; if wrong, a CCC quote could be allowed, which only widens options |
| A6 | Atherton's 1931 edition would enter the US public domain on 2027-01-01 under the 95-year rule, but his editorial changes are a separate question | Source Editions | Low for Phase 4 (not used) |
| A7 | HC has 129 questions in Schaff's edition (standard count, not counted in this session) | Source Editions | Low; section-count invariant will catch it |
| A8 | `bsb.txt`, CCEL and Hanover URLs stay stable; all returned 200 on 2026-10-18 | Source Editions | Low; the committed excerpts keep tests green regardless |
| A9 | Waterworth attribution for the papalencyclicals.net copy is inferred from matching "[Page N]" markers and Hanover's statement; only Hanover's index names Waterworth | Source Editions | Low; use Hanover for chapters, and for the canons check whether Hanover has a canons page, else keep papalencyclicals with the inference noted in the registry |
| A10 | Cole is the edition ACC-03 means for Luther; substituting Schaff's Small Catechism translation for the Luther card needs the user's agreement | Open Question 1 | Medium |

## Open Questions

1. **Luther in Cole's translation (ACC-03, roadmap research gap).**
   - Known: no clean public-domain Cole text exists today (Source Editions: CCEL is Atherton 1931, archive.org is noisy OCR).
   - Unclear: whether the user will accept Luther quoted from the Small Catechism in Schaff's English (public domain, verified) for the Luther card, and no *Bondage of the Will* quote in Phase 4.
   - Recommendation: yes. Record at the first character-batch sign-off, and reword ACC-03's Luther clause or defer Cole to a later phase. If a *Bondage* line is wanted anyway, it needs a human page-image check against the 1823 scan, recorded as a manual record.

2. **Catechism of the Catholic Church handling (D-13 names it).**
   - Known: CCC is copyrighted; CCC 1037's teaching is available as a public-domain quote from Trent canon XVII.
   - Recommendation: Castle of Rome quotes Trent (Waterworth) and cites CCC 1037 as a reference-only record with `how: manual`, no cached text and no quotation marks, and the sign-off sheet asks the user to open the vatican.va page and confirm the paraphrase.

3. **What Continue does (D-02).** Recommend: `CONTINUE` closes the card and performs the shortcut hop so the move is visible; the turn then passes with the existing "Next Pilgrim" button. If the user wants one tap, the view dispatches `CONTINUE` then `NEXT`; no engine change. Ask at the tracer sign-off.

4. **`ANCHORS` in `copy.js`.** Never rendered, but shipped, and it holds the unsourced Remonstrant summaries Phase 3 flagged. Recommend: resolve its WCF/Dort/Calvin locators in the verifier and rewrite or delete the Remonstrant sentences using the Remonstrance Art. I-V text now opened. Planner decides scope.

5. **Heidelberg edition.** Recommend Schaff's vol. III English for consistency with Phase 3's anchors. If a more readable HC is wanted, a different public-domain translation must be opened and named first; the standalone CCEL page is excluded.

6. **Repeat landing on one's own space ('nowhere').** The engine emits `land`, so a pilgrim who draws their own character space sees a repeat card. Recommend: keep (D-05 "any landing"), pin with a test, mention in the UI-SPEC.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | tests, fetch script | yes | 24.15.0 (engines `>=22.12.0`) | none needed |
| npm | installs, `npm test` | yes | 11.12.1 | none |
| Network to ccel.org, bereanbible.com, hanover.edu, papalencyclicals.net, vatican.va, archive.org, newadvent.org | `sources:refresh` only | yes (all returned 200 on 2026-10-18) | n/a | committed excerpts keep CI offline |
| git | commits (only when the user asks) | yes | 2.46.0.windows.1 | none |
| gh CLI | repo visibility check | yes | authenticated | none |
| Microsoft Edge | two-deploy live check (docs/PWA.md) | yes (`msedge.exe`) | not queried | Chrome not found at `Program Files`; Phase 2 rehearsals used Chrome 155 per docs, Edge is the local option |
| Python | not needed | do not use | n/a | a `python3 - <<EOF` probe hung for 110 s on this machine; use Node for all scripting |

**Missing dependencies with no fallback:** none.
**Missing dependencies with fallback:** Chrome (use Edge).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.2, node environment (`vite.config.js` `test.include: ['src/**/*.test.{js,jsx}']`) |
| Config file | `vite.config.js` |
| Quick run command | `npx vitest run src/content src/game src/QuestionCard.test.jsx` |
| Full suite command | `npm test` (baseline 2026-10-18: 15 files, 362 passed, 1 skipped, about 55 s) |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| QST-02 | `QUESTIONS` has exactly the 18 indices from `board.js`; ids unique; tracer question text equals the CONTEXT string | unit | `npx vitest run src/content/questions.test.js` | Wave 0 |
| QST-05 | Every card has quip, answer of 2-3 sentences, Go deeper with citations, one verse, one discuss line; `QuestionView` renders each | unit + render | `npx vitest run src/content/questions.test.js src/QuestionCard.test.jsx` | Wave 0 |
| QST-06 | Frame label on every card; `compare` only on 118/42/85 with cites from the right traditions' sources | unit | `npx vitest run src/content/questions.test.js` | Wave 0 |
| QST-07 | Second landing on an asked space sets `question.again`; view shows quip + "Show answer again" and not the answer | unit + render | `npx vitest run src/game/engine.test.js src/QuestionCard.test.jsx` | extend |
| QST-08 | Trap: landing opens one card; later `stillTrapped` draws open none; second pilgrim landing is `again` | unit | `npx vitest run src/game/engine.test.js -t "question"` | extend |
| QST-09 | Landing on 48/85 leaves the pilgrim there with `ts: 'question'`; `CONTINUE` moves to 60/97, appends the `shortcut` event; `NEXT` is ignored meanwhile | unit | `npx vitest run src/game/engine.test.js -t "question"` | extend (rewrites 2 old tests) |
| QST-10 | Voices per space; no `"` in plain segments; denylist absent; narrated cards' quotes come from cite records | unit | `npx vitest run src/content/questions.test.js` | Wave 0 |
| ACC-01 | Registry fields, extract entries and `checkedOn` complete; epigraph has a record; negative controls fail as designed | unit | `npx vitest run src/content/verify.test.js` | Wave 0 |
| ACC-02 | Every public-domain quote matches its section; doctored quote fails | unit | `npx vitest run src/content/verify.test.js` | Wave 0 |
| ACC-03 | Registry `edition` strings name the decided editions; quoted sources are `public-domain`; no WCF cite has `americanAlteration` | unit | `npx vitest run src/content/verify.test.js` | Wave 0 |
| ACC-07 | Quip and answer FK at most 8.0 (rounded) or a matching exception; stale and over-cap exceptions fail; warm tone on 35/65/98; heavy-topic lexicon | unit | `npx vitest run src/content/questions.test.js src/test-utils/readability.test.js` | Wave 0 |
| ACC-08 | Castle quip/answer avoid the ribbing denylist; Catholic claims carry Trent/CCC cites | unit | `npx vitest run src/content/questions.test.js` | Wave 0 |
| ENG (guard) | 180 recorded games and curated traces unchanged; engine replay digests unchanged | integration | `npx vitest run src/App.characterization.test.jsx src/game/engine.replay.test.js` | exists, driver edits |
| Full-flow | Real App plays to the end clicking every Continue; the Phase 3 seed-link flows still pass | integration | `npx vitest run src/App.flow.test.jsx` | exists, driver edit |
| Build | Bundle holds no `sources/` text and still passes the banned-phrase layer | build | `npm run build && npx vitest run src/build-output.test.js` | exists |

### Sampling Rate
- **Per task commit:** the quick command above (content and engine tests, a few seconds each).
- **Per wave merge:** `npm test` (about 55 s).
- **Phase gate:** full suite green, a production build, the blocking sign-off files approved, then the two-deploy update check from `docs/PWA.md` (manual, after the user's push go-ahead), then `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] `src/test-utils/sources.js` (`fold`, `matchQuote`, `loadSource`), `src/test-utils/readability.js` and `readability.test.js`
- [ ] `src/content/questions.js`, `questions.test.js`, `verify.test.js`
- [ ] `sources/registry.json`, `sources/extracts/*.json`, `sources/README.md`, `scripts/fetch-sources.mjs`, `scripts/signoff.mjs`, `docs/SOURCES.md`
- [ ] `src/QuestionCard.jsx`, `src/QuestionCard.test.jsx`
- [ ] Engine change and the four driver edits (Pattern 1)
- [ ] If `syllable` is chosen: `npm install --save-dev syllable@5.0.1` behind a human-verify checkpoint

Manual-only (with reasons): the four content sign-offs (D-15, the user is the only theology check); layout and focus behavior on a real phone (no jsdom); the live two-deploy check (needs two real deploys and a browser).

## Security Domain

`security_enforcement` is enabled (ASVS level 1). This phase adds no server, no user input beyond the existing seed parameter, and no runtime network calls.

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | static site, no accounts |
| V3 Session Management | no | none; `sessionStorage` handoff already validated in Phase 2 |
| V4 Access Control | no | none |
| V5 Input Validation | limited | card content is static data rendered as React text nodes; the `?seed=` parameter keeps its Phase 3 validation. Add a test that `QuestionCard.jsx` and `App.jsx` contain no `dangerouslySetInnerHTML` |
| V6 Cryptography | no | SHA-256 via `node:crypto` is used only to pin downloads, not for secrecy |
| V10 Malicious code / V14 Configuration | yes | pinned sources, no new runtime dependency, optional devDependency vetted by the legitimacy seam, no `postinstall` scripts |

### Known Threat Patterns for this stack
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| A downloaded source text is altered upstream, silently changing what "verified" means | Tampering | Raw SHA-256 and byte count in the registry, `sources:check` diff mode, excerpt diffs reviewed at sign-off |
| A fetch script writes outside `sources/` or runs downloaded content | Tampering / EoP | Fixed URL list, fixed output filenames, treat downloads as data only (regex/JSON parse, no eval); keep scripts outside the folder holding downloads, per the machine rule on untrusted downloads |
| Mis-citation or fabricated quote reaches players | Repudiation (integrity of content) | V1-V10, negative controls, banned-quote list, human sign-off |
| XSS through card content | Tampering | React escapes text; no raw HTML sink; static data only |
| Copyright exposure from caching or quoting a copyrighted catechism in a public repo | Legal | `rights` gate V4; CCC reference-only; `sources/README.md` rights notes |
| Supply-chain risk from a new devDependency | Tampering | Seam verdict OK, pin `5.0.1`, or choose the in-repo counter and add nothing |

## Sources

### Primary (HIGH confidence; opened this session)
- `https://www.ccel.org/ccel/s/schaff/creeds3.xml` and `https://www.ccel.org/ccel/schaff/creeds3/cache/creeds3.txt` - WCF 1647 text and header note on italics, Dort, Heidelberg, Formula Epitome XI, Small Catechism, Remonstrance, "Rights: Public Domain"
- `https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt` - III.20.3, III.24.5, structure
- `https://history.hanover.edu/texts/trent.html` and `.../trent/CT06D1.html`; `https://www.papalencyclicals.net/councils/trent/sixth-session.htm` - Waterworth attribution, Session VI ch. XII, canons IV, XVI, XVII
- `https://www.ccel.org/ccel/schaff/npnf105/cache/npnf105.txt`, `.../npnf101/cache/npnf101.txt` - Augustine sentences in the 1887 wording
- `https://bereanbible.com/bsb.txt`, `https://berean.bible/licensing.htm`, `https://berean.bible/downloads.htm` - BSB text and public-domain statements
- `https://www.vatican.va/content/catechism/en/part_one/section_two/chapter_three/article_12/iv_hell.html` - CCC 1037 wording; vatican.va archive page footer "Copyright (c) Libreria Editrice Vaticana"
- `https://www.newadvent.org/fathers/110110.htm`, `.../fathers/15121.htm`, `.../summa/1023.htm` - edition notes and wording differences
- `https://www.ccel.org/ccel/luther/bondage/cache/bondage.txt`; archive.org `martinlutheronb00colegoog_djvu.txt` - Luther edition findings
- In-repo files read: `src/game/engine.js`, `src/game/board.js`, `src/content/copy.js`, `src/content/copy.test.js`, `src/content/sourceScan.test.js`, `src/test-utils/bannedPhrases.js`, `src/test-utils/hookHarness.js`, `src/test-utils/trace.js`, `src/App.jsx`, `src/App.characterization.test.jsx`, `src/App.flow.test.jsx`, `src/App.smoke.test.jsx`, `src/game/engine.test.js`, `src/game/engine.replay.test.js`, `vite.config.js`, `.github/workflows/deploy.yml`, `docs/PWA.md`, `.planning/research/{FEATURES,PITFALLS,ARCHITECTURE}.md`, `03-COPY-SIGNOFF.md`
- Scratch runs: engine/driver prototype against the real suites; `fold`/`matchQuote` checks; syllable benchmark (`gsd_run query package-legitimacy check`, `npm view syllable`, `npm ls`)

### Secondary (MEDIUM confidence)
- `https://github.com/words/syllable` README via WebFetch (API, ESM-only, MIT, "estimates")

### Tertiary (LOW confidence)
- WebSearch result pages for the original 1646 WCF, Heidelberg translations and Cole's Luther returned snippets only; nothing from them is relied on. The 95-year US public-domain rule date (A6) is from general knowledge.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new runtime dependency; versions read from `npm ls`.
- Engine integration: HIGH - prototyped and run against the characterization, replay, flow, smoke and copy suites.
- Source editions: HIGH for the eleven opened sources; LOW for Luther (Cole), which has no clean text.
- Readability: MEDIUM - approximate counters, benchmarked on my own 126-word gold list, not an external corpus.
- Tone and fairness guards: MEDIUM - lexical heuristics backed by blocking human sign-off.
- Pitfalls: HIGH for the test-driver, banned-phrase and extraction items (each reproduced or read in code).

**Research date:** 2026-10-18
**Valid until:** 2026-11-17 for source URLs and package versions (fast-moving parts: CCEL file regeneration, vitest minor releases); the engine findings are valid until `src/game/engine.js` or the test drivers change.
