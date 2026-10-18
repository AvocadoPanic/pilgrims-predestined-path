---
status: partial
phase: 03-honest-copy-on-a-tested-engine
source: [03-VERIFICATION.md]
started: 2026-10-05T00:00:00Z
updated: 2026-10-18T04:22:05.484Z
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

### 5. Start with an update waiting, re-tested on a phone or installed app with the 03-09 fix
expected: On a build that contains the 03-09 fix: open the installed app (or the site on a phone), close it fully, deploy a newer build, reopen. Setup shows "A new version will load when you start." Press Start: it may show "Loading the new version..." for up to about 15 s, then reloads once onto the new build and begins with the chosen count and Christian, Faithful, Hopeful, Christiana in order. A game that begins on the old build at about 4 s is the G-03-2 failure. Live proof needs the next owner-approved push plus one more release (the fix runs in the build already on the device).
result: blocked
blocked_by: physical-device
reason: "User asked Claude to run it ('you do it'). Claude cannot drive a phone or an installed app from this machine, and 03-09 is unpushed (main ahead of origin/main), so no device has a build containing the fix; it also needs one more release after that (release-build). The desktop Chrome part is covered by the 2026-10-17 slow-worker rehearsal in docs/PWA.md (5 s hold reloaded onto the new build; 20 s hold began on the old build at the 15 s cap)."

## Summary

total: 5
passed: 3
issues: 1
pending: 0
skipped: 0
blocked: 1

## Gaps

- gap_id: G-03-2
  truth: "Start on the setup screen with an update waiting reloads once onto the new build and begins the chosen game"
  status: resolved
  resolved_by: 03-09-PLAN.md
  resolved_at: 2026-10-18
  reason: "User reported: Claude's desktop Chrome run 1 of 3 did not reload within the 4 s fallback and began the game on the old build; runs 2 and 3 reloaded once as expected"
  severity: minor
  test: 2
  root_cause: "The fixed UPDATE_FALLBACK_MS = 4000 in src/pwa/startWithUpdate.js fires on a timer from the click without checking worker progress; when SKIP_WAITING-to-activation takes longer than 4 s (1.8 s in run 3, inferred 4-8 s in run 1 in the UAT Chrome profile) the game begins on the old build, setSafeToReload(false) is set, and the late controlling event only sets pendingReload. Reproduced exactly by holding the waiting worker 5 s (fallback +4121 ms, controllerchange +5025 ms, no reload); a 3 s hold reloads. The plugin/workbox chain and first-install sequence are sound."
  artifacts:
    - path: "src/pwa/startWithUpdate.js"
      issue: "Fixed 4 s fallback (line 2, fallback at lines 18-32) ignores whether the waiting worker is still installed/activating"
    - path: "src/pwa/updates.js"
      issue: "onNeedReload sets pendingReload once unsafe (lines 34-40); correct, but where the update is deferred"
  missing:
    - "Make the fallback progress-aware: if SKIP_WAITING was sent and the waiting worker is still installed/activating, keep showing the loading text up to a cap of about 10-15 s (or, simpler, raise UPDATE_FALLBACK_MS to about 10 s)"
    - "Keep setSafeToReload(false) before begin; add no skipWaiting or clientsClaim (docs/PWA.md rule 4)"
    - "Fake-timer cases in src/pwa/startWithUpdate.test.js for slow activation"
    - "Add the hold-the-worker rehearsal to docs/PWA.md"
  debug_session: ".planning/debug/start-update-reload-fallback.md"
