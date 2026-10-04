---
phase: "3"
slug: "honest-copy-on-a-tested-engine"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
# audit-milestone §5.5 distinguishes NOT-VALIDATED (draft) from PARTIAL (validated + nyquist_compliant: false) (#2117)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-10-04"
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.2, node environment (no jsdom) |
| **Config file** | `vite.config.js` (`test.include: ['src/**/*.test.{js,jsx}']`) |
| **Quick run command** | `npx vitest run src/game src/content src/pwa src/App.characterization.test.jsx src/App.flow.test.jsx src/App.smoke.test.jsx` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~10 seconds quick; ~30 seconds full (build-output test dominates) |

---

## Sampling Rate

- **After every task commit:** Run the quick run command
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| (filled by planner/executor from 03-RESEARCH.md "Phase Requirements -> Test Map") | | | ENG-01, ENG-02, ACC-04, ACC-05, ACC-06 | | | | | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/test-utils/hookHarness.js`, `src/App.characterization.test.jsx`, `src/__fixtures__/legacy-trace.json`: committed with `src/App.jsx` byte-identical to HEAD
- [ ] `src/game/*.test.js` (rng, seedCode, deck, engine, reducer, noMathRandom)
- [ ] `src/content/copy.test.js` (banned phrases, epigraph record, player names, TULIP shape)
- [ ] `src/App.flow.test.jsx` (seed UI, Play Again, install lines)
- [ ] Extend `src/build-output.test.js` (built-bundle phrase scan) and `src/pwa/startHandoff.test.js` / `startWithUpdate.test.js`
- [ ] Framework install: none

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Seeded URL loads under `vite preview`, online and offline | ENG-02 | Needs a real browser with the service worker | `npm run build && npm run preview`, open `?seed=CODE`, repeat offline |
| Two-deploy update check | Release | Needs two live deploys | docs/PWA.md procedure |
| D-13 copy sign-off | ACC-04, ACC-05, ACC-06 | Human approval of wording | Old and new lines side by side with doctrinal anchors |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
