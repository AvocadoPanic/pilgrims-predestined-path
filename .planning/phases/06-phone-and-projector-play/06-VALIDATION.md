---
phase: "06"
slug: "phone-and-projector-play"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-06"
---

# Phase 06 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Source: `06-RESEARCH.md` § Validation Architecture.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.2 (node environment, `renderToString`, no jsdom) for logic; playwright-core 1.65.1 driving the installed Chrome for layout and interaction (nested `e2e/` package) |
| **Config file** | `vite.config.js` (`test.include: ['src/**/*.test.{js,jsx}']`); e2e entry `e2e/run.mjs` (Wave 0 creates it) |
| **Quick run command** | `npx vitest run src/ui src/layout` |
| **Full suite command** | `npm test` then `node e2e/run.mjs` |
| **Estimated runtime** | ~83 seconds for `npm test` (2026-12-07: 1691 passed, 1 skipped, 46 files; planning baseline was 1027 passed, 23 files) plus the e2e groups |

---

## Sampling Rate

- **While working on a task (after every change):** Run the task's fast gate, which is the first `<automated>` command in its `<verify>` block: a vitest or plain node command with no browser (typically `npx vitest run` on the touched folders or test files)
- **At the end of each task, before its commit:** Run the task's e2e command once (`node e2e/run.mjs <groups>`). It drives Chrome against a fresh production build and is never the per-edit loop
- **After every plan wave:** Run `npm test` and the e2e groups that wave's plans name
- **Before `/gsd-verify-work`:** Full `npm test` green, all e2e groups green, D-24 screenshots produced, two-deploy check run
- **Max feedback latency:** 60 seconds for the fast gate; the end-of-task e2e run is outside that budget by design

Every task in the 29 plans lists a fast gate first, with one exception: the release task (plan 06-29 Task 3) writes no code, and its check is the live site and the deploy run by nature.

---

## Per-Task Verification Map

Filled in by the planner and executor as tasks get IDs. Requirement-level map (from research):

| Requirement | Behavior | Test Type | Automated Command | File Exists | Status |
|-------------|----------|-----------|-------------------|-------------|--------|
| LAY-01 | Camera centers the active token at 390x844 DPR3, insets 47/34 | e2e | `node e2e/run.mjs camera` (insets asserted in `e2e/checks/phone.mjs`) | ✅ | ⚠️ flaky (camera 102/102; projector frame-gap timing flakes on a busy machine, passes alone) |
| LAY-01 | Smallest board label at least 12 px high at 390 wide | e2e | `node e2e/run.mjs phone camera` | ✅ | ✅ green (phone 424) |
| LAY-01 | Question card bottom sheet at 320x568 and 390x844, Large off and on | e2e | `node e2e/run.mjs card overflow` | ✅ | ✅ green (card 81, overflow 391) |
| LAY-01 | Pure camera offset math | unit | `npx vitest run src/ui/camera.test.js` | ✅ | ✅ green |
| LAY-01 | Page never scrolls during play or end | e2e | `node e2e/run.mjs shell phone wide` | ✅ | ✅ green (126 / 424 / 103) |
| LAY-01 | Drag pans, tap under 8 px does nothing, next draw snaps back | e2e | `node e2e/run.mjs camera` | ✅ | ✅ green (102) |
| LAY-02 | Legibility at 1920x1080 and 1366x650 | e2e | `node e2e/run.mjs wide` | ✅ | ✅ green (103) |
| LAY-02 | Side panel order | e2e + unit | `node e2e/run.mjs wide`; `npx vitest run src/layout` | ✅ | ✅ green |
| LAY-03 | Large text multiplies computed text by 1.3333 | e2e | `node e2e/run.mjs large-text` | ✅ | ✅ green (85) |
| LAY-03 | Large text survives Play Again and the update handoff | unit + e2e | `npx vitest run src/pwa/startHandoff.test.js src/App.flow.test.jsx`; `node e2e/run.mjs two-deploy` | ✅ | ✅ green (two-deploy 44, through a real reload) |
| LAY-04 | Every `CONTRAST_PAIRS` entry at least 4.5 (3 for marks), alpha flattened | unit | `npx vitest run src/ui/contrast.test.js` | ✅ | ✅ green |
| LAY-04 | Rendered colors in allowlist; retired colors absent | unit | `npx vitest run src/ui/colors.test.jsx` | ✅ | ✅ green |
| LAY-04 | In-browser computed-style contrast walker | e2e | `node e2e/run.mjs contrast` | ✅ | ✅ green (155) |
| LAY-05 | Handoff "Pass to {name}" on phone and wide-compact | e2e + unit | `node e2e/run.mjs handoff`; `npx vitest run src/layout` | ✅ | ✅ green (135; tap guard from first paint since f173d00) |
| LAY-05 | Wide-full Pass-to label and prefix | unit (flow) | `npx vitest run src/App.flow.test.jsx` | ✅ | ✅ green |
| LAY-06 | Wake lock wrapper behavior with fakes | unit | `npx vitest run src/ui/wakeLock.test.js` | ✅ | ✅ green |
| LAY-06 | Real Chrome wake lock request, re-acquire, release | e2e | `node e2e/run.mjs wakelock` | ✅ | ✅ green (33) |
| Determinism | No reducer or trace change; fixture byte-identical | unit | `npx vitest run src/game src/App.characterization.test.jsx` | ✅ | ✅ green |
| Reduced motion | Nothing runs over 200 ms under `reducedMotion: 'reduce'` | e2e | `node e2e/run.mjs reduced-motion` | ✅ | ✅ green (82) |
| Sound | Fake `AudioContext` rules | unit + e2e | `npx vitest run src/ui/sound.test.js`; `node e2e/run.mjs sound` | ✅ | ✅ green (sound e2e 248) |
| PWA | Build gate; two-deploy update check | build + e2e | `npx vitest run src/build-output.test.js`; `node e2e/run.mjs two-deploy`; `node e2e/run.mjs live-update --no-build --redeploy --run 47792678330` | ✅ | ✅ green (two-deploy 44; live-update 42 on the live site after the redeploy) |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

Plan mapping (planner on claude-fable-5-2, 2026-12-06; replaces the table left by the discarded run). Revised the same day after the first plan check: the eight plans that changed more than 10 files were each split into a plan and a follow-on plan, and the plans were renumbered in execution order, so the phase has 29 plans in 24 waves (follow-on plans: 06-05, 06-08, 06-14, 06-17, 06-20, 06-22, 06-24, 06-27). The e2e group names are the files the plans create under e2e/checks/. The research names in the table above map to them as: camera-phone and drag to `camera`; legibility-phone to `camera` and `phone`; sheet-phone to `card` (and `overflow` for Large text); no-scroll to `shell`, `phone` and `wide`; legibility-wide and panel-order to `wide`; large-text to `large-text`; contrast to `contrast`; handoff to `handoff`; wakelock to `wakelock`; reduced-motion to `reduced-motion`; two-deploy to `two-deploy` and `live-update`.

| Plan | Wave | Requirement(s) | Automated checks (fast gate first, e2e at the end of the task) |
|------|------|----------------|------------------|
| 06-01 | 1 | LAY-01, LAY-02 | `node e2e/seeds.mjs`; `node e2e/run.mjs smoke`; `node e2e/run.mjs shell --expect-fail` |
| 06-02 | 1 | LAY-04 | `npx vitest run src/ui` (mutation proof on TEXT_MUTED) |
| 06-03 | 1 | LAY-05, LAY-04 | `npx vitest run src/content/copy.test.js src/test-utils/trace.test.js src/App.characterization.test.jsx`; fixture guard |
| 06-04 | 2 | LAY-01, LAY-02 | Phase 5 vitest command; `npx vitest run src/build-output.test.js`; `node e2e/run.mjs shell smoke` |
| 06-05 | 3 | LAY-01, LAY-02 | `npx vitest run src/ui/layoutStore.test.js src/layout/shell.test.jsx`; fixture guard; `node e2e/run.mjs shell smoke` |
| 06-06 | 4 | LAY-01, LAY-02 | `npx vitest run src/ui/camera.test.js src/layout/BoardViewport.test.jsx`; `node e2e/run.mjs camera` |
| 06-07 | 5 | LAY-02, LAY-05, LAY-04 | Phase 5 vitest command; fixture guard; `node e2e/run.mjs wide camera shell` |
| 06-08 | 6 | LAY-02, LAY-05 | `npx vitest run src/layout src/ui`; `node e2e/run.mjs wide camera shell smoke` |
| 06-09 | 7 | LAY-01 | `npx vitest run src/layout`; `node e2e/run.mjs phone` |
| 06-10 | 7 | LAY-01, LAY-02 | `npx vitest run src/QuestionCard.test.jsx`; `node e2e/run.mjs card` |
| 06-11 | 7 | LAY-01, LAY-02, LAY-04 | `npx vitest run src/layout src/App.characterization.test.jsx`; `node e2e/run.mjs setup` |
| 06-12 | 8 | LAY-05 | `npx vitest run src/ui/turnView.test.js src/App.flow.test.jsx`; `node e2e/run.mjs handoff` |
| 06-13 | 9 | LAY-03 | `npx vitest run src/layout`; `node e2e/run.mjs large-text` |
| 06-14 | 10 | LAY-03 | `npx vitest run src/pwa src/App.flow.test.jsx`; `node e2e/run.mjs large-text shell smoke` |
| 06-15 | 11 | LAY-06 | `npx vitest run src/ui/wakeLock.test.js`; `node e2e/run.mjs wakelock` |
| 06-16 | 12 | LAY-04 | `npx vitest run src/ui src/layout` (with `colors.test.jsx`, `styleScan.test.js`, `SVGBoard.test.jsx`; halo mutation proof); `node e2e/run.mjs contrast` |
| 06-17 | 13 | LAY-01 to LAY-04 (overflow backstops; the D-23 layout gate) | `npm test`; `node e2e/run.mjs overflow contrast`; every group in one run |
| 06-18 | 14 | game feel: look (D-19) | `npx vitest run src/layout`; `node e2e/run.mjs look camera contrast` |
| 06-19 | 14 | game feel: sound (D-20, D-21) | `npx vitest run src/ui/sound.test.js src/ui/settingsStore.test.js`; `node e2e/run.mjs sound smoke` |
| 06-20 | 15 | game feel: sound controls (D-21) | `npx vitest run src/layout src/ui`; `node e2e/run.mjs sound setup large-text contrast` |
| 06-21 | 16 | game feel: motion (D-19) | `npx vitest run src/ui/presenter.test.js src/layout/SVGBoard.test.jsx`; fixture guard; `node e2e/run.mjs motion camera look` |
| 06-22 | 17 | game feel: motion (D-19) | Phase 5 vitest command; `npx vitest run src/layout src/ui`; `node e2e/run.mjs motion camera handoff card phone wide` |
| 06-23 | 18 | game feel: motion (D-19) | `npx vitest run src/layout/CardView.test.jsx src/ui/presenter.test.js`; `node e2e/run.mjs motion handoff look` |
| 06-24 | 19 | game feel: motion (D-19) | `npx vitest run src/layout src/ui` (with `motionCss.test.js`); `node e2e/run.mjs reduced-motion motion card handoff phone` |
| 06-25 | 20 | game feel: celebrations (D-19) | `npx vitest run src/ui/presenter.test.js src/layout`; `node e2e/run.mjs celebrations reduced-motion` |
| 06-26 | 21 | game feel: sound cues (D-19 to D-21) | `npx vitest run src/ui/presenter.test.js src/layout`; `node e2e/run.mjs sound handoff card contrast` |
| 06-27 | 22 | game feel: sound cues (D-19 to D-21) | `npm test`; `node e2e/run.mjs sound overflow reduced-motion` |
| 06-28 | 23 | all (D-24) | `node --check e2e/checks/signoff.mjs`; `node e2e/run.mjs signoff --out <phase folder>/signoff`; blocking look approval; every group |
| 06-29 | 24 | all (D-25) | script syntax check; path-scoped pre-push gate; every group; `node e2e/run.mjs two-deploy --no-build`; `node e2e/run.mjs live-update --no-build --push` after "push" |

---

## Wave 0 Requirements

- [x] `src/ui/tokens.js`, `contrast.js`, `contrast.test.js`, `colors.test.jsx` (RESEARCH and PATTERNS name it `colors.test.js`; it renders JSX, so the plans use `.jsx`): the contrast contract as data and tests
- [x] `src/ui/layoutStore.js`, `camera.js`, `presenter.js`, `wakeLock.js`, `sound.js`, `settingsStore.js` with node tests (fake `matchMedia`, fake `navigator`/`document`, fake `AudioContext`, fake scheduler)
- [x] Comparator updates in `src/test-utils/trace.js` and `INTENTIONAL_COPY_CHANGES`, done before the layout restructure
- [x] `e2e/` nested package: `run.mjs` (build, serve, launch) and `seeds.mjs`
- [x] Camera glide spike before the layout is built on it
- [x] `npm install --save-exact --ignore-scripts playwright-core@1.65.1` inside `e2e/`, after a human-verify checkpoint (package legitimacy flagged SUS for recency only)

Where these land in the plans: the e2e package, seeds and the legitimacy checkpoint are plan 06-01; tokens and the contrast math are 06-02; the comparator options are 06-03 (switched on in 06-07 and 06-21); `layoutStore.js` is 06-05; `camera.js` and the glide spike are 06-06; `wakeLock.js` is 06-15; `colors.test.jsx` is 06-16; `sound.js` and `settingsStore.js` are 06-19; `presenter.js` is 06-21. Each module is created together with its test file in the task that first needs it, so no task runs against a missing test.

---

## Manual-Only Verifications

Per the project memory rule "Claude does all testing", items Claude cannot test are dropped, not handed to the user. Recorded here so the drop is visible:

| Behavior | Requirement | Why not automated | Closest automated substitute |
|----------|-------------|-------------------|------------------------------|
| iOS Safari moving toolbars and safe areas on a real iPhone | LAY-01 | Needs a physical device | CDP safe-area override 47/34 and an 844 to 750 viewport resize |
| Home Screen app wake lock (iOS 18.4 fix) | LAY-06 | Needs a physical device | Unsupported-path unit test; Playwright WebKit no-support check |
| Physical projector legibility across a room | LAY-02 | Needs hardware and a room | Computed px proxy at 1920x1080 plus the D-24 screenshot sign-off |
| iOS audio unlock | Sound | Needs a physical device | Fake `AudioContext` unit tests |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s (fast gates; 06-17 T1 and 06-27 T1 use `npm test`, now about 83s)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-12-07 (validate-phase audit: 0 gaps; 57 of 58 tasks have an automated verify, the 58th is the 06-01 install-approval checkpoint)

## Validation Audit 2026-12-08

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
