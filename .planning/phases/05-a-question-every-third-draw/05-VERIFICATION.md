---
phase: 05-a-question-every-third-draw
verified: 2026-10-22T14:40:00Z
status: human_needed
score: 5/5 must-haves verified
covered_files:
  - .planning/phases/05-a-question-every-third-draw/05-01-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-01-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-02-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-02-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-03-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-03-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-04-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-04-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-05-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-05-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-06-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-06-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-07-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-07-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-08-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-08-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-09-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-09-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-10-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-10-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-11-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-11-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-12-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-12-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-13-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-13-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-14-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-14-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-15-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-15-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-16-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-16-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-17-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-17-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-18-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-18-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-19-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-19-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-20-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-20-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-21-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-21-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-22-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-22-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-23-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-23-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-24-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-24-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-25-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-25-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-26-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-26-SUMMARY.md
  - .planning/phases/05-a-question-every-third-draw/05-27-PLAN.md
  - .planning/phases/05-a-question-every-third-draw/05-27-SUMMARY.md
  - scripts/simulate.mjs
  - src/App.jsx
  - src/QuestionCard.jsx
  - src/QuestionMarker.jsx
  - src/content/copy.js
  - src/content/pool.test.js
  - src/content/questions.js
  - src/game/board.js
  - src/game/density.test.js
  - src/game/engine.js
  - src/game/rng.js
covered_digest: "v3:sha256:14678f8317c584762d11afccdbb575b95c0bee3881fe6977a77549a154e11755"
behavior_unverified: 0
overrides_applied: 0
human_verification:
  - test: "Quiz card on a phone in portrait (Safari on iPhone, and the installed Home Screen app if available)"
    expected: "Switch Quiz mode on, play until a card opens in the pick state; options A, B, C and Pass are readable without zooming; only the card body scrolls; Pass and Continue stay visible above the browser toolbar and home indicator; Continue moves the pilgrim and passes the turn"
    why_human: "Real device viewport, safe-area and toolbar behavior cannot be seen from jsdom or a desktop Edge run"
  - test: "Keyboard and screen reader on desktop (NVDA or Narrator)"
    expected: "Focus starts on option A; Tab moves A, B, C, Pass and stays in the card; Escape does nothing; after a pick the result line is read and has focus; after Continue focus is on the draw button"
    why_human: "Assistive-technology output and real focus order are not observable by static or render tests"
  - test: "The gold ? marker on a phone, on red, green, blue, yellow, orange and purple spaces"
    expected: "The ? is legible on every color, including yellow"
    why_human: "Contrast was computed, never measured in a real browser (05-UI-REVIEW.md Pillar 3)"
  - test: "Update offer on a real device after the Phase 5 deploy"
    expected: "A phone or installed app that had the Phase 4 build open shows 'A new version will load when you start.' on setup; Start loads the new build with the Quiz mode switch; a game in progress is never reloaded"
    why_human: "Needs a real service-worker lifecycle on a real device; the two-deploy check was scripted on desktop only"
---

# Phase 5: A Question Every Third Draw Verification Report

**Phase Goal:** As a player, I want to face a question on about one draw in three, with an optional quiz, so that each game covers the core questions.
**Verified:** 2026-10-22T14:40:00Z
**Status:** human_needed
**Re-verification:** No, initial verification

All five ROADMAP success criteria are met in the code and are backed by tests that I ran in this session. Nothing failed. The status is human_needed only because four device and assistive-technology checks (listed in 05-27-SUMMARY.md and repeated above) have never been performed by a person.

## User Flow Coverage (MVP mode)

The user story passes the format guard (`user-story.validate` returned `valid: true`).

User story: "As a player, I want to face a question on about one draw in three, with an optional quiz, so that each game covers the core questions."

| Step | Expected | Evidence | Status |
|------|----------|----------|--------|
| Open the game, see setup | A Quiz mode switch, Off by default, below the Pilgrims row | `src/App.jsx:290` (`useState(false)`), `src/App.jsx:361` (`role="switch"`, `aria-checked`), helper line `src/App.jsx:366` | VERIFIED |
| Start and draw | About one draw in three opens a question card; question spaces show a gold ? and keep their color | `src/game/engine.js:140-154`, `src/game/board.js:14,32`, `src/App.jsx:183`, `src/QuestionMarker.jsx`; measured 0.324 / 0.327 / 0.329 cards per draw for 2 / 3 / 4 pilgrims | VERIFIED |
| Land on a generic question space | A pool card (header "A Wayside Question"), core set first, no repeats | `src/game/engine.js:32-35` (order), `:141-153` (deal or rest) | VERIFIED |
| Quiz on: pick | Three lettered options plus Pass, no timer | `src/QuestionCard.jsx:140-155`, `:274-277` | VERIFIED |
| Reveal | Right option marked by check icon, "Correct answer" words and gold border; each wrong option names its misconception or "Not the Reformed answer" with a cited note; the answer is shown whatever the pick | `src/QuestionCard.jsx:157-202` | VERIFIED |
| Continue | A right answer on a first, untrapped landing moves the pilgrim up to 2 plain spaces | `src/game/engine.js:161-183`, `src/game/board.js:47-57` | VERIFIED |
| Outcome: each game covers the core questions | The first four pool landings deal fatalism first, then the other three core cards in seeded order | `src/game/engine.js:32-35`; `src/content/questions.js:2127` (POOL, 40 cards), `:4862` (`POOL_CORE = 4`); `src/content/pool.test.js:664-760` | VERIFIED |

Residual risk: "each game covers the core questions" depends on four pool landings happening in a game. At a 0.31 first-visit rate per draw this is near certain for any normal game, but a very short game (a quick win) can end before the fourth pool landing. The roadmap criterion asks for the core set to be dealt first, and it is. No test asserts a minimum number of pool landings per game.

## Goal Achievement

### Observable Truths (ROADMAP success criteria, the contract)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A seeded simulation holds the rate at 0.30 to 0.36 questions per draw; question spaces carry a visible marker but keep their color, so card movement is unchanged | VERIFIED | `src/game/density.test.js` "holds cards opened per draw between 0.30 and 0.36 ... quiz off" passed; measured 0.324, 0.327, 0.329 (300 games each, seeds g*7919+13, pool 40). Quiz-on, always-right runs: 0.326, 0.336, 0.337 (still in band). `board.js:32` sets only `s.question = true` on a `type: 'normal'` space, `color` is untouched; `findNext` (`board.js:61`) reads color only. All 22 `QUESTION_IDX` spaces are normal (hard-exclusion test passed). Marker drawn in the space's own `fill` (`QuestionMarker.jsx:8`, `App.jsx:183`). Legacy characterization suite passed. |
| 2 | Generic question spaces deal from a pool with no repeats in a game, starting with the core set (fatalism, why pray, why evangelize, how can I know I am elect, each worded differently from its fixed-space version); an exhausted pool acts as a rest stop; fewer than 1% of 4-player games run out | VERIFIED | `poolOrder` (`engine.js:32-35`) is a permutation with index 0 first and the other core indexes next; `pool.next` only increments (`engine.js:149`); with `next >= order.length` the landing emits a `rest` event, opens no card, `ts: 'next'` (`engine.js:141-144`). POOL has 40 cards; the first four are `pool.fatalism`, `pool.pray-for-others`, `pool.share-the-gospel`, `pool.know-chosen`. Questions differ from the fixed ones (for example Sea of Providence "If God has already decided everything, why pray?" against "If someone's salvation is already settled, why pray for them?"); `pool.test.js` core-set tests compare question, quip, answer and verse block against the three counterparts. Exhaustion run: 0 of 4000 four-pilgrim games reached a rest stop (limit 1%), most pool landings in one game 38. `pool.test.js` release gate asserts `POOL.length >= POOL_SIZE_GATE` (40). Production passes `POOL.length` to START (`App.jsx:313`). |
| 3 | Setup has a Quiz mode toggle, off by default; with it on the active player picks one of 3 options or Pass before the reveal, with no timer | VERIFIED | `App.jsx:290` default false; switch is a real button with `role="switch"` and `aria-checked` (`App.jsx:361`); state shown by knob, word and aria (not color alone). `START` carries `quiz: action.quiz === true` (`engine.js:61`). Pick view shows exactly three option buttons and a Pass button (`QuestionCard.jsx:146-153`, `:274`); `ANSWER` is accepted once, only while a quiz card is open (`engine.js:188-193`). No `setInterval`, countdown, score or tally anywhere in `src` non-test code (grep); the only `setTimeout` is the focus return after Continue (`QuestionCard.jsx:72`). `App.flow.test.jsx` tests the off-by-default switch and the toggle. |
| 4 | The reveal marks the right option with an icon and text (not color alone) and names the misconception behind each wrong option; a wrong answer or Pass costs nothing and the answer is still shown | VERIFIED | `QuestionCard.jsx:169-176` renders `CheckIcon` plus the words "Correct answer" plus a 2px gold border; wrong options show `opt.label` (error kind) or "Not the Reformed answer" (tradition kind) and a cited note (`:167`, `:180`, `:193`). The plain answer, Go deeper and Continue follow every result (`:198-200`). `answer()` changes only `question.pick` and `question.result`, appends no event, and moves no one (`engine.js:188-193`). All 58 records (18 fixed, 40 pool) carry three options; shape, label, note and citation gates ran in `pool.test.js` and passed. Engine tests "a wrong answer moves no one and adds no bonus event" and "Pass moves no one" (`engine.test.js:1087`, `:1094`) passed. |
| 5 | A correct answer moves the pilgrim forward 2 plain spaces, skipping traps, shortcuts and question spaces; the bonus never passes 132, never triggers another question, and is not given while trapped | VERIFIED | `bonusWalk` (`board.js:47-57`) counts only `type === 'normal' && !question` spaces, loops `i < FINAL_IDX` so the last reachable space is 132. `continueQuestion` awards it only when `q.quiz && q.result === 'correct' && !q.trapped && !q.again` (`engine.js:174`) and the walk lands on a plain space, so no card opens and no win fires. Trap landings record `trapped: true` and a preview of `steps: 0` (`engine.js:69-71`, `:135`). Simulation: 3765, 4842 and 5391 right answers (2, 3, 4 pilgrims) produced 3651, 4725 and 5266 bonus events, each equal to its preview, 0 violations; 114 to 125 correct answers on a trap moved no one. Named tests cover 130, 131 and 132 (`engine.test.js:1040-1043`, `:1173`) and the shortcut hop then walk (`:1148`, `:1159`). |

**Score:** 5/5 roadmap truths verified (0 present but behavior-unverified).

The plan frontmatter truths across the 27 plans (pool deal order, rest-stop wording, option-order seeding, handoff of the quiz flag, content gates, release gates) are subsumed by the five contract truths above and were each exercised by the 1013 passing tests; I spot-read the engine, board, card view and App wiring rather than every plan truth individually.

### Deferred Items

None. No gap was matched to a later phase.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/game/board.js` | `QUESTION_IDX`, `question` overlay flag, `bonusWalk`, `QUIZ_BONUS_STEPS` | VERIFIED | 70 lines, all four present and used by the engine and tests |
| `src/game/engine.js` | Pool deal and rest stop, `ANSWER`, `CONTINUE` bonus, seeded option order | VERIFIED | 226 lines, pure reducer, salts separate from the deck stream |
| `src/QuestionMarker.jsx` | Gold ? marker keeping the space color | VERIFIED | 27 lines, imported and rendered at `App.jsx:183` |
| `src/QuestionCard.jsx` | Pick and reveal views, Pass, check icon plus words, no timer | VERIFIED | 384 lines, mounted at `App.jsx:430` with `onAnswer` wired to `ANSWER` |
| `src/content/questions.js` | 18 fixed cards plus a 40-card pool, quiz on all | VERIFIED | `POOL.length` is 40, `POOL_CORE` is 4, 0 duplicate ids, 0 records without a three-option quiz (checked by importing the module) |
| `src/content/copy.js` | `QUIZ_UI`, `WAYSIDE`, narration for `wayside`, `rest`, `bonus` | VERIFIED | `narrate` handles the three event types (`copy.js:95-100`) |
| `src/game/density.test.js` | Density and exhaustion gates | VERIFIED | 7 tests passed |
| `src/content/pool.test.js` | Content gates, core set, release gates | VERIFIED | Passed in the full run |
| `scripts/simulate.mjs` | Simulation driver on the real reducer | VERIFIED | Present; the gates themselves live in the vitest files |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `App.jsx` Start | `engine.js` START | `dispatch({type:"START", quiz, pool:{size:POOL.length, core}})` | WIRED | `App.jsx:313` |
| `App.jsx` Quiz switch | START and the update handoff | `quiz` state, `getQuiz` in `startFlow.start`, `handoffStart` | WIRED | `App.jsx:322-323`; `App.flow.test.jsx` handoff tests passed |
| `QuestionCard` option or Pass | reducer `ANSWER` | `onAnswer` prop to `dispatch({type:"ANSWER",pick})` | WIRED | `App.jsx:328,430` |
| `QuestionCard` Continue | reducer `CONTINUE`, then `NEXT` | `continueTurn(onContinue, onNext)` guarded by `sent` ref | WIRED | `QuestionCard.jsx:68-73,351-355` |
| Engine events `wayside`, `rest`, `bonus` | journal and turn message | `narrate` | WIRED | `copy.js:95-100`, `App.jsx:283-298` |
| Board space `question` flag | `QuestionMarker` | `sp.question && <QuestionMarker .../>` | WIRED | `App.jsx:183` |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `QuestionCard` pool card text | `POOL[question.pid]` | `pid` is `state.pool.order[next]`, built from the seed | Yes, 40 authored records | FLOWING |
| `QuestionCard` option order | `question.order` | `saltedShuffle([0,1,2], seed, SALT_OPTIONS+qn)` in `cardRecord` | Yes, stored in the record, not shuffled in the view | FLOWING |
| Reveal result line | `question.result` | `answer()` in the reducer | Yes | FLOWING |
| Bonus footer note | `question.bonus` | `bonusPreview` in `cardRecord` | Yes, the same walk `CONTINUE` applies | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Whole suite | `npx vitest run` (run once) | 23 files, 1013 passed, 1 skipped (the skip is the characterization fixture recorder, `skipIf(!RECORD)`) | PASS |
| Density, exhaustion and bonus gates | `npx vitest run src/game/density.test.js --reporter=verbose` | 7 of 7 passed; rates and counts as in truths 1, 2 and 5 | PASS |
| Pool shape | `node -e` import of `questions.js` | `POOL 40`, `core 4`, 18 fixed keys, no record without a quiz, 0 duplicate ids | PASS |
| Live deploy matches the release | `git rev-parse origin/main` after fetch; `gh run view 39824076525` | origin/main is `6619b0d`; run `completed`, `success`, head SHA `6619b0d` | PASS |
| Source unchanged since release | `git diff --stat 6619b0d HEAD -- src scripts package.json vite.config.js .github public index.html` | empty (only docs commits since) | PASS |

### Probe Execution

Step 7c: SKIPPED. No `scripts/*/tests/probe-*.sh` files exist and no plan declares a probe script.

### Requirements Coverage

Every ID in the phase's PLAN frontmatter appears in REQUIREMENTS.md and in the roadmap's Phase 5 line. No orphans: REQUIREMENTS.md maps exactly these eight IDs to Phase 5 (QST-01, QST-03, QST-04, QUIZ-01 to QUIZ-05), and the union of the 27 plans' `requirements:` fields equals that set. Plan 05-27 declares all eight.

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| QST-01 | 05-01, 05-03, 05-08, 05-27 | About one draw in three lands on a question space (0.30 to 0.36); visible marker, color kept | SATISFIED | Truth 1 |
| QST-03 | 05-01, 05-02, 05-04, 05-06, 05-09 to 05-11, 05-27 | Pool with no repeats, core set first and worded differently, rest stop when empty | SATISFIED | Truth 2 |
| QST-04 | 05-02, 05-03, 05-15 to 05-26, 05-27 | Pool large enough that under 1% of 4-player games run out | SATISFIED | Truth 2; 40 cards, 0 of 4000 |
| QUIZ-01 | 05-05, 05-07, 05-27 | Quiz mode toggle, off by default | SATISFIED | Truth 3 |
| QUIZ-02 | 05-05, 05-09, 05-27 | Pick one of 3 or Pass, no timer | SATISFIED | Truth 3 |
| QUIZ-03 | 05-04 to 05-06, 05-09 to 05-26, 05-27 | Right option marked by icon and text; each wrong option names its misconception | SATISFIED | Truth 4 (see warning on tradition-kind wording below) |
| QUIZ-04 | 05-08, 05-09, 05-27 | Correct answer moves 2 plain spaces, cap 132, none while trapped | SATISFIED | Truth 5 |
| QUIZ-05 | 05-05, 05-27 | Wrong answer or Pass has no penalty; answer still shown | SATISFIED | Truth 4 |

### Prohibitions (must_haves.prohibitions)

The plans carry 31 prohibition statements. Those that bear on shipped behavior and could be checked in code hold: no timer, countdown, score, tally or wrong-answer penalty in Quiz mode (grep, and `answer()` changes nothing but the pick and result); no timer in the quiz card. The release-gate prohibition ("MUST NOT push while the pool is below the approved gate size or a quiz is missing") is test-tier and has wired enforcement (`pool.test.js` release gates, which fail when `POOL.length` drops below 40 or a record loses its quiz).

Judgment-tier items, recorded as a non-authoritative verdict (unverified-prohibition, human review recommended): the push-consent prohibition in 05-27 (evidence: 05-27-SUMMARY.md records the user's "Push" reply and a single push, `origin/main` equals `6619b0d`), and the "must not interrupt a game in progress on deploy" prohibition (evidence: scripted two-deploy check on desktop; the real-device leg is human item 4). I did not individually audit the other judgment-tier statements.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (src, scripts) | n/a | `TBD`, `FIXME`, `XXX`, `TODO`, `HACK`, `PLACEHOLDER` in phase source files | none found | None |

No stubs, empty handlers or hardcoded-empty data on rendered paths in `App.jsx`, `QuestionCard.jsx`, `QuestionMarker.jsx`, `engine.js`, `board.js` or `copy.js`.

### Review Findings Carried Forward (warnings, none blocks the goal)

The post-execution code review (`05-REVIEW.md`, 0 critical, 6 warning, 6 info) is all `open` in `05-REVIEW-DISPOSITION.md`. I read WR-01 and WR-02 against the code and agree with them; they weaken quality but do not make a success criterion false.

- **WR-01 (quality of the quiz).** The authored right answer is the strictly longest option on 47 of 58 cards (81%), so a player who picks "the long one" wins the bonus about four times in five. Position is randomized, length is not. No gate checks this. Criterion 3 and 4 are met as written; the teaching value of the mode is reduced.
- **WR-02 (copy accuracy).** The bonus note and journal read "moves ahead 2 spaces, to space N" while the walk skips non-plain spaces, so the board distance can be 3 or 4 (for example from 4 the walk ends on 7 because 5 is a question space). The requirement says "2 plain spaces", and the engine does exactly that; the sentence the player reads does not say "plain".
- **WR-03.** `npm test` and the Pages deploy depend on `.planning/` sheets; a missing Phase 5 sheet passes silently and archiving the Phase 4 folder would stop the deploy.
- **WR-04.** The salted streams have no golden vector, and pool order silently depends on pool length. Growing the pool later reshuffles the question order behind shared seed codes.
- **WR-05, WR-06.** A test exemption that is wider than needed, and a source-text assertion standing in for a mount-effect test.
- **Open display defect (05-27-SUMMARY.md).** A stray closing double quote appears after the BSB text in the verse block for 2 Samuel 12:23, Luke 22:22, Matthew 22:14 (and Isaiah 55:1 per IN-05). The user chose to ship it. It is a display flaw on Go deeper, not a wrong quotation.
- **UI audit (18/24).** The marker draws a dark r=10 disc behind the colored circle that the UI contract forbids; contrast was not measured in a real browser and a 320 by 568 backstop was not recorded in the audit (05-27-SUMMARY.md reports it was run in Edge at release).
- **Tradition-kind wrong options.** Where a wrong option is a position another living tradition holds, the reveal heading is "Not the Reformed answer", not a named misconception. This is decision D-11 (approved at sign-off) and is a deliberate narrowing of the literal wording of QUIZ-03 and success criterion 4. I treat it as satisfying the criterion because each such option still states the position and cites that tradition's own source.

### Human Verification Required

#### 1. Quiz card on a phone in portrait

**Test:** On Safari for iPhone (and the installed Home Screen app if available) open the live game, switch Quiz mode on, play until a card opens in the pick state, pick an option, open Go deeper, then Continue.
**Expected:** Options and Pass readable without zooming; only the card body scrolls; Pass and Continue stay visible above the toolbar and home indicator; Continue moves the pilgrim and passes the turn.
**Why human:** Real device viewport and safe-area behavior.

#### 2. Keyboard and screen reader on desktop

**Test:** Open a quiz card, Tab through it, press Escape, pick an option, then Continue (NVDA or Narrator).
**Expected:** Focus starts on option A; Tab moves A, B, C, Pass and stays in the card; Escape does nothing; after a pick the result line is read with focus on it; after Continue focus is on the draw button.
**Why human:** Assistive-technology output and real focus order.

#### 3. The gold ? on a phone

**Test:** Look at the board's question marks on red, green, blue, yellow, orange and purple spaces.
**Expected:** The ? is legible on every color, including yellow.
**Why human:** Contrast was computed, never measured in a browser.

#### 4. Update offer on a real device

**Test:** On a phone or installed app that had the Phase 4 build open, close it fully, reopen, look at setup, press Start; separately keep a Phase 4 game going through the deploy and finish it.
**Expected:** "A new version will load when you start." appears and Start loads the new build with the Quiz mode switch; the game in progress is never reloaded.
**Why human:** Real service-worker lifecycle on a real device.

### Gaps Summary

No gaps. Every ROADMAP success criterion and all eight requirement IDs are satisfied by code that exists, is wired, and is exercised by passing seeded tests that I ran myself (full suite 1013 passed, 1 skipped; density, exhaustion and bonus gates 7 of 7). The shipped commit `6619b0d` is the deployed commit and no source has changed since. The phase is not marked `passed` because four human checks (phone layout, keyboard and screen reader, marker legibility, real-device update offer) remain unperformed. The open review warnings (WR-01 option-length tell, WR-02 "plain spaces" wording) are worth a follow-up content or copy pass but do not falsify a success criterion.

---

_Verified: 2026-10-22T14:40:00Z_
_Verifier: Claude (gsd-verifier)_
