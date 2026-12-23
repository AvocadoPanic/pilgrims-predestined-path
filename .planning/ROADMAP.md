# Roadmap: The Pilgrim's Predestined Path

## Overview

The game exists today as one 481-line React component that has never run in production. This roadmap first gets that game live on GitHub Pages, then makes it installable with updates offered only between games, so every later phase ships through a live service worker. Next it pins the race rules with tests and rewrites the jokes that teach fatalism. Then it turns the board into a series of hard questions about Calvinism: first on the 18 special spaces, together with the verification pipeline every later quotation must pass, then on enough new spaces that about one draw in three raises a question, with an optional quiz. The last two phases make the game comfortable on a phone passed around a table or a projector across a room, and let players choose their Bible translation and play with no network. Every phase ends with something a player can see on the live site.

## Phases

**Phase Numbering:**

- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Live on GitHub Pages** - The existing game builds, tests and deploys on every push to `main` (completed 2026-09-30)
- [x] **Phase 2: Installable, With Safe Updates** - Install the game on Android, desktop Chromium or iPhone; new versions are offered between games, never mid-game (completed 2026-10-04)
- [x] **Phase 3: Honest Copy on a Tested Engine** - Same race, pinned by tests and replayable from a seed, with rules and jokes that no longer teach fatalism (completed 2026-12-05)
- [x] **Phase 4: Hard Questions on the Special Spaces** - The 18 named, trap, shortcut and landmark spaces each ask and answer a verified question (completed 2026-10-19)
- [x] **Phase 5: A Question Every Third Draw** - New question spaces deal from a verified pool, with an optional quiz and a small bonus (completed 2026-12-05)
- [x] **Phase 6: Phone and Projector Play** - Readable on one phone passed around a table and on a screen across a room (completed 2026-12-07)
- [x] **Phase 06.1: The Cinematic Road** - A GPU-rendered storm-to-glory road, a matching restyle of every screen, and multiple-choice cards whose wrong answers name the error (completed 2026-12-15)
- [x] **Phase 7: Your Translation, Even Offline** - Choose BSB, ESV, KJV or NET with proper credit; play the whole game with no network (completed 2026-12-20)
- [ ] **Phase 8: Move to pilgrims.519green.net** - The game moves off GitHub Pages to its own address on our server
- [ ] **Phase 9: Same Game on Separate Devices** - Each pilgrim joins one shared game from their own device

## Phase Details

### Phase 1: Live on GitHub Pages

**Goal:** As a player, I want to open the game at its GitHub Pages address, so that I can play the existing race in any browser.
**Mode:** mvp
**Depends on:** Nothing (first phase)
**Requirements**: DEPL-01, DEPL-02, DEPL-03
**Success Criteria** (what must be TRUE):

  1. Anyone can open https://avocadopanic.github.io/pilgrims-predestined-path/ and play a 2 to 4 player game from the setup screen through victory at space 133.
  2. `npm run dev`, and `npm run build` followed by `npm run preview`, both open the game with no console errors.
  3. A push to `main` runs the tests, builds and deploys through GitHub Actions with no manual step, and a failing test stops the deploy.
  4. The live page loads every script, style, font and icon from under `/pilgrims-predestined-path/` with no 404s and makes no requests to fonts.googleapis.com.

**Plans:** 5/5 plans complete

Plans:
**Wave 1**

- [x] 01-01-PLAN.md - Walking skeleton: package legitimacy gate, then the tracer (React 19 + Vite 8 build served under the base path, smoke-tested)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 01-02-PLAN.md - Self-hosted EB Garamond, gold-cross favicon and theme color, build-output gate, scripted games in dev and preview
- [x] 01-03-PLAN.md - SHA-pinned GitHub Actions workflow gated by npm test; CLAUDE.md stack docs (D-03)

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 01-04-PLAN.md - STOP 1 go-ahead, then push main and confirm CI install, test and build pass

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 01-05-PLAN.md - STOP 2 go-ahead, then switch Pages to Actions, redeploy and verify the live game

**UI hint**: no

**Notes:**

- USER GO-AHEAD REQUIRED: switching the Pages source from the legacy branch build (`main`, `/`) to GitHub Actions is a repo-setting change. Stop and ask the user before flipping it; research advises flipping only once a building app is on `main`.
- Known breakage to fix (from PROJECT.md Context and `.planning/codebase/`): `src/main.jsx` imports a missing `./App` and calls `ReactDOM.render`; `vite.config.js` has no React plugin; `.github/workflows/deploy.yml` is invalid YAML with no build step and publishes `./docs`; no lockfile or `.gitignore`; `index.html` references an absolute `/vite.svg` icon.
- No gameplay or wording changes here. Do not register a service worker yet (Phase 2). A small smoke test is enough to give CI something to run; the characterization suite arrives in Phase 3.

### Phase 2: Installable, With Safe Updates

**Goal:** As a player, I want to install the game on my phone or computer and get new versions between games, so that it opens like an app and an update never ends a game in progress.
**Mode:** mvp
**Depends on:** Phase 1
**Requirements**: PWA-01, PWA-02, PWA-04
**Success Criteria** (what must be TRUE):

  1. On Android or desktop Chromium, the setup screen shows an Install button; installing puts the game's icon on the device, and the installed app opens the game at https://avocadopanic.github.io/pilgrims-predestined-path/ in its own window, never a 404 or a blank page.
  2. On an iPhone in Safari, the setup screen shows short "Share, then Add to Home Screen" instructions; the Home Screen icon is the game's own icon (not a page screenshot) and opens the game; neither the Install button nor the instructions appear when the game is already running as an installed app.
  3. After a new version is deployed, a returning player is offered the update on the setup or end screen instead of being left on the old version, and accepting it loads the new version.
  4. A game in progress never reloads: if a new version arrives mid-game, play continues to the end screen, where the update is offered.
  5. The live manifest, service worker and icons load from under `/pilgrims-predestined-path/`, and a build test fails if the manifest's `scope`, `start_url` or `id` leaves that path, or if the 192, 512 or separate maskable icon or the 180x180 apple-touch-icon is missing.

**Plans:** 7/7 plans complete

Plans:
**Wave 1**

- [x] 02-01-PLAN.md - Tracer: update offered on setup and applied by Start (vite-plugin-pwa prompt mode, update controller, start handoff, build id footer, SC5 manifest/worker build gate)

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 02-02-PLAN.md - Legitimacy gate for the icon generator, then installable with the game's own icons and the Install / Share row on setup

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 02-03-PLAN.md - Kill-switch rehearsal and docs/PWA.md; deploy.yml paths-ignore (D-17), queued deploys (D-18), live PWA smoke step

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 02-04-PLAN.md - STOP A go-ahead, push release A, verify live PWA files and install UI; real-device install checks

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 02-05-PLAN.md - STOP B go-ahead, push release B under a scripted live two-deploy update check

**Gap closure, wave 1**

- [x] 02-06-PLAN.md - Tracer: a storage-blocked browser opens and starts the game (CR-01); Start-with-update becomes a tested helper with a loading line, locked choices and timer cleanup (WR-01)

**Gap closure, wave 2** *(blocked on 02-06 completion)*

- [x] 02-07-PLAN.md - Tracer: build test refuses clientsClaim in sw.js and transparent manifest icons (WR-02); comments on the two ignored errors in install.js (WR-03)

**UI hint**: yes

**Notes:**

- Inserted at the user's request ("Approve, install early") so players can install the game from the start. Offline completeness (PWA-03) and the "Ready to play offline" notice (PWA-05) stay in Phase 7, where the offline check can cover every question, verse and the credits panel.
- What install needs (from research, STACK.md and PITFALLS.md): `vite-plugin-pwa` (`generateSW`) with `registerType: 'prompt'`, decided now because switching away from `autoUpdate` later is painful; manifest `scope`, `start_url` and `id` all under `/pilgrims-predestined-path/` (let the plugin derive `scope` and `start_url` from Vite's `base`; add `id`); `display: standalone`; `theme_color` and `background_color` matching the game's dark background (`#0a0608`, `pilgrims-predestined-path.jsx:390`); icons at 192 and 512 (`purpose: any`), a separate 512 maskable icon (not `"any maskable"`), and an opaque 180x180 apple-touch-icon linked from `index.html`; icon `src` values relative to the manifest.
- Service worker rules: keep the filename (`sw.js`) and scope stable forever once shipped; keep `cleanupOutdatedCaches: true`; document a kill-switch (a self-unregistering `sw.js`) in the repo. Research also recommends a visible build id (for example a short git SHA) so "which version is this?" has an answer during update checks.
- The update offer uses the setup and end screens, which exist from Phase 1. Test the service worker with `npm run build` and `npm run preview`, not `vite dev`.
- The service worker stays live through every later content phase (3 to 7). A plain reload does not activate a waiting worker, so a broken update path shows up as players stuck on an old build. Each later phase's verification therefore includes a two-deploy update check: deploy build A and load it, deploy build B with a visible change, reopen and confirm B is offered on the setup or end screen and loads when accepted (not stale); then start a game on A, deploy B mid-game, and confirm the game is not reloaded.
- Needs real-device tests: install on Android Chrome and desktop Chrome or Edge; Add to Home Screen on an iPhone (icon and launch URL); the two-deploy update check on the live site.

### Phase 3: Honest Copy on a Tested Engine

**Goal:** As a player, I want to play the same race with rules and jokes that no longer teach fatalism, so that the humor is accurate.
**Mode:** mvp
**Depends on:** Phase 2
**Requirements**: ENG-01, ENG-02, ACC-04, ACC-05, ACC-06
**Success Criteria** (what must be TRUE):

  1. The race plays exactly as before (color, double and character cards; traps; shortcuts; deck rebuild; turn order; victory at 133), confirmed by tests written against the current behavior before any refactor and passing in CI.
  2. Starting a game from the same seed replays the identical sequence of cards and moves.
  3. The rules text, TULIP summary, taglines, buttons and end screen no longer say or imply that choices are fake ("There are no decisions", "The outcome is fixed" and "Play Again (as if you had a choice)" are replaced by jokes that are still funny), and a test fails the build if any old fatalist phrase returns.
  4. The setup-screen epigraph is a quotation a player can find at its cited place in a named edition, replacing the line misattributed to Institutes III.21.5.
  5. No screen calls any player elect, reprobate or passed over; the end screen no longer says the others "were never going to arrive".

**Plans:** 9/9 plans complete

Plans:
**Wave 1**

- [x] 03-01-PLAN.md - Characterization first: no-DOM hook harness drives the untouched App through 180 seeded games; golden fixture, coverage manifest, pinned quirks, screen text

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 03-02-PLAN.md - Seeded deck: mulberry32 on explicit state, 6-character deck codes, end-screen "Deck CODE", known-answer tests, no Math.random

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 03-03-PLAN.md - Pure engine: board.js and engine.js with a reducer and structured events; App on useReducer; freeze vectors, scripted quirks, engine-only replay

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 03-04-PLAN.md - Replay a shared deck: ?seed= link, setup line, Play Again strips it, seed carried through the update-on-Start handoff; Edge rehearsal online, offline and across two builds

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 03-05-PLAN.md - One copy module: every player-facing string moved verbatim into src/content/copy.js, proven by the unchanged fixture

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 03-06-PLAN.md - Honest copy: Bunyan's pilgrims, rewritten start, turn, rules, TULIP, end screen and log title, Beveridge epigraph, off-screen anchors, three-layer phrase guard

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 03-07-PLAN.md - D-13 copy sign-off: old versus new with anchors, blocking approval, edits applied exactly

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 03-08-PLAN.md - STOP go-ahead, push the release and run the live two-deploy check with a seeded replay

**Gap closure, wave 1**

- [x] 03-09-PLAN.md - Tracer: Start waits for a slow waiting worker (rechecks while it is still waiting or activating, 15 s cap) so the update still loads (G-03-2); fake-timer matrix; hold-the-worker rehearsal in docs/PWA.md

**UI hint**: yes

**Notes:**

- Research recommends doing this rewrite early: it has no content dependencies and removes the most visible inaccuracies from the live site.
- Order inside the phase: characterization tests first, then engine extraction with a seeded RNG, then moving all user-facing wording into one copy module so the rewrite touches one file.
- All five TULIP glosses need rewriting (Limited Atonement is currently glossed as reprobation). Research's suggested epigraph is Beveridge, Institutes III.24.5 ("Christ, then, is the mirror..."); confirm it against Beveridge's text. Its formal verification record is added when the Phase 4 pipeline lands.
- Service worker is live (Phase 2): verification includes the two-deploy update check.

### Phase 4: Hard Questions on the Special Spaces

**Goal:** As a player, I want to meet a hard question on each special space, so that I get funny answers I can check.
**Mode:** mvp
**Depends on:** Phase 3
**Requirements**: ACC-01, ACC-02, ACC-03, ACC-07, ACC-08, QST-02, QST-05, QST-06, QST-07, QST-08, QST-09, QST-10
**Success Criteria** (what must be TRUE):

  1. Landing on any of the 18 named, trap, shortcut and landmark spaces opens that space's own question card (e.g. Sea of Providence: "If God has already decided everything, why pray?"), showing a one-line quip, a plain two-to-three sentence answer, and an expandable "Go deeper" with a fuller explanation, citations and a one-line discussion prompt.
  2. Special-space timing is right: a trap asks its question once on landing, not on each turn spent stuck; a shortcut shows its question and then moves the pilgrim; a second landing on an already-asked space shows only the quip and a "Show answer again" button.
  3. Cards are framed as "What Reformed Christians say"; comparison cards state Catholic, Lutheran and Arminian positions from those traditions' own sources; the six character spaces deliver their quip in character with no invented quotation attributed to a real person; ribbing of Catholics stays good-natured and at the level of culture.
  4. Every quotation and citation that ships (including the Phase 3 epigraph) has a verification record with edition, source URL and date checked; the build fails if one is missing; public-domain quotations match their source text word for word; confessions and theologians are quoted from the named public-domain editions.
  5. Quips and plain answers read at about a grade 6 to 8 level; heavy topics use warm, non-graphic wording; the Slough of Despond, Dark Night of the Soul and Valley of the Shadow cards are warm rather than satirical.

**Plans:** 15/15 plans complete

Plans:
**Wave 1**

- [x] 04-01-PLAN.md - Tracer: Sea of Providence opens a card over the dimmed board; asked map, question record and CONTINUE in the reducer; one-tap Continue; drivers settle the card so the legacy race is unchanged; engine rules pinned

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 04-02-PLAN.md - Tracer: card 103's quotes and the epigraph verified against pinned Schaff (WCF 1647), Beveridge and BSB excerpts in sources/; checks V1 to V10 with negative controls; idempotent refresh

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 04-03-PLAN.md - Tracer: a malformed card record fails npm test; card-view render tests; EPIGRAPH_SOURCE retired; rights notes and refresh guide

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 04-04-PLAN.md - Tracer: grade-8 reading-level gate with approval-only exceptions; tone, voice, fairness and comparison rules; sign-off generator and the tracer sheet

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 04-05-PLAN.md - Edge check of the tracer card, then the blocking D-15 tracer sign-off and its edits

**Wave 6** *(blocked on Wave 5 completion)*

- [x] 04-06-PLAN.md - Trap cards (Slough, Dark Night, Valley), warm, with Heidelberg and Dort sources; trap sheet

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 04-07-PLAN.md - Blocking trap batch sign-off and its edits

**Wave 8** *(blocked on Wave 7 completion)*

- [x] 04-08-PLAN.md - Martin Luther (Lutheran comparison in Lutheran sources, no Luther quotation), Brother Adam and John Knox cards; Luther board description fixed

**Wave 9** *(blocked on Wave 8 completion)*

- [x] 04-09-PLAN.md - Augustine (NPNF), Lady Geneva and Queen Wisdom cards; character sheet for all six

**Wave 10** *(blocked on Wave 9 completion)*

- [x] 04-10-PLAN.md - Blocking character batch sign-off, including how Luther is quoted (ACC-03)

**Wave 11** *(blocked on Wave 10 completion)*

- [x] 04-11-PLAN.md - Castle of Rome (Trent, CCC by reference), Path of Election (Remonstrance) and Narrow Way cards

**Wave 12** *(blocked on Wave 11 completion)*

- [x] 04-12-PLAN.md - Mount Sinai (Confessions, NPNF), Forest of Scripture and Cloister cards

**Wave 13** *(blocked on Wave 12 completion)*

- [x] 04-13-PLAN.md - Every ANCHORS citation resolves; Dark Wood and Celestial City cards; all 18 special spaces required by test; shortcut and landmark sheet

**Wave 14** *(blocked on Wave 13 completion)*

- [x] 04-14-PLAN.md - Blocking shortcut and landmark sign-off, the CCC paraphrase check and the Path of Election name

**Wave 15** *(blocked on Wave 14 completion)*

- [x] 04-15-PLAN.md - Full-card Edge check, STOP go-ahead, one push, live two-deploy check with the seeded carry-through

**UI hint**: yes

**Notes:**

- Build the content schema and verifier before authoring; the verifier, reading-level and tone rules then gate all later content, including the Phase 5 pool. The 18 fixed questions are verified first because their spaces are on the board in every game.
- Verses render in BSB (public domain) until Phase 7 adds the translation picker.
- Research gaps to close here: no public-domain Heidelberg Catechism or Luther (Cole) text has been opened yet; WCF references were checked against the American text and must be re-checked against the original 1646/1647 text (chapters 20, 23, 25 and 31 differ); keep the WCF 25.6 "Antichrist" clause out of player-facing text; the "Castle of Rome" framing needs rework so Catholic teaching is stated in the Church's own words.
- Service worker is live (Phase 2): verification includes the two-deploy update check.

### Phase 5: A Question Every Third Draw

**Goal:** As a player, I want to face a question on about one draw in three, with an optional quiz, so that each game covers the core questions.
**Mode:** mvp
**Depends on:** Phase 4
**Requirements**: QST-01, QST-03, QST-04, QUIZ-01, QUIZ-02, QUIZ-03, QUIZ-04, QUIZ-05
**Success Criteria** (what must be TRUE):

  1. A seeded simulation test holds the rate at 0.30 to 0.36 questions per draw; question spaces carry a visible marker but keep their color, so card movement is unchanged.
  2. Generic question spaces deal from a pool with no repeats within a game, starting with the core set (fatalism, why pray, why evangelize, how can I know I'm elect, each worded differently from its fixed-space version); if the pool runs out the space acts as a rest stop, and simulation shows fewer than 1% of 4-player games run out.
  3. Setup has a Quiz mode toggle, off by default; with it on, the active player picks one of 3 options or Pass before the answer is revealed, with no timer.
  4. The reveal marks the right option with an icon and text (not color alone) and names the misconception behind each wrong option; a wrong answer or Pass costs nothing and the answer is still shown.
  5. A correct answer moves the pilgrim forward 2 plain spaces, skipping traps, shortcuts and question spaces; the bonus never passes space 132, never triggers another question, and is not given while trapped.

**Plans:** 28/28 plans complete

Plans:
**Wave 1**

- [x] 05-01-PLAN.md - Tracer: gold "?" question spaces on the board, a salted seeded pool deal and the rest stop; harness exemptions; phase-wide edge, UI and prohibition ledgers
- [x] 05-02-PLAN.md - Line-up sheet (P01 to P25 plus about 15 new, batches, measured pool-size table) and its blocking D-02 sign-off

**Wave 2** *(blocked on Wave 1 completion)*

- [x] 05-03-PLAN.md - Tracer: scripts/simulate.mjs on the real reducer; density (0.30 to 0.36) and exhaustion (under 1% at the gate) gates in npm test; placement hard exclusions plus the distance-2 preference with a recorded exception list
- [x] 05-04-PLAN.md - Tracer: every content gate reads pool records and quiz options, with negative controls; Phase 5 sign-off printing; sheet drift gate (WR-03)
- [x] 05-05-PLAN.md - Tracer: pool card header; Quiz mode switch, seeded option order, ANSWER, pick and reveal views

**Wave 3** *(blocked on Wave 2 completion)*

- [x] 05-06-PLAN.md - Tracer card P01 "Isn't Calvinism just fatalism?" with its quiz options, dealt first in every game
- [x] 05-07-PLAN.md - Quiz mode carried through the update handoff and Play Again

**Wave 4** *(blocked on Wave 3 completion)*

- [x] 05-08-PLAN.md - Tracer: bonus move on Continue (hop first, plain spaces only, cap 132), preview note, journal line, quiz-on rate

**Wave 5** *(blocked on Wave 4 completion)*

- [x] 05-09-PLAN.md - Tracer sign-off: sheet, Edge check of the whole path, blocking approval of P01 and the UI defaults

**Waves 6 to 10** *(each blocked on the one before)*

- [x] 05-10-PLAN.md - The other three core-set cards, counterpart tests and the core sheet
- [x] 05-11-PLAN.md - Blocking core sign-off
- [x] 05-12-PLAN.md - Quiz options for the trap and character cards
- [x] 05-13-PLAN.md - Quiz options for the shortcut and landmark cards; all 18 required; fixed-quiz sheet
- [x] 05-14-PLAN.md - Blocking fixed-quiz sign-off

**Waves 11 to 22** *(each blocked on the one before)*

- [x] 05-15-PLAN.md - TULIP batch, first half
- [x] 05-16-PLAN.md - TULIP batch, second half and sheet
- [x] 05-17-PLAN.md - Blocking TULIP sign-off
- [x] 05-18-PLAN.md - Assurance and comfort batch, first half
- [x] 05-19-PLAN.md - Assurance and comfort batch, second half and sheet
- [x] 05-20-PLAN.md - Blocking comfort sign-off
- [x] 05-21-PLAN.md - Heavy questions batch (warm), first half
- [x] 05-22-PLAN.md - Heavy questions batch, second half and sheet
- [x] 05-23-PLAN.md - Blocking heavy sign-off
- [x] 05-24-PLAN.md - Other traditions batch, first half
- [x] 05-25-PLAN.md - Other traditions batch, second half, full line-up check and sheet
- [x] 05-26-PLAN.md - Blocking traditions sign-off

**Wave 23** *(blocked on Wave 22 completion)*

- [x] 05-27-PLAN.md - Release gates (pool size, quiz on every record), full Edge check, STOP go-ahead, one push, live two-deploy check

**Gap closure, wave 1**

- [x] 05-28-PLAN.md - Tracer: a quiz card in the pick state focuses option A even when its body overflows (G-05-2); the Phase 4 card focuses its reveal button the same way; openCard helper, render tests, Chrome and Edge focus check; not pushed

**UI hint**: yes

**Notes:**

- Pool authoring (40 or more questions, each passing the Phase 4 verifier) is the long tail of the project. Quiz options are also added to the 18 fixed questions.
- Rerun the placement simulation on the real engine to pick question spaces; keep new ones off spaces 126 to 132 (endgame overshoot). Markers are an overlay flag on a space, not a new color or type, or card reachability changes.
- Research found the fixed "why pray?" space is reached in only about 20% of 4-player games, which is why the core set is dealt first.
- Service worker is live (Phase 2): verification includes the two-deploy update check.

### Phase 6: Phone and Projector Play

**Goal:** As a group sharing one phone or a projector, I want to read the board and cards without zooming, so that everyone can follow.
**Mode:** mvp
**Depends on:** Phase 5
**Requirements**: LAY-01, LAY-02, LAY-03, LAY-04, LAY-05, LAY-06
**Success Criteria** (what must be TRUE):

  1. On a phone in portrait, a player can read the board (the view follows the active pilgrim) and the question card (a bottom sheet) without zooming.
  2. On a laptop or projector in landscape, a group can read the board and the question card from across a room.
  3. A player can switch on Large text, and all text meets WCAG AA contrast (4.5:1 for normal text) against its background, checked by a test.
  4. After each turn the screen shows "Pass to [next pilgrim]", and on browsers that support Screen Wake Lock the screen stays awake for the whole game.

**Plans:** 29/29 plans complete

Plans:
- [x] 06-01-PLAN.md - Tracer: browser checks on the installed Chrome (nested e2e package behind a blocking package approval), device presets, seed helper, a page-shell check that fails today
- [x] 06-02-PLAN.md - Tracer: design tokens, scale units and the contrast pairs under a test proven able to fail
- [x] 06-03-PLAN.md - Tracer: Phase 6 copy strings under the copy guards; comparator options for journal colors and an unordered screen

**Waves 2 to 6** *(each blocked on the one before)*

- [x] 06-04-PLAN.md - Tracer: fixed page shell with no page scroll or margin
- [x] 06-05-PLAN.md - Follow-on to 06-04: layout store, scale units and root attributes; setup as a plain screen function
- [x] 06-06-PLAN.md - Tracer: zoomed board camera centered on the active pilgrim, glide and smoothness spike, drag, wheel and keys
- [x] 06-07-PLAN.md - Tracer: wide play screen from a pure view model (side panel on the room scale, Pass to label, recap line, AA journal colors) through the recorded-race harness
- [x] 06-08-PLAN.md - Follow-on to 06-07: view model and wide screen pinned by tests; legibility measured at laptop and projector sizes

**Wave 7** *(blocked on Wave 6 completion)*

- [x] 06-09-PLAN.md - Tracer: phone play layout (chip strip, bottom bar, Journal row and sheet, end block, compact density)
- [x] 06-10-PLAN.md - Tracer: question card as a bottom sheet on phones and a wider overlay on wide screens, sized in scale units
- [x] 06-11-PLAN.md - Tracer: setup screen on the scale and palette, Start pinned on phones, two columns when wide

**Waves 8 to 13** *(each blocked on the one before)*

- [x] 06-12-PLAN.md - Tracer: full-screen Pass to handoff on phones and compact windows; the Pass to prefix on wide screens
- [x] 06-13-PLAN.md - Tracer: Large text on setup and in an in-game Settings sheet
- [x] 06-14-PLAN.md - Follow-on to 06-13: Large text carried through Play Again and the start handoff
- [x] 06-15-PLAN.md - Tracer: screen wake lock for the length of a game
- [x] 06-16-PLAN.md - Tracer: contrast enforced on rendered output (browser walker, render matrix, source scan), AA board labels
- [x] 06-17-PLAN.md - Follow-on to 06-16: extreme-size overflow backstops and the full layout run (the D-23 gate)

**Wave 14** *(game feel; blocked on Wave 13 completion)*

- [x] 06-18-PLAN.md - Tracer: board light and depth, deck and drawn card as cards
- [x] 06-19-PLAN.md - Tracer: synthesized sound engine, remembered mute and the Sound button on the play screen

**Waves 15 to 22** *(each blocked on the one before)*

- [x] 06-20-PLAN.md - Follow-on to 06-19: Sound controls on setup and in Settings; the remembered mute proven in the browser
- [x] 06-21-PLAN.md - Tracer: token layer that glides and the presenter timeline as tested data
- [x] 06-22-PLAN.md - Follow-on to 06-21: presenter wired in (steps, flight, shortcut ride, camera follow, card waits for the token)
- [x] 06-23-PLAN.md - Tracer: card flip, turn-end beat, taps finish motion
- [x] 06-24-PLAN.md - Follow-on to 06-23: small CSS motions, the waiting pulse, reduced-motion proof
- [x] 06-25-PLAN.md - Tracer: celebrations for shortcuts, right answers, bonus steps, escapes and Glorification
- [x] 06-26-PLAN.md - Tracer: every sound cue at its moment; Sound button inside every dialog
- [x] 06-27-PLAN.md - Follow-on to 06-26: the cue map and the silence rules proven in the browser; sound preference documented

**Wave 23** *(blocked on Wave 22 completion)*

- [x] 06-28-PLAN.md - Sign-off sheet with 40 emulated screenshots and the blocking D-24 look approval

**Wave 24** *(blocked on Wave 23 completion)*

- [x] 06-29-PLAN.md - Scripted two-deploy check, STOP go-ahead, one push, live update check

**UI hint**: yes

**Notes:**

- Needs a prototype and a real-device check: a phone in portrait (including iOS Safari's moving toolbars and safe areas, in Safari and in the installed Home Screen app from Phase 2) and a 1080p projector or large display.
- Placed after the question card and quiz exist so the layout is validated against every gameplay screen once.
- Service worker is live (Phase 2): verification includes the two-deploy update check.

### Phase 06.1: The Cinematic Road (INSERTED)

**Goal:** As a player, I want the road to look and feel like a cinematic game, dark with trial until the light of Glorification, and to answer each card as multiple choice, so that the game is exciting to play and the wrong answers teach something.
**Requirements**: GFX-01, GFX-02, GFX-03, GFX-04, GFX-05, GFX-06, GFX-07, QUIZ-06, QUIZ-07 (QUIZ-01 amended; IDs recorded in REQUIREMENTS.md by plan 06.1-26)
**Depends on:** Phase 6
**Plans:** 36/36 plans complete

Plans:

**Wave 1**

- [x] 06.1-01-PLAN.md - Tracer: Quiz mode on by default, explicit off through the start handoff, Quiz switch in Settings
- [x] 06.1-02-PLAN.md - Tracer: self-hosted Cinzel and Alegreya Sans behind a blocking package approval; cinematic palette under the worst-case contrast rule

**Wave 2** *(blocked on Wave 1)*

- [x] 06.1-03-PLAN.md - Tracer: answer tags with one checked Named heresy, V12 source check, five-chip reveal
- [x] 06.1-04-PLAN.md - Tracer: the game on a lazily loaded three.js road behind the Graphics choice; Classic unchanged; chunk split pinned
- [x] 06.1-26-PLAN.md - Quiz handoff rule in docs/PWA.md; QUIZ-01 amendment and the Phase 06.1 requirement IDs in REQUIREMENTS.md (split from 06.1-01)

**Wave 3** *(blocked on Wave 2)*

- [x] 06.1-05-PLAN.md - Tracer: setup on a CSS storm backdrop, glass blocks, tag legend, focus ring
- [x] 06.1-06-PLAN.md - Tracer: automatic tier on Start, step-down on slow frames, silent Classic fallback
- [x] 06.1-08-PLAN.md - Tracer: all 116 wrong options classified; every verifiable named tag shipped with a pinned source; V12 and answer tags in docs/SOURCES.md
- [x] 06.1-25-PLAN.md - Graphics store, seeded generator and road map pinned by tests; source scan for the three.js and deck RNG boundaries (split from 06.1-04)

**Wave 4** *(blocked on Wave 3)*

- [x] 06.1-07-PLAN.md - Tracer: question card, sheets and handoff in cinematic glass
- [x] 06.1-09-PLAN.md - Tracer: Graphics control in setup and Settings, loading backdrop, idle prefetch, graphics notes
- [x] 06.1-10-PLAN.md - Tracer: follow camera framed on the board rectangle; drag, wheel and keys pan along the road

**Wave 5** *(blocked on Wave 4)*

- [x] 06.1-11-PLAN.md - Tracer: DOM plates and pilgrim markers over the road, hidden question list
- [x] 06.1-12-PLAN.md - Tracer: play chrome in glass, deck and drawn card, progress bars, end block

**Waves 6 to 10** *(each blocked on the one before)*

- [x] 06.1-13-PLAN.md - Tracer: the sky lifts with the leading pilgrim; the Celestial City on the horizon
- [x] 06.1-14-PLAN.md - Tracer: figurines walk, fly and ride on the presenter's beats; celebrations in the world
- [x] 06.1-15-PLAN.md - Tracer: procedural stones, pilgrims, landmarks and seeded culled scenery
- [x] 06.1-16-PLAN.md - Tracer: directed shots for shortcut rides, flights and traps
- [x] 06.1-17-PLAN.md - Tracer: rain, mist and lightning under the three-flash limit

**Wave 11** *(blocked on Wave 10)*

- [x] 06.1-18-PLAN.md - Tracer: synthesized rain bed and thunder inside the Phase 6 mix and mute
- [x] 06.1-19-PLAN.md - Tracer: contrast walker judges text over the scene at the worst case, lightning frames sampled

**Wave 12** *(blocked on Wave 11)*

- [x] 06.1-20-PLAN.md - Tracer: Glorification finale, skippable, cut under reduced motion

**Wave 13** *(blocked on Wave 12)*

- [x] 06.1-21-PLAN.md - Tracer: tier budgets, post chain and a steady 30 fps on High

**Wave 14** *(blocked on Wave 13)*

- [x] 06.1-22-PLAN.md - Tracer: reduced motion on the 3D road; Phase 6 groups at High; long-card backstop

**Wave 15** *(blocked on Wave 14)*

- [x] 06.1-23-PLAN.md - D-18 sign-off sheet at High and Classic and the blocking look approval

**Wave 16** *(blocked on Wave 15)*

- [x] 06.1-24-PLAN.md - Two-deploy check, STOP go-ahead, one push, live update check, todo closed (pushed 024cfcb on 2026-12-11)

**Gap closure, wave 1**

- [x] 06.1-27-PLAN.md - Tracer: startup e2e group (program links, long tasks, first frame); the scene compiled into the buffer it draws to, no program built twice (CR-01)
- [x] 06.1-28-PLAN.md - Tracer: the first setup tap makes the audio context, not the Start click (WR-04)
- [x] 06.1-29-PLAN.md - Tracer: phone resize reads the 3D marker at High and Low; card rows read with the pointer off them (GFX-06)

**Gap closure, wave 2** *(blocked on gap closure wave 1)*

- [x] 06.1-33-PLAN.md - The shadow pass and the post chain warmed before the first frame (the scene compile already covers the hidden parts); no program linked inside a frame (WR-01) (split from 06.1-27)

**Gap closure, wave 3** *(blocked on gap closure wave 2)*

- [x] 06.1-30-PLAN.md - Tracer: the world built in yielded stages and awaited by Board3D; aborts and failures free a pending build (CR-02)

**Gap closure, wave 4** *(blocked on gap closure wave 3)*

- [x] 06.1-34-PLAN.md - Short stages and the environment map warmed in the background; no task over 250 ms after Start; the handoff tap guard holds at High and Low (CR-02) (split from 06.1-30)

**Gap closure, wave 5** *(blocked on gap closure wave 4)*

- [x] 06.1-31-PLAN.md - Tracer: Large text proven on the 3D board (camera distance, Label-size plates and markers, framing) at High and Low (GFX-06)

**Gap closure, wave 6** *(blocked on gap closure wave 5)*

- [x] 06.1-35-PLAN.md - The contrast group's timeouts root-caused and the group gating again, twice green with every threshold kept (GFX-06)

**Gap closure, wave 7** *(blocked on gap closure wave 6)*

- [x] 06.1-32-PLAN.md - Tracer: a tap skips the opening shot on hardware GL; the software-GL cinematic run passes twice or stops for the user's decision with its root cause (GFX-07, W-1)

**Gap closure, wave 8** *(blocked on gap closure wave 7)*

- [x] 06.1-36-PLAN.md - The gate for all three gaps (contrast included), the regression sweep and the review ledger; nothing pushed

### Phase 7: Your Translation, Even Offline

**Goal:** As a player, I want to pick my Bible translation and play with no network, so that I can play anywhere.
**Mode:** mvp
**Depends on:** Phase 6
**Requirements**: BIB-01, BIB-02, BIB-03, BIB-04, BIB-05, BIB-06, PWA-03, PWA-05
**Success Criteria** (what must be TRUE):

  1. A player chooses BSB, ESV, KJV or NET at setup or from an in-game menu; quoted verses switch to that translation with its abbreviation and a "read in context" link; the choice and the Large text setting are remembered on that device under a storage key unique to this game.
  2. A credits panel shows each translation's required notice (the full ESV notice, the NET acknowledgment linking netbible.org, a BSB courtesy credit, a KJV public-domain note); tests enforce the ESV limits (at most 500 verses, no more than half of any book, under 25% of the work) and the linked "(NET)" label; plain answers never depend on one translation's wording, and "Go deeper" notes where translations differ on Acts 13:48, Romans 9:22 and 1 Timothy 2:4.
  3. After one visit, with the network off, the whole game works in a browser tab and in the installed app: all questions, all four translations' verses, fonts, icons and the credits panel.
  4. The player sees a one-time "Ready to play offline" message, and external links are labeled as needing internet.

**Plans:** 17/17 plans complete

Plans:
- [x] 07-01-PLAN.md — Verse stores for BSB, KJV and NET from a dev-time script (labs.bible.org, or the bible.org/downloads fallback per D-01), with the coverage gates (D-21: no ESV text)
- [x] 07-02-PLAN.md — Second-source cross-check, NET/KJV policy caps and the verse terms README
- [x] 07-03-PLAN.md — One-time "Ready to play offline" note on setup (two triggers, ppp:offline-note)
- [x] 07-04-PLAN.md — The offline note in play: chrome slots, waits for rest, never moves the board
- [x] 07-05-PLAN.md — Cards show the current translation's verse with its abbreviation; NET by default with "(NET)" linked
- [x] 07-06-PLAN.md — Prose audit, fixed cards: the echo test and rewrites so no wording depends on one translation (BIB-06)
- [x] 07-07-PLAN.md — Prose audit, pool cards: the echo test's pool half and rewrites (BIB-06)
- [x] 07-08-PLAN.md — Three-button picker on setup, remembered under ppp:translation
- [x] 07-09-PLAN.md — Picker in the Settings sheet mid-game; Large text remembered under ppp:large
- [x] 07-10-PLAN.md — "Read in context" links to each translation's reader
- [x] 07-11-PLAN.md — "(needs internet)" label on external links while offline
- [x] 07-12-PLAN.md — Bible credits panel (three notices, ESV link-out) from setup and Settings
- [x] 07-13-PLAN.md — "Where translations differ" notes with linked "(NET)"; every-card NET label gate (BIB-04) and ACC-01 records for the new quotations
- [x] 07-14-PLAN.md — D-13 wording sign-off (blocking)
- [x] 07-15-PLAN.md — Whole game offline: icons in the precache, every card and verse in the precache, offline e2e, PWA docs
- [x] 07-16-PLAN.md — D-18 look sign-off screenshots and questions, including the BSB reader, ESV link-out address and NET exception list (blocking)
- [x] 07-17-PLAN.md — Release: two-deploy check, D-21 requirement record, one push after go-ahead (after the held 6.1 release is live)
**UI hint**: yes

**Notes:**

- Translations and offline completeness share one phase because they share the offline concerns: bundled verse text, a credits panel that works offline, "read in context" links that need a network label, and namespaced storage (GitHub Pages serves all of the user's repos from one origin).
- The service worker has been live since Phase 2; this phase makes sure its precache covers the finished content, so the offline check covers every question, all four verse stores and the credits panel.
- ESV ships on our reading of Crossway's "commentary" clause (user's decision; revisit if Crossway objects). NET is held to the ESV caps as policy. Still unverified: KJV UK Crown patent wording and NET numeric caps.
- Needs real-device tests: an airplane-mode translation switch and credits check, including in iOS installed mode, and the two-deploy update check (service worker live since Phase 2).

### Phase 8: Move to pilgrims.519green.net

**Goal:** As a player, I want to open the game at https://pilgrims.519green.net, so that it runs on our own server and can later host shared games.
**Mode:** mvp
**Depends on:** Phase 7
**Requirements**: HOST-01, HOST-02, HOST-03, HOST-04, HOST-05
**Plans:** 2/10 plans executed

Plans:
**Wave 1**
- [x] 08-01-PLAN.md: Build and serve at the / base; --url for live e2e runs; HOST-01 to HOST-05 in REQUIREMENTS.md; wording sign-off sheet moved to docs/ (D-26)

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 08-02-PLAN.md: Release packager, broadside pull script with rollback, keep-3 and the previous release's assets carried over, timer units, WSL/CI harness
- [ ] 08-03-PLAN.md: One CSP string enforced in every e2e run; pilgrims nginx vhost and HTTP-first step; csp and headers groups

**Wave 3** *(blocked on Wave 2 completion)*
- [ ] 08-04-PLAN.md: Build, release and live-check workflow (no Pages job); live-update on the new origin with WR-01 fixed
- [ ] 08-05-PLAN.md: Gate 1: read-only preflight, go-ahead, HTTP-only block and certificate on broadside

**Wave 4** *(blocked on Wave 3 completion)*
- [ ] 08-06-PLAN.md: Pull timer and scripts on broadside, then the full vhost in place

**Wave 5** *(blocked on Wave 4 completion)*
- [ ] 08-07-PLAN.md: Gate 2: release rehearsal, the first push, the game live at pilgrims.519green.net

**Wave 6** *(blocked on Wave 5 completion)*
- [ ] 08-08-PLAN.md: Moved build for the old address (note and Go now link for about 4 s, then redirect with seed; custom stub worker that clears only this game's caches; 404), local e2e, dispatch-only workflow

**Wave 7** *(blocked on Wave 6 completion)*
- [ ] 08-09-PLAN.md: Docs for the new hosting, then the B push and the two-deploy update check on the new address

**Wave 8** *(blocked on Wave 7 completion)*
- [ ] 08-10-PLAN.md: Gate 3: dispatch the moved notice once and prove the old address redirects, installed copies included; then push the live-moved check as one more release

**UI hint**: no

**Notes:**

- Added 2026-12-16 at the user's request: "we've servers avaliable. the whole site can move there. it doesn't have to be a static github site. pilgrims.519green.net I already own 519green.net". Server: the Home (personal) Hetzner target (user's choice), not CrewUP or FCCB.
- DNS for 519green.net is on Hurricane Electric (dns.he.net, user 2026-12-16); the `henetdns` CLI skill can list and add records. Not yet known: what already runs on the Home server (reverse proxy, TLS). Change no DNS record or server without the user's go-ahead.
- The base path changes from `/pilgrims-predestined-path/` to `/` (vite.config.js, manifest scope, start_url, id; the build-output and live smoke checks).
- A new origin is a fresh install. Copies installed from avocadopanic.github.io stay tied to that origin, and saved settings (names, sound, graphics, translation, Large text) do not carry over. GitHub Pages cannot send a server redirect, so the old address needs a last build that sends players to the new one, and a plan for its service worker (docs/PWA.md kill switch). docs/PWA.md standing rule 1 applies afresh on the new origin.
- CI deploys to the server instead of GitHub Pages; tests still gate the deploy. Phase 7's offline check and the two-deploy update check are re-run on the new address.

### Phase 9: Same Game on Separate Devices

**Goal:** As a player, I want to join one shared game from my own device, so that each pilgrim can play on their own phone instead of passing one around.
**Mode:** mvp
**Depends on:** Phase 8
**Requirements**: TBD (to be written at /gsd-discuss-phase 9)
**Plans:** 0 plans

Plans:
- [ ] TBD (run /gsd-plan-phase 9 to break down)

**UI hint**: yes

**Notes:**

- Added 2026-12-16 at the user's request; online multiplayer was removed from Out of Scope in PROJECT.md and REQUIREMENTS.md the same day. The static-host rule was lifted the same day (Phase 8 moves the site to our own server), so a game server on the Home Hetzner target is available.
- The engine is already a pure seeded reducer (Phase 3), so devices could share a seed plus each player's actions rather than full state; the hot-seat flow (Pass to, wake lock, handoff) must keep working on one device, and offline single-device play must keep working.
- Service worker live since Phase 2: verification includes the two-deploy update check, including devices on different builds joining the same game.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Live on GitHub Pages | 5/5 | Complete    | 2026-09-30 |
| 2. Installable, With Safe Updates | 7/7 | Complete    | 2026-10-04 |
| 3. Honest Copy on a Tested Engine | 9/9 | Complete    | 2026-12-05 |
| 4. Hard Questions on the Special Spaces | 15/15 | Complete    | 2026-10-19 |
| 5. A Question Every Third Draw | 28/28 | Complete    | 2026-12-05 |
| 6. Phone and Projector Play | 29/29 | Complete    | 2026-12-07 |
| 7. Your Translation, Even Offline | 17/17 | Complete    | 2026-12-20 |
| 8. Move to pilgrims.519green.net | 2/10 | In Progress | - |
| 9. Same Game on Separate Devices | 0/TBD | Not started | - |
