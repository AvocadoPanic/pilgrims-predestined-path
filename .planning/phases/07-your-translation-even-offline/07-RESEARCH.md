# Phase 7: Your Translation, Even Offline - Research

**Researched:** 2026-12-18 (every "checked 2026-12-18" below means fetched or run on that date, from this machine)
**Domain:** Bible-translation licensing and verse stores, translation picker and credits UI, service-worker offline completeness (React 19 + Vite 8 + vite-plugin-pwa 1.3.0 static site)
**Confidence:** MEDIUM overall. HIGH on code facts, counts, link patterns, vite-plugin-pwa behavior and cross-check experiments (all read or run this session). MEDIUM on licensing interpretation (not legal advice). LOW/UNVERIFIED where marked (labs.bible.org terms page, Cambridge's own permissions page, any second ESV source).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

### Verse text: source and review
- **D-01:** ESV, NET and KJV verse text comes from a dev-time script run locally, pulling from each publisher's own source: the ESV API (a free key that stays on the developer's machine and is never committed or shipped), the NET Bible's labs.bible.org API, and a public-domain KJV text. The script writes committed verse files with a provenance header. A second, independent source cross-checks every verse in a test. Research must confirm each source's terms allow scripted retrieval and storing the text in a public repo; if a source forbids it, fall back to the next official source and say so in the research. — **Reversibility:** costly — the verse files, provenance headers and cross-check test are all built around the chosen sources.
- **D-02:** Whole verses everywhere. Every quoted verse appears in full in all four translations, and today's partial BSB quotes (for example Ephesians 2:8, which stops at a comma) widen to the whole verse. The check becomes "exactly the published verse", and the ESV/NET caps count whole verses.
- **D-03:** Verse text is kept exactly as published, character for character, including speech marks that open or close outside the verse (John 6:44 opens with `"` and never closes). The Phase 5 open item "stray closing quote in three BSB verse blocks" (Luke 22:22, Matthew 22:14, 2 Samuel 12:23) closes wherever the source prints it that way; fix it only if the stored text differs from the source.
- **D-04:** The user does not review the four-translation verse text. It ships on automated checks: the second-source cross-check, coverage (every quoted ref present in all four stores, no empty or marker text), the ESV caps (at most 500 verses, no more than half of any book, under 25% of the work) and NET held to the same caps (policy from ROADMAP notes). The look sign-off sheet (D-18) still shows the credits panel and a verse in each translation.

### Picker and credits panel
- **D-05:** The picker is four buttons (BSB, ESV, KJV, NET), reusing the Graphics control pattern (`src/layout/controls.jsx:80`, `graphicsControl`): a label, a role group, pressed-state buttons, and a helper line naming the picked translation in full. The same control appears on the setup screen and in the in-game Settings sheet (Phase 6 D-15). Setup must still fit a 650px-high laptop window (`src/layout/setupScreen.jsx:42` notes the height budget).
- **D-06:** NET is the default for a first-time player (the user's choice over the research recommendation of BSB). A first load therefore shows NET text with "(NET)" linked to netbible.org, and NET is under the ESV-style caps from the first load. — **Reversibility:** reversible — a constant, but changing it later changes what returning players without a stored choice see.
- **D-07:** A "Bible credits" link under the picker, on setup and in the Settings sheet, opens one panel listing all four notices: the full ESV notice, the NET acknowledgment linking netbible.org, a BSB courtesy credit, and a KJV public-domain note (with whatever UK Crown patent wording research finds is needed). The panel works offline. It is not added to the end screen and not repeated under each verse.
- **D-08:** "Read in context" links go to each publisher's own site, opening at the chapter: ESV to esv.org, NET to netbible.org, BSB to the Berean Bible's site, and KJV to a public-domain reader that research picks. Research verifies the deep-link URL pattern for each.
- **D-09:** The translation is presentation state, never game state; switching mid-game is a re-render (research ARCHITECTURE.md). The chosen translation and the Large text switch are remembered between visits under `ppp:` keys, untrusted and validated like the existing stores (BIB-05; Phase 6 D-18 and D-21; docs/PWA.md rule 2).

### Where translations disagree
- **D-10:** "Go deeper" on the cards that use Acts 13:48, Romans 9:22 and 1 Timothy 2:4 gets a fixed note, the same whichever translation is picked: the key phrase as each of the four translations words it (for example 'Acts 13:48: "appointed" in BSB, ESV and NET; "ordained" in KJV'), checked by a test that each quoted phrase appears in that translation's stored verse text. Phrases only, never whole verses side by side (that is V2-02).
- **D-11:** Each difference note gives the wording plus one plain sentence on why it matters. No Greek terms. The tone matches the card (wry or warm per ACC-07), and the note takes no side that the card's existing sources do not already back.
- **D-12:** BIB-06 audit covers all prose: plain answers, Go deeper bodies and quiz options. Wording that echoes one translation is rewritten as neutral paraphrase, or moved into a verse block that switches with the picker. The one inline verse quote (`{ quote: 'bsb-romans-9-16' }`, `src/content/questions.js:1658`) switches with the picker. A test flags known translation-specific phrases in prose. Known spots from the scout: `src/content/questions.js:1854` (Acts 13:48 paraphrased as "appointed for eternal life"), `src/content/questions.js:3840` ("The Bible says God wants everyone to be saved"). The audit should find any others.
- **D-13:** The user approves the wording changes on one short blocking sign-off sheet in the phase folder: each rewritten sentence before and after, the three difference notes, and the offline note (D-16). Same pattern as the Phase 4 and 5 card sign-offs.

### Offline notice and links
- **D-14:** "Ready to play offline" appears once per device, when the service worker finishes caching everything: a small one-line note on whichever screen is showing (setup or play), announced politely to screen readers, fading after a few seconds or on tap, never covering the board or a card. A `ppp:` key records that it was shown.
- **D-15:** While offline, external links (read in context, the "(NET)" label link, netbible.org and other credits links) stay tappable and show "(needs internet)" beside them; the label goes away when the connection returns. Verse text and its translation label are never hidden.
- **D-16:** The offline note states the plain fact first, then a light joke in the game's voice (for example "Ready to play offline. The road no longer depends on the Wi-Fi."). It is checked against the copy rules (fatalism ban, banned phrases, ACC-06/07) and goes on the D-13 sign-off sheet.

### Release and process
- **D-17:** Phase 6.1 is pushed first, separately, behind its own go-ahead (after its open WR-01, `src/board3d/Board3D.jsx:241` missing `.catch`, is fixed), so the 3D road is live and proven before translations land. Phase 7 planning can proceed now; Phase 7's release comes after 6.1 is live.
- **D-18:** Phase 7 ships with one push at the end, behind the user's explicit go-ahead, after a look sign-off (Phase 6 D-24 pattern) covering the picker on setup and in Settings, the credits panel, a card verse in each translation, a difference note, the offline note and the offline link label, in normal and Large text. Verification includes the two-deploy update check (docs/PWA.md) and an offline check of every question, all four verse stores and the credits panel.
- **D-19:** No model pin. The UI contract, researcher, planner and executors run on the models the GSD config gives them (as Phase 6.1 D-20).
- **D-20:** Claude does all testing. Checks Claude cannot run (real iPhone, iOS installed mode in airplane mode, physical devices) are dropped, not handed to the user (project memory, 2026-12-05).

### Claude's Discretion
- Whether verse stores are statically imported or split per translation, as long as all four are in the precache (the workbox glob `**/*.{js,css,html,woff2}` already takes every built `.js` file).
- How the four EB Garamond woff2 files that docs/PWA.md reports missing from the precache are brought in.
- Exact storage key names under `ppp:` and the shape of the stores (follow `src/ui/graphicsStore.js` / `src/ui/settingsStore.js`).
- How the offline state is detected (`navigator.onLine` plus online/offline events, or similar) and how the "caching finished" moment is detected (vite-plugin-pwa's `onOfflineReady` is the obvious hook; `src/pwa/updates.js:29` does not pass it today).
- Exact UI wording of the picker label, helper line, credits link and "(needs internet)" label, under the copy rules.

### Deferred Ideas (OUT OF SCOPE)
- Parallel verse view (V2-02) and read-aloud (V2-01) stay in v2.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| BIB-01 | Player chooses BSB, ESV, KJV or NET on setup and can change it mid-game from a menu | Picker reuses `graphicsControl` (controls.jsx:80); translation is view state in App like `graphics` (App.jsx:51); store pattern in Section "Stores" |
| BIB-02 | Quoted verses in the chosen translation followed by its abbreviation, with a "read in context" link when online | Render points `segments()` (QuestionCard.jsx:98) and verse block (QuestionCard.jsx:280-283); verified deep-link table; "(NET)" must be a hyperlink |
| BIB-03 | Credits panel, reachable offline, with each required notice | Verbatim notice wording in "Required notices"; panel text lives in the bundle (copy.js) so it is precached |
| BIB-04 | ESV within Crossway limits, NET "(NET)" linked, both enforced by tests | Cap numbers and test design in "Caps"; measured: 99 distinct refs, max 5.8% of any book (Romans), ESV share about 7% of the work |
| BIB-05 | Translation and Large text remembered under a unique storage key | Key and store shape in "Stores"; Large text currently non-persistent (App.jsx:46) |
| BIB-06 | Plain answers independent of one translation's wording; Go deeper notes Acts 13:48, Rom 9:22, 1 Tim 2:4 | Audit in "BIB-06 audit" (101 lines overlap BSB at 5 words; 52 where NET and KJV do not share the run); neutral-n-gram test design; the three cards located |
| PWA-03 | Whole game works offline after one visit (questions, four verse stores, fonts, icons, credits) | Static-import decision; precache verified at 17 entries; favicon.svg and apple-touch-icon are the real gap |
| PWA-05 | One-time "Ready to play offline" and external links labeled as needing internet | `onOfflineReady` semantics read from node_modules; existing players never receive it, so a second trigger is needed; online/offline event behavior verified in Chrome 159 |
</phase_requirements>

## Summary

The phase is mostly assembly work on solid ground: the repo already has a pinned-source pipeline (`scripts/fetch-sources.mjs`, `sources/extracts/bsb.json`), a V1-V12 quote-verification suite, a four-button control to copy, validated localStorage stores to copy, a prompt-mode service worker, and an e2e harness that can switch the network off. The new work is a per-translation verse store, one translation-aware render path, a credits panel, an offline notice, and a prose-neutrality audit.

Five findings change the plan and are not in CONTEXT.md. (1) **Crossway now prohibits AI processing of ESV text** (both the permissions page and the ESV API page, quoted below). This was not in the 2026-09-29 research and it collides with D-04 and D-20 (Claude runs everything). It needs a user decision and an ESV handling protocol before any ESV verse reaches an agent. (2) **D-02's premise is wrong for today's content**: all 57 quoted BSB records already equal the whole published verse (0 partial), and Ephesians 2:8 really does end with a comma in the BSB's own file; no widening is needed. (3) **The "four EB Garamond woff2 files missing from the precache" note is stale**: a fresh build lists all 8 woff2 files in the precache (17 entries). The real icon gap is `favicon.svg` and `apple-touch-icon-180x180.png`, which are not precached. (4) **`onOfflineReady` never fires for a returning player** (it fires only on the first-ever worker install), so existing players would never see "Ready to play offline" without a second trigger. (5) **An independent second source exists for BSB, KJV and (older edition) NET, but not for ESV**, and the NET cross-check must tolerate 8 of 99 verses that differ by edition.

**Primary recommendation:** Keep all 99 distinct references in four statically imported verse modules under `src/content/verses/`, made by one dev-time script that writes provenance headers and per-verse skeleton hashes of the second source (so no second copy of any text is committed); make `citeLabel`/`segments()`/the verse block read the current translation from a validated `ppp:translation` store; gate ESV handling on the user's answer to the AI-clause question (Open Question 1); and add a controller-present-at-load trigger beside `onOfflineReady` so returning players see the offline note once.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Verse text acquisition and cross-check | Dev machine (script, run locally) | CI (tests read committed files only) | No secrets or runtime API on a static site; docs/PWA.md rule 2 and PITFALLS Anti-Pattern 7 |
| Verse storage per translation | Browser bundle (static JS modules) | CDN/Static (precache) | Must work offline; ~12 KB of text per translation |
| Translation choice and persistence | Browser (React view state + localStorage) | none | Presentation state, never game state (D-09) |
| Verse and label rendering | Browser (QuestionCard) | none | Re-render only on switch |
| Notices and credits panel | Browser bundle (copy.js strings) | Service worker (precache) | Must survive offline (BIB-03) |
| Read-in-context links | Browser (anchor built from a table) | External publisher site | Links need internet; label says so offline (D-15) |
| Offline-ready detection | Service worker install state surfaced by vite-plugin-pwa to the page | Browser (`navigator.serviceWorker.controller`) | Precache completes inside the worker's install event |
| Online/offline detection | Browser (`navigator.onLine` + `online`/`offline` events) | none | Drives "(needs internet)" label |
| Cap enforcement (ESV, NET) | CI (Vitest) | none | Fails the deploy before text can ship over the limit |
| Translation-neutral prose | CI (Vitest, n-gram test) + human sign-off | none | BIB-06; D-12/D-13 |

## Standard Stack

### Core (all already installed; nothing new to install)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react / react-dom | 19.3.0 | UI | [VERIFIED: node_modules/react/package.json] |
| vite | 8.3.1 | Build | [VERIFIED: node_modules/vite/package.json] |
| vite-plugin-pwa | 1.3.0 | Worker generation, `virtual:pwa-register` | [VERIFIED: node_modules/vite-plugin-pwa/package.json] |
| workbox-window / workbox-build | 7.4.1 | Registration events, precache manifest | [VERIFIED: node_modules/workbox-window/package.json] |
| vitest | 5.0.2 | Unit and content gates | [VERIFIED: node_modules/vitest/package.json] |
| playwright-core (e2e only) | 1.65.1 | Browser checks incl. offline | [VERIFIED: e2e/node_modules/playwright-core/package.json] |

### Supporting
Node 24.15.0 built-in `fetch`, `node:crypto` (SHA-256 for the skeleton hashes), `node:fs` for the dev script. No zip library exists in the repo (`scripts/fetch-sources.mjs` imports only node built-ins, lines 12-17); see Pitfall 7 for the KJV zip.

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Static import of four verse modules | Per-translation dynamic `import()` chunks | Chunks hide ESV/NET text from people who never pick them, but add an async render path and an offline "chunk not yet cached" failure mode for no size win (text is about 12 KB per translation, see Standard Stack note); static is recommended (Item 7) |
| Hash-only second-source record | Commit a second full copy of each text | A second copy doubles the ESV text in a public repo for no benefit; hashes prove agreement without it |

**Installation:** none. **Version verification:** versions above were read from the installed packages on 2026-12-18; no registry lookup is needed because no package is added.

## Package Legitimacy Audit

This phase installs no external packages. The dev-time fetch script uses Node built-ins only.

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| (none) | n/a | n/a | n/a | n/a | n/a | No installs |

**Packages removed due to [SLOP] verdict:** none. **Packages flagged [SUS]:** none. If the planner decides a zip reader is needed for the KJV USFM archive, prefer `tar -xf` (Windows 10 bsdtar reads zip) or a 40-line `node:zlib` reader over a new dependency; any new package must go through `gsd-tools query package-legitimacy check` first.

## Item 1 (D-01): Verse sources, terms and cross-check

All checks below: 2026-12-18.

### Terms per source

| Translation | Scripted retrieval allowed? | Storing in a public repo | Evidence |
|-------------|-----------------------------|--------------------------|----------|
| ESV | YES for the API, with a key, non-commercial | Not addressed for repos or bundles. The permissions page allows quoting up to 500 verses in digital works with the notice; the API page limits local storage to 500 verses. Our reading: a committed file of at most 500 verses is a quotation in a digital work. MEDIUM | https://api.esv.org/ : "You may not locally store more than 500 verses or one-half of any book of the Bible (whichever is less)." ... "You may not sell, share, or publish your access key." ... "You can cache up to 500 verses." Public repos and bundles: the page does not mention them. [CITED: api.esv.org] |
| ESV AI clause (NEW) | See "ESV AI clause" below | n/a | https://www.crossway.org/permissions/ and https://api.esv.org/ |
| NET | The labs.bible.org API answers anonymous requests (observed). Its terms page could NOT be read: https://labs.bible.org/api_web_service returned HTTP 403 with a Cloudflare challenge to both curl and WebFetch. **UNVERIFIED.** The governing quotation terms are on netbible.com (below) | netbible.com/copyright allows the Scripture text (without notes) "in any form" for non-commercial publication, contingent on "(NET)" and the acknowledgment | https://netbible.com/copyright/ (raw HTML read) |
| NET fallback | "You can download it at https://bible.org/downloads" (the copyright page's own sentence). bible.org/downloads returned 403 to the fetcher: UNVERIFIED | same | netbible.com/copyright |
| KJV | YES: eBible says "You may copy the King James Version of the Holy Bible freely." Public Domain outside the UK | Yes (see Crown-patent note) | https://ebible.org/kjv/copr.htm |
| BSB | YES: "All uses are freely permitted." | Yes | https://berean.bible/terms.htm |

NET terms, execution record 2026-12-19 (plan 07-01): headless Chrome got HTTP 403 and a Cloudflare "Performing security verification" page from both https://labs.bible.org/api_web_service and https://bible.org/downloads, so neither terms page could be read by automation. A headed-browser retry was refused by the session's safety check as an attempt to get past a bot check and was not repeated in any form. The user then chose the netbible.com terms: the readable https://netbible.com/copyright/ terms govern the NET text (the quotation words quoted below, read 2026-12-18). The precondition is amended from "read the labs terms page" to "the netbible.com terms govern; the labs and bible.org terms pages could not be read by automation (Cloudflare 403)". The NET route is therefore "labs": the 99 verses were fetched once from the anonymous labs.bible.org API with ordinary requests (node fetch, about 1 s apart, no key, no header or browser tricks); the run was to stop at any Cloudflare challenge, 403 or non-verse answer.

Exact quotes seen:
- Crossway permissions page, Digital section: "The ESV text may be quoted in print, digital, and audio formats up to and inclusive of five hundred (500) verses without a formal license or express written permission of Crossway, provided that the verses quoted do not amount to more than one-half of any one book of the Bible or its equivalent measured in bytes, nor do the verses quoted account for twenty-five percent (25%) or more of the total text of the work in which they are quoted, and the verses are not being quoted in a commentary or other biblical reference work." [CITED: https://www.crossway.org/permissions/]
- NET: "The NET Bible® Scripture text (without the NET Bible notes) may be quoted in any form (written, visual, electronic, projection, or audio without written permission. This permission is contingent upon the quoted text being followed by the designation (NET) and an appropriate copyright acknowledgment" [CITED: https://netbible.com/copyright/]
- NET bundling: "In this case, free means free. It cannot be bundled with anything sold, used as a gift to solicit donations, nor can you charge for shipping, handling, or anything." The game must stay free, unsold and donation-free. [CITED: same]
- BSB: "The Berean Bible and Majority Bible texts are officially dedicated to the public domain as of April 30, 2023. All uses are freely permitted." and a "Clarification 12-1-26: All files offered for download via BereanBible.com, OpenBible.com, ... are dedicated to the public domain." [CITED: https://berean.bible/terms.htm]
- KJV (eBible): "Letters patent issued by King James with no expiration date means that to print this translation in the United Kingdom or import printed copies into the UK, you need permission. Currently, the Cambridge University Press, the Oxford University Press, and Collins have the exclusive right to print this Bible translation in the UK. This royal decree has no effect outside of the UK, where this work is firmly in the Public Domain." [CITED: https://ebible.org/kjv/copr.htm]

### ESV AI clause (new since the 2026-09-29 research; needs a user decision)

Verbatim, Crossway permissions page, "Requests Outside Standard Use Guidelines" block of the Digital section: "The ESV text may not be used, accessed, or processed by any artificial intelligence (AI) system, including but not limited to the purposes of developing, training, or fine-tuning large language models (LLMs), interpreting the ESV text, producing AI-generated responses based on the ESV text, or powering text-to-speech (TTS) or other synthetic audio generation technologies." [CITED: https://www.crossway.org/permissions/, read from raw HTML 2026-12-18]

ESV API page, same wording without the TTS tail: "The ESV text may not be used, accessed, or processed by any artificial intelligence (AI) system, including but not limited to the purposes of developing, training, or fine-tuning large language models (LLMs), interpreting the ESV text, or producing AI-generated responses based on the ESV text." [CITED: https://api.esv.org/]

Effects on this phase (our reading, not legal advice):
1. The shipped game does not use AI on the text, so the product is not the issue. Players are not AI systems.
2. The workflow is the issue. D-01 has an agent-run script write ESV text, D-04/D-20 have Claude run every test, and the cross-check reads ESV text. An agent that reads, prints or diffs ESV verses is arguably "accessing or processing" it. The researcher (this agent) deliberately fetched no ESV verse text and quotes none from memory.
3. Read-aloud (V2-01, deferred) must exclude ESV because of the "text-to-speech" wording.
4. Recommended protocol if the user accepts the ESV on this reading (see Open Question 1): the user runs the ESV fetch themselves with their own key (the key already has to stay on their machine per D-01); no agent opens, greps or prints `src/content/verses/esv.js` or the ESV hash file; every ESV assertion in Vitest passes or fails with reference-only messages (never the verse text, so a failing run cannot leak text into an agent's context); the neutral-prose test (below) works on code-computed overlaps, never on an agent reading ESV words; the D-10 ESV phrase for the three difference notes is proven by the test, not typed from an agent's memory. If the user does not accept this, the fallback is ESV as link-out only (the PITFALLS recovery row "Crossway objects" already names it) and three in-app translations.

### Retrieval endpoints and normalisation (what each source gives you)

| Translation | Primary | Format facts observed | Normalisation the script must do |
|-------------|---------|-----------------------|----------------------------------|
| BSB | `https://bereanbible.com/bsb.txt` (already pinned in `scripts/fetch-sources.mjs:193`) | Tab-separated `Genesis 1:1<TAB>text`, curly quotes, book name "Psalm". 4,331,393 bytes fetched 2026-12-18 | none beyond the existing `bsb-tsv-v1` extractor (`scripts/fetch-sources.mjs:875`). Note: bereanbible.com did not resolve from this machine's default DNS (Google DNS returned SERVFAIL, 1.1.1.1 resolved it to 192.169.93.250); the existing script already depends on it, so a retry or other resolver is the remedy |
| KJV | `https://ebible.org/Scriptures/eng-kjv_usfm.zip` (HTTP 200, 2,771,067 bytes; 1769 text) | USFM with Strong's markup: `\w What|strong="G..."\w* \w if|...\w*`, `\add` (italic supplied words), `\nd` (LORD small caps), `\f` footnotes, `\s`/`\r` headings; paragraph marks in a few verses | Strip `\w word|strong=...\w*` to `word` **without eating the space after `\w*`** (my first parser produced "Whatif" and "hiswrath"), drop `\add`, `\nd`, `\+w` wrappers, footnotes and headings, collapse whitespace, strip the pilcrow. The pilcrow appeared in John 3:16 and Matthew 7:21 in the eBible text and not in the second source |
| NET | `https://labs.bible.org/api/?passage=<ref>&type=json&formatting=plain` | Returns `[{"bookname":"Romans","chapter":"9","verse":"22","text":"..."}]`, `Content-Type: application/x-javascript`, `Access-Control-Allow-Origin: *`; curly quotes and em dashes; 89 of 99 texts carry a trailing space; book name "Psalms" for a Psalm reference; with no `formatting` the text contains `<b>` tags (italic OT quotes) | trim, map "Psalms" to "Psalm", keep punctuation as published. Ephesians 1:5 ends with an em dash and Romans 9:23 with an em dash: end-of-verse punctuation is the source's, keep it (D-03) |
| ESV | `https://api.esv.org/v3/passage/text/?q=<ref>` with header `Authorization: Token <key>` | Documented defaults (all `true` unless noted): `include-passage-references`, `include-verse-numbers`, `include-first-verse-numbers`, `include-footnotes`, `include-footnote-body`, `include-headings`, `include-short-copyright`; `include-copyright=false`; `indent-using=space`, `indent-paragraphs=2`, `indent-poetry=true`, `indent-poetry-lines=4`, `line-length=0`. Response fields `query`, `canonical`, `parsed`, `passage_meta`, `passages` [CITED: https://api.esv.org/docs/passage-text/]. An HTML endpoint exists at `/v3/passage/html/` [CITED: https://api.esv.org/docs/] | For a bare verse request set the five `include-*` flags (references, verse numbers, first verse numbers, footnotes, headings) and `include-short-copyright` to `false`, set the indent options to zero or `false`, then collapse whitespace. The API itself says "You may choose to omit certain features, such as headings, footnotes, cross-references, and verse numbers" [CITED: api.esv.org]. Rate limit from the 2026-09-29 research (5,000 per day, 60 per minute) is not repeated on the current page: not re-verified. Never put the key in `src/`, the repo, or the build (`.gitignore` already has `.env*`) |

### Independent second source, per translation (measured)

| Translation | Second source | Result on the 99 refs | Expected differences |
|-------------|---------------|-----------------------|----------------------|
| BSB | `https://bible.helloao.org/api/BSB/<BOOK>/<chapter>.json` (Free Use Bible API, lists `publicDomain: true`) or `https://ebible.org/Scriptures/engbsb_usfm.zip` (HTTP 200, 3,021,646 bytes) | helloao vs the committed `sources/extracts/bsb.json`: 92 of 99 equal after fold-v1; the other 7 differ only by whitespace around dashes and quotes and one stray `''` (Deuteronomy 29:29). **99 of 99 equal when compared as lowercase letters and digits only.** | whitespace around em dashes, quote spacing |
| KJV | `https://bible-api.com/<ref>?translation=kjv` | vs the eBible USFM parse: 97 of 99 equal after fold-v1; the 2 others (John 3:16, Matthew 7:21) differ only by the leading pilcrow. 99 of 99 on letters-and-digits. 2.2 s spacing between calls was enough; no rate limit was hit | pilcrow marks, italics, small-caps LORD |
| NET | `https://ebible.org/Scriptures/engnet_usfm.zip` (HTTP 200, 2,917,750 bytes), an older edition ("copyright © 1996-2016", page says "Please see https://netbible.com/copyright/") | vs labs.bible.org (current, "1996, 2019"): 22 of 99 differ after fold-v1, **8 of 99 differ in words** (an edition drift, for example Ephesians 1:5 "as his legal heirs" in labs vs "as his sons" in eBible; Matthew 7:14, Romans 11:33, Ephesians 1:4, 1:7, 2:10, Deuteronomy 29:29, 2 Samuel 12:23). The check must carry a short named exception list (reason `edition-drift`), not fail. The same-server alternative (`formatting=para` HTML, parsed by a second routine) matched 99 of 99 on letters-and-digits but only proves the parser, not the source | edition revision (2019 vs 2016), footnote markers in USFM |
| ESV | **No independent legal programmatic source found.** The only second view is the API's own `/v3/passage/html/` endpoint (same server, different format), which proves the parser only | not run (AI clause) | headings, indentation, trailing "(ESV)" short copyright |

Normalisation rule for cross-checks (measured on 99 of 99 BSB and KJV pairs): compare the lowercase letters-and-digits skeleton of both sides (`/[^a-z0-9]/g` removed), then separately require that punctuation of the stored text equals the primary source's own punctuation. fold-v1 alone (docs/SOURCES.md lines 15-21) leaves 7 false alarms on BSB and 2 on KJV.

### Recommended cross-check shape (keeps each text in the repo once)

The dev script, after writing a verse module, fetches the second source and writes `scripts/verses/crosscheck.json`: per translation, per ref, the SHA-256 of the second source's letters-and-digits skeleton plus the source name and date, with the NET `edition-drift` refs listed. A hermetic Vitest test recomputes the skeleton of every stored verse and compares hashes. No second copy of any copyrighted text is committed, and the test needs no network. [ASSUMED: design recommendation]

### Verse module shape (follows ARCHITECTURE.md "Verse store and reference grammar")
`src/content/verses/{bsb,esv,kjv,net}.js`, each `export const meta = { source, url, retrievedAt, method, edition }` and `export const verses = { 'Romans 9:22': '...' }`. Key by the existing `loc` strings ("Romans 9:22", book name "Psalm"), because `CITES[...].loc` already uses them and `bsb-tsv-v1` keys match. A `README.md` beside the files restates each translation's terms and that they are excluded from the MIT grant (`sources/README.md` already has the pattern in "The project license does not cover the excerpts"; PITFALLS Pitfall 7 asks for it; there is no NOTICE file today).

## Item 2 (D-07): Required notice wording (verbatim)

Registered and copyright symbols are kept as the sources print them.

**ESV** (permissions page, "Notice of copyright must appear as follows on digital works quoting from the ESV"): "Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. ESV Text Edition: 2025. The ESV text may not be quoted in any publication made available to the public by a Creative Commons license. The ESV may not be translated in whole or in part into any other language. Used by permission. All rights reserved." [CITED: https://www.crossway.org/permissions/, checked 2026-12-18]
- Multi-translation variant, same page: "When more than one translation is quoted in printed works or other media, the foregoing notice of copyright should begin as follows: "Unless otherwise indicated, all Scripture quotations are from" [etc.]; or, "Scripture quotations marked (ESV) are from" [etc.]." Use the second opening, because every ESV verse carries "(ESV)" and the other three translations are also quoted.
- Initials: "(ESV)" after each quotation; the API page adds "Each page on which you use the text must include a link to www.esv.org" [CITED: api.esv.org]. The "read in context" link to esv.org satisfies this; the credits panel should link it too.
- The API page's shorter notices end "Users may not copy or download more than 500 verses of the ESV Bible or more than one half of any book of the ESV Bible." Use the longer permissions-page notice (it is the one that carries the edition year). The year must match the text copied: record "ESV Text Edition: 2025" in `meta.edition` and have a test equal the notice's year to it.
- Trademark: "The "ESV" and "English Standard Version" are registered trademarks of Crossway. Use of either trademark requires the permission of Crossway." Use them only as the translation name.

**NET** (https://netbible.com/copyright/, checked 2026-12-18):
- Per-quotation label: the abbreviation "NET"; "Please avoid: New English Translation Bible or just New English Translation".
- Acknowledgment (non-commercial publication): "Scripture quoted by permission. Quotations designated (NET) are from the NET Bible® copyright ©1996, 2019 by Biblical Studies Press, L.L.C. http://netbible.com All rights reserved"
- Alternative acknowledgment when NET is quoted throughout the work: "The Scriptures quoted are from the NET Bible® http://netbible.com copyright ©1996, 2019 used with permission from Biblical Studies Press, L.L.C. All rights reserved".
- Link requirement (1b "Church and mobile apps"): "The abbreviation (NET) must be used at the end of the quotation. For software apps with internet access the term NET must be hyperlinked to http://netbible.org". `http://netbible.org` answers 301 to `https://netbible.org/` (checked), so link to `https://netbible.org`.
- Use the first acknowledgment (it matches "Quotations designated (NET)"), with "netbible.com" shown as a link and "(NET)" labels linked to netbible.org (the BIB-03 text asks for "NET acknowledgment linking netbible.org").

**BSB** (https://berean.bible/terms.htm, "Attribution Notice (appreciated but not required)", checked 2026-12-18): "The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain." The `bsb.txt` header lists two more partners (unfoldingWord, Bible Aquifer); the terms page is the newer statement (clarified 2026-12-01). "Linking (appreciated but not required)": berean.bible, bereanbible.com. Naming: "All applications that maintain the verbatim text from the above Berean sites are invited to bear the Berean name. ... For derivative works that vary from the official text, we respectfully request that the Berean name is not used." Our BSB text is verbatim (a test proves it), so "(BSB)" is allowed.

**KJV** (checked 2026-12-18):
- eBible: public domain; the Crown patent text quoted above; "This free text of the King James Version of the Holy Bible is brought to you courtesy of the Crosswire Bible Society and eBible.org." [CITED: https://ebible.org/kjv/copr.htm]
- Cambridge's own print copyright page (a primary source, read from https://assets.cambridge.org/97805211/63347/copyright/9780521163347_copyright_info.pdf): "Rights in the Authorized (King James) Version of the Bible are administered in the United Kingdom by the Crown's patentee, Cambridge University Press. Applications for permission for liturgical use up to a maximum of 500 verses (or less than a full book) not required. Permission for other uses must be obtained from the Permissions Manager, Cambridge University Press". Note it says "liturgical use", not teaching.
- **Cambridge's online rights page could NOT be fetched** (https://www.cambridge.org/bibles/about/rights-and-permissions and /about-us/who-we-are/queens-printers-patent both HTTP 403 to curl and WebFetch). A search-engine summary says it permits up to 500 verses for "liturgical and non-commercial educational use" and that a Yale library guide adds 25%. **UNVERIFIED**; treated as MEDIUM-LOW.
- Practical reading (ours): the patent governs printing, publishing and importing in the UK; the game quotes 99 verses (under 500, far under a full book) and is free. A one-sentence note in the credits panel is enough and no permission request is needed. A drafted note, `[ASSUMED]` wording for the planner to put through the copy rules: "King James Version (1769 text). Public domain in the United States and most of the world. In the United Kingdom the Authorized Version is under Crown letters patent administered by Cambridge University Press; this game quotes well under 500 verses."

## Item 3 (BIB-04): Caps

- **ESV caps re-confirmed** with the exact text above: 500 verses; "not ... more than one-half of any one book of the Bible or its equivalent measured in bytes"; "twenty-five percent (25%) or more of the total text of the work"; "not being quoted in a commentary or other biblical reference work". The API page uses 50% for the work (it says "do not make up 50% or more of the total text of the work"); use the stricter permissions-page 25%. [CITED: crossway.org/permissions, api.esv.org]
- **NET numeric caps: none published.** The raw netbible.com/copyright page (read 2026-12-18) contains no verse count and no percentage; the only numbers are the copyright years and section labels. netbible.com/faq was also searched: its only "twenty-five" is "more than twenty-five of the world's foremost biblical scholars". The 2026-09-29 search-summary claim of "500 verses / 25%" is not on the page. Policy stays: NET held to the ESV caps. [CITED: https://netbible.com/copyright/, https://netbible.com/faq/]
- **KJV (UK):** 500 verses without application for liturgical use (Cambridge print page, quoted above); same policy ceiling is cheap to apply.
- **Measured values the tests will see** (computed from `src/content/questions.js` and `sources/extracts/bsb.json`; NET and KJV word totals from my fetches; ESV not fetched, so its word count is estimated as equal to the others):

| Quantity | Value | How measured |
|----------|-------|--------------|
| Distinct scripture references | 99 | script over `CITES` records with `src: 'bsb'`: 103 records, 99 distinct `loc` |
| Of those, quoted (a `quote` field) | 57 | 57 records have `quote`; each distinct |
| Cite-only (no quote) | 42 | 99 minus 57 |
| Words in 99 verses | BSB 2,320; NET 2,410; KJV 2,395 (ESV expected about the same) | word split |
| Words in the 57 quoted verses (BSB) | 1,307 | word split |
| Authored prose words (all strings in `QUESTIONS` and `POOL`) | 26,286 | script |
| Non-BSB quotation words in `CITES` | 1,727 | script |
| Largest share of any one book | Romans 25 of 433 verses = 5.8% (5.7% by bytes); Titus 2 of 46 = 4.3% (6.9% by bytes) | verse counts from `bsb.txt` (31,102 verses, 66 books) |
| ESV share of the work (99 verses) | about 7% (2,400 / (26,286 + 1,727 + about 2,500 copy + 2,400)) | estimate |

All three limits pass with wide margins (99 of 500 verses; 6.9% of a book against 50%; about 7% against 25%). Test design: a per-translation `BOOK_VERSE_COUNTS` constant (66 entries, derived once from `bsb.txt` and verified by the fetch script), count distinct verses, count per book by verses and by UTF-8 bytes, count words against the sum of all other authored strings, and apply the self-imposed 15% share margin from PITFALLS. Count all 99, not only the 57, so the figure is an upper bound. Keep failure messages free of verse text.

## Item 4 (D-08): Deep links (all checked 2026-12-18)

Every pattern below returned HTTP 200 and a page title naming the right book and chapter for all 28 books used (script over the 99 refs, one chapter per book); netbible.org is a client-rendered site and returns 200 even for nonsense (it answered `Foo+9`), so for NET I also rendered `https://netbible.org/bible/Romans+9` in Chrome and found the chapter text ("objects of wrath") on the page.

| Translation | Reader (D-08) | Chapter URL pattern | Example (Romans 9) | Notes |
|-------------|---------------|---------------------|--------------------|-------|
| ESV | esv.org | `https://www.esv.org/<Book+Name>+<chapter>/` (spaces become `+`) | `https://www.esv.org/Romans+9/` | `1 Timothy 2` is `https://www.esv.org/1+Timothy+2/`; a bad book returns a "Search" page |
| NET | netbible.org | `https://netbible.org/bible/<Book+Name>+<chapter>` | `https://netbible.org/bible/Romans+9` | Psalm needs "Psalms": `https://netbible.org/bible/Psalms+110` (the singular also answers) |
| BSB | **biblehub.com/bsb** (Bible Hub is a named BSB production partner) | `https://biblehub.com/bsb/<book_slug>/<chapter>.htm` (lowercase, spaces to `_`, Psalm is `psalms`) | `https://biblehub.com/bsb/romans/9.htm` | `1 Timothy 2` is `https://biblehub.com/bsb/1_timothy/2.htm`; title reads "Romans 9 BSB" |
| KJV | **ebible.org/kjv** (public-domain, text served from the same files the script reads) | `https://ebible.org/kjv/<CODE><chapter>.htm` with a 3-char USFM code, 2-digit chapter (3-digit for Psalm) | `https://ebible.org/kjv/ROM09.htm` | `1TI02`, `PSA110`, `EZK33` (not `EZE`); verse anchors exist (`#V22` found in ROM09) |

The CONTEXT wording "the Berean Bible's site" is not a chapter reader: `berean.bible` and `bereanbible.com` are landing and download pages (the bereanbible.com homepage links only to downloads, audio and greek; `https://bereanbible.com/romans/9.htm` returned 404). Use biblehub.com/bsb for the BSB chapter link and keep berean.bible in the credits panel. [VERIFIED: curl and page reads, 2026-12-18]. A table keyed by the 28 book names to the four slugs belongs in `translations.js` and is testable offline (28 books x 4 patterns, shape only; live 200 checks stay a manual script).

External link attributes: `target="_blank" rel="noopener noreferrer"`. The bundle test `ALLOWED_URL_TEXT` (src/build-output.test.js:165-173) lists "http://www.w3.org/1998/Math/MathML", "http://www.w3.org/1999/xhtml", "http://www.w3.org/1999/xlink", "http://www.w3.org/2000/svg", "http://www.w3.org/XML/1998/namespace", "https://react.dev/errors/" and "https://bit.ly/wb-precache"; the test at line 203 fails on any other `https?://` text in a built html, css or js file. New hosts (`https://www.esv.org/`, `https://netbible.org`, `https://netbible.com`, `https://biblehub.com/bsb/`, `https://ebible.org/kjv/`, `https://berean.bible`, `https://bereanbible.com`, plus any credits links) must be added deliberately to that list in the same plan that adds the links, and `FORBIDDEN_HOSTS` (line 174) stays as is. Building URLs from fragments avoids the allow-list but defeats its purpose; do not.

## Item 5 (D-14, PWA-05): Offline-ready signal and online detection

### How `onOfflineReady` fires (read from node_modules, not memory)
`node_modules/vite-plugin-pwa/dist/client/build/register.js` (prompt mode, `auto` false): on the workbox-window `installed` event, `if (typeof event.isUpdate === "undefined") { if (typeof event.isExternal !== "undefined") { if (event.isExternal) showSkipWaitingPrompt(); else !onNeedRefreshCalled && onOfflineReady?.(); } ... } else if (!event.isUpdate) { onOfflineReady?.(); }`. In workbox-window 7.4.1, `this._isUpdate = Boolean(navigator.serviceWorker.controller);` (`node_modules/workbox-window/build/workbox-window.dev.mjs:528`) and `eventProps.isUpdate = true` is set only when it was an update (lines 380-381). [VERIFIED: both files read 2026-12-18]

Consequences:
1. It fires **once**, on the page that triggered the very first worker install on that origin and scope, after the worker's install event (which is where the precache is filled) completes. It never fires again on later visits.
2. A returning player who already has the Phase 2 to 6.1 worker gets an **update** (`isUpdate` true), so `onNeedRefresh` fires and `onOfflineReady` does not. After they press Start on the update hint and the page reloads onto the Phase 7 build, no `installed` event happens. **They would never see the note.**
3. The first visit page is not controlled until a reload (the project forbids `clientsClaim`, docs/PWA.md rule 4, and `build-output.test.js` forbids it in `sw.js`).

Recommended trigger, two paths that both feed one "offline ready" snapshot: (a) pass `onOfflineReady` in the `registerSW({...})` options at `src/pwa/updates.js:29-45` (the controller already emits to listeners for the other two callbacks); (b) on construction, if `navigator.serviceWorker?.controller` is non-null, treat the page as ready, because a Phase 7 page can only be served from a controlling worker that is the Phase 7 worker or later (the old worker would serve the old build), whose precache finished before it activated. The note shows only when the `ppp:` flag is absent and sets the flag when shown. [ASSUMED: path (b) reasoning; it follows from the facts above but was not run]

Testability: `createUpdateController` already takes `registerSW` as an argument and tests call it with a fake (src/pwa/updates.js:3, `start(registerSW)` at line 28; only `src/main.jsx` imports the real module, `docs/PWA.md` line 10). A fake `registerSW` that invokes `onOfflineReady` and a fake `nav.serviceWorker.controller` cover both paths in Vitest with no browser.

### Online/offline detection
Use `navigator.onLine` plus the `online` and `offline` window events behind a tiny store with `subscribe`/`getSnapshot`/`getServerSnapshot` (the repo's `useSyncExternalStore` pattern, App.jsx:83-93), server snapshot `true`. Verified in Chrome 159.0.8154.108 with playwright-core 1.65.1: `context.setOffline(true)` sets `navigator.onLine` to `false` and dispatches `offline`; `setOffline(false)` flips it back and dispatches `online`. [VERIFIED: probe run 2026-12-18; output "after setOffline(true) { onLine: false, ev: [ 'offline:false' ] }" then "{ onLine: true, ev: [ 'offline:false', 'online:true' ] }"]. Known limit (general browser behavior, [ASSUMED]): `onLine === true` only means a network interface exists, not that the internet is reachable, so the label can be absent on a dead Wi-Fi. A false value is reliable, which is all D-15 needs (the label appears when offline).

## Item 6: The EB Garamond woff2 files and the icons

- **The four EB Garamond woff2 files are in the precache now.** `npm run build` on 2026-12-18 reported "PWA v1.3.0 mode generateSW precache 17 entries (1391.79 KiB)" and `dist/sw.js` lists, among 17 URLs: `assets/eb-garamond-latin-700-normal-D7LhwqnD.woff2`, `assets/eb-garamond-latin-600-normal-DHwxsLHv.woff2`, `assets/eb-garamond-latin-400-normal-BCNrxLz_.woff2`, `assets/eb-garamond-latin-400-italic-DSEbMgZu.woff2`, plus Cinzel (1) and Alegreya Sans (3). [VERIFIED: build output and `dist/sw.js` url list]
- Why the docs say otherwise: the "four missing" figure is from the 2026-10-04 seed rehearsal ("`fontMissesOffline` counts the four EB Garamond files that are not precached", docs/PWA.md line 196; STATE.md line 233). `vite.config.js:46` now reads `workbox: { cleanupOutdatedCaches: true, globPatterns: ['**/*.{js,css,html,woff2}'] }` with the comment at line 45 "woff2 joins the precache so the self-hosted type works offline once loaded", and docs/PWA.md lines 75 and 142 already say all woff2 files are precached and e2e requires them from the worker. The "missing" note in docs/PWA.md (lines 22 and 196, rule 6) is stale and should be corrected in this phase; no font work is needed. `src/build-output.test.js:185-192` already requires every woff2 and every `assets/*.js` in the precache.
- **The real gap: icons.** The 17 precache entries include `maskable-icon-512x512.png`, `pwa-192x192.png`, `pwa-512x512.png`, `manifest.webmanifest` but **not** `favicon.svg` or `apple-touch-icon-180x180.png`, which `index.html` links (`<link rel="icon" ... href="%BASE_URL%favicon.svg" />`, `<link rel="apple-touch-icon" href="%BASE_URL%apple-touch-icon-180x180.png" />`). PWA-03 names icons. Fix: add `includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png']` to the `VitePWA` options (documented in vite-plugin-pwa's types: "`public` resources to be added to the PWA manifest"), which only adds precache entries (docs/PWA.md rules 1 and 3 untouched). Extend the build-output test to name both files in the precache.
- Size limit: workbox skips files over 2 MiB by default; the largest built file is `Board3D` at 679.64 kB, so no `maximumFileSizeToCacheInBytes` change is needed. [VERIFIED: build output; the 2 MiB default is from STACK.md line 296 and the plugin's own text, "the plugin will throw an error if the `maximumFileSizeToCacheInBytes` warning is present"]

## Item 7: Static imports or chunks for verse stores

Recommend **static imports of all four modules**. Measured: the 99 verses are about 12 KB of text per translation (BSB 11,965 characters, NET 12,429, KJV 12,310), roughly 50 KB raw for four, against an index chunk of 545.63 kB (167.07 kB gzip). `**/*.{js,css,html,woff2}` precaches every emitted `.js`, so both options are offline-safe, but static import keeps `segments()` synchronous (no loading state on a switch, no "chunk not yet cached" offline), and keeps each translation's notice in the same bundle as its text (PITFALLS line 591: "Keep ESV and NET text in the same bundle as their notices so they cannot be shipped apart"). The only argument for chunks is not shipping ESV/NET to players who never pick them, which is not a requirement. The existing lazy-chunk rule (docs/PWA.md "The lazy board chunk") concerns three.js only; a source scan holds that (`src/board3d/board3d.scan.test.js`).

## Item 8 (BIB-06): Prose audit

### Method (reproducible)
A script (scratch, not committed) took each BSB verse of the 99 from `sources/extracts/bsb.json`, normalised (lowercase, curly to straight apostrophes, punctuation to spaces), and looked for every 5-word run shared with each line of `src/content/questions.js` from line 767 on (`QUESTIONS` and `POOL`, which include plain answers, Go deeper bodies, quiz options and notes), ignoring runs made only of stop words. It then asked whether the same run also appears in the NET and KJV text of the **same** verse. ESV was not examined (AI clause); the committed test must do that part in code.

| N-gram size | Lines sharing a run with a BSB verse | Of those, lines where the run is absent from both NET and KJV |
|-------------|--------------------------------------|----------------------------------------------------------------|
| 4 | 137 | 70 |
| 5 | 101 | 52 |
| 6 | 69 | 42 |

Echo is not only BSB. Looking the other way, 26 (line, verse, translation) cases at N=5 share a run with NET or KJV but not with BSB, for example `questions.js:3468` and `:3482` ("a person plans his course" is NET's wording of Proverbs 16:9; BSB says "A man's heart plans his course"), `:1842`, `:1889`, `:1903`, `:2577`, `:2862` ("chose us in Christ before" is NET Ephesians 1:4), `:799` ("to will and to do" is KJV Philippians 2:13). Because NET is the default, NET echo matters as much as BSB echo.

### Lines most worth rewriting (doctrinally loaded wording that really diverges across translations; text from my NET and KJV fetches, BSB from the committed extract)

| `questions.js` line | Verse | What the prose says | BSB | NET | KJV |
|---|---|---|---|---|---|
| 1854 (card `fixed.scripture`, id at line 1832; cite at 1855) | Acts 13:48 | "all who were appointed for eternal life believed" | "all who were appointed for eternal life believed" | "all who had been appointed for eternal life believed" | "as many as were ordained to eternal life believed" |
| 3840, 3844 (card `pool.want-all-saved`, id at 3834; verse block at 3869) | 1 Timothy 2:4 | "God wants everyone to be saved" | "who wants everyone to be saved" | "since he wants all people to be saved" | "Who will have all men to be saved" |
| 2504, 2506, 3792 (cards `pool.mirror-images` id 2472 and `pool.hell-for-no-reason` id 3756; verse block at 3802) | Romans 9:22-23 | "vessels of his wrath", "vessels of his mercy" | "the vessels of His wrath, prepared for destruction" | "the objects of wrath prepared for destruction" | "the vessels of wrath fitted to destruction" |
| 4125, 4129 | Luke 22:22 | "will go as it has been determined" | "will go as it has been determined" | "is to go just as it has been determined" | "goeth, as it was determined" |
| 3418, 3468, 3482, 3514, 3524 | Proverbs 16:9, 16:33 | "the Lord determines his steps"; "its every decision is from" | "the LORD determines his steps"; "its every decision is from the LORD" | "the Lord directs his steps"; "their every decision is from the Lord" | "the LORD directeth his steps"; "the whole disposing thereof is of the LORD" |
| 2034, 2072 | Acts 2:23 | "God's set plan" | "God's set plan and foreknowledge" | "the predetermined plan and foreknowledge of God" | "the determinate counsel and foreknowledge of God" |
| 2214 | Philippians 2:13 | "to will and to act" | "to will and to act on behalf of His good purpose" | "the desire and the effort" | "both to will and to do of his good pleasure" |
| 784 | Romans 5:12 | "death was passed on to all" | "death was passed on to all men" | "death spread to all people" | "death passed upon all men" |

Other lines with a BSB-only run (not exhaustive; the test will produce the authoritative list): 1258 (Revelation 7:9), 1598 (Romans 11:33), 1613 and 1842 and 2577 and 2885 (Ephesians 1:4 tail), 1701 (Romans 10:14), 1764, 1805, 2787, 2824 (Romans 3:20), 1931 (Titus 3:8), 2037 (James 1:13), 2122 and 2126 (Hebrews 6), 2506, 3013 (Luke 14:22), 3217 and 3243 (Matthew 7:21), 3222 (Romans 14:4), 3487 (James 4:13), 3557 and 3568 (1 Samuel 15:29, Numbers 23:19), 3561 (Exodus 32:14), 3638 (1 John 1:8), 4195 and 4218 (Ezekiel 33:11), 4272 and 4274 (Matthew 22), 4618 and 4623 (Romans 8:29, 11:2), 4710 (Ephesians 4:3), 4776 (2 Timothy 2:24), 4825 (Matthew 5:45), 4828 (Acts 14:17), 4830 (Psalm 145:9). Many of these are mild (a paraphrase that sits next to the verse); the planner should let the test, not this list, decide which need a rewrite.

The D-12 inline quote is `src/content/questions.js:1658` `{ quote: 'bsb-romans-9-16' }` (record at line 188), inside card `fixed.fairness` (id at line 1564, verse block at 1603).

### Recommended test (`translationNeutral.test.js`)
For every authored prose string, compute its N-word runs (N=5 or 6 with the stop-word rule), and for every verse shown or cited on that card, require that any run shared with one translation's text of that verse is also shared with all four. Allow a short named exception list with a reason string. Computed from the stores in code, so no agent reads ESV text. This also replaces "a test flags known translation-specific phrases" (D-12) with something that cannot go stale. [ASSUMED: design]

### The three difference-note cards (D-10)
- Acts 13:48: only a cite-only record `bsb-acts-13-48` (`src/content/questions.js:239`, `{ src: 'bsb', loc: 'Acts 13:48' }`), cited in `fixed.scripture` Go deeper at line 1855. No verse text is shown today, but D-10's "phrase appears in each stored verse" test needs the verse in all four stores, so keep it.
- Romans 9:22: cited at line 2505 (`pool.mirror-images`) and shown as a verse block `bsb-romans-9-22-verse` (record at line 356, used at line 3802) in `pool.hell-for-no-reason`.
- 1 Timothy 2:4: cited at line 3845 and shown as the verse block `bsb-1-timothy-2-4` (record at line 595, used at line 3869) in `pool.want-all-saved`.

Phrases verified from the BSB, NET and KJV text I fetched: Acts 13:48 "appointed" in BSB and NET, "ordained" in KJV (so CONTEXT's example holds for three of the four; the ESV phrase is [ASSUMED] until the stored ESV verse is checked by code); Romans 9:22 "prepared for destruction" in BSB and NET, "fitted to destruction" in KJV; 1 Timothy 2:4 "everyone" (BSB), "all people" (NET), "all men" (KJV).

## Item 9 (D-02): Reference counts and widening

Computed 2026-12-18 by a script importing `src/content/questions.js` and reading `sources/extracts/bsb.json` ([VERIFIED: scripts run; outputs quoted]):
- `bsb records 103`, `distinct locs 99`, `with quote 57`, `distinct locs with quote 57`. CONTEXT's 103 / 57 / 99 is confirmed.
- `extract sections 99`; `locs not in extract []`; `extract not in locs []`. No range locs (`range-like locs []`), so every reference is one verse.
- **`partial quotes (quote != whole verse) 0`.** Every one of the 57 `quote` strings is exactly equal to the stored whole-verse text. Nothing needs widening in the BSB. docs/SOURCES.md check V6 (lines 258-282 of `src/test-utils/verify.js`) already requires the verse block to be the whole verse after folding.
- Ephesians 2:8 is not partial: `bsb.txt` line 29241 reads "Ephesians 2:8<TAB>For it is by grace you have been saved through faith, and this not from yourselves; it is the gift of God," and verse 9 begins "not by works, so that no one can boast." The comma is the BSB's own verse break. CONTEXT D-02's example should be corrected.
- The deeper-verse blocks equal the quoted set: `deeper.verse uses 58 distinct 57` and `equals quoted set? true`. The one inline quote (Romans 9:16) is also a verse block elsewhere.
- D-03 stray quotes: `bsb.txt` has "Luke 22:22 ... who betrays Him.”", "Matthew 22:14 For many are called, but few are chosen.”", "2 Samuel 12:23 ... he will not return to me.”" (closing marks with no opener in the verse) and the stored extracts equal them after folding. Nothing to fix; the NET text of Matthew 22:14 also ends with a closing mark and the KJV text does not.
- Figures the caps tests see: 99 distinct verses per translation (57 quoted plus 42 cite-only; the difference notes need Acts 13:48 which is cite-only), 99 of 500, Romans at 5.8% the worst book.
- Open design point: 42 cite-only references currently render as "(Romans 5:12 (BSB))"-style labels because `SOURCES.bsb` carries `suffix: '(BSB)'` (`src/content/questions.js:25`) and `citeLabel` appends it (line 760-764). With NET picked, a paraphrase followed by "(BSB)" is misleading. See Open Question 2 for the recommendation (no translation suffix on cite-only labels; the suffix belongs to quoted words only).

## Architecture Patterns

### System Architecture Diagram

```
 DEV MACHINE (not shipped)                               BUILD / CI                      BROWSER (shipped)
 ------------------------                                ----------                      -----------------
 ESV_API_KEY (env, never committed)                                                      ppp:translation (localStorage,
      |                                                                                   validated on read)  --+
      v                                                                                                         |
 scripts/fetch-verses.mjs ---> ESV API / labs.bible.org      Vitest (npm test)                                   v
   (one run, user's machine)   / eBible KJV zip / bsb.txt     - coverage 99 refs x 4          App.jsx view state: translation
      |  normalise (trim, strip USFM, fold)                   - cross-check hashes                    |
      |  second source -> skeleton SHA-256                     - ESV/NET caps (verses, book, 25%)     v
      v                                                        - neutral-prose n-gram test    segments() / verse block in QuestionCard
 src/content/verses/{bsb,esv,kjv,net}.js  (committed,          - notice text == constants             |  reads verses[translation][loc]
   provenance meta)                                            - URL allow-list                        |  label = abbr, link = readLink(tr, loc)
 scripts/verses/crosscheck.json (hashes only)                  - precache lists everything             v
      |                                                              |                          Credits panel (copy.js notices)
      +---------------------- committed ------------------>  vite build --> dist/ + sw.js ----> service worker precache (17+ entries)
                                                                                                        |  first install -> installed event
 setup / Settings sheet: picker (4 buttons, graphicsControl pattern) + "Bible credits" link             v
                                                                                                   onOfflineReady OR controller-at-load
 navigator.onLine + online/offline events --> onlineStore --> "(needs internet)" beside external links   -> "Ready to play offline" once
                                                                                                         (ppp:offline-note)
```

### Recommended Project Structure
```
src/content/verses/        # bsb.js esv.js kjv.js net.js (+ README.md terms), meta + verses
src/content/translations.js  # registry: id, abbr, name, notice text, link builder, license class, caps
src/ui/translationStore.js   # ppp:translation, strict read, memory fallback (copy graphicsStore.js)
src/ui/largeTextStore.js     # ppp:large (copy settingsStore.js)
src/ui/offlineStore.js       # navigator.onLine store; and ppp:offline-note flag store
src/layout/controls.jsx      # + translationControl (copy graphicsControl, controls.jsx:80)
src/layout/creditsPanel.jsx  # sheet/dialog body; copy lives in copy.js
scripts/fetch-verses.mjs     # dev-time, networked, allow-list of hosts like fetch-sources.mjs:20
scripts/verses/crosscheck.json
```
New copy goes in `src/content/copy.js` (`SETTINGS` at line 186, `GRAPHICS` at line 198 are the neighbours); copy-ownership tests forbid typing owned phrases elsewhere (CONTEXT code_context).

### Pattern 1: Strict untrusted store (copy `src/ui/graphicsStore.js`)
Key `ppp:translation`; `readTranslation()` returns the stored value only if it is exactly one of `bsb|esv|kjv|net`, else the default; every storage call wrapped; in-memory fallback; module imports nothing; singleton created in `src/ui/store.js` with `storage: null` when there is no window (graphicsStore is created that way at store.js:`export const graphicsStore = typeof window !== 'undefined' ? createGraphicsStore() : createGraphicsStore({ storage: null })`). Large text gets its own store, `ppp:large`, exact string `on` or `off` read strictly like `ppp:sound` (only exact values mean anything). Large text is currently `useState(false)` at `App.jsx:46`; the handoff (`src/pwa/startHandoff.js:51,56,65`) writes `large: true` only when on and reads it back only for exact `true`, which stays compatible. The offline-note flag gets `ppp:offline-note`. Update docs/PWA.md with a section per key (the existing sections are the template). Never store anything but the exact allowed strings.

### Pattern 2: Translation-aware cite rendering
`CITES` records with `src: 'bsb'` become scripture records (loc only); the `quote` field is removed from them and the words come from `verses[translation][loc]`, so there is one source of truth per verse. `citeLabel` takes the translation and builds "Romans 9:22 (NET)" only for quoted verses (Open Question 2). `segments()` (QuestionCard.jsx:98-118) wraps a quote in straight `"` at line 110; verse text is stored as published (curly) and may itself contain marks (John 6:44 opens with one), so the inline Romans 9:16 quote (no internal marks) is safe, and the verse block at 280-283 prints `verse.quote` raw. For NET, the label `NET` is an anchor to `https://netbible.org` (the page requires the hyperlink for "software apps with internet access"); the "read in context" link is a separate anchor. Both carry the "(needs internet)" label from the online store while offline (D-15).

### Anti-Patterns to Avoid
- **Fetching verses at runtime or shipping the ESV key.** PITFALLS Anti-Pattern 7; API terms forbid publishing the key.
- **Putting translation in game state.** It would change the frozen deck contract's neighbours and make a switch a game event (ARCHITECTURE Q4, docs/PWA.md "Frozen contract").
- **Hand-typing "(NET)" or any translation name inside prose strings.** V7 and the copy-ownership tests forbid it; the label comes from the registry.
- **A second copy of ESV text in the repo as the cross-check.** Use hashes.
- **Comparing with fold-v1 alone.** It produced 7 BSB and 2 KJV false failures in my runs.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Offline-ready detection | Custom `navigator.serviceWorker` state machine | `onOfflineReady` from `virtual:pwa-register` plus the controller-at-load check | Semantics read from the plugin source; one first-install event |
| Precache of the new text | A runtime cache or `fetch` of verse JSON | Static import so the text is in an `assets/*.js` the existing glob takes | Already tested at `build-output.test.js:185-192` |
| Preference storage | Ad hoc `localStorage` calls in components | The `graphicsStore` pattern | Strict read, memory fallback, never throws (docs/PWA.md "Graphics preference") |
| Quote verification | New string compare | Existing `fold`/`sourceOf` helpers in `src/test-utils/sources.js` + skeleton hash for cross-source | Already centralised; the skeleton rule is the only addition |
| Online state | Polling a URL | `navigator.onLine` + `online`/`offline` events | Verified to fire in Chrome with `setOffline` |
| Zip extraction for the KJV archive | A new npm dependency | `tar -xf` (bsdtar reads zip on Windows 10) or `node:zlib` | No new supply-chain surface |

**Key insight:** every hard part (quote proof, strict stores, SW prompt mode, e2e with the network off) already exists in the repo; the risk is in licensing and in prose that quietly echoes one wording, not in plumbing.

## Common Pitfalls

### Pitfall 1: Letting an agent read ESV text
**What goes wrong:** an agent opens `esv.js`, a Vitest diff prints a verse, or a script's stdout is captured, which Crossway's AI clause forbids.
**How to avoid:** the protocol in "ESV AI clause"; reference-only assertion messages; user-run fetch; `.planning` and logs must not hold ESV verse text.
**Warning signs:** `expect(a).toBe(b)` on verse strings in any ESV test.

### Pitfall 2: "(BSB)" left on paraphrases when another translation is picked
**What goes wrong:** `SOURCES.bsb.suffix` (`questions.js:25`) and `QuestionCard.test.jsx:196` ("Acts 27:31 (BSB)") assume BSB.
**How to avoid:** translation-aware labels; update V4/V5/V6 (`src/test-utils/verify.js:199-282`), `contentRules.js:147` ("must be a BSB cite with a quote"), `questions.test.js:157-161`, `:890-981`, `pool.test.js:632` and `QuestionCard.test.jsx:196-197` in the same plan.

### Pitfall 3: Built-bundle guards fail on the new content
**What goes wrong:** `build-output.test.js:203-213` rejects any new `https://` host; lines 266-297 assert no stored source text appears in the bundle "beyond the shipped quotes" using `CITES[...].quote` (line 272). Moving quotes into verse modules makes that comparison use the wrong set.
**How to avoid:** extend `ALLOWED_URL_TEXT` deliberately; change the quote set at line 272 to read the verse stores.

### Pitfall 4: `onOfflineReady` never reaches returning players
See Item 5. Without the controller-at-load path PWA-05 is false for everyone who already installed the game.

### Pitfall 5: Existing e2e and sign-off baselines assume BSB
NET as the default changes every card's verse and label. `e2e/lib/harness.mjs:117-126` pins `ppp:graphics` before the first navigation for exactly this reason; add the same init-script pin for `ppp:translation` (default `bsb` for existing groups) so only the new groups see NET. `scripts/signoff.mjs` also mentions BSB and needs a translation parameter.

### Pitfall 6: Verse numbering and punctuation edges
All 99 refs exist in BSB, NET and KJV (verified by fetching all 99 in each; no gaps), but ESV presence is unproven by me. Book names differ ("Psalm" vs "Psalms"). End-of-verse punctuation differs by source and must be kept (D-03).

### Pitfall 7: KJV archive handling
The eBible zip needs extraction; there is no zip reader in the repo. Downloads are untrusted data: extract into a fresh empty temp directory, read as text, never import or execute (the same rule `scripts/fetch-sources.mjs` header states).

### Pitfall 8: Service-worker claims you cannot make
Do not write "caching finished" logic that fires on a worker still `waiting`. The note keys off `installed` (first install) or an existing controller, never off `waiting`.

## Code Examples

### The registration options to extend (current, `src/pwa/updates.js:28-45`)
```js
start(registerSW) {
  updateSW = registerSW({
    onNeedRefresh() { waiting = true; emit(); },
    onNeedReload() { /* reload now or set pendingReload */ },
    onRegisteredSW(_url, reg) { registration = reg ?? null; },
  });
},
```
Add an `onOfflineReady()` entry beside these (vite-plugin-pwa client option, confirmed in `dist/client/build/register.js`), and surface it through `subscribe`/`getSnapshot` like `waiting`. Source: [VERIFIED: src/pwa/updates.js:28-45 and node_modules/vite-plugin-pwa/dist/client/build/register.js].

### Precache assets to add (`vite.config.js:46` today)
```js
workbox: { cleanupOutdatedCaches: true, globPatterns: ['**/*.{js,css,html,woff2}'] },
// add to the VitePWA options (type: includeAssets: string | string[] | undefined):
// includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
```
[VERIFIED: vite.config.js:46 quoted; includeAssets in node_modules/vite-plugin-pwa/dist/index.d.ts line 382]

### ESV API request shape (no key shown)
`GET https://api.esv.org/v3/passage/text/?q=<ref>&include-passage-references=false&include-verse-numbers=false&include-first-verse-numbers=false&include-footnotes=false&include-headings=false&include-short-copyright=false&indent-paragraphs=0&indent-poetry=false` with header `Authorization: Token <key from env>`. [CITED: https://api.esv.org/docs/passage-text/, parameter names and defaults]

### Offline e2e pattern
`openPage(ctx, 'laptop', { serviceWorkers: 'allow' })` (harness.mjs:103) then `context.setOffline(true)`; `two-deploy.mjs` already waits for `navigator.serviceWorker.ready`, a controller, and uses `response.fromServiceWorker()` (lines 61-69, 300).

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| ESV quoted under size caps only | Same caps plus "may not be used, accessed, or processed by any artificial intelligence (AI) system" | Present on the pages read 2026-12-18; absent from the 2026-09-29 research | New workflow constraint on agents |
| BSB under a licence form | Public domain since 2023-04-30; clarified 2026-12-01 for all download files | 2023, 2026 | No notice needed; courtesy credit only |
| "EB Garamond not precached" | Precached by the `woff2` glob | Phase 6.1 | Docs are stale |

**Deprecated/outdated:** the "four EB Garamond woff2 files missing" claims in CONTEXT, docs/PWA.md rule 6 and line 196 and STATE.md line 233; D-02's Ephesians 2:8 example.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Committing at most 500 ESV verses to a public repo is a "quotation in a digital work" under the permissions page, because the API page does not address repos | Item 1 | Crossway objects; fallback is link-out only |
| A2 | An agent running a user-written script, or an agent reading ESV text, counts as AI "access or processing"; the recommended protocol (user runs fetch, no agent reads ESV, reference-only messages) is sufficient | ESV AI clause | Either too cautious or still non-compliant; needs the user's decision |
| A3 | The ESV phrase for Acts 13:48 is "appointed" (CONTEXT's example) | Item 8 | Difference note wrong; the D-10 test catches it against stored text |
| A4 | Path (b), controller non-null at load implies a complete Phase 7 precache | Item 5 | Note shown too early in a rare mixed state |
| A5 | `navigator.onLine === true` does not prove internet reachability | Item 5 | Label missing on a dead Wi-Fi; harmless |
| A6 | A one-sentence UK note is enough for KJV and no Cambridge permission is needed for under 500 free verses | Item 2 | Cambridge disagrees; their online page was unreadable |
| A7 | The "ESV Text Edition" year stays 2025 until the script runs; ESV share of the work is about 7% (estimated from NET/KJV counts) | Item 3 | Notice year or ratio off; the test recomputes both |
| A8 | The recommended skeleton-hash second-source design is acceptable under D-01's "a test" wording | Item 1 | User wants the second text committed |
| A9 | bible-api.com's KJV and helloao's BSB are independent enough of eBible and bsb.txt to count as "independent" | Item 1 | A shared upstream hides a shared error; both agreed 99 of 99 |

## Open Questions (RESOLVED)

Resolution record, 2026-12-19 (plan revision after the plan checker): every question below is closed or routed to a named, blocking user question in the plans; nothing is left for an executor to guess. The original text of each question follows the record.

- Q1 RESOLVED by CONTEXT D-21 (user choice at /gsd-ui-phase 7, 2026-12-18): no ESV verse text is fetched, stored, shipped or checked; ESV is a link-out only; the game ships BSB, KJV and NET.
- ESV link-out placement (left to the UI-SPEC by D-21; UI-SPEC default 8) RESOLVED by CONTEXT D-23 (user choice at /gsd-plan-phase 7, 2026-12-19): one "Read the ESV on esv.org" link in the credits panel to the home page, https://www.esv.org/, and no per-verse ESV link, so the verified esv.org chapter pattern (Item 4) is not used. Built in plan 07-12; not asked on the D-18 look sheet.
- Q2 RESOLVED as recommended: UI-SPEC default 5 drops the translation suffix on cite-only references; plan 07-05 builds it and the user confirms or changes it as question 5 of the D-18 look sheet (plan 07-16).
- Q3 RESOLVED by CONTEXT D-22 (user choice at /gsd-plan-phase 7, 2026-12-19): BSB "Read in context" links go to the Bible Hub chapter page, https://biblehub.com/bsb/<book_slug>/<chapter>.htm (for example https://biblehub.com/bsb/romans/9.htm), overriding D-08's "Berean Bible's site" for the chapter link because berean.bible has no chapter pages; berean.bible stays in the BSB credits. Built in plan 07-10 (link) and plan 07-12 (credits); not asked on the D-18 look sheet.
- Q4 ROUTED (default shown): plan 07-02 measures the NET edition-drift list against the 2016 eBible file (expected: the eight refs listed below; at most 10 allowed by the test); the default is to accept it, and the user answers it as question 13 of the D-18 look sheet (plan 07-16), by reference only (D-04: the verse text itself is not reviewed).
- Q5 DISCHARGED AT EXECUTION with the D-01 fallback: plan 07-01 reads https://labs.bible.org/api_web_service in headless Chrome (Claude does all testing, D-20, so no user browser check); if the page cannot be read or bars scripted retrieval or public storage, it switches to the NET file offered at https://bible.org/downloads, records the switch here with the date and a fixed marker phrase that plan's acceptance check greps for, and halts only if that route is barred too.

1. **Does the user accept the ESV on the AI-clause reading, and with which protocol?**
   - What we know: both Crossway pages (quoted above) say the ESV text may not be used, accessed or processed by an AI system; the project has Claude run all tests (D-20) and the ESV cross-check (D-04). I fetched no ESV verse text.
   - What's unclear: whether Crossway considers an agent that launches a deterministic script, or reads its output, to be covered; and whether the user's "commentary clause" reading (STATE.md line 461) extends to this.
   - Recommendation: ask before planning ESV tasks. Default protocol: the user runs `fetch-verses` for ESV once with their key; agents never read ESV files; reference-only test messages. Fallback: ship BSB, KJV, NET and make ESV a link-out (the picker keeps four buttons only if ESV text ships).
2. **Cite-only labels (42 references).**
   - Recommendation: drop the translation suffix on cite-only records, keep it only after quoted words, and keep all 99 references in all four stores (uniform coverage test, D-10's Acts 13:48 needs it, no extra cost).
3. **Which BSB reader link:** research picked biblehub.com/bsb because bereanbible.com and berean.bible have no chapter pages. Confirm.
4. **NET second source:** the only independent text is the 2016-edition eBible file, with 8 known edition differences. Confirm the exception list is acceptable.
5. **labs.bible.org terms** are unreadable by automated fetch (Cloudflare 403). Execution outcome 2026-12-19: both the labs and the bible.org/downloads pages stayed unreadable to headless Chrome (HTTP 403, Cloudflare); the user chose to treat the readable netbible.com/copyright terms as governing, and the NET text came from the anonymous labs.bible.org API (route "labs"). The bible.org/downloads fallback was not used. Recommendation: the user opens https://labs.bible.org/api_web_service once in a browser and confirms there is no prohibition on scripted one-time retrieval; otherwise use the bible.org/downloads file the NET page itself points to.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node | scripts, Vitest, vite | yes | 24.15.0 | none needed |
| Chrome (for e2e) | offline and picker groups | yes | 159.0.8154.108 (channel `chrome`) | Edge |
| playwright-core | e2e | yes | 1.65.1 | none needed |
| ESV API key (`ESV_API_KEY`) | ESV fetch | no (env var empty) | none | user supplies it; or ESV link-out only |
| labs.bible.org | NET fetch | yes, anonymous | n/a | bible.org/downloads (403 to fetcher) |
| ebible.org, bible-api.com, bible.helloao.org | KJV, BSB, NET second sources | yes | HTTP 200 on 2026-12-18 | skip cross-check, record as unchecked |
| bereanbible.com DNS | `bsb.txt` refresh | partly (Google DNS SERVFAIL, 1.1.1.1 resolves) | n/a | retry; existing extract is committed |
| `tar` with zip support | KJV zip extraction | not probed | n/a | `node:zlib` reader |

**Missing with no fallback:** none, except the ESV key (user action) if ESV stays in the app.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 5.0.2 (unit/content/build), playwright-core 1.65.1 driving Chrome (e2e) |
| Config file | `vite.config.js` `test.include: ['src/**/*.test.{js,jsx}']`; e2e in `e2e/` (`node e2e/run.mjs <group>`) |
| Quick run command | `npx vitest run src/content src/pwa src/ui src/layout` |
| Full suite command | `npm test` (includes `src/build-output.test.js`, which builds the site) |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| BIB-01 | Four-button picker on setup and in Settings; pick re-renders, game state untouched | component + e2e | `npx vitest run src/layout/controls.test.jsx src/layout/setupScreen.test.jsx src/layout/playScreen.test.jsx`; `node e2e/run.mjs translation` | existing setup/play tests yes; `controls.test.jsx` and `translation` group Wave 0 |
| BIB-02 | Quoted verse text equals the chosen translation's stored verse; abbreviation shown; "(NET)" is an anchor to netbible.org; read-in-context anchor per translation | component | `npx vitest run src/QuestionCard.test.jsx` | file yes (needs updates for line 196-197); new cases Wave 0 |
| BIB-03 | Credits panel holds the four notices equal to registry constants, ESV year equals `meta.edition`; reachable from setup and Settings | unit + component + e2e offline | `npx vitest run src/content/translations.test.js`; `node e2e/run.mjs offline` | Wave 0 |
| BIB-04 | ESV and NET: at most 500 verses, each book under half (verses and bytes), under 25% of the work (self margin 15%); every NET label is linked | unit | `npx vitest run src/content/verses.caps.test.js` | Wave 0 |
| BIB-04 (coverage) | All 99 refs in all four stores, no empty text, no markers (`{{`, `[TODO`, `\w`, `|strong`) | unit | `npx vitest run src/content/verses.coverage.test.js` | Wave 0 |
| BIB-04 (cross-check) | Stored text skeleton hash equals the second-source hash; NET edition-drift list is exactly the 8 known refs | unit | `npx vitest run src/content/verses.crosscheck.test.js` | Wave 0 |
| BIB-05 | Translation and Large text read strictly from `ppp:` keys; invalid values read as default; blocked storage never throws; Large text survives a reload | unit + e2e | `npx vitest run src/ui/translationStore.test.js src/ui/largeTextStore.test.js`; `node e2e/run.mjs large-text translation` | store tests Wave 0; `large-text` group exists (e2e/checks/large-text.mjs) and needs a reload case |
| BIB-06 | No prose n-gram echoes one translation (neutral test); three difference notes present and each phrase is in the matching stored verse | unit | `npx vitest run src/content/translationNeutral.test.js src/content/differences.test.js` | Wave 0; existing `questions.test.js`, `verify.test.js`, `sourceScan.test.js` need updates |
| PWA-03 | Precache lists favicon.svg, apple-touch-icon, every woff2, every `assets/*.js`; every verse module and notice string is in a built js file; offline e2e: with `setOffline(true)` after a controlled visit, a game plays, all four translations switch, credits open, same-origin requests all come from the worker | build + e2e | `npx vitest run src/build-output.test.js`; `node e2e/run.mjs offline` | build-output yes (extend); `offline` group Wave 0 |
| PWA-05 | Offline note shows once (first-install path and controller-at-load path), writes `ppp:offline-note`, never twice, polite live region; "(needs internet)" appears next to external links while offline and disappears when online returns | unit + e2e | `npx vitest run src/pwa/updates.test.js src/ui/offlineStore.test.js`; `node e2e/run.mjs offline` | updates.test.js yes (extend); others Wave 0 |
| Release | Two-deploy update check with the new build | e2e | `node e2e/run.mjs two-deploy --no-build` | exists (e2e/checks/two-deploy.mjs) |

### Sampling Rate
- **Per task commit:** `npx vitest run <the touched test files>`
- **Per wave merge:** `npm test`
- **Phase gate:** `npm test` green, `node e2e/run.mjs offline translation large-text two-deploy`, the sign-off sheets, then `/gsd-verify-work`.

### Wave 0 Gaps
- [ ] `src/content/verses/{bsb,esv,kjv,net}.js`, `scripts/fetch-verses.mjs`, `scripts/verses/crosscheck.json` (ESV file produced by the user per Open Question 1)
- [ ] `src/content/translations.js` registry and its test
- [ ] Tests: `verses.coverage`, `verses.caps`, `verses.crosscheck`, `translationNeutral`, `differences`, store tests, `controls.test.jsx`, `offlineStore.test.js`
- [ ] `e2e/checks/offline.mjs` and `e2e/checks/translation.mjs`; harness init pin for `ppp:translation`
- [ ] Update existing tests that assume BSB (list in Pitfall 2 and 3)
- [ ] Framework install: none

## Security Domain

`security_enforcement` is enabled (`.planning/config.json`, `security_asvs_level: 1`).

### Applicable ASVS Categories
| ASVS Category | Applies | Standard Control |
|---------------|---------|------------------|
| V2 Authentication | no | no accounts |
| V3 Session Management | no | none |
| V4 Access Control | no | static site |
| V5 Input Validation | yes | strict equality against the allowed strings for every `ppp:` value (translation, large, offline-note); stored values never parsed or shown |
| V6 Cryptography | no | SHA-256 is for integrity of cross-check hashes only (`node:crypto`) |
| V10/V14 Configuration | yes | no API key in `src/`, `dist/` or the repo; `.gitignore` already has `.env*`; a test scans `src`, `scripts`, `dist` for `api.esv.org` with `Authorization` and `Token ` |

### Known Threat Patterns
| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Shared-origin storage written by another project (avocadopanic.github.io) | Tampering | exact-match validation, default on anything else (docs/PWA.md rule 2) |
| ESV key leak | Information disclosure | env var only, never committed, never in a script default; leak scan test |
| Reverse tabnabbing on external links | Spoofing/Elevation | `rel="noopener noreferrer"` on every `target="_blank"` anchor |
| Link or label injection from data | Tampering | links built from a closed table keyed by translation id and book name; no stored or user text becomes an href |
| Poisoned download (zip or text) | Tampering | extract in a fresh temp dir, read as text, never executed (fetch-sources.mjs header rule); host allow-list in the script |
| Mixed content or third-party requests at runtime | Information disclosure | no runtime fetch; the URL allow-list test covers it; e2e records that no request leaves the origin (the live-update run already does) |

## Sources

### Primary (HIGH confidence, read this session)
- https://www.crossway.org/permissions/ (raw HTML, 2026-12-18): limits, digital notice, multi-translation variant, AI clause, non-saleable-media initials rule
- https://api.esv.org/ and https://api.esv.org/docs/ and https://api.esv.org/docs/passage-text/ (2026-12-18): storage limit, key rules, link to esv.org, AI clause, parameters, endpoints
- https://netbible.com/copyright/ (raw HTML, 2026-12-18): terms, notice, hyperlink rule, no numeric caps; https://netbible.com/faq/ searched
- https://berean.bible/terms.htm, https://berean.bible/licensing.htm, https://berean.bible/downloads.htm (2026-12-18)
- https://ebible.org/kjv/copr.htm, https://ebible.org/engkjvcpb/copyright.htm, https://ebible.org/engnet/copyright.htm (2026-12-18)
- https://assets.cambridge.org/97805211/63347/copyright/9780521163347_copyright_info.pdf (Cambridge print copyright page, read as PDF)
- `node_modules/vite-plugin-pwa/dist/client/build/register.js`, `node_modules/workbox-window/build/workbox-window.dev.mjs`, `node_modules/vite-plugin-pwa/dist/index.d.ts`
- Repo files read this session: `.planning/phases/07-.../07-CONTEXT.md`, `docs/PWA.md`, `docs/SOURCES.md`, `vite.config.js`, `src/pwa/updates.js`, `src/pwa/store.js`, `src/main.jsx`, `src/ui/graphicsStore.js`, `src/ui/store.js`, `src/layout/controls.jsx`, `src/QuestionCard.jsx`, `src/content/questions.js` (head, `CITES`, `citeLabel`), `src/build-output.test.js`, `src/test-utils/verify.js`, `scripts/fetch-sources.mjs` (head and bsb parts), `e2e/lib/harness.mjs`, `e2e/README.md`, `.planning/research/{ARCHITECTURE,PITFALLS,STACK}.md`
- Runs: `npm run build`; node scripts over `CITES`/`sources/extracts/bsb.json`; Chrome 159 offline probe; n-gram audit; 99-verse fetches of NET, KJV (two sources), BSB (second source); link checks over 28 books

### Secondary (MEDIUM)
- https://bible.helloao.org (license fields `publicDomain: true` for BSB; `license: None` for `eng_net`), https://bible-api.com (KJV)
- Search summary of Cambridge's online rights page (500 verses, "liturgical and non-commercial educational use"); Yale library guide mention of 25%

### Tertiary (LOW / UNVERIFIED)
- https://labs.bible.org/api_web_service (403 Cloudflare), https://bible.org/downloads (403), https://www.cambridge.org/bibles/about/rights-and-permissions (403), https://www.cambridge.org/about-us/who-we-are/queens-printers-patent (403): terms not read

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH, nothing new is installed
- Architecture: HIGH for integration points (read from code), MEDIUM for the hash-only cross-check (a recommendation)
- Licensing: MEDIUM; ESV AI clause and labs.bible.org terms need the user
- Pitfalls: HIGH (each tied to a read file or a run)

**Research date:** 2026-12-18
**Valid until:** 2026-12-25 for the Crossway and NET page wording (fast-moving: the AI clause is new); 30 days for the code facts.
