---
phase: 06-phone-and-projector-play
plan: 27
subsystem: testing
tags: [e2e, playwright, web-audio, sound, overflow, docs]

requires:
  - phase: 06-26
    provides: sound cues on the presenter timeline and uiCues, dialog Sound buttons (placement dialog-phone / dialog-wide), the oscillator spy
  - phase: 06-17
    provides: overflow backstop group and the longestCard scenario
provides:
  - e2e sound group cue map (all ten cues decoded by wave, pitch and offset), seven silence checks and the limits, printed as a {"sound": ...} line
  - e2e overflow group part (e): the dialog Sound button above the sheet on the longest card at Large text, plus wide-layout measurements
  - docs/PWA.md "Sound preference" section and a corrected start handoff shape
affects: [06-28, 06-29]

actuals:
  tokens: 10000
  tasks: 1
  commits: 1
plan_head_before: 5baa8271a1875169ad4d95279485afd8c59cb60c
plan_head_after: 8769133024a834ead01cf601ab62a70c78f144de

tech-stack:
  added: []
  patterns:
    - "Cue decoding: an oscillator list is matched to cues only when every voice of a cue (wave, first scheduled frequency, offset from the cue's start, partials included) is present, bigger cues first"
    - "Cue oracle: the cues a tap should sound come from the mirror's new events (jump that moves -> flight, shortcut, freed, trap, win -> glory, turn -> pass, an opened non-trap card -> question), so each moment is an exact match, not a 'contains'"

key-files:
  created: []
  modified:
    - e2e/checks/sound.mjs
    - e2e/checks/overflow.mjs
    - docs/PWA.md

key-decisions:
  - "Every character card lands on a named space and opens its card, so the flight moment hears S1 + S3 + S4 and the handoff note S9 is taken from the Continue that passes the turn (there is no character draw that ends on a plain space)"
  - "The 'Pass' in the silence list is the quiz Pass answer (UI-SPEC 'No sound for' row); the Pass-to button shows the handoff, which correctly plays S9"
  - "Wide-layout Sound button overlap is measured and recorded (WINDOWS 11), not judged, per the orchestrator's instruction"

patterns-established:
  - "limits(ctx, report, page, label): per page, read 4.5s after the last tap: nothing starts 4s after it, no same-cue overlap, no stray oscillator"

requirements-completed: [LAY-01, LAY-02]

coverage:
  - id: D1
    description: "All ten cues heard at their moments, each tap hearing exactly the cues its events call for"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs sound (cue map: ...)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Silence: wrong answer, quiz Pass, Large text toggle, Journal and Settings sheets, board drag, a whole turn muted, a whole turn hidden; no overlap, nothing 4s after the last tap; reduced motion keeps sound"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs sound (silence: ..., limits ..., reduced: ...)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Dialog Sound button fully visible above the sheet on the longest card at Large text, 320x568 and 390x844"
    requirement: LAY-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs overflow (part e)"
        status: pass
    human_judgment: false
  - id: D4
    description: "docs/PWA.md Sound preference section and corrected start handoff shape"
    verification:
      - kind: other
        ref: "grep -c ppp:sound docs/PWA.md (2)"
        status: pass
    human_judgment: false

duration: 26min
completed: 2026-12-07
status: complete
---

# Phase 6 Plan 27: Cue map, silence rules and the sound preference docs Summary

**The sound e2e group now decodes every oscillator Chrome starts into the ten cues and proves each tap hears exactly the cues its events call for, that seven kinds of moment stay silent, and that nothing overlaps or loops; the overflow group checks the dialog Sound button above the longest card's sheet; docs/PWA.md documents `ppp:sound`.**

## Performance

- **Duration:** 26 min
- **Started:** 2026-12-07T03:06:00Z
- **Completed:** 2026-12-07T03:32:00Z
- **Tasks:** 1
- **Files modified:** 3

## Accomplishments

- `e2e/checks/sound.mjs`: `decode()` turns oscillators into cues (all voices must match: wave, first scheduled frequency, offset, partials); `expectedCues()` derives the cues a tap should sound from the mirror's new events; eight cue-map pages on a phone with motion on (flight, trap and escape, shortcut draw and ride, right answer and bonus, wrong answer, quiz Pass, glory, reduced motion), plus muted and hidden whole-turn runs. Group: 248 checks (177 before).
- `e2e/checks/overflow.mjs` part (e): longest card, Large text, Go deeper open: the dialog's Sound button is inside the viewport, on top at its center and wholly above the sheet on 320x568 and 390x844; laptop and projector are measured (pick state and deeper) and reported. Group: 291 checks (281 before).
- `docs/PWA.md`: new "Sound preference" section after "Seed links"; the Seed links handoff bullet now gives the real shape (`{ numP }` plus `seed`, `quiz: true`, `large: true` when set; sessionStorage; strict `true` on read); "What ships" names `src/ui/sound.js` and `src/ui/settingsStore.js`.

## Task Commits

1. **Task 1: prove the cue map and the silence rules; docs: sound preference** - `8769133` (test)

## Sound JSON line

```json
{"sound":{"cues":{"flight":true,"draw":true,"pass":true,"trap":true,"freed":true,"question":true,"shortcut":true,"right":true,"step":true,"glory":true},"silence":{"sheets":true,"largeText":true,"drag":true,"wrongAnswer":true,"quizPass":true,"muted":true,"hidden":true},"limits":{"pages":8,"oscillators":150,"cues":112,"late":0,"overlaps":0,"stray":0},"reduced":{"oneStep":true,"question":true},"bonusTicks":2,"summary":{"cuesHeard":"10/10","silencePassed":"7/7"}}}
```

Where each cue is heard: S1 draw (sweep from 900 Hz first on the flight draw), S2 step (two bonus ticks after the right answer's Continue; walk ticks on the trap, escape and shortcut draws), S3 flight (sine from 400 Hz, character card), S4 question (shortcut scenario's draw, motion on; and with reduced motion), S5 trap (triangles 220 and 165 Hz, no 440/659 pair), S6 freed (523, 659, 784 Hz), S7 shortcut (five sines 523 to 880 Hz, one each), S8 right (659, 1318, 880, 1760 Hz), S9 pass (one sine at 392 Hz when the turn passes), S10 glory (349, 440, 523 Hz, then 330, 392, 523 Hz 900ms later).

## Overflow line (soundButton part)

| preset | text | button y (px) | card top (px) | gap above card | covers card | painted text under it |
|---|---|---|---|---|---|---|
| phoneSmall 320x568 | Large | 56 to 100 | 108 | 8 | no | none |
| phone 390x844 | Large | 103 to 147 | 155 | 8 | no | none |
| laptop 1366x650 | Large | 8.7 to 56.3 | 17.3 | -39 | yes | none |
| projector 1920x1080 | Large | 14.4 to 93.6 | 28.8 | -64.8 | yes | none |
| projector 1920x1080 | normal | 14.4 to 93.6 | 28.8 (deeper), 88.2 (pick) | -64.8 | yes | deeper: part of a body line ("(Council of Trent Session VI, ch. VII (W...", ". Reformed churches say a sinner is made") |

Projector open item from 06-26: confirmed. With normal text, Go deeper open and the body scrolled (945px), a screenshot shows the button covering part of the word "Waterworth". The text can be scrolled out from under it. Recorded as WINDOWS entry 11 (todo, src/layout/SoundButton.jsx), not redesigned.

Plan verification: `npm test` 46 files, 1679 passed, 1 skipped (pre-existing). `npm run build && node e2e/run.mjs sound overflow reduced-motion`: E2E OK (248 / 291 / 82).

## Decisions Made

See key-decisions.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Accuracy] The flight moment also hears the question chime, and S9 comes from a Continue**
- **Found during:** Task 1
- **Issue:** the plan expected a character-card draw to start S3; in every deck checked (400 seeds) a first-draw character card lands on its named space and opens a question card, so the exact-cue check must include S4, and no Pass-to button follows it.
- **Fix:** the flight deck finder accepts a non-trap card; the handoff note is checked on the Continue that passes the turn.
- **Files modified:** e2e/checks/sound.mjs
- **Committed in:** 8769133

**2. [Rule 1 - Accuracy] The text-under-button measure clips to painted area**
- **Found during:** Task 1
- **Issue:** the first measurement counted text lines scrolled out of the card body as "under" the phone buttons.
- **Fix:** each text rect is cut to the clipping boxes between it and the card frame before testing.
- **Committed in:** 8769133

### Other notes

- `cueMap` is exported from sound.mjs (used once through a temporary scratch group during development; the scratch file was deleted and never committed).
- docs/PWA.md: the old line said the handoff was kept out of localStorage but did not say where it lives; it now says sessionStorage, as `src/pwa/startHandoff.js` reads it.

**Total deviations:** 2 auto-fixed. **Impact on plan:** none on scope.

## Issues Encountered

None in the final run. A first draft of the drag check dragged down and back, which left the board where it started at the board's bottom edge; it now drags down, and up only if the view did not move.

## For later plans

- `decode(oscs)`, `expectedCues(before, after, { drew })`, `limits(...)` and `markTaps(page)` are module-local in e2e/checks/sound.mjs; `cueMap(ctx)` is exported.
- The sound group now prints `{"sound": ...}` on every run (not only with SOUND_NOTES); the cue map part alone took 1m48s when run by itself.
- WINDOWS 11 (open): wide-layout dialog Sound button over the top of a tall centered card; a placement decision for the user or a later plan.
- 06-29's two-deploy check: the handoff shape is now documented in docs/PWA.md "Seed links".

## User Setup Required

None.

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-07*

## Self-Check: PASSED

- FOUND: e2e/checks/sound.mjs, e2e/checks/overflow.mjs, docs/PWA.md
- FOUND: commit 8769133
