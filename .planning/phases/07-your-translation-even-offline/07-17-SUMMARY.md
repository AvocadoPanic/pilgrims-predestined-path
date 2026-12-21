---
phase: 07-your-translation-even-offline
plan: 17
subsystem: release
tags: [release, github-pages, service-worker, e2e, live-update, requirements]
requires:
  - phase: 07
    provides: "07-16: look sign-off approved; 07-14: wording sign-off approved; 07-01 to 07-15: translations, credits, verse blocks, offline whole game"
  - phase: 06.1
    provides: "the 6.1 build live on origin/main (662c1d7) as the build players update from (D-17)"
provides:
  - "two-deploy check that carries the translation (KJV) and Large text across the update"
  - "live-update check that recognises the Phase 7 build by data-translation and the 6.1 build by data-graphics"
  - "REQUIREMENTS.md D-21 amendments to BIB-01, BIB-03, BIB-04 and PWA-03"
  - "The Phase 7 release: one push of main (662c1d7..3f3c84c), deployed, live check ok, smoke check of live PWA files green"
affects: [milestone audit, Phase 8]
actuals:
  tokens: 4200
  tasks: 3
  commits: 7
plan_head_before: ab9469e011c94132c47a8362d033a7d00b288063
plan_head_after: 3f3c84cb86f387bb5c083260abdb75c0418eec30
tech-stack:
  added: []
  patterns:
    - "Release verified by reading state after the single push: saved run log, origin/main ancestry, live main script build id, deploy run steps"
key-files:
  created:
    - .planning/phases/07-your-translation-even-offline/07-17-live-update.log
  modified:
    - e2e/checks/two-deploy.mjs
    - e2e/checks/live-update.mjs
    - .planning/REQUIREMENTS.md
key-decisions:
  - "Pushed once, after the user's recorded reply of push on 2026-12-20; no second push and no force push"
  - "D-17 item b printed 1 instead of 0 because of 364da6d, a docs-only 06.1 release record touching only 06.1-24-SUMMARY.md; the user accepted it, so the push went ahead"
requirements-completed: [BIB-01, BIB-02, BIB-03, BIB-04, BIB-05, BIB-06, PWA-03, PWA-05]
coverage:
  - id: D1
    description: "Two-deploy update path on two local builds: setup offers the update, KJV picked on A is the translation B starts in, Large text carries over, a game in another tab is not reloaded, B's scripts, woff2 files, icons and favicon load from the worker"
    requirement: PWA-05
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs two-deploy --no-build (62 checks, run in Task 1 and again in the Task 2 gate)"
        status: pass
    human_judgment: false
  - id: D2
    description: "Release gate on the exact commit 3f3c84c: npm ci, npm test (2917), npm run build, every touched e2e group, both sign-offs approved, release paths clean"
    requirement: BIB-01
    verification:
      - kind: e2e
        ref: "Task 2 verify block on main 3f3c84c (offline 123, translation 95, large-text 95, setup 144, phone 424, wide 103, card 129, shell 138, smoke 6, contrast 606, overflow net 648 and kjv 648, two-deploy 62)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Live update on the real host: the 6.1 build's setup tab is offered the update, Start loads the Phase 7 build, a mid-game tab is never reloaded, phone and projector layout checks pass"
    requirement: PWA-03
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs live-update --no-build --push (44 checks, ok:true, pushed:true, B-LIVE after 60.5s)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Deploy run for 3f3c84c succeeded including Smoke check live page and Smoke check live PWA files"
    requirement: PWA-03
    verification:
      - kind: other
        ref: "gh run view 50714232515 (all steps success)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Go-ahead to ship the release"
    verification: []
    human_judgment: true
    rationale: "Pushing to GitHub Pages is the user's decision (D-18); recorded verbatim below"
duration: not measured (the plan paused at a blocking-human checkpoint between Tasks 1 and 3)
completed: 2026-12-20
status: complete
---

# Phase 7 Plan 17: Release Summary

**The Phase 7 release (BSB, KJV and NET translations, the credits panel, and the whole game offline) is live: one push of main took origin/main from 662c1d7 to 3f3c84c, the 6.1 tab was offered the update 0.6 s after load and Phase 7 was live 60.5 s after the push, with a mid-game tab never reloaded.**

## Accomplishments

- Task 1 (`7477d0e`): `e2e/checks/two-deploy.mjs` page 2 now picks KJV on build A's setup before Start. After the reload onto B, setup shows KJV pressed, the root has `data-translation` kjv, the first verse card shows the stored KJV words and Large text is on; B's second load also needs `favicon.svg` from the worker. `e2e/checks/live-update.mjs` recognises B by `data-translation` and A as the 6.1 build by `data-graphics`. `.planning/REQUIREMENTS.md` carries the D-21 amendments (4 lines) to BIB-01, BIB-03, BIB-04 and PWA-03; checkboxes and traceability left alone as the plan says.
- Task 2 (checkpoint): the gate ran in full on main `3f3c84cb86f387bb5c083260abdb75c0418eec30`. 2917 tests passed. e2e groups: offline 123, translation 95, large-text 95, setup 144, phone 424, wide 103, card 129, shell 138, smoke 6, contrast 606, overflow net 648 and kjv 648, two-deploy 62. A live-update dry run reached A-READY 662c1d7 with 9 checks. Both sign-offs are `Status: approved`. The release paths were clean.
- Task 3: pre-push re-check after `git fetch origin` found origin/main still `662c1d7` and main still `3f3c84c` with release paths clean. Then `node e2e/run.mjs live-update --no-build --push` ran exactly once.

### User reply at the Task 2 checkpoint

Recorded verbatim, 2026-12-20: "push"

### D-17 status at the checkpoint

- (a) 024cfcb is an ancestor of origin/main: PASS.
- (b) The held 6.1 release: PASS in substance. The literal count printed 1 because of `364da6d`, a docs-only 06.1 release record that touches only `06.1-24-SUMMARY.md`. The user accepted it.
- (c) WR-01 no longer open in 06.1-REVIEW-DISPOSITION.md: PASS.

### Push output

```
To https://github.com/AvocadoPanic/pilgrims-predestined-path
   662c1d7..3f3c84c  main -> main
```

Seconds to B-LIVE: **60.5** (`B-LIVE after 60.5s`).

### Live check JSON line (saved in `07-17-live-update.log`)

`{"ok":true,"a7":"662c1d7","b7":"3f3c84c","pushed":true,"bLiveAfterSec":60.5,` then page1 (`drawsOnA` 2, `loads` 0, `drawAfterRelease` 1), page2 (`graphicsOnA` classic, `translationOnA` null, `offerAfterSec` 0.6, `startToPlaySec` 2.4, `loads` 1, `layout` wide, `translation` bsb, `onB` true, 3 pilgrims), page3 (`offerAfterSec` 0.3, `loads` 1, `translation` bsb, 2 pilgrims, first cards Yellow, Green, Red), phone `ok` true with 11 checks, projector `ok` true with 12 checks, board (tier high, 10 requests, no foreign requests, 4 woff2, 2 chunks), `errors` empty, and `push` status 0.

Group line: `{"group":"live-update","ok":true,"checks":44,"failed":[]}` then `E2E OK`.

### Verification of the live state (read only, no second push)

- Log has `B-LIVE`, `"ok":true` and `"pushed":true`: "live check passed".
- After `git fetch origin`: origin/main is `3f3c84cb86f387bb5c083260abdb75c0418eec30`, and b7 `3f3c84c` is an ancestor of it.
- The live main script `/pilgrims-predestined-path/assets/index-CBrDQ3CP.js` carries the build id `v 3f3c84c ` (count 1).
- Deploy run: https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/50714232515 (completed, success). Every step succeeded, including "Smoke check live page" and "Smoke check live PWA files" (npm ci, npm test, npm run build, configure-pages, upload-pages-artifact, deploy-pages).

## Task Commits

1. **Task 1: two-deploy check, live-update marker, D-21 amendments** - `7477d0e` (test)
2. **Task 2: go-ahead checkpoint** - no commit (reply recorded above)
3. **Task 3: the one push and the live check** - no source commit; the push is the release, and the log and this summary are committed locally in the closing docs commit

Note on `commits: 7`: the measured count from the plan-head ledger (`ab9469e..3f3c84c`) is 7. Only `7477d0e` is this plan's work. The other six landed on main during the plan window: the WR-01 fix and its records (`83f83ca`, `3a9da43`, `662c1d7`, `364da6d`, `3f3c84c`) and the merge of `phase7-hold` (`e048def`).

## Deviations from Plan

None. The plan executed as written. The D-17 item b literal count of 1 was a documented, user-accepted exception (see above), not a code deviation.

## Dropped, not passed (D-20)

Not tested by Claude, because Claude cannot test them, and dropped at the user's direction, not passed:

- Real iPhones (Safari behaviour, install to home screen)
- The installed app in airplane mode
- A physical projector
- Screen-reader speech

No plan pinned an executor model (D-19).

## Known Stubs

None.

## Threat Flags

None. No new network endpoint, auth path or schema was added in this plan. The push followed the T-07-29 mitigation (written "push" at a blocking checkpoint, one push through `live-update.mjs`, not forced) and the live check repeated the T-07-30 mid-game proof on the real host.

## Follow-ups

- The 64 sign-off pictures under `signoff/` and the planning files became public with this push (07-16 decision); `.gitignore` is unchanged.
- The ROADMAP Phase 7 success criteria still say four translations; CONTEXT D-21 governs and the REQUIREMENTS amendments say what shipped.

## Self-Check: PASSED

Found: 07-17-live-update.log, 07-17-SUMMARY.md, e2e/checks/two-deploy.mjs, e2e/checks/live-update.mjs. Commits found: 7477d0e (this plan), 3f3c84c (release, on origin/main).
