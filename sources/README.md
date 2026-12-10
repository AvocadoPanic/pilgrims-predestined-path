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
| `aug-conf` | Augustine, *The Confessions* (about 400), books I to XIII, in *Nicene and Post-Nicene Fathers*, series 1, vol. 1, *The Confessions and Letters of St. Augustin* (Philip Schaff, ed.; translated by J. G. Pilkington), from CCEL plain text. Never the New Advent copy, which is edited | Rights: Public Domain |
| `remon` | The Five Arminian Articles, the Remonstrance of 1610, in the English translation Philip Schaff made for *The Creeds of Christendom*, vol. III (1877), from CCEL; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion) | Rights: Public Domain |
| `trent` | The Council of Trent, Sixth Session (the Decree on Justification, chapters I to XVI, and its canons I to XXXIII), in J. Waterworth's translation, *The Canons and Decrees of the Sacred and Oecumenical Council of Trent* (London: Dolman, 1848), pp. 30-53, as scanned by Hanover College students for the Hanover Historical Texts Project | Rights: Public Domain |
| `ccc` | The *Catechism of the Catholic Church*, English text on vatican.va, paragraph 1037 only. Cited by reference only: no card quotes it and no text of it is stored | Rights: Copyrighted, Copyright (c) Libreria Editrice Vaticana. Reference only |
| `carthage` | The Code of Canons of the African Church, the Pelagian canons headed "Synod against the heresy of Pelagius and Celestius" (Canons CIX to CXVI), in *Nicene and Post-Nicene Fathers*, series 2, vol. 14, *The Seven Ecumenical Councils* (Philip Schaff and Henry Wace, eds.; translated and annotated by Henry R. Percival), from CCEL plain text | Rights: Public Domain |
| `sh-encyc` | *The New Schaff-Herzog Encyclopedia of Religious Knowledge*, vol. I (New York and London: Funk and Wagnalls, 1908), the article "Antinomianism and Antinomian Controversies", Part I, sections 1 to 7 (signed A. H. Newman), from CCEL plain text of the 1951 Baker Book House reprint | Rights: Public Domain (as the CCEL page states; the work was first published in 1908) |
| `bsb` | The Berean Standard Bible, from bereanbible.com | This text of God's Word has been dedicated to the public domain. |

The registry records `public-domain` for every source above except `ccc`, which it records as `copyrighted`. The build refuses a quotation from any source whose rights are not `public-domain`.

## The project license does not cover the excerpts

This repository is public and the project's own code and text are under the MIT license (see `LICENSE`). That license covers what this project wrote. It does not cover the excerpts stored here. The excerpts are works in the public domain, and they stay in the public domain whatever license the repository carries. If you reuse this repository, reuse the excerpts on the terms of their own rights lines above, not on the terms of the MIT license.

## Copyrighted works are recorded by reference only

Some works we want to describe fairly are still under copyright, for example the Catechism of the Catholic Church. For a work like that:

- the registry entry says `rights: "copyrighted"`;
- the fetch script downloads the page only to confirm that the cited paragraph is on it, and records the page's SHA-256 and size; it reads no wording out of the page;
- the `extracts/` record for the paragraph is `{ referenceOnly: true, url, note, checkedOn }` and holds no text, and the build fails if a copyrighted source stores any text, or if a public-domain source holds a reference-only record;
- no card may carry a `quote` from it, and the build fails if one does;
- a card may paraphrase it and point to the paragraph, and a person checks the paraphrase against the printed work at sign-off.

## Editions and a known gap

- Westminster is cited from the 1647 text. Schaff marks American changes as italic, but the CCEL file has no italic English section text; the American differences appear only in footnotes that begin "Am. ed.". The extractor flags such a section `americanVariantNoted` for the reviewer, and it would refuse italic section text outright.
- The Heidelberg Catechism is quoted from the English column of Schaff's parallel text. Schaff does not name its translator, and the scan has a few misprints (for example "thon" for "thou" in Q26), so a quotation must avoid them. The standalone CCEL Heidelberg page names no translator and reads differently; it is not used.
- The Canons of Dort are quoted from the English that Schaff appends "from the Constitution of the Reformed (formerly Reformed Dutch) Church in America". Schaff says it holds only the positive articles of the five heads (I has 18, II has 9, III/IV has 17, V has 15), in the abridged form that church uses. The scan prints "Aet. XII." for "Art. XII." in the first head and leaves a stray apostrophe after "willing" in III/IV.3; the extractor reads the first and a quotation must end before the second.
- The Formula of Concord is quoted from the Epitome only, in Schaff's new English translation (Schaff omits the Solid Declaration). Only Article XI, Affirmative, sections I to XIV, is extracted, as locators XI.1 to XI.14. The Epitome's XI.6 and XI.12 contain the words "book of life", which the retired-phrase guard bans, so a quotation must avoid those runs.
- Luther's Small Catechism is cited from Schaff's English column (Schaff names no translator). Parts I and II are extracted, with locators such as "Creed, Third Article". The research note on Luther in Cole's translation for ACC-03 is unresolved (no clean public-domain text exists), so no card quotes Luther anywhere; the Small Catechism is a reference only.
- Augustine is quoted from the CCEL plain text of NPNF series 1 vol. 5 only, and the New Advent text is never used. The locator is the chapter number printed in the treatise (the known answer is in chapter 19); the extractor reads chapters 1 to 43 of the first book, requires them to run in order, and cuts off each chapter's footnote definitions and footnote markers like [3484]. The second book (On the Gift of Perseverance) restarts its chapter numbers and is not read.
- The Confessions are quoted from the CCEL plain text of NPNF series 1 vol. 1 only (Pilkington's translation), and the New Advent text is never used: it reads "Give what You command, and command what You will", an edited wording, while the NPNF text reads "Give what Thou commandest, and command what Thou wilt.". The locator is the book and chapter as the NPNF text numbers them (Book X chapter XXIX is "X.29", the known answer). The extractor reads the thirteen books between the title "The Confessions of St. Augustin" and the title "Letters of St. Augustin", requires the books to run I to XIII and the chapters to run in order within each book, pins the chapter count of each book (NPNF has 18 in book I and 32 in book XII, fewer than some other editions), and cuts off each chapter's footnote definitions and footnote markers like [877]. One chapter heading is printed with a space ("Chapter I .--" in book XII), which the extractor allows.
- The Remonstrance is quoted from Schaff's English only. In the CCEL file the Dutch, the Latin and the English run in three columns, and the extractor reads the third. Locators are "Art. I" to "Art. V". The row of dashes after Article V ends the articles, so the Remonstrants' closing remark is not read as part of Article V.
- The Council of Trent is quoted from the Hanover College scan of Waterworth's 1848 translation, one file (`ct06.html`) for the whole Sixth Session, so there is one id. The scan names the translator and the edition and keeps Waterworth's page numbers in brackets; the extractor drops those markers and joins a word cut by a page break. Locators read "Session VI, ch. XII" and "Session VI, canon XVII". The scan has a few typographical slips (for example "lf" for "If" in canon XXIII), so a quotation must avoid them. Waterworth's text is used because it is the public-domain English of the Council; the Hanover page is a student scan, not a critical edition.
- The Synod of Carthage is cited from Percival's English in NPNF series 2 vol. 14, from the Code of Canons of the African Church. Only the eight Pelagian canons are read (Canon CIX to Canon CXVI, the locators "Canon CIX" and so on), and only the canon itself: Percival's ancient epitome, notes and footnotes are cut off. Percival prints the synod as 418 in some places and the Code as 419 in others, and gives each canon a Latin, a Greek and a synod-local number, so a card label shows the Roman number of the Code and no date. The canon text can back a Named heresy because the source is marked a synod; it is an English translation by an editor, not the Latin acts.
- The New Schaff-Herzog Encyclopedia is used only as a reference that uses the name of an error. It is not a church record and can back a Named error, never a Named heresy. Only Part I of one article is read (sections 1 to 7 of "Antinomianism in General", locators "Antinomianism I.1" to "Antinomianism I.7"); cross-reference link numbers such as [402] are removed. The CCEL print basis is a 1951 reprint of the 1908 edition. CCEL's other volumes of this encyclopedia are page images only for several volumes (III, IV, X, XI, XII), so nothing from them can be pinned.
- The Council of Trent source is also marked a council, because canon I of the Sixth Session (justification by one's own works without grace) backs a Named heresy.
- The vatican.va page for the Catechism returns different bytes from one fetch to the next, so `sources:check` prints `HASH CHANGED ccc` on most runs. Nothing is stored from that page, so it is information only; the refresh records the latest hash.
- The Catechism of the Catholic Church is cited from the English text on vatican.va, paragraph 1037 only (the section "IV. Hell"). The page names no edition year, so the registry year is that of the Catechism's promulgation; the user may correct the edition at sign-off.
- Institutes Book III chapter 22 has damaged section numbering in the CCEL text and cannot be split into sections, so no section of that chapter can be cited until the extractor learns to read it.
