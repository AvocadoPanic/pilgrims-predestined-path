---
phase: 07-your-translation-even-offline
plan: 11
subsystem: ui-offline
tags: [offline, pwa, online-store, links, react, vitest, playwright, question-card]
requires:
  - phase: 07
    provides: "07-03 and 07-04: the OFFLINE copy group and the e2e offline group; 07-05: the linked NET label; 07-10: readAnchor and the inline read link on the card"
provides:
  - "src/ui/onlineStore.js: createOnlineStore({ win, nav }) with subscribe, getSnapshot (nav.onLine !== false) and getServerSnapshot (true); singleton onlineStore in src/ui/store.js"
  - "src/layout/NeedsInternet.jsx: the offline label span (data-needs-internet) shown after an external link, nothing when online"
  - "copy.js OFFLINE.needsInternet '(needs internet)'; app root data-online 'true' or 'false'; QuestionCard and QuestionView prop online (default true)"
affects: [07-12 credits panel links reuse NeedsInternet, 07-15 per-translation overflow re-run]
actuals:
  tokens: 16000
  tasks: 2
  commits: 3
plan_head_before: 09101f418445470216fcbe5daa66198fa93a2062
plan_head_after: 95644f55f95a1b3ad694d36fe4a84e2bdedf5097
tech-stack:
  added: []
  patterns:
    - "One external store (useSyncExternalStore with a server snapshot) for browser connection state, built like the updates store"
    - "The offline label is a sibling after each external anchor, never inside it, so the link keeps its accessible name and its 44u row"
key-files:
  created:
    - src/ui/onlineStore.js
    - src/ui/onlineStore.test.js
    - src/layout/NeedsInternet.jsx
  modified:
    - src/ui/store.js
    - src/App.jsx
    - src/layout/shell.js
    - src/layout/shell.test.jsx
    - src/layout/playScreen.jsx
    - src/QuestionCard.jsx
    - src/QuestionCard.test.jsx
    - src/content/copy.js
    - src/content/copy.test.js
    - e2e/checks/offline.mjs
key-decisions:
  - "The label for the inline NET quote goes after the closing parenthesis of '(Romans 9:16 (NET))', not inside it, so it reads '(Romans 9:16 (NET)) (needs internet) Read in context (needs internet)'."
  - "Only the NET label is an external anchor among the three abbreviation labels, so only a NET block gets a label after its abbreviation; BSB and KJV blocks get one, after the read link."
  - "The label sits in normal inline flow after the link (the verse block's row is a plain div), so a narrow or Large text screen wraps it onto the next line instead of shrinking the 44u link."
requirements-completed: [PWA-05]
coverage:
  - id: D1
    description: "App reads navigator.onLine and the window online and offline events into one store, exposes it as ui.online and the root attribute data-online 'true' or 'false', with a server snapshot of true"
    requirement: PWA-05
    verification:
      - kind: unit
        ref: "src/ui/onlineStore.test.js (6 tests) and src/layout/shell.test.jsx#data-online is present when ui carries it and absent otherwise"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs offline (labels bsb and labels net parts: root data-online true, false after setOffline(true), true again)"
        status: pass
    human_judgment: false
  - id: D2
    description: "While offline every external link on a card (the Read in context row link, the linked (NET) label, the inline read link and the inline NET label) stays a live anchor and is followed by one '(needs internet)' label; back online the labels are gone"
    requirement: PWA-05
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#the offline label beside every external link (PWA-05, D-15) (13 cases)"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs offline (labels bsb: one label; labels net: two labels; hrefs kept; italic weight 400; gone online)"
        status: pass
    human_judgment: false
  - id: D3
    description: "Verse text, reference and abbreviation are never hidden offline or online"
    requirement: PWA-05
    verification:
      - kind: unit
        ref: "src/QuestionCard.test.jsx#offline, the verse text, its reference and its abbreviation are still shown"
        status: pass
      - kind: e2e
        ref: "node e2e/run.mjs offline (offline the verse text and its label line are still shown)"
        status: pass
    human_judgment: false
  - id: D4
    description: "The wording lives in copy.js only and passes the copy scans; no view file holds a copy of it"
    requirement: PWA-05
    verification:
      - kind: unit
        ref: "src/content/copy.test.js (the offline link label wording; OWNED includes 'needs internet')"
        status: pass
    human_judgment: false
  - id: D5
    description: "A tapped external link while offline opens the browser's own offline page with the game tab unchanged; at 320 by 568 with Large text the label wraps with its link and never truncates or covers it"
    requirement: PWA-05
    verification: []
    human_judgment: true
    rationale: "Plan marks both as backstop truths. The link is a plain anchor with no app handler and the label is ordinary inline text with overflow-wrap, but no e2e opens the browser's offline page, and the 320 by 568 Large text offline layout is left to the plan 07-15 overflow re-run."
duration: 12 min
completed: 2026-12-20
status: complete
---

# Phase 7 Plan 11: Offline label beside every external link Summary

**While the browser reports offline, every external link on a question card (Read in context, the linked NET label, the inline read link) stays tappable and is followed by an italic muted "(needs internet)", driven by a navigator.onLine store that also sets data-online on the app root.**

## Performance

- **Duration:** about 12 min
- **Tasks:** 2 of 2
- **Commits:** 3 (Task 1 tracer; Task 2 RED and GREEN)
- **Files:** 3 created, 10 modified

## Accomplishments

- `src/ui/onlineStore.js`: `createOnlineStore({ win, nav })`. The snapshot is `nav.onLine !== false`, the window `online` and `offline` events notify subscribers, the listeners attach on the first subscriber and detach on the last, the server snapshot is true, and with no window or navigator it always reads online. The singleton `onlineStore` lives in `src/ui/store.js`.
- `src/App.jsx` reads it with `useSyncExternalStore` into `ui.online`; `rootProps` adds `data-online` only when `ui.online` is defined; `playScreen.jsx` passes `online={ui.online!==false}` to the card.
- `src/layout/NeedsInternet.jsx`: renders nothing online; offline a `span[data-needs-internet]` holding a leading space and `OFFLINE.needsInternet`, Label size, italic at weight 400, `TEXT_MUTED`, `overflow-wrap: break-word`.
- `src/QuestionCard.jsx`: `QuestionView` and `QuestionCard` take `online` (default true). The label follows the read link row, the NET label anchor, the inline read link and, for the inline NET quote, its closing parenthesis. `segments` and `paragraphs` carry `online` through.
- `e2e/checks/offline.mjs`: a "labels" part, run for the BSB (one label) and the NET (two), that opens a Go deeper verse card, toggles `context.setOffline`, and checks the root attribute, the anchors' hrefs, the label text and style, that the verse text stays, and that the labels go when the network returns.

## Task Commits

1. **Task 1 (tracer): store, App, root hook, card read link label, browser toggle** - `a6642a4` (feat)
2. **Task 2 RED: failing tests for the NET label and inline links** - `e6e29a4` (test)
3. **Task 2 GREEN: the NET label and inline links carry the label** - `95644f5` (feat)

**Plan metadata:** the docs commit that follows this file.

## Verification

- Tracer gate: `npx vitest run src/ui/onlineStore.test.js src/layout src/QuestionCard.test.jsx src/content/copy.test.js src/App.flow.test.jsx src/App.characterization.test.jsx` passed (18 files, 855 tests) and `node e2e/run.mjs offline` passed (58 checks, E2E OK) before the Task 1 commit.
- After Task 2: `node e2e/run.mjs offline` 69 checks, E2E OK. `npm test`: 80 of 80 files passed, 2800 tests passed, 1 skipped.
- Acceptance: `grep -c "data-online" src/layout/shell.js` prints 2; `grep -c "needsInternet" src/content/copy.js` prints 2; the QuestionCard offline tests hold the three behavior cases (two labels on a NET block and one on BSB and KJV, inline labels, none online) and `OWNED` in `copy.test.js` includes "needs internet".

## TDD Gate Compliance

- RED (`e6e29a4`): of the 13 new cases, 4 failed by the real vitest run on the planned assertions: the NET block count of 2 (it had 1), the inline NET quote with two labels, and the inline BSB and KJV quotes with one label. The others (online shows none, text still shown, style, no external link) passed on the Task 1 code because they assert behavior Task 1 already delivered or the absence of a label. No classifier record was written: the plan is `type: execute` and `workflow.tdd_mode` is not set, as in 07-04, 07-05 and 07-10.
- GREEN (`95644f5`): all 13 pass. REFACTOR: none.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Copy tests and shell test moved into the tracer commit**
- **Found during:** Task 1
- **Issue:** the new `OFFLINE.needsInternet` string and the `data-online` attribute are covered by `copy.test.js` and `shell.test.jsx`; running the Task 1 verify on a tree without them would have left the new copy unchecked, and the plan lists copy.test.js under Task 2 only.
- **Fix:** the wording tests and the OWNED entry went in with Task 1 (they pass with the string present), and Task 2 kept its own render tests. Nothing in Task 2's acceptance changed.
- **Files modified:** src/content/copy.test.js, src/layout/shell.test.jsx
- **Commit:** `a6642a4`

**Total deviations:** 1 auto-fixed (1 blocking). **Impact:** none on behavior.

## Known Stubs

None.

## Issues Encountered

None. The known `playScreen.test.jsx` status-region timeout did not fire in the full run.

## Self-Check: PASSED
