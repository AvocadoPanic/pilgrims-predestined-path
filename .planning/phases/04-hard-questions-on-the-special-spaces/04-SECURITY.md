---
phase: "04"
slug: "hard-questions-on-the-special-spaces"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-18"
---

# Phase 04: Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| card data to the DOM | Card text is authored content rendered by QuestionCard | plain text segments (no markup) |
| upstream source sites to sources/ | fetch-sources.mjs downloads public-domain texts from allowlisted https hosts into a temp dir | untrusted text, hashed and parsed as text |
| copyrighted sources (CCC) to the repo | Only the existence of a paragraph may cross; no text | paragraph number, URL, date checked |
| shipped data to sign-off sheets | Sheets are generated from the shipped modules; `--check` refuses drift | card text and cited section text |
| user replies to approvals | Only the user's own reply at a blocking-human checkpoint approves a batch or a push | verbatim reply text |
| local main to origin and the live site | One push after the user's go-ahead; deploy must not reload a game in progress | commits, built bundle |
| npm registry to the scratch harness | playwright-core installed only in the scratchpad | third-party package |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-04-01 | DoS | QuestionCard dialog left stuck | high | mitigate | onCancel preventDefault and re-showModal (`src/QuestionCard.jsx:191-195`); Continue always renders; DRAW/NEXT guarded (`src/game/engine.js:45,110`); tests in engine.test.js and QuestionCard.test.jsx | closed |
| T-04-02 | Tampering | card text rendered as markup | medium | mitigate | No dangerouslySetInnerHTML, innerHTML or href in app source; text-node segments (`QuestionCard.jsx:57-77`); QuestionCard.test.jsx | closed |
| T-04-03 | Tampering | characterization fixture re-recorded | medium | mitigate | Fixture has only two test(03-01) commits; recorder guarded by PPP_RECORD_TRACE | closed |
| T-04-04 | Tampering | upstream file changes silently | medium | mitigate | rawSha256/rawBytes per registry id; HASH CHANGED and per-section OK/DIFF in fetch-sources.mjs | closed |
| T-04-05 | EoP | fetch script writes outside sources/ or runs downloads | medium | mitigate | ALLOWED_HOSTS, https only, redirect:'error', mkdtempSync, safeId; downloads read as utf8 text only | closed |
| T-04-06 | Repudiation | a check passes with nothing to check | high | mitigate | V1-V10 on real data with a negative control per check (`src/content/verify.test.js`) | closed |
| T-04-07 | Info disclosure | copyrighted text cached or quoted in the public repo | high | mitigate | V4 and V2 reference-only checks (`src/test-utils/verify.js`), ccc.json holds no text; the CCC 1037 sentence quoted in three planning notes was replaced with a paraphrase on 2026-10-18 (user choice) | closed |
| T-04-08 | Info disclosure | source data in bundle or precache | low | mitigate | sources/ outside src/ and public/; `src/build-output.test.js:172-203` | closed |
| T-04-09 | Repudiation | approved sheet differs from shipped data | high | mitigate | signoff.mjs imports shipped modules; `--check` exits 1 on drift; all four sheets up to date | closed |
| T-04-10 | Tampering | tone, voice or reading-level rule passes vacuously | medium | mitigate | Positive and negative controls in `src/content/questions.test.js` | closed |
| T-04-11 | Repudiation | tracer approval without the user's reply | high | mitigate | blocking-human gate; reply verbatim in 04-SIGNOFF-1-tracer.md; sign-off committed before batch work | closed |
| T-04-12 | Tampering | loose edits or weakened gate (tracer) | medium | mitigate | No edits or exceptions; READABILITY_MAX 8.0 and MAX_QUOTE_WORDS 40 unchanged | closed |
| T-04-13 | Tampering | hc or dort split wrongly | medium | mitigate | Count invariants (HC 129; Dort 18/9/17/15), order checks, known answers | closed |
| T-04-14 | Repudiation | wrong Heidelberg translation labeled Schaff | medium | mitigate | Fixed creeds3.xml URL; EDITION_RULES require Schaff; V3 matches inside the cited section only | closed |
| T-04-15 | Repudiation | trap approval without reply | high | mitigate | blocking-human gate; reply verbatim in 04-SIGNOFF-2-traps.md | closed |
| T-04-16 | Tampering | trap edits or warm/reading gate weakened | medium | mitigate | No edits; WARM, HEAVY_WORDS, SATIRE_WORDS unchanged; no tone allowances | closed |
| T-04-17 | Repudiation | misattributed or invented saying | high | mitigate | V7, V9 denylist over cards and every copy string; Small Catechism reference-only test; narrated-quote rule | closed |
| T-04-18 | Tampering | fc or sc returns the wrong section | medium | mitigate | Known answers, order and count invariants, Schaff div ids | closed |
| T-04-19 | Repudiation | character approval or ACC-03 change without reply | high | mitigate | blocking-human gate; reply verbatim in 04-SIGNOFF-3-characters.md; Q1 option (a) | closed |
| T-04-20 | Tampering | unverified quotation put in a real person's mouth | high | mitigate | As T-04-17 plus V3 | closed |
| T-04-21 | Info disclosure | CCC text cached or quoted in the public repo | high | mitigate | ccc rights 'copyrighted'; extractCcc stores no text and text is refused; V4/V2 tests; planning-note quote replaced with a paraphrase on 2026-10-18 | closed |
| T-04-22 | Repudiation | Trent from an unattributed copy | medium | mitigate | Hanover Waterworth page only; Waterworth/1848 edition rule | closed |
| T-04-23 | Tampering | remon mixes in Dutch or Latin | medium | mitigate | English cell only; known answers; five-article invariant | closed |
| T-04-24 | Tampering | a special space ships without its card | medium | mitigate | READY derived from board.js; exactly-18 test; deploy.yml runs npm test before deploy | closed |
| T-04-25 | Repudiation | Confessions quote from New Advent labeled NPNF | medium | mitigate | www.ccel.org only; New Advent negative control | closed |
| T-04-26 | Repudiation | batch approval or rename without reply | high | mitigate | blocking-human gate; reply verbatim in 04-SIGNOFF-4-places.md; release gate checks all four sheets | closed |
| T-04-27 | Tampering | rename re-records the fixture | medium | mitigate | No rename; fixture unchanged; INTENTIONAL_COPY_CHANGES gained only luther-desc | closed |
| T-04-28 | Repudiation | push without consent or before sign-offs | high | mitigate | Reply "push" verbatim in 04-15-SUMMARY.md; one push 4968da9 -> e66c7f1 after all four approvals | closed |
| T-04-29 | DoS | deploy reloads a game in progress | high | mitigate | safeToReload only on setup (`src/App.jsx:304`, `src/pwa/updates.js`, `src/pwa/startWithUpdate.js`); live mid-game tab had zero navigations | closed |
| T-04-30 | Tampering | script pushes early, twice or with force | medium | mitigate | One `git push origin main` after A-READY, no force; reflog shows one fast-forward | closed |
| T-04-31 | Info disclosure | untracked files pushed | medium | mitigate | origin/main tree has no .claude/plans, WORKLOG.md, .planning/intel, state.json or milestone.lock; contents API 404 | closed |
| T-04-32 | Tampering | malformed card record ships | medium | mitigate | Record-shape rules in contentRules.js with tests; card states pinned | closed |
| T-04-33 | Tampering | aug-pred wrong chapter or edited text | medium | mitigate | CCEL only; chapter continuity and 43-chapter invariant | closed |
| T-04-34 | Repudiation | misattributed Augustine saying | high | mitigate | V3, V9; Augustine narrated voice; sign-off 3 approved | closed |
| T-04-35 | Tampering | Cloister caricatures Catholic teaching | medium | mitigate | Fairness rules and QUESTIONS[70] checks; sign-off 4 approved | closed |
| T-04-36 | Repudiation | anchor names an unextracted section, or a Remonstrant note overclaims | medium | mitigate | anchorOffenders (`src/test-utils/verify.js`) with negative controls; notes shown beside article text on the places sheet | closed |
| T-04-SC | Tampering | npm installs; scratch playwright-core | high | mitigate | package-lock.json unchanged in Phase 4; fetch script uses Node built-ins; playwright-core 1.63.0 only in the scratchpad, no install scripts | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

Notes:
- T-04-07 and T-04-21: the replaced sentence remains in git history and in commits already on origin/main. The user chose not to rewrite history (2026-10-18).
- T-04-29: the real-device repeat of the no-reload check is a pending UAT item.
- Informational: `npm ci` reports source-map-js 1.2.1 (GHSA-68fv-2mgg-jv7q), build-time only, predates Phase 4.

---

## Accepted Risks Log

No accepted risks.

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-18 | 37 | 35 | 2 | gsd-security-auditor (opus) |
| 2026-10-18 | 37 | 37 | 0 | orchestrator, after the CCC paraphrase fix chosen by the user |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-18
