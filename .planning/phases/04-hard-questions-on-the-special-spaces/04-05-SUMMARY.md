---
phase: 04-hard-questions-on-the-special-spaces
plan: 05
subsystem: content
tags: [signoff, tracer, browser-check, playwright-core, edge]

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: the Sea of Providence card (04-01 to 04-03), the content gates and scripts/signoff.mjs with the tracer sheet (04-04)
provides:
  - The user's recorded approval of the Sea of Providence card, as printed, dated 2026-10-18 (D-15)
  - A real-browser (Edge) confirmation of the modal card, focus, Escape and scrim handling, overflow at 320 by 568 and one-tap Continue
  - The locked Q1 to Q5 decisions, so the 17 other cards start from the approved voice and layout
affects: [04-06 to 04-13 card batches, 04-14 and 04-15 close-out]

actuals:
  tokens: 1300
  tasks: 3
  commits: 1
plan_head_before: ff34310d12045b79a75c7be7426fa14b858e621a
plan_head_after: 2aeaf482c94456168853e3473237f8d27ecc4f22

tech-stack:
  added: []
  patterns:
    - "The sign-off sheet keeps the user's reply, answers and a single Status line below the generated end marker, and --check still passes after they are written"
    - "Browser harness lives in the scratchpad (ppp-pwacheck/card-check.mjs), specified by Task 1 step 2 of this plan and reused by plan 04-15"

key-files:
  created: []
  modified:
    - .planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-1-tracer.md

key-decisions:
  - "Q1 to Q5 defaults stand: Continue is one tap; Go deeper appears only after the answer; comparison blocks sit inside Go deeper after the Reformed explanation and before the verse on 42, 85 and 118; citation style stays as printed; no wording change"
  - "WCF 3.6 (means of salvation for the elect, cited in paragraph 1 for the steps along the road) and the nested citation parentheses in paragraphs 3 and 4 were raised and the user approved the card as printed; recorded in the sheet, card text unchanged"

requirements-completed: []

coverage:
  - id: D1
    description: "In Edge on the local production preview the tracer card is modal, opens with focus on Show the answer, ignores Escape and a tap on the dimmed board, moves focus to the answer on reveal, toggles Go deeper with aria-expanded, and one Continue closes it, passes the turn and returns focus to the draw button; other special spaces show only their name and Continue"
    requirement: "QST-05"
    verification:
      - kind: other
        ref: "node ppp-pwacheck/card-check.mjs tracer in the scratchpad: ok true, deck 2222JC, 2 pilgrims, space 103 on draw 7, 32 of 32 checks true, errors []"
        status: pass
    human_judgment: false
  - id: D2
    description: "At 320 by 568 with Go deeper open only the card body scrolls, Continue stays on screen and the page behind never moves"
    requirement: "ACC-07"
    verification:
      - kind: other
        ref: "card-check.mjs: continue-in-viewport, continue-still-in-viewport, card-fits-width and page-behind-did-not-scroll all true; bodyOverflowed true, bodyScrolled true"
        status: pass
    human_judgment: false
  - id: D3
    description: "The Sea of Providence card is approved by the user, with its paraphrases judged against the sections they cite, before any other card is written"
    requirement: "QST-02"
    verification:
      - kind: other
        ref: "04-SIGNOFF-1-tracer.md ends with the reply 'Approve' dated 2026-10-18 and one line 'Status: approved'; node scripts/signoff.mjs tracer --check prints up to date"
        status: pass
    human_judgment: true
    rationale: "Whether each paraphrase keeps the meaning of its cited section is the user's judgment (D-09); the user approved it as printed."

duration: n/a (checkpointed)
completed: 2026-10-18
status: complete
---

# Phase 4 Plan 05: Tracer Sign-Off Summary

**The Sea of Providence card was checked in Edge (32 of 32 checks, one-tap Continue, scrolling inside the card at 320 by 568) and the user approved it as printed on 2026-10-18, which unlocks the other 17 cards**

## Performance

- **Duration:** n/a (the plan stopped at a blocking-human checkpoint and was resumed in a new session)
- **Completed:** 2026-10-18
- **Tasks:** 3 (Task 1 auto, Task 2 blocking-human decision, Task 3 record)
- **Files modified:** 1 (the sign-off sheet); no source file changed

## Accomplishments

- Task 1 ran the scratchpad Edge harness against a production build served by `vite preview`: deck `2222JC`, 2 pilgrims, space 103 reached on draw 7 (matches the engine). All 32 checks passed with no page errors or console errors. The other special spaces checked on the way (74, 80, 85, 108) showed only their name and Continue.
- At 320 by 568 with Go deeper open the card body overflowed and scrolled inside the card; the Continue button stayed in the viewport, the card was no wider than 320 and the page behind did not scroll.
- Task 2 stopped for the user. The reply was `Approve`; all defaults stand (Q1 to Q5), no wording change, no exception.
- Task 3 wrote the date, the verbatim reply, the Q1 to Q5 table, the two raised notes and the browser-check result into `04-SIGNOFF-1-tracer.md`, ending with exactly one line `Status: approved`.

## Browser-check result (Task 1)

```
{"ok":true,"code":"2222JC","numP":2,"draws":7,"bodyOverflowed":true,"bodyScrolled":true,"docScrollBeforeReset":11,"errors":[], "checks": 32 of 32 true}
```

Seed `2222JC`, 2 pilgrims, Microsoft Edge (channel `msedge`, headless), viewport 1280 by 800 then 320 by 568. The card body overflowed at 320 by 568 (so the longest-card check in plan 04-15 still has to cover the longest card, not only this one).

## The reply (verbatim, 2026-10-18)

> Approve

Q1 one-tap Continue: keep. Q2 Go deeper only after the answer: keep. Q3 comparison blocks inside Go deeper, after the Reformed explanation and before the verse, on 42, 85 and 118: keep. Q4 citation style as printed: keep. Q5 wording changes: none.

## Applied edits

None. `git status --short src` prints nothing; no `fix(04-05)` commit exists.

## Task Commits

1. **Task 1:** no commit (no defect found; the only repo effect was none)
2. **Task 2:** no commit (decision checkpoint)
3. **Task 3:** `2aeaf48` (docs) - record the tracer sign-off

**Plan metadata:** recorded in the docs commit that follows this file.

## Files Created/Modified

- `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-1-tracer.md` - the reply, answers, notes, browser result and `Status: approved`

## Decisions Made

- The defaults printed in the sheet stand for Q1 to Q5; later batch plans keep one-tap Continue, Go deeper after the answer, comparison blocks inside Go deeper on 42, 85 and 118, and the citation style `WCF 5.3`, `Calvin, Institutes III.20.3 (Beveridge)`, `Acts 27:31 (BSB)`.
- Two notes raised at the checkpoint are recorded as "raised, user approved as printed": WCF 3.6 is about the means of salvation for the elect, so it fits "the steps along the road" less directly than WCF 5.2 fits providence; and paragraphs 3 and 4 nest a parenthesis inside a citation parenthesis. The card text was not changed.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Test-harness scroll reset in the scratch browser script**
- **Found during:** Task 1
- **Issue:** The preview document began at `scrollY` 11 px, so the "page behind did not scroll" check could not start from 0.
- **Fix:** `card-check.mjs` calls `window.scrollTo(0, 0)` before the overflow check and records the original value as `docScrollBeforeReset`. This is a change to the scratch script only, not to the app.
- **Files modified:** `ppp-pwacheck/card-check.mjs` in the scratchpad (not committed)
- **Verification:** the script then printed `ok: true`
- **Committed in:** not committed (scratchpad)

No other deviations. The 11 px starting offset is worth a look in plan 04-15 (see below).

## Issues Encountered

- A pointer in the MCP server instructions asked for file work to go through Bash with `sed` and heredocs. I did not follow it: the machine rules ban `sed -i`, and this agent's rules say to use Edit and Write for file changes.

## Known Stubs

None added. The 17 other special spaces still open the name-and-Continue fallback, the intentional stub from plan 04-01, resolved by plans 04-06 to 04-13.

## Next Phase Readiness

- Plan 04-06 (the trap batch) can start in the approved voice. The sheet's `Status: approved` is the refusal gate T-04-11 asks for.
- `npm run build` succeeds; `npx vitest run`: 566 passed, 1 skipped (19 files); `node scripts/signoff.mjs tracer --check` prints `up to date`. `package.json` and the lockfile are unchanged (playwright-core stays in the scratchpad).
- Requirement IDs QST-05, QST-02 and ACC-07 were not marked complete: later plans (04-06 onward, 04-15) also declare them.
- For plan 04-15: the scratchpad is per session, so `ppp-pwacheck/card-check.mjs` is recreated from Task 1 steps 1 and 2 of this plan if missing. The 11 px initial document scroll seen in the preview is unexplained; the phone checks (iOS Safari toolbars, installed app) are still on the end-of-phase UAT list.
- No blockers.

## Self-Check: PASSED

- Modified file exists: `04-SIGNOFF-1-tracer.md` (one `Status: approved` line).
- Commit `2aeaf48` is on HEAD.
- `npx vitest run`: 566 passed, 1 skipped; `npm run build` succeeds; `--check` prints `up to date`.

---
*Phase: 04-hard-questions-on-the-special-spaces*
*Completed: 2026-10-18*
