# sources: the texts every quotation is checked against

This folder holds the evidence behind the quotations and citations on the question cards. A quotation can ship only if its words appear, after the folding rule described in `docs/SOURCES.md`, in the section of the named edition that is stored here. `npm test` checks that on every run, and a failing test stops the deploy.

## What is in here

| Path | What it holds |
|------|---------------|
| `registry.json` | One entry per source id: the work, the edition, the translator, the year, the rights, the https address it was fetched from, the date it was retrieved, the SHA-256 and size of the raw download, the extractor that read it, and the label and suffix shown on a card |
| `extracts/<id>.json` | Only the sections that a card cites: the section text, the date it was last checked (`checkedOn`) and any flags |

The app never imports this folder and the build never ships it. It sits outside `src/` and `public/`, so Vite does not bundle it and the service worker does not precache it. Tests read it with `node:fs`.

Do not edit these files by hand. They are produced by `npm run sources:refresh`, and a hand edit would make the evidence say what we wish it said. How to refresh and check them is in `docs/SOURCES.md`.

## The sources and the rights each one carries

| Id | Work and edition | Rights line |
|----|------------------|-------------|
| `wcf` | The Westminster Confession of Faith, the English text of the 1647 edition, as printed in Philip Schaff, *The Creeds of Christendom*, vol. III (1877), from the Christian Classics Ethereal Library (CCEL) | Rights: Public Domain |
| `hc` | The Heidelberg Catechism (1563), the English column of the parallel German and English text in Philip Schaff, *The Creeds of Christendom*, vol. III (1877), from CCEL | Rights: Public Domain |
| `dort` | The Canons of the Synod of Dort (1618-19), the English text of the Reformed (Dutch) Church in America as appended by Philip Schaff in *The Creeds of Christendom*, vol. III (1877), from CCEL | Rights: Public Domain |
| `fc` | The Epitome of the Formula of Concord (1576), Article XI on election, in the new English translation Philip Schaff made for *The Creeds of Christendom*, vol. III (1877), from CCEL | Rights: Public Domain |
| `sc` | Luther's Small Catechism (1529), the English column of the parallel German and English text in Philip Schaff, *The Creeds of Christendom*, vol. III (1877), from CCEL. Cited by reference only: no card quotes it | Rights: Public Domain |
| `inst` | John Calvin, *Institutes of the Christian Religion*, translated by Henry Beveridge (Calvin Translation Society, Edinburgh, 1845), Book III, from CCEL | Rights: Public Domain |
| `aug-pred` | Augustine, *A Treatise on the Predestination of the Saints* (428 or 429), first book, chapters 1 to 43, in *Nicene and Post-Nicene Fathers*, series 1, vol. 5, *St. Augustin: Anti-Pelagian Writings* (Philip Schaff, ed.; the translation is by Robert Ernest Wallis, revised by Benjamin B. Warfield), from CCEL plain text. Never the New Advent copy, which is edited | Rights: Public Domain |
| `bsb` | The Berean Standard Bible, from bereanbible.com | This text of God's Word has been dedicated to the public domain. |

The registry records the same rights as `public-domain`, and the build refuses a quotation from any source whose rights are not `public-domain`.

## The project license does not cover the excerpts

This repository is public and the project's own code and text are under the MIT license (see `LICENSE`). That license covers what this project wrote. It does not cover the excerpts stored here. The excerpts are works in the public domain, and they stay in the public domain whatever license the repository carries. If you reuse this repository, reuse the excerpts on the terms of their own rights lines above, not on the terms of the MIT license.

## Copyrighted works are recorded by reference only

Some works we want to describe fairly are still under copyright, for example the Catechism of the Catholic Church. For a work like that:

- the registry entry says `rights: "copyrighted"` and is marked as a manual record;
- no text of the work is cached in `extracts/`;
- no card may carry a `quote` from it, and the build fails if one does;
- a card may paraphrase it and point to the section, and a person checks the paraphrase against the printed work at sign-off.

## Editions and a known gap

- Westminster is cited from the 1647 text. Schaff marks American changes as italic, but the CCEL file has no italic English section text; the American differences appear only in footnotes that begin "Am. ed.". The extractor flags such a section `americanVariantNoted` for the reviewer, and it would refuse italic section text outright.
- The Heidelberg Catechism is quoted from the English column of Schaff's parallel text. Schaff does not name its translator, and the scan has a few misprints (for example "thon" for "thou" in Q26), so a quotation must avoid them. The standalone CCEL Heidelberg page names no translator and reads differently; it is not used.
- The Canons of Dort are quoted from the English that Schaff appends "from the Constitution of the Reformed (formerly Reformed Dutch) Church in America". Schaff says it holds only the positive articles of the five heads (I has 18, II has 9, III/IV has 17, V has 15), in the abridged form that church uses. The scan prints "Aet. XII." for "Art. XII." in the first head and leaves a stray apostrophe after "willing" in III/IV.3; the extractor reads the first and a quotation must end before the second.
- The Formula of Concord is quoted from the Epitome only, in Schaff's new English translation (Schaff omits the Solid Declaration). Only Article XI, Affirmative, sections I to XIV, is extracted, as locators XI.1 to XI.14. The Epitome's XI.6 and XI.12 contain the words "book of life", which the retired-phrase guard bans, so a quotation must avoid those runs.
- Luther's Small Catechism is cited from Schaff's English column (Schaff names no translator). Parts I and II are extracted, with locators such as "Creed, Third Article". The research note on Luther in Cole's translation for ACC-03 is unresolved (no clean public-domain text exists), so no card quotes Luther anywhere; the Small Catechism is a reference only.
- Augustine is quoted from the CCEL plain text of NPNF series 1 vol. 5 only, and the New Advent text is never used. The locator is the chapter number printed in the treatise (the known answer is in chapter 19); the extractor reads chapters 1 to 43 of the first book, requires them to run in order, and cuts off each chapter's footnote definitions and footnote markers like [3484]. The second book (On the Gift of Perseverance) restarts its chapter numbers and is not read.
- Institutes Book III chapter 22 has damaged section numbering in the CCEL text and cannot be split into sections, so no section of that chapter can be cited until the extractor learns to read it.
