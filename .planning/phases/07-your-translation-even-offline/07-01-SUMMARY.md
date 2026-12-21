---
phase: 07-your-translation-even-offline
plan: 01
subsystem: content
tags: [bible, verses, bsb, kjv, net, fetch-script, vitest, coverage]
requires:
  - phase: 04
    provides: sources/registry.json BSB pin and sources/extracts/bsb.json verified extract
provides:
  - scripts/fetch-verses.mjs, the dev-time verse fetcher (host allow-list, in-memory zip reader, USFM parser)
  - src/content/verses/{bsb,kjv,net}.js, 99 whole verses each with provenance meta
  - src/content/verses/books.js, book codes, verse counts and BSB and KJV byte totals
  - verses.coverage.test.js, the coverage gates standing in for a human review of the text
  - sourceScan skip for src/content/verses/
affects: [07-02 cross-check and caps, 07-05 verse blocks, 07-10 reader links, 07-12 credits, 07-15 precache]
actuals:
  tokens: 20700
  tasks: 2
  commits: 2
plan_head_before: bbfa3443ba2d5e8ff194fe2d50c3c4774d19f258
plan_head_after: 006885d39c3ebc08a0d4ab10d84a0a41a989ecc1
tech-stack:
  added: []
  patterns:
    - "Dev-time script writes data-only ES modules through JSON.stringify; the app and tests never fetch"
    - "Defect checks return '<id> <loc>' strings only, so a failing run prints no scripture"
key-files:
  created:
    - scripts/fetch-verses.mjs
    - src/content/verses/bsb.js
    - src/content/verses/kjv.js
    - src/content/verses/net.js
    - src/content/verses/books.js
    - src/content/verses.coverage.test.js
  modified:
    - src/content/sourceScan.test.js
    - .planning/phases/07-your-translation-even-offline/07-RESEARCH.md
key-decisions:
  - "NET terms: the readable netbible.com/copyright terms govern; the labs.bible.org and bible.org pages could not be read by automation (user choice A, 2026-12-19)"
  - "NET route is labs (anonymous labs.bible.org API); the bible.org/downloads fallback was not used"
requirements-completed: []
coverage:
  - id: D1
    description: "Three committed verse stores hold all 99 card references as whole published verses, with provenance meta"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/content/verses.coverage.test.js#holds exactly the card references, no more and no fewer"
        status: pass
    human_judgment: false
  - id: D2
    description: "Empty, padded and marker-laden verses are caught and reported by translation and reference only"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/content/verses.coverage.test.js#the defect checks catch a doctored store"
        status: pass
    human_judgment: false
  - id: D3
    description: "BSB store equals the verified extract for 99 refs and the card quote for 57 refs"
    verification:
      - kind: unit
        ref: "src/content/verses.coverage.test.js#BSB store is tied to the verified extract"
        status: pass
    human_judgment: false
  - id: D4
    description: "No copy scan reads the verse modules; no fourth (ESV) store exists"
    verification:
      - kind: unit
        ref: "src/content/sourceScan.test.js#skips exactly the verse stores folder; verses.coverage.test.js#there is no fourth verse store"
        status: pass
    human_judgment: false
duration: 35min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 01: Verse Stores for BSB, KJV and NET Summary

Three committed verse stores (BSB, KJV, NET; 99 whole-verse references each) built by a dev-time fetch script from the publishers' own files, with a hermetic coverage test that ties the BSB store to the verified Phase 4 extract and rejects empty, padded or marker-laden text.

## Performance

- 2 task commits, 8 files, 3 stores of 99 verses each.
- `npx vitest run src/content/verses.coverage.test.js src/content/sourceScan.test.js src/content/verify.test.js`: 122 passed.

## Accomplishments

- scripts/fetch-verses.mjs (node built-ins only): `ALLOWED_HOSTS` (bereanbible.com, labs.bible.org, ebible.org, bible.helloao.org, bible-api.com), a `USER_AGENT`, no key and no Authorization header, a zip reader over the central directory (stored and deflate, refuses over 30 MB inflated and zip64, reads only `.usfm` entries, nothing written to disk), a USFM parser, and a DNS retry through 1.1.1.1 for bereanbible.com. The ref list is the sorted distinct `loc` of CITES records with src 'bsb' and the script asserts 99.
- BSB: the downloaded bsb.txt SHA-256 matched sources/registry.json (`2ac3af1de52d...`), then the 99 verses were parsed with the published curly marks kept.
- KJV: eBible `eng-kjv_usfm.zip` parsed in memory (Strong's markup, `\add`, `\nd`, footnotes, cross references, headings and pilcrows removed, spaces after closing markers kept). Spot checks: John 3:16 and Matthew 7:21 carry no leading pilcrow; Romans 9:22 reads "fitted to destruction".
- NET: the anonymous labs.bible.org API, one request per reference about 1 second apart, `formatting=plain`, trimmed only; "Psalms" mapped back to "Psalm"; end-of-verse em dashes kept (Ephesians 1:5 ends with one).
- books.js: 28 books, USFM codes, whole-book verse counts from the KJV (Romans 433, Psalm 2461, John 879) and BSB and KJV byte totals.
- Tests: key set, non-empty text and meta per store; doctored-store cases for each defect; BSB tied to the extract (99 refs) and to the card quote (57 quoted records); no retired phrase in any verse; the verse folder skipped by the copy scan with a non-vacuous check.

### Terms read, with dates

- 2026-12-19, headless Chrome (executor run 1): https://labs.bible.org/api_web_service and https://bible.org/downloads each returned HTTP 403 with a Cloudflare "Performing security verification" page. No terms text was readable on either. A headed-browser retry was blocked by the session's safety check as an attempt to get past a bot check; it was not repeated in any form.
- 2026-12-18 (research Item 1, raw HTML): https://netbible.com/copyright/ : "The NET Bible Scripture text (without the NET Bible notes) may be quoted in any form (written, visual, electronic, projection, or audio without written permission. This permission is contingent upon the quoted text being followed by the designation (NET) and an appropriate copyright acknowledgment". Also: "In this case, free means free. It cannot be bundled with anything sold, used as a gift to solicit donations, nor can you charge for shipping, handling, or anything."
- BSB: https://berean.bible/terms.htm : "All uses are freely permitted." (research Item 1). KJV: https://ebible.org/kjv/copr.htm : "You may copy the King James Version of the Holy Bible freely." (research Item 1).
- NET route: "labs". Why: the user chose option A (netbible.com terms govern), and the labs API answered anonymously with verse JSON on every call. The bible.org/downloads fallback was not used, so the "D-01 fallback taken" line was not added to 07-RESEARCH.md. Plan 07-02 copies this record into the README.

## Deviations from Plan

### Amended precondition (user decision, not an auto-fix)

**Task 1 precondition.** The plan required reading the labs.bible.org terms page, or the bible.org/downloads page, in headless Chrome. Both pages are behind a Cloudflare bot check and returned HTTP 403, and both-routes-unreadable would have halted the plan. The user chose option A on 2026-12-19: the readable netbible.com/copyright terms govern the NET text, so the precondition is amended to "the netbible.com terms govern; the labs and bible.org terms pages could not be read by automation (Cloudflare 403)". Conditions the user set and the run kept: one fetch of the 99 NET verses from the labs.bible.org API, anonymous, no key, about 1 second apart, ordinary node fetch, and an immediate stop on any Cloudflare challenge, 403 or non-verse answer (the script throws `NET_API_BLOCKED` and does not retry). No browser, changed headers, proxy or cookie was used. The amendment and date are recorded in 07-RESEARCH.md (a paragraph after the Item 1 "Terms per source" table and a line under Open Question 5).

### Auto-fixed Issues

None. The plan's verify commands passed on the first run of each task.

### Notes

- NET `meta.edition` ("copyright 1996, 2019 Biblical Studies Press, L.L.C.") comes from the netbible.com acknowledgment text, because the API response carries no edition field.
- `requirements-completed` is left empty on purpose. BIB-04 (REQUIREMENTS.md line 78) is about the ESV/NET caps, the "(NET)" link and their automated tests, which are plan 07-02 and later. This plan delivers only its "empty" edge. The orchestrator can mark BIB-04 once those plans land.
- The scratchpad run log of the NET fetch showed no warning and no retry.

## Decisions Made

- NET text rests on the netbible.com terms (user choice A, 2026-12-19); the labs and bible.org terms pages stay unread.
- D-02 widening was a no-op: all 57 quoted records were already whole verses (Ephesians 2:8 ends with the BSB's own comma). The test now holds this for good.
- The Phase 5 "stray closing quote" item closes: the stored BSB text for Luke 22:22, Matthew 22:14 and 2 Samuel 12:23 equals the source (D-03), and the tie to the extract proves it.

## Known Stubs

None.

## Threat Flags

None. The script is dev-time only, uses the host allow-list, reads downloads in memory and writes only JSON.stringify output (T-07-01 to T-07-04 mitigated as planned; no package installed, T-07-SC).

## Next Phase Readiness

Plan 07-02 can import the zip reader and USFM parser from scripts/fetch-verses.mjs by extending the same file (the script exports nothing and runs `main` at load, per the plan's interface), add the NET byte totals to books.js and the second-source hashes.

## Self-Check: PASSED

- FOUND: scripts/fetch-verses.mjs, src/content/verses/{bsb,kjv,net,books}.js, src/content/verses.coverage.test.js
- FOUND commits: efee215, 006885d
