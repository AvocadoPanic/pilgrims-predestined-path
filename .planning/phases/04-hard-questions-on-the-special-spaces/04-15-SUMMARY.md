---
phase: 04-hard-questions-on-the-special-spaces
plan: 15
subsystem: release
tags: [release, live-check, pwa, two-deploy, github-pages, question-cards]
status: complete

requires:
  - phase: 04-hard-questions-on-the-special-spaces
    provides: "All 18 question cards, the verification pipeline, four approved sign-off sheets (04-01 to 04-14)"
provides:
  - "origin/main at the Phase 4 release (e66c7f1), deployed to GitHub Pages"
  - "Live two-deploy check on the real host: update offered on setup, tab mid-game never reloaded, seeded deck 226K78 carried through the update and dealt on B, question cards open on B"
affects: [phase-4 verification, phase-5]

actuals:
  tokens: 0
  tasks: 3
  commits: 0
plan_head_before: e66c7f1bbc538cde14bbebec901c5789f130eaed
plan_head_after: e66c7f1bbc538cde14bbebec901c5789f130eaed

tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified: []

key-decisions:
  - "Release pushed after the user's reply 'push' at the Task 2 blocking-human checkpoint (2026-10-18); exactly one `git push origin main`, run from the scratch live script after A-READY"

requirements-completed: [QST-02, QST-05, QST-07, QST-09, ACC-01]

coverage:
  - id: D1
    description: "Card behavior that needs a real browser holds on the production build: longest card at 320 by 568, repeat landing, shortcut hop, trap timing"
    requirement: "QST-02, QST-05, QST-07, QST-09"
    verification:
      - kind: other
        ref: "card-check.mjs full mode, Edge on the production preview: ok true, 121 checks, errors []"
        status: pass
  - id: D2
    description: "Pre-push gate on the shipped commit: npm ci, npm test (622 passed, 1 skipped), npm run build, clean tree"
    requirement: "ACC-01"
    verification:
      - kind: other
        ref: "pre-push gate ok, run twice (Task 1 session and Task 3 session)"
        status: pass
  - id: D3
    description: "Phase 4 build is live; the update path works on the real host with build A (4968da9) held in Edge; the seeded deck carries through the update and question cards open on B"
    verification:
      - kind: other
        ref: "live-update4.mjs JSON line: pages 1 and 4 and page 2 (up to the point it stopped) pass; one scripted leg did not run, see Deviations"
        status: partial
  - id: D4
    description: "B's deploy run passed, including Smoke check live PWA files; origin/main equals main; .claude/plans not published"
    verification:
      - kind: other
        ref: "gh run 39183967689 conclusion success; origin/main == e66c7f1; contents/.claude/plans HTTP 404"
        status: pass
  - id: D5
    description: "Real-device and assistive-technology behavior"
    verification: []
    human_judgment: true
    rationale: "Four human checks queued as pending UAT items below"
---

# Phase 4 Plan 15: Release and Live Two-Deploy Check Summary

The Phase 4 build (all 18 special spaces asking their questions) is live on GitHub Pages. A scripted Edge session held the live Phase 3 build (A, `4968da9`) on three tabs, `main` was pushed once (`4968da9..e66c7f1`), and the live site then proved the update offer, the untouched mid-game tab, the seeded carry-through and question cards on B (`e66c7f1`). One scripted leg (page 2 finishing its game on A, then Play Again and Start) did not run because of a defect in the scratch script, not in the site; see Deviations. No repository files changed.

## Task 1: full-card check in Edge (production preview)

`card-check.mjs full`, Edge on `vite preview` of the production build: `"ok":true`, 121 checks, no page or console errors. Seeds used (2 pilgrims each, real reducer in lockstep):

| Game | Seed | Result |
|------|------|--------|
| Longest card (118, 4932 chars) at 320 by 568, Go deeper open | 2223W9 | body scrollHeight 4829 vs clientHeight 451; no horizontal overflow (284 vs 284); document scrollTop stayed 0 through wheel scrolling; Continue top 486, bottom 534 in a 568 viewport before and after scrolling |
| Repeat landing (space 17) | 2225MC | quip and "Show answer again", never the question; revealing gave the answer and no question |
| Shortcut at 48 | 2222NC | chip on #48 while the card was open, #60 after Continue; shortcut note shown |
| Shortcut at 85 | 2222FT | chip on #85 while open, #97 after Continue; shortcut note shown |
| Trapped pilgrim (98, then stuck on green) | 2223Z4 | the stuck pilgrim's next draw opened no card |

Every card met showed its own space's question (first landing) or quip (repeat), had no "Next Pilgrim" or draw button while open, took focus to `#draw-card` after Continue, and showed the shortcut note only on shortcut cards. `git diff --quiet -- package.json package-lock.json` succeeded.

## Task 2: push go-ahead (blocking-human)

User reply, verbatim: **push** (recorded 2026-10-18). It authorized exactly one `git push origin main` from the live script after A-READY, and nothing else.

Shown at the checkpoint: all four sign-off sheets `Status: approved`; `all 18 present`; `git status --short` listed only untracked `.claude/plans/`, `.planning/intel/`, `.planning/milestone.lock`, `.planning/state.json`, `WORKLOG.md` (none pushed).

Unpushed commits (`git log --oneline 4968da9..e66c7f1`, 52 commits, 80 files changed, +17826/-81):

```
e66c7f1 docs(04-14): complete places batch sign-off plan
af25c98 docs(04-14): record the places batch sign-off
81eb71b docs(04-13): complete anchors, Dark Wood, Celestial City and places sheet plan
5cc23a2 feat(04-13): Dark Wood and Celestial City cards; all 18 special spaces required; shortcut and landmark sheet
22e0cd6 feat(04-13): every doctrinal anchor resolves to a verified section; Remonstrant notes cite the Remonstrance
be91e80 docs(04-12): complete Mount Sinai, Forest of Scripture and Cloister cards plan
396125a feat(04-12): Forest of Scripture and Cloister cards
6467206 feat(04-12): Mount Sinai card with Augustine's Confessions in the NPNF wording
a9bb2d7 docs(04-11): complete Castle of Rome, Path of Election and Narrow Way plan
16644e2 feat(04-11): Path of Election and Narrow Way cards with the Arminian position in the Remonstrance's words
feaea13 feat(04-11): Castle of Rome card with the Catholic position in Trent's words
4dd8d19 docs(04-10): complete character batch sign-off plan
d324f4b docs(04-10): record the character batch sign-off
f3cf8ef docs(04-09): complete second character batch plan
799e2d9 feat(04-09): Lady Geneva and Queen Wisdom cards; character batch sheet
0ff41ac feat(04-09): Augustine card quoted from the NPNF text
27c234d docs(04-08): complete first character batch plan
850cd91 feat(04-08): Brother Adam and John Knox cards; the Luther space drops a disputed saying
6829264 feat(04-08): Martin Luther card with the Lutheran comparison in Lutheran sources
1327e0e docs(04-07): complete trap batch sign-off plan
a7f82c6 docs(04-07): record the trap batch sign-off
6acd5c2 docs(04-06): complete trap cards plan
9964541 feat(04-06): Dark Night of the Soul and Valley of the Shadow cards; trap batch sheet
8f9b08a feat(04-06): Slough of Despond card with Heidelberg and Dort sources
14da8e3 docs(04-05): complete tracer sign-off plan
2aeaf48 docs(04-05): record the tracer sign-off
ff34310 docs(04-04): update state and roadmap after reading-level gate and tracer sheet plan
911077d docs(04-04): complete reading-level gate, content rules and tracer sheet plan
39c5174 docs(04-04): sign-off generator and the tracer sheet
10df372 feat(04-04): tone, voice, fairness and comparison rules for every card
5ae33b0 test(04-04): failing tests for tone, voice, fairness and comparison rules
c2d749d feat(04-04): reading-level gate for quips and plain answers
32a338f test(04-04): failing tests for the reading-level gate
e348ffb docs(04-03): update state and roadmap after card shape and view tests plan
2e0df6a docs(04-03): complete card shape and view tests plan
983e86c refactor(04-03): the epigraph uses the same verification record as every quote; rights notes and refresh guide
a3cd262 test(04-03): pin the four card states, the fallback and one-tap Continue
8ff6f12 test(04-03): a malformed card record fails npm test
4044503 docs(04-02): complete citation verification pipeline plan
efe36b0 feat(04-02): length and misattribution checks for quotations
7f6c849 test(04-02): negative controls for every citation check and a source-free bundle
c380699 feat(04-02): verify the tracer card and the epigraph against pinned public-domain sources
321f8a8 docs(04-01): complete question card tracer plan
ea7fe79 test(04-01): pin repeat landings, trap and shortcut timing and the reducer guards
e2218b9 feat(04-01): question card tracer - Sea of Providence opens a card and Continue passes the turn
db1d838 docs(04): create phase plan
354abeb docs(state): record phase 4 UI-SPEC session
d7bf0fc docs(04): UI design contract approved with user decisions
e564e5e docs(04): UI design contract
4905574 docs(phase-4): add research and validation strategy
d73a5b4 docs(state): record phase 4 context session
a8169c8 docs(04): capture phase context
```

Changed files (`git diff --name-only 4968da9 e66c7f1`, 80 files):

- Planning: `.planning/REQUIREMENTS.md`, `ROADMAP.md`, `STATE.md`, `WINDOWS.md`; under `.planning/phases/04-hard-questions-on-the-special-spaces/`: `04-01` to `04-14` PLAN and SUMMARY files, `04-15-PLAN.md`, `04-CONTEXT.md`, `04-DISCUSSION-LOG.md`, `04-PATTERNS.md`, `04-RESEARCH.md`, `04-SIGNOFF-1-tracer.md` to `04-SIGNOFF-4-places.md`, `04-UI-SPEC.md`, `04-VALIDATION.md`.
- Docs and tooling: `docs/SOURCES.md`, `package.json`, `scripts/fetch-sources.mjs`, `scripts/signoff.mjs`.
- Sources: `sources/README.md`, `sources/registry.json`, `sources/extracts/` (`aug-conf`, `aug-pred`, `bsb`, `ccc`, `dort`, `fc`, `hc`, `inst`, `remon`, `sc`, `trent`, `wcf`).
- Source code and tests: `src/App.jsx`, `src/App.characterization.test.jsx`, `src/App.flow.test.jsx`, `src/QuestionCard.jsx`, `src/QuestionCard.test.jsx`, `src/build-output.test.js`, `src/content/copy.js`, `copy.test.js`, `questions.js`, `questions.test.js`, `verify.test.js`, `src/game/engine.js`, `engine.replay.test.js`, `engine.test.js`, `src/test-utils/contentRules.js`, `readability.js`, `readability.test.js`, `sources.js`, `verify.js`.

## Task 3: pre-push gate, push, live check

**Pre-push gate** (`npm ci && npm test && npm run build && git diff --quiet HEAD`), re-run in this session just before the push: 19 test files passed, 622 tests passed, 1 skipped; build ok (PWA generateSW, 8 precache entries); output ended `pre-push gate ok`. `npm ci` reported 1 high audit finding (source-map-js 1.2.1, GHSA-68fv-2mgg-jv7q, via vite/postcss, build-time only); not fixed, out of scope.

**Script:** `live-update4.mjs` in `$SCRATCHPAD/ppp-pwacheck/` (scratchpad only, never committed), written fresh from Task 3 step 3 and the 03-08 Task 2 step 3 spec, run as `node live-update4.mjs e66c7f1`. Output:

```
A-READY
PUSH exit=0
PUSH stdout:
PUSH stderr: To https://github.com/AvocadoPanic/pilgrims-predestined-path
   4968da9..e66c7f1  main -> main

B-LIVE after 45s
```

JSON line (script exited 1, `"ok":false`; the only failed check is `p2-reached-end`, a script defect, see Deviations):

```
{"ok":false,"a7":"4968da9","b7":"e66c7f1","pushed":true,"bLiveAfterSec":45,"page1":{"entryA":"/pilgrims-predestined-path/assets/index-BM8ej5_T.js","footerA":"v 4968da9 · 2026-10-18","hintShown":true,"chips":["Christian","Faithful","Hopeful"],"entryB":"/pilgrims-predestined-path/assets/index-DFLLpiTF.js","entryIsB":true},"page2":{"hintMidGame":false,"navsAtOfferTime":0,"navsBeforeOwnStart":0,"stillPlaying":true,"entryStillA":true,"clicksToEnd":3000},"page3":{},"page4":{"hintShown":true,"navsBeforeStart":1,"hintStillShownBeforeStart":false,"chips":["Christian","Faithful"],"entryIsB":true,"first3":["Yellow","Green","Red"],"want3":["Yellow","Green","Red"],"draws":25,"cardsMet":["17","108","118","127","90"],"endShowsCode":true},"errors":["check failed: p2-reached-end (3000)","exception: locator.click: Timeout 30000ms exceeded.\nCall log:\n  - waiting for getByRole('button', { name: /^Play Again/ }).first()\n"],"failed":["p2-reached-end"],"checkCount":45}
```

Page 3 was part of the same script but never ran because the exception stopped it first. It was run afterwards as a separate read-only script (`live-page3.mjs`, no push) against the live site:

```
{"ok":true,"page3":{"footer":"v e66c7f1 · 2026-10-19","footerIsB":true,"iii245":true,"beveridge":true,"tulipLabel":true,"banned":[]},"errors":[]}
```

(A first run of that script reported `tulipLabel:false` because it read `innerText`, which applies the heading's CSS uppercase; it was switched to `textContent`, as the 03-08 script did.)

What the results show:

- **Page 1 (setup tab on A, `v 4968da9`):** after the push, the hint "A new version will load when you start." appeared; Start loaded B (entry `index-BM8ej5_T.js` to `index-DFLLpiTF.js`) and began a game with Christian, Faithful and Hopeful, Christiana absent.
- **Page 2 (tab mid-game on A):** no update text, zero navigations at offer time and for 8 s after page 1's Start, still on A's entry and still playing. Its later legs (finish on A, Play Again shows the hint, Start loads B with two pilgrims) did not run.
- **Page 3 (fresh load):** footer `v e66c7f1`, text contains III.24.5, Beveridge and the TULIP label, no retired phrase, no page or console errors.
- **Page 4 (`?seed=226K78` on A's setup, 2 pilgrims):** the seed carried through the update. It showed the hint, its Start landed on B with Christian and Faithful only, its first three cards (Yellow, Green, Red) equal the first three of `reducer(initialState(), START numP 2 seed decodeSeed('226K78')).deck` by `cardLabel`, and it played to the end in lockstep with the real reducer over 25 draws, ending on "Deck 226K78". Five question cards were met (spaces 17, 108, 118, 127, 90); each dialog showed its own space's question (first landing), none had a "Next Pilgrim" or draw button while open, and Continue passed the turn. This is the first live proof of seed carry-through across an update (docs/PWA.md step 8).
- **Page 4 note:** the page had one navigation before the script pressed Start (`navsBeforeStart:1`, hint no longer shown at that moment). Page 4 was on its setup screen, not in a game, so I read this as the setup tab taking the new version once page 1's Start activated the new worker (the design reloads setup tabs only). The seed survived that reload and the deck dealt correctly. Not a failure; recorded for the verifier.
- B went live 45 s after the push. `errors` held only the two script-defect entries; no pageerror or console error came from the site on any page.

**B's deploy run:** https://github.com/AvocadoPanic/pilgrims-predestined-path/actions/runs/39183967689, conclusion `success`. Steps, all `success`: Set up job; Run actions/checkout; Run actions/setup-node; Run npm ci; Run npm test; Run npm run build; Run actions/configure-pages; Run actions/upload-pages-artifact; Run actions/deploy-pages; Smoke check live page; Smoke check live PWA files; Post Run actions/setup-node; Post Run actions/checkout; Complete job. The smoke-step check printed `true`.

**After the push:** `git fetch origin`, then `origin/main` equals `main` (`e66c7f1bbc538cde14bbebec901c5789f130eaed`; "origin/main is the Phase 4 release"). `gh api repos/AvocadoPanic/pilgrims-predestined-path/contents/.claude/plans` returned HTTP 404, so the untracked `.claude/plans/` was not published.

## Pending UAT items (human checks, end-of-phase)

1. **Card on a phone in portrait.** Safari on iPhone, and the installed Home Screen app if available: open https://avocadopanic.github.io/pilgrims-predestined-path/ with a seed link from a sign-off sheet and play until a special space opens its card; tap Show the answer and Go deeper. Expected: readable without zooming; only the card body scrolls; Continue stays visible above Safari's toolbar and the home indicator; tapping the dimmed board does nothing; Continue passes the turn.
2. **Update offer after full close and reopen.** On a phone or installed app that had the game open on the Phase 3 build before the push: close the app fully, reopen it, look at the setup screen, press Submit to Providence. Expected: "A new version will load when you start." appears; Start reloads once and begins the game; a special space then opens its question card.
3. **No reload mid-game on a real device.** On a device where a Phase 3 game was in progress before the push: keep playing after the deploy, switch away and back once, finish the game, press Play Again. Expected: no reload or update text during play; after Play Again the setup screen shows the hint, and Start loads the new build. (This also covers the Play Again leg the live script did not run.)
4. **Keyboard and screen reader on desktop.** Open a card, Tab through it, press Escape, reveal the answer, press Continue. Expected: Tab moves Show the answer, then Go deeper, then Continue, and stays inside the card; Escape does nothing; the screen reader announces the space name as the dialog label and reads the answer when revealed; after Continue focus is on the draw button.

## Deviations from Plan

**1. [Rule 1 - Bug] Scratch live script could not finish page 2's game on A**
- **Found during:** Task 3, after the push and after B went live.
- **Issue:** `live-update4.mjs` looked for A's draw button by `/^(Draw Card|Next Pilgrim)/`, but that button's text begins with the cross glyph (`✠ Draw Card Submit to Providence`), so only Next Pilgrim was ever matched and the loop idled until the 3000-click cap. The script then threw waiting for Play Again, closed the browser context (which deleted the A-state profile) and never ran the page 3 leg.
- **Fix:** page 3 was re-run afterwards as a read-only script (`live-page3.mjs`, result above). The page 2 end-of-game legs cannot be re-run: build A is no longer live, and re-running the full script would spawn a second `git push origin main`, which the go-ahead did not authorize. Nothing was pushed, reverted or forced.
- **What this leaves unproven live this release:** page 2 finishing on A, "Play Again shows the hint", and Start loading B with two pilgrims. The same leg passed on the real host in Phase 3 (03-08, page 2: 58 clicks, hint on setup, Start loaded B), this plan changed no code (Phase 4 did change `src/App.jsx` and the engine, and their tests passed in the gate), and the real-device UAT item 3 above exercises it. The mid-game guarantee itself (T-04-29: no navigation, no update text, still on A) was proven live.
- **Files modified:** none (scratchpad only). **Commit:** none.

No other deviations. No repository files changed in Task 1 or Task 3.

## Deferred and open items

- The four pending UAT items above.
- docs/PWA.md step 8 still says the seeded carry-through awaits a release whose build A understands seeds. This release proved it live (page 4). Updating that paragraph is left for the user to request (flagged assumption in the plan).
- The `npm ci` audit finding (source-map-js, build-time only) is unfixed.

## Known Stubs

None.

## Threat Flags

None. The push published commits only; the changed-file list was shown at the checkpoint and `.claude/plans` is absent on GitHub (T-04-31). One push, no force, no other ref (T-04-30).

## Commits

This plan made no task commits (no repository files change). The only commit is this SUMMARY with the state update, which stays local and is not pushed: origin/main is `e66c7f1`.

## Self-Check: PASSED

- FOUND: `$SCRATCHPAD/ppp-pwacheck/live-update4.mjs`, `live4.out`, `live-page3.mjs` (scratchpad)
- FOUND: origin/main equals e66c7f1 (verified after the push)
- FOUND: deploy run 39183967689 concluded success, including Smoke check live PWA files
- FOUND: GET contents/.claude/plans returned 404
