---
phase: "05"
slug: "a-question-every-third-draw"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: true) (#2117)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-20"
---

# Phase 05: Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Source: `05-RESEARCH.md` "## Validation Architecture".

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.2, node environment, `react-dom/server` `renderToString`, hook harness `src/test-utils/hookHarness.js`; no jsdom |
| **Config file** | `vite.config.js` (`test.include: ['src/**/*.test.{js,jsx}']`) |
| **Quick run command** | `npx vitest run src/game src/content src/QuestionCard.test.jsx` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~35 seconds (at phase end 2026-10-22: 23 files, 1013 passed, 1 skipped, 33.8 s; baseline before the phase 19 files, 622 passed, 45.7 s) |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/game src/content src/QuestionCard.test.jsx`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** `npm ci && npm test && npm run build` green; every sign-off sheet approved and `node scripts/signoff.mjs <batch> --check` passing; `npm run sources:check` passing
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

Filled from the 27 plans (2026-10-20). Content batch plans 05-10, 05-12, 05-13 and 05-15 to 05-25 repeat the same two commands per task (`npm run sources:check`, then `npx vitest run src/content src/game src/QuestionCard.test.jsx`); sign-off plans run `node scripts/signoff.mjs <batch> --check && npm test`.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-T1 | 05-01 | 1 | QST-01, QST-03 | T-05-01, T-05-02 | fixture never re-recorded; a question-space landing always ends in a card or a rest stop | integration | `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content src/QuestionCard.test.jsx` | extend | ✅ green |
| 05-01-T2 | 05-01 | 1 | QST-01, QST-03 | T-05-02 | pool branch pinned (mutation) | unit + render | `npx vitest run src/game src/content src/QuestionCard.test.jsx src/QuestionMarker.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx` | exists | ✅ green |
| 05-02-T1..T3 | 05-02 | 1 | QST-03, QST-04 | T-05-03 | approval only by the user's reply | doc check | node line-up checks in the plan | exists | ✅ green |
| 05-03-T1 | 05-03 | 2 | QST-01, QST-04 | T-05-04 | shipped placement meets the hard exclusions and the distance-2 preference before the gate is written | seeded simulation | `node scripts/simulate.mjs tables` and the placement check (prints "placement ok") | exists | ✅ green |
| 05-03-T2 | 05-03 | 2 | QST-01, QST-04 | T-05-04 | gate size mutation caught | seeded simulation | `npx vitest run src/game/density.test.js src/game/engine.test.js src/content/copy.test.js` | exists | ✅ green |
| 05-04-T1 | 05-04 | 2 | QUIZ-03, QST-03 | T-05-05 | no gate skips pool or option text | content gate | `npx vitest run src/content src/test-utils/readability.test.js` | exists | ✅ green |
| 05-04-T2 | 05-04 | 2 | QUIZ-03 | T-05-05 | each widened rule has a failing control | negative controls | `npx vitest run src/content` | extend | ✅ green |
| 05-04-T3 | 05-04 | 2 | QUIZ-03 | T-05-06 | sheets tied to shipped text (WR-03) | drift gate | `npx vitest run src/content/signoff.test.js src/content` | exists | ✅ green |
| 05-05-T1 | 05-05 | 2 | QUIZ-01, QUIZ-02, QUIZ-03, QUIZ-05 | T-05-07, T-05-08, T-05-09 | ANSWER validated and once-only; text nodes only; no soft lock | integration | `npx vitest run src/App.characterization.test.jsx src/App.flow.test.jsx src/App.smoke.test.jsx src/game src/content src/QuestionCard.test.jsx` | extend | ✅ green |
| 05-05-T2 | 05-05 | 2 | QUIZ-02, QUIZ-03, QUIZ-05 | T-05-07 | second ANSWER ignored (mutation) | unit + render | `npx vitest run src/game src/QuestionCard.test.jsx src/content src/App.flow.test.jsx` | extend | ✅ green |
| 05-06-T1..T2 | 05-06 | 3 | QST-03, QUIZ-03 | T-05-10, T-05-11 | quotes exact; no source text in the bundle | content gate | `npm run sources:check` and `npx vitest run src/content/pool.test.js src/content src/QuestionCard.test.jsx` | extend | ✅ green |
| 05-07-T1 | 05-07 | 3 | QUIZ-01 | T-05-12 | handoff quiz only when exactly true | integration | `npx vitest run src/pwa src/App.flow.test.jsx src/App.characterization.test.jsx` | extend | ✅ green |
| 05-07-T2 | 05-07 | 3 | QUIZ-01 | T-05-12, T-05-13 | non-boolean refused (mutation); only numP, seed, quiz saved | unit | `npx vitest run src/pwa` | extend | ✅ green |
| 05-08-T1 | 05-08 | 4 | QUIZ-04, QST-01 | T-05-14 | bonus capped and single | integration | `npx vitest run src/App.flow.test.jsx src/App.characterization.test.jsx src/game src/content src/QuestionCard.test.jsx` | extend | ✅ green |
| 05-08-T2 | 05-08 | 4 | QUIZ-04, QST-01 | T-05-14 | wrong answers earn nothing (mutation) | unit + seeded property | `npx vitest run src/game src/QuestionCard.test.jsx src/content/copy.test.js` | extend | ✅ green |
| 05-09-T1..T3 | 05-09 | 5 | QST-03, QUIZ-02, QUIZ-03, QUIZ-04 | T-05-15, T-05-16, T-05-SC | approval only by the user's reply; scratch install registry-checked | sheet + browser | `node scripts/signoff.mjs p5-tracer --check` and `node "$SCRATCHPAD/ppp-pwacheck/quiz-check.mjs" tracer` | exists | ✅ green |
| 05-10..05-26 | content and sign-off plans | 6 to 22 | QST-03, QST-04, QUIZ-03 | T-05-17 to T-05-41 | quotes exact; approvals only by the user's reply | content gate + sheet | per-task commands named above | extend | ✅ green |
| 05-27-T1 | 05-27 | 23 | QST-03, QST-04, QUIZ-03 | T-05-SC | size gate mutation caught | release gate + browser | `npx vitest run src/content/pool.test.js src/content/signoff.test.js src/game/density.test.js` and `node "$SCRATCHPAD/ppp-pwacheck/quiz-check.mjs" full` | extend | ✅ green |
| 05-27-T3 | 05-27 | 23 | all eight | T-05-42 to T-05-45 | one push only after the user's push answer; no mid-game reload | build + live | `npm ci && npm test && npm run build` then the live script and `gh run` checks | exists | ✅ green |
| 05-28-T1..T2 | 05-28 (gap G-05-2) | gap 1 | QUIZ-02 | none | first focus on option A, or the reveal button on a Phase 4 card; a forced reopen lands on the result line or answer | unit + browser | `npx vitest run src/QuestionCard.test.jsx` and `node "$SCRATCHPAD/ppp-pwacheck/focus-check.mjs" all` | extend | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] `scripts/simulate.mjs`: heat map, placement search, rate and exhaustion tables
- [x] `src/game/density.test.js`: rate (quiz off and on), exhaustion, bonus properties, stream disjointness
- [x] `src/game/rng.js` salted shuffle with tests in `src/game/rng.test.js`
- [x] Rule-module generalization in `src/test-utils/contentRules.js` and `verify.js` (pool kind, option fields, option grade, orphan-cite walk, tradition-source rule) with negative controls
- [x] `src/content/pool.test.js` (or extension of `questions.test.js`)
- [x] `QUIZ_UI` strings and tests; `QUESTION_UI` lock extended at `src/content/copy.test.js`
- [x] Characterization exemptions (screen entries and trace added-log exemption); key whitelist edit in `src/game/engine.test.js`
- [x] Sign-off tooling for pool cards and quiz options; line-up sheet `05-LINEUP.md`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Content sign-off per sheet | QST-03, QUIZ-03 | The user is the theology and tone check (D-03) | Review each generated sheet; reply approve or give exact wording |
| Keyboard focus order, 320 by 568 layout with longest options | QUIZ-02, QUIZ-03 | `renderToString` cannot measure layout or focus | Real browser: open focuses option A; after pick focus is the result line; after Continue focus is `#draw-card`; footer stays on screen |
| Gold "?" legibility on all six colors | QST-01 | Visual contrast | Zoom check in a real browser |
| Two-deploy update check | Phase 2 carry-forward | Needs two real deploys | Done 2026-10-22 in plan 05-27 by the scripted Edge live check (103 checks, none failed; deploy run 39824076525 passed). The real-device counterpart is the last row below |
| Quiz card on a phone in portrait (Safari and the installed app) | QUIZ-02, QUIZ-03 | Real device toolbar and home indicator | Options and Pass readable; only the card body scrolls; Pass and Continue stay above the toolbar and home indicator (pending UAT, 05-27-SUMMARY) |
| Keyboard and screen reader on desktop (NVDA or Narrator) | QUIZ-02 | Assistive technology | Focus starts on option A; Tab cycles A, B, C, Pass; Escape does nothing; the result line is read and focused after a pick; focus returns to the draw button after Continue (pending UAT) |
| Gold "?" on a phone across all six colors, including yellow | QST-01 | Visual contrast on a real screen | Look at each question space on a phone (pending UAT) |
| Update offer on a real device | QUIZ-01 | Needs a real installed app across a deploy | After a full close and reopen the hint appears and Start loads the new build; a game in progress through a deploy is never reloaded (pending UAT) |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-22 by /gsd-validate-phase 5 (no automatable gaps: all eight requirements COVERED by green tests; sign-off and device checks listed under Manual-Only)

## Validation Audit 2026-10-22

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
