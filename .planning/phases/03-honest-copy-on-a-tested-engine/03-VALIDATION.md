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
| 03-01-T1 | 03-01 | 1 | ENG-01 | T-03-01, T-03-02 | Recorder refuses unless App.jsx hashes to the legacy value | characterization | `npx vitest run src/App.characterization.test.jsx` | ❌ W0 | ⬜ pending |
| 03-01-T2 | 03-01 | 1 | ENG-01 | T-03-01 | 180 games, coverage manifest, pinned quirks, screens | characterization | `npx vitest run src/App.characterization.test.jsx` | ❌ W0 | ⬜ pending |
| 03-02-T1 | 03-02 | 2 | ENG-02, ENG-01 | T-03-03, T-03-05 | Seeded deal and reshuffle; fixture unchanged | characterization + KAT one-liner | `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx` | ❌ W0 | ⬜ pending |
| 03-02-T2 | 03-02 | 2 | ENG-02 | T-03-03 | KATs for nextFloat, codes, freshSeed; no Math.random in src | unit | `npx vitest run src/game` | ❌ W0 | ⬜ pending |
| 03-03-T1 | 03-03 | 3 | ENG-01, ENG-02 | T-03-06, T-03-08 | Pure reducer; characterization untouched and green | characterization | `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/game` | ❌ W0 | ⬜ pending |
| 03-03-T2 | 03-03 | 3 | ENG-01, ENG-02 | T-03-06, T-03-07 | Freeze vectors, scripted quirks, guards, purity, engine replay | unit | `npx vitest run src/game` | ❌ W0 | ⬜ pending |
| 03-04-T1 | 03-04 | 4 | ENG-02 | T-03-09, T-03-10, T-03-12, T-03-13 | Invalid or oversized seeds ignored; canonical code rendered as text | flow + unit | `npx vitest run src/game/seedCode.test.js src/App.flow.test.jsx` | ❌ W0 | ⬜ pending |
| 03-04-T2 | 03-04 | 4 | ENG-02 | T-03-11 | Handoff seed validated on read; Phase 2 call shapes unchanged | unit | `npx vitest run src/pwa` | extends existing | ⬜ pending |
| 03-04-T3 | 03-04 | 4 | ENG-02 | T-03-SC, T-03-13 | Seeded URL online and offline; seed survives the update reload | flow + Edge probe | `npx vitest run src/App.flow.test.jsx` and `node "$SCRATCHPAD/ppp-pwacheck/seed.mjs" carry` | ❌ W0 | ⬜ pending |
| 03-05-T1 | 03-05 | 5 | ACC-05, ENG-01 | T-03-14 | Verbatim narration move, no exemptions | characterization | `npx vitest run src/App.characterization.test.jsx` | ✅ | ⬜ pending |
| 03-05-T2 | 03-05 | 5 | ACC-05, ENG-01 | T-03-14, T-03-15 | App holds no copy; import rule; D-12 lines unchanged | unit + characterization | `npx vitest run src/content src/App.characterization.test.jsx` | ❌ W0 | ⬜ pending |
| 03-06-T1 | 03-06 | 6 | ACC-05, ACC-06 | T-03-16, T-03-18 | Guard layer 1; status-word check on names and messages | unit | `npx vitest run src/content` | ✅ | ⬜ pending |
| 03-06-T2 | 03-06 | 6 | ACC-04, ACC-05 | T-03-17, T-03-19 | Exact epigraph, record, TULIP shape, anchors off screen | unit + smoke | `npx vitest run src/content src/App.smoke.test.jsx` | ✅ | ⬜ pending |
| 03-06-T3 | 03-06 | 6 | ACC-05 | T-03-16, T-03-18 | Source and built-bundle phrase scans | unit + build | `npx vitest run src/content/sourceScan.test.js src/build-output.test.js` | extends existing | ⬜ pending |
| 03-07-T1..T3 | 03-07 | 7 | ACC-04, ACC-05, ACC-06 | T-03-20, T-03-21 | Blocking D-13 sign-off recorded verbatim | manual gate + `npm test` | `npm test` | n/a | ⬜ pending |
| 03-08-T1..T2 | 03-08 | 8 | all | T-03-22 to T-03-25, T-03-SC | Push only on explicit go-ahead; live two-deploy check | manual gate + live probe | `node "$SCRATCHPAD/ppp-pwacheck/live-update3.mjs" <A7> <B7>` | n/a | ⬜ pending |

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
