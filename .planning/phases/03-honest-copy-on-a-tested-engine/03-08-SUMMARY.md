---
phase: 03-honest-copy-on-a-tested-engine
plan: 08
subsystem: release
tags: [release, live-check, pwa, two-deploy, github-pages]
status: complete
requires:
  - phase: 03-honest-copy-on-a-tested-engine
    provides: "Phase 3 build on local main (03-01 to 03-07), D-13 copy sign-off 'Status: approved'"
provides:
  - "origin/main at the Phase 3 release (083e914), deployed to GitHub Pages"
  - "Live two-deploy check passed on the real host: update offered on setup, game in progress never reloaded, new names/copy/epigraph live, seeded link replays its deck"
affects: [04]
actuals:
  tokens: 0
  tasks: 2
  commits: 0
plan_head_before: 083e9146dea2439a283ecdcf1baeb11a08722848
tech-stack:
  added: []
  patterns: []
key-files:
  created: []
  modified: []
key-decisions:
  - "Release pushed to origin/main after the user's reply 'Push' at the Task 1 blocking-human checkpoint (2026-10-05); exactly one `git push origin main`, run from the scratch live script after A-READY"
requirements-completed: [ENG-01, ENG-02, ACC-04, ACC-05, ACC-06]
coverage:
  - id: D1
    description: "Phase 3 build is live; the update path works on the real host with build A held in Edge"
    verification:
      - kind: other
        ref: "live-update3.mjs JSON line: ok true, errors []"
        status: pass
  - id: D2
    description: "B's deploy run passed, including Smoke check live PWA files; origin/main equals main"
    verification:
      - kind: other
        ref: "gh run 37348020895 conclusion success"
        status: pass
  - id: D3
    description: "Real-device behavior (full close and reopen, mobile resume, seeded link on a phone)"
    verification: []
    human_judgment: true
    rationale: "Three human checks queued as pending UAT items below"
---

# Phase 3 Plan 08: Live Release and Two-Deploy Check Summary

The Phase 3 build (honest copy, seeded engine, seed links) is live on GitHub Pages. A scripted Edge session held the live Phase 2 build (A, `281b728`) on two tabs, `main` was pushed once, and the live site then proved every Phase 3 success criterion against the Phase 3 build (B, `083e914`). No repository files changed; this plan published local `main`.

## Task 1: go-ahead checkpoint (blocking-human)

User reply, verbatim: **Push** (read as option "push"; recorded 2026-10-05). It authorized exactly one `git push origin main`, which the live script ran after "A-READY".

Shown to the user (Task 1 verify block):

- Sign-off status line: `Status: approved`
- `git status --short`: only untracked `.claude/plans/`, `.gsd/`, `.planning/intel/`, `.planning/milestone.lock`, `.planning/state.json`, `WORKLOG.md` (none of them pushed).
- Unpushed commits (`git log --oneline origin/main..main`, 40 commits, `281b728..083e914`):

```
083e914 docs(03-07): complete D-13 copy sign-off plan
0c9be8f docs(03-07): record the D-13 copy sign-off
ba5a930 docs(03-07): prepare the D-13 copy sign-off sheet
d066613 docs(03-06): update state and roadmap for completed plan
57f77c7 docs(03-06): summary for the honest copy and phrase guard plan
798b67a test(03-06): fail the build if a retired phrase appears in source or in the built bundle
c21f49a feat(03-06): verified Beveridge epigraph, accurate TULIP and honest rules, with anchors off screen
0ab0b6e feat(03-06): rename the pilgrims and rewrite the lines that made choice fake, with a copy guard
09014b2 docs(03-05): update state and roadmap for completed plan
f8c29af docs(03-05): summary for the verbatim copy module move
68a4b48 refactor(03-05): move every screen string into the copy module verbatim
2628f84 refactor(03-05): narrate the race from the copy module
5d7b657 docs(03-04): update state and roadmap for completed plan
f616698 docs(03-04): complete seed links plan summary
0f79cdd docs(03-04): document seed links and record the local seed rehearsal
cd80ea5 feat(03-04): carry the replay seed through the update-on-Start reload
9d751b0 feat(03-04): carry a validated seed through the update-on-Start handoff
bebab12 test(03-04): add failing tests for carrying the seed through the start handoff
ee67516 feat(03-04): replay a shared deck from a seed link once, then clear it
094aa9b docs(03-03): update state and roadmap for completed plan
226e189 docs(03-03): complete pure seeded engine plan summary
9dd8b89 test(03-03): pin the engine with freeze vectors, scripted quirks and an engine-only replay
24ec496 refactor(03-03): move the race rules into a pure seeded engine
e141c91 docs(03-02): complete seeded deck and deck code plan
78d2934 test(03-02): freeze the seed PRNG, the deck code format and the no-Math.random rule
e6538f4 feat(03-02): deal every deck from a seed and show its code on the end screen
d656360 docs(03-01): complete characterization tests plan
83a65ff test(03-01): pin 180 legacy games, every rule path, the quirks and the screen text
d28c49b test(03-01): pin one legacy game through the real App with a recorded trace
57de093 docs(03): create phase plan
954afec docs(phase-3): add research and validation strategy
53707ac docs(state): record phase 3 context session
67cdda8 docs(03): capture phase context
8496155 docs(02): complete phase 2 transition
fef8ce6 docs(02): refresh verification digest after Nyquist test addition
b7d9d33 docs(phase-02): add security threat verification
090fced docs(phase-02): update validation strategy
cfa8f8b test(phase-02): add Nyquist validation tests
e449412 docs(02): re-verify after device UAT; verification passed
e0541fc test(02): complete UAT - 6 passed, 0 issues
```

- Changed files (`git diff --name-only origin/main main`, 56 files):
  - Planning: `.planning/PROJECT.md`, `REQUIREMENTS.md`, `ROADMAP.md`, `STATE.md`; five Phase 2 files (`02-SECURITY.md`, `02-UAT.md`, `02-VALIDATION.md`, `02-VERIFICATION.md`, `COVERAGE.md`); and under `.planning/phases/03-honest-copy-on-a-tested-engine/`: `03-01` to `03-07` PLAN and SUMMARY files, `03-08-PLAN.md`, `03-CONTEXT.md`, `03-COPY-SIGNOFF.md`, `03-DISCUSSION-LOG.md`, `03-PATTERNS.md`, `03-RESEARCH.md`, `03-VALIDATION.md`.
  - Docs: `docs/PWA.md`.
  - Source: `src/App.jsx`, `src/App.characterization.test.jsx`, `src/App.flow.test.jsx`, `src/App.smoke.test.jsx`, `src/__fixtures__/legacy-trace.json`, `src/build-output.test.js`, `src/content/copy.js`, `copy.test.js`, `sourceScan.test.js`, `src/game/board.js`, `engine.js`, `engine.replay.test.js`, `engine.test.js`, `noMathRandom.test.js`, `rng.js`, `rng.test.js`, `seedCode.js`, `seedCode.test.js`, `src/pwa/startHandoff.js`, `startHandoff.test.js`, `startWithUpdate.js`, `startWithUpdate.test.js`, `src/test-utils/bannedPhrases.js`, `hookHarness.js`, `trace.js`.

## Task 2: pre-push gate, push, live check

**Pre-push gate** (`npm ci && npm test && npm run build && git diff --quiet HEAD`): 15 test files passed, 340 tests passed, 1 skipped; build produced `index-BWqnzyPm.js` and a generateSW worker with 8 precache entries; output ended `pre-push gate ok`.

**Script:** `$SCRATCHPAD/ppp-pwacheck/live-update3.mjs` (scratchpad only, never committed). `playwright-core` 1.63.0 was already present in this session's scratchpad, so no reinstall was needed. Run as `node live-update3.mjs 281b728 083e914`.

Output:

```
A-READY
PUSH exit=0
To https://github.com/AvocadoPanic/pilgrims-predestined-path
   281b728..083e914  main -> main

B-LIVE
{"ok":true,"a7":"281b728","b7":"083e914","pushed":true,"bLiveAfterSec":64,"page1":{"entryA":"/pilgrims-predestined-path/assets/index-lZCzVWMc.js","entryB":"/pilgrims-predestined-path/assets/index-BWqnzyPm.js","footerA":"v 281b728 · 2026-10-02","hintShown":true,"chips":[1,1,1],"fourthAbsent":true,"entryIsB":true},"page2":{"hintMidGame":false,"navsAtOfferTime":0,"navsBeforeOwnStart":0,"stillPlaying":true,"entryStillA":true,"clicksToEnd":58,"hintOnSetup":true,"chips":[1,1],"thirdAbsent":true,"entryIsB":true},"page3":{"footer":"v 083e914 · 2026-10-05","footerIsB":true,"iii245":true,"beveridge":true,"tulipLabel":true,"banned":[]},"page4":{"replaying":true,"first6":["Yellow","Green","Red","Red","Double Purple","Purple"],"want6":["Yellow","Green","Red","Red","Double Purple","Purple"],"match":true,"endShowsCode":true,"urlSeedRemoved":true,"setupClean":true},"errors":[]}
```

What the JSON line shows:

- **Page 1 (setup tab on A):** the hint "A new version will load when you start." appeared; Start loaded B (entry changed from `index-lZCzVWMc.js` to `index-BWqnzyPm.js`) and began a game with exactly Christian, Faithful and Hopeful; Christiana absent.
- **Page 2 (mid-game tab on A):** no update text mid-game, zero navigations at offer time and for 8 s after page 1's Start, still on A's entry and still playing. It finished on A in 58 clicks, Play Again showed the hint, and Start loaded B with Christian and Faithful only.
- **Page 3 (fresh load):** footer `v 083e914`, text contains III.24.5, Beveridge and the TULIP label, no retired phrase.
- **Page 4 (`?seed=226K78`):** setup showed "Replaying deck 226K78"; the first six cards (Yellow, Green, Red, Red, Double Purple, Purple) match the engine's deck for that seed card for card; the end screen showed the deck code; Play Again removed the seed from the address bar and the "Replaying deck" line.
- B went live 64 s after the push. `errors` is empty (no pageerror, no console error on any page).

**B's deploy run:** https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/37348020895, conclusion `success`. Steps, all `success`: Set up job; actions/checkout; actions/setup-node; npm ci; npm test; npm run build; actions/configure-pages; actions/upload-pages-artifact; actions/deploy-pages; Smoke check live page; Smoke check live PWA files; Post Run setup-node; Post Run checkout; Complete job. The smoke-step check printed `true`.

**After the push:** `git fetch origin` then `origin/main` equals `main` (`origin/main is the Phase 3 release`). `gh api repos/AvocadoPanic/pilgrims-predestined-path/contents/.claude/plans` returned HTTP 404, so the untracked `.claude/plans/` was not published.

## Pending UAT items (human checks, end-of-phase)

1. **Update offer after full close and reopen (phone or installed app).** On a device that had the game open on the Phase 2 build before the push: close the app fully and reopen it, look at the setup screen, press Submit to Providence. Expected: "A new version will load when you start." appears under the start button; Start reloads once and begins the game with the chosen count and pilgrims named Christian, Faithful, Hopeful, Christiana in order; the setup footer later shows the new SHA.
2. **No reload mid-game on a real device.** On a device where a Phase 2 game was in progress before the push: keep playing after the deploy, switch away and back once, finish the game and press Play Again. Expected: no reload or update text during play; after Play Again the setup screen shows the hint and Start loads the new build.
3. **Seeded link on a phone.** Open https://avocadopanic.github.io/pilgrims-predestined-path/?seed=226K78, start a 2-pilgrim game, play to the end, press Play Again. Expected: setup shows "Replaying deck 226K78"; the end screen shows 226K78; after Play Again the address bar no longer contains seed and the next game ends with a different code.

Caveat recorded in the plan: seed carry-through across an update could not be proven live this release, because the Phase 2 build ignores seeds. It was rehearsed locally in plan 03-04, and `docs/PWA.md` step 8 schedules the live check for the next release.

## Deviations from Plan

None. The plan executed as written. The only unplanned detail: `playwright-core` was already installed in this session's scratchpad, so the registry check and reinstall were not needed.

## Deferred and open items

- The three pending UAT items above.
- Live seed carry-through across an update is checked at the next release (docs/PWA.md step 8).

## Known Stubs

None.

## Threat Flags

None. The push published commits only; the changed-file list was shown at the checkpoint and `.claude/plans` is absent on GitHub (T-03-25).

## Commits

This plan made no task commits (no repository files change). The only commit is this SUMMARY and the state update, which stay local and are not pushed (origin/main is `083e914`).

## Self-Check: PASSED

- FOUND: `$SCRATCHPAD/ppp-pwacheck/live-update3.mjs` and `live3.out` (scratchpad)
- FOUND: origin/main equals 083e914 (verified after the push)
- FOUND: deploy run 37348020895 concluded success
