---
phase: "03"
slug: "honest-copy-on-a-tested-engine"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-16"
---

# Phase 03: Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| test code to the committed fixture | The fixture is the evidence for the characterization; re-recording it could erase that evidence | legacy game traces (test data) |
| shared deck codes to future builds | A code shared today must deal the same deck in every later build | 6-character deck code (not secret) |
| browser crypto to the game | Fresh seeds come from Web Crypto | random seed (not secret) |
| React StrictMode to the reducer | Development double-invokes reducers | game state |
| URL query string to App | Anyone can craft a `?seed=` link | untrusted string |
| sessionStorage on the shared avocadopanic.github.io origin to App | Any project on the origin can write `ppp:start-after-update` | untrusted JSON (pilgrim count, seed) |
| copy module to the rendered page | Every string reaches players through React text nodes | static copy |
| primary sources to the epigraph | A quotation must match a named, legally reproducible edition | quotation text |
| the user's judgment to the shipped copy | Only the user can approve doctrine-facing wording (D-13) | approval record |
| local repository to public origin | Everything pushed becomes public and permanent | commits |
| origin/main to visitors' browsers | A deploy changes the worker every returning visitor holds | service worker and precache |
| npm registry to the scratchpad | playwright-core is reinstalled outside the repository | third-party package |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-03-01 | Tampering | fixture re-recorded after a refactor | medium | mitigate | Recorder refuses unless src/App.jsx hashes to LEGACY_APP_SHA256; fixture stores appSha256 (src/App.characterization.test.jsx:33, :391, :426) | closed |
| T-03-02 | Repudiation | characterization testing a copy of the logic | medium | mitigate | Test imports the real App.jsx and drives its handlers (03-01-SUMMARY mutation checks) | closed |
| T-03-SC (03-01) | Tampering | npm installs | low | accept | No package installed in 03-01; see Accepted Risks | closed |
| T-03-03 | Tampering | PRNG or code format drift (rng.js, seedCode.js) | medium | mitigate | Known-answer tests in src/game/rng.test.js and src/game/seedCode.test.js; frozen-contract head comments | closed |
| T-03-04 | Information disclosure | deck code on the end screen | low | accept | Code reveals only a finished game's card order; see Accepted Risks | closed |
| T-03-05 | Repudiation | characterization weakened while switching the random seam | medium | mitigate | Fixture unchanged and predates refactor (03-02-SUMMARY git checks); no Math.random in non-test source (src/game/noMathRandom.test.js) | closed |
| T-03-06 | Denial of service | reducer under StrictMode double invocation | medium | mitigate | deepFreeze plus run-twice test (src/game/engine.test.js:36, :442) | closed |
| T-03-07 | Tampering | deal order drift breaking shared codes | medium | mitigate | FROZEN_DECKS vectors (src/game/engine.test.js:12, :148) | closed |
| T-03-08 | Repudiation | extraction only "mostly equivalent" to legacy | medium | mitigate | Engine-only replay of every fixture game (src/game/engine.replay.test.js); characterization untouched | closed |
| T-03-09 | Tampering | `?seed=` rendered on setup (markup injection) | high | mitigate | readSeedParam returns only a decodeSeed-valid code re-encoded canonically (src/game/seedCode.js:40-48); no dangerouslySetInnerHTML in non-test source | closed |
| T-03-10 | Denial of service | oversized or repeated seed parameters | medium | mitigate | MAX_SEARCH 200 cap, first value only, try/catch to null (src/game/seedCode.js:36, :42-46) | closed |
| T-03-11 | Tampering | handoff seed written by another project on the origin | medium | mitigate | Seed kept only if a string of at most 32 chars that decodeSeed accepts; bad seed dropped (src/pwa/startHandoff.js:5, :45-50) | closed |
| T-03-12 | Spoofing | history.replaceState with attacker-influenced URL | low | mitigate | withoutSeedParam returns pathname, search and hash only (src/game/seedCode.js:51-54; src/App.jsx:313) | closed |
| T-03-13 | Denial of service | seed link restarting a game in progress | high | mitigate | Seed read once in a state initializer (src/App.jsx:286); no effect watches the URL | closed |
| T-03-SC (03-04, 03-08) | Tampering | scratch reinstall of playwright-core@1.63.0 | high | mitigate | Registry check before install, scratchpad only; playwright-core absent from package.json and node_modules (lockfile hits are vitest's optional peer metadata only) | closed |
| T-03-14 | Tampering | silent wording drift during the copy move | medium | mitigate | Characterization trace and screen comparison with no new exemptions (03-05-SUMMARY) | closed |
| T-03-15 | Tampering | rich text rendered as HTML | low | mitigate | Segments rendered as React elements; no dangerouslySetInnerHTML; shape test in src/content/copy.test.js | closed |
| T-03-16 | Repudiation | guard bypass by splitting a phrase | medium | mitigate | Three guard layers plus rendered-HTML check, each proven by a mutation (src/content/copy.test.js, src/content/sourceScan.test.js, src/test-utils/bannedPhrases.js) | closed |
| T-03-17 | Tampering | misquoted or misattributed epigraph | medium | mitigate | Exact-equality test against the Beveridge sentence and EPIGRAPH_SOURCE record (src/content/copy.test.js:304-326) | closed |
| T-03-18 | Repudiation | vacuous guard that scans nothing | medium | mitigate | Minimum counts per layer, e.g. at least 100 strings (src/content/copy.test.js:242) | closed |
| T-03-19 | Information disclosure | anchors rendered as unverified citations | low | mitigate | ANCHORS and EPIGRAPH_SOURCE excluded from rendering; no rendered WCF or Dort citation (src/content/copy.test.js:219-252, :370) | closed |
| T-03-20 | Repudiation | D-13 approval recorded without the user's reply | high | mitigate | Blocking-human checkpoint; reply recorded verbatim and "Status: approved" in 03-COPY-SIGNOFF.md:132-159 | closed |
| T-03-21 | Tampering | edits applied loosely or guard weakened | medium | mitigate | No src/ file changed at sign-off; npm test green after the reply (03-COPY-SIGNOFF.md:151) | closed |
| T-03-22 | Repudiation | push without the owner's consent or before D-13 | high | mitigate | Hold-first blocking checkpoint; user replied "Push" after the approval line (03-08-SUMMARY) | closed |
| T-03-23 | Denial of service | deploy reloading a game in progress | high | mitigate | Reload gated to the setup screen (src/App.jsx:303, src/pwa/updates.js onNeedReload); live two-deploy check and UAT test 3 passed | closed |
| T-03-24 | Tampering | scratch script pushing early, twice or with force | medium | mitigate | Single `git push origin main` after "A-READY"; origin/main matched main (03-08-SUMMARY) | closed |
| T-03-25 | Information disclosure | pushing untracked files | medium | mitigate | Only commits pushed; no `.claude/plans` path in origin/main (git ls-tree check, 2026-10-16) | closed |
| T-03-26 | Denial of service | Start recheck loop held forever by a stuck progress check | high | mitigate | Hard cap UPDATE_MAX_WAIT_MS 15000 from summed scheduled delays (src/pwa/startWithUpdate.js:4, :41-45); cap tests (src/pwa/startWithUpdate.test.js:294, :411); 20 s Chrome hold began at 15131 ms (03-09-SUMMARY) | closed |
| T-03-27 | Tampering | late takeover reloading a game in progress after the longer wait | high | mitigate | Every begin path runs clear() then setSafeToReload(false) before begin (src/pwa/startWithUpdate.js:47-56); call-order asserts (src/pwa/startWithUpdate.test.js:75, :288, :311) | closed |
| T-03-28 | Elevation of privilege | worker takeover settings | high | mitigate | vite.config.js unchanged since bb34ee0; build-output guards against clientsClaim and unconditional skipWaiting (src/build-output.test.js:147-148) | closed |
| T-03-29 | Denial of service | progress input from the browser or an injected updates object | low | mitigate | Only an exact true from a function counts; throw or absent falls back (src/pwa/startWithUpdate.js:26-33); tests at src/pwa/startWithUpdate.test.js:358, :369, :378 | closed |
| T-03-30 | Information disclosure | start handoff held during the longer wait | low | accept | Contents unchanged; 15 s cap inside the 2-minute MAX_AGE_MS (src/pwa/startHandoff.js:4); see Accepted Risks | closed |
| T-03-31 | Tampering | scratch rehearsal harness and its processes | low | accept | Localhost builds in a throwaway profile, never committed; processes ended after each run (03-09-SUMMARY); see Accepted Risks | closed |
| T-03-SC (03-09) | Tampering | npm installs | high | mitigate | No package installed; package.json and package-lock.json unchanged since bb34ee0 | closed |

*Status: open · closed · open, below high threshold (non-blocking)*
*Severity: critical > high > medium > low; only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-03-01 | T-03-SC (03-01) | Plan 03-01 installs no package; package.json and package-lock.json unchanged since 954afec | Phase 3 plan 03-01 threat model | 2026-10-04 |
| AR-03-02 | T-03-04 | A deck code reveals only the card order of a finished game; no personal or secret data | Phase 3 plan 03-02 threat model | 2026-10-04 |
| AR-03-03 | T-03-30 | Handoff contents unchanged ({numP} or {numP, seed}); no new storage key; the 15 s cap is inside the 2-minute expiry | Phase 3 plan 03-09 threat model | 2026-10-17 |
| AR-03-04 | T-03-31 | Rehearsal tooling runs only against localhost builds in a throwaway Chrome profile and is never committed | Phase 3 plan 03-09 threat model | 2026-10-17 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-16 | 27 | 27 | 0 | /gsd-secure-phase 3 orchestrator (ASVS L1 grep-depth; auditor skipped per short-circuit rule) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-17 (re-audit after gap plan 03-09)

## Security Audit 2026-10-18

| Metric | Count |
|---|---|
| Threats found | 34 |
| Closed | 34 |
| Open | 0 |
