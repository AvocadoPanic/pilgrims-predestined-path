---
phase: "07"
slug: "your-translation-even-offline"
status: verified
threats_open: 0
asvs_level: 1
block_on: high
register_authored_at_plan_time: true
created: "2026-12-20"
---

# Phase 07 - Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

Release status: released. One push took origin/main from 662c1d7 to 3f3c84c on 2026-12-20 (07-17-live-update.log line 2, a fast-forward). Local main is a987add, which adds planning docs only on top of 3f3c84c; no src, e2e, scripts, public or workflow file changed after the release commit.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| internet to dev script | Downloads (bsb.txt, USFM zips, labs.bible.org JSON, bible.helloao.org JSON, bible-api.com JSON) enter scripts/fetch-verses.mjs, which writes committed files | untrusted text, zip archives |
| dev script to repo | Generated verse modules become shipped JavaScript; the cross-check file holds hashes only | verse text, SHA-256 hashes |
| third-party text to repo | Licensed text must not be committed twice or under the wrong terms | NET verse text, notices |
| localStorage to App | ppp:offline-note, ppp:translation and ppp:large are shared-origin storage on avocadopanic.github.io and untrusted (docs/PWA.md rule 2) | one of a few exact strings |
| service worker to page | Readiness signals come from the worker registration; offline, the page trusts what the precache serves | lifecycle events, cached build output |
| App state to play layout | The offline note appears during a game and must never cover the board or a card or move the camera | view state |
| verse stores to DOM | Published third-party text is rendered into the page | verse text |
| page to external sites | NET label, read-in-context links and credits links open third-party sites in a new browsing context | navigation |
| browser network state to UI | navigator.onLine is a hint, reliable only when false | boolean |
| authored content to players | Rewritten card text and difference notes ship to every player | theology copy, quoted phrases |
| legal text to players | Notices must be exact to meet the publishers' terms | notice strings |
| user approval to release | Approved wording must equal shipped wording | sign-off sheet |
| repo to the public | Screenshots and the sign-off sheet become public at the push | 64 jpg files |
| local repo to GitHub Pages | A push deploys to every player | commits, build |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-07-01 | Tampering | scripts/fetch-verses.mjs downloads | medium | mitigate | Host allow-list scripts/fetch-verses.mjs:27, assertAllowed:65-68 called before every request (97, 262, 397, 420) and on the post-redirect URL in download():100; BSB SHA-256 pinned to sources/registry.json:196-203; zips read in memory only (readZipUsfm:113-150, no extraction); stores proved against a second source by hash (src/content/verses.crosscheck.test.js:26-60) | closed |
| T-07-02 | Denial of service | in-memory zip reader | low | mitigate | MAX_INFLATED 30 MB scripts/fetch-verses.mjs:29, total check :138-139, per-entry inflateRawSync maxOutputLength :145; non-.usfm and ".." names skipped :137; zip64 refused :136 | closed |
| T-07-03 | Tampering | generated verse modules | medium | mitigate | Values written only through JSON.stringify scripts/fetch-verses.mjs:284-286 (header comments are script constants); coverage test rejects USFM codes and HTML tags src/content/verses.coverage.test.js:54-58,113 | closed |
| T-07-04 | Repudiation | provenance of shipped text | low | mitigate | Provenance comment and meta (source, url, retrievedAt, method, edition) in each store, e.g. src/content/verses/net.js:1-16, enforced by verses.coverage.test.js:35-41; terms as read with dates and the NET route in 07-01-SUMMARY.md:96-101 and 07-RESEARCH.md:139 (fallback not taken) | closed |
| T-07-05 | Tampering | offlineNoteStore read | low | mitigate | Exact 'shown' only src/ui/offlineNoteStore.js:29; never parsed or displayed; foreign values tested offlineNoteStore.test.js:45 | closed |
| T-07-06 | Elevation of privilege | src/pwa/updates.js worker handling | medium | mitigate | Only onOfflineReady added src/pwa/updates.js:53-55; callback set pinned updates.test.js:282; build test forbids unconditional skipWaiting and clientsClaim src/build-output.test.js:153-154 | closed |
| T-07-07 | Denial of service | note timing during play | low | mitigate | Note waits for rest src/App.jsx:210-213; settleMotion clears it :121; e2e asserts normal flow, inside its slot, clear of the board, camera target unchanged during and after e2e/checks/offline.mjs:155-185 | closed |
| T-07-08 | Tampering | QuestionCard verse rendering | medium | mitigate | No dangerouslySetInnerHTML in any non-test src file (grep); source test src/QuestionCard.test.jsx:792-793; doctored store markup escaped :370; coverage test rejects HTML in stores | closed |
| T-07-09 | Spoofing | NET label anchor | low | mitigate | href NET_LINK constant src/content/translations.js:22, anchor src/QuestionCard.jsx:111 with target _blank and rel noopener noreferrer; source test QuestionCard.test.jsx:796 | closed |
| T-07-10 | Information disclosure | bundle | low | mitigate | URL allow-list src/build-output.test.js:170-188 and scan :262-272; store meta URLs (labs.bible.org, bereanbible.com/bsb.txt, ebible.org/Scriptures) are not on it; only verses export read (translations.js:10) | closed |
| T-07-11 | Tampering | CITES quotations during rewrites (07-06) | medium | mitigate | CITES block src/content/questions.js:29-757 has no diff from 8581da0 (pre-Phase 7) to 3f3c84c (git diff hunks all in QUESTIONS and POOL); V1 to V12 run in src/content/verify.test.js:97-102; sheets regenerated by scripts/signoff.mjs | closed |
| T-07-12 | Repudiation | approval of changed card text (07-06) | low | mitigate | Before/after table 07-06-SUMMARY.md:89-93; carried to 07-WORDING-SIGNOFF.md, approved 2026-12-20 (:601-607) | closed |
| T-07-13 | Tampering | translationStore read | low | mitigate | isTranslation own-property check src/content/translations.js:34-36; read src/ui/translationStore.js:78-79; 20 foreign values incl. toString and __proto__ tested translationStore.test.js:77,92 | closed |
| T-07-14 | Tampering | game determinism | low | mitigate | Translation is App view state src/App.jsx:50-52,186; no reference in src/game/*.js or src/pwa/startHandoff.js (grep); seeded replay test src/App.flow.test.jsx:840 | closed |
| T-07-15 | Tampering | largeTextStore read | low | mitigate | Exact 'on' only src/ui/largeTextStore.js:128; 17 foreign values tested largeTextStore.test.js:59 | closed |
| T-07-16 | Tampering | mid-game translation switch | low | mitigate | View state only; e2e journal row and token positions equal before and after e2e/checks/translation.mjs:292-293 | closed |
| T-07-17 | Tampering | readLink href construction | medium | mitigate | Closed READERS table and strict REF_PARTS pattern with own-key checks src/content/translations.js:49-80,111-126; shape test over all 99 refs and injected ids src/content/translations.test.js:61-117 | closed |
| T-07-18 | Spoofing | read-in-context anchors | low | mitigate | rel noopener noreferrer src/QuestionCard.jsx:124; hosts listed deliberately src/build-output.test.js:179-181 | closed |
| T-07-19 | Denial of service | onlineStore false positive | low | accept | Plan 07-11 accepted risk: nothing is disabled or hidden either way (src/ui/onlineStore.js:33) | closed (accepted) |
| T-07-20 | Information disclosure | external link requests while offline | low | accept | Plan 07-11 accepted risk: links stay plain anchors; no fetch, XMLHttpRequest or sendBeacon in non-test src (grep) | closed (accepted) |
| T-07-21 | Repudiation | NOTICES strings | medium | mitigate | Single registry src/content/translations.js:87-91; panel renders NOTICES[id] src/layout/CreditsSheet.jsx:47; equality asserted CreditsSheet.test.jsx:56,134; KJV notice on the approved D-13 sheet | closed |
| T-07-22 | Spoofing | credits anchors | low | mitigate | ExternalLink rel noopener noreferrer src/layout/CreditsSheet.jsx:31; hrefs CREDIT_LINKS and ESV_LINK constants translations.js:95-105; test CreditsSheet.test.jsx:96-103 | closed |
| T-07-23 | Information disclosure | ESV terms (D-21) | medium | mitigate | Build test: no api.esv.org or crossway, esv.org only as link-out src/build-output.test.js:361-374; no esv id, notice, store or fetch step src/content/translations.test.js:177-200, verses.coverage.test.js:47 | closed |
| T-07-24 | Tampering | difference-note phrases | low | mitigate | Each phrase proved against the stored verse src/content/differences.test.js:21-55; stores cross-checked (T-07-31) | closed |
| T-07-25 | Repudiation | wording approval | medium | mitigate | Reply recorded verbatim with date 07-WORDING-SIGNOFF.md:601-607; every After line must ship verbatim src/content/wordingSignoff.test.js:89-91; dated quoted reply enforced :108-115 | closed |
| T-07-26 | Tampering | precache contents | low | mitigate | vite.config.js:31 includeAssets two files, :48 cleanupOutdatedCaches and same-origin globs, no runtimeCaching (grep); build test src/build-output.test.js:211-217,253-254 | closed |
| T-07-27 | Information disclosure | offline requests | low | mitigate | Offline e2e records every request, requires same-origin ones from the worker and none outside the origin e2e/checks/offline.mjs:382-398; URL allow-list test build-output.test.js:262-272 | closed |
| T-07-28 | Information disclosure | committed screenshots | low | mitigate | Seeded games, no typed names (no fill() in e2e/checks/bible-signoff.mjs; seeds :105-111); local build e2e/run.mjs:1,108-110; public notice and opt-out offer 07-SIGNOFF.md:11; sheet approved :145 | closed |
| T-07-29 | Elevation of privilege | the push | high | mitigate | Written "push" recorded 2026-12-20 at a blocking checkpoint 07-17-SUMMARY.md:91-93; gate on exact commit 3f3c84c (npm ci, npm test 2917, build, every touched e2e group) :48,88; one `git push origin main` with no force flag e2e/checks/live-update.mjs:272-276; log shows fast-forward 662c1d7..3f3c84c 07-17-live-update.log:2 | closed |
| T-07-30 | Denial of service | players mid-game during the update | medium | mitigate | registerType prompt vite.config.js:28; mid-game tab never reloaded e2e/checks/two-deploy.mjs:523,588 and live e2e/checks/live-update.mjs:312; live log page1 loads 0 (07-17-live-update.log:5) | closed |
| T-07-31 | Tampering | cross-check downloads in scripts/fetch-verses.mjs | medium | mitigate | Same allow-list and zip reader (fetch-verses.mjs:397,420,437); only skeleton hashes written :377,482; test fails on mismatch outside drift list and on stale drift entries src/content/verses.crosscheck.test.js:24-30,59-60 | closed |
| T-07-32 | Repudiation | licence terms of the stored text | low | mitigate | src/content/verses/README.md:7-17 terms as read with dates and NET route, :25 MIT exclusion, :30 hashes-only record | closed |
| T-07-33 | Repudiation | NET quotations without their designation | medium | mitigate | src/QuestionCard.allCards.test.jsx:57-89,117-128 fails on any NET quotation without its linked "(NET)"; src/content/verify.test.js:808-860 fails when a stored verse or phrase lacks its verification record | closed |
| T-07-34 | Spoofing | difference-note "(NET)" anchor | low | mitigate | Same abbrLabel anchor src/QuestionCard.jsx:107-115 used by the note :269; href NET_LINK, target _blank, rel noopener noreferrer | closed |
| T-07-35 | Tampering | CITES quotations during pool rewrites (07-07) | medium | mitigate | As T-07-11: CITES block unchanged across Phase 7 (git diff); V1 to V12 in verify.test.js; Phase 5 sheets regenerated by scripts/signoff.mjs | closed |
| T-07-36 | Repudiation | approval of changed pool-card text (07-07) | low | mitigate | Before/after table 07-07-SUMMARY.md:92-96; on the D-13 sheet approved 2026-12-20 | closed |
| T-07-SC | Tampering | npm/pip/cargo installs (plans 07-01 to 07-17) | low | accept | No package added: no diff in package.json, package-lock.json, e2e/package.json or e2e/package-lock.json from 8581da0 to 3f3c84c; fetch-verses.mjs imports node built-ins only (:16-23); CI installs the lockfile with npm ci (.github/workflows/deploy.yml:34) | closed (accepted) |

*Status: open, closed, or closed (accepted). Verified by the gsd-security-auditor against src, e2e, scripts, vite.config.js, .github, the phase SUMMARYs and git on 2026-12-20. 14 security-relevant vitest files (568 tests, including src/build-output.test.js) passed on the current tree.*

*Severity: critical > high > medium > low. Only open threats at or above the block_on threshold (high) count toward threats_open.*

## Verification Notes

- T-07-SC appears in all 17 plans (07-01 to 07-17) with disposition accept and severity low; it is counted once.
- T-07-01 and T-07-31: assertAllowed runs before every request, but only download() (scripts/fetch-verses.mjs:100) re-checks the host after redirects. The three direct fetch() calls (:263 NET labs API, :398 bible.helloao.org, :421 bible-api.com) follow redirects without that second check. Non-blocking observation: the script is dev-time only, the NET text is cross-checked against the eBible zip fetched through download(), and the second-source calls write hashes only. Adding `assertAllowed(res.url)` after each fetch would close it fully.
- T-07-02: the 30 MB total counts declared sizes from the central directory (:138-139); a header that understates size is bounded per entry by maxOutputLength (:145), not in total. Dev-time, low; noted only.
- T-07-10: ALLOWED_URL_TEXT is a prefix match, so text such as "https://netbible.org.example" would pass the scan. Informational; no such string is in the bundle.
- T-07-25 and T-07-29 rest on verbatim replies recorded in 07-WORDING-SIGNOFF.md and 07-17-SUMMARY.md, relayed by the orchestrating agent. The repo cannot prove who typed them.
- T-07-11 and T-07-35 were checked by git: every diff hunk in src/content/questions.js between 8581da0 and 3f3c84c falls in QUESTIONS or POOL; the CITES block (lines 29-757) and sources/ are unchanged.
- 07-11-SUMMARY.md and 07-14-SUMMARY.md have no Threat Flags section (documentation gap). The other 15 SUMMARYs report "None" and name only registered threats. No unregistered flags.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-07-01 | T-07-19 | navigator.onLine can report online with no internet, so a dead Wi-Fi may show no offline label; nothing is disabled or hidden either way (research A5) | plan 07-11 (accepted at plan time) | 2026-12-20 |
| AR-07-02 | T-07-20 | Offline, an external link stays a plain anchor and the browser shows its own offline page; the app makes no request itself | plan 07-11 (accepted at plan time) | 2026-12-20 |
| AR-07-03 | T-07-SC | No package is installed in Phase 7; the scripts use node built-ins and CI installs the committed lockfile with npm ci | plans 07-01 to 07-17 (accepted at plan time) | 2026-12-20 |

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-20 | 37 | 37 | 0 | gsd-security-auditor via gsd-secure-phase |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-20 (retroactive audit after the 3f3c84c release)
