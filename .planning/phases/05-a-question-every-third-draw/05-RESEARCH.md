# Phase 5: A Question Every Third Draw - Research

**Researched:** 2026-10-20
**Domain:** Pure-reducer game engine extension (seeded pool, quiz, bonus walk), React question-card views, content-verification tooling, seeded Monte Carlo density tests
**Confidence:** HIGH on engine, test-harness and simulation findings (read and ran against the real code this session); MEDIUM on content-tooling effort estimates (inferred from reading Phase 4 tooling)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Carried forward from Phase 4 (do not reopen)**
- Card shell and states stay as built (Phase 4 D-01 to D-03): an overlay on the dimmed board, play waits for Continue, and with Quiz mode off the first view is name, question and quip with the answer behind "Show the answer" and Go deeper collapsed.
- "Already asked" is whole-table, per game (Phase 4 D-04). A repeat landing on a fixed space shows the quip and "Show answer again" only, with no quiz and no bonus (QST-07).
- Every pool card and every quiz option passes the Phase 4 gates: quoted phrases are verified exact substrings of a named public-domain edition, and paraphrases are shown beside the cited section text at sign-off (Phase 4 D-07 to D-09); one BSB verse in full per card (D-08); plain-text citations (D-10); the grade-8 reading gate with approval-only exceptions (D-17); tone, voice and fairness rules (ACC-07, ACC-08, QST-06 "What Reformed Christians say").

**Pool writing and release**
- **D-01:** One release at the end of the phase. Nothing is pushed until every pool question and the quiz options for all 18 fixed cards are signed off, the density and exhaustion simulations pass, and the phase verifies; then one push behind the user's explicit go-ahead (Phase 4 D-18 rule). Players never see a board where the new spaces mostly act as rest stops. Verification includes the two-deploy update check (`docs/PWA.md`).
- **D-02:** Line-up sheet first. Before any pool card is written, the user approves a one-page line-up in the phase folder: research drafts P01 to P25 (`.planning/research/FEATURES.md` "Pool (25)") plus about 15 to 20 new questions, enough for the simulated pool size (40 or more). Each row gives the question line, topic, planned sources and weight (light, medium, heavy), and flags overlap with the 18 fixed cards (for example P16 vs Sea of Providence, P13 vs Slough of Despond, P18 and P19 vs the Martin Luther and Path of Election comparison blocks). Wording is polished at batch sign-off; the line-up locks topics.
- **D-03:** Tracer first, then themed batches, each a blocking human sign-off in a sign-off file (Phase 4 D-15, D-16 pattern via `scripts/signoff.mjs`). Order: (1) tracer: P01 "Isn't Calvinism just fatalism?" end to end through the marker, pool draw, quiz options, reveal labels and bonus; (2) the other three core-set questions; (3) quiz options for the 18 fixed cards; (4) the rest of the pool in themed batches of about 8 to 10 (for example TULIP letters, assurance and comfort, heavy topics, other traditions). About 6 to 7 sheets. Each sheet shows every layer, the 3 options with their labels, quotes beside matched source text, paraphrases beside cited sections, and reading-level scores.
- **D-04:** Core-set order: the first pool landing of every game asks the fatalism question (P01); the other three core questions follow in seeded order; then the rest of the pool in seeded order.

**Question spaces on the board**
- **D-05:** The marker is a small gold "?" drawn inside the colored circle, with no label or icon above the space. The space keeps its color and type (research: `question` is an orthogonal field on the space, never a new color or type, so `findNext` and card reachability are unchanged). The marker is also in the space's accessible name. The 18 special spaces keep their own icons and names.
- **D-06:** Every new space shares one name, used as the pool card's heading and in the log and turn message (working name "A Wayside Question"; exact words settled at the tracer sign-off). Pool cards have no per-question titles.
- **D-07:** Rest stop when the pool is empty: no card opens; the turn message and log carry a short rest line (for example "A quiet stretch of road. Rest a moment."); no quiz, no bonus; play moves on. Never reshuffle the pool (that would break no-repeats).

**Quiz on the card**
- **D-08:** With Quiz mode on, the first view is the space name, the question, the 3 options and Pass. The quip appears with the reveal, beside the marked answer, so a quip that hints at the answer cannot spoil it. With Quiz mode off, every card behaves exactly as in Phase 4.
- **D-09:** Option order is shuffled for each showing from the game's seed, so a `?seed=` replay shows the same order. The shuffle uses its own salted state derived from the seed and never draws from the deck stream (`src/game/rng.js:8-11`), so card draws, the characterization fixture and seeded replays stay unchanged. The pool order (D-04) follows the same rule.
- **D-10:** Trap landings (Slough of Despond, Dark Night of the Soul, Valley of the Shadow) still offer the quiz, with a short gentle line before the pick saying there is no bonus from here (for example "No bonus from the Slough, but give it a try."). The reveal works as usual. The line follows the warm-trap tone rule (ACC-07).
- **D-11:** Wrong options carry one of two kinds of label on the reveal. A real error that no living tradition teaches gets a named label and one plain line (for example "Fatalism: ..."). A position another tradition actually holds is labeled by its owner, not as an error (for example "Not the Reformed answer: this is what Arminians teach (Remonstrance Art. I)"), stated from that tradition's own sources (QST-06, ACC-08), and its citation passes the same verifier. The right option is marked with an icon and text, never color alone (QUIZ-03).
- **D-12:** The table may talk it over; the active pilgrim taps the choice. The rules text says so (wording at sign-off; for example "Talk it over if you like; the pilgrim whose turn it is makes the call."). The bonus goes to the active pilgrim. Wrong and Pass cost nothing and still show the answer (QUIZ-05).

**Bonus move**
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

### Deferred Ideas (OUT OF SCOPE)
- Engine-first staged release, and a quiz-only first release on the 18 fixed cards: offered, not chosen (D-01).
- A gold ring or an above-space icon for question spaces: offered, not chosen (D-05).
- A Bunyan "Interpreter" voice or per-question titles for pool cards: offered, not chosen (D-06).
- A small rest card when the pool runs out: offered, not chosen (D-07).
- Applying the bonus at once on reveal: offered, not chosen (D-13).
- Not in this phase: phone bottom sheet, Large text, projector layout and the "Pass to [next pilgrim]" cue (Phase 6); the translation picker, offline completeness and the offline notice (Phase 7); the game-feel UI pass (pending todo, after Phase 6). Out of scope for the project: a question library, remembering seen questions across games, timers, scores or wrong-answer penalties.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| QST-01 | About one draw in three lands on a question space (seeded simulation enforces 0.30 to 0.36 per draw); visible marker; color kept so movement is unchanged | Placement simulation on the real reducer: 22 spaces chosen busiest-per-slice give 0.323 / 0.327 / 0.329 (2 / 3 / 4 players), 0.331 to 0.336 with a perfect quizzer. Orthogonal `question` flag leaves the legacy-oracle board test intact. See "Placement and density". |
| QST-03 | Pool with no repeats within a game; core set first; rest stop when empty | Seeded order built from a salted stream that never touches the deck stream; `pool: { order, next }` in reducer state; rest-stop branch in `draw`. See "Pool state and draw". |
| QST-04 | Fewer than 1% of 4-player games run out | Exhaustion tail measured: with 22 spaces, 4-player P(pool landings > N): N=26 0.90%, N=28 0.47%, N=30 0.20%, N=35 0.035%, N=40 0 of 20,000. Floor is 30; 40 gives a wide margin. |
| QUIZ-01 | Setup Quiz mode toggle, off by default | `role="switch"` button in the setup block of `src/App.jsx`; flag carried in START, the update handoff and Play Again. See "Quiz flag carry-through". |
| QUIZ-02 | Active player picks 1 of 3 options or Pass before reveal; no timer | `ANSWER` reducer action records the pick once; option order stored in the question record; pick view in `QuestionView`. |
| QUIZ-03 | Reveal marks right option with icon and text; names the misconception behind each wrong option | Content shape with authored-first-is-correct options, `kind: 'error' | 'tradition'`, segment-array notes so citations come from the registry; new content rules. |
| QUIZ-04 | Correct answer moves +2 plain spaces; skips traps, shortcuts, question spaces; never past 132; never triggers a question; not while trapped | One pure `bonusWalk` in `board.js`; applied in `continueQuestion` after the optional hop; property test over seeded games. |
| QUIZ-05 | Wrong or Pass costs nothing; answer still shown | Reducer sets `result` only; position unchanged; reveal view identical for wrong and pass apart from the result line. |
</phase_requirements>

## Summary

The engine work is small and well bounded. The reducer already has the two seams the phase needs: `draw` decides what a landing opens (`src/game/engine.js:81-96`) and `continueQuestion` is the single place a card changes a position (`src/game/engine.js:100-107`). Pool landings, the rest stop, the quiz answer and the bonus walk all fit as additions to those two functions plus one new action. Everything random (pool order, option order) must come from a salted state derived from `state.seed` and built with `fisherYates`/`nextFloat`, not with the exported `shuffle`, because the Phase 3 characterization and replay suites replace `shuffle` with a scripted stream (`src/App.characterization.test.jsx:24-29`, `src/game/engine.replay.test.js:11-15`).

The bulk of the phase is content (40 or more pool cards, 3 options each, plus options for 18 fixed cards) and the tooling that gates it. The Phase 4 rule modules are written for 18 cards keyed by space index with ids matching `fixed.*` (`src/test-utils/contentRules.js:16`, `:70`), read only `quip` and `answer` for the grade gate (`:127`), and walk only `deeper` and `compare` bodies for citations (`src/test-utils/verify.js:22-31`). They must be generalized to pool records and to quiz-option text before any card is written, each with a negative control, or the "every option passes the Phase 4 gates" lock (CONTEXT carried decision) is not enforced by code.

I ran the placement and exhaustion simulations against the real reducer (scratch scripts, not committed). Two results change the working numbers in CONTEXT. First, about 22 new question spaces, not 27, put the rate at the middle of the 0.30 to 0.36 band when each space is the busiest candidate in its slice of the path; 27 busiest-per-slice spaces overshoot the cap (0.361 and 0.363 for 3 and 4 players). The count is a free variable chosen by the simulation. Second, the pool size needed for under 1% exhaustion at 4 players is about 28 to 30, so 40 is a wide margin rather than a necessity; the user should decide at the line-up sheet whether to keep 40.

**Primary recommendation:** Build the engine, board flag, density test and rule-module generalization first (no content), then drive P01 through three thin vertical slices (marker + pool draw, quiz pick and reveal, bonus on Continue) so the tracer sign-off reviews a working card; author the remaining content in the D-03 batches against gates that already exist.

## Architectural Responsibility Map

This is a static single-page app with no server. The "tiers" that matter are code layers with import rules enforced by tests.

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Which spaces are question spaces | Board structure (`src/game/board.js`) | Test (density sim) | Structure with no text; index list produced by simulation, flag is orthogonal to color and type. |
| Pool order, cursor, no repeats, rest stop | Engine reducer (`src/game/engine.js`) | RNG (`src/game/rng.js`) | Must be pure and seeded; game modules may not import content (`src/content/copy.test.js:65-69`). |
| Option order per showing | Engine reducer, stored in the question record | RNG | Stored at open so StrictMode double render, re-render after a pick and replays agree. |
| Quiz answer, result, bonus walk, bonus events | Engine reducer | Board (`bonusWalk`) | One reducer path changes position after a card (D-13). |
| Which option is right, labels, notes, quip, answer | Content data (`src/content/questions.js`) | Verify tooling | Data only; reducer learns "right" from authored position 0, not by importing content. |
| All player-facing strings (switch, result lines, notes) | Copy module (`src/content/copy.js`) | none | Existing rule: every player-facing string lives there and it imports nothing. |
| Pick view, reveal view, pool header, bonus preview | View (`src/QuestionCard.jsx`) | App wiring in `src/App.jsx` | Card is self-contained and takes a render model by props. |
| "?" marker and its accessible name | View (SVG board in `src/App.jsx`, or a small extracted component) | Copy | Marker reads the `question` flag; label text from copy. |
| Quiz toggle state and handoff | App component + `src/pwa/*` | Engine START payload | Setup preference; validated as boolean on read from untrusted storage. |
| Content gating (quotes, citations, grade, tone, fairness) | Test tooling (`src/test-utils`, `src/content/*.test.js`) | Sign-off script, pinned `sources/` | Gates run in `npm test`, which gates deploy. |
| Offline/update behavior | Service worker (Phase 2, live) | `docs/PWA.md` check | Re-verified by the two-deploy check at release. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react / react-dom | ^19.3.0 [VERIFIED: package.json] | Views | Already the stack; project constraint "keep React + Vite". |
| vite + @vitejs/plugin-react | ^8.3.1 / ^6.1.1 [VERIFIED: package.json] | Build | Unchanged. |
| vitest | ^5.0.2; ran v5.0.2 [VERIFIED: `npx vitest run` this session] | Tests including seeded simulations | Already gates deploy. |
| node | v24.15.0 local, engines `>=22.12.0` [VERIFIED: `node --version`, package.json] | Scripts (`scripts/simulate.mjs`, `scripts/signoff.mjs`) | Already used for `scripts/*.mjs`. |

### Supporting
No new runtime or dev dependency is needed. Specifically do not add: a PRNG package (mulberry32 is in `src/game/rng.js`), a state library, a switch/toggle component library, a syllable package, or a Bible API client.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Reducer-owned `ANSWER` action | Pick state in the card shell, passing `result` to `onContinue(result)` | Shell state matches how `revealed` works today, but the UI-SPEC says the reducer ignores a second pick, `continueTurn(onContinue, onNext)` would need an argument, and the test harness calls `onContinue()` with none. Reducer-owned is the recommendation. |
| Authored-first-is-correct option order | Pass an answer key from content into START | Key injection works but adds a content-to-engine data path to test. Convention is simpler: the reducer treats authored index 0 as right; a content test enforces it. |
| `question: true` on `SPACES` entries | Separate `QUESTION_IDX` set merged only in the view | Flag on `SPACES` gives the engine one source of truth. It requires one deliberate edit to the key whitelist at `src/game/engine.test.js:111`. The legacy-oracle test at `:100-106` compares only `i`, `color`, `type` and keeps proving that movement is unchanged. |

**Installation:** none. `npm ci` as in CI.

**Version verification:** nothing new is installed; versions above are from `package.json` and the Vitest run output (19 files, 622 passed, 1 skipped, 45.7 s on 2026-10-20).

## Package Legitimacy Audit

No external packages are installed by this phase. The audit table is therefore empty by design.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| (none) | n/a | n/a | n/a | n/a | n/a | n/a |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
 Setup screen (App.jsx)                               Content (data only, no imports)
   [pilgrim count] [Quiz mode switch] [Start]           questions.js: QUESTIONS (18 fixed, +quiz)
        |  numP, quiz, seed (random or ?seed= or handoff)        POOL (core first), CITES
        v                                               copy.js: SPACE_TEXT, QUESTION_UI, QUIZ_UI, narrate
   dispatch START { numP, seed, quiz, pool:{size,core} }
        |
        v
 Engine reducer (pure, seeded)  <---- board.js: SPACES (+question flag), QUESTION_IDX, bonusWalk
   state: deck stream (seed)            rng.js: nextFloat, fisherYates, shuffle (frozen)
          pool: { order, next }  <------ saltedShuffle(core/rest, seed, SALT_POOL)   (own stream)
          qn, quiz, question: {...}
        |
   DRAW -> stuck gate -> move -> win? -> landing kind?
        |                                  |
        |   plain space ------------------> ts:'next'
        |   special (18) ----------------> question {kind:'fixed', again?, to?}
        |   question flag (normal) -------> pool left?  yes -> question {kind:'pool', pid}
        |                                                no  -> event 'rest', ts:'next'
        |   (quiz && !again) -> question.order = saltedShuffle([0,1,2], seed, SALT_OPT + qn)
        |   question.bonus = preview {hop?, steps, to} | 'trapped' | 'noroom'   (view reads, never computes)
        v
 ts:'question' -> QuestionCard (dialog)
        |   quiz off: first -> reveal -> deeper -> Continue            (Phase 4, unchanged)
        |   quiz on : pick -> ANSWER {pick|'pass'} -> reveal -> Continue
        v
   CONTINUE: (hop if shortcut) -> (bonusWalk if result==='correct' && !stuck && !again) -> events -> ts:'next'
   NEXT    : rotate player (deck reshuffle logic untouched)
```

### Recommended Project Structure

```
src/game/board.js            + QUESTION_IDX, s.question flag, QUIZ_BONUS_STEPS, bonusWalk, bonusPreview
src/game/rng.js              + saltedState, saltedShuffle (new exports; existing exports frozen)
src/game/engine.js           START payload (quiz, pool), draw pool branch, ANSWER, continue+bonus
src/game/density.test.js     NEW seeded simulations (rate, exhaustion, bonus properties)
src/content/questions.js     QUESTIONS[n].quiz, POOL (array, core first), POOL_CORE
src/content/pool.test.js     NEW pool and quiz-option gates (or extend questions.test.js)
src/content/copy.js          QUIZ_UI (functions allowed), BOARD.questionSpace, SETUP additions, narrate cases
src/QuestionCard.jsx         pick state, quiz reveal, pool header, continue note
src/test-utils/contentRules.js, verify.js   generalized for pool + options (see Pitfall 8)
scripts/simulate.mjs         NEW: heat map + placement search + exhaustion table
scripts/signoff.mjs          extended or paired with a Phase 5 variant
.planning/phases/05-.../05-LINEUP.md and 05-SIGNOFF-*.md
```

### Pattern 1: Salted RNG that cannot disturb the deck stream
**What:** A second, independent stream per purpose, derived from `state.seed` by a mixing function, consumed with `fisherYates` and `nextFloat` directly.
**Why this exact shape:** the characterization suite and the engine replay suite both replace the exported `shuffle` with one that reads the harness LCG (`src/App.characterization.test.jsx:24-29`; `src/game/engine.replay.test.js:11-15`). If the pool order called the exported `shuffle` it would consume the legacy scripted stream and break all 180 recorded games. A new function in `rng.js` that references the module's own `fisherYates` and `nextFloat` is unaffected by the mock, which only overrides `shuffle` (`{ ...R, shuffle: ... }`).
**Mixing:** `nextFloat` advances state by a constant (`const a = (state + 0x6D2B79F5) | 0;`, `src/game/rng.js:60`), so two streams whose start states differ by a small multiple of that constant are shifted copies of each other. Derive the salted start with a nonlinear mix (not `seed + salt`), and test that the first few hundred deck states and salted states are disjoint for the 180 recorded seeds.
**Example:** see Code Examples, "Salted shuffle".

### Pattern 2: Question record carries everything the view needs
**What:** `state.question` grows to `{ qn, at, kind: 'fixed' | 'pool', pid, again, to, quiz, order, result, pick, bonus, trapped }`. `order` is displayed position to authored index; `bonus` is a precomputed preview. The view receives it by props and computes nothing.
**Why:** UI-SPEC "Integration Constraints" requires `QuestionCard` to stay self-contained and the view pure so `renderToString` reaches every state; "Continue must know whether the answer was correct, and the bonus must be computed by the reducer, not the view" (`05-UI-SPEC.md`).

### Pattern 3: Authored-first-is-correct
Every quiz carries exactly three options; authored index 0 is the right one. The reducer computes `result = order[pick] === 0 ? 'correct' : 'wrong'` without importing content. A content test enforces "exactly 3, index 0 is the right one, each other has a kind and a note". A distribution test (many seeds, the right letter lands on A, B, C roughly a third each) proves the shuffle is not leaving the answer in one place.

### Pattern 4: Key the dialog by a stable counter, never by `events.length`
`src/App.jsx:418` keys the card by `"q"+g.events.length+"-"+g.question.at`. Any reducer action that appends an event while the card is open (an `ANSWER` event, a bonus preview event) would change the key, remount the card, lose its shell state, re-run `showModal()` and drop focus. Either `ANSWER` appends no events (recommended) or the key changes to `"q"+g.question.qn`. Do both: add `qn` and key on it.

### Pattern 5: Tracer slices (MVP mode)
Thinnest end-to-end path that a person can see working, each slice independently demonstrable and green in `npm test`:
1. **Slice A, marker + pool draw + rest stop, quiz off.** `QUESTION_IDX`, flag, marker, `POOL` with only P01, pool state, pool card header, narration for pool landing and rest, density test, `scripts/simulate.mjs`, characterization exemptions. Demo: a seeded game shows "?" circles; the first pool landing opens P01 as a normal Phase 4 card; the next pool landing is a rest stop.
2. **Slice B, quiz pick and reveal on P01.** Switch, START flag, handoff and Play Again carry, `ANSWER`, pick view, reveal blocks, option shuffle, quiz content for P01, content rules for options.
3. **Slice C, bonus on Continue.** `bonusWalk`, preview note, `bonus` event and journal line, trapped and shortcut variants, property tests.
Then the tracer sign-off (D-03 step 1) reviews a working P01 card with all three options. Content batches follow against gates that already exist.

### Anti-Patterns to Avoid
- **A new space type or color for question spaces.** Makes them unreachable by color cards or changes the deck (`findNext`, `src/game/board.js:36-45`). Use the flag.
- **Calling the exported `shuffle` for pool or option order.** Breaks characterization and replay (Pattern 1).
- **Appending events on `ANSWER`.** Remounts the card (Pattern 4).
- **A reducer guard that blocks `CONTINUE` until the quiz is answered.** If the runtime fallback renders the non-quiz card for a malformed record, a guard soft-locks the game. UI-SPEC says "A pilgrim is never stuck behind an overlay." Treat an unanswered quiz as no result (no bonus) and hide Continue in the pick view instead.
- **Computing bonus or preview in the view or in render.** The view stays pure.
- **Per-space pre-assigned pool questions.** Two pilgrims on the same space must get different questions; draw per landing (`.planning/research/ARCHITECTURE.md` "Anti-Pattern 4").

## Placement and density (simulation results)

All figures: real `reducer` from `src/game/engine.js`, START seeds `g * 7919 + 13` for g = 0..N-1, a game played with DRAW, CONTINUE on any open card, NEXT, until `phase !== 'play'`. A "landing" is a DRAW that produced no `stillTrapped` event and did not end the game; "draws" counts every DRAW action including `stillTrapped` ones. Scratch scripts are in the session scratchpad (`heat.mjs`, `pick.mjs`, `sim2.mjs`); they are not committed. Port them into `scripts/simulate.mjs`. [VERIFIED: local simulation against the real reducer, 2026-10-20]

**Baseline (18 fixed spaces only).** Draws per game 45.4 / 56.6 / 66.4 for 2 / 3 / 4 players. Landings on the 18 specials per draw: 0.1460 / 0.1465 / 0.1444 counting repeat visits; first visits only 0.1362 / 0.1317 / 0.1245.

**Which metric.** QST-01 says "About one draw in three lands on a question space" (`.planning/REQUIREMENTS.md:40`). Read literally the metric is landings on any question space (fixed first visits, fixed repeat visits, pool) per draw. Recommend gating on that, and printing the first-visit-only rate beside it. (Inference; see Open Question 2.)

**Candidates.** Plain spaces not 0, 60, 97, 126-132, and at least 2 away from every one of the 18 specials: 73 candidates. Per-draw landing frequency among them runs from 0.004 to 0.017 (busiest 14, 30, 6, 20, 5, 114). Because color, type and the deck are unchanged, adding question flags does not change any of these frequencies (quiz off), so the rate is the sum over the chosen set plus the fixed baseline.

**Placement by busiest-per-slice (K slices over spaces 1 to 125, no two chosen within 1 of each other):**

| K (spaces) | Rate 2P | 3P | 4P |
|-----------|---------|----|----|
| 15 | 0.275 | 0.279 | 0.279 |
| 20 | 0.313 | 0.317 | 0.318 |
| **22** | **0.323** | **0.328** | **0.330** |
| 24 | 0.334 | 0.340 | 0.341 |
| 26 | 0.346 | 0.353 | 0.354 |
| 27 | 0.355 | 0.361 | 0.363 |
| 29 | 0.369 | 0.377 | 0.380 |

Recommended starting set (22): `5, 11, 14, 20, 26, 30, 37, 44, 46, 52, 61, 63, 72, 77, 83, 87, 96, 101, 105, 110, 114, 120`. Treat it as a candidate, not final: the plan's `scripts/simulate.mjs` must regenerate it, and the shipped `QUESTION_IDX` must be validated by the density test on the real reducer. The user's "about 27" is reachable only by choosing lower-traffic spaces; the count is a free variable and fewer, busier spaces mean fewer markers on the board.

**Rate with a perfect quizzer (every answer correct, bonus applied by a reference walk):** 0.331 / 0.334 / 0.336, draws per game fall to 39.3 / 48.9 / 57.7. The density test must cover quiz on as well as off.

**Sampling noise.** Twelve independent seed blocks of 150 games per player count gave rate ranges within about 0.316 to 0.337; blocks of 400 games gave 0.318 to 0.333. A fixed-seed test of 300 games per player count is deterministic anyway and has about 0.02 of margin on each side of the band.

**Pace.** At 0.33 per draw a 4-player game has about 22 question stops (66.3 draws times 0.329) and a 2-player game about 15. This is the pace concern recorded as Pitfall 18 in `.planning/research/PITFALLS.md`; it is accepted by the roadmap target, noted here so the UAT can feel it.

## Exhaustion and pool size (simulation results)

Pool landings per game with the 22-space set, 20,000 games per player count, quiz off. A landing on a flagged space always deals the next pool question; the pool is out when pool landings exceed its size. [VERIFIED: local simulation against the real reducer, 2026-10-20]

| Pool landings per game | 2P | 3P | 4P |
|------------------------|----|----|----|
| mean | 8.06 | 10.21 | 12.22 |
| max seen | 35 | 37 | 38 |
| P(> 24) | 0.280% | 0.730% | 1.895% |
| P(> 26) | 0.140% | 0.385% | 0.900% |
| P(> 28) | 0.085% | 0.220% | 0.470% |
| P(> 30) | 0.035% | 0.100% | 0.200% |
| P(> 32) | 0.020% | 0.050% | 0.095% |
| P(> 35) | 0.000% | 0.015% | 0.035% |
| P(> 40) | 0.000% | 0.000% | 0.000% |

- A pool of N questions runs out in a game exactly when pool landings exceed N. For QST-04 (4 players, under 1%): the floor is about 27 (0.90% at 26 is too close). **30 questions gives 0.20%; 40 gives zero events in 20,000 games.**
- The tail is fat because long games (stuck pilgrims, reshuffles) produce many landings. With 24 spaces instead of 22 the 4-player P(> 30) rises to 0.42% and P(> 26) to 1.7%, so the pool size must be re-derived whenever the placement changes. The exhaustion test should run the shipped placement.
- With a perfect quizzer the tail shrinks (4P P(> 24) 0.565%), because the bonus shortens games. Quiz off is the binding case.
- **Core set coverage.** In 2-player games 12.9% have fewer than 4 pool landings and 0.6% have none; 3-player 5.1% and 0.07%; 4-player 2.3% and 0.02%. "Core set first" is satisfied (the order is core first), but the four core questions are not all asked in every 2-player game. Success criterion 2 says "starting with the core set", which this meets; flag it so nobody writes a test that expects all four in every game.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Seeded randomness for pool and options | A new PRNG or `Math.random` | `nextFloat` + `fisherYates` from `src/game/rng.js` with a mixed salted start | Frozen, tested contract; `src/game/noMathRandom.test.js` fails on `Math.random` in source. |
| Quote and citation verification | New string matching | `src/test-utils/verify.js` (V1 to V10) and `src/test-utils/sources.js` `matchQuote` | Phase 4 gate; pool and option text must enter the same `ctx`. |
| Reading level | A new scorer | `gradeRounded`, `READABILITY_MAX = 8.0` in `src/test-utils/readability.js` | Same gate, same exception mechanism (note WR-04 undercount). |
| Sign-off sheets | Hand-written markdown | `scripts/signoff.mjs` pattern (generated body between markers, `--check` for drift) | Sheet is regenerated from shipped data (D-16). |
| Citation text on screen | Typed "WCF 3.1" strings in option text | `{ cite }` / `{ quote }` segments rendered by `segments()` in `src/QuestionCard.jsx:57-77` | V7 rejects typed citations and double quotes in plain strings (`src/test-utils/verify.js` V7, `TYPED_CITATION`, `BIBLE_REFERENCE`). |
| Modal behavior | A custom overlay | The existing native `<dialog>` shell | Escape and scrim dismissal already handled (`src/QuestionCard.jsx:190-195`). |
| Toggle control | A switch library | One `<button role="switch" aria-checked>` | UI-SPEC contract; inline styles only. |
| Walking to plain spaces | Ad hoc loops in several places | One exported `bonusWalk(from, steps)` used by the reducer and by the preview | Preview and applied result must agree; a test asserts equality. |

**Key insight:** every piece of cross-cutting machinery (RNG, verifier, grade gate, sign-off sheet, dialog) exists. The risk in this phase is extending it in a way that silently stops covering the new records, not building something new.

## Common Pitfalls

### Pitfall 1: Pool or option shuffle consumes the deck stream (or the test mock's)
**What goes wrong:** Characterization (180 games) and engine replay fail, or worse, pass for the wrong reason.
**Why:** The exported `shuffle` is mocked to read the harness LCG in both suites; and the real deck stream continues through `rng` on each reshuffle (`src/game/engine.js:114`).
**Avoid:** `saltedShuffle` in `rng.js` using local `fisherYates`/`nextFloat`; never touch `state.rng`; test that `state.rng` after N draws equals the value from a game with the pool code absent (compare against the frozen `rngAfterDeal` vectors at `src/game/engine.test.js` FROZEN_DECKS).
**Warning signs:** a changed digest in `engine.replay.test.js`; any edit to `src/__fixtures__/legacy-trace.json` (must never be re-recorded).

### Pitfall 2: The key whitelist and the screen baseline reject the new flag and the new text
**What goes wrong:** `src/game/engine.test.js:111` asserts every space key is in `['i', 'color', 'type', 'to', 'trap']`; `question` fails it. The characterization screen baseline compares the SVG board's text runs (`src/App.characterization.test.jsx:384`), so each "?" `<text>` adds a run, and the setup screen gains a switch, helper text and a rules line.
**Avoid:** edit the whitelist deliberately (add `question`) and add named, reviewed entries to `INTENTIONAL_COPY_CHANGES` with `where: 'screen'`, `legacy: null`, `current` built from the copy module (the `setup-overshoot` entry at `src/App.characterization.test.jsx:70` is the pattern). Never re-record the fixture.

### Pitfall 3: A new journal line per pool landing breaks trace equality
**What goes wrong:** `compareTrace` fails when legacy and current step have a different number of new log lines (`src/test-utils/trace.js:158`: `if (l.log.length !== c.log.length) {`). The UI-SPEC wants a journal line "{name}: A Wayside Question" on every pool landing; legacy had none on a plain landing.
**Avoid:** extend `compareTrace` with one new exemption kind (for example `where: 'trace-added-log'`: current log lines matching a regex built from the copy module are dropped before the count check, and the legacy side must have no such line). The turn message needs no exemption if the pool landing event narrates `msg: null` (the message stays the turn line, which already matches legacy); if it narrates a message it is covered by the existing `turn-msg` and `deal-msg` entries because the legacy message at that step is always one of those. Decide in the plan; this is a harness edit and must be reviewed like the Phase 4 `luther-desc` exemption.

### Pitfall 4: Quiz flag lost or stale across the update handoff
**What goes wrong:** `begin(h.numP, ...)` runs in the mount effect (`src/App.jsx:318`) before `setQuiz` has taken effect, so a closure over `quiz` reads false. The fallback path calls `begin(getNumP())` with one argument (`src/pwa/startWithUpdate.js:110`), and the tests pin that shape: `expect(begin).toHaveBeenCalledWith(3)` (`src/pwa/startWithUpdate.test.js:38`), `expect(save).toHaveBeenCalledWith({ numP: 3 })` (`:50`).
**Avoid:** pass the flag explicitly on the handoff path (`begin(n, code, quizFlag)`); keep `begin(getNumP())` single-argument and let App's `begin` default `q = quiz` from its closure (the switch is disabled while `applying`, so the closure is current); add `quiz` to the saved settings only when true so existing `save` assertions still hold; validate `v.settings.quiz === true` in `consumeStartHandoff` (storage is untrusted, `src/pwa/startHandoff.js:34`).

### Pitfall 5: Remounting the card by changing the key
See Pattern 4. Also `QuestionCard`'s `sent` guard and `answerRef` focus effect assume one mount per card.

### Pitfall 6: Bonus walk and the shortcut hop disagree with the preview
**What goes wrong:** The footer note names a destination that the Continue tap does not reach (for example the hop destination 60 followed by walking over a question space at 61).
**Avoid:** one `bonusWalk`; `bonusPreview(at, to, trapped)` composes hop then walk; the reducer stores it at open and recomputes at CONTINUE; a test asserts preview equals applied for every landing in a few thousand seeded games.

### Pitfall 7: Trapped, repeat and rest-stop corner cases
- Trapped means `state.stuck[who]` after the landing; a pilgrim freed on this draw and landing on a pool space is not trapped and may earn the bonus.
- Repeat fixed landing (`again`) has no quiz and no bonus (QST-07): set `quiz: false` in the record when `again`.
- A rest stop opens no card, so no `ANSWER` or `CONTINUE` is possible; `ts` goes straight to `'next'`.
- `RESET` returns `{ ...state, phase: 'setup' }` (`src/game/engine.js:134`) and keeps old fields; `START` must rebuild `pool`, `quiz` and `qn` from scratch.

### Pitfall 8: Content rule modules silently skip pool and option text
**What goes wrong:** Reads of `QUESTIONS` only. `shapeOffenders` rejects non-numeric keys and ids not matching `fixed.*` (`src/test-utils/contentRules.js:16`, `:70`); `GATED_FIELDS = ['quip', 'answer']` (`:127`) so option text is never graded; verify `paragraphsOf` walks only `deeper.body` and `compare.body` (`src/test-utils/verify.js:22-31`) so V7 does not check option segments and reports their cites as `orphan cite, no card uses it` (`:305`); `COMPARE_HOMES = { 118: 'catholic', 42: 'lutheran', 85: 'arminian' }` (`:197`) allows comparison blocks only on three fixed spaces, which conflicts with the UI-SPEC note that pool cards in the "other traditions" batch may carry comparison blocks.
**Avoid:** before authoring, extend every rule to take a record kind and to walk option fields; give each extension a negative control in the Phase 4 style (a doctored record that must fail). Decide explicitly whether pool comparison blocks are allowed (extend `COMPARE_HOMES` to pool ids) or the other-traditions pool cards use quiz-option notes only. The wrong-option `tradition` kind must cite only that tradition's own sources (`TRADITION_SOURCES`, `:200`), which the existing "tradition source cited in Reformed layers" check would otherwise reject.

### Pitfall 9: New citations need pinned extracts
`scripts/fetch-sources.mjs` derives the wanted sections from `CITES` (`wanted[c.src].add(c.loc)`, `:947-953`), so every new cite needs `npm run sources:refresh` (networked; allowed hosts `www.ccel.org`, `bereanbible.com`, `history.hanover.edu`, `www.vatican.va`) and `npm run sources:check`. Do this per batch, not at the end. P18 and P19 (Lutheran, Arminian) are marked unverified in `.planning/research/FEATURES.md` ("Gaps and items to resolve later"); get the primary text before writing them.

### Pitfall 10: Sign-off tooling is hard-wired to Phase 4
`scripts/signoff.mjs` sets `PHASE_DIR` to the Phase 4 folder (`:37`), batches are lists of space indexes, and file names are `04-SIGNOFF-*`. A pool card has no space index and a quiz option block needs its own layout. Budget a real task to generalize it (or add a Phase 5 variant) with its own `--check`, and do it before the tracer sheet.

### Pitfall 11: Existing review findings that this phase touches
Open Phase 4 findings (`04-REVIEW-DISPOSITION.md`): WR-04 says the syllable counter undercounts, so the grade-8 gate is weaker than the tests imply; the sign-off sheet shows the score, so reviewers should read pool text with that in mind. WR-03 says nothing in CI ties approved sheets to shipped text; Phase 5 adds 6 to 7 more sheets, so consider closing it in the final plan. WR-01 (`aria-controls` pointing at a missing element) is in the card shell the quiz views extend; do not copy the pattern for the option group.

### Pitfall 12: Timer language and the "no timer" test
`QuestionCard.jsx` contains `setTimeout(() => doc.getElementById('draw-card')?.focus(), 0)` (`:52`). A blunt "no setTimeout in the card" test would fail on that focus return. Test the real property: no `setInterval`, no `Date.now`/`performance.now` in the card, and the only `setTimeout` is the 0 ms focus restore.

### Pitfall 13: Overlap with fixed cards in the core set
The fixed questions are verified: Slough asks "How can I know I'm elect?" (`src/content/questions.js:369`), Knox "If God has already chosen who is saved, why bother telling anyone?" (`:329`), Sea of Providence "If God has already decided everything, why pray?" (`:671`). The core pool versions must differ in wording and id and should not repeat the same options. P16 and P17 in `.planning/research/FEATURES.md` are already differently framed; "how can I know I'm elect" has no pool draft (P13 is a different question), so one core question is new writing. There is no fixed counterpart for fatalism.

## Code Examples

These are design sketches for this phase, not copied from any library. Identifiers marked NEW do not exist yet. In-repo values used here are quoted verbatim from files read this session.

Verbatim in-repo values relied on:
- `src/game/board.js:9`: `export const FINAL_IDX = 133;`
- `src/game/board.js:13`: `const s = { i, color: COLORS[i % 6], type: 'normal' };`
- `src/game/engine.js:19`: `return { phase: 'setup', players: [], deck: [], di: 0, cur: 0, card: null, ts: 'draw', stuck: {}, asked: {}, question: null, winner: null, rng: 0, seed: null, events: [] };`
- `src/game/engine.js:83-84`: `const special = landed.type !== 'normal';` and `const again = special && state.asked[to] === true;`
- `src/game/rng.js:59`: `export function nextFloat(state) {`; `:67` `export function fisherYates(arr, rand) {`; `:77` `export function shuffle(arr, state) {`
- `src/test-utils/trace.js:15`: `const MSG_COLOR = '#c4a85a';`

### Salted shuffle (NEW, in `src/game/rng.js`)
```js
// Does not call the exported shuffle, so suites that mock it do not affect pool or option order.
export function saltedState(seed, salt) {
  let h = (seed ^ salt) >>> 0;          // [ASSUMED] any strong 32-bit mixer is fine; this is the murmur3 finalizer
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
export function saltedShuffle(arr, seed, salt) {
  let s = saltedState(seed, salt);
  const rand = () => { const [f, n] = nextFloat(s); s = n; return f; };
  return fisherYates(arr, rand);
}
```

### Board additions (NEW, in `src/game/board.js`)
```js
export const QUESTION_IDX = [/* output of scripts/simulate.mjs; start from the 22-space set above */];
export const QUIZ_BONUS_STEPS = 2;
// in buildSpaces(), after the type chain and before the final-space override:
//   if (QUESTION_IDX.includes(i) && s.type === 'normal') s.question = true;

// The destination after walking `steps` plain spaces, never past FINAL_IDX - 1. Returns `from` when none is left.
export function bonusWalk(from, steps = QUIZ_BONUS_STEPS) {
  let pos = from, moved = 0;
  for (let i = from + 1; i <= FINAL_IDX - 1 && moved < steps; i++) {
    if (SPACES[i].type === 'normal' && !SPACES[i].question) { pos = i; moved++; }
  }
  return pos;
}
```

### Pool state and draw branch (sketch in `src/game/engine.js`)
```js
// START: pool = { order, next: 0 } where order = [0, ...saltedShuffle([1..core-1]), ...saltedShuffle([core..size-1])]
// using one salted stream; quiz = action.quiz === true; qn = 0; missing pool means size 0 (all rest stops).
// draw(), replacing the final return after the shortcut and dot branches:
//   const pooled = landed.question === true;
//   if (pooled && state.pool.next >= state.pool.order.length) {
//     events.push({ type: 'rest', player: who, at: to });
//     return done({ players: placed(state.players, to), asked, ts: 'next' });
//   }
//   if (pooled) {
//     const pid = state.pool.order[state.pool.next];
//     events.push({ type: 'wayside', player: who, at: to });
//     return done({ players: placed(...), asked, pool: { ...state.pool, next: state.pool.next + 1 },
//                   qn: state.qn + 1, ts: 'question', question: openRecord(...) });
//   }
```

### ANSWER and bonus on CONTINUE (sketch)
```js
// ANSWER { pick: 0 | 1 | 2 | 'pass' } : only in ts 'question', question.quiz true, question.result null.
// Appends NO events. result = pick === 'pass' ? 'pass' : (q.order[pick] === 0 ? 'correct' : 'wrong').
// continueQuestion: hop (existing), then
//   if (q.result === 'correct' && !state.stuck[who] && !q.again) {
//     const from = hopped ? q.to : players[who].position;
//     const to = bonusWalk(from);
//     if (to !== from) { move; events.push({ type: 'bonus', player: who, from, to, steps: <plain spaces walked> }); }
//   }
```

### Density test skeleton (NEW `src/game/density.test.js`)
```js
// seeds g * 7919 + 13; real reducer; quiz off and quiz on (always answer pick whose order[pick] === 0)
// for numP of [2, 3, 4]: rate = questionLandings / draws must be within [0.30, 0.36] (REQUIREMENTS.md:40)
// exhaustion: 4 players, count games whose pool landings exceed POOL_SIZE_GATE (a constant, 40); rate < 0.01
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Research estimate: 18 fixed + 15 pool spaces gives about 0.25 to 0.29 per draw, "45 spaces for one in three" (`.planning/research/ARCHITECTURE.md`, PITFALLS E6) | 18 fixed + 22 flagged spaces chosen from measured traffic gives 0.33 | This session, on the real reducer | Counts in CONTEXT ("about 27") should be read as an upper estimate. |
| Pool of 30 to 35 spaces' worth of questions (ARCHITECTURE.md) | Needed pool depends on the final placement; 30 suffices at 22 spaces, 40 is margin | This session | Decide pool size at the line-up sheet with the measured table. |

**Deprecated/outdated:** the root `pilgrims-predestined-path.jsx` and the line numbers in `.claude/CLAUDE.md` architecture notes; the code now lives under `src/`.

## Runtime State Inventory

Not a rename or migration phase. Omitted. One state-compatibility note: the update handoff key `ppp:start-after-update` lives in `sessionStorage` for at most 2 minutes (`MAX_AGE_MS` in `src/pwa/startHandoff.js:4`), so an old-format value without `quiz` is simply read as off.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | "Question per draw" in QST-01 means landings on any question space (fixed first and repeat visits plus pool) per draw | Placement and density | If the user means new questions only, the 4-player first-visit rate with 22 spaces is about 0.02 lower (fixed first-visit baseline 0.1245 vs 0.1444), so 4-player would sit near 0.31; ask or gate on both. |
| A2 | Gating density with quiz on uses an all-correct driver as the worst case for movement | Validation | A player who answers randomly sits between the two measured cases; low risk. |
| A3 | The murmur3 finalizer constants are a suitable mixer for the salted start | Code Examples | Any strong mixer works; a poor one risks stream overlap with the deck stream. Covered by a disjointness test. |
| A4 | Authoring cost: about 40 cards plus 18 option sets in 6 to 7 sign-off sheets is the long tail of the phase | Summary | Plan sizing; the user can reduce the pool to about 30 per the exhaustion table. |
| A5 | Playwright-core in the scratchpad plus Edge (present at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`) is the way to run browser checks, as in Phase 4 plan 04-15 | Environment | The 320 by 568 and focus checks could be done by hand instead. |
| A6 | The UI-SPEC pool-landing turn message is unspecified; the plan may choose `msg: null` | Pitfall 3 | If a message is wanted it needs wording at the tracer sign-off. |

## Open Questions

1. **Pool size: 40 or about 30?**
   - Known: roadmap Notes and QST-04 say 40 or more; the measured floor for under 1% at 4 players is about 27 and 30 gives 0.20%.
   - Unclear: whether the user wants the extra 10 cards of authoring and sign-off (each with three options) for margin.
   - Recommendation: keep 40 as the planning target (it is locked in the roadmap and in D-02), and put the table above on the line-up sheet so the user can lower it deliberately. Gate in tests at the chosen number.
2. **Does an "about one in three" count repeat fixed visits?**
   - Recommendation: yes (A1); print both rates in the density test output.
3. **Pool-landing journal line vs the frozen trace.**
   - Recommendation: keep the UI-SPEC line and extend `compareTrace` with one named exemption (Pitfall 3). The alternative (drop the line) loses nothing the rest-stop and card do not already say.
4. **Pool comparison blocks.** UI-SPEC allows them in the other-traditions batch; the rules allow them only on three fixed homes. Recommendation: do not add pool comparison blocks; use `kind: 'tradition'` option notes (D-11) for P18 and P19 style content, which already require own-source citations.
5. **Core-set coverage in 2-player games** (12.9% have fewer than 4 pool landings). Recommendation: accept; document; no test that requires all four in every game.
6. **Pool landing turn message wording.** Not in the UI-SPEC copy contract (A6). Settle at the tracer sign-off or use no message.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node | scripts, vitest | yes | v24.15.0 | none needed |
| npm | `npm ci`, `npm test` | yes | 11.12.1 | none needed |
| Vitest | all tests | yes | v5.0.2 | none needed |
| gh CLI | deploy-run check at release | yes | 2.92.0 | `git` plus Actions page by hand |
| Microsoft Edge | real-browser checks (focus, 320 by 568, marker contrast) | yes | path present | Any Chromium; manual check on a phone |
| Network to ccel.org, bereanbible.com, history.hanover.edu | `npm run sources:refresh` / `sources:check` per content batch | not probed this session | n/a | Batches that add citations cannot complete without it |
| Graph (graphify) | optional context | no graph built | n/a | not needed |

**Missing dependencies with no fallback:** none found.
**Missing dependencies with fallback:** none.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.2, node environment, `react-dom/server` `renderToString`, hand-rolled hook harness (`src/test-utils/hookHarness.js`); no jsdom (CONTEXT) |
| Config file | `vite.config.js` (`test.include: ['src/**/*.test.{js,jsx}']`, per `.claude/CLAUDE.md`) |
| Quick run command | `npx vitest run src/game src/content src/QuestionCard.test.jsx` |
| Full suite command | `npm test` (baseline 19 files, 622 passed, 1 skipped, 45.7 s) |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| QST-01 | Rate per draw in [0.30, 0.36] for 2, 3, 4 players, quiz off and quiz on, 300 seeded games each, real reducer | seeded simulation | `npx vitest run src/game/density.test.js` | Wave 0 |
| QST-01 | `QUESTION_IDX` all `type 'normal'`, none on 0, 60, 97, 126 to 132, none within 1 of a special, flag does not change `color`/`type` (legacy oracle) | unit | `npx vitest run src/game/engine.test.js src/game/density.test.js` | extend |
| QST-01 | Marker: "?" and `role="img"` label "Space {n}, {color}, question space" on each of the six colors; plain circle without the flag | render | `npx vitest run src/QuestionMarker.test.jsx` (or via `renderIsolated`) | Wave 0 |
| QST-03 | First pool landing of every seed deals P01; order has no repeats; same seed same order; order independent of quiz flag; rest stop when empty with `ts:'next'`; `rng` and deck unchanged vs a pool-free game | unit | `npx vitest run src/game/engine.test.js -t "pool"` | extend |
| QST-03 | Core set records exist, first four of `POOL`, ids and wording differ from fixed counterparts | unit | `npx vitest run src/content/pool.test.js` | Wave 0 |
| QST-04 | 4-player games with pool size gate (40): fraction with a rest stop under 0.01 (target under 0.005); shipped placement | seeded simulation | `npx vitest run src/game/density.test.js -t "exhaustion"` | Wave 0 |
| QST-04 | `POOL.length >= 40` (added in the final plan so intermediate commits stay green) | unit | `npx vitest run src/content/pool.test.js -t "size"` | final plan |
| QUIZ-01 | Switch is `role="switch"`, `aria-checked="false"` by default; START `quiz` false by default; handoff round-trips `quiz`, ignores non-boolean; Play Again keeps the switch state | render + unit | `npx vitest run src/App.flow.test.jsx src/pwa` | extend |
| QUIZ-02 | Pick view has exactly 3 option buttons and Pass, no quip or answer, no Continue; `ANSWER` recorded once, second ANSWER ignored; no `setInterval`/`Date.now` in card | render + unit | `npx vitest run src/QuestionCard.test.jsx src/game/engine.test.js -t "quiz"` | extend |
| QUIZ-02 | Option order stored in record, equal under double reducer application, equal for same seed; right letter distribution roughly one third each over 3000 seeds | unit | `npx vitest run src/game/engine.test.js -t "order"` | extend |
| QUIZ-03 | Reveal: correct block has check `<svg>` and text "Correct answer"; each wrong block has heading and note; "Not the Reformed answer" heading for tradition kind; letters preserved | render | `npx vitest run src/QuestionCard.test.jsx -t "reveal"` | extend |
| QUIZ-03 | Every option set: exactly 3, index 0 right, 2 wrong each with kind and note, tradition notes cite only that tradition's sources, grade gate, tone, fairness, retired phrases, verifier V1 to V10 over option segments | content gate with negative controls | `npx vitest run src/content/pool.test.js src/content/questions.test.js src/content/verify.test.js` | Wave 0 |
| QUIZ-04 | Bonus: 2 plain spaces; skips trap, shortcut, special, question; shortcut hop first then walk (48 to 60 to destination); 1 step left moves 1; none left no move; trapped no bonus; repeat fixed no bonus; never above 132; never opens a question; preview equals applied | unit + property over seeded games | `npx vitest run src/game/density.test.js src/game/engine.test.js -t "bonus"` | Wave 0 / extend |
| QUIZ-05 | Wrong and pass leave position and stuck unchanged, still show answer; no bonus event | unit + render | `npx vitest run src/game/engine.test.js src/QuestionCard.test.jsx -t "wrong\|pass"` | extend |
| Guard | 180 recorded games and curated traces unchanged with quiz off (named exemptions only) | integration | `npx vitest run src/App.characterization.test.jsx src/game/engine.replay.test.js` | exists, driver/exemption edits |
| Guard | Full flow plays to the end through pool cards and with quiz on (driver answers or passes) | integration | `npx vitest run src/App.flow.test.jsx` | exists, driver edit |
| Guard | Copy: `QUESTION_UI` lock extended deliberately, `QUIZ_UI` strings typography, retired phrases, no citation in copy; `QuestionCard.jsx` and `App.jsx` hold no copy | unit | `npx vitest run src/content/copy.test.js` | extend |
| Build | Bundle holds no `sources/` text; banned phrases absent | build | `npm run build && npx vitest run src/build-output.test.js` | exists |

### Sampling Rate
- **Per task commit:** `npx vitest run src/game src/content src/QuestionCard.test.jsx` (simulation tests add under about 5 s at the sizes above).
- **Per wave merge:** `npm test`.
- **Phase gate:** `npm ci && npm test && npm run build`; every sign-off file approved; `node scripts/signoff.mjs <batch> --check` for each sheet; `npm run sources:check`; then, after the user's explicit go-ahead, one push and the two-deploy update check in `docs/PWA.md`.

### Wave 0 Gaps
- [ ] `scripts/simulate.mjs`: heat map, placement search, rate and exhaustion tables (ports the scratch scripts).
- [ ] `src/game/density.test.js`: rate (quiz off and on), exhaustion, bonus properties, stream disjointness.
- [ ] `src/game/rng.js` salted functions with tests in `src/game/rng.test.js`.
- [ ] Rule-module generalization in `src/test-utils/contentRules.js` and `verify.js` (pool kind, option fields, grade of options, orphan-cite walk, tradition-source rule) with negative controls.
- [ ] `src/content/pool.test.js` (or extension of `questions.test.js`).
- [ ] `QUIZ_UI` strings and tests; `QUESTION_UI` `toEqual` lock extended at `src/content/copy.test.js:428`.
- [ ] Characterization exemptions (`screen` entries for "?", switch, helper, rules line; trace added-log exemption), whitelist edit at `src/game/engine.test.js:111`.
- [ ] Sign-off tooling for pool cards and quiz options; line-up sheet `05-LINEUP.md`.
- [ ] Browser script (scratchpad, not committed) for focus order, 320 by 568 layout, "?" contrast on six colors, and the live two-deploy check.

### Manual-only verifications
| Behavior | Requirement | Why Manual | Instructions |
|----------|-------------|------------|--------------|
| Content sign-off per sheet (about 6 to 7) | QST-03, QUIZ-03 | The user is the theology and tone check (D-03) | Review each generated sheet; reply approve or give exact wording. |
| Keyboard focus order, 320 by 568 layout with longest options, Go deeper open | QUIZ-02, QUIZ-03 | `renderToString` cannot measure layout or focus (UI-SPEC UI Considerations) | Real browser or phone: open focuses option A; after pick focus is the result line; after Continue focus is `#draw-card`; Escape does nothing; footer stays on screen. |
| Gold "?" legibility on red, green, blue, yellow, orange, purple | QST-01 | Visual contrast | Zoom check in a real browser. |
| Two-deploy update check | Phase 2 carry-forward | Needs two real deploys | `docs/PWA.md` steps 1 to 9 after the push go-ahead (D-01). |

## Security Domain

`security_enforcement` is enabled in `.planning/config.json` (ASVS level 1, block on high).

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | No accounts. |
| V3 Session Management | no | No sessions; `sessionStorage` is used only for a 2-minute UI handoff. |
| V4 Access Control | no | Static site. |
| V5 Input Validation | yes | Validate `quiz === true` and `numP`, `seed` on read from `sessionStorage` and `?seed=` (`src/pwa/startHandoff.js`, `src/game/seedCode.js`); reducer ignores out-of-range `pick` and a repeated `ANSWER`; START validates `pool` sizes as integers. |
| V6 Cryptography | no | Seed uses Web Crypto only (`freshSeed`); no new crypto. |
| V10 Malicious code / supply chain | yes | No new dependencies; CI installs with `npm ci`. |
| V14 Configuration | yes | No new third-party requests; fonts and verse text stay bundled. |

### Known Threat Patterns for this stack
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Another project on the shared `avocadopanic.github.io` origin writes a malformed handoff value | Tampering | Validate on read, coerce flag with `=== true`, ignore on any failure (existing pattern). |
| Content rendered as HTML | Tampering / XSS | Text nodes only; Phase 4 has a test that the card has no raw-HTML sink; extend the render matrix to the new views. |
| Misattributed or invented quotation shipped | Repudiation (content integrity) | V3 quote match against pinned extracts, V9 misattribution scan, per-batch human sign-off. |
| Copyrighted text bundled (CCC) | Information disclosure (rights) | Registry marks CCC reference-only; rights rule V4 rejects quotes from non-public-domain sources; options may not quote CCC. |
| Quiz answer key discoverable in the bundle | Information disclosure | Accepted: this is a teaching game, not a secured exam; no secret. |

## Sources

### Primary (HIGH confidence)
- Local source files read this session: `src/game/engine.js`, `board.js`, `rng.js`, `seedCode.js`, `src/QuestionCard.jsx`, `src/App.jsx`, `src/content/copy.js`, `questions.js` (headings and shapes), `src/test-utils/contentRules.js`, `verify.js`, `trace.js`, `src/App.characterization.test.jsx`, `src/game/engine.test.js`, `engine.replay.test.js`, `src/pwa/startHandoff.js`, `startWithUpdate.js`, `scripts/signoff.mjs`, `scripts/fetch-sources.mjs` (headers and wanted-section logic), `docs/PWA.md`.
- Phase artifacts: `05-CONTEXT.md`, `05-UI-SPEC.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, Phase 4 `04-VALIDATION.md`, `04-REVIEW-DISPOSITION.md`, `04-15-SUMMARY.md`.
- Local simulations against the real reducer (scratch scripts), 2026-10-20.
- `npx vitest run` baseline, 2026-10-20.

### Secondary (MEDIUM confidence)
- `.planning/research/ARCHITECTURE.md`, `PITFALLS.md` (E6), `FEATURES.md` (Pool P01 to P25, gaps): project research from earlier sessions; its simulation numbers are superseded by the ones above where they differ.

### Tertiary (LOW confidence)
- None used for claims. Murmur3 constants in the salted-state sketch are from training knowledge ([ASSUMED], A3).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no change; read from `package.json` and a test run.
- Architecture: HIGH - every integration point was read and each cited constraint was found in code or tests.
- Pitfalls: HIGH for harness and handoff constraints (found in test code); MEDIUM for authoring effort.
- Simulation numbers: HIGH for the model as run (real reducer, large samples); the placement set is a starting candidate to be regenerated by the plan's script.

**Research date:** 2026-10-20
**Valid until:** 30 days, or until `NAMED_IDX`, `DOT_IDX`, `SHORTCUT_IDX`, `LANDMARK_IDX`, the deck composition or the bonus rule changes (then rerun the density and exhaustion tables).

## Project Constraints (from CLAUDE.md)

Directives from `.claude/CLAUDE.md` (project) and `C:\Users\James\.claude\CLAUDE.md` (global) that the plans must respect:
- Start file-changing work through a GSD command (`/gsd-execute-phase` for planned phase work); no direct edits outside a GSD workflow.
- Keep React + Vite; the existing game keeps working while restructured. Static GitHub Pages site: no server, no secret keys; verse text is bundled.
- Accuracy: no quotation or citation ships unless checked against a primary source; quoted translations of Calvin or Luther must be legally reproducible and named.
- Audience: content must work for children, outsiders and theologically literate adults (the layered format).
- Inline styles, no CSS framework, no linter configured; the code now lives under `src/` (the root `.jsx` file named in CLAUDE.md is gone; do not trust its line numbers).
- Do not commit, push, amend, or run destructive git operations unless asked; never skip hooks. Phase push only after the user's explicit go-ahead (D-01).
- Banned on this machine: `sed -i` and any `find` / `ls -R` / `du` / `grep -r` rooted at `/`, `/c` or a drive root.
- Writing rules for all text, comments and commits: no em-dashes, ASCII straight quotes and apostrophes only, and avoid the listed AI-isms ("load-bearing" figuratively, "quietly", "in real time", "not just X but Y", "that tracks", "sit with", and similar).
- Cite code as `path:line` and distinguish what was read from what was inferred.
- Append a dated entry to `WORKLOG.md` and one line to `~/.claude/SESSIONS.md` at session end; record architecturally significant choices in `DECISIONS.md`.
