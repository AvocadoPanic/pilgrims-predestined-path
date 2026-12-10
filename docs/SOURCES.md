# Sources: how quotations are checked and how to refresh the evidence

This file is the standing guide for the pinned source texts under `sources/`. Read it before adding a quotation or citation to a question card, or before running a refresh.

## Add a quotation or a citation

1. Add a record to `CITES` in `src/content/questions.js`. A record names a source (`src`), a locator (`loc`) and, for a quotation, the exact words (`quote`). A citation with no `quote` is a reference that supports a paraphrase.
2. Use the record from a card: `{ quote: id }` shows the quoted words in straight quotation marks with the citation after them, and `{ cite: id }` shows only the citation. Quotation marks and citation text reach a card through these two forms only. Never type a quotation mark or a citation into a plain string.
3. Run `npm run sources:refresh`. It downloads the pinned sources, finds every section the records name, and stores them under `sources/`. It needs the network, and it stops with a message if a named section does not exist upstream.
4. Run `npm test`. The checks listed below read what the refresh stored.
5. Commit the card change together with the changed files under `sources/`.

## What fold-v1 does

Both sides of a comparison, the quotation and the stored section, are folded the same way before they are compared. The folding changes typography only:

- text is normalized to Unicode NFC;
- curly single and double quotation marks become straight ones;
- en dashes, em dashes and the minus sign become a hyphen, and the ellipsis character becomes three dots;
- soft hyphens, zero-width spaces and byte order marks are removed, and no-break spaces become ordinary spaces;
- runs of whitespace, including line breaks, become one space.

Words and capital letters stay exact. A quotation may join several verbatim pieces with " ... ", and each piece must appear in order inside the one cited section. A quotation with no words in it, or only ellipses, never counts as verified.

## What each check means

The checks live in `src/test-utils/verify.js` and run from `src/content/verify.test.js`. Each one lists every offender by name, and none passes by checking nothing.

| Check | In one line |
|-------|-------------|
| V1 | Every source a card uses has a complete registry entry: edition, rights, https address, retrieval date, SHA-256 and the label shown on the card |
| V2 | Every cited section exists in the stored extracts, has text and has a `checkedOn` date that is not in the future |
| V3 | Every quotation is found word for word in its cited section after folding |
| V4 | No quotation comes from a source whose rights are not public domain |
| V5 | Westminster comes from the 1647 text, Calvin from Beveridge and Scripture from the BSB; WCF 25.6 and italic sections are refused |
| V6 | The verse block on a card is the whole verse, and it is from the BSB |
| V7 | Every segment is a string, `{ cite }` or `{ quote }`, every id resolves, no plain text holds a quotation mark or a typed citation, and no cite is unused |
| V8 | A quotation stays short (a full verse block is exempt) |
| V9 | No saying that is often credited to a real person without a source appears on a card |
| V10 | The setup-screen epigraph matches the Institutes III.24.5 record in `CITES` and its attribution names the source |
| V11 | Every doctrinal anchor in the setup and reveal copy names a section that is stored under `sources/extracts` |
| V12 | A Named heresy cites a council or synod record; a Named error cites a quote that uses the name it shows; every tag has a name and a quote-backed cite; tags never sit on a tradition or right option |

The shape of each card record (its layers, sentence counts and line lengths) is checked separately by `src/content/questions.test.js`.

## Answer tags

After a pick, each wrong quiz option shows one of four tags (Phase 6.1, D-15 and D-16). The tag is data on the option in `src/content/questions.js`, and `tagOf` in `src/content/tags.js` reads it.

- **Named heresy:** only where a church council or synod condemned the view. The cite must point to a quote from a record of that council or synod, and the source must carry `assembly: 'council'` or `assembly: 'synod'` in `SOURCES` (Dort, Trent and Carthage do).
- **Named error:** a well-known name for the error that no council condemned. The cite must point to a quote from a reputable public-domain reference that uses the name, and the name (or `nameIn`, the word the source uses) must appear in that quote.
- **Common error:** every other wrong option. This is the default and needs no source.
- **Another tradition:** every option with `kind: 'tradition'`. These are never called heresies or errors and never carry the tag fields.

To add a tag:

1. Find the quoted words in a pinned public-domain source. If the source is new, add it as described above (a `SOURCES` entry, a `SOURCE_SPECS` entry and an extractor in `scripts/fetch-sources.mjs`, a `KNOWN` run, and its rights line in `sources/README.md`).
2. Add a `CITES` record with the exact `quote`, kept under 40 words.
3. On the option, set `tag` (`'heresy'` or `'error'`), `name` (the name shown), `nameIn` (only when the source spells the name differently) and `cite` (the `CITES` id).
4. Run `npm run sources:refresh`, then `npm test`. V3 proves the quote and V12 proves the tag.

A wrong option with no checkable source stays Common error. Do not weaken a name to make it fit: if the quote does not state or name the view, leave the option untagged. A label shows no date, canon number or council name unless the pinned text prints it, and where editions disagree (for example the date of the Synod of Carthage, or the numbering of its canons) the label leaves the date out.

## Refreshing

- `npm run sources:refresh` downloads each pinned source into a temporary folder, extracts the cited sections, checks the section counts, and writes `sources/registry.json` and `sources/extracts/*.json`.
- A refresh rewrites a file only when its content changes. A section keeps its `checkedOn` date while its text is unchanged, and a registry entry keeps its `retrievedOn` date while the SHA-256 of the raw download is unchanged. So running it twice in a row changes nothing, and `git status` stays clean.
- `npm run sources:check` does the same download and compares with what is committed, but writes nothing. It exits with an error if a section differs or is missing.
- CI never fetches. `npm test` reads only the files committed under `sources/`, so a deploy never depends on a third-party website being up.

## Reading the output of sources:check

Each line starts with one word.

| Line | Meaning | What to do |
|------|---------|------------|
| `OK <id> <loc>` | The stored section is the same as upstream | Nothing |
| `DIFF <id> <loc>` | The section upstream differs from the stored one | Read both. If upstream fixed a typo, run `npm run sources:refresh` and run `npm test`; any quotation that no longer matches now fails and must be corrected. If the stored copy was wrong, the refresh fixes it. Never edit the stored text by hand |
| `MISSING <id> <loc>` | The section is not stored, or upstream no longer has it | If the locator is a typo in `CITES`, correct it. If upstream changed its numbering, the extractor needs work before that section can be cited |
| `HASH CHANGED <id>` | The raw download no longer has the SHA-256 on record | This alone is information, because a site can change a footer or a header. If every section is `OK`, run `npm run sources:refresh` to record the new hash. If any section shows `DIFF`, treat that first |
| `NOTE <id> chapter <n> ...` | The extractor cannot split that chapter into sections | No section of that chapter can be cited. Choose another section or extend the extractor |

## When a quotation does not match

If V3 reports that words are not in the cited section, do not loosen the check and do not adjust the stored text. Decide in this order:

1. Compare with the stored section text. If the card has a typing slip, correct the card.
2. If the card has the words right but the section number wrong, correct the locator.
3. If the words are a paraphrase, remove the quotation marks by changing the `{ quote }` segment to plain text with a `{ cite }` reference after it.
4. If the words cannot be found in a public-domain edition at all, cut the quotation. Do not ship a quotation that cannot be checked (Phase 4 decision D-07).

## Sign-off sheets

Funny and correct is a human judgment, so every batch of cards is reviewed by the user on a sheet before it is signed off. `scripts/signoff.mjs` prints the sheet from the modules the app ships, so what the user approves is what ships.

```
node scripts/signoff.mjs <batch>            # create the sheet, or refresh its generated part
node scripts/signoff.mjs <batch> --check    # exit 1 with "out of date" when the committed sheet differs from the data
```

- The batches are defined in `BATCHES` at the top of the script. `tracer` is the Sea of Providence card; the trap, character and place batches are added by the plans that write those cards.
- A sheet is saved in the phase folder, for example `.planning/phases/04-hard-questions-on-the-special-spaces/04-SIGNOFF-1-tracer.md`. For every card it prints each layer as players see it, the reading-level score of the quip and the plain answer beside the limit of 8.0 and any recorded exception, every quotation next to the whole section it comes from with the matched words in bold, every paraphrase paragraph next to the whole text of each section it cites, the Bible verse, the discussion prompt, the automatic checks, the questions for the user, and a link to a seeded game that reaches the first card of the batch in the fewest draws.
- The generated part sits between `<!-- signoff:generated:start -->` and `<!-- signoff:generated:end -->`. The title above, and the "Your reply" heading and `Status:` line below, are written once and never rewritten, so the user's reply and approval stay put when the sheet is refreshed.
- The user's reply is pasted under "Your reply" at sign-off. An approved reading-level exception or tone allowance is then written onto the card in `src/content/questions.js` with the reason and the date of approval, and the `Status:` line changes from `awaiting sign-off` to `approved`.
- Run `node scripts/signoff.mjs <batch> --check` before a sign-off is offered, and again after any edit to the card, the copy module or `sources/`. If it says "out of date", run the command without `--check` and read the changed sheet.
