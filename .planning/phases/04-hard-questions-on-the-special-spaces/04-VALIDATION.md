---
phase: "04"
slug: "hard-questions-on-the-special-spaces"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-10-18"
---

# Phase 04: Validation Strategy

> Per-phase validation contract for feedback sampling during execution. Seeded from `04-RESEARCH.md` "Validation Architecture"; the per-task map is filled in when plans exist.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 5.0.2, node environment, `renderToString` (no jsdom) |
| **Config file** | `vite.config.js` (`test.include: ['src/**/*.test.{js,jsx}']`) |
| **Quick run command** | `npx vitest run src/content src/game src/QuestionCard.test.jsx` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~55 seconds (baseline 2026-10-18: 15 files, 362 passed, 1 skipped) |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/content src/game src/QuestionCard.test.jsx`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite green, production build, all sign-off files approved, then the two-deploy update check from `docs/PWA.md` (manual, after the user's push go-ahead)
- **Max feedback latency:** 60 seconds

---

## Requirement Test Map (from research)

| Req ID | Behavior | Test Type | Automated Command | File Exists |
|--------|----------|-----------|-------------------|-------------|
| QST-02 | `QUESTIONS` has exactly the 18 indices from `board.js`; ids unique; tracer question text matches CONTEXT | unit | `npx vitest run src/content/questions.test.js` | W0 |
| QST-05 | Every card has quip, 2-3 sentence answer, Go deeper with citations, one verse, one discussion line; `QuestionView` renders each | unit + render | `npx vitest run src/content/questions.test.js src/QuestionCard.test.jsx` | W0 |
| QST-06 | Frame label on every card; comparison only on Castle of Rome, Martin Luther, Path of Election with own-tradition cites | unit | `npx vitest run src/content/questions.test.js` | W0 |
| QST-07 | Second landing on an asked space shows quip + "Show answer again", not the answer | unit + render | `npx vitest run src/game/engine.test.js src/QuestionCard.test.jsx` | extend |
| QST-08 | Trap landing opens one card; later stuck turns open none | unit | `npx vitest run src/game/engine.test.js -t "question"` | extend |
| QST-09 | Shortcut landing waits on the card; `CONTINUE` moves the pilgrim and emits the shortcut event | unit | `npx vitest run src/game/engine.test.js -t "question"` | extend (rewrites old shortcut tests) |
| QST-10 | Voices per space; no quotation marks outside cite-record segments; narrated quotes come from cite records | unit | `npx vitest run src/content/questions.test.js` | W0 |
| ACC-01 | Every cite has a complete verification record (edition, source URL, date checked), epigraph included; negative controls fail | unit | `npx vitest run src/content/verify.test.js` | W0 |
| ACC-02 | Public-domain quotes match cached source text after whitespace folding; doctored quote fails | unit | `npx vitest run src/content/verify.test.js` | W0 |
| ACC-03 | Registry editions match decided editions; WCF cites carry no American alteration | unit | `npx vitest run src/content/verify.test.js` | W0 |
| ACC-07 | Quip and answer Flesch-Kincaid at most 8.0 or an approved exception; warm tone on trap cards | unit | `npx vitest run src/content/questions.test.js src/test-utils/readability.test.js` | W0 |
| ACC-08 | Castle of Rome text avoids the ribbing denylist; Catholic claims carry Trent/CCC cites | unit | `npx vitest run src/content/questions.test.js` | W0 |
| Engine guard | 180 recorded games, curated traces and replay digests unchanged | integration | `npx vitest run src/App.characterization.test.jsx src/game/engine.replay.test.js` | exists, driver edits |
| Full flow | Real App plays to the end through every Continue; seed-link flows pass | integration | `npx vitest run src/App.flow.test.jsx` | exists, driver edit |
| Build | Bundle holds no `sources/` text and passes the banned-phrase layer | build | `npm run build && npx vitest run src/build-output.test.js` | exists |

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 04-01-T1 | 04-01 | 1 | QST-02, QST-05, QST-07, QST-08, QST-09 | T-04-01, T-04-03 | Card cannot be dismissed without Continue; fixture never re-recorded | integration + build | `npx vitest run src/App.characterization.test.jsx src/App.smoke.test.jsx src/App.flow.test.jsx src/game src/content` then `npm run build` | extend (driver edits) | green |
| 04-01-T2 | 04-01 | 1 | QST-07, QST-08, QST-09 | T-04-01 | NEXT ignored while a card is open (mutation) | unit + mutation | `npx vitest run src/game src/App.flow.test.jsx` | W0 (new tests) | green |
| 04-02-T1 | 04-02 | 2 | ACC-01, ACC-02, ACC-03 | T-04-04, T-04-05, T-04-06 | Raw downloads hashed; parsed as text in an mkdtemp dir; a second refresh changes nothing | network script + unit | `npm run sources:check`; `npx vitest run src/content src/game src/App.flow.test.jsx`; refresh rerun leaves sources/ clean | W0 | green |
| 04-02-T2 | 04-02 | 2 | ACC-01, ACC-02, QST-10 | T-04-06, T-04-07, T-04-08 | Every check has a negative control; no registry url or hash in the bundle | unit + build + mutation | `npx vitest run src/content/verify.test.js src/build-output.test.js` | W0 | green |
| 04-03-T1 | 04-03 | 3 | QST-02, QST-05 | T-04-32 | A malformed record fails npm test (empty-quip mutation) | unit + mutation | `npx vitest run src/content/questions.test.js src/content` | W0 | green |
| 04-03-T2 | 04-03 | 3 | QST-05, QST-07, QST-09 | T-04-01, T-04-02, T-04-32 | No raw-HTML sink or link in the card; fallback renders; state mutation caught | render + mutation | `npx vitest run src/QuestionCard.test.jsx src/content src/App.flow.test.jsx` | W0 | green |
| 04-03-T3 | 04-03 | 3 | ACC-01, ACC-03 | T-04-07 | Rights notes; one record kind for every quotation | full suite | `npm test` | extend | green |
| 04-04-T1 | 04-04 | 4 | ACC-07 | T-04-10 | Grade-14 answer mutation is caught | unit + mutation | `npx vitest run src/test-utils/readability.test.js src/content` | W0 | green |
| 04-04-T2 | 04-04 | 4 | ACC-07, ACC-08, QST-06, QST-10 | T-04-10 | Tone, fairness, voice and comparison rules each have negative controls | unit | `npx vitest run src/content src/test-utils/readability.test.js` | W0 | green |
| 04-04-T3 | 04-04 | 4 | QST-05 (D-16) | T-04-09 | Sheet regenerated from shipped data; `--check` refuses drift | script | `node scripts/signoff.mjs tracer --check` | W0 | green |
| 04-05-T1 | 04-05 | 5 | QST-05 | T-04-SC | playwright-core stays in the scratchpad; script regenerated from its committed spec (Task 1 step 2) when missing | browser (scratch) | `node "$SCRATCHPAD/ppp-pwacheck/card-check.mjs" tracer` (after an existence check) | scratch (spec in plan) | green |
| 04-05-T2 | 04-05 | 5 | QST-05, ACC-07 | T-04-11 | Blocking-human sign-off | checkpoint | `node scripts/signoff.mjs tracer --check && npm test` | n/a | green |
| 04-05-T3 | 04-05 | 5 | QST-05, ACC-07 | T-04-12 | Edits word for word; gates unchanged | full suite + script | `npm test`; `node scripts/signoff.mjs tracer --check` | n/a | green |
| 04-06-T1 | 04-06 | 6 | QST-02, QST-08, ACC-03 | T-04-13 | HC and Dort count invariants and known answers | network script + unit | `npm run sources:check`; `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx` | extend | green |
| 04-06-T2 | 04-06 | 6 | QST-02, ACC-07 | T-04-14 | Schaff Heidelberg only | unit + script | same vitest command; `node scripts/signoff.mjs traps --check` | extend | green |
| 04-07-T1 | 04-07 | 7 | QST-02, ACC-07 | T-04-15 | Blocking-human sign-off | checkpoint | `node scripts/signoff.mjs traps --check && npm test` | n/a | green |
| 04-07-T2 | 04-07 | 7 | QST-02, ACC-07 | T-04-16 | Edits word for word; warm gates unchanged | full suite + script | `npm test`; `node scripts/signoff.mjs traps --check` | n/a | green |
| 04-08-T1 | 04-08 | 8 | QST-10, QST-06, ACC-03 | T-04-17, T-04-18 | Small Catechism reference-only test | network script + unit | `npm run sources:check`; `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx` | extend | green |
| 04-08-T2 | 04-08 | 8 | QST-10, QST-02 | T-04-17 | Misattribution scan over every copy string; fixture untouched | unit + integration | same vitest command plus `src/App.smoke.test.jsx`; fixture git check | extend | green |
| 04-09-T1 | 04-09 | 9 | QST-02, QST-10, ACC-03 | T-04-33, T-04-34 | NPNF from CCEL only; Augustine quoted only through verified cites | network script + unit | `npm run sources:check`; vitest | extend | green |
| 04-09-T2 | 04-09 | 9 | QST-02, QST-10 | T-04-34 | Sheet covers all six character cards; `--check` refuses drift | unit + script | vitest; `node scripts/signoff.mjs characters --check` | extend | green |
| 04-10-T1 | 04-10 | 10 | QST-10, ACC-03 | T-04-19 | Blocking-human sign-off | checkpoint | `node scripts/signoff.mjs characters --check && npm test` | n/a | green |
| 04-10-T2 | 04-10 | 10 | QST-10, ACC-03 | T-04-20 | Requirement reworded only on the user's option (b) | full suite + script | `npm test`; `node scripts/signoff.mjs characters --check` | n/a | green |
| 04-11-T1 | 04-11 | 11 | QST-06, ACC-08, ACC-01 | T-04-21, T-04-22 | CCC stored as reference only | network script + unit | `npm run sources:check`; vitest; ccc no-text check | extend | green |
| 04-11-T2 | 04-11 | 11 | QST-06, QST-09 | T-04-23 | Remonstrance invariants | network script + unit | `npm run sources:check`; vitest | extend | green |
| 04-12-T1 | 04-12 | 12 | QST-02, ACC-03 | T-04-25 | Confessions from CCEL NPNF only | network script + unit | `npm run sources:check`; vitest | extend | green |
| 04-12-T2 | 04-12 | 12 | QST-02, ACC-07, ACC-08 | T-04-35 | Tradition sources kept off landmark cards | unit + network script | `npx vitest run src/content src/game src/QuestionCard.test.jsx src/App.flow.test.jsx`; `npm run sources:check` | extend | green |
| 04-13-T1 | 04-13 | 13 | ACC-01 | T-04-36 | Every ANCHORS citation resolves | full suite | `npm run sources:check`; `npm test` | extend | green |
| 04-13-T2 | 04-13 | 13 | QST-02 | T-04-24 | Exactly 18 records required | full suite + script | `npm test`; `node scripts/signoff.mjs places --check`; 18-index check | extend | green |
| 04-14-T1 | 04-14 | 14 | QST-06, ACC-08 | T-04-26 | Blocking-human sign-off | checkpoint | `node scripts/signoff.mjs places --check && npm test` | n/a | green |
| 04-14-T2 | 04-14 | 14 | QST-06, ACC-08, QST-02 | T-04-27 | Rename only through named exemptions | full suite + script | `npm test`; all four sheets approved | n/a | green |
| 04-15-T1 | 04-15 | 15 | QST-02, QST-05, QST-07, QST-09 | T-04-SC | playwright-core stays in the scratchpad; scripts regenerated from committed specs (plan 04-05 Task 1 steps 1 and 2, Task 1 step 1 here) when missing | browser (scratch) | `node "$SCRATCHPAD/ppp-pwacheck/card-check.mjs" full` (after an existence check) | scratch (spec in plan) | green |
| 04-15-T2 | 04-15 | 15 | ACC-01 | T-04-28 | Push offered only with four approvals and 18 cards | checkpoint | approval-line and 18-card check (verify block) | n/a | green |
| 04-15-T3 | 04-15 | 15 | QST-02, QST-05, ACC-01 | T-04-28, T-04-29, T-04-30, T-04-31 | One push; game in progress never reloaded; live script written fresh from Task 3 step 3 and plan 03-08 | release + live browser | `npm ci && npm test && npm run build`; `live-update4.mjs` (after an existence check); `gh run` checks | scratch (spec in plan) | green |

*Status: pending / green / red / flaky*

---

## Wave 0 Requirements

- [x] `src/test-utils/sources.js` (`fold`, `matchQuote`, `loadSource`), `src/test-utils/readability.js`, `src/test-utils/readability.test.js`
- [x] `src/content/questions.js`, `src/content/questions.test.js`, `src/content/verify.test.js`
- [x] `sources/registry.json`, `sources/extracts/*.json`, `sources/README.md`, `scripts/fetch-sources.mjs`, `scripts/signoff.mjs`, `docs/SOURCES.md`
- [x] `src/QuestionCard.jsx`, `src/QuestionCard.test.jsx`
- [x] Engine change plus the four test-driver edits
- [x] Syllable counter: in-repo (`src/test-utils/readability.js`, plan 04-04); the optional `syllable` package is not installed, so no install checkpoint is needed

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Content sign-off per batch (tracer, traps, characters, shortcuts + landmarks) | QST-05, QST-10, ACC-02, ACC-07, ACC-08 | The user is the only theology check (D-09, D-15, D-16) | Review `04-SIGNOFF-1-tracer.md`, `04-SIGNOFF-2-traps.md`, `04-SIGNOFF-3-characters.md`, `04-SIGNOFF-4-places.md` at plans 04-05, 04-07, 04-10, 04-14; reply approve or edit |
| Overlay layout and focus on a real phone | QST-05 | No jsdom; real device needed | Open the dev build on a phone, land on a special space, check the card reads and dismisses |
| Two-deploy update check | (Phase 2 carry-forward) | Needs two real deploys and a browser | Follow `docs/PWA.md` "Two-deploy update check" after the user's push go-ahead |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** validated 2026-10-18 (validate-phase after execution: every requirement row has a passing automated test; full suite 622 passed, 1 skipped; all four sign-off sheets approved by the user; manual-only items listed above remain for UAT)

## Validation Audit 2026-10-19

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
