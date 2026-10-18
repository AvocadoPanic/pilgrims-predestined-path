---
phase: 03-honest-copy-on-a-tested-engine
verified: 2026-10-18T02:15:00Z
status: human_needed
score: 10/10 must-haves verified
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-01-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-01-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-02-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-02-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-03-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-03-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-04-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-04-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-05-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-05-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-06-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-06-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-07-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-07-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-08-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-08-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-09-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-09-SUMMARY.md"
  - "docs/PWA.md"
  - "src/App.characterization.test.jsx"
  - "src/App.jsx"
  - "src/__fixtures__/legacy-trace.json"
  - "src/content/copy.js"
  - "src/game/board.js"
  - "src/game/engine.js"
  - "src/game/rng.js"
  - "src/game/seedCode.js"
  - "src/pwa/startHandoff.js"
  - "src/pwa/startWithUpdate.js"
  - "src/pwa/startWithUpdate.test.js"
  - "src/pwa/updates.js"
  - "src/pwa/updates.test.js"
  - "src/test-utils/bannedPhrases.js"
  - "vite.config.js"
covered_digest: "v3:sha256:095fb7534dc38dcaeb266d3f2926743fe5f4841ce5aa1bd166bdb8119882056d"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 5/6
  gaps_closed:
    - "G-03-2: Start with an update waiting reloads once onto the new build even when the waiting worker takes longer than 4 s (plan 03-09)"
    - "Plan 03-04 truth 4 (seed carried through the update reload): UAT test 1 passed on a real device, so the former PRESENT_BEHAVIOR_UNVERIFIED item is now human-confirmed"
  gaps_remaining: []
  regressions: []
human_verification:
  - test: "UAT test 2, phone or installed-app part, on a build that contains the 03-09 fix: open the installed app, close it fully, deploy a newer build, reopen, press Start on the update hint"
    expected: "Setup shows 'A new version will load when you start.'; Start may show 'Loading the new version...' for up to about 15 s, then reloads once onto the new build with the chosen count and Christian, Faithful, Hopeful, Christiana in order; a game that begins on the old build at about 4 s while the worker was still waiting is the G-03-2 failure"
    why_human: "Real-device service worker lifecycle cannot be driven from this machine. The Chrome rehearsal (5 s and 20 s holds) was desktop headless against local builds only. The fix runs in the build the player already has, so it first applies to the update after the release that ships it (docs/PWA.md, 'Start with an update waiting'); main is 18 commits ahead of origin/main and nothing is pushed, so live proof needs the next owner-approved push plus one more release"
---

# Phase 3: Honest Copy on a Tested Engine Verification Report

**Phase Goal:** As a player, I want to play the same race with rules and jokes that no longer teach fatalism, so that the humor is accurate.
**Verified:** 2026-10-18
**Status:** human_needed
**Re-verification:** Yes, after UAT gap G-03-2 and gap-closure plan 03-09

The five roadmap success criteria still hold and the gap-closure plan achieved its goal in the code. No gap is open. Status is `human_needed` for one reason: the phone or installed-app part of UAT test 2 cannot be driven from this machine, and the fix is unpushed, so it cannot be seen live yet. The former behavior-unverified seed-carry item is closed by UAT test 1 (pass, real device).

## Goal Achievement

### Observable Truths

| # | Truth (roadmap contract unless noted) | Status | Evidence |
|---|---|---|---|
| 1 | SC1: The race plays exactly as before, confirmed by tests written against the legacy behavior before any refactor and passing in CI | VERIFIED | Regression check only. `src/App.characterization.test.jsx`, `src/__fixtures__/legacy-trace.json`, `src/game/engine.js` unchanged by 03-09 (`git diff --stat bb34ee0 HEAD` lists only the five 03-09 files). `npm test` run by me this session: 15 files passed, 362 tests passed, 1 skipped (recorder), which includes the 180-game characterization and the engine replay. Earlier evidence (fixture hash equals `04ee760:src/App.jsx`, fixture committed before the first App refactor commit, CI run 37348020895 success) stands. |
| 2 | SC2: Starting from the same seed replays the identical sequence of cards and moves | VERIFIED | Regression check. `rng.js`, `seedCode.js`, `engine.js` untouched by 03-09; seed, reshuffle and frozen-deck tests pass in the full run. UAT test 4 (seeded link on a phone, `?seed=226K78`) passed. |
| 3 | SC3: Rules, TULIP, taglines, buttons and end screen no longer say or imply fake choice; replacement jokes still funny; a test fails the build if an old phrase returns | VERIFIED | `src/content/copy.js` and `bannedPhrases.js` unchanged by 03-09; the three-layer guard (`copy.test.js`, `sourceScan.test.js`, `build-output.test.js`) passes in the full run. The earlier mutation proof (insert a retired phrase, two layers fail) is not repeated, since the copy and guard files are byte-identical to that run. User sign-off `03-COPY-SIGNOFF.md` is `approved`. 03-09 added no player-facing text (`git diff --quiet bb34ee0 -- src/content/copy.js src/App.jsx` clean). |
| 4 | SC4: Setup epigraph is a quotation findable at its cited place in a named edition, replacing the Institutes III.21.5 line | VERIFIED | `src/content/copy.js:111` attribution "Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)", unchanged; the CCEL check from the earlier run (one occurrence, chapter 24 section 5) stands. |
| 5 | SC5: No screen calls any player elect, reprobate or passed over; the end screen no longer says the others "were never going to arrive" | VERIFIED | `PLAYER_NAMES = ['Christian','Faithful','Hopeful','Christiana']` at `src/content/copy.js:6`; ACC-06 loop tests pass in the full run. |
| 6 | Plan 03-04 truth 4: the game that begins after the update reload uses the carried seed | VERIFIED (human UAT) | Was PRESENT_BEHAVIOR_UNVERIFIED because no automated test runs the mount effect (`src/App.jsx` consume of the handoff). UAT test 1 records `result: pass` for exactly this behavior; the 03-09 Chrome tracer run additionally logged `game-began-handoff` with `numP: 3` on the new bundle. Remaining caveat is automation only, not behavior: no CI test runs the mount effect. |
| 7 | 03-09 truth 1 (G-03-2): with an update waiting, Start still reloads once onto the new build when the waiting worker takes longer than 4 s, and the reloaded page begins the chosen game from the handoff | VERIFIED | Source: `src/pwa/startWithUpdate.js:25-48` recheck loop; `src/pwa/updates.js:63-67` `isActivationPending()`. Wiring: `src/App.jsx:305` passes the real `updates` controller (`src/pwa/store.js:4`, `createUpdateController`) into `createStartWithUpdate`, and that controller exposes the method, so the real pair connects. Unit: "keeps waiting past the first check while the new worker is activating, so a reload at 5 s still lands" passes. Mutation check run by me: forcing `activationPending()` to return false fails 7 tests (reload at 5 s, worker gone, cap, reload during wait, cancel, second press, custom timings); file restored, `git diff HEAD` clean. Real Chrome: I re-evaluated the retained log `g032-tracer.jsonl`: 5000 ms sw-hold, page `controllerchange` 5028 ms after click, `reloaded: true`, bundle `index-CWUQ8Qd9.js` to `index-C1Qw0oLK.js`, no `game-began` on build A, `game-began-handoff` `numP: 3` on `index-C1Qw0oLK.js`. |
| 8 | 03-09 truth 2: Start can never wedge; it waits only until UPDATE_MAX_WAIT_MS (15000 ms), then begins on the current build and a late takeover does not reload that game | VERIFIED | `UPDATE_MAX_WAIT_MS = 15000` at `startWithUpdate.js:4`; `waited` starts at `timeoutMs`, each recheck adds `min(recheckMs, maxWaitMs - waited)`, guard `waited < maxWaitMs` precedes it so the delay is never zero or negative. Unit: exact-cap and clamp tests pass. Chrome: re-evaluated `g032-cap.jsonl`: 20000 ms hold, `game-began` 15131 ms after click, `reloaded: false`, same bundle, no `game-began-handoff`, 0 exception or fatal events. Caveat (review IN-01, info): the cap is a sum of scheduled delays, so late timers on busy devices can stretch it by seconds; still bounded to about 23 ticks. |
| 9 | 03-09 truths 3, 4, 6 and prohibitions: nothing else about Start changes; every begin path clears then calls `setSafeToReload(false)` before `begin`; no worker takeover; no copy change | VERIFIED | `fallback()` begin path keeps order clear, `updates.setSafeToReload(false)`, `begin` (`startWithUpdate.js:35-47`); the `isReloading()` early return stays first; failed apply, throwing or absent check or non-true return all begin at 4 s (`activationPending` returns true only on exact `true`; `applyFailed` set in both catch paths). `git diff --quiet bb34ee0 -- vite.config.js src/App.jsx src/content/copy.js src/test-utils/hookHarness.js src/App.flow.test.jsx` exits 0 (UNTOUCHED). `vite.config.js:28` still `registerType: 'prompt'`; grep for `skipWaiting`/`clientsClaim` in `vite.config.js` finds none. No push: `git ls-remote origin main` is 083e914, `origin/main..HEAD` is 18 commits. |
| 10 | 03-09 truth 7: docs/PWA.md explains the Start wait and records the hold-the-worker rehearsal | VERIFIED | `docs/PWA.md` has "## Start with an update waiting" (line 70, names `UPDATE_MAX_WAIT_MS`), two-deploy step 9 (line 95), and "## Slow-worker rehearsal record" (line 151). Zero added em-dash lines in `git diff bb34ee0 HEAD -- docs/PWA.md`. |

**Score:** 10/10 truths verified (0 present, behavior-unverified). The 5 roadmap success criteria are truths 1-5.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/pwa/updates.js` | `isActivationPending()` on the controller | VERIFIED | Lines 63-67; reads live `registration.waiting` and `registration.active?.state === 'activating'`; no listeners or timers added |
| `src/pwa/startWithUpdate.js` | Progress-aware fallback, `UPDATE_FALLBACK_MS`, `UPDATE_MAX_WAIT_MS = 15000`, `UPDATE_RECHECK_MS` | VERIFIED | Read in full; all three constants exported |
| `src/pwa/startWithUpdate.test.js` | "slow activation (G-03-2)" fake-timer matrix | VERIFIED | Describe block present; 7 of its tests fail under mutation |
| `src/pwa/updates.test.js` | "update controller: activation progress (G-03-2)" | VERIFIED | Describe block at line 157 |
| `docs/PWA.md` | Start-wait section, step 9, rehearsal record | VERIFIED | See truth 10 |
| Earlier phase artifacts (engine, rng, seedCode, board, copy, bannedPhrases, characterization, fixture, startHandoff) | As in the first verification | VERIFIED | Unchanged since; covered by the 362-test run |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| startWithUpdate.js | updates.js | `updates.isActivationPending()` per check | WIRED | `startWithUpdate.js:20-22`; real controller reached through `src/pwa/store.js` and `src/App.jsx:305`. Only a test gap remains (WR-01 below) |
| updates.js | ServiceWorkerRegistration | `onRegisteredSW` stores `reg`; live reads of `.waiting` and `.active.state` | WIRED | `updates.js:42-44` and `63-67` |
| App.jsx | startWithUpdate.js | `createStartWithUpdate({updates,...})` | WIRED | `src/App.jsx:305`, file unchanged |
| startWithUpdate.js | updates.js | `setSafeToReload(false)` before `begin` on every begin path | WIRED | Single begin path in `fallback()` |
| Earlier links (App to engine, copy, seedCode; guards to bannedPhrases) | | | WIRED | Unchanged; suite green |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| Start flow progress check | `registration.waiting` / `active.state` | live `ServiceWorkerRegistration` from `wb.register()` via `onRegisteredSW` | Yes (browser object; unknown registration falls back to 4 s) | FLOWING |
| Handoff to reloaded page | `{numP, seed}` in sessionStorage | `save()` at the press; chrome log shows `game-began-handoff numP 3` | Yes | FLOWING |
| Earlier flows (end-screen code, narration, setup replay line) | `g.seed`, `g.events`, `replaySeed` | engine and URL | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Whole suite (run once) | `npm test` | 15 files passed, 362 passed, 1 skipped | PASS |
| PWA tests | `npx vitest run src/pwa` | 4 files, 112 passed | PASS |
| Tests bite | temporarily forced `activationPending()` to return false, `npx vitest run src/pwa/startWithUpdate.test.js`, restored | 7 failed, 28 passed; restored, `git diff --quiet HEAD` clean | PASS |
| 5 s hold, real Chrome (retained scratch log) | re-evaluated `g032-tracer.jsonl` | hold 5000, takeover 5028 ms, reloaded true, new bundle, handoff begin numP 3, no old-build begin | PASS |
| 20 s hold, real Chrome (retained scratch log) | re-evaluated `g032-cap.jsonl` | game began 15131 ms, no reload, old bundle, 0 errors | PASS |
| Untouched files | `git diff --quiet bb34ee0 -- vite.config.js src/App.jsx src/content/copy.js src/test-utils/hookHarness.js src/App.flow.test.jsx` | exit 0 | PASS |
| Build | orchestrator evidence: `npm run build` succeeds | not re-run by me | PASS (orchestrator) |

I did not re-run the Chrome harness; the two logs are the retained output of the executor's runs, and I re-derived the pass conditions from them with the plan's own criteria.

### Probe Execution

SKIPPED. No probe scripts are declared by the phase plans.

### Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|---|---|---|---|---|
| ENG-01 | 03-01, 03-02, 03-03, 03-05, 03-08 | Existing race behaves as before, confirmed by tests written before refactor | SATISFIED | Truth 1 |
| ENG-02 | 03-02, 03-03, 03-04, 03-08, 03-09 | Game replayable exactly from a seed | SATISFIED | Truths 2, 6; 03-09 keeps the seed in the handoff across the longer wait (15 s cap inside the 2-minute handoff age limit) |
| ACC-04 | 03-06, 03-07, 03-08 | Epigraph replaced with a verified quotation | SATISFIED | Truth 4 |
| ACC-05 | 03-05, 03-06, 03-07, 03-08 | No fatalism in rules, TULIP, taglines, buttons, end screen; test blocks old phrases | SATISFIED | Truth 3 |
| ACC-06 | 03-06, 03-07, 03-08 | No screen labels a real player elect, reprobate or passed over | SATISFIED | Truth 5 |
| PWA-04 | 03-09 | Update offered on setup or end screen; game never reloads during play | SATISFIED for the code path; real-device re-test pending (human item) | Truths 7-9. REQUIREMENTS.md maps PWA-04 to Phase 2 (complete); 03-09 declares it as gap-closure work on that requirement. Not an orphan, and not a Phase 3 requirement ID |

All five Phase 3 IDs (ENG-01, ENG-02, ACC-04, ACC-05, ACC-06) appear in plan frontmatter and are checked `[x]` and "Complete" in `.planning/REQUIREMENTS.md` (lines 18-19, 73-75, 111-112, 148-150). REQUIREMENTS.md maps exactly those five to Phase 3, so there are no orphaned requirements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (src non-test and docs/PWA.md) | - | TBD/FIXME/XXX | none found | - |
| `src/pwa/startWithUpdate.js` / tests | 27-34 | WR-01 (review, open): no test wires the real `createUpdateController` to `createStartWithUpdate`; optional-method guard would silently revert the fix to the 4 s rule if the method were renamed | WARNING | Statically wired today (verified above); regression risk only, covered manually by the Chrome rehearsal, not by CI |
| `src/pwa/startWithUpdate.js` | 41-45 | IN-01 (open): cap is a sum of scheduled delays | INFO | Bounded; docs say "about 15 s" |
| `src/pwa/startWithUpdate.js` | 80-86 | IN-02 (open): late rejection from press 1 can flag press 2 as failed | INFO | Theoretical; vite-plugin-pwa `updateSW` does not reject |
| `src/pwa/startWithUpdate.test.js` | 278-296 | IN-03 (open): "worker gone mid-wait" test does not pin begin at exactly 6000 ms | INFO | Test precision only |
| `src/content/copy.js` | 174 | WR-05 (carried from the first verification, still open): `tulip.T` anchors `WCF 9.1`; inability is WCF 9.3 | WARNING | Off screen; Phase 4 reads `ANCHORS` as input and the Core Value says no citation ships unchecked. 03-09 explicitly excluded it. Fix before Phase 4 |
| `src/game/engine.js`, `seedCode.js`, `trace.js` | - | WR-01/03/04 from the first review | WARNING | Unchanged, latent, not reachable from the UI |

No debt-marker blocker.

### Human Verification Required

1. **UAT test 2, phone or installed-app part, on a build that contains the 03-09 fix.**
   Test: install the app on a phone (or use the installed desktop app), close it fully, deploy a newer build, reopen, press Start on the update hint.
   Expected: setup shows "A new version will load when you start."; Start may show "Loading the new version..." for up to about 15 s, then reloads once onto the new build with the chosen count and Christian, Faithful, Hopeful, Christiana in order. A game that begins on the old build at about 4 s while the worker was still waiting is the G-03-2 failure.
   Why human: real-device service worker lifecycle cannot be driven here; the rehearsal was desktop headless against local builds. The fix runs in the build the player already has, so it first applies to the update after the release that ships it, and nothing is pushed (18 commits ahead of origin/main).

### Gaps Summary

No gaps. G-03-2 is closed in the code, in 112 passing PWA tests (7 of which fail when the progress check is disabled), and in two retained real-Chrome rehearsal logs that I re-evaluated against the plan's own pass criteria. The five roadmap success criteria are unchanged and green in the 362-test suite. Open items, none blocking: the phone or installed-app re-test above, review WR-01 (add one test wiring the real controller into the Start flow), WR-05 (fix `tulip.T` to `WCF 9.3` before Phase 4), and review info items IN-01 to IN-03, all recorded `open` in `03-REVIEW-DISPOSITION.md`.

---

_Verified: 2026-10-18_
_Verifier: Claude (gsd-verifier)_
