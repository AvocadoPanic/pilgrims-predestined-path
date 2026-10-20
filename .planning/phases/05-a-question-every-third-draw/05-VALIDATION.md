---
phase: "05"
slug: "a-question-every-third-draw"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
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
| **Estimated runtime** | ~50 seconds (baseline 19 files, 622 passed, 1 skipped, 45.7 s) |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/game src/content src/QuestionCard.test.jsx`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** `npm ci && npm test && npm run build` green; every sign-off sheet approved and `node scripts/signoff.mjs <batch> --check` passing; `npm run sources:check` passing
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

Seeded per requirement from research; task IDs are filled in once plans exist.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| TBD | TBD | TBD | QST-01 | - | N/A | seeded simulation | `npx vitest run src/game/density.test.js` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | QST-01 | - | N/A | unit + render | `npx vitest run src/game/engine.test.js src/QuestionMarker.test.jsx` | extend / ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | QST-03 | - | N/A | unit | `npx vitest run src/game/engine.test.js -t "pool"` and `npx vitest run src/content/pool.test.js` | extend / ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | QST-04 | - | N/A | seeded simulation + unit | `npx vitest run src/game/density.test.js -t "exhaustion"` and `npx vitest run src/content/pool.test.js -t "size"` | ❌ W0 / final plan | ⬜ pending |
| TBD | TBD | TBD | QUIZ-01 | - | handoff ignores non-boolean `quiz` | render + unit | `npx vitest run src/App.flow.test.jsx src/pwa` | extend | ⬜ pending |
| TBD | TBD | TBD | QUIZ-02 | - | N/A | render + unit | `npx vitest run src/QuestionCard.test.jsx src/game/engine.test.js -t "quiz"` | extend | ⬜ pending |
| TBD | TBD | TBD | QUIZ-03 | - | N/A | render + content gate | `npx vitest run src/QuestionCard.test.jsx -t "reveal"` and `npx vitest run src/content/pool.test.js src/content/questions.test.js src/content/verify.test.js` | extend / ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | QUIZ-04 | - | N/A | unit + seeded property | `npx vitest run src/game/density.test.js src/game/engine.test.js -t "bonus"` | ❌ W0 / extend | ⬜ pending |
| TBD | TBD | TBD | QUIZ-05 | - | N/A | unit + render | `npx vitest run src/game/engine.test.js src/QuestionCard.test.jsx -t "wrong\|pass"` | extend | ⬜ pending |
| TBD | TBD | TBD | Guard | - | N/A | integration | `npx vitest run src/App.characterization.test.jsx src/game/engine.replay.test.js src/App.flow.test.jsx` | exists | ⬜ pending |
| TBD | TBD | TBD | Build | - | bundle holds no `sources/` text | build | `npm run build && npx vitest run src/build-output.test.js` | exists | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/simulate.mjs`: heat map, placement search, rate and exhaustion tables
- [ ] `src/game/density.test.js`: rate (quiz off and on), exhaustion, bonus properties, stream disjointness
- [ ] `src/game/rng.js` salted shuffle with tests in `src/game/rng.test.js`
- [ ] Rule-module generalization in `src/test-utils/contentRules.js` and `verify.js` (pool kind, option fields, option grade, orphan-cite walk, tradition-source rule) with negative controls
- [ ] `src/content/pool.test.js` (or extension of `questions.test.js`)
- [ ] `QUIZ_UI` strings and tests; `QUESTION_UI` lock extended at `src/content/copy.test.js`
- [ ] Characterization exemptions (screen entries and trace added-log exemption); key whitelist edit in `src/game/engine.test.js`
- [ ] Sign-off tooling for pool cards and quiz options; line-up sheet `05-LINEUP.md`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Content sign-off per sheet | QST-03, QUIZ-03 | The user is the theology and tone check (D-03) | Review each generated sheet; reply approve or give exact wording |
| Keyboard focus order, 320 by 568 layout with longest options | QUIZ-02, QUIZ-03 | `renderToString` cannot measure layout or focus | Real browser: open focuses option A; after pick focus is the result line; after Continue focus is `#draw-card`; footer stays on screen |
| Gold "?" legibility on all six colors | QST-01 | Visual contrast | Zoom check in a real browser |
| Two-deploy update check | Phase 2 carry-forward | Needs two real deploys | `docs/PWA.md` steps after the push go-ahead (D-01) |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
