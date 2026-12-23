# Requirements: The Pilgrim's Predestined Path

**Defined:** 2026-09-29
**Core Value:** Every hard question the game raises gets an answer that is both funny and correct, with Scripture and confession citations anyone can check.

## v1 Requirements

Requirements for the initial release. Each maps to a roadmap phase.

### Deploy

- [x] **DEPL-01**: Player can open the game locally from `npm run dev` and a production build (`npm run build` then `npm run preview`) with no console errors
- [x] **DEPL-02**: Player can open the live game at https://avocadopanic.github.io/pilgrims-predestined-path/; every push to `main` runs tests, builds and deploys through GitHub Actions (Pages source switched to Actions only with the user's go-ahead) (superseded 2026-12-21 by HOST-01 to HOST-03, Phase 8 D-19)
- [x] **DEPL-03**: Every asset the page references (scripts, icons, fonts, manifest) loads under the `/pilgrims-predestined-path/` base path with no 404s (superseded 2026-12-21 by HOST-01 to HOST-03, Phase 8 D-19)

### Engine

- [x] **ENG-01**: Existing race rules (color, double and character cards; traps; shortcuts; deck rebuild; turn order; victory at 133) behave as before, confirmed by automated tests written against the current behavior before any refactor
- [x] **ENG-02**: A game can be replayed exactly from a seed, so tests and simulations are reproducible

### PWA

- [x] **PWA-01**: Player on Android or desktop Chromium can install the game from an Install button on the setup screen
- [x] **PWA-02**: Player on an iPhone sees short "Share, then Add to Home Screen" instructions on the setup screen
- [x] **PWA-03**: After the first visit, the whole game works with no network: all questions, all three translations' verses (BSB, KJV, NET), fonts, icons and the credits panel (amended 2026-12-18, Phase 7 D-21)
- [x] **PWA-04**: When a new version is deployed, player is offered the update on the setup or end screen, and the game never reloads during play
- [x] **PWA-05**: Player sees a one-time "Ready to play offline" confirmation, and external links are labeled as needing internet while offline

### Layout

- [x] **LAY-01**: Player on a phone in portrait can read the board (the view follows the active pilgrim) and the question card (bottom sheet) without zooming
- [x] **LAY-02**: A group can read the board and question card from across a room on a laptop or projector in landscape
- [x] **LAY-03**: Player can switch on Large text
- [x] **LAY-04**: All text meets WCAG AA contrast (4.5:1 for normal text) against its background
- [x] **LAY-05**: After each turn the screen shows "Pass to [next pilgrim]"
- [x] **LAY-06**: The screen stays awake during a game on browsers that support Screen Wake Lock

### Questions

- [x] **QST-01**: About one draw in three lands on a question space (a seeded simulation test enforces 0.30 to 0.36 questions per draw); question spaces carry a visible marker and keep their color, so card movement is unchanged
- [x] **QST-02**: Each of the 18 named, trap, shortcut and landmark spaces shows its own themed question (e.g. Sea of Providence: "If God has already decided everything, why pray?"; Slough of Despond: "How can I know I'm elect?")
- [x] **QST-03**: Generic question spaces draw from a pool with no repeats within a game; each game deals a core set first (fatalism, why pray, why evangelize, how can I know I'm elect, each worded differently from its fixed-space version); if the pool runs out the space acts as a rest stop
- [x] **QST-04**: The pool is large enough that fewer than 1% of 4-player games run out (simulation-checked; expected 40 or more questions)
- [x] **QST-05**: Every question card shows a one-line quip, a plain two-to-three sentence answer, and an expandable "Go deeper" with fuller explanation, citations and a one-line discussion prompt
- [x] **QST-06**: Cards are framed as "What Reformed Christians say"; comparison cards state Catholic, Lutheran and Arminian positions from those traditions' own sources
- [x] **QST-07**: A second landing on an already-asked fixed space shows the quip and a "Show answer again" button, with no quiz and no bonus
- [x] **QST-08**: A trap space's question appears once when the pilgrim lands there, not on each turn spent stuck
- [x] **QST-09**: Landing on a shortcut shows that space's question first, then moves the pilgrim along the shortcut
- [x] **QST-10**: The six character spaces (Brother Adam, John Knox, Martin Luther, Augustine, Lady Geneva, Queen Wisdom) deliver their quip in character, and no invented quotation is attributed to a real person

### Quiz

- [x] **QUIZ-01**: Setup has a Quiz mode toggle, on by default (amended in Phase 06.1, D-14)
- [x] **QUIZ-02**: In quiz mode the active player picks one of 3 options (or Pass) before the answer is revealed; there is no timer
- [x] **QUIZ-03**: The reveal marks the right option with an icon and text (not color alone) and says which misconception each wrong option represents
- [x] **QUIZ-04**: A correct answer moves the active pilgrim forward 2 plain spaces, skipping traps, shortcuts and question spaces; the bonus never goes past space 132, never triggers another question, and is not given while trapped
- [x] **QUIZ-05**: A wrong answer or Pass has no penalty; the answer is still shown
- [x] **QUIZ-06**: Quiz mode is on by default, and a Quiz switch in setup and in the in-game Settings sheet can turn it off (Phase 06.1, D-14)
- [x] **QUIZ-07**: After a pick each wrong option shows one of four tags (Named heresy, Named error, Common error or Another tradition) and the right one shows The answer; Named heresy and Named error carry a verified source (Phase 06.1, D-15, D-16)

### Cinematic road (Phase 06.1)

No plan in this phase pins an executor model (D-20).

- [x] **GFX-01**: The board is a GPU-rendered 3D road with the Celestial City visible from turn one, and the Classic SVG board shows the same state (D-01, D-04)
- [x] **GFX-02**: The graphics tier (High, Low, Classic) is picked automatically, steps down on sustained slow frames, can be overridden in Settings and is remembered on the device under a ppp: key (D-02, D-03)
- [x] **GFX-03**: The light rises with the leading pilgrim, full daylight comes only at Glorification, and the Glorification finale can be skipped with a tap (D-05, D-08)
- [x] **GFX-04**: The storm (rain, mist, lightning and synthesized thunder) never flashes more than three times in any one second, and under reduced motion there are no flashes and the weather is still (D-06)
- [x] **GFX-05**: Every word over the 3D scene meets 4.5:1 on a backing that guarantees it against any scene pixel (D-07)
- [x] **GFX-06**: Every screen is restyled in the cinematic look with self-hosted display and body type, and AA contrast and Large text hold on every screen (D-07)
- [x] **GFX-07**: The camera follows the active pilgrim in a high follow shot tuned to the viewport, pans along the road on a drag and plays short skippable shots for big moments (D-09 to D-12)

### Bible

- [x] **BIB-01**: Player chooses BSB, KJV or NET on the setup screen and can change it mid-game from a menu; the ESV is a "read on esv.org" link-out only, with no stored verses (amended 2026-12-18, Phase 7 D-21)
- [x] **BIB-02**: Quoted verses appear in the chosen translation followed by its abbreviation, with a "read in context" link when online
- [x] **BIB-03**: A credits panel, reachable offline, shows the required notice of each of the three translations (the NET acknowledgment linking netbible.org; a BSB courtesy credit; the KJV public-domain note) and one "Read the ESV on esv.org" link, with no ESV notice or verse text (amended 2026-12-18, Phase 7 D-21)
- [x] **BIB-04**: Bundled NET and KJV text stays within the ESV-style caps kept as policy (at most 500 verses, no more than half of any book, under 25% of the work), and NET quotations are followed by a "(NET)" label linked to netbible.org, both enforced by automated tests; no ESV text is bundled (amended 2026-12-18, Phase 7 D-21)
- [x] **BIB-05**: The chosen translation and Large text setting are remembered between visits on the same device, under a storage key unique to this game
- [x] **BIB-06**: Plain answers do not depend on one translation's wording; where translations differ on a key verse (Acts 13:48, Rom 9:22, 1 Tim 2:4) "Go deeper" says so

### Accuracy and tone

- [x] **ACC-01**: Every quotation and citation in shipped content has a verification record (edition, source URL, date checked), and the build fails if any is missing
- [x] **ACC-02**: Quotations from public-domain texts are checked mechanically against the source text (exact substring match)
- [x] **ACC-03**: Confessions and theologians are quoted from named public-domain editions: Westminster Confession original 1646/1647 text, a public-domain English Canons of Dort, a public-domain Heidelberg Catechism translation, Calvin's Institutes in Beveridge's 1845 translation, Luther in Cole's translation
- [x] **ACC-04**: The setup-screen epigraph (currently misattributed to Institutes III.21.5) is replaced with a verified quotation
- [x] **ACC-05**: Rules text, TULIP summary, taglines, buttons and end screen no longer imply fatalism, and a test blocks the old fatalist phrases from returning
- [x] **ACC-06**: No screen labels a real player as elect, reprobate or passed over
- [x] **ACC-07**: Quips and plain answers are readable by children (about grade 6 to 8); heavy topics (reprobation, infants who die, people who never hear) use warm, non-graphic wording; quips on doubt and suffering spaces are warm rather than satirical
- [x] **ACC-08**: Satire is aimed mainly at Calvinists; ribbing of Catholics stays good-natured and at the level of culture, never the Mass, Mary or the pope as a person, and never misstates Catholic teaching

### Hosting

- [x] **HOST-01**: Player can open the game at https://pilgrims.519green.net with every asset, the manifest and the service worker loading under the `/` base path and no 404s.
- [x] **HOST-02**: Every push to `main` runs the tests, builds and deploys to broadside; a failed smoke check rolls back automatically and the last 3 releases are kept.
- [x] **HOST-03**: The new origin sends the agreed cache, compression and security headers, and the app runs with no Content Security Policy violations.
- [ ] **HOST-04**: Anyone who opens the old avocadopanic.github.io address, including an installed copy or a shared `?seed=` link, ends up at the new address, with a note that settings did not carry over.
- [x] **HOST-05**: The offline check and the two-deploy update check pass on the new address.

## v2 Requirements

Deferred. Tracked but not in the current roadmap.

- **V2-01**: Read-aloud button for question cards (Web Speech API)
- **V2-02**: Parallel view comparing a verse in two translations

## Out of Scope

| Feature | Reason |
|---------|--------|
| Hard Questions library or index | User chose questions on spaces only |
| End-of-game theology debrief | Not chosen |
| Question cards in the deck | Questions live on spaces |
| Remembering seen questions across games | User chose per-game only |
| Family filter for heavy topics | User chose to include all topics, warmly worded |
| Pastor or elder sign-off step | User chose citation verification against primary sources |
| Accounts, saved games, cloud sync | Not chosen (one game across separate devices is in scope as Phase 9) |
| Timers, buzzers, scores, leaderboards, wrong-answer penalties | Punishes kids and slow readers; turns doctrine into a contest |
| Runtime Bible API calls | Breaks offline play and would expose an API key |
| Live AI answers | Accuracy rule requires verified, static content |
| Push notifications, background sync, app-store wrapper | No server; not needed for a hot-seat game |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| DEPL-01 | Phase 1 | Complete |
| DEPL-02 | Phase 1 | Complete (superseded by HOST-01 to HOST-03) |
| DEPL-03 | Phase 1 | Complete (superseded by HOST-01 to HOST-03) |
| ENG-01 | Phase 3 | Complete |
| ENG-02 | Phase 3 | Complete |
| PWA-01 | Phase 2 | Complete |
| PWA-02 | Phase 2 | Complete |
| PWA-03 | Phase 7 | Complete |
| PWA-04 | Phase 2 | Complete |
| PWA-05 | Phase 7 | Complete |
| LAY-01 | Phase 6 | Complete |
| LAY-02 | Phase 6 | Complete |
| LAY-03 | Phase 6 | Complete |
| LAY-04 | Phase 6 | Complete |
| LAY-05 | Phase 6 | Complete |
| LAY-06 | Phase 6 | Complete |
| QST-01 | Phase 5 | Complete |
| QST-02 | Phase 4 | Complete |
| QST-03 | Phase 5 | Complete |
| QST-04 | Phase 5 | Complete |
| QST-05 | Phase 4 | Complete |
| QST-06 | Phase 4 | Complete |
| QST-07 | Phase 4 | Complete |
| QST-08 | Phase 4 | Complete |
| QST-09 | Phase 4 | Complete |
| QST-10 | Phase 4 | Complete |
| QUIZ-01 | Phase 5 | Complete (amended 06.1) |
| QUIZ-02 | Phase 5 | Complete |
| QUIZ-03 | Phase 5 | Complete |
| QUIZ-04 | Phase 5 | Complete |
| QUIZ-05 | Phase 5 | Complete |
| QUIZ-06 | Phase 06.1 | Complete |
| QUIZ-07 | Phase 06.1 | Complete |
| GFX-01 | Phase 06.1 | Complete |
| GFX-02 | Phase 06.1 | Complete |
| GFX-03 | Phase 06.1 | Complete |
| GFX-04 | Phase 06.1 | Complete |
| GFX-05 | Phase 06.1 | Complete |
| GFX-06 | Phase 06.1 | Complete |
| GFX-07 | Phase 06.1 | Complete |
| BIB-01 | Phase 7 | Complete |
| BIB-02 | Phase 7 | Complete |
| BIB-03 | Phase 7 | Complete |
| BIB-04 | Phase 7 | Complete |
| BIB-05 | Phase 7 | Complete |
| BIB-06 | Phase 7 | Complete |
| ACC-01 | Phase 4 | Complete |
| ACC-02 | Phase 4 | Complete |
| ACC-03 | Phase 4 | Complete |
| ACC-04 | Phase 3 | Complete |
| ACC-05 | Phase 3 | Complete |
| ACC-06 | Phase 3 | Complete |
| ACC-07 | Phase 4 | Complete |
| ACC-08 | Phase 4 | Complete |
| HOST-01 | Phase 8 | Complete |
| HOST-02 | Phase 8 | Complete |
| HOST-03 | Phase 8 | Complete |
| HOST-04 | Phase 8 | Pending |
| HOST-05 | Phase 8 | Complete |

**Coverage:**

- v1 requirements: 59 total
- Mapped to phases: 59
- Unmapped: 0

---
*Requirements defined: 2026-09-29*
*Last updated: 2026-12-21 after Phase 8 planning (HOST-01 to HOST-05 added from 08-CONTEXT.md D-19; DEPL-02 and DEPL-03 superseded)*
