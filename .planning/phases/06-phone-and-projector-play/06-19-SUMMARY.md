---
phase: 06-phone-and-projector-play
plan: 19
subsystem: ui
tags: [web-audio, sound, localStorage, react, useSyncExternalStore, playwright, vitest]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-13 Settings button and positioned board holder; 06-15 openPage init option; 06-17 layout gate"
provides:
  - "src/ui/sound.js: createSound, CUES (ten cues), MASTER_GAIN"
  - "src/ui/settingsStore.js: createSettingsStore, SOUND_KEY ('ppp:sound'), strict read"
  - "soundStore singleton in src/ui/store.js"
  - "src/layout/SoundButton.jsx: the round Sound switch (default) and ICON_BUTTON"
  - "ui.sound, actions.onToggleSound (play), actions.toggleSound (setup); unlock on Start, Draw and the handoff tap; the draw cue plays on Draw"
  - "e2e sound group (22 checks)"
affects: [06-20, 06-26, 06-27, 06-29]

actuals:
  tokens: 14000
  tasks: 2
  commits: 3
plan_head_before: 17772eb062178816dbe634eb9615df5131f8f460
plan_head_after: 18f94e44e242e8f04812f3604b5b66b1f10987f9

tech-stack:
  added: []
  patterns:
    - "Injected browser objects (AudioCtx, settings, doc, now) so the sound engine runs against a recording fake in Node"
    - "Store methods are closures, safe to pass unbound as handlers (onClick={soundStore.toggle})"
    - "Untrusted shared-origin localStorage: exact-string read, every call guarded, in-memory fallback for the visit"

key-files:
  created:
    - src/ui/sound.js
    - src/ui/sound.test.js
    - src/ui/settingsStore.js
    - src/ui/settingsStore.test.js
    - src/layout/SoundButton.jsx
    - e2e/checks/sound.mjs
  modified:
    - src/ui/store.js
    - src/App.jsx
    - src/layout/playScreen.jsx

key-decisions:
  - "06-19: the overlap guard and the 70ms step gap use the audio context's own clock (now defaults to ctx.currentTime), so a context the browser holds suspended cannot stack the same cue"
  - "06-19: play() does not wait for the context to report running (a context made in a tap starts suspended and turns running a moment later, so the first Draw cue would be lost); it refuses only after the browser has refused resume() and the context is still suspended"
  - "06-19: glory's first chord decays across its 900ms; the second holds its peak until its 600ms release (the UI-SPEC names a release only for the second chord)"
  - "06-19: ICON_BUTTON moved from playScreen.jsx into SoundButton.jsx and is shared by the Settings button, so the two floating buttons cannot drift apart"
  - "06-19: the limit of 8 step ticks per move is left to plan 06-26, which plays the move; the engine enforces the 70ms gap and the no-overlap rule"

patterns-established:
  - "Sound cue tables in seconds: { wave, gain, notes: [{ at, dur, freq | sweep, partials?, release? }] }"
  - "e2e audio spy: an init script that subclasses AudioContext to keep every context and wraps createOscillator to record each start"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "Ten synthesized cues matching the UI-SPEC table, through one master gain at 0.5, envelopes from 0.0001 with a 5ms attack and an exponential decay that never targets 0"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/ui/sound.test.js#the cue table (UI-SPEC \"Sound\")"
        status: pass
      - kind: unit
        ref: "src/ui/sound.test.js#no exponential ramp in any of the ten cues targets 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "First-tap rule, mute, hidden tab, no overlap, 70ms step gap, no Web Audio, broken constructor or resume, all against a recording fake"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/ui/sound.test.js"
        status: pass
    human_judgment: false
  - id: D3
    description: "Mute remembered under ppp:sound, read back strictly (only the exact 'off' mutes), survives blocked, full or absent storage for the visit"
    requirement: LAY-02
    verification:
      - kind: unit
        ref: "src/ui/settingsStore.test.js"
        status: pass
    human_judgment: false
  - id: D4
    description: "Sound button on the play screen (switch named Sound, waves or slash icon, left of Settings 8u apart, 44u); Draw plays the draw cue through a running real context made only by a tap; muting silences it"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs sound smoke"
        status: pass
    human_judgment: false
  - id: D5
    description: "How the cues sound (timbre and level for a church class)"
    verification: []
    human_judgment: true
    rationale: "Claude cannot listen; the levels are the UI-SPEC defaults and stand unless the user asks for a change after release"

duration: 17min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 19: Synthesized Sound and the Sound Button Summary

**A Web Audio oscillator engine with ten UI-SPEC cues, one 0.5 master gain and click-free envelopes; a strict mute remembered under `ppp:sound`; and a Sound switch beside Settings on the play screen, with Draw playing the first live cue only after a tap.**

## Performance

- **Duration:** about 17 min
- **Started:** 2026-12-06T21:12:09Z
- **Completed:** 2026-12-06T21:29:48Z
- **Tasks:** 2 (plus the orchestrator's WINDOWS 9 housekeeping commit before them)
- **Files modified:** 9

## Accomplishments

- `src/ui/sound.js`: `createSound({ AudioCtx, settings, doc, now })` returns `{ subscribe, getSnapshot, getServerSnapshot, unlock, play, toggle, setMuted }`; snapshot `on`, `off` or `none`. `CUES` holds all ten cues; `MASTER_GAIN` is 0.5. No import, no console.
- `src/ui/settingsStore.js`: `createSettingsStore({ storage })` with `readMuted()` true only for the exact stored `'off'`, `writeMuted(b)` storing `'off'` or `'on'`, and a visit-long memory fallback. No import.
- `soundStore` in `src/ui/store.js` (window AudioContext or webkitAudioContext, the settings store, document). In Node its snapshot is `none` and the harness and `renderToString` show no Sound control.
- App: `ui.sound` from `useSyncExternalStore`; `soundStore.unlock()` in `onStart`, `draw` and `dismissHandoff`; `draw` calls `unlock()` then `play('draw')` before dispatching; `onToggleSound` (play actions) and `toggleSound` (setup actions, for 06-20).
- `SoundButton` (`id="sound-button"`) left of Settings, `u(8)` apart, in every layout, on play and end screens.
- e2e `sound` group: 22 checks.

## Verification

- `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/layout src/ui src/game/noMathRandom.test.js`: 21 files, 378 passed, 1 skipped (Task 1 gate, re-run on the committed tree as the tracer gate).
- `npx vitest run src/ui/sound.test.js src/ui/settingsStore.test.js src/ui`: 10 files, 239 passed.
- Node check: `sound ok in node`.
- `npm test`: 43 files, 1530 passed, 1 skipped.
- `node e2e/run.mjs sound smoke` (final run, on the Task 2 tree): `E2E OK`.

The sound JSON lines:

```
{"notes":[{"step":"load","contexts":0},{"step":"first draw","oscillators":1,"state":"running"},{"step":"muted draw","oscillators":0},{"step":"unmuted draw","oscillators":1}]}
{"group":"sound","ok":true,"checks":22,"failed":[]}
{"group":"smoke","ok":true,"checks":6,"failed":[]}
```

Stored values tested under `ppp:sound` (Node, `src/ui/settingsStore.test.js`):
- Mutes: exactly `off`.
- Read as sound on: nothing stored, `OFF`, `Off`, ` off`, `0`, `false`, `true`, `{"muted":true}`, `on`, and the empty string (nine named rejected values).
- Also: blocked storage (every call throws), full storage (setItem throws), no storage, and a non-boolean `writeMuted('yes')` storing `on`.

Mutation checks (each file backed up to a temp copy, changed, run, restored from the copy):
- Removing the muted guard in `play()`: the sound group failed "a Draw while sound is off starts no oscillator".
- Ramping to 0 instead of 0.0001: two sound.test.js envelope tests failed.
- A case-folding, trimming read of `ppp:sound`: three settingsStore.test.js rejected-value tests failed.

## Task Commits

0. **Housekeeping: WINDOWS 9 accepted by the user** - `17772eb` (docs)
1. **Task 1: draw cue, engine, store, App, Sound button, e2e** - `c3dfe8f` (feat)
2. **Task 2 RED: failing tests for the ten cues, the rules and the remembered mute** - `7d79227` (test)
3. **Task 2 GREEN: ten cues, the sound rules and the remembered mute** - `18f94e4` (feat)

## TDD Gate Compliance (Task 2)

- RED: `test(06-19)` commit `7d79227` precedes GREEN `feat(06-19)` commit `18f94e4`.
- RED evidence (both `RED_EVIDENCE_OK` from `gsd-tools check tdd-red-evidence`, TAP reports from vitest `--reporter=tap-flat`):
  - `src/ui/sound.test.js > when not to play > 'step' twice 50ms apart plays once`: failed on its length assertion (expected 1, got 0) because `CUES` had no `step` cue. Semantic assessment: the target ran and failed on the planned assertion; not a load, syntax or fixture fault.
  - `src/ui/settingsStore.test.js > ... > reads muted only for the exact stored string 'off'`: failed on `toBe(true)` (got false) against the interface stub. Same assessment.
  - The first combined RED run (41 failed, 30 passed) was refused as `invalid_record` because vitest's TAP puts multi-line `actual` values outside the YAML indent; the two narrower real runs above are the recorded evidence.
- GREEN: all 71 tests pass.

## Files Created/Modified

- `src/ui/sound.js` - the synthesized sound engine and the cue table
- `src/ui/sound.test.js` - the recording fake audio context and every sound rule
- `src/ui/settingsStore.js` - the strict, guarded mute store under `ppp:sound`
- `src/ui/settingsStore.test.js` - stored values, blocked, full and absent storage
- `src/ui/store.js` - `soundStore` singleton with the settings store
- `src/App.jsx` - `ui.sound`, unlock on the three taps, the draw cue, the two toggle actions
- `src/layout/SoundButton.jsx` - the Sound switch, its speaker icons, and `ICON_BUTTON`
- `src/layout/playScreen.jsx` - the Sound button beside Settings; `ICON_BUTTON` imported from SoundButton.jsx
- `e2e/checks/sound.mjs` - real Web Audio checks in Chrome with an oscillator spy

## Decisions Made

See `key-decisions` above. In short: the guards use the audio clock; play() never waits for `running` but stops after a refused resume; glory's second chord holds until its release; one shared `ICON_BUTTON`; the 8 ticks per move cap is 06-26's.

## Deviations from Plan

**1. [Process] Task 2 committed as RED then GREEN instead of one commit**
- **Found during:** Task 2 (tdd="true")
- **Issue:** the plan names one commit, `feat(06-19): ten synthesized cues, the sound rules and a remembered mute`, staging five files. The TDD reference and earlier phase 6 tdd tasks use a `test(...)` commit before the `feat(...)` commit.
- **Fix:** `7d79227` holds the two test files and an interface-only `settingsStore.js` (so its tests fail on assertions, not on a missing module); `18f94e4` uses the plan's message and holds `sound.js`, `settingsStore.js` and `store.js`.
- **Committed in:** 7d79227, 18f94e4

**2. [Scope, small] The sound e2e group checks the projector layout too**
- **Found during:** Task 1
- **Issue:** the plan's e2e step names only the phone checks; step 5 asks for the button in every layout.
- **Fix:** three extra checks on the projector: both buttons present, Sound left of Settings 8u apart on one row, Sound a 44u disc.
- **Committed in:** c3dfe8f

**Total deviations:** 2 (1 process, 1 added checks). **Impact on plan:** none on behavior; every planned truth and acceptance criterion holds.

## Issues Encountered

- The Write tool wrote CRLF into the three Task 2 RED files; git's `eol=lf` normalized them on add (`git ls-files --eol` shows `i/lf w/lf`).

## Facts for Later Plans

- **06-20:** `ui.sound` reaches both screens; setup actions already carry `toggleSound: soundStore.toggle`, so App.jsx needs no edit. `rootProps` does not yet add `data-sound` (06-20 Task step 1). `SoundButton({ id, state, onToggle, style })` renders null unless state is `on` or `off`; its `style` merges over `ICON_BUTTON`. The e2e spy `spyAudio` and helpers `readAudio`, `running`, `finishTurn`, `soundSwitch`, `icon` live in `e2e/checks/sound.mjs` (not exported). The off icon is `svg[data-icon="sound-off"]` with a `[data-slash]` line; on is `data-icon="sound-on"`.
- **06-26:** cue ids are `draw, step, flight, question, trap, freed, shortcut, right, pass, glory`; call `soundStore.play(id)`. The engine refuses a cue while its last instance sounds and keeps 70ms between steps; the cap of 8 step ticks per move is not in the engine and must be applied by the presenter. `play()` does nothing before an `unlock()`, so a cue fired by an effect before any tap stays silent. `ICON_BUTTON` is exported from `src/layout/SoundButton.jsx` for buttons inside dialogs.
- **06-27/06-29:** the only stored value is `ppp:sound` (`on` or `off`) in localStorage; docs/PWA.md has not been updated for it.
- `src/ui/store.js` still imports cleanly in Node: `soundStore.getSnapshot()` is `none` there.
- WINDOWS 9 is waived (user reply "A", 2026-12-06): do not change `ACTION_ROW_H` or CardView text sizing for it.

## User Setup Required

None.

## Next Phase Readiness

Ready for 06-20 (setup and Settings Sound rows, `data-sound`, browser proof of persistence) and 06-26 (the other nine cues at their moments).

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*

## Self-Check: PASSED

- Created files exist: src/ui/sound.js, src/ui/sound.test.js, src/ui/settingsStore.js, src/ui/settingsStore.test.js, src/layout/SoundButton.jsx, e2e/checks/sound.mjs.
- Commits on this branch: 17772eb, c3dfe8f, 7d79227, 18f94e4 (`git merge-base --is-ancestor`); evaluation scope for 06-19 resolves to the plan's commits.
- Acceptance criteria re-run: no `import` and no `console` in sound.js or settingsStore.js; settingsStore.test.js names nine rejected values; sound.test.js asserts no exponential ramp targets 0 across all ten cues and that the master gain is 0.5; play and end baselines pass with no new harness entry.
