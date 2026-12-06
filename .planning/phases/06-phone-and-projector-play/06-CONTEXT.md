# Phase 6: Phone and Projector Play - Context

**Gathered:** 2026-12-05
**Status:** Ready for planning

<domain>
## Phase Boundary

The game becomes readable and playable on one phone held in portrait and passed around a table, and on a laptop or projector seen from across a room, with no zooming (LAY-01, LAY-02). It adds a Large text switch (LAY-03), WCAG AA contrast for all readable text enforced by a test (LAY-04), a "Pass to [next pilgrim]" cue after each turn (LAY-05) and Screen Wake Lock (LAY-06).

The user folded the pending "Game-feel UI pass" todo into this phase, so it also covers a visual pass (palette, light, depth), motion (card draw, token movement, camera), celebration moments and synthesized sound effects. Game rules, card movement, board space colors and all content (questions, quizzes, copy wording) are unchanged. Translations, the credits panel and full offline play are Phase 7.

</domain>

<decisions>
## Implementation Decisions

### Carried forward (do not reopen)
- The question card stays a self-contained component (Phase 4 D-01), so changing it into a bottom sheet is a local change to its outer shell (`src/QuestionCard.jsx` dialog, scrim and card frame). Its states, content and the Phase 5 quiz views are unchanged.
- Play waits for Continue, and one Continue applies any shortcut hop or +2 bonus and passes the turn (Phase 4 D-02; Phase 5 D-13, D-14).
- Tests stay in Vitest's node environment with `renderToString`. No jsdom (the user declined it in Phase 2).
- Content rules stay in force: `src/content/copy.js` and `src/content/questions.js` import nothing, game modules never import content, and every new user-facing string goes into the copy module.
- Seeded determinism: nothing in this phase may draw from the deck stream. Card draws, the characterization fixture (`src/__fixtures__/legacy-trace.json`) and `?seed=` replays stay unchanged. Animation, sound and camera are presentation only.
- Claude does all testing (project memory, 2026-12-05). The roadmap's "real-device check" becomes Chrome mobile emulation (portrait phone with safe-area insets), a 1920×1080 viewport for the projector, and scripted or accessibility-tree checks. Real iPhones, the installed Home Screen app and a physical projector are dropped as not testable by Claude and do not block completion. The two-deploy update check (`docs/PWA.md`) still runs, because Claude can script it.

### Phone layout (portrait, or narrower than about 700px)
- **D-01:** The board fills the screen. A fixed bottom bar holds the message line and the Draw button or drawn card, so a turn never requires scrolling the page. Pilgrim chips stay in a slim strip at the top.
- **D-02:** The Pilgrim's Journal sits behind a "Journal" button that opens it as a sheet. The bottom bar always shows the latest journal line, so nothing is lost.
- **D-03:** The board becomes readable through a zoomed camera, not by redrawing labels. The view shows part of the board at a readable zoom, centered horizontally and vertically on the active pilgrim, and glides to the next pilgrim after each move. Board art and labels are unchanged; only the view transform moves. (Today the board only scrolls vertically at full width, `src/App.jsx:68-76`.)
- **D-04:** Players can drag the board to look around (for example to see who is ahead). The view snaps back to the active pilgrim on the next draw. No pinch zoom, since it fights the browser's own zoom on iOS.
- **D-05:** The question card becomes a bottom sheet on the phone: as tall as its content needs, up to about 85% of the screen, scrolling inside beyond that, with Continue pinned at the bottom. A sliver of the dimmed board stays visible above it.
- **D-06:** Breakpoint: portrait orientation, or a width under about 700px, gets the phone layout. Landscape at 700px or wider gets the wide layout. A tablet in portrait is treated as a big phone. (The UI-SPEC may refine the exact number.)

### Wide layout (laptop, projector)
- **D-07:** The wide board uses the same zoomed camera as the phone (D-03, D-04): one camera implementation, tuned by viewport. The whole board is not shown at once; at 1080p it fits only at about 88%, which leaves labels around 6px.
- **D-08:** Text and controls in the wide layout scale with viewport height, like a slide, so a 1080p projector automatically gets text the back row can read and a small laptop window stays normal. Large text multiplies on top of this.
- **D-09:** The question card stays a centered overlay on the dimmed board (Phase 4 shell), sized to the room scale and wider than today's 560px cap (`CARD_WIDTH`, `src/QuestionCard.jsx:24`).
- **D-10:** The side panel beside the board shows, from top to bottom: pilgrim standings (position, who is trapped and on which color), the message and the Draw button or drawn card, then the journal, always visible and filling the remaining height.

### Pass-to cue and wake lock
- **D-11:** Phone: after the turn ends (Next, or Continue on a question card), a full-screen "Pass to [next pilgrim]" handoff appears in the next pilgrim's token color, and the next pilgrim taps it to begin, so no one draws by accident while the phone changes hands. Wide: no device changes hands, so there is no handoff screen; the Next button reads "Pass to [next pilgrim]". Exact wording is settled at the copy check.
- **D-12:** The handoff screen, and on wide screens the area by the Pass-to button, shows a one-line recap of the turn just played (the turn's last journal line, for example a move, a trap or the +2 bonus). This also settles the Phase 5 UI-SPEC note that a one-tap Continue makes the bonus step easy to miss.
- **D-13:** The handoff tap reveals the board and the bottom bar with Draw. It does not draw, so the new pilgrim sees where they stand first.
- **D-14:** Screen Wake Lock is requested on Start, requested again when the tab becomes visible (browsers release it when you switch away), and released on the end screen. It has no UI, and browsers without support behave as they do today.

### Large text and contrast
- **D-15:** The Large text switch is on the setup screen beside Quiz mode and also in a small in-game settings button during play, because you often notice text is too small only after the game has started. Phase 7's in-game translation menu (BIB-01) should share that settings button.
- **D-16:** Large text enlarges everything: all page and card text steps up (about 1.33×), and the board camera zooms in further so space labels grow too. Nothing on the board is redrawn.
- **D-17:** AA contrast (4.5:1) applies to every word or number a player might read, including inactive pilgrim names, position numbers, the journal, setup text and board labels. Only pure ornaments are exempt (the ✠ and ✦ glyphs, stars). The look keeps its darkness through backgrounds, not dim text. A test enforces this (LAY-04, SC3).
- **D-18:** Persistence of Large text between visits stays in Phase 7 (BIB-05, Phase 7 SC1). Within a visit, Large text carries through Play Again and the update-on-Start handoff (`src/pwa/startHandoff.js`, key `ppp:start-after-update`) the same way Quiz mode does.

### Game-feel pass (folded todo)
- **D-19:** In scope: (1) look: a consistent palette built from gold `#daa520` on `#0a0608`, with lighting, depth and texture on the board and cards; (2) motion: the card flips on draw, tokens step along the road, and the camera glides; (3) celebrations: bigger moments for shortcuts, a correct quiz answer (+2), escaping a trap and Glorification; (4) sound effects. Board space colors must not change, because card movement and reachability depend on them. All motion respects `prefers-reduced-motion`.
- **D-20:** Sound is synthesized in the browser with Web Audio, so there are no audio files to download or precache for offline play. Sound is **on by default** (the user chose this over the recommended off-by-default). The first sound may only play after a user gesture; Start is one.
- **D-21:** A mute button is always visible during play and on setup. The mute choice is remembered on the device under a key unique to this game (the same namespacing rule as BIB-05; the origin is shared with other projects, so stored values are untrusted and validated, as in `startHandoff.js`). This is the first persisted setting; Phase 7 adds Large text and translation to the same storage.
- **D-22:** The UI design contract (`/gsd-ui-phase 6`), the planner, and the executors that write UI code run on Fable 5.2 (`claude-fable-5-2`), set explicitly. The todo asked for Fable 5.1 "or its successor".
- **D-23:** Order inside the phase: the layout work comes first (phone and wide layouts, camera, bottom sheet, Pass-to, Large text, the contrast test, wake lock), proven in emulation. Then the game-feel pass (look, motion, celebrations, sound) is built on top of the finished layout. If the polish runs long, the LAY requirements are already solid.
- **D-24:** The user approves the look before it ships: a blocking sign-off sheet in the phase folder with emulated phone-portrait and 1920×1080 screenshots of every screen (setup, play, drawn card, question card and quiz states, handoff, journal sheet, end screen; normal and Large text). It follows the Phase 4 and 5 sign-off pattern. This is a taste approval, not a test, so it is not covered by the "Claude does all testing" rule.
- **D-25:** Release: one push at the end, behind the user's explicit go-ahead (rule carried from Phases 4 and 5). Verification includes the two-deploy update check.

### Claude's Discretion
- Camera mechanics: zoom levels per viewport and per Large text, glide easing and duration, drag thresholds versus taps, and how drag coexists with page scroll and iOS toolbars. Safe-area insets (`env(safe-area-inset-*)`, `viewport-fit=cover`) for the bottom bar and sheet.
- How the room-scale sizing is built (viewport units, `clamp()`, a root scale factor), and the exact breakpoint value within D-06.
- Whether layout moves out of inline styles into CSS or stays inline. The project convention is inline styles, and CLAUDE.md lists the monolithic `App` as a known anti-pattern; splitting `App.jsx` into components (setup, board, bottom bar, side panel, journal, handoff) is allowed where the layout needs it.
- Contrast test mechanics: where it reads colors (style constants, rendered output) and how ornaments are marked exempt.
- Wake lock wrapper design and its tests (feature-detected, injectable for node tests).
- Sound design (timbres, volumes, which events), within D-20 and D-21. Keep it gentle enough for a church class.
- Exact wording of new strings (Pass to ..., Journal, Large text, Settings, Mute), checked against the copy module's existing rules (banned phrases, ACC-06 status words in player labels).
- Fixing the "32px page offset after Start" carried in WORKLOG (2026-10-22) and code review IN-04 (the default 8px body margin under `min-height:100vh`) as part of the new layout.

### Folded Todos
- **Game-feel UI pass with Fable 5.1** (`.planning/todos/pending/2026-09-29-game-feel-ui-pass-with-fable-5-1.md`). Problem: the game looks like a functional prototype (inline styles, flat colors, no motion or sound) and is "very small and difficult to read on desktop" (user, 2026-09-30). In Phase 6 it becomes D-19 to D-24, built after the layout work (D-23). Its constraints carry over: WCAG AA, Large text, phone and projector readability, `prefers-reduced-motion`, a mute that is remembered, an audience that includes children and church classes, no new asset bytes that would need precaching (sound is synthesized), and no change to card movement or board colors.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` §"Phase 6: Phone and Projector Play" (around line 352): goal, the 4 success criteria and notes (prototype plus device check, placed after the question card and quiz, two-deploy update check).
- `.planning/REQUIREMENTS.md`: LAY-01 to LAY-06 (lines 31 to 36). Also BIB-05 (line 65, persistence of Large text is Phase 7) and PWA-03 (line 25, offline; sound must add nothing to precache).
- `.planning/todos/pending/2026-09-29-game-feel-ui-pass-with-fable-5-1.md`: the folded todo, its direction and constraints.

### Prior UI contracts and reviews
- `.planning/phases/04-hard-questions-on-the-special-spaces/04-UI-SPEC.md`: the question card shell, tokens, type scale and states this phase reshapes into a bottom sheet.
- `.planning/phases/05-a-question-every-third-draw/05-UI-SPEC.md`: the quiz views, the four-size type scale, and items explicitly deferred to Phase 6 (line 14; setup text sizes line 87; bonus visibility line 267 and 364).
- `.planning/phases/05-a-question-every-third-draw/05-UI-REVIEW.md`: pre-existing setup type scale and `#6a5a4a` contrast findings deferred to Phase 6 (lines 35, 78, 87).
- `.planning/phases/04-hard-questions-on-the-special-spaces/04-UI-REVIEW.md`: Phase 4 card review findings.

### PWA and release
- `docs/PWA.md`: standing rules, update-on-Start, the two-deploy update check, the kill switch.
- `src/pwa/startHandoff.js`: the update-on-Start handoff that must carry Large text (D-18); its validation pattern for untrusted shared-origin storage (D-21).

### Codebase maps (may be stale; the drift gate flagged them)
- `.planning/codebase/ARCHITECTURE.md`, `.planning/codebase/CONVENTIONS.md`, `.planning/codebase/CONCERNS.md`.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `SVGBoard` (`src/App.jsx:64-253`): 920×1080 viewBox, labels drawn at 7 to 16 units, an auto-scroll effect that centers the active pilgrim vertically (`:68-76`). That effect is the seed for the camera (D-03), which also needs horizontal centering, zoom and drag.
- `QuestionCard` (`src/QuestionCard.jsx`): self-contained with its own style constants (`SIZE_BODY` 18px, `SIZE_LABEL` 14px, `SIZE_HEADING` 24px, `SIZE_DISPLAY` 32px, `CARD_WIDTH`, `CARD_MAX_HEIGHT` with `100dvh`), a native `<dialog>` opened with `showModal()` (`openCard`, `:76`). The bottom sheet and room scale change the shell constants and the scrim alignment.
- `CardView` (`src/App.jsx:255-280`): the draw button and drawn card; on the phone it moves into the bottom bar.
- The copy module (`src/content/copy.js`): `PLAY`, `CARD`, `END`, `SETUP`, `QUIZ_UI` hold every play-screen string; new strings go here.
- `src/pwa/startHandoff.js`: the storage validation pattern to reuse for the remembered mute.

### Established Patterns
- Inline styles everywhere, colors in constants (`CHX`, `CDK`). The play screen uses 8 to 15px text with dim colors (`#3a2a1a`, `#4a3a2a`, `#5a4a3a`, `#6a5a4a`) that fail AA (`src/App.jsx:381-425`); the setup screen uses 10 to 15px (`:334-372`).
- The reducer lives in `src/game/engine.js` (`dispatch({type:"NEXT"})`, `{type:"CONTINUE"}` at `src/App.jsx:326-327`). The handoff screen (D-11) is a UI state between NEXT and the next draw; whether it lives in the reducer or in component state is the planner's call, but it must not touch the seeded streams.
- Tests: Vitest node with `renderToString`, hook harness in `src/test-utils/hookHarness.js`, flow tests in `src/App.flow.test.jsx`, build output gate `src/build-output.test.js`.

### Integration Points
- `src/App.jsx` play/end layout (`:376-431`): replaced by the phone layout (top chips, camera board, bottom bar, journal sheet, handoff) and the wide layout (camera board plus side panel).
- The setup screen (`:330-373`): gains the Large text and mute controls and moves onto the type scale (the Phase 5 review deferred this here).
- `index.html`: viewport meta likely needs `viewport-fit=cover` for safe areas.
- Service worker precache: unchanged by sound (synthesized), but any new font weight or texture image would need checking against PWA-03 and the build-output gate.

</code_context>

<specifics>
## Specific Ideas

- The user wants the game to feel like a game, not a form: "this is a game, the ui should be engaging, exciting using design principles, color advanced techniques and perhaps feature sound effects" (todo, 2026-09-29).
- The desktop complaint that started this: "It looks ok. Very small and difficult to read on desktop." (2026-09-30).
- The handoff screen takes the next pilgrim's token color, so it is obvious at a glance whose turn it is.
- Sound is on from the start (the user's choice, over the recommended off by default); keep it gentle and make the mute obvious.

</specifics>

<deferred>
## Deferred Ideas

- Remembering Large text between visits: Phase 7 (BIB-05). The mute is remembered now (D-21) and shares the storage.
- A whole-board overview or minimap: considered for the projector and not chosen (D-07).
- Pinch zoom on the board: not chosen (D-04).
- A visible "Keep screen on" toggle: not chosen (D-14).

</deferred>

---

*Phase: 06-phone-and-projector-play*
*Context gathered: 2026-12-05*
