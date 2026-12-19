# Phase 7: Your Translation, Even Offline - Context

**Gathered:** 2026-12-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Players pick BSB, ESV, KJV or NET on the setup screen and from the in-game Settings sheet. Every quoted verse switches to that translation, followed by its abbreviation and a "read in context" link. A credits panel holds each translation's required notice. Plain answers do not depend on one translation's wording, and "Go deeper" notes where translations differ on Acts 13:48, Romans 9:22 and 1 Timothy 2:4. The translation and Large text choices are remembered on the device. After one visit the whole game works with no network (all questions, all four translations' verses, fonts, icons, credits), and the player sees a one-time "Ready to play offline" note. External links are labeled as needing internet while offline.

Requirements: BIB-01 to BIB-06, PWA-03, PWA-05. Not in this phase: a side-by-side parallel verse view (V2-02), read-aloud (V2-01), moving the site to pilgrims.519green.net (Phase 8), one game across separate devices (Phase 9).

</domain>

<decisions>
## Implementation Decisions

### Verse text: source and review
- **D-01:** ESV, NET and KJV verse text comes from a dev-time script run locally, pulling from each publisher's own source: the ESV API (a free key that stays on the developer's machine and is never committed or shipped), the NET Bible's labs.bible.org API, and a public-domain KJV text. The script writes committed verse files with a provenance header. A second, independent source cross-checks every verse in a test. Research must confirm each source's terms allow scripted retrieval and storing the text in a public repo; if a source forbids it, fall back to the next official source and say so in the research. — **Reversibility:** costly — the verse files, provenance headers and cross-check test are all built around the chosen sources.
- **D-02:** Whole verses everywhere. Every quoted verse appears in full in all four translations, and today's partial BSB quotes (for example Ephesians 2:8, which stops at a comma) widen to the whole verse. The check becomes "exactly the published verse", and the ESV/NET caps count whole verses.
- **D-03:** Verse text is kept exactly as published, character for character, including speech marks that open or close outside the verse (John 6:44 opens with `"` and never closes). The Phase 5 open item "stray closing quote in three BSB verse blocks" (Luke 22:22, Matthew 22:14, 2 Samuel 12:23) closes wherever the source prints it that way; fix it only if the stored text differs from the source.
- **D-04:** The user does not review the four-translation verse text. It ships on automated checks: the second-source cross-check, coverage (every quoted ref present in all four stores, no empty or marker text), the ESV caps (at most 500 verses, no more than half of any book, under 25% of the work) and NET held to the same caps (policy from ROADMAP notes). The look sign-off sheet (D-18) still shows the credits panel and a verse in each translation.

### Picker and credits panel
- **D-05:** The picker is four buttons (BSB, ESV, KJV, NET), reusing the Graphics control pattern (`src/layout/controls.jsx:80`, `graphicsControl`): a label, a role group, pressed-state buttons, and a helper line naming the picked translation in full. The same control appears on the setup screen and in the in-game Settings sheet (Phase 6 D-15). Setup must still fit a 650px-high laptop window (`src/layout/setupScreen.jsx:42` notes the height budget).
- **D-06:** NET is the default for a first-time player (the user's choice over the research recommendation of BSB). A first load therefore shows NET text with "(NET)" linked to netbible.org, and NET is under the ESV-style caps from the first load. — **Reversibility:** reversible — a constant, but changing it later changes what returning players without a stored choice see.
- **D-07:** A "Bible credits" link under the picker, on setup and in the Settings sheet, opens one panel listing all four notices: the full ESV notice, the NET acknowledgment linking netbible.org, a BSB courtesy credit, and a KJV public-domain note (with whatever UK Crown patent wording research finds is needed). The panel works offline. It is not added to the end screen and not repeated under each verse.
- **D-08:** "Read in context" links go to each publisher's own site, opening at the chapter: ESV to esv.org, NET to netbible.org, BSB to the Berean Bible's site, and KJV to a public-domain reader that research picks. Research verifies the deep-link URL pattern for each.
- **D-09:** The translation is presentation state, never game state; switching mid-game is a re-render (research ARCHITECTURE.md). The chosen translation and the Large text switch are remembered between visits under `ppp:` keys, untrusted and validated like the existing stores (BIB-05; Phase 6 D-18 and D-21; docs/PWA.md rule 2).

### Where translations disagree
- **D-10:** "Go deeper" on the cards that use Acts 13:48, Romans 9:22 and 1 Timothy 2:4 gets a fixed note, the same whichever translation is picked: the key phrase as each of the four translations words it (for example 'Acts 13:48: "appointed" in BSB, ESV and NET; "ordained" in KJV'), checked by a test that each quoted phrase appears in that translation's stored verse text. Phrases only, never whole verses side by side (that is V2-02).
- **D-11:** Each difference note gives the wording plus one plain sentence on why it matters. No Greek terms. The tone matches the card (wry or warm per ACC-07), and the note takes no side that the card's existing sources do not already back.
- **D-12:** BIB-06 audit covers all prose: plain answers, Go deeper bodies and quiz options. Wording that echoes one translation is rewritten as neutral paraphrase, or moved into a verse block that switches with the picker. The one inline verse quote (`{ quote: 'bsb-romans-9-16' }`, `src/content/questions.js:1658`) switches with the picker. A test flags known translation-specific phrases in prose. Known spots from the scout: `src/content/questions.js:1854` (Acts 13:48 paraphrased as "appointed for eternal life"), `src/content/questions.js:3840` ("The Bible says God wants everyone to be saved"). The audit should find any others.
- **D-13:** The user approves the wording changes on one short blocking sign-off sheet in the phase folder: each rewritten sentence before and after, the three difference notes, and the offline note (D-16). Same pattern as the Phase 4 and 5 card sign-offs.

### Offline notice and links
- **D-14:** "Ready to play offline" appears once per device, when the service worker finishes caching everything: a small one-line note on whichever screen is showing (setup or play), announced politely to screen readers, fading after a few seconds or on tap, never covering the board or a card. A `ppp:` key records that it was shown.
- **D-15:** While offline, external links (read in context, the "(NET)" label link, netbible.org and other credits links) stay tappable and show "(needs internet)" beside them; the label goes away when the connection returns. Verse text and its translation label are never hidden.
- **D-16:** The offline note states the plain fact first, then a light joke in the game's voice (for example "Ready to play offline. The road no longer depends on the Wi-Fi."). It is checked against the copy rules (fatalism ban, banned phrases, ACC-06/07) and goes on the D-13 sign-off sheet.

### Release and process
- **D-17:** Phase 6.1 is pushed first, separately, behind its own go-ahead (after its open WR-01, `src/board3d/Board3D.jsx:241` missing `.catch`, is fixed), so the 3D road is live and proven before translations land. Phase 7 planning can proceed now; Phase 7's release comes after 6.1 is live.
- **D-18:** Phase 7 ships with one push at the end, behind the user's explicit go-ahead, after a look sign-off (Phase 6 D-24 pattern) covering the picker on setup and in Settings, the credits panel, a card verse in each translation, a difference note, the offline note and the offline link label, in normal and Large text. Verification includes the two-deploy update check (docs/PWA.md) and an offline check of every question, all four verse stores and the credits panel.
- **D-19:** No model pin. The UI contract, researcher, planner and executors run on the models the GSD config gives them (as Phase 6.1 D-20).
- **D-20:** Claude does all testing. Checks Claude cannot run (real iPhone, iOS installed mode in airplane mode, physical devices) are dropped, not handed to the user (project memory, 2026-12-05).

### Amendment 2026-12-18 (UI-SPEC checker block, Research Open Question 1)
- **D-21:** Drop ESV text. Crossway's terms say ESV text may not be used, accessed or processed by an AI system, and Claude does all testing (D-20), so no ESV verse text is fetched, stored, shipped or checked. The game ships BSB, KJV and NET verse text. ESV becomes a "read on esv.org" link-out only (no stored verses). This overrides D-01 (no ESV API fetch or key), D-02 and D-04 (stores and caps cover three translations; NET still held to the ESV-style caps as policy), D-05 (the picker has three buttons: BSB, KJV, NET), D-07 (the credits panel has no ESV notice section), D-08 (the verified esv.org chapter pattern serves the link-out; where it appears is the UI-SPEC's choice, marked as a default to review), and D-10 (difference notes name BSB, KJV and NET only). User choice at /gsd-ui-phase 7, 2026-12-18.

### Amendment 2026-12-19 (plan-checker warnings, Research Open Question 3 and UI-SPEC default 8)
- **D-22:** BSB "Read in context" links go to the Bible Hub chapter page, `https://biblehub.com/bsb/<book_slug>/<chapter>.htm` (for example `https://biblehub.com/bsb/romans/9.htm`). berean.bible has no chapter pages, so this overrides D-08's "Berean Bible's site" for the chapter link; berean.bible stays in the BSB credits. User choice at /gsd-plan-phase 7, 2026-12-19.
- **D-23:** The ESV link-out is one "Read the ESV on esv.org" link in the credits panel to the home page, `https://www.esv.org/`. No per-verse ESV link. This settles where D-21's link-out appears. User choice at /gsd-plan-phase 7, 2026-12-19.

### Claude's Discretion
- Whether verse stores are statically imported or split per translation, as long as all four are in the precache (the workbox glob `**/*.{js,css,html,woff2}` already takes every built `.js` file).
- How the four EB Garamond woff2 files that docs/PWA.md reports missing from the precache are brought in.
- Exact storage key names under `ppp:` and the shape of the stores (follow `src/ui/graphicsStore.js` / `src/ui/settingsStore.js`).
- How the offline state is detected (`navigator.onLine` plus online/offline events, or similar) and how the "caching finished" moment is detected (vite-plugin-pwa's `onOfflineReady` is the obvious hook; `src/pwa/updates.js:29` does not pass it today).
- Exact UI wording of the picker label, helper line, credits link and "(needs internet)" label, under the copy rules.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Scope and requirements
- `.planning/ROADMAP.md` (Phase 7 section) — goal, four success criteria, notes (ESV commentary-clause reading, NET held to ESV caps as policy, KJV Crown patent and NET caps still unverified)
- `.planning/REQUIREMENTS.md` — BIB-01 to BIB-06 (lines 75 to 80), PWA-03 and PWA-05 (lines 25, 27), V2-02 parallel view deferred (line 98), out-of-scope table (line 100 on)
- `.planning/PROJECT.md` — licensing and accuracy constraints, key decision "Ship ESV on our reading of the commentary clause"

### Research
- `.planning/research/ARCHITECTURE.md` — translation registry shape (`translations.js`), per-translation verse files, `useSettings` persistence with try/catch and validation, "do not put translation in game state", license-cap test design
- `.planning/research/FEATURES.md` §C — translation selector UX precedents, known divergent verses (Acts 13:48, Rom 9:22, 1 Tim 2:4, Eph 1:5)
- `.planning/research/PITFALLS.md` — translation drift and licensing pitfalls
- `.planning/research/STACK.md` — vite-plugin-pwa and workbox versions and config

### Offline and service worker
- `docs/PWA.md` — standing rules (never rename `sw.js`; `ppp:` keys; `cleanupOutdatedCaches`; `registerType: 'prompt'`; test with build + preview), the stored-preference sections, the two-deploy check, and the note that 4 EB Garamond woff2 files are missing from the precache
- `vite.config.js:45-46` — workbox precache glob

### Prior phase decisions
- `.planning/phases/04-hard-questions-on-the-special-spaces/04-CONTEXT.md` — D-08 (one key verse in full per card), D-10 (read-in-context links arrive with BIB-02)
- `.planning/phases/06-phone-and-projector-play/06-CONTEXT.md` — D-15 (translation menu shares the Settings button), D-18 (Large text persistence moves to Phase 7), D-21 (namespaced, validated storage), D-24 and D-25 (sign-off sheet, one push)
- `.planning/phases/06.1-the-cinematic-road/06.1-CONTEXT.md` — D-14 (Settings sheet holds Quiz, Large text, Sound, Graphics), D-18 and D-19 (sign-off, release), D-20 (no model pin)
- `.planning/phases/06.1-the-cinematic-road/06.1-REVIEW-DISPOSITION.md` — WR-01 to fix before the 6.1 push (D-17)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/content/questions.js`: `SOURCES.bsb` (`{ label: '', suffix: '(BSB)' }`) and `CITES` records with `src: 'bsb'`, `loc`, optional `quote`. 103 BSB records, 57 with quoted text, 99 distinct references. `citeLabel` builds the visible label. Verse blocks are referenced by `card.deeper.verse` (58 uses).
- `src/QuestionCard.jsx:98` `segments()` renders string, `{ cite }` and `{ quote }` segments; `:280-283` renders the Go deeper verse block (`verse.quote` plus `citeLabel`). These are the render points that become translation-aware.
- `src/layout/controls.jsx:80` `graphicsControl`: the four-button pattern to reuse for the picker.
- `src/ui/graphicsStore.js` (`ppp:graphics`), `src/ui/settingsStore.js` (`ppp:sound`), `src/ui/namesStore.js` (`ppp:names`): validated localStorage stores with in-memory fallback; the model for translation, Large text and offline-note-shown stores. Singletons live in `src/ui/store.js`.
- `src/pwa/startHandoff.js` (`ppp:start-after-update`): already carries Large text across an update reload.
- `src/pwa/updates.js:28-44`: `registerSW` options; the place to add an offline-ready callback.

### Established Patterns
- Copy lives in `src/content/copy.js` (`SETTINGS`, `GRAPHICS`, `QUESTION_UI`, ...) and copy-ownership tests forbid spelling owned phrases elsewhere (Phase 6 06-03), including in comments.
- Content gates in `src/content/*.test.js` (verify, sourceScan, signoff) check quotes against stored source texts; the new verse cross-check and wording tests should sit beside them.
- Every quote is one atomic record with its source, so words and citation cannot drift (Phase 4).

### Integration Points
- Setup screen (`src/layout/setupScreen.jsx`) and Settings sheet (`src/layout/playScreen.jsx:198-210`) gain the picker and the credits link.
- Question card verse rendering and the Romans 9:16 inline quote read the current translation.
- App view state (beside Large text and Quiz) holds the translation; Large text gains persistence.

</code_context>

<specifics>
## Specific Ideas

- Example difference note shape: 'Acts 13:48: "appointed" in BSB, ESV and NET; "ordained" in KJV', followed by one plain sentence on why it matters.
- Example offline note: "Ready to play offline. The road no longer depends on the Wi-Fi."
- NET as default was the user's own choice, typed in over the BSB recommendation.

</specifics>

<deferred>
## Deferred Ideas

- Parallel verse view (V2-02) and read-aloud (V2-01) stay in v2.

</deferred>

---

*Phase: 07-your-translation-even-offline*
*Context gathered: 2026-12-16*
