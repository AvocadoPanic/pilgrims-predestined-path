---
phase: 04-hard-questions-on-the-special-spaces
verified: 2026-10-19T03:20:00Z
status: human_needed
score: 7/8 must-haves verified
covered_files:
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-01-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-01-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-02-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-02-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-03-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-03-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-04-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-04-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-05-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-05-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-06-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-06-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-07-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-07-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-08-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-08-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-09-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-09-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-10-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-10-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-11-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-11-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-12-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-12-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-13-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-13-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-14-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-14-SUMMARY.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-15-PLAN.md
  - .planning/phases/04-hard-questions-on-the-special-spaces/04-15-SUMMARY.md
  - scripts/fetch-sources.mjs
  - scripts/signoff.mjs
  - sources/registry.json
  - src/App.jsx
  - src/QuestionCard.jsx
  - src/content/copy.js
  - src/content/questions.js
  - src/game/board.js
  - src/game/engine.js
  - src/test-utils/contentRules.js
  - src/test-utils/readability.js
  - src/test-utils/verify.js
covered_digest: "v3:sha256:30e5e3ca1df7dead1122ce5a70770e22c3bb2a218a71e26805ebbbe0c36ef306"
behavior_unverified: 1
overrides_applied: 0
behavior_unverified_items:
  - truth: "While a card is open the game waits, and the card cannot be hidden except by Continue, which passes the turn exactly once and returns focus to the draw button"
    test: "Open a card (seed link from a sign-off sheet), press Escape twice, click the dimmed board, double-click Continue quickly, then check where focus lands"
    expected: "Escape and board clicks do nothing; Continue passes the turn exactly once (no skipped pilgrim); focus is on the draw button afterward"
    why_human: "The reducer half is proven by unit tests and by my own driver run (NEXT and DRAW return the same state while ts is question). The dialog shell half (showModal on mount, onCancel preventDefault, onClose re-open, the sent ref, focus move) has no repo test: every shell test uses renderToString, which never runs effects or handlers (04-REVIEW.md WR-02). The only behavioral evidence is the executor's scratch Edge run in 04-15 (121 checks), which is not in the repo and which I could not re-run."
human_verification:
  - test: "Card on a phone in portrait (04-15 pending UAT 1)"
    expected: "On Safari for iPhone, and the installed Home Screen app if available, open the live site with a seed link from a sign-off sheet and play to a special space. The card is readable without zooming; only the card body scrolls; Continue stays visible above the toolbar and home indicator; tapping the dimmed board does nothing; Continue passes the turn."
    why_human: "Real-device layout, safe-area and touch behavior cannot be checked from the repo or from desktop Edge."
  - test: "Update offer after a full close and reopen (04-15 pending UAT 2)"
    expected: "On a phone or installed app that had the Phase 3 build open before the push, close the app fully and reopen it. The setup screen shows 'A new version will load when you start.' Start reloads once and begins the game, and a special space then opens its card."
    why_human: "Service-worker update after a real app close and reopen is device and OS behavior."
  - test: "No reload mid-game on a real device (04-15 pending UAT 3)"
    expected: "With a Phase 3 game in progress before the deploy, keep playing, switch away and back once, finish, press Play Again. No reload or update text appears during play; after Play Again the setup screen shows the hint and Start loads the new build."
    why_human: "The live scripted run proved the mid-game guarantee in desktop Edge, but the leg 'tab finishes on A, Play Again hint, Start loads B' was not exercised live this release because of a scratch-script selector bug (04-15-SUMMARY, Deviation 1)."
  - test: "Keyboard and screen reader on the card (04-15 pending UAT 4, also covers the unverified dialog-shell invariants above)"
    expected: "Tab moves Show the answer, then Go deeper, then Continue, and stays inside the card; Escape does nothing; the screen reader announces the space name as the dialog label and reads the answer when revealed; after Continue focus is on the draw button."
    why_human: "Assistive-technology output and real focus order are not observable without a browser and a screen reader."
---

# Phase 4: Hard Questions on the Special Spaces Verification Report

**Phase Goal:** As a player, I want to meet a hard question on each special space, so that I get funny answers I can check.
**Mode:** mvp (goal passes the user-story format guard: `user-story.validate` returned `valid: true`)
**Verified:** 2026-10-19T03:20:00Z
**Status:** human_needed
**Re-verification:** No, initial verification

Every automated and codebase check passed and I found no gap. The status is `human_needed` because four real-device and assistive-technology UAT items were deliberately queued by 04-15, and the card dialog's effect-level behavior has no repo test (one PRESENT_BEHAVIOR_UNVERIFIED truth).

## User Flow Coverage

User story: "As a player, I want to meet a hard question on each special space, so that I get funny answers I can check."

| Step | Expected | Evidence | Status |
|------|----------|----------|--------|
| Draw a card and land on a special space | The pilgrim stops there and a modal card opens over the dimmed board | `src/game/engine.js:81-96` sets `ts: 'question'` and `question: {at, again, to}` for every non-normal space; `src/App.jsx:418` mounts `QuestionCard` when `ts==="question"`. My driver run (scratchpad `flow.mjs`) landed on all 18 special spaces and got `ts=question`, `question.at` equal to the space, and a card in `QUESTIONS` for each | VERIFIED |
| Read the hard question and the funny quip | Frame label "What Reformed Christians say", the space's own question, one-line quip | `src/QuestionCard.jsx:112-116`; 18 distinct questions in `src/content/questions.js` (keys 8, 17, 24, 35, 42, 48, 55, 65, 70, 74, 80, 85, 90, 98, 103, 108, 118, 127) | VERIFIED |
| Tap "Show the answer" | Plain 3-sentence answer; "Go deeper" appears only afterward | `QuestionCard.jsx:117-130`; all 18 answers are 3 sentences (my sentence count) | VERIFIED |
| Open "Go deeper" and check the sources | Fuller explanation, citations built from verified records, a comparison block on the three comparison spaces, a BSB verse block, a one-line discussion prompt | `QuestionCard.jsx:131-149`; citation text comes from `citeLabel(id)` only. I re-checked all 54 quotation records against `sources/extracts/*.json`: 54 of 54 found word for word, 0 missing sections, 0 dangling ids | VERIFIED |
| Tap Continue | Card closes, any shortcut hop happens, the turn passes once, focus returns to the draw button | `engine.js:100-107` (hop on CONTINUE), `QuestionCard.jsx:49-53,197-201` (`settle` guarded by a ref). Reducer part driven by me; shell part not tested in the repo | PRESENT_BEHAVIOR_UNVERIFIED (see below) |
| Land on the same space again | Quip and "Show answer again", never the question | `engine.js:84`, `QuestionCard.jsx:115,123`; my driver: second landing by the other pilgrim gave `again: true` on all 18 | VERIFIED |
| Outcome: "funny answers I can check" | Every quote and citation has an edition, source URL and date, and matches its source | 12 registry entries, each with edition, https URL, retrievedOn, rights, SHA-256; see Truth 4 | VERIFIED |

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: Landing on any of the 18 named, trap, shortcut and landmark spaces opens that space's own card with quip, plain 2-3 sentence answer, and expandable Go deeper (explanation, citations, one-line discussion prompt) | VERIFIED | `board.js` has 6 named + 3 dot + 2 shortcut + 7 landmark = 18 special spaces; `QUESTIONS` has exactly those 18 keys (my script). Every card has quip, 3-sentence answer, `deeper.body`, `deeper.verse`, `deeper.discuss`. Sea of Providence (103) asks "If God has already decided everything, why pray?" (`questions.js:671`). Gate: `questions.test.js:38-72` |
| 2 | SC2: A trap asks once on landing and not on each stuck turn; a shortcut shows its question and then moves the pilgrim; a second landing shows only the quip and "Show answer again" | VERIFIED | Trap: my driver put a pilgrim on 35, then drew a wrong color: `ts=next`, `question=null`, still on 35, still stuck. Freed draw (orange) moved to 40 with no card. Shortcut: pilgrim stays on 48 and 85 while the card is open and hops to 60 and 97 only on CONTINUE (`engine.js:86-90,100-107`). Repeat: `again: true` on second landing for all 18; `QuestionCard.jsx:115` hides the question when `again`. `engine.test.js -t QST-08`: 15 passed |
| 3 | SC3: Framed as "What Reformed Christians say"; comparison cards state Catholic, Lutheran and Arminian positions from those traditions' own sources; six character spaces speak in character with no invented quotation of a real person; Catholic ribbing is good-natured and cultural | VERIFIED | Frame label at `QuestionCard.jsx:114` from `QUESTION_UI.frame`. Comparisons: 118 Catholic from Trent (Waterworth 1848), 42 Lutheran from Small Catechism (reference only) and Formula of Concord Epitome, 85 Arminian from the 1610 Remonstrance (Schaff). CCC 1037 cited by paragraph only, never quoted (`sources/extracts/ccc.json` has `referenceOnly`, no text). Voices: Adam, Geneva, Wisdom first-person; Luther, Knox, Augustine narrated, no quotation marks in any quip or answer (my scan). My denylist scan (mass, Mary, pope, purgatory, indulgence, rosary, Antichrist, idolatry, heretic, hell) found only the word "hell" inside the CCC 1037 paraphrase in the 118 comparison block, which restates the Church's own point that God predestines no one to hell. The Castle of Rome quip is "The moat is full of Latin. The drawbridge is full of good questions." (cultural). Gates: `questions.test.js` fairness, voice, comparison and tone suites; all four sign-off sheets approved |
| 4 | SC4: Every shipped quotation and citation has a verification record (edition, source URL, date checked); the build fails if one is missing; public-domain quotations match word for word; confessions and theologians come from the named public-domain editions | VERIFIED | `sources/registry.json`: 12 sources, every entry has edition, https url, retrievedOn, rights, rawSha256 (bsb `label` is empty by design; the card shows "(BSB)" as a suffix). 136 `CITES` records, 54 with quotes; my independent fold-and-substring script found 0 mismatches and 0 missing sections; every quoted source is `public-domain` and the only non-public-domain source (ccc) carries no text. Editions: WCF 1647 text (Schaff), Dort (English text of 1618-19 as held by the RCA, Schaff), Heidelberg (Schaff English column), Institutes (Calvin Translation Society 1845, Beveridge), Augustine (NPNF 1886). Epigraph in `copy.js:111` equals the `epigraph` record (Institutes III.24.5). Enforcement: `verify.test.js` V1-V10 run in `npm test`, which `deploy.yml:35` runs before `npm run build` and deploy, so a missing record fails the pipeline (note: `npm run build` alone does not run the checks). Luther clause of ACC-03: the Martin Luther card quotes no Luther (user chose option (a) in sign-off 3, Q1, because no clean public-domain Cole text exists), so there is no Luther quotation to source. REQUIREMENTS.md ACC-03 was not reworded |
| 5 | SC5: Quips and plain answers read at about grade 6 to 8; heavy topics are warm and non-graphic; Slough, Dark Night and Valley cards are warm, not satirical | VERIFIED | My own Flesch-Kincaid pass with an independent syllable counter: highest quip or answer grade is 6.8 (card 98 answer); the repo's counter gives 7.0 max (card 17). All three traps are `tone: 'warm'` (`questions.js:368,469,507`) and point anxious readers to a parent or pastor. Gate: `questions.test.js` reading-level and warm-trap suites. Caveat: 04-REVIEW.md WR-04 says the repo syllable counter undercounts; my separate counter agrees, so the margin to grade 8 is real |
| 6 | The game waits while a card is open; the card cannot be dismissed except by Continue; Continue passes the turn exactly once | PRESENT_BEHAVIOR_UNVERIFIED | Reducer half VERIFIED: with a card open, `NEXT` and `DRAW` returned the identical state object for all 18 spaces (my driver). Shell half is wired (`QuestionCard.jsx:177-201`, native `<dialog>` with `showModal`, `onCancel` preventDefault, `onClose` re-open, `sent` ref) but nothing in the repo executes those effects. Routed to human verification |
| 7 | The original race still behaves as before (ENG-01 not regressed by the card flow) | VERIFIED | `npx vitest run`: 19 files, 622 passed, 1 skipped (the skipped test is the golden-fixture recorder, which must stay skipped). Characterization, replay and `noMathRandom` suites pass |
| 8 | The Phase 4 build is actually live and contains the cards | VERIFIED | `gh run list`: run 39183967689 on `e66c7f1`, completed, success. I fetched the live `index-*.js` bundle (317,858 bytes): it contains "If God has already decided everything, why pray", "What Reformed Christians say" and "Show answer again". `origin/main` is `e66c7f1`; local `main` is ahead by docs-only commits (`git diff --stat origin/main HEAD` touches only `.planning/` files) |

**Score:** 7/8 truths verified (1 present, behavior-unverified)

### Deferred Items

None. No gap was found, so nothing was matched against later phases. Question-pool, quiz and translation-picker work belongs to Phases 5 and 7 and is not claimed here.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/game/engine.js` | Pure reducer with `asked`, `question`, `CONTINUE`, trap-once, shortcut-after-Continue | VERIFIED | 138 lines, logic read in full; wired through `App.jsx:284,321-323` |
| `src/QuestionCard.jsx` | Four-state modal card, citations built from records | VERIFIED | 221 lines; imported at `App.jsx:9`, rendered at `:418`; `cardState`, `continueTurn`, `QuestionView` exported and tested |
| `src/content/questions.js` | 18 card records + `CITES` + `citeLabel` | VERIFIED | 1171 lines; 18 cards, 136 cites, no unused cite except `epigraph` (used by the setup screen) |
| `src/content/copy.js` | `QUESTION_UI` strings, space names, `ANCHORS`, epigraph | VERIFIED | Imported by the card and `App.jsx` |
| `sources/registry.json` + `sources/extracts/*.json` | Pinned source texts with hashes and check dates | VERIFIED | 12 entries, 12 extract files; my script reads them directly |
| `src/test-utils/verify.js`, `contentRules.js`, `readability.js` | Verifier and content gates | VERIFIED | Exercised by `verify.test.js`, `questions.test.js`, `readability.test.js`, all green |
| `scripts/fetch-sources.mjs`, `scripts/signoff.mjs` | Idempotent refresh; sheet generator with `--check` | VERIFIED | All four `signoff.mjs <tracer|traps|characters|places> --check` printed "up to date" and exited 0 |
| `04-SIGNOFF-1..4` sheets | User approval of every batch | VERIFIED | Each ends `Status: approved` with a verbatim reply recorded at a blocking checkpoint (replies are "Approve" or "approve"). I cannot independently confirm the user typed them; the sheets and the `--check` equality with shipped text are the evidence |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `App.jsx` reducer | `engine.js` | `useReducer(reducer, ...)` `App.jsx:284` | WIRED | DRAW, NEXT, CONTINUE dispatched at `:321-323` |
| `App.jsx` | `QuestionCard.jsx` | `ts==="question"&&g.question` `:418`, keyed by event count and space | WIRED | `onContinue=settle`, `onNext=next` |
| `QuestionCard.jsx` | `questions.js` | `QUESTIONS[question.at]`, `CITES`, `citeLabel` | WIRED | A space with no record would still show name and Continue; none exist now |
| `questions.js` CITES | `sources/extracts` | folded substring match in `verify.test.js` V3 | WIRED | Re-run independently by me: 54/54 |
| `deploy.yml` | tests then build then deploy | `npm test`, `npm run build` | WIRED | Latest run success |
| `engine.js` | `board.js` SPACES | `landed.type`, `landed.to` | WIRED | Shortcut targets 60 and 97 are plain spaces, so the hop never chains into another card |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `QuestionCard` | `card` | `QUESTIONS[question.at]`, `question.at` from reducer landing | Yes: 18 authored records, bundled into the live JS | FLOWING |
| `QuestionCard` citations | `CITES[id]` quote text | verbatim strings verified against `sources/extracts` | Yes | FLOWING |
| `App.jsx` card mount | `g.question` | `draw()` in `engine.js` | Yes: set only by a real landing | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full suite | `npx vitest run` | 19 files, 622 passed, 1 skipped | PASS |
| Production build | `npm run build` | built in 423 ms; PWA precache 8 entries | PASS |
| Sign-off sheets match shipped text | `node scripts/signoff.mjs {tracer,traps,characters,places} --check` | "up to date" x4, exit 0 each | PASS |
| QST-08 named tests | `npx vitest run src/game/engine.test.js -t "QST-08"` | 15 passed | PASS |
| 18 spaces open a card, block NEXT and DRAW, hop only on CONTINUE, repeat as `again` | scratchpad `flow.mjs` against the real reducer | 0 failures | PASS |
| Quotes match sources | scratchpad `check.mjs` (own fold, own substring search) | 54 quotes, 0 bad, 0 missing sections | PASS |
| Reading level | scratchpad `rl2.mjs` (own syllable counter) | max 6.8 | PASS |
| Live site has the cards | fetched the live bundle and counted three phrases | 1, 1, 1 | PASS |

### Probe Execution

SKIPPED: this phase declares no probe scripts and `scripts/` holds none named `probe-*.sh`.

### Requirements Coverage

All 12 phase requirement IDs appear in plan frontmatter and in REQUIREMENTS.md; none is orphaned (REQUIREMENTS.md maps exactly these 12 to Phase 4).

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|--------------|-------------|--------|----------|
| ACC-01 | 04-02, 04-03, 04-11, 04-13, 04-15 | Every quotation and citation has a verification record; build fails if missing | SATISFIED | Registry fields complete; V1-V10 in `npm test` gating `deploy.yml` (see Truth 4 note that a bare `npm run build` does not run them) |
| ACC-02 | 04-02 | Public-domain quotes checked mechanically by exact substring | SATISFIED | `src/test-utils/sources.js` `fold`/`matchQuote`; my independent re-run 54/54 |
| ACC-03 | 04-02, 04-03, 04-06, 04-08, 04-09, 04-10, 04-12 | Named public-domain editions | SATISFIED | WCF 1647, Dort, Heidelberg, Beveridge 1845 in registry. Luther in Cole: no Luther quoted by user decision (sign-off 3 Q1); wording of the requirement unchanged, so the Cole clause is met only vacuously. Flagged below |
| ACC-07 | 04-04, 04-05, 04-06, 04-07, 04-12, 04-13 | Grade 6-8, warm heavy topics, warm doubt/suffering quips | SATISFIED | Max grade 6.8 (mine) / 7.0 (repo); three traps warm; denylist/heavy-word gates |
| ACC-08 | 04-04, 04-11, 04-14 | Satire aimed at Calvinists; Catholic ribbing good-natured, no misstating | SATISFIED | Scan above; 118 quip is cultural; Catholic position quoted from Trent; CCC 1037 paraphrase matches the paragraph's content; user-approved at sign-off 4 Q1/Q2 |
| QST-02 | 04-01, 04-03, 04-05, 04-06, 04-07, 04-08, 04-09, 04-12, 04-13, 04-14, 04-15 | Each of the 18 spaces shows its own themed question | SATISFIED | Truth 1 |
| QST-05 | 04-01, 04-03, 04-05, 04-15 | Quip, plain answer, expandable Go deeper with citations and discussion prompt | SATISFIED | `QuestionCard.jsx:112-149` |
| QST-06 | 04-04, 04-08, 04-11, 04-14 | "What Reformed Christians say" frame; Catholic, Lutheran, Arminian from their own sources | SATISFIED | Truth 3 |
| QST-07 | 04-01, 04-03, 04-15 | Second landing shows quip and "Show answer again" | SATISFIED | Truth 2 |
| QST-08 | 04-01, 04-06, (04-15 body text) | Trap question appears once on landing | SATISFIED in code; tracking file stale | Truth 2. REQUIREMENTS.md still shows `[ ]` and "Pending" for QST-08 (lines 47 and 131); 04-15's `requirements:` frontmatter omitted it, so no plan closed it. See Gaps Summary |
| QST-09 | 04-01, 04-03, 04-11, 04-15 | Shortcut shows its question first, then moves the pilgrim | SATISFIED | Truth 2 |
| QST-10 | 04-04, 04-08, 04-09, 04-10 | Six character spaces in character; no invented quotation attributed to a real person | SATISFIED | Voice gate; no quotation marks in any quip or answer; the disputed "Here I stand" line removed from the Luther board description (sign-off 3 Q2 keeps "Sola fide: by faith alone.") |

### Prohibitions (must_haves.prohibitions)

Test-tier items have wired enforcement (so they are not fail-closed):

| Prohibition (short) | Plans | Enforcement evidence | Result |
|---------------------|-------|----------------------|--------|
| No quotation unless a verified substring of the named edition; no invented attribution | 04-02, 04-08, 04-09 | V3, V9 in `verify.test.js`; my own re-run | HELD |
| No copyrighted text stored or quoted | 04-02, 04-11 | V4; `ccc` is `referenceOnly` with no text; no quote cites a non-public-domain source | HELD |
| Do not change rendered epigraph while retiring its old record | 04-03 | `copy.test.js` epigraph tests; `copy.js:111` equals the CITES record | HELD |
| Never leave a board where a special space has no card | 04-13, 04-15 | `questions.test.js:38-72`; my key comparison | HELD |

Judgment-tier items. These get a NON-AUTHORITATIVE LLM-judge verdict from me and are flagged `unverified-prohibition, human review recommended` where the only resolution is the user's sign-off reply, which I cannot independently authenticate:

| Prohibition (short) | Plans | My verdict (non-authoritative) | Flag |
|---------------------|-------|--------------------------------|------|
| Never address, name or label the landing pilgrim on a card | 04-01 | Held structurally: `QuestionCard` receives only `{at, again, to}` and no player data | none (structural) |
| Traps and doubt/suffering cards not satirical; no suggestion that an anxious reader is not elect | 04-04, 04-06 | Held: warm tone, pastor/parent pointer, gate tests | human review recommended (sign-off 2 is the resolution) |
| No mocking the Mass, Mary or the pope; no WCF 25.6; tradition positions only from own sources | 04-04, 04-08, 04-11, 04-12, 04-14 | Held: scan clean, no 25.6 cite, comparison sources checked | human review recommended (sign-off 3 and 4) |
| Do not treat a model's reading as verification of a paraphrase | 04-02, 04-04 | Held in process: sheets print source text beside each paraphrase | process item |
| Do not weaken a gate to pass an edit; no card approved or content work started without the user's explicit reply | 04-05, 04-07, 04-10, 04-14 | No gate-weakening visible: sign-off sheets report "Exceptions: none"; all four sheets record a verbatim reply | process item |
| No push without the user's explicit answer; no reload of a game in progress | 04-15 | Single push `4968da9..e66c7f1` recorded after reply "push"; mid-game no-reload proven in the live run | process item |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (modified source files) | n/a | TBD, FIXME, XXX, TODO, HACK, PLACEHOLDER | None found | The one grep hit (`scripts/fetch-sources.mjs:154`) is a Roman numeral "XXXIII" in prose |
| `src/QuestionCard.jsx` | 127 | `aria-controls` points at an element that is not rendered while Go deeper is collapsed; `QuestionCard.test.jsx:69-70` asserts that state | Warning (advisory, 04-REVIEW WR-01) | Low-impact ARIA validity defect; no functional failure |
| `src/QuestionCard.jsx` | 167-221 | Dialog shell effects untested (WR-02) | Warning | Source of the one behavior-unverified truth |
| `scripts/signoff.mjs`, CI | n/a | No CI step runs `signoff --check` (WR-03) | Warning | Approved wording could drift unnoticed; I ran all four checks and there is no drift now |
| `src/test-utils/readability.js` | n/a | Syllable counter undercounts (WR-04) | Warning | My independent count still tops out at 6.8, so no card is affected today |

04-REVIEW.md lists 0 critical, 4 warning, 8 info, all dispositioned open in 04-REVIEW-DISPOSITION.md. None blocks the goal.

### Human Verification Required

See the `human_verification` block in the frontmatter. Summary:

1. **Card on a phone in portrait.** Expected: readable without zooming, only the body scrolls, Continue always visible, board taps ignored.
2. **Update offer after full close and reopen.** Expected: "A new version will load when you start." then a single reload on Start.
3. **No reload mid-game on a real device**, including the Play Again hint and Start loading the new build (the leg the live script missed).
4. **Keyboard and screen reader on the card**, which also settles the dialog-shell invariants in Truth 6.

### Gaps Summary

No goal-blocking gap. The phase delivers what its user story promises: all 18 special spaces open their own card, every quote and citation on them is mechanically matched to a pinned public-domain source (re-verified by me, 54 of 54), and the Phase 4 build is live.

Items for the orchestrator, none of which block the goal:

- **Stale tracking (WARNING).** `.planning/REQUIREMENTS.md` still shows QST-08 as `[ ]` (line 47) and "Pending" (line 131), although the code, 15 engine tests and the 04-15 Edge run satisfy it. 04-15's plan `requirements:` list did not include QST-08, so no plan ever closed it. `.planning/ROADMAP.md:19` also still shows the Phase 4 line as `- [ ]`. I did not modify either file.
- **ACC-03 wording (WARNING).** The Luther clause ("Luther in Cole's translation") is satisfied only because no Luther words ship (user decision, sign-off 3 Q1). If a later phase quotes Luther, the requirement text needs the amendment the sign-off sheet offered as option (b), or a Cole source. Consider rewording ACC-03 when Phase 5 starts.
- **ACC-01 phrasing (WARNING).** "The build fails" is enforced by `npm test` in CI before `npm run build`, not by `npm run build` alone. This matches the project's deploy gate but not a literal reading.
- **Review warnings WR-01 to WR-04** remain open by disposition and are worth scheduling, especially WR-02 (it would convert Truth 6 to VERIFIED) and WR-03 (a one-test addition protecting the core value).

---

_Verified: 2026-10-19T03:20:00Z_
_Verifier: Claude (gsd-verifier)_
