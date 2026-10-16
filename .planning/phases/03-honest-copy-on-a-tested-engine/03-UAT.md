---
status: complete
phase: 03-honest-copy-on-a-tested-engine
source: [03-VERIFICATION.md]
started: 2026-10-05T00:00:00Z
updated: 2026-10-16T23:38:44.706Z
---

## Current Test

[testing complete]

## Tests

### 1. Seed carried through the update reload
expected: Saved pilgrim count and deck survive the reload and the game starts on the new build. No automated test runs the mount effect (src/App.jsx:317); live proof needs a release whose build A already understands seeds (docs/PWA.md two-deploy step 8).
result: pass

### 2. Update offer after a full close and reopen on a phone or installed app
expected: Setup shows "A new version will load when you start."; Start reloads once and begins with the chosen count and Christian, Faithful, Hopeful, Christiana in order
result: issue
reported: "User asked Claude to test it. Claude ran the flow 3 times in desktop Chrome against local production builds (vite preview, port 4173, fake build IDs), closing the tab between builds. Run 1 (A to B, 3 pilgrims): hint shown, but Start did not reload; the 4 s fallback began the game on build A. Run 2 (B to C, 3 pilgrims) and run 3 (C to D, 4 pilgrims): one reload onto the new build, chosen count, names in order; run 3 logged worker activation 1.8 s after the click. Phone and installed-app part not tested."
severity: minor

### 3. No reload mid-game on a real device
expected: No reload or update text during play or on switching away and back; after Play Again the hint appears and Start loads the new build
result: pass

### 4. Seeded link on a phone (https://avocadopanic.github.io/pilgrims-predestined-path/?seed=226K78)
expected: "Replaying deck 226K78" on setup; end screen shows 226K78; after Play Again the address bar has no seed and the next game ends with a different code
result: pass

## Summary

total: 4
passed: 3
issues: 1
pending: 0
skipped: 0
blocked: 0

## Gaps

- gap_id: G-03-2
  truth: "Start on the setup screen with an update waiting reloads once onto the new build and begins the chosen game"
  status: failed
  reason: "User reported: Claude's desktop Chrome run 1 of 3 did not reload within the 4 s fallback and began the game on the old build; runs 2 and 3 reloaded once as expected"
  severity: minor
  test: 2
  artifacts: []  # Filled by diagnosis
  missing: []    # Filled by diagnosis
