# Phase 06: UI Review

**Audited:** 2026-12-07
**Baseline:** 06-UI-SPEC.md (status approved, amended 2026-12-07 for user decisions 1A and 2A) plus the D-24 sign-off answers in 06-SIGNOFF.md ("approve", 2026-12-07)
**Screenshots:** not captured in this run (no dev server started, per audit constraints). Visual evidence is the 40 committed images in `signoff/` (phone 390x844 and 1920x1080, Large text off and on, plus a compact handoff at 844x390), generated from the production build. Pictures were read directly for the findings marked "(image)".
**Interaction captures:** off (`interaction_capture: false`). Interaction findings are code-derived.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Contract strings all present and matched; 8 lines in `src/content/copy.js` still use em-dashes, against the contract's own "no em-dashes" rule |
| 2. Visuals | 3/4 | Clear focal deck and board; the compact handoff Sound button sits over the "Last turn" line, and the wide journal shows no lines with Large text at 1920x1080 |
| 3. Color | 3/4 | Palette, reserved accent list and contrast pairs are followed and tested; literal colors still live outside `src/ui/tokens.js` in layout components |
| 4. Typography | 4/4 | Four sizes and two weights (400, 700) on all HTML text; no 600 or bold-italic found in the play and setup screens |
| 5. Spacing | 3/4 | Scale mostly honored through `u()`; two off-scale gaps (`rowGap u(2)`, letter-spacing `u(1)` on the card), and the wide panel overflows under Large text |
| 6. Experience Design | 3/4 | Strong state, motion, sound and Large text coverage; keyboard focus is dropped after Draw and Pass to, and sound can stay dead after an iOS interruption |

**Overall: 19/24**

No pillar scored 1. No finding was found that stops a player from finishing a turn or a game, so no BLOCKER is recorded. Several WARNINGs are items the user accepted at sign-off (Q16, Q19). They are still listed here because the contract's own expectation was not met, and the user may want them tracked.

---

## Top 3 Priority Fixes

1. **Keyboard focus falls to the page after Draw and after Pass to** (WR-01 in `06-REVIEW.md`, still open). The focused Draw button is unmounted when the card is drawn, and the Pass-to button is unmounted on Pass, so focus goes to `document.body`. A keyboard or switch user has to Tab through the board viewport, Sound, Settings and Journal before reaching "Pass to". Fix: give the Pass-to button an id (`pass-turn`), focus it after DRAW when the turn moves to "next", and focus `#draw-card` after NEXT when no handoff or question card is due. Affects the Experience Design pillar and the UI-SPEC "Focus" row (06-UI-SPEC.md:546).

2. **The wide side panel leaves no visible journal at 1920x1080 with Large text.** (image: `signoff/32-journal-projector-large.jpg`; sign-off Q16.) The journal title is cut at the fold and zero lines show without scrolling the panel, against the UI-SPEC expectation of about two lines (06-UI-SPEC.md:311-313, 720). Fix: give the journal a guaranteed minimum height by moving the "Last turn" recap into the action area, or let the standings compact to one line per pilgrim with Large text. Either change needs a new sign-off, since the user accepted the current state.

3. **The compact handoff's Sound button covers the "Last turn" recap, and Large text content scrolls under it.** (image: `signoff/27-handoff-phoneWide-normal.jpg`; sign-off Q19, waived as WINDOWS entry 12.) The button sits 8u from the top edge and the centered content has no top clearance. Fix: start the handoff content below the button by the same 60u rule the wide cards use (06-UI-SPEC.md:394), or pad the top of the handoff block in compact density.

Also high priority, though outside the top three: WR-02 in `06-REVIEW.md` (sound never resumes after an iOS "interrupted" audio context; `src/ui/sound.js:227` and `:247`). It is a game-feel failure that lasts until reload.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Matches the contract:
- Pass-to label, handoff heading, "Tap to see the board.", "Last turn", "Journal", "Pilgrims", "Trapped: needs {color}", "Back to the board", "Settings", "Large text", "Sound", and the bonus floater all match 06-UI-SPEC.md Copywriting Contract and the "New wording" table in 06-SIGNOFF.md (`src/content/copy.js:167-173`, plus the `PLAY` and `SETTINGS` groups).
- No generic labels ("Submit", "OK", "Cancel", "Save", "Click here") are used as button text. "Submit to Providence" is the approved, unchanged CTA sub-line.
- No empty-state or error-state strings appear, which matches the contract (none are needed).

Deviations:
- **WARNING:** the contract says "no em-dashes" (06-UI-SPEC.md:558), but `src/content/copy.js` has 8 lines containing an em-dash, including lines 12, 39, 75, 77, 86, 89 and 104 (for example, `'Total Depravity , in Adam all die.'` at line 12 and the journal line at line 75). The user accepted line 75 by name ("stays unchanged", 06-SIGNOFF.md Reply), but the other lines were not addressed. Fix: either record an explicit copy exception for all of them, or replace the dashes with periods, semicolons or parentheses in a follow-up. The contract also says "Existing strings are not reworded in this phase", so this is a decision for the user.
- **WARNING (minor):** in the wide full-density turn message, the prefix "Pass to {name}." is followed by the reducer's own "{name}, the road awaits." (image: `signoff/31-journal-projector-normal.jpg` context; `src/ui/turnView.js` owns the reducer copy). The result reads "Pass to Christian. Christian, the road awaits." The name appears twice in one line. This follows the approved decision, but it is a candidate for a shorter prefix.

### Pillar 2: Visuals (3/4)

Strengths (image: `signoff/05-deck-phone-normal.jpg`, `signoff/07-deck-projector-normal.jpg`):
- The gold-bordered deck is the single focal point while the game waits for a draw. The contract's "one gold-filled control on screen" rule holds in the pictures.
- Chips and standings show who is active with a 2px gold ring and `aria-current`. Trapped pilgrims carry a dot plus words (`src/layout/playScreen.jsx:70-71`).
- Icon-only controls have accessible names: Sound (`src/layout/SoundButton.jsx:43`) and Settings (`src/layout/playScreen.jsx:88`).

Deviations:
- **WARNING:** compact handoff Sound overlap (`signoff/27-handoff-phoneWide-normal.jpg`, `signoff/28-handoff-phoneWide-large.jpg`). The Sound button covers "Last turn" at rest. With Large text the content is taller than the window, and "Christian: Yellow to #3" passes under the button while scrolling. The user waived this (sign-off Q19), so it is a known limit.
- **WARNING:** wide journal with Large text (`signoff/32-journal-projector-large.jpg`). The journal header is cut at the bottom edge and no lines show. This is the Q16 limit the user accepted, and it is well short of the "about two lines" expectation in 06-UI-SPEC.md:720.

### Pillar 3: Color (3/4)

Followed:
- Palette matches the contract: BG `#0a0608`, SURFACE `#1a0e16`, gold accent `#daa520`, TEXT `#f0e6d3`, TEXT_MUTED `#9a8a7a`, MESSAGE `#c4a85a` (`src/ui/tokens.js`).
- `#c4a85a` is used only for the turn message and the setup epigraph (`src/layout/playScreen.jsx:40`, `src/layout/setupScreen.jsx:82`), as the harness requires.
- None of the retired text colors (`#3a2a1a`, `#6a5a4a`, `#c0392b` and others) appear in layout code. `RETIRED_TEXT_COLORS` is defined in `src/ui/tokens.js:194`.
- Contrast pairs are exported as data and tested (`src/ui/contrast.test.js`, `src/ui/tokens.test.js`).
- Accent is used on the reserved list only (deck border, "Draw Card", uppercase section labels, the on-state of switches, the active chip ring, the single primary button). Secondary buttons are transparent with a TEXT_MUTED border (image: `signoff/33-settings-phone-normal.jpg`).

Deviations:
- **WARNING:** literal colors appear in layout components, which the contract says must live in the tokens module (06-UI-SPEC.md:45): `#0a0a0a` in the drawn-card gradient (`src/layout/CardView.jsx:57`; the spec itself names this value, so the fix is to move it into tokens); `#ffffff` for the disc ring (`src/layout/Handoff.jsx:85`); `#1a0e16` and `#daa520` in `src/QuestionMarker.jsx:16-17`. These are non-text marks and the spec allows them, but a token keeps the color scan honest.
- Board art uses many literal colors (`src/layout/SVGBoard.jsx:107-294`). The contract exempts board art, so this is noted, not scored against.

### Pillar 4: Typography (4/4)

- Only 400 and 700 weights appear in layout code (`fontWeight` grep across `src/**/*.jsx`). No 600 on HTML text, which the contract requires.
- Sizes come from the four `SIZE` tokens (body, label, heading, display). No raw pixel font size was found outside the board SVG.
- Roles match the role map: setup title and "Pass to" heading at Display 700 (`src/layout/setupScreen.jsx:49`, `src/layout/Handoff.jsx:34`); END title at Heading (`src/layout/playScreen.jsx:47`); turn message at Body italic (`src/layout/playScreen.jsx:40`); journal lines at Label (`src/layout/playScreen.jsx:213`).
- Uppercase with letter-spacing is limited to the roles the contract lists.

Note: the approved contract's line-height values (1.5 body, 1.4 label, 1.2 heading) are followed in the inline styles above.

### Pillar 5: Spacing (3/4)

Followed: spacing comes from `u()` and `t()` helpers, and the great majority of values are multiples of 4 (for example `u(8)`, `u(16)`, `u(24)`, `u(48)`, `u(96)`, `u(340)`, `u(480)`, `u(1120)`).

Deviations:
- **WARNING (minor):** `src/layout/playScreen.jsx:66` uses `rowGap: u(2)` in the chip and standings grid. 2u is not on the 4-multiple scale (06-UI-SPEC.md:91-116).
- **WARNING (minor):** `src/QuestionCard.jsx:243` and `:275` use `letterSpacing: u(1)` on uppercase labels. The contract's uppercase rule is 2u (06-UI-SPEC.md:142). The card is inherited from Phases 4 and 5, but its shell was restyled in this phase.
- **WARNING:** with Large text, the wide side panel runs out of height at 16:9 (sign-off Q16). The fixed parts (standings with a trapped line, message, deck, recap) take the space the journal needs. The contract called this a "known tight case" (06-UI-SPEC.md:313), and it is worse in the shipped picture than the contract described.
- Borders and focus rings are correctly held at 1px and 2px outside the scale.

### Pillar 6: Experience Design (3/4)

Strengths:
- Every state from the contract is implemented: deck, drawn card with Pass to, question card, quiz pick and reveal, handoff with recap, Journal sheet, Settings sheet, end screen.
- The handoff tap guard is implemented and documented (`src/layout/Handoff.jsx:11-13`).
- Reduced motion is handled in CSS and JS (`src/app.css`, `src/ui/motion.js`), and there is no `Math.random` under `src/`.
- Sound is muted by a remembered switch read back strictly from storage, and it is absent when Web Audio is missing (06-UI-SPEC.md:506-507).
- Large text carries through Play Again and the update handoff (D-18).
- Focus ring is global (`src/app.css:9`) and dialogs are real `<dialog>` elements with Escape rules as specified.

Deviations:
- **WARNING:** focus is lost after Draw and after Pass to (WR-01 in `06-REVIEW.md`, open). The UI-SPEC focus rules (06-UI-SPEC.md:546) say focus moves to the deck after the handoff and stays on a usable control otherwise; after Draw, focus is on `document.body`.
- **WARNING:** sound does not resume after an iOS "interrupted" audio context (WR-02 in `06-REVIEW.md`, open; `src/ui/sound.js:227`, `:247`). Every later tap is a silent no-op until reload.
- **WARNING (accepted):** the compact handoff's Sound button overlaps its own content (see Pillar 2). The contract said the handoff Sound button sits top right "as on every modal surface" (06-UI-SPEC.md:412), but it did not account for the centered content underneath.
- Not a defect, but noted: `src/app.css:5` sets `touch-action: manipulation` on the body. The contract lists only `overscroll-behavior` and `-webkit-text-size-adjust` for the body (06-UI-SPEC.md:48), and the board's `touch-action: pinch-zoom` is set correctly in `src/layout/BoardViewport.jsx:174`.

---

## Contract Coverage Summary

| Check | Result |
|-------|--------|
| Breakpoint `(orientation: landscape) and (min-width: 700px)` | Implemented as specified (06-UI-SPEC.md:81) |
| Four type sizes, two weights | Met in layout code |
| `viewport-fit=cover`, no `user-scalable=no` | Met (`index.html:6`) |
| 60/30/10 palette | Met; gold stays on the reserved list |
| Contrast pairs tested at 4.5:1 | Met by test (`src/ui/contrast.test.js`) |
| Board labels: dark halo, sizes unchanged | Met (signoff Q11, images 07, 08) |
| Handoff in compact density, not wide full | Met (signoff Q1, Q5) |
| "Pass to {name}" in both layouts | Met (image 09, 11) |
| Em-dash-free copy | Not met (8 lines in `src/content/copy.js`) |
| Journal readable with Large text on wide 16:9 | Not met (Q16, accepted) |
| Handoff Sound button clear of content | Not met (Q19, accepted) |

---

## Files Audited

Read in full:
- `.planning/phases/06-phone-and-projector-play/06-UI-SPEC.md`
- `.planning/phases/06-phone-and-projector-play/06-SIGNOFF.md`
- `.planning/phases/06-phone-and-projector-play/06-REVIEW.md` (summary, warnings and the list of info items)
- `.planning/phases/06-phone-and-projector-play/06-REVIEW-DISPOSITION.md`
- Images read directly: `signoff/05-deck-phone-normal.jpg`, `signoff/06-deck-phone-large.jpg`, `signoff/27-handoff-phoneWide-normal.jpg`, `signoff/32-journal-projector-large.jpg`

Source files grepped and checked (line references above):
- `src/content/copy.js`
- `src/layout/playScreen.jsx`, `src/layout/CardView.jsx`, `src/layout/Handoff.jsx`, `src/layout/controls.jsx`, `src/layout/setupScreen.jsx`, `src/layout/SoundButton.jsx`, `src/layout/BoardViewport.jsx`, `src/layout/SVGBoard.jsx`
- `src/QuestionCard.jsx`, `src/QuestionMarker.jsx`
- `src/ui/tokens.js`, `src/ui/sound.js`, `src/ui/motion.js`, `src/ui/contrast.test.js`, `src/ui/tokens.test.js`
- `src/app.css`, `index.html`

Not read or not verified in this run: the other 25 PLAN and SUMMARY files were not opened individually; the screenshots other than the four listed were not opened; `.planning/WINDOWS.md` (cited by the sign-off) was not opened.
