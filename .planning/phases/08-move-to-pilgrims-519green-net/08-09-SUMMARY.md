---
phase: 08-move-to-pilgrims-519green-net
plan: 09
subsystem: infra
tags: [live-update, release-b, docs, runbook, host-05, d-24]

requires:
  - phase: 08-move-to-pilgrims-519green-net
    provides: "08-04 live-update on the new origin; 08-06 pull timer and TLS block; 08-07 release A; 08-08 the moved build"
provides:
  - "Build B (db8c1f3) live on https://pilgrims.519green.net/ after one push, with the update path proven by live-update (a7 4c449e0, b7 db8c1f3)"
  - "docs/PWA.md for the new origin, deploy/README.md as the broadside runbook, hosting lines in .claude/CLAUDE.md and .planning/PROJECT.md, dist-moved/ ignored"
  - "Live proof of the D-24 asset carry from A into B on broadside"
affects: [08-10]

plan_head_before: 1170554e693d4c6f55159518ccff16a7dddb3f19
plan_head_after: db8c1f3cf6d359df3fe9a9bf5b32c43d933b2625

actuals:
  tokens: 6780
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "dry run to A-READY, docs commit that rides with B, one push through live-update, then read-only verification of the run, the origin and broadside"

key-files:
  created:
    - deploy/README.md
  modified:
    - docs/PWA.md
    - .claude/CLAUDE.md
    - .planning/PROJECT.md
    - .gitignore

key-decisions:
  - "Per D-10 as amended 2026-12-21 (user choice 'Amend D-10: use live-update'), this plan's live-update run is the two-deploy update check on the new address; the two-deploy group builds and serves its own sites, cannot run against a live origin, and keeps running locally at '/'"
  - "HOST-02 is marked complete: the push-to-release-to-switch chain ran twice live (A and B), the rollback on a failed smoke check was proven in the 08-02 pull test, and the keep-3 prune is covered by that test (only two release folders exist live, so the prune itself has not run on broadside)"

requirements-completed: [HOST-02, HOST-05]

coverage:
  - id: D1
    description: "The dry run holds build A on the new origin and stops at A-READY with no push"
    requirement: HOST-05
    verification:
      - kind: command
        ref: "node e2e/run.mjs live-update --no-build: exit 0, A-READY count 1, no PUSH line, JSON dryRun:true ok:true pushed:false, group ok 9 checks"
        status: pass
    human_judgment: false
  - id: D2
    description: "The one B push through live-update: B live on the new origin, setup tabs offered B and reloaded once onto it with the chosen pilgrims and seeded deck, the mid-game tab never reloaded, phone and 1080p layouts pass"
    requirement: HOST-05
    verification:
      - kind: command
        ref: "08-09-live-update.log: A-READY 4c449e0, one 'PUSH exit 0' (4c449e0..db8c1f3), B-LIVE after 105.8s, ok:true pushed:true, page1 loads 0 and drawAfterRelease 1, page2 loads 1 onB 3 pilgrims, page3 loads 1 onB 2 pilgrims, phone 11 checks and projector 12 checks ok, group live-update ok 44 checks, E2E OK"
        status: pass
    human_judgment: false
  - id: D3
    description: "The B run is green, its live step succeeded, release.txt equals origin/main, and offline, csp and headers pass again on the new address"
    requirement: HOST-05
    verification:
      - kind: command
        ref: "run 51314807807: success, jobs build, release, live all success, live step ['success']; 'B is live'; node e2e/run.mjs offline csp headers --url https://pilgrims.519green.net/: offline 123, csp 8, headers 38, all ok:true, E2E OK, exit 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "Every file of A's own assets is still under B's assets/ on broadside (D-24), and the old address still serves the Phase 7 worker (D-21)"
    requirement: HOST-02
    verification:
      - kind: command
        ref: "ssh read-only: 'carried-missing 0' for the 12 names in own-assets/4c449e0..., journal 'carried 2 assets from 4c449e0...'; old sw.js precacheAndRoute count 1"
        status: pass
    human_judgment: false
  - id: D5
    description: "docs/PWA.md, deploy/README.md, .claude/CLAUDE.md, .planning/PROJECT.md and .gitignore describe the new hosting"
    requirement: HOST-02
    verification:
      - kind: command
        ref: "Task 2 verify: Moved section 1, pilgrims-rollback.sh 4, dist-moved/ 1, deploy/bin/pilgrims-pull.sh 1, broadside 3, dash-or-curly 0; avocadopanic.github.io shares the origin 0; workbox-precache-v2- 2; src/build-output.test.js 25 passed"
        status: pass
    human_judgment: false

duration: 70min
completed: 2026-12-23
status: complete
---

# Phase 8 Plan 09: Build B, the update check on the new address, and the hosting docs Summary

**One push of main took pilgrims.519green.net from build A (4c449e0) to build B (db8c1f3) in 105.8 seconds: the setup tabs were offered B and reloaded once onto it with their pilgrims and seeded deck, the mid-game tab was never reloaded, and the offline, csp and headers groups still pass, while A's own assets were carried into B on broadside and the docs for the new hosting went out with it.**

## Who ran what

- The orchestrator ran the push command, `node e2e/run.mjs live-update --no-build --push`, once from the main session, because auto mode blocks pushes made from a subagent. It ran it on the user's gate-2 reply "push" of 2026-12-23 (recorded in 08-07-SUMMARY.md), which covered this one B push. I (the executor) never ran a --push command or `git push`.
- The orchestrator also ran the 08-06 nginx swap (on the user's reply "run it") and the 08-07 push of release A (on the user's direct "push"); both are recorded in those SUMMARYs. Nothing in this plan changed broadside.

## Task 1: dry run

- Precondition: `release.txt` on the new origin was `4c449e0c207490f70e3c0d7bd68512fa639e5a3d`, an ancestor of origin/main, and local main was ahead.
- Saved A sha: `4c449e0c207490f70e3c0d7bd68512fa639e5a3d` in `08-09-a-sha.txt` (one 40-character line; local evidence, untracked).
- Dry run exit 0, A-READY count 1, no PUSH line. JSON: `{"dryRun":true,"ok":true,"a7":"4c449e0","b7":"1170554","pushed":false,...,"errors":[]}`, group `ok:true`, 9 checks, `E2E OK`. No fix to live-update.mjs was needed. Log: `08-09-dryrun.log` (gitignored).

## Task 2: docs (commit db8c1f3)

- docs/PWA.md: the new origin ('/sw.js', scope '/', id '/', rule 1 afresh), rule 2 with the Workbox precache name, the four storage sentences, a pull-deploy "Deploy policy" (release assets, the 2-minute timer, the checks, the relative switch, the D-24 carry and its one-release-deep limit, smoke list, rollback, keep 3, the Phase 9 navigation fallback note), the update check on the new address, the live URL in the real-device list, the kill-switch side effects, and the new "Moved to pilgrims.519green.net" section.
- deploy/README.md (new): host and access, the site path `/opt/519green-site/html/pilgrims` and the D-01 reason, layout, units, logs, env variables and exit codes, rollback and clearing a failed marker, the in-place nginx edit with the hash check and backups, the certificate, the local harness. I checked the container mount paths, the BEGIN/END markers and certbot.timer on broadside read-only before writing them.
- .claude/CLAUDE.md, .planning/PROJECT.md, .gitignore as the plan lists. The PROJECT.md Key Decisions Outcome cell stays "Pending (Phase 8)" for the phase transition.
- Verify: all greps passed and the dash-or-curly count was 0.

## Task 3: the B push and the checks

The orchestrator ran the push; I ran every verify afterwards, read-only.

- **Verify 1 (log):** "live check passed". The log has A-READY 4c449e0, exactly one line `PUSH exit 0: ... 4c449e0..db8c1f3  main -> main`, `B-LIVE after 105.8s`, `"ok":true`, `"pushed":true`.
- **a7 and b7:** `4c449e0` and `db8c1f3`. B-LIVE after 105.8 seconds.
- **Update details from the JSON line:** the mid-game tab (page1) had 0 loads and still drew a card after the release (`drawAfterRelease` 1); the two setup tabs were offered the update 0.4 s after the check began, reloaded once each (`loads` 1) onto B (`onB` true), with 3 and 2 pilgrims; the seeded tab (page3) began on B and recorded its first three cards (Yellow, Green, Red); start-to-play took 2.4 s; phone layout 11 checks ok and 1080p projector layout 12 checks ok; the board ran at tier high with 10 requests and no foreign host. Group line: `{"group":"live-update","ok":true,"checks":44,"failed":[]}`, `E2E OK`.
- **Verify 2 (run and origin):** run https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/51314807807 concluded `success`, with build, release and live all `success`; the step "Live check on pilgrims.519green.net" concluded `["success"]`; `release.txt` on the new origin equalled origin/main (`db8c1f3cf6d359df3fe9a9bf5b32c43d933b2625`): "B is live".
- **Verify 3 (groups on B):** `node e2e/run.mjs offline csp headers --url https://pilgrims.519green.net/` exit 0: offline ok 123 checks, csp ok 8 checks (tier high), headers ok 38 checks, `E2E OK`. Log: `08-09-groups-b.log`.
- **Verify 4 (old address, D-21):** `sw.js` on avocadopanic.github.io still contains `precacheAndRoute` (count 1), so the Phase 7 game and worker are still served before gate 3.
- **Verify 5 (D-24 carry):** `own-assets/4c449e0...` exists and lists 12 names; `carried-missing 0` (every one is a file under `releases/db8c1f3.../assets`).
- **Journal on broadside (read-only):**
  - `Dec 23 05:57:41 broadside pilgrims-pull.sh[2673999]: pilgrims-pull: carried 2 assets from 4c449e0c207490f70e3c0d7bd68512fa639e5a3d`
  - `Dec 23 05:57:41 broadside pilgrims-pull.sh[2673999]: pilgrims-pull: switched to db8c1f3cf6d359df3fe9a9bf5b32c43d933b2625`
  - The carry copied 2 files because the other 10 of A's own names also exist unchanged in B (content-hashed names), and the script never replaces a file of the new release. No "rejected" or "smoke failed" line.
- **Folders:** `releases/` holds 2 folders (A and B), `current` points at `releases/db8c1f3...`, `failed/` is empty, `own-assets/` has lists for both. That is within the keep-3 limit; the prune itself was not triggered with only two releases.
- **D-10 as amended 2026-12-21:** this live-update run is the two-deploy update check on the new address. The two-deploy group builds A and B and serves them from its own local server, so it cannot run against a live origin and keeps running locally at '/' (plan 08-07 Task 1).
- **Dropped, not passed (D-22):** an installed app on a real phone, and real-device offline play.

## Task Commits

1. **Task 1 (tracer): dry run** - no repository files, no commit
2. **Task 2: docs** - `db8c1f3` docs(08-09)
3. **Task 3: the B push and checks** - the push carried the 8 local commits (08-07 docs, the 08-08 plan commits, and db8c1f3); it was made by the orchestrator, not by this plan's commits

The documentation commit with this SUMMARY, STATE.md, ROADMAP.md and REQUIREMENTS.md is local and is not pushed here; plan 08-10 pushes at gate 3.

## Deviations from Plan

**1. [Process] The B push was run by the orchestrator, and the plan was split across two executor runs.** Auto mode blocks pushes made from a subagent, so Tasks 1 and 2 were run by an executor, the orchestrator ran the one `--push` command from the main session on the user's gate-2 reply, and a continuation executor ran the Task 3 verifies and wrote this SUMMARY. The command, the log tee and the single-push rule are exactly as the plan writes them.

**2. [Process] CLAUDE.md source-structure wording.** My first edit named the new files as `bin/pilgrims-pull.sh`; the plan's acceptance check wants the full `deploy/bin/pilgrims-pull.sh`, so I corrected it before the commit. No other deviation.

## Issues Encountered

- The transient installed-copy timeout that 08-08 noted for the moved group was not seen; I did not rerun that group here (its owner is 08-10).

## Requirements

- **HOST-05 marked complete:** the offline check (123 checks on the new address, twice: after A in 08-07 and after B here) and the two-deploy update check (live-update, per amended D-10) both pass on the new address.
- **HOST-02 marked complete:** a push ran the tests, built and deployed to broadside twice (A and B), each with the live job green; the rollback on a failed smoke check was proven in the 08-02 pull test; the keep-3 rule is in the pull script and its test (live there are two releases, so the prune has not run on broadside yet). The docs for HOST-02 and the runbook are in place.
- **HOST-04 stays pending** for plan 08-10 (the dispatch at gate 3 and the live-moved check).

## Authentication Gates

None. `gh auth status` showed an account with push access.

## User Setup Required

None.

## Known Stubs

None.

## Threat Flags

None. The push happened once, on the user's reply, through live-update only and never forced (T-08-36); the mid-game tab was never reloaded (T-08-37); the runbook names paths and commands only (T-08-38); no package was installed (T-08-SC).

## Self-Check: PASSED

- Created files exist: deploy/README.md, 08-09-a-sha.txt, 08-09-dryrun.log, 08-09-live-update.log, 08-09-groups-b.log.
- Commit db8c1f3 is an ancestor of HEAD and equals origin/main.
- Run 51314807807 is green; release.txt equals origin/main; carried-missing 0; the log holds exactly one PUSH line.
