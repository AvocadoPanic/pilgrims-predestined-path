# The Pilgrim's Predestined Path

## What This Is

A browser board game in the spirit of Candy Land, themed on Reformed (Calvinist) theology: pilgrims race along a 134-space path to Glorification by drawing color, double and character cards, getting stuck in the Slough of Despond and taking the Path of Election. This project gets it running on GitHub Pages and turns its special spaces into stops where the game poses the hard questions people ask about Calvinism ("If the elect are predestined, why do we pray for them?") and answers them in a voice that is funny and theologically accurate. It is for everyone who might sit around one screen: church classes, Reformed friends who enjoy the joke, curious or skeptical outsiders, and families with kids.

## Core Value

Every hard question the game raises gets an answer that is both funny and correct, with Scripture and confession citations anyone can check.

## Requirements

### Validated

<!-- Inferred from existing code (pilgrims-predestined-path.jsx). Implemented, but the app has never run in production. -->

- ✓ Setup screen: choose 2-4 players, read rules and TULIP summary (existing)
- ✓ 134-space winding SVG path with decorative scenery and player tokens (existing)
- ✓ 78-card deck: 60 single color, 12 double color, 6 character (location) cards, shuffled once per game (existing)
- ✓ Movement to next (or second-next) space of the drawn color; character cards teleport forward or back (existing)
- ✓ Trap ("dot") spaces that hold a pilgrim until they draw a specific color (existing)
- ✓ Shortcut spaces: The Narrow Way (48 to 60) and Path of Election (85 to 97) (existing)
- ✓ Named character and landmark spaces with one-line descriptions (existing)
- ✓ Turn rotation, deck rebuild when low, "Book of Life" event log, victory at space 133 (existing)
- ✓ The game builds with Vite and loads without errors (component moved to `src/App.jsx`, React plugin added; shipped on React 19 with `createRoot` in `StrictMode` and Vite 8 rather than React 18), Phase 1
- ✓ The game is live at https://avocadopanic.github.io/pilgrims-predestined-path/, deployed by a working GitHub Actions workflow on push to `main` (tests gate the deploy; fonts self-hosted, no Google requests), Phase 1
- ✓ Installable as an app (Install button on Chromium, Share then Add to Home Screen instructions on iPhone and iPad, gold cross icons) with new versions applied only when a game starts, never mid-game (PWA-01, PWA-02, PWA-04; confirmed on real devices), Phase 2
- ✓ The race is pinned by a 180-game characterization fixture recorded from the legacy code and never re-recorded, runs on a pure seeded engine (`src/game/engine.js`), and any game replays exactly from its 6-character deck code or a `?seed=` link (ENG-01, ENG-02), Phase 3
- ✓ Rules, TULIP summary, taglines, buttons and end screen no longer imply fatalism; the pilgrims are Bunyan's Christian, Faithful, Hopeful and Christiana; the setup epigraph is the verified Beveridge text of Institutes III.24.5; a three-layer test blocks retired phrases in copy, source and built bundle (ACC-04, ACC-05, ACC-06), Phase 3
- ✓ The 18 named, trap, shortcut and landmark spaces each open a card with a fixed question that fits the space, signed off card by card (QST-02, QST-05 to QST-10), Phase 4
- ✓ Each card is layered: a one-line quip, a plain answer behind "Show the answer", and a "Go deeper" section with citations; every quotation has a verification record and the build fails without one (ACC-01 to ACC-03, ACC-07, ACC-08; device, keyboard and screen-reader UAT passed), Phase 4
- ✓ About one draw in three lands a player on a question space: 22 marked question spaces join the 18 special spaces, and a seeded simulation holds the rate between 0.30 and 0.36 per draw (measured 0.324 to 0.329) (QST-01), Phase 5
- ✓ New question spaces deal from a 40-card verified pool with no repeats in a game, core questions first and a rest stop if it runs out (0 of 4000 simulated 4-player games ran out) (QST-03, QST-04), Phase 5
- ✓ Optional quiz mode, off by default at setup: pick one of 3 options or Pass, the reveal names each wrong option's misconception, and a right answer moves the pilgrim 2 plain spaces (capped at 132, never while trapped) (QUIZ-01 to QUIZ-05), Phase 5
- ✓ Readable on one phone passed around a table and on a laptop or projector across a room: a camera board that follows the active pilgrim on phones, a side panel on wide screens, a Large text switch, AA contrast on every text pair, a "Pass to {name}" handoff between turns and a screen wake lock during play; plus the approved look, motion, celebrations and synthesized sound with a remembered mute (LAY-01 to LAY-06; look signed off by the user; live update check 42/42 after the release), Phase 6
- ✓ A cinematic 3D road on the GPU (High and Low tiers, auto-picked with step-down and a remembered override, Classic SVG kept), dark with trial until daylight at Glorification, a High follow shot with drag pan and skippable shots, a storm that never flashes more than 3 times a second, 4.5:1 text over the scene, self-hosted display type; quiz mode now on by default with tagged, verified answers (GFX-01 to GFX-07, QUIZ-06, QUIZ-07; first 3D frame staged so no main-thread task tops 250 ms), Phase 6.1
- ✓ Fully playable offline after the first visit, with a one-time "Ready to play offline" note and external links labeled as needing internet; players choose BSB, KJV or NET (default NET) at setup or from Settings, remembered between visits; quoted verses carry the translation label and a read-in-context link when online; a credits panel works offline and shows each notice plus a "Read the ESV on esv.org" link-out; plain answers stay neutral across translations and "Go deeper" notes where they differ (PWA-03, PWA-05, BIB-01 to BIB-06; ESV text dropped under D-21; live update check 44 ok after the release), Phase 7

### Active

<!-- Current scope. Hypotheses until shipped. -->

**Get it running**
- [ ] The game moves to https://pilgrims.519green.net on our own server (Phase 8)
- [ ] Each player can join one shared game from their own device (Phase 9; requirements to be written at its discussion)

**Hard questions**
**Accuracy and tone**
- [ ] Satire is aimed mainly at Calvinists themselves, with some good-natured poking at Catholics; every tradition's actual position (Catholic, Arminian, Lutheran) is stated accurately, and the ribbing stays affectionate rather than hostile
- [ ] Every quotation and citation (Scripture, Westminster Confession, Canons of Dort, Heidelberg Catechism, Calvin's Institutes, Augustine, Luther) is checked against a primary source, including the Calvin quote on the setup screen currently attributed to Institutes III.21.5
- [ ] Content is suitable for children as well as adults

### Out of Scope

- Hard Questions library or browsable index: not chosen; questions surface only on spaces
- End-of-game theology debrief: not chosen
- Question cards added to the deck: not chosen; questions live on spaces
- Remembering seen questions across games: user chose per-game only
- Accounts, saved games: not chosen (playing one game across separate devices moved into scope as Phase 9 on 2026-12-16)
- A pastor or elder sign-off step: user chose citation verification against primary sources instead

## Context

- **Codebase (after Phase 1):** one 479-line React component, `src/App.jsx` (moved unchanged from `pilgrims-predestined-path.jsx` apart from dropping the Google Fonts links), holding all state, logic, SVG rendering and inline styles. `src/main.jsx` mounts it with `createRoot` inside `StrictMode`; `src/fonts.css` self-hosts EB Garamond from `@fontsource/eb-garamond`. React ^19.3.0, Vite ^8.3.1 with `@vitejs/plugin-react`, Vitest ^5.0.2 (smoke test plus a build-output gate), committed `package-lock.json` installed with `npm ci`, `.gitattributes` forcing LF. No linting yet. The map in `.planning/codebase/` predates some of this (the drift gate flags it).
- **PWA (after Phase 2):** `vite-plugin-pwa` in prompt mode (generateSW, no takeover) with `src/pwa/` holding the install store, update controller, start-with-update helper and sessionStorage start handoff. A waiting update applies only when Start is pressed on the setup screen. Standing rules and the two-key kill switch (`KILL_SWITCH` plus `EXPECT_KILL_SWITCH`) are in `docs/PWA.md`; `src/build-output.test.js` guards manifest identity, worker scope, takeover flags and icon opacity.
- **Deployment (Phase 8):** the game is served by the shared nginx on broadside at https://pilgrims.519green.net. `.github/workflows/deploy.yml` ("Build and release") runs on push to `main` and manual dispatch: `npm ci`, `npm test`, `npm run build`, then it publishes a GitHub release (archive, checksum, `release.txt`) and a live job checks that the new address serves the pushed commit. `pilgrims-pull.timer` on broadside polls every 2 minutes, verifies the archive, unpacks it, switches a relative `current` symlink and smoke-checks it, rolling back on failure (runbook: `deploy/README.md`). Docs-only pushes skip the deploy and deploys queue instead of cancelling (Phase 2 rules, kept). GitHub Pages (source GitHub Actions since 2026-09-30) now only carries the moved notice and worker stub, deployed by hand through `.github/workflows/moved.yml`.
- **Known UI issue:** on desktop the game is very small and hard to read (user feedback 2026-09-30); logged in the Game-feel UI pass todo and covered by the layout requirement.
- **Mechanics that shape question placement:** named character spaces are colored pink and can only be reached by the 6 character cards; color cards never land on them. Trap spaces take the color they require, so color cards can land on them. With the current layout a player hits roughly 3 special spaces per game.
- **Theology anchor for the headline question:** Westminster Confession 3.1 (the decree does no "violence ... to the will of the creatures", nor takes away "the liberty or contingency of second causes") and 5.2-5.3 (God ordinarily works through means) are the Reformed answer to "why pray?": God ordains the means along with the ends. This is also why the fatalist jokes are inaccurate.
- **Existing text needing review:** the setup TULIP list glosses Limited Atonement as "Not every pilgrim reaches Glory" (that describes reprobation, not particular redemption); the end screen says "The others were never going to arrive".

## Constraints

- **Hosting:** static site served from broadside (our Home Hetzner server) at https://pilgrims.519green.net since Phase 8, pulled from GitHub releases by a timer; the old GitHub Pages address is a redirect to it. The static-host rule was lifted 2026-12-16 so a later phase can add a game server, but the site is still static today, so no secret API keys. Any Bible API key shipped in client JavaScript is public; verse text likely has to be bundled.
- **Licensing:** ESV and NET are copyrighted with quotation allowances and required notices; BSB and KJV are public domain (KJV has Crown patent status in the UK). Exact limits and notice wording must be verified during research, not assumed.
- **Accuracy:** no quotation or citation ships unless checked against a primary source; where a translation of Calvin or Luther is quoted, use one that can be legally reproduced and name it.
- **Audience:** content must work for children, outsiders and theologically literate adults at once, which is the reason for the layered format.
- **Tech stack:** keep React + Vite; the existing game should keep working while it is restructured.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Deploy first, then content | User asked for it running on GitHub Pages first | ✓ Live 2026-09-30 (Phase 1) |
| Satirical but accurate voice | User's choice; keeps the game's character while fixing its theology | Pending |
| Calvinists are the main butt of the satire; good-natured pokes at Catholics allowed | Mixed audience includes Catholics and outsiders; user added on 2026-09-29 that Catholics can be ribbed if good-natured | Pending |
| Rewrite fatalist jokes rather than annotate them | User's choice; Reformed confessions reject fatalism (WCF 3.1) | ✓ Phase 3; old versus new copy signed off by the user (D-13) |
| Characterize the legacy game before refactoring; never re-record the fixture | Lets the engine move to a pure seeded reducer while proving the race is unchanged | ✓ Phase 3; still holds after Phases 4 and 5 (re-verified 2026-12-05) |
| Seeded deck (mulberry32) with shareable 6-character codes | Reproducible tests and simulations, and a way to replay a game | ✓ Phase 3; Phase 5 pool and quiz use salted streams so the deck is unchanged |
| Hybrid question mapping: 18 fixed themed spaces plus a pool for new spaces | Keeps thematic links (Slough = assurance) and gives replay variety | ✓ 18 fixed spaces shipped Phase 4; 40-card pool on 22 new spaces shipped Phase 5 |
| Layered answers: quip, plain answer, "Go deeper" | One format serves kids, outsiders and seminary grads | ✓ Phase 4 (18 special-space cards) |
| Optional quiz with small movement bonus | Adds real decisions to play, which also undercuts the old "no decisions" fatalism joke | ✓ Phase 5 (Quiz mode toggle at setup) |
| Selectable translation with link and attribution: BSB, KJV, NET bundled; ESV as a link-out only (D-21) | Crossway's terms bar ESV text from AI systems and Claude does all testing, so no ESV text is fetched, stored or shipped | ✓ Phase 7 (three translations; ESV link in the credits panel) |
| Verification by citation checking, no human theology reviewer | User's choice | ✓ Phase 4; source registry with edition, URL and date, exact-substring checks in `npm test`, user sign-off per card batch |
| True 1-in-3 question density (~40-45 spaces), enforced by seeded simulation test | User's choice after research showed 33 spaces gives ~1 in 4 | ✓ Phase 5; 40 question spaces, seeded rate 0.324 to 0.329 enforced in `npm test` |
| Core-first pool guarantees headline questions each game | "Why pray?" space alone is reached in only ~20% of 4-player games | ✓ Phase 5; the pool deals its core set first |
| Quiz: active player only, 3 options, +2 quiet-walk bonus capped at 132, no penalty | User's choices during requirements | ✓ Phase 5 |
| No family filter; heavy topics included with warm wording | User's choice | Pending |
| Ship ESV on our reading of the "commentary" clause | User's choice; ESV notice and verse limits still enforced by tests | Superseded by D-21 in Phase 7: no ESV text ships, link-out only |
| Quote the original 1646/1647 Westminster Confession | User's choice; research verified refs against the American text, so section numbers need re-checking | ✓ Phase 4; cited from the 1647 text in Schaff vol. III, American-altered sections refused |
| Move hosting to pilgrims.519green.net on broadside (the Home Hetzner server), deployed by a pull timer from GitHub releases | User decision 2026-12-16; lifts the static-host rule so shared games can have a server | Pending (Phase 8) |
| Ship as a PWA (installable, offline) | User requirement added 2026-09-29; suits phones passed around in rooms with poor Wi-Fi | ✓ Install and safe updates Phase 2; offline play Phase 7 |
| Switch GitHub Pages source from legacy branch to GitHub Actions | Legacy mode serves unbuilt source; repo setting change needs user go-ahead when executed | ✓ Switched 2026-09-30 on the user's "flip-now"; legacy build had kept serving raw source even after a green Actions deploy |
| React 19 + Vite 8 instead of React 18 (D-01) | Current majors; pins vetted at a package-legitimacy gate before the first install | ✓ Phase 1; Windows lockfile works under Linux `npm ci` |
| Self-host EB Garamond via @fontsource | Removes the per-visitor request to Google and suits offline play later | ✓ Phase 1 |
| Commit phase work directly on `main` (`git.allow_default_branch_commits: true`) | User's choice when the executor's protected-branch guard halted; deploys come from pushing `main` | ✓ Phase 1 |
| Release pushes behind an explicit go-ahead | User consent gates (STOP 1 push, STOP 2 Pages switch) worked as planned | ✓ Phase 1; held for releases A and B in Phase 2 |
| Apply a waiting update only on the setup screen's Start press; nothing reloads mid-game (D-01, D-04) | An update must never end a game in progress | ✓ Phase 2; two-deploy live check and device UAT passed |
| Kill switch is the plugin's self-destroying mode behind two keys (D-15) | One key alone must fail CI so an accidental flip cannot ship | ✓ Phase 2; rehearsed locally, documented in `docs/PWA.md` |
| Docs-only pushes skip the deploy; deploys queue rather than cancel (D-17, D-18) | Avoid needless worker churn and half-finished deploys | ✓ Phase 2 |
| Phase 6 executors on Opus instead of Fable 5.2 (D-22 amended) | User's choice during execution ("A Opus") | ✓ Phase 6, from 06-06 Task 3 on |
| Look approved from a 40-screenshot sign-off sheet before release (D-24) | User reviews the finished look once; Claude does all other testing | ✓ Phase 6; reply "approve" 2026-12-07 |
| One release push per phase, plus a deploy rerun (not a push) when the deploy is blocked | A GitHub billing lock stopped the Phase 6 deploy after the push; rerunning keeps D-25's single push | ✓ Phase 6; user said "Push", then "redeploy" after clearing billing |
| Accept the software-GL (SwiftShader) cinematic run as a known limit (W-1 deferred) | On this 2-core machine the setup screen's rain animation repaints at about 500 ms a frame under software rendering, so every test action takes 10 to 60 s | ✓ Phase 6.1 (06.1-32), user's choice; rain repaint is a possible later fix |
| Build the 3D world in staged 30 ms slices and warm every program before the first frame | The first tap after Start stalled 1.3 to 1.9 s on program links and synchronous construction | ✓ Phase 6.1 (06.1-27, 30, 33, 34); longest task about 180 ms, first 3D frame later (phone High about 4.4 s) |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check: still the right priority?
3. Audit Out of Scope: reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-20 after Phase 7*
