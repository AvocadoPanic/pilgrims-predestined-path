---
phase: 05-a-question-every-third-draw
plan: 07
subsystem: quiz-mode
tags: [react, vitest, pwa, sessionStorage, handoff, quiz]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the Quiz mode switch, state.quiz and begin(n, code, q) (plan 05-05)
  - phase: 02-installable-pwa
    provides: the start-after-update handoff (saveStartHandoff, consumeStartHandoff, createStartWithUpdate)
provides:
  - quiz flag in the start-after-update handoff, saved only when on and read back only for an exact true
  - handoffStart(h, fallbackSeed), the pure mapping App's mount effect uses to call begin
  - getQuiz start argument on the start-with-update flow
  - Quiz mode state kept across Play Again (pinned by flow tests)
affects: [05-08, 05-09, 05-27]

actuals:
  tokens: 3500
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "A handoff field is saved only when it differs from the default, so an off switch saves exactly what the earlier phase saved"
    - "A mount-effect mapping lives in an exported pure helper because the hook harness never runs effects, with a source check that the effect calls it"

key-files:
  created: []
  modified:
    - src/pwa/startHandoff.js
    - src/pwa/startWithUpdate.js
    - src/App.jsx
    - src/App.flow.test.jsx
    - src/pwa/startHandoff.test.js
    - src/pwa/startWithUpdate.test.js

key-decisions:
  - "The quiz key in the handoff is a cross-version contract: present only as exactly true, read as true only when exactly true, anything else means Quiz mode off"
  - "begin stays single-argument at both fallback call sites; App's begin takes the flag from its own state, which cannot change after Start because the switch is disabled while an update applies"
  - "A bad seed in the handoff still keeps a valid quiz flag (the flag is validated on its own, like the count)"

patterns-established:
  - "Handoff settings carry only numP, seed and quiz; a test collects every saved object across scenarios and asserts the key set"

requirements-completed: [QUIZ-01]

coverage:
  - id: D1
    description: "Start with an update waiting saves quiz: true only when the switch is on (and { numP } or { numP, seed } exactly as before when off); the game begun by the 4 second fallback has Quiz mode on"
    requirement: QUIZ-01
    verification:
      - kind: integration
        ref: "src/App.flow.test.jsx#Start with an update waiting carries the seed into the handoff with the switch on, saves quiz: true and the game begun by the fallback has Quiz mode on (QUIZ-01)"
        status: pass
      - kind: integration
        ref: "src/App.flow.test.jsx#Start with an update waiting carries the seed into the handoff with the switch on and a seed link, saves { numP, seed, quiz: true }"
        status: pass
      - kind: unit
        ref: "src/pwa/startWithUpdate.test.js#start with update carrying the Quiz mode flag (QUIZ-01)"
        status: pass
    human_judgment: false
  - id: D2
    description: "consumeStartHandoff returns quiz: true only for the exact boolean true; 'true', 1, {}, false, null and old-format values read back without a quiz key, existing { numP } and { numP, seed } results unchanged, key removed on first read"
    requirement: QUIZ-01
    verification:
      - kind: unit
        ref: "src/pwa/startHandoff.test.js#Quiz mode in the handoff (QUIZ-01)"
        status: pass
      - kind: mutation
        ref: "v.settings.quiz === true replaced by Boolean(v.settings.quiz), startHandoff.test.js fails (8 failed)"
        status: pass
    human_judgment: false
  - id: D3
    description: "A reloaded page that reads the handoff begins the game with Quiz mode on and shows the switch on: the mount effect maps the handoff through handoffStart and begins with its flag"
    requirement: QUIZ-01
    verification:
      - kind: unit
        ref: "src/pwa/startHandoff.test.js#handoffStart maps a handoff to begin arguments (QUIZ-01)"
        status: pass
      - kind: integration
        ref: "src/App.flow.test.jsx#the mount effect maps the consumed handoff through handoffStart and begins with its quiz flag (source check)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Play Again returns to setup with the switch where the table left it (on after a quiz game, off after a plain one)"
    requirement: QUIZ-01
    verification:
      - kind: integration
        ref: "src/App.flow.test.jsx#Play Again keeps the Quiz mode switch where the table left it (QUIZ-01)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Nothing but numP, seed and quiz is ever saved by the start flow (per-game memory only)"
    requirement: QUIZ-01
    verification:
      - kind: unit
        ref: "src/pwa/startWithUpdate.test.js#never saves a key other than numP, seed and quiz (per-game memory only)"
        status: pass
    human_judgment: false
  - id: D6
    description: "The quiz flag surviving a real two-build update on the live site"
    verification: []
    human_judgment: true
    rationale: "Build A (the Phase 4 site) has no switch to save the flag, so the first release that can prove it live is the next one; plan 05-27 checks the seed leg of the handoff live"

duration: 8min
completed: 2026-10-20
status: complete
commits: 2
plan_head_before: f041058aa533d7df46a2c2a43bf42b77e25123c2
plan_head_after: 8a563c6438183c15692ea3b564bd1b8631eb81eb
---

# Phase 5 Plan 07: Quiz mode through the start-after-update handoff and Play Again Summary

**The Quiz mode flag now rides the start-after-update handoff beside the pilgrim count and seed (saved only when on, read back only as an exact true), App's mount effect maps the handoff through a pure `handoffStart` helper, and Play Again leaves the switch where the table set it.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-10-20T22:36:00Z (approximate; start time was not captured at launch)
- **Completed:** 2026-10-20T22:44:00Z
- **Tasks:** 2 (one tracer, one tests-on-existing-code)
- **Files modified:** 6 (0 created, 6 modified)

## Accomplishments

- `src/pwa/startHandoff.js`: `consumeStartHandoff` computes `quiz = v.settings.quiz === true` after the count and seed checks and adds `quiz: true` to both returns only when set, so `{ numP }` and `{ numP, seed }` are unchanged for every old value. New export `handoffStart(h, fallbackSeed)` returns `{ numP, code: h.seed || fallbackSeed, quiz: h.quiz === true }`.
- `src/pwa/startWithUpdate.js`: `start` reads `getQuiz` (a missing method, a non-true value or a throw all mean off, inside the existing try), builds the settings object as `numP`, plus `seed` when present, plus `quiz: true` only when on. Both `begin` calls stay single-argument.
- `src/App.jsx`: `onStart` passes `getQuiz:()=>quiz`; the mount effect maps the consumed handoff with `handoffStart(h,replaySeed)`, sets the count, the replay seed and `setQuiz(true)` when on, then calls `begin(a.numP,a.code,a.quiz)`. `playAgain` is untouched, so the `quiz` state survives it.
- Tests: full suite 796 passed, 1 skipped (754 passed before this plan), so 42 new tests. `npm run build` passes.

## Task Commits

1. **Task 1: handoff, start flow and App wiring (tracer)** - `43ee536` (feat)
2. **Task 2: pin the handoff validation, the mapping and the per-game-only rule** - `8a563c6` (test)

**Plan metadata:** recorded in the docs commit that follows this file.

## Mutation check

`v.settings.quiz === true` replaced by `Boolean(v.settings.quiz)` in `src/pwa/startHandoff.js`, then `npx vitest run src/pwa/startHandoff.test.js`:

```
mutation caught
 Failed Tests 8
```

The failures are the `'true'`, `1`, `{}` and `[true]` and `"yes"` cases of `reads quiz %j back without a quiz key` and the `'true'`, `1` and `{}` cases of `reads quiz %j with a good seed as the seed result alone`. The file was restored from the backup and `git diff --quiet -- src/pwa/startHandoff.js` succeeded afterwards.

## Decisions Made

- The handoff `quiz` key is present only as exactly `true` and read as `true` only when exactly `true`; this is the cross-version contract the Task 1 reversibility note names.
- `begin` keeps one argument at both call sites. The flag comes from App's own state at the render that built `onStart`, and the switch is disabled while an update applies, so it cannot change between the press and the fallback.
- A bad seed does not discard a valid flag: each field is validated on its own, as the count and seed already were.

## Deviations from Plan

### Auto-fixed Issues

None. The plan executed as written. Two notes on details:

- Task 2 is marked `tdd="true"` but pins code Task 1 already shipped (the plan's own order), so there is no RED commit before a `feat` commit for it, as in plan 05-05. The plan is `type: execute`, so no plan-level TDD gate applies; the mutation check stands in as the proof the tests bite.
- The `untilQuestion`, `quizSwitch` and `clickSwitch` helpers in `src/App.flow.test.jsx` moved from inside the `Quiz mode on the card` describe to module scope so the new update-waiting and Play Again tests can share them. No assertion changed.

**Total deviations:** 0 auto-fixed. **Impact:** none.

## Issues Encountered

None. `src/pwa/startHandoff.js`, `src/App.jsx` and `src/App.flow.test.jsx` are CRLF in the working tree and kept their line endings; the other three files are LF and kept theirs.

## Known Stubs

None added by this plan.

## Threat Flags

None. T-05-12 is mitigated (quiz accepted only when exactly true inside the existing try, tested for `'true'`, 1, `{}`, false, null, `[true]` and `'yes'`, and the mutation is caught). T-05-13 is mitigated (a key-subset test over six start scenarios, including a flag callback that returns an object of play data, shows only numP, seed and quiz are saved; the key still expires after 2 minutes and is removed on read). T-05-SC: no package installed, `package.json` and `package-lock.json` unchanged.

## Next Phase Readiness

Plan 05-08 (bonus move on a correct answer) can rely on `state.quiz` being the table's choice from setup, from the update handoff and after Play Again. The reload leg (a new page reading the handoff) is covered by the `handoffStart` tests and a source check that the mount effect calls it; the live check of the quiz flag has to wait for a release whose previous build has the switch (flagged in the plan). No blockers.

## Self-Check: PASSED

- Files found: `src/pwa/startHandoff.js`, `src/pwa/startWithUpdate.js`, `src/App.jsx`, `src/App.flow.test.jsx`, `src/pwa/startHandoff.test.js`, `src/pwa/startWithUpdate.test.js`
- Commits found on HEAD: `43ee536`, `8a563c6`
- Acceptance criteria re-run: `handoffStart` exported and `v.settings.quiz === true` present once in `startHandoff.js`; `getQuiz` present in `startWithUpdate.js`; the pre-existing `toHaveBeenCalledWith(3)` and `toHaveBeenCalledWith({ numP: 3 })` assertions pass unchanged; `getQuiz:()=>quiz` and `handoffStart(` present in `App.jsx`; `describe('Quiz mode in the handoff` present with cases naming `'true'`, `1` and `{}`; mutation caught and `startHandoff.js` unchanged afterwards; `npx vitest run src/pwa src/App.flow.test.jsx src/App.characterization.test.jsx` passed (153 passed, 1 skipped); `npm run build` passed; `npm test` 796 passed, 1 skipped.
