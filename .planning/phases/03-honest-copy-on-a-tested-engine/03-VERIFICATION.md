---
phase: 03-honest-copy-on-a-tested-engine
verified: 2026-10-05T18:00:00Z
status: human_needed
score: 5/6 must-haves verified
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-01-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-01-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-02-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-02-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-03-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-03-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-04-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-04-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-05-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-05-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-06-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-06-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-07-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-07-SUMMARY.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-08-PLAN.md"
  - ".planning/phases/03-honest-copy-on-a-tested-engine/03-08-SUMMARY.md"
  - "src/App.characterization.test.jsx"
  - "src/App.jsx"
  - "src/__fixtures__/legacy-trace.json"
  - "src/content/copy.js"
  - "src/game/board.js"
  - "src/game/engine.js"
  - "src/game/rng.js"
  - "src/game/seedCode.js"
  - "src/pwa/startHandoff.js"
  - "src/pwa/startWithUpdate.js"
  - "src/test-utils/bannedPhrases.js"
covered_digest: "v1:sha256:cd22a3083d33180a25408d5025170f79eab7cc14647ef758181415f45d230cb0"
behavior_unverified: 1
overrides_applied: 0
behavior_unverified_items:
  - truth: "A game that begins after the update-on-Start reload uses the seed carried in the handoff (03-04 truth 4, ENG-02)"
    test: "On a build that understands seeds, open ?seed=CODE, pick a pilgrim count, let a newer build deploy, press Start on the update hint"
    expected: "The reloaded page begins a game with the saved pilgrim count and the first cards of that deck, and the end screen shows the same code"
    why_human: "The mount effect that calls consumeStartHandoff() and then begin(h.numP, h.seed) (src/App.jsx:317) is never executed by any test: the hook harness replaces useEffect with a no-op (src/test-utils/hookHarness.js:59) and the smoke test uses renderToString. Only the save side and the 4 second fallback are tested. Evidence for the carry is a one-time local rehearsal recorded in docs/PWA.md, and the live release could not prove it because the Phase 2 build ignores seeds."
human_verification:
  - test: "Seed carried through the update reload (see behavior_unverified_items)"
    expected: "Saved pilgrim count and deck survive the reload and the game starts on the new build"
    why_human: "No automated test runs the mount effect; live proof has to wait for a release whose build A already understands seeds (docs/PWA.md two-deploy step 8)"
  - test: "UAT 1 (from 03-08-SUMMARY): update offer after full close and reopen on a phone or installed app"
    expected: "Setup shows 'A new version will load when you start.'; Start reloads once and begins with the chosen count and Christian, Faithful, Hopeful, Christiana in order"
    why_human: "Real-device service worker lifecycle cannot be driven from this machine"
  - test: "UAT 2 (from 03-08-SUMMARY): no reload mid-game on a real device"
    expected: "No reload or update text during play or on switching away and back; after Play Again the hint appears and Start loads the new build"
    why_human: "Real-device behavior, listed as pending by plan 03-08"
  - test: "UAT 3 (from 03-08-SUMMARY): seeded link on a phone, https://avocadopanic.github.io/pilgrims-predestined-path/?seed=226K78"
    expected: "'Replaying deck 226K78' on setup; end screen shows 226K78; after Play Again the address bar has no seed and the next game ends with a different code"
    why_human: "Real-device behavior, listed as pending by plan 03-08"
---

# Phase 3: Honest Copy on a Tested Engine Verification Report

**Phase Goal:** As a player, I want to play the same race with rules and jokes that no longer teach fatalism, so that the humor is accurate.
**Verified:** 2026-10-05
**Status:** human_needed
**Re-verification:** No, initial verification

All five roadmap success criteria are verified against the code, the tests, the live bundle and a primary source. No criterion failed and no blocker was found. Status is `human_needed` because of four items: the three real-device UAT checks the orchestrator already knew about, plus one plan-level behavior (seed carried across the update reload) that no automated test exercises. One warning concerns an off-screen citation (WR-05, confirmed wrong against a primary source below).

## Goal Achievement

### Observable Truths

| # | Truth (roadmap contract unless noted) | Status | Evidence |
|---|---|---|---|
| 1 | SC1: The race plays exactly as before, confirmed by tests written against the legacy behavior before any refactor and passing in CI | VERIFIED | `src/App.characterization.test.jsx` drives the real App through 180 recorded legacy games (60 seeds x 2/3/4 pilgrims) and compares to `src/__fixtures__/legacy-trace.json`. The fixture records `e2de869a...930b`, and `git show 04ee760:src/App.jsx` (CR stripped) hashes to exactly that value. The fixture was touched only by `d28c49b` and `83a65ff` (16:49 and 16:53 on 2026-10-04); the first change to `src/App.jsx` in this phase is `e6538f4` at 16:58, so tests precede refactor. Coverage manifest lists all 14 rule paths (`ALL_PATHS`). Engine pins the quirks: overshoot clamp `Math.max(0, Math.min(FINAL_IDX, to))`, reshuffle at `di >= deck.length - 2`, trapped pilgrim ignores location cards (`src/game/engine.js:43-46,91-96`). `src/game/engine.replay.test.js` replays all 180 games engine-only, digest for digest. `npm test` run by me: 15 files, 340 passed, 1 skipped (recorder). CI deploy run 37348020895 ran `npm ci`, `npm test`, `npm run build` and concluded success (`gh run view`). Only the 16 listed INTENTIONAL_COPY_CHANGES entries are exempt, each a narrow legacy regex. |
| 2 | SC2: Starting from the same seed replays the identical sequence of cards and moves | VERIFIED | `src/game/rng.js` mulberry32 on explicit uint32 state, reshuffle continues the stream, no `Math.random` anywhere in non-test `src` (grep empty; `noMathRandom.test.js` enforces). Tests: "gives the same states and events for the same seed, pilgrim count and actions", "reproduces reshuffles from the seed alone", frozen decks 222222, 226K78, 4F2A9K deal the same deck for 2, 3, 4 pilgrims, known-answer vectors in `seedCode.test.js`. UI path: `?seed=` flow tests (replay line, deck dealt, code on end screen, Play Again strips URL). Live: `live-update3.mjs` page 4 matched the first six cards of 226K78 to the engine's deal; I confirmed the live bundle `index-BWqnzyPm.js` is the deployed asset. |
| 3 | SC3: Rules, TULIP, taglines, buttons and end screen no longer say or imply fake choice; replacement jokes still funny; a test fails the build if an old phrase returns | VERIFIED | Every legacy line quoted in the old `src/App.jsx` (04ee760:414,419-422,479,485) is gone: repo-wide grep for the retired phrases hits only test files, the banned list and WORKLOG.md. New lines in `src/content/copy.js` (rules, note, TULIP with Dort-restating glosses, end line, Play Again) read as honest and joking. "Submit to Providence" kept deliberately (D-09, user decision) and surrounded by "and then actually draw". Guard proven to bite: I inserted "The others were never going to arrive." into `END.lines`; `copy.test.js` "no string reachable from the copy module holds a retired phrase" and `sourceScan.test.js` "no file holds a retired phrase" both failed; I restored the file with `git checkout` (src is clean). Layer 3 (`build-output.test.js:159+`) reuses the same list on the built bundle and runs inside CI before deploy. Live bundle contains none of the retired phrases (grep). User approved the wording at D-13 (`03-COPY-SIGNOFF.md` ends `Status: approved`, reply "Approve"). Whether the jokes are funny is a human judgment the user made at sign-off. |
| 4 | SC4: Setup epigraph is a quotation findable at its cited place in a named edition, replacing the Institutes III.21.5 line | VERIFIED | `SETUP.epigraph` = "Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election." attributed "Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)". I independently fetched the CCEL Beveridge text (`institutes.txt`): after whitespace collapse the sentence occurs exactly once, at line 40007, inside CHAPTER 24 (heading at line 39702), whose section list shows "5. Christ the foundation of this calling and election" (starting line 39992) and the next section "6" is after. The old `III.21.5` string is banned and absent. Live bundle contains the quote once. |
| 5 | SC5: No screen calls any player elect, reprobate or passed over; the end screen no longer says the others "were never going to arrive" | VERIFIED | `PLAYER_NAMES = ['Christian','Faithful','Hopeful','Christiana']` (`src/content/copy.js:8`), legacy names The Elect/The Pilgrim/The Saint/The Vessel appear in source only inside tests. ACC-06 tests loop every narrate event and every pilgrim, END lines and winner line against `STATUS_WORDS`, with an assert-nonempty guard. End screen is `END.winner(name)` plus "A pilgrim's progress is not a race. (It is, however, a board game, and someone has to win.)". The word "Election" survives only in TULIP, the epigraph and the board's "Path of Election" space name, which the user reviewed and kept (sign-off Q1, deferred to Phase 4). Live check `page3.banned: []`. |
| 6 | Plan 03-04 truth 4: the game that begins after the update reload uses the carried seed | PRESENT_BEHAVIOR_UNVERIFIED | Wired: `startHandoff.js` validates `settings.seed` with `decodeSeed`; `startWithUpdate.js` takes `getSeed`; `src/App.jsx:317` consumes the handoff on mount. Save side and 4 second fallback are tested (`App.flow.test.jsx:207-247`). The mount-time consumption is not executed by any test (WR-02 confirmed: `hookHarness.js:59` no-op `useEffect`). Evidence is a manual local rehearsal in `docs/PWA.md` ("Seed rehearsal record"), which I did not re-run. Routed to human verification. |

**Score:** 5/6 truths verified (1 present, behavior-unverified). All 5 roadmap success criteria are among the verified.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `src/App.characterization.test.jsx`, `src/__fixtures__/legacy-trace.json`, `src/test-utils/{hookHarness,trace}.js` | Legacy characterization | VERIFIED | Exist, substantive, run in `npm test`; fixture hash matches 04ee760 |
| `src/game/rng.js`, `seedCode.js` | Seeded PRNG, 6-char codes, URL helpers | VERIFIED | Read in full; frozen-contract comments; known-answer tests pass |
| `src/game/board.js`, `engine.js` | Pure rules and reducer | VERIFIED | No React/text imports (copy.test.js import rule); App uses `useReducer(reducer, undefined, initialState)` |
| `src/content/copy.js` | Single copy module, ANCHORS, EPIGRAPH_SOURCE | VERIFIED (see WR-05) | App imports from it; `copy.test.js` ownership tests pass |
| `src/test-utils/bannedPhrases.js`, `copy.test.js`, `sourceScan.test.js`, `build-output.test.js` | Three-layer guard | VERIFIED | Mutation check above |
| `src/pwa/startHandoff.js`, `startWithUpdate.js`, `docs/PWA.md` | Seed through handoff, docs | VERIFIED (save side) | Mount consume side is item 6 |
| `03-COPY-SIGNOFF.md` | D-13 sign-off | VERIFIED | Ends `Status: approved`, verbatim reply "Approve" |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| App.jsx | engine.js | `useReducer(reducer,undefined,initialState)`, `begin` dispatches START with `freshSeed()` or the decoded seed | WIRED | `src/App.jsx:296,308` |
| App.jsx | copy.js | `narrate(e,PLAYER_NAMES)`, SETUP, PLAY, END, CARD, BOARD | WIRED | `src/App.jsx:7,298-307,349+` |
| engine.js | rng.js | `shuffle(canonicalDeck(), seed/rng)` | WIRED | `engine.js:25,98` |
| App.jsx | seedCode.js | `readSeedParam` in `useState` initializer; `withoutSeedParam` in Play Again; `encodeSeed(g.seed)` on end screen | WIRED | `src/App.jsx:296-312,403` |
| App.jsx | startWithUpdate | `getSeed:()=>replaySeed` | WIRED | `src/App.jsx:318` |
| copy.test / sourceScan / build-output | bannedPhrases.js | one shared list | WIRED | Mutation check failed the first two as expected |
| ANCHORS | screen | none by design | NOT RENDERED (correct) | Live bundle has 0 "WCF" strings; `copy.test.js` anchors-off-screen tests |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Real Data | Status |
|---|---|---|---|---|
| End-screen deck line | `g.seed` | START action seed from `freshSeed()` (Web Crypto) or decoded URL seed | Yes | FLOWING |
| Status message and log | `g.events` | reducer events narrated from copy | Yes | FLOWING |
| Setup replay line | `replaySeed` | `readSeedParam(location.search)` once at load | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Whole suite | `npm test` (once) | 15 files, 340 passed, 1 skipped | PASS |
| Guard fails on a returned phrase | temporary insert into `END.lines`, `npx vitest run src/content`, restore | 2 failed (layers 1 and 2), `git status --short src` empty afterwards | PASS |
| Epigraph at cited place | fetched CCEL `institutes.txt`, collapsed whitespace, counted | 1 occurrence, line 40007, chapter 24 section 5 | PASS |
| Live deploy | `gh run view 37348020895`; `git ls-remote origin main` | success; origin/main = 083e914 | PASS |
| Live bundle content | curl `index-BWqnzyPm.js` and grep | epigraph x1; no retired phrase; no "WCF" | PASS |

### Probe Execution

SKIPPED. No probe scripts declared by the phase plans.

### Requirements Coverage

| Requirement | Source Plans | Description | Status | Evidence |
|---|---|---|---|---|
| ENG-01 | 03-01, 03-02, 03-03, 03-05, 03-08 | Existing race behaves as before, confirmed by tests written before refactor | SATISFIED | Truth 1 |
| ENG-02 | 03-02, 03-03, 03-04, 03-08 | Game replayable exactly from a seed | SATISFIED (carry-through-update half needs human, item 6) | Truth 2 |
| ACC-04 | 03-06, 03-07, 03-08 | Epigraph replaced with a verified quotation | SATISFIED | Truth 4 |
| ACC-05 | 03-05, 03-06, 03-07, 03-08 | No fatalism in rules, TULIP, taglines, buttons, end screen; test blocks old phrases | SATISFIED | Truth 3 |
| ACC-06 | 03-06, 03-07, 03-08 | No screen labels a real player elect, reprobate or passed over | SATISFIED | Truth 5 |

All five IDs are declared in plan frontmatter and checked `[x]` and "Complete" in `.planning/REQUIREMENTS.md` (lines 18-19, 73-75, 111-112, 148-150). No orphaned requirements: REQUIREMENTS.md maps exactly these five to Phase 3.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---|---|---|---|
| (src, non-test) | - | TBD/FIXME/XXX/TODO/HACK/PLACEHOLDER | none found | - |
| `src/content/copy.js` | 174 | `tulip.T` anchors list `WCF 9.1` for "neither willing nor able" | WARNING | Miscitation (WR-05, confirmed below). Off screen, but Phase 4 reads ANCHORS as verification input and the Core Value says no citation ships unchecked |
| `src/game/engine.js` | 92-93 | `next()` not guarded by `ts` (WR-01) | WARNING | Latent; UI cannot reach it; a test pins the unguarded behavior |
| `src/game/engine.js` / `seedCode.js` | 7,24 / 11-18 | Engine accepts seeds up to 2^32-1, codes cover 729,000,000 (WR-04) | WARNING | Not reachable from the UI; wrong shared code if a future caller passes a larger seed |
| `src/test-utils/trace.js` | 133-137 | Trace exemptions leave `current` side and stuck suffix unchecked (WR-03) | WARNING | Narrow gap in characterization comparison |
| `src/App.jsx` | 12, 69 | Unused `CDK` and `svgH` | INFO | Legacy dead code |

No debt-marker blocker. The code review's other items (IN-01 to IN-05) are recorded in `03-REVIEW.md` and are non-blocking.

### WR-05 resolved against a primary source

I fetched the Westminster Confession from opc.org. WCF 9.1: "God hath endued the will of man with that natural liberty, that it is neither forced, nor, by any absolute necessity of nature, determined to good, or evil." WCF 9.3: "Man, by his fall into a state of sin, hath wholly lost all ability of will to any spiritual good accompanying salvation: ... is not able, by his own strength, to convert himself." The inability claim is 9.3, so the reviewer is right and `tulip.T` should read `['Dort III/IV.3', 'WCF 9.3']`. WCF 9.1 stays correct on `setup.note` (`copy.js:169`). The research file itself (`03-RESEARCH.md:481`) labels 9.1 "T (support)" with its liberty text, so the table entry never matched its own source note. Not a blocker for any Phase 3 success criterion, because no anchor is rendered, but it should be fixed (one-line change in `src/content/copy.js`, optionally with a test pinning the anchor) before Phase 4 consumes ANCHORS. I did not edit the file.

### Human Verification Required

1. **Seed carried through the update reload.** Test: on a build that understands seeds, open `?seed=CODE`, pick a count, deploy a newer build, press Start on the hint. Expected: the new build begins that deck and count, and the end screen shows CODE. Why human: the mount effect at `src/App.jsx:317` is executed by no test; the live release could not prove it. A cheap automated alternative is a harness hook that runs mount effects (WR-02 fix).
2. **UAT 1:** update offer after a full close and reopen on a phone or installed app (steps in `03-08-SUMMARY.md`).
3. **UAT 2:** no reload mid-game on a real device, then Play Again shows the hint and Start loads the new build.
4. **UAT 3:** seeded link on a phone, `?seed=226K78`, play to the end, Play Again strips the seed.

### Gaps Summary

No gaps. The five success criteria hold in the code, tests, CI deploy and live bundle. The phase cannot be marked fully passed until the four human items above are done. Bookkeeping notes for the orchestrator: the Phase 3 line in `.planning/ROADMAP.md:18` still shows `[ ]`; the three UAT items from `03-08-SUMMARY.md` belong in the `human_needed` to UAT path; and WR-05 should be fixed before Phase 4.

---

_Verified: 2026-10-05_
_Verifier: Claude (gsd-verifier)_
