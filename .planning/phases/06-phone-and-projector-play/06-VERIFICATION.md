---
phase: 06-phone-and-projector-play
verified: 2026-12-07T21:30:00Z
status: passed
score: 6/6 must-haves verified
covered_files:
  - .planning/phases/06-phone-and-projector-play/06-01-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-01-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-02-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-02-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-03-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-03-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-04-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-04-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-05-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-05-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-06-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-06-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-07-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-07-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-08-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-08-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-09-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-09-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-10-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-10-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-11-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-11-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-12-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-12-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-13-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-13-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-14-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-14-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-15-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-15-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-16-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-16-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-17-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-17-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-18-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-18-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-19-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-19-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-20-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-20-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-21-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-21-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-22-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-22-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-23-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-23-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-24-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-24-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-25-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-25-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-26-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-26-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-27-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-27-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-28-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-28-SUMMARY.md
  - .planning/phases/06-phone-and-projector-play/06-29-PLAN.md
  - .planning/phases/06-phone-and-projector-play/06-29-SUMMARY.md
  - src/App.jsx
  - src/QuestionCard.jsx
  - src/layout/BoardViewport.jsx
  - src/layout/Handoff.jsx
  - src/layout/playScreen.jsx
  - src/layout/setupScreen.jsx
  - src/layout/shell.js
  - src/layout/viewModel.js
  - src/ui/camera.js
  - src/ui/contrast.js
  - src/ui/layoutStore.js
  - src/ui/settingsStore.js
  - src/ui/tokens.js
  - src/ui/wakeLock.js
covered_digest: "v4:sha256:39a5b45e4c805d277ce50ea0c02a6bb4d4b6ebd4d17f70f017c5c5c4c820dacf"
behavior_unverified: 0
overrides_applied: 0
advisory:
  - finding: "WR-01: keyboard focus falls to the page body after Draw and after Pass to (06-REVIEW.md, disposition open)"
    category: other
    reason: "No roadmap success criterion or LAY requirement covers keyboard focus order. Reported by the code review and the UI review as the top fix. A follow-up fix would resolve it."
    evidence_status: "code-reviewed, not a must-have"
  - finding: "WR-02: sound stays dead after iOS Safari reports an interrupted audio context (src/ui/sound.js)"
    category: other
    reason: "Sound is a game-feel addition (D-19 to D-21), not one of LAY-01 to LAY-06. It cannot be tested without a real iPhone, which the project rule drops."
    evidence_status: "code-reviewed, device-only"
---

# Phase 6: Phone and Projector Play Verification Report

**Phase Goal:** As a group sharing one phone or a projector, I want to read the board and cards without zooming, so that everyone can follow.
**Verified:** 2026-12-07T21:30:00Z
**Status:** passed
**Re-verification:** No, initial verification

The ROADMAP mode for this phase is `mvp` and the goal is a user story. The outcome clause ("everyone can follow") is observable in the shipped code through the six truths below.

## Goal Achievement

### Observable Truths

Roadmap success criteria 1, 2, 3 and 4 are the contract. SC3 and SC4 each hold two claims, so they are split in two. That gives six truths.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | SC1: On a phone in portrait, the board (view follows the active pilgrim) and the question card (bottom sheet) read without zooming | VERIFIED | `src/layout/playScreen.jsx:114` passes `target` (the moving or active pilgrim's space) and `targetIndex` to `BoardViewport` (`src/layout/BoardViewport.jsx`, `cameraOffset` from `src/ui/camera.js`). `src/QuestionCard.jsx:40-47` has the two shells: a bottom sheet on `layout === 'sheet'`, with `SHEET_FOOTER_BOTTOM` honoring the safe-area inset. Behavior is recorded green in e2e `camera` 102/102, `phone` 424, `card` 81, `overflow` 391 (06-VALIDATION.md, 06-29-SUMMARY.md). Unit tests `camera.test.js` and `BoardViewport.test.jsx` pass in `npm test`. The 40 signoff images show the phone shots. |
| 2 | SC2: On a laptop or projector in landscape, the board and the question card read from across a room | VERIFIED | Text sizes come from two reference frames in `src/ui/tokens.js` (`rootScaleStyle`, `--u`), so text grows with the screen. The sign-off measured body text at 32.4px on 1920x1080. The wide screen has a side panel and the card is a wider overlay (`QuestionCard.jsx` `OVERLAY_FRAME`). e2e `wide` 103 and `shell` 126 are recorded green, and the live check ran the 1080p layout on the host (projector 12 checks passed). A physical projector in a room is dropped by the project rule and not claimed. |
| 3 | SC3a: A player can switch on Large text | VERIFIED | `src/layout/setupScreen.jsx:69` and `src/layout/playScreen.jsx:146` render the Large text switch on setup and in the in-game Settings sheet. `src/ui/tokens.js:25` sets `--t` to `calc(var(--u) * 1.3333)` when on. It is persisted in `settingsStore.js`, carried through Play Again and the update handoff (`src/pwa/startHandoff.js`). e2e `large-text` 85 and `two-deploy` 44 (through a real reload) are recorded green. On the live host, Large text survived a real update reload (06-29-SUMMARY.md). |
| 4 | SC3b: All text meets WCAG AA contrast (4.5:1 normal text) against its background, checked by a test | VERIFIED | `src/ui/tokens.js:126` defines `CONTRAST_PAIRS` (46 `id:` entries by grep). `src/ui/contrast.test.js:42-52` asserts at least 40 pairs, every pair passes, and only the listed non-text marks are below 4.5 (line 51-52). `contrast.test.js:71-73` proves the forbidden pairs stay under 4.5 and `:94-102` proves the checker throws on bad input (able to fail). `colors.test.jsx` and `styleScan.test.js` guard rendered output. All run in `npm test` (I ran it: 46 files, 1691 passed, 1 skipped). e2e `contrast` 155 (computed-style walker) is recorded green. |
| 5 | SC4a: After each turn the screen shows "Pass to [next pilgrim]" | VERIFIED | `src/content/copy.js:168` `passTo`, `:170` `passPrefix`. `src/layout/playScreen.jsx:248` and `:361` render the "Pass to {name}" button; `src/layout/Handoff.jsx:86` shows it as the handoff heading. `src/App.flow.test.jsx` and `Handoff.test.jsx` pass. e2e `handoff` 135 is recorded green, including the tap guard that starts at first paint. |
| 6 | SC4b: On browsers that support Screen Wake Lock the screen stays awake for the whole game | VERIFIED | `src/App.jsx:66` calls `wake.acquire()` when `phase==="play"` and `wake.release()` on exit; `:89` and `:106` call `wake.ensure()` on a tap. `src/ui/wakeLock.js:11-83` re-requests on `visibilitychange`, forgets a lock the browser drops, and swallows refusals. This truth is a state-transition invariant, so presence alone is not enough: `src/ui/wakeLock.test.js` has about 20 behavioral tests with a fake browser (re-acquire after the browser drops the lock, release while a request is in flight, hidden tab, unsupported browser). They pass in the `npm test` run I made. e2e `wakelock` 33 against real Chrome is recorded green. |

**Score:** 6/6 truths verified (0 present, behavior-unverified)

### Deferred Items

None. Phase 7 (translations and offline) does not cover any gap here.

### Advisory (New Scope, Unevidenced)

Not a re-verification, so no new-scope findings were filtered. The two code-review warnings are listed in frontmatter `advisory:` because neither is a must-have of this phase.

### Required Artifacts

Plans declare artifact lists across 29 plans. I checked the ones that carry the six truths.

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/ui/wakeLock.js` | Wake lock wrapper | VERIFIED | 83 lines, real logic, wired at `src/App.jsx:66,89,106` |
| `src/ui/tokens.js` | Scale units, Large text multiplier, `CONTRAST_PAIRS` | VERIFIED | `rootScaleStyle` line 23, `CONTRAST_PAIRS` line 126, imported by `contrast.test.js` and the layout files |
| `src/ui/contrast.js` | Ratio math with alpha flattening | VERIFIED | used by `contrast.test.js` |
| `src/ui/camera.js` | Offset, glide, drag, tap math | VERIFIED | imported by `src/layout/BoardViewport.jsx:3` |
| `src/layout/BoardViewport.jsx` | Camera window centered on target | VERIFIED | used at `playScreen.jsx:120` with the active target |
| `src/layout/playScreen.jsx` | Phone and wide play screens, Pass to | VERIFIED | Pass to at lines 248 and 361, Settings sheet with Large text at 146 |
| `src/layout/setupScreen.jsx` | Setup with Large text, Start pinned on phones | VERIFIED | Large text switch at line 69 |
| `src/layout/Handoff.jsx` | Full-screen Pass to handoff | VERIFIED | heading uses `PLAY.passTo` at line 86 |
| `src/QuestionCard.jsx` | Bottom sheet and wide overlay shells | VERIFIED | two shells at lines 40-47, 132, 331 |
| `src/layout/viewModel.js`, `shell.js`, `src/ui/layoutStore.js`, `src/ui/settingsStore.js` | Pure view model, shell, layout store, settings | VERIFIED | each has a passing test file |
| `e2e/checks/*.mjs` (20 groups) | Browser checks on Chrome | VERIFIED (exists) | not re-run here, per instruction; results come from the SUMMARYs and 06-VALIDATION.md |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `App.jsx` | `wakeLock.js` | `wake.acquire/ensure/release` | WIRED | lines 66, 89, 106 |
| `playScreen.jsx` | `BoardViewport.jsx` | `target`/`targetIndex` of the active or moving pilgrim | WIRED | line 114-120 |
| `playScreen.jsx` | `copy.js` `PLAY.passTo` | Pass to button | WIRED | lines 248, 361 |
| `Handoff.jsx` | `copy.js` `PLAY.passTo` | handoff heading | WIRED | line 86 |
| `setupScreen.jsx`, `playScreen.jsx` | `tokens.js` `rootScaleStyle` via settings | Large text switch to `--t` | WIRED | `toggleLarge`, `onToggleLarge`, tokens line 25 |
| `tokens.js` `CONTRAST_PAIRS` | `contrast.test.js` | import and `failingPairs` | WIRED | test line 3, 48 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `BoardViewport` target | `target` | active player's position from the game reducer through `viewModel` | Yes | FLOWING |
| Pass to label | `game.next.name` | `viewModel(g)` from the players array | Yes | FLOWING |
| Large text | `ui.large` | `settingsStore` and the start handoff, read back after a real reload (two-deploy 44, live 42) | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Whole unit suite, including contrast, wake lock, camera, handoff, flow | `npm test` | 46 files passed, 1691 passed, 1 skipped, 61 s | PASS |
| Live host serves the released build | `curl` of the live page for the script name | `assets/index-8Ls1wxxi.js`, the same name 06-29-SUMMARY.md records for run 47792678330 attempt 2 | PASS |
| Deployed code equals current code | `git diff --stat 7a0986d..HEAD -- src index.html public vite.config.js package.json` | no `src`, `index.html`, `public`, `vite.config.js` or `package.json` change after the deployed commit (only e2e files and docs differ) | PASS |
| e2e groups | not run, per instruction | recorded results taken from the SUMMARYs and 06-VALIDATION.md | SKIP |

The e2e result figures above are claims from the SUMMARYs. I did not re-run them. They are consistent across 06-VALIDATION.md, 06-29-SUMMARY.md and the live 42/42 run, and the underlying unit suite that I did run passes.

### Probe Execution

SKIPPED: no `scripts/*/tests/probe-*.sh` files exist and no PLAN declares a probe path.

### Requirements Coverage

Every ID in the phase list appears in the plans' `requirements:` frontmatter and in REQUIREMENTS.md (marked `[x]` and `| Phase 6 | Complete |` in the traceability table, lines 31-36 and 118-123). No ORPHANED requirement: REQUIREMENTS.md maps no other ID to Phase 6.

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|--------------|-------------|--------|----------|
| LAY-01 | 06-01, 04, 05, 06, 09, 10, 11, 17 to 29 | Phone portrait: board follows the active pilgrim, question card as bottom sheet, no zoom | SATISFIED | Truth 1 |
| LAY-02 | 06-01, 04 to 08, 10, 11, 17 to 29 | Laptop or projector landscape readable from across a room | SATISFIED | Truth 2 |
| LAY-03 | 06-13, 14, 17, 28, 29 | Large text switch | SATISFIED | Truth 3 |
| LAY-04 | 06-02, 03, 07, 11, 16, 17, 28, 29 | WCAG AA contrast, 4.5:1 | SATISFIED | Truth 4 |
| LAY-05 | 06-03, 07, 08, 12, 28, 29 | "Pass to [next pilgrim]" after each turn | SATISFIED | Truth 5 |
| LAY-06 | 06-15, 29 | Screen stays awake during a game where Screen Wake Lock exists | SATISFIED | Truth 6 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (src, e2e checks, harness, runner) | none | grep for `TBD`, `FIXME`, `XXX` without an issue reference found nothing | none | No unresolved debt markers |
| `src/layout/CardView.jsx`, `playScreen.jsx`, `App.jsx` | 35-47, 248, 361, 89-90 | WR-01: focus lost to body after Draw and Pass to | Warning | Keyboard and switch users must Tab back to the action. Outside the LAY must-haves. Open in 06-REVIEW-DISPOSITION.md |
| `src/ui/sound.js` | 227, 247 | WR-02: iOS `interrupted` audio state never resumed | Warning | Sound stays silent until reload on iOS after a call or lock. Sound is not a LAY requirement. Open |
| `e2e/checks/two-deploy.mjs` | 338-440 | T-06-03: its server and two temp build folders are not cleaned in a finally | Info (low) | Dev tool only, not shipped. Open in 06-SECURITY.md, below the blocking threshold (threats_open 0) |
| `src/layout/playScreen.jsx` wide panel | n/a | Q16: at 1920x1080 with Large text and four pilgrims, no journal lines show without scrolling the panel | Info | Accepted by the user at sign-off ("approve", 2026-12-07) |
| handoff on a phone on its side | n/a | Q19 and WINDOWS entry 12: the Sound button covers "Last turn" | Info | Accepted by the user and waived in .planning/WINDOWS.md |

### Cross-Check of Phase Artifacts

| Artifact | Claim | Verified |
|----------|-------|----------|
| 06-REVIEW.md | 0 critical, 2 warnings | Read; WR-01 and WR-02 present and open |
| 06-VALIDATION.md | nyquist_compliant true | Read; map covers LAY-01 to LAY-06, one row marked flaky (camera/look projector frame-gap timing, passes alone) |
| 06-SECURITY.md | threats_open 0, T-06-03 low open | Read; matches |
| 06-UI-REVIEW.md | 19/24, no blocker | Read; matches |
| 06-SIGNOFF.md | Status: approved | Read; line 194 `Status: approved`, Q1 to Q20 answered |
| Release | One push, billing lock, redeploy, live 42/42 | origin/main is 7a0986d; live page serves `index-8Ls1wxxi.js`, matching the recorded post-redeploy build. The 42/42 figure itself is the script's recorded output, not re-run. |

### Dropped Items (not human_needed)

Per the project rule "Claude does all testing", these cannot be tested by Claude and were dropped by the user. They are recorded here and none is claimed as passed:

- real iPhone Safari with moving toolbars and safe areas
- the installed Home Screen app (wake lock, update offer)
- a physical projector in a room
- screen-reader speech
- sound on a real device

### Human Verification Required

None. The dropped items above are not routed to the user.

### Gaps Summary

No gaps. All four roadmap success criteria (six truths) are backed by code that exists, is substantive, is wired, and is exercised by passing tests (`npm test` re-run here: 1691 passed) plus recorded browser results. The released commit 7a0986d is live, and no `src` change has been made since. The open items (WR-01, WR-02, T-06-03, Q16, Q19) are warnings or accepted limits that fall outside the six LAY requirements. The one limit on the evidence: the e2e figures are taken from the SUMMARYs, not re-run.

---

_Verified: 2026-12-07T21:30:00Z_
_Verifier: Claude (gsd-verifier)_
