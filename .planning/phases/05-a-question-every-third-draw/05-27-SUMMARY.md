---
phase: 05-a-question-every-third-draw
plan: 27
subsystem: release
status: complete
tags: [release, live-check, pwa, two-deploy, github-pages, quiz, question-pool]

requires:
  - phase: 05-a-question-every-third-draw
    provides: "The line-up, the question pool, the quiz and bonus, and seven approved sign-off sheets (plans 05-01 to 05-26)"
provides:
  - "origin/main at the Phase 5 release (6619b0d), deployed to GitHub Pages"
  - "Release gates in npm test: pool size, core set and a valid quiz on every record"
  - "Live two-deploy check on the real host with the Phase 4 build as A and the Phase 5 build as B"
affects: [phase-5 verification, phase-6]

plan_head_before: 74901ab84991cba9f5e34d8269a154e21313153f
plan_head_after: 6619b0de8bb1f08017a10b26deb1238d53cc2397
commits: 1

actuals:
  tokens: 508
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "A release script that has a dry mode for each side of the update: the A-side driver is proven against the live site and the B-side legs against the local production build before the one push"

key-files:
  created: []
  modified:
    - src/content/pool.test.js

key-decisions:
  - "Release pushed after the user's reply 'Push' at the Task 2 blocking-human checkpoint (2026-10-22); exactly one `git push origin main`, run from the live script after A-READY"
  - "The stray closing quote in three BSB verse blocks ships as an open display item; the user chose to push without fixing it"

requirements-completed: [QST-01, QST-03, QST-04, QUIZ-01, QUIZ-02, QUIZ-03, QUIZ-04, QUIZ-05]

coverage:
  - id: D1
    description: "The shipped pool size, the core order and a quiz on every record are build gates"
    requirement: "QST-03, QST-04, QUIZ-03"
    verification:
      - kind: unit
        ref: "src/content/pool.test.js describe 'release gates (QST-03, QST-04, QUIZ-03)'; the size-gate mutation printed 'mutation caught'"
        status: pass
  - id: D2
    description: "Quiz and pool behavior that needs a real browser holds on the production build in Edge: quiz-off cards as in Phase 4, the longest pool card at 320 by 568, shortcut bonus, trap, wrong and pass, repeat landing"
    requirement: "QST-01, QUIZ-01, QUIZ-02, QUIZ-04, QUIZ-05"
    verification:
      - kind: other
        ref: "quiz-check.mjs full: ok true, 386 checks, errors []"
        status: pass
  - id: D3
    description: "Pre-push gate on the shipped commit: npm ci, npm test (1013 passed, 1 skipped), npm run build, clean tree"
    verification:
      - kind: other
        ref: "pre-push gate ok"
        status: pass
  - id: D4
    description: "The Phase 5 build is live; the update path works on the real host with the Phase 4 build (e66c7f1) held in Edge; the seeded deck carries through; pool cards, the question markers and a quiz card with its bonus work on B"
    verification:
      - kind: other
        ref: "live-update5.mjs JSON line: ok true, pushed true, 103 checks, failed [], errors []"
        status: pass
  - id: D5
    description: "B's deploy run passed, including Smoke check live PWA files; origin/main equals main; .claude/plans not published"
    verification:
      - kind: other
        ref: "gh run 39824076525 conclusion success; origin/main == 6619b0d; contents/.claude/plans HTTP 404"
        status: pass
  - id: D6
    description: "Real-device and assistive-technology behavior of the quiz card, the markers and the update offer"
    verification: []
    human_judgment: true
    rationale: "Four human checks are queued as pending UAT items below"

completed: 2026-10-22
---

# Phase 5 Plan 27: Release and Live Two-Deploy Check Summary

The Phase 5 build (a question every third draw from a verified pool, Quiz mode with the 2-space bonus, the gold question markers) is live on GitHub Pages. A scripted Edge session held the live Phase 4 build (A, `e66c7f1`) on three tabs, `main` was pushed once (`e66c7f1..6619b0d`, 120 commits), and the live site then proved the update offer, the untouched mid-game tab, the seeded carry-through, pool cards, 22 question markers and a quiz card with its bonus on B (`6619b0d`). The deploy run passed, including the live PWA smoke step.

## Task 1: release gates and the full quiz check in Edge

Commit `6619b0d` (`test(05-27): release gates for pool size, core set and quiz on every record`) added `describe('release gates (QST-03, QST-04, QUIZ-03)')` to `src/content/pool.test.js`. The size-gate mutation (a gate one above `POOL.length`) failed that describe and printed `mutation caught`. `git diff --quiet -- package.json package-lock.json` succeeded.

`quiz-check.mjs full`, Edge on `vite preview` of the production build, JSON line:

```
{"ok":true,"games":[{"game":"off","numP":2,"seed":"22223M","draws":2,"cards":2},{"game":"long","numP":2,"seed":"2225M2","draws":7,"cards":5},{"game":"shortcut","numP":2,"seed":"2222NC","draws":3,"cards":2},{"game":"trap","numP":2,"seed":"2223Z4","draws":5,"cards":2},{"game":"wrongpass","numP":2,"seed":"22223G","draws":2,"cards":2},{"game":"repeat","numP":2,"seed":"2225MC","draws":4,"cards":3}],"longest":{"id":"pool.not-elect","chars":3461},"checks":{"total":386,"failed":[]},"errors":[]}
```

| Game | Seed | Pilgrims | Draws | What it proves |
|------|------|----------|-------|----------------|
| off | 22223M | 2 | 2 | quiz off: a fixed card and a pool card, no option group, pool card headed "A Wayside Question" |
| long | 2225M2 | 2 | 7 | longest pool card (pool.not-elect, 3461 chars) at 320 by 568: Pass in view, body scrolls, Continue in view, page does not move |
| shortcut | 2222NC | 2 | 3 | right answer on a shortcut: hop then walk, footer note, journal lines, chip on the bonus space |
| trap | 2223Z4 | 2 | 5 | right answer on a trap: no bonus, the pilgrim stays stuck |
| wrongpass | 22223G | 2 | 2 | a wrong pick and a Pass: no penalty, answer shown |
| repeat | 2225MC | 2 | 4 | repeat landing on a fixed space with quiz on |

## Task 2: push go-ahead (blocking-human)

User reply, verbatim: **Push** (2026-10-22). It covers exactly one `git push origin main` of the then-current local main from inside the live script, after the pre-push gate and A-READY, and nothing else.

Shown at the checkpoint (`$SCRATCHPAD/verify2.txt`):

- The eight approval lines, each `Status: approved` (the line-up and the seven Phase 5 sheets).
- The four Phase 4 sheet checks: `up to date: 04-SIGNOFF-1-tracer.md`, `up to date: 04-SIGNOFF-2-traps.md`, `up to date: 04-SIGNOFF-3-characters.md`, `up to date: 04-SIGNOFF-4-places.md`.
- The line-up check: `pool matches line-up`.
- `git status --short` listed only untracked `.claude/plans/`, `.planning/intel/`, `.planning/milestone.lock`, `.planning/state.json`, `WORKLOG.md`, `bash.exe.stackdump` (none pushed).
- Source check: three `sources:check` runs printed `OK ccc 1037`; nothing needed.
- The stray closing quote in three BSB verse blocks, shown as an open display item; the user chose to push without fixing it (see Open items).

Unpushed commits (`git log --oneline e66c7f1..6619b0d`, 120 commits, 120 files changed, +30166/-390):

```
6619b0d test(05-27): release gates for pool size, core set and quiz on every record
74901ab docs(05-26): complete traditions sign-off plan
4158140 docs(05-26): record the traditions sign-off
06dd14a docs(05-25): complete traditions sub-batch b and sheet plan
c54019c feat(05-25): last traditions cards, the full pool and the traditions sheet
72c13d3 feat(05-25): two more traditions cards
e54f687 feat(05-25): first card of the second traditions half
1631b4a docs(05-24): complete traditions sub-batch a plan
0260c2a feat(05-24): last traditions cards of the first half
7970413 feat(05-24): two more traditions cards
54ae636 feat(05-24): first traditions card
3a33f8e docs(05-23): complete heavy sign-off plan
2b18082 docs(05-23): record the heavy sign-off
17682dc docs(05-22): complete heavy sub-batch b and heavy sheet plan
d8cc40f feat(05-22): last heavy cards and the heavy sheet
4b1eed3 feat(05-22): two more heavy cards
f7f6588 feat(05-22): first card of the second heavy half
b40a9d8 docs(05-21): complete heavy sub-batch a plan
707ce3f feat(05-21): last heavy cards of the first half
7195e7d feat(05-21): two more heavy cards
87d0959 feat(05-21): first heavy card
71eebfa docs(05-20): complete comfort sign-off plan
e04bc5a docs(05-20): record the comfort sign-off
26b8694 docs(05-19): update state and roadmap for completed plan
0e718f7 docs(05-19): summarize the comfort sub-batch b plan
d07c3fe feat(05-19): last comfort cards and the comfort sheet
35d96ae feat(05-19): two more comfort cards
b50e1d4 feat(05-19): first card of the second comfort half
dac959d docs(05-18): update state and roadmap for completed plan
9cc14cc docs(05-18): summarize the comfort sub-batch a plan
277908c feat(05-18): last comfort cards of the first half
4ff2530 feat(05-18): two more comfort cards
6b195dd feat(05-18): first comfort card
9e34fe1 docs(05-17): update state and roadmap for completed plan
b389e67 docs(05-17): summarize the tulip sign-off plan
49efbae docs(05-17): record the tulip sign-off
4980948 docs(05-16): update state and roadmap for completed plan
b7d6c41 docs(05-16): complete tulip sub-batch b and tulip sheet plan summary
babc2c6 feat(05-16): last tulip cards and the tulip sheet
244ff54 feat(05-16): two more tulip cards
f4aaa19 feat(05-16): first card of the second tulip half
8ec5161 docs(05-15): update state and roadmap for completed plan
84f5cd5 docs(05-15): complete tulip sub-batch a plan summary
1128ace feat(05-15): last tulip cards of the first half
041cbe0 feat(05-15): two more tulip cards
f52e6fa feat(05-15): first tulip card
8d8e645 docs(05-14): update state and roadmap for completed plan
4a83829 docs(05-14): complete fixed-quiz sign-off plan summary
858f69c docs(05-14): record the fixed-quiz sign-off
413af64 docs(05-13): update state and roadmap for completed plan
6a60193 docs(05-13): complete fixed-card quizzes for shortcuts and landmarks plan
31fbed8 feat(05-13): quiz options on the last four fixed cards, all 18 required, fixed-quiz sheet
6fc9e1f feat(05-13): quiz options on The Narrow Way, Path of Election, Forest of Scripture and Mount Sinai
537b374 feat(05-13): quiz options on Sea of Providence
d35a4ea docs(05-12): update state and roadmap for completed plan
aa6e9c6 docs(05-12): complete fixed-card quizzes for traps and characters plan
1869c30 feat(05-12): quiz options on Martin Luther, Augustine, Lady Geneva and Queen Wisdom
818818e feat(05-12): quiz options on the Dark Night, the Valley, Brother Adam and John Knox
8f8eefe feat(05-12): quiz options on the Slough of Despond
ad482a8 docs(05-11): update state and roadmap for completed plan
9c9bc8f docs(05-11): complete core sign-off plan summary
1002379 docs(05-11): record the core sign-off
5c9c951 docs(05-10): update state and roadmap for completed plan
1f7f292 docs(05-10): complete core set plan summary
b51e286 feat(05-10): core cards three and four, counterpart tests and the core sheet
a8bf3a2 feat(05-10): core card two, why pray
6844c22 docs(05-09): complete tracer sign-off plan
48fc2f0 docs(05-09): record the tracer sign-off
37193e2 docs(05-09): tracer sign-off sheet
f8f2bb8 docs(05-08): update state and roadmap for completed plan
a5eea75 docs(05-08): complete quiz bonus plan summary
d992dac test(05-08): pin the bonus walk, cap, shortcut order, trapped rule and quiz-on rate
5b67261 feat(05-08): bonus move on Continue with its preview and journal line
886733d docs(05-06): update state and roadmap for completed plan
8d2e888 docs(05-06): fatalism tracer card plan summary
8714fde test(05-06): P01 is dealt first and renders from its record
d6bd8ad feat(05-06): the fatalism tracer card, P01, with its quiz options
97b36a4 docs(05-04): update state and roadmap for completed plan
829e886 docs(05-04): complete content gates plan summary
b07e957 feat(05-04): Phase 5 sign-off sheets print pool cards and quiz options; sheets gated in npm test
7d57bd2 test(05-04): negative controls for the pool and quiz gates
ce3574a feat(05-04): content gates read pool records and quiz options
86bfae7 docs(05-03): update state and roadmap for completed plan
5dd66d1 docs(05-03): add plan summary for the density and exhaustion gates
21d31b9 test(05-03): gate the question rate, the pool exhaustion tail and the placement
19ec933 feat(05-03): placement and exhaustion simulation on the real reducer
fba1744 docs(05-02): update state and roadmap for completed plan
b363838 docs(05-02): add plan summary for the line-up sign-off
ac941d8 docs(05-02): record the line-up sign-off
57af1b7 docs(05-07): complete Quiz mode handoff and Play Again plan
8a563c6 test(05-07): pin the quiz flag in the handoff
43ee536 feat(05-07): Quiz mode survives the update handoff and Play Again
f041058 docs(05-05): update state and roadmap for completed plan
3981cc8 docs(05-05): add plan summary for the Quiz mode switch, ANSWER and quiz views
47bf970 test(05-05): pin the quiz records, ANSWER, the quiz views and the quiz labels
eba63ca feat(05-05): Quiz mode switch, seeded option order, ANSWER and the pick and reveal views
8c7fd1b docs(05-01): update state and roadmap for completed plan
19abe43 docs(05-01): add plan summary for question spaces and pool deal
e86b812 test(05-01): pin the pool deal, rest stop, salted streams and marker
077aecd feat(05-01): question spaces on the board, seeded pool deal and rest stop
007e46e docs(05-02): pool line-up sheet for approval
3b0a40a docs(05): create phase plan
6771033 docs(phase-05): add research and validation strategy
02314c3 docs(05): UI design contract
976fdbf docs(state): record phase 5 context session
4dfd307 docs(05): capture phase context
e4d13d8 docs(04): mark phase complete after UAT passed
f4696a9 test(04): complete UAT - 4 passed, 0 issues
a627cee docs(04): mark QST-08 complete (no plan after 04-06 closed it)
45badd6 test(04): persist human verification items as UAT
f88cd5f docs(04): phase verification, human_needed (7/8, no gaps)
38d0ec0 docs(04): record code review disposition
54ff5fe docs(04): add code review report
f2aa2b5 docs(phase-04): UI review quotes copy.js accurately
ad794c6 docs(phase-04): UI review, 19/24, no blockers
8b66b2f docs(phase-04): plain punctuation in the security footnotes
153c942 docs(phase-04): security audit, 37 threats closed
71ffb25 docs(04): paraphrase the CCC 1037 sentence in planning notes
928ed46 docs(phase-04): validation strategy marked Nyquist-compliant
4c23544 docs(04-15): complete release plan
```

Changed files (`git diff --name-only e66c7f1 6619b0d`, 120 files):

```
.planning/PROJECT.md
.planning/REQUIREMENTS.md
.planning/ROADMAP.md
.planning/STATE.md
.planning/WINDOWS.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-15-SUMMARY.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-RESEARCH.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-REVIEW-DISPOSITION.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-REVIEW.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-SECURITY.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-UAT.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-UI-REVIEW.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-VALIDATION.md
.planning/phases/04-hard-questions-on-the-special-spaces/04-VERIFICATION.md
.planning/phases/05-a-question-every-third-draw/05-01-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-01-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-02-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-02-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-03-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-03-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-04-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-04-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-05-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-05-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-06-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-06-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-07-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-07-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-08-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-08-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-09-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-09-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-10-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-10-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-11-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-11-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-12-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-12-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-13-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-13-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-14-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-14-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-15-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-15-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-16-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-16-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-17-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-17-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-18-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-18-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-19-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-19-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-20-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-20-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-21-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-21-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-22-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-22-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-23-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-23-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-24-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-24-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-25-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-25-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-26-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-26-SUMMARY.md
.planning/phases/05-a-question-every-third-draw/05-27-PLAN.md
.planning/phases/05-a-question-every-third-draw/05-CONTEXT.md
.planning/phases/05-a-question-every-third-draw/05-DISCUSSION-LOG.md
.planning/phases/05-a-question-every-third-draw/05-LINEUP.md
.planning/phases/05-a-question-every-third-draw/05-PATTERNS.md
.planning/phases/05-a-question-every-third-draw/05-RESEARCH.md
.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-1-tracer.md
.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-2-core.md
.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-3-fixed-quiz.md
.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-4-tulip.md
.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-5-comfort.md
.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-6-heavy.md
.planning/phases/05-a-question-every-third-draw/05-SIGNOFF-7-traditions.md
.planning/phases/05-a-question-every-third-draw/05-UI-SPEC.md
.planning/phases/05-a-question-every-third-draw/05-VALIDATION.md
.planning/phases/05-a-question-every-third-draw/COVERAGE.md
.planning/research/FEATURES.md
.planning/research/PITFALLS.md
.planning/ui-reviews/.gitignore
scripts/signoff.mjs
scripts/simulate.mjs
sources/extracts/bsb.json
sources/extracts/dort.json
sources/extracts/hc.json
sources/extracts/trent.json
sources/extracts/wcf.json
src/App.characterization.test.jsx
src/App.flow.test.jsx
src/App.jsx
src/QuestionCard.jsx
src/QuestionCard.test.jsx
src/QuestionMarker.jsx
src/QuestionMarker.test.jsx
src/content/copy.js
src/content/copy.test.js
src/content/pool.test.js
src/content/questions.js
src/content/questions.test.js
src/content/signoff.test.js
src/content/verify.test.js
src/game/board.js
src/game/density.test.js
src/game/engine.js
src/game/engine.test.js
src/game/rng.js
src/game/rng.test.js
src/pwa/startHandoff.js
src/pwa/startHandoff.test.js
src/pwa/startWithUpdate.js
src/pwa/startWithUpdate.test.js
src/test-utils/contentRules.js
src/test-utils/poolGate.js
src/test-utils/trace.js
src/test-utils/verify.js
```

## Task 3: pre-push gate, push, live check

**Pre-push gate** (`npm ci && npm test && npm run build && git diff --quiet HEAD`): 23 test files passed, 1013 tests passed, 1 skipped; build ok (PWA generateSW, 8 precache entries); the output ended `pre-push gate ok`. The first attempt failed at `npm ci` (see Deviations); nothing had been pushed.

**Script:** `live-update5.mjs` in `$SCRATCHPAD/ppp-pwacheck/` (scratchpad only, never committed), written fresh from Task 3 step 3 of this plan, plan 04-15 Task 3 step 3 and plan 03-08 Task 2 step 3. It guards each leg so one failure cannot skip the later legs, and has two no-push dry modes. Before the push I ran both: `dry-b` against the local production preview (80 checks, ok true: page 3, page 4 to the end on 226K78, page 5 quiz card) and `dry-a` against the live Phase 4 build (a game played to SOLI DEO GLORIA in 139 clicks, Play Again back to setup, ok true). This closes the Phase 4 defect (the draw button text begins with a cross glyph) before any push. The live run was `node live-update5.mjs 6619b0d`. Output:

```
A-READY
PUSH exit=0
PUSH stdout:
PUSH stderr: To https://github.com/AvocadoPanic/pilgrims-predestined-path
   e66c7f1..6619b0d  main -> main

B-LIVE after 46s
```

JSON line (`"ok":true`, `"pushed":true`, 103 checks, `failed: []`, `errors: []`):

```
{"ok":true,"mode":"live","a7":"e66c7f1","b7":"6619b0d","pushed":true,"bLiveAfterSec":46,"page1":{"footerA":"v e66c7f1 · 2026-10-19","entryA":"/pilgrims-predestined-path/assets/index-DFLLpiTF.js","entryBFromFetch":"/pilgrims-predestined-path/assets/index-B_iPe9IY.js","hintShown":true,"entryB":"/pilgrims-predestined-path/assets/index-B_iPe9IY.js","entryIsB":true,"chips":["Christian","Faithful","Hopeful"]},"page2":{"entryA":"/pilgrims-predestined-path/assets/index-DFLLpiTF.js","hintMidGame":false,"navsAtOfferTime":0,"navsBeforeOwnStart":0,"stillPlaying":true,"entryStillA":true,"navsBeforeFinish":0,"clicksToEnd":106,"reachedEnd":true,"hintAfterPlayAgain":true,"entryIsB":true,"chips":["Christian","Faithful"]},"page3":{"footer":"v 6619b0d · 2026-10-22","footerIsB":true,"iii245":true,"beveridge":true,"tulipLabel":true,"banned":[],"markers":22},"page4":{"hintShown":true,"navsBeforeStart":1,"hintStillShownBeforeStart":false,"hintAtStart":false,"entryIsB":true,"navsAfterStart":1,"chips":["Christian","Faithful"],"draws":25,"cards":["17","pool.fatalism","pool.pray-for-others","108","pool.share-the-gospel","pool.know-chosen","118","127","90","pool.calvinists-argue"],"poolCards":5,"fixedCards":5,"againCards":0,"first3":["Yellow","Green","Red"],"want3":["Yellow","Green","Red"],"endShowsCode":true},"page5":{"draws":5,"cards":["17"],"quizCard":{"card":17,"rightAt":2,"bonus":{"steps":2,"to":19,"hop":null,"trapped":false},"who":"Christian","chipAfter":19},"syncFail":0},"checkCount":103,"failed":[],"errors":[]}
```

What the results show:

- **Page 1 (setup tab on A, `v e66c7f1`, 3 pilgrims chosen):** after the push the hint "A new version will load when you start." appeared; Start loaded B (entry `index-DFLLpiTF.js` to `index-B_iPe9IY.js`) with Christian, Faithful and Hopeful.
- **Page 2 (tab mid-game on A):** no hint, zero navigations at offer time, 8 s after page 1's Start, and through the end of its A game (106 clicks to SOLI DEO GLORIA, question dialogs included). Play Again then showed the hint and Start loaded B with Christian and Faithful.
- **Page 3 (fresh load on B):** footer `v 6619b0d`, text has III.24.5, Beveridge and the TULIP label, no retired phrase, and exactly 22 `question space` markers (`QUESTION_IDX.length`) on the board.
- **Page 4 (`?seed=226K78`, 2 pilgrims):** hint shown on A, landed on B with Christian and Faithful only, first three cards Yellow, Green, Red equal the first three of the reducer deck, and 25 draws played in lockstep with the real reducer (chips, stuck markers and journal equal at every step) to "Deck 226K78". Ten question dialogs met: fixed spaces 17, 108, 118, 127, 90 and pool cards fatalism, pray-for-others, share-the-gospel, know-chosen, calvinists-argue. Each showed its own question (pool cards under "A Wayside Question"), opened in the `first` state (quiz off), had no Next Pilgrim button while open, and Continue passed the turn.
- **Page 4 note (same as Phase 4):** `navsBeforeStart` is 1 and the hint was no longer shown at Start. The setup tab took the new version when page 1's Start activated the new worker, and the seed survived that reload through the address bar. So the seed reached B through the reload, not through the Start handoff. The Start handoff itself crossed the update for page 1 (3 pilgrims) and page 2 (2 pilgrims), but a seed carried by the handoff was not exercised live in this run (same as Phase 4).
- **Page 5 (B, `?seed=226K78`, Quiz mode on, 2 pilgrims):** the first card (space 17) opened in `pick` with three options; the right answer, shown at position 3, was clicked; `data-quiz-result` was `correct` with "Correct answer" and "Correct."; after Continue the chip showed the mirrored bonus space #19 (steps 2, to 19). Lockstep sync failures: 0.
- B went live 46 s after the push. No page or console error on any page.

**B's deploy run:** https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/39824076525, conclusion `success`. Steps, all `success`: Set up job; Run actions/checkout; Run actions/setup-node; Run npm ci; Run npm test; Run npm run build; Run actions/configure-pages; Run actions/upload-pages-artifact; Run actions/deploy-pages; Smoke check live page; Smoke check live PWA files; Post Run actions/setup-node; Post Run actions/checkout; Complete job. The smoke-step check printed `true`.

**After the push:** `git fetch origin`, then `origin/main` equals `main` (`6619b0de8bb1f08017a10b26deb1238d53cc2397`; "origin/main is the Phase 5 release"). `gh api repos/AvocadoPanic/pilgrims-predestined-path/contents/.claude/plans` returned HTTP 404, so the untracked `.claude/plans/` was not published. One push, no force, no tags, no other ref.

## Pending UAT items (human checks, end-of-phase)

1. **Quiz card on a phone in portrait.** Safari on iPhone, and the installed Home Screen app if available: open the live game, switch Quiz mode on, play until a question card opens in the pick state; pick an option, open Go deeper, then Continue. Expected: options and Pass readable without zooming; only the card body scrolls; Pass, then Continue, stay visible above Safari's toolbar and the home indicator; Continue moves the pilgrim and passes the turn.
2. **Keyboard and screen reader on desktop.** Open a quiz card, Tab through it, press Escape, pick an option, then Continue (NVDA or Narrator if available). Expected: focus starts on option A; Tab moves A, B, C, Pass and stays in the card; Escape does nothing; after a pick the screen reader reads the result line and focus is on it; after Continue focus is on the draw button.
3. **The gold "?" on a phone.** Look at the board's question marks on red, green, blue, yellow, orange and purple spaces. Expected: the "?" is legible on every color, including yellow.
4. **Update offer on a real device.** On a phone or installed app that had the game open on the Phase 4 build: after the deploy, close the app fully, reopen it, look at the setup screen, press Start; separately keep a Phase 4 game going through the deploy and finish it. Expected: "A new version will load when you start." appears and Start loads the new build with the Quiz mode switch; the game in progress is never reloaded, and after Play Again the hint appears.

## Deviations from Plan

**1. [Rule 3 - Blocking] `npm ci` failed on a locked native file (first pre-push gate attempt)**
- **Found during:** Task 3 step 2.
- **Issue:** `npm ci` stopped with EPERM unlinking `node_modules/@rolldown/binding-win32-x64-msvc/rolldown-binding.win32-x64-msvc.node`. A Vite dev server (`vite.js --port 5173 --strictPort`, PID 9948, started 2026-10-20) left over from an earlier plan's browser check held the file. Nothing had been pushed.
- **Fix:** stopped that one orphaned dev server and re-ran the gate, which passed. A broad process match used while stopping the local preview server also ended the shell wrapper processes that carried the command; the command was simply re-run. No other process was touched.
- **Files modified:** none. **Commit:** none.

**2. [Rule 1 - Bug, in the check's wording, not in app code] Page scroll assertion in the full quiz check**
- **Found during:** Task 1 (the same finding as plan 05-09).
- **Issue:** the plan's assertion that `document.scrollingElement.scrollTop` is 0 after a wheel over the card body fails on the play page because Start leaves the page scrolled 32px before any card opens (page 832px tall in a 1280x800 window).
- **Fix:** the check is worded as in 05-09: it asserts the page did not move and the card body scrolled. The wheel changes nothing on the page; the 32px starting offset is pre-existing layout and is deferred to Phase 6. No app change.
- **Files modified:** none (scratchpad script only). **Commit:** none.

**3. [Rule 2 - Missing critical functionality, in the script] Dry modes for the live script**
- **Why:** the Phase 4 live script threw after the push and skipped legs that cannot be re-run without a second push. The plan allows no second push, so the script's two halves were proven first with `dry-b` (local preview) and `dry-a` (live Phase 4 build), and each leg is wrapped so an exception cannot skip later legs. Result above. Scratchpad only.

No other deviations. The only repository change in this plan is `src/content/pool.test.js` (commit `6619b0d`).

## Open items

- **Stray closing quote in three BSB verse blocks.** The verse block on the card shows a closing double quote after the BSB text for 2 Samuel 12:23, Luke 22:22 and Matthew 22:14; the quote belongs to speech opened outside the verse. The user chose to push without fixing it (carried from 05-23 and 05-26). Smallest fix: a display-only trim of the stray trailing quote at `src/QuestionCard.jsx:262` (`{verse.quote}`) plus a `renderToString` test; no wording edit. Recorded in `.planning/WINDOWS.md`.
- **Intermittent CCC hash drift.** `sources:check` printed `OK ccc 1037` on three runs at release time and the pinned CCC record in `sources/registry.json` is unchanged; the drift seen in earlier sessions did not reproduce. Not fixed.
- The four pending UAT items above.
- The 32px page offset after Start (pre-existing layout) is deferred to Phase 6.
- docs/PWA.md step 8 can now cite this release as a second live proof of seed carry-through; updating it is left for the user to request.
- `npm ci` still reports its known build-time audit findings; unfixed, out of scope.

## Known Stubs

None.

## Threat Flags

None. The push published commits only; the changed-file list was shown at the checkpoint and `.claude/plans` is absent on GitHub (T-05-45). One push, no force, no other ref (T-05-44). The reply was recorded verbatim (T-05-42).

## Commits

- `6619b0d` test(05-27): release gates for pool size, core set and quiz on every record (Task 1)

Task 2 and Task 3 made no commits (no repository files change). The docs commit for this SUMMARY stays local and is not pushed: origin/main is `6619b0d`, and the user's consent covered one push.

## Self-Check

## Self-Check: PASSED

- FOUND: `src/content/pool.test.js` with the `release gates` describe
- FOUND: commit `6619b0d`, an ancestor of HEAD and of origin/main
- FOUND: origin/main equals main (`6619b0de8bb1f08017a10b26deb1238d53cc2397`)
- FOUND: `$SCRATCHPAD/ppp-pwacheck/live-update5.mjs` and the live JSON line (scratchpad)
- FOUND: deploy run 39824076525 concluded success, including Smoke check live PWA files
- FOUND: GET contents/.claude/plans returned 404
- FOUND: no Edge or server process left running from the scripts
