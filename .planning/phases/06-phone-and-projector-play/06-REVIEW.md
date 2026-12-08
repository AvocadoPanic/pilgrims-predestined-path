---
phase: 06-phone-and-projector-play
reviewed: 2026-12-07T00:00:00Z
depth: standard
files_reviewed: 92
files_reviewed_list:
  - docs/PWA.md
  - e2e/.gitignore
  - e2e/README.md
  - e2e/checks/camera.mjs
  - e2e/checks/card.mjs
  - e2e/checks/celebrations.mjs
  - e2e/checks/contrast.mjs
  - e2e/checks/handoff.mjs
  - e2e/checks/large-text.mjs
  - e2e/checks/look.mjs
  - e2e/checks/motion.mjs
  - e2e/checks/overflow.mjs
  - e2e/checks/phone.mjs
  - e2e/checks/reduced-motion.mjs
  - e2e/checks/setup.mjs
  - e2e/checks/shell.mjs
  - e2e/checks/signoff.mjs
  - e2e/checks/smoke.mjs
  - e2e/checks/sound.mjs
  - e2e/checks/wakelock.mjs
  - e2e/checks/wide.mjs
  - e2e/lib/harness.mjs
  - e2e/package-lock.json
  - e2e/package.json
  - e2e/run.mjs
  - e2e/seeds.mjs
  - index.html
  - scripts/signoff.mjs
  - src/App.characterization.test.jsx
  - src/App.flow.test.jsx
  - src/App.jsx
  - src/App.smoke.test.jsx
  - src/QuestionCard.jsx
  - src/QuestionCard.test.jsx
  - src/app.css
  - src/content/copy.js
  - src/content/copy.test.js
  - src/layout/BoardViewport.jsx
  - src/layout/BoardViewport.test.jsx
  - src/layout/CardView.jsx
  - src/layout/CardView.test.jsx
  - src/layout/Handoff.jsx
  - src/layout/Handoff.test.jsx
  - src/layout/SVGBoard.jsx
  - src/layout/SVGBoard.test.jsx
  - src/layout/Sheet.jsx
  - src/layout/Sheet.test.jsx
  - src/layout/SoundButton.jsx
  - src/layout/boardPoints.js
  - src/layout/controls.jsx
  - src/layout/icons.jsx
  - src/layout/motionCss.test.js
  - src/layout/playScreen.jsx
  - src/layout/playScreen.test.jsx
  - src/layout/setupScreen.jsx
  - src/layout/setupScreen.test.jsx
  - src/layout/shell.js
  - src/layout/shell.test.jsx
  - src/layout/sound.test.jsx
  - src/layout/viewModel.js
  - src/layout/viewModel.test.js
  - src/main.jsx
  - src/pwa/startHandoff.js
  - src/pwa/startHandoff.test.js
  - src/pwa/startWithUpdate.js
  - src/pwa/startWithUpdate.test.js
  - src/test-utils/renderMatrix.jsx
  - src/test-utils/trace.js
  - src/test-utils/trace.test.js
  - src/ui/camera.js
  - src/ui/camera.test.js
  - src/ui/colors.test.jsx
  - src/ui/contrast.js
  - src/ui/contrast.test.js
  - src/ui/dialog.js
  - src/ui/layoutStore.js
  - src/ui/layoutStore.test.js
  - src/ui/motion.js
  - src/ui/presenter.js
  - src/ui/presenter.test.js
  - src/ui/settingsStore.js
  - src/ui/settingsStore.test.js
  - src/ui/sound.js
  - src/ui/sound.test.js
  - src/ui/store.js
  - src/ui/styleScan.test.js
  - src/ui/tokens.js
  - src/ui/tokens.test.js
  - src/ui/turnView.js
  - src/ui/turnView.test.js
  - src/ui/wakeLock.js
  - src/ui/wakeLock.test.js
findings:
  critical: 0
  warning: 2
  info: 8
  total: 10
  necessity: 1
status: issues_found
---

# Phase 6: Code Review Report

**Reviewed:** 2026-12-07
**Depth:** standard
**Files Reviewed:** 92
**Status:** issues_found

## Summary

I read all of the shipped runtime code under `src/` in full (App, the layout screens, QuestionCard, the presenter, sound, wake lock, camera, layout and motion stores, the PWA update and handoff code, tokens, copy, `index.html`, `app.css`). I also read the e2e runner, harness and seed driver, plus the beginning and the shared helpers of the check groups. The test files and the remaining e2e check groups got a pattern scan only (skips, vacuous checks, swallowed errors), not a line-by-line read. `npm test` passes: 46 files, 1691 passed, 1 skipped (the golden-fixture recorder, which is skipped on purpose).

The runtime is in good shape. I traced the presenter timeline, the reducer-to-presenter hand-off (including the `RESET` path that keeps old events), the start-with-update flow, the wake-lock and sound state machines, the camera clamp math, and the layout-switch remounts. I found no crash, security or data-loss defect. Untrusted storage is validated, the e2e static server refuses paths outside its folder, and nothing renders markup from data. The two warnings are robustness and accessibility gaps. The info items are duplication, dead tokens and stale comments.

No unreachable `ctx.note` calls: `phone.mjs` and `wakelock.mjs` define their own `note` by spreading `ctx`.

## Warnings

### WR-01: Keyboard focus is dropped to the page after Draw and after Pass-to

**File:** `src/layout/CardView.jsx:35-47` (also `src/layout/playScreen.jsx:248` and `:361`, `src/App.jsx:89-90`)
**Issue:** `CardView` returns a `<button id="draw-card">` while no card is drawn and a plain `<div data-drawn>` once the card is drawn. So the focused Draw button is unmounted on every Draw. The same happens to the "Pass to" button on every Pass. Focus then falls to `document.body`. Only two paths put focus back: the question card's Continue (`QuestionCard.jsx:82`) and the handoff dismissal (`Handoff.jsx:72`). On a plain color card, and in wide full density (which has no handoff), a keyboard or switch-access player presses Draw, loses focus, and has to Tab from the top of the page (board viewport, Sound, Settings, Journal) to reach "Pass to X". The same loss repeats after Pass. The project's stated audience includes everyone at one screen, and the code already shows the intent to manage this focus (the two `setTimeout(...focus())` calls), so the gap is an omission and not a decision.
**Fix:** Move focus after the swap, in the action handlers in `App.jsx`. For example, keep the focus target stable by giving the "Pass to" button an id (`pass-turn`) and focusing it after DRAW when `ts` becomes `"next"`, and focusing `#draw-card` after NEXT when no handoff is due:
```jsx
// App.jsx
const focusLater = (id) => setTimeout(() => globalThis.document?.getElementById(id)?.focus(), 0);
const draw = useCallback(() => { /* ...existing... */ dispatch({ type: "DRAW" }); focusLater("pass-turn"); }, []);
const next = () => { settleMotion(); dispatch({ type: "NEXT" }); focusLater("draw-card"); };
```
Skip the focus calls when a dialog is about to open (a question card or the handoff already own focus). Add `id="pass-turn"` to the two Pass buttons.

### WR-02: Sound never resumes after iOS Safari reports an "interrupted" audio context

**File:** `src/ui/sound.js:227` and `:247`
**Issue:** `unlock()` resumes the context only when `ctx.state === 'suspended'`, and `play()` only treats `'suspended'` as not playable. Safari on iOS (the main phone target) moves a running context to the non-standard state `'interrupted'` after a phone call, an alarm, or the app being backgrounded or locked. A context in that state is not resumed by `unlock()`, and `play()` keeps scheduling oscillators into it. Every later Draw tap calls `unlock()` and still does nothing, so sound stays dead until the page is reloaded. The notes then queue up and burst out if the context does resume. A phone table that locks and unlocks the device during a long game will hit this.
**Fix:** Resume on any state other than `'running'`, and gate `play()` on the same condition:
```js
if (ctx.state !== 'running' && ctx.state !== 'closed') {
  blocked = false;
  const r = ctx.resume();
  /* ...unchanged... */
}
// in play():
if (blocked && ctx.state !== 'running') return;
```
Also call `unlock()`'s resume path from the `visibilitychange` to visible event if the app wants sound back without a tap, though a tap-only resume is enough to fix the dead-sound case.

## Info

### IN-01: `openCard` duplicates `openDialog`

**File:** `src/QuestionCard.jsx:86-91` and `src/ui/dialog.js:5-10`
**Issue:** The two functions are identical (show modal, focus the first target that can take it). `dialog.js` says in its own header that it is "the same steps as the question card's openCard", and `Handoff.jsx` and `Sheet.jsx` use `openDialog` while `QuestionCard.jsx` keeps its private copy. A future fix to one (for example a focus fallback) will miss the other.
**Fix:** Delete `openCard` from `QuestionCard.jsx`, import `openDialog`, and keep a re-export if `QuestionCard.test.jsx` imports `openCard` by name.

### IN-02: Dead token exports and a stale origin comment

**File:** `src/ui/tokens.js:32`, `:35`, `:91-94`
**Issue:** `FONT_WEIGHTS`, `SPACE` and `CDK` are not read by any shipped module. Only `tokens.test.js` imports them. The comment above `CHX` and `CDK` says they are "copied character for character from src/App.jsx", but `App.jsx` no longer holds them.
**Fix:** Remove the three exports and their assertions, or note in the file that they are kept as a documented contract. Update the comment to say the colors are the original board palette.

### IN-03: Stale tap-guard comment in `app.css`

**File:** `src/app.css:31-32`
**Issue:** The M7 comment says "The 400ms tap guard still starts when the dialog opens, so it outlasts the fade." User decision 2A (see `Handoff.jsx:8-13` and `turnView.js`) moved the start of the guard to the first painted frame, so the statement is now wrong.
**Fix:** Reword to "The 400ms tap guard starts at the first painted frame (decision 2A), after the fade has begun."

### IN-04: Motion values live in two places, and one CSS rule is dead

**File:** `src/ui/tokens.js:99-120`, `src/layout/controls.jsx:40`, `src/app.css:39-43`, `src/ui/turnView.js` (`createTapGuard` default `ms = 400`)
**Issue:** `MOTION.tapGuard` (400) is never read: `Handoff.jsx` builds the guard without `ms`, so the number 400 is hard-coded in `turnView.js` instead. `MOTION.sheet`, `handoff`, `press` and `pulse` are also unread, and the same numbers are retyped in `app.css`. The knob transition is set both inline (`left ${MOTION.knob}ms ease`) and in `[data-knob] { transition: left 120ms ease-out }`. An inline style beats a stylesheet rule without `!important`, so the CSS rule never applies and its `ease-out` is not what players see.
**Fix:** Pass `ms: MOTION.tapGuard` in `Handoff.jsx`. Drop the dead `[data-knob]` rule, or drop the inline one and keep the CSS. Add a short comment in `tokens.js` that the CSS-only durations are mirrored by hand, or remove the unread entries.

### IN-05: The pilgrim-count buttons have no accessible group name

**File:** `src/layout/setupScreen.jsx:61-64`, `src/layout/controls.jsx:55-66`
**Issue:** The label "Pilgrims:" is a bare `<span>` and the three buttons are named "2", "3" and "4". A screen-reader user hears "2, toggle button, pressed" with no word saying what the number counts.
**Fix:** Wrap the buttons in `<div role="group" aria-labelledby="pilgrims-label">` and give the span that id. This keeps the button names the e2e harness looks for (`getByRole('button', { name: '2', exact: true })`). Check the recorded characterization baselines first, since they compare text runs, and a wrapper adds no text.

### IN-06: A future timestamp in the start handoff never expires

**File:** `src/pwa/startHandoff.js:42`
**Issue:** `now() - v.at > MAX_AGE_MS` is false for any `at` in the future, so a value written by another project on the shared origin (or a skewed clock) with a large `at` is accepted whenever it is read, and it also bypasses the 2-minute rule. The impact is small, since the value is read once, removed, and only yields a pilgrim count, a seed that must decode, and two booleans.
**Fix:** `const age = now() - v.at; if (!(age >= 0 && age <= MAX_AGE_MS)) return null;`

### IN-07: `e2e/README.md` lists fewer flags than `run.mjs` accepts

**File:** `e2e/README.md:19-21`, `e2e/run.mjs:1-12`
**Issue:** The README names `--expect-fail`, `--browser` and `--out` only. `run.mjs` also reads `--no-build`, `--push`, `--redeploy` and `--run <id>`, and `docs/PWA.md` depends on them. It also says groups only print "E2E OK or E2E FAIL", which holds, but the README never mentions `two-deploy` or `live-update`.
**Fix:** Add the four flags and the two groups to the README, or point to the header comment in `run.mjs`.

### IN-08: Necessity: `quizActive` re-checks an `order` that the reducer always builds as a permutation

**File:** `src/QuestionCard.jsx:64-66`
**Category:** necessity
**Issue:** `quizActive` requires `Array.isArray(order) && order.length === 3 && [0,1,2].every(k => order.includes(k))`. That state cannot occur at runtime: the only producer is `cardRecord` in `src/game/engine.js` (the `saltedShuffle([0, 1, 2], ...)` call, a shuffle of exactly those three values), and the record is reducer state, not a trust boundary. The `quizReady(card)` half of the same guard is needed, because `card.quiz` is optional for many fixed cards and only some are marked required in `src/content/pool.test.js`. The permutation half is judgment-level removable, not provable here, so it is Info. The comment ("so a pilgrim is never stuck behind an overlay") explains the intent, and the guard is cheap.
**Fix:** If the project wants fewer branches, keep `quizReady(card)` and `order !== null`, and rely on the engine and its test for the permutation. Otherwise leave it as defensive code and say so in the comment.

---

_Reviewed: 2026-12-07_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
