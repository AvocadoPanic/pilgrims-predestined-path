---
phase: 08-move-to-pilgrims-519green-net
plan: 04
subsystem: infra
tags: [github-actions, release, ci, vitest, e2e, playwright, hsts, csp]

requires:
  - phase: 08-move-to-pilgrims-519green-net
    provides: "08-02: deploy/bin/package-release.sh (sha, dist, out) and the pull script the release feeds"
  - phase: 08-move-to-pilgrims-519green-net
    provides: "08-03: the CSP, HSTS and no-cache headers the live job asserts"
provides:
  - ".github/workflows/deploy.yml: workflow 'Build and release' with jobs build, release and live, no Pages job"
  - "src/deploy.workflow.test.js: 14 text pins for the workflow shape and its link to live-update.mjs"
  - "e2e/checks/live-update.mjs aimed at https://pilgrims.519green.net/ with Phase 7 WR-01 fixed"
affects: [08-07, 08-08, 08-09]

plan_head_before: 6dfbd5d2b4f57fdcaa59883ceb711accdeabeebf
plan_head_after: d32914fb8dc42afc66d8f5736c873e8c7fe9377b

actuals:
  tokens: 3500
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "a workflow tested as text: job sections split on their '  <name>:' lines, then ordered and scoped assertions per section"
    - "names shared between a workflow and a script (workflow name, live step name) pinned equal by a vitest test so they cannot drift"
    - "write token confined to one job that runs no npm code; build job read-only; checkout without persisted credentials"

key-files:
  created:
    - src/deploy.workflow.test.js
  modified:
    - .github/workflows/deploy.yml
    - e2e/checks/live-update.mjs

key-decisions:
  - "The release is created as a draft with all three assets and then published and marked latest in a second call, so the 'latest' pointer the server reads never names a release with missing files"
  - "No Pages job, permission or action stays in deploy.yml; the old address keeps serving the Phase 7 build until the moved build is dispatched (D-21)"
  - "live-update --redeploy now requires the run's headSha to equal origin/main instead of a hard-coded commit, because an older commit's release would not become 'latest'"

requirements-completed: [HOST-02, HOST-05]

coverage:
  - id: D1
    description: "A push to main that is not docs-only tests, builds, packages and publishes pilgrims-site.tar.gz, its .sha256 and release.txt as one release, in a read-only build job and a write-token release job that runs no npm code"
    requirement: HOST-02
    verification:
      - kind: unit
        ref: "src/deploy.workflow.test.js (12 workflow-shape tests)"
        status: pass
      - kind: command
        ref: "package-release.sh rehearsal on a real npm run build dist under WSL: 'pilgrims-site.tar.gz: OK' and exactly one ./sw.js entry in the archive"
        status: pass
    human_judgment: false
  - id: D2
    description: "The run turns red unless pilgrims.519green.net serves the pushed commit within 10 minutes and then serves the PWA file list, the built assets and the no-cache, CSP and HSTS headers"
    requirement: HOST-02
    verification:
      - kind: unit
        ref: "src/deploy.workflow.test.js#polls the new origin until release.txt equals the pushed commit (text pin only; the job itself first runs at the gate-2 push in plan 08-07)"
        status: pass
    human_judgment: true
    rationale: "The live job cannot run until the first release exists on the new origin; its real behaviour is observed in plan 08-07. The gh release edit --latest flag on the runner's gh is also unproven until then (plan's flagged assumption)."
  - id: D3
    description: "live-update.mjs targets the new origin, waits up to 15 minutes, names the new workflow and live step (pinned equal to deploy.yml), and no longer asserts which phase build A came from"
    requirement: HOST-05
    verification:
      - kind: unit
        ref: "src/deploy.workflow.test.js#live-update.mjs and deploy.yml agree on the workflow and step names (2 tests); node --check e2e/checks/live-update.mjs"
        status: pass
    human_judgment: true
    rationale: "The live-update group was deliberately not run (the new origin has no release yet); the dry run is plan 08-09 Task 1."

duration: 8min
completed: 2026-12-23
status: complete
---

# Phase 8 Plan 04: Build, release and live-check workflow Summary

**deploy.yml is now a three-job pipeline (read-only build, write-token release that runs no npm code, live check that fails the run unless pilgrims.519green.net serves the pushed sha), pinned by a 14-test vitest file, and the two-deploy live check points at the new origin with the Phase 7 WR-01 defect fixed.**

## Performance

- **Duration:** about 8 min
- **Completed:** 2026-12-23T05:18Z
- **Tasks:** 2 of 2
- **Files modified:** 1 created, 2 modified

## Accomplishments

- `.github/workflows/deploy.yml` (name "Build and release"): keeps the push trigger on main with the same four paths-ignore entries plus `workflow_dispatch`; top-level `contents: read`; concurrency group `release` that queues. Job `build` (20 min) checks out with `persist-credentials: false`, runs `npm ci`, `npm test`, `npm run build`, the step "Package release" (`bash deploy/bin/package-release.sh "$GITHUB_SHA" dist release-out`) and uploads `release-out/` as artifact `release`. Job `release` (10 min, the only `contents: write`) downloads it, and in "Publish release" creates a draft release tagged `b<run>.<attempt>-<sha7>` with the three files, then `gh release edit --draft=false --latest`. Job `live` (15 min), one step "Live check on pilgrims.519green.net": up to 60 polls 10 s apart of `release.txt?cb=<run id>` until it equals `$GITHUB_SHA` (else it prints "server never switched to ... (rejected, rolled back or timer stalled)" and exits 1), the retry loop over the seven files, the `assets/index-` check, then curl header asserts for sw.js no-cache, the CSP prefix and HSTS.
- Every `uses:` line is a 40-hex SHA with a version comment: the existing checkout and setup-node pins, and the two new pins from RESEARCH (`upload-artifact` v7.0.2, `download-artifact` v8.0.2). No Pages action, no `pages: write` or `id-token: write`, no `PPP_BASE`, no `secrets.`.
- `src/deploy.workflow.test.js` (14 tests) splits the file into build, release and live sections and pins the points above: the name, trigger and four ignores, top-level permissions exactly `contents: read`, `contents: write` once and inside release, the Pages strings absent, `npm ci` then `npm test` then `npm run build` then `package-release.sh` in order, no `npm ` or `npx ` in the release section, SHA pins with version comments, draft then `--draft=false`, the tag built from run number, attempt and sha, the live section's origin, `$GITHUB_SHA` comparison and all seven files, and the existence of the packager. Two more tests read `live-update.mjs` and assert `DEPLOY_WORKFLOW` equals the workflow name and `SMOKE_STEP` equals the live step's name.
- `e2e/checks/live-update.mjs`: `LIVE` is `https://pilgrims.519green.net/`; `LIVE_WAIT_MS` is 15 minutes (step d check text now says 15); `DEPLOY_WORKFLOW` is "Build and release"; `SMOKE_STEP` is "Live check on pilgrims.519green.net". The hard-coded released-commit constant is gone: the `--redeploy` guard now requires run `<id>` to be a completed "Build and release" run whose `headSha` equals origin/main after the fetch (guard order and "decided before any page opens" kept). WR-01: page 2 still records `graphicsOnA` and `translationOnA` in the JSON line, but the check that demanded the 6.1 build with no translation marker is replaced by "page 2: build A's root carries data-graphics (every build since 6.1)". The B-side `data-translation` checks are unchanged. The header, step g and `readLiveSha` comments describe the new origin, workflow and step.

## Task Commits

1. **Task 1 (tracer): deploy.yml rewrite and its test** - `df0bfc0` (ci)
2. **Task 2: live update check on the new origin, WR-01 fixed, names pinned** - `d32914f` (test)

Tracer gate: auto mode is not active and the tracer's `<verify>` is automated only, so both verify commands were re-run end to end before Task 2 (vitest 12 passed; the package rehearsal printed `pilgrims-site.tar.gz: OK` and a count of 1). Expansion went ahead.

## Verification Run

- `npx vitest run src/deploy.workflow.test.js`: 14 passed (12 after Task 1, 14 after Task 2).
- Package rehearsal on a real `npm run build` dist under WSL: `package-release: packaged ... into /tmp/...`, `pilgrims-site.tar.gz: OK`, `./sw.js` count 1.
- `node --check e2e/checks/live-update.mjs`: passes.
- `npm test`: 88 files, 2987 passed, 1 skipped (the skip is older than this plan).
- Acceptance greps: `name: Build and release` 1, `contents: write` 1, `package-release.sh` 1, `persist-credentials: false` 1 in deploy.yml; in live-update.mjs the new `LIVE` line 1, `const RELEASED` 0, `translationOnA === null` 0, `15 * 60 * 1000` 1, `avocadopanic` 0.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] The plan's WSL rehearsal command mangles `$(mktemp -d)`**
- **Found during:** Task 1 verification
- **Issue:** run exactly as written, the `wsl bash -c '...'` form let `$D` expand to empty (`mkdir: cannot create directory ''`), and the command also ran from the wrong directory (the repo's WSL path was not the cwd).
- **Fix:** put the same four commands in a script file in the scratchpad (`cd` to the repo's `/mnt/c/...` path, `mktemp -d`, `package-release.sh`, `sha256sum -c`, the tar count) and ran it with `MSYS_NO_PATHCONV=1 wsl bash <script>`. Same commands, same dist, same checks; only the quoting changed. Nothing in the repo was affected.
- **Files modified:** none (scratch script only)
- **Verification:** printed `pilgrims-site.tar.gz: OK` and `1`.

**2. [Plan wording] The two tasks share one test file**
- The plan lists `src/deploy.workflow.test.js` under both tasks. I wrote the file with the workflow tests for Task 1 and added the name-agreement describe block in Task 2, so each commit is green on its own.

---

**Total deviations:** 1 auto-fixed (blocking, verification command only) and one note. **Impact:** none on behaviour or scope.

## Issues Encountered

- The `live` job, the `gh release edit --latest` flag on the runner's gh, and the `live-update` group against the new origin are untested by design: the new origin has no release until the gate-2 push in plan 08-07, and the live-update dry run is plan 08-09 Task 1. If the runner's gh lacks `--latest`, the first run fails before anything is published; the fix is to drop that flag (publishing marks the release latest).
- `docs/PWA.md` still describes the old Pages address and workflow in its two-deploy section. It is not in this plan's files and is left for the docs plan.

## Authentication Gates

None.

## User Setup Required

None. Nothing was pushed, no GitHub release was created and no remote host was touched.

## Known Stubs

None.

## Threat Flags

None. The new surface is the one the plan's threat model names: T-08-14 (write token) is mitigated by the top-level read permission, `contents: write` on the release job only, no npm in that job and `persist-credentials: false`; T-08-15 by the SHA-pin test; T-08-16 by the live job's sha comparison; T-08-17 by the absence of any Pages job (tested). T-08-18 stays accepted.

## Next Phase Readiness

- Plan 08-07 pushes the workflow together with the base change (RESEARCH Pitfall 1); the workflow first runs there, and the live job needs gate 1 (plans 08-05 and 08-06: vhost, certificate, units) done first, or it will fail on the unreachable origin.
- The `live-update` dry run (`node e2e/run.mjs live-update --no-build`) belongs after the first release exists (plan 08-09 Task 1).

## Self-Check: PASSED

- .github/workflows/deploy.yml, src/deploy.workflow.test.js, e2e/checks/live-update.mjs and deploy/bin/package-release.sh exist.
- Commits df0bfc0 and d32914f are ancestors of HEAD; `git rev-list --count 6dfbd5d..HEAD` is 2 at SUMMARY time.
- No em dash or curly quote in the three files touched or in this summary.
