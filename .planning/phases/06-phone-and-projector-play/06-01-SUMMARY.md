---
phase: 06-phone-and-projector-play
plan: 01
subsystem: testing
status: complete
tags: [e2e, playwright-core, chrome, device-presets, seeds, lay-01, lay-02]

requires:
  - phase: 06-phone-and-projector-play
    provides: "06-CONTEXT.md (Claude does all testing), 06-RESEARCH.md (Standard Stack, Pitfalls 9 and 10)"
  - phase: 03-engine-and-accuracy
    provides: "src/game/engine.js reducer and src/game/seedCode.js, replayed by the seed helper"
provides:
  - "e2e/ nested package ppp-e2e pinned to playwright-core 1.65.1 (install scripts off, own lockfile)"
  - "node e2e/run.mjs <group> [...] [--expect-fail] [--browser chrome|msedge] [--out <dir>]: builds the production bundle, serves it on 127.0.0.1 under /pilgrims-predestined-path/, drives the installed Chrome (Edge fallback)"
  - "e2e/lib/harness.mjs: PRESETS (phone, phoneSmall, phoneWide, shortWide, tablet, laptop, projector), openPage, startGame, draw, passTurn, continueCard, dismissHandoff, unitPx"
  - "e2e/seeds.mjs: mirror, findScenario, SCENARIOS and five scenario deck codes from the real reducer"
  - "e2e/checks/smoke.mjs (green) and e2e/checks/shell.mjs (red on purpose until plan 06-04)"
affects: [06-04, every later plan that has a browser check, LAY-01, LAY-02]

plan_head_before: c9538d495943bf856fb2b3b60e3413cdff91fe1f
plan_head_after: 063bad7f5c3101dba1a10056aceef6c44fc565fe
commits: 2

actuals:
  tokens: 5200
  tasks: 3
  commits: 2

estimate_note: "tokens is chars/4 over the 8 new e2e source files (20777 chars, package-lock.json left out)"

tech-stack:
  added: ["playwright-core 1.65.1 (dev-only, in e2e/ only)"]
  patterns:
    - "Nested dev package: nothing under e2e/ is in the root package.json, the root lockfile, vitest's include glob or the deploy workflow"
    - "Red-by-design check group proved with --expect-fail, so the tool is shown able to fail before any layout work starts"
    - "Seeds found by replaying the real reducer, never by hand-written game logic"

key-files:
  created:
    - e2e/package.json
    - e2e/package-lock.json
    - e2e/.gitignore
    - e2e/README.md
    - e2e/run.mjs
    - e2e/lib/harness.mjs
    - e2e/seeds.mjs
    - e2e/checks/smoke.mjs
    - e2e/checks/shell.mjs
  modified: []

key-decisions:
  - "06-01: the Start, Next Pilgrim and Continue labels are imported from src/content/copy.js by the harness, so a wording change in the copy module does not break the browser checks"
  - "06-01: the shortcut scenario requires a real hop (question.to is a number), so a location card that lands on space 48 or 85 without a hop does not count"
  - "06-01: a group name with no file under e2e/checks/ is refused before the build starts (E2E FAIL, exit 1), so a typo costs nothing"
  - "06-01: the runner needs no change to hand the extra presets to the groups, because ctx already carries the whole PRESETS map"

requirements-completed: []

coverage:
  - id: D1
    description: "One command builds the production bundle, serves it and runs named groups, printing one JSON line per group and E2E OK or E2E FAIL; exit 0 only when every check passed"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs smoke -> {\"group\":\"smoke\",\"ok\":true,\"checks\":6,\"failed\":[]} then E2E OK, exit 0"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs nosuchgroup -> E2E FAIL, exit 1"
        status: pass
    human_judgment: false
  - id: D2
    description: "The phone preset (390x844, DPR 3, touch) gives env(safe-area-inset-top) 47px and env(safe-area-inset-bottom) 34px through the DevTools Protocol, and a game starts on the real build"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "e2e/checks/smoke.mjs: safe-area top inset is 47px, bottom inset is 34px, Start begins a game and #draw-card is on the page"
        status: pass
    human_judgment: false
  - id: D3
    description: "Presets exist for every UI-SPEC viewport (seven names) including the 1920x1080 projector"
    requirement: "LAY-02"
    verification:
      - kind: other
        ref: "e2e/lib/harness.mjs PRESETS has exactly phone, phoneSmall, phoneWide, shortWide, tablet, laptop, projector; the shell group opens the phone and projector presets"
        status: pass
    human_judgment: false
  - id: D4
    description: "The seed helper replays the real reducer and returns a 6-character deck code for each of five named scenarios; the mirror driver and the page helpers agree on the shortcut scenario"
    verification:
      - kind: other
        ref: "node e2e/seeds.mjs exit 0, five non-null scenarios; temporary probe group (deleted, not committed) replayed the shortcut scenario on the page with draw, passTurn and continueCard and ended on an open question card matching the mirror"
        status: pass
    human_judgment: false
  - id: D5
    description: "The shell group fails on today's build and --expect-fail turns that into exit 0, proving the tool can fail"
    requirement: "LAY-01"
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs shell --expect-fail -> E2E EXPECTED-FAIL OK, exit 0; node e2e/run.mjs shell -> E2E FAIL, exit 1"
        status: pass
    human_judgment: false
  - id: D6
    description: "The e2e tool does not touch the root package, the lockfile, the deploy workflow or npm test"
    verification:
      - kind: other
        ref: "git diff --quiet HEAD -- package.json package-lock.json .github/workflows/deploy.yml succeeds; npm test: 26 files, 1107 passed, 1 skipped (unchanged from plan 06-03)"
        status: pass
    human_judgment: false

duration: 8min
completed: 2026-12-06
---

# Phase 6 Plan 01: e2e Browser Checks on the Installed Chrome Summary

**A nested `e2e/` package (playwright-core 1.65.1, no install scripts) that builds the real production bundle, serves it on 127.0.0.1 and drives the installed Chrome through seven device presets with real safe-area insets, plus a seed helper on the real reducer and a page-shell group that is red today on purpose.**

## Performance

- **Duration:** about 8 min after the checkpoint answer (the checkpoint wait is not counted)
- **Completed:** 2026-12-06
- **Tasks:** 3 (one checkpoint, one tracer, one auto)
- **Files created:** 9, all under `e2e/`

## Task 1: package legitimacy checkpoint (blocking-human)

The user's reply, verbatim, given 2026-12-06: **"Approved"**

Approval covers `npm install --save-exact --ignore-scripts playwright-core@1.65.1` inside `e2e/` and later `npm --prefix e2e ci --ignore-scripts` from the lockfile. No browser is downloaded and nothing is added to the root package.json or the deploy workflow.

Command 1: `npm view playwright-core@1.65.1 version dist.integrity dist.tarball scripts repository.url --json` (exit 0)

```json
{
  "version": "1.65.1",
  "dist.integrity": "sha512-hqPpz7blSMPxWVdoeE1yiBSzXsKiVOd2k+kjCvmUywD2GPO2Dd9HfcWnq9NN0GHbNZDFgZ9JfBFr+X5/BLo0qw==",
  "dist.tarball": "https://registry.npmjs.org/playwright-core/-/playwright-core-1.65.1.tgz",
  "repository.url": "git+https://github.com/microsoft/playwright.git"
}
```

No `scripts` key was returned.

Command 2: `~/.claude/gsd-core/bin/gsd_run query package-legitimacy check --ecosystem npm playwright-core` (exit 0)

- verdict `SUS`, reasons `["too-new"]`
- signals: exists true, publishedAt 2026-12-01T18:46:17.480Z (this is the latest release, not the pinned 1.65.1), weeklyDownloads 216285815, repoUrl git+https://github.com/microsoft/playwright.git, deprecated false, postinstall null

The SUS verdict came from the newest release only. The pinned 1.65.1 has no install script, and the user approved it with both outputs in front of them.

## Accomplishments

- Claude can now open the real production build in an emulated phone (390x844, DPR 3, touch, safe-area insets 47 and 34 read back as real `env()` values) and in six other viewports, with no real device.
- Any of five game moments can be reached from a deck code found by the real reducer, and a mirror driver predicts the state after each tap.
- The tool is shown able to fail: the shell group is red for the right reason on today's build.

## Task Commits

1. **Task 1: package approval** - no commit (checkpoint only)
2. **Task 2 (tracer): runner, harness first preset, smoke group** - `3bbdf28` (test): `e2e/.gitignore`, `e2e/checks/smoke.mjs`, `e2e/lib/harness.mjs`, `e2e/package-lock.json`, `e2e/package.json`, `e2e/run.mjs`
3. **Task 3: presets, seed helper, shell group, README** - `063bad7` (test): `e2e/README.md`, `e2e/checks/shell.mjs`, `e2e/lib/harness.mjs`, `e2e/seeds.mjs`

`git show --stat --format=` for both lists only paths under `e2e/`.

Tracer gate after Task 2: the config is interactive and Task 2's verify is automated only, so `node e2e/run.mjs smoke` was re-run end to end (passed) before Task 3 started.

## Verification results

| Check | Result |
|-------|--------|
| `node --check` on run, harness, seeds, smoke, shell | all parse |
| `git diff --quiet HEAD -- package.json package-lock.json .github/workflows/deploy.yml` | clean |
| `npm test -- src/App.smoke.test.jsx` | 2 passed |
| `npm test` (whole suite, after both commits) | 26 files, 1107 passed, 1 skipped |
| `npm --prefix e2e ci --ignore-scripts` | added 1 package, 0 vulnerabilities |
| `node e2e/run.mjs smoke` | `{"group":"smoke","ok":true,"checks":6,"failed":[]}` then `E2E OK`, exit 0 |
| `node e2e/run.mjs nosuchgroup` | `{"error":"unknown group","groups":["nosuchgroup"]}` then `E2E FAIL`, exit 1 |
| `node e2e/run.mjs shell --expect-fail` | `E2E EXPECTED-FAIL OK`, exit 0 |
| `node e2e/run.mjs shell` | `E2E FAIL`, exit 1 |
| `node e2e/seeds.mjs` | exit 0, five scenarios |

### Shell group JSON line (today's build)

```
{"group":"shell","ok":false,"checks":8,"failed":[
 {"name":"phone setup: body margin is 0px","detail":"body margin 8px"},
 {"name":"phone setup: page is no taller than the viewport","detail":"scrollHeight 1233 against innerHeight 844"},
 {"name":"phone play: body margin is 0px","detail":"body margin 8px"},
 {"name":"phone play: page is no taller than the viewport","detail":"scrollHeight 876 against innerHeight 844"},
 {"name":"projector setup: body margin is 0px","detail":"body margin 8px"},
 {"name":"projector setup: page is no taller than the viewport","detail":"scrollHeight 1144 against innerHeight 1080"},
 {"name":"projector play: body margin is 0px","detail":"body margin 8px"},
 {"name":"projector play: page is no taller than the viewport","detail":"scrollHeight 1112 against innerHeight 1080"}]}
```

(Shown wrapped here; the tool prints it on one line.) The phone play numbers match the researcher's baseline: margin 8px, scrollHeight 876 after Start at 844.

### Scenario codes (two pilgrims, searched over seeds 1 to 5000)

| Scenario | Code | Quiz | Steps |
|----------|------|------|-------|
| firstQuestion | `222224` | off | draw |
| quizBonus | `222224` | on | draw (answer right on the open card before Continue) |
| shortcut | `2222NC` | off | draw, cont, draw, pass, draw (lands on 48 or 85 with a hop) |
| trap | `2223Z4` | off | draw, cont, draw, pass, draw, pass, draw, pass, draw |
| shortGame | `2223FC` | off | 17 steps, ends on the winning draw, every card settled with cont |

All are 6 characters from the alphabet `23456789ABCDEFGHJKMNPQRSTVWXYZ`.

## Decisions Made

- The harness imports `SETUP.start`, `PLAY.next` and `QUESTION_UI.continue` from `src/content/copy.js` (a file with no imports) rather than copying the words.
- The `shortcut` scenario also requires that the question card carries a hop, so it is a true shortcut and not a location-card landing on the same space.
- `run.mjs` needed no change in Task 3 for the extra presets, since Task 2 already passed the whole `PRESETS` map in ctx.

## Deviations from Plan

None - plan executed as written. Notes that are not deviations:

- Task 3 step 4 (`e2e/run.mjs`: add each preset name to ctx) needed no edit, as the step itself allows, so the Task 3 commit stages four files and not five.
- Task 3's proof that `passTurn`, `continueCard` and `unitPx` work on the real page used a temporary group file, `e2e/checks/tmpprobe.mjs`. It was run once (2 checks passed) and deleted before the commit. `dismissHandoff` found no handoff dialog (the build does not have one yet), so its tap path is untested until plan 06-05 or 06-07 adds the screen.

## Issues Encountered

- None in the tool. `unitPx` returns 0 on the current build because `--u` and `--t` do not exist yet; it is meant for the plans that add them.

## Known Stubs

None.

## Threat Flags

None. The runner's static server binds 127.0.0.1 on a random port, serves only the temporary build folder under the base path, answers 404 for any path that resolves outside it, and is closed with the browser and the build folder in a `finally` block (T-06-02, T-06-03). The root package files and the workflow are unchanged (T-06-01).

## User Setup Required

None. A fresh clone runs `npm --prefix e2e ci --ignore-scripts` once; the tool prints that command and exits 2 when it is missing.

## Next Phase Readiness

- Plan 06-04 can make `node e2e/run.mjs shell` pass (drop `--expect-fail` then).
- Any later plan can write `e2e/checks/<group>.mjs` with `export default async function (ctx)` and use `ctx.openPage`, `ctx.check` and the harness helpers.
- Open item: `Emulation.setSafeAreaInsetsOverride` is experimental in the DevTools Protocol. If a later Chrome drops it, the smoke group reports `safe-area override unavailable` and fails; the fallback is a CSS override in the check.

## Self-Check: PASSED

- FOUND: all nine files under `e2e/` (package.json, package-lock.json, .gitignore, README.md, run.mjs, lib/harness.mjs, seeds.mjs, checks/smoke.mjs, checks/shell.mjs)
- FOUND commits: 3bbdf28, 063bad7 (ancestors of HEAD)
- Commit count measured from the ledger: `git rev-list --count c9538d4..HEAD` = 2

---
*Phase: 06-phone-and-projector-play*
*Completed: 2026-12-06*
