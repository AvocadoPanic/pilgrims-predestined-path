# Phase 4 - UI Review

**Audited:** 2026-10-18
**Baseline:** 04-UI-SPEC.md (approved 2026-10-18)
**Screenshots:** not captured. The dev server answered on localhost:3000 (HTTP 200), but `npx playwright screenshot` failed for all three viewports (desktop, mobile, tablet), so no visual evidence exists. Even if captures had worked, the question card only renders after a landing on a special space, which static captures cannot reach. All visual findings below are code-derived.
**Interaction captures:** off (workflow.ui_interaction_capture is false)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Card labels match UI-SPEC exactly and the card text is clean, but the play screen beneath the card still carries em-dashes in player-facing copy |
| 2. Visuals | 3/4 | Structure, hierarchy and anchors follow the contract; nothing was rendered, so the look is unverified |
| 3. Color | 3/4 | Palette and contrast match the contract (muted 5.6:1, accent 8.4:1, recomputed); the only evidence is code, and the play screen under the scrim keeps 2.6:1 hint colors |
| 4. Typography | 4/4 | Exactly the four declared sizes (14, 18, 24, 32) and weights 400 and 700 on the card; no weight 600 |
| 5. Spacing | 3/4 | Spacing tokens match, but the repeat-view quip is spaced 16px where the contract says it "follows the frame label directly" |
| 6. Experience Design | 3/4 | One-tap Continue, Escape blocked, StrictMode-safe open, and focus handoff are all implemented; `aria-controls` points at a missing id while Go deeper is collapsed |

**Overall: 19/24**

Scores are not averaged upward. Every pillar below 4 carries a specific finding. No pillar scored 1, and no defect found in code breaks task completion, so no BLOCKER is recorded. Nothing here was verified in a running browser, so every score is a ceiling on what code review can prove.

---

## Top 3 Priority Fixes

1. **Dangling `aria-controls` on the collapsed Go deeper toggle** - A screen reader user hears a control that names a panel which does not exist until it is opened, which is an invalid ARIA ID reference - Set `aria-controls` only while the panel is rendered: `aria-controls={deeperOpen ? deeperId : undefined}` at `src/QuestionCard.jsx:127`.
2. **Em-dashes in player-facing copy on the same screen as the card** - The project rule bans em-dashes, and the landing message repeats the space description behind the dimmed card (`src/content/copy.js:82` appends `sp.desc` to the message bar on every landing) - Replace each em-dash in `src/content/copy.js` lines 12, 39, 64, 66, 75, 78, 87, 116 with a period, semicolon, or parentheses. Copy edits to the 18 cards' `desc` lines are a content decision for the user.
3. **Repeat-view quip spacing differs from the contract** - UI-SPEC says the repeat state's quip "follows the frame label directly", but the code applies a 16px top margin in every state - Set `marginTop` to `0` when `again` is true at `src/QuestionCard.jsx:116`, or confirm with the spec owner that 16px was the intent and amend UI-SPEC.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

**Met:**
- Every chrome label comes from `QUESTION_UI` and matches the UI-SPEC Copywriting Contract string for string: "Continue", "Show the answer", "Show answer again", "Go deeper", "Show less", "What Reformed Christians say", "Talk it over", the shortcut note, and the three tradition labels (`src/content/copy.js:154-168`).
- `src/QuestionCard.jsx` owns no strings. The only literal characters it adds are the citation parentheses and straight quotes (`src/QuestionCard.jsx:64`, `:69`).
- No em-dashes, no exclamation marks, and no curly quotes in `src/content/questions.js` or `src/QuestionCard.jsx` (grep, verified).
- Card text states each tradition in its own voice. Spot check on card 103 (`src/content/questions.js:667-672`): the question and quip are sentence-case and plain.

**Gaps:**
- `src/content/copy.js:64`, `:66`, `:75`, `:78`, `:87`: em-dashes in the message bar and log lines. These appear on the play screen during the card, and `:82` shows the space description in the message bar on every landing. These are not card copy, but they break the project rule and they sit beside the card.
- `src/content/copy.js:12` and `:39`: em-dashes inside `SPACE_TEXT.desc` and `FLAVORS` (`'Common grace [em-dash] rain on just and unjust.'`).
- `src/content/copy.js:75`, `:66`, `:78`: exclamation marks in log and message text ("freed!", "shortcut to #N!", "trapped!"). The contract forbids exclamation marks on the card only, so this is informational.
- Fallback copy (`src/QuestionCard.jsx:112` and `:151`, the branch with `card` undefined) renders only the name, Continue, and the shortcut note when applicable. It matches the contract's Error state.

### Pillar 2: Visuals (3/4)

**Met:**
- Hierarchy follows the contract: header with space name (`src/QuestionCard.jsx:102-111`), frame label, question at 24px bold as the primary anchor (`:115`), quip in italic, then the reveal control.
- Reading order in the DOM equals visual order: header, frame label, question, quip, reveal, answer, Go deeper (explanation, comparison, verse, discussion), then Continue. Matches the contract's stated order.
- Footer with Continue sits outside the scroll region (`src/QuestionCard.jsx:153-158`), so Continue stays on screen when the body scrolls.
- The hatch overlay uses `aria-hidden` and `pointerEvents: none` (`src/QuestionCard.jsx:100`).

**Gaps:**
- Nothing was rendered. Whether the 24px question dominates the 32px icon, and whether the 560px card reads well on the board's dimmed background, is unverified.
- `src/content/copy.js:27`, `:28` (landmark icons such as `'⛰️'` and `'🏛️'`) use emoji with variation selectors that render inconsistently across platforms. The card shows the icon at 32px (`src/QuestionCard.jsx:103-106`), so the inconsistency is visible on the card header.

### Pillar 3: Color (3/4)

**Met:**
- Palette matches the contract constants exactly (`src/QuestionCard.jsx:11-19`): surface `#1a0e16`, footer `#140a10`, text `#f0e6d3`, muted `#9a8a7a`, accent `#daa520`, scrim `rgba(10,6,8,0.72)`.
- Contrast recomputed from the WCAG formula: muted on surface about 5.6:1, accent on surface about 8.4:1, primary text well above 4.5:1. All meet the contract.
- Forbidden colors are absent from the card: `#c4a85a`, `#6a5a4a`, `#5a4a3a`, `#4a3a2a` do not appear in `src/QuestionCard.jsx` (grep, verified).
- Accent use is limited to the contract's reserved list: space name, verse rule, Continue fill, card border, hatch. Secondary buttons use the muted border, as specified.

**Gaps:**
- No rendered check of the 60/30/10 distribution. The contract says 60% dimming scrim; the scrim is measured only from its CSS value.
- Continue is a full-width gold gradient (`src/QuestionCard.jsx:31`), the largest solid gold area on the card. It is the declared CTA, so this is contract-compliant, but it is the single dominant accent and should be seen in a render before sign-off.
- The play screen under the scrim still uses `#5a4a3a` and `#6a5a4a` at 8 to 10px (`src/App.jsx`, the chip, log and hint lines). Those are pre-existing and outside the card, but they sit behind the dimmed board while a card is open.

### Pillar 4: Typography (4/4)

**Met:**
- Card sizes are exactly the declared four: 14px (`SIZE_LABEL`), 18px (`SIZE_BODY`), 24px (`SIZE_HEADING`), 32px (`SIZE_DISPLAY`), defined at `src/QuestionCard.jsx:20-23`. The only other numeric font size on the card is the 14px citation span (`:64`), which is the declared Label size.
- Weights used on the card: 400 and 700 only (`src/QuestionCard.jsx:28-31`, `:108`, `:115`). No 600 and no bold italic.
- Quip is italic 400 only; the Continue label is 700 uppercase with 2px letter-spacing, matching the contract.
- Body text is 18px throughout the card, above the 16px floor in the contract.

**Gaps (informational, not scored down):**
- At 320px viewport width, the card measure is about 240px after the 24px padding at each side (`min(560px, 100vw - 32px)` less padding). At 18px that is a narrow measure. This is the contract's own 320 by 568 backstop and is not verified in a browser.

### Pillar 5: Spacing (3/4)

**Met:**
- Declared tokens are used: card padding 24px (`src/QuestionCard.jsx:101`), footer `16px 24px` (`:153`), block gaps 16px, reveal and talk-it-over gaps 24px, header-to-frame 4px (`:114`).
- Touch targets: secondary buttons `minHeight: 44px` (`:30`), Continue `minHeight: 48px` (`:31`).
- Card width and max height match the contract (`:24-25`).
- No arbitrary spacing values outside the declared scale; the 4px verse-reference gap is the declared xs token.

**Gaps:**
- `src/QuestionCard.jsx:116`: the quip carries `marginTop: '16px'` in every state. The contract says that in the repeat state the quip "follows the frame label directly", which the code does not do. The gap is 16px instead of 0 (or 4px for the frame-to-quip relationship). Either the code or the contract text needs to change.
- `src/QuestionCard.jsx:132`, `:141`: the Go deeper panel and verse use `marginTop: '16px'` on the element that also carries `paddingTop: '16px'`, giving a 32px gap between the answer and the divider. This is not in the contract and is not visible without a render.

### Pillar 6: Experience Design (3/4)

**Met (verified in code):**
- One-tap Continue: `continueTurn` calls `onContinue` then `onNext` (`src/QuestionCard.jsx:49-53`). The engine's `next()` clears `card` and sets `ts: 'draw'` (`src/game/engine.js:120`), so the `draw-card` button exists when focus is requested (`src/App.jsx:254`).
- Escape is blocked: `onCancel` calls `preventDefault` (`src/QuestionCard.jsx:191`). A forced close reopens the dialog while mounted (`:192-195`).
- StrictMode-safe open: `showModal()` only when `!d.open` (`:180`).
- Double-tap guard: the `sent` ref ensures the turn passes once (`:197-201`), and the reducer ignores a second CONTINUE outside `ts === 'question'`.
- Focus on reveal moves to the answer paragraph, which carries `tabIndex={-1}` (`:118`, `:186-188`).
- State resets per card: the App keys the card on turn count and space (`src/App.jsx:418`).
- Missing-record fallback renders name and Continue, so a pilgrim is never stuck (`:112`, `:151`).
- Dialog is labelled by the space name via `aria-labelledby` (`:204`).
- `src/QuestionCard.test.jsx` exists but was not read in this audit; test coverage is not scored here.

**Gaps:**
- `src/QuestionCard.jsx:127`: `aria-controls={deeperId}` always references `q-deeper-<at>`, but the panel with that id is rendered only while open (`:132`). While collapsed, the control points at a missing element. This is the top fix.
- Escape and focus behavior are asserted in the contract as "by keyboard in a real browser" and deferred to the 04-15 backstop. Nothing in the repository proves them today.
- Mobile: the card depends on the native `<dialog>` `showModal()` (Research A4 assumption). Old or iOS browsers without `showModal` fall through the `typeof` guard (`:180`, `:194`) and render the dialog without the modal layer, which makes the board tappable under the card. This is a degraded path, not an unreachable one, and it is not documented as a supported fallback.
- `src/content/copy.js:82`: the landing message repeats the space description in the message bar behind the card, so a pilgrim reads the same description twice in the same moment. This is a copy-flow issue, not a control issue.

---

## Registry Safety

Registry audit: not applicable. `components.json` is absent and UI-SPEC declares `shadcn_initialized: false`.

---

## Files Audited

- `.planning/phases/04-hard-questions-on-the-special-spaces/04-UI-SPEC.md` (read in full)
- `.planning/phases/04-hard-questions-on-the-special-spaces/04-01-PLAN.md` (read in full)
- `.planning/phases/04-hard-questions-on-the-special-spaces/04-15-PLAN.md` (read in full)
- `src/QuestionCard.jsx` (read in full, lines 1-221)
- `src/App.jsx` (read in full, lines 1-421; card mount at 418, draw button at 254)
- `src/content/copy.js` (read in full)
- `src/content/questions.js` (grep and partial read; 18 keys confirmed at lines 281 through 1114)
- `src/game/engine.js` (lines 19, 100-133 read; `next()` and `CONTINUE` handling confirmed)
- Not read in this audit: the 04-02 through 04-14 plan and summary files, `04-CONTEXT.md`, `04-RESEARCH.md`, `src/QuestionCard.test.jsx`, `src/content/questions.test.js`, `src/content/copy.test.js`. The orchestrator's required reading listed the summaries; they were not opened for this audit, so behavior claims rest on the source files above.
- Grep checks run: forbidden patterns in `QuestionCard.jsx` (`<a`, `href`, `dangerouslySetInnerHTML`, `#c4a85a`), font weights and sizes, em-dashes, exclamation marks, curly quotes, banned phrases in `questions.js`, `lang="en"` in `index.html:2`.
- Screenshots: none captured (see header). The gitignore gate ran and `.planning/ui-reviews/.gitignore` now covers `*.png`, `*.webp`, `*.jpg`, `*.jpeg`, `*.gif`, `*.bmp`, `*.tiff`, and `interaction/`. A `rm` in an earlier capture attempt was blocked by the safety check and was not run; no files were removed.
