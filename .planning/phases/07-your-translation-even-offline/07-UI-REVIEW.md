# Phase 07 - UI Review

**Audited:** 2026-12-20
**Baseline:** 07-UI-SPEC.md (approved 2026-12-19, revision 2) plus 06.1-UI-SPEC.md as carried baseline
**Screenshots:** not captured in this run (no dev server started). Evidence used: the approved D-18 sign-off set in `signoff/` (64 pictures from the production build, 07-SIGNOFF.md, approved 2026-12-20). Visual findings below cite pictures 01 and 23 as inspected.
**Interaction captures:** off (workflow.ui_interaction_capture is false). Experience Design findings are code-derived.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Phase 7 strings are in copy.js and match the contract; pre-existing game strings still use em-dashes, which the carried copy rule forbids |
| 2. Visuals | 3/4 | Board labels show through the Go deeper card and dialog backing; Graphics row leaves a lone "Classic" button on phone setup |
| 3. Color | 3/4 | Palette and tokens hold, but three tint/track colors are literal rgba values in controls.jsx outside tokens.js |
| 4. Typography | 4/4 | Only the four `SIZE` tokens and weights 400 and 700 are used in the Phase 7 files |
| 5. Spacing | 3/4 | Letter-spacing 1u and 2u sit outside the spacing scale (flagged by the checker); inherited Graphics wrapper keeps u(12) |
| 6. Experience Design | 3/4 | Offline label, credits stacking, one-time note and picker state are implemented; several backstop claims were not re-run here |

**Overall: 19/24**

---

## Top 3 Priority Fixes

1. **Board artwork and labels show through the Go deeper card and sheet backing** - the text "Christian -> space #14: a wayside question" and the "Wayside Question" title are faintly visible behind the verse block in 23-verse-bsb-phone-normal.jpg, and a blue strip shows at the top edge of the sheet - reading contrast is still fine, but the card looks unfinished and the backing reads as not opaque - Check the sheet and card backing alpha (CARD is specified at 0.94; confirm the rendered backdrop is the one the contract names) and add an opaque or near-opaque backing behind the Go deeper region.
2. **Graphics control wraps 3 plus 1 on phone setup** - the lone "Classic" button sits alone on a second row in 01-setup-phone-normal.jpg, an orphan that the Phase 7 picker was designed to avoid - This predates Phase 7 (6.1 Graphics rule) but sits directly above the new translation block - Change the Graphics group to a 2x2 or 4-column grid on phone, or use the same fixed-column rule the picker uses.
3. **Literal colors and em-dashes outside the contract** - `src/layout/controls.jsx:13-15` defines SELECTED_TINT, OFF_TRACK and GRAPHICS_TINT as rgba literals, and `src/content/copy.js:39,75,77,86` contains em-dashes in authored strings, which the carried copy rule forbids - Move the tints to `src/ui/tokens.js` and replace the em-dashes with periods, semicolons or parentheses, then rerun the copy-ownership and style-scan tests.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)
- Verified in code: picker label, helper, credits title, section headings, "(needs internet)", "Read in context", difference heading and offline note are all sourced from copy.js and BIBLE exports (`src/layout/CreditsSheet.jsx:56` uses `BIBLE.credits.esvSentence`).
- Verified in sign-off: the wording was approved on 07-WORDING-SIGNOFF.md.
- Finding (WARNING): em-dashes in authored strings, `src/content/copy.js:39` ("Common grace — rain on just and unjust."), `:75`, `:77`, `:86`. These are Phase 3 to 6 strings, but the contract's copy rules (carried from Phases 3 to 6.1) forbid em-dashes. Not introduced by Phase 7, so not scored against it alone, but it lowers the pillar.
- Verse text is correctly exempt (contract Typography rules).

### Pillar 2: Visuals (3/4)
- Strong: one primary anchor per surface, picker selected state is distinct (2px ACCENT border plus tint, 01 and 23 confirm), verse block keeps its 4u ACCENT rule, "Read in context" is an underlined TEXT row at 44u.
- Finding (WARNING): in 23-verse-bsb-phone-normal.jpg, board text ("Christian -> space #14", "Wayside Question", "Double Bike" lines) shows faintly through the Go deeper card and the sheet top edge. The contract calls the card backing CARD at 0.94 alpha; the visible bleed suggests the rendered layer is more transparent than specified.
- Finding (WARNING): in 01-setup-phone-normal.jpg, the Graphics picker leaves "Classic" alone on a second row. Pre-existing from 6.1, visible on the Phase 7 screen.
- Icon-only controls (Sound, Settings) have accessible names per the Phase 6 rules (not re-verified here).

### Pillar 3: Color (3/4)
- Verified: no new palette entry; accent is limited to the listed reserved items; links are TEXT with underline (contract Q12 approved).
- Finding (WARNING): `src/layout/controls.jsx:13` `SELECTED_TINT = "rgba(218,165,32,0.2)"`, `:14` `OFF_TRACK`, `:15` `GRAPHICS_TINT = "rgba(218,165,32,0.14)"`. Literal color values live outside `src/ui/tokens.js`; the contract's style scan is meant to catch these. The picker reuses GRAPHICS_TINT, so the new control inherits the literal.
- Contrast pairs cited in the contract are existing ids; not re-computed here.

### Pillar 4: Typography (4/4)
- Grep of the Phase 7 files (CreditsSheet, OfflineNote, NeedsInternet, controls, QuestionCard) shows fontWeight values only 400 and 700. Font sizes come from `SIZE.label`, `SIZE_BODY` and `SIZE_HEADING` tokens; no literal size found in the new components.
- Screenshots show the four-size hierarchy holding at 390 by 844 (01, 23).

### Pillar 5: Spacing (3/4)
- Finding (WARNING): letter-spacing `u(1)` and `u(2)` are used on headings and labels (`src/layout/CreditsSheet.jsx:19`, `src/QuestionCard.jsx:262,406,438`). They are tracking values outside the spacing scale; the checker flagged this as non-blocking. A named tracking token would close it.
- Finding (WARNING): the Settings translation wrapper correctly uses u(16) per the contract (integration constraint 7), but the Graphics wrapper above keeps the inherited `u(12)` at `src/layout/playScreen.jsx:209`. Left as shipped per the contract; a later tidy is recommended.
- Otherwise the 16u and 24u gaps in the setup block and the 8u gaps in the verse block match the scale.

### Pillar 6: Experience Design (3/4)
- Implemented and evidenced: picker `aria-pressed` group with three buttons (23 and 01 show the pressed state), credits sheet stacking (signoff 19 to 22), offline note as a non-focusable pill with a `role="status"` region (`src/layout/OfflineNote.jsx`, `aria-hidden` on the pill), "(needs internet)" component (`src/layout/NeedsInternet.jsx:11`), and external links use `target="_blank" rel="noopener noreferrer"` (`src/QuestionCard.jsx:124`).
- Empty, error and loading states are covered by the contract's rules (fallback to NET, bare citation for a missing verse, no-note-until-ready).
- Caveat: the contract lists several backstop checks (320 by 568 overflow, offline e2e, contrast walker at High tier, camera unchanged during the note). These were recorded as backstops in the contract and the sign-off set; this review did not re-run them, so the score is not raised above 3.
- Finding: the offline "(needs internet)" label appears twice on a NET verse block while offline. This is intended by the contract (Q10 approved), but it is repetitive on a 320px screen.

---

## Registry Safety

Not applicable. components.json is absent (`shadcn_initialized: false`) and the contract lists no third-party registries.

---

## Files Audited

- .planning/phases/07-your-translation-even-offline/07-UI-SPEC.md
- .planning/phases/07-your-translation-even-offline/07-SIGNOFF.md
- .planning/phases/07-your-translation-even-offline/signoff/01-setup-phone-normal.jpg (viewed)
- .planning/phases/07-your-translation-even-offline/signoff/23-verse-bsb-phone-normal.jpg (viewed)
- src/layout/CreditsSheet.jsx, src/layout/OfflineNote.jsx, src/layout/NeedsInternet.jsx, src/layout/controls.jsx, src/layout/playScreen.jsx, src/layout/Sheet.jsx
- src/QuestionCard.jsx
- src/content/copy.js
- src/ui/translationStore.js, src/ui/largeTextStore.js, src/ui/offlineNoteStore.js (storage keys confirmed: ppp:translation, ppp:large, ppp:offline-note)
