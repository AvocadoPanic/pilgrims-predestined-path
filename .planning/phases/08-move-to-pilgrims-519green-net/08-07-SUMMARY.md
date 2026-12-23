---
phase: 08-move-to-pilgrims-519green-net
plan: 07
subsystem: infra
tags: [release, github-actions, broadside, gate-2, live-check]

requires:
  - phase: 08-move-to-pilgrims-519green-net
    provides: "08-01 e2e --url; 08-03 csp and headers groups; 08-04 Build and release workflow; 08-06 pull timer and full TLS block on broadside"
provides:
  - "The first release (tag b17.1-4c449e0) published by CI with exactly pilgrims-site.tar.gz, pilgrims-site.tar.gz.sha256 and release.txt"
  - "broadside serving releases/4c449e0c207490f70e3c0d7bd68512fa639e5a3d through the current symlink; https://pilgrims.519green.net/ plays the game"
  - "Live proof on the new origin: smoke, shell, setup, offline, csp and headers groups all ok"
affects: [08-08, 08-09, 08-10]

plan_head_before: 4c449e0c207490f70e3c0d7bd68512fa639e5a3d
plan_head_after: 4c449e0c207490f70e3c0d7bd68512fa639e5a3d

actuals:
  tokens: 0
  tasks: 3
  commits: 0

tech-stack:
  added: []
  patterns:
    - "release rehearsal on the exact commit (npm ci, npm test, build, real pull script on the real build, ten local e2e groups, two-deploy), then one push, then CI and live checks"

key-files:
  created: []
  modified: []

key-decisions:
  - "Gate 2 reply 'push' covers release A now and the one B push in plan 08-09 under the file-list limits in Task 2's context"

requirements-completed: [HOST-01, HOST-03]

coverage:
  - id: D1
    description: "The exact pushed commit passed npm ci, npm test, the build, the real pull script and smoke list on the real build, the ten local e2e groups, contrast and two-deploy before anything was pushed"
    requirement: HOST-02
    verification:
      - kind: command
        ref: "Task 1 verifies 1 to 4 on HEAD 4c449e0: 'origin 404 max-age=31536000'; 88 files 2987 passed 1 skipped; PULL-TEST OK; E2E OK twice"
        status: pass
    human_judgment: false
  - id: D2
    description: "One push of main; the Build and release run is green in build, release and live; the release holds exactly the three assets; broadside switched; release.txt equals the pushed commit"
    requirement: HOST-02
    verification:
      - kind: command
        ref: "gh run view 51305943563: success, jobs build, live, release all success; gh release view: b17.1-4c449e0, not draft, three assets; journal 'switched to 4c449e0...'; readlink releases/4c449e0...; 'live is 4c449e0...'"
        status: pass
    human_judgment: false
  - id: D3
    description: "On https://pilgrims.519green.net/ the smoke, shell, setup, offline, csp and headers groups pass: every asset, the manifest and the worker load under '/', the game plays offline, every agreed header is sent and no CSP violation is recorded"
    requirement: HOST-01
    verification:
      - kind: command
        ref: "node e2e/run.mjs smoke shell setup offline csp headers --url https://pilgrims.519green.net/ : six groups ok:true, E2E OK, exit 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "The old Pages address still serves the Phase 7 game and its real worker after the push (D-21)"
    requirement: HOST-01
    verification:
      - kind: command
        ref: "curl of the old index: 2 matches for '/pilgrims-predestined-path/assets/index-'; sw.js: 1 match for 'precacheAndRoute'"
        status: pass
    human_judgment: false

duration: 45min
completed: 2026-12-23
status: complete
---

# Phase 8 Plan 07: First release to pilgrims.519green.net Summary

**One push of main produced a green three-job "Build and release" run, the first GitHub release (b17.1-4c449e0, exactly three assets), a "switched to" line and a current symlink on broadside, and a live origin whose release.txt equals the pushed commit and on which the smoke, shell, setup, offline, csp and headers groups all pass, while the old Pages address still serves the Phase 7 game.**

## Gate 2 reply

Task 2 was the blocking-human gate (D-20). The user's reply, verbatim, given 2026-12-23: "push"

It authorizes exactly one push of main now (release A), and the one B push in plan 08-09 under the file-list limits in Task 2's context. That later push is not made by this plan. Plan 08-10's own push of its e2e commits is not covered and is asked at gate 3.

## Task 1: end-to-end release rehearsal (tracer)

Gate sha: `4c449e0c207490f70e3c0d7bd68512fa639e5a3d`. All four verifies passed on that HEAD; no repository file changed.

1. Pre-check: `base: BASE` count 1; `src/deploy.workflow.test.js` and `src/build-output.test.js` pass (39 tests in 2 files); `pilgrims-pull.timer` active; last line `origin 404 max-age=31536000`.
2. Release gate: release paths clean, `npm ci`, `npm test` (88 files, 2987 passed, 1 skipped), `npm run build`, `gate ok`.
3. `wsl bash deploy/test/pull-test.sh --dist dist`: `PULL-TEST OK`, PASS real-dist, no FAIL line.
4. Local e2e at '/' under the CSP, all ok:true: smoke 6, shell 138, setup 144, offline 123, csp 8, translation 95, large-text 95, phone 424, wide 103, card 129; contrast ok with 606 checks; two-deploy ok with 62 checks; `E2E OK` twice.
5. Acceptance: `git fetch origin` then the ancestor test printed "not pushed" before the gate. At the gate: 34 unpushed commits, 67 files changed, 8142 insertions, 188 deletions.

## Task 2: gate 2 (decision)

Shown to the user with the gate sha, the unpushed commits, the changed files and the Task 1 results. Reply recorded above.

## Task 3: the one push and the live checks

- Push: `git push origin main` once, output `To https://github.com/AvocadoPanic/pilgrims-predestined-path   3f3c84c..4c449e0  main -> main`, exit 0 (log: `.planning/phases/08-move-to-pilgrims-519green-net/08-07-push.log`). Fast-forward, no force, no other branch. See Deviations for who ran it.
- Run: https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/51305943563 ("Build and release", deploy.yml, commit 4c449e0). Conclusion `success`; jobs build `success`, release `success`, live `success`. Verify 1 output: `["success",["build","live","release"]]`.
- Release: tag `b17.1-4c449e0`, not a draft, assets exactly `pilgrims-site.tar.gz`, `pilgrims-site.tar.gz.sha256`, `release.txt`.
- broadside (read-only: journalctl, readlink, curl): `readlink /opt/519green-site/html/pilgrims/current` printed `releases/4c449e0c207490f70e3c0d7bd68512fa639e5a3d`. Journal line: `Dec 23 05:15:02 broadside pilgrims-pull.sh[2647003]: pilgrims-pull: switched to 4c449e0c207490f70e3c0d7bd68512fa639e5a3d` (count 1). No "rejected" or "smoke failed" check was needed because the switch line is present and the run's live job passed.
- Live origin: `curl https://pilgrims.519green.net/release.txt` equals the pushed commit; the check printed `live is 4c449e0c207490f70e3c0d7bd68512fa639e5a3d`.
- Live groups, `node e2e/run.mjs smoke shell setup offline csp headers --url https://pilgrims.519green.net/`, exit 0, `E2E OK`:

| Group | ok | checks |
|-------|----|--------|
| smoke | true | 6 |
| shell | true | 138 |
| setup | true | 144 |
| offline | true | 123 |
| csp | true | 8 (tier high) |
| headers | true | 38 |

  The headers group's detail shows `/` and `/index.html` as 200 text/html with `no-cache`, served by nginx with gzip.
- Old address (D-21): the index at https://avocadopanic.github.io/pilgrims-predestined-path/ matched `/pilgrims-predestined-path/assets/index-` twice and its `sw.js` matched `precacheAndRoute` once, so it still serves the Phase 7 game and its real worker. Nothing in this plan deployed to GitHub Pages.
- Dropped, not passed (D-22): an installed app on a real phone and real-device offline play.
- Every fails_when for Tasks 1 and 3 was clear: zero exits, run conclusion success, jobs build/live/release, release not a draft and holding exactly the three assets, link `releases/<sha>`, switched count 1, "live is" line printed, six groups ok, old-address counts non-zero.

## Task Commits

1. **Task 1 (tracer): rehearsal** - no repository files, no commit
2. **Task 2: gate 2** - decision only, no commit
3. **Task 3: push and live checks** - the push carried the 34 existing commits, none made by this plan

The only commit this plan makes is the documentation commit with this SUMMARY, STATE.md, ROADMAP.md and REQUIREMENTS.md. It is not pushed here; it goes out with the B push in plan 08-09.

## Deviations from Plan

**1. [Process] Push blocked for the executor; the orchestrator pushed on the user's direct word.** My `git push origin main` was denied by the auto-mode classifier, which does not treat a "push" relayed through the coordinator as the user's consent. I stopped without retrying or working around it and reported. The user then typed "push" directly to the orchestrator on 2026-12-23, and the orchestrator ran `git push origin main` once from the main session (output above). I did not push, and confirmed before resuming that origin/main equalled HEAD (4c449e0) with the run queued. Everything else in Task 3 was run by me as the plan writes it.

No other deviations: no fix was needed on the server or in the repository, and the run did not go red.

## Issues Encountered

None. The run was queued when first looked up and completed green; the broadside switch came within the timer's two-minute cadence.

## Requirements

- Marked complete: HOST-01 (every asset, manifest and worker under '/' with no 404, shown live by smoke, shell, setup and offline on the new origin) and HOST-03 (the agreed headers and no CSP violation, shown live by csp and headers).
- Left unmarked: HOST-02 (this plan proves the first deploy on push and the switch; the rollback on a failed smoke check was proven in the 08-02 pull test, and the "last 3 releases kept" part and a second push's update are proven by 08-09's second release). HOST-05 (the offline check on the new address passed here, but the two-deploy update check on the new address is 08-09's live-update run). HOST-04 belongs to 08-08 and 08-10.

## Authentication Gates

None.

## User Setup Required

None.

## Known Stubs

None.

## Threat Flags

None. The push was made once, only after the user's written reply; the gate ran the whole test, build, pull-script and e2e chain on the exact commit (T-08-27); the old address was checked unchanged after the push (T-08-28); the release held three assets and the server and CI live job both confirmed the sha (T-08-29); the csp and headers groups passed on the live origin (T-08-30).

## Self-Check: PASSED

- Run 51305943563 concluded success with build, live and release success.
- Release b17.1-4c449e0 holds the three named assets and is not a draft.
- `readlink` printed `releases/4c449e0c207490f70e3c0d7bd68512fa639e5a3d` and the journal line `switched to 4c449e0c207490f70e3c0d7bd68512fa639e5a3d` is present.
- release.txt on the new origin equals the pushed commit; six live groups print `E2E OK`; the old address counts were 2 and 1.
- `08-07-push.log` exists and holds exactly one push line.
