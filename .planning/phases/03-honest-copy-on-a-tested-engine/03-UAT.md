---
status: testing
phase: 03-honest-copy-on-a-tested-engine
source: [03-VERIFICATION.md]
started: 2026-10-05T00:00:00Z
updated: 2026-10-05T00:00:00Z
---

## Current Test

number: 1
name: Seed carried through the update reload
expected: |
  Saved pilgrim count and deck survive the reload and the game starts on the new build
awaiting: user response

## Tests

### 1. Seed carried through the update reload
expected: Saved pilgrim count and deck survive the reload and the game starts on the new build. No automated test runs the mount effect (src/App.jsx:317); live proof needs a release whose build A already understands seeds (docs/PWA.md two-deploy step 8).
result: [pending]

### 2. Update offer after a full close and reopen on a phone or installed app
expected: Setup shows "A new version will load when you start."; Start reloads once and begins with the chosen count and Christian, Faithful, Hopeful, Christiana in order
result: [pending]

### 3. No reload mid-game on a real device
expected: No reload or update text during play or on switching away and back; after Play Again the hint appears and Start loads the new build
result: [pending]

### 4. Seeded link on a phone (https://avocadopanic.github.io/pilgrims-predestined-path/?seed=226K78)
expected: "Replaying deck 226K78" on setup; end screen shows 226K78; after Play Again the address bar has no seed and the next game ends with a different code
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
