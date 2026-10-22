---
status: testing
phase: 05-a-question-every-third-draw
source: [05-VERIFICATION.md]
started: 2026-10-22T18:32:00Z
updated: 2026-10-22T18:32:00Z
---

## Current Test

number: 1
name: Quiz card on a phone in portrait (Safari on iPhone, and the installed Home Screen app if available)
expected: |
  Switch Quiz mode on, play until a card opens in the pick state; options A, B, C and Pass are readable without zooming; only the card body scrolls; Pass and Continue stay visible above the browser toolbar and home indicator; Continue moves the pilgrim and passes the turn
awaiting: user response

## Tests

### 1. Quiz card on a phone in portrait (Safari on iPhone, and the installed Home Screen app if available)
expected: Switch Quiz mode on, play until a card opens in the pick state; options A, B, C and Pass are readable without zooming; only the card body scrolls; Pass and Continue stay visible above the browser toolbar and home indicator; Continue moves the pilgrim and passes the turn
result: [pending]

### 2. Keyboard and screen reader on desktop (NVDA or Narrator)
expected: Focus starts on option A; Tab moves A, B, C, Pass and stays in the card; Escape does nothing; after a pick the result line is read and has focus; after Continue focus is on the draw button
result: [pending]

### 3. The gold ? marker on a phone, on red, green, blue, yellow, orange and purple spaces
expected: The ? is legible on every color, including yellow
result: [pending]

### 4. Update offer on a real device after the Phase 5 deploy
expected: A phone or installed app that had the Phase 4 build open shows 'A new version will load when you start.' on setup; Start loads the new build with the Quiz mode switch; a game in progress is never reloaded
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
