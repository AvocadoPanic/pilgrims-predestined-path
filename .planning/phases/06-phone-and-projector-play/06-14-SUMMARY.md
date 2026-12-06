---
phase: 06-phone-and-projector-play
plan: 14
subsystem: pwa
tags: [large-text, start-handoff, session-storage, play-again, d-18]
status: complete

requires:
  - phase: 06-phone-and-projector-play
    provides: "App large state, setup Large text switch, onStart getLarge and the mount effect's if(a.large)setLarge(true) (06-13)"
provides:
  - "consumeStartHandoff returns { numP, seed?, quiz?, large? } with large: true only for an exact stored boolean true"
  - "handoffStart(h, fallbackSeed) returns { numP, code, quiz, large }"
  - "createStartWithUpdate().start accepts getLarge and saves settings.large = true only when getLarge() === true"
affects: [06-29]

actuals:
  tokens: 4900
  tasks: 1
  commits: 1
plan_head_before: 40f013e349ff38b84d2fe2259f20dbc664ba20aa
plan_head_after: 9f947cf01bd5f9820e4282a40a9f51efa0d95aff

tech-stack:
  added: []
  patterns:
    - "consumeStartHandoff builds one result object and adds seed, quiz and large only when each is valid, in place of the per-combination ternaries"

key-files:
  created: []
  modified:
    - src/pwa/startHandoff.js
    - src/pwa/startHandoff.test.js
    - src/pwa/startWithUpdate.js
    - src/pwa/startWithUpdate.test.js
    - src/App.flow.test.jsx

key-decisions:
  - "Large text rides the session start handoff exactly like Quiz mode: saved only when on, read back only for an exact true; never in the ?seed= link and never kept between visits (Phase 7, BIB-05)"

requirements-completed: [LAY-03]

metrics:
  duration: 6min
  completed: 2026-12-06
---

# Phase 6 Plan 14: Large text through Play Again and the start handoff Summary

**Large text now survives the update-on-Start reload through `ppp:start-after-update` (saved only when on, read back only for a boolean true) and is proven to survive Play Again through the real App.**

## Performance

- Duration: about 6 minutes (2026-12-06T18:35Z to 18:41Z)
- Tasks: 1
- Files modified: 5

## Accomplishments

- `src/pwa/startHandoff.js`: `consumeStartHandoff` reads `const large = v.settings.large === true` beside the quiz line and adds `large: true` to the result only when it is true, in both the seed and the no-seed branch. `handoffStart` adds `large: h.large === true`. The age limit, count check and try/catch are unchanged.
- `src/pwa/startWithUpdate.js`: reads `getLarge` beside `getQuiz` and adds `settings.large = true` only for an exact true.
- App.jsx needed no change: 06-13 already passes `getLarge` in `onStart` and applies `a.large` in the mount effect. The flow tests now pin both.

## Rejected stored values (startHandoff.test.js)

Each of these, saved as `settings.large`, reads back with no `large` key (named cases "reads large as ... back with no large key"):

| Case | Value |
|------|-------|
| the string true | `'true'` |
| the number 1 | `1` |
| an object | `{}` |
| the string on | `'on'` |
| null | `null` |
| false | `false` |

The same six are also checked beside a good seed and `quiz: true` (result is `{ numP: 4, seed: '226K78', quiz: true }`), and through `handoffStart` (each maps to `large: false`). An old `{ numP: 3 }` entry reads back with no `large` key, and `large: true` does not rescue a bad count, a missing settings object or an expired entry.

## Saved settings objects from the flow tests (App.flow.test.jsx)

With an update waiting and 2 pilgrims, Start saves:

| Switches | Saved `settings` |
|----------|------------------|
| Large text on | `{ numP: 2, large: true }` |
| Large text off | `{ numP: 2 }` (no `large` key) |
| Quiz mode and Large text on, `?seed=226K78` | `{ numP: 2, seed: '226K78', quiz: true, large: true }` |

Other flow cases: the game begun by the 4 s fallback with Large text on has `--t` = `calc(var(--u) * 1.3333)` on its root; a fresh setup and a fallback game with the switch untouched have `--t` = `var(--u)` (LAY-03 empty edge); Play Again after a finished game keeps Large text on (and Quiz mode as it was: off, or on when both were on) and keeps it off when it was off. The mount-effect line is checked for `if(a.large)setLarge(true)` and for not reading `h.large` directly.

## Task Commits

1. **Task 1: Large text survives Play Again and the update-on-Start reload** - `9f947cf` (feat). TDD: tests written first and run red (20 failures, all in the new large cases and the three handoffStart toEqual cases), then the implementation turned them green. RED and GREEN share one commit, as the plan's action step 4 names a single commit.

## Verification

- `npx vitest run src/pwa src/App.flow.test.jsx src/App.characterization.test.jsx`: 6 files, 249 passed, 1 skipped.
- `npm test`: 36 files, 1395 passed, 1 skipped.
- `npm run build && node e2e/run.mjs large-text shell smoke`: large-text 85, shell 126, smoke 6 checks, `E2E OK`.
- `grep -c "large" src/pwa/startHandoff.js` = 3; `grep -c "getLarge" src/pwa/startWithUpdate.js` = 1.

## Deviations from Plan

### Necessary test edits

**1. [Rule 1 - contract change] Three existing handoffStart toEqual expectations gained `large: false`**
- **Found during:** Task 1
- **Issue:** The plan's contract makes `handoffStart` return `{ numP, code, quiz, large }`, so the three existing `toEqual` cases for `handoffStart` ("uses the handoff seed and flag", "falls back to the page seed...", "prefers the handoff seed...") cannot pass unchanged. The behavior line "every existing toEqual expectation still passes unchanged" holds for every `consumeStartHandoff` expectation, which are untouched.
- **Fix:** Added `large: false` to those three expected objects.
- **Files modified:** src/pwa/startHandoff.test.js
- **Commit:** 9f947cf

### Other notes

- `consumeStartHandoff` now builds one object and adds keys, in place of the plan's literal "ternary per branch" shape; the results are identical for every existing case.
- `src/pwa/startHandoff.js` was written with CRLF by the Edit tool and was normalized to LF before staging.
- The executor ran on Opus, per the user's 2026-12-06 amendment to D-22 (not a deviation).

## Facts for later plans

- 06-29 (scripted two-deploy check): the reload path is covered by unit and flow tests only; the real reload with Large text on is 06-29's to exercise. Expect the saved handoff to be `{ numP, large: true }` (plus `seed`/`quiz` when set).
- `docs/PWA.md` "Seed links" last bullet still says the key stores `{numP, seed}` or `{numP}` and "holds nothing else". It was already stale after Quiz mode added `quiz`, and now `large` too. Not in this plan's files; whoever next edits docs/PWA.md (or the phase close) should update it to list `quiz` and `large` (each saved only when on, read only for an exact true).
- The startWithUpdate test "never saves a key other than numP, seed and quiz" is kept as it was (it passes no getLarge); a separate test allows `large`.

## Known Stubs

None.

## Threat Flags

None. T-06-25 is mitigated as planned (exact-true read, six non-true values tested, age limit, count check and try/catch kept). T-06-27 accepted: nothing new persists beyond the one-reload session handoff.

## Self-Check: PASSED

- FOUND: src/pwa/startHandoff.js, src/pwa/startWithUpdate.js, this SUMMARY
- FOUND: commit 9f947cf in HEAD history
