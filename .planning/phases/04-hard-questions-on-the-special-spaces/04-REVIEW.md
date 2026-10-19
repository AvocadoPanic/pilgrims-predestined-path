---
phase: 04-hard-questions-on-the-special-spaces
reviewed: 2026-10-18T23:00:00Z
depth: standard
files_reviewed: 21
files_reviewed_list:
  - src/QuestionCard.jsx
  - src/App.jsx
  - src/game/engine.js
  - src/content/questions.js
  - src/content/copy.js
  - src/test-utils/verify.js
  - src/test-utils/sources.js
  - src/test-utils/contentRules.js
  - src/test-utils/readability.js
  - scripts/fetch-sources.mjs
  - scripts/signoff.mjs
  - package.json
  - src/QuestionCard.test.jsx
  - src/content/questions.test.js
  - src/content/verify.test.js
  - src/content/copy.test.js
  - src/game/engine.test.js
  - src/game/engine.replay.test.js
  - src/App.flow.test.jsx
  - src/App.characterization.test.jsx
  - src/build-output.test.js
findings:
  critical: 0
  warning: 4
  info: 8
  total: 12
status: issues_found
---

# Phase 4: Code Review Report

**Reviewed:** 2026-10-18
**Depth:** standard
**Files Reviewed:** 21
**Status:** issues_found

## Summary

Scope was the Phase 4 diff (4968da9 to HEAD). Card wording and theology were out of scope per the brief; this review covers code behaviour, test strength, security and maintainability.

The reducer change is sound. I traced every branch of `draw`, `continueQuestion` and `next` in `src/game/engine.js`: a stillTrapped draw never opens a card, a win never opens a card, a shortcut hop happens only on CONTINUE, the shortcut destinations 60 and 97 are plain spaces (verified in `src/game/board.js`), and `next` refuses to run while a card is open. The engine tests pin these cases with real assertions. No injection, XSS, secret or path-traversal problem was found: card text is rendered as React text children only, the fetch script has an https host allowlist, `redirect: 'error'`, a fresh temp directory and a `safeId` filter, and downloads are never evaluated.

No blockers. The four warnings are: a confirmed ARIA defect that a test locks in, an untested dialog shell, no automated gate tying the approved sign-off sheets to shipped content, and a syllable counter that systematically undercounts (so the reading-level gate is weaker than it looks).

The UI audit's dangling `aria-controls` finding is **confirmed** (WR-01).

## Warnings

### WR-01: `aria-controls` points at an element that does not exist while the panel is collapsed (confirmed), and a test asserts it

**File:** `src/QuestionCard.jsx:126-127` (target at `:131-132`); locked in by `src/QuestionCard.test.jsx:69-70`
**Issue:** The toggle button is rendered whenever `revealed` is true and always carries `aria-controls={deeperId}`. The element with `id={deeperId}` is rendered only when `revealed && deeperOpen`. In the `revealed` (collapsed) state the reference dangles. The test at `QuestionCard.test.jsx:69` asserts `aria-controls="q-deeper-103"` and the very next line (`:70`) asserts that `id="q-deeper-103"` is absent, so the test pins the defect instead of catching it. Whether a given checker or screen reader tolerates a missing IDREF when `aria-expanded="false"` varies; I did not verify any specific tool, so treat the severity as a low-impact ARIA validity defect, not a proven user-facing failure.
**Fix:** Emit the attribute only when the target exists, and update the test to match:
```jsx
<button type="button" onClick={onToggleDeeper}
  aria-expanded={deeperOpen ? 'true' : 'false'}
  aria-controls={deeperOpen ? deeperId : undefined}
  style={{ ...SECONDARY_BUTTON, marginTop: '16px' }}>
```
and in the test, expect `not.toContain('aria-controls')` for the collapsed state and `toContain('aria-controls="q-deeper-103"')` plus `id="q-deeper-103"` for the open state. (Alternative: always render the panel wrapper with the `hidden` attribute.)

### WR-02: The dialog shell's behaviour has no test at all

**File:** `src/QuestionCard.jsx:167-221`, `src/QuestionCard.test.jsx:236-255`
**Issue:** Every shell test uses `renderToString`, which never runs effects or event handlers. Nothing exercises: `showModal()` being called on mount (`:177-184`), `onCancel` preventing Escape (`:191`), `onClose` re-opening a dialog the browser closed (`:192-195`, the Chrome double-Escape case), the `sent` ref making Continue fire exactly once (`:197-201`), or the focus move to the answer after reveal (`:186-188`). These are the behaviours the file's own comments say keep the game from stalling ("the game would wait for nothing"), and a regression in any of them would pass the whole suite. `App.flow.test.jsx` calls `continueTurn` directly (`:83-98`), bypassing `settle`, and the characterization test calls `onContinue()` alone, so neither covers the guard.
**Fix:** Add a small effect-level test for the shell (jsdom or a hand-rolled `dialog` stub with `showModal`, `open`, and dispatchable `cancel` and `close` events): assert `showModal` is called once, a `cancel` event has `defaultPrevented` true, a `close` event with `open` false calls `showModal` again, two clicks on Continue call `onContinue` and `onNext` once each, and revealing moves `document.activeElement` to the answer paragraph.

### WR-03: Nothing in CI ties the approved sign-off sheets to the shipped card text

**File:** `scripts/signoff.mjs:554-601` (`run`, `--check`), `.github/workflows/deploy.yml:34-36`, `package.json:8-17`
**Issue:** The sheets are regenerated from `questions.js` and `copy.js`, and `--check` is the only thing that detects that approved wording has since changed. No test and no CI step runs it (grep of `src/`, `package.json` and the workflow finds no caller; CI runs `npm test` and `npm run build` only). I ran all four `--check` commands now and they report "up to date", so there is no live drift, but the project's core value ("approved at sign-off, with checkable citations") can be broken by any later edit with every check green. Separately, running `node scripts/signoff.mjs <batch>` without `--check` rewrites the generated region of an already-approved sheet (`:598`) with no refusal when its Status line says approved, so the evidence of what the user approved can be overwritten by a routine regenerate.
**Fix:** Add a vitest case that calls `run([batch, '--check'])` for each key of `BATCHES` and expects 0 (the module is import-safe: the main-guard at `:603-607` prevents execution on import). Optionally have the write path refuse when the file's Status line is not `awaiting sign-off`.

### WR-04: The syllable counter systematically undercounts, so the grade-8 gate is weaker than the tests imply

**File:** `src/test-utils/readability.js:44-54`, `src/test-utils/readability.test.js:128-131`
**Issue:** `heuristicSyllables` counts vowel groups, so every hiatus pair collapses to one syllable. I ran it against 115 ordinary words with dictionary counts; 25 were wrong and 24 of those 25 were undercounts: create 2->1, created 3->2, creating 3->2, science 2->1, quiet 2->1, serious 3->2, various 3->2, spiritual 4->3, really 3->2, actually 4->3, society 4->3, theology 4->3, piety 3->2, lion 2->1, trial 2->1, poem 2->1, Noah 2->1, Christians 3->2. Undercounting lowers the Flesch-Kincaid grade, which is the direction that lets an over-limit line pass. The only accuracy test (`readability.test.js:128-131`) requires 80 percent on a 40-word list that excludes the overridden words, so a 20 percent error rate is accepted by design. The sign-off sheets print "grade 7.4" style numbers to one decimal (`signoff.mjs:231`), which implies precision the counter does not have. Also `words()` (`readability.js:13`) matches ASCII letters only, so an accented word splits into fragments.
Impact today is bounded: I recomputed every quip and answer with a crude +1 for common hiatus patterns and the maximum moved from 7.01 to 7.37, so no live card crosses 8.0. This is a latent gate weakness, not a live breach.
**Fix:** Add hiatus rules (`ia`, `io` before `u`, `eo`, `ua`, `eat(e|ed|ing)`, `iet`, `oe`), add the miscounted words above to the gold list and OVERRIDES, and raise the ordinary-word threshold toward 95 percent. Match letters with `\p{L}` in `words()`.

## Info

### IN-01: Comment says ANCHORS "ships in the bundle"; it does not

**File:** `src/test-utils/verify.js:397`
**Issue:** The V11 header says the ANCHORS table "ships in the bundle". `App.jsx` imports named exports from `copy.js` and never `ANCHORS`, so it is tree-shaken. The local `dist/assets/index-DFLLpiTF.js` (built 2026-10-18, after the cards landed, and containing the card text) has zero occurrences of `Remonstrance Art` and of `tulip.T`. The check is still worth having, but the stated reason is wrong and it points reviewers at a risk that does not exist.
**Fix:** Reword to "ANCHORS is never rendered or imported by the app; it documents what the shipped lines rest on."

### IN-02: Dead and speculative code

**File:** `scripts/fetch-sources.mjs:964` and `:728`; `src/test-utils/contentRules.js:198-200`
**Issue:** The "manual records are kept as they are" branch (`entry.manual === true`) has no user: `sources/registry.json` contains no `manual` key and the Catechism is produced by `extractCcc`, not kept manually. `stats: { paragraphsFound: 5 }` is a hard-coded constant, not a count. `'trent-canons'` in `TRADITION_SOURCES` names a registry id that does not exist.
**Fix:** Remove the manual branch and `trent-canons`; return `paragraphsFound: 5 - missing.length` or drop the field.

### IN-03: The same helpers are written three or four times

**File:** `src/QuestionCard.jsx:38-40`, `src/content/copy.js:53-55`, `scripts/signoff.mjs:233-235` (space record lookup); `src/test-utils/verify.js:16-20` and `src/test-utils/contentRules.js:121-125` (`isIsoDate`); `verify.js:25-48` and `contentRules.js:223-241` (`paragraphsOf`, plain-string walk)
**Issue:** Three copies of the named/dot/shortcut/landmark lookup, two of the ISO date check and two of the card walkers. They have already diverged slightly (verify's `paragraphsOf` returns both bodies, contentRules' takes a name). A future space category added to one will be missed in the others.
**Fix:** Export `specialAt` from `copy.js` and import it in `QuestionCard.jsx` and `signoff.mjs`; move `isIsoDate` and the card walkers into one test-utils module.

### IN-04: The bundle-leak test checks only a 60-character prefix and can mis-fire on long quotes

**File:** `src/build-output.test.js:197-201`
**Issue:** For each stored section the test looks for the first 60 folded characters in the built files, so text from later in a section cannot be detected. The exemption (`quotes.has(fold(s.text))`) applies only when a shipped quote equals the whole section; a shipped quote of 60 or more characters that begins at the start of its section but is not the whole section would fail the build spuriously. Neither is true of the current content (the test passes), so this is latent in both directions.
**Fix:** Exempt a section when its 60-character head is a prefix of any shipped quote, and test several windows (for example the head, middle and tail) instead of the head only.

### IN-05: `matchQuote` has no minimum run length and does not police ellipsis omissions

**File:** `src/test-utils/sources.js:35-50`, `src/test-utils/verify.js:161-168`
**Issue:** A run only needs a letter or digit and an in-order substring match, so a one-word run such as `God` verifies against any section that contains it, and runs joined by ` ... ` can drop a negation between them. I checked `CITES`: no quote currently uses an ellipsis and none is three words or fewer, so nothing is wrong today. The 40-word cap in V8 is the only other bound.
**Fix:** Require each run to be at least 3 words (or 15 characters), and flag any ellipsis for explicit sign-off listing.

### IN-06: Source refresh script has no request timeout or size cap, and extractors are untested

**File:** `scripts/fetch-sources.mjs:890-892`, `:216-217`, `:238-779`
**Issue:** `fetch` has no `AbortSignal.timeout` and the body is read whole with `arrayBuffer()`, so a stalled or oversized response hangs or exhausts memory in a manual tool. `decodeEntities` calls `String.fromCodePoint(parseInt(...))`, which throws `RangeError` for a numeric entity above 0x10FFFF in hostile or corrupt input. The twelve exported `extract*` functions have no unit tests (no test imports the script), so the evidence the quote gate relies on is verified only by the manual KNOWN-answer runs.
**Fix:** Pass `signal: AbortSignal.timeout(60_000)`, reject a `content-length` over a few MB, guard the code point (`cp <= 0x10ffff ? String.fromCodePoint(cp) : ''`), and add fixture-based tests for at least `extractWcf` and `extractDort`.

### IN-07: Fixed-height and `showModal` fallbacks on the card can leave the game with no way to continue

**File:** `src/QuestionCard.jsx:25` and `:177-184`
**Issue:** `CARD_MAX_HEIGHT` is `calc(100dvh - 32px)`. On a browser without dynamic viewport units the declaration is dropped, the card grows past the viewport, and the dialog is `overflow: hidden`, so the Continue button (the only exit) can be clipped. Separately, if `showModal` is not a function the dialog is never given `open` and stays `display: none` while the reducer waits in `ts: 'question'`. Both need old browsers, so impact is low.
**Fix:** Use `maxHeight: '100%'` against the scrim (which is `height: 100%`), and in the fallback branch call `d.setAttribute('open', '')`.

### IN-08: Status-panel message for a shortcut is overwritten, and the landing message has a trailing space

**File:** `src/App.jsx:291-299`, `src/content/copy.js:79-83`
**Issue:** The status panel shows the last non-null message in `events`. Because Continue dispatches CONTINUE and NEXT in one batch, the `shortcut` message ("finds ... shortcut to #60!") is immediately replaced by the next pilgrim's `turn` line, so it is only in the journal. For shortcut and landmark spaces `sp?.desc` is undefined, so the `land` message is built as `"<name> → The Narrow Way. "` with a trailing space.
**Fix:** Build the `land` text with `[`${n} → ${nm}.`, sp?.desc].filter(Boolean).join(' ')`. If the shortcut line should be visible, keep it for one render (for example show it in the card via `QUESTION_UI.shortcutNote`, which already covers it) and treat the panel line as intentionally superseded.

---

_Reviewed: 2026-10-18_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
