---
phase: 06-phone-and-projector-play
plan: 28
subsystem: testing
tags: [e2e, playwright, screenshots, sign-off, d-24]

requires:
  - phase: 06-27
    provides: every Phase 6 screen built and checked; the 1A card position and the 2A handoff guard
  - phase: 06-16
    provides: the contrast group's screen walk, which the signoff group follows
provides:
  - e2e signoff group (requires --out): 40 JPEG screenshots, signoff/index.html and 06-SIGNOFF.md from the production build in one command
  - 06-SIGNOFF.md with the user's reply "approve" and "Status: approved" (D-24 met)
  - WINDOWS entry 12 (compact handoff text under its Sound button), waived by the user
affects: [06-29]

actuals:
  tokens: 19300
  tasks: 3
  commits: 3
plan_head_before: 356ac3d712a3c1c9dadd7e749cafb99dbae577ce
plan_head_after: aa1ebbe31ac7ccacc8330c27979f4fe9d37079ff

tech-stack:
  added: []
  patterns:
    - "Screenshot settle: wait for document.fonts.ready and for no running animation with a finite end (at most 3s), then two frames, before page.screenshot"
    - "Sheet regeneration keeps everything from '## Reply' to the end of an existing sheet, so the recorded reply and status survive a rerun"

key-files:
  created:
    - e2e/checks/signoff.mjs
    - .planning/phases/06-phone-and-projector-play/06-SIGNOFF.md
    - .planning/phases/06-phone-and-projector-play/signoff/index.html
    - .planning/phases/06-phone-and-projector-play/signoff/ (40 JPEG files, 6.5 MB)
  modified:
    - e2e/checks/card.mjs
    - .planning/WINDOWS.md

key-decisions:
  - "The sign-off games use four pilgrims (deck 2224A4 found by a seed search; Quiz mode deck 222224), so the chips, the standings, a trapped pilgrim and the gold pilgrim's dark token number all show"
  - "The quiz reveal screenshot scrolls the card body to start at the right answer; the Go deeper text is below the visible part"
  - "Q19 and Q20 were added beyond the 18 UI-SPEC defaults: the compact handoff finding (WINDOWS 12) and keeping the screenshots in the repository"
  - "User reply 'approve' (2026-12-07): every default stands; WINDOWS 12 waived as a known limit; screenshots stay committed; the existing journal line with a long dash (src/content/copy.js:75) is unchanged"

patterns-established:
  - "measureHandoff (in signoff.mjs): text lines and the disc under a dialog's Sound button at rest and while the surface scrolls"

requirements-completed: []

coverage:
  - id: D1
    description: "40 screenshots (phone 390x844 DPR 3 with safe areas, 1920x1080, handoff at 844x390), Large text off and on, each at least 20 kB, linked from the sheet and the gallery page"
    requirement: LAY-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs signoff --out .planning/phases/06-phone-and-projector-play/signoff (75 checks, E2E OK); sheet check 'sheet ok: 40 images, 20 questions'"
        status: pass
    human_judgment: false
  - id: D2
    description: "The user approved the look (D-24)"
    requirement: LAY-02
    verification:
      - kind: other
        ref: "06-SIGNOFF.md Reply section and 'Status: approved'"
        status: pass
    human_judgment: true

duration: 81min
completed: 2026-12-07
status: complete
---

# Phase 6 Plan 28: D-24 sign-off sheet Summary

**One command (`node e2e/run.mjs signoff --out ...signoff`) plays seeded four-pilgrim games in the production build and writes 40 screenshots, a gallery page and the sign-off sheet with 20 questions; the user replied "approve" on 2026-12-07, so the look is signed off with no edits.**

## Performance

- **Duration:** 81 min (includes the wait for the user's reply)
- **Started:** 2026-12-07T06:39:47Z
- **Completed:** 2026-12-07T08:01:00Z
- **Tasks:** 3 (Task 2 was the blocking checkpoint)
- **Files:** 4 created or modified, plus 40 images

## Accomplishments

- `e2e/checks/signoff.mjs` (new group `signoff`, refuses to run without `--out`): seed search for a four-pilgrim game with a question card, a plain landing, a trapped pilgrim after six turns and an end (2224A4, 51 taps) and for the first quiz card (222224, one draw). It captures the 10 screens on phone and projector, normal and Large, plus the handoff at 844x390, as `NN-<screen>-<preset>-<normal|large>.jpg` (JPEG quality 85). The group fails if a capture is missing or under 20 kB. Before writing, it removes old captures so the folder holds exactly 40.
- `signoff/index.html`: plain dark page, one heading per screen, phone pairs at 300px and wide pairs at 900px, captions, relative links, no script and no external request.
- `06-SIGNOFF.md`: the 40-row picture table, "What a picture cannot show" (M1 to M10, C1 to C6, S1 to S10), Q1 to Q18 (one per UI-SPEC default, with the default as built, measured values and the screenshots), Q19 (new finding), Q20 (screenshots in the repository), the "New wording" table read from copy.js, then the Reply section.
- Measured while capturing:
  - Body text is 32.4px at 1920x1080 and 43.2px with Large text; on the phone it is 18px and 24px.
  - The wide journal with Large text starts at y 1051 of 1080, so 0 of 25 lines show without scrolling the panel; without Large text 4 lines show (Q16).
  - The compact handoff's Sound button covers "Last turn" at rest at both text sizes; with Large text the recap line passes under it while scrolling (Q19, WINDOWS 12).
  - The phone handoffs are clear.

## Captures opened and checked

- `05-deck-phone-normal.jpg`: phone play screen. Four chips, board with tokens at START, Sound and Settings buttons, Journal row, turn message, deck.
- `23-quiz-reveal-projector-normal.jpg`: centered card starting below the dialog Sound button (1A), options and the plain answer, Continue with the bonus note.
- `28-handoff-phoneWide-large.jpg`: compact handoff with Large text. Blue field, recap, disc 2, "Pass to Faithful", hint pill; the Sound button sits over "Last turn".
- Also opened: 29 (phone Journal sheet with standings and a trapped line), 32 (projector journal at Large text, journal pushed below the fold), 39 (projector end, rays and the end block).

## Task Commits

1. **Task 1: sign-off sheet with 40 emulated screenshots** - `02a5e1d` (docs)
2. **Task 2: blocking checkpoint** - no commit; the user replied "approve"
3. **Task 3: record the sign-off** - `bd84a80` (fix: card e2e check) and `aa1ebbe` (docs)

## User reply (Task 2)

Received 2026-12-07, verbatim: `approve`

Presented as: reply "approve" to keep everything as listed, or "edit:" plus your changes. Every default stands: Q1 to Q18 as built (including Q16); Q19, WINDOWS 12 accepted and waived; Q20, the screenshots stay in the repository; the long dash in the existing journal copy at src/content/copy.js:75 stays.

Edits: none. Final status line in the sheet: `Status: approved`.

## Verification (Task 3)

- `npm test`: 46 files, 1691 passed, 1 skipped.
- `node e2e/run.mjs shell smoke camera wide phone card setup handoff large-text wakelock contrast overflow`:
  - All groups passed except card. Counts: shell 126, smoke 6, camera 102, wide 103, phone 424, setup 61, handoff 135, large-text 85, wakelock 33, contrast 155, overflow 391.
  - card failed two checks (see Deviation 1). After the fix, card alone passed with 81 checks.
- `node e2e/run.mjs look sound motion reduced-motion celebrations`:
  - look 38, sound 248, motion 107 and reduced-motion 82 passed.
  - celebrations threw once in that run: a 30s timeout waiting for `#draw-card`.
  - Alone, it then failed once on "phone win: the rings start about 300ms apart" (first frames 500, 850, 1266ms), and passed the next run (125 checks). Both failures are timing on a busy machine; no code in that path changed in this plan.
- The sign-off status check prints `Status: approved`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Card e2e group still expected the pre-1A card position**
- **Found during:** Task 3, full e2e rerun
- **Issue:** "laptop/projector overlay: the card is centered within 2px" failed by 23.8px and 39.6px. That is exactly 22u. Since ca3b37d (user decision 1A) the scrim pads 60u at the top and 16u elsewhere, so a short card sits 22u below the window's middle. The check had not been updated with 1A.
- **Fix:** the check now centers on the box below the Sound button: (60u + window height - 16u) / 2.
- **Files modified:** e2e/checks/card.mjs
- **Commit:** bd84a80

### Other notes

- Task 1 is a tracer task. I wrote the whole group in one pass and reran its verify end to end, instead of making one capture work first.
- Plan step 5 named only the group file, the sheet, the gallery and the images for the Task 1 commit. That commit also includes .planning/WINDOWS.md (entry 12), because the orchestrator asked for the entry.
- No src file changed; the screenshots were not regenerated, because there were no edits.

## Known Stubs

None.

## Self-Check: PASSED

- FOUND: e2e/checks/signoff.mjs, 06-SIGNOFF.md, signoff/index.html, 40 JPEG files
- FOUND commits: 02a5e1d, bd84a80, aa1ebbe
