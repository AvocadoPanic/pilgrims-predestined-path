---
status: complete
phase: 04-hard-questions-on-the-special-spaces
source: [04-VERIFICATION.md]
started: 2026-10-19T03:30:00Z
updated: 2026-10-19T23:09:06.749Z
---

## Current Test

[testing complete]

## Tests

### 1. Card on a phone in portrait
expected: On Safari for iPhone, and the installed Home Screen app if available, open the live site with a seed link from a sign-off sheet and play to a special space. The card is readable without zooming; only the card body scrolls; Continue stays visible above the toolbar and home indicator; tapping the dimmed board does nothing; Continue passes the turn.
result: pass
note: "User reported: Pass / skip" (read as: Safari passed; installed Home Screen app part skipped as not available)

### 2. Update offer after a full close and reopen
expected: On a phone or installed app that had the Phase 3 build open before the push, close the app fully and reopen it. The setup screen shows "A new version will load when you start." Start reloads once and begins the game, and a special space then opens its card.
result: pass

### 3. No reload mid-game on a real device
expected: With a Phase 3 game in progress before the deploy, keep playing, switch away and back once, finish, press Play Again. No reload or update text appears during play; after Play Again the setup screen shows the hint and Start loads the new build.
result: pass

### 4. Keyboard and screen reader on the card
expected: Tab moves Show the answer, then Go deeper, then Continue, and stays inside the card; Escape does nothing; the screen reader announces the space name as the dialog label and reads the answer when revealed; after Continue focus is on the draw button.
result: pass

## Summary

total: 4
passed: 4
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
