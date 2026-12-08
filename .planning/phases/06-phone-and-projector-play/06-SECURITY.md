---
phase: "06"
slug: "phone-and-projector-play"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-07"
---

# Phase 06: Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| npm registry to this machine (06-01) | playwright-core installed into the nested e2e/ package | dev tool package, pinned and integrity-checked |
| local static server to the machine's network (06-01) | e2e runner serves the built site | built site files, bound to 127.0.0.1 |
| e2e/ to the shipped site (06-01) | test tooling kept out of the root package and CI | none at run time |
| pointer and wheel input to the board viewport (06-06) | drag, tap and wheel pan the camera | view state only |
| taps on the handoff to the turn flow (06-12) | the Pass-to screen gates the next draw | view state only |
| sessionStorage on the shared origin to App state (06-14) | start-after-update handoff | pilgrim count, optional seed, quiz and large flags |
| App to the browser's wake-lock permission (06-15) | screen wake lock during play | none |
| localStorage on the shared origin to the sound state (06-19, 06-20) | remembered mute `ppp:sound` | 'on' or 'off' |
| the page to the device's speaker (06-19, 06-26, 06-27) | synthesized cues | none |
| view timeline to game state and player input (06-21 to 06-23) | presenter animates outcomes the reducer already decided | none into the reducer |
| stylesheet motion to players who asked for less (06-24) | reduced-motion rule | none |
| the user's approval to the release; screenshots to the public repository (06-28) | D-24 sign-off; 40 seeded screenshots | seeded game screens, no personal data |
| local repository to public origin; a script to git; origin/main to visitors (06-29) | one push behind the user's "push"; one deploy rerun behind "redeploy" | committed files only |

Plans 02 to 05, 07 to 11, 13, 16 to 18 and 25 declare no new boundary.

---

## Threat Register

63 unique threats (64 plan rows; T-06-SC appears in 06-01 and 06-29). Evidence paths are relative to the repository root; PH6 is `.planning/phases/06-phone-and-projector-play/`.

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-06-SC | Tampering | playwright-core install and lockfile reinstall | high | mitigate | e2e/package.json:6 exact 1.65.1; e2e/package-lock.json:12-15 sha512; --ignore-scripts (e2e/README.md:9, e2e/run.mjs:65); installed Chrome channel, no browser download (run.mjs:37-48); approval PH6/06-01-SUMMARY.md:130 | closed |
| T-06-01 | Tampering | dev tool leaking into root package or CI | medium | mitigate | no Phase 6 change to package.json, package-lock.json, .github, vite.config.js; vite.config.js:49 test.include src/** | closed |
| T-06-02 | Information disclosure | runner static server | low | mitigate | e2e/lib/harness.mjs:66 listen on 127.0.0.1; :57-58 traversal answered 404; run.mjs:117-121 closed in finally | closed |
| T-06-03 | Denial of service | orphaned Chrome or server after a failed run | low | mitigate | main runner releases browser, server and temp folder in finally (run.mjs:117-121); gap: e2e/checks/two-deploy.mjs:440 closes its own server only after the try/finally at :338-435, and its two mkdtemp build folders are never removed | open, below high threshold (non-blocking) |
| T-06-04 | Tampering | contrast gate weakened | medium | mitigate | src/ui/tokens.js:126, :181, :188; src/ui/contrast.test.js:17-74; tokens.test.js:133-134 | closed |
| T-06-05 | Tampering | board color through shared tokens | medium | mitigate | tokens.js:93-94; tokens.test.js:93-94 | closed |
| T-06-06 | Tampering | comparator option hiding a behavior change | medium | mitigate | src/test-utils/trace.js:150-223 (validated color map, options off by default); trace.test.js:155-190 | closed |
| T-06-07 | Tampering | label typed outside the copy module | low | mitigate | src/content/copy.test.js:14-25, :58-67, :76-78 | closed |
| T-06-08 | Denial of service | viewport locks zoom or traps scroll | medium | mitigate | index.html:6; src/layout/shell.test.jsx:115; e2e/checks/shell.mjs:227, :239; src/app.css:5 | closed |
| T-06-09 | Tampering | third-party request in the stylesheet | low | mitigate | no url( or @import in src/app.css; src/layout/motionCss.test.js:130; src/build-output.test.js:56-80 | closed |
| T-06-10 | Denial of service | drag and wheel capturing beyond the board | medium | mitigate | src/layout/BoardViewport.jsx:105-172 (viewport-only listeners, capture released, scoped preventDefault); e2e/checks/camera.mjs:310-332, :435-445 | closed |
| T-06-11 | Tampering | camera state reaching the reducer | medium | mitigate | BoardViewport.jsx:1-4 imports no engine, :184 translate only; characterization suite | closed |
| T-06-12 | Denial of service | zoomed SVG stalling a phone | low | mitigate | BoardViewport.jsx:184; SVGBoard.test.jsx:105-109 no filter; camera.mjs:28-30, :597-606 | closed |
| T-06-13 | Tampering | screen rewrite changing behavior | high | mitigate | src/App.characterization.test.jsx:149-151 (180 games), :248, :515-528; no engine or fixture commits in Phase 6 | closed |
| T-06-14 | Tampering | color map hiding a wrong journal color | medium | mitigate | App.characterization.test.jsx:132-141, :509-513; trace.js:202-208; tokens.test.js:148-166 | closed |
| T-06-15 | Tampering | unsafe HTML sink | low | mitigate | no dangerouslySetInnerHTML, innerHTML or insertAdjacentHTML in shipped src or index.html; src/QuestionCard.test.jsx:391-394 | closed |
| T-06-16 | Denial of service | sheet that cannot close or traps focus | medium | mitigate | src/layout/Sheet.jsx:53-78; e2e/checks/phone.mjs:243-258 | closed |
| T-06-17 | Tampering | phone tree drifting from the trace | low | mitigate | characterization and flow suites in npm test | closed |
| T-06-18 | Denial of service | Continue off screen | high | mitigate | src/QuestionCard.jsx:226 scrolling body, :292 pinned footer, :25 and :44-46 height caps; e2e/checks/card.mjs:263-265, :297 (at 844x390 the longest card is opened by overflow.mjs:700-702 but Continue's position is measured on the first-question card only) | closed |
| T-06-19 | Tampering | shell change altering verified card content | medium | mitigate | QuestionCard.test.jsx:391-406, :949-965 | closed |
| T-06-20 | Denial of service | update-on-Start flow broken | medium | mitigate | src/layout/setupScreen.test.jsx:47-48, :121-130; src/pwa/startWithUpdate.test.js; e2e/checks/two-deploy.mjs:346-433 | closed |
| T-06-21 | Tampering | setup wording change | low | mitigate | App.characterization.test.jsx:557, :74-80 | closed |
| T-06-22 | Tampering | handoff state leaking into the reducer | high | mitigate | src/ui/turnView.js:8-36 derives from events; src/App.jsx:99-106 view state only; 180 games pass | closed |
| T-06-23 | Denial of service | handoff not dismissable or self-dismissing | medium | mitigate | turnView.js:44-55; turnView.test.js:179-188, :247-258; src/layout/Handoff.jsx:61-77 (reopen on close, native button); e2e/checks/handoff.mjs:245, :264, :281-286 (Enter and Space rely on the native button; no test presses them) | closed |
| T-06-24 | Spoofing | wrong pilgrim named | medium | mitigate | App.jsx:104; turnView.test.js:129-134; handoff.mjs:213, :336-338 | closed |
| T-06-25 | Tampering | foreign ppp:start-after-update value | medium | mitigate | src/pwa/startHandoff.js:36-60 (try/catch, age, count, `large === true`); startHandoff.test.js:298-311 | closed |
| T-06-26 | Tampering | Large text changing game state | medium | mitigate | App.jsx:28, :94 outside the reducer; e2e/checks/large-text.mjs:354-364 | closed |
| T-06-27 | Information disclosure | new persisted value (06-14) | low | accept | see Accepted Risks Log | closed |
| T-06-28 | Denial of service | wake lock held after the game | medium | mitigate | App.jsx:66; src/ui/wakeLock.js:63-77; e2e/checks/wakelock.mjs:115, :176, :185 | closed |
| T-06-29 | Denial of service | missing or refused wake-lock API | medium | mitigate | wakeLock.js:12, :22-43; wakelock.mjs:237, :239 | closed |
| T-06-30 | Information disclosure | logging lock state | low | mitigate | src/ui/wakeLock.test.js:303-306; wakelock.mjs:117, :122 | closed |
| T-06-31 | Tampering | contrast gate measuring nothing | medium | mitigate | src/ui/colors.test.jsx:127-128, :197-212; src/ui/styleScan.test.js:61; e2e/checks/contrast.mjs:30-31, :410 | closed |
| T-06-32 | Tampering | exemptions growing | medium | mitigate | styleScan.test.js:16; tokens.test.js:133; contrast.mjs:8-12, :97-109 (each walker skip is written into the test) | closed |
| T-06-33 | Tampering | restyle changing a space color | high | mitigate | src/layout/SVGBoard.test.jsx:111-128 all 134 fills; 180 games pass | closed |
| T-06-34 | Denial of service | new layers stuttering the glide | medium | mitigate | SVGBoard.test.jsx:105-109; camera.mjs:597-606 | closed |
| T-06-35 | Tampering | new asset or third-party request | low | mitigate | no Phase 6 change to public/ or dependencies; build-output.test.js:56-80 | closed |
| T-06-36 | Tampering | foreign ppp:sound value | medium | mitigate | src/ui/settingsStore.js:24-43; settingsStore.test.js:53; e2e/checks/sound.mjs:366-390 | closed |
| T-06-37 | Denial of service | sound before a gesture, while hidden, or stacking | medium | mitigate | src/ui/sound.js:211-257 (context made in unlock() only, called at App.jsx:82, :89, :106), :26 master gain 0.5 | closed |
| T-06-38 | Information disclosure | ppp:sound persisted | low | accept | see Accepted Risks Log | closed |
| T-06-39 | Tampering | audio asset or library | low | mitigate | sound.js:141 createOscillator only; no audio files; no dependency change | closed |
| T-06-40 | Tampering | motion changing outcomes | high | mitigate | src/ui/presenter.js:1-3, :288; src/game/noMathRandom.test.js:10-27; 180 games pass | closed |
| T-06-41 | Denial of service | held card never opens | high | mitigate | App.jsx:45; presenter.js:124-129 cardWait cap (tokens.js:110, 1250ms), :368-375, :516; e2e/checks/motion.mjs:59, :671 | closed |
| T-06-42 | Tampering | unordered comparison hiding a lost label | low | mitigate | trace.js:238-249; trace.test.js:107-130 | closed |
| T-06-43 | Denial of service | tap lost during motion | medium | mitigate | App.jsx:19, :72-73, :89-97, :106; motion.mjs:774-794 | closed |
| T-06-44 | Denial of service | motion despite reduced-motion | medium | mitigate | src/app.css:94-102; motionCss.test.js:118-128, :141, :184-190; e2e/checks/reduced-motion.mjs:80, :230 | closed |
| T-06-45 | Tampering | finishing an infinite animation throws | low | mitigate | src/ui/motion.js:9-28; presenter.test.js:1091-1105 | closed |
| T-06-46 | Denial of service | flashing effects | medium | mitigate | motionCss.test.js:141, :192-200; reduced-motion.mjs:230 | closed |
| T-06-47 | Denial of service | effects piling up | low | mitigate | presenter.js:330-358, :517-523; presenter.test.js:764-780; e2e/checks/celebrations.mjs:29, :148, :483 | closed |
| T-06-48 | Tampering | end block held back | medium | mitigate | presenter.js:360-366; presenter.test.js:746-762; src/ui/layoutStore.js:56-70 | closed |
| T-06-49 | Denial of service | cues stacking into noise | medium | mitigate | sound.js:250, :257; sound.mjs:749, :873-874 | closed |
| T-06-50 | Tampering | cue timing reaching game state | low | mitigate | src/ui/store.js:52-57; App.jsx:124; src/test-utils/hookHarness.js:59 (holds by construction; no test asserts recorded games request no cue) | closed |
| T-06-51 | Denial of service | no mute while a modal is open | medium | mitigate | src/layout/sound.test.jsx:199-247; src/layout/playScreen.jsx:132-163; sound.mjs:648-674 | closed |
| T-06-52 | Repudiation | look approved without the user's reply | high | mitigate | PH6/06-28-PLAN.md:132 blocking-human gate; PH6/06-SIGNOFF.md:174-194 verbatim "approve", Status: approved | closed |
| T-06-53 | Information disclosure | private content in screenshots | low | mitigate | e2e/checks/signoff.mjs:277, :370, :411 fresh contexts (harness.mjs:96-106); seeded games (signoff.mjs:60-61, :97-98) | closed |
| T-06-54 | Tampering | user edit slipping past the gates | medium | mitigate | PH6/06-SIGNOFF.md:190-192 no edits; 06-29 gate reran npm test | closed |
| T-06-55 | Repudiation | push without consent | high | mitigate | PH6/06-29-PLAN.md:151, :160, :180; PH6/06-29-SUMMARY.md verbatim "Push", "gate ok" at 7a0986d, verbatim "redeploy" | closed |
| T-06-56 | Denial of service | reload mid-game or stuck on the old build | high | mitigate | vite.config.js:28 prompt, :7 kill switch false; two-deploy.mjs:411-433; live-update.mjs:306; live check 42/42 after the redeploy | closed |
| T-06-57 | Tampering | live script pushing early, twice or with force | medium | mitigate | e2e/checks/live-update.mjs:179-186 guards, :242-252, :263 one `git push origin main`, no force; --redeploy mode guarded at :179-200 | closed |
| T-06-58 | Information disclosure | untracked or private files published | medium | mitigate | `git ls-tree origin/main -- .claude` lists only .claude/CLAUDE.md; .claude/plans and .planning/intel absent (HTTP 404) | closed |
| T-06-59 | Denial of service | layout store failing without matchMedia | low | mitigate | src/ui/layoutStore.js:18-32; store.js:12-15; layoutStore.test.js:53-100 | closed |
| T-06-60 | Tampering | render tests measuring nothing | low | mitigate | src/layout/playScreen.test.jsx:419; e2e/checks/wide.mjs:299 | closed |
| T-06-61 | Tampering | overflow extreme state never reached | low | mitigate | e2e/checks/overflow.mjs:296-297, :331-337, :512-514, :688, :710 | closed |
| T-06-62 | Tampering | Sound controls trusting the stored value | medium | mitigate | App.jsx:38; sound.mjs:366, :394, :430 | closed |

*Status: open · closed · open, below high threshold (non-blocking)*
*Severity: critical > high > medium > low; only open threats at or above workflow.security_block_on (high) count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-06-01 | T-06-27 | Nothing new is stored between visits; the session handoff already existed and holds only the pilgrim count, an optional seed and two booleans (quiz, large). Checked at src/pwa/startWithUpdate.js:77-81 and src/pwa/startHandoff.js:9, 19. | plan 06-14 (planner), confirmed by audit | 2026-12-07 |
| AR-06-02 | T-06-38 | One preference string ('on' or 'off') under a ppp: key, as docs/PWA.md rule 2 allows; nothing else is stored. Shipped source writes storage in two places only: startHandoff.js:19 and settingsStore.js:39. | plan 06-19 (planner), confirmed by audit | 2026-12-07 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-07 | 63 | 62 | 1 (T-06-03, low, non-blocking) | gsd-security-auditor (ASVS 1, block_on high) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-07 (one low, non-blocking threat open: T-06-03)
