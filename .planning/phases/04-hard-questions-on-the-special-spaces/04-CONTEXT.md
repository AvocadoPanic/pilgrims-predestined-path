# Phase 4: Hard Questions on the Special Spaces - Context

**Gathered:** 2026-10-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Each of the 18 existing special spaces (6 character, 3 trap, 2 shortcut, 7 landmark) opens its own question card when a pilgrim lands there: a one-line quip, a plain two-to-three sentence answer, and an expandable "Go deeper" with fuller explanation, citations and a one-line discussion prompt. The phase also delivers the content schema, the citation verifier with a verification record for every quotation and citation (including the Phase 3 epigraph), and the reading-level and tone rules that will gate all later content, including the Phase 5 pool.

Not in this phase: new generic question spaces, the pool and the one-in-three density (Phase 5), quiz mode (Phase 5), phone bottom sheet, Large text and projector layout (Phase 6), the translation picker and offline Bible text (Phase 7).

</domain>

<decisions>
## Implementation Decisions

### Card on the board
- **D-01:** The question card is an overlay centered on the board, with the board dimmed behind it. Phase 6 may turn it into a phone bottom sheet (LAY-01); keep the card a self-contained component so that change is local.
- **D-02:** Play waits while the card is open. Someone taps Continue, then the turn moves on. No auto-dismiss.
- **D-03:** On first view the card shows the space name, the question and the quip. The plain answer sits behind a "Show the answer" tap; "Go deeper" is collapsed until opened. (User chose this over showing the answer at once; it also gives Phase 5's quiz a natural place to sit between question and answer.)
- **D-04:** "Already asked" (QST-07) is tracked for the whole table, per game: once any pilgrim has landed on a space, every later landing on it that game, by anyone, shows only the quip and a "Show answer again" button. Nothing is remembered across games (PROJECT.md Out of Scope).
- **D-05:** Any landing on a character space asks its question, including a character card that moves the pilgrim backward. Character spaces are reachable only by character cards (`src/game/board.js:5`), so without this their six cards would never show.
- **D-06:** Already fixed by requirements, restated so the planner does not reopen them: a trap asks once on landing, not on each turn spent stuck (QST-08); a shortcut shows its card first and moves the pilgrim along the shortcut after Continue (QST-09).

### Quotation and verification
- **D-07:** Each card's Go deeper quotes one or two short key phrases from a confession or theologian word for word. Everything else is plain-language paraphrase with section references. Every quoted phrase is a whitespace-normalized exact substring of a cached copy of its named public-domain edition (Pitfall 9); a phrase that does not match is shown without quotation marks as paraphrase, or cut.
- **D-08:** Each card quotes one key Bible verse in full in Go deeper, in BSB (roadmap note: BSB until Phase 7); other verses appear as references only. This keeps Phase 7's four-translation work at about one verse per card.
- **D-09:** A paraphrase is confirmed in two steps: the build checks that every cited section exists in the cached source text and has a verification record (ACC-01), and the sign-off file shows each paraphrase next to the actual text of the section it cites, so the user confirms the meaning. The model's own reading is never the check (Pitfall 9).
- **D-10:** Citations show to players as plain text (e.g. "WCF 5.3", "Calvin, Institutes III.20.3 (Beveridge)"). No links to sources on the card. Verse "read in context" links arrive with BIB-02 in Phase 7.

### Question line-up and voices
- **D-11:** The 18 fixed questions are the research drafts F01 to F18 in `.planning/research/FEATURES.md` ("Question Bank", "Fixed slots"), one per space as listed there. The assignments are locked; the wording is polished at sign-off.
- **D-12:** Character voices split by kind. Brother Adam, Lady Geneva and Queen Wisdom (biblical or personified figures) speak their quip in the first person. Martin Luther, Augustine and John Knox are narrated in the third person (e.g. "Luther nails a note to the door: ..."), and any words inside quotation marks on their cards are real, located in a named public-domain edition, and verified under D-07. No invented quotation is attributed to a real person (QST-10).
- **D-13:** Comparison cards (QST-06) live on three home spaces: Castle of Rome states the Catholic position (Trent, Catechism of the Catholic Church), Martin Luther the Lutheran position (Book of Concord), Path of Election the Arminian position (Remonstrance and Arminian sources). Each tradition is stated from its own sources. Every other card is framed "What Reformed Christians say" only.
- **D-14:** The space keeps the name "Castle of Rome" and its icon. Its card does the reframing: a fair comparison in the Church's own words and a culture-level joke Catholics would tell themselves (ACC-08). Never the Mass, Mary, the pope as a person, or the WCF 25.6 "Antichrist" clause.

### Writing and sign-off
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

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` Phase 4: goal, five success criteria, and Notes (schema and verifier before authoring; BSB until Phase 7; research gaps to close: no public-domain Heidelberg Catechism or Luther (Cole) text opened yet, WCF refs checked against the American text and needing re-check against the original 1646/1647 text, chapters 20, 23, 25 and 31 differ; two-deploy update check in verification).
- `.planning/REQUIREMENTS.md`: QST-02, QST-05 to QST-10, ACC-01 to ACC-03, ACC-07, ACC-08.
- `.planning/PROJECT.md` Key Decisions: original 1646/1647 Westminster Confession; verification by citation checking with no human theology reviewer; Calvinists as the main butt of satire with good-natured Catholic ribbing; per-game memory only.

### Content drafts and voice
- `.planning/research/FEATURES.md` "Question Bank", "Fixed slots (18)": the locked line-up (D-11) with draft answers, refs, Scripture and handling notes per space.
- `.planning/research/FEATURES.md` "Voice: satire done fairly": the six voice rules, Catholic ribbing limits, verified Catholic source lines (CCC 1037; Trent Sess. VI ch. 12, canons 4, 16, 17; Aquinas Summa I q.23 a.3), sample quips.
- `.planning/research/FEATURES.md` "Gaps and items to resolve later": unverified Lutheran and Arminian sides, edition choices, Second Council of Orange.

### Accuracy pitfalls
- `.planning/research/PITFALLS.md` Pitfall 7 (misattributed quotations), 8 (copyrighted translations of public-domain authors), 9 (model-checked citations are not verification; atomic quote records), 10 (fatalism vs providence), 12 (reprobation), 14 (strawmanned traditions, Castle of Rome), 15 ("Reformed" as one voice), 17 (content for children), 18 (question pauses and pace), 19 (repeated landings).

### Prior phase decisions
- `.planning/phases/03-honest-copy-on-a-tested-engine/03-CONTEXT.md`: D-11 (copy module), D-13 (blocking copy sign-off), D-15 and D-16 (epigraph verified; formal record due in this phase), D-17 (TULIP anchors), D-18 (banned-phrase guard).
- `.planning/phases/03-honest-copy-on-a-tested-engine/03-COPY-SIGNOFF.md`: the sign-off file pattern D-16 follows.
- `docs/PWA.md` "Two-deploy update check": required in this phase's verification.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/content/copy.js`: all player-facing text. `SPACE_TEXT` (space names, icons, one-line descriptions keyed by index) is where card content connects; `ANCHORS` and `EPIGRAPH_SOURCE` (lines 164 to 185) are data already prepared for this phase's verification pipeline and never rendered.
- `src/test-utils/bannedPhrases.js` with `src/content/copy.test.js`, `src/content/sourceScan.test.js` and `src/build-output.test.js`: the three-layer banned-phrase guard; new card text must pass it, and the tone and reading-level gates can follow the same three-layer shape.
- `src/game/board.js`: `NAMED_IDX`, `DOT_IDX`, `SHORTCUT_IDX`, `LANDMARK_IDX` and `SPACES` give the 18 indices and their types.

### Established Patterns
- Game modules never import copy; `copy.js` imports nothing. The view merges text and structure by space index.
- `src/game/engine.js` `reducer` is pure and seeded; the engine emits events (`trap`, `shortcut`, landing) that `narrate()` in `copy.js` turns into messages. A question overlay should hang off these landing events.
- The shortcut currently moves the pilgrim in the same step as the landing (`src/game/engine.js:80-82`); D-06 / QST-09 needs the card shown before that move takes effect.
- Inline styles throughout `src/App.jsx`; `CardView` (`src/App.jsx:251`) is the existing card look (EB Garamond, gold on dark).
- Tests: Vitest, node environment, `renderToString`; `src/App.flow.test.jsx` drives full flows through the real App.

### Integration Points
- `src/App.jsx` play screen: the overlay mounts over the board; Continue gates the next turn.
- Engine state: per-game "asked" set (D-04) belongs in game state so it resets with Play Again and replays with a seed.
- Build gates: new verification, reading-level and tone tests join `npm test`, which already blocks deploys in `.github/workflows/deploy.yml`.

</code_context>

<specifics>
## Specific Ideas

- Tracer card: Sea of Providence, "If God has already decided everything, why pray?"; anchors WCF 3.6, 5.2, 5.3; Calvin Institutes III.20.3; Acts 27:22 and 27:31 as the means-and-ends example (FEATURES.md F16).
- Narrated real-person example: "Luther nails a note to the door: ..."
- Castle of Rome joke direction: "The moat is full of Latin. The drawbridge is full of good questions."
- Sea of Providence quip direction: "Yes, God knew you were going to ask. That is why he told you to."

</specifics>

<deferred>
## Deferred Ideas

- Links from citations to online sources: not chosen (D-10); verse context links come with BIB-02 in Phase 7.
- A setup switch for quips-only fast games: offered, not chosen.
- Renaming Castle of Rome: offered, not chosen (D-14).
- Short "Others say" notes on every card where traditions differ: offered, not chosen (D-13).

### Reviewed Todos (not folded)
- 2026-09-29 Game-feel UI pass with Fable 5.1 (`.planning/todos/pending/2026-09-29-game-feel-ui-pass-with-fable-5-1.md`): kept deferred again; the todo says it fits best after Phase 6, once the question card, quiz and layout exist.

</deferred>

---

*Phase: 04-hard-questions-on-the-special-spaces*
*Context gathered: 2026-10-18*
