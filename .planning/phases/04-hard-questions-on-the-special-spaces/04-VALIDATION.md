---
phase: "04"
slug: "hard-questions-on-the-special-spaces"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: draft
nyquist_compliant: false
wave_0_complete: false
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
| (filled when plans exist) | | | | | | | | | |

*Status: pending / green / red / flaky*

---

## Wave 0 Requirements

- [ ] `src/test-utils/sources.js` (`fold`, `matchQuote`, `loadSource`), `src/test-utils/readability.js`, `src/test-utils/readability.test.js`
- [ ] `src/content/questions.js`, `src/content/questions.test.js`, `src/content/verify.test.js`
- [ ] `sources/registry.json`, `sources/extracts/*.json`, `sources/README.md`, `scripts/fetch-sources.mjs`, `scripts/signoff.mjs`, `docs/SOURCES.md`
- [ ] `src/QuestionCard.jsx`, `src/QuestionCard.test.jsx`
- [ ] Engine change plus the four test-driver edits
- [ ] If `syllable` is chosen: `npm install --save-dev syllable@5.0.1` behind a human-verify checkpoint

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Content sign-off per batch (tracer, traps, characters, shortcuts + landmarks) | QST-05, QST-10, ACC-02, ACC-07, ACC-08 | The user is the only theology check (D-09, D-15, D-16) | Review each `04-*-SIGNOFF.md`, approve or edit in the file |
| Overlay layout and focus on a real phone | QST-05 | No jsdom; real device needed | Open the dev build on a phone, land on a special space, check the card reads and dismisses |
| Two-deploy update check | (Phase 2 carry-forward) | Needs two real deploys and a browser | Follow `docs/PWA.md` "Two-deploy update check" after the user's push go-ahead |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
