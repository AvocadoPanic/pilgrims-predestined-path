# Phase 4: Hard Questions on the Special Spaces - Pattern Map

**Mapped:** 2026-10-18
**Files analyzed:** 22 (12 new, 10 modified)
**Analogs found:** 17 / 22 (all analog paths verified git-tracked; no gitignored mirrors involved)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/game/engine.js` (MOD: `asked`, `question`, `CONTINUE`) | service (pure reducer) | event-driven | itself, `draw()` branches at lines 75-89 and `reducer` at 106-119 | exact (self) |
| `src/content/questions.js` (NEW) | model (static data) | transform | `src/content/copy.js` (`SPACE_TEXT`, `ANCHORS`) | role-match |
| `src/content/copy.js` (MOD: `QUESTION_UI` strings, drop `EPIGRAPH_SOURCE`) | config (strings) | transform | itself, `PLAY`/`CARD` string objects | exact (self) |
| `src/QuestionCard.jsx` (NEW: pure `QuestionView` plus shell) | component | request-response | `CardView` in `src/App.jsx:251-272` | role-match |
| `src/App.jsx` (MOD: mount card, `id="draw-card"`) | component | event-driven | itself, lines 281-321 and 393-394 | exact (self) |
| `src/content/questions.test.js` (NEW: shape, 18-space coverage, voice, tone) | test | transform | `src/content/copy.test.js` | exact |
| `src/content/verify.test.js` (NEW: V1-V10 plus negative controls) | test | file-I/O | `src/content/sourceScan.test.js` | role-match |
| `src/test-utils/sources.js` (NEW: `fold`, `matchQuote`, `loadSource`) | utility | file-I/O | `src/test-utils/bannedPhrases.js` (`normalize`) and `sourceScan.test.js` `read()` | partial |
| `src/test-utils/readability.js` (+ `.test.js`) (NEW) | utility | transform | `src/test-utils/bannedPhrases.js` | partial |
| `src/QuestionCard.test.jsx` (NEW: `renderToString` of 4 states) | test | request-response | `src/App.smoke.test.jsx` (not read; confirm in plan) and `src/App.flow.test.jsx` | role-match |
| `src/game/engine.test.js` (MOD: 4 rewritten tests, `playOut` and purity loop) | test | event-driven | itself | exact (self) |
| `src/game/engine.replay.test.js` (MOD: settle step, line 44) | test | batch | itself | exact (self) |
| `src/App.characterization.test.jsx` (MOD: settle step, lines 136-153) | test | batch | itself | exact (self) |
| `src/App.flow.test.jsx` (MOD: `playToEnd`, lines 77-94) | test | request-response | itself | exact (self) |
| `src/content/copy.test.js` (MOD: epigraph tests, `ANCHORS` resolution) | test | transform | itself | exact (self) |
| `sources/registry.json`, `sources/extracts/*.json`, `sources/README.md` (NEW) | config / data | file-I/O | none | no analog |
| `scripts/fetch-sources.mjs` (NEW, network, manual) | utility | batch / file-I/O | `scripts/pwa-assets.config.mjs` (only script; config, not a fetcher) | weak |
| `scripts/signoff.mjs` (NEW) | utility | transform | Phase 3 sheet `.planning/phases/03-honest-copy-on-a-tested-engine/03-COPY-SIGNOFF.md` (output pattern; generator was a one-off Node print) | output-match |
| `.planning/phases/04-.../04-SIGNOFF-*.md` (generated) | doc | transform | `03-COPY-SIGNOFF.md` | exact |
| `docs/SOURCES.md` (NEW) | doc | n/a | `docs/PWA.md` | role-match |

## Pattern Assignments

### `src/game/engine.js` (service, event-driven) - self-analog

**Imports/header stay as is** (lines 1-5): engine imports only `./rng.js` and `./board.js`, never content. `copy.test.js:63-66` enforces this for every `src/game/*.js`.

**State shape to extend** (lines 18-20, and `start()` return at 26-39):
```js
export function initialState() {
  return { phase: 'setup', players: [], deck: [], di: 0, cur: 0, card: null, ts: 'draw', stuck: {}, winner: null, rng: 0, seed: null, events: [] };
}
```
Add `asked: {}, question: null` to both `initialState()` and `start()`. `RESET` (line 114-115) spreads old state and `START` rebuilds, so `asked` clears on Play Again the way `stuck` does.

**Guard-clause style to copy for `CONTINUE`** (lines 43, 93):
```js
if (state.phase !== 'play' || state.ts !== 'draw' || state.di >= state.deck.length) return state;
```
`continueQuestion(state)` should start `if (state.phase !== 'play' || state.ts !== 'question' || !state.question) return state;`. `next()` (line 92-93) gets an added `ts === 'question'` early return.

**Branch to change** (lines 79-89; the shortcut branch, the trap branch, and the generic landing). Existing code:
```js
const landed = SPACES[to];
if (landed.type === 'shortcut' && card.type !== 'location') {
  events.push({ type: 'shortcut', player: who, at: to, to: landed.to });
  return done({ players: placed(state.players, landed.to), ts: 'next' });
}
if (landed.type === 'dot') {
  events.push({ type: 'trap', player: who, at: to, color: landed.trap });
  return done({ players: placed(state.players, to), stuck: { ...stuck, [who]: landed.trap }, ts: 'next' });
}
events.push({ type: 'land', player: who, at: to });
return done({ players: placed(state.players, to), ts: 'next' });
```
New shape (RESEARCH Pattern 1): compute `special = landed.type !== 'normal'`, `again = special && state.asked[to] === true`, pass `asked: {...state.asked, [to]: true}` and `ts: 'question', question: { at: to, again, to: landed.to ?? null }` through `done({...})`. Shortcut branch pushes `{type:'land'}` and leaves the pilgrim on `to`; the `shortcut` event is pushed at `CONTINUE`. Use the existing `done(extra)` helper (line 73) so `events` and `di` handling stay uniform.

**Reducer wiring** (lines 106-119): add `case 'CONTINUE': return continueQuestion(state);` between `NEXT` and `RESET`. Keep immutability (spread, no mutation), because the purity test deep-freezes inputs.

**Error handling:** none; invalid actions return `state` unchanged. `stillTrapped` branch (lines 51-55) returns before landing logic, which is why QST-08 needs no code.

---

### `src/content/questions.js` (model, transform)

**Analog:** `src/content/copy.js`

**Header/constraint pattern** (lines 1-4): data-only module, imports nothing, game modules never import it. Copy the file-header comment style, and the keyed-by-space-index convention from `SPACE_TEXT` (lines 9-34):
```js
export const SPACE_TEXT = {
  named: { 8: { name: 'Brother Adam', icon: '🍎', desc: '...' }, ... },
  dot: { 35: { name: 'Slough of\nDespond', desc: '...' }, ... },
  shortcut: { 48: { name: 'The Narrow Way' }, 85: { name: 'Path of Election' } },
  landmark: { 17: { name: 'Forest of\nScripture', icon: '🌲' }, ... },
```
`QUESTIONS` is keyed by the same 18 integer indices (flat object, `Number` keys). The view looks up the space name and icon from `SPACE_TEXT` by index (names with `\n` render with a space, per UI-SPEC).

**Doctrinal-reference style** (`ANCHORS`, lines 164-182): record-per-id objects with a short `why` string. `CITES` records (`{ src, loc, quote? }` per RESEARCH Pattern 2) follow the same keyed-record shape. Citation labels are derived from `sources/registry.json` `label` plus `loc`, never typed.

**Constraints to honor (verified in repo):**
- `copy.test.js:363-379` (per research) forbids citation strings reachable from `copy.js` exports; card content therefore lives here, not in `copy.js`.
- `src/content/sourceScan.test.js` scans every non-test file under `src/` (including `questions.js` and `QuestionCard.jsx`) for `BANNED_PHRASES` (`src/test-utils/bannedPhrases.js:5-26`, e.g. `'book of life'`, `'iii.21.5'`, `'the outcome is fixed'`) and quoted retired player names. Card text must avoid those, and comments must not quote them (copy.js line 3-4 note).
- Global rules: no em-dashes, straight ASCII quotes only (note the `🍎` emoji icons are the existing exception for icons only).

---

### `src/content/copy.js` additions (config, transform) - self-analog

Add `export const QUESTION_UI = { continue: 'Continue', showAnswer: 'Show the answer', showAnswerAgain: 'Show answer again', goDeeper: 'Go deeper', showLess: 'Show less', frame: 'What Reformed Christians say', talkItOver: 'Talk it over', shortcutNote: 'Continue, and your pilgrim takes the shortcut.', tradition: {catholic: ..., lutheran: ..., arminian: ...} }`: strings only, no functions (`collect()` in `copy.test.js` throws on new function exports without sample args). Copy the plain-string-object style of `PLAY` / `CARD` (used at `App.jsx:256`, `:394` as `{CARD.draw}`, `{PLAY.next}`). Add the new owned strings (`'Show the answer'`, `'Continue'` etc.) to the `OWNED` list in `copy.test.js:13-39` so `App.jsx` and `QuestionCard.jsx` are proven free of them.

**Removal:** `EPIGRAPH_SOURCE` (lines 184-194) goes away in the plan that migrates the epigraph to a quote cite on `inst` III.24.5; the matching test (`copy.test.js:~320-329` per research) is replaced by a V10 check. `ANCHORS` (lines 164-182) stays; add a test that resolves each locator through the registry.

---

### `src/QuestionCard.jsx` (component, request-response)

**Analog:** `CardView` in `src/App.jsx:251-272`

**Style pattern to copy** (lines 253-254, 263-264): inline-style objects, EB Garamond declared on the root, gold-on-dark card with hatch overlay:
```jsx
fontFamily:"'EB Garamond',Georgia,serif",position:"relative",overflow:"hidden"
<div style={{position:"absolute",inset:0,opacity:0.04,background:"repeating-linear-gradient(45deg,transparent,transparent 8px,rgba(218,165,32,0.3) 8px,rgba(218,165,32,0.3) 9px)"}}/>
```
UI-SPEC overrides sizes (18/14/24/32 px) and colors (`#1a0e16` surface, `#f0e6d3`, `#9a8a7a`, `#daa520`; never `#c4a85a`). Define all colors/sizes once as module constants at the top (UPPER_SNAKE_CASE, per CLAUDE.md conventions).

**Shape to follow:** `CardView` is a plain function component taking destructured props (`{card,drawn,onDraw,stuckColor}`) and returning early per state. `QuestionView({ card, again, revealed, deeperOpen, onReveal, onToggleDeeper, onContinue })` does likewise and is pure; a second exported shell owns `useState` for `revealed` / `deeperOpen` and is keyed by turn count plus space index in `App.jsx`.

**Harness constraints (verified):** test drivers locate components by function type plus prop names (`App.flow.test.jsx:59`: `typeof e.type === 'function' && 'onDraw' in e.props && 'drawn' in e.props`; `App.characterization.test.jsx:138`). The card must be a function component exposing an `onContinue` prop so drivers can find it with `'onContinue' in e.props`. Content hooks: `data-question-space={index}`, `data-card-state`. No `ref` prop and no `#c4a85a` color in `App.jsx`-level markup (`src/test-utils/trace.js:70-73` keys on those).

**Copy rule:** all visible words come from `QUESTION_UI` / `QUESTIONS` / `SPACE_TEXT` imports, same as `App.jsx:7`:
```js
import { PLAYER_NAMES, SPACE_TEXT, FLAVORS, cardLabel, narrate, CARD, BOARD, SETUP, UPDATE, INSTALL, PLAY, END } from "./content/copy.js";
```
Imports use relative paths, no aliases. Test that `QuestionCard.jsx` contains no `<a`, `href`, `dangerouslySetInnerHTML`.

**Error handling:** guard-clause fallback per UI-SPEC: missing record renders space name plus Continue only (existing code style: early `return` guards, e.g. `if(!drawn)return(...)` at line 252).

---

### `src/App.jsx` modifications (component, event-driven) - self-analog

**Reducer wiring** (lines 283, 320-321):
```jsx
const[g,dispatch]=useReducer(reducer,undefined,initialState);
const draw=useCallback(()=>dispatch({type:"DRAW"}),[]);
const next=()=>dispatch({type:"NEXT"});
```
Add `const proceed=()=>{dispatch({type:"CONTINUE"});dispatch({type:"NEXT"});};` (user decision: Continue is one tap, CONTINUE then NEXT) and pass as `onContinue`.

**Mount point** (lines 393-394):
```jsx
<CardView card={card} drawn={!!card} onDraw={ts==="draw"?draw:undefined} stuckColor={stuck[cur]||null}/>
{ts==="next"&&<button onClick={next} style={{...}}>{PLAY.next}</button>}
```
`ts==="next"` already hides the Next button while `ts==="question"`. Render `{ts==="question"&&g.question&&<QuestionCard key={...} question={g.question} onContinue={proceed}/>}` as a sibling after the play-screen content. `CardView`'s draw button (line 253) gets `id="draw-card"` (attribute only, not `ref`) for focus return. Destructure `ts` etc. the way the file already does (existing `ts`, `stuck`, `cur` locals near line 393).

---

### `src/content/questions.test.js` (test, transform)

**Analog:** `src/content/copy.test.js`

**Imports/setup pattern** (lines 1-9):
```js
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { COLORS, NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../game/board.js';
import * as copy from './copy.js';
const read = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
```
**Coverage-by-index pattern** (lines 77-86), reuse for "exactly the 18 board indices have a record":
```js
const keys = (o) => Object.keys(o).map(Number).sort((a, b) => a - b);
expect(keys(SPACE_TEXT.named)).toEqual([...NAMED_IDX].sort((a, b) => a - b));
expect(keys(SPACE_TEXT.dot)).toEqual(keys(DOT_IDX));
```
Compare `keys(QUESTIONS)` to the sorted union of `NAMED_IDX`, `Object.keys(DOT_IDX)`, `Object.keys(SHORTCUT_IDX)`, `LANDMARK_IDX`. Use `it.each(...)` for per-card checks (as at line 40). Also assert: voices (8, 90, 108 first-person; 24, 42, 74 narrated), `compare` only on 118/42/85, traps 35/65/98 `tone: 'warm'`, no `"` in plain segments, readability gate with exception record, banned-phrase scan using `BANNED_PHRASES` / `normalize` from `../test-utils/bannedPhrases.js`.

---

### `src/content/verify.test.js` (test, file-I/O)

**Analog:** `src/content/sourceScan.test.js`

**Reading repo files from a test in `src/`** (lines 1-26), tests must live in `src/` because `vite.config.js` includes only `src/**/*.test.{js,jsx}`:
```js
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, sep } from 'node:path';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (f) => readFileSync(f, 'utf8').replace(/\r/g, '');
```
Read `join(ROOT, 'sources', 'registry.json')` and `sources/extracts/<id>.json` the same way. Strip `\r` as the existing helper does (CRLF files exist in repo).

**Accumulate-then-assert pattern** (lines 42-49), use for V1-V10 so a failure lists every offender:
```js
const hits = [];
for (const f of files) { ... hits.push(phrase + ' in ' + f.slice(ROOT.length)); }
expect(hits).toEqual([]);
```
Add the "scans a real set" guard idea (line 31-40, "Edge ACC-05 empty") as a non-empty check on registry and extracts, plus a negative control per check (doctored cite fed to the verifier must fail).

---

### `src/test-utils/sources.js` and `src/test-utils/readability.js` (utility, file-I/O / transform)

**Analog:** `src/test-utils/bannedPhrases.js` (header comment lines 1-4 and exported `normalize`)

Pattern: a test-support module in `src/test-utils/` (skipped by the source scan, `sourceScan.test.js:20`), plain named ESM exports, header comment saying it is test support and who reads it. `fold()` (curly to straight quotes, lowercase-sensitive per RESEARCH: case changes must fail, whitespace collapse) and `matchQuote()` follow the `normalize()` shape. `readability.js` exports `fkGrade(text)` and a syllable counter with an `OVERRIDES` map; its gold-word test file sits beside it as `readability.test.js`. Code for `matchQuote` and the FK formula is in RESEARCH Pattern 3/4 and "Code Examples" (lines 426+ of RESEARCH.md, not reproduced here).

---

### `src/QuestionCard.test.jsx` (test, request-response)

**Analog:** `src/App.flow.test.jsx` (harness setup lines 1-7, helpers 58-70) and `src/App.smoke.test.jsx` (not read in this pass; the planner should open it for the `renderToString` import style).

The card is tested through the pure `QuestionView` with `renderToString` (no jsdom, node environment), not the hook harness. Where the card is tested inside App, reuse:
```js
vi.mock('react', async (importOriginal) => (await import('./test-utils/hookHarness.js')).mockReact(await importOriginal()));
vi.mock('./pwa/store.js', async () => (await import('./test-utils/hookHarness.js')).mockStore());
const cardView = (tree) => find(tree, (e) => typeof e.type === 'function' && 'onDraw' in e.props && 'drawn' in e.props);
```
Add a sibling `questionCard = (tree) => find(tree, (e) => typeof e.type === 'function' && 'onContinue' in e.props)`.

---

### Test-driver modifications (settle an open question before recording the step)

All four are self-analogs; the change is the same idea (one `CONTINUE` fold-in). Because Continue is one tap (CONTINUE then NEXT), UI-level drivers that call `onContinue` must NOT also click "Next Pilgrim" for that turn (UI-SPEC Integration Constraints).

**`src/game/engine.replay.test.js` line 44** (reducer-level; dispatch CONTINUE only, then the loop's existing NEXT still fires on the following iteration because `ts` becomes `'next'`):
```js
s = reducer(s, { type: s.ts === 'draw' ? 'DRAW' : 'NEXT' });
if (s.ts === 'question') s = reducer(s, { type: 'CONTINUE' });   // add before out.push(structure(s))
out.push(structure(s));
```
**`src/App.characterization.test.jsx` lines 138-152** (UI-level): after `tree = render(App)` at line 149, and before `trees.firstDraw` is captured, add:
```js
const qc = find(tree, (e) => typeof e.type === 'function' && 'onContinue' in e.props);
if (qc) { qc.props.onContinue(); tree = render(App); }
```
Because `onContinue` here dispatches CONTINUE then NEXT, the following loop iteration finds the draw card (not a "Next Pilgrim" button); the `act = 'next'` branch would no longer fire for question turns, so the step-recording expectations (per-step messages and log lines compared to `legacy-trace.json`) need the planner to verify the pairing of draw and next steps. This is the riskiest edit; run the full suite after it.
**`src/App.flow.test.jsx` `playToEnd` lines 77-94:** same find-and-continue inside the `onDraw` branch after `tree = render(App)` (line 83). Note `cards.push(shown.props.card)` at line 85 must still run before settling.
**`src/game/engine.test.js`:** `playOut` (line ~59) and the purity loop (line ~447) map `s.ts === 'question'` to `CONTINUE`; rewrite the four old-behavior tests as two-step tests (DRAW leaves pilgrim on 48/85 with `ts: 'question'`; CONTINUE moves to 60/97 and appends the `shortcut` event).

---

### `sources/*`, `scripts/fetch-sources.mjs`, `scripts/signoff.mjs`

No code analog. `scripts/` currently holds only `scripts/pwa-assets.config.mjs` (a config, tracked). Use RESEARCH "Pinning and caching design" for the registry/extract JSON shapes and `fetch`, `node:fs`, `node:crypto` (Node >= 22 built-ins, no dependency). New top-level `sources/` stays outside `src/` and `public/` so it is never bundled or precached.

**Sign-off sheet output pattern:** copy the layout of `.planning/phases/03-honest-copy-on-a-tested-engine/03-COPY-SIGNOFF.md` (printed from the copy module by Node, per research); name outputs `04-SIGNOFF-1-tracer.md` etc. Generate from the same data modules the app ships.

### `docs/SOURCES.md`
**Analog:** `docs/PWA.md` (only existing doc in `docs/`): how-to-refresh and what a mismatch means; also holds the "two-deploy update check" the verification step needs.

## Shared Patterns

### Copy discipline (copy out of game modules and out of JSX)
**Source:** `src/content/copy.test.js:13-75`, `src/content/copy.js:1-4`
**Apply to:** `questions.js`, `QuestionCard.jsx`, `App.jsx`, `engine.js`
`copy.js` imports nothing; `src/game/*.js` import nothing from content; `App.jsx` / `QuestionCard.jsx` hold none of the owned strings. New labels join the `OWNED` list.

### Banned-phrase guard (3 layers)
**Source:** `src/test-utils/bannedPhrases.js:5-26`, `src/content/sourceScan.test.js:42-49`
**Apply to:** every new non-test file in `src/` (scanned automatically), including `questions.js`. Layer 3 (`src/build-output.test.js`) scans the bundle, so anything `questions.js` ships is checked too. Tests and `src/test-utils/` are skipped, so negative-control fixtures may name banned strings there.

### Guard-clause reducer style
**Source:** `src/game/engine.js:43, 93`
**Apply to:** `continueQuestion` and the `next()` early return. Invalid action: return `state`; never throw; never mutate.

### Inline styles, EB Garamond, constants at top
**Source:** `src/App.jsx:251-272`; CLAUDE.md conventions
**Apply to:** `QuestionCard.jsx`. UPPER_SNAKE_CASE module constants; arrow functions; relative imports; no CSS files.

### Test harness conventions
**Source:** `src/App.flow.test.jsx:1-7, 58-70`; `src/test-utils/hookHarness.js`
**Apply to:** all new UI-facing tests. Vitest node env, `renderToString`, no jsdom; `vite.config.js` only picks up `src/**/*.test.{js,jsx}`.

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `sources/registry.json`, `sources/extracts/*.json` | data | file-I/O | No cached-evidence data folder exists; follow RESEARCH shapes |
| `scripts/fetch-sources.mjs` | utility | network batch | Only script is a PWA assets config; no fetch or extraction code in repo; per-source extractors (ThML for Schaff, TSV for BSB, plain text for Calvin) are new work |
| `scripts/signoff.mjs` | utility | transform | Phase 3 sheet was a one-off print; only its markdown layout exists to copy |
| `<dialog>`-based modal with `showModal()` | component | request-response | No modal, dialog or focus management exists in the app; follow UI-SPEC "Layout and Anatomy" and "Interaction Contract" |
| Readability / syllable counter | utility | transform | Nothing comparable; use RESEARCH Pattern 4 (formula, `OVERRIDES`, gold-word test) |

## Metadata

**Analog search scope:** `src/` (all 33 files globbed), `scripts/`, `docs/`, `.planning/phases/03-*` referenced
**Files read this pass:** `engine.js` (full), `sourceScan.test.js` (full), `App.jsx` (lines 249-278 plus grep), `copy.js` (1-40, 160-195), `copy.test.js` (1-90), `engine.replay.test.js` (30-60), `App.flow.test.jsx` (1-100), `App.characterization.test.jsx` (130-157), `bannedPhrases.js` (1-30)
**Not re-read (relied on RESEARCH.md line citations, marked "per research"):** `copy.test.js:304-379`, `engine.test.js` lines 59/221/286-302/447, `trace.js:70-73`, `App.smoke.test.jsx`
**Pattern extraction date:** 2026-10-18
