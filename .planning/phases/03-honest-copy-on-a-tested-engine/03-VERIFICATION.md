---
phase: 03-honest-copy-on-a-tested-engine
verified: 2026-12-06T04:30:00Z
status: passed
score: 10/10 must-haves verified
covered_files:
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
covered_digest: "v4:sha256:8400359322337833e729642f93a25fae12e60925a9685e01198962687f887a3f"
behavior_unverified: 0
overrides_applied: 0
re_verification:
  previous_status: human_needed
  previous_score: 10/10
  gaps_closed: []
  gaps_remaining: []
  regressions: []
  reason: "Report went stale after Phases 4 and 5 edited covered files; every Phase 3 must-have re-checked against current HEAD (c7d41bb)"
dropped_untestable:
  - item: "03-UAT test 5 / former human item: Start with an update waiting, phone or installed-app part, on a build carrying the 03-09 fix"
    reason: "Real-device service worker lifecycle cannot be driven by an agent. Dropped under the standing project rule (Claude does all testing; what Claude cannot test is dropped, not handed to the user). Desktop real-host evidence exists, see truth 7."
---

# Phase 3: Honest Copy on a Tested Engine Verification Report

**Phase Goal:** As a player, I want to play the same race with rules and jokes that no longer teach fatalism, so that the humor is accurate.
**Verified:** 2026-12-06
**Status:** passed
**Re-verification:** Yes, after drift. Phases 4 and 5 edited nine covered files (and `docs/PWA.md`, `vite.config.js` unchanged). All ten Phase 3 must-haves still hold in the current code.

## Re-verification scope

The previous report (2026-10-18, human_needed, 10/10) was fingerprinted before Phase 4 and 5 touched `src/App.jsx`, `src/content/copy.js`, `src/game/board.js`, `src/game/engine.js`, `src/game/rng.js`, `src/pwa/startHandoff.js`, `src/pwa/startWithUpdate.js`, `src/pwa/startWithUpdate.test.js` and `src/App.characterization.test.jsx`. I read each later diff (`git diff bb34ee0 HEAD`, bb34ee0 being the pre-03-09 base) and judged it against the Phase 3 contract, not against the old report.

Gates recorded from the orchestrator, not redone: `npm test` 23 files, 1027 passed, 1 skipped (twice, exit 0); Nyquist audit 0 gaps; security audit 34/34 closed, `threats_open` 0; code review: no Phase 3 task commits since 4381e2a, `03-REVIEW.md` (0 critical, 1 warning, 3 info, 4 open) stands.

My own run: `npx vitest run src/App.characterization.test.jsx src/game src/content/copy.test.js src/content/sourceScan.test.js src/pwa` gave 13 files, 531 passed, 1 skipped (the recorder). Working tree has no tracked-file changes (`git diff --quiet HEAD -- src` clean; untracked files are only `.claude/plans/`, `.planning/intel/`, `.planning/state.json`, `WORKLOG.md`, `bash.exe.stackdump`). I tried a one-line mutation of `board.js` to prove the characterization suite still bites; the harness denied the edit, so that proof was not repeated (see Behavioral Spot-Checks).

## Goal Achievement

### Observable Truths

| # | Truth (roadmap contract unless noted) | Status | Evidence |
|---|---|---|---|
| 1 | SC1: The race plays exactly as before, confirmed by tests written against the legacy behavior before any refactor and passing in CI | VERIFIED | `src/__fixtures__/legacy-trace.json` has `games` length 180 and `appSha256` recorded; `git log` for it shows only 03-01 commits (`d28c49b`, `83a65ff`), never re-recorded. Working copy is clean against HEAD. `LEGACY_APP_SHA256 = 'e2de869a...'` still pinned at `App.characterization.test.jsx:33`; the recorder is `it.skipIf(!RECORD)` (line 424) and refuses to write unless App.jsx hashes to the legacy value, which it no longer does, so the fixture cannot be re-recorded from current code. Replay test `expect(gameRecord(g)).toEqual(fixture.games[i])` (line ~468) compares every card, position, stuck map, turn and phase for all 180 games and passes in my run. The engine now routes special spaces through a question state, but the test settles each card with CONTINUE alone and pairs the step with the legacy step (diff hunk at old line 147), so race outcomes are still compared one-to-one. Question spaces are an overlay flag on `type: 'normal'` (`board.js:10-14`), so `findNext`, every card's movement and the deck are unchanged. |
| 2 | SC2: Starting from the same seed replays the identical sequence of cards and moves | VERIFIED | Deck stream untouched: `engine.js` `start()` still calls `shuffle(canonicalDeck(), seed)` and stores `rng`; the new pool and option orders use `saltedShuffle` with separate salts (`SALT_POOL`, `SALT_OPTIONS`), which build their own state from `(seed ^ salt)` and never read the deck stream (`rng.js`, additive only: the diff shows lines appended after `shuffle`, no edits to `nextFloat`, `fisherYates` or `shuffle`). `seedCode.js` has no diff since Phase 3. `engine.test.js:780` pins "the same seeds, with and without a 40-card pool, draw the same cards"; `rng.test.js:135` pins that the pool streams never touch the deck stream; frozen-deck tests (`engine.test.js:150-173`) pass. `?seed=` read at `App.jsx` via `readSeedParam(globalThis.location?.search)`, `playAgain` clears it. Previous UAT test 4 (seeded link on a phone, `226K78`) passed; Phase 5's live check on the real host also carried the seeded deck through the update reload (05-27, 103 checks, none failed). |
| 3 | SC3: Rules, TULIP, taglines, buttons and end screen no longer say or imply fake choice; a test fails the build if an old phrase returns | VERIFIED | Three-layer guard intact and unmodified in strength. `src/test-utils/bannedPhrases.js` has no commit after Phase 3 (20 banned phrases, `OLD_PLAYER_NAMES`, `STATUS_WORDS`). Layer 1 `copy.test.js:247` iterates `BANNED_PHRASES` over every string `collect()`ed from every `copy.js` export except `ANCHORS` (`Object.entries(copy)` with `DATA_EXPORTS = ['ANCHORS']`), so the new `WAYSIDE`, `QUESTION_UI` and `QUIZ_UI` exports are scanned automatically. Layer 2 `sourceScan.test.js:46` scans every non-test file under `src/` (including `questions.js`, `QuestionCard.jsx`), plus `index.html` and `vite.config.js`. Layer 3 `build-output.test.js:209` scans the built `.js`, `.html` and `.webmanifest`. All pass (layer 1 and 2 in my run; layer 3 inside the orchestrator's full run). `03-COPY-SIGNOFF.md` is `approved`. Not re-done: the mutation proof from the first report (insert a retired phrase, two layers fail); `bannedPhrases.js` and the three guard bodies are unchanged in logic, so the proof still applies. |
| 4 | SC4: Setup epigraph is a quotation findable at its cited place in a named edition, replacing the Institutes III.21.5 line | VERIFIED | `src/content/copy.js:127-130`: quote "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election." with attribution "Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)", both unchanged. The in-code `EPIGRAPH_SOURCE` record and its test were removed in Phase 4 (`983e86c`) and replaced by a stronger mechanical check: the same sentence is present in `sources/extracts/inst.json` (Beveridge text, section III.24.5), and `verify.test.js` V10 (`epigraphOffenders`) fails if the quote or attribution is altered, if the cite is deleted, or if the attribution reverts to III.21.5 (`verify.test.js:435-438`). `iii.21.5` is also a banned phrase. This relocation does not weaken the guarantee. |
| 5 | SC5: No screen calls any player elect, reprobate or passed over; the end screen no longer says the others "were never going to arrive" | VERIFIED | `PLAYER_NAMES = ['Christian','Faithful','Hopeful','Christiana']` at `copy.js:7`. `copy.test.js` ACC-06 tests (OLD_PLAYER_NAMES and `STATUS_WORDS` over all flattened copy, including the Phase 4/5 UI strings) pass. `QUIZ_UI` header comment records the ACC-06 rule and its strings speak only about the answer ("Not this time. No penalty."). `never going to arrive` is banned. |
| 6 | Plan 03-04 truth 4: the game that begins after the update reload uses the carried seed | VERIFIED | Phase 5 extended the handoff additively: `consumeStartHandoff` still validates count and seed first and returns `{ numP, seed }`; the new `quiz` field is returned only on an exact `true` (`startHandoff.js:47-54`); `handoffStart(h, fallbackSeed)` maps to `begin`'s arguments and keeps `h.seed || fallbackSeed` (`startHandoff.js:60-62`, used at `App.jsx:322`). `startWithUpdate.js:73-79` saves `{numP}` plus `seed` when present, and `quiz` only when on, so an off table saves exactly what Phase 2 saved. UAT test 1 passed on a real device, and the Phase 5 live two-deploy check on the real host (05-27 D4) carried the seeded deck through. Caveat unchanged: no CI test runs the mount effect itself. |
| 7 | 03-09 truth 1 (G-03-2): with an update waiting, Start still reloads once onto the new build when the waiting worker takes longer than 4 s | VERIFIED | `startWithUpdate.js:34-39` recheck loop is intact (`!applyFailed && waited < maxWaitMs && activationPending()`), `updates.js:57-62` `isActivationPending()` reads live `registration.waiting` and `registration.active?.state === 'activating'`, `App.jsx:310` passes the real `updates` controller. Phase 5 changes to this file are the `getQuiz` save only; they do not touch the wait logic. Unit tests in `src/pwa` pass in my run. Real-host evidence since: Phase 5 plan 05-27 ran a scripted two-deploy check on the live GitHub Pages host, build A = the Phase 4 build (which contains the 03-09 fix), build B = Phase 5, in Edge, `ok true, 103 checks, failed [], errors []`, deploy run 39824076525 success. That is desktop only. |
| 8 | 03-09 truth 2: Start can never wedge; it waits at most `UPDATE_MAX_WAIT_MS` (15000 ms) then begins on the current build | VERIFIED | `UPDATE_MAX_WAIT_MS = 15000` at `startWithUpdate.js:4`; `waited` starts at `timeoutMs`, each recheck adds `min(recheckMs, maxWaitMs - waited)`; the guard `waited < maxWaitMs` precedes it so the delay is never zero or negative. Test at `startWithUpdate.test.js:423` pins the constant at 15000 and tests at lines 266 and 325 advance past the cap. Caveat unchanged (review IN-01, info). |
| 9 | 03-09 truths 3, 4, 6 and prohibitions: nothing else about Start changes; `setSafeToReload(false)` before `begin` on every begin path; no worker takeover | VERIFIED | `fallback()` order intact: `isReloading()` early return, recheck branch, `clear()`, `updates.setSafeToReload(false)`, `onApplyingChange(false)`, `begin` (`startWithUpdate.js:28-51`). `vite.config.js:28` is still `registerType: 'prompt'`; grep for `skipWaiting` and `clientsClaim` in `vite.config.js` finds none; `vite.config.js` has no diff since Phase 3. No debt markers (`TBD`, `FIXME`, `XXX`) in any non-test `src` file. |
| 10 | 03-09 truth 7: `docs/PWA.md` explains the Start wait and records the hold-the-worker rehearsal | VERIFIED | `docs/PWA.md` line 70 "## Start with an update waiting" and line 151 "## Slow-worker rehearsal record" both present. Line 153 still says "Nothing was pushed; the live build does not have the progress-aware wait", which is now stale prose (the fix has shipped, see Key observations), not a failed truth. |

**Score:** 10/10 truths verified, 0 present-but-behavior-unverified. Truths 1-5 are the five roadmap success criteria.

### Intentional-copy exemptions added by later phases (judged against Phase 3 guarantees)

Phase 4 and 5 added these entries to `INTENTIONAL_COPY_CHANGES` in `src/App.characterization.test.jsx`, plus new match modes (`trace-pair`, `trace-added-log`) in `src/test-utils/trace.js`. The fixture was not touched. None weakens a Phase 3 guarantee:

| Entry | Scope | Judgment |
|---|---|---|
| `luther-desc` (trace) | Legacy side is the one exact old message `^.+ -> Martin Luther. Here I stand. Sola fide.$`; current side must equal the new `SPACE_TEXT.named[42].desc` ("Sola fide: by faith alone.") | Safe. Text only, one space. Removes a saying scholars doubt Luther spoke (QST-10). The retired phrase is not on the banned list, and the new line has no fatalism. Position, card and turn equality still apply to that step. |
| `wayside-msg`, `rest-msg` (trace-pair) | A msg pair is exempt only if the legacy string is a plain landing (`PLAIN_LANDING`) AND the current string matches `WAYSIDE.landMsg` / `restMsg` | Safe. `compareText` falls through to strict equality when the current string does not match, so it cannot hide a changed plain landing elsewhere. Only the msg string is exempt; `structureOf` (cur, card, positions, stuck, phase) is always compared. A residual looseness: the pair is not tied to a specific space, but which spaces are question spaces is pinned by `QUESTION_IDX` and `density.test.js`, and position equality catches any movement difference. |
| `wayside-log`, `rest-log` (trace-added-log) | Drops current new-log lines matching the wayside/rest journal text before counting; a legacy line that matches is itself reported as a mismatch | Safe. Additive only by construction; the added-only rule is enforced in `trace.js`. |
| `wayside-log-screen`, `rest-log-screen`, `setup-wayside-rule` (screen) | Drops the matching text runs from the end-screen journal and the rules box | Safe. Exact strings from `copy.js`; they add one rules sentence and journal lines, and every other screen run is still compared. |
| `setup-quiz-switch` (screen) | Drops exactly three strings: switch label, "On"/"Off", the helper line | Safe. Exact strings, additive UI. |

Test-side change worth naming: the characterization `playGame` loop now calls `onContinue()` when a question card is open. That is what lets the engine's new question state be compared with the legacy straight-through flow. It runs with Quiz mode off (default), which is the legacy path.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/__fixtures__/legacy-trace.json` | 180 recorded legacy games, never re-recorded | VERIFIED | 180 games; two commits, both 03-01; clean against HEAD |
| `src/App.characterization.test.jsx` | Replays all games, pinned quirks, exemption list | VERIFIED | Hash gate, `skipIf(RECORD)`, replay, curated traces, coverage, screens all present |
| `src/game/engine.js`, `rng.js`, `board.js`, `seedCode.js` | Pure seeded reducer, frozen streams | VERIFIED | Deck path unchanged; later additions are separate streams and flags |
| `src/content/copy.js` | All player-facing text; honest rules, TULIP, epigraph, names | VERIFIED | Names line 7, epigraph 127-130; App.jsx holds none of the OWNED strings (`copy.test.js` OWNED list, extended in Phase 5) |
| `src/test-utils/bannedPhrases.js` + 3 guard tests | Banned-phrase guard at copy, source, build layers | VERIFIED | All three present and wired to the same list |
| `src/pwa/startWithUpdate.js`, `updates.js` | Progress-aware Start with 15 s cap | VERIFIED | Read in full |
| `docs/PWA.md` | Start-wait section and rehearsal record | VERIFIED | Lines 70 and 151 |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| App.jsx | engine.js | `useReducer(reducer, undefined, initialState)`; `begin` dispatches `START` with seed | WIRED | `App.jsx:begin`, adds `quiz` and `pool` arguments (deck inputs unchanged) |
| App.jsx | seedCode.js | `readSeedParam`, `decodeSeed`, `freshSeed`, `withoutSeedParam` | WIRED | unchanged |
| App.jsx | copy.js | named imports; `narrate`, `SETUP`, `END`, `PLAY`, `WAYSIDE`, `QUIZ_UI` | WIRED | |
| App.jsx | startWithUpdate.js | `createStartWithUpdate({updates, save, clear, onApplyingChange})` | WIRED | `App.jsx:310`, real controller from `pwa/store.js` |
| startWithUpdate.js | updates.js | `isActivationPending()`, `setSafeToReload(false)` | WIRED | static wiring verified; review WR-01 (no test wires the real controller) still open |
| App.jsx mount effect | startHandoff.js | `consumeStartHandoff` then `handoffStart` then `begin` | WIRED | `App.jsx:322` |
| guard tests | bannedPhrases.js | `BANNED_PHRASES` import in copy, sourceScan, build-output tests | WIRED | grep at `copy.test.js:247`, `sourceScan.test.js:46`, `build-output.test.js:209` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| Start flow progress check | `registration.waiting` / `active.state` | live `ServiceWorkerRegistration` via `onRegisteredSW`; unknown registration falls back to 4 s | Yes | FLOWING |
| Handoff to reloaded page | `{numP, seed, quiz?}` in sessionStorage | `save()` at the press, `consumeStartHandoff` at mount | Yes | FLOWING |
| End-screen deck code / replay line | `g.seed`, `replaySeed` | engine state and URL | Yes | FLOWING |
| Narration and journal | `narrate(e, names)` over `g.events` | engine events | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Characterization, engine, rng, seed, copy guard, source scan, PWA | `npx vitest run src/App.characterization.test.jsx src/game src/content/copy.test.js src/content/sourceScan.test.js src/pwa` | 13 files passed, 531 passed, 1 skipped (recorder) | PASS |
| Whole suite (orchestrator, recorded) | `npm test` | 23 files, 1027 passed, 1 skipped, exit 0, run twice | PASS (orchestrator) |
| Fixture integrity | `node -e` over `legacy-trace.json`; `git diff --quiet HEAD -- src/__fixtures__`; `git log -- <fixture>` | 180 games; clean; only 03-01 commits | PASS |
| Source tree unmodified by verification | `git diff --quiet HEAD -- src` | clean | PASS |
| Mutation: break `SHORTCUT_IDX` and confirm characterization fails | one-line edit of `board.js` | not run; the harness denied the edit as outside verification scope | SKIPPED (not repeated; the first report's mutation proofs stand because the characterization compare logic for positions and structure is unchanged, see truth 1) |
| Real-host update path | Phase 5 plan 05-27 `live-update5.mjs` (recorded, not re-run) | ok true, 103 checks, deploy run 39824076525 success | PASS (recorded) |

### Probe Execution

SKIPPED. No probe scripts declared by the phase plans.

### Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|---|---|---|---|---|
| ENG-01 | 03-01, 03-02, 03-03, 03-05, 03-08 | Existing race behaves as before, confirmed by tests written before refactor | SATISFIED | Truth 1; REQUIREMENTS.md line 18 `[x]`, line 111 Complete |
| ENG-02 | 03-02, 03-03, 03-04, 03-08, 03-09 | Game replayable exactly from a seed | SATISFIED | Truths 2, 6; lines 19 and 112 |
| ACC-04 | 03-06, 03-07, 03-08 | Epigraph replaced with a verified quotation | SATISFIED | Truth 4; lines 73 and 148 |
| ACC-05 | 03-05, 03-06, 03-07, 03-08 | No fatalism in rules, TULIP, taglines, buttons, end screen; test blocks old phrases | SATISFIED | Truth 3; lines 74 and 149 |
| ACC-06 | 03-06, 03-07, 03-08 | No screen labels a real player elect, reprobate or passed over | SATISFIED | Truth 5; lines 75 and 150 |

All five IDs from the task appear in plan frontmatter (`03-01` ENG-01; `03-02` ENG-02, ENG-01; `03-03` ENG-01, ENG-02; `03-04` ENG-02; `03-05` ACC-05, ENG-01; `03-06` and `03-07` ACC-04, ACC-05, ACC-06; `03-08` all five; `03-09` PWA-04, ENG-02). REQUIREMENTS.md maps exactly these five to Phase 3, so there are no orphaned requirements. PWA-04 in 03-09 is gap-closure work on a Phase 2 requirement, not an unclaimed Phase 3 ID.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| `src/**` non-test | - | TBD / FIXME / XXX | none found | - |
| `src/pwa/startWithUpdate.js` / tests | 28-34 | WR-01 (review, still open): no test wires the real `createUpdateController` into `createStartWithUpdate`; the optional-method guard would silently revert to the 4 s rule if the method were renamed | WARNING | Regression risk only; static wiring verified above; `grep createUpdateController` in the Start and App tests finds none |
| `src/content/copy.js` | 239 | WR-05 (carried, still open): `tulip.T` anchors `WCF 9.1` (natural liberty); the inability article is WCF 9.3. Phase 4/5 rewrote this entry's `why` text but kept `WCF 9.1`; `sources/extracts/wcf.json` has both 9.1 and 9.3 | WARNING | Off screen (anchors are never rendered). The first report said fix before Phase 4; Phase 4 and 5 shipped without it, and `05-REVIEW-DISPOSITION.md` shows WR-05 as `open`. It touches the Core Value ("no citation ships unchecked") but not any Phase 3 requirement text |
| `src/pwa/startWithUpdate.js` | 38-42 | IN-01 (open): cap is a sum of scheduled delays | INFO | Bounded; docs say "about 15 s" |
| `src/pwa/startWithUpdate.js` | ~85-90 | IN-02 (open): a late rejection from press 1 can flag press 2 as failed | INFO | Theoretical |
| `src/pwa/startWithUpdate.test.js` | ~278-296 | IN-03 (open): "worker gone mid-wait" does not pin the exact begin time | INFO | Test precision |
| `docs/PWA.md` | 153 | Stale sentence: "Nothing was pushed; the live build does not have the progress-aware wait" | INFO | The fix shipped with the Phase 5 release (origin/main 6619b0d, ancestor of HEAD); the sentence is historical record, worth one line of clarification |

No debt-marker blocker. No Phase 3 truth is failed.

### Key observations since the last report

- 03-UAT test 5 says 03-09 is unpushed. That is no longer true: the Phase 5 release (`6619b0d`) is on `origin/main` and contains 03-09 (HEAD is ahead of origin only by docs and the QuestionCard focus fix, 2 files). So the fix has now shipped, and the Phase 5 live two-deploy check exercised it on the real GitHub Pages host in desktop Edge.
- 03-UAT status is `partial` with test 2 `issue` (resolved by G-03-2 / 03-09, recorded as resolved in the file's Gaps block) and test 5 `blocked`. Test 4 is `pass`, as are tests 1 and 3.

### Human Verification Required

None. See below for the one item that remains untestable by an agent and is dropped under the project rule.

**Genuinely untestable by an agent (dropped, not routed to the user):**
1. The phone or installed-app leg of "Start with an update waiting" (03-UAT test 5; former human item of the previous report): open an installed app on a build that contains the 03-09 fix, close it fully, deploy a newer build, reopen, press Start. Expected: setup shows "A new version will load when you start."; Start may show "Loading the new version..." for up to about 15 s, then reloads once onto the new build with the chosen count and Christian, Faithful, Hopeful, Christiana in order. An agent cannot drive a phone or an installed PWA from this machine. What an agent could and did cover: unit tests, two real-Chrome holds (5 s reloads, 20 s begins on the old build at the 15 s cap), and the Phase 5 live two-deploy check on the real host in Edge. The same item was already dropped in Phase 5's UAT (05-UAT test 4, skipped).

No item here is one an agent could have tested and did not.

### Gaps Summary

No gaps. The five roadmap success criteria and the plan-level truths all hold against the current code. The later phases changed the engine and copy additively (question state, quiz, wayside text, a Luther line), and every change that affects the legacy comparison goes through a narrow, scoped exemption that cannot hide a move, card, position or turn difference. The 180-game fixture is still the original legacy recording and still replays. Open, non-blocking items: WR-05 (`tulip.T` anchor 9.1 vs 9.3, still unfixed after two phases that cited it as a deadline), WR-01 (add one test wiring the real controller into the Start flow), IN-01 to IN-03, and one stale sentence in `docs/PWA.md`. The phone and installed-app leg stays unverified by design.

---

_Verified: 2026-12-06_
_Verifier: Claude (gsd-verifier)_
