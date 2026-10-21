---
phase: 05-a-question-every-third-draw
plan: 06
subsystem: question-pool
tags: [content, pool, quiz, sources, verification, vitest]

requires:
  - phase: 05-a-question-every-third-draw
    provides: the approved line-up (05-LINEUP.md, row 1 pool.fatalism), the pool and quiz gates widened to read pool records (05-04), the quiz views and ANSWER (05-05), the empty POOL and POOL_CORE (05-01)
provides:
  - POOL[0], the fatalism card pool.fatalism, with its three-option quiz (right answer, Fatalism, Author of sin)
  - CITES wcf-3.1-will, dort-III/IV.16-blocks, bsb-philippians-2-12 and bsb-philippians-2-13
  - sources/extracts/bsb.json pinning Philippians 2:12 and 2:13 (refreshed by the script, not by hand)
  - the P01 end-to-end assertions in src/content/pool.test.js (dealt first in seeded games, pick and reveal render from the real record)
affects: [05-07, 05-08, 05-09, 05-10, 05-27]

plan_head_before: 97b36a4b3ef21224ec3cf184bbdf43f70f7bbe2c
plan_head_after: 8714fde9b2270cb0c84fc5d0f1d24a6dccdd0fd3

actuals:
  tokens: 3200
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Verify and pool fixtures that build a context from a test clone now read the real POOL beside the clone, so a cite used only by a shipped pool card is never reported as an orphan"
    - "A pool card never re-uses a fixed card's scripture block: Acts 27 stays with the providence card, and the fatalism card shows Philippians 2:12 and 2:13 instead"

key-files:
  created: []
  modified:
    - src/content/questions.js
    - src/content/pool.test.js
    - src/content/verify.test.js
    - sources/extracts/bsb.json

key-decisions:
  - "P01 leaves Acts 27 to the providence card: the approved line-up names that overlap ('Acts 27 stays with 103'), so the Scripture on P01 is Philippians 2:12 (reference) and 2:13 (the verse block)"
  - "The two quotations are WCF 3.1 ('nor is violence offered to the will of the creatures') and Dort III/IV.16 ('does not treat men as senseless stocks and blocks'); WCF 3.6, 5.2 and 9.1 are references only"
  - "The Dort quotation is introduced as what grace of regeneration does, which is what III/IV.16 says; it is not offered as a statement about the decree"

patterns-established:
  - "Seeded first-landing test: drive a real game with DRAW, CONTINUE and NEXT until the first pool card opens, for 50 seeds and 2 to 4 pilgrims, at the shipped pool size and at 40"

requirements-completed: [QST-03, QUIZ-03]

duration: 13 min
completed: 2026-10-20

coverage:
  - id: D1
    description: "P01 fatalism card as POOL[0]: question exactly as approved in line-up row 1, quip, three-sentence plain answer, Go deeper with two verbatim quotations (WCF 3.1, Dort III/IV.16), references to WCF 3.6, 5.2, 9.1 and Philippians 2:12, and the whole of Philippians 2:13 (BSB) as the verse block"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool"
        status: pass
      - kind: command
        ref: "npm run sources:check"
        status: pass
      - kind: unit
        ref: "src/content/verify.test.js (V1 to V10 over ctx with pool: POOL)"
        status: pass
    human_judgment: true
    rationale: "The wording, the quip and the two quiz error labels are a draft until the tracer sign-off (plan 05-09); the gates prove the quotations, citations and reading level, not whether the card is funny or fair"
  - id: D2
    description: "P01 quiz: right answer first, then two labeled errors (Fatalism, Author of sin) with one-line notes whose citations are Reformed sources and pass the verifier"
    requirement: QUIZ-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#every content rule passes on the shipped cards and the shipped pool (quizOffenders, readabilityOffenders, toneOffenders, fairnessOffenders)"
        status: pass
      - kind: unit
        ref: "src/content/pool.test.js#the fatalism tracer card (P01) reveals the right option with the quip, both labels, both notes with their citations, and one Your pick"
        status: pass
    human_judgment: false
  - id: D3
    description: "The first pool landing of any game deals P01, and the pick and reveal views render from the shipped record"
    requirement: QST-03
    verification:
      - kind: unit
        ref: "src/content/pool.test.js#the fatalism tracer card (P01) is POOL[0], and the first pool landing of 50 seeded games with 2 to 4 pilgrims deals it"
        status: pass
      - kind: unit
        ref: "src/content/pool.test.js#the fatalism tracer card (P01) renders the prompt and its three options in the stored order, with no quip, while the pilgrim picks"
        status: pass
      - kind: unit
        ref: "src/content/pool.test.js#the fatalism tracer card (P01) differs from every fixed card in question, quip and plain answer, and its verse block is not the providence card verse"
        status: pass
    human_judgment: false
---

# Phase 5 Plan 06: The fatalism tracer card (P01) Summary

**POOL[0] 'Isn't Calvinism just fatalism?' with a three-option quiz, two verbatim quotations (WCF 3.1, Dort III/IV.16) and Philippians 2:13 (BSB) pinned by the refresh script, proven to be the first pool card dealt in 50 seeded games.**

## Performance

- **Duration:** 13 min (2026-10-20T23:48:46Z to 2026-10-21T00:01Z)
- **Tasks:** 2
- **Files modified:** 4 (questions.js, pool.test.js, verify.test.js, sources/extracts/bsb.json)
- **Commits:** 2 task commits (d6bd8ad, 8714fde)

## Accomplishments

- P01 is `POOL[0]` with id `pool.fatalism`, voice `plain`, tone `wry`, `compare: null`, `exceptions: {}`, and a quiz.
- `npm run sources:refresh` pinned Philippians 2:12 and 2:13 from bereanbible.com (the only extract that changed; WCF and Dort already held every section P01 uses). The verse quotation was typed from the pinned text, not from memory.
- Every gate passes on the real record: shape, quiz, readability, tone, fairness, voice, comparison, quote count, retired phrases and V1 to V10.
- Seeded games: the first pool landing deals pid 0 in every one of 50 seeds (2 to 4 pilgrims), at the shipped pool size (1) and at a 40-card pool; at least 45 of the 50 games reach a pool landing at each size.

## P01 as committed

- **Question:** Isn't Calvinism just fatalism?
- **Quip:** A fatalist says why bother. The Confession says God planned the bother, too.
- **Plain answer:** No. Fatalism says what will be will be, whatever anyone does. The Reformed confessions say God's plan includes our real choices and the means he uses, and he never forces the will, so our choices matter because God uses them.
- **Go deeper:**
  1. The Westminster Confession says that God ordained whatever comes to pass. Then it rules out the fatalist reading. God is not the author of sin, "nor is violence offered to the will of the creatures" (WCF 3.1). The Confession adds that the liberty or contingency of second causes is not taken away, but established. Second causes are the real people and things that make events happen.
  2. God plans the means as well as the end. The Confession says he appointed the elect to glory and also ordained everything that leads there (WCF 3.6). By the same providence he arranges each event to happen according to the kind of cause involved, whether necessarily, freely, or contingently (WCF 5.2).
  3. On the will itself, the Confession says God gave it a natural liberty that is not forced (WCF 9.1). The Canons of Dort say the same about the grace that makes a sinner new. The grace of regeneration, which means new birth, "does not treat men as senseless stocks and blocks" (Canons of Dort III/IV.16), and it does not take away the will. It heals and bends it, sweetly and powerfully.
  4. Scripture holds both together. Paul tells the Philippians to continue working out their salvation with fear and trembling (Philippians 2:12 (BSB)). In the very next verse, shown below, he gives the reason: God is the one at work in them, to will and to act.
- **Verse block:** "For it is God who works in you to will and to act on behalf of His good purpose." (Philippians 2:13 (BSB))
- **Talk it over:** A farmer plants seed and trusts God for the harvest. Why does planting still matter?
- **Quiz (authored order):**
  - A (right): No. God's plan includes our real choices and the means he uses.
  - B (error, label Fatalism): Yes. If God has planned everything, nothing you do changes anything. Note: Fatalism leaves out the means and the will. God ordains the road as well as the end (WCF 3.6), and the will he gave us is neither forced nor fixed by necessity (WCF 9.1).
  - C (error, label Author of sin): No. God plans everything, so he makes people sin against their will. Note: The Confession rules this out. God ordained whatever comes to pass, yet he is not the author of sin, and no violence is done to the will (WCF 3.1).

## Reading grades (Flesch-Kincaid, limit 8.0, no exceptions used)

| Field | Grade |
|-------|-------|
| quip | 4.2 |
| answer | 6.4 |
| quiz.0.text | 1.5 |
| quiz.1.text | 4.8 |
| quiz.1.note | 4.8 |
| quiz.2.text | 2.5 |
| quiz.2.note | 4.5 |

## Sources check

`npm run sources:check` exited 0 with no line starting DIFF or MISSING. The lines for this card:

```
OK bsb Philippians 2:12
OK bsb Philippians 2:13
OK dort III/IV.16
OK wcf 3.1
OK wcf 3.6
OK wcf 5.2
OK wcf 9.1
```

(the NOTE about Institutes chapter 22 OCR numbering is pre-existing and unrelated.) The bsb download is byte-identical to the registry entry (4331393 bytes), so `registry.json` did not change.

## Task Commits

1. **Task 1: the fatalism tracer card, P01, with its quiz options** - `d6bd8ad` (feat)
2. **Task 2: P01 is dealt first and renders from its record** - `8714fde` (test)

## Files Created/Modified

- `src/content/questions.js` - `POOL[0]` and four new CITES ids
- `src/content/pool.test.js` - `POOL_IDS = ['pool.fatalism']`, real-POOL context for the V1 to V10 clone checks, and the `the fatalism tracer card (P01)` describe (4 tests)
- `src/content/verify.test.js` - negative-control fixtures read the real POOL beside the clone, and the empty-input controls empty the pool too
- `sources/extracts/bsb.json` - Philippians 2:12 and 2:13, written by the refresh script

## Decisions Made

- Acts 27 stays with the providence card. The plan's card direction mentions Acts 27:22 and 27:31, but the approved line-up row says "Acts 27 stays with 103", and P01 shows Philippians 2:12 and 2:13 instead. This also avoids needing a reference-only duplicate of the Acts 27:31 cite.
- Both quotations are short and sit inside the two-quotation limit; the Dort run is attributed to the grace of regeneration, which is the subject of III/IV.16.
- Philippians 2:12 was added as a reference (not in the plan's file list) because it is the command that makes 2:13 answer the fatalism question; it is pinned by the same refresh.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Test fixtures assumed an empty POOL**
- **Found during:** Task 1 (first full run after adding POOL[0])
- **Issue:** Five tests failed once the real pool had a card. Four of them (`verify.test.js` "the clean clone passes V6, V7 and V9", "a cite used only by a clone note...", and `pool.test.js` "V7 ... finds nothing wrong with a context whose pool holds the clone") built a context with `pool: [clone]`, which replaced the real pool, so the cites used only by P01 were reported as V7 orphans. The other two ("every check fails on empty input", "V9 cannot pass by reading nothing") emptied `questions` but left the pool, so "no cards" no longer held.
- **Fix:** the clone contexts now use `[...POOL, clone]`, and the two empty-input controls also set `pool = []`. No gate was loosened and no exception was added.
- **Files modified:** src/content/verify.test.js, src/content/pool.test.js (verify.test.js is not in the plan's files_modified)
- **Verification:** `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`: 15 files, 727 passed, 1 skipped
- **Commit:** d6bd8ad

**2. [Plan note] Task 2 was written test-after, not test-first**
- Task 2 is marked `tdd="true"`, but the plan orders it after the tracer task that builds the record, and the project runs with `workflow.tdd_mode: false`. The behavior already existed when the tests were written, so there is no RED commit and no RED evidence; the tests were checked to pass against the shipped record. The `test(05-06)` commit is the only test commit.

**Total deviations:** 1 auto-fixed (1 blocking), 1 plan note. **Impact:** test-fixture change only; no content gate changed.

## Authentication Gates

None.

## Issues Encountered

None. The git working copy of `questions.js` and `verify.test.js` is CRLF while the repository stores LF (`* text=auto eol=lf`); edits kept each file's own endings and git normalizes on commit.

## Known Stubs

None. No placeholder text, empty data flows or TODOs were added.

## Threat Flags

None. No new network endpoint, auth path or trust-boundary file access: the refresh used the existing host allowlist, nothing was installed, and `sources/` is still never imported by the app (T-05-10, T-05-11, T-05-SC mitigations hold: V3 exact-substring match, V7 and quizOffenders citation rules, and `sources:check` all pass).

## Next Phase Readiness

- Ready for 05-07 onward. The tracer sheet that shows P01 to the user is printed in plan 05-09, after the quiz and bonus slices exist.
- The card wording, quip and the two error labels are a draft until that sign-off.

## Self-Check: PASSED

- FOUND: src/content/questions.js, src/content/pool.test.js, src/content/verify.test.js, sources/extracts/bsb.json
- FOUND commits: d6bd8ad, 8714fde (both ancestors of HEAD)
- `npm test`: 23 files passed, 919 passed, 1 skipped
- `npm run sources:check`: exit 0, no DIFF or MISSING
