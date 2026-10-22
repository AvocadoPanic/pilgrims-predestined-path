---
phase: 05-a-question-every-third-draw
reviewed: 2026-10-22T14:30:00Z
depth: standard
files_reviewed: 30
files_reviewed_list:
  - scripts/signoff.mjs
  - scripts/simulate.mjs
  - src/App.jsx
  - src/QuestionCard.jsx
  - src/QuestionMarker.jsx
  - src/content/copy.js
  - src/content/questions.js
  - src/game/board.js
  - src/game/engine.js
  - src/game/rng.js
  - src/pwa/startHandoff.js
  - src/pwa/startWithUpdate.js
  - src/test-utils/contentRules.js
  - src/test-utils/poolGate.js
  - src/test-utils/trace.js
  - src/test-utils/verify.js
  - src/App.characterization.test.jsx
  - src/App.flow.test.jsx
  - src/QuestionCard.test.jsx
  - src/QuestionMarker.test.jsx
  - src/content/copy.test.js
  - src/content/pool.test.js
  - src/content/questions.test.js
  - src/content/signoff.test.js
  - src/content/verify.test.js
  - src/game/density.test.js
  - src/game/engine.test.js
  - src/game/rng.test.js
  - src/pwa/startHandoff.test.js
  - src/pwa/startWithUpdate.test.js
findings:
  critical: 0
  warning: 6
  info: 6
  total: 12
status: issues_found
---

# Phase 5: Code Review Report

**Reviewed:** 2026-10-22T14:30:00Z
**Depth:** standard
**Files Reviewed:** 30
**Status:** issues_found

## Summary

I read every listed file in full except `src/content/questions.js`, which I reviewed by structure, exports and data probes (a node script over the shipped `POOL`, `QUESTIONS` and `CITES`). Theology was not proofread, as instructed. I ran `npx vitest run` on the current tree: 23 files, 1013 passed, 1 skipped (the intentional `PPP_RECORD_TRACE` recorder in `App.characterization.test.jsx:424`).

The engine, reducer and view code held up under tracing. I found no incorrect game behavior and no security problem: there is no raw HTML sink, the sessionStorage handoff validates every field with an exact-`true` check for the quiz flag, and the salted streams never touch the deck stream. Edge cases I traced and found sound include a shortcut hop followed by the bonus walk, a trap landing with a correct answer, the pool-exhausted rest stop, a repeat landing with quiz on, `CONTINUE` then `NEXT` batched in one handler, and `ANSWER` being accepted once only.

The findings are therefore about quiz fairness in the shipped content, player-facing text that miscounts the bonus move, one unenforced "frozen contract", coupling of the deploy gate to planning artifacts, and several test assertions that are weaker than they look. There are no blockers.

Known items (32px scroll offset, stray closing quote on three BSB verses at `src/QuestionCard.jsx:262`, CCC 1037 hash drift) are not repeated, apart from one addition to the quote item (IN-05).

## Warnings

### WR-01: The right answer is the longest option on 81% of quiz cards, so Quiz mode can be won by length

**File:** `src/content/questions.js` (all 58 quiz records: 18 in `QUESTIONS`, 40 in `POOL`); gate gap in `src/test-utils/contentRules.js:582-678`
**Issue:** I measured the shipped data. The authored right answer (option 0) is strictly the longest of the three options on 47 of 58 cards (81%). The mean right-answer text is 91 characters against 70 for a wrong option, and the median margin is 14 characters. The reducer shuffles display order (`engine.js:81`), so position gives nothing away, but length does. A child or a bored adult who picks "the long one" will earn the bonus about four times in five, which undermines the point of the mode. `quizOffenders` checks shape, labels, citations and the 30-word cap but never compares option lengths, so nothing fails.
**Fix:** Add a gate in `quizOffenders` (or a content test in `pool.test.js`) that fails when the right answer is the strictly longest option on more than about half of all cards, and rebalance the worst cards at the next content pass. Padding the wrong options is a content change that needs the user's sign-off, so only the gate belongs in code:
```js
// in a content test
const longest = cards.filter((c) => { const L = c.quiz.options.map((o) => o.text.length); return L[0] > L[1] && L[0] > L[2]; }).length;
expect(longest / cards.length, 'right answer is the longest option too often').toBeLessThan(0.5);
```

### WR-02: The bonus note says "moves ahead 2 spaces, to space N" when the pilgrim moves 3 or 4 board spaces

**File:** `src/content/copy.js:209-214`, `src/game/board.js:47-57`, `src/QuestionCard.jsx:131-136`
**Issue:** `bonusWalk` counts only plain, unflagged spaces and skips traps, shortcuts, landmarks, named spaces and the 22 question spaces without counting them. The text players read says only the count and the destination: `bonusNote` reads "moves ahead 2 spaces, to space 7", `shortcutBonus` reads "takes the shortcut to space 60, then moves ahead 2 spaces, to space 64", and `bonusLog` reads "+2 to #7". The engine test at `engine.test.js:1028` confirms the case: from 4 the walk reaches 7 because 5 is a question space, which is a 3-space move. From 60 it ends on 64 (`engine.test.js:1145`), a 4-space move. Question spaces are 22 of 134 and the dots and landmarks add more, so the mismatch is common. The setup helper text says "2 plain spaces ahead", which is accurate, but the card and journal lines drop the word "plain" and a player counting spaces on the board will see the card contradict the board.
**Fix:** Say what the walk does. Either name the skip in the note (for example "moves ahead 2 plain spaces, to space 7") or build the sentence from `from` and `to` so the distance is never misstated:
```js
bonusNote: (steps, to) => `Continue, and your pilgrim moves ahead ${steps} plain ${steps === 1 ? 'space' : 'spaces'}, to space ${to}.`,
```
The wording change goes through the copy sign-off, and the `copy.test.js` literals and the printed sign-off sheets need regenerating.

### WR-03: `npm test` (and the deploy that runs it) depends on `.planning/` sheets, and a missing Phase 5 sheet passes silently

**File:** `src/content/signoff.test.js:44-50`; `.github/workflows/deploy.yml` (`npm test` before build, `paths-ignore: '.planning/**'`); `scripts/signoff.mjs:1143-1152`
**Issue:** Two problems in one test. First, the test requires the four Phase 4 sheets (`PHASE_4_SHEETS`) to exist under `.planning/phases/04-...`. If that folder is archived (for example by `/gsd-cleanup`, which archives phase directories) or moved, `expect.arrayContaining(PHASE_4_SHEETS)` fails and the Pages deploy stops, with no source change at all. Second, the opposite asymmetry: `checked` filters out every batch whose status is `missing`, so deleting any of the seven Phase 5 sheets makes the test pass instead of failing. The only enforced floor is `>= 4`, which the Phase 4 sheets alone satisfy. Because the workflow ignores `.planning/**`, a planning-only change that makes a sheet stale is never tested until the next source push.
**Fix:** Decide where the gate lives. Either keep the sheets as a hard requirement and list the expected set explicitly (fail on `missing` for every batch in `BATCHES`), or move the sheet check out of the deploy path (a separate script run by hand before sign-off) and keep `npm test` free of planning artifacts. At minimum:
```js
expect(results.filter(([, status]) => status !== 'ok')).toEqual([]); // missing counts as a failure
```

### WR-04: The "frozen" salted streams have no golden vector, and the pool order silently depends on the pool length

**File:** `src/game/rng.js:4-11,42-45`; `src/game/engine.js:30-35`; tests `src/game/rng.test.js:107-155`, `src/game/engine.test.js:843,851`
**Issue:** `rng.js` calls `saltedState`, `saltedShuffle` and the pool and option salts a frozen contract, because changing them changes the questions behind every shared deck code. The deck stream is protected by recorded fixtures (`frozen decks (D-05)` in `engine.test.js:150-180`). The salted streams are not: `rng.test.js` checks only properties (deterministic, a permutation, differs between salts), and `engine.test.js:843` compares `q.order` to `saltedShuffle(...)`, which is the implementation checked against itself. Someone could change a constant in `saltedState` and every test would still pass while every shared link changed its question order. Separately, `poolOrder(size, core, seed)` shuffles `range(core, size)`, so adding pool cards later reorders the post-core cards for every existing deck code. Sign-off Q9 tells the user that a deck code "gives the same cards and the same question order", which holds only while the pool stays at 40.
**Fix:** Add golden vectors for the shipped configuration and say plainly in the contract what is stable:
```js
// rng.test.js
expect(saltedState(59137427, SALT_POOL)).toBe(/* recorded value */);
expect(saltedShuffle([0,1,2,3,4,5,6,7,8,9], 59137427, SALT_POOL)).toEqual(/* recorded */);
// engine.test.js: poolOrder for seed 59137427 at size 40, core 4, and SALT_OPTIONS+1 order for one seed
```
Note in the `rng.js` header that growing the pool reorders everything after the core, so only the first `POOL_CORE` questions are stable across content releases.

### WR-05: The `trace-pair` exemption lets any plain landing message be replaced by a wayside or rest message on any space

**File:** `src/App.characterization.test.jsx:55,91-92`; `src/test-utils/trace.js:133-135`
**Issue:** The characterization test compares the current game against a recorded legacy trace. To allow question spaces, `trace-pair` exempts a message pair when the legacy string matches `PLAIN_LANDING` (`/^.+ → space #\d+\. $/`) and the current string matches `fromCopy(WAYSIDE.landMsg)` or `fromCopy(WAYSIDE.restMsg)`. Those regexes use `.+` for the name and `\d+` for the space number, and nothing ties the exempted step to a space in `QUESTION_IDX` or checks that the numbers agree. A regression that wrongly shows the wayside or rest message on an ordinary landing, or names the wrong space, would be waved through. The `structure` comparison still guards positions, so this is a test-reliability gap and not a live bug.
**Fix:** Have the exemption verify the step: parse the space number from both strings and require it to be equal and to be in `QUESTION_IDX` (or give the pair entry a `check(legacyStr, currentStr)` callback). For `rest-msg` also require the step's game to be past pool exhaustion.

### WR-06: A source-text assertion stands in for a test of the mount effect, and two assertions are vacuous

**File:** `src/App.flow.test.jsx:344-350,433,473`
**Issue:** The test "the mount effect maps the consumed handoff..." reads `App.jsx` as a string, finds the line containing `consumeStartHandoff()` and asserts it contains the substrings `handoffStart(h,replaySeed)` and `begin(a.numP,a.code,a.quiz)`. It never runs the effect, so it passes if the line is dead code and fails if the line is reformatted or split across lines. The comment in `startHandoff.js:58` explains that the harness cannot run effects, which is a reason to cover `handoffStart` directly (done) but not to pin source formatting. Separately, `expect(tree).toBeTruthy()` at line 433 asserts nothing about behavior, and at line 473 `before` (the position chips before the answer) is computed and then only checked for `length > 0`, never compared with the chips after, so a pilgrim that did not move would still pass the final `#bonus.to` check only through the other assertions.
**Fix:** Drop the line-grep test, or replace it with a real effect run if the harness gains one. Delete line 433. At line 473 compare `before` with the post-Continue chips, for example assert that the chip for `names[0]` read `'#' + q.at` before and reads `'#' + bonus.to` after.

## Info

### IN-01: `scripts/simulate.mjs` runs its CLI on import, exports are unused, and its play loop duplicates the test's

**File:** `scripts/simulate.mjs:26,29,190-197`; `src/game/density.test.js:22-46,52-101`
**Issue:** `signoff.mjs` guards its entry point (`signoff.mjs:1200-1204`), but `simulate.mjs` does not: the `mode` dispatch at the bottom runs on any import and sets `process.exitCode = 2` with a usage message. It exports `seedOf` and `play`, and nothing imports them. `density.test.js` then re-implements the same game loop (`playGame`) and the same seed formula. Both hard-code `core: Math.min(4, size)` (`simulate.mjs:30`, `density.test.js:23,53`) where the app uses `POOL_CORE`. That does not change the rates measured, but it means the script and the gate can drift from the shipped configuration.
**Fix:** Add the same `samePath` main guard as `signoff.mjs`, or drop the `export` keywords. Import `POOL_CORE` from `board.js` or a shared constant, or move `play` into `src/test-utils/` and use it from both places.

### IN-02: `QUIZ_UI.bonusMsg` is never visible to a player

**File:** `src/content/copy.js:100,213`; `src/QuestionCard.jsx:68-73`
**Issue:** `continueTurn` dispatches `CONTINUE` and then `NEXT` in one handler, so the `bonus` event and the following `turn` event land in the same render. The `msg` memo in `App.jsx:295-303` keeps the last non-null message, and `turn` always supplies one, so `bonusMsg` is overwritten before it paints. Sign-off Q8 says so openly ("the turn message is overwritten by the next pilgrim's line"), yet the string ships, is gated by tests and appears in the readability and retired-phrase scans. The same overwrite already hid the Phase 4 shortcut message.
**Fix:** Return `msg: null` from the `bonus` case in `narrate` and delete `bonusMsg`, or show the bonus sentence somewhere that survives the turn change (the journal line already does).

### IN-03: Stale "settles at sign-off" and "plan 05-xx will" comments

**File:** `src/content/copy.js:57,187`; `src/game/board.js:12-13`; `src/test-utils/poolGate.js:4-5`
**Issue:** `copy.js:57` says the wayside wording "settles at the tracer sign-off (plan 05-09)" and `copy.js:187` says the quiz labels are "strings only in this plan; the wording settles at the tracer sign-off". Both were signed off. `board.js:12-13` says plan 05-03 "re-measures it ... and gates it", which is done (`density.test.js`). `poolGate.js:4-5` says plan 05-27 "adds the content test", which exists at `pool.test.js:762-780`.
**Fix:** Rewrite the four comments to state what is true now, or delete them.

### IN-04: Pool size above 999 is silently treated as "no pool"

**File:** `src/game/engine.js:41`
**Issue:** `size` is accepted only when it is an integer from 0 to 999; anything else becomes 0, which turns every question space into a rest stop with no card and no error. The 999 is an unexplained magic number. This is defensible input hardening for an untrusted action, but a wiring mistake (for example `pool.size` passed as a string) would silently remove every wayside question while the game still looks normal.
**Fix:** Name the constant (`MAX_POOL`), and comment that a rejected size means "no pool". The app never passes an invalid size today, so a one-line test that START with `size: '40'` yields an empty pool would document the behavior.

### IN-05: Isaiah 55:1 joins the stray-quote family (extends the known BSB item)

**File:** `src/content/questions.js` (cite `bsb-isaiah-55-1`), rendered at `src/QuestionCard.jsx:262`
**Issue:** The known item covers three stored verses that end with a stray closing double quote (`bsb-2-samuel-12-23`, `bsb-luke-22-22`, `bsb-matthew-22-14`). My scan of every cite used as a verse block found two more with an unbalanced quote: `bsb-john-6-44` and `bsb-isaiah-55-1` both open with a double quote and never close it. John 6:44 was approved at sign-off 3 (Q6) on that basis. Isaiah 55:1 shows the same artifact (`"Come, all you who are thirsty ... without cost!`) and I found no matching approval.
**Fix:** When the display-only trim is written, make it handle all five, and keep the stored text and the V6 whole-verse check unchanged. Confirm Isaiah 55:1 with the user, since the approval covered only John 6:44.

### IN-06: `onAnswer` defaults to a silent no-op while the pick view hides Continue

**File:** `src/QuestionCard.jsx:113,309,274-277,345`
**Issue:** Both `QuestionView` and `QuestionCard` default `onAnswer` to `() => {}`. In the pick state the footer shows only Pass, Escape is cancelled (`onCancel`), and the option buttons call `onAnswer`. A caller that forgets to pass the prop would leave a modal that cannot be dismissed. `App.jsx:430` passes it, so there is no live bug, but the default turns a wiring error into a soft-lock instead of a visible failure.
**Fix:** Remove the default so a missing handler throws in development, or keep it only on `QuestionView` (the pure view used by tests) and make `QuestionCard`'s prop required.

---

_Reviewed: 2026-10-22T14:30:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
