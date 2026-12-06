---
status: resolved
trigger: "node e2e/run.mjs handoff fails every run: 'phone handoff: a tap at once leaves the handoff open 300ms later (tap guard)' then locator.tap timeout waiting for dialog[data-handoff][open] > button"
created: 2026-12-06T22:05:00Z
updated: 2026-12-06T22:49:00Z
goal: find_and_fix
symptoms_prefilled: true
---

## Current Focus

hypothesis: CONFIRMED (H2) - the check's "tap at once" is not at once; it is gated on Playwright polling and on frame production, which a fresh browser profile stalls for ~200-270ms on the first play-screen frame (GPU shader compile for the 06-18 board look), so it reaches the handoff 401-620ms after the guard starts and the product correctly accepts it
test: done; fix applied to e2e/checks/handoff.mjs and verified (see Resolution)
expecting: n/a
next_action: none (commit fix, then docs commit for WINDOWS 10 and deferred-items)
falsification_result: a raw touch sent right after Start (no warm-up) landed 294-329ms after showModal in 9 cold runs and the handoff stayed open in all 9; input itself is held until about the first frame (paint 262-334ms) - the hypothesis survived
bug_class: Mandelbug (timing-dependent; deterministic under the cold-profile condition)
reasoning_checkpoint:
  hypothesis: "The handoff closes because the check's first tap reaches the click handler >= 401ms after the tap guard starts: locator.tap() waits on Playwright's server-side polling, two reads and an animation-frame stability check, and in a fresh Chrome profile frames stall ~200-270ms while the GPU process compiles shaders for the board (06-18 look), so the guard has expired by the time the tap lands."
  confirming_evidence:
    - "e5/e6: every closed run had the click >= 401ms after showModal, every open run <= 395ms; handoff painted 264-343ms after showModal in cold runs"
    - "e7: trace shows GPU raster/ANGLE shader work +136..+383ms, no renderer frames +196..+407ms, Playwright's tap waiting on frames +408..+522 and dispatching at +559ms"
    - "e10: same profile relaunched -> paint 112-144ms, tap 219-316ms, all pass; e8: fails at 23c8d98 without sound code"
  falsification_test: "If a raw touch dispatched right after Start returns still closes the handoff, or the in-page probe shows that touch landing < 400ms after showModal and the handoff closed anyway, the hypothesis is wrong (the product would be accepting early taps)."
  fix_rationale: "The product does what its design says (06-12: guard starts when the handoff opens, in the layout effect; 399 refused / 400 accepted unit tests). The check's name and comment promise a tap at once but its tap is delivered after the guard window in a cold browser. Tapping with a raw touch at once and asserting in the page that the tap landed inside the window makes the check test the guard as claimed, without changing the guard or the 300ms assertion."
  blind_spots: "Under extreme machine load even a raw touch could land after 400ms; the new precondition check then fails with the measured delay rather than a misleading guard failure. The UI-SPEC wording 'first 400ms after it appears' vs the product's 'after it opens' differs by the cold paint delay (264-343ms in a fresh profile); flagged for the user, not changed."
  candidate_causes:
    - "code (product): sound unlock/AudioContext in Start or handoff taps - eliminated (e3, e5, e8)"
    - "code (product): guard accepting early taps - eliminated (exact 400ms partition)"
    - "environment: fresh Playwright profile has an empty GPU shader cache; first frame of the 06-18 board stalls ~200-270ms - confirmed (e7, e10)"
    - "code (test): check's tap is not at once (polling + frame-gated actionability) - confirmed (e4, e7)"
  and_gate: "yes - the failure needs both the check's frame-gated, polled tap AND a stalled first frame (cold profile; larger since 06-18). Warm browsers (full runs) pass; before 06-18 cold failed 3/8. The fix removes the check-side condition, which is the defect; the environment condition is not a product defect."

## Symptoms

expected: a tap right after the phone handoff opens is ignored (400ms tap guard), the handoff is still open 300ms later
actual: 300ms later the handoff is closed; the next locator.tap times out (30s) waiting for dialog[data-handoff][open] > button
errors: {"group":"handoff","ok":false,"checks":13,"failed":[{"name":"phone handoff: a tap at once leaves the handoff open 300ms later (tap guard)","detail":""}],"threw":"locator.tap: Timeout 30000ms exceeded. ... waiting for locator('dialog[data-handoff][open] > button')"}
reproduction: node e2e/run.mjs handoff (3 of 3 runs at 7ce1f73 per the 06-20 executor; also with setupScreen.jsx, playScreen.jsx, shell.js reverted to a4c803a)
started: reported passing at 23c8d98 (end of 06-18); failing by a4c803a (end of 06-19) or earlier

## Eliminated

- hypothesis: H1 - the 06-19 sound change (AudioContext made in the Start tap, soundStore.unlock in the handoff tap) makes the handoff dismiss early
  evidence: e3, e5 (AudioContext deleted: fails as often or more), e8 (fails at 23c8d98 with no sound code); the guard rejected every tap under 400ms in every variant
  timestamp: e8

- hypothesis: H3 - the product guard is broken (accepts taps inside 400ms, or the dialog closes by another path)
  evidence: across 30+ instrumented runs every dismissal came from a click >= 401ms after showModal, every tap <= 395ms was ignored; no dialog.close() or other close path logged (e2)
  timestamp: e5

## Evidence

- timestamp: e1
  checked: `node e2e/run.mjs handoff` at HEAD 7ce1f73
  found: reproduced exactly (13 checks, tap-guard check failed, then locator.tap timeout)
  implication: deterministic in this environment

- timestamp: e2
  checked: temporary diag group e2e/checks/zdiag.mjs (init script logs showModal, input events, AudioContext construction, longtasks, rAF frames in page time; same Start -> waitOpen -> tap sequence as handoff.mjs firstTurns)
  found: the first tap's click handler runs 440-500ms after the handoff's showModal (guard start is in the same useLayoutEffect) in the FIRST page of a fresh browser; in a later page in the same browser it runs 160-230ms after. The guard then accepts the tap and the handoff closes (logged "handoff absent" ~12ms after the click).
  implication: the dismissal is the guard working as written; the tap is simply not "at once"

- timestamp: e3
  checked: same diag, cold browser per run, variant noaudio (window.AudioContext deleted by init script, so soundStore reports 'none' and never constructs a context) vs normal; 4 cold runs each
  found: noaudio cold: failed 4 of 4 (showModal -> click handler 440-535ms). normal cold: failed 4 of 5 (412-503ms; one at 380ms passed). Warm pages: 175-231ms, all passed. AudioContext construction costs 125-165ms inside the Start click task, but that task ends before the handoff mounts.
  implication: the sound change is NOT necessary for the failure at HEAD; the cold browser is

- timestamp: e4
  checked: clock-aligned timeline, cold noaudio run (offset page-node ~252ms)
  found: Start click task 816-973 (page), showModal 950.6; Start's Playwright click() returned at page ~1014; waitForSelector('#draw-card', attached) returned at page ~1305 although the element existed since 950; waitOpen at ~1350; tap reached the page at 1415. rAF frames after showModal: 971, 987, 1004, then nothing until 1254 (a 250ms frame gap), then steady 16ms frames.
  implication: about 290ms is lost between the click returning and the first poll result (a cold first-frame stall), then the tap's own actionability waits add ~100ms; together > 400ms

- timestamp: e5
  checked: zdiag2 (fresh Chrome per run, exact firstTurns sequence incl. the two reads before the tap), HEAD, 6 runs each variant
  found: normal closed 2/6 (tap 371-547ms after showModal); noaudio closed 5/6 (342-538ms). Every closed run had tap >= 401ms, every open run <= 395ms.
  implication: the product guard is exact at 400ms; the outcome is decided only by when the check's tap lands; sound does not worsen it

- timestamp: e6
  checked: Element Timing renderTime of the handoff heading (elementtiming set by init script), HEAD cold, 8 runs
  found: the handoff is first painted 264-343ms after showModal (guard start); the tap lands 389-501ms after showModal, i.e. 100-190ms after the handoff is on screen
  implication: in a fresh browser the first play-screen frame is presented ~300ms late

- timestamp: e7
  checked: Chrome trace of one cold noaudio run (scratchpad trace-noaudio.json)
  found: renderer main thread idle after the Start task (ends +123ms); GPU process CrGpuMain RasterDecoderImpl::DoEndRasterCHROMIUM flushes of 20-138ms plus ANGLE worker tasks (shader compile) from +136 to +383ms; no BeginMainFrame on the renderer from +196 to +407ms; Playwright's locator.tap marks its target at +327ms, then waits on page animation frames (stable check) at +408, +440, +505, +522ms and dispatches the touch at +559ms
  implication: the check's tap is gated on frame production, which is stalled by cold GPU raster; a real finger tap is not

- timestamp: e8
  checked: zdiag2 at 23c8d98 (end of 06-18, before any sound code), 8 cold runs; real group `node e2e/run.mjs handoff` at 23c8d98, 3 runs
  found: diag closed 6/8, paint 275-322ms after showModal, tap 313-619ms; real group failed 1 of 3 (same check, same throw)
  implication: the failure predates 06-19; the sound change is not the cause

- timestamp: e9
  checked: zdiag2 at 3001da5 (end of 06-17, before the 06-18 board look), 8 cold runs
  found: paint 104-133ms after showModal, rAF gap 50-83ms (vs 200-267ms after 06-18); closed 3/8 (tap 466-527ms in those, 207-301ms in the rest)
  implication: the check was already racy cold (Playwright overhead alone sometimes > 400ms); the 06-18 look roughly tripled the cold first-frame cost and pushed most cold runs over 400ms

- timestamp: e10
  checked: zdiag4, launchPersistentContext 4 times on one profile dir at HEAD
  found: launch 1 paint 310ms, tap 417ms (closed); launches 2-4 paint 112-144ms, tap 219-316ms (open)
  implication: "cold" is the empty GPU shader cache of a fresh profile; Playwright launches every run with a new temp profile, so a group run alone always starts cold; a full 13-group run warms the browser before the handoff group (why 06-18 saw it pass)

## Resolution

root_cause: "The check is wrong, not the product. 'a tap at once' in e2e/checks/handoff.mjs firstTurns was a locator.tap() made after waitForSelector polling and two reads; locator.tap waits for the element to hold still over animation frames. In a fresh Chrome profile (every e2e run) the first play-screen frame is shown 260-350ms after the handoff opens because the GPU process is busy with its first raster of the board (long RasterDecoder flushes and ANGLE worker tasks; a reused profile shows it in 110-145ms), and since 06-18's board look that stall is ~200-270ms instead of ~50-80ms. So when the handoff group runs alone (phone firstTurns is the first page) the tap reached the handoff 401-620ms after the guard started and the guard, which starts when the handoff opens (06-12 design), correctly let it through. AND-gate: needs both the frame-gated tap and the cold first frame; warm browsers (full runs) pass. Not caused by the 06-19 sound change."
fix: "e2e/checks/handoff.mjs: (1) the tap at once is a raw page.touchscreen.tap in the middle of the window issued as soon as the Start click returns (start(page, n, { tapAtOnce: true })); (2) an init-script probe records when the handoff's showModal ran and when the first click reached a handoff, and a new check asserts the tap landed inside MOTION.tapGuard; the existing 'open 300ms later' assertion is unchanged (now with a detail); (3) warmUp() shows the play screen once in a throwaway page so the first-frame GPU stall does not hold input past most of the guard; (4) HANDOFF_NOTES=1 prints the landing times. Product code unchanged; the 400ms guard unchanged."
verification:
  target_test: { result: pass, detail: "node e2e/run.mjs handoff 121 checks, passed 3 of 3 on the final file (landing 69-152ms) and 5 of 5 earlier runs of the same code (one more run did not start: transient vite build error, build re-run by hand succeeded)" }
  mutation_check: { result: pass, reason_if_skipped: "no Stryker; manual mutation instead", mutant_killed: "createTapGuard default ms 400 -> 0: the tap-guard check fails on phone, tablet and phoneWide (open false); restored from copy" }
  no_op_deletion: { result: pass, deletion_justified_by_rca: true, detail: "the removed lines are the old locator.tap first tap, replaced by a raw touch; the open-300ms-later assertion is kept and a precondition assertion added" }
  adjacent_tests: { result: pass, detail: "npm test 1560 passed 1 skipped; node e2e/run.mjs sound phone wakelock: sound 86, phone 424, wakelock 33, all ok" }
  revert_and_reconfirm: { result: pass, detail: "original check at HEAD: failed 3 of 5 runs in this session (3 of 3 per the 06-20 executor), same tap path closed 4 of 5 in the instrumented diag; fix reapplied: pass" }
  guardrail_verdict: accepted
oracle_type: specified (UI-SPEC tap guard, 06-12 design: taps in the first 400ms after the handoff opens are ignored)
files_changed: [e2e/checks/handoff.mjs]
