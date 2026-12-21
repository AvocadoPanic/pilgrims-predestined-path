# verses: the Bible text behind the cards

This folder holds the whole text of the 99 Bible verses the question cards cite, in three translations, so the game can show the verse in the player's chosen translation with no network. `bsb.js`, `kjv.js` and `net.js` each export `meta` (source, url, retrievedAt, method, edition) and `verses` (keyed by the card's own reference, such as "Romans 9:22"). `books.js` holds book codes, whole-book verse counts and whole-book byte totals for the caps tests.

Do not edit these files by hand. They are written by `scripts/fetch-verses.mjs`, and a hand edit would make the evidence say what we wish it said.

## The terms of each translation, as read

| Translation | Edition | Terms as read | Where |
|-------------|---------|---------------|-------|
| BSB | Berean Standard Bible | Public domain. "The Berean Bible and Majority Bible texts are officially dedicated to the public domain as of April 30, 2023. All uses are freely permitted." The page adds, as a "Clarification 12-1-26", that all files offered for download via BereanBible.com, OpenBible.com and the other Berean sites are dedicated to the public domain. | https://berean.bible/terms.htm (read 2026-12-18) |
| KJV | King James Version, 1769 text, from eBible.org | Public domain outside the United Kingdom. eBible: "You may copy the King James Version of the Holy Bible freely." In the UK the Crown letters patent apply: "Letters patent issued by King James with no expiration date means that to print this translation in the United Kingdom or import printed copies into the UK, you need permission." and "This royal decree has no effect outside of the UK, where this work is firmly in the Public Domain." The patent governs printing and importing in the UK; this game quotes 99 verses, well under 500, and is free. | https://ebible.org/kjv/copr.htm (read 2026-12-18) |
| NET | NET Bible, copyright 1996, 2019 Biblical Studies Press, L.L.C. | Quotation permission: "The NET Bible Scripture text (without the NET Bible notes) may be quoted in any form (written, visual, electronic, projection, or audio without written permission. This permission is contingent upon the quoted text being followed by the designation (NET) and an appropriate copyright acknowledgment". Free use only: "In this case, free means free. It cannot be bundled with anything sold, used as a gift to solicit donations, nor can you charge for shipping, handling, or anything." So the game stays free, unsold and donation-free. | https://netbible.com/copyright/ (read 2026-12-18) |

### How the NET text was obtained, and the terms page that could not be read

The NET route is "labs": the 99 verses were fetched once, on 2026-12-19, from the anonymous labs.bible.org API (one request per reference about a second apart, no key, ordinary requests, Scripture text without the notes). The terms pages that would normally govern that API and the bible.org download, https://labs.bible.org/api_web_service and https://bible.org/downloads, each answered HTTP 403 behind a Cloudflare security check on 2026-12-19, so no terms text on either could be read by automation, and nothing was done to get past the check. The project owner decided the same day that the readable netbible.com copyright terms quoted above govern the NET text. The download fallback on bible.org was not used. The stored text carries no notes, and wherever the app shows it, it must carry "(NET)" and the acknowledgment the terms require.

### What is not here

No ESV text, host, store or key exists anywhere in this project. Crossway's permissions page bars AI processing of the ESV text, and the checks on these files are run by an AI, so the ESV is a link-out only and is never stored.

## The project license does not cover the verse files

This repository is public and the project's own code and text are under the MIT license (see `LICENSE`). That license covers what this project wrote. It does not cover the verse text in this folder. Each translation stays on its own terms, listed above, whatever license the repository carries: the BSB and the KJV (outside the UK) are public domain, and the NET is quoted under its own permission, which depends on the "(NET)" designation, the acknowledgment and the free-use rule. If you reuse this repository, reuse the verse files on those terms, not on the terms of the MIT license.

## How the text is checked

- `src/content/verses.coverage.test.js`: the three stores hold exactly the 99 card references as whole verses, with no empty, padded or marker-laden text, and the BSB store equals the verified Phase 4 extract.
- `src/content/verses.crosscheck.test.js`: every stored verse is compared with an independent second source. The second-source record, `scripts/verses/crosscheck.json`, holds only SHA-256 hashes of the lowercase letters-and-digits skeleton of each second-source verse, the source and url, and the date checked. No second copy of any verse text is committed. BSB is checked against the Free Use Bible API (bible.helloao.org) and KJV against bible-api.com. NET is checked against the eBible 2016 file, an older edition from the same publisher, so a short named list of references differs by edition; the test requires that list to match the measured mismatches exactly.
- `src/content/verses.caps.test.js`: NET and KJV are held to policy caps: at most 500 distinct verses, each book under half of its verses and under half of its bytes, and verse words under 25 percent of the work with a self-imposed 15 percent margin.

## Regenerating

```
node scripts/fetch-verses.mjs              # the three stores, then the cross-check
node scripts/fetch-verses.mjs --crosscheck # only the cross-check, the stores are not touched
```

This is a dev-time script. CI never runs it, and `npm test` reads only the committed files. A run that fetches the NET text goes back to the labs.bible.org API, so run it only when the stores need to change.
