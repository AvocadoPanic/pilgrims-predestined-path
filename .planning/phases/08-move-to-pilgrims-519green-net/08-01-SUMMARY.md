---
phase: 08-move-to-pilgrims-519green-net
plan: 01
subsystem: infra
tags: [vite, base-path, pwa, vitest, playwright, requirements]

requires:
  - phase: 07-your-translation-even-offline
    provides: the approved wording sheet, the build-output guards and the e2e groups this plan re-bases
provides:
  - a production build at the / base (manifest id, scope and start_url '/', worker '/sw.js' with scope '/')
  - build-output guards that stay meaningful at '/' (no '//' URL, no scheme, no protocol-relative url(), no old-base string)
  - "--url <origin> flag on e2e/run.mjs for runs against a live origin"
  - PPP_BASE env hook in vite.config.js (default '/', validated) for plan 08-08's stand-in old build
  - HOST-01 to HOST-05 in REQUIREMENTS.md; DEPL-02 and DEPL-03 superseded
  - the approved wording sheet at docs/WORDING-SIGNOFF.md, read there by the deploy-gating test
affects: [08-02, 08-04, 08-07, 08-08]

plan_head_before: edf3b3535d8a42b6844f8a8c84a8799ce1eea914
plan_head_after: 84d3e6b876ac44be5a54f56f3c46c94faab92b66

actuals:
  tokens: 8600
  tasks: 3
  commits: 4

tech-stack:
  added: []
  patterns:
    - "base read from PPP_BASE with a slash-wrapped-path guard; the real build never sets it"
    - "guards that name what must not happen (scheme, '//') instead of a prefix every path satisfies at '/'"

key-files:
  created:
    - docs/WORDING-SIGNOFF.md (moved with git mv from the Phase 7 folder, blob unchanged)
  modified:
    - vite.config.js
    - src/build-output.test.js
    - e2e/lib/harness.mjs
    - e2e/run.mjs
    - src/App.flow.test.jsx
    - src/game/seedCode.test.js
    - src/content/signoff.test.js
    - scripts/signoff.mjs
    - src/content/wordingSignoff.test.js
    - e2e/checks/bible-signoff.mjs
    - .planning/REQUIREMENTS.md
    - seven generated regions in the Phase 4 and Phase 5 sign-off sheets (preview URL line only)

key-decisions:
  - "Wording sheet lives at docs/WORDING-SIGNOFF.md: outside src/, public/, sources/ and .planning/, so it is never bundled, never scanned as app source, never hand-edited by a refresh script and never archived by /gsd-cleanup (D-26)"
  - "No skip-when-missing branch in wordingSignoff.test.js: a missing sheet must keep failing npm test (T-07-25)"

patterns-established:
  - "Move a signed record with git mv and no byte change, then assert the blob id so history follows"

requirements-completed: [HOST-01]

coverage:
  - id: D1
    description: "A production build at the / base: manifest id, scope and start_url are '/', index.html links '/manifest.webmanifest', the bundle registers '/sw.js' with scope '/'"
    requirement: HOST-01
    verification:
      - kind: unit
        ref: "src/build-output.test.js (25 tests, all pass on a real vite build)"
        status: pass
    human_judgment: false
  - id: D2
    description: "The local e2e groups smoke, shell, setup, offline and two-deploy pass on builds served at '/'"
    requirement: HOST-01
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs smoke shell; node e2e/run.mjs setup offline; node e2e/run.mjs two-deploy --no-build"
        status: pass
    human_judgment: false
  - id: D3
    description: "--url runs a group against a live origin with no local build or server"
    verification:
      - kind: e2e
        ref: "node e2e/run.mjs smoke --url https://avocadopanic.github.io/pilgrims-predestined-path/ (E2E OK)"
        status: pass
    human_judgment: false
  - id: D4
    description: "HOST-01 to HOST-05 copied word for word from the D-19 bullets; DEPL-02 and DEPL-03 marked superseded; coverage 59"
    requirement: HOST-01
    verification:
      - kind: other
        ref: "the grep -cF acceptance checks in the plan, one per HOST sentence (each prints 1)"
        status: pass
    human_judgment: false
  - id: D5
    description: "The deploy-gating wording test reads docs/WORDING-SIGNOFF.md and fails if SHEET points into .planning/"
    verification:
      - kind: unit
        ref: "src/content/wordingSignoff.test.js#reads the sheet from outside .planning/ (Phase 8 D-26) (10 tests pass)"
        status: pass
    human_judgment: false

duration: 18min
completed: 2026-12-22
status: complete
---

# Phase 8 Plan 01: Build at the / base and move the wording sheet Summary

**The build, the build guards, the e2e harness and the unit-test strings now use the `/` base for https://pilgrims.519green.net, `e2e/run.mjs` gained `--url`, HOST-01 to HOST-05 are recorded, and the approved Phase 7 wording sheet moved to docs/WORDING-SIGNOFF.md so archiving a phase folder cannot break the deploy gate.**

## Performance

- **Duration:** about 18 min (start time was not captured at launch; estimated from the first test run at 23:15 and the close-out)
- **Completed:** 2026-12-22
- **Tasks:** 3 of 3
- **Files modified:** 19 in the diff from plan start (including 7 generated sign-off sheets and the rename)

## Accomplishments

- vite.config.js reads `PPP_BASE` (default `/`), refuses a value that is not a slash-wrapped path, and uses it for `base` and the manifest `id`. KILL_SWITCH stays false, and so does EXPECT_KILL_SWITCH.
- src/build-output.test.js: the prefix checks that `/` makes vacuous are replaced by checks that name the failure (no `//` URL, no scheme, no protocol-relative `url()`), manifest `id`, `scope` and `start_url` are each asserted equal to `/`, the worker and scope literals are matched at `/`, and a new test fails if any built html, css, js or webmanifest file names `/pilgrims-predestined-path/`. The sw.js precache list is still compared as a set or by membership, never by order.
- e2e/lib/harness.mjs serves at `/`; e2e/run.mjs accepts `--url <origin>` (http or https only) and skips the build and server when it is given.
- REQUIREMENTS.md has the Hosting section (HOST-01 to HOST-05, text copied by script from 08-CONTEXT.md D-19), five Pending traceability rows, DEPL-02 and DEPL-03 superseded, coverage 59.
- The wording sheet moved with `git mv` (blob 154fbf1 unchanged; `git log --follow` reaches 33fc713 and 61755d4). The test has a new case that fails when SHEET points inside `.planning/`.

## Task Commits

1. Task 1 (tracer): `8f8dd84` feat(08-01): build and serve at the / base; --url runs e2e groups on a live origin
2. Task 2: `3a7157f` test(08-01): base strings for the new origin and the / preview
3. Task 2: `8000b46` docs(08-01): HOST-01 to HOST-05 in REQUIREMENTS.md; DEPL-02 and DEPL-03 superseded (D-19)
4. Task 3: `84d3e6b` fix(08-01): wording sign-off sheet moves to docs/ so archiving Phase 7 cannot break the deploy gate (D-26)

Tracer gate: Task 1 `<verify>` was run end to end (build-output tests, `smoke shell` on the local `/` build, `smoke --url` on the live Phase 7 site) before Task 2 began; all passed, so expansion continued.

## TDD Notes (Task 3, tdd="true")

- **RED:** the new test "reads the sheet from outside .planning/ (Phase 8 D-26)" was added first. `npx vitest run src/content/wordingSignoff.test.js` ran 10 tests, 9 passed, and exactly the target test failed on `expect(SHEET...).not.toContain('/.planning/')` with received `C:/Users/James/github/pilgrims-predestined-path/.planning/phases/07-your-translation-even-offline/07-WORDING-SIGNOFF.md`. Semantic assessment: the target executed and failed on the planned assertion for the intended reason (the path points into .planning/); no import, syntax or fixture fault.
- **GREEN:** after the `git mv` and the SHEET change the file runs 10 of 10.
- The plan specifies one commit for Task 3 (step 6), so the RED test and the GREEN change landed together in `84d3e6b`; there is no separate `test(08-01)` RED commit for this task. The workflow.tdd_mode gate applies to `type: tdd` plans, and this plan is `type: execute`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Seven committed sign-off sheets went out of date when PREVIEW_URL changed**
- **Found during:** Task 2, first `npm test`
- **Issue:** `src/content/signoff.test.js` (WR-03) rebuilds every committed Phase 4 and Phase 5 sign-off sheet in memory and fails when the generated region differs. The generated region prints `Open <PREVIEW_URL>?seed=...`, so changing PREVIEW_URL (the plan's step 3) made seven sheets "out of date" and failed `npm test`. The plan did not list those sheets.
- **Fix:** ran `node scripts/signoff.mjs <batch>` for the seven out-of-date batches (tracer, traps, characters, places, p5-tracer, p5-core, p5-fixed-quiz). The script rewrites only the generated region between its markers; the whole diff is nine preview-URL lines (`http://localhost:5173/pilgrims-predestined-path/?seed=...` to `http://localhost:5173/?seed=...`). The user's titles, replies and Status lines are untouched, and the sheets were not re-approved because nothing the user approved changed.
- **Files modified:** `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-{1-tracer,2-traps,3-characters,4-places}.md`, `.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-{1-tracer,2-core,3-fixed-quiz}.md`
- **Verification:** `npm test` 85 of 85 files pass (2919 tests, 1 skipped, as before)
- **Commit:** `3a7157f`

**Total deviations:** 1 auto-fixed (1 blocking). **Impact:** none on scope; the sheets are generated output of a script that npm test pins.

## Verification Results

- `npx vitest run src/build-output.test.js`: 25 passed
- `node e2e/run.mjs smoke shell`: E2E OK (smoke 6 checks, shell 138)
- `node e2e/run.mjs smoke --url https://avocadopanic.github.io/pilgrims-predestined-path/`: E2E OK (read-only, live Phase 7 site)
- `npm test`: 85 files, 2919 passed, 1 skipped
- `node e2e/run.mjs setup offline`: E2E OK (setup 144 checks, offline 123); `node e2e/run.mjs two-deploy --no-build`: E2E OK (62 checks)
- D-26: `D-26 OK`; `git rev-parse HEAD:docs/WORDING-SIGNOFF.md` is 154fbf169f580c2345c2af48df7204af2856aa11; `git log --follow` lists 33fc7134961d67d6c192be74335e7f2fe5bb94e3
- Acceptance greps for Tasks 1 to 3 all returned their expected counts. The GUARD MUTATION notes were not exercised by hand; both KILL_SWITCH constants were checked at their committed false values.
- Not pushed: `git merge-base --is-ancestor HEAD origin/main` is false after `git fetch origin`.

## Known Stubs

None.

## Threat Flags

None. No new endpoint, auth path or file-access surface; the one new input is the `PPP_BASE` env var, which is validated against a slash-wrapped path pattern and is read only at build time.

## Issues Encountered

None beyond the deviation above.

## Next Phase Readiness

Plan 08-02 and later plans can build on `/`. Nothing has been pushed, as D-20 and D-21 require. The old Pages address still serves the Phase 7 build until the gate-2 push in plan 08-07.

## Self-Check: PASSED

- docs/WORDING-SIGNOFF.md, vite.config.js, src/build-output.test.js, e2e/run.mjs, e2e/lib/harness.mjs, src/content/wordingSignoff.test.js exist.
- Commits 8f8dd84, 3a7157f, 8000b46 and 84d3e6b are ancestors of HEAD.
