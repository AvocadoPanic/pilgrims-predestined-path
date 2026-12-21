---
phase: "07"
slug: "your-translation-even-offline"
# status lifecycle: draft (seeded by plan-phase) -> validated (set by validate-phase section 6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-12-18"
audited: "2026-12-20"
requirements_total: 8
requirements_covered: 8
requirements_partial: 0
requirements_missing: 0
gaps_open: 0
gaps_manual_only: 0
---

# Phase 07 - Validation Strategy

> Per-phase validation contract, audited 2026-12-20 against 17 plans and 17 summaries (39 tasks), after the Phase 7
> release was pushed (live update check ok). No source or test files were changed by the audit.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 5.0.2 (node environment, components checked with `renderToString`); Playwright browser checks via `e2e/run.mjs` |
| **Config file** | `vite.config.js` (`test.include: ['src/**/*.test.{js,jsx}']`) |
| **Quick run command** | `npx vitest run <file>` (one file, a few seconds) |
| **Full suite command** | `npm test` |
| **Browser suite** | `node e2e/run.mjs <group...>` (checks in `e2e/checks/`); not part of `npm test` |
| **Estimated runtime** | `npm test` about 60 s; the Phase 7 vitest subset (33 files, 999 tests) about 16 s; each e2e group a few minutes |

Full suite at 3f3c84c: 85 files, 2917 passed, 1 skipped. Browser groups green at 3f3c84c: offline 123, translation 95,
large-text 95, setup 144, phone 424, wide 103, card 129, shell 138, smoke 6, contrast 606, overflow (net and kjv)
648 each, two-deploy 62, live-update 44 (pushed). Re-run at audit: 33 Phase 7 vitest files, 999 passed.

---

## Sampling Rate

- **After every task commit:** the task's own `npx vitest run <files>` (see map)
- **After every plan wave:** `npm test`, plus the plan's `node e2e/run.mjs <groups>` where it lists one
- **Before `/gsd-verify-work`:** full suite green
- **Max feedback latency:** about 60 s for vitest; browser groups run per wave, not per commit

---

## Requirement Coverage

| Requirement | Behavior | Key tests | Status |
|-------------|----------|-----------|--------|
| BIB-01 | Pick BSB/KJV/NET on setup; change mid-game from Settings | `src/ui/translationStore.test.js`, `src/layout/setupScreen.test.jsx`, `src/layout/controls.test.jsx`, `src/layout/playScreen.test.jsx`, `src/App.characterization.test.jsx`, `src/App.flow.test.jsx`; e2e `translation`, `setup`, `phone` | COVERED |
| BIB-02 | Verse in chosen translation + abbreviation + "read in context" link when online | `src/content/translations.test.js`, `src/QuestionCard.test.jsx`, `src/QuestionCard.allCards.test.jsx`, `src/ui/onlineStore.test.js`, `src/content/copy.test.js`; e2e `translation`, `card`, `offline` | COVERED |
| BIB-03 | Offline credits panel with the three notices and one esv.org link, no ESV text | `src/layout/CreditsSheet.test.jsx`, `src/layout/controls.test.jsx`, `src/content/translations.test.js`, `src/content/copy.test.js`, `src/build-output.test.js`, `src/content/sourceScan.test.js`; e2e `translation`, `bible-signoff` | COVERED |
| BIB-04 | NET/KJV caps (<=500 verses, <=half a book, <25% of work); linked "(NET)" label; no ESV bundled | `src/content/verses.coverage.test.js`, `verses.crosscheck.test.js`, `verses.caps.test.js`, `src/QuestionCard.allCards.test.jsx`, `src/content/differences.test.js`, `src/build-output.test.js` | COVERED |
| BIB-05 | Translation and Large text remembered under a unique key | `src/ui/translationStore.test.js`, `src/ui/largeTextStore.test.js`, `src/App.flow.test.jsx`, `src/pwa/*`; e2e `translation`, `large-text`, `two-deploy` | COVERED |
| BIB-06 | Plain answers translation-neutral; "Go deeper" notes for Acts 13:48, Rom 9:22, 1 Tim 2:4 | `src/content/translationNeutral.test.js`, `src/content/differences.test.js`, `src/content/wordingSignoff.test.js`, `src/content/signoff.test.js`, `src/content/questions.test.js`, `src/content/pool.test.js`, `src/QuestionCard.test.jsx` | COVERED |
| PWA-03 | Whole game offline: questions, all three stores, fonts, icons, credits | `src/build-output.test.js` (precache proof), `src/QuestionCard.allCards.test.jsx`; e2e `offline` (Chrome network off), `overflow --translation net` and `kjv`, `two-deploy`, `live-update` | COVERED |
| PWA-05 | One-time "Ready to play offline" note; external links labeled as needing internet when offline | `src/pwa/updates.test.js`, `src/ui/offlineNoteStore.test.js`, `src/ui/onlineStore.test.js`, `src/layout/OfflineNote.test.jsx`, `src/layout/setupScreen.test.jsx`, `src/layout/playScreen.test.jsx`, `src/QuestionCard.test.jsx`; e2e `offline`, `phone`, `wide` | COVERED |

All test files named above were confirmed to exist on disk.

---

## Per-Task Verification Map

Threat refs are plan-level (T-07-SC is the supply-chain/scope threat shared by every plan). "Cmd" is the plan's `<automated>` command.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 07-01-1 | 01 | 1 | BIB-04 | T-07-01..04, SC | Fetcher host allow-list; no ESV module or key | unit | `node --check scripts/fetch-verses.mjs && npx vitest run src/content/verses.coverage.test.js src/content/verify.test.js` | yes | green |
| 07-01-2 | 01 | 1 | BIB-04 | T-07-01..04, SC | No parse markers or whitespace in stores; BSB tied to verified extract | unit | `npx vitest run src/content/verses.coverage.test.js src/content/sourceScan.test.js src/content/verify.test.js` | yes | green |
| 07-02-1 | 02 | 2 | BIB-04 | T-07-31, 32, SC | Every stored verse hashed against a second source | unit | `node --check scripts/fetch-verses.mjs && npx vitest run src/content/verses.crosscheck.test.js src/content/verses.coverage.test.js` | yes | green |
| 07-02-2 | 02 | 2 | BIB-04 | T-07-31, 32, SC | NET and KJV policy caps enforced | unit | `npx vitest run src/content/verses.coverage.test.js src/content/verses.crosscheck.test.js src/content/verses.caps.test.js` | yes | green |
| 07-03-1 | 03 | 1 | PWA-05 | T-07-05, 06, SC | Readiness note only after the worker has precached | unit+e2e | `npx vitest run src/pwa src/content/copy.test.js src/layout/setupScreen.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx src/App.smoke.test.jsx src/build-output.test.js`; `node e2e/run.mjs offline setup` | yes | green |
| 07-03-2 | 03 | 1 | PWA-05 | T-07-05, 06, SC | Two triggers and the flag store behave once-only | unit | `npx vitest run src/pwa src/ui/offlineNoteStore.test.js src/layout/setupScreen.test.jsx src/content/copy.test.js` | yes | green |
| 07-04-1 | 04 | 2 | PWA-05 | T-07-07, SC | Note reaches a phone game at rest; board does not move | unit+e2e | `npx vitest run src/layout/playScreen.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`; `node e2e/run.mjs offline phone` | yes | green |
| 07-04-2 | 04 | 2 | PWA-05 | T-07-07, SC | Visible-time clock: pause, fade, reduced motion, tap | unit+e2e | `npx vitest run src/layout src/App.flow.test.jsx src/App.characterization.test.jsx`; `node e2e/run.mjs offline phone wide` | yes | green |
| 07-05-1 | 05 | 3 | BIB-02, BIB-04 | T-07-08..10, SC | First load shows NET verse with linked "(NET)"; no stores in main bundle | unit+e2e | `npx vitest run src/content/translations.test.js src/QuestionCard.test.jsx src/layout/shell.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx src/build-output.test.js`; `node e2e/run.mjs translation card` | yes | green |
| 07-05-2 | 05 | 3 | BIB-02, BIB-04 | T-07-08..10, SC | Inline Rom 9:16 quote follows the translation | unit | `npx vitest run src/QuestionCard.test.jsx src/content src/App.characterization.test.jsx src/App.flow.test.jsx` | yes | green |
| 07-06-1 | 06 | 4 | BIB-06 | T-07-11, 12, SC | fixed.scripture plain answer no longer echoes a translation | unit | `npx vitest run src/content/translationNeutral.test.js -t "fixed.scripture\|doctored" && npx vitest run src/content/questions.test.js src/content/signoff.test.js src/content/verify.test.js` | yes | green |
| 07-06-2 | 06 | 4 | BIB-06 | T-07-11, 12, SC | Every other fixed-card offender rewritten | unit | `npx vitest run src/content` | yes | green |
| 07-07-1 | 07 | 5 | BIB-06 | T-07-35, 36, SC | "Want all saved" pool card translation-neutral | unit | `npx vitest run src/content/translationNeutral.test.js -t "pool.want-all-saved\|doctored" && npx vitest run src/content/pool.test.js src/content/signoff.test.js src/content/verify.test.js` | yes | green |
| 07-07-2 | 07 | 5 | BIB-06 | T-07-35, 36, SC | Every other pool-card offender rewritten | unit | `npx vitest run src/content src/QuestionCard.test.jsx` | yes | green |
| 07-08-1 | 08 | 4 | BIB-01, BIB-05 | T-07-13, 14, SC | KJV pick persists; card and reload agree | unit+e2e | `npx vitest run src/ui/translationStore.test.js src/layout src/App.flow.test.jsx src/App.characterization.test.jsx src/App.smoke.test.jsx src/content/copy.test.js`; `node e2e/run.mjs translation setup` | yes | green |
| 07-08-2 | 08 | 4 | BIB-01, BIB-05 | T-07-13, 14, SC | Controls, copy, `--translation` flag, setup fit | unit+e2e | `npx vitest run src/layout src/content/copy.test.js src/App.characterization.test.jsx`; `node e2e/run.mjs translation setup wide --translation bsb` | yes | green |
| 07-09-1 | 09 | 5 | BIB-01, BIB-05 | T-07-15, 16, SC | Mid-game Settings switch; next card speaks the new translation | unit+e2e | `npx vitest run src/layout/playScreen.test.jsx src/App.flow.test.jsx src/App.characterization.test.jsx`; `node e2e/run.mjs translation phone` | yes | green |
| 07-09-2 | 09 | 5 | BIB-05 | T-07-15, 16, SC | Large text remembered on the device | unit+e2e | `npx vitest run src/ui/largeTextStore.test.js src/App.flow.test.jsx src/App.characterization.test.jsx src/pwa`; `node e2e/run.mjs large-text` | yes | green |
| 07-10-1 | 10 | 5 | BIB-02 | T-07-17, 18, SC | Read link built from an allow-listed host and fixed pattern | unit | `npx vitest run src/content/translations.test.js src/QuestionCard.test.jsx src/content/copy.test.js src/build-output.test.js` | yes | green |
| 07-10-2 | 10 | 5 | BIB-02 | T-07-17, 18, SC | Inline read link after Rom 9:16 quote | unit | `npx vitest run src/QuestionCard.test.jsx src/content` | yes | green |
| 07-11-1 | 11 | 6 | PWA-05 | T-07-19, 20, SC | Offline: read link labeled as needing internet | unit+e2e | `npx vitest run src/ui/onlineStore.test.js src/layout src/QuestionCard.test.jsx src/content/copy.test.js src/App.flow.test.jsx src/App.characterization.test.jsx`; `node e2e/run.mjs offline` | yes | green |
| 07-11-2 | 11 | 6 | PWA-05, BIB-02 | T-07-19, 20, SC | NET label and inline link carry the offline label | unit+e2e | `npx vitest run src/QuestionCard.test.jsx src/content/copy.test.js`; `node e2e/run.mjs offline` | yes | green |
| 07-12-1 | 12 | 7 | BIB-03 | T-07-21..23, SC | Bible credits sheet shows the three notices from setup | unit+e2e | `npx vitest run src/layout src/content src/App.flow.test.jsx src/App.characterization.test.jsx src/build-output.test.js`; `node e2e/run.mjs translation setup` | yes | green |
| 07-12-2 | 12 | 7 | BIB-03 | T-07-21..23, SC | Credits from Settings stacks above; D-21 guards (no ESV) | unit+e2e | `npx vitest run src/layout src/content src/build-output.test.js`; `node e2e/run.mjs translation phone wide` | yes | green |
| 07-13-1 | 13 | 8 | BIB-06, BIB-04 | T-07-24, 33, 34, SC | Acts 13:48 note with linked (NET), checked against the stores | unit | `npx vitest run src/content/differences.test.js src/QuestionCard.test.jsx src/content/copy.test.js` | yes | green |
| 07-13-2 | 13 | 8 | BIB-06 | T-07-24, 33, 34, SC | Rom 9:22 and 1 Tim 2:4 notes on every card using them | unit | `npx vitest run src/content src/QuestionCard.test.jsx` | yes | green |
| 07-13-3 | 13 | 8 | BIB-04, BIB-06 | T-07-24, 33, 34, SC | Every NET quotation on every card has a linked (NET); verification records | unit | `npx vitest run src/QuestionCard.allCards.test.jsx src/content/verify.test.js src/content/differences.test.js` | yes | green |
| 07-14-1 | 14 | 9 | BIB-06, BIB-03, PWA-05 | T-07-25, SC | D-13 wording sheet tied to what ships | unit | `npx vitest run src/content/wordingSignoff.test.js src/content/signoff.test.js` | yes | green |
| 07-14-2 | 14 | 9 | BIB-06, BIB-03, PWA-05 | T-07-25, SC | Human wording sign-off (checkpoint); gate command checks `Status: awaiting sign-off` | decision | `node -e "...07-WORDING-SIGNOFF.md ... awaiting sign-off"` (stale now: sheet is `Status: approved`) | yes | green (approved 07-WORDING-SIGNOFF.md:607) |
| 07-14-3 | 14 | 9 | BIB-06, BIB-03, PWA-05 | T-07-25, SC | Reply applied; sheet closed | unit | `npx vitest run src/content src/QuestionCard.test.jsx` | yes | green |
| 07-15-1 | 15 | 9 | PWA-03 | T-07-26, 27, SC | Icons and every store precached; whole game plays offline; long cards fit per translation | unit+e2e | `npx vitest run src/build-output.test.js src/QuestionCard.allCards.test.jsx`; `node e2e/run.mjs offline && node e2e/run.mjs overflow --translation net && node e2e/run.mjs overflow --translation kjv` | yes | green |
| 07-15-2 | 15 | 9 | PWA-03 | T-07-26, 27, SC | docs/PWA.md names the three new keys and the offline rule | grep | `grep -c "ppp:offline-note" docs/PWA.md && grep -c "ppp:translation" docs/PWA.md && grep -c "ppp:large" docs/PWA.md` | yes | green |
| 07-16-1 | 16 | 10 | BIB-01, BIB-02, BIB-03, PWA-05 | T-07-28, SC | Sign-off screenshot group and contrast walker on new surfaces | e2e | `node --check e2e/checks/bible-signoff.mjs && node e2e/run.mjs contrast && node e2e/run.mjs bible-signoff --out .planning/phases/07-your-translation-even-offline/signoff` | yes | green |
| 07-16-2 | 16 | 10 | BIB-01, BIB-02, BIB-03, PWA-05 | T-07-28, SC | Human look sign-off (checkpoint); gate counts >=40 jpg and `awaiting sign-off` | decision | `node -e "...signoff dir ... awaiting sign-off"` (stale now: sheet is `Status: approved`) | yes | green (approved 07-SIGNOFF.md:145) |
| 07-16-3 | 16 | 10 | BIB-01, BIB-02, BIB-03, PWA-05 | T-07-28, SC | Look reply applied; sheet closed | node | `node -e "...07-SIGNOFF.md ... Status: approved"` | yes | green |
| 07-17-1 | 17 | 11 | all 8 | T-07-29, 30, SC | Build A's table picks KJV, build B starts in KJV; live check marker | e2e | `node e2e/run.mjs two-deploy --no-build`; `node e2e/run.mjs live-update --no-build` | yes | green |
| 07-17-2 | 17 | 11 | all 8 | T-07-29, 30, SC | Push gate: sheets approved, `npm ci && npm test && npm run build`, clean tree; full e2e set | gate | `git fetch ... npm ci && npm test && npm run build ...`; `node e2e/run.mjs offline translation large-text setup phone wide card shell smoke contrast && node e2e/run.mjs overflow --translation net && node e2e/run.mjs overflow --translation kjv && node e2e/run.mjs two-deploy --no-build` | yes | green (go-ahead given; pushed) |
| 07-17-3 | 17 | 11 | all 8 | T-07-29, 30, SC | One push; live site serves build B7; Pages smoke step succeeded | live | `grep -q "B-LIVE" 07-17-live-update.log && grep -q '"ok":true' ... && grep -q '"pushed":true' ...`; curl of live asset for `v $B7 `; `gh run watch` smoke step | yes (`07-17-live-update.log`) | green |

*Status: green = test exists, targets the behavior, and ran green at 3f3c84c or at this audit.*

---

## Wave 0 Requirements

Existing infrastructure covers all phase requirements. Plan 01 task 1 created the coverage test first
(`src/content/verses.coverage.test.js`) and plan 02 the cross-check and caps tests; the e2e harness and groups
(`e2e/lib/harness.mjs`, `e2e/checks/offline.mjs`, `translation.mjs`, `large-text.mjs`, `bible-signoff.mjs`) were extended in place.

---

## Manual-Only Verifications

All phase behaviors have automated verification. The two human gates (D-13 wording sheet, D-18 look sheet) were
sign-offs on content and look, both recorded as `Status: approved`; they are not test gaps.

Not testable by Claude; dropped per user (D-20, 07-CONTEXT.md:46), not handed to the user as tasks:

- Real iPhone/iPad Safari behavior and the iOS installed app.
- The installed app played in airplane mode on a real device (the Chrome network-off run in `e2e/checks/offline.mjs` stands in).
- A physical projector or TV.
- Screen-reader speech (VoiceOver/TalkBack output).

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (none missing)
- [x] No watch-mode flags
- [x] Feedback latency < 60 s (vitest)
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-20

## Validation Audit 2026-12-21

| Metric | Count |
|---|---|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |
