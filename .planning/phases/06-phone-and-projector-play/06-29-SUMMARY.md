---
phase: 06-phone-and-projector-play
plan: 29
subsystem: release
status: complete
tags: [release, pwa, two-deploy, e2e, d-25]
requires: ["06-28"]
provides:
  - "e2e two-deploy group: scripted local two-deploy update check (44 checks)"
  - "e2e live-update group: holds the live build, pushes once with --push (or reruns a blocked deploy with --redeploy --run <id>), checks the host"
  - "harness buildSite, serveSwitchable, openPage serviceWorkers option; runner --no-build and --push"
affects: [docs/PWA.md, e2e/run.mjs, e2e/lib/harness.mjs]
tech-stack:
  added: []
  patterns: ["one switchable 127.0.0.1 origin serving build A then build B", "push spawned once from inside the live script, only behind --push and A-READY"]
key-files:
  created: [e2e/checks/two-deploy.mjs, e2e/checks/live-update.mjs]
  modified: [e2e/lib/harness.mjs, e2e/run.mjs, e2e/checks/contrast.mjs, docs/PWA.md]
decisions:
  - "User reply at the Task 2 checkpoint: 'Push' (2026-12-07); exactly one git push origin main was made, 6619b0d..7a0986d"
  - "The first deploy attempt for 7a0986d never started (GitHub: account locked due to a billing issue); nothing was rerun or pushed until the user cleared the lock and replied 'redeploy' (2026-12-07)"
  - "Redeploy by rerunning run 47792678330 (attempt 2) from the live script's --redeploy mode, not by a second push; D-25's one push stands"
  - "live-update page 3 (seeded setup tab) runs in its own browser context so it meets the update offer itself instead of reloading with page 2"
metrics:
  duration: "about 75 min of executor time plus the billing hold and redeploy"
  completed: 2026-12-07
actuals:
  tokens: 14500
  tasks: 3
  commits: 3
plan_head_before: 76808a00db7d536d4f33e04ad67f359e4510af72
plan_head_after: d7b725c338e50e7b6306b5f22d178ac553cb0141
---

# Phase 6 Plan 29: Release Summary

The two-deploy update check is now a script. It passes on two local production builds, and Large text, Quiz mode, the seed and the pilgrim count all crossed a real reload. On the user's "Push" the Phase 6 release went to origin/main in exactly one push (6619b0d..7a0986d). The first deploy attempt was blocked by a GitHub billing lock. The user cleared the lock and replied "redeploy", and the run was rerun. Attempt 2 deployed 7a0986d with every step green, including "Smoke check live PWA files". The live update check then passed 42/42 on the host:
- a game in progress on the old build was never reloaded and still answered a draw
- setup tabs were offered the update and Start loaded the new build
- the seeded deck 226K78 dealt the expected cards on the new build
- the phone and 1080p layout checks passed on the live URL

## Status: complete (after a halt)

Current state: origin/main is 7a0986d24af9871d040390826af8e1c91e3b5854, deployed by run 47792678330 attempt 2. The live index.html references `assets/index-8Ls1wxxi.js`; before the redeploy it referenced `assets/index-B_iPe9IY.js`.

### Halt history (first deploy attempt)

- **Pushed:** yes, once. origin/main = main = 7a0986d24af9871d040390826af8e1c91e3b5854.
- **Deployed:** no. Run 47792678330 failed before any step ran. It has no steps and no log.
- **Live check:** failed at "build B went live within 9 minutes". Steps e to h (offer, Start, untouched game, seeded deck, live phone and 1080p layout) did not run.
- **Nothing pushed or rerun after the failure.** A deploy rerun (`gh run rerun 47792678330` or the workflow's Run workflow button) is a deploy action and needs the user's go-ahead once the billing lock is cleared. The live script holds A and then pushes, so a re-check after a manual deploy needs a variant that holds A and then dispatches the workflow instead of pushing. That is not written yet.

### Redeploy

- **User replies, verbatim:**
  - **A**: prepare a rerun script and run the code review while billing is fixed.
  - **redeploy** (2026-12-07): given after the user cleared the billing lock.
- **Script change:** commit d7b725c (made by the orchestrator, local only, not pushed) adds `--redeploy --run <id>` to e2e/checks/live-update.mjs.
  - Step c runs `gh run rerun <id>` once instead of `git push`. Steps a, b and d to h are unchanged.
  - Guards: `--push --redeploy` is refused. `--redeploy` needs a numeric `--run`. origin/main must be 7a0986d, and the run must be a completed "Deploy to GitHub Pages" run on that SHA.
  - A watcher requires the new attempt to conclude success with the smoke step passed.
- **Command:** `node e2e/run.mjs live-update --no-build --redeploy --run 47792678330`. It exited 0 and pushed nothing.
- **Output lines:** `A-READY 6619b0d`, `RERUN exit 0`, `B-LIVE after 45.5s`, `DEPLOY https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/47792678330 attempt 2: success; smoke success`.
- **JSON line:**

```json
{"ok":true,"a7":"6619b0d","b7":"7a0986d","pushed":false,"bLiveAfterSec":45.5,"page1":{"scriptA":"https://avocadopanic.github.io/pilgrims-predestined-path/assets/index-B_iPe9IY.js","drawsOnA":2,"loads":0,"drawAfterRelease":1},"page2":{"offerAfterSec":0.6,"startToPlaySec":2.6,"loads":1,"layout":"wide","onB":true,"pilgrims":3},"page3":{"offerAfterSec":0.6,"loads":1,"layout":"wide","onB":true,"pilgrims":2,"firstCards":["Yellow Light of divine illumination. Next yellow","Green Common grace \u2014 rain on just and unjust. Next green","Red The blood of the covenant. Next red"]},"phone":{"ok":true,"checks":11,"failed":[]},"projector":{"ok":true,"checks":12,"failed":[]},"errors":[],"rerun":{"status":0,"stdout":"","stderr":""},"deploy":{"runId":"47792678330","url":"https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/47792678330","attempt":2,"status":"completed","conclusion":"success","smoke":{"ran":true,"passed":true,"conclusion":"success"},"afterSec":61.4}}
{"group":"live-update","ok":true,"checks":42,"failed":[]}
```

The JSON line above is the script's own output. Its card text holds the game's long dash, shown here as the escape \u2014.

- **Run attempt 2, checked with `gh run view` (2026-12-08): completed, success, head 7a0986d.**
  - Every step succeeded: Set up job, checkout, setup-node, npm ci, npm test, npm run build, configure-pages, upload-pages-artifact, deploy-pages, "Smoke check live page", "Smoke check live PWA files", and the post and complete steps.
- **Task 3 acceptance:**
  - A-READY, the deploy and B-LIVE were all shown. "pushed" is true in the first run's line; the push happened once, in that first run.
  - page 1: 0 loads.
  - page 2: reloaded once onto a root with data-layout.
  - page 3: 226K78 dealt on B.
  - phone and projector both passed.
  - `.claude/plans` returns 404 on GitHub.
  - The "Not tested" list is unchanged.
- **Timings:** B was live 45.5 s after the rerun. The offer showed 0.6 s after `registration.update()`. Start to play took 2.6 s.
- WINDOWS 13 (unrun-verify) is fixed and the STATE blocker is removed.

## Task 1: scripted two-deploy check (commit 7a0986d)

- `e2e/lib/harness.mjs`: `buildSite({ sha, outDir })` and `serveSwitchable(dir)` return `{ baseUrl, switchTo, close }`. The server sends no-cache for sw.js and index.html and no-store for everything else. `openPage` gains `serviceWorkers: 'block' | 'allow'`.
- `e2e/run.mjs` builds and serves through the harness, and adds `--no-build` and `--push` (exposed as `ctx.args.noBuild` and `ctx.args.push`).
- `e2e/checks/two-deploy.mjs` covers the following. It also exports the helpers the live script uses.
  - Builds A (SHA `a` x40) and B (`b` x40) and serves them from one origin.
  - Page 1 holds a game in progress on deck 2223FC.
  - Page 2 is on setup with ?seed=226K78.
  - The update offer appears, and Start reloads page 2 once onto B's script.
  - Page 2 comes back with 3 pilgrims and Large text on, the mirrored first three cards, and the first question in the pick state.
  - Page 1 is never reloaded. It plays to the end, Play Again shows the hint, and Start loads B.
  - Finally, `layoutChecks` (live step h) runs on B.
- `e2e/checks/live-update.mjs`: steps a to h as planned.
- `e2e/checks/contrast.mjs`: exports `walk`.
- `docs/PWA.md`: "Scripted version" paragraph.

Fast gate: "syntax ok". two-deploy passed 3 of 3 runs. The live dry run printed `A-READY 6619b0d` and origin/main did not move ("not pushed").

## Task 2: checkpoint

User reply, verbatim: **Push** (2026-12-07). Relayed by the orchestrator after the user saw the checkpoint.

Gate command (as written in the plan, 1m57s, exit 0):
- **Unpushed commits:** 156, from `7a0986d test(06-29): scripted two-deploy update check, local and live` back to `c6d754e docs(05-27): complete release and live two-deploy check plan`.
- **Changed files:** 185.
  - src: 64
  - e2e: 27
  - docs: 1
  - scripts: 1
  - index.html: 1
  - .planning/phases/06: 74 (28 SUMMARYs, CONTEXT, DISCUSSION-LOG, SIGNOFF, UI-SPEC, deferred-items, 40 JPEGs plus signoff/index.html)
  - .planning/phases/05: 10
  - 03-VERIFICATION: 1
  - debug/resolved: 1
  - PROJECT, REQUIREMENTS, ROADMAP, STATE, WINDOWS: 1 each
- **Sign-off status line:** `Status: approved`.
- **Stays local:**
  - the 06-CONTEXT.md edit
  - .claude/plans/
  - .planning/intel/
  - 06-01 to 06-29 PLAN files
  - 06-PATTERNS, 06-RESEARCH, 06-VALIDATION, COVERAGE.md
  - .planning/state.json
  - WORKLOG.md
  - bash.exe.stackdump
  `gh api .../contents/.claude/plans` returns HTTP 404 after the push.
- **npm ci:** 360 packages in 43s, with identical contents. e2e/node_modules was untouched. npm audit reported 12 vulnerabilities (informational).
- **npm test:** 46 files, 1691 passed, 1 skipped.
- **Build:** ok, precache 8 entries.
- **Gate:** `gate sha 7a0986d24af9871d040390826af8e1c91e3b5854`, `gate ok`.

e2e verify:
- **Twelve-group run:** all green except camera, which failed once on the known projector frame-gap flake (168ms) and passed 102/102 alone.
- **Second command:** sound 248, motion 107, reduced-motion 82 and celebrations 125 passed.
  - Look failed on the same projector frame-gap measurement (149, 134, 116ms), then passed 3 times in a row. The pre-change runner passed 4 of 4.
  - Two-deploy then passed 44/44.

## Task 3: the push and the live check (first attempt, before the redeploy)

The live-update JSON line from the push run. The live check failed only because deploy attempt 1 never ran; the redeploy section above has the passing run.

```json
{"ok":false,"a7":"6619b0d","b7":"7a0986d","pushed":true,"bLiveAfterSec":null,"page1":{"scriptA":"https://avocadopanic.github.io/pilgrims-predestined-path/assets/index-B_iPe9IY.js","drawsOnA":2},"page2":{},"page3":{},"phone":null,"projector":null,"errors":[],"push":{"status":0,"stdout":"","stderr":"To https://github.com/AvocadoPanic/pilgrims-predestined-path\n   6619b0d..7a0986d  main -> main"}}
{"group":"live-update","ok":false,"checks":9,"failed":[{"name":"build B went live within 9 minutes","detail":"after null s"}]}
```

- **Script output:** `A-READY 6619b0d`, then `PUSH exit 0: To https://github.com/AvocadoPanic/pilgrims-predestined-path  6619b0d..7a0986d  main -> main`. No B-LIVE line.
- **Deploy run:** https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/47792678330. The conclusion is failure: job "deploy" ran 5s with no steps, so "Smoke check live PWA files" never ran. The annotation reads: "The job was not started because your account is locked due to a billing issue." `gh run view --log-failed` returns "log not found".
- **Verify command 3:** "origin/main is the Phase 6 release" (origin/main 7a0986d).

## Not tested

Each of these is not testable by Claude and was dropped per the user's rule:
- real iPhone Safari with its moving toolbars and safe areas
- the installed Home Screen app (wake lock, update offer)
- a physical projector in a room
- screen-reader speech
- sound on a real device

Nothing in this list is claimed as passed.

## Deviations from Plan

1. **[Rule 3] contrast.mjs exports `walk`.** The live layout check reuses the contrast walker (file not in the plan's list).
2. **[Rule 3] The runner uses the harness build and server.** The default runner now sends no-cache for index.html and sw.js where it sent no-store.
3. **[Rule 1] live-update page 3 runs in its own context.** In the Phase 4 and 5 live runs the seeded setup tab reloaded when the other setup tab pressed Start, so it never reached "Start on the hint". With its own context it meets the update offer itself.
4. **[Rule 2] two-deploy also runs `layoutChecks` on B.** This rehearses live step h before the push (phone 11, projector 12 checks).
5. **The verify `&&` chain skipped two-deploy after look failed.** I ran it separately: 44/44.
6. **Release halted after the push by an external cause.** The GitHub account billing lock stopped the first deploy attempt. Nothing was rerun or pushed until the user replied "redeploy". The deploy was then rerun as attempt 2 of the same run, through the new `--redeploy` mode (d7b725c), with no second push.

## Self-Check: PASSED

- e2e/checks/two-deploy.mjs and e2e/checks/live-update.mjs exist.
- Commit 7a0986d is on origin/main.
- Commits cc6d090 and d7b725c are in HEAD (local only).
- Run 47792678330 attempt 2 is success, and its smoke step is success.
- The live index.html references `assets/index-8Ls1wxxi.js`.
