---
status: diagnosed
trigger: "UAT G-03-2: Start on the setup screen with an update waiting did not reload in desktop Chrome run 1 (A -> B, first update after A's first install); the 4 s fallback began the game on build A. Runs 2 and 3 reloaded once as expected."
created: 2026-10-16T23:40:13Z
updated: 2026-10-17T02:11:52Z
goal: find_root_cause_only
symptoms_prefilled: true
---

## Current Focus

hypothesis: CONFIRMED (mechanism) - the click -> 'activating' latency in the UAT browser exceeded UPDATE_FALLBACK_MS (4 s); the fallback began the game on A and set safeToReload=false, so the late controllerchange became pendingReload and no reload happened. The first-install sequence and the JS click are not the trigger. The source of the multi-second latency in the UAT browser (user's real Chrome profile driven by the Claude in Chrome extension) was not observed directly.
test: done (see Evidence r2..r6)
expecting: n/a
next_action: return ROOT CAUSE FOUND to the caller (goal find_root_cause_only); no code changes
bug_class: mandelbug (environment-dependent latency; deterministic once latency > 4 s, see r6)
reasoning_checkpoint:
  hypothesis: "Run 1 ended on A because SKIP_WAITING -> activating/controllerchange took longer than 4 s in that browser; startWithUpdate's fallback fired first, set safeToReload=false and began the game, and updates.onNeedReload then only set pendingReload."
  confirming_evidence:
    - "r6: holding the waiting worker's start 5 s after the click reproduces run 1 exactly (game-began at +4.1 s, controllerchange at +5.0 s, no beforeunload, A bundle, waiting false, B active); a 3 s hold reloads onto C at +3.04 s."
    - "Run 1's own end state (B active, waiting false, A bundle, same timeOrigin) requires activation after the fallback; a reload before 4 s would have set isReloading() and blocked the fallback."
    - "UAT run 3 in the same browser measured 1.8 s click->activating, versus 11-29 ms in clean Chrome 155 under every condition tried."
  falsification_test: "A run-1-style session in the UAT browser that shows controllerchange within 4 s of the click and still no reload would refute this (it would point at isUpdate=false or a missing listener)."
  fix_rationale: "n/a (diagnose only); direction: make the fallback progress-aware or lengthen it, since the latency is unbounded and environment-dependent."
  blind_spots: "Run 1 itself was not instrumented, so the 4-8 s activation time is inferred from its end state. Why the UAT Chrome profile needs 1.8 s or more (extensions, debugger attachment, profile/disk state, machine load) was not isolated; clean-profile Chrome with page CDP attach, Network.enable, DevTools-style worker attach, a hidden window and cold workers stayed under 30 ms. Phones and installed apps were not measured."
  candidate_causes:
    - "code: fixed 4 s budget measured from the click, with no awareness of worker progress (src/pwa/startWithUpdate.js:2,18-32)"
    - "environment: multi-second SW start/activation in the UAT browser profile (1.8 s in run 3, >4 s in run 1)"
    - "code (eliminated): page uncontrolled so isUpdate=false; listener not attached; messageSkipWaiting no-op"
    - "test procedure (eliminated): first-install sequence; JS button.click()"
  and_gate: "yes - the miss needs both a slow activation (environment) and a fixed budget shorter than it (code); neither alone produces run 1."
tdd_checkpoint: null

## Symptoms

expected: Setup shows "A new version will load when you start."; Start reloads once and begins with the chosen count and Christian, Faithful, Hopeful, Christiana in order.
actual: Desktop Chrome, local production builds (npm run build with fake GITHUB_SHA, npx vite preview --port 4173). Run 1 (A -> B, 3 pilgrims; A's worker freshly installed on this origin, tab closed, B built, tab reopened controlled by A): hint shown, registration.waiting true; 3 clicked (real click), Start clicked via JS button.click(); ~8 s later no reload (timeOrigin unchanged, navigation type "navigate", A's bundle), registration.waiting false and B active; game began on A (4 s fallback). Runs 2 (B -> C) and 3 (C -> D), real mouse clicks: one reload onto new build. Run 3 timing: click 42445 ms, waiting -> activating 44278, beforeunload 44326, controllerchange 44348, activated 44361 (~1.8 s click to activation).
errors: None reported (console tracking not active for run 1).
reproduction: Test 2 in .planning/phases/03-honest-copy-on-a-tested-engine/03-UAT.md
started: Discovered during UAT 2026-10-16. Phase 3 live two-deploy check (03-08) and docs/PWA.md local rehearsal passed earlier in headless Edge.

## Eliminated

- hypothesis: H2 - run 1's page was uncontrolled, so the 'controlling' event carried isUpdate falsy (or controllerchange never reached the page)
  evidence: run 1 loaded A's bundle while the server held B, which only A's precache could serve, so A controlled the page at wb.register time (_isUpdate true). r2..r6 doc-start shows ctrl=true on every reopen after a first uncontrolled install.
  timestamp: 2026-10-17T02:11:52Z

- hypothesis: H3a - the first update after a worker's first install is structurally different (wasWaitingBeforeRegister vs updatefound, listener attachment, registerPromise timing)
  evidence: register.js always attaches the 'controlling' listener before onNeedRefresh; messageSkipWaiting targets registration.waiting on either path; r2/r3 reproduced the exact first-install sequence and reloaded within 11-19 ms of the click.
  timestamp: 2026-10-17T02:11:52Z

- hypothesis: H3b - the JS button.click() (no user activation) changes the outcome
  evidence: r2, r3, r4, r5 and r6-round-2 used Runtime.evaluate button.click() (the same CDP call the Claude in Chrome extension uses) and all reloaded when activation was under 4 s.
  timestamp: 2026-10-17T02:11:52Z

- hypothesis: H1a - cold (idle-stopped) workers alone make activation slow
  evidence: r3 clicked 40 s after the hint with both workers stopped (CDP runningStatus); waiting worker started and activated in ~25-30 ms; reload followed.
  timestamp: 2026-10-17T02:11:52Z

- hypothesis: H1b - a hidden or minimized window, page CDP attach with Network.enable, or DevTools-style worker attach slows activation
  evidence: r4 (headed, minimized, cold) 17 ms; r5 (headed, Network.enable, attached to every worker target, cold) 12-13 ms (click -> controllerchange).
  timestamp: 2026-10-17T02:11:52Z

- hypothesis: precache cleanup in the activate handler (cleanupOutdatedCaches / PrecacheController.activate) delays the reload
  evidence: controllerchange fires at 'activating', before the activate handler finishes (UAT run 3 and every harness run show controllerchange before 'activated').
  timestamp: 2026-10-17T02:11:52Z

## Evidence

- timestamp: 2026-10-16T23:50:00Z
  checked: node_modules/vite-plugin-pwa/dist/client/build/register.js:54-81
  found: onNeedRefresh is reachable only through showSkipWaitingPrompt, which always attaches the 'controlling' listener first (line 57). The listener reloads only when event.isUpdate is truthy (line 58). updateServiceWorker awaits registerPromise, which resolves once listeners are attached and wb.register() was called (not awaited, line 84).
  implication: the hint appearing in run 1 proves the controlling listener was attached on that page; a missed reload must come from a late controllerchange, a falsy isUpdate, or a page that never receives controllerchange.

- timestamp: 2026-10-16T23:50:00Z
  checked: node_modules/workbox-window/build/workbox-window.dev.mjs (register, _onControllerChange, messageSkipWaiting)
  found: _isUpdate = Boolean(navigator.serviceWorker.controller) at register time (after window load); 'controlling' carries isUpdate: this._isUpdate. messageSkipWaiting posts SKIP_WAITING to this._registration.waiting (not this._sw), so the wasWaitingBeforeRegister and updatefound paths both target the right worker.
  implication: for a page controlled by A at load, isUpdate is true and both discovery paths send the message to B; path choice is not the discriminator.

- timestamp: 2026-10-16T23:50:00Z
  checked: src/pwa/updates.js:34-41, src/pwa/startWithUpdate.js:18-32
  found: after the 4 s fallback calls setSafeToReload(false), a later onNeedReload only sets pendingReload=true (no reload). The game then runs on the old bundle while the new worker is active.
  implication: run 1's end state (B active, waiting false, A bundle, no reload) is exactly what a controllerchange arriving after 4 s produces.

- timestamp: 2026-10-16T23:50:00Z
  checked: dist/sw.js (current build)
  found: SKIP_WAITING message handler calls self.skipWaiting(); precacheAndRoute + cleanupOutdatedCaches + NavigationRoute. Run 3 log shows controllerchange (44348) before 'activated' (44361).
  implication: precache cleanup in the activate handler runs after controllerchange and cannot delay the reload; the delay must sit between the click and the 'activating' transition.

- timestamp: 2026-10-17T01:47:00Z
  checked: scratch harness first attempt (profile dir under the long scratchpad path)
  found: worker install failed with "Failed to execute 'open' on 'CacheStorage': Unexpected internal error" (Windows MAX_PATH); fixed by using a short profile dir C:/Users/James/AppData/Local/Temp/pppdbg/*.
  implication: harness artifact only; unrelated to UAT (which used the user's real Chrome profile). Also seen: a vite preview from the UAT session (node PID 636, started 19:15) is still listening on port 4173; not started by this session, left running.

- timestamp: 2026-10-17T01:51:00Z
  checked: harness run r2-headless-js (Chrome 155 headless, fresh profile, A first-installed uncontrolled, tab closed, 45 s gap, reopen, JS click on Start 2 s after the hint), 3 rounds A->B, B->C, C->D
  found: all 3 rounds reloaded once onto the new bundle. Page saw ctrl=true at doc-start, updatefound ~1.9 s after load, installed ~60 ms later, hint 200 ms after that. click -> 'activating' + controllerchange + beforeunload in 11-19 ms (6-13 ms after the SKIP_WAITING postMessage) in every round, including round 1 (first update after first install).
  implication: the first-install sequence and a JS button.click() do not by themselves break the reload. When both workers are warm, activation is near-instant. The UAT run 3 figure (1.8 s) must come from something absent here, most likely cold (idle-stopped) workers; next test clicks after the 30 s idle timeout.

- timestamp: 2026-10-17T01:58:00Z
  checked: harness r3-headless-js-idle (click 40 s after hint, CDP ServiceWorker domain on), 2 rounds
  found: both workers idle-stopped ~30 s after last use (runningStatus stopped). On click the waiting worker went stopped -> starting -> running in ~25 ms, A became redundant, B activating with 1 controllee; page controllerchange + beforeunload 21-29 ms after the click. Both rounds reloaded.
  implication: a cold start costs tens of ms in clean Chrome 155 on this machine; it does not explain 1.8 s (run 3) or >4 s (run 1).

- timestamp: 2026-10-17T02:03:00Z
  checked: harness r4 (headed, window minimized so the page is hidden, cold workers) and r5 (headed, page Network.enable {maxPostDataSize:65536} as the Claude in Chrome extension does, plus attach to every worker target as DevTools does), JS click
  found: click -> controllerchange 17 ms (r4) and 12-13 ms (r5); every round reloaded onto the new bundle.
  implication: hidden page, extension-style page attach and DevTools-style worker attach do not slow activation in a clean profile.

- timestamp: 2026-10-17T02:05:00Z
  checked: Claude in Chrome extension 1.0.100 (user profile, read only) assets/mcpPermissions-*.js
  found: it attaches chrome.debugger to the tab and uses Runtime.enable, Network.enable, Page.enable, Runtime.evaluate (awaitPromise, replMode), Input.dispatchMouseEvent, Page.captureScreenshot; no Target.setAutoAttach, so it does not attach to or pause service workers.
  implication: the extension's own CDP use is mirrored by the harness and is not shown to delay activation; the UAT browser's latency source stays unidentified.

- timestamp: 2026-10-17T02:10:00Z
  checked: harness r6 (headless, cold workers, JS click, waiting-worker start held by a debugger pause for 5000 ms in round 1 and 3000 ms in round 2)
  found: round 1: postMessage at +3 ms, game-began at +4121 ms (fallback), worker released +5023 ms, 'activating' + controllerchange +5025 ms, no beforeunload; after 10 s reloaded=false, bundle A (index-Cf4E3V2s.js), setup=false, waiting=false. Round 2: controllerchange +3038 ms, beforeunload +3039 ms, reloaded onto C.
  implication: any activation slower than 4 s reproduces run 1's exact signature; any activation under 4 s reloads. The outcome is decided only by the latency versus UPDATE_FALLBACK_MS.

- timestamp: 2026-10-17T02:11:00Z
  checked: web.dev "Speed up service worker with navigation preloads"
  found: worker boot is usually ~50 ms, ~250 ms on mobile, over 500 ms on slow or overloaded devices.
  implication: 4 s is about 8x the cited worst-case boot time, so the budget suits typical devices; the UAT browser (1.8 s, then >4 s) is an outlier, but it shows the latency has no fixed ceiling and the fallback turns any overrun into a silently deferred update.

## Resolution

root_cause: "Expected fallback behavior met an environment-induced activation delay (AND-gate, two contributing conditions): (1) code - src/pwa/startWithUpdate.js arms a fixed UPDATE_FALLBACK_MS = 4000 timer at the click and, when it fires, begins the game on the current build and calls updates.setSafeToReload(false), so the late 'controlling' event only sets pendingReload in src/pwa/updates.js:34-40 and the update waits until Play Again; the timer does not look at worker progress. (2) environment - in the UAT browser (user's real Chrome profile under the Claude in Chrome extension), click -> 'activating' took 1.8 s in run 3 and, by inference from run 1's end state, between 4 s and ~8 s in run 1. In clean Chrome 155 on the same machine the same chain takes 11-29 ms (click -> controllerchange) in every configuration tried (first-install sequence, JS click, cold workers, hidden window, extension-style CDP attach). The first-install sequence and the JS click are not the trigger. The cause of the slow activation in the UAT profile was not isolated."
fix:
verification:
oracle_type:
files_changed: []
