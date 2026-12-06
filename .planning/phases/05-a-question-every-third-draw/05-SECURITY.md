---
phase: "05"
slug: "a-question-every-third-draw"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-10-22"
---

# Phase 05: Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| recorded legacy race to the current engine | The characterization fixture proves movement is unchanged; exemption kinds decide what text may differ | recorded trace (structure and text), never re-recorded |
| player taps to the reducer | DRAW on a question space must end in a card or a rest stop; ANSWER carries a position from the view | action type and pick value (untrusted) |
| content records to the DOM | Option text, labels, notes and card layers are authored data rendered by React | plain text segments (no markup) |
| quiz result to movement | A result recorded by ANSWER changes a position on CONTINUE | pick, result, bonus preview |
| sessionStorage on the shared avocadopanic.github.io origin to the game | Another project can write the handoff key; build A's value is read by build B across an update | numP, seed, quiz (untrusted JSON) |
| simulation numbers to the release decision | The seeded gates decide whether the pool is big enough and the board meets QST-01 | seeds, game counts, thresholds, gate size |
| authored content to the verification gates | A rule that skips a field lets an unverified quotation or mislabeled tradition ship | fixed and pool records, quiz options and notes |
| pinned source texts to the cards' quotations | A quote not in the named edition puts words in a confession's, Calvin's or a tradition's mouth | quotations, citations, section text |
| downloaded HTML to the extractors | fetch-sources.mjs reads network content from an https allowlist into a temp dir | untrusted text, hashed and parsed as text |
| copyrighted Catechism to the repository | Only the existence of a paragraph may cross; no text | paragraph number, URL, date checked |
| approved Phase 4 cards to this batch | Only the quiz field may change on the 18 fixed cards | Phase 4 card layers |
| card text to anxious, grieving or young readers | Assurance, comfort and heavy cards speak to people in distress | card wording |
| the user's judgment to the shipped content and defaults | Only the user locks the line-up and approves each sheet (D-02, D-03); agents and auto-advance may not stand in | verbatim reply text at blocking-human checkpoints |
| shipped data to sign-off sheets | Sheets are generated from the shipped modules; `--check` and npm test refuse drift | card text and cited section text |
| local repository to public origin and visitors' browsers | One push after the user's go-ahead; B's deploy changes the worker every returning visitor holds | commits, built bundle, service worker |
| npm registry to the scratchpad | playwright-core 1.63.0 installed only outside the repository | third-party package |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-05-01 | Tampering | legacy-trace.json and the new exemption kinds hiding a behavior change | medium | mitigate | Fixture has only the two test(03-01) commits (83a65ff, d28c49b); trace-pair needs both sides to match (`src/test-utils/trace.js:133-135`), legacy side is PLAIN_LANDING (`src/App.characterization.test.jsx:55,91-92`); trace-added-log drops only current lines and reports a matching legacy line (`trace.js:161-171`); structure compared with no exemption (`trace.js:158`) | closed |
| T-05-02 | DoS | question-space landing that leaves the game waiting | high | mitigate | Rest branch returns ts 'next' (`src/game/engine.js:140-143`); pool branch returns ts 'question' with a record (`engine.js:145-153`); tests `src/game/engine.test.js:725-743` | closed |
| T-05-03 | Repudiation | line-up recorded as approved without the user's reply | high | mitigate | blocking-human task in 05-02-PLAN; reply "approve" verbatim, dated 2026-10-20 (`05-LINEUP.md:127-141`); record commit ac941d8 (18:55) precedes the first 05-03 (19:01), 05-04 (19:19) and 05-06 (19:57) commits | closed |
| T-05-04 | Tampering | density and exhaustion gates weakened | medium | mitigate | Seeds g*7919+13 and game counts fixed (`src/game/density.test.js:13-17`); rate band and rest limit asserted (`density.test.js:157-214`); gate size in one module (`src/test-utils/poolGate.js:6`); hard exclusions take no exception (`density.test.js:216-221`); NEAR_SPECIAL_OK empty, with reason and stale checks (`density.test.js:125,145-152,223-247`) | closed |
| T-05-05 | Repudiation | widened rule silently skips pool records or option text | high | mitigate | Every contentRules rule iterates recordsOf (`src/test-utils/contentRules.js:83`, used at 106, 200, 286, 376, 415, 441, 466, 531, 559, 586); verify.js walks pool cards and quiz notes (`src/test-utils/verify.js:26-73`); a clean clone passes every rule and V1 to V11 (`src/content/pool.test.js:131-191`); negative controls (`pool.test.js:209+`, `src/content/verify.test.js:488+`) | closed |
| T-05-06 | Repudiation | sign-off sheet no longer matches shipped text (WR-03) | medium | mitigate | checkBatch for every committed sheet in npm test (`src/content/signoff.test.js:43-50`); deploy runs npm test before build (`.github/workflows/deploy.yml:35`); audit run: all 11 sheets "up to date" | closed |
| T-05-07 | Tampering | ANSWER with an out-of-range or repeated pick | medium | mitigate | answer() accepts only 0, 1, 2 or 'pass', only on an open quiz card whose result is null (`engine.js:188-193`); tests `engine.test.js:898-911` | closed |
| T-05-08 | Tampering | option text or notes rendered as HTML (XSS) | medium | mitigate | No raw-HTML sink in app source (grep finds only test assertions); text nodes via segments() (`src/QuestionCard.jsx:77-97`, notes at 193); tests `src/QuestionCard.test.jsx:329-331,898-901` | closed |
| T-05-09 | DoS | quiz card that cannot be closed | high | mitigate | CONTINUE guarded only by phase, ts and question (`engine.js:161-162`); pick state always shows Pass, every other state shows Continue (`QuestionCard.jsx:274-287`); Escape cancel prevented (`QuestionCard.jsx:344-349`); a malformed quiz renders the Phase 4 card (`QuestionCard.jsx:54-56`; tests `QuestionCard.test.jsx:565,869-879`) | closed |
| T-05-10 | Repudiation | P01 quotation or option-note citation not in its edition | high | mitigate | V3 exact substring (`verify.js:179-196`), V7 (`verify.js:290-331`), quizOffenders citation rules (`contentRules.js:650-668`); audit run of `sources:check`: exit 0, no DIFF, MISSING or FAIL | closed |
| T-05-11 | Info disclosure | source text leaking into the bundle | low | mitigate | No app import of sources/ or test-utils (grep); bundle test `src/build-output.test.js:171-203` | closed |
| T-05-12 | Tampering | hostile handoff value turning Quiz mode on or breaking Start | medium | mitigate | quiz only when exactly true, inside a try that returns null (`src/pwa/startHandoff.js:35-56`, line 48); tests for 'true', 1, {}, false, null, [true] and 'yes' (`src/pwa/startHandoff.test.js:217-231,271`) | closed |
| T-05-13 | Info disclosure | answers or asked questions persisted on the device | low | mitigate | Only numP, seed and quiz saved (`src/pwa/startWithUpdate.js:76-79`); key-subset test over six scenarios (`src/pwa/startWithUpdate.test.js:494-515`); 2-minute expiry and remove on read (`startHandoff.js:4,39,42`); no other storage API in app source (grep) | closed |
| T-05-14 | Tampering | bonus that wins, lands on a card space, fires twice or follows a wrong answer | medium | mitigate | bonusWalk counts plain spaces only and stops before 133 (`src/game/board.js:47-57`); applied once in the single exit, only after a correct first answer off the traps (`engine.js:174-182`); tests `engine.test.js:567,1040-1060,1087-1095`; seeded property test `density.test.js:80-94,190-199` | closed |
| T-05-15 | Repudiation | tracer approval without the user's reply | high | mitigate | blocking-human task in 05-09-PLAN; reply "approve" verbatim, dated 2026-10-21 (`05-SIGNOFF-1-tracer.md:195-237`); record commit 48fc2f0 precedes the first 05-10 commit | closed |
| T-05-16 | Tampering | tracer edits applied loosely or a gate weakened | medium | mitigate | No edits or exceptions applied (`05-SIGNOFF-1-tracer.md`, "Applied edits: None"); the 05-09 code change was additive sheet printing made before the approval (37193e2); gate constants unchanged since phase base 3b0a40a; drift test passes | closed |
| T-05-17 | Repudiation | core quotation or option-note citation not in its edition | high | mitigate | As T-05-10; sections printed in full beside notes (`signoff.test.js:91-99`); p5-core sheet up to date | closed |
| T-05-18 | Repudiation | core approval without the user's reply | high | mitigate | blocking-human task in 05-11-PLAN; reply "approve" verbatim, dated 2026-10-21 (`05-SIGNOFF-2-core.md:480-503`); 1002379 precedes the first 05-12 commit | closed |
| T-05-19 | Tampering | core edits loose, or a gate or the counterpart test weakened | medium | mitigate | Applied edits: None; exceptions: None (`05-SIGNOFF-2-core.md:495-501`); 05-11 commits touch only planning files; gate constants unchanged | closed |
| T-05-20 | Repudiation | tradition-kind option misstates its tradition | high | mitigate | Own-source rule (`contentRules.js:662-667`); sections printed in full on the fixed-quiz sheet (up to date); user answered Q3 "Yes" (`05-SIGNOFF-3-fixed-quiz.md:949`) | closed |
| T-05-21 | Repudiation | Catholic or Arminian option misstates its tradition or quotes the Catechism | high | mitigate | Own-source rule (`contentRules.js:662-667`); V4 (`verify.js:200-210`); fairness denylist over option text, label and note (`contentRules.js:316-318,418-419`); full sections on the sheet; Q3 approved | closed |
| T-05-22 | Tampering | approved Phase 4 layer edited while adding a quiz | medium | mitigate | Audit compare: the 18 fixed cards' non-quiz layers and every base CITES entry are identical at HEAD and at 3b0a40a; the four Phase 4 sheets are up to date (`signoff.test.js:43-50`) | closed |
| T-05-23 | Repudiation | fixed-quiz approval without the user's reply | high | mitigate | blocking-human task in 05-14-PLAN; reply "approve" verbatim, dated 2026-10-21 (`05-SIGNOFF-3-fixed-quiz.md:937-961`); 858f69c precedes the first 05-15 commit | closed |
| T-05-24 | Tampering | fixed-quiz edits loose, a gate weakened, or a Phase 4 layer edited | medium | mitigate | Applied edits: None (`05-SIGNOFF-3-fixed-quiz.md:953-959`); 05-14 commits touch only planning files; Phase 4 layers identical (see T-05-22); Phase 4 sheets up to date | closed |
| T-05-25 | Repudiation | tulip quotation, citation or tradition note not in its edition | high | mitigate | V3, V7 and the own-source rule (as T-05-10 and T-05-20); sources:check clean; p5-tulip sheet up to date | closed |
| T-05-26 | Repudiation | tulip quotation, citation or tradition note not in its edition | high | mitigate | As T-05-25; full sections on the tulip sheet for the 05-17 check | closed |
| T-05-27 | Repudiation | tulip approval without the user's reply | high | mitigate | blocking-human task in 05-17-PLAN; reply "Approve" verbatim, dated 2026-10-21 (`05-SIGNOFF-4-tulip.md:1261-1288`); 49efbae precedes the first 05-18 commit | closed |
| T-05-28 | Tampering | tulip edits loose or a gate weakened | medium | mitigate | Applied edits: None; exceptions: None (`05-SIGNOFF-4-tulip.md:1280-1286`); the offered edit was declined and recorded; gate constants unchanged | closed |
| T-05-29 | Repudiation | comfort quotation, citation or tradition note not in its edition | high | mitigate | V3, V7 and quizOffenders (an error note may not cite a tradition source, `contentRules.js:658-661`); sources:check clean; p5-comfort sheet up to date | closed |
| T-05-30 | Repudiation | comfort quotation, citation or tradition note not in its edition | high | mitigate | As T-05-29; full sections on the comfort sheet for the 05-20 check | closed |
| T-05-31 | Repudiation | comfort approval without the user's reply | high | mitigate | blocking-human task in 05-20-PLAN; reply "approve" verbatim, dated 2026-10-21 (`05-SIGNOFF-5-comfort.md:1265-1292`); e04bc5a precedes the first 05-21 commit | closed |
| T-05-32 | Tampering | comfort edits loose or a gate weakened | medium | mitigate | Applied edits: None; exceptions: None (`05-SIGNOFF-5-comfort.md:1284-1290`); gate constants unchanged | closed |
| T-05-33 | Repudiation | heavy card says more than its cited sections or misquotes them | high | mitigate | V3 and V7 in npm test; the infants card cites only WCF 10.3, Dort I.17 and its BSB verse (audit query); full sections on the heavy sheet | closed |
| T-05-34 | Repudiation | heavy card overstates or misquotes its sections | high | mitigate | V3 and V7; user answered Q2 and Q4 "No, keep" (`05-SIGNOFF-6-heavy.md:1274,1276`) | closed |
| T-05-35 | Repudiation | heavy approval or a tone allowance without the user's reply | high | mitigate | blocking-human task in 05-23-PLAN; reply "approve" verbatim, dated 2026-10-21 (`05-SIGNOFF-6-heavy.md:1263-1301`); tone allowances: None; 2b18082 precedes the first 05-24 commit | closed |
| T-05-36 | Tampering | heavy edits loose, or a warm or heavy-word gate weakened | medium | mitigate | Applied edits, allowances and exceptions: None (`05-SIGNOFF-6-heavy.md:1289-1299`); WARM, HEAVY_WORDS and SATIRE_WORDS unchanged since 3b0a40a; all 58 records carry `exceptions: {}` | closed |
| T-05-37 | Repudiation | tradition note misstates its tradition or quotes the wrong edition | high | mitigate | Own-source rule; V3; compareOffenders keeps tradition sources out of Go deeper (`contentRules.js:470-479`); fairness denylist; full sections on the traditions sheet | closed |
| T-05-38 | Info disclosure | copyrighted Catechism text stored or shipped | medium | mitigate | ccc registry rights 'copyrighted'; the ccc extract is referenceOnly with no text field; V2 (`verify.js:160-167`) and V4 (`verify.js:200-210`) with controls (`verify.test.js:193-204,361-365`); bundle test (`build-output.test.js:191-195`) | closed |
| T-05-39 | Repudiation | tradition note misstates its tradition, or a missed line-up row | high | mitigate | quizOffenders, V3, compareOffenders and fairnessOffenders pass; audit compare: the 40 line-up ids equal the 40 POOL ids; release gate POOL.length >= 40 (`pool.test.js:763-764`) | closed |
| T-05-40 | Repudiation | traditions approval without the user's reply | high | mitigate | blocking-human task in 05-26-PLAN; reply "Approve" verbatim, dated 2026-10-22 (`05-SIGNOFF-7-traditions.md:1251-1287`); 4158140 precedes the first 05-27 commit | closed |
| T-05-41 | Tampering | traditions edits loose, or a fairness or quiz gate weakened | medium | mitigate | Applied edits: None; exceptions: None (`05-SIGNOFF-7-traditions.md:1279-1285`); CATHOLIC_DENY, CASTLE_EXTRA and TRADITION_SOURCES unchanged since 3b0a40a | closed |
| T-05-42 | Repudiation | push without consent, or before every sheet is approved | high | mitigate | blocking-human Task 2 in 05-27-PLAN; reply "Push" verbatim, 2026-10-22 (`05-27-SUMMARY.md:109`); eight `Status: approved` lines present (the line-up and seven sheets) | closed |
| T-05-43 | DoS | B's deploy reloading a game in progress | high | mitigate | safeToReload only on setup (`src/App.jsx:308`); a pending reload instead of a reload mid-game (`src/pwa/updates.js:34-40`); tests `src/pwa/updates.test.js:52-77`; live script recorded zero navigations on the mid-game tab (`05-27-SUMMARY.md:395`) | closed |
| T-05-44 | Tampering | scratch script pushing early, twice or with force | medium | mitigate | origin/main reflog shows one Phase 5 "update by push" (e66c7f1 to 6619b0d, 2026-10-22), a fast-forward; ls-remote main equals 6619b0d; no remote tags | closed |
| T-05-45 | Info disclosure | pushing untracked files | medium | mitigate | origin/main tree holds none of .claude/plans, WORKLOG.md, .planning/intel, state.json, milestone.lock or bash.exe.stackdump; the contents API for .claude/plans returns 404 | closed |
| T-05-SC | Tampering | npm installs; scratch playwright-core@1.63.0 | high | mitigate | package.json and package-lock.json unchanged between 3b0a40a and HEAD; no playwright package in either (the two lockfile hits are vitest's optional peer metadata, present at base); the scratch install is playwright-core 1.63.0 with no scripts, outside the repo | closed |
| T-05-46 | Denial of service | openCard, called from QuestionCard's mount effect and onClose | low | mitigate | src/QuestionCard.jsx:77 returns early with no dialog, an open dialog or no showModal function; :79 skips any target without a focus function; unit-tested in src/QuestionCard.test.jsx (first focus when the card opens, G-05-2) | closed |
| T-05-47 | Tampering | option A focused when the card opens | low | accept | Accepted at plan time in 05-28; see Accepted Risks Log | closed |

*Status: open, closed, open below high threshold (non-blocking)*
*Severity: critical > high > medium > low; only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required), accept (documented risk), transfer (third-party)*

Notes:
- Audit runs on 2026-10-22: `npm test` 23 files, 1013 passed, 1 skipped; `node scripts/signoff.mjs <batch> --check` printed "up to date" for all 11 batches; `npm run sources:check` exit 0 with no DIFF, MISSING or FAIL. The working tree was unchanged after the runs.
- Informational: `sources:check` printed `HASH CHANGED ccc` on this audit run. The vatican.va page returns different bytes between runs (05-13-SUMMARY, 05-27-SUMMARY); only DIFF and MISSING fail the check, and the ccc record stores no text, so no copyrighted text is at stake.
- Informational: three POOL question lines differ from the line-up table. Two swap double quotes for single quotes, which V7 requires; the third (row 36) drops a typed verse reference. All three were documented in 05-24 and 05-25 and approved on the traditions sheet. All 40 ids match.
- T-05-43: the real-device repeat of the no-reload check is a pending UAT item (05-VALIDATION.md, Manual-Only).
- T-05-01 to T-05-45 and T-05-SC were written at plan time in the 27 plans. T-05-SC repeats in every plan and is listed once.
- T-05-46 and T-05-47 were written at plan time in gap plan 05-28. For 05-28, T-05-SC holds again: package.json and package-lock.json are unchanged between 51a9a28 and HEAD.
- Every SUMMARY `## Threat Flags` section (all 27) says "None", so there are no unregistered flags.

---

## Accepted Risks Log

| Threat ID | Risk | Rationale | Accepted |
|-----------|------|-----------|----------|
| T-05-47 | An Enter key held down on the draw button can auto-repeat onto option A and commit it | Option A is the focus target the 05 UI spec names and what the browser already chose when the body did not overflow; a wrong pick costs nothing (QUIZ-05) | 2026-12-05, plan 05-28 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-10-22 | 46 | 46 | 0 | gsd-security-auditor |
| 2026-12-05 | 48 | 48 | 0 | /gsd-secure-phase 05 (L1 short-circuit after gap plan 05-28) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-10-22

## Security Audit 2026-12-06

| Metric | Count |
|---|---|
| Threats found | 48 |
| Closed | 48 |
| Open | 0 |
