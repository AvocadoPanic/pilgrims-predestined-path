# Phase 3: Honest Copy on a Tested Engine - Pattern Map

**Mapped:** 2026-10-04
**Files analyzed:** 20 new/modified
**Analogs found:** 18 / 20 (all analogs are git-tracked: verified with `git ls-files src`)

Post-research user decisions applied: seed code is 6 chars, base-30 alphabet `23456789ABCDEFGHJKMNPQRSTVWXYZ`; "Path of Election" stays and is reviewed at D-13; confession anchors stay off-screen in an unrendered `ANCHORS` export of `copy.js`.

Scope note: the codebase has only `src/App.jsx` (monolith, 494 lines) and `src/pwa/*` (pure modules with injected deps and colocated tests). `src/pwa/*` is the shape every new `src/game/*` and `src/content/*` module should copy. `src/App.jsx` is the source of all code that gets moved (verbatim).

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `src/test-utils/hookHarness.js` | test util | request-response (drives App) | none in repo; RESEARCH Pattern 1 | no analog (research prototype) |
| `src/App.characterization.test.jsx` | test | request-response | `src/App.smoke.test.jsx` | role-match |
| `src/__fixtures__/legacy-trace.json` | fixture | batch | none | no analog |
| `src/game/rng.js` | utility | transform | `src/pwa/startHandoff.js` (pure fn, injected deps) + `src/App.jsx:81-88` (Fisher-Yates) | role-match |
| `src/game/rng.test.js` | test | transform | `src/pwa/startHandoff.test.js` | exact (style) |
| `src/game/seedCode.js` | utility | transform | `src/pwa/startHandoff.js:32-46` (validate untrusted input) | role-match |
| `src/game/seedCode.test.js` | test | transform | `src/pwa/startHandoff.test.js` (`it.each` rejects) | exact (style) |
| `src/game/board.js` | model/config | transform | `src/App.jsx:7-43` | exact (move) |
| `src/game/deck.js` | utility | transform | `src/App.jsx:81-89` | exact (move) |
| `src/game/engine.js` | service | event-driven (events out) | `src/App.jsx:91,334-397` | exact (extract) |
| `src/game/reducer.js` | store | event-driven | `src/App.jsx:311-397` (state) + `src/pwa/startWithUpdate.js` (factory shape) | role-match |
| `src/game/engine.test.js` | test | request-response | `src/pwa/startWithUpdate.test.js` | role-match |
| `src/content/copy.js` | config (static content) | transform | `src/App.jsx:11-30,90,337-396,404-485` (strings) | exact (move) |
| `src/content/copy.test.js` | test (guard layer 1) | transform | `src/build-output.test.js` (assertion loops) | role-match |
| `src/pwa/startHandoff.js` (modify) | utility | CRUD (storage) | itself | exact |
| `src/pwa/startHandoff.test.js` (modify) | test | CRUD | itself | exact |
| `src/pwa/startWithUpdate.js` (modify) | service | request-response | itself | exact |
| `src/pwa/startWithUpdate.test.js` (modify) | test | request-response | itself | exact |
| `src/App.jsx` (modify) | component | request-response | itself | exact |
| `src/build-output.test.js` (modify, guard layer 3) | test | file-I/O | itself | exact |
| `src/App.smoke.test.jsx` / `src/App.flow.test.jsx` | test | request-response | `src/App.smoke.test.jsx` | exact |

## Pattern Assignments

### `src/App.characterization.test.jsx` (test, request-response) - written FIRST, before any App.jsx edit

**Analog:** `src/App.smoke.test.jsx` (imports and style), plus RESEARCH Pattern 1 for the harness.

**Imports/style** (`src/App.smoke.test.jsx:1-3`):
```jsx
import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
```
Node environment only, no jsdom (user declined). Use `renderToString` for setup-screen strings; use the mocked-hooks harness (RESEARCH Pattern 1, lines 199-221) for driving draws. Note: `App.jsx:340` effect `consumeStartHandoff()` does not run under the harness (effects are no-ops); test it through the handler directly.

Handlers to drive, with the props the harness must find in the returned tree: `onClick` on pilgrim-count buttons (`App.jsx:428`) and Start (`:431`), `onDraw` on `CardView` (`:470`), `onClick` on "Next Pilgrim →" (`:471`), Play Again (`:480`).

Quirks to pin (list lives in the test file, not fixed): overshoot win `findNext` returns 133 (`App.jsx:91`); reshuffle at `di>=deck.length-2` discards last 2 cards (`:394`); trapped + character card stays trapped (`:348`); trap landing writes no log line (`:381-385`); freed move writes no `-> #N` line (`:363`, guarded by `!sc`); trailing space when `desc` empty (`:388`); `BACKWARD` uppercase (`:359`); "nowhere" branch (`:359`) unreachable by random play, pin via scripted deck after extraction.

Keep legacy Math.random stub as an LCG (RESEARCH line 218) so the same stream can feed the new engine's `fisherYates(canonicalDeck(), lcg(seed))`.

---

### `src/game/rng.js` (utility, transform)

**Analog:** `src/App.jsx:81-88` for the loop (keep byte-for-byte except the injected random source); `src/pwa/startHandoff.js` for module style (named exports, pure functions, injected defaults).

**Legacy loop to preserve** (`src/App.jsx:86`):
```js
for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]];}
```
New `fisherYates(arr, rand)` replaces `Math.random()` with `rand()`. mulberry32 with explicit uint32 state and `nextFloat(state) -> [float, state']`: copy RESEARCH "rng.js and seed code" (lines 342-368) exactly; freeze with known-answer vectors (`nextFloat(59137427)` = `[0.7843095315620303, 1890703240]`). No `Math.random` anywhere under `src/game` (add a source-scan test).

**Conventions** (`.claude/CLAUDE.md`): UPPER_SNAKE_CASE constants (`ALPHABET`, `SEED_LEN`, `SEED_COUNT`), short camelCase function names, 2-space indent. Note `src/pwa/*` uses semicolons and single quotes with ESM named exports; `App.jsx` is compact no-space style. Follow the `src/pwa/*` style in new modules.

---

### `src/game/seedCode.js` (utility, transform; untrusted input)

**Analog:** `src/pwa/startHandoff.js:32-46` (validate every field read from shared-origin storage; try/catch returns null).

**Validation pattern to copy:**
```js
// The origin is shared with other projects, so storage is untrusted: validate everything.
export function consumeStartHandoff(storage = defaultStorage(), now = Date.now) {
  try {
    ...
    const n = v.settings?.numP;
    if (n !== 2 && n !== 3 && n !== 4) return null;
    return { numP: n };
  } catch {
    return null;
  }
}
```
`decodeSeed`, `readSeedParam`, `withoutSeedParam`, `freshSeed`: use RESEARCH lines 362-385 (6 chars, strict alphabet, 200-char cap on search before parsing, first value wins). `freshSeed` uses `crypto.getRandomValues` with rejection sampling below `floor(2^32/SEED_COUNT)*SEED_COUNT`; default-injected like `storage = defaultStorage()` so tests can pass a fake.

Default-arg-injection pattern (`startHandoff.js:4-11`):
```js
const defaultStorage = () => {
  try { return globalThis.sessionStorage; } catch { return null; }
};
```

---

### `src/game/board.js` (model/config, transform)

**Analog:** `src/App.jsx:7-43`, move as is, with text stripped from index tables (`game/` must not import `content/`).

```js
const COLORS = ["red","green","blue","yellow","orange","purple"];
const SHORTCUT_IDX = {48:{to:60,name:"The Narrow Way"},85:{to:97,name:"Path of Election"}};
function buildSpaces(){ return Array.from({length:134},(_,i)=>{ const s={i,color:COLORS[i%6],type:"normal",special:null}; ... }); }
const SPACES=buildSpaces();
```
Keep: `NAMED_IDX` integer keys iterate ascending (8, 24, 42, 74, 90, 108), which fixes location-card order in the deck (seed stability, D-05). Keep `\n` in dot and landmark names. Keep `CHX`, `CDK`, `WAYPOINTS`, `interpPath`, `getAngle`, `PC` in App or board.js (geometry and colors are not copy; `CHX`/`CDK` stay with the view).

---

### `src/game/deck.js` (utility, transform)

**Analog:** `src/App.jsx:81-89`.
```js
function buildDeck(){
  const c=[];
  for(let r=0;r<10;r++)COLORS.forEach(cl=>c.push({type:"single",color:cl}));
  for(let r=0;r<2;r++)COLORS.forEach(cl=>c.push({type:"double",color:cl}));
  Object.entries(NAMED_IDX).forEach(([idx,n])=>c.push({type:"location",target:+idx,name:n.name,icon:n.icon}));
  ...shuffle
```
Split into `canonicalDeck()` (78 cards, no shuffle) and `buildDeck(rand)`. Name/icon on location cards: build from index tables, not text Phase 4 will edit. `cardLabel` (`:89`) is output text: it goes with copy. Freeze with fixtures: first 10 cards for 3 codes plus card at index 78.

---

### `src/game/engine.js` (service, event-driven)

**Analog:** `src/App.jsx:91` (`findNext`) and the rule logic inside `begin` (`:334-339`), `draw` (`:343-390`), `next` (`:392-397`).

Core rule order to preserve exactly (`:343-390`): guard `if(ts!=="draw"||di>=deck.length)return;` then trapped branch (`:347-355`: `c.type==="location"||c.color!==sc` stays trapped; else free), then location vs color move (`:357-364`), clamp `Math.max(0,Math.min(133,np))` (`:365`), win at `np>=133` (`:367-372`), shortcut only when `c.type!=="location"` (`:374-380`), dot trap (`:381-385`), plain landing (`:386-389`).

Reshuffle (`:394`): `if(di>=deck.length-2){...buildDeck()...}` becomes a draw from the seeded stream (D-03), exactly 77 RNG draws per shuffle.

Output shape: structured events, no strings (event table in RESEARCH Pattern 5, lines 241-253). Engine takes and returns state with `rng` inside; never calls `Math.random`, never generates the seed (seed arrives in the action).

---

### `src/game/reducer.js` (store, event-driven)

**Analog:** state fields in `src/App.jsx:313-324` and factory/injection shape of `src/pwa/startWithUpdate.js` (pure logic, dependencies passed in).

State to hold (from `:313-324`): `phase, players, deck, di, cur, card, ts, stuck, winner, log/events`, plus `rng`, `seedCode`. Actions: `START {numP, seed}`, `DRAW`, `NEXT`, `RESET`. Keep `updates.setSafeToReload(phase==="setup")` (`:329`) working unchanged by still deriving `phase` from reducer state. Reducers must be pure (StrictMode double-invokes); generate seeds in the event handler, not the reducer.

---

### `src/content/copy.js` (static content, transform)

**Analog:** strings in `src/App.jsx`; module style from `src/pwa/*` (named exports, no side effects). No import from `game/`.

Sources of strings to move verbatim first (full inventory: RESEARCH "String Inventory", lines 410-451): `NAMED_IDX`/`DOT_IDX` desc (`:12-22`), `FLAVORS` (`:90`), `cardLabel` (`:89`), draw/need prompts (`:289-291`), `PN` (`:309`, replaced by Christian/Faithful/Hopeful/Christiana), message and log templates (`:349-396`), setup screen text (`:404-434`), play screen (`:444,471`), end screen (`:477-480`), log title (`:485`).

Template shape to keep (`App.jsx:350`, `:360`, `:396`):
```js
`${p.name}: ${cardLabel(c)} — stuck (need ${sc})`
`${p.name}: ${c.name} → ${dir} to #${np}`
`${PN[n]}, the decree awaits.${stuck[n]?` (stuck — need ${stuck[n]})`:""}`   // third one is REWRITTEN (D-09)
```
Rich text (`<em>`, `<strong>` at `:412-413`) becomes segment arrays so `copy.js` stays plain JS (no JSX). Legacy strings that stay move byte-for-byte (em-dashes, arrows, glyphs `⸭ ✦ ↗`, two leading spaces at `:378`, trailing space at `:388`); only new copy follows the no-em-dash rule. Add an unrendered `export const ANCHORS = {...}` mapping each rewritten line to its doctrinal anchor (WCF 3.6, Dort II.8, etc.); never rendered, used at D-13 sign-off and by Phase 4. Do not quote any banned phrase in a comment (source scan would fail).

Epigraph (D-15) replaces `:407-408`; attribution: `Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)`; quote: "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election."

D-12 install/update lines (`:432-434`) move but stay plain. Add the rules line for overshoot (D-02) and the seed notes ("Replaying deck CODE", end-screen "Deck CODE").

---

### `src/content/copy.test.js` (test, guard layer 1)

**Analog:** assertion-loop style of `src/build-output.test.js` (`for (const f of walk(out)...) expect(..., f).toBe(...)`, label as second arg to `expect`).

Skeleton from RESEARCH lines 396-407 (BANNED list, `norm`, STATUS regex `\b(elect|elected|reprobate|...)\b` which does not match "election"). Flatten module exports (strings, arrays, objects; call template functions with dummy string args). Exclude `ANCHORS` from the player-addressed STATUS scan but keep it in the BANNED scan. Layer 2: `fs` scan of non-test files under `src/`. Layer 3 below.

---

### `src/pwa/startHandoff.js` (modify: add optional seed)

**Analog:** itself. Change only `consumeStartHandoff`'s return (`:40-42`) additively.
```js
const n = v.settings?.numP;
if (n !== 2 && n !== 3 && n !== 4) return null;
return { numP: n };            // keep when no valid seed
```
Add: validate `v.settings?.seed` with `decodeSeed` (6-char base-30), normalize `trim().toUpperCase()`, return `{numP:n, seed}` only when valid, else exactly `{numP:n}` (existing `toEqual({ numP: 3 })` assertions at `startHandoff.test.js:36,64,138` must keep passing). `saveStartHandoff` needs no change (it stores `settings` as given). Invalid seed never rejects the entry; it is dropped.

### `src/pwa/startHandoff.test.js` (modify)
Add tests in the existing style (`memoryStorage()`, `saveStartHandoff(..., s, () => 1000)`, `it.each` for rejects at `:81`): seed round-trips; lowercase normalized; 4-char, `0`-containing, non-string, oversized seed are dropped but `{numP}` still returned; old `{numP}`-only entry still loads.

### `src/pwa/startWithUpdate.js` (modify: optional `getSeed`)

**Analog:** itself (`:35-47`).
```js
start(args) {
  if (applying) return;
  if (!args.waiting) { args.begin(args.getNumP()); return; }
  ...
  save({ numP: getNumP() });
```
Add optional `args.getSeed`; save `{ numP, seed }` only when `getSeed?.()` is truthy, otherwise `{ numP }` exactly. Keep `begin(getNumP())` single-arg (existing tests assert `toHaveBeenCalledWith(3)` and `save` with `{ numP: 3 }` at `startWithUpdate.test.js:37,49`). App's `begin` reads the replay seed from state. Fallback path (`:18-32`) stays as is.

### `src/pwa/startWithUpdate.test.js` (modify)
Add cases only (do not edit existing assertions): with `getSeed` returning a code, `save` is called with `{ numP: 3, seed }`; with it returning null or absent, `{ numP: 3 }`.

---

### `src/App.jsx` (modify: wiring only)

**Analog:** itself.

Seed read once in a state initializer, never an effect (StrictMode, RESEARCH Pitfall 5): `useState(() => readSeedParam(globalThis.location?.search))`. Existing start wiring to extend (`:331,340-341`):
```js
const[startFlow]=useState(()=>createStartWithUpdate({updates,save:saveStartHandoff,clear:clearStartHandoff,onApplyingChange:setApplying}));
useEffect(()=>{const h=consumeStartHandoff();if(h){setNumP(h.numP);begin(h.numP);}},[]);
const onStart=()=>startFlow.start({waiting:updateWaiting,getNumP:()=>numP,begin});
```
Handoff seed (if present) overrides the URL seed; add `getSeed:()=>replaySeed` to `onStart`. Seed generation `replaySeed ?? freshSeed()` happens in `begin`, then dispatch START.

Seed display styled like build id (`:435`): `<p style={{color:"#6a5a4a",fontSize:"10px",margin:"18px 0 0"}}>{__BUILD_ID__}</p>`; reuse that exact style for the setup "Replaying deck CODE" line and the end-screen "Deck CODE" line (no new buttons, D-05). Play Again (`:480`) sets `replaySeed` null and calls `history.replaceState(history.state, '', withoutSeedParam(location.href))`; Start must NOT strip the URL (update reload needs it).

Preserve: `updates.setSafeToReload(phase==="setup")` at `:329`; `scrollTop` log effect at `:326`; inline styles; `SVGBoard`/`CardView` props unchanged apart from text taken from `copy.js`. Replace each string literal with a `copy.js` reference only after the characterization test is green.

### `src/build-output.test.js` (modify: guard layer 3)

**Analog:** itself. Reuse `walk(out)` (`:22-24`) and the loop at `:59-65`:
```js
for (const f of walk(out).filter((p) => /\.(html|css|js)$/.test(p))) {
  const t = readFileSync(f, 'utf8');
  expect(t.includes('fonts.googleapis.com'), f).toBe(false);
```
Add a test that applies the shared BANNED list to every built `.js`/`.html` (normalize quotes/whitespace first). Import the list from a shared module (e.g. exported by `copy.test.js` helper or a `src/content/banned.js` test-support file excluded from the source scan) to avoid duplicating phrases. The build runs once in `beforeAll` (`:11-18`); do not add a second build.

### `src/App.smoke.test.jsx` and `src/App.flow.test.jsx` (tests)

**Analog:** `src/App.smoke.test.jsx:5-16`: `renderToString(<App />)` then `toContain`/`not.toContain`. Add: epigraph attribution present, old epigraph absent, names absent from setup, rules overshoot line present. Remember SSR escapes `'` as `&#x27;` and inserts `<!-- -->` between adjacent text nodes (RESEARCH Pitfall 8): prefer asserting on `copy.js` strings and normalize HTML before any phrase check. Existing smoke assertions (`'>dev<'`, no install lines) must keep passing.

## Shared Patterns

### Untrusted input validation (shared origin)
**Source:** `src/pwa/startHandoff.js:31-46`
**Apply to:** `seedCode.js` (`readSeedParam`), handoff seed read, `?seed=` parsing. Validate type, length, alphabet; on any failure return null and ignore (never throw, never block a normal game).

### Dependency injection with safe defaults
**Source:** `src/pwa/startHandoff.js:4-13`, `src/pwa/startWithUpdate.js:4-12`
**Apply to:** `freshSeed` (crypto source), URL helpers (`href`/`search` passed in), any storage use. Defaults are lazy and wrapped in try/catch; tests pass fakes.

### Test fixture style
**Source:** `src/pwa/startHandoff.test.js:6-30` (`memoryStorage`, `throwingStorage`), `:81` (`it.each`), `:108-151` (stub globals with `Object.defineProperty` and restore in `afterEach`)
**Apply to:** all new `*.test.js` under `src/game` and `src/content`, handoff and start-flow additions.

### No Math.random in game code; no randomness in reducers
**Source:** legacy single use `src/App.jsx:86`
**Apply to:** `src/game/**` (add a source-scan test); seeds from `crypto.getRandomValues` in event handlers only.

### Strings only in copy.js; index tables carry no text
**Source:** RESEARCH Architecture (import rule: `game/` and `content/` never import each other; the view merges by space index)
**Apply to:** `board.js`, `deck.js`, `engine.js` (events not strings), `App.jsx` (renders via `copy.js`).

### Storage keys and conventions
**Source:** `ppp:` prefix (`startHandoff.js:1`); `.claude/CLAUDE.md` (UPPER_SNAKE_CASE module constants, short camelCase names, inline styles, no linter). Vitest include is `src/**/*.test.{js,jsx}` (`vite.config.js`), so every new test must live under `src/`.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `src/test-utils/hookHarness.js` | test util | request-response | No hook-mocking harness exists; use RESEARCH Pattern 1 (prototyped; no new dependency) |
| `src/__fixtures__/legacy-trace.json` | fixture | batch | No fixtures directory or recorded traces exist; format defined in RESEARCH Pattern 2 (names normalized, `INTENTIONAL_COPY_CHANGES` list) |
| `src/game/reducer.js` (partial) | store | event-driven | No `useReducer`/reducer exists; state names come from `App.jsx:313-324`, action design from RESEARCH diagram |

## Metadata

**Analog search scope:** `src/**` (all 14 tracked files read or inspected), plus `.claude/CLAUDE.md` conventions
**Files scanned:** 14 (App.jsx, App.smoke.test.jsx, build-output.test.js, pwa/startHandoff.js and test, pwa/startWithUpdate.js and test excerpt; others by listing)
**Pattern extraction date:** 2026-10-04
