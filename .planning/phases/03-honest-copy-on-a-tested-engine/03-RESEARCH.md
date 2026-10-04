# Phase 3: Honest Copy on a Tested Engine - Research

**Researched:** 2026-10-04
**Domain:** Characterization-testing and extracting a small React game engine (seeded RNG), moving all player-facing wording into one copy module, rewriting fatalist copy against primary-source doctrine anchors, and a banned-phrase build guard.
**Confidence:** HIGH for the primary-source verification (epigraph, TULIP anchors) and the test approach (prototyped against a copy of the real `src/App.jsx`); MEDIUM for seed-code and draft-copy choices (design decisions, tagged `[ASSUMED]`).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Rules and characterization**
- **D-01:** Pin all current behavior and fix none of it in this phase. Characterization tests are written against today's `src/App.jsx` before any refactor (roadmap order: tests, then engine extraction with a seeded RNG, then the copy module). Anything that looks odd is pinned and listed as a candidate for a later phase, not changed. SC1 ("plays exactly as before") is the standard.
- **D-02:** The overshoot win is intended: when no space of the drawn color is left ahead, `findNext` (`src/App.jsx:91`) returns 133 and the pilgrim wins (about 76% of simulated 4-player games end this way, per research). Keep it, pin it, and add one line to the rules text so players are not surprised (e.g. "No space of your color ahead? Straight to Glorification."; final wording at the D-13 review).
- **D-03:** Keep the reshuffle as is: when 2 or fewer cards remain (`src/App.jsx:394`), a fresh 78-card deck replaces them and those last cards are never drawn. The new reshuffle draws from the seeded state, never `Math.random`.
- **D-04:** A trapped pilgrim who draws a character card stays trapped (`src/App.jsx:347`); only the trap's color frees them. Pinned; the rules text already says this.

**Seed**
- **D-05:** Players can see the seed: a small muted code on the end screen, styled like the setup build id (`src/App.jsx:435`). No new buttons. - **Reversibility:** costly - once codes are shared, changing the PRNG or the code encoding breaks every shared `?seed=` link and every seeded test fixture.
- **D-06:** Opening the game with `?seed=CODE` replays that deck for one game only. Setup shows a quiet line such as "Replaying deck 4F2A"; the player count is still chosen as normal. Play Again deals a fresh deck and the `?seed=` is removed from the address bar. If an update is waiting, the seed carries through the update-on-Start reload together with the player count (extend the Phase 2 start handoff, `src/pwa/startHandoff.js`, which validates everything it reads because the origin is shared).
- **D-07:** A game in progress is never affected by the seed link or by anything else in this phase (Phase 2 D-04 still holds).

**Names and voice**
- **D-08:** Player names become Bunyan's pilgrims: Christian, Faithful, Hopeful, Christiana (players 1 to 4; replaces `PN` at `src/App.jsx:309`). Token colors (`PC`) are unchanged.
- **D-09:** Keep "Submit to Providence" (Start button `src/App.jsx:431` and the draw prompt `:290`); submitting to Providence is pious, not fatalist. Remove and rewrite the lines that present the outcome as the point: "The deck is shuffled. The outcome is fixed." (`:337`), "The decree is sealed." (`:338`), "..., the decree awaits." (`:396`).
- **D-10:** Rename the "Book of Life" log (`src/App.jsx:485`), since it writes every pilgrim, losers included, into the register of the saved (Rev 20:15). Direction: something like "The Pilgrim's Journal"; final wording at the D-13 review.
- **D-11:** Every user-facing string moves into one copy module (research names it `content/copy.js`), including space descriptions (`NAMED_IDX`, `DOT_IDX`, `LANDMARK_IDX` text), card flavor lines (`FLAVORS`), log and message templates, and the end screen. Only lines that fail the fatalism rule or ACC-06 are rewritten now. The proper content pass on special spaces, including the "Castle of Rome" reframing, stays in Phase 4.
- **D-12:** The Phase 2 install and update lines ("Install this game", "On iPhone or iPad: tap Share, then Add to Home Screen", "A new version will load when you start.", "Loading the new version...") move into the copy module but stay plain. They are instructions.
- **D-13:** Copy sign-off is a blocking human-verify checkpoint before any push: Claude drafts all new copy in the copy module, each rewritten line with its doctrinal anchor (e.g. WCF 3.6, Dort II.8), and presents old and new side by side. The user approves or edits; nothing ships until then. The release push itself stays behind the usual explicit go-ahead.
- **D-14:** The end screen speaks about the road, not a verdict on people (SC5): no "This was determined before the first card was drawn", no "The others were never going to arrive", no "Play Again (as if you had a choice)". Replacements are still jokes.

**Epigraph and TULIP**
- **D-15:** The setup epigraph becomes Calvin, Institutes III.24.5, Beveridge translation: "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election." Attribution names the translation, e.g. "Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)". Replaces the unsourced composite credited to III.21.5 (`src/App.jsx:407-408`). Do not use the Battles translation (copyright).
- **D-16:** Verification in this phase: phase research re-checks the exact wording against the Beveridge plain text on CCEL and records edition, URL, date checked and the exact match in RESEARCH.md. The formal verification record is added when the Phase 4 pipeline lands (roadmap note).
- **D-17:** Keep the TULIP list and rewrite all five lines: accurate first (anchors in PITFALLS.md Pitfall 11: Dort III/IV.3, WCF 3.5, Dort II.3 and II.8, WCF 10.1, WCF 17.1 and 17.3), with any joke aimed at the board or at Calvinist habits, never at the doctrine. Label the list as a summary of the Canons of Dort, not "Calvin's five points". No gloss may be equally true of Arminians or Catholics (the old "L: Not every pilgrim reaches Glory" describes reprobation, not particular redemption).

**Guard test**
- **D-18:** A test fails the build if any old fatalist phrase returns (SC3, ACC-05) or if any player label carries a status word (ACC-06). Minimum list: "There are no decisions", "The outcome is fixed", "as if you had a choice", "never going to arrive", "determined before the first card", "The decree is sealed", "decree awaits", and player names "The Elect", "The Vessel", "The Saint". The word "election" itself stays legal (TULIP and the epigraph use it), so the ACC-06 check targets player names and player-addressed messages, not the whole text.

### Claude's Discretion
- Module layout for the engine (research proposes `game/rng.js`, `deck.js`, `engine.js`, `reducer.js` with `useReducer`), and how "plays exactly as before" is proven (e.g. a fixed-deck trace compared before and after extraction).
- PRNG choice and seed code format (short, uppercase, easy to read aloud; avoid confusable characters). An invalid or malformed `?seed=` is ignored and a normal random game is dealt.
- Banned-phrase test mechanics and where it scans (copy module, rendered setup and end screens, built output), within D-18.
- Exact draft wording for every line, within D-08 to D-17 and subject to D-13 approval. Research's draft rewrites (FEATURES.md "Draft rewrites") are a starting point, not decisions.
- Test environment: keep tests in Vitest's default node environment with `renderToString`; the user declined a jsdom dependency in Phase 2 (STATE.md).

### Deferred Ideas (OUT OF SCOPE)
- Fixing any pinned quirk (overshoot, reshuffle discard, trapped pilgrim ignoring character cards): candidates for a later phase; each fix changes game length or Phase 5's simulation baseline.
- "Same deck again" end-screen button: considered, not chosen (no new buttons this phase).
- Formal verification record for the epigraph: Phase 4 pipeline.
- Castle of Rome reframing and the special-space content pass: Phase 4.
- Playful install and update wording: declined; lines stay plain.
- Game-feel UI pass (todo): kept deferred until after Phase 6.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ENG-01 | Existing race rules behave as before, confirmed by automated tests written against the current behavior before any refactor | "No-DOM hook harness" (prototyped, runs the real `App()` with a scripted `Math.random`), golden-trace fixture with coverage manifest (180 simulated games hit every rule path), engine replay of the same fixture via an injectable `rand`, pinned-quirk list |
| ENG-02 | A game can be replayed exactly from a seed | `mulberry32` explicit-state functional PRNG with known-answer vectors, 6-character base-30 seed code (round-trip verified), stream-separation rule, seed through URL, start handoff and end screen |
| ACC-04 | Epigraph replaced with a verified quotation | D-16 verification record below (exact match, edition, URL, date, file lines) |
| ACC-05 | Rules, TULIP, taglines, buttons, end screen no longer imply fatalism; a test blocks the old phrases | String inventory with flags, anchored draft rewrites (verified WCF/Dort wording), three-layer banned-phrase guard design |
| ACC-06 | No screen labels a real player as elect, reprobate or passed over | Names D-08, status-word regex that does not trip on "election", player-addressed message scan |
</phase_requirements>

## Project Constraints (from CLAUDE.md)

Source: `.claude/CLAUDE.md` (project) and `C:\Users\James\.claude\CLAUDE.md` (global). [VERIFIED: read this session]

- Keep React + Vite; the existing game must keep working while restructured. No TypeScript, no linter, no formatter. Tests run through `npm test` (Vitest 5, `src/**/*.test.{js,jsx}`).
- Conventions: UPPER_SNAKE_CASE module constants, short camelCase names, inline styles, 2-space indent, `.jsx` for components, `.js` for utilities.
- Accuracy rule: no quotation or citation ships unless checked against a primary source; name the translation; use a legally reproducible one (Beveridge for Calvin, not Battles).
- GSD workflow enforcement: file changes go through a GSD command. Global rules: do not commit, push or amend unless explicitly asked; no `sed -i` from Bash on this machine; use Glob/Grep for searches, never recursive searches rooted at a drive.
- Word choice for any draft copy and docs: no em-dashes, ASCII straight quotes, none of the banned AI-isms (e.g. "load-bearing", "not just X, but Y", "quietly"). Legacy strings that already contain an em-dash or arrow are moved verbatim (pinned by tests); only newly written copy follows the rule.

## Summary

Phase 3 is three jobs in a fixed order. (1) Pin today's behavior. `src/App.jsx` keeps all rules inside one component's closures and exports only `App`, so the rules cannot be called directly. I prototyped a no-dependency solution against a copy of the real file: mock `react`'s hooks with a ~15-line slot machine, call `App()` as a plain function, find the `onDraw` / `onClick` props in the returned element tree, and script `Math.random` with a small LCG. It drove complete games through setup, draws, trapped turns, shortcuts, reshuffles and the end screen with no DOM, no jsdom and no new package. 180 simulated games (60 seeds x 2/3/4 players) covered every rule path: forward and backward character jumps, trapped plus character card (21 games), freed by a double card (19), both shortcuts (96 and 54), all three traps, reshuffle (47), and the overshoot win (180/180 games ended in a win). A committed golden trace recorded from that harness is the "tests before refactor" evidence. (2) Extract a pure engine with an explicit-state seeded RNG. Keep the Fisher-Yates loop byte-for-byte the same and make its random source injectable; then "plays exactly as before" is provable by feeding the same LCG stream to the new engine and comparing against the recorded trace. (3) Move every string into `src/content/copy.js`, verbatim first (proved equal by the same fixture), then rewrite the failing lines under the D-13 blocking sign-off.

The doctrine work is verified against primary public-domain text this session. D-15's epigraph matches the CCEL Beveridge plain text exactly, once, at Book III chapter 24 section 5 (D-16 record below). Every TULIP anchor in D-17 was read in Schaff's *Creeds of Christendom* vol. 3 (the 1647 Westminster text and the abridged Reformed Church in America Canons of Dort), and the exact wording is recorded below. One extra finding: Dort III/IV.16 says grace "does not treat men as senseless stocks and blocks", which gives the rules-text rewrite a verified, funny line about wooden pawns that mocks the board and not the doctrine.

Two design decisions are costly to reverse (D-05) and need care now: the PRNG algorithm and the seed-code encoding must be frozen with known-answer tests, and future features (Phase 5 question pool, quiz option shuffle) must take their own RNG streams so that adding them never changes the deck an existing code produces.

**Primary recommendation:** Commit the hook harness plus golden fixture against the untouched `App.jsx` first; extract `src/game/*` with an injectable `rand` and replay the fixture; move strings verbatim into `src/content/copy.js`; then rewrite the flagged lines behind the D-13 checkpoint with a three-layer banned-phrase guard (copy module, source scan, built bundle).

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Race rules (draw, move, trap, shortcut, win, reshuffle) | Browser, pure module `src/game/engine.js` | CI (tests) | No server exists; rules must be importable in Node so tests and later simulations run without React |
| Seeded RNG and seed code | Browser, `src/game/rng.js` (+ `seedCode.js`) | CI (known-answer tests) | Determinism must hold in browser and Node; fresh seeds come from Web Crypto, never `Math.random` |
| Reading `?seed=`, stripping it on Play Again | Browser (`window.location`, `history.replaceState`) via small pure helpers | CI (helper tests) | Only the browser has the URL; helpers stay pure so Node tests cover them |
| Seed carried across update-on-Start reload | Browser `sessionStorage` (`src/pwa/startHandoff.js`) | CI | Existing Phase 2 mechanism; storage on the shared origin is untrusted, so validate on read |
| All player-facing wording | Static module `src/content/copy.js` bundled into JS | Build/CI (guard tests) | One file to rewrite and one place to scan |
| Banned-phrase and ACC-06 guard | CI (`npm test`, runs before `npm run build` in `deploy.yml`) | Build output scan | A failing test stops the deploy |
| Serving `/?seed=CODE` navigations offline | CDN/static + service worker `NavigationRoute` to `index.html` | - | Confirmed present in `dist/sw.js`; verify under `vite preview` |
| Epigraph verification | Research-time record (this file) | Phase 4 pipeline (formal record) | D-16 |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react | 19.3.0 | `useReducer` for the engine state machine | Already installed; registry current is 19.3.0 [VERIFIED: `npm view react version`] |
| vitest | 5.0.2 installed (registry 5.0.3) | Unit, characterization and guard tests, `vi.mock`, `vi.spyOn` | Already the project runner [VERIFIED: `npm view vitest version`; `npm test` run this session: 6 files, 79 tests passed, 27.6 s] |
| Web Crypto `crypto.getRandomValues` | built in (Node 24.15 local, CI Node 24, all target browsers) | Fresh seed for an ordinary game | No dependency; seeds are not security-sensitive but must not use `Math.random` [VERIFIED: ran `node -e` this session] |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `react-dom/server` `renderToString` | 19.3.0 | Setup-screen assertions (existing smoke pattern) | Rendered-HTML checks; remember `'` renders as `&#x27;` and adjacent text nodes get `<!-- -->` separators [VERIFIED: prototype render this session] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hand-written `mulberry32` (about 6 lines, public-domain function from bryc's PRNG collection) | `seedrandom` npm package | A package adds a dependency whose algorithm or version could change sequences under shared codes (D-05 costly). Owning 6 lines with known-answer tests freezes the sequence forever. No package is installed in this phase. |
| Mocked-hooks harness (no new dependency) | `happy-dom`/`jsdom`/`react-test-renderer` | Any of them is a new devDependency; the user declined jsdom in Phase 2. Harness needs none. If the user later accepts a DOM environment, the harness can be replaced without touching the golden fixture. |
| Base-30 6-character seed code | 4-character code (matches the "4F2A" example) | 4 chars = 810,000 decks, enough for replay but leaves little headroom; 6 chars = 729,000,000. See Open Question 1. |

**Installation:** none. This phase adds no packages.

**Version verification:** `npm view react version` -> 19.3.0; `npm view vitest version` -> 5.0.3 (installed 5.0.2 satisfies `^5.0.2`). [VERIFIED: npm registry, 2026-10-04]

## Package Legitimacy Audit

No external packages are installed or recommended in this phase, so the Package Legitimacy Gate does not apply.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| (none) | - | - | - | - | - | - |

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** none

## Architecture Patterns

### System Architecture Diagram

```
 URL ?seed=CODE ──► readSeedParam() ──valid?──► replaySeed (state, read ONCE in useState initializer)
        │                                            │
 sessionStorage ppp:start-after-update               │
   {numP, seed?} ──consumeStartHandoff()──validate──►│  (handoff seed wins; both re-validated)
                                                     ▼
 Setup screen ──Start press──► begin(n) ──► seed = replaySeed ?? freshSeed()   [crypto, in the event handler]
   "Replaying deck CODE"                              │
   (update waiting? save {numP, seed} ──► updates.apply() ──► reload ──► consume ──► begin)
                                                      ▼
                        dispatch({type:"START", numP, seed})   ← action carries the seed; reducer stays pure
                                                      │
                                                      ▼
   game/reducer.js ──► game/engine.js (pure)  ◄── game/deck.js (canonical 78 cards, fisherYates(arr, rand))
        │                 │                         ▲
        │                 │                         └── game/rng.js (mulberry32 on explicit uint32 state)
        │                 ▼
        │        state {phase, players[{id,position}], deck, di, cur, card, ts, stuck, winner, rng, seedCode,
        │               events[]}            (no strings: events are structured)
        ▼
   App.jsx ── events ──► content/copy.js (narrate: message + log line templates, rules, TULIP, epigraph,
        │                                  end screen, names, install/update lines)
        ▼
   Setup / Board / Card / End screen render      End screen shows "Deck CODE" (muted, like the build id)
        ▲
   Play Again ──► setPhase("setup"), replaySeed=null, history.replaceState(url without ?seed)

 CI: npm test (characterization replay, seed KATs, copy guard, source scan) ──► npm run build ──► built-bundle phrase scan
```

### Recommended Project Structure
```
src/
├── App.jsx                     # wiring: reducer, seed state, screens (inline styles stay)
├── game/                       # pure JS, no React, no content imports (ARCHITECTURE.md import rule 1)
│   ├── board.js                # COLORS, index tables WITHOUT text, SPACES, buildSpaces (lines 7-43 minus names)
│   ├── rng.js                  # nextFloat(state) -> [float, state'], fisherYates(arr, rand), shuffle(arr, state)
│   ├── seedCode.js             # ALPHABET, encodeSeed, decodeSeed, freshSeed, readSeedParam, withoutSeedParam
│   ├── deck.js                 # canonicalDeck(), buildDeck(rand), cardLabel inputs
│   ├── engine.js               # startGame, drawCard, nextTurn, findNext (events, no text)
│   ├── reducer.js              # (state, action) -> state; actions START, DRAW, NEXT, RESET
│   └── *.test.js
├── content/
│   ├── copy.js                 # every string and template; rich text as segment arrays
│   ├── sources.js              # (optional now) epigraph verification record; Phase 4 extends
│   └── copy.test.js            # guard layer 1
├── test-utils/hookHarness.js   # mocked-hooks helper shared by App tests
├── App.characterization.test.jsx   # written FIRST, against the untouched App
├── App.flow.test.jsx           # post-refactor integration (seed UI, Play Again)
└── __fixtures__/legacy-trace.json  # recorded from the legacy App
```

### Pattern 1: No-DOM hook harness (characterize the real component)
**What:** `vi.mock('react', ...)` replaces `useState`, `useRef`, `useMemo`, `useCallback`, `useEffect`, `useSyncExternalStore` with slot-indexed fakes; the test calls `App()` directly, walks the returned element tree, and invokes `props.onClick` / `props.onDraw`. Setters mutate the slot immediately (same order React applies queued updates within one handler); handlers still read render-time closure values, exactly as in React.
**When to use:** Plan 1 (before any `App.jsx` change). After the refactor, add `useReducer` to the fake and keep the same helper.
**Example:**
```jsx
// Source: prototype run in the scratchpad against a copy of src/App.jsx, 2026-10-04 (passed under Vitest 5.0.2)
import { vi } from 'vitest';
let slots = [], idx = 0;
vi.mock('react', async (orig) => {
  const R = await orig();
  const slot = (init) => { const i = idx++; if (!(i in slots)) slots[i] = { v: init() }; return slots[i]; };
  return { ...R,
    useState: (init) => { const s = slot(() => (typeof init === 'function' ? init() : init));
      return [s.v, (nv) => { s.v = typeof nv === 'function' ? nv(s.v) : nv; }]; },
    useRef: (init) => slot(() => ({ current: init })).v,
    useMemo: (f) => slot(f).v,
    useCallback: (f) => f,
    useEffect: () => { idx++; },
    useSyncExternalStore: (sub, get) => { idx++; return get(); } };
});
import App from './App.jsx';
const render = () => { idx = 0; return App(); };
const walk = (el, f) => { if (!el || typeof el !== 'object') return; if (Array.isArray(el)) { el.forEach((e) => walk(e, f)); return; } f(el); walk(el.props && el.props.children, f); };
const find = (el, pred) => { let r = null; walk(el, (e) => { if (!r && pred(e)) r = e; }); return r; };
const txt = (c) => (Array.isArray(c) ? c.map(txt).join('') : typeof c === 'string' || typeof c === 'number' ? String(c) : c && c.props ? txt(c.props.children) : '');
function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
// play: vi.spyOn(Math,'random').mockImplementation(lcg(n)); slots=[]; click the pilgrim-count button, click "Submit to Providence",
// then loop: find element with props onDraw+drawn (CardView) -> onDraw(); find button "Next Pilgrim →" -> onClick().
```
Limits to keep in mind (all verified in the prototype): children `SVGBoard` and `CardView` are never rendered (their hooks and the scroll effect are untested; they are view code); `useMemo` ignores deps (fine for constants; revisit if a deps-driven memo appears); effects do not run (so the mount-time `consumeStartHandoff()` effect is not exercised: test that path by calling the handler the effect would call, or expose it as a function).

### Pattern 2: Golden trace with a coverage manifest
**What:** Record per step from the legacy run: `{cur, card, positions[], stuck, phase, msg, newLogLines[]}` for ~60 games (seeds x 2/3/4 players), commit as JSON, plus a test asserting the union of games covers every rule path (list below). Use full readable traces for roughly 12 curated games (one per quirk) and a digest per remaining game to keep the diff small.
**Coverage manifest (all hit by seeds `s*7919+n`, s=1..60, n=2,3,4) [VERIFIED: prototype run]:** forward jump, backward jump, trapped+character card (21 games), trapped+wrong-color double (30), freed (52), freed by a double card (19), shortcut Narrow Way (96), shortcut Path of Election (54), trapped in each of the three traps (30/28/22), deck reshuffle (47), win (180). Not reached by random play: a character card to the pilgrim's own space ("nowhere", `src/App.jsx:359`); pin that one with a scripted-deck engine test after extraction (read from code, not run against legacy).
**Names normalization:** the fixture records raw legacy text. The comparison maps `The Elect/The Pilgrim/The Saint/The Vessel` to `P1..P4` and skips an explicit `INTENTIONAL_COPY_CHANGES` list (the three D-09 lines, the log title, the end-screen lines). Everything else must still match character for character after the verbatim copy move.

### Pattern 3: Engine replay proves "plays exactly as before"
**What:** After extraction, the engine test builds the deck with `fisherYates(canonicalDeck(), lcg(seed))` (same loop, same stream as the stubbed `Math.random`), plays the recorded draws, and compares the structural trace to the fixture. A deck equal to the legacy deck plus identical rules gives an identical trace.
**Self-check:** the cards drawn in the fixture must equal the first cards of the reconstructed deck, which also proves the test's deck reconstruction matches the legacy `buildDeck`.
**Optional strengthening:** a 30-line frozen "oracle" copy of the legacy rules in a test file, run against thousands of seeds with the new engine, after the oracle itself is validated against the golden fixture. Not required for SC1.

### Pattern 4: Explicit-state PRNG, streams per purpose
**What:** `nextFloat(state) -> [float, state']` on a uint32, so the state lives in game state and reducers stay pure (StrictMode runs reducers twice). Deck 1 and every reshuffle consume the same stream; a reshuffle always consumes exactly 77 draws, so deck N is a function of the seed alone, independent of player count and play. Future randomness (Phase 5 pool order, quiz option order) must use a separate stream state derived from the seed with a different salt, never the deck stream. [ASSUMED design; reasoning verified from `buildDeck` at `src/App.jsx:81-88`]
**Example:** see Code Examples (rng).

### Pattern 5: Events out of the engine, text in the copy module
**What:** the engine appends structured events; `copy.js` turns an event into the status message and the log line (`{text, type, color}`). Event vocabulary derived from legacy lines:

| Event | Fields | Legacy message (msg) | Legacy log line (type) |
|-------|--------|----------------------|------------------------|
| `deal` | first player | `:337` "The deck is shuffled. The outcome is fixed. ${PN[0]}, submit to Providence." (REWRITE) | `:338` "⸭ The decree is sealed. ⸭" (system) (REWRITE) |
| `stillTrapped` | p, card, need | `:349` `${p.name} draws ${cardLabel(c)} — needs ${sc}. Still trapped.` | `:350` `${p.name}: ${cardLabel(c)} — stuck (need ${sc})` (stuck, color) |
| `freed` | p, color | none | `:354` `${p.name}: ${c.color} — freed!` (advance, color) |
| `jump` | p, card, dir, to | none | `:360` `${p.name}: ${c.name} → ${dir} to #${np}` (setback if BACKWARD else advance) |
| `move` | p, card, to | none | `:363` `${p.name}: ${cardLabel(c)} → #${np}` (advance); logged only when NOT freed this draw |
| `win` | p | `:369` `${p.name} reaches Glorification! SOLI DEO GLORIA.` | `:370` `✦ ${p.name} reaches GLORIFICATION ✦` (victory) |
| `shortcut` | p, name, to | `:377` `${p.name} finds "${name}" — shortcut to #${dest}!` | `:378` `  ↗ ${name} → #${dest}` (shortcut) |
| `trap` | p, name, color | `:383` `${p.name} trapped! "${name}" — need ${color}.` | none (quirk: landing in a trap adds no log line of its own; the `move` line precedes it) |
| `land` | p, name or space #, desc | `:388` `${p.name} → ${nm}. ${desc}` (note the trailing space when desc is empty) | none |
| `reshuffle` | - | none | `:394` "⸭ Deck reshuffled. ⸭" (system) |
| `turn` | next player, stuck color | `:396` `${PN[n]}, the decree awaits.${stuck[n]?` (stuck — need ${stuck[n]})`:""}` (REWRITE) | none |

### Anti-Patterns to Avoid
- **`Math.random` anywhere in `src/game/`.** Add a test that greps non-test source under `src/game` for `Math.random`. Legacy has exactly one use, `src/App.jsx:86` [VERIFIED: grep of `src` and `scripts`, this session].
- **Generating the seed inside the reducer or during render.** Generate in the event handler, pass in the action (ARCHITECTURE.md Anti-Pattern 3).
- **Reading `?seed=` in a `useEffect`.** StrictMode runs effects twice; read once in a `useState` initializer. Strip the URL only on Play Again.
- **Letting `copy.js` import from `game/` or `game/` import from `content/`.** Index tables carry no text; the view merges text by space index.
- **Quoting an old banned phrase in a `copy.js` comment.** The source scan would fail the build; put "was/now" tables in the plan or the D-13 checkpoint, not in source.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| URL query parsing and stripping | Regex over `location.search` | `URL` + `URLSearchParams` (`searchParams.delete('seed')`, rebuild `pathname + search + hash`) | Preserves other params and the hash; verified in node this session |
| Fresh random seed | `Math.random()` | `crypto.getRandomValues(new Uint32Array(1))` with rejection sampling below `floor(2^32 / SEED_COUNT) * SEED_COUNT` | Keeps `Math.random` out of game code; no modulo bias |
| Scanning rendered HTML for phrases | Regex over raw `renderToString` output | Scan the copy module strings, the source text and the built bundle; if scanning HTML, strip tags, drop `<!-- -->`, decode `&#x27;`/`&quot;` first | SSR output escapes quotes and splits text nodes, so naive substring checks give false passes |
| Cross-version handoff compatibility | A new storage key | Same `ppp:start-after-update` key, `settings.seed` added; consumer returns `{numP}` unchanged when no valid seed | Existing tests assert `toEqual({numP: 3})`; an old build's `{numP}`-only entry must still load |
| Quote verification | Eyeballing | `tr -s ' \n' ' ' < institutes.txt \| grep -c "<sentence>"` now; Phase 4 pipeline later | Plain-text wraps lines at about 70 columns |

**Key insight:** the dangerous reinvention in this phase is a "mostly equivalent" rewrite of the rules. The golden trace replaces judgment with an equality check.

## Runtime State Inventory

Not a rename/migration phase in the data sense, but the engine extraction and string moves touch persisted and installed state, so each category is answered:

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | Only `sessionStorage` `ppp:start-after-update` (`{at, settings:{numP}}`, 2-minute TTL, read once) [VERIFIED: `src/pwa/startHandoff.js:1-46`]. No localStorage, no saved games. | Code edit: extend `settings` with optional `seed`; no migration (entries expire in 2 minutes). Old-build entries `{numP}` stay valid. |
| Live service config | None. GitHub Pages source is Actions (Phase 1). | None |
| OS-registered state | Installed PWA copies (Phase 2) keep running their cached build until Start applies an update; manifest `id`/`name`/`short_name` unchanged by this phase. | None. Do not touch `vite.config.js` manifest or `sw.js` naming (docs/PWA.md standing rules). |
| Secrets/env vars | None. `__BUILD_ID__` is a build-time define, not a secret. | None |
| Build artifacts / installed packages | `dist/` and the service worker precache embed old strings until a deploy; players on build A see the old copy until they press Start with an update waiting. | Verification: two-deploy update check (docs/PWA.md), with the live Phase 2 build as A and the Phase 3 release as B. |

## Common Pitfalls

### Pitfall 1: "Tests first" that test a copy of the logic
**What goes wrong:** characterization written against a hand-transcribed model of `draw()` passes while the real component differs.
**Why:** the rules live in `App`'s closures and are not exported.
**How to avoid:** use the hook harness on the real `App()`; the transcription is allowed only as a labeled oracle validated against the golden fixture.
**Warning signs:** a test file that does not import `./App.jsx`.

### Pitfall 2: Over-pinning wording that D-09/D-10/D-14 deliberately change
**What goes wrong:** the golden fixture contains "The Elect" and "The decree is sealed", so the refactor commit goes red for intended reasons, or someone "fixes" the test by re-recording and loses the proof.
**How to avoid:** normalize names; keep an explicit `INTENTIONAL_COPY_CHANGES` list; compare structure strictly and text for everything not on the list. Re-recording the fixture after the refactor is forbidden by review.

### Pitfall 3: Verbatim move is not verbatim
**What goes wrong:** pinned quirks in text get "cleaned": `${p.name} → ${nm}. ` has a trailing space when `desc` is empty (`src/App.jsx:388`); direction word is upper-case `BACKWARD` (`:359`); the log glyphs are `⸭`, `✦`, `↗` with two leading spaces on the shortcut line (`:378`); a freed pilgrim's move gets no `→ #N` log line (`:363`, guarded by `!sc`); a trap landing writes no log line (`:381-385`).
**How to avoid:** the fixture text comparison after the copy move catches every one of these.

### Pitfall 4: Seed stream coupling (D-05, costly)
**What goes wrong:** Phase 5 draws the question-pool shuffle from the same stream before the deck shuffle; every previously shared code now deals a different deck.
**How to avoid:** deck stream = the seed itself; any later purpose derives a separate state (different salt) and is documented in `rng.js`. Freeze with fixtures: for 3 seed codes record the first 10 cards and the card at index 78 (first card of the second deck). A change to `COLORS` order, `NAMED_IDX` key order (integer keys iterate ascending: 8, 24, 42, 74, 90, 108) or the 10-single/2-double construction at `src/App.jsx:83-85` then fails loudly. Build the location cards from index tables, not from text that Phase 4 will edit.

### Pitfall 5: Seed read or stripped at the wrong time
**What goes wrong:** reading `?seed=` in an effect loses it on StrictMode's second run if the first stripped it; stripping at Start breaks the update-on-Start reload (the reload keeps the URL but the strip already happened); stripping with a hand-built string drops other params or the hash.
**How to avoid:** `useState(() => readSeedParam(globalThis.location?.search))`; strip only on Play Again, and with `history.replaceState(history.state, '', withoutSeedParam(location.href))`. A reload preserves the query, so an update reload from an old build A (which saves only `{numP}`) still lands on the seed; the handoff-carried seed is belt and braces.

### Pitfall 6: Existing Phase 2 tests assert exact call shapes
**What goes wrong:** `expect(begin).toHaveBeenCalledWith(3)` and `expect(save).toHaveBeenCalledWith({ numP: 3 })` (`src/pwa/startWithUpdate.test.js:37,49,73,85`) fail if `begin(n, seed)` or `save({numP, seed: null})` is introduced.
**How to avoid:** keep `begin(n)` for the Start path (App's `begin` reads the replay seed from state) and add an optional `getSeed` argument to `start()` that adds `seed` to the saved object only when truthy. `consumeStartHandoff` returns `{numP}` or `{numP, seed}`.

### Pitfall 7: The seeded URL must work from the service worker
**What goes wrong:** an offline or cached visit to `/pilgrims-predestined-path/?seed=CODE` is not served the app shell.
**Evidence:** `dist/sw.js` contains `NavigationRoute` and `createHandlerBoundToURL("index.html")` [VERIFIED: grep of `dist/sw.js`], so navigations with a query string fall back to the precached `index.html`. No build change is needed; add a manual check under `npm run build` + `npm run preview` (never `vite dev`, docs/PWA.md rule 5).

### Pitfall 8: Rendered-HTML phrase checks that pass for the wrong reason
**What goes wrong:** `renderToString` emits `Pilgrim&#x27;s` and inserts `<!-- -->` between adjacent text nodes, so a substring test for a phrase containing an apostrophe or an interpolation silently never matches [VERIFIED: prototype render].
**How to avoid:** make the copy module the primary scan target (plain strings), with the source scan and built-bundle scan as backstops; if HTML is scanned, normalize first.

### Pitfall 9: Gloss accuracy traps (D-17)
**What goes wrong:** a gloss that is equally true of Arminians or Catholics ("not everyone is saved"), implies chance ("the deck chose you"), implies compulsion ("you must go"), or promises no stumbling ("cannot fall away").
**How to avoid:** each gloss restates one anchor sentence (verified wording below) and is reviewed against the "equally true of an Arminian?" test at D-13.

### Pitfall 10: Citation numbering and edition drift for Phase 4
**What goes wrong:** Phase 4's mechanical substring match fails because earlier notes quote the American OPC punctuation (e.g. "yet so, as thereby" in PITFALLS.md) while the text actually checked is Schaff's 1647 print ("yet so as thereby"; 9.1 reads "that is neither forced" not "that it is neither forced").
**How to avoid:** quote only Schaff's wording (recorded below) and name the edition. Schaff vol. 3 also prints a Cumberland Presbyterian parallel (file line 33921 onward) whose chapters repeat the same phrases: always read the 1647 section (file lines 24602-33920).

### Pitfall 11: Em-dashes and typography in new copy
**What goes wrong:** drafts reuse the legacy style ("—", curly quotes) against the project word-choice rule.
**How to avoid:** new lines use periods, semicolons, colons, parentheses and ASCII quotes. Legacy lines that stay are moved byte-for-byte (pinned).

### Pitfall 12: Seed carry-through cannot be proved by one live deploy
**What goes wrong:** the two-deploy check needs builds A and B that both understand the seed. The live build (Phase 2) does not, so the Phase 3 release as B proves update-on-Start with `{numP}`, not seed carry-through.
**How to avoid:** unit-test handoff seed save/consume/validation; rehearse locally with two `npm run build` + `preview` runs; state in the verification doc that the live seed carry-through is first provable at the release after Phase 3 (see Open Question 4).

## Code Examples

### rng.js and seed code (run and verified in node this session)
```js
// Algorithm: mulberry32 [CITED: https://github.com/bryc/code/blob/master/jshash/PRNGs.md]; this is the same function
// restated with an explicit uint32 state. Equivalence with the reference closure was checked for 5 seeds x 1000 outputs.
export const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ"; // 30 symbols: no 0 O 1 I L U
export const SEED_LEN = 6;
export const SEED_COUNT = ALPHABET.length ** SEED_LEN;       // 729,000,000 (< 2^30)
export function nextFloat(state) {
  const a = (state + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, a >>> 0];
}
export function fisherYates(arr, rand) {           // loop identical to legacy src/App.jsx:86, random source injected
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
}
export function shuffle(arr, state) {
  let s = state; const rand = () => { const [f, n] = nextFloat(s); s = n; return f; };
  return [fisherYates(arr, rand), s];
}
export function encodeSeed(n) { let s = ""; for (let i = 0; i < SEED_LEN; i++) { s = ALPHABET[n % 30] + s; n = Math.floor(n / 30); } return s; }
export function decodeSeed(code) {                 // returns integer or null; strict length and alphabet
  if (typeof code !== "string") return null;
  const c = code.trim().toUpperCase(); if (c.length !== SEED_LEN) return null;
  let n = 0; for (const ch of c) { const d = ALPHABET.indexOf(ch); if (d < 0) return null; n = n * 30 + d; }
  return n;
}
```
Verified outputs: `encodeSeed(0)` = `222222`, `encodeSeed(728999999)` = `ZZZZZZ`, `encodeSeed(123456)` = `226K78`, `decodeSeed("4F2A9K")` = 59137427, `decodeSeed("4F2A")` (4 chars) = null, `decodeSeed("0F2A9K")` = null. `nextFloat(59137427)` = `[0.7843095315620303, 1890703240]`. Statistical sanity: first card over 100,000 sequential seeds, chi-square 61.2 on 77 degrees of freedom (expected about 77). Use these as the first known-answer vectors, then add the first 10 cards of the canonical deck for 3 codes once the deck module exists.

### URL helpers (verified in node this session)
```js
export function readSeedParam(search) {
  try {
    if (typeof search !== "string" || search.length > 200) return null;       // cap before parsing (shared-origin input)
    const v = new URLSearchParams(search).get("seed");                         // first value wins; duplicates ignored
    return v !== null && decodeSeed(v) !== null ? v.trim().toUpperCase() : null;
  } catch { return null; }
}
export function withoutSeedParam(href) {
  const u = new URL(href); u.searchParams.delete("seed"); return u.pathname + u.search + u.hash;
}
// "?seed=4f2a9k" -> "4F2A9K"; "?seed=4F2A" -> null; "?seed=<script>" -> null; "?x=1&seed=222222" -> "222222"
// withoutSeedParam(".../pilgrims-predestined-path/?a=1&seed=4F2A9K#top") -> "/pilgrims-predestined-path/?a=1#top"
```

### Handoff extension (sketch; the plan must update `startHandoff.test.js` expectations additively)
```js
// consumeStartHandoff: after the numP check
const seed = decodeSeed(v.settings?.seed) !== null ? String(v.settings.seed).trim().toUpperCase() : null;
return seed ? { numP: n, seed } : { numP: n };   // existing toEqual({ numP: 3 }) assertions keep passing
// createStartWithUpdate.start({ waiting, getNumP, getSeed, begin }): save(getSeed?.() ? { numP, seed } : { numP }); begin(getNumP()) unchanged
```

### Guard test skeleton (D-18; three layers)
```js
// Layer 1: flatten the copy module (strings, arrays, objects; call every function with dummy string args), normalize, assert
const BANNED = ["there are no decisions", "the outcome is fixed", "as if you had a choice", "never going to arrive",
  "determined before the first card", "the decree is sealed", "decree awaits", "merely discover", "always ordained",
  "the deck chose you", "you cannot choose your path", "not every pilgrim reaches glory", "the elect cannot fall away",
  "calvin's five points", "iii.21.5", "book of life"];
const norm = (s) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ");
// ACC-06: player names and player-addressed messages must not match
const STATUS = /\b(elect|elected|reprobate|reprobates|saint|saints|vessel|vessels|passed over|saved|damned|chosen)\b/i; // "election" does not match \belect\b
// Layer 2: read every non-test file under src/ (fs) and apply BANNED. Layer 3: in build-output.test.js read out/assets/*.js, index.html, manifest.
```
Note "book of life" in the list is only valid once the log title is renamed (D-10) and the epigraph no longer needs it; keep it in the list only if the final copy has no legitimate use of the phrase.

## String Inventory (D-11): every user-facing string in `src/App.jsx`

[VERIFIED: full `Read` of `src/App.jsx`, this session. Quotes are verbatim.] Flags: **FAT** fails the fatalism rule (D-09/D-14/ACC-05); **A06** touches ACC-06; **ACC04** epigraph; **REW** inaccurate, rewrite per D-17/D-02; **NAME** D-08; **TITLE** D-10; **P4** Phase 4 content pass, move verbatim now; **OK** move verbatim.

| Lines | String (verbatim) | Flag |
|-------|-------------------|------|
| 12-17 | `NAMED_IDX` names/desc: Brother Adam "Total Depravity — in Adam all die."; John Knox "The Word preached is the means of grace."; Martin Luther "Here I stand. Sola fide."; Augustine "Doctor of Grace, hammer of Pelagius."; Lady Geneva "Calvin's city on a hill."; Queen Wisdom "The fear of the Lord is the beginning." | OK (P4: Luther line is a traditional attribution; QST-10 audit later) |
| 20-22 | `DOT_IDX`: "Slough of\nDespond" "Need orange to escape."; "Dark Night\nof the Soul" "Need blue to escape."; "Valley of\nthe Shadow" "Need green to escape." (names contain `\n`, split in SVG at `:252`) | OK, keep the `\n` |
| 24 | Shortcut names "The Narrow Way", "Path of Election" | OK; "Path of Election" is a gray area (Open Question 2) |
| 26-29 | Landmark names: "Forest of\nScripture", "Mount\nSinai", "The\nCloister", "The Dark\nWood", "Sea of\nProvidence", "Castle of\nRome", "Celestial\nCity" | P4 (Castle of Rome reframing) |
| 39 | Final space `Glorification` | OK |
| 89 | `cardLabel`: `Double ${Name}` / `Name` / location name | OK |
| 90 | `FLAVORS`: "The blood of the covenant." / "Common grace — rain on just and unjust." / "Baptismal waters of the covenant." / "Light of divine illumination." / "Tongues of fire at Pentecost." / "Royal priesthood of believers." | OK |
| 224, 278 | SVG text "START", "GLORIFICATION" | OK |
| 289-291 | "Draw Card"; "Submit to Providence"; `Need ${stuckColor} to escape` | OK (D-09 keeps "Submit to Providence") |
| 299, 301 | `Go to ${card.name}`; "2nd next "/"Next " + color | OK |
| 309 | `PN=["The Elect","The Pilgrim","The Saint","The Vessel"]` | **A06 / NAME** -> Christian, Faithful, Hopeful, Christiana |
| 337 | `The deck is shuffled. The outcome is fixed. ${PN[0]}, submit to Providence.` | **FAT** |
| 338 | `⸭ The decree is sealed. ⸭` | **FAT** |
| 349, 350, 354, 360, 363 | trapped / freed / jump / move templates (see Pattern 5) | OK |
| 369, 370 | `${p.name} reaches Glorification! SOLI DEO GLORIA.` / `✦ ${p.name} reaches GLORIFICATION ✦` | OK |
| 377, 378, 383, 386-388 | shortcut, trap and landing templates | OK |
| 394 | `⸭ Deck reshuffled. ⸭` | OK |
| 396 | `${PN[n]}, the decree awaits.` + `(stuck — need ${c})` | **FAT** |
| 404-405 | Title "The Pilgrim's / Predestined Path"; tagline "A Game of Reformed Theology" | OK |
| 407-408 | Epigraph "God preordained, for his own glory and the display of His attributes of mercy and justice, a part of the human race, without any merit of their own, to eternal salvation, and another part, in just punishment of their sin, to eternal damnation." / "— Calvin, Institutes III.21.5" | **ACC04** (verified not in Beveridge; 0 hits for 5 distinctive phrases in the CCEL text) |
| 411 | "How to Play" | OK |
| 412 | "Draw a card. Move to the next space of that color. Double cards skip to the <em>second</em> next. Character cards teleport you — forward <em>or backward</em>." | OK (rich text) |
| 413 | "Land on a <strong>● dot space</strong> and you're trapped until you draw its color. Two shortcuts exist for those Providence favors." | **FAT-adjacent**: "those Providence favors" implies some pilgrims are favored; rewrite |
| 414 | "There are no decisions. The deck was shuffled before you sat down. You merely discover what was always ordained." | **FAT** |
| 418-422 | T "You cannot choose your path." / U "The deck chose you." / L "Not every pilgrim reaches Glory." / I "When drawn forward, you must go." / P "The elect cannot fall away." (each prefixed "Total Depravity:" etc.) | **FAT/REW** all five |
| 426, 431 | "Pilgrims:"; "Submit to Providence" | OK |
| 432-434 | "A new version will load when you start."; "Loading the new version..."; "Install this game"; "On iPhone or iPad: tap Share, then Add to Home Screen" | D-12: move, stay plain |
| 435 | `{__BUILD_ID__}` | not copy; model for the seed line |
| 444 | "✠ The Pilgrim's Predestined Path ✠" | OK |
| 471 | "Next Pilgrim →" | OK |
| 477-478 | "SOLI DEO GLORIA"; `${winner.name} has reached Glorification.` | OK |
| 479 | "This was determined before the first card was drawn." / "The others were never going to arrive." | **FAT / ACC-06** |
| 480 | "Play Again (as if you had a choice)" | **FAT** |
| 485 | "Book of Life" | **TITLE** (D-10) |

Also checked: `index.html` title "The Pilgrim's Predestined Path", manifest `description` "A board game of Reformed theology for 2 to 4 players on one screen" (`vite.config.js`), `apple-mobile-web-app-title` "Pilgrim's Path": none fail the fatalism rule; leave unchanged (iOS captures the label, Phase 2 D-10).

## Verified Primary Sources

### D-16: Epigraph verification record (ACC-04)

| Field | Value |
|-------|-------|
| Work | John Calvin, *Institutes of the Christian Religion*, Book III, Chapter 24 ("Election confirmed by the calling of God. The reprobate bring upon themselves the righteous destruction to which they are doomed"), section 5 |
| Edition | Henry Beveridge translation (Calvin Translation Society, 1845) as published by CCEL; file header: "Creator(s): Calvin, John (1509-1564), Beveridge, Henry (Translator)" and "Rights: Public Domain" |
| Plain-text URL | https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt (HTTP 200, 4,618,688 bytes, SHA-256 prefix b527a27e234bc4a8) |
| Reader URL | https://www.ccel.org/ccel/calvin/institutes.v.xxv.html (HTTP 200; page title block "CHAPTER 24. - ELECTION CONFIRMED BY THE CALLING"; contains the sentence). CCEL's page suffix runs one ahead of the chapter number (`xxv` = chapter 24). |
| Date checked | 2026-10-04 |
| Location in text file | `CHAPTER 24.` at line 39702 under `BOOK THIRD.` (line 22065); section "5. First, if we seek for the paternal mercy and favor of God..." begins at line 39992; the sentence is at lines 40007-40008 |
| Exact matching sentence | "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election." (the file wraps lines, so "without" ends line 40007 and "deception," begins line 40008; after collapsing whitespace the sentence occurs exactly 1 time) |
| Result | **Identical to D-15's quotation.** No wording differs. [VERIFIED: curl + normalized substring count = 1, 2026-10-04] |
| Negative check on the old line | 0 occurrences of "display of his attributes", "attributes of mercy", "without any merit of their own, to eternal", "a part of the human race", "preordained, for his own glory" in the same text [VERIFIED]. Beveridge III.21.5 actually begins "By predestination we mean the eternal decree of God..." (1 occurrence). |
| Context note | The sentence sits in a passage about where to look for assurance: "if we are elected in him, we cannot find the certainty of our election in ourselves; and not even in God the Father, if we look at him apart from the Son." This is an anti-fatalist, pastoral choice for a setup-screen epigraph. |

Re-run command (no new tooling): `curl -sL https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt | tr -s ' \n' ' ' | grep -c "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election."` prints 1 (grep -c counts matching lines of the single collapsed line, so any positive number is a pass).

Suggested attribution line (no em-dash): `Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)`. Keep the quotation in the same italic style with straight quotation marks.

### D-17: TULIP anchors, each read in Schaff, *Creeds of Christendom*, vol. 3 (1877)

Source: https://ccel.org/ccel/s/schaff/creeds3/cache/creeds3.txt (HTTP 200, 4,468,698 bytes, SHA-256 prefix 6e37b9247063f880, fetched 2026-10-04). Edition facts [VERIFIED: file lines 24602-24616 and 23886-23898]: the Westminster Confession text is "taken from the second edition ... Printed at London; and reprinted at Edinburgh by Evan Tyler ... 1647. The spelling and punctuation are conformed to modern usage"; American revisions (chiefly Ch. 23 and 31) are italicized and do not touch the chapters below. The Canons of Dort are "the English text of the Canons of Dort from the Constitution of the Reformed (formerly Reformed Dutch) Church in America"; it "contains only the positive articles on the Five Points, and omits the Preface and Conclusion, the rejection of the opposite errors". That is fine for the articles used here (all positive). Quotes below drop Schaff's bracketed footnote numbers.

| TULIP | Anchor | File line | Exact wording (Schaff) |
|-------|--------|-----------|------------------------|
| T | Dort III/IV.3 | 24187 | "Therefore all men are conceived in sin, and are by nature children of wrath, incapable of any saving good, prone to evil, dead in sin, and in bondage thereto; and, without the regenerating grace of the Holy Spirit, they are neither able nor willing' to return to God, to reform the depravity of their nature, nor to dispose themselves to reformation." (the stray apostrophe after "willing" is in the source) |
| T (support) | WCF 9.1 | 25379 | "God hath endued the will of man with that natural liberty, that is neither forced nor by any absolute necessity of nature determined to good or evil." |
| U | WCF 3.5 | 24932 | "Those of mankind that are predestinated unto life, God, before the foundation of the world was laid, according to his eternal and immutable purpose, and the secret counsel and good pleasure of his will, hath chosen in Christ, unto everlasting glory, out of his mere free grace and love, without any foresight of faith or good works, or perseverance in either of them, or any other thing in the creature, as conditions, or causes moving him thereunto; and all to the praise of his glorious grace." |
| L | Dort II.3 | 24108 | "The death of the Son of God is the only and most perfect sacrifice and satisfaction for sin; is of infinite worth and value, abundantly sufficient to expiate the sins of the whole world." |
| L | Dort II.8 | 24137 | "For this was the sovereign counsel and most gracious will and purpose of God the Father, that the quickening and saving efficacy of the most precious death of his Son should extend to all the elect, for bestowing upon them alone the gift of justifying faith, thereby to bring them infallibly to salvation ..." |
| I | WCF 10.1 | 25419 | "... renewing their wills, and by his almighty power determining them to that which is good, and effectually drawing them to Jesus Christ; yet so as they come most freely, being made willing by his grace." |
| I (support) | Dort III/IV.16 | 24325 | "... this grace of regeneration does not treat men as senseless stocks and blocks, nor take away their will and its properties, neither does violence thereto; but spiritually quickens, heals, corrects, and at the same time sweetly and powerfully bends it ..." |
| P | WCF 17.1 | 25813 | "They whom God hath accepted in his Beloved, effectually called and sanctified by his Spirit, can neither totally nor finally fall away from the state of grace; but shall certainly persevere therein to the end, and be eternally saved." |
| P | WCF 17.3 | 25836 | "Nevertheless they may, through the temptations of Satan and of the world, the prevalency of corruption remaining in them, and the neglect of the means of their preservation, fall into grievous sins; and for a time continue therein ..." |

Anchors for the fatalism rewrites (also read in Schaff): WCF 3.1 (line 24902-24906): "God from all eternity did, by the most wise and holy counsel of his own will, freely and unchangeably ordain whatsoever comes to pass; yet so as thereby neither is God the author of sin, nor is violence offered to the will of the creatures, nor is the liberty or contingency of second causes taken away, but rather established." WCF 3.6 (line 24948): "As God hath appointed the elect unto glory, so hath he, by the eternal and most free purpose of his will, foreordained all the means thereunto." WCF 5.2 (line 25044): "...all things come to pass immutably and infallibly, yet by the same providence he ordereth them to fall out, according to the nature of second causes, either necessarily, freely, or contingently." WCF 5.3 (line 25052): "God, in his ordinary providence, maketh use of means, yet is free to work without, above, and against them, at his pleasure." Dort III/IV.12 (line 24275): "...the will thus renewed is not only actuated and influenced by God, but, in consequence of this influence, becomes itself active. Wherefore, also, man is himself rightly said to believe and repent, by virtue of that grace received."

Chapter-and-article numbering matches the standard citations (WCF 3.5, 3.6, 9.1, 10.1, 17.1, 17.3; Dort II.3, II.8, III/IV.3, III/IV.12, III/IV.16). One caution: the OPC American-edition wording used in earlier research notes differs in punctuation (see Pitfall 10).

## Draft Copy for the D-13 Checkpoint (starting points, not decisions)

All drafts follow the project word-choice rule (no em-dashes, straight quotes). Each shows its anchor. Every joke is aimed at the board, the deck, or Calvinist habits. Anchors are recorded as data (an `ANCHORS` export in `copy.js`, not rendered) so Phase 4's pipeline can verify them; showing "(Dort II.8)" on screen would make it a citation that Phase 4 must then record. Recommend keeping anchors off the screen in Phase 3.

| Slot (line) | Old | Draft | Anchor |
|-------------|-----|-------|--------|
| Names (309) | The Elect / The Pilgrim / The Saint / The Vessel | Christian / Faithful / Hopeful / Christiana | D-08, Bunyan; PITFALLS Pitfall 16 |
| Start message (337) | "The deck is shuffled. The outcome is fixed. {name}, submit to Providence." | "The deck is shuffled. {name}, submit to Providence, and then actually draw." | WCF 5.3 (means) |
| System log (338) | "⸭ The decree is sealed. ⸭" | "⸭ The pilgrims set out. ⸭" | plain |
| Turn message (396) | "{name}, the decree awaits." | "{name}, the road awaits." (stuck suffix unchanged) | plain |
| Rules fatalism (414) | "There are no decisions. The deck was shuffled before you sat down. You merely discover what was always ordained." | "The deck was shuffled before you sat down, but you are not a pawn. Dort says grace does not treat people as 'senseless stocks and blocks'. The pawns are the little wooden ones." (apostrophes become ASCII; if the quoted phrase stays, it is a verified Dort III/IV.16 fragment, so Phase 4's record must include it) | WCF 3.1, 9.1; Dort III/IV.16 |
| Rules, shortcuts (413) | "...Two shortcuts exist for those Providence favors." | "...Two shortcuts, the Narrow Way and the Path of Election, skip you ahead if you land on them. Nobody earns them; you just walk in." | WCF 3.5 (unearned) |
| Rules, overshoot (new, D-02) | none | "No space of your color ahead? Straight to Glorification." | D-02 |
| TULIP label (new, D-17) | none | "TULIP: a summary of the Canons of Dort" | Dort |
| T (418) | "You cannot choose your path." | "Sin reaches every part of us, so no pilgrim can rescue himself. Drawing your own card does not count as rescue." | Dort III/IV.3; WCF 9.1 |
| U (419) | "The deck chose you." | "Not a lottery and not earned. (The deck, on the other hand, is just shuffled.)" | WCF 3.5 |
| L (420) | "Not every pilgrim reaches Glory." | "Christ's death is enough for the whole world and effective for all who are given to him." | Dort II.3, II.8 |
| I (421) | "When drawn forward, you must go." | "God's call changes the heart, so you come gladly. Nobody is dragged." | WCF 10.1; Dort III/IV.16 |
| P (422) | "The elect cannot fall away." | "God keeps his people. They may stumble badly and for a while, and he still brings them home." | WCF 17.1, 17.3 |
| End screen (479) | "This was determined before the first card was drawn. The others were never going to arrive." | "A pilgrim's progress is not a race. (It is, however, a board game, and someone has to win.)" | speaks about the road (D-14) |
| Play Again (480) | "Play Again (as if you had a choice)" | "Play Again (God ordains the means; you are the means)" (research draft). Alternative: "Play Again (the means are still available)". | WCF 3.6 |
| Log title (485) | "Book of Life" | "The Pilgrim's Journal" | D-10 |
| Seed lines (new, D-05/D-06) | none | End screen: "Deck 4F2A9K" (muted, build-id style). Setup: "Replaying deck 4F2A9K" | D-05, D-06 |

Optional joke for P (needs a primary-source check before use): Bunyan's Christian sinks in the Slough of Despond and is pulled out by a helper. [ASSUMED from training knowledge; verify against Bunyan's text before it goes anywhere near the screen.]

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `Math.random` shuffle inside `buildDeck()` called from `begin()` and `next()` | Explicit-state PRNG threaded through reducer state, injectable `rand` for tests | This phase | Reproducible games, StrictMode-safe reducers |
| Rules inside one component's closures | Pure `game/` modules plus `useReducer` | This phase | Rules testable in Node, reusable by Phase 5's simulation script |
| Strings inline in JSX and templates | `content/copy.js` (rich text as segment arrays) | This phase | One file to rewrite; one place to scan |
| Mid-game reshuffle from `Math.random` at `src/App.jsx:394` | Reshuffle continues the seeded stream | This phase | A seed identifies the whole game, reshuffles included |

**Deprecated/outdated:** `react-test-renderer` is not recommended for React 19 projects and would be a new dependency; the mocked-hooks harness avoids both questions. [ASSUMED: deprecation status from training knowledge; irrelevant to the recommendation since no package is added.]

## Pinned Quirks to Log as Candidates for a Later Phase (D-01)

Observed in `src/App.jsx` and reproduced by the harness; none changed in Phase 3:
1. Overshoot win: no space of the color ahead goes to 133 (`:91`); 180 of 180 prototype games ended in a win and PITFALLS E6 reports about 76% of 4-player games end this way [CITED: PITFALLS.md E6].
2. Reshuffle at 2 or fewer cards discards the last two cards of each deck (`:394`, threshold `di >= deck.length - 2`, so a fresh deck after 76 draws).
3. A trapped pilgrim ignores character cards entirely (`:348`).
4. A freed pilgrim's move gets no `→ #N` log line (`:363`), only "freed!".
5. Landing in a trap writes no log line of its own (`:381-385`).
6. A landing on a plain space yields "{name} → space #N. " with a trailing space (`:388`).
7. Trap spaces are recolored to a color shared with the adjacent cycle space, starving them of landings (PITFALLS E6).
8. Play Again only returns to setup; the old players and log persist in state until the next Start (`:480`).
9. Shortcut is skipped for character cards (`:374`), though no character target is a shortcut space, so it cannot occur today.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | A 6-character base-30 code (30^6 = 729,000,000 seeds) is the right seed format; the user's "4F2A" example was 4 characters | Code Examples; Open Question 1 | Costly to change after codes are shared (D-05). Confirm before release; 4 chars would be 810,000 decks. |
| A2 | mulberry32 is an adequate algorithm despite the author's note that it "skips a third of all 32-bit values" | Standard Stack; Pattern 4 | Only matters for statistics-sensitive use; 78-card shuffles and the Phase 5 Monte Carlo are not. A swap later would break shared codes, so decide now. |
| A3 | Future features take separate RNG streams (salted derivation) | Pattern 4; Pitfall 4 | If skipped, Phase 5 silently changes decks for old codes |
| A4 | Anchors stay off the rendered screen in Phase 3 and live in an unrendered `ANCHORS` export | Draft Copy | If the user wants "(Dort II.8)" on screen, Phase 3 creates citations Phase 4 must record |
| A5 | Draft wording (all rows in Draft Copy) is funny and accurate enough to start the D-13 review | Draft Copy | Low; D-13 gives the user final say |
| A6 | "Path of Election" as a shortcut name is acceptable under ACC-06 (it names a space, not a player) | String Inventory; Open Question 2 | If the user disagrees, rename in this phase (touches D-11 boundary with Phase 4) |
| A7 | Bunyan detail (a helper pulls Christian out of the Slough) is accurate | Draft Copy | Do not ship without checking Bunyan's text |
| A8 | `react-test-renderer` is deprecated for React 19 | State of the Art | None; no package is recommended |
| A9 | Verifying the epigraph a second time mechanically waits for Phase 4's pipeline (D-16) | Verified Primary Sources | None |

## Open Questions

1. **Seed length: 6 characters or 4?**
   - Known: D-06's example is "Replaying deck 4F2A"; the format is Claude's discretion; D-05 says changing it later is costly.
   - Unclear: whether the user cares about the shorter look more than headroom.
   - Recommendation: 6 characters from the 30-symbol alphabet above (no 0, O, 1, I, L, U). Ask at plan approval; the `SEED_LEN` constant and test vectors are the only things that change.

2. **Does "Path of Election" stay as a shortcut name?**
   - Known: it names a space, not a player; "election" stays legal under D-18. The message `${p.name} finds "Path of Election"` can read as a pilgrim being "elect".
   - Unclear: whether the user reads that as ACC-06 territory.
   - Recommendation: keep the name in Phase 3 (Phase 4 owns special-space content), rewrite only the rules line "for those Providence favors", and raise it at the D-13 side-by-side review.

3. **Is a hook harness (no new dependency) acceptable as the characterization route?**
   - Known: jsdom was declined in Phase 2; the harness needs no DOM or package; prototyped successfully.
   - Unclear: nothing technical.
   - Recommendation: proceed. If the user later accepts `happy-dom`, only the harness changes.

4. **When is seed carry-through proved live?**
   - Known: the live Phase 2 build does not understand seeds, so the Phase 3 release proves the `{numP}` handoff only.
   - Recommendation: unit tests plus a local two-build preview rehearsal now; add a live seeded two-deploy check to the next release's verification.

5. **Fixture size and style.**
   - Recommendation: about 12 curated full traces plus digests for the rest; decide the exact count in planning.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | tests, build | yes | v24.15.0 (engines `>=22.12.0`) | - |
| npm | scripts | yes | 11.12.1 | - |
| Vitest | tests | yes | 5.0.2 installed | - |
| git | build id, history | yes | present | - |
| gh CLI | `gh run list` in the two-deploy check | yes | 2.92.0 | web UI |
| Network to ccel.org | D-16/D-17 re-checks | yes | HTTP 200 on all fetches 2026-10-04 | cached copy of the files under the research scratchpad |
| Web Crypto `getRandomValues` | fresh seed | yes | Node global; browsers | - |

**Missing dependencies with no fallback:** none.
**Missing dependencies with fallback:** none.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.2, node environment (no jsdom) |
| Config file | `vite.config.js` (`test.include: ['src/**/*.test.{js,jsx}']`) |
| Quick run command | `npx vitest run src/game src/content src/pwa src/App.characterization.test.jsx src/App.flow.test.jsx src/App.smoke.test.jsx` |
| Full suite command | `npm test` (baseline before this phase: 6 files, 79 tests, 27.6 s; the build-output test dominates) |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ENG-01 | Legacy `App` plays the recorded games (positions, stuck, cards, text) | characterization (hook harness, real `App`, scripted `Math.random`) | `npx vitest run src/App.characterization.test.jsx` | no, Wave 0 |
| ENG-01 | Fixture covers every rule path (coverage manifest) | unit | same file | no, Wave 0 |
| ENG-01 | New engine replays the same fixture from `fisherYates(canonicalDeck(), lcg(seed))` | unit | `npx vitest run src/game/engine.test.js` | no, Wave 0 |
| ENG-01 | `findNext` equals a labeled legacy oracle for all positions x 6 colors x skip 0/1; deck is 60 single + 12 double + 6 location; reshuffle at `di >= 76`; trapped + character stays trapped; win beats shortcut and trap; turn order wraps | unit | `npx vitest run src/game` | no, Wave 0 |
| ENG-01 | "nowhere" jump (own space) pinned with a scripted deck | unit | `npx vitest run src/game/engine.test.js` | no, Wave 0 |
| ENG-02 | Same seed, same cards and moves; different seeds differ; reshuffle deterministic; known-answer vectors for `nextFloat`, `encodeSeed`/`decodeSeed`, first 10 cards of 3 codes, card 78 | unit | `npx vitest run src/game/rng.test.js src/game/seedCode.test.js` | no, Wave 0 |
| ENG-02 | No `Math.random` in non-test `src/game` | unit (fs scan) | `npx vitest run src/game/noMathRandom.test.js` | no, Wave 0 |
| ENG-02 | `?seed=` read/strip helpers; invalid/overlong/duplicate values ignored | unit | `npx vitest run src/game/seedCode.test.js` | no, Wave 0 |
| ENG-02 | Handoff saves and validates `seed`; old `{numP}` entry still loads; `start()` unchanged call shapes | unit | `npx vitest run src/pwa` | extends existing files |
| ENG-02 | Setup shows "Replaying deck CODE" only for a valid seed; end screen shows the deck code; Play Again clears the replay seed and calls `replaceState` | flow (harness with stubbed `globalThis.location`/`history`) | `npx vitest run src/App.flow.test.jsx` | no, Wave 0 |
| ACC-04 | Epigraph text equals the verified sentence; attribution contains "III.24.5" and "Beveridge"; verification record fields present | unit | `npx vitest run src/content/copy.test.js` | no, Wave 0 |
| ACC-05 | No banned phrase in copy module, non-test source, or built bundle/index.html/manifest | unit + build | `npx vitest run src/content/copy.test.js src/build-output.test.js` | copy.test no; build-output extends existing |
| ACC-05 | Five TULIP lines present with T, U, L, I, P; label names the Canons of Dort; none equals an old gloss | unit | `npx vitest run src/content/copy.test.js` | no, Wave 0 |
| ACC-06 | Player names are exactly four, none matches the status regex; every message template called with a sample name has no status word | unit | `npx vitest run src/content/copy.test.js` | no, Wave 0 |
| D-12 | Install and update lines render identically after the move (mock `./pwa/store.js` in the harness) | flow | `npx vitest run src/App.flow.test.jsx` | no, Wave 0 |
| Release | Seeded URL loads under `vite preview` offline and online; two-deploy update check | manual | docs/PWA.md procedure | n/a |

### Sampling Rate
- **Per task commit:** the quick run command (target under 10 s; the build-output test is excluded).
- **Per wave merge:** `npm test`.
- **Phase gate:** full suite green; commit order shows the characterization commit before any `src/App.jsx` change; D-13 approval recorded; then `npm run build` + `npm run preview` seeded-URL check; push only on explicit go-ahead; two-deploy check per docs/PWA.md.

### Wave 0 Gaps
- [ ] `src/test-utils/hookHarness.js` and `src/App.characterization.test.jsx` plus `src/__fixtures__/legacy-trace.json`, committed with `src/App.jsx` byte-identical to HEAD (verify with `git diff --stat src/App.jsx`)
- [ ] `src/game/*.test.js` (rng, seedCode, deck, engine, reducer, noMathRandom)
- [ ] `src/content/copy.test.js` (guard layer 1, epigraph record, names, TULIP shape)
- [ ] `src/App.flow.test.jsx` (seed UI, Play Again, install lines)
- [ ] Extend `src/build-output.test.js` with the built-bundle phrase scan and extend `src/pwa/startHandoff.test.js` / `startWithUpdate.test.js`
- [ ] Framework install: none

## Security Domain

`security_enforcement` is enabled (absent/true in `.planning/config.json`, ASVS level 1).

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | no accounts |
| V3 Session Management | no | no sessions (sessionStorage holds a start handoff only) |
| V4 Access Control | no | static site |
| V5 Input Validation | yes | `?seed=` and the sessionStorage handoff are untrusted (shared `avocadopanic.github.io` origin): length cap before parsing, strict alphabet and length check in `decodeSeed`, `numP` in 2..4 (existing), invalid values ignored |
| V6 Cryptography | no (seed is not a secret) | `crypto.getRandomValues` only to avoid `Math.random`; no security claim |
| V14 Configuration | yes | No secrets, no new packages, no CSP change; do not touch `sw.js` naming or the manifest |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Malicious `?seed=<script>...` rendered into the page | Tampering / XSS | Alphabet whitelist before use; render only the canonical uppercase code as a React text node; never `dangerouslySetInnerHTML` |
| Oversized or repeated `seed` params or a huge JSON blob in shared sessionStorage | DoS | Cap length before `URLSearchParams`; first value only; existing try/catch around `JSON.parse`; entry removed on read |
| Another project on the same origin writes `ppp:start-after-update` | Tampering | Validate `at`, `numP`, `seed` on read (existing pattern extended) |
| `history.replaceState` with an attacker-influenced URL | Spoofing | Build from the current location's `pathname + search + hash` only; same-origin by construction |
| Banned-phrase guard bypass by splitting a phrase across an interpolation | Repudiation of the accuracy rule | Scan the copy module (whole strings) as the primary layer; keep templates whole |

## Sources

### Primary (HIGH confidence)
- CCEL, Calvin, *Institutes* (Beveridge), plain text https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt and reader page https://www.ccel.org/ccel/calvin/institutes.v.xxv.html, fetched and grepped 2026-10-04 (D-16 record above)
- CCEL, Schaff, *Creeds of Christendom* vol. 3 plain text https://ccel.org/ccel/s/schaff/creeds3/cache/creeds3.txt, fetched and read at the quoted lines 2026-10-04 (D-17 anchors)
- `src/App.jsx`, `src/pwa/startHandoff.js`, `src/pwa/startWithUpdate.js`, `src/main.jsx`, `vite.config.js`, `index.html`, `package.json`, existing tests: read in full this session
- `dist/sw.js` grep for `NavigationRoute` / `createHandlerBoundToURL("index.html")`
- Prototype runs in the research scratchpad against a copy of `src/` (hook harness, 180-game coverage run, rng/seed-code/URL helpers) under Vitest 5.0.2 and Node 24.15
- `npm view react version`, `npm view vitest version` (2026-10-04)

### Secondary (MEDIUM confidence)
- bryc, PRNG collection, mulberry32 code and notes: https://github.com/bryc/code/blob/master/jshash/PRNGs.md (fetched this session; code reproduced and cross-checked by running it)
- `.planning/research/ARCHITECTURE.md` (Patterns 2, 5, 6; Anti-Pattern 3), `PITFALLS.md` (Pitfalls 10, 11, 16, 24; E5, E6), `FEATURES.md` (draft rewrites), `STACK.md` (primary sources table): project research from 2026-09-29; claims re-verified where marked above

### Tertiary (LOW confidence)
- Bunyan detail for the optional P joke and the `react-test-renderer` deprecation note: training knowledge only (A7, A8)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH, no new dependencies; registry versions checked.
- Architecture and characterization approach: HIGH, prototyped end to end on the real component.
- Seed format and PRNG choice: MEDIUM, design decisions with verified mechanics (A1 to A3).
- Doctrine anchors and epigraph: HIGH, read in primary public-domain texts this session.
- Draft copy: MEDIUM, starting points under the D-13 checkpoint.
- Pitfalls: HIGH for those reproduced (render escaping, SW fallback, test call shapes), MEDIUM for forward-looking ones (stream coupling).

**Research date:** 2026-10-04
**Valid until:** 2026-11-03 (stable domain; recheck only if `src/App.jsx` changes before planning)
