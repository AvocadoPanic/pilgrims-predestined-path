# Phase 7: Your Translation, Even Offline - Pattern Map

**Mapped:** 2026-12-19
**Files analyzed:** 27 new or modified
**Analogs found:** 25 / 27 (all analog paths verified git-tracked via `git ls-files`)

Scope follows CONTEXT D-21: three translations (BSB, KJV, NET) store verse text. ESV is a link-out only: no `src/content/verses/esv.js`, no ESV fetch, no ESV caps test, no ESV notice, no `esv` key in the link table. Never open ESV text.

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match |
|---|---|---|---|---|
| `src/ui/translationStore.js` (+ `.test.js`) | store | CRUD (localStorage, strict read) | `src/ui/graphicsStore.js` (+ `graphicsStore.test.js`) | exact |
| `src/ui/largeTextStore.js` (+ test) | store | CRUD | `src/ui/settingsStore.js` | exact |
| `src/ui/offlineStore.js` (online state + `ppp:offline-note` flag) (+ test) | store | event-driven (online/offline events, useSyncExternalStore) | `src/ui/settingsStore.js` (flag) and `src/pwa/updates.js` (subscribe/getSnapshot/getServerSnapshot) | role-match |
| `src/ui/store.js` (modify: singletons) | config/wiring | request-response | itself, `graphicsStore` and `namesStore` lines | exact |
| `src/content/translations.js` (+ test) | model/registry | transform | `SOURCES` in `src/content/questions.js:~10-25` and `GRAPHICS` in `src/content/copy.js:~198` | role-match |
| `src/content/verses/{bsb,kjv,net}.js` + README | model (data) | batch (generated) | `sources/extracts/bsb.json` + provenance in `scripts/fetch-sources.mjs` | partial |
| `scripts/fetch-verses.mjs` (BSB, KJV, NET only) | utility (dev script) | file-I/O, batch | `scripts/fetch-sources.mjs` | exact |
| `scripts/verses/crosscheck.json` | data | batch | `sources/` registry (rawSha256 records) | partial |
| `src/content/copy.js` (modify: picker, credits, offline, difference-note strings) | config (copy) | transform | `SETTINGS`, `GRAPHICS` in same file | exact |
| `src/content/questions.js` (modify: CITES, citeLabel, prose rewrites) | model | transform | itself (`citeLabel`, `SOURCES.bsb`) | exact |
| `src/layout/controls.jsx` (add `translationControl`) | component (plain fn) | request-response | `graphicsControl` at `controls.jsx:80` | exact |
| `src/layout/CreditsSheet.jsx` (+ test) | component | request-response | `src/layout/Sheet.jsx` + `settingsSheet` in `playScreen.jsx:~201` | exact |
| `src/layout/OfflineNote.jsx` (+ test) | component | event-driven | `Handoff.jsx` / `BoardLoading` in `playScreen.jsx:~36` | role-match |
| `src/layout/setupScreen.jsx`, `playScreen.jsx` (modify) | component | request-response | `graphicsControl(...)` call sites (`setupScreen.jsx:112`, `playScreen.jsx:~209`) | exact |
| `src/QuestionCard.jsx` (modify `segments()`, verse block, DifferenceNote, NeedsInternet link) | component | request-response | itself (`segments` L98, verse block L280) | exact |
| `src/App.jsx` (modify: translation + large state, offline note wiring) | component (orchestrator) | request-response | `graphics` state at `App.jsx:51`, `setGraphics` L166 | exact |
| `src/pwa/updates.js` (+ `updates.test.js`) | service | event-driven | itself (`start(registerSW)` L28-45) | exact |
| `vite.config.js` (add `includeAssets`) | config | n/a | itself L45-46 | exact |
| `src/build-output.test.js` (extend) | test | batch | itself (`ALLOWED_URL_TEXT` L165, precache test L185) | exact |
| `src/content/verses.coverage.test.js`, `verses.caps.test.js`, `verses.crosscheck.test.js` | test | batch | `src/content/verify.test.js`, `sourceScan.test.js` | role-match |
| `src/content/translationNeutral.test.js`, `differences.test.js` | test | transform | `src/content/questions.test.js`, `copy.test.js` | role-match |
| `e2e/checks/offline.mjs`, `translation.mjs` | test (e2e) | event-driven | `e2e/checks/two-deploy.mjs`, `large-text.mjs` | role-match |
| `e2e/lib/harness.mjs` (pin `ppp:translation`) | utility | init-script | harness graphics pin L103-126 | exact |
| `src/test-utils/verify.js`, `contentRules.js`, `QuestionCard.test.jsx`, `pool.test.js` (update BSB assumptions) | test | transform | themselves | exact |
| `docs/PWA.md` (modify) | doc | n/a | its per-key stored-preference sections | exact |
| `scripts/signoff.mjs` (translation param) | utility | batch | itself | exact |
| `07-SIGNOFF` sheet (D-13) | doc | n/a | Phase 4/5 sign-off sheets under `.planning/phases/04-*`, `05-*` | role-match |

## Pattern Assignments

### `src/ui/translationStore.js` (store, CRUD) - analog `src/ui/graphicsStore.js` (lines 1-47)

Copy whole file. Changes: `GRAPHICS_KEY` becomes `TRANSLATION_KEY = 'ppp:translation'`, choices `['bsb','kjv','net']`, default `'net'` (D-06; default is never written). Keep the header comment shape (untrusted, strict, memory fallback, imports nothing).

```js
export const GRAPHICS_KEY = 'ppp:graphics';
export const GRAPHICS_CHOICES = ['auto', 'high', 'low', 'classic'];
const defaultStorage = () => { try { return globalThis.localStorage; } catch { return null; } };
export function createGraphicsStore({ storage } = {}) {
  const store = storage === undefined ? defaultStorage() : storage;
  let chosen;
  return {
    readGraphics() {
      if (chosen !== undefined) return chosen;
      try {
        if (!store) return 'auto';
        const value = store.getItem(GRAPHICS_KEY);
        return GRAPHICS_CHOICES.includes(value) ? value : 'auto';
      } catch { return 'auto'; }
    },
    writeGraphics(value) {
      if (!GRAPHICS_CHOICES.includes(value)) return;
      chosen = value;
      try { if (!store) return; store.setItem(GRAPHICS_KEY, value); } catch { /* memory holds */ }
    },
  };
}
```
Test: copy `src/ui/graphicsStore.test.js` (`memoryStorage`, `throwingStorage` helpers at its top); add a case that a stored `esv` reads as the default `net`.

### `src/ui/largeTextStore.js` and offline-note flag (store) - analog `src/ui/settingsStore.js` (lines 1-45)
Exact-string strictness: only `'on'` means on (stored `ppp:large`). Mirror `readMuted/writeMuted` as `readLarge/writeLarge`; same shape for `ppp:offline-note` (`readShown/writeShown`, only exact `'shown'`). `src/pwa/startHandoff.js:51,56,65` already carries `large: true` across an update reload (reads only exact `true`); keep compatible.

### `src/ui/offlineStore.js` online store (event-driven)
Use `subscribe / getSnapshot / getServerSnapshot` shape from `src/pwa/updates.js`:
```js
subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
getSnapshot: () => waiting || pendingReload,
getServerSnapshot: () => false,
```
Online store: snapshot `navigator.onLine`, server snapshot `true`, listen to `online`/`offline` on window; consumed with `useSyncExternalStore` (pattern at `App.jsx:83-93`). Inject `nav`/`win` as `createUpdateController({ reload, doc })` injects `doc`, so Vitest needs no browser.

### `src/ui/store.js` (modify) - append singletons beside graphics/names
```js
export const graphicsStore = typeof window !== 'undefined' ? createGraphicsStore() : createGraphicsStore({ storage: null });
export const namesStore = typeof window !== 'undefined' ? createNamesStore() : createNamesStore({ storage: null });
```
Add `translationStore`, `largeTextStore`, offline stores the same way (imports go in the block at lines 1-11).

### `src/layout/controls.jsx` `translationControl` - analog `graphicsControl` (lines 80-105 of the excerpt; function begins at `controls.jsx:80`)
Plain function returning an array `[label, group, helper, creditsButton]`. Copy structure:
```jsx
const labelId = `${idPrefix}-graphics-label`; const helpId = `${idPrefix}-graphics-help`;
return [
  <p key="label" id={labelId} style={{margin:0,fontSize:SIZE.body,fontWeight:400,lineHeight:1.5,color:TEXT,overflowWrap:"break-word"}}>{GRAPHICS.label}</p>,
  <div key="group" role="group" aria-labelledby={labelId} aria-describedby={helpId} data-graphics-group="" style={{display:"grid",gridTemplateColumns:`repeat(auto-fit, minmax(${u(88)}, 1fr))`,gap:u(8)}}>
    {Object.keys(GRAPHICS.options).map((k) => { const picked = choice === k;
      return (<button key={k} type="button" data-graphics-option={k} aria-pressed={picked ? "true" : "false"} disabled={disabled} onClick={() => onPick(k)} style={{minWidth:0,minHeight:u(44),... border:picked?`2px solid ${ACCENT}`:`1px solid ${TEXT_MUTED}`, ...}}>{GRAPHICS.options[k]}</button>); })}
  </div>,
  <p key="help" id={helpId} style={{margin:0,fontSize:SIZE.label,... color:TEXT_MUTED}}>{GRAPHICS.helper}</p>,
```
Rename data attributes (`data-translation-group`, `data-translation-option`), validate `value` with `Object.prototype.hasOwnProperty.call(...)` falling back to the default, three buttons (no esv). Strings come from new `copy.js` exports (copy-ownership tests forbid typing them elsewhere, comments included). UI-SPEC L77: new group wrapper uses 16u margin, not the shipped 12u. Add `controls.test.jsx` (Wave 0, no file today).

### `src/layout/setupScreen.jsx` and `playScreen.jsx` (modify)
Call sites to copy: `setupScreen.jsx:112` `{graphicsControl({value:ui.graphics,tier:ui.tier,idPrefix:"setup",disabled:applying,onPick:setGraphics})}`; `playScreen.jsx` settings sheet:
```jsx
<div style={{display:"flex",flexDirection:"column",gap:u(4),marginTop:u(12)}}>
  {graphicsControl({value:ui.graphics,tier:ui.tier,idPrefix:"settings",onPick:actions.onSetGraphics})}
</div>
```
Add `translationControl({... idPrefix:"setup"/"settings", onPick: setTranslation})` and a credits button wired to a sheet state. Setup must still fit 650px (note at `setupScreen.jsx:42`); recheck with `e2e/checks/overflow.mjs`/`setup.mjs`. Destructure new actions at `setupScreen.jsx:53`; update the header docs at L26-30.

### `src/layout/CreditsSheet.jsx` (component) - analog `src/layout/Sheet.jsx`
Props of `Sheet`: `{ name, title, variant, openerId, onClose, closeLabel, children, extra }`. Use `name="credits"`; use `openerId` of the credits button so focus returns. Body is scrolling (`BODY` style has `overflowY:'auto'`). Usage template (`playScreen.jsx:~201`):
```jsx
<Sheet name="settings" title={SETTINGS.title} variant={variant} openerId="settings-button" onClose={actions.onCloseSheet} closeLabel={PLAY.closeSheet} extra={dialogSound(ui,actions)}>
```
Link rows use `target="_blank" rel="noopener noreferrer"` and the `NeedsInternet` span. Copy test `Sheet.test.jsx` for the dialog test approach. Notice text lives in `copy.js` (UI-SPEC L293 drafted wording); sections: NET acknowledgment (netbible.com link), BSB courtesy credit, KJV patent note, one-line esv.org link-out.

### `src/layout/OfflineNote.jsx` (component, event-driven) - analog `BoardLoading` plate (`playScreen.jsx:36`) and `Handoff.jsx`
Small non-modal pill, `role="status"`/`aria-live="polite"`, fades by timer or tap, never over board or card. Component (not recorded-screen text run). Reduced-motion: use `motionStore`/`ui.reduced` as other fades do.

### `src/QuestionCard.jsx` (modify) - itself
Render points to change:
```jsx
// segments(), lines ~98-118
const label = citeLabel(id);
const cite = label ? <span style={{ fontSize: SIZE_LABEL, color: MUTED }}>{'(' + label + ')'}</span> : null;
if (seg.quote !== undefined) { if (!rec.quote) return cite ...; return (<Fragment key={i}>{'"' + rec.quote + '"'}{cite ? ' ' : null}{cite}</Fragment>); }
// verse block, lines ~280-283
<p style={BODY_TEXT}>{verse.quote}</p>
<p style={{ ...LABEL_TEXT, marginTop: u(4) }}>{citeLabel(card.deeper.verse)}</p>
```
Pass `translation` (and online flag) as a prop/context from App; read text from `verses[translation][loc]` instead of `rec.quote`. For NET the abbreviation is an anchor to `https://netbible.org` (netbible terms); add a "Read in context" anchor from the closed link table. Every external anchor gets `NeedsInternet`. Add `DifferenceNote` inside Go deeper beside `card.compare` block (`card.compare` block shows the sibling-block style: `marginTop: u(16), paddingTop: u(16), borderTop: DIVIDER`). Note straight quotes are added at the inline segment only; verse text stays exactly as published (D-03).

### `src/content/questions.js` (modify)
`citeLabel` today (lines ~760-764):
```js
export function citeLabel(citeId) {
  const { src, loc } = CITES[citeId];
  const { label, suffix } = SOURCES[src];
  return [label, loc].filter(Boolean).join(' ') + (suffix ? ' ' + suffix : '');
}
```
`SOURCES.bsb = { label: '', suffix: '(BSB)' }` (line ~25). Make the label translation-aware: add a `translation` parameter; suffix only after quoted words (Research Open Question 2: no suffix on the 42 cite-only records). Remove `quote` from `src:'bsb'` scripture records (words come from verse modules; one source of truth). BIB-06 prose rewrites at lines 1854, 3840/3844 and the other lines the neutral test reports go in the same plan as the D-13 sign-off sheet.

### `src/content/translations.js` (registry)
No exact analog. Follow `SOURCES` (plain frozen object keyed by id) and `GRAPHICS.options` (id to label). Shape per ARCHITECTURE.md: `{ id, abbr, name, link(book, chapter), licenseClass }` for `bsb|kjv|net`; DEFAULT = `'net'`. Link table per Research Item 4: `https://biblehub.com/bsb/<slug>/<n>.htm`, `https://ebible.org/kjv/<CODE><nn>.htm`, `https://netbible.org/bible/<Book+Name>+<n>` (Psalm to Psalms); esv.org chapter link lives only in the credits link-out. Book table of 28 books x 3 patterns tested offline (shape only).

### `scripts/fetch-verses.mjs` (dev script) - analog `scripts/fetch-sources.mjs`
Copy: node built-ins only, host allow-list (`const ALLOWED_HOSTS = new Set([...])` at line 20), `USER_AGENT` constant (line 22), pinned table, fold from `../src/test-utils/sources.js`, downloads untrusted and read as text only (header rule), extractor ids like `bsb-tsv-v1` (reuse BSB extract from `sources/extracts/bsb.json`). Allow-list for this script: `bereanbible.com` (existing), `labs.bible.org`, `ebible.org`, `bible.helloao.org`, `bible-api.com`. No ESV host, no key, no `Authorization` header. Writes provenance `meta = { source, url, retrievedAt, method, edition }`. Normalisation facts (USFM strip without eating following space, NET trim and "Psalms"->"Psalm", skeleton compare `/[^a-z0-9]/g`) are in RESEARCH Item 1.

### Verse modules `src/content/verses/{bsb,kjv,net}.js`
Shape per RESEARCH: `export const meta = {...}; export const verses = { 'Romans 9:22': '...' };` keyed by the existing `loc` strings (book "Psalm"). Statically imported (RESEARCH Item 7) so the existing glob precaches them. README restating terms and the MIT exclusion (pattern: "The project license does not cover the excerpts" in `sources/README.md`). 99 refs each.

### Content tests - analogs `src/content/verify.test.js`, `sourceScan.test.js`, `questions.test.js`
- `verses.coverage.test.js`: every `loc` from `CITES` (src `bsb`, 99 distinct) present in all three stores; no empty text or markers (`{{`, `\w`, `|strong`).
- `verses.caps.test.js`: NET (policy) and KJV: verses at most 500, per-book under half by verses and bytes, share of work under 25% (self margin 15%). Messages must not print verse text. No ESV test (D-21).
- `verses.crosscheck.test.js`: hermetic; recompute skeleton SHA-256 (`node:crypto`) and compare to `scripts/verses/crosscheck.json`; NET `edition-drift` list is exactly the 8 named refs.
- `differences.test.js`: each quoted phrase of the three notes (Acts 13:48, Romans 9:22, 1 Timothy 2:4) appears in that translation's stored verse (BSB, KJV, NET).
- `translationNeutral.test.js`: N-gram (5 words, stop-word rule) echo test over prose in `QUESTIONS` and `POOL` against the three stores; named exception list with reasons.
- Update existing BSB-assuming tests: `src/test-utils/verify.js:199-282` (V4-V6), `contentRules.js:147`, `questions.test.js:157-161,890-981`, `pool.test.js:632`, `QuestionCard.test.jsx:196-197` ("Acts 27:31 (BSB)").

### `src/pwa/updates.js` (modify) - itself, `start(registerSW)` lines 28-45
```js
start(registerSW) {
  updateSW = registerSW({
    onNeedRefresh() { waiting = true; emit(); },
    onNeedReload() { if (safeToReload) { doReload(); } else { pendingReload = true; emit(); } },
    onRegisteredSW(_url, reg) { registration = reg ?? null; },
  });
},
```
Add `onOfflineReady() { offlineReady = true; emit(); }`, and a controller-at-load path (`nav.serviceWorker?.controller` non-null means ready) so returning players see the note (RESEARCH Pitfall 4). Inject `nav` like `doc`. Extend `updates.test.js` with a fake `registerSW` calling `onOfflineReady` and a fake `nav.serviceWorker.controller`. `src/main.jsx` is the only importer of the real `virtual:pwa-register`.

### `vite.config.js` (modify), lines 45-46
```js
// woff2 joins the precache ...
workbox: { cleanupOutdatedCaches: true, globPatterns: ['**/*.{js,css,html,woff2}'] },
```
Add `includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png']` to the `VitePWA` options (both files are in `public/`, tracked). Do not rename `sw.js`, no `clientsClaim` (docs/PWA.md rules 1, 3, 4).

### `src/build-output.test.js` (modify)
- `ALLOWED_URL_TEXT` (lines 165-173): add each new host deliberately (`https://www.esv.org/`, `https://netbible.org`, `https://netbible.com`, `http://netbible.com`, `https://biblehub.com/bsb/`, `https://ebible.org/kjv/`, `https://berean.bible`, `https://bereanbible.com`); keep `FORBIDDEN_HOSTS`.
- Precache test (L185-192): add `favicon.svg` and `apple-touch-icon-180x180.png` to the required listed set via `precacheUrls()`.
- Quote-in-bundle test (L266-280): `const quotes = new Set(Object.values(CITES).filter(c => typeof c.quote === 'string').map(c => fold(c.quote)))` must read the verse stores instead (RESEARCH Pitfall 3).
- Add a key-leak scan (`api.esv.org`, `Authorization`, `Token ` absent from `src`, `scripts`, `dist`).

### `e2e/` - analogs `e2e/lib/harness.mjs:103-126`, `e2e/checks/two-deploy.mjs`, `large-text.mjs`
Harness pin pattern:
```js
if (sessionStorage.getItem('ppp-e2e-graphics-pinned')) return;
sessionStorage.setItem('ppp-e2e-graphics-pinned', '1');
if (choice === 'auto') localStorage.removeItem('ppp:graphics'); else localStorage.setItem('ppp:graphics', choice);
```
Add the same init-script pin for `ppp:translation` (default `bsb` for existing groups so baselines hold; new groups see NET). `offline.mjs`: `openPage(ctx,'laptop',{serviceWorkers:'allow'})`, wait for controller as in `two-deploy.mjs`, then `context.setOffline(true)`; check play, all three switches, credits, "(needs internet)" label, one-time note. `translation.mjs` and a reload case in `large-text.mjs` for persistence. `e2e/checks/large-text.mjs` imports copy strings from `../../src/content/copy.js`; do the same.

## Shared Patterns

### Strict untrusted `ppp:` storage
**Source:** `src/ui/graphicsStore.js`, `src/ui/settingsStore.js`. **Apply to:** translation, large text, offline-note stores. Exact-match validation, memory fallback, every storage call in try/catch, module imports nothing, default never written. Document each key in `docs/PWA.md` using the existing per-key sections.

### Copy ownership
**Source:** `src/content/copy.js` (`SETTINGS`, `GRAPHICS` at ~L186-205). **Apply to:** all new UI strings (picker label/options/helper, credits notices, "(needs internet)", offline note, difference notes). Sentence case, ASCII quotes, no em-dashes, no exclamation marks, ACC-06/07/08. Never type owned phrases in `src/layout`, `src/ui`, `App.jsx` (comments included). Legal notices and verse text are the only non-ASCII exceptions.

### Style tokens
**Source:** `src/ui/tokens.js` via `src/ui/styleScan.test.js`. **Apply to:** every new component: only token colors, `fontWeight` 400/700, the four `SIZE` values, `u()` spacing on the declared scale, `RADIUS.button`/`panel`.

### External links
**Apply to:** credits, verse labels, read-in-context. `target="_blank" rel="noopener noreferrer"`, `href` only from the closed translation/book table, `NeedsInternet` span "(needs internet)" while offline, link never hidden. Verse text and abbreviation never hidden offline.

### Presentation state, not game state
**Source:** `graphics` at `App.jsx:51` (`useState(()=>graphicsStore.readGraphics())`) and `setGraphics` at `App.jsx:166`. **Apply to:** translation (`useState(()=>translationStore.readTranslation())`, setter writes then re-reads) and Large text (replace `useState(false)` at `App.jsx:46` with a stored read; keep `toggleLarge` writing the store). Add both to the `ui` object at `App.jsx:120`; pass actions through `setupScreen`/`playScreen` calls at L203/L206. Never dispatch into the reducer (frozen deck contract).

### Dev-script safety
**Source:** `scripts/fetch-sources.mjs` header. Host allow-list, UA constant, downloads extracted into a fresh empty temp dir and read as text only, no new npm dependency (`tar -xf` or `node:zlib` for the KJV zip).

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `src/content/verses/*.js` content itself | data | generated | No committed per-translation verse stores exist; only `sources/extracts/bsb.json` (BSB, JSON, not a JS module) |
| `scripts/verses/crosscheck.json` (skeleton hashes) | data | batch | New design (RESEARCH A8); nearest is the `rawSha256` registry in `sources/` but nothing hashes per verse |
| Online/offline store | store | event-driven | No existing `navigator.onLine` listener; use the `updates.js` subscribe shape and `useSyncExternalStore` pattern at `App.jsx:83-93` |

## Caveats for the planner
- RESEARCH says the four EB Garamond woff2 files are already precached (17 entries), so no font plan is needed; the real gap is the two icons. Correct the stale "four missing" text in `docs/PWA.md` (rule 6 and the "fontMissesOffline" mention).
- RESEARCH Item 9: no partial BSB quotes exist; D-02 widening is a no-op (Ephesians 2:8 ends at its own verse break). No work except tests.
- RESEARCH Open Question 3 (BSB reader link = biblehub.com/bsb) and the KJV UK note wording still need user confirmation at the D-13 sheet.
- Phase 6.1 must ship first (D-17); keep e2e baselines on BSB through the harness pin until the new groups run.

## Metadata

**Analog search scope:** `src/ui`, `src/pwa`, `src/layout`, `src/content`, `src/QuestionCard.jsx`, `src/App.jsx`, `scripts`, `e2e`, `vite.config.js`, `src/build-output.test.js`
**Files scanned:** about 30 read in full or by range; tracked-file list checked with `git ls-files`
**Pattern extraction date:** 2026-12-19
