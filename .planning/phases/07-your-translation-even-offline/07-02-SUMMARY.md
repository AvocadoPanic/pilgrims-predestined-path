---
phase: 07-your-translation-even-offline
plan: 02
subsystem: content
tags: [bible, verses, cross-check, caps, vitest, licence, net, kjv, bsb]
requires:
  - phase: 07-01
    provides: the three verse stores, scripts/fetch-verses.mjs, books.js with BSB and KJV byte totals
provides:
  - scripts/fetch-verses.mjs cross-check stage (--crosscheck) and NET book byte totals
  - scripts/verses/crosscheck.json, second-source skeleton hashes per translation with the measured NET edition-drift list
  - src/content/verses.crosscheck.test.js, the hermetic second-source check
  - src/test-utils/verseCaps.js (capOffenders, measureCaps, wordsIn, CAPS) and src/content/verses.caps.test.js
  - BOOK_BYTES.net in src/content/verses/books.js
  - src/content/verses/README.md, the terms of each translation, the MIT exclusion and the regeneration command
affects: [07-05 verse blocks, 07-10 reader links, 07-12 credits, 07-16 look sheet question 13]
actuals:
  tokens: 15700
  tasks: 2
  commits: 3
plan_head_before: 6efcb3ff1432e47e5a48f64c8dc0ac722f7e7b9a
plan_head_after: 2d191dbcfbcf187c4cbecbd8425a5d48f0abe62c
tech-stack:
  added: []
  patterns:
    - "Second-source record holds SHA-256 hashes of a letters-and-digits skeleton only, so no second copy of any verse text is committed"
    - "Drift list is measured, never hand-edited, and the test fails on both a new mismatch and a stale entry"
    - "Cap checker is pure and returns reference-only strings, so a failing run prints no scripture"
key-files:
  created:
    - scripts/verses/crosscheck.json
    - src/content/verses.crosscheck.test.js
    - src/content/verses.caps.test.js
    - src/test-utils/verseCaps.js
    - src/content/verses/README.md
  modified:
    - scripts/fetch-verses.mjs
    - src/content/verses/books.js
key-decisions:
  - "NET second source is the eBible 2016 zip; both NET files come from Biblical Studies Press (a shared upstream, research A9), so the check proves the parse and the edition drift, not a second publisher"
  - "The work-share rule reports the 25 percent cap when it trips and otherwise the self-imposed 15 percent margin, so one doctored store gives one offender"
  - "A default run of the script (all three stores) ends with the cross-check; a run naming one or two translations skips it; --crosscheck alone never touches the stores and so never re-fetches the NET text"
requirements-completed: [BIB-04]
coverage:
  - id: D1
    description: "Every stored verse in BSB, KJV and NET is proved against an independent second source by skeleton hash, with only the eight named NET edition differences"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/content/verses.crosscheck.test.js#every stored verse matches the second source, apart from the named drift list"
        status: pass
    human_judgment: false
  - id: D2
    description: "The cross-check can fail: a new mismatch and a stale drift entry are each reported by translation and reference only"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/content/verses.crosscheck.test.js#the cross-check can fail (doctored cases)"
        status: pass
    human_judgment: false
  - id: D3
    description: "NET and KJV are within the policy caps (500 verses, half of a book by verses and by bytes, 25 percent of the work with a 15 percent margin), and each rule can trip"
    requirement: BIB-04
    verification:
      - kind: unit
        ref: "src/content/verses.caps.test.js#verse caps on the committed NET and KJV stores; verse caps: each rule can fail"
        status: pass
    human_judgment: false
  - id: D4
    description: "The terms README states each translation's terms as read, the NET route and the Cloudflare-blocked pages, the MIT exclusion and the regeneration command"
    requirement: BIB-04
    verification:
      - kind: other
        ref: "grep of src/content/verses/README.md for the MIT exclusion, the NET acknowledgment rule and the route name (acceptance criteria)"
        status: pass
    human_judgment: true
    rationale: "Whether the quoted terms are a fair reading is a licence judgment no test asserts; the wording is copied from the pages as read"
duration: 25min
completed: 2026-12-19
status: complete
---

# Phase 7 Plan 02: Second-Source Cross-Check and Policy Caps Summary

Every one of the 99 stored verses in BSB, KJV and NET is now compared with an independent second source through a committed hash file (no second copy of any text), and NET and KJV are held under the 500-verse, half-a-book and 25 percent policy caps by tests that were shown to fail first.

## Performance

- 3 commits, 7 files, plus this SUMMARY.
- `npm test`: 73 files, 2510 passed, 1 skipped.
- The cross-check stage made about 99 requests to bible-api.com (2.2 s apart), 28 to bible.helloao.org (one per distinct chapter, 0.3 s apart) and one download of the eBible NET zip. The NET labs API was not called again.

## Accomplishments

### Cross-check (Task 1, tracer)

- `scripts/fetch-verses.mjs --crosscheck`: BSB from `https://bible.helloao.org/api/BSB/<code>/<chapter>.json`, KJV from `https://bible-api.com/<ref>?translation=kjv`, NET from `https://ebible.org/Scriptures/engnet_usfm.zip` through the 07-01 in-memory zip reader and USFM parser. For each reference it stores the SHA-256 of the lowercase letters-and-digits skeleton of the second source, never the text. `editionDrift` is measured against the stored primary.
- Measured result: BSB 99 of 99 match, KJV 99 of 99 match, NET 91 of 99 match. The two fixes the script needed on the way: bible-api.com names the book "Psalms" (mapped back to "Psalm", as the NET fetch already did).
- `src/content/verses.crosscheck.test.js` (hermetic, node:crypto): recomputes each stored skeleton and compares. BSB and KJV allow no exception; for NET the mismatching set must equal `editionDrift` exactly (a stale entry fails as well as a new mismatch), at most 10 refs. Doctored cases prove a new mismatch, a stale entry and the one-in-one-out case, with messages naming translation and reference only.

**Measured NET editionDrift (8 refs, equal to research's eight, no difference):** 2 Samuel 12:23, Deuteronomy 29:29, Ephesians 1:4, Ephesians 1:5, Ephesians 1:7, Ephesians 2:10, Matthew 7:14, Romans 11:33. This list goes to the user as question 13 on the D-18 look sheet (plan 07-16; research Open Question 4), by reference only. NET route was "labs", so the expected-eight comparison applies; the shared-upstream note (research A9) is recorded in the key decisions and in the README.

### Caps (Task 2, TDD)

- `src/test-utils/verseCaps.js`: pure `capOffenders({ store, books, verses, bytes, authoredWords })`, plus `measureCaps`, `wordsIn` and `CAPS`. Book shares are measured by verse count and by UTF-8 bytes (`Buffer.byteLength`); the work share by whitespace-separated words. Authored words are every string reachable from QUESTIONS, POOL and the non-function copy.js exports (29,626 words), plus non-scripture CITES quotes; all 99 verses count, so the share is an upper bound.
- Measured maxima, NET: 99 distinct verses; largest book share 5.8 percent by verses (Romans), 7.0 percent by bytes (Titus); 2,410 verse words of 32,036, a 7.5 percent share of the work. KJV: 99 distinct; 5.8 percent (Romans) and 7.0 percent (Titus); 2,393 words, 7.5 percent. All under 50, 50 and 25 percent, and under the 15 percent margin.
- `BOOK_BYTES.net` added to `src/content/verses/books.js` by the same script run (eBible 2016 archive, so a byte total is of that edition; the cap is a policy margin and the largest share is about 7 percent against 50).
- `src/content/verses/README.md`: terms as read for BSB, KJV and NET with dates and the NET acknowledgment rule, the NET route "labs" and the two Cloudflare-blocked terms pages, the MIT exclusion (wording pattern from sources/README.md), that the second-source file holds hashes only, that no ESV text exists (D-21), and the regeneration commands.

## TDD Gate Compliance

- RED (c5f2f8e): ten cases failed on their own assertions against a stub that returns empty results (authored words 0, no offender for 501 refs, half of Titus, byte share, tiny authored count, margin, unknown book, CAPS equal to the plan's numbers, distinct count 0). A first attempt without exports failed at load (`wordsIn is not a function`), which is not RED; the stub was widened until the failures were assertions. Semantic assessment: the target tests ran and failed for the planned reason. The `gsd_run check tdd-red-evidence` classifier was not run, because the plan is `type: execute` with one `tdd="true"` task, not a `type: tdd` plan.
- GREEN (2d191db): the 12 cap tests pass.
- No REFACTOR commit.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] bible-api.com names the Psalms book "Psalms"**
- **Found during:** Task 1, first live run (stopped at Psalm 110:3 with "asked for Psalm 110:3, got Psalms 110:3")
- **Issue:** the book-name check in the KJV second-source fetch compared against the card name "Psalm".
- **Fix:** map "Psalms" to "Psalm" before the check, as the NET fetch already does.
- **Files modified:** scripts/fetch-verses.mjs
- **Commit:** 7643303

### Plan wording interpreted

- Task 2 step 2 says to re-run the script for `BOOK_BYTES.net`. The `--crosscheck` run in Task 1 already produced it (it reads the NET zip and rewrites books.js with the existing BSB and KJV tables read back), so `books.js` was committed with Task 2 and no second run was needed. The NET labs API and the stores were not re-fetched, per the phase decision.
- The TDD cycle used two commits (a failing-test commit, then the implementation) instead of the plan's single message `test(07-02): NET and KJV policy caps; verse terms README`; the final one is `feat(07-02): NET and KJV policy caps; verse terms README`.
- The commit trailer names Claude Sonnet 5.5 (the model that ran this plan, as given in the harness attribution reminder) rather than the Opus 5.5 line in the brief.

**Total deviations:** 1 auto-fixed (1 bug), 3 interpretations. **Impact:** none on scope or results.

## Decisions Made

- The measured NET drift list equals research's eight; it is kept as measured, not edited.
- `capOffenders` takes the translation id as `store` and the store's verses as `verses`, `books` as BOOK_VERSES and `bytes` as `BOOK_BYTES[id]`, which is the reading of the plan's contract that uses all five argument names.

## Known Stubs

None.

## Threat Flags

None. The cross-check stage reuses the 07-01 host allow-list and in-memory zip reader (T-07-31); only hashes are written; the README records terms, the MIT exclusion and the hashes-only record (T-07-32). No package installed (T-07-SC).

## Next Phase Readiness

The verse stores are now proved and capped. Plan 07-16's look sheet needs the eight NET drift refs above for question 13. The credits and verse-block plans can rely on `BOOK_BYTES`, `capOffenders` and the README terms text.

## Self-Check: PASSED

- FOUND: scripts/fetch-verses.mjs, scripts/verses/crosscheck.json, src/content/verses.crosscheck.test.js, src/content/verses.caps.test.js, src/test-utils/verseCaps.js, src/content/verses/README.md, src/content/verses/books.js
- FOUND commits: 7643303, c5f2f8e, 2d191db
- `node -e` acceptance check prints `bsb,kjv,net 0 0`; BOOK_BYTES keys print `bsb,kjv,net`; `npx vitest run` of the three verse tests and `npm test` both pass.
