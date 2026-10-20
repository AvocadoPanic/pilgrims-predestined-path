# Phase 5: A Question Every Third Draw - Pattern Map

**Mapped:** 2026-10-20
**Files analyzed:** 22 new or modified
**Analogs found:** 21 / 22 (all analog paths verified git-tracked with `git ls-files`)

Note: RESEARCH.md cites `src/game/rng.js` lines 59/67/77. The real file is shorter: `nextFloat` is at `src/game/rng.js:14`, `fisherYates` at `:22`, `shuffle` at `:31`. Use the lines below.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `src/game/board.js` (+QUESTION_IDX, flag, bonusWalk) | model/utility | transform | itself (`board.js:5-45`) | exact |
| `src/game/rng.js` (+saltedState, saltedShuffle) | utility | transform | itself (`rng.js:14-40`) | exact |
| `src/game/engine.js` (START payload, pool branch in draw, ANSWER, bonus in continue) | reducer | event-driven | itself (`engine.js:22-138`) | exact |
| `src/game/density.test.js` (NEW) | test | batch simulation | `src/game/engine.replay.test.js` | role-match |
| `scripts/simulate.mjs` (NEW) | script | batch | `scripts/signoff.mjs` (reducer driving, node ESM imports) | partial |
| `src/content/questions.js` (+POOL, POOL_CORE, QUESTIONS[n].quiz) | content data | static | itself (`questions.js:280-324`) | exact |
| `src/content/pool.test.js` (NEW) or extend `questions.test.js` | test | static checks | `src/content/questions.test.js` | exact |
| `src/content/copy.js` (QUIZ_UI, BOARD.questionSpace, SETUP additions, narrate cases) | content strings | transform | itself (`copy.js:58-91`, `:154-168`) | exact |
| `src/QuestionCard.jsx` (pick state, reveal, pool header, bonus note) | component | request-response | itself (`QuestionCard.jsx:90-221`) | exact |
| `src/QuestionCard.test.jsx` (extend) | test | render | itself (`:1-40`) | exact |
| `src/App.jsx` (marker, Quiz switch, begin, key) | component | request-response | itself (`App.jsx:175-231, 309-355, 418`) | exact |
| `src/pwa/startHandoff.js` (+quiz validate) | utility | storage | itself (`startHandoff.js:35-54`) | exact |
| `src/pwa/startWithUpdate.js`, its test (carry flag) | utility | event-driven | itself (`:95-101`) | exact |
| `src/test-utils/contentRules.js` (generalize to pool + options) | utility/test rules | transform | itself (`:10-16, 65-75, 127`) | exact |
| `src/test-utils/verify.js` (walk option segments, pool ids) | utility/test rules | transform | itself (`:18-35, :197-205`) | exact |
| `src/test-utils/trace.js` (new exemption kind `trace-added-log`) | utility | transform | itself (`trace.js:158` per RESEARCH) | exact |
| `src/App.characterization.test.jsx` (INTENTIONAL_COPY_CHANGES entries) | test | transform | `luther-desc`, `setup-overshoot` entries (`:70-78`) | exact |
| `src/game/engine.test.js` (key whitelist `:111`, new reducer tests) | test | unit | itself (`:100-115`) | exact |
| `scripts/signoff.mjs` (generalize PHASE_DIR, pool/quiz batches) | script | file-I/O | itself (`:1-60`) | exact |
| `.planning/phases/05-.../05-LINEUP.md`, `05-SIGNOFF-*.md` | doc | file-I/O | `04-SIGNOFF-1-tracer.md` | exact |
| `sources/` pinned extracts via `scripts/fetch-sources.mjs` | script/data | file-I/O | itself (`fetch-sources.mjs:947-953`) | exact |
| Quiz switch control (inside App.jsx) | component | request-response | player-count buttons `App.jsx:349-354` | role-match |

## Pattern Assignments

### `src/game/rng.js` salted stream (utility, transform)

**Analog:** itself. Header contract at `rng.js:8-11` already requires a salted state that never touches the deck stream.

**Core pattern to reuse** (`rng.js:14-40`): `nextFloat(state) -> [float, next]`, `fisherYates(arr, rand)` returns a copy, `shuffle` wraps them. New `saltedShuffle` must call the module-local `fisherYates`/`nextFloat`, NOT the exported `shuffle`, because both suites mock `shuffle` only:
```js
// src/game/engine.replay.test.js:9-13 (same shape at App.characterization.test.jsx:22-26)
vi.mock('./rng.js', async (importOriginal) => {
  const R = await importOriginal();
  const H = await import('../test-utils/hookHarness.js');
  return { ...R, shuffle: (arr, state) => [R.fisherYates(arr, () => H.nextRandom()), state] };
});
```
Note this mock spreads `R`, so `saltedShuffle` (which references the unmocked internal `fisherYates`) is unaffected. Add a disjointness test of deck states vs salted states over the 180 recorded seeds; also `src/game/noMathRandom.test.js` forbids `Math.random`. Mixer sketch is in RESEARCH "Salted shuffle".

---

### `src/game/board.js` (model, transform)

**Analog:** itself.

**Index lists + flag pattern** (`board.js:5-8, 11-30`):
```js
export const NAMED_IDX = [8, 24, 42, 74, 90, 108];
export const DOT_IDX = { 35: 'orange', 65: 'blue', 98: 'green' };
export const SHORTCUT_IDX = { 48: 60, 85: 97 };
export const FINAL_IDX = 133;
export function buildSpaces() {
  return Array.from({ length: FINAL_IDX + 1 }, (_, i) => {
    const s = { i, color: COLORS[i % 6], type: 'normal' };
    if (NAMED_IDX.includes(i)) { s.type = 'named'; s.color = 'pink'; }
    else if (i in DOT_IDX) { ... } else if (LANDMARK_IDX.includes(i)) { s.type = 'landmark'; }
    if (i === FINAL_IDX) s.type = 'final';
    return s;
  });
}
```
Add `QUESTION_IDX` and `if (QUESTION_IDX.includes(i) && s.type === 'normal') s.question = true;` before the final-space override (`:27`). Never change `color`/`type`; `findNext` (`board.js:36-45`) iterates `SPACES[i].color` and stays untouched. `bonusWalk` sketch: RESEARCH "Board additions". Board has no text and imports nothing.

---

### `src/game/engine.js` (reducer, event-driven)

**Analog:** itself.

**Imports + header** (`engine.js:4-5`): `import { shuffle } from './rng.js'; import { COLORS, NAMED_IDX, SPACES, FINAL_IDX, findNext } from './board.js';` Add `saltedShuffle` and `bonusWalk`. Game modules never import content (enforced at `src/content/copy.test.js:65-69` per RESEARCH).

**START pattern** (`engine.js:22-42`): validates `numP` and `seed`, returns full fresh state. Add `quiz: action.quiz === true`, `pool: { order, next: 0 }`, `qn: 0`. RESET (`:133-134`) is `{ ...state, phase: 'setup' }` so START must rebuild everything.

**Landing branch to extend** (`engine.js:81-97`):
```js
const landed = SPACES[to];
const special = landed.type !== 'normal';
const again = special && state.asked[to] === true;
const asked = special ? { ...state.asked, [to]: true } : state.asked;
...
events.push({ type: 'land', player: who, at: to });
return done({ players: placed(state.players, to), asked, ...(special ? { ts: 'question', question: { at: to, again, to: null } } : { ts: 'next' }) });
```
Pool branch goes before the final return: `landed.question === true` with `pool.next >= order.length` -> push `{type:'rest'}` and `ts:'next'`; else push `{type:'wayside'}`, advance `pool.next`, `qn+1`, open `question` record. Trapped state is `state.stuck[who]` after landing (the `stuck` local at `:51-61`).

**Continue seam** (`engine.js:100-107`): the single place a card changes position. Extend with bonus after the hop:
```js
const { at, to } = state.question;
if (typeof to !== 'number') return { ...state, ts: 'next', question: null };
const players = state.players.map((p, i) => (i === who ? { ...p, position: to } : p));
return { ...state, players, ts: 'next', question: null, events: [...state.events, { type: 'shortcut', player: who, at, to }] };
```
Note the early return at `:103` when `to` is not a number: the bonus must be handled before this return, not only in the hop path.

**Action dispatch** (`engine.js:123-138`): add `case 'ANSWER'`. ANSWER appends no events (App key at `App.jsx:418` uses `g.events.length`; also switch key to `qn`). Do not block CONTINUE on unanswered quiz (soft-lock risk, RESEARCH anti-pattern).

**Do not touch** `next()` (`:109-121`) deck reshuffle `shuffle(canonicalDeck(), rng)`; `state.rng` must stay identical.

---

### `src/game/engine.test.js` (test, unit)

**Analog:** itself. Board tests at `:100-115`. The legacy-oracle test compares only `{i, color, type}` (`:103-105`) and keeps proving movement is unchanged. Deliberately edit the key whitelist at `:111`:
```js
SPACES.forEach((s) => expect(Object.keys(s).every((k) => ['i', 'color', 'type', 'to', 'trap'].includes(k))).toBe(true));
```
add `'question'`. Frozen deck vectors `FROZEN_DECKS` (RESEARCH Pitfall 1) are the control for "state.rng unchanged".

---

### `src/game/density.test.js` (test, batch)

**Analog:** `src/game/engine.replay.test.js` (drives the real reducer through a whole game: `playGame(numP, seed)` at `:38`, `MAX_ACTIONS = 3000`, `SLOW = 120000` timeouts at `:20-21`). Do NOT use its `vi.mock` of `rng.js`; the density test uses the real reducer and real seeds `g * 7919 + 13`. Copy the loop shape (START, then DRAW / CONTINUE if `ts==='question'` / NEXT until `phase !== 'play'`). Set explicit per-test timeouts as the replay test does.

---

### `src/content/questions.js` (content data, static)

**Analog:** itself. Module imports nothing (`questions.js:1-4` header).

**Record shape to copy** (`questions.js:281-324`, space 8):
```js
8: {
  id: 'fixed.free-will',
  voice: 'first-person',
  tone: 'wry',
  question: "Can't I just choose God whenever I like?",
  quip: '...',
  answer: '...',
  deeper: { body: [ [ 'text ', { cite: 'wcf-9.1' }, '.' ], [ '...', { quote: 'wcf-9.3-lost' }, '...' ] ], verse: 'bsb-john-6-44', discuss: '...' },
  compare: null,
  exceptions: {},
},
```
Segments are strings, `{cite: id}` or `{quote: id}`; the CITES registry holds atomic records (`questions.js:23-60`):
```js
'wcf-5.3': { src: 'wcf', loc: '5.3', quote: 'maketh use of means, yet is free to work without, above, and against them, at his pleasure' },
```
`SOURCES` (`:7-20`) already has `remon`, `fc`, `trent`, `ccc` for other-tradition option notes. `citeLabel(citeId)` at `:273-277`. Pool ids use a new prefix (for example `pool.fatalism`); fixed ids are `fixed.*`. Quiz options: exactly 3, authored index 0 is right, wrong ones carry `kind: 'error' | 'tradition'` and a note made of segments (never typed citations; V7 rejects them). Core set (P01 first) goes in `POOL_CORE`.

---

### `src/test-utils/contentRules.js` and `src/test-utils/verify.js` (rules, transform)

**Analog:** themselves; generalize with negative controls (Pitfall 8). Hard-wired spots to change:
- `contentRules.js:16` `const ID_PATTERN = /^fixed\.[a-z-]+$/;` and `:70` `if (!/^\d+$/.test(k)) bad('key', 'a card is keyed by its space index, a whole number');` (pool records are not keyed by space index).
- `contentRules.js:127` `const GATED_FIELDS = ['quip', 'answer'];` add option text and notes.
- `verify.js:22-31` `paragraphsOf(card)` takes only `deeper.body` and `compare.body`; add `quiz[*].note` segments, else cites report `orphan cite, no card uses it` (`verify.js:305` per RESEARCH).
- `verify.js:197` `COMPARE_HOMES` allows comparison only on 118/42/85; RESEARCH recommends no pool comparison blocks, use `kind: 'tradition'` notes with `TRADITION_SOURCES` (`verify.js:200-205` region: per-source edition tokens such as `remon: [['work', 'Remonstrance'], ['edition', 'Schaff']]`).

**Negative-control pattern:** `src/content/questions.test.js:98` `describe('negative controls: each rule fails on the mistake it exists to catch'`, and `:300` comment "Test-local fixtures ... a control clones card 103"; doctored clones, never fakes in `QUESTIONS`. Copy that for each new rule.

---

### `src/content/copy.js` (content strings)

**Analog:** itself. Imports nothing. Add `QUIZ_UI` (functions allowed), `BOARD.questionSpace`, `SETUP` quiz-switch and rules line, and `narrate` cases.

**narrate pattern** (`copy.js:58-91`): switch on `e.type`, returns `{ msg, log }`, either may be null:
```js
case 'freed':
  return { msg: null, log: { text: `${n}: ${e.color} — freed!`, type: 'advance' } };
case 'shortcut': {
  const nm = SPACE_TEXT.shortcut[e.at].name;
  return { msg: `${n} finds "${nm}" — shortcut to #${e.to}!`, log: { text: `  ↗ ${nm} → #${e.to}`, type: 'shortcut' } };
}
...
default: return { msg: null, log: null };
```
Add `wayside` (log "{name}: A Wayside Question", `msg: null` per Pitfall 3), `rest`, `bonus` (two lines when hop then bonus, D-14). Copy the "bonus" log type styling to the log renderer at `App.jsx:413` if a new `type` is used.

**UI labels pattern** (`copy.js:154-168`):
```js
export const QUESTION_UI = { continue: 'Continue', showAnswer: 'Show the answer', ..., shortcutNote: 'Continue, and your pilgrim takes the shortcut.', tradition: {...} };
```
New `QUIZ_UI` follows the same flat-object style. New text is subject to the banned-phrase guard (`src/test-utils/bannedPhrases.js`, `copy.test.js`).

---

### `src/QuestionCard.jsx` (component, request-response)

**Analog:** itself.

**Imports** (`:1-3`): `import { QUESTIONS, CITES, citeLabel } from './content/questions.js'; import { SPACE_TEXT, QUESTION_UI } from './content/copy.js';` Add `POOL` lookup, `QUIZ_UI`. Do not import the engine (header `:5-7`).

**Pure view + shell split** (`:90`, `:167`): `QuestionView` is pure props-in so `renderToString` reaches every state; `QuestionCard` owns `useState` for reveal/deeper and the native dialog. The quiz pick/result must come from the reducer record (`question.result`, `question.order`, `question.bonus`) via props, not shell state.

**State name function** (`:43-46`): `cardState({ again, revealed, deeperOpen })` returns first/again/revealed/deeper; extend with pick states. `data-card-state` attrs at `:99, :204` expose state to tests.

**Segments renderer** (`:57-77`): reuse `segments(list)` for option notes so cites are built from the registry. Do not copy `aria-controls={deeperId}` onto the option group (WR-01, `:127`).

**Spacing/styling constants** (`:10-33`): inline styles only, reuse `SECONDARY_BUTTON`, `BODY_TEXT`, `LABEL_TEXT`. Names: `spaceText(at)` (`:38-40`) finds `SPACE_TEXT.named/dot/shortcut/landmark`; pool cards have no space-text entry, so heading comes from copy (D-06).

**Continue flow** (`:49-53, 196-201`): `continueTurn(onContinue, onNext)` then `setTimeout(...focus, 0)`; a `sent` ref guarantees one pass. Keep. A "no timer" test must allow this single 0 ms focus restore (Pitfall 12).

**Shell dialog:** `aria-labelledby={'q-title-' + question.at}` (`:204`); pool title id must remain unique when `at` is shared by two pool questions on the same space (use `qn`).

---

### `src/QuestionCard.test.jsx` (test, render)

**Analog:** itself (`:1-40`): helper `view = (over) => renderToString(<QuestionView {...BASE} {...over} />)`, `decoded`/`plain` normalizers (`:19-32`), `BASE` props at `:16`. Add BASE-like constants for a pool record and a quiz record.

---

### `src/App.jsx` (component, request-response)

**Analog:** itself. Imports of `QuestionCard` and copy at top.

**Board marker**: space render at `App.jsx:175-231` draws `<circle>` then per-type overlays, e.g. dot indicator `:189`:
```jsx
{sp.type==="dot"&&<circle cx={p[0]} cy={p[1]} r={3} fill="#fff"/>}
```
Add `{sp.question&&<text x={p[0]} y={p[1]+3} textAnchor="middle" fontSize="9" fill="#daa520" ...>?</text>}` inside the same `<g key={i}>`. The characterization screen baseline compares SVG text runs, hence the exemption (Pitfall 2). Accessible name: add `<title>` or `aria-label` from copy.

**Begin and handoff** (`:309, 318-319`):
```jsx
const begin=(n,code=replaySeed)=>{const s=decodeSeed(code);dispatch({type:"START",numP:n,seed:s===null?freshSeed():s});};
useEffect(()=>{const h=consumeStartHandoff();if(h){setNumP(h.numP);if(h.seed)setReplaySeed(h.seed);begin(h.numP,h.seed||replaySeed);}},[]);
const onStart=()=>startFlow.start({waiting:updateWaiting,getNumP:()=>numP,getSeed:()=>replaySeed,begin});
```
Add a `quiz` argument (`begin(n, code, q = quiz)`); on the mount-effect path pass `h.quiz` explicitly (closure is stale, Pitfall 4). `playAgain` (`:310-317`) must keep or reset the toggle.

**Setup toggle**: copy the control row at `:349-354`:
```jsx
<div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"10px",marginBottom:"14px"}}>
  <span style={{color:"#9a8a7a",fontSize:"12px"}}>{SETUP.pilgrims}</span>
  {[2,3,4].map(n=>(<button key={n} disabled={applying} onClick={()=>setNumP(n)} style={{...}}>{n}</button>))}
</div>
```
New `<button role="switch" aria-checked>` with `disabled={applying}` and inline styles; rules text row copies `:338-341` paragraph style.

**Card mount and key** (`:418`):
```jsx
{phase==="play"&&ts==="question"&&g.question&&<QuestionCard key={"q"+g.events.length+"-"+g.question.at} question={g.question} onContinue={settle} onNext={next}/>}
```
Change key to `"q"+g.question.qn` (Pattern 4) and add an `onAnswer` dispatch next to `settle` (`:323`): `dispatch({type:"ANSWER",pick})`.

**Log styling** (`:413`): per-`type` color chain; add a `bonus` type entry if used.

---

### `src/pwa/startHandoff.js`, `src/pwa/startWithUpdate.js` and their tests (utility)

**Analog:** itself. Untrusted-storage validation (`startHandoff.js:34-54`):
```js
const n = v.settings?.numP;
if (n !== 2 && n !== 3 && n !== 4) return null;
const code = v.settings.seed;
if (typeof code === 'string' && code.length <= MAX_SEED_CHARS && decodeSeed(code) !== null) {
  return { numP: n, seed: code.trim().toUpperCase() };
}
return { numP: n };
```
Add `quiz: v.settings.quiz === true` to the returned object only when true, so old-format values read as off and existing equality assertions still hold. `startWithUpdate.js:110` fallback calls `begin(getNumP())` with a single argument and tests pin it (`startWithUpdate.test.js:38, :50` per RESEARCH): keep single-argument; add `quiz` to saved settings only when true.

---

### `src/test-utils/trace.js` and `src/App.characterization.test.jsx` (test harness)

**Analog:** named exemptions in `INTENTIONAL_COPY_CHANGES` (`App.characterization.test.jsx:60-78`):
```js
{ id: 'setup-overshoot', where: 'screen', legacy: null, current: exact(SETUP.overshoot) },
{
  id: 'luther-desc',
  where: 'trace',
  legacy: /^.+ → Martin Luther\. Here I stand\. Sola fide\.$/,
  current: new RegExp('^.+ → Martin Luther\\. ' + escapeRe(SPACE_TEXT.named[42].desc) + '$'),
},
```
Add entries with `legacy: null` and `current` built from the copy module (for the "?" text runs, Quiz switch row, rules line, pool-landing log). Pool-landing log lines change log counts: `compareTrace` fails at `trace.js:158` (`if (l.log.length !== c.log.length)` per RESEARCH); add one named exemption kind there. Never re-record `src/__fixtures__/legacy-trace.json`; recorder is guarded by `LEGACY_APP_SHA256` (`:33`).

---

### `scripts/signoff.mjs` (script, file-I/O)

**Analog:** itself. Hard-wired to Phase 4: `PHASE_DIR` at `:37`, batches keyed by space index, files `04-SIGNOFF-*`. Reusable: markers `MARK_START`/`MARK_END` (`:38-39`), `--check` drift mode (header `:1-13`), imports of the shipped modules and rule functions (`:15-35`), `PREVIEW_SEEDS`/`PREVIEW_URL` (`:41-42`), `CARD_QUESTIONS` array style (`:46-52`) with later batch-specific question lists (`TRAP_QUESTIONS` `:55+`). Generalize PHASE_DIR and batch definition (pool ids, quiz option blocks) with its own `--check`, before the tracer sheet. Output format to copy: `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-1-tracer.md`.

---

### `scripts/simulate.mjs` (NEW script, batch)

**Analog (partial):** `scripts/signoff.mjs:15-35` for how a script imports `reducer`/`initialState` from `../src/game/engine.js` and board modules, and `:36` for `ROOT` via `fileURLToPath(import.meta.url)`. No existing simulation script in the repo: use RESEARCH "Placement and density" for the method (seeds `g * 7919 + 13`, busiest-per-slice search, exhaustion table) and "Density test skeleton". Built-ins and repo modules only.

---

### `scripts/fetch-sources.mjs` (citations)

**Analog:** itself; `wanted[c.src].add(c.loc)` at `:947-953` derives needed sections from `CITES`. Each new cite requires `npm run sources:refresh` then `npm run sources:check` (allowed hosts in RESEARCH Pitfall 9), per batch. Needs network.

## Shared Patterns

### Seeded randomness never on the deck stream
**Source:** `src/game/rng.js:8-11, 14-40`. **Apply to:** pool order, option order. Use `saltedShuffle`; never call exported `shuffle` or `Math.random`; never write `state.rng` outside `next()` (`engine.js:111-114`).

### Reducer purity and event-driven narration
**Source:** `src/game/engine.js:1-3, 75` (`done` helper copies state and appends events), `src/content/copy.js:58-91`. **Apply to:** all engine changes. The engine emits events (`{ type, player, at, ... }`), `narrate` turns them to text; engine has no strings.

### Content-as-data with registry citations
**Source:** `src/content/questions.js:23-60, 273-277, 280-324`. **Apply to:** every pool card, every quiz option note. Quote text is verbatim in `CITES`, cards hold `{cite}`/`{quote}` segments, labels via `citeLabel`.

### Gates with negative controls
**Source:** `src/content/questions.test.js:98, 300`, `src/test-utils/contentRules.js`, `verify.js`. **Apply to:** every extended rule: add a doctored-record control that must fail.

### Defensive input validation on storage and actions
**Source:** `src/pwa/startHandoff.js:35-54`, `engine.js:22-24`. **Apply to:** quiz flag (`=== true`), ANSWER pick (`0|1|2|'pass'`, once, only in `ts==='question'`), START payload.

### Guard-clause style
**Source:** `engine.js:45, 101, 110` (`if (state.phase !== 'play' || state.ts !== ...) return state;`). **Apply to:** `ANSWER` handler. Inline styles and no try/catch in game logic (project CLAUDE.md conventions).

### Test environment
Vitest node, `renderToString`, no jsdom, hand-rolled hook harness `src/test-utils/hookHarness.js`. Quick run: `npx vitest run src/game src/content src/QuestionCard.test.jsx`. Full: `npm test`.

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `scripts/simulate.mjs` | script | Monte Carlo batch | No simulation script exists; only the import and ROOT pattern of `signoff.mjs` carries over. Use RESEARCH methods. |
| Quiz option shuffle distribution test | test | statistical | No existing statistical test; build from RESEARCH Pattern 3. |

## Metadata

**Analog search scope:** `src/`, `src/game`, `src/content`, `src/pwa`, `src/test-utils`, `scripts/`, `.planning/phases/04-*`.
**Files read:** engine.js, board.js, rng.js, copy.js (excerpts), questions.js (excerpts), QuestionCard.jsx, App.jsx (excerpts), startHandoff.js, startWithUpdate.js (tail), engine.test.js and replay test (excerpts), characterization test (excerpts), contentRules.js/verify.js (excerpts), signoff.mjs (head), QuestionCard.test.jsx (head).
**Not read in full, cited from RESEARCH (verify when editing):** `trace.js:158`, `verify.js:305`, `startWithUpdate.test.js:38/50`, `copy.test.js:65-69`, `fetch-sources.mjs:947-953`.
**Pattern extraction date:** 2026-10-20
