---
phase: 07-your-translation-even-offline
plan: 16
subsystem: e2e-signoff
tags: [signoff, screenshots, contrast, playwright, bible, offline, docs]
requires:
  - phase: 07
    provides: "07-14: wording approved; 07-15: whole game offline; 07-08 to 07-13: the picker, credits sheet, verse block, difference notes and offline note being photographed"
provides:
  - "e2e group bible-signoff: 64 production-build screenshots (normal and Large text), each verse shot asserted against src/content/translations.js, plus the gallery and the sheet"
  - "e2e contrast walker extended to the Phase 7 surfaces at Classic and High, normal and Large text"
  - "07-SIGNOFF.md: the D-18 look sheet with Q1 to Q13 and the user's recorded reply, Status: approved"
affects: [07-17 release plan (look approval is its precondition)]
actuals:
  tokens: 16000
  tasks: 3
  commits: 2
plan_head_before: d205b0d7faa4ed5e0a84d67c113c1ed60816e1c3
plan_head_after: d3b3858b5d56e354baa5736d8ae8f403d404beb3
tech-stack:
  added: []
  patterns:
    - "Sign-off group asserts what each picture must show (verse text, label, href, NET anchor, offline labels, note pill) before it saves the jpg"
    - "Sheet regeneration keeps the Reply section (replyTail), so the user's reply survives a re-shoot"
key-files:
  created:
    - e2e/checks/bible-signoff.mjs
    - .planning/phases/07-your-translation-even-offline/07-SIGNOFF.md
    - .planning/phases/07-your-translation-even-offline/signoff/index.html
    - ".planning/phases/07-your-translation-even-offline/signoff/*.jpg (64 pictures)"
  modified:
    - e2e/checks/contrast.mjs
    - e2e/checks/offline.mjs
    - e2e/checks/translation.mjs
key-decisions:
  - "Look approved as shown on 2026-12-20: every UI-SPEC default Q1 to Q12 stands, and the 8 NET edition-drift references in Q13 are accepted"
  - "Pictures stay committed (the user did not ask to keep them untracked), so they become public at the 07-17 push; .gitignore is unchanged"
requirements-completed: [BIB-01, BIB-02, BIB-03, PWA-05]
coverage:
  - id: D1
    description: "A look sheet and gallery show every Phase 7 surface from the production build, Large text off beside on, 64 pictures all over 20 kB"
    requirement: BIB-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs bible-signoff --out .planning/phases/07-your-translation-even-offline/signoff"
        status: pass
    human_judgment: false
  - id: D2
    description: "Each verse shot is asserted: verse text equals the stored verse, the label abbreviation, the Read in context href equals readLink, NET's (NET) is an anchor to netbible.org, two (needs internet) labels on the offline NET card, the note pill text equals OFFLINE.note"
    requirement: BIB-02
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs bible-signoff (assertions run before each capture)"
        status: pass
    human_judgment: false
  - id: D3
    description: "The contrast walker passes on setup with the picker, Settings with the picker, the credits sheet, a Go deeper card with a verse block and a difference note, and the offline note pill, at Classic and High, normal and Large text"
    requirement: BIB-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs contrast (E2E OK, re-run at the end of this plan)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The look of the picker, credits panel, verse labels and links, difference notes and offline note and label is approved to ship"
    requirement: PWA-05
    verification: []
    human_judgment: true
    rationale: "Approval of a look is the user's call (D-18); recorded verbatim in 07-SIGNOFF.md under Reply"
duration: not measured (the plan paused at a blocking-human checkpoint between Tasks 1 and 3)
completed: 2026-12-20
status: complete
---

# Phase 7 Plan 16: Look sign-off Summary

**A new bible-signoff e2e group took and asserted 64 production-build pictures of every Phase 7 surface, the contrast walker now covers those surfaces, and the user approved the look in writing with every default and the NET edition-drift list accepted.**

## Accomplishments

- `e2e/checks/bible-signoff.mjs` (new, 829 lines): captures setup with the picker and credits button at 390 by 844, 1920 by 1080 and 1280 by 650; the Settings sheet with the picker; the credits panel at its top, scrolled to the NET section and the ESV line, and stacked above Settings; a Go deeper verse in BSB, KJV and NET; the NET card offline with both labels; a card for each difference note and the inline Romans 9:16 quote; the offline note on setup and in play (one High shot). Each in Large text off and on. It writes `index.html` into `--out` and `07-SIGNOFF.md` one folder up, keeping an existing Reply section.
- `e2e/checks/contrast.mjs`: the walker gained the new surfaces (setup translation block in both arrangements, Settings group, credits from setup and Settings scrolled to the end, a Go deeper card with a verse block and a difference note, the offline note pill) at Classic and High, normal and Large text. Existing exclusion lines unchanged. It imports `findCardGame`, `deeperRefs`, `replay` and `openDeeper` from `bible-signoff.mjs`.
- `07-SIGNOFF.md`: how to look at this, a table of every picture, what is being approved, the BSB Bible Hub link (D-22) and ESV link-out (D-23) stated as settled choices, Q1 to Q13 (Q8 settled, not asked; Q13 the 8 NET edition-drift refs), what a picture cannot show (D-20), how to answer, Reply.
- The 320 by 568 Large text offline wrap backstop carried over from 07-11 and 07-15 is now covered (shots 39 and 40, `*-offline-card-phoneSmall-*`): the group asserts both "(needs internet)" labels stay inside the card with no sideways scroll before taking the picture.
- Task 3: the reply was recorded verbatim under "Reply" in the sheet with the date and the sheet set to `Status: approved`. No edits were requested, so nothing was re-shot or re-built.

## Task Commits

1. **Task 1: sign-off group, contrast walker, sheet and pictures** - `c2d2796` (docs)
2. **Task 2: D-18 look sign-off checkpoint** - no commit (decision by the user)
3. **Task 3: look sign-off reply applied** - `d3b3858` (docs)

## User reply (Task 2)

Recorded verbatim in `07-SIGNOFF.md` under Reply, dated 2026-12-20:

> approve

Meaning: the look ships as shown, every default stands, Q13 included (the 8 NET edition-drift refs are accepted). The pictures stay committed.

## Verification

- Task 2 verify block run before the checkpoint: `ready: 64 screenshots`.
- `node e2e/run.mjs bible-signoff --out ...signoff`: passed in Task 1 (all assertions, all captures over 20 kB).
- `node e2e/run.mjs contrast`: E2E OK (re-run at the end of this plan, 4 min 26 s).
- `npm test`: 84 files, 2912 passed, 1 skipped.
- Acceptance greps on `07-SIGNOFF.md`: `^Status: approved( with edits)?$` prints 1; 13 question lines Q1 to Q13; Q13 names the NET edition-drift list.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `export` keywords added to two files outside the plan's file list**
- **Found during:** Task 1
- **Issue:** The new group needed `readBlock`, `offlineAgain` and `readCredits`, which lived unexported in `e2e/checks/offline.mjs` and `e2e/checks/translation.mjs`. The plan says to reuse their helpers by import rather than copy.
- **Fix:** Added `export` to those three functions. No other change to either file (4 and 2 line diffs).
- **Files modified:** `e2e/checks/offline.mjs`, `e2e/checks/translation.mjs`
- **Commit:** c2d2796

`.gitignore` was in the plan's file list but not touched, because the user did not ask to keep the pictures untracked.

## Observations not raised as sign-off questions

Seen in the pictures while checking them; no product code was changed.

- In some shots (for example `07-settings-phone-normal` and `40-offline-card-phoneSmall-large`) board text faintly shows through the card and the Settings sheet. This is either a capture taken mid-fade or real sheet translucency; it was not determined which.
- On phones the Phase 6 fixed Sound button overlaps the top edge of the Settings sheet.

## Known Stubs

None.

## Threat Flags

None. T-07-28 (screenshots become public at the push): pictures are of seeded games with default pilgrim names only, the sheet says they become public and offered to keep them untracked, and the user left them committed.

## Self-Check: PASSED

- `e2e/checks/bible-signoff.mjs`, `07-SIGNOFF.md`, `signoff/index.html` and 64 jpgs exist; `c2d2796` and `d3b3858` are ancestors of HEAD.
