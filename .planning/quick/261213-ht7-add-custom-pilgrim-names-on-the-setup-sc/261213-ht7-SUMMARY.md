---
phase: quick-261213-ht7
plan: 01
subsystem: setup-screen
tags: [names, localStorage, setup, view-model]
requires: []
provides: [custom pilgrim names on setup, ppp:names preference]
affects: [src/App.jsx, src/layout/setupScreen.jsx, src/layout/viewModel.js]
tech-stack:
  added: []
  patterns: [validated localStorage store copied from graphicsStore]
key-files:
  created:
    - src/ui/namesStore.js
    - src/ui/namesStore.test.js
    - src/App.names.test.jsx
  modified:
    - src/ui/store.js
    - src/content/copy.js
    - src/layout/viewModel.js
    - src/layout/setupScreen.jsx
    - src/App.jsx
    - src/App.characterization.test.jsx
    - src/layout/viewModel.test.js
    - src/layout/setupScreen.test.jsx
    - src/content/copy.test.js
    - src/app.css
    - e2e/checks/setup.mjs
    - docs/PWA.md
decisions:
  - "MAX_NAME_LENGTH stays 12; the long-name browser checks passed at 12, so the 10 fallback did not fire"
  - "Names are view state only (like Quiz mode); not part of the start handoff, the reload re-reads ppp:names"
status: complete
commits: 3
plan_head_before: d3cae217f811663beef961a6bba388054865d6ca
plan_head_after: 8b206bd78e0760a21a4666597e2b8aa405578f82
actuals:
  tokens: 60000
  tasks: 3
  commits: 3
---

# Quick 261213-ht7: Custom pilgrim names on the setup screen Summary

Players can type a name for each chosen pilgrim on the setup screen; blank fields keep Christian, Faithful, Hopeful and Christiana, and typed names show in every message, journal line, standings row, chip label, Pass to button, handoff heading and winner line, and come back on the next visit via `ppp:names`.

## What was built

- `src/ui/namesStore.js`: `NAMES_KEY` (`ppp:names`), `MAX_NAME_LENGTH` (12), `sanitizeName`, `tidyName`, `resolveNames`, `createNamesStore`. Strict read (512 character limit before parse, array only, string entries only, control and direction characters removed, cut by code points), never throws, removes the key when all four names are blank. `src/ui/store.js` exports the app's `namesStore`.
- `viewModel(g, names)`: one optional argument; with no names the output is deep-equal to before.
- Setup fields (`src/layout/setupScreen.jsx`): one labeled 48px field per pilgrim with the default as placeholder. Phone: inside the controls block after the Pilgrims row. Wide: own glass block at the top of the reading column, so the right column does not grow.
- `src/app.css`: placeholder at TEXT_MUTED full opacity; `input:focus-visible` joins the gold ring list.
- Copy: `SETUP.names`, `SETUP.nameLabels`, `SETUP.namesHelper`.
- Docs: new "Pilgrim names" section in `docs/PWA.md`.

## Measurements (namesLong, four names at the cap, widest twelve capital Ms)

| Preset | Handoff heading box (left to right, width) | Pass to button box |
|--------|---------------------------------------------|--------------------|
| phone 390x844 | 24 to 366 (342, fits, no overflow) | 232 to 382 wide 150, top 660 bottom 810 of 844 |
| phoneSmall 320x568 | 24 to 296 (272, fits, no overflow) | 190 to 312 wide 122, top 410 bottom 560 of 568 |
| phoneWide 844x390 | 173 to 671 (498, fits, no overflow) | 708 to 836 wide 128, top 122 bottom 272 of 390 |

No page scrolled on any of the three, and the pass button text wrapped inside its box (scrollWidth equal to clientWidth).

## Verification

- `npx vitest run` (full): 67 files, 2342 passed, 1 skipped, 0 failed. The pre-existing scenery timeout did not occur this run.
- `npm run build`: succeeds.
- `node e2e/run.mjs setup --graphics classic`: E2E OK, 144 checks (104 before, 40 new).
- `node e2e/run.mjs phone large-text shell --graphics classic`: phone 424 checks OK, large-text 85 OK, shell 138 OK.
- `node e2e/run.mjs contrast --graphics classic`: FAILED with a thrown `waitForSelector` timeout (`#draw-card`, 264 and 259 checks passed on two runs, 0 failed checks). Not caused by this change: the same group at the pre-change commit d3cae21 (clean worktree) also throws, with a different timeout (`dialog[data-handoff][open]`, 160 checks). It is a timing-dependent flake in a long group on this machine; see Deferred Issues.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Copy ownership scan tripped by my own comments**
- **Found during:** Task 1
- **Issue:** `src/content/copy.test.js` forbids view files from holding the words "Pass to", "Large text" and "Quiz mode"; my new comments in `src/App.jsx` and `src/ui/namesStore.js` contained them.
- **Fix:** reworded the two comments.
- **Commit:** 7773743

**2. [Rule 1 - Bug] Invisible characters in the source regex**
- **Found during:** Task 1 commit review
- **Issue:** the UNSAFE character class in `src/ui/namesStore.js` was written with literal direction characters instead of escapes.
- **Fix:** rewrote it with `\uXXXX` escapes so the source is readable and diffable.
- **Commit:** 7773743

**3. [Test adjustment] Control characters in tidyName**
- `tidyName('a\tb\nc')` gives `abc`, not `a b c`: tabs and newlines are C0 controls and are removed as the plan specifies. The test pins that behavior (a text field cannot hold them anyway). Likewise the cap applies before whitespace collapsing, so a long run of leading spaces uses up the 12 characters; the field's `maxLength` makes this unreachable by typing.

None of the plan's design decisions changed. The MAX_NAME_LENGTH fallback to 10 did not fire.

## Deferred Issues

- The `contrast` browser group is flaky on this machine independent of this work (fails the same way at d3cae21). Not touched.

## Known Stubs

None.

## Threat Flags

None. The only new trust boundary is `ppp:names`, covered by the plan's threat model (T-ht7-01 to T-ht7-04 mitigated and pinned in `src/ui/namesStore.test.js`; no raw-HTML rendering in `src`).

## Self-Check: PASSED

- Files exist: src/ui/namesStore.js, src/ui/namesStore.test.js, src/App.names.test.jsx, this SUMMARY.
- Commits present: 7773743, 62ac19f, 8b206bd (all ancestors of HEAD).
