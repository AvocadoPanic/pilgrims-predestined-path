---
phase: 07-your-translation-even-offline
verified: 2026-12-20T22:05:00Z
status: passed
score: 8/8 must-haves verified
covered_files:
  - ".planning/phases/07-your-translation-even-offline/07-01-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-01-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-02-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-02-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-03-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-03-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-04-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-04-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-05-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-05-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-06-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-06-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-07-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-07-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-08-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-08-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-09-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-09-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-10-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-10-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-11-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-11-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-12-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-12-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-13-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-13-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-14-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-14-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-15-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-15-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-16-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-16-SUMMARY.md"
  - ".planning/phases/07-your-translation-even-offline/07-17-PLAN.md"
  - ".planning/phases/07-your-translation-even-offline/07-17-SUMMARY.md"
  - "e2e/checks/offline.mjs"
  - "e2e/checks/translation.mjs"
  - "e2e/checks/two-deploy.mjs"
  - "src/App.jsx"
  - "src/QuestionCard.jsx"
  - "src/content/copy.js"
  - "src/content/differences.test.js"
  - "src/content/questions.js"
  - "src/content/translationNeutral.test.js"
  - "src/content/translations.js"
  - "src/content/verses.caps.test.js"
  - "src/content/verses/books.js"
  - "src/content/verses/bsb.js"
  - "src/content/verses/kjv.js"
  - "src/content/verses/net.js"
  - "src/layout/CreditsSheet.jsx"
  - "src/layout/NeedsInternet.jsx"
  - "src/layout/OfflineNote.jsx"
  - "src/layout/controls.jsx"
  - "src/layout/playScreen.jsx"
  - "src/layout/setupScreen.jsx"
  - "src/pwa/updates.js"
  - "src/test-utils/verseCaps.js"
  - "src/ui/largeTextStore.js"
  - "src/ui/offlineNoteStore.js"
  - "src/ui/onlineStore.js"
  - "src/ui/store.js"
  - "src/ui/translationStore.js"
  - "vite.config.js"
covered_digest: "v4:sha256:24df81b9e975cf34cbf6258891320757f553130d664fce641d25c977c789dfa1"
behavior_unverified: 0
overrides_applied: 1
overrides:
  - must_have: "A player chooses BSB, ESV, KJV or NET; credits show the full ESV notice and the ESV limits are enforced; all four translations' verses work offline (ROADMAP Phase 7 success criteria 1, 2 and 3, ESV portions)"
    reason: "CONTEXT D-21 (amendment 2026-12-18): Crossway's terms bar AI processing of ESV text and Claude does all testing (D-20), so no ESV text is fetched, stored, shipped or checked. ESV is a 'Read the ESV on esv.org' link-out only (D-23). REQUIREMENTS.md BIB-01, BIB-03, BIB-04 and PWA-03 were amended to match on 2026-12-18. The ROADMAP success-criteria wording was never updated."
    accepted_by: "user (/gsd-ui-phase 7 choice, recorded in 07-CONTEXT.md D-21)"
    accepted_at: "2026-12-18"
re_verification: false
gaps: []
human_verification: []
---

# Phase 7: Your Translation, Even Offline Verification Report

**Phase Goal:** As a player, I want to pick my Bible translation and play with no network, so that I can play anywhere.
**Verified:** 2026-12-20T22:05:00Z
**Status:** passed
**Re-verification:** No, initial verification
**Mode:** mvp (the goal is a user story; the outcome clause "play anywhere" is verified as observably true: a returning player on a loaded device plays every card, every verse and the credits with the network off)

## Goal Achievement

Verified against HEAD `e44d349` (docs-only commits on top of release `3f3c84c`, which equals `origin/main`). No source file differs between `3f3c84c` and the working tree (`git status` shows only an unrelated 06-CONTEXT.md edit).

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A player chooses a translation on setup or from the in-game Settings sheet; quoted verses switch to it with its abbreviation and a "read in context" link; the choice is remembered under a key unique to this game (ROADMAP SC1; BIB-01, BIB-02, BIB-05) | VERIFIED (override: ESV is a link-out, D-21) | `src/layout/controls.jsx` `translationControl` is called from `setupScreen.jsx` and `playScreen.jsx:230` (Settings). `App.jsx:52,186` holds the pick as view state and `setTranslation` writes `translationStore` (`ppp:translation`, `src/ui/translationStore.js`; only the three exact ids accepted, default NET per D-06). `QuestionCard.jsx` `segments()` and `verseBlock()` read `verseText(translation, loc)` and print `(Ref (ABBR))` plus `readAnchor` ("Read in context", href from the closed `readLink` table). I ran `readLink` for bsb, kjv and net: `https://biblehub.com/bsb/romans/9.htm`, `https://ebible.org/kjv/PSA023.htm`, `https://netbible.org/bible/1+John+1`. e2e `translation` group (95 checks) passed on my run. |
| 2 | Large text is remembered on the device under a unique key (ROADMAP SC1; BIB-05) | VERIFIED | `src/ui/largeTextStore.js` (`ppp:large`, exact 'on' means on, untrusted-value safe, in-memory fallback); `App.jsx:48-49` reads it before first render and `setLarge` writes it. Covered by `largeTextStore.test.js` and the `large-text` e2e group (95, per release gate). |
| 3 | Credits panel works offline and shows each translation's required notice; NET quotes carry a linked "(NET)"; caps are enforced by tests (ROADMAP SC2; BIB-03, BIB-04) | VERIFIED (override: three notices plus ESV link-out, D-21) | `src/layout/CreditsSheet.jsx` renders BSB, KJV and NET sections from `NOTICES` and `CREDIT_LINKS` (NET links netbible.org and netbible.com; KJV carries the UK Crown patent note) and one "Read the ESV on esv.org" link, no ESV notice. All strings are bundled: I grepped the built entry chunk for "Scripture quoted by permission" and "Read the ESV on esv.org" and both are in `dist/assets/index-*.js`. `abbrLabel()` in `QuestionCard.jsx` turns the NET label into an anchor to `NET_LINK` with `rel="noopener noreferrer"`. `src/content/verses.caps.test.js` runs `capOffenders` on the NET and KJV stores (500 verses, half of any book by verses and bytes, 25% of the work with a 15% margin) and passed in my full run; it also asserts no ESV store exists. No ESV text anywhere in `src/content/verses/`. |
| 4 | Plain answers do not depend on one translation's wording, and "Go deeper" notes where translations differ on Acts 13:48, Romans 9:22 and 1 Timothy 2:4 (ROADMAP SC2; BIB-06) | VERIFIED | `DIFFERENCES.notes` in `src/content/copy.js:245` holds the three notes, rendered by `DifferenceNote` in `QuestionCard.jsx` whenever the card cites that reference. My own script confirmed every phrase appears in the stored verse of the translation it names: Acts 13:48 "appointed" (BSB, NET) and "ordained" (KJV); Romans 9:22 "prepared for destruction" (BSB, NET) and "fitted to destruction" (KJV); 1 Timothy 2:4 "everyone" (BSB), "all men" (KJV), "all people" (NET). `translationNeutral.test.js` (five-word-run test against all card prose, empty exception list) and `differences.test.js` pass. The old spot `"appointed for eternal life"` no longer appears in `questions.js` prose. |
| 5 | After one visit with the network off, the whole game works: all questions, all verses, fonts, icons, credits (ROADMAP SC3; PWA-03) | VERIFIED (override: three translations, D-21; installed-app airplane mode dropped per D-20) | I rebuilt (`npm run build`): `sw.js` precache has 19 entries (1450 KiB) including `index.html`, the entry chunk, the 3D chunk, the css, all 8 woff2 files, `favicon.svg`, `apple-touch-icon-180x180.png`, both pwa icons, the maskable icon and the manifest. The three verse stores are statically imported, so they sit in the precached entry chunk (grep of the built chunk found NET, KJV and BSB text, e.g. "ordained to eternal life"). `vite.config.js` adds `includeAssets` for the two icons and `woff2` to the glob. I ran `node e2e/run.mjs offline translation`: offline 123 checks ok, translation 95 checks ok (the offline group calls `context.setOffline(true)`, opens the credits sheet from Settings and walks the cards). Release gate also ran two-deploy 62 and live-update 44 against the real host. |
| 6 | The player sees a one-time "Ready to play offline" note (ROADMAP SC4; PWA-05) | VERIFIED | `src/pwa/updates.js` marks offline-ready from `onOfflineReady` and from a page already under a controlling worker; `App.jsx:92,208-213` shows the note only when `offlineReady`, the screen is at rest and `offlineNoteStore.readShown()` is false, and writes `ppp:offline-note` before showing (so StrictMode shows it once). `OfflineNote.jsx` is aria-hidden in normal flow, auto-fades at 8 s on visible time, tap dismisses. Copy "Ready to play offline. The road no longer depends on the Wi-Fi." is in `copy.js` OFFLINE.note and in the built chunk. Unit tests for the store and component pass; the offline e2e group checks it. |
| 7 | External links are labeled as needing internet while offline (ROADMAP SC4; PWA-05) | VERIFIED | `src/ui/onlineStore.js` reads `navigator.onLine` and the window online/offline events through `useSyncExternalStore` (`App.jsx:94`). `NeedsInternet.jsx` renders `(needs internet)` beside every external anchor: read-in-context, the NET label, each credits link and the ESV link (`QuestionCard.jsx`, `CreditsSheet.jsx` `ExternalLink`). Links stay live; verse text and the abbreviation never hide. The offline e2e group asserts `[data-needs-internet]` appears with `setOffline(true)` and goes away after `setOffline(false)`. |
| 8 | The translation is presentation state: it never reaches game state, the seed or the start handoff, so switching mid-game cannot change play (D-09) | VERIFIED | `grep` finds no "translation" in `src/game/` or `src/pwa/startHandoff.js`; `App.jsx` holds it in its own `useState`. The two-deploy e2e carries the KJV pick across an update reload without touching the game (release gate, 62 checks). |

**Score:** 8/8 truths verified (0 present, behavior-unverified; 1 override applied for the D-21 scope change)

### Scope Deviation: ROADMAP wording versus what shipped (D-21)

The ROADMAP.md Phase 7 section still says "BSB, ESV, KJV or NET", "the full ESV notice" and "all four translations' verses". The user's recorded decision D-21 (07-CONTEXT.md, amendment 2026-12-18) replaced ESV with a link-out and the three-translation scope, and REQUIREMENTS.md BIB-01, BIB-03, BIB-04 and PWA-03 carry the same amendment. This is an intentional, user-approved change, so it is carried as an override and not a gap. The ROADMAP text was not updated (the 07-17 SUMMARY lists this as a follow-up). Recommendation: edit the ROADMAP Phase 7 success criteria to match D-21 so the milestone audit does not re-flag it.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/content/verses/{bsb,kjv,net}.js`, `books.js` | 99 whole verses per translation plus book totals | VERIFIED | My script: 99 distinct scripture refs from `CITES`; 0 missing or short in each store. `meta` provenance headers present. No ESV file. |
| `src/content/translations.js` | Registry, notices, reader links, NET link | VERIFIED | Substantive, closed tables, imported by the card, sheet, store and controls. |
| `src/ui/translationStore.js`, `largeTextStore.js`, `offlineNoteStore.js`, `onlineStore.js` | Validated `ppp:` stores | VERIFIED | Wired through `src/ui/store.js` singletons into `App.jsx`. |
| `src/layout/CreditsSheet.jsx`, `NeedsInternet.jsx`, `OfflineNote.jsx`, `controls.jsx` | Credits, label, note, picker | VERIFIED | Imported and rendered from `setupScreen.jsx`, `playScreen.jsx`, `QuestionCard.jsx`. |
| `src/pwa/updates.js` | Offline-ready hook | VERIFIED | `onOfflineReady` plus controller path feed `getOfflineReady`, consumed in `App.jsx:92`. |
| `vite.config.js` | Precache icons, fonts | VERIFIED | Build shows 19 precache entries including icons and woff2. |
| `src/content/verses/README.md`, `scripts/fetch-verses.mjs`, `scripts/verses/crosscheck.json` | Terms and second-source record | VERIFIED | README reads the terms per translation; cross-check test passes. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| Picker (setup, Settings) | `translationStore` and card | `setTranslation` in `App.jsx:186`, `ui.translation` prop to `QuestionCard` | WIRED | Re-render only; next card speaks the pick. |
| Card | verse stores | `verseText(translation, rec.loc)` | WIRED | Real data (99 refs resolve in all three). |
| Card | read link and NET link | `readAnchor`, `abbrLabel` | WIRED | Hrefs from closed tables only. |
| Service worker | App | `onOfflineReady` to `getOfflineReady` to `offlineNoteStore` | WIRED | See truth 6. |
| `onlineStore` | `NeedsInternet` | `ui.online` prop | WIRED | See truth 7. |
| Credits link (setup, Settings) | `CreditsSheet` | `openCredits` in `App.jsx:189` | WIRED | Opens from both screens; focus returns to the opener. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `QuestionCard` verse text | `words`/`text` | `verseText` from committed stores, cross-checked against a second source by hash | Yes | FLOWING |
| `CreditsSheet` notices | `NOTICES[id]` | constants in `translations.js` | Yes (legal text, bundled) | FLOWING |
| Translation pick | `translation` state | `translationStore.readTranslation()` (localStorage, validated) | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full unit suite | `npx vitest run` | 85 files passed, 2917 passed, 1 skipped, exit 0 | PASS |
| Production build and precache | `npm run build`, parse `dist/sw.js` | 19 entries, icons and 8 woff2 present | PASS |
| Verse and difference-note data | `node` script over `CITES`, `verseText`, `DIFFERENCES`, `readLink` | 99/99 refs in 3 stores; all 8 note phrases found in the named translations | PASS |
| Offline and translation behavior in a real browser | `node e2e/run.mjs offline translation` | offline 123 ok, translation 95 ok, `E2E OK` | PASS |
| Release and live update | Orchestrator-reported (not re-run): two-deploy 62, live-update 44, deploy run 50714232515 success | Read from `07-17-live-update.log` and SUMMARY | Not independently re-run |

### Probe Execution

No probes declared by any plan; none found under `scripts/*/tests/`. Skipped.

### Requirements Coverage

Every ID in the phase header is claimed by at least one plan's `requirements:` frontmatter and is marked Complete for Phase 7 in REQUIREMENTS.md (checkbox and traceability row). REQUIREMENTS.md maps no other IDs to Phase 7, so there are no orphans.

| Requirement | Source Plans | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| BIB-01 | 07-08, 07-09, 07-16, 07-17 | Choose BSB, KJV or NET at setup and change it mid-game; ESV is a link-out (D-21) | SATISFIED | Truth 1 |
| BIB-02 | 07-05, 07-10, 07-16, 07-17 | Verse in chosen translation with abbreviation and a read-in-context link when online | SATISFIED | Truths 1 and 7 |
| BIB-03 | 07-12, 07-14, 07-16, 07-17 | Offline credits panel with three notices and one ESV link | SATISFIED | Truth 3 |
| BIB-04 | 07-01, 07-02, 07-05, 07-13, 07-17 | NET and KJV within caps; linked "(NET)" label; both test-enforced | SATISFIED | Truth 3 |
| BIB-05 | 07-08, 07-09, 07-17 | Translation and Large text remembered under unique keys | SATISFIED | Truths 1 and 2 |
| BIB-06 | 07-06, 07-07, 07-13, 07-14, 07-17 | Prose translation-neutral; difference notes on three key verses | SATISFIED | Truth 4 |
| PWA-03 | 07-15, 07-17 | Whole game, verses, fonts, icons and credits work with no network | SATISFIED | Truth 5 |
| PWA-05 | 07-03, 07-04, 07-11, 07-14, 07-16, 07-17 | One-time "Ready to play offline" and offline link labels | SATISFIED | Truths 6 and 7 |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/`, `scripts/`, `e2e/checks/`, `docs/PWA.md`, `vite.config.js` | n/a | `TBD`, `FIXME`, `XXX` debt markers | none found | The only hits are inside `e2e/node_modules` (third-party) and a deliberate `[TODO` test fixture string in `verses.coverage.test.js`. |
| `e2e/checks/live-update.mjs` | 235-238 | Asserts live build A has no `data-translation` (REVIEW WR-01) | Warning | The release-gate group will fail on the next release run because live is now a Phase 7 build. Does not affect the shipped game. |
| `scripts/fetch-verses.mjs` | 96-107, 263, 398, 421 | Host allowlist checked after the request, on one of five fetch paths (WR-02) | Warning | Dev-time script only; never run in CI or the app. |
| `scripts/fetch-verses.mjs` | 351, 505-509 | A partial run rewrites `books.js` without NET bytes (WR-03) | Warning | Dev-time only; a documented `bsb kjv` run would break `verses.caps.test.js` until regenerated. |
| `src/content/wordingSignoff.test.js` | 14 | Deploy-gating test reads a file under the phase directory (WR-04) | Warning | `/gsd-cleanup` archiving this phase would make `npm test` fail with ENOENT on the next code push and block deploy. |
| Review INFO items IN-01 to IN-07 | n/a | Import cycle in e2e, duplicated `deeperRefs`, bare "(NET)" accessible name, source-text assertion, nits, two necessity guards | Info | No goal impact. IN-03 is a small accessibility gap worth fixing. |

All four warnings are tracked in `07-REVIEW-DISPOSITION.md` as open. None blocks a must-have. WR-04 should be handled before `/gsd-cleanup` is run on this phase.

### Human Verification Required

None. Per project rule D-20 the user performs no manual UAT, and the checks Claude cannot run (real iPhones and iOS installed mode, the installed app in airplane mode, a physical projector, screen-reader speech) are dropped, not converted to human items. The installed-app half of ROADMAP SC3 is therefore covered only by the same service worker and precache evidence (browser tab, two-deploy and live-update on the real host); that residual is accepted under D-20, not claimed as tested.

### Gaps Summary

No gaps. Every roadmap success criterion, with the user-approved D-21 scope change (ESV as link-out, three translations), is backed by code that exists, is wired and carries real data, and by passing tests: 2917 unit tests, a fresh build with the full precache, and the offline and translation browser groups that I re-ran. All eight requirement IDs are accounted for and satisfied. Open items are four warnings in dev tooling and tests (WR-01 to WR-04) and one stale-wording follow-up (ROADMAP success criteria still mention the ESV).

---

_Verified: 2026-12-20T22:05:00Z_
_Verifier: Claude (gsd-verifier)_
