---
phase: 03-honest-copy-on-a-tested-engine
reviewed: 2026-10-05T00:00:00Z
depth: standard
files_reviewed: 25
files_reviewed_list:
  - docs/PWA.md
  - src/App.jsx
  - src/content/copy.js
  - src/game/board.js
  - src/game/engine.js
  - src/game/rng.js
  - src/game/seedCode.js
  - src/pwa/startHandoff.js
  - src/pwa/startWithUpdate.js
  - src/test-utils/bannedPhrases.js
  - src/test-utils/hookHarness.js
  - src/test-utils/trace.js
  - src/App.characterization.test.jsx
  - src/App.flow.test.jsx
  - src/App.smoke.test.jsx
  - src/build-output.test.js
  - src/content/copy.test.js
  - src/content/sourceScan.test.js
  - src/game/engine.replay.test.js
  - src/game/engine.test.js
  - src/game/noMathRandom.test.js
  - src/game/rng.test.js
  - src/game/seedCode.test.js
  - src/pwa/startHandoff.test.js
  - src/pwa/startWithUpdate.test.js
findings:
  critical: 0
  warning: 5
  info: 5
  total: 10
status: issues_found
---

# Phase 3: Code Review Report

**Reviewed:** 2026-10-05
**Depth:** standard
**Files Reviewed:** 25
**Status:** issues_found

## Summary

Reviewed the extracted engine (reducer, seeded RNG, seed codes), the copy module, the App rewrite onto the reducer, the seed-through-handoff change in `src/pwa/`, the guard layers and the new tests. The engine, RNG and seed-code arithmetic are sound: mulberry32 matches the reference, `LIMIT` is correct for unbiased rejection sampling, the shuffle draws exactly n-1 floats, the reducer never mutates its input, and untrusted input (URL query, sessionStorage) is validated and only ever rendered as React text. No security issues found, and no incorrect behavior reachable from the shipped UI.

The defects are in robustness of the reducer contract, a real hole in test coverage of the update-handoff path, a weakness in the characterization comparison that leaves one narrated line unpinned, and one citation in the ANCHORS table that likely points at the wrong confession section.

**Phase 2 CR-01 (default-param sessionStorage read in `startHandoff.js`):** not affected by Phase 3. At HEAD the default argument is `defaultStorage()`, which has its own try/catch (`startHandoff.js:7-14`, from commit 2555600 in Phase 2), so the default parameter cannot throw. Phase 3 only added the seed validation block (`:45-49`) inside the existing `try`. The gap is already closed and was not widened.

## Warnings

### WR-01: NEXT is not guarded by turn state, and a test depends on that

**File:** `src/game/engine.js:92-93` (also `src/game/engine.test.js:380-384`)
**Issue:** `draw()` refuses to run unless `state.ts === 'draw'`, but `next()` only checks `state.phase !== 'play'`. A `NEXT` dispatched while `ts === 'draw'` advances the turn without the current pilgrim drawing, silently skipping a player (and can trigger a reshuffle). The UI hides the button in that state, so this is not reachable today, but the reducer is documented as the pure rules authority, the asymmetry is a latent bug for any later caller (Phase 5 question stops will add new dispatch sources), and `engine.test.js` "cycles through 3 and 4 pilgrims" actually calls `NEXT` straight after `START` (ts `'draw'`) so the unguarded behavior is now pinned by a test, as is `{ ...start(2, f.seed), di: 76 }` at line 166.
**Fix:**
```js
function next(state) {
  if (state.phase !== 'play' || state.ts !== 'next') return state;
```
and update the two tests to set `ts: 'next'` (the `scripted({ ts: 'next' })` helper already exists).

### WR-02: The mount-time handoff consumption, which makes seed-through-update work, has no automated test

**File:** `src/App.jsx:317` (tests: `src/test-utils/hookHarness.js:59-61`, `src/App.flow.test.jsx:207-247`, `src/App.smoke.test.jsx`)
**Issue:** The effect that reads `consumeStartHandoff()` after the update reload and starts the game with the carried count and seed is the other half of the 03-04 feature. The hook harness replaces `useEffect` with a no-op (`useEffect() { idx++; }`) and the smoke test uses `renderToString`, which never runs effects. The flow tests only cover the save side and the 4 second fallback. The same blind spot covers `updates.setSafeToReload` (`:303`) and the `startFlow.cancel` cleanup (`:306`). The only evidence the carry works is the manual rehearsal in `docs/PWA.md`. A regression such as passing `h.seed` incorrectly, or dropping `setNumP`, would pass the whole suite.
**Fix:** Add a harness hook that records effects and runs mount effects once (or a jsdom test for just this effect). At minimum, add a flow test that stubs `sessionStorage` with a `{at, settings:{numP:3, seed:'226K78'}}` entry, runs the recorded mount effect, and asserts the first drawn card is the frozen `226K78` card and the key is removed.

### WR-03: Characterization exemptions leave the stuck-turn message and the "current" side of trace changes unchecked

**File:** `src/test-utils/trace.js:133-137`, `src/App.characterization.test.jsx:50-53`, `src/content/copy.test.js:155-156`
**Issue:** For `where: 'trace'` entries, `compareText` only tests the legacy string against `ch.legacy`; the entry's `current` regex is never read (only `where: 'screen'` entries use it). The comment says "the current string must be non-empty", but the `current: exact(dealNarration.msg)` / `/^.+, the road awaits\./` fields are dead data that imply a check that does not happen. Worse, `turn-msg` has `legacy: /^.+, the decree awaits\./` with no end anchor, so a legacy line ending in ` (stuck — need orange)` is exempt wholesale. The `(stuck — need X)` suffix in `narrate`'s `turn` case (`copy.js:86`) is then compared nowhere: `copy.test.js` only checks that `narrate` returns an object for `need: 'green'`, and `engine.test.js` checks the event, not the text. A broken stuck reminder would ship green.
**Fix:** Apply `ch.current` in `compareText` when an exempt entry has one (`if (ch.current && !matches(ch.current, currentStr)) out.push(...)`), and either add an explicit assertion `expect(narrate({type:'turn',player:1,need:'green'}, PLAYER_NAMES).msg).toBe('Faithful, the road awaits. (stuck — need green)')` in `copy.test.js` or split the `turn-msg` entry so the suffix stays compared.

### WR-04: The engine accepts seeds that the seed code cannot represent

**File:** `src/game/engine.js:7,24`, `src/game/seedCode.js:11-18`, `src/App.jsx:404`, `src/game/engine.test.js:188-191`
**Issue:** `START` accepts any integer in [0, 4294967295], but codes only cover [0, 729,000,000). `encodeSeed(n)` silently wraps for larger `n` (no range check), so a game dealt from seed 729000000 shows "Deck 222222" on the end screen, and that code replays a different deck. The UI cannot produce such a seed today (`freshSeed` and `decodeSeed` stay below `SEED_COUNT`), so this is a contract mismatch between two frozen modules rather than a live bug, but `engine.test.js:190` explicitly blesses `4294967295` as valid and a later caller (a "random seed" button, test-harness link) would produce wrong shared codes silently.
**Fix:** Make the engine's bound the same as the code space (`seed >= SEED_COUNT` rejected, import the constant from `seedCode.js` or move both bounds to one place) and update the boundary test to `729000000 - 1` and `729000000`. Alternatively make `encodeSeed` throw on out-of-range input.

### WR-05: ANCHORS entry for Total Depravity likely cites the wrong WCF section

**File:** `src/content/copy.js:174`
**Issue:** `tulip.T` anchors `WCF 9.1` for "people are neither willing nor able to return to God". From memory (not re-verified against a primary source in this review), WCF 9.1 says the will has natural liberty and is not forced; the loss of ability to any spiritual good is WCF 9.3 (and 6.4 for corruption). 9.1 is correct for `setup.note` (line 169) but not for the inability claim. The project rule is that no citation ships unless checked against a primary source, and Phase 4 reads this table as its verification input.
**Fix:** Check against Schaff vol. 3 and change `anchors` to `['Dort III/IV.3', 'WCF 9.3']` (add `WCF 6.4` if desired). Keep `WCF 9.1` only on `setup.note`.

## Info

### IN-01: decodeSeed accepts characters outside the alphabet after case folding

**File:** `src/game/seedCode.js:24-25`
**Issue:** `code.trim().toUpperCase()` runs Unicode case mapping before the length and alphabet check. `'ſ'` (long s) upper-cases to `S`, so `?seed=4F2A9ſ` decodes as `4F2A9S`; `'ß'` upper-cases to `SS`, so a 5-character string containing it can pass the length check. `readSeedParam` re-encodes to the canonical form so nothing malformed propagates, but the docs promise exactly six alphabet characters in any ASCII letter case.
**Fix:** Check length and alphabet on the trimmed string with a case-insensitive ASCII-only fold, for example `/^[2-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{6}$/` before `toUpperCase()`.

### IN-02: withoutSeedParam re-serializes the whole query string

**File:** `src/game/seedCode.js:51-55`
**Issue:** `URLSearchParams.delete` followed by `u.search` rewrites every remaining parameter in form-encoded style (`a=b%20c` becomes `a=b+c`, empty `a` becomes `a=`). `docs/PWA.md:33` says other parameters stay; their meaning stays but the bytes can change in the address bar after Play Again.
**Fix:** Acceptable as is; if exact preservation matters, filter the raw `search.slice(1).split('&')` pairs whose decoded key is not `seed`.

### IN-03: Unused constant and variable carried into App.jsx

**File:** `src/App.jsx:12,69`
**Issue:** `CDK` is never read and `svgH` in `SVGBoard`'s effect is never read (both legacy, but the file was rewritten in this phase).
**Fix:** Delete both.

### IN-04: Frozen-contract list omits the board color order

**File:** `docs/PWA.md:40-44`, `src/game/rng.js:4-7`
**Issue:** `canonicalDeck()` iterates `COLORS` from `board.js`, so reordering `COLORS` changes every shared deck, but the frozen list names only `NAMED_IDX` in `board.js`. The frozen-deck known-answer tests would catch it, but the written contract does not say so.
**Fix:** Add "`COLORS` order in `src/game/board.js`" to the list in `docs/PWA.md` and the header comment of `rng.js`.

### IN-05: Start throws silently if Web Crypto is missing

**File:** `src/App.jsx:308,317`, `src/game/seedCode.js:58`
**Issue:** `freshSeed()` has deliberately no fallback, so `globalThis.crypto` being undefined throws a TypeError inside the Start click handler (button appears dead) or, on the post-update mount effect, inside `useEffect` (React unmounts the app). Every current evergreen browser has `crypto.getRandomValues`, so this only matters for very old engines; flagged because the failure mode is a blank or dead page with no message.
**Fix:** Wrap `freshSeed()` in `begin` and show a plain line from the copy module on failure, or document the browser floor in `docs/PWA.md`.

---

_Reviewed: 2026-10-05_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
