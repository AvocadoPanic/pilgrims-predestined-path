---
phase: 07-your-translation-even-offline
reviewed: 2026-12-20T00:00:00Z
depth: standard
files_reviewed: 65
files_reviewed_list:
  - docs/PWA.md
  - e2e/checks/bible-signoff.mjs
  - e2e/checks/contrast.mjs
  - e2e/checks/large-text.mjs
  - e2e/checks/live-update.mjs
  - e2e/checks/offline.mjs
  - e2e/checks/overflow.mjs
  - e2e/checks/setup.mjs
  - e2e/checks/translation.mjs
  - e2e/checks/two-deploy.mjs
  - e2e/lib/harness.mjs
  - e2e/run.mjs
  - scripts/fetch-verses.mjs
  - src/App.characterization.test.jsx
  - src/App.flow.test.jsx
  - src/App.jsx
  - src/QuestionCard.allCards.test.jsx
  - src/QuestionCard.jsx
  - src/QuestionCard.test.jsx
  - src/build-output.test.js
  - src/content/copy.js
  - src/content/copy.test.js
  - src/content/differences.test.js
  - src/content/pool.test.js
  - src/content/questions.js
  - src/content/questions.test.js
  - src/content/sourceScan.test.js
  - src/content/translationNeutral.test.js
  - src/content/translations.js
  - src/content/translations.test.js
  - src/content/verify.test.js
  - src/content/verses.caps.test.js
  - src/content/verses.coverage.test.js
  - src/content/verses.crosscheck.test.js
  - src/content/verses/README.md
  - src/content/verses/books.js
  - src/content/wordingSignoff.test.js
  - src/layout/CreditsSheet.jsx
  - src/layout/CreditsSheet.test.jsx
  - src/layout/NeedsInternet.jsx
  - src/layout/OfflineNote.jsx
  - src/layout/OfflineNote.test.jsx
  - src/layout/controls.jsx
  - src/layout/controls.test.jsx
  - src/layout/playScreen.jsx
  - src/layout/playScreen.test.jsx
  - src/layout/setupScreen.jsx
  - src/layout/setupScreen.test.jsx
  - src/layout/shell.js
  - src/layout/shell.test.jsx
  - src/pwa/store.js
  - src/pwa/updates.js
  - src/pwa/updates.test.js
  - src/test-utils/hookHarness.js
  - src/test-utils/verseCaps.js
  - src/ui/largeTextStore.js
  - src/ui/largeTextStore.test.js
  - src/ui/offlineNoteStore.js
  - src/ui/offlineNoteStore.test.js
  - src/ui/onlineStore.js
  - src/ui/onlineStore.test.js
  - src/ui/store.js
  - src/ui/translationStore.js
  - src/ui/translationStore.test.js
  - vite.config.js
findings:
  critical: 0
  warning: 4
  info: 7
  total: 11
  necessity: 2
status: issues_found
---

# Phase 7: Code Review Report

**Reviewed:** 2026-12-20
**Depth:** standard
**Files Reviewed:** 65
**Status:** issues_found

## Summary

Phase 7 adds the three-translation verse stores, the picker and credits sheet, the one-time offline note, the online label, and persistence for Large text. I read every non-test source file in full and the Phase 7 diff of each e2e check, then ran `npx vitest run` (85 files, 2917 tests passed, 1 skipped).

The shipped app code is in good shape. Every external anchor carries `rel="noopener noreferrer"`. Every href comes from a closed table (`readLink`, `CREDIT_LINKS`, `NET_LINK`, `ESV_LINK`), and every stored value is compared with strict equality, so no localStorage value can reach the UI or a link. No storage call can throw. The hook order in `App.jsx` is stable, and the offline-note effect is idempotent under StrictMode because the flag is written before the state is set. I found no correctness or security defect in `src/` that I would call a blocker.

The defects are in the dev tooling and the e2e checks. A release check in `live-update.mjs` will fail on its next run no matter what is deployed. The verse fetch script claims a host allowlist it does not enforce, and a partial run leaves `books.js` without the NET byte table. A deploy-gating unit test reads a file inside a phase directory that `/gsd-cleanup` archives. There is also an import cycle across four e2e check modules.

No structural (fallow) findings were provided.

## Warnings

### WR-01: live-update check asserts build A is the 6.1 build, so it fails on every future release run

**File:** `e2e/checks/live-update.mjs:235-238`
**Issue:** The new check `page 2: build A is the 6.1 build (data-graphics on the root, no data-translation)` requires `translationOnA === null`. That holds only while the live site is the pre-Phase 7 build. Phase 7 has been released (the recent commit "docs(07-17): complete release plan (Phase 7 pushed, live check ok)"), so on the next release the live build A is a Phase 7 build. Its root carries `data-translation`, and this check fails. The group hard-fails on a correct deploy, so the release gate is red until someone edits the file. The same one-shot assumption is repeated in the header comment (step g, "Build A (6.1)").
**Fix:** Drop the negative assertion. Keep the marker check that stays true for any B (`report.page2.translation !== null` after the reload). If a pre/post-Phase 7 upgrade check is still wanted, gate it on a flag such as `--expect-a-pre-phase7`, or read the marker from A and require only that B's marker is present.

```js
// A may be any earlier build; record what it shows, assert only what is always true of B.
report.page2.graphicsOnA = await rootAttr(page2, 'data-graphics');
report.page2.translationOnA = await rootAttr(page2, 'data-translation');
// (no check on translationOnA)
```

### WR-02: fetch-verses.mjs host allowlist is checked after the request and on only one of five fetch paths

**File:** `scripts/fetch-verses.mjs:96-107, 263, 398, 421`
**Issue:** The header says "A host outside ALLOWED_HOSTS throws." In `download()` the check `assertAllowed(res.url)` runs after `fetch` has already followed any redirect, so the request to a disallowed host has been made. The `catch` then swallows the "host not allowed" error, because it is not an `HTTP nnn` message, and falls through to `getViaResolver(url)`. The failure is hidden behind a different error (a redirect status reported as `HTTP 301`). `fetchNet`, `secondBsb` and `secondKjv` call `fetch` directly, check only the initial URL, and never look at `res.url`. A redirect from `labs.bible.org`, `bible.helloao.org` or `bible-api.com` would be followed anywhere. The data is hashed or written through `JSON.stringify`, so this is not remote code execution. The stated guarantee is not what the code does, though, and it matters for a script whose whole claim is that downloads are untrusted.
**Fix:** Make redirects explicit and rethrow allowlist errors.

```js
const res = await fetch(url, { headers, redirect: 'manual' });
if (res.status >= 300 && res.status < 400) {
  const next = new URL(res.headers.get('location'), url).href;
  assertAllowed(next);
  // follow at most one hop, re-checking each hop
}
```

Route all five call sites through one `get(url)` helper. In `download`, rethrow errors that start with `host not allowed` instead of falling back to the resolver.

### WR-03: A partial or failed fetch run rewrites books.js without the NET byte table

**File:** `scripts/fetch-verses.mjs:351, 505-506, 509`
**Issue:** `writeBooks` emits `BOOK_BYTES` only for ids whose `bytesBy[id]` is truthy (`ids = [...].filter((id) => bytesBy[id])`). `main()` calls it as `writeBooks(kjv.counts, { bsb, kjv })` as soon as BSB and KJV are fetched, before the NET fetch and before the cross-check that supplies the NET totals. Two real paths leave the committed tree broken:
1. `node scripts/fetch-verses.mjs bsb kjv` (a documented usage form). It rewrites `books.js` with no `BOOK_BYTES.net` and skips the cross-check (`ids.length !== 3`). `verses.caps.test.js` then runs `capOffenders` with `bytes: undefined` for `net` and throws a TypeError.
2. The full run when `labs.bible.org` answers 403 (`NET_API_BLOCKED`, which the file's own comments say has happened). `bsb.js`, `kjv.js` and `books.js` are already overwritten, `net.js` is stale, and the run exits 1.

The README tells the owner to regenerate, so this will be hit.
**Fix:** Keep the existing NET totals when the run does not produce new ones, and write all outputs at the end of a successful run.

```js
const prev = await loadModule('src/content/verses/books.js');
writeBooks(kjv.counts, { bsb: bsb.bytes, kjv: kjv.bytes, net: bytesBy.net ?? prev.BOOK_BYTES.net });
```

Better still, collect results in memory and write every file only after the last fetch succeeds.

### WR-04: A deploy-gating unit test reads a file inside a phase directory that /gsd-cleanup moves

**File:** `src/content/wordingSignoff.test.js:14` (same pattern already in `src/content/signoff.test.js`)
**Issue:** `npm test` is step 5 of `.github/workflows/deploy.yml`, and this test calls `readFileSync` on `.planning/phases/07-your-translation-even-offline/07-WORDING-SIGNOFF.md`. The workflow's `paths-ignore: '.planning/**'` means a push that only moves the planning files does not run CI. The next push that touches code does, and it fails at test time with ENOENT once `/gsd-cleanup` (or any manual archive) has moved the phase directory. The deploy is blocked by a documentation reorganisation. The test is otherwise valuable, because it proves that what the user approved is what ships.
**Fix:** Either copy the approved sheet to a stable, non-phase location the test owns (for example `src/content/__fixtures__/wording-signoff.md`, regenerated when the sheet closes), or make the test skip with an explicit message when the file is absent and keep a separate always-run check on the shipped strings. Whichever you pick, record the dependency in the phase-archival step so the move is not silent.

## Info

### IN-01: Circular import chain across e2e check modules

**File:** `e2e/checks/contrast.mjs:47`, `e2e/checks/bible-signoff.mjs:30`, `e2e/checks/offline.mjs:30`, `e2e/checks/two-deploy.mjs:29`
**Issue:** `contrast.mjs` imports `bible-signoff.mjs`, which imports `offline.mjs`, which imports `two-deploy.mjs`, which imports `contrast.mjs`. It works today only because every cross-module use is inside a function body, called after all four modules have evaluated. A top-level use of any imported binding (a `const` computed from an import, a default export called at load time) would hit a TDZ error that depends on which group `run.mjs` loads first.
**Fix:** Move the shared helpers (`walk`, `waitForWorker`, `readBlock`, `findCardGame`, `deeperRefs`, `replay`, `openDeeper`) into `e2e/lib/` modules. The check files then import only from `lib/`.

### IN-02: deeperRefs is copied into three files, and the e2e copies decide which cards get tested

**File:** `src/QuestionCard.jsx:238`, `e2e/checks/bible-signoff.mjs:91`, `e2e/checks/overflow.mjs:755`
**Issue:** The card's rule for which "Where translations differ" notes show is duplicated by hand in two e2e files, which use it to pick the cards the checks run on (`diffNoteKey`, `findCardGame`). If the card's rule changes, for example to also scan `quiz.options[].note`, the e2e selectors keep selecting the old set and still pass. The comments say "as the card itself decides", which is the drift risk stated as a promise.
**Fix:** Move `deeperRefs` and `differenceNotes` to `src/content/` (for example `differences.js`), export them, and import them in the card and in both e2e files.

### IN-03: NET label link has the accessible name "(NET)" with no purpose or new-tab notice

**File:** `src/QuestionCard.jsx:107-115`
**Issue:** The NET designation is an `<a target="_blank">` whose only text is "(NET)". Out of context, a screen reader's links list reads a bare "(NET)", with no destination (netbible.org) and no sign that it opens a new tab. The "Read in context" link next to it does carry a descriptive `aria-label`. The credits-sheet links open new tabs the same way.
**Fix:** Give the NET label `aria-label={BIBLE.netLinkName}` (for example "NET Bible, netbible.org, opens in a new tab") and keep the visible text "(NET)", which the aria-label contains (WCAG 2.5.3).

### IN-04: Source-text assertions in App.flow.test.jsx pin formatting, not behavior

**File:** `src/App.flow.test.jsx` (the test "the handoff mount effect and the toggle both go through the one setter that writes the store")
**Issue:** The test reads `App.jsx` as text and asserts that a line containing `const setLarge=` contains `largeTextStore.writeLarge(`, and that `toggleLarge` does not contain `setLarge(v=>`. A harmless reformat (a line break, a rename, an arrow-function style change) fails it, while a real regression that goes through a different path would not. The comment says the hook harness runs no effects, which is why it was written this way.
**Fix:** Drive the mount effect through a real renderer (react-dom test render with the pwa store mocked, as the other tests already mock) and assert on the stored value after a handoff start. Remove the source-grep test.

### IN-05: Smaller e2e and tooling nits

**File:** `e2e/checks/two-deploy.mjs:529`, `scripts/fetch-verses.mjs:205`, `scripts/fetch-verses.mjs:55`, `src/content/verses.caps.test.js:33`
**Issue:** Four small items.
- The variable `kjvBefore` holds the "NET is pressed" result, so a later reader will assume it is about the KJV.
- The BOM-stripping regex in `fetchBsb` (line 205) contains a literal invisible U+FEFF character, which editors and diffs hide and which tripped a scanner on this read.
- `cardRefs()` hard-codes `99` distinct references, so adding or removing one card citation stops the script with a message that gives no hint where to change the number. The same constant is repeated in `build-output.test.js` and `verses.caps.test.js`.
- `verses.caps.test.js` writes a `console.log` on every run.

**Fix:** Rename the variable to `netPressed`. Write the BOM as `/^/`. Derive the expected count from `CITES` in one exported constant that the script and the tests share. Drop the `console.log` or guard it behind an env flag.

### IN-06: Impossible-state guard (necessity): translation ids are re-validated at four internal layers

**File:** `src/QuestionCard.jsx:297`, `src/layout/controls.jsx:152`, `src/content/translations.js:39-43, 111-117`
**Category:** necessity
**Issue:** `QuestionView` normalises its `translation` prop with `isTranslation(translationProp) ? ... : DEFAULT_TRANSLATION`, `translationControl` does the same for `value`, and `verseText` and `readLink` each re-check `isTranslation(id)`. The only producer of that value in the running app is `translationStore.readTranslation()` (`src/ui/translationStore.js:30-37`), which returns only a stored value that already passed `isTranslation`, or `DEFAULT_TRANSLATION`. `App.jsx:52` and `:186` feed state from that return value alone, and `playScreen.jsx:254` passes it through unchanged. The input crosses a trust boundary once (localStorage), and the store is that boundary, so the inner checks guard a state the store makes impossible. The guards at the store boundary are correct and must stay. The exported `verseText` and `readLink` are public helpers that the e2e scripts also call, so some tolerance there is reasonable; this rests on judgment, not on a proof that nothing else calls them.
**Fix:** Keep the check in `translationStore` and in the two lookup helpers if you want them tolerant. Remove it from `QuestionView` and `translationControl`, and state the invariant in the `QuestionCard` prop comment.

### IN-07: Impossible-state guard (necessity): callback typeof checks for props App always supplies

**File:** `src/layout/controls.jsx:168`, `src/layout/setupScreen.jsx` (`onOpenCredits` wrapper in `translationBlock`), `src/layout/playScreen.jsx:234`, `src/layout/OfflineNote.jsx:50, 60`
**Category:** necessity
**Issue:** Each handler is wrapped as `if (typeof onX === 'function') onX(...)`. The only caller, `App.jsx:236` and `:239`, always passes `onOpenCredits`, `onCloseCredits` and `onOfflineNoteDone` as functions, and `OfflineNote` is rendered only from those two screens. The guards exist so tests and the hook harness can call the builders without a full `actions` object. That makes this a convenience for test setup, not defence against a real state. It rests on judgment because I did not check every test that omits these actions.
**Fix:** Have the test helpers pass no-op handlers and remove the typeof branches, or keep them and say in one comment that they are a test-harness allowance.

---

_Reviewed: 2026-12-20_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
