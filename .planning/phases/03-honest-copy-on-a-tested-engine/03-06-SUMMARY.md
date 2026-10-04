---
phase: 03-honest-copy-on-a-tested-engine
plan: 06
subsystem: content
tags: [copy, accuracy, guard, vitest, epigraph, tulip]
requires:
  - phase: 03-honest-copy-on-a-tested-engine
    provides: "Copy module with every screen string (03-05); characterization fixture and INTENTIONAL_COPY_CHANGES (03-01)"
provides:
  - "Rewritten copy: Bunyan pilgrim names, no fake-choice lines, journal title, verified Beveridge epigraph, TULIP as a summary of the Canons of Dort, overshoot rule"
  - "ANCHORS (per-line doctrinal anchors) and EPIGRAPH_SOURCE (verification record), both unrendered"
  - "src/test-utils/bannedPhrases.js and a three-layer guard (copy module, source files, built bundle) plus the ACC-06 status-word checks"
affects: [03-07, 03-08, 04]
actuals:
  tokens: 7700
  tasks: 3
  commits: 3
plan_head_before: 09014b2b8f9bfbd7263b68c85cca51df416660cf
tech-stack:
  added: []
  patterns:
    - "One shared banned-phrase list (src/test-utils/bannedPhrases.js) read by every guard layer; layer 1 walks every export of the copy module and calls each function with sample arguments"
    - "INTENTIONAL_COPY_CHANGES entries keep the legacy side as a literal regex and build the current side from the copy module, so sign-off edits need no new regex"
key-files:
  created:
    - src/test-utils/bannedPhrases.js
    - src/content/sourceScan.test.js
  modified:
    - src/content/copy.js
    - src/content/copy.test.js
    - src/App.jsx
    - src/App.characterization.test.jsx
    - src/App.smoke.test.jsx
    - src/build-output.test.js
key-decisions:
  - "TULIP rows render as one text run ' {name}: {gloss}' after the bold letter, so the five rows are copy-module data and the guard sees each gloss whole"
  - "The anchor for the TULIP label is written 'Dort, the five heads of doctrine' so the unrendered anchor never appears as a substring of the on-screen label"
  - "Anchor notes make no claim about Catholic teaching; they compare only with the Remonstrants, whose positions Dort answers"
  - "A screen exemption 'deal-log-screen' was added next to the plan's trace entries, because the start log line also renders in the play and end screen baselines"
requirements-completed: [ACC-04, ACC-05, ACC-06]
coverage:
  - id: D1
    description: "No player name, status message, log line or end-screen line labels a player; pilgrims are Christian, Faithful, Hopeful, Christiana"
    requirement: ACC-06
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#ACC-06: no player is labeled"
        status: pass
    human_judgment: true
    rationale: "Tone of the replacement end-screen joke and the names need the D-13 sign-off in plan 03-07"
  - id: D2
    description: "Start, turn, rules note, Play Again and log title no longer teach fatalism; Submit to Providence kept"
    requirement: ACC-05
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#guard layer 1: the copy module"
        status: pass
      - kind: unit
        ref: "src/App.characterization.test.jsx#renders the same screen text"
        status: pass
    human_judgment: true
    rationale: "Whether each rewrite is funny and accurate is a judgment call settled at D-13"
  - id: D3
    description: "Setup epigraph is the verified Beveridge sentence with a named edition and an EPIGRAPH_SOURCE record"
    requirement: ACC-04
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#epigraph (ACC-04)"
        status: pass
      - kind: other
        ref: "curl CCEL institutes.txt | grep -c sentence printed 1 on 2026-10-04"
        status: pass
    human_judgment: false
  - id: D4
    description: "Three-layer guard fails npm test if a retired phrase returns in copy, source or the built bundle, and each layer fails when it scans nothing"
    requirement: ACC-05
    verification:
      - kind: unit
        ref: "src/content/copy.test.js, src/content/sourceScan.test.js, src/build-output.test.js#copy guard in the build output"
        status: pass
      - kind: other
        ref: "four mutation commands printed phrase, name, source and bundle 'caught'"
        status: pass
    human_judgment: false
  - id: D5
    description: "TULIP glosses restate their anchors and are not equally true of the Remonstrants"
    requirement: ACC-05
    verification:
      - kind: unit
        ref: "src/content/copy.test.js#TULIP (D-17)"
        status: pass
    human_judgment: true
    rationale: "Doctrinal accuracy of each gloss needs the human reviewer at D-13; Total Depravity is only partly distinctive"
duration: 12min
completed: 2026-10-04
status: complete
---

# Phase 3 Plan 06: Honest Copy and the Phrase Guard Summary

**The pilgrims are now Christian, Faithful, Hopeful and Christiana; every fatalist line is rewritten as an accurate joke; the setup screen opens with the verified Beveridge epigraph (Institutes III.24.5) and a TULIP summary labeled as the Canons of Dort; and a three-layer guard fails npm test if a retired phrase returns in the copy, the source or the built bundle.**

Base SHA before the plan: `09014b2b8f9bfbd7263b68c85cca51df416660cf`. All wording is provisional until the D-13 sign-off in plan 03-07.

## Performance

- **Duration:** about 12 min
- **Completed:** 2026-10-04T21:42Z
- **Tasks:** 3 (one tracer, two auto)
- **Files:** 8 (2 created, 6 modified)

## Accomplishments

- Task 1 (tracer): `PLAYER_NAMES`, the deal message and log line, the turn message, the rules note, the end lines, Play Again and the log title rewritten in `src/content/copy.js`, with `ANCHORS`, the shared `src/test-utils/bannedPhrases.js` and guard layer 1 plus the ACC-06 checks in `src/content/copy.test.js`. `CURRENT_NAMES` now reads `PLAYER_NAMES`.
- Task 2: epigraph, `EPIGRAPH_SOURCE`, `SETUP.tulipLabel`, TULIP rows `{letter, name, gloss}`, the shortcut sentence and `SETUP.overshoot`; `App.jsx` renders the label, the rows and the overshoot paragraph; the rendered-HTML smoke check uses `normalizeHtml`.
- Task 3: `src/content/sourceScan.test.js` (layer 2) and `describe('copy guard in the build output')` (layer 3, reusing the existing build, additions only).
- The legacy fixture was not touched; every wording change is an `INTENTIONAL_COPY_CHANGES` entry.

## Old versus new, with anchors (for the D-13 sign-off sheet)

Anchors live only in the unrendered `ANCHORS` export. Wording follows Schaff, Creeds of Christendom vol. 3, as recorded in 03-RESEARCH.md.

| Line id | Old | New | Anchors |
|---------|-----|-----|---------|
| names | The Elect / The Pilgrim / The Saint / The Vessel | Christian / Faithful / Hopeful / Christiana | plain (D-08, Bunyan) |
| deal.msg | The deck is shuffled. The outcome is fixed. {name}, submit to Providence. | The deck is shuffled. {name}, submit to Providence, and then actually draw. | WCF 5.3 |
| deal.log | The decree is sealed. (ornament marks) | The pilgrims set out. (ornament marks) | plain |
| turn.msg | {name}, the decree awaits. | {name}, the road awaits. (stuck suffix unchanged) | plain |
| setup.note | There are no decisions. The deck was shuffled before you sat down. You merely discover what was always ordained. | The deck was shuffled before you sat down, but you are not a pawn. Grace does not treat people like blocks of wood; the pawns are the little wooden ones. | WCF 3.1, WCF 9.1, Dort III/IV.16 (paraphrase, no quotation) |
| end.lines | This was determined before the first card was drawn. / The others were never going to arrive. | A pilgrim's progress is not a race. (It is, however, a board game, and someone has to win.) | plain |
| end.playAgain | Play Again (as if you had a choice) | Play Again (God ordains the means; you are the means) | WCF 3.6; alternative for sign-off: Play Again (the means are still available) |
| play.logTitle | the old register title | The Pilgrim's Journal | plain |
| epigraph | Calvin, III.21.5 line (not in Beveridge) | "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election." with attribution Calvin, Institutes III.24.5, trans. Henry Beveridge (1845) | EPIGRAPH_SOURCE |
| tulip.label | none | TULIP: a summary of the Canons of Dort | Dort |
| tulip.T | You cannot choose your path. | Sin reaches every part of us. Left alone, no pilgrim is willing or able to turn back to God. Drawing your own card does not count. | Dort III/IV.3, WCF 9.1 |
| tulip.U | The deck chose you. | Not a lottery and not earned, not even by faith God saw coming. (The deck, on the other hand, is just shuffled.) | WCF 3.5 |
| tulip.L | Not every pilgrim reaches Glory. | Christ's death is enough for the whole world and effective for all who are given to him. | Dort II.3, II.8 |
| tulip.I | When drawn forward, you must go. | God's call changes the heart and does not fail. You come gladly; nobody is dragged. | WCF 10.1, Dort III/IV.16 |
| tulip.P | The elect cannot fall away. | God keeps his people. They may stumble badly and for a while, and he still brings them home. | WCF 17.1, WCF 17.3 |
| rules.shortcuts | ...Two shortcuts exist for those Providence favors. | ...Two shortcuts, the Narrow Way and the Path of Election, skip you ahead when you land on them. Nobody earns them; you just walk in. | WCF 3.5 |
| rules.overshoot | none | No space of your color ahead? Straight to Glorification. | D-02 |

## Verification output

- Task 1 verify: `npx vitest run src/content src/App.characterization.test.jsx src/App.flow.test.jsx src/App.smoke.test.jsx` 4 files passed. Fixture history check printed `0` (only `test(03-01)` commits touch it).
- Task 2 verify: same set passed (112 passed, 1 skipped); the node check printed `epigraph and tulip ok`.
- Task 3 verify: sourceScan and build-output passed (16 tests); `only additions` printed for `git diff 954afec -- src/build-output.test.js`.
- Final `npm test`: 15 files, 340 passed, 1 skipped (the recorder).
- **D-16 network re-check (2026-10-04):** `curl -sL https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt | tr -s ' \n' ' ' | grep -c "<sentence>"` printed `1`. The epigraph sentence matches the CCEL Beveridge text.
- **Mutation results (never committed, files restored and compared):**
  1. Appended `The decree is sealed.` export to copy.js: `phrase mutation caught`.
  2. Replaced `Hopeful` with `The Saint` in `PLAYER_NAMES`: `name mutation caught`.
  3. Appended `The outcome is fixed.` to `src/pwa/store.js`: `source mutation caught`.
  4. Reset `PLAY.logTitle` to the retired title: `bundle mutation caught`.

## Task Commits

1. **Task 1: rename the pilgrims and rewrite the fake-choice lines with a copy guard (tracer)** - `0ab0b6e` (feat)
2. **Task 2: verified Beveridge epigraph, accurate TULIP and honest rules, anchors off screen** - `c21f49a` (feat)
3. **Task 3: fail the build on a retired phrase in source or the built bundle** - `798b67a` (test)

**Plan metadata:** committed after this summary (docs).

## Files Created/Modified

- `src/content/copy.js` - rewritten copy, `ANCHORS`, `EPIGRAPH_SOURCE`
- `src/test-utils/bannedPhrases.js` - shared phrase list, old names, status pattern, `normalize`, `normalizeHtml`
- `src/content/copy.test.js` - layer 1, ACC-06, epigraph, TULIP, anchors-off-screen and typography checks
- `src/content/sourceScan.test.js` - layer 2
- `src/build-output.test.js` - layer 3 (additions only)
- `src/App.jsx` - TULIP label, TULIP rows from the copy module, overshoot paragraph
- `src/App.characterization.test.jsx` - `CURRENT_NAMES` from the copy module; 13 new `INTENTIONAL_COPY_CHANGES` entries
- `src/App.smoke.test.jsx` - rendered-HTML checks through `normalizeHtml`

## Decisions Made

See key-decisions above. The trace-side exemptions (`deal-msg`, `deal-log`, `turn-msg`) follow the comparator's existing rule: a legacy line matching the entry is exempt, and the current line only has to be non-empty.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Screen exemption for the start log line**
- **Found during:** Task 1
- **Issue:** The start log line also appears as the first log run on the play and end screen baselines, so a trace-only exemption would leave the screen comparison failing.
- **Fix:** Added `deal-log-screen` (screen) beside the plan's `deal-log` (trace) entry.
- **Files modified:** src/App.characterization.test.jsx
- **Committed in:** 0ab0b6e

**2. [Rule 3 - Blocking] Extra file staged in Task 2**
- **Found during:** Task 2
- **Issue:** Action 5 extends `BANNED_PHRASES`, which lives in `src/test-utils/bannedPhrases.js`, a file the task's `<files>` list omits.
- **Fix:** Staged it with the Task 2 commit.
- **Committed in:** c21f49a

**3. [Rule 1 - Bug] Anchor text collided with the on-screen label**
- **Found during:** Task 2
- **Issue:** The anchor 'Canons of Dort' for the TULIP label is a substring of the rendered label, so the anchors-off-screen test failed.
- **Fix:** Anchor reworded to 'Dort, the five heads of doctrine'.
- **Committed in:** c21f49a

**Total deviations:** 3 auto-fixed (2 blocking, 1 bug). **Impact:** none on scope.

## Issues Encountered

None beyond the deviations. Git reports the pre-existing CRLF-to-LF warning on `src/App.jsx`.

## Flags for the 03-07 sign-off sheet

- All wording above is a draft for D-13. Jokes to judge: the pawn line, the end-screen line, Play Again, the lottery line in U and the "Drawing your own card does not count" line in T.
- Total Depravity is the weakest against the "equally true of an Arminian or a Catholic" test; the gloss leans on "willing or able" (Dort III/IV.3). I made no claim about Catholic teaching anywhere, including in the unrendered notes.
- The Remonstrant comparisons in the `ANCHORS` notes (foreseen faith, atonement for believers, resistible grace, falling away) are my summaries of their positions and are not backed by a primary source in the planning docs; check them before Phase 4 treats them as verified.
- "Path of Election" keeps its name and its "finds" message (user decision 2); it is raised again at D-13.
- Play Again alternative: "Play Again (the means are still available)".
- The Bunyan Slough helper joke was not used (unverified, RESEARCH A7).
- The grade 6 to 8 reading level (ACC-07) was judged by eye, not measured.

## Known Stubs

None.

## Threat Flags

None. T-03-16 to T-03-19 are mitigated: all three guard layers plus the rendered-HTML check each proven by a mutation; epigraph tested for exact equality and re-checked against CCEL; per-layer minimum counts; no rendered string carries a WCF or Dort citation.

## Next Phase Readiness

- 03-07 can present the table above as the sign-off sheet; edits at sign-off are one-file changes to `src/content/copy.js`, and the characterization exemptions and guards read current values from it.
- ACC-04, ACC-05 and ACC-06 are declared by this plan; completion in REQUIREMENTS.md depends on `requirements.ready-ids` while 03-07 and 03-08 still declare them.

## Self-Check: PASSED

- Files present: src/test-utils/bannedPhrases.js, src/content/sourceScan.test.js, src/content/copy.js, src/content/copy.test.js, src/App.jsx.
- Commits present: 0ab0b6e, c21f49a, 798b67a; `git rev-list --count 09014b2..HEAD` = 3 before this summary.
- Acceptance greps for all three tasks were run and passed (names, `ANCHORS`, `flattenCopy`, `normalizeHtml`, `copy guard in the build output`, additions-only diff, fixture history 0).

---
*Phase: 03-honest-copy-on-a-tested-engine*
*Completed: 2026-10-04*
