---
status: complete
phase: 05-a-question-every-third-draw
source: [05-VERIFICATION.md]
started: 2026-10-22T18:32:00Z
updated: 2026-12-06T02:11:11.114Z
---

## Current Test

[testing complete]

## Tests

### 1. Quiz card on a phone in portrait (Safari on iPhone, and the installed Home Screen app if available)
expected: Switch Quiz mode on, play until a card opens in the pick state; options A, B, C and Pass are readable without zooming; only the card body scrolls; Pass and Continue stay visible above the browser toolbar and home indicator; Continue moves the pilgrim and passes the turn
result: pass
note: "Run by Claude on 2026-12-05 against the live site in Chrome 157, in same-origin iframes of 390x620 and 320x568 (the spec's backstop size). Options 18px, none clipped; card is a modal dialog; at 320x568 the body scrolled 451/723 while Pass stayed at y 486-534; after a pick and Go deeper, Continue stayed at y 486-534; Continue moved Christian +2 to #7 (journal: 'Christian: right answer, +2 to #7'), turn passed to Faithful, focus returned to draw-card. Real iPhone Safari, home indicator and installed app not testable by Claude; dropped per user (2026-12-05: 'You do all testing. If you can't do it we don't need it.')."

### 2. Keyboard and screen reader on desktop (NVDA or Narrator)
expected: Focus starts on option A; Tab moves A, B, C, Pass and stays in the card; Escape does nothing; after a pick the result line is read and has focus; after Continue focus is on the draw button
result: issue
reported: "Claude ran it on the live site (Chrome 157, real key presses at top level, 1280x635). Passed: Tab cycles A > B > C > Pass > browser toolbar > A and never reaches the page behind (dialog is :modal); Escape leaves the card open in the pick state; Enter on A recorded the pick and moved focus to the result line ('Not this time. No penalty.', tabindex -1); Tab > Go deeper > Continue, Enter closed the card and focused draw-card. Option group is labelled by the prompt line; dialog is named by the space-name element. Failed: focus does NOT start on option A whenever the card body overflows. In 6 of 6 sampled quiz cards (fixed and pool), body overflowing at a 620px viewport put first focus on the scrolling body DIV; body not overflowing at 1100px put it on option A. Phones nearly always overflow. NVDA/Narrator speech itself not testable by Claude; dropped per user."
severity: minor

### 3. The gold ? marker on a phone, on red, green, blue, yellow, orange and purple spaces
expected: The ? is legible on every color, including yellow
result: pass
note: "Run by Claude on 2026-12-05: live board at 390px (board 347px wide), 22 markers covering all six colors. Every glyph is #daa520 with a 3-unit #1a0e16 outline painted under it (about 8:1), so legibility does not depend on the space color. Board rendered at 3x (phone pixel density) and one marker per color cropped: the ? reads clearly on all six, yellow included. Physical phone not testable by Claude; dropped per user."

### 4. Update offer on a real device after the Phase 5 deploy
expected: A phone or installed app that had the Phase 4 build open shows 'A new version will load when you start.' on setup; Start loads the new build with the Quiz mode switch; a game in progress is never reloaded
result: skipped
reason: "Needs a real phone or installed app; not testable by Claude, dropped per user (2026-12-05: 'You do all testing. If you can't do it we don't need it.'). The desktop path was covered by the scripted live two-deploy check at release (103 checks, none failed; deploy run 39824076525)."

## Summary

total: 4
passed: 2
issues: 1
pending: 0
skipped: 1
blocked: 0

## Gaps

- gap_id: G-05-2
  truth: "When a quiz card opens in the pick state, focus starts on option A"
  status: failed
  reason: "Claude found in Chrome 157: when the card body overflows (any phone, any short window), first focus lands on the scrolling body DIV instead of option A; 6 of 6 samples, both fixed and pool cards."
  severity: minor
  test: 2
  root_cause: "QuestionCard never focuses option A itself; it relies on showModal()'s dialog focusing steps (src/QuestionCard.jsx:329). Chrome treats an overflowing overflowY:auto container as a keyboard-focusable scroller, and the card body (src/QuestionCard.jsx:207) comes before the option buttons in tree order, so it wins whenever it overflows."
  artifacts:
    - path: "src/QuestionCard.jsx"
      issue: "Initial focus left to the browser's dialog focusing steps; option buttons (around line 147) carry no autofocus"
  missing:
    - "Give option A autoFocus (the dialog focusing steps honor it) or focus it explicitly in an effect when the card opens in the pick state"
    - "A test that the first option has focus/autofocus in the pick state"
    - "Check whether the Phase 4 (non-quiz) card has the same first-focus drift when its body overflows"
  debug_session: ""
