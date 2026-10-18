---
phase: 03-honest-copy-on-a-tested-engine
reviewed: 2026-10-17T00:00:00Z
depth: standard
scope: incremental (gap-closure plan 03-09, UAT gap G-03-2, diff_base 7120d1a)
files_reviewed: 5
files_reviewed_list:
  - docs/PWA.md
  - src/pwa/startWithUpdate.js
  - src/pwa/startWithUpdate.test.js
  - src/pwa/updates.js
  - src/pwa/updates.test.js
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
status: issues_found
---

# Phase 3: Code Review Report (incremental, plan 03-09)

**Reviewed:** 2026-10-17
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Reviewed the changes since `7120d1a` to the progress-aware Start fallback: `isActivationPending()` on the update controller, the recheck loop and 15 s cap in `createStartWithUpdate`, the new fake-timer and controller tests, and the `docs/PWA.md` additions. I read the earlier full-phase review first (WR-01 to WR-05, IN-01 to IN-05 from 2026-10-05) and do not repeat any of it. I also ran `npx vitest run src/pwa`: 112 tests pass.

The logic is sound. I traced the loop by hand: `waited` starts at `timeoutMs`, each recheck adds `min(recheckMs, maxWaitMs - waited)`, so the cap lands exactly and the delay can never go negative or zero (the `waited < maxWaitMs` guard precedes it). Every begin path still runs `clear()`, then `setSafeToReload(false)`, then `begin`. `isReloading()` is checked first on every tick, so a reload that starts mid-wait stops the loop and leaves the handoff for the new page. `cancel()` clears the single live timer, and `start()` resets `waited` and `applyFailed`. The workbox-window register module in `node_modules/vite-plugin-pwa` confirms the premise: `updateSW()` only posts SKIP_WAITING to `registration.waiting`, and the reload comes from the `controlling` event, so "waiting or activating" is a correct progress signal. The spec ordering (waiting becomes null at the same step active becomes the activating worker) means there is no gap in `isActivationPending()` between the two states. No security issues. The only concern that could let a regression ship is the wiring gap below.

## Warnings

### WR-01: Nothing tests the real controller wired into the Start flow, and the optional-method guard hides a broken wiring

**File:** `src/pwa/startWithUpdate.js:27-34` (also `src/pwa/startWithUpdate.test.js:5-12`, `src/pwa/updates.test.js:157-214`, `src/test-utils/hookHarness.js`)
**Issue:** `activationPending()` returns `false` when `updates.isActivationPending` is not a function, by design (tested at "falls back at the first check when the updates object has no progress check"). Every test of the flow uses a hand-built `updates` mock, and every test of the controller calls `isActivationPending()` directly. No test connects `createUpdateController` to `createStartWithUpdate`. If the method is renamed in `updates.js`, or `App.jsx` ever passes a wrapper without it, the whole suite stays green and the G-03-2 fix silently reverts to the plain 4 s rule. The only evidence that the real pair works is the manual Chrome rehearsal, which cannot run in CI. This is the same shape of gap as WR-02 in the earlier review (a half of the feature proven only by hand).
**Fix:** Add one test that builds the real controller and the flow together with fake timers: `c.start(registerSW)`, fire `onRegisteredSW` with a reg `{ waiting: {state:'installed'}, active: {state:'activated'} }` and `onNeedRefresh`, press Start, advance 4000 ms and assert `begin` was not called, then flip the reg to `waiting: null` with `active.state = 'activated'` and assert `begin` runs on the next 500 ms tick. A second case with the reg left unknown (`onRegisteredSW` never called) should assert `begin` at 4000 ms.

## Info

### IN-01: The 15 s cap is a sum of scheduled delays, not elapsed time, so late timers stretch it

**File:** `src/pwa/startWithUpdate.js:41-45`
**Issue:** `waited` adds the requested delay, not the real time that passed. On the slow or busy devices this fix targets, each `setTimeout` can fire late (and a backgrounded tab throttles timers to about one per second), and about 22 rechecks stack that lateness. The real wait can exceed 15 s by a few seconds. It stays bounded (at most 23 ticks), so Start cannot wedge, and the summary records this as a deliberate choice for exact fake-timer tests. But `docs/PWA.md` states "At 15 s after the press ... regardless" and step 9 says "about 15 s".
**Fix:** Either leave as is and reword the docs to "after about 15 s of scheduled checks", or record `const startedAt = Date.now()` (injectable clock, as `createUpdateController` already does with `now`) and test `now() - startedAt < maxWaitMs`.

### IN-02: A late rejection from an earlier press can mark a later press as failed

**File:** `src/pwa/startWithUpdate.js:80-86`
**Issue:** The `.catch` closure sets the shared `applyFailed` flag. If the promise from press 1 rejects after press 2 has reset `applyFailed = false` (Start pressed again after Play Again), press 2 loses its rechecks and falls back at 4 s. In production `updateSW()` from vite-plugin-pwa does not reject (`registerPromise` swallows its own errors), so this is theoretical today.
**Fix:** Capture a press token: `const press = ++pressId;` in `start`, and in the catch use `if (press === pressId) applyFailed = true;`.

### IN-03: The "worker gone mid-wait" test does not pin when the game begins

**File:** `src/pwa/startWithUpdate.test.js:278-296`
**Issue:** After the loop reaches 5999 ms the test sets `t = 6000` and advances 1000 ms. That spans the ticks at 6000 and 6500, so the test passes whether the game begins at 6000 (correct) or at 6500, and `toHaveBeenCalledTimes(1)` cannot tell them apart. The test therefore does not prove that a disappearing worker is noticed on the very next tick.
**Fix:** Advance by `UPDATE_RECHECK_MS` and assert `begin` was called, or advance 1 ms at a time and record the time of the first `begin` call.

---

_Reviewed: 2026-10-17_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
