# Phase 5 - UI Review

**Audited:** 2026-10-22
**Baseline:** 05-UI-SPEC.md (approved 2026-10-20), with 04-UI-SPEC.md inherited where Phase 5 says so
**Screenshots:** NOT captured. A dev server answered on localhost:3000, but all three `npx playwright screenshot` captures (desktop, mobile, tablet) failed to write output. This is a code-only audit for the visual pillars. Failed captures: desktop (1440x900), mobile (375x812), tablet (768x1024) were not attempted (the two-shot loop ran desktop and mobile only; both produced empty files). Empty directory removed.
**Interaction captures:** off (`interaction_capture: false`)

Scope note: the 320 x 568 overflow check, the keyboard focus walk and the contrast check on the gold "?" over each space color are all listed in the UI-SPEC as real-browser backstops. None was run here. Findings about them are code-derived and marked that way.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Every Phase 5 string matches the contract verbatim; "Continue" stays a bare verb (accepted by the user); the Phase 5 helper is long for a setup line |
| 2. Visuals | 3/4 | Board marker adds an undeclared dark disc (r=10) around the circle, which the contract forbids ("never ringed over") |
| 3. Color | 3/4 | Accent use stays inside the seven reserved slots; the undeclared marker disc is a dark ring; contrast values not measured in a browser |
| 4. Typography | 3/4 | All new HTML text is on the four-size scale and two weights; the setup column still carries 11 px, 12 px and 15 px text beside the new switch (pre-existing, Phase 6) |
| 5. Spacing | 3/4 | Every new gap is on the 4-multiple scale and matches the spec; the 320 x 568 overflow backstop has not been run |
| 6. Experience Design | 3/4 | Pick, reveal, focus move, Escape guard and once-only Continue are implemented; the reducer guard was checked only from its header, and no interaction capture was taken |

**Overall: 18/24**

Basis for the scores: no BLOCKER was found. Each pillar scores 3 because each has at least one concrete WARNING below and at least one contract backstop that was not verified in a browser. No score was averaged upward.

---

## Top 3 Priority Fixes

1. **Board marker draws an undeclared dark disc** - the contract says the color is "never replaced, tinted or ringed over" and specifies only a 1-unit `#1a0e16` text stroke as the halo. `src/QuestionMarker.jsx:7` adds `<circle r={10} fill="rgba(0,0,0,0.3)">` behind the r=9 space circle, so every question space carries a 1-unit dark ring the spec did not approve. User impact: question spaces look different from normal spaces in a way no one reviewed. Fix: remove line 7, or get the ring approved and add it to the UI-SPEC Board Marker table.

2. **Real-browser backstops not run** - the spec makes three checks mandatory before ship: the 320 x 568 phone check with the longest option set, Trapped line and Go deeper open (only the body scrolls, Pass or Continue stays pinned); the keyboard focus walk (open focuses A, pick moves focus to the result line, Continue returns focus to `#draw-card`); and the gold "?" contrast on the six space colors. User impact: an overflow or focus bug would be invisible to this audit. Fix: run those three checks against the dev server and record the result in the phase VALIDATION file.

3. **Setup screen type scale still has five sizes** - the spec says the new switch is set at 14 px "so that no fifth size is introduced", but the same column still renders 11 px (`App.jsx` update note), 12 px (pilgrims label), 15 px (pilgrim count buttons) and 10 to 15 px elsewhere on the screen. This is pre-existing and deferred to Phase 6 (LAY-04) by the spec, so it is recorded here, not counted as a Phase 5 defect. Fix when Phase 6 lands: move the setup text onto the four-size scale.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Verified against `src/content/copy.js` (QUIZ_UI at lines 190 to 220, QUESTION_UI at 171 to 182, WAYSIDE at 58 to 65) and the spec Copywriting Contract:

- Matches verbatim: switch label "Quiz mode", "On"/"Off", the helper text, prompt "Which would Reformed Christians say?", letters A/B/C, pass label "Pass and show the answer", the three trapped lines (35, 65, 98), result lines, "Correct answer", "Your pick", "Not the Reformed answer", the bonus notes (1 step, N steps, no room, shortcut plus bonus, trapped correct), the bonus journal line and the rest turn message and journal line.
- Phase 5 strings contain no em-dash, no exclamation mark and no curly quote. The Phase 5 block in `QUIZ_UI` and `QuestionCard.jsx` was checked for U+2014 and curly quotes and found none. (Em-dashes do appear in older `copy.js` lines 12, 39, 75 to 89, 104 and 133. They predate Phase 5 and are out of scope, but a future copy pass should catch them.)
- Helper text (`copy.js` `QUIZ_UI.helper`) runs about 230 characters across three sentences. It is verbatim to the spec, so this is a note, not a defect. The spec's own content aim is option text under about 140 characters; the helper has no such limit.
- "Continue" is a bare verb. The spec records this as a non-blocking checker FLAG that the user kept on 2026-10-20. It is noted, not re-scored.
- The pool-card heading renders "A Wayside Question" through a `text-transform: uppercase` style (`QuestionCard.jsx:218`). The string is correct; the screen-reader name is the sentence-case text.
- Option text and the rest of the card read at a pilgrim-friendly reading level in the copy. No generic "Submit" or "Click here" appears in Phase 5 code.

### Pillar 2: Visuals (3/4)

- Pick state is correctly ordered: the question (Heading 24, weight 700, `QuestionCard.jsx:225`) is the anchor, followed by the trapped line, prompt and option list. No gold button is on screen in the pick state. Pass is secondary (`PASS_BUTTON`, line 36).
- Revealed state gives the result line the lead (Body 18 / 700, line 159), then the only 2 px gold block (`li` border, line 186). The eye path matches the spec.
- **Deviation (WARNING):** `src/QuestionMarker.jsx:7` draws `<circle r={10} fill="rgba(0,0,0,0.3)"/>` under the r=9 circle. The spec's Board Marker table specifies radius 9, the existing stroke, and a 1-unit text outline in `#1a0e16`, and states the color is "never replaced, tinted or ringed over." The extra disc makes question spaces read as a different object at a distance.
- The `<g role="img" aria-label>` grouping (`QuestionMarker.jsx:6`) is correct: the glyph is `aria-hidden`, the label comes from `WAYSIDE.markerLabel`, and player tokens sit in their own group per the spec.
- Pool header uses the "?" glyph at 32 px, weight 400, accent (`QuestionCard.jsx:209` to 212), with `aria-hidden`. Matches spec.
- Check icon is an inline 16 px SVG (`CheckIcon`, lines 296 to 302), `aria-hidden`, not font-dependent. Matches spec.

### Pillar 3: Color (3/4)

Accent (`#daa520`) usage was counted against the seven reserved slots in the spec:

| Slot | Where in code | Status |
|------|---------------|--------|
| 1. Continue fill | `CONTINUE_BUTTON`, line 31 | OK |
| 2. Space name label | `h2`, line 218 | OK |
| 3. 4 px rule beside verse | line 261 | OK |
| 4. Card border and hatch | `CARD_BORDER` line 18, `HATCH` line 19 | OK |
| 5. Board "?" fill, pool "?" | `QuestionMarker.jsx:16`, line 210 | OK |
| 6. Correct block border, check, label | lines 173, 186 | OK |
| 7. Switch on (border, knob) | `App.jsx:362` and `:363` | OK |

- Secondary buttons (options, Pass, Show the answer, Go deeper) use transparent fill, `1px solid #9a8a7a`, text `#f0e6d3`. No gold button in the pick state. Matches spec.
- Wrong blocks use `DIVIDER` and no tint, no red, no green. Matches spec.
- No hardcoded hex in the Phase 5 card other than the palette constants. The Phase 5 elements avoid `#6a5a4a`, `#5a4a3a`, `#4a3a2a` and `#c4a85a`.
- Pre-existing setup pilgrim buttons still use `#6a5a4a` (`App.jsx`, pilgrim count buttons). Not a new element; noted for Phase 6.
- **Not verified:** the contrast ratios in the spec were computed, not measured. The gold "?" over yellow, orange and green spaces needs the real-browser check (see Top 3, item 2). The marker disc in finding 2 sits between the circle and the page and changes the perceived edge on each color.

### Pillar 4: Typography (3/4)

- Phase 5 HTML text uses only 14, 18, 24 and 32 px (`SIZE_LABEL`, `SIZE_BODY`, `SIZE_HEADING`, `SIZE_DISPLAY`). Weights used on the card are 400 and 700. Verified across `QuestionCard.jsx`; no 600 and no bold italic.
- Pick and reveal text roles match the spec's table: option text 18/400; result 18/700; chip letter 14/700; "Correct answer" 14/700; prompt 14/400; pool header 32/400 glyph.
- Switch label, state word and helper are 14 px (`App.jsx:362` to 366). Matches the spec's "no fifth size" rule for new text.
- The board "?" is 13 SVG units, outside the HTML scale by design (spec Typography notes).
- **WARNING (pre-existing, deferred):** the setup column still carries text at 11 px (update note, `App.jsx`), 12 px (pilgrims label) and 15 px (pilgrim count numbers). The spec explicitly defers these to Phase 6 (LAY-04). Recorded, not scored against Phase 5.
- Text wraps through `overflowWrap: break-word` on every new element (`WRAP`). No `text-overflow`, `line-clamp` or truncation found on the card.

### Pillar 5: Spacing (3/4)

Every new gap was checked against the scale in the spec:

- Pick body: trapped line 16 px below question; prompt 24 px (16 px when a trapped line exists); option group 16 px below prompt; options 8 px apart (`QuestionCard.jsx:143`, 146, 152).
- Option buttons: `minHeight 56px`, padding 16 px, chip-to-text gap 16 px (lines 34, 35).
- Reveal: result 24 px below question (159); list 16 px below result (162); blocks 16 px apart (186); status row 4 px below top row (191); quip and note 8 px (192, 193); plain answer 24 px (198).
- Status row indent 48 px lines up with option text (191 to 193).
- Footer: padding 16 px 24 px; note 8 px above Continue (281); Pass 48 px high (36).
- Switch: 16 px above Start and 16 px below the pilgrim row (`App.jsx:361`, `margin: 16px auto 0`); helper 8 px below the row (`margin: 8px 0 16px`). Matches spec.
- Switch geometry: 44 x 24 track, 16 px knob, 4 px inset on both states (verified by arithmetic on the `left` and `marginTop` values including border widths).
- **Not verified:** the 320 x 568 check that the footer stays pinned with the longest option set and Go deeper open. The code sets `flex: 0 0 auto` on the footer and `minHeight: 0` on the body, which is the right structure, but the spec requires the check to be run.

### Pillar 6: Experience Design (3/4)

Implemented and read in code:

- Native `<dialog>` with `showModal`, `onCancel` prevented (Escape does nothing) and `onClose` re-opening the dialog until Continue (`QuestionCard.jsx:309` to 349). Matches Phase 4 and the spec.
- Focus: dialog opens on the first focusable control (option A). After a pick or Pass, focus moves to the result line (`resultRef`, lines 340 to 342). After Continue, `continueTurn` focuses `#draw-card` (line 69 to 73). Matches the spec.
- Result line uses `tabIndex={-1}` and `outline: none` on a non-interactive element only, the allowance the spec gives.
- Continue is once-only through the `sent` ref (line 316, 351 to 355).
- Pick is once-only in the reducer: `src/game/engine.js:190` rejects anything other than 0, 1, 2 or `'pass'`, and `:191` derives the result from the stored order. The rest of the once-only guard (second pick after a result exists) was not read in this audit, so treat the "second tap does nothing" requirement as not verified in code.
- Option order is stored on the question record and never reshuffled in the view (`order` prop, line 147). Matches spec.
- Rest stop has no dialog and no quiz, with its own turn and journal lines (`copy.js:64`, 65, 98). Matches spec.
- Error fallbacks: `quizActive` (line 54 to 56) falls back to the Phase 4 card when there are not exactly 3 options or the order is not a permutation. Matches spec.
- No `transition` or `animation` on any new element. Matches the spec's motion rule.

Gaps:

- No interaction capture (off by config), so click, Tab and focus behavior is code-derived only.
- Experience Design also depends on the 320 x 568 check and the focus walk listed under Top 3, item 2.
- The switch's accessible name is "Quiz mode" from the visible label span (`App.jsx:363`), and the state word is `aria-hidden`, so the state is conveyed by `aria-checked` alone. Acceptable under the spec, which says state is told by position, word and `aria-checked`.

---

## Files Audited

- `.planning/phases/05-a-question-every-third-draw/05-UI-SPEC.md` (full)
- `.planning/phases/05-a-question-every-third-draw/05-CONTEXT.md` (not re-read in full for this audit; the spec cites it)
- `src/QuestionCard.jsx` (full, 384 lines)
- `src/QuestionMarker.jsx` (full, 27 lines)
- `src/App.jsx` (lines 8 to 11, 25, 183 to 185, 290 to 323, 355 to 368, 430)
- `src/content/copy.js` (lines 58 to 65, 96 to 104, 171 to 220)
- `src/game/engine.js` (lines 185 to 191)
- `.planning/ui-reviews/.gitignore` (created or appended; covers `*.png`, `*.webp`, `*.jpg`, `*.jpeg`, `*.gif`, `*.bmp`, `*.tiff`, `interaction/`)

Not read in this audit: the 05-NN SUMMARY and PLAN files (only the spec was used as the baseline), 05-PATTERNS.md and 05-RESEARCH.md.

No dev server or preview was started by this audit, so none needs stopping. No commit was made.
