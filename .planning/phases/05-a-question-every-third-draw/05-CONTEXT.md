# Phase 5: A Question Every Third Draw - Context

**Gathered:** 2026-10-19
**Status:** Ready for planning

<domain>
## Phase Boundary

New generic question spaces, each with a visible marker and keeping its color, placed by simulation so that 0.30 to 0.36 of draws raise a question (QST-01). They deal from a verified pool of 40 or more questions with no repeats within a game, the core set first (fatalism, why pray, why evangelize, how can I know I'm elect, each worded differently from its fixed-space version); an empty pool makes the space a rest stop, and fewer than 1% of 4-player games may run out (QST-03, QST-04). An optional Quiz mode (off by default) asks the active player to pick one of 3 options or Pass before the reveal, with no timer; the reveal marks the right option with icon and text and names what each wrong option is; a correct answer moves the pilgrim 2 plain spaces (QUIZ-01 to QUIZ-05). Quiz options are also added to the 18 fixed cards from Phase 4.

Not in this phase: phone bottom sheet, Large text, projector layout and the "Pass to [next pilgrim]" cue (Phase 6); the translation picker, offline completeness and the offline notice (Phase 7); the game-feel UI pass (pending todo, after Phase 6). Out of scope for the project: a question library, remembering seen questions across games, timers, scores or wrong-answer penalties (REQUIREMENTS.md Out of Scope).

</domain>

<decisions>
## Implementation Decisions

### Carried forward from Phase 4 (do not reopen)
- Card shell and states stay as built (Phase 4 D-01 to D-03): an overlay on the dimmed board, play waits for Continue, and with Quiz mode off the first view is name, question and quip with the answer behind "Show the answer" and Go deeper collapsed.
- "Already asked" is whole-table, per game (Phase 4 D-04). A repeat landing on a fixed space shows the quip and "Show answer again" only, with no quiz and no bonus (QST-07).
- Every pool card and every quiz option passes the Phase 4 gates: quoted phrases are verified exact substrings of a named public-domain edition, and paraphrases are shown beside the cited section text at sign-off (Phase 4 D-07 to D-09); one BSB verse in full per card (D-08); plain-text citations (D-10); the grade-8 reading gate with approval-only exceptions (D-17); tone, voice and fairness rules (ACC-07, ACC-08, QST-06 "What Reformed Christians say").

### Pool writing and release
- **D-01:** One release at the end of the phase. Nothing is pushed until every pool question and the quiz options for all 18 fixed cards are signed off, the density and exhaustion simulations pass, and the phase verifies; then one push behind the user's explicit go-ahead (Phase 4 D-18 rule). Players never see a board where the new spaces mostly act as rest stops. Verification includes the two-deploy update check (`docs/PWA.md`).
- **D-02:** Line-up sheet first. Before any pool card is written, the user approves a one-page line-up in the phase folder: research drafts P01 to P25 (`.planning/research/FEATURES.md` "Pool (25)") plus about 15 to 20 new questions, enough for the simulated pool size (40 or more). Each row gives the question line, topic, planned sources and weight (light, medium, heavy), and flags overlap with the 18 fixed cards (for example P16 vs Sea of Providence, P13 vs Slough of Despond, P18 and P19 vs the Martin Luther and Path of Election comparison blocks). Wording is polished at batch sign-off; the line-up locks topics.
- **D-03:** Tracer first, then themed batches, each a blocking human sign-off in a sign-off file (Phase 4 D-15, D-16 pattern via `scripts/signoff.mjs`). Order: (1) tracer: P01 "Isn't Calvinism just fatalism?" end to end through the marker, pool draw, quiz options, reveal labels and bonus; (2) the other three core-set questions; (3) quiz options for the 18 fixed cards; (4) the rest of the pool in themed batches of about 8 to 10 (for example TULIP letters, assurance and comfort, heavy topics, other traditions). About 6 to 7 sheets. Each sheet shows every layer, the 3 options with their labels, quotes beside matched source text, paraphrases beside cited sections, and reading-level scores.
- **D-04:** Core-set order: the first pool landing of every game asks the fatalism question (P01); the other three core questions follow in seeded order; then the rest of the pool in seeded order.

### Question spaces on the board
- **D-05:** The marker is a small gold "?" drawn inside the colored circle, with no label or icon above the space. The space keeps its color and type (research: `question` is an orthogonal field on the space, never a new color or type, so `findNext` and card reachability are unchanged). The marker is also in the space's accessible name. The 18 special spaces keep their own icons and names.
- **D-06:** Every new space shares one name, used as the pool card's heading and in the log and turn message (working name "A Wayside Question"; exact words settled at the tracer sign-off). Pool cards have no per-question titles.
- **D-07:** Rest stop when the pool is empty: no card opens; the turn message and log carry a short rest line (for example "A quiet stretch of road. Rest a moment."); no quiz, no bonus; play moves on. Never reshuffle the pool (that would break no-repeats).

### Quiz on the card
- **D-08:** With Quiz mode on, the first view is the space name, the question, the 3 options and Pass. The quip appears with the reveal, beside the marked answer, so a quip that hints at the answer cannot spoil it. With Quiz mode off, every card behaves exactly as in Phase 4.
- **D-09:** Option order is shuffled for each showing from the game's seed, so a `?seed=` replay shows the same order. The shuffle uses its own salted state derived from the seed and never draws from the deck stream (`src/game/rng.js:8-11`), so card draws, the characterization fixture and seeded replays stay unchanged. The pool order (D-04) follows the same rule.
- **D-10:** Trap landings (Slough of Despond, Dark Night of the Soul, Valley of the Shadow) still offer the quiz, with a short gentle line before the pick saying there is no bonus from here (for example "No bonus from the Slough, but give it a try."). The reveal works as usual. The line follows the warm-trap tone rule (ACC-07).
- **D-11:** Wrong options carry one of two kinds of label on the reveal. A real error that no living tradition teaches gets a named label and one plain line (for example "Fatalism: ..."). A position another tradition actually holds is labeled by its owner, not as an error (for example "Not the Reformed answer: this is what Arminians teach (Remonstrance Art. I)"), stated from that tradition's own sources (QST-06, ACC-08), and its citation passes the same verifier. The right option is marked with an icon and text, never color alone (QUIZ-03).
- **D-12:** The table may talk it over; the active pilgrim taps the choice. The rules text says so (wording at sign-off; for example "Talk it over if you like; the pilgrim whose turn it is makes the call."). The bonus goes to the active pilgrim. Wrong and Pass cost nothing and still show the answer (QUIZ-05).

### Bonus move
- **D-13:** The +2 is applied on Continue, the same way the shortcut hop is (`continueQuestion` in `src/game/engine.js`). The reveal says the pilgrim will move ahead when they continue; Continue closes the card, moves the pilgrim, and the log gets its own bonus line. One reducer path changes position after a card.
- **D-14:** On a shortcut space with a correct answer, Continue makes the hop first (48 to 60, 85 to 97) and then takes the 2 bonus steps from the destination, as two log lines.
- **D-15:** Near the end, the bonus walks up to 2 plain spaces and stops at 132: with 1 plain space left it moves 1; with none, the reveal says the road ahead is too short and no move happens. The bonus never wins the game. "Plain" means `type === 'normal'` with no question marker, so the bonus skips traps, shortcuts, special and question spaces and triggers nothing (QUIZ-04).
- **D-16:** No bonus while trapped (QUIZ-04; D-10 explains it on the card). No extra anti-farm state is needed: repeat fixed landings have no quiz (QST-07, whole-table asked) and pool questions never repeat.

### Claude's Discretion
- Exact placement and count of the new question spaces, chosen by a seeded Monte Carlo simulation on the real engine (`scripts/simulate.mjs` per research) to hold 0.30 to 0.36 questions per draw across 2 to 4 players. Constraints: keep new spaces off 0, 133, the shortcut destinations 60 and 97, the 18 specials and 126 to 132 (endgame overshoot); keep them at least 2 from labeled specials where the rate allows. The final pool size comes from the exhaustion simulation (fewer than 1% of 4-player games run out), with a margin; research expects about 27 new spaces and 40 or more questions.
- The data shape for pool questions and quiz options (the Phase 4 `QUESTIONS` / `CITES` pattern in `src/content/questions.js`), how pool spaces are flagged in `src/game/board.js`, and the engine state for pool order, the pool cursor, the quiz pick and the pending bonus, provided the reducer stays pure and seeded, `copy.js` and `questions.js` import nothing, and game modules never import content.
- Where the Quiz mode toggle sits on the setup screen and how it is carried through the update-on-Start handoff (`ppp:start-after-update`) and Play Again; whether Quiz mode is part of a shared `?seed=` link.
- Exact wording of the pool heading, rest line, trapped line, "road too short" line, Pass button and rules line, all at sign-off.
- Test environment stays Vitest node with `renderToString`; no jsdom.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` Phase 5: goal, five success criteria and Notes (pool authoring is the long tail; quiz options also go on the 18 fixed questions; rerun placement simulation on the real engine; keep new spaces off 126 to 132; markers are an overlay flag; "why pray?" space reached in only about 20% of 4-player games; two-deploy update check).
- `.planning/REQUIREMENTS.md`: QST-01, QST-03, QST-04, QUIZ-01 to QUIZ-05; Out of Scope table (no timers, scores or penalties; per-game memory only).
- `.planning/PROJECT.md` Key Decisions.

### Research
- `.planning/research/ARCHITECTURE.md` "Placement and density", "Pool draw without repeats", bonus rules (QUIZ_BONUS_STEPS, quiet-space walk, cap at 132, trapped player) and "How new question spaces interact with the color cycle and findNext".
- `.planning/research/PITFALLS.md` E6 (simulation of the board: draws per game, about 45 spaces for one in three, trap starvation, endgame overshoot), Pitfall 18 (question pauses and pace), Pitfall 19 (repeated landings), and the marker-as-overlay guidance.
- `.planning/research/FEATURES.md` "B. Quiz mode", "Pool (25)" (P01 to P25 drafts), "Voice: satire done fairly", "Gaps and items to resolve later" (P18 and P19 unverified; pool sizing by simulation).

### Prior phase decisions
- `.planning/phases/04-hard-questions-on-the-special-spaces/04-CONTEXT.md`: D-01 to D-18 (card, verification, voices, sign-off, single release).
- `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-1-tracer.md`: the sign-off sheet format to follow.
- `.planning/phases/03-honest-copy-on-a-tested-engine/03-CONTEXT.md`: copy module rule and banned-phrase guard.
- `docs/PWA.md` "Two-deploy update check": required in verification.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/QuestionCard.jsx`: the self-contained card with four states (`cardState`: first, again, revealed, deeper) and `continueTurn`; the quiz adds states between first and revealed.
- `src/content/questions.js`: `SOURCES`, atomic `CITES` and `QUESTIONS` keyed by space index; pool questions and quiz options extend this pattern. `src/content/questions.test.js` and `src/content/verify.test.js` are the gates new content must pass.
- `scripts/signoff.mjs`: generates the sign-off sheets; extend it for pool cards and quiz options. `scripts/fetch-sources.mjs`: pinned source texts.
- `src/game/rng.js`: `shuffle(arr, state)` returns `[copy, state]`; the header (lines 8 to 11) already requires Phase 5 randomness to use a salted state derived from the seed.

### Established Patterns
- `src/game/engine.js` `draw` sets `ts: 'question'` and `question: { at, again, to }` on special landings; `continueQuestion` makes the shortcut hop and emits a `shortcut` event. The bonus (D-13, D-14) and the pool draw hang off the same path.
- `src/game/board.js` builds `SPACES` from index lists; question spaces become an orthogonal flag that leaves `color` and `type` alone so `findNext` is untouched.
- Content never imported by game modules; `narrate()` in `src/content/copy.js` turns engine events into text, so new events (pool landing, rest stop, bonus) need narration entries.
- The Phase 3 characterization suite (`src/App.characterization.test.jsx`, `src/__fixtures__/legacy-trace.json`) and seeded replay must keep passing; with Quiz mode off, card draws must be unchanged. New question spaces will add card stops to the trace, so expect a named, reviewed exemption path like Phase 4's `luther-desc`.

### Integration Points
- Setup screen in `src/App.jsx` (player-count buttons near line 352) gets the Quiz mode toggle; `begin` (line 309) and the start handoff (line 318) carry `numP` and seed today and will need the quiz flag.
- Board rendering in `src/App.jsx` (lines 183 to 226) draws the new "?" marker.
- `npm test` gates the deploy in `.github/workflows/deploy.yml`; the density and exhaustion simulations join it as seeded tests.

</code_context>

<specifics>
## Specific Ideas

- Tracer: P01 "Isn't Calvinism just fatalism?" (WCF 3.1, 3.6, 5.2, 9.1; Dort III/IV.16; Acts 27:22, 27:31; Phil 2:12-13 per FEATURES.md), with labeled wrong options such as fatalism and "God is the author of sin".
- Working pool heading: "A Wayside Question".
- Rest line direction: "A quiet stretch of road. Rest a moment."
- Trapped line direction: "No bonus from the Slough, but give it a try."
- Other-tradition label direction: "Not the Reformed answer: this is what Arminians teach (Remonstrance Art. I)."
- Rules line direction: "Talk it over if you like; the pilgrim whose turn it is makes the call."

</specifics>

<deferred>
## Deferred Ideas

- Engine-first staged release, and a quiz-only first release on the 18 fixed cards: offered, not chosen (D-01).
- A gold ring or an above-space icon for question spaces: offered, not chosen (D-05).
- A Bunyan "Interpreter" voice or per-question titles for pool cards: offered, not chosen (D-06).
- A small rest card when the pool runs out: offered, not chosen (D-07).
- Applying the bonus at once on reveal: offered, not chosen (D-13).

### Reviewed Todos (not folded)
- 2026-09-29 Game-feel UI pass with Fable 5.1 (`.planning/todos/pending/2026-09-29-game-feel-ui-pass-with-fable-5-1.md`): kept deferred again; it fits best after Phase 6, once the question card, quiz and layout exist.

</deferred>

---

*Phase: 05-a-question-every-third-draw*
*Context gathered: 2026-10-19*
