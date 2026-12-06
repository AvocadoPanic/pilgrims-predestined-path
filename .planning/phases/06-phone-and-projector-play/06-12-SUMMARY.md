---
phase: 06-phone-and-projector-play
plan: 12
subsystem: ui
tags: [react, dialog, handoff, lay-05, e2e, playwright, vitest]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-07 Pass-to button and PLAY copy; 06-09 phone and compact play layouts, Sheet and dialog helper; 06-10 question card shells; 06-11 setup screen"
provides:
  - "src/ui/turnView.js: turnKey, passPrefixPlayer, handoffFor, createTapGuard (pure, no imports)"
  - "src/layout/Handoff.jsx: full-screen pass-the-device dialog in the next pilgrim's field color"
  - "view model fields turnKey and passPrefix; ui.handoff; action onDismissHandoff; App state dismissedKey"
  - "wide full-density turn message prefix PLAY.passPrefix(name) after a turn that ended on a question card"
  - "characterization entry pass-to-prefix"
  - "e2e handoff group (118 checks)"
affects: [06-13, 06-17, 06-22, 06-23, 06-24, 06-26]

actuals:
  tokens: 15000
  tasks: 3
  commits: 3
plan_head_before: f1beadc18d01b69e1f08d2ee81388260ff7cc66a
plan_head_after: c8ba8948a6f5218959b4669b699d05dbd8c412c2

tech-stack:
  added: []
  patterns:
    - "View state keyed by reducer event counts (turnKey) instead of new reducer actions"
    - "Non-dismissable native dialog: cancel prevented, reopen on close while mounted, once-only action guarded by a tap guard"

key-files:
  created:
    - src/ui/turnView.js
    - src/ui/turnView.test.js
    - src/layout/Handoff.jsx
    - src/layout/Handoff.test.jsx
    - e2e/checks/handoff.mjs
  modified:
    - src/layout/viewModel.js
    - src/layout/playScreen.jsx
    - src/App.jsx
    - src/App.flow.test.jsx
    - src/App.characterization.test.jsx
    - e2e/checks/wide.mjs

key-decisions:
  - "The handoff opens in a layout effect, so the board is never painted uncovered at the start of a turn; the tap guard starts at that moment"
  - "The handoff recap is game.recap (newest non-system journal line); every drawn turn writes a non-system line, so it is always the turn just played, and it is null only before the first turn"
  - "Wide full density marks every turn dismissed through an effect on [layout, key], which gives both rotation rules with one line"

patterns-established:
  - "Handoff hooks: dialog[data-handoff=id], [data-disc], [data-recap], ids handoff-<id>-heading, -hint, -recap"
  - "e2e watch(page)/readWatch(page) MutationObserver pattern to prove a dialog never appeared or two dialogs were never open together"

requirements-completed: [LAY-05]

coverage:
  - id: D1
    description: "Full-screen handoff on phone, tablet and compact density at the start of every turn, in the next pilgrim's field color, with disc, heading, hint and recap (none before the first turn)"
    requirement: LAY-05
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs handoff (phone, tablet, phoneWide firstTurns; phone afterContinue)"
        status: pass
      - kind: unit
        ref: "src/layout/Handoff.test.jsx"
        status: pass
    human_judgment: false
  - id: D2
    description: "Tap guard (399ms refused, 400ms accepted), Escape does nothing, a tap never draws, focus to the deck after dismissal, double taps pass once"
    requirement: LAY-05
    verification:
      - kind: unit
        ref: "src/ui/turnView.test.js#createTapGuard"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs handoff (tap guard, Escape twice, double tap on Pass to, focus checks)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Wide full density: no handoff; the turn message starts with 'Pass to {name}. ' after a turn that ended on a question card until that pilgrim draws; no prefix after the Pass-to button or in phone and compact layouts"
    requirement: LAY-05
    verification:
      - kind: unit
        ref: "src/ui/turnView.test.js#passPrefixPlayer"
        status: pass
      - kind: integration
        ref: "src/App.flow.test.jsx#the wide turn message names the next pilgrim after a Continue passes the turn (LAY-05)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs handoff wide (laptop and projector)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Rotation: a showing handoff goes away when the window becomes wide at full density; back to phone in the same turn shows none; the next turn shows one"
    requirement: LAY-05
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs handoff (rotation)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Reducer, deck stream and recorded games untouched"
    verification:
      - kind: unit
        ref: "src/App.characterization.test.jsx; git diff --quiet af5e2ff -- src/game/engine.js; fixture guard prints 'fixture untouched'"
        status: pass
    human_judgment: false
  - id: D6
    description: "The handoff's look and wording on a real phone (field colors, disc, pill hint, placement) and the default to show it before the first turn"
    verification: []
    human_judgment: true
    rationale: "Visual judgment and the UI-SPEC default 5 (handoff before the first turn) are reviewed at the D-24 sign-off; automation checks structure, colors and sizes only"

duration: 20min
completed: 2026-12-06
status: complete
---

# Phase 6 Plan 12: Pass-to handoff and wide turn-message cue Summary

**A full-screen handoff in the next pilgrim's field color starts every turn on phones, tablets and compact windows (400ms tap guard, Escape ignored, never draws, focus to the deck), and on laptops and projectors the turn message opens with "Pass to {name}. " after a turn that ended on a question card; both are derived from the reducer's own events with no engine change.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-06T17:35:21Z
- **Completed:** 2026-12-06T17:55:31Z
- **Tasks:** 3
- **Files modified:** 11

## Accomplishments

- `src/ui/turnView.js` (pure, no imports): `turnKey(events)`, `passPrefixPlayer(events, spaces)`, `handoffFor({...})`, `createTapGuard({ now, ms = 400 })`.
- `src/layout/Handoff.jsx`: native dialog, `data-handoff={player.id}`, background `player.field`, one surface button (name = heading + hint, description = recap), recap block only when a recap exists, 96u disc with a 4u white ring, Display heading, Body hint in a pill, own vertical scrolling, `extra` as a sibling after the button.
- App keeps `dismissedKey` as view state (reset in `begin`), builds `ui.handoff` through `handoffFor`, and `onDismissHandoff` sets the key and bumps the camera `snap`. An effect marks every turn dismissed while the layout is `wide-full` (rotation rule).
- View model adds `turnKey` and `passPrefix`; the wide full-density MESSAGE paragraph renders `PLAY.passPrefix(name)` then `game.msg` (still one paragraph); phone and compact render the message alone.
- Characterization entry `pass-to-prefix` added (the only new entry in this plan).
- e2e `handoff` group: phone, tablet, phoneWide (compact) first turns with the tap guard and focus; Escape twice; double tap on Pass to; Continue then handoff with the recap and never both dialogs open; laptop and projector with no handoff over six turns and the prefix rule checked after every tap; rotation 390x844 to 1366x650 and back.

### Handoff JSON line

```
{"group":"handoff","ok":true,"checks":118,"failed":[]}
```

Full Task 3 run (`npm run build && node e2e/run.mjs handoff phone wide card camera`): handoff 118, phone 424, wide 103, card 81, camera 102, `E2E OK`. `npm test`: 36 files, 1339 passed, 1 skipped.

### Harness entry added

```js
{ id: 'pass-to-prefix', where: 'trace', legacy: /^.+, the decree awaits\./,
  current: new RegExp('^' + escapeRe(PLAY.passPrefix(NAME_SENTINEL)).split(NAME_SENTINEL).join('.+') + '.+, the road awaits\\.') }
```

## Task Commits

1. **Task 1: full-screen handoff on phones (tracer)** - `502319f` (feat)
2. **Task 2: turn rules as pure functions and the wide prefix** - `388f332` (feat)
3. **Task 3: pin the handoff and prove every layout** - `c8ba894` (test)

## TDD (Task 2, tdd="true")

- **RED:** `npx vitest run src/ui/turnView.test.js src/App.flow.test.jsx` with the tests written first: 16 of 29 turnView tests failed (`passPrefixPlayer is not a function` for the 13 passPrefixPlayer cases; assertion failures for the two view-model cases and the reshuffle case through the same missing function), and 2 flow tests failed on their assertions (`expected false to be true`, no prefix on the message). The guard, handoffFor and turnKey cases passed because Task 1 had already built them. Semantic assessment: the target tests ran and failed for the planned reason (the rule and the fields did not exist); the "is not a function" failures are a missing export, not a syntax or load fault.
- **GREEN:** `passPrefixPlayer`, view-model fields, the wide paragraph prefix; all 161 tests in the Task 2 gate passed.
- **REFACTOR:** none.
- The plan asks for one `feat(06-12)` commit for Task 2, so there is no separate `test(06-12)` RED commit. `workflow.tdd_mode` is off for this project.

## Files Created/Modified

- `src/ui/turnView.js` - pure turn rules
- `src/ui/turnView.test.js` - rules over real reducer games (wayside, trap, named and landmark, shortcut, bonus, reshuffle, plain landing, rest stop, still trapped, 2 to 4 pilgrims, 0/399/400/401ms guard)
- `src/layout/Handoff.jsx` - the dialog
- `src/layout/Handoff.test.jsx` - render pins for all four pilgrims
- `src/layout/viewModel.js` - `turnKey`, `passPrefix`
- `src/layout/playScreen.jsx` - `handoff()` in the phone and compact branches; prefix in the wide paragraph
- `src/App.jsx` - `dismissedKey`, `ui.handoff`, `onDismissHandoff`, wide-full effect
- `src/App.flow.test.jsx` - three prefix cases
- `src/App.characterization.test.jsx` - `pass-to-prefix`
- `e2e/checks/handoff.mjs` - new group
- `e2e/checks/wide.mjs` - `checkMirror` expects the prefix

## Decisions Made

- Layout effect for opening (no frame with the board uncovered); the guard starts there.
- `game.recap` is used as the handoff recap (see Facts).
- One effect on `[layout, key]` implements both rotation rules.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] e2e wide group's checkMirror expected the bare reducer message**
- **Found during:** Task 3 (the verify runs the `wide` group)
- **Issue:** After a Continue passes the turn the wide message now carries the prefix, so `checkMirror` in `e2e/checks/wide.mjs` (not in the plan's file list) would fail; the phase notes predicted this.
- **Fix:** expect `(vm.passPrefix ? PLAY.passPrefix(vm.passPrefix.name) : '') + vm.msg`.
- **Files modified:** e2e/checks/wide.mjs
- **Verification:** wide group 103/103
- **Committed in:** c8ba894

**2. [Rule 3 - Blocking] App.jsx changed in Task 2, which listed five other files**
- **Found during:** Task 2
- **Issue:** Task 1 computed the turn key in App and passed it as `ui.turnKey`; once the view model carries `turnKey`, App and playScreen should read that one value.
- **Fix:** App uses `game.turnKey`; playScreen keys the Handoff by `game.turnKey`; `ui.turnKey` removed.
- **Files modified:** src/App.jsx, src/layout/playScreen.jsx
- **Committed in:** 388f332

---

**Total deviations:** 2 auto-fixed (both Rule 3). **Impact on plan:** no scope change; the engine and the fixture are untouched.

## Issues Encountered

None. The camera group stayed green with the handoff in front of every phone turn (the harness helpers dismiss it).

## Facts later plans need

- **Handoff API:** `Handoff({ player, recap, onDismiss, extra = null })` in `src/layout/Handoff.jsx`. `player` is a view-model player; `recap` is a string or null. `extra` renders after the surface button, inside the dialog. `playScreen.jsx` does not pass `extra` yet; 06-26 adds the Sound button there through `handoff(game, ui, actions)`.
- **Hooks:** `dialog[data-handoff="<id>"]` (open while showing), `[data-disc]`, `[data-recap]`, ids `handoff-<id>-heading`, `handoff-<id>-hint`, `handoff-<id>-recap`. The surface button is `dialog[data-handoff] > button`.
- **State:** `ui.handoff` is `null | { player, recap }` (recap is the journal entry; playScreen passes `.text`); `actions.onDismissHandoff`; App `dismissedKey` resets in `begin`. `game.turnKey` and `game.passPrefix` (a players entry or null) come from the view model.
- **Tap guard:** `createTapGuard({ now })` with its default `ms = 400`; Handoff does not import `MOTION.tapGuard` (same value). A motion plan that changes the token should pass `ms: MOTION.tapGuard`.
- **Timing:** the handoff appears at once and has no fade; 06-22 to 06-24 add the 400ms turn-end hold and the fade (motion rules 2 and M7). It opens in `useLayoutEffect`, so it is open before the first paint of the new turn.
- **Focus:** after dismissal a `setTimeout(0)` focuses `#draw-card`. After Continue on a card, `continueTurn`'s own deck focus is a no-op while the handoff is modal; focus stays on the surface button.
- **Recap source:** `game.recap` is the newest non-system journal line. Every drawn turn writes at least one non-system line (move, jump, freed, stuck, shortcut, bonus, wayside), so it is the line of the turn just played; a reshuffle line is system and is skipped. It is null only before the first draw.
- **Wide prefix:** `passPrefixPlayer` fires for a land on any non-normal space, a wayside, trap, shortcut or bonus event between the previous deal/turn and the newest turn event. Only the wide full-density branch renders it. Owned phrases are still absent from non-test files under src/layout, src/ui and App.jsx.
- **e2e:** `node e2e/run.mjs handoff` (118 checks). Reusable helpers in `e2e/checks/handoff.mjs` (module-level, not exported): `plainFirst(numP)`, `readHandoff`, `readPlay` (layout, density, message, deckEnabled, focus, activeIndex), `watch`/`readWatch` (MutationObserver flags `seen`, `both`), `until`, `wideMessage(mm)`. Each phone turn through the harness helpers costs 450ms in `dismissHandoff`.
- **06-13 (Large text) at 844x390:** the compact handoff content (recap, 64u, 96u disc, 32u, Display heading, 16u, pill) is about 340px tall at normal text, estimated from units and not measured; with Large text it will scroll inside the surface button, which already has `overflow-y: auto`.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for 06-13. Open items unchanged from the phase notes (WINDOWS entries 4 and 7).

## Self-Check: PASSED

- Files: src/ui/turnView.js, src/ui/turnView.test.js, src/layout/Handoff.jsx, src/layout/Handoff.test.jsx, e2e/checks/handoff.mjs all exist.
- Commits 502319f, 388f332, c8ba894 are ancestors of HEAD.
- `git diff --quiet af5e2ff -- src/game/engine.js` succeeds; the fixture guard prints "fixture untouched"; `src/ui/turnView.js` has no import statement; INTENTIONAL_COPY_CHANGES gained one entry (`pass-to-prefix`).

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
