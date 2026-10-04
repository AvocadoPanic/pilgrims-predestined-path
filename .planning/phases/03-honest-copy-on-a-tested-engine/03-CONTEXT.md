# Phase 3: Honest Copy on a Tested Engine - Context

**Gathered:** 2026-10-04
**Status:** Ready for planning

<domain>
## Phase Boundary

The same race, pinned by characterization tests and replayable from a seed, with every player-facing string moved into one copy module and rewritten so it no longer teaches fatalism or labels a player elect, reprobate or passed over. The setup epigraph becomes a quotation a player can find at its cited place in a named edition. Requirements: ENG-01, ENG-02, ACC-04, ACC-05, ACC-06.

Not in this phase: question cards on special spaces and the formal verification pipeline (Phase 4), question spaces and quiz (Phase 5), layout, contrast and font sizes (Phase 6), the Game-feel UI pass (todo, after Phase 6). Visual styling stays as it is apart from the wording.

</domain>

<decisions>
## Implementation Decisions

### Rules and characterization
- **D-01:** Pin all current behavior and fix none of it in this phase. Characterization tests are written against today's `src/App.jsx` before any refactor (roadmap order: tests, then engine extraction with a seeded RNG, then the copy module). Anything that looks odd is pinned and listed as a candidate for a later phase, not changed. SC1 ("plays exactly as before") is the standard.
- **D-02:** The overshoot win is intended: when no space of the drawn color is left ahead, `findNext` (`src/App.jsx:91`) returns 133 and the pilgrim wins (about 76% of simulated 4-player games end this way, per research). Keep it, pin it, and add one line to the rules text so players are not surprised (e.g. "No space of your color ahead? Straight to Glorification."; final wording at the D-13 review).
- **D-03:** Keep the reshuffle as is: when 2 or fewer cards remain (`src/App.jsx:394`), a fresh 78-card deck replaces them and those last cards are never drawn. The new reshuffle draws from the seeded state, never `Math.random`.
- **D-04:** A trapped pilgrim who draws a character card stays trapped (`src/App.jsx:347`); only the trap's color frees them. Pinned; the rules text already says this.

### Seed
- **D-05:** Players can see the seed: a small muted code on the end screen, styled like the setup build id (`src/App.jsx:435`). No new buttons. — **Reversibility:** costly — once codes are shared, changing the PRNG or the code encoding breaks every shared `?seed=` link and every seeded test fixture.
- **D-06:** Opening the game with `?seed=CODE` replays that deck for one game only. Setup shows a quiet line such as "Replaying deck 4F2A"; the player count is still chosen as normal. Play Again deals a fresh deck and the `?seed=` is removed from the address bar. If an update is waiting, the seed carries through the update-on-Start reload together with the player count (extend the Phase 2 start handoff, `src/pwa/startHandoff.js`, which validates everything it reads because the origin is shared).
- **D-07:** A game in progress is never affected by the seed link or by anything else in this phase (Phase 2 D-04 still holds).

### Names and voice
- **D-08:** Player names become Bunyan's pilgrims: Christian, Faithful, Hopeful, Christiana (players 1 to 4; replaces `PN` at `src/App.jsx:309`). Token colors (`PC`) are unchanged.
- **D-09:** Keep "Submit to Providence" (Start button `src/App.jsx:431` and the draw prompt `:290`); submitting to Providence is pious, not fatalist. Remove and rewrite the lines that present the outcome as the point: "The deck is shuffled. The outcome is fixed." (`:337`), "The decree is sealed." (`:338`), "..., the decree awaits." (`:396`).
- **D-10:** Rename the "Book of Life" log (`src/App.jsx:485`), since it writes every pilgrim, losers included, into the register of the saved (Rev 20:15). Direction: something like "The Pilgrim's Journal"; final wording at the D-13 review.
- **D-11:** Every user-facing string moves into one copy module (research names it `content/copy.js`), including space descriptions (`NAMED_IDX`, `DOT_IDX`, `LANDMARK_IDX` text), card flavor lines (`FLAVORS`), log and message templates, and the end screen. Only lines that fail the fatalism rule or ACC-06 are rewritten now. The proper content pass on special spaces, including the "Castle of Rome" reframing, stays in Phase 4.
- **D-12:** The Phase 2 install and update lines ("Install this game", "On iPhone or iPad: tap Share, then Add to Home Screen", "A new version will load when you start.", "Loading the new version...") move into the copy module but stay plain. They are instructions.
- **D-13:** Copy sign-off is a blocking human-verify checkpoint before any push: Claude drafts all new copy in the copy module, each rewritten line with its doctrinal anchor (e.g. WCF 3.6, Dort II.8), and presents old and new side by side. The user approves or edits; nothing ships until then. The release push itself stays behind the usual explicit go-ahead.
- **D-14:** The end screen speaks about the road, not a verdict on people (SC5): no "This was determined before the first card was drawn", no "The others were never going to arrive", no "Play Again (as if you had a choice)". Replacements are still jokes.

### Epigraph and TULIP
- **D-15:** The setup epigraph becomes Calvin, Institutes III.24.5, Beveridge translation: "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election." Attribution names the translation, e.g. "Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)". Replaces the unsourced composite credited to III.21.5 (`src/App.jsx:407-408`). Do not use the Battles translation (copyright).
- **D-16:** Verification in this phase: phase research re-checks the exact wording against the Beveridge plain text on CCEL and records edition, URL, date checked and the exact match in RESEARCH.md. The formal verification record is added when the Phase 4 pipeline lands (roadmap note).
- **D-17:** Keep the TULIP list and rewrite all five lines: accurate first (anchors in PITFALLS.md Pitfall 11: Dort III/IV.3, WCF 3.5, Dort II.3 and II.8, WCF 10.1, WCF 17.1 and 17.3), with any joke aimed at the board or at Calvinist habits, never at the doctrine. Label the list as a summary of the Canons of Dort, not "Calvin's five points". No gloss may be equally true of Arminians or Catholics (the old "L: Not every pilgrim reaches Glory" describes reprobation, not particular redemption).

### Guard test
- **D-18:** A test fails the build if any old fatalist phrase returns (SC3, ACC-05) or if any player label carries a status word (ACC-06). Minimum list: "There are no decisions", "The outcome is fixed", "as if you had a choice", "never going to arrive", "determined before the first card", "The decree is sealed", "decree awaits", and player names "The Elect", "The Vessel", "The Saint". The word "election" itself stays legal (TULIP and the epigraph use it), so the ACC-06 check targets player names and player-addressed messages, not the whole text.

### Claude's Discretion
- Module layout for the engine (research proposes `game/rng.js`, `deck.js`, `engine.js`, `reducer.js` with `useReducer`), and how "plays exactly as before" is proven (e.g. a fixed-deck trace compared before and after extraction).
- PRNG choice and seed code format (short, uppercase, easy to read aloud; avoid confusable characters). An invalid or malformed `?seed=` is ignored and a normal random game is dealt.
- Banned-phrase test mechanics and where it scans (copy module, rendered setup and end screens, built output), within D-18.
- Exact draft wording for every line, within D-08 to D-17 and subject to D-13 approval. Research's draft rewrites (FEATURES.md "Draft rewrites") are a starting point, not decisions.
- Test environment: keep tests in Vitest's default node environment with `renderToString`; the user declined a jsdom dependency in Phase 2 (STATE.md).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` (Phase 3 section) - goal, SC1-SC5, order inside the phase, two-deploy update check
- `.planning/REQUIREMENTS.md` - ENG-01, ENG-02, ACC-04, ACC-05, ACC-06 (ACC-07 and ACC-08 belong to Phase 4 but bound the tone)
- `.planning/PROJECT.md` - Key Decisions (satire aimed at Calvinists; rewrite rather than annotate; WCF 1646/1647 original; theology anchor WCF 3.1, 5.2-5.3)

### Engine and copy architecture
- `.planning/research/ARCHITECTURE.md` - `game/rng.js`, `deck.js`, `engine.js`, `reducer.js`; `content/copy.js` (Pattern 5); Pattern 2 seeded RNG threaded through state; Pattern 6 characterization tests; Anti-Pattern 3 (no randomness inside reducers, StrictMode)
- `.planning/research/PITFALLS.md` - Pitfall 10 (fatalism, with verified WCF 3.1, 3.6, 5.2, 5.3, 9.1 text), Pitfall 11 (TULIP glosses and anchors), Pitfall 16 (player names), Pitfall 24 (endgame overshoot), E5 (epigraph verdict and verified Beveridge passages)
- `.planning/research/FEATURES.md` - "Draft rewrites of the offending static lines", Reformed self-deprecation register, Catholic ribbing rules
- `.planning/research/STACK.md` - Primary sources table (Beveridge plain text URL), quote verification technique

### Prior phase constraints
- `.planning/phases/02-installable-with-safe-updates/02-CONTEXT.md` - D-01 (update applies on Start), D-04 (nothing reloads mid-game), D-08 (install wording may move to copy module), D-16 (standing PWA rules)
- `docs/PWA.md` - standing PWA rules and the two-deploy update check this phase's verification must include

### Primary source
- Calvin, Institutes, Beveridge 1845, plain text: https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt (III.24.5 for the epigraph)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/pwa/startHandoff.js`: sessionStorage handoff under `ppp:start-after-update`, validated on read (2-minute age limit, `numP` in 2..4). Extend it to carry and validate the seed (D-06).
- `src/pwa/startWithUpdate.js` (`createStartWithUpdate`): the Start flow that saves the handoff and applies the update; `getNumP` and `begin` are injected, so a seed can be threaded the same way.
- `src/App.smoke.test.jsx`: `renderToString(<App />)` pattern for setup-screen assertions without a DOM; reuse it for banned-phrase and seed-note checks.
- `__BUILD_ID__` footer (`src/App.jsx:435`, defined in `vite.config.js`): the visual model for the end-screen seed code.

### Established Patterns
- All logic, constants and inline styles live in `src/App.jsx` (494 lines). Constants at `:7-27`, `buildDeck` with `Math.random` Fisher-Yates at `:81-87`, `findNext` at `:91`, `begin` at `:334`, `draw` at `:343`, `next` (with mid-game `buildDeck()` reshuffle) at `:392`, setup screen from `:400`, end screen at `:474`.
- `src/pwa/*` modules export pure functions with injected dependencies (storage, clock) and have colocated `*.test.js`; follow that shape for engine and copy modules.
- Storage keys use the `ppp:` prefix; anything read from storage or the URL is untrusted (shared GitHub Pages origin).
- `.claude/CLAUDE.md` conventions: UPPER_SNAKE_CASE module constants, short camelCase names, inline styles, no linter or formatter.

### Integration Points
- `App` calls `begin(n)` from Start and from `consumeStartHandoff()` on mount; the seed enters there.
- `updates.setSafeToReload(phase==="setup")` (`src/App.jsx:329`) must keep working unchanged when state moves to a reducer.
- `src/build-output.test.js` scans `dist/`; a built-output banned-phrase check could live alongside it.

</code_context>

<specifics>
## Specific Ideas

- Rules line for the overshoot: "No space of your color ahead? Straight to Glorification."
- Setup seed note: "Replaying deck 4F2A".
- Log title direction: "The Pilgrim's Journal".
- Research drafts to start from (not decisions): "Your cards were shuffled before you sat down. Every prayer, every answer and every bad joke at this table is still yours."; "Play Again (God ordains the means; you are the means)"; TULIP L: "Christ's death is enough for the whole world and effective for all who are given to him." (Dort II.3, II.8); TULIP I: "God's call changes the heart, so you come gladly." (WCF 10.1).
- TULIP example from discussion: "U: Unconditional Election. Not a lottery and not earned. (The deck, on the other hand, is just shuffled.)"
- Jokes that land while staying accurate mock behavior (smugness, presuming election, cage-stage debates), not the doctrine (FEATURES.md).

</specifics>

<deferred>
## Deferred Ideas

- Fixing any pinned quirk (overshoot, reshuffle discard, trapped pilgrim ignoring character cards): candidates for a later phase; each fix changes game length or Phase 5's simulation baseline.
- "Same deck again" end-screen button: considered, not chosen (no new buttons this phase).
- Formal verification record for the epigraph: Phase 4 pipeline.
- Castle of Rome reframing and the special-space content pass: Phase 4.
- Playful install and update wording: declined; lines stay plain.

### Reviewed Todos (not folded)
- 2026-09-29 Game-feel UI pass with Fable 5.1 (`.planning/todos/pending/2026-09-29-game-feel-ui-pass-with-fable-5-1.md`): kept deferred; the todo itself says it fits best after Phase 6, once the question card, quiz and layout exist.

</deferred>

---

*Phase: 03-honest-copy-on-a-tested-engine*
*Context gathered: 2026-10-04*
