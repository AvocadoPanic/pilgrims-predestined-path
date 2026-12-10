#!/usr/bin/env node
// Manual, networked refresh and check of the pinned public-domain sources (Phase 4, ACC-01 to ACC-03).
//
//   npm run sources:refresh   download, extract and write sources/registry.json and sources/extracts/*.json
//   npm run sources:check     download, extract and compare with what is committed; writes nothing
//
// CI never runs this. npm test reads only the committed files under sources/. Downloads are untrusted
// data: they go only into a fresh temp directory, are read as text and are never evaluated or imported.
// Writes are idempotent: a file is rewritten only when its content changes, a section keeps its checkedOn
// date while its text is unchanged, and a registry entry keeps its retrievedOn date while its raw
// SHA-256 is unchanged.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fold, FOLD_NAME, parseAnchor } from '../src/test-utils/sources.js';

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const SOURCES_DIR = path.join(ROOT, 'sources');
const ALLOWED_HOSTS = new Set(['www.ccel.org', 'bereanbible.com', 'history.hanover.edu', 'www.vatican.va']);
// The Catechism of the Catholic Church is copyrighted (Libreria Editrice Vaticana). The page is downloaded only to
// confirm that paragraph 1037 is on it; no word of the Catechism is stored, quoted or printed by this script.
const CCC_URL = 'https://www.vatican.va/content/catechism/en/part_one/section_two/chapter_three/article_12/iv_hell.html';
const USER_AGENT = 'pilgrims-predestined-path source checker (github.com/avocadopanic/pilgrims-predestined-path)';

// Schaff says American alterations are "marked by italics" and minor ones "indicated in footnotes". In the CCEL
// ThML no English section text is italic (only chapter titles are), and the footnotes read "[Am. ed. ...]".
// The printed English is the 1647 text everywhere. Italic section text is still refused (americanAlteration),
// and a section with an "Am. ed." footnote is flagged americanVariantNoted so a reviewer can see where the
// American edition reads differently. The second flag is information; the build does not refuse it.
const FLAG_AMERICAN = 'americanAlteration';
const FLAG_VARIANT = 'americanVariantNoted';

// The fixed table of pinned sources. label and suffix come from SOURCES in questions.js (see main), so the
// words on a card and the registry cannot drift apart.
export const SOURCE_SPECS = {
  wcf: {
    url: 'https://www.ccel.org/ccel/s/schaff/creeds3.xml',
    extractor: 'wcf-thml-v1',
    work: 'The Westminster Confession of Faith',
    edition:
      'English text of the 1647 second edition ("The Humble Advice of the Assembly of Divines", Edinburgh, Evan Tyler, 1647), spelling and punctuation modernized, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL',
    translator: 'None (original English); text edited by Philip Schaff',
    year: 1647,
    rights: 'public-domain',
    notes:
      'ThML div3 iv.xvii.ii of creeds3.xml. English cells only; proof texts, footnotes and footnote marks dropped. The printed English is the 1647 text. Schaff says American changes are italic, but no English section text is italic in this export: the footnotes that read "Am. ed. ..." show where the American edition differs, and those sections are flagged americanVariantNoted. Italic section text would be flagged americanAlteration and refused.',
  },
  hc: {
    url: 'https://www.ccel.org/ccel/s/schaff/creeds3.xml',
    extractor: 'hc-thml-v1',
    work: 'The Heidelberg Catechism',
    edition:
      'German text of 1563 with the parallel English text, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; English column only',
    translator: 'Not named by Schaff for the English column; text edited by Philip Schaff',
    year: 1563,
    rights: 'public-domain',
    notes:
      'ThML div2 iv.vi of creeds3.xml (the same file as wcf and dort). Two-cell rows: German first, English second; only the English cell is read. A section is "Question: ... Answer: ..." for one numbered question, Q1 to Q129. Notes, footnote marks, the part headings and the row of dashes between parts are dropped. The CCEL scan has a few typographical errors (for example "thon" for "thou" in Q26); a quotation must avoid them. The standalone CCEL Heidelberg page names no translator, reads differently and is not used.',
  },
  dort: {
    url: 'https://www.ccel.org/ccel/s/schaff/creeds3.xml',
    extractor: 'dort-thml-v1',
    work: 'The Canons of the Synod of Dort',
    edition:
      'English text of 1618-19 as held by the Reformed (Dutch) Church in America, appended by Philip Schaff to the Latin text in The Creeds of Christendom, vol. III (1877), CCEL; the positive articles only, in the abridged form that church uses',
    translator: 'Not named by Schaff; the English of the Reformed (Dutch) Church in America',
    year: 1619,
    rights: 'public-domain',
    notes:
      'ThML div2 iv.xvi of creeds3.xml, from "FIRST HEAD OF DOCTRINE." to the end. Locators read Head.Article: I.12, II.8, III/IV.3, V.9. Schaff says this English contains only the positive articles on the five points and omits the preface, conclusion, rejected errors and the sentence against the Remonstrants. Bracketed words are in the printed text. A stray apostrophe follows "willing" in III/IV.3 and a quotation must end before it. Footnotes and footnote marks dropped.',
  },
  fc: {
    url: 'https://www.ccel.org/ccel/s/schaff/creeds3.xml',
    extractor: 'fc-thml-v1',
    work: 'The Formula of Concord, Epitome',
    edition:
      'The Epitome of the Formula of Concord (1576, authorized Latin text 1584), in the new English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL; the Solid Declaration is not in this edition',
    translator: 'Philip Schaff ("a new English translation made for this work from the German and Latin compared")',
    year: 1576,
    rights: 'public-domain',
    notes:
      'ThML div2 iii.iv of creeds3.xml (the same file as wcf, hc and dort). Rows hold a Latin cell then an English cell; only the English cell is read. Only Article XI, "Of the Eternal Predestination and Election of God", Affirmative part, sections I to XIV, is extracted. Locators read XI.n, for example XI.4. The Negative part, the other articles and the Latin are not read. Footnotes and footnote marks dropped.',
  },
  sc: {
    url: 'https://www.ccel.org/ccel/s/schaff/creeds3.xml',
    extractor: 'sc-thml-v1',
    work: "Luther's Small Catechism",
    edition: "Luther's Small Catechism (1529), German text of the 1531 edition with Schaff's parallel English, in Philip Schaff, The Creeds of Christendom, vol. III (1877), CCEL; English column only",
    translator: 'Not named by Schaff for the English column; text edited by Philip Schaff',
    year: 1529,
    rights: 'public-domain',
    notes:
      'ThML div2 iii.iii of creeds3.xml (the same file as wcf, hc and dort). Rows hold a German cell then an English cell; only the English cell is read. Only Part I (the ten commandments with their explanations) and Part II (the three articles of the Creed with their explanations) are extracted. Locators read "First Commandment" to "Tenth Commandment" and "Creed, First Article" to "Creed, Third Article". Schaff prints "can not" as two words. Reference only on the cards: the Luther card cites this edition and quotes nothing from it.',
  },
  inst: {
    url: 'https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt',
    extractor: 'inst-txt-v1',
    work: 'Institutes of the Christian Religion',
    edition: 'Calvin Translation Society edition (Edinburgh, 1845), CCEL plain text',
    translator: 'Henry Beveridge',
    year: 1845,
    rights: 'public-domain',
    notes:
      'Book III only, from the "BOOK THIRD." heading to the "BOOK FOURTH." heading. Footnote markers such as [463] removed. Locators read Book.chapter.section, for example III.24.5.',
  },
  'aug-pred': {
    url: 'https://www.ccel.org/ccel/schaff/npnf105/cache/npnf105.txt',
    extractor: 'aug-pred-txt-v1',
    work: 'A Treatise on the Predestination of the Saints (Augustine)',
    edition:
      'Nicene and Post-Nicene Fathers, series 1, vol. 5, St. Augustin: Anti-Pelagian Writings (Philip Schaff, ed.; New York: Christian Literature Publishing Co., 1886 print basis), CCEL plain text; the first book of the treatise, chapters 1 to 43',
    translator: 'Robert Ernest Wallis (who translated this treatise), the translation revised by Benjamin B. Warfield, in the NPNF edition',
    year: 428,
    rights: 'public-domain',
    notes:
      'CCEL plain text of NPNF series 1 vol. 5, from the "a treatise on the predestination of the saints." heading to the "a treatise on the gift of perseverance." heading. Locators are the chapter numbers printed in that text (Chapter 19 is cited as "19"); the bracketed Roman numerals after a chapter number are not used. Footnote markers such as [3484] are removed and footnote definitions are cut off. Never the New Advent text, which is edited.',
  },
  'aug-conf': {
    url: 'https://www.ccel.org/ccel/schaff/npnf101/cache/npnf101.txt',
    extractor: 'aug-conf-txt-v1',
    work: 'The Confessions of St. Augustin (Augustine)',
    edition:
      'Nicene and Post-Nicene Fathers, series 1, vol. 1, The Confessions and Letters of St. Augustin (Philip Schaff, ed.; New York: Christian Literature Publishing Co., 1886 print basis), CCEL plain text; the Confessions, books I to XIII',
    translator: 'J. G. Pilkington, in the NPNF edition',
    year: 400,
    rights: 'public-domain',
    notes:
      'CCEL plain text of NPNF series 1 vol. 1, from the "The Confessions of St. Augustin" title to the "Letters of St. Augustin" title. Each book opens with a "Book X." heading and each chapter with a "Chapter XXIX.--Title" line (the title may wrap, up to the first blank line). Locators are the book and chapter as printed, for example Book X chapter XXIX is cited as "X.29". Footnote markers such as [877] are removed and footnote definitions are cut off. Never the New Advent text, which is edited ("Give what You command, and command what You will").',
  },
  remon: {
    url: 'https://www.ccel.org/ccel/s/schaff/creeds3.xml',
    extractor: 'remon-thml-v1',
    work: 'The Five Arminian Articles (the Remonstrance of 1610)',
    edition:
      'The English translation that Philip Schaff made for The Creeds of Christendom, vol. III (1877), CCEL, from the Dutch text of 1612 and the Latin of Petrus Bertius; the five positive articles only (Schaff omits the preface, the five negative articles and the conclusion)',
    translator: 'Philip Schaff ("The English translation is made for this edition")',
    year: 1610,
    rights: 'public-domain',
    notes:
      'ThML div2 iv.xv of creeds3.xml (the same file as wcf, hc, dort, fc and sc). Rows hold three cells, Dutch then Latin then English, and only the English cell is read. Locators read "Art. I" to "Art. V"; an article that the print breaks across two rows is joined. The row of dashes after Article V ends the articles, so the closing line that follows it is not part of Article V. Footnotes and footnote marks dropped. The Dutch and Latin are never read.',
  },
  trent: {
    url: 'https://history.hanover.edu/texts/trent/ct06.html',
    extractor: 'trent-html-v1',
    work: 'The Council of Trent, Sixth Session (the Decree on Justification and its canons)',
    edition:
      'The Canons and Decrees of the Sacred and Oecumenical Council of Trent, translated by J. Waterworth (London: Dolman, 1848), pp. 30-53, as scanned by Hanover College students in 1995 for the Hanover Historical Texts Project; the Sixth Session only',
    translator: 'J. Waterworth',
    year: 1547,
    rights: 'public-domain',
    notes:
      'Hanover page ct06.html, which names the translator and the edition and keeps Waterworth\'s page numbers in brackets. One file holds both the decree chapters and the canons, so there is a single id. The decree on justification has chapters I to XVI and then canons I to XXXIII; the Decree on Reformation that follows is not read. Locators read "Session VI, ch. XII" and "Session VI, canon XVII". The page-number markers such as [Page 40] are dropped, and a word split across a page break is joined. The scan has a few typographical slips (for example "lf" for "If" in canon XXIII, and "saith,that" in canon XXXIII); a quotation must avoid them.',
  },
  carthage: {
    url: 'https://www.ccel.org/ccel/schaff/npnf214/cache/npnf214.txt',
    extractor: 'carthage-txt-v1',
    work: 'The Code of Canons of the African Church: the Synod of Carthage against the heresy of Pelagius and Celestius',
    edition:
      'Nicene and Post-Nicene Fathers, series 2, vol. 14, The Seven Ecumenical Councils (Philip Schaff and Henry Wace, eds.; New York: Christian Literature Publishing Co., 1900 print basis), CCEL plain text; the canons headed "Synod against the heresy of Pelagius and Celestius", Canons CIX to CXVI',
    translator: 'Henry R. Percival, in the NPNF edition',
    year: 418,
    rights: 'public-domain',
    notes:
      'CCEL plain text of NPNF series 2 vol. 14 (the page states "Rights: Public Domain"), from the heading "Synod against the heresy of Pelagius and Celestius." to Canon CXVII, which is about the Donatists. Locators are the canon numbers as Percival prints them in the Code (Canon CIX to Canon CXVI), for example "Canon CXIII". Percival also prints the Greek and the older Latin numbers beside each canon and dates the synod differently in different places, so no card shows a date and the Greek and Latin numbers are never used. Only the canon itself is stored: the ancient epitome, the notes and the footnotes are cut off, and footnote markers such as [480] are removed.',
  },
  'sh-encyc': {
    url: 'https://www.ccel.org/ccel/schaff/encyc01/cache/encyc01.txt',
    extractor: 'sh-encyc-txt-v1',
    work: 'The New Schaff-Herzog Encyclopedia of Religious Knowledge, vol. I: the article "Antinomianism and Antinomian Controversies"',
    edition:
      'The New Schaff-Herzog Encyclopedia of Religious Knowledge, vol. I, Aachen to Basilians (Samuel Macauley Jackson, ed.; New York and London: Funk and Wagnalls, 1908), CCEL plain text of the Baker Book House reprint of 1951; Part I of the article, "Antinomianism in General", sections 1 to 7',
    translator: 'None (English original); Part I of the article is signed A. H. Newman',
    year: 1908,
    rights: 'public-domain',
    notes:
      'CCEL plain text of the encyclopedia volume (the CCEL page states "Rights: Public Domain"; the work was first published in 1908 and the CCEL print basis is a 1951 reprint of it). Only Part I of the article "Antinomianism and Antinomian Controversies" is read, from "ANTINOMIANISM AND ANTINOMIAN CONTROVERSIES." to the heading "II. Antinomian Controversies:". Locators read "Antinomianism I.1" to "Antinomianism I.7", where the number is the printed numbered subsection of Part I (1 New Testament, 2 Gnostic, 3 Middle Ages, 4 Sixteenth and Seventeenth Centuries, 5 In England, 6 The Ranters, 7 Later Phases). Cross-reference link numbers such as [402] are removed. Used only as the reference that uses the name; it holds no church-council record, so it can back a Named error and never a Named heresy.',
  },
  ccc: {
    url: CCC_URL,
    extractor: 'ccc-ref-v1',
    work: 'Catechism of the Catholic Church',
    edition:
      'English text published on vatican.va (Libreria Editrice Vaticana); the page names no edition year, so the year recorded is that of the Catechism\'s promulgation. Cited by paragraph number only',
    translator: 'Not applicable: a reference-only record, no text is stored',
    year: 1992,
    rights: 'copyrighted',
    notes:
      'Reference only. Copyright (c) Libreria Editrice Vaticana. The page for Part One, Section Two, Chapter Three, Article 12, IV is downloaded to confirm that paragraph 1037 is on it, and its hash and size are recorded. No text of the Catechism is stored in the repository, quoted on a card, or written into any note. A card may paraphrase paragraph 1037 and cite it; the user compares the paraphrase with the printed page at sign-off.',
  },
  bsb: {
    url: 'https://bereanbible.com/bsb.txt',
    extractor: 'bsb-tsv-v1',
    work: 'Berean Standard Bible',
    edition: 'Berean Standard Bible (BSB), dedicated to the public domain on 30 April 2023, bereanbible.com plain text',
    translator: 'Berean Bible Translation Committee',
    year: 2023,
    rights: 'public-domain',
    notes: 'Tab-separated "Book C:V" lines after a three-line header. The text uses curly quotes; fold-v1 maps them to straight ones.',
  },
};

// Known-answer runs (RESEARCH): each must sit inside its extracted section, after fold.
const KNOWN = [
  ['wcf', '3.6', 'foreordained all the means thereunto'],
  ['wcf', '5.2', 'according to the nature of second causes, either necessarily, freely, or contingently'],
  ['wcf', '5.3', 'maketh use of means, yet is free to work without, above, and against them, at his pleasure'],
  ['inst', 'III.20.3', 'Those who argue thus attend not to the end for which the Lord taught us to pray. It was not so much for his sake as for ours.'],
  ['inst', 'III.24.5', 'Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election.'],
  ['hc', 'Q26', 'that whatever evil he sends upon me in this vale of tears, he will turn to my good'],
  ['dort', 'III/IV.3', 'neither able nor willing'],
  ['fc', 'XI.4', 'But the predestination or eternal election of God extends only to the good and beloved children of God, and this is the cause of their salvation.'],
  ['sc', 'Creed, Third Article', 'I believe that I can not, by my own reason or strength, believe in Jesus Christ my Lord, or come to him'],
  ['aug-pred', '19', 'between grace and predestination there is only this difference, that predestination is the preparation for grace, while grace is the donation itself'],
  ['aug-conf', 'X.29', 'Give what Thou commandest, and command what Thou wilt.'],
  ['remon', 'Art. I', 'those who, through the grace of the Holy Ghost, shall believe on this his Son Jesus, and shall persevere in this faith and obedience of faith'],
  ['remon', 'Art. IV', 'it is not irresistible'],
  ['trent', 'Session VI, ch. XII', 'except by special revelation, it cannot be known whom God hath chosen unto Himself'],
  ['trent', 'Session VI, canon XVII', 'predestined unto evil'],
  ['trent', 'Session VI, canon IV', 'moved and excited by God'],
  ['carthage', 'Canon CXIII', 'we could even without grace fulfil the divine commandments'],
  ['sh-encyc', 'Antinomianism I.1', 'The name antinomianism is a comparatively modern designation'],
  ['bsb', 'Acts 27:22', 'But now I urge you to keep up your courage, because you will not experience any loss of life, but only of the ship.'],
];

/* ═══════════════════ extraction helpers ═══════════════════ */

const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };
function romanToInt(s) {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const a = ROMAN[s[i]];
    const b = ROMAN[s[i + 1]] ?? 0;
    n += a < b ? -a : a;
  }
  return n;
}

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

// ThML cell to plain text. Notes (proof texts and footnotes) and footnote marks go first, then every tag.
function cellHtmlToText(html) {
  const text = html
    .replace(/<note\b[\s\S]*?<\/note>/g, '')
    .replace(/<sup\b[\s\S]*?<\/sup>/g, '')
    .replace(/<[^>]+>/g, '');
  return decodeEntities(text).replace(/\s+/g, ' ').trim();
}

/* ═══════════════════ extractors: raw text in, { sections, stats } out ═══════════════════ */

// Schaff, Creeds of Christendom III, ThML. Rows hold an English cell then a Latin cell; the first cell of a
// two-cell row is English even when the Latin cell lacks lang="LA". Four-cell rows are the Bible book table.
export function extractWcf(raw) {
  const at = raw.indexOf('id="iv.xvii.ii"');
  if (at < 0) throw new Error('wcf: div3 iv.xvii.ii not found');
  const start = raw.lastIndexOf('<div3', at);
  const end = raw.indexOf('</div3>', at);
  if (start < 0 || end < 0) throw new Error('wcf: div3 bounds not found');
  const div = raw.slice(start, end);

  const sections = new Map();
  const perChapter = {};
  let chapter = 0;
  let expected = 1;
  let current = null;
  let titleNext = false;

  for (const row of div.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row[1].matchAll(/<(td|th)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map((m) => ({ tag: m[1], attrs: m[2], html: m[3] }));
    if (cells.length !== 2) continue;
    const en = cells[0];
    if (en.tag === 'th') {
      const m = cellHtmlToText(en.html).match(/^Chapter ([IVXL]+)\.$/);
      if (!m) continue;
      if (romanToInt(m[1]) !== chapter + 1) throw new Error(`wcf: chapter ${m[1]} follows chapter ${chapter}`);
      chapter += 1;
      expected = 1;
      current = null;
      perChapter[chapter] = 0;
      titleNext = true;
      continue;
    }
    if (titleNext) {
      titleNext = false; // the row right after "Chapter N." is the chapter title
      continue;
    }
    if (chapter === 0) continue;
    const body = en.html.replace(/<note\b[\s\S]*?<\/note>/g, '').replace(/<sup\b[\s\S]*?<\/sup>/g, '');
    const italic = /<i\b/.test(body);
    const variant = [...en.html.matchAll(/<note\b[^>]*>([\s\S]*?)<\/note>/g)].some((n) => /\bAmer?\.\s+ed\./.test(n[1]));
    const text = cellHtmlToText(en.html);
    if (!text) continue;
    const m = text.match(/^([IVXL]+)\.\s+([\s\S]*)$/);
    if (m && romanToInt(m[1]) === expected) {
      current = { key: `${chapter}.${expected}`, text: m[2], italic, variant };
      sections.set(current.key, current);
      perChapter[chapter] += 1;
      expected += 1;
    } else if (!current && expected === 1) {
      // Chapters V and XII print their first section without the numeral "I."
      current = { key: `${chapter}.1`, text, italic, variant };
      sections.set(current.key, current);
      perChapter[chapter] += 1;
      expected += 1;
    } else if (current) {
      current.text += ' ' + text;
      current.italic = current.italic || italic;
      current.variant = current.variant || variant;
    }
  }

  const out = new Map();
  for (const [key, s] of sections) {
    const flags = [];
    if (s.italic) flags.push(FLAG_AMERICAN);
    if (s.variant) flags.push(FLAG_VARIANT);
    out.set(key, { text: fold(s.text), flags });
  }
  return { sections: out, stats: { chapters: chapter, perChapter } };
}

// Schaff, Creeds of Christendom III, the Heidelberg Catechism (div2 iv.vi). Every row has two cells, German then
// English, and only the English cell is read. A "Question N." row opens a section; the rows after it hold the
// question, an "Answer." marker and the answer, which may run over several rows. The row of dashes that closes a
// part, and the all-capitals headings (OF GOD THE SON.), end or are skipped. The scan prints a few question
// numbers badly ("Question33.", "(Question 80."), so a header is read by its digits and must be the next number.
export function extractHc(raw) {
  const at = raw.indexOf('id="iv.vi"');
  if (at < 0) throw new Error('hc: div2 iv.vi not found');
  const start = raw.lastIndexOf('<div2', at);
  const end = raw.indexOf('</div2>', at);
  if (start < 0 || end < 0) throw new Error('hc: div2 bounds not found');
  const div = raw.slice(start, end);

  const sections = new Map();
  let expected = 1;
  let current = null;
  let part = 'q';
  let open = false;
  for (const row of div.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row[1].matchAll(/<(td|th)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map((m) => m[3]);
    if (cells.length !== 2) continue;
    const text = cellHtmlToText(cells[1]);
    if (!text) continue;
    const head = text.match(/^\(?\s*Question\s*(\d+)\s*\.?$/);
    if (head) {
      if (Number(head[1]) !== expected) throw new Error(`hc: question ${head[1]} follows question ${expected - 1}`);
      current = { q: '', a: '' };
      sections.set(`Q${expected}`, current);
      expected += 1;
      part = 'q';
      open = true;
      continue;
    }
    if (!open) continue;
    if (/^[—\-]{3,}$/.test(text)) {
      open = false; // the dashes close a part; the part heading after them belongs to no question
      continue;
    }
    if (/^Answer\.?$/.test(text)) {
      part = 'a';
      continue;
    }
    if (!/[a-z]/.test(text) && /[A-Z]/.test(text)) continue; // an all-capitals heading such as OF GOD THE SON.
    current[part] = current[part] ? current[part] + ' ' + text : text;
  }

  const out = new Map();
  const empty = [];
  for (const [key, s] of sections) {
    if (!s.q || !s.a) empty.push(key);
    out.set(key, { text: fold(`Question: ${s.q} Answer: ${s.a}`), flags: [] });
  }
  return { sections: out, stats: { questions: sections.size, empty } };
}

// Schaff, Creeds of Christendom III, the Canons of Dort (div2 iv.xvi). The div holds the Latin text first and then
// "the English text ... from the Constitution of the Reformed Church in America", which has only the positive
// articles. The English begins at the FIRST HEAD heading. Each article is a paragraph that starts "Art. N."; a
// paragraph without that start continues the article before it. Heads: FIRST, SECOND, THIRD AND FOURTH, FIFTH.
export function extractDort(raw) {
  const at = raw.indexOf('id="iv.xvi"');
  if (at < 0) throw new Error('dort: div2 iv.xvi not found');
  const start = raw.lastIndexOf('<div2', at);
  const end = raw.indexOf('</div2>', at);
  if (start < 0 || end < 0) throw new Error('dort: div2 bounds not found');
  const div = raw.slice(start, end);
  const first = div.indexOf('FIRST HEAD OF DOCTRINE.');
  if (first < 0) throw new Error('dort: the English FIRST HEAD heading was not found');
  const english = div.slice(div.lastIndexOf('<p', first));

  const HEADS = { FIRST: 'I', SECOND: 'II', 'THIRD AND FOURTH': 'III/IV', FIFTH: 'V' };
  const sections = new Map();
  const perHead = {};
  let head = null;
  let expected = 1;
  let current = null;
  let titleNext = false;
  for (const p of english.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)) {
    const text = cellHtmlToText(p[1]);
    if (!text) continue;
    const h = text.match(/^(FIRST|SECOND|THIRD AND FOURTH|FIFTH) HEADS? OF DOCTRINE\.$/);
    if (h) {
      head = HEADS[h[1]];
      expected = 1;
      current = null;
      perHead[head] = 0;
      titleNext = true;
      continue;
    }
    if (titleNext) {
      titleNext = false; // the line right after a heading is its italic title
      continue;
    }
    if (/^Conclusion\.?$/.test(text)) {
      head = null; // the Conclusion follows Art. XV of the fifth head and is not part of it
      current = null;
      continue;
    }
    if (!head) continue;
    // The scan prints "Aet. XII." for "Art. XII." (I.12), so the word is any capital A and one or two letters.
    const a = text.match(/^A[a-z]{1,2}\s*\.\s*([IVXL]+)\s*\.\s*([\s\S]*)$/);
    if (a) {
      if (romanToInt(a[1]) !== expected) throw new Error(`dort: article ${a[1]} follows article ${expected - 1} in head ${head}`);
      current = { text: a[2] };
      sections.set(`${head}.${expected}`, current);
      perHead[head] += 1;
      expected += 1;
    } else if (current) {
      current.text += ' ' + text;
    }
  }
  const out = new Map();
  for (const [key, s] of sections) out.set(key, { text: fold(s.text), flags: [] });
  return { sections: out, stats: { perHead } };
}

// Schaff, Creeds of Christendom III, the Formula of Concord (div2 iii.iv), Epitome. Rows hold a Latin cell and then
// an English cell, so the second cell is read. "Art. N." header rows must run I, II, III ... in order. Only Article
// XI is split into sections: after its "Affirmative." header each paragraph that starts with the next Roman numeral
// opens section XI.n, and a paragraph without one continues the section before it (the print breaks a few
// sentences across two rows). "Negative." ends the Affirmative part. Intro lines before section I belong to no section.
const FC_ARTICLE = 11;
export function extractFc(raw) {
  const at = raw.indexOf('id="iii.iv"');
  if (at < 0) throw new Error('fc: div2 iii.iv not found');
  const start = raw.lastIndexOf('<div2', at);
  const end = raw.indexOf('</div2>', at);
  if (start < 0 || end < 0) throw new Error('fc: div2 bounds not found');
  const div = raw.slice(start, end);

  const sections = new Map();
  let articles = 0;
  let article = 0;
  let affirmative = false;
  let expected = 1;
  let current = null;
  let count = 0;
  for (const row of div.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row[1].matchAll(/<(td|th)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map((m) => ({ tag: m[1], html: m[3] }));
    if (cells.length !== 2) continue;
    const en = cells[1];
    const text = cellHtmlToText(en.html);
    if (!text) continue;
    if (en.tag === 'th') {
      const a = text.match(/^Art\.\s+([IVXL]+)\.$/);
      if (a) {
        if (romanToInt(a[1]) !== articles + 1) throw new Error(`fc: article ${a[1]} follows article ${articles}`);
        articles += 1;
        article = articles;
        affirmative = false;
        current = null;
      } else if (/^Affirmative\.$/.test(text)) {
        affirmative = article === FC_ARTICLE;
        expected = 1;
        current = null;
      } else {
        affirmative = false; // Negative., Antithesis and any other heading end the Affirmative part
        current = null;
      }
      continue;
    }
    if (!affirmative) continue;
    const m = text.match(/^([IVXL]+)\.\s+([\s\S]*)$/);
    if (m && romanToInt(m[1]) === expected) {
      current = { text: m[2] };
      sections.set(`XI.${expected}`, current);
      count += 1;
      expected += 1;
    } else if (current) {
      current.text += ' ' + text;
    }
  }
  const out = new Map();
  for (const [key, s] of sections) out.set(key, { text: fold(s.text), flags: [] });
  return { sections: out, stats: { articles, sections: count } };
}

// Schaff, Creeds of Christendom III, Luther's Small Catechism (div2 iii.iii). Rows hold a German cell and then an
// English cell, so the second cell is read. Part I is ten commandments, each opened by a "The Nth Commandment."
// header; Part II is the Creed, each article opened by "The Nth Article." Every row after a header, up to the next
// header, belongs to that section (the question "What does this mean? Answer:" and its answer included). The
// closing "What does God say about all these Commandments?" rows belong to no commandment. "Part III." ends the
// extraction. Headers must run First, Second, ... in order.
const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
export function extractSc(raw) {
  const at = raw.indexOf('id="iii.iii"');
  if (at < 0) throw new Error('sc: div2 iii.iii not found');
  const start = raw.lastIndexOf('<div2', at);
  const end = raw.indexOf('</div2>', at);
  if (start < 0 || end < 0) throw new Error('sc: div2 bounds not found');
  const div = raw.slice(start, end);

  const sections = new Map();
  let commandments = 0;
  let creed = 0;
  let current = null;
  for (const row of div.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row[1].matchAll(/<(td|th)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map((m) => ({ tag: m[1], html: m[3] }));
    if (cells.length !== 2) continue;
    const en = cells[1];
    const text = cellHtmlToText(en.html);
    if (!text) continue;
    if (en.tag === 'th') {
      const c = text.match(/^The (\w+) Commandment\.$/);
      const a = text.match(/^The (\w+) Article\.$/);
      if (/^Part\.?\s+III\.?$/.test(text)) break;
      if (c) {
        if (ORDINALS[commandments] !== c[1]) throw new Error(`sc: ${c[1]} Commandment follows ${commandments} commandments`);
        commandments += 1;
        current = { key: `${c[1]} Commandment`, text: '' };
        sections.set(current.key, current);
      } else if (a) {
        if (ORDINALS[creed] !== a[1]) throw new Error(`sc: ${a[1]} Article follows ${creed} articles`);
        creed += 1;
        current = { key: `Creed, ${a[1]} Article`, text: '' };
        sections.set(current.key, current);
      } else {
        current = null; // Part headings and titles belong to no section
      }
      continue;
    }
    if (!current) continue;
    if (/^What does God say about all these Commandments\?/.test(text)) {
      current = null;
      continue;
    }
    current.text = current.text ? current.text + ' ' + text : text;
  }
  const out = new Map();
  for (const [key, s] of sections) out.set(key, { text: fold(s.text), flags: [] });
  return { sections: out, stats: { commandments, creed } };
}

// Schaff, Creeds of Christendom III, the five Arminian Articles of 1610 (div2 iv.xv). Every row has three cells,
// Dutch, Latin and English, so the third cell is read. A row whose English cell is "Art. N." opens an article;
// the rows after it hold its text, which the print may break across two rows. Articles must run I, II, ... V in
// order. A row of dashes closes the articles, and the line after it (the Remonstrants' closing remark) is not read.
export function extractRemon(raw) {
  const at = raw.indexOf('id="iv.xv"');
  if (at < 0) throw new Error('remon: div2 iv.xv not found');
  const start = raw.lastIndexOf('<div2', at);
  const end = raw.indexOf('</div2>', at);
  if (start < 0 || end < 0) throw new Error('remon: div2 bounds not found');
  const div = raw.slice(start, end);

  const sections = new Map();
  let articles = 0;
  let current = null;
  for (const row of div.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row[1].matchAll(/<(td|th)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map((m) => m[3]);
    if (cells.length !== 3) continue;
    const text = cellHtmlToText(cells[2]);
    if (!text) continue;
    const a = text.match(/^Art\.\s+([IVXL]+)\.$/);
    if (a) {
      if (romanToInt(a[1]) !== articles + 1) throw new Error(`remon: article ${a[1]} follows article ${articles}`);
      articles += 1;
      current = { text: '' };
      sections.set(`Art. ${a[1]}`, current);
      continue;
    }
    if (/^[—-]{3,}$/.test(text)) {
      current = null; // the dashes close the articles
      continue;
    }
    if (current) current.text = current.text ? current.text + ' ' + text : text;
  }
  const out = new Map();
  for (const [key, s] of sections) out.set(key, { text: fold(s.text), flags: [] });
  return { sections: out, stats: { articles } };
}

const ROMAN_BOOKS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII'];

// Augustine, On the Predestination of the Saints, in NPNF series 1 vol. 5 (CCEL plain text). The treatise sits
// between two headings written in lower case. Each chapter opens with a "Chapter N" line (the title may wrap over
// several lines, up to the first blank line); its text runs to the next underline of underscores, where the
// footnote definitions begin. Chapter numbers must run 1, 2, 3 ... in order. Footnote markers like [3484] go.
export function extractAugPred(raw) {
  const lines = raw.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((l) => l.trim() === 'a treatise on the predestination of the saints.');
  const last = lines.findIndex((l) => l.trim() === 'a treatise on the gift of perseverance.');
  if (first < 0 || last < 0 || last <= first) throw new Error('aug-pred: the treatise bounds were not found');

  const heads = [];
  for (let i = first; i < last; i++) {
    const m = lines[i].match(/^\s*Chapter (\d+)\b/);
    if (m) heads.push({ ch: Number(m[1]), line: i });
  }
  const sections = new Map();
  heads.forEach((h, k) => {
    if (h.ch !== k + 1) throw new Error(`aug-pred: chapter ${h.ch} follows chapter ${k}`);
    const stop = k + 1 < heads.length ? heads[k + 1].line : last;
    let i = h.line + 1;
    while (i < stop && lines[i].trim() !== '') i++; // the rest of a wrapped chapter title
    const chunk = [];
    for (; i < stop; i++) {
      if (/^\s*_{10,}\s*$/.test(lines[i])) break; // the underline before the footnote definitions
      chunk.push(lines[i]);
    }
    const text = chunk.join(' ').replace(/\s*\[\d+\]/g, '');
    sections.set(String(h.ch), { text: fold(text), flags: [] });
  });
  return { sections, stats: { chapters: heads.length } };
}

// Augustine, Confessions, in NPNF series 1 vol. 1 (CCEL plain text). The Confessions sit between the title line
// "The Confessions of St. Augustin" and the title line "Letters of St. Augustin". Each of the thirteen books opens
// with a "Book X." line; each chapter with a "Chapter XXIX.--Title" line (a title may wrap over several lines, up to
// the first blank line). A chapter's text runs to the next underline of underscores, where its footnote definitions
// begin. Books must run I to XIII and chapters 1, 2, 3 ... within each book. Footnote markers like [877] go.
// Chapters per book as NPNF numbers them (Pilkington's division: book I has 18 and book XII has 32, fewer than other editions).
const CONF_CHAPTERS = [18, 10, 12, 16, 14, 16, 21, 12, 13, 43, 31, 32, 38];

export function extractAugConf(raw) {
  const lines = raw.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((l) => l.trim() === 'The Confessions of St. Augustin');
  const last = lines.findIndex((l, i) => i > first && l.trim() === 'Letters of St. Augustin');
  if (first < 0 || last < 0 || last <= first) throw new Error('aug-conf: the Confessions bounds were not found');

  const marks = [];
  let book = 0;
  let chapter = 0;
  const perBook = [];
  for (let i = first; i < last; i++) {
    const b = lines[i].match(/^\s*Book ([IVX]+)\.\s*$/);
    if (b) {
      if (romanToInt(b[1]) !== book + 1) throw new Error(`aug-conf: book ${b[1]} follows book ${book}`);
      book += 1;
      chapter = 0;
      perBook.push(0);
      marks.push({ line: i, kind: 'book' });
      continue;
    }
    const c = lines[i].match(/^\s*Chapter ([IVXL]+)\s?\.--/); // one chapter is printed "Chapter I .--"
    if (c) {
      if (book === 0) throw new Error('aug-conf: a chapter comes before book I');
      if (romanToInt(c[1]) !== chapter + 1) throw new Error(`aug-conf: book ${book} chapter ${c[1]} follows chapter ${chapter}`);
      chapter += 1;
      perBook[book - 1] = chapter;
      marks.push({ line: i, kind: 'chapter', key: `${ROMAN_BOOKS[book - 1]}.${chapter}` });
    }
  }
  const sections = new Map();
  marks.forEach((m, k) => {
    if (m.kind !== 'chapter') return;
    const stop = k + 1 < marks.length ? marks[k + 1].line : last;
    let i = m.line + 1;
    while (i < stop && lines[i].trim() !== '') i++; // the rest of a wrapped chapter title
    const chunk = [];
    for (; i < stop; i++) {
      if (/^\s*_{10,}\s*$/.test(lines[i])) break; // the underline before the footnote definitions
      chunk.push(lines[i]);
    }
    sections.set(m.key, { text: fold(chunk.join(' ').replace(/\s*\[\d+\]/g, '')), flags: [] });
  });
  return { sections, stats: { books: book, perBook, chapters: sections.size } };
}

// The Council of Trent, Sixth Session, in Waterworth's English (Hanover College scan, ct06.html). The page is plain
// HTML: tags go, then the text is read by its printed headings. "DECREE ON JUSTIFICATION" opens chapters I to XVI
// (a heading line "CHAPTER N." then the title, which may wrap over several lines up to the first blank line, then
// the text); a heading line "ON JUSTIFICATION" closes chapter XVI and opens the canons, each of which starts
// "CANON N.-" and runs to the next one. "DECREE ON REFORMATION" ends the extraction. Chapter and canon numbers must
// run in order. Waterworth's page markers [Page N] are dropped; a word cut by a page break ("glori-[Page 39]fied")
// is joined.
export function extractTrent(raw) {
  const lines = decodeEntities(raw.replace(/\r/g, '').replace(/<[^>]+>/g, '')).split('\n');
  const first = lines.findIndex((l) => l.trim() === 'DECREE ON JUSTIFICATION');
  const reform = lines.findIndex((l) => l.trim() === 'DECREE ON REFORMATION');
  if (first < 0 || reform < 0 || reform <= first) throw new Error('trent: the Decree on Justification bounds were not found');
  const clean = (chunk) =>
    fold(
      chunk
        .join(' ')
        .replace(/-\[Page \d+\](?=[A-Za-z])/g, '')
        .replace(/\s*\[Page \d+\]\s*/g, ' '),
    );

  const heads = [];
  const canonHeads = [];
  let canonsAt = -1;
  for (let i = first; i < reform; i++) {
    const c = lines[i].match(/^\s*CHAPTER ([IVXL]+)\.\s*$/);
    if (c) heads.push({ roman: c[1], line: i });
    const k = lines[i].match(/^\s*CANON ([IVXL]+)\.\s*-\s*(.*)$/);
    if (k) canonHeads.push({ roman: k[1], line: i, rest: k[2] });
    if (canonsAt < 0 && /^\s*ON JUSTIFICATION\s*$/.test(lines[i])) canonsAt = i;
  }
  if (canonsAt < 0) throw new Error('trent: the heading that opens the canons was not found');

  const sections = new Map();
  heads.forEach((h, k) => {
    if (romanToInt(h.roman) !== k + 1) throw new Error(`trent: chapter ${h.roman} follows chapter ${k}`);
    const stop = k + 1 < heads.length ? heads[k + 1].line : canonsAt;
    let i = h.line + 1;
    while (i < stop && lines[i].trim() === '') i++; // a blank line follows the heading
    while (i < stop && lines[i].trim() !== '') i++; // the chapter title, which may wrap over several lines
    sections.set(`Session VI, ch. ${h.roman}`, { text: clean(lines.slice(i, stop)), flags: [] });
  });
  canonHeads.forEach((h, k) => {
    if (romanToInt(h.roman) !== k + 1) throw new Error(`trent: canon ${h.roman} follows canon ${k}`);
    const stop = k + 1 < canonHeads.length ? canonHeads[k + 1].line : reform;
    sections.set(`Session VI, canon ${h.roman}`, { text: clean([h.rest, ...lines.slice(h.line + 1, stop)]), flags: [] });
  });
  return { sections, stats: { chapters: heads.length, canons: canonHeads.length } };
}

// The Catechism of the Catholic Church is copyrighted, so nothing of its text is read out of the page. The page is
// only checked: the paragraphs of the section "IV. Hell" (1033 to 1037) must each open a paragraph, which proves
// that paragraph 1037 is where the card says it is. The record that comes back holds no text.
export function extractCcc(raw) {
  const opens = (n) => new RegExp(`<p\\b[^>]*>\\s*${n}\\s`).test(raw);
  const missing = [1033, 1034, 1035, 1036, 1037].filter((n) => !opens(n));
  if (missing.length) throw new Error(`ccc: paragraph ${missing.join(', ')} was not found on the page`);
  const sections = new Map([
    [
      '1037',
      { referenceOnly: true, url: CCC_URL, note: 'paraphrase only; the user confirms meaning at sign-off', flags: [] },
    ],
  ]);
  return { sections, stats: { paragraphsFound: 5 } };
}

// Calvin, Institutes, plain text. Book III only. A chapter holds a summary list ("Sections.") and then the
// text, and both number their sections from 1, so the text is the last run that numbers as many sections as
// the summary does. Footnote definitions after the last section are cut off.
export function extractInst(raw) {
  const lines = raw.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((l) => /^\s*BOOK THIRD\.\s*$/.test(l));
  const last = lines.findIndex((l) => /^\s*BOOK FOURTH\.\s*$/.test(l));
  if (first < 0 || last < 0 || last <= first) throw new Error('inst: Book III bounds not found');

  const heads = [];
  for (let i = first; i < last; i++) {
    const m = lines[i].match(/^\s*CHAPTER\s+(\d+)\.\s*$/);
    if (m) heads.push({ ch: Number(m[1]), line: i });
  }
  const sections = new Map();
  const irregular = [];
  heads.forEach((h, k) => {
    const stop = k + 1 < heads.length ? heads[k + 1].line : last;
    const starts = [];
    for (let i = h.line; i < stop; i++) {
      const m = lines[i].match(/^\s{2,}(\d+)\.\s/);
      if (m && lines[i - 1].trim() === '') starts.push({ n: Number(m[1]), line: i });
    }
    const runs = [];
    for (const s of starts) {
      if (s.n === 1) runs.push([s]);
      else if (runs.length && s.n === runs[runs.length - 1].length + 1) runs[runs.length - 1].push(s);
    }
    if (runs.length === 0) throw new Error(`inst: chapter ${h.ch} has no numbered sections`);
    const want = runs[0].length;
    const body = runs.length === 1 ? runs[0] : [...runs.slice(1)].reverse().find((r) => r.length === want);
    if (!body) {
      irregular.push(h.ch); // OCR numbering damage: no section of this chapter is emitted, so none can be cited
      return;
    }
    body.forEach((s, j) => {
      const to = j + 1 < body.length ? body[j + 1].line : stop;
      const chunk = [];
      for (let i = s.line; i < to; i++) {
        if (i > s.line && lines[i - 1].trim() === '' && /^\s*\[\d+\]\s/.test(lines[i])) break; // footnote definitions
        if (/^\s*_{10,}\s*$/.test(lines[i])) break;
        chunk.push(lines[i]);
      }
      const text = chunk.join(' ').replace(/^\s*\d+\.\s+/, '').replace(/\s*\[\d+\]/g, '');
      sections.set(`III.${h.ch}.${s.n}`, { text: fold(text), flags: [] });
    });
  });
  return { sections, stats: { chapters: heads.length, irregular } };
}

// The Synod of Carthage against Pelagius, in NPNF series 2 vol. 14 (Percival), CCEL plain text. The Pelagian canons sit
// in the Code of Canons of the African Church, under the heading "Synod against the heresy of Pelagius and Celestius."
// Each canon opens with "Canon CIX.  (Greek cxii. continued.)" and a title line, and its text runs to the line
// "Notes." or "Ancient Epitome of Canon ...". The canons CIX to CXVI are read; Canon CXVII (Donatists) ends them.
// Only the canon is stored, never Percival's epitome or notes. Footnote markers like [480] go.
export function extractCarthage(raw) {
  const lines = raw.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((l) => l.trim() === 'Synod against the heresy of Pelagius and Celestius.');
  if (first < 0) throw new Error('carthage: the heading of the Pelagian canons was not found');
  const heads = [];
  for (let i = first; i < lines.length; i++) {
    const m = lines[i].match(/^\s*Canon ([IVXLC]+)\.\s+\(Greek [^)]*\)\s*$/);
    if (!m) continue;
    heads.push({ roman: m[1], line: i });
    if (romanToInt(m[1]) >= 117) break;
  }
  heads.forEach((h, k) => {
    if (romanToInt(h.roman) !== 109 + k) throw new Error(`carthage: canon ${h.roman} follows canon ${108 + k}`);
  });
  if (heads.length !== 9) throw new Error(`carthage: expected the heads of canons 109 to 117, found ${heads.length}`);

  const sections = new Map();
  for (let k = 0; k + 1 < heads.length; k++) {
    const stop = heads[k + 1].line;
    let i = heads[k].line + 1;
    while (i < stop && lines[i].trim() === '') i++; // a blank line follows the heading
    while (i < stop && lines[i].trim() !== '') i++; // the title line, which may wrap
    const chunk = [];
    for (; i < stop; i++) {
      const t = lines[i].trim();
      if (t === 'Notes.' || /^Ancient Epitome of Canon\b/.test(t) || /^_{10,}$/.test(t)) break;
      chunk.push(lines[i]);
    }
    sections.set(`Canon ${heads[k].roman}`, { text: fold(chunk.join(' ').replace(/\s*\[\d+\]/g, '')), flags: [] });
  }
  return { sections, stats: { canons: sections.size } };
}

// The New Schaff-Herzog Encyclopedia, vol. I (CCEL plain text). Only Part I of the article "Antinomianism and
// Antinomian Controversies" is read: from its all-capitals title to the heading "II. Antinomian Controversies:".
// Part I has seven numbered subsections ("  1. New Testament Antinomianism." and so on, indented two spaces; list
// items inside the text are indented far more). Cross-reference link numbers like [402] go.
export function extractShEncyc(raw) {
  const lines = raw.replace(/\r/g, '').split('\n');
  const first = lines.findIndex((l) => l.trim() === 'ANTINOMIANISM AND ANTINOMIAN CONTROVERSIES.');
  if (first < 0) throw new Error('sh-encyc: the article title was not found');
  const last = lines.findIndex((l, i) => i > first && /^II\. Antinomian Controversies:\s*$/.test(l));
  if (last < 0) throw new Error('sh-encyc: Part II of the article was not found');
  const part = lines.findIndex((l, i) => i > first && /^I\. Antinomianism in General:\s*$/.test(l));
  if (part < 0 || part >= last) throw new Error('sh-encyc: the heading of Part I was not found');

  const heads = [];
  for (let i = part; i < last; i++) {
    const m = lines[i].match(/^ {1,3}(\d+)\. [A-Z].*\.\s*$/);
    if (m) heads.push({ n: Number(m[1]), line: i });
  }
  heads.forEach((h, k) => {
    if (h.n !== k + 1) throw new Error(`sh-encyc: subsection ${h.n} follows subsection ${k}`);
  });
  const sections = new Map();
  heads.forEach((h, k) => {
    const stop = k + 1 < heads.length ? heads[k + 1].line : last;
    sections.set(`Antinomianism I.${h.n}`, { text: fold(lines.slice(h.line + 1, stop).join(' ').replace(/\[\d+\]/g, '')), flags: [] });
  });
  return { sections, stats: { subsections: heads.length } };
}

// Berean Standard Bible, tab-separated "Book C:V<TAB>text" after the "Verse<TAB>Berean Standard Bible" header.
export function extractBsb(raw) {
  const lines = raw.split(/\r?\n/);
  const head = lines.findIndex((l) => fold(l).startsWith('Verse\tBerean') || /^Verse\s+Berean Standard Bible/.test(fold(l)));
  if (head < 0) throw new Error('bsb: header line not found');
  const sections = new Map();
  for (const line of lines.slice(head + 1)) {
    if (!line.trim()) continue;
    const tab = line.indexOf('\t');
    const key = tab < 0 ? '' : line.slice(0, tab).trim();
    if (!/^.+ \d+:\d+$/.test(key)) throw new Error(`bsb: unexpected line "${line.slice(0, 60)}"`);
    sections.set(key, { text: fold(line.slice(tab + 1)), flags: [] });
  }
  return { sections, stats: { verses: sections.size } };
}

const EXTRACTORS = {
  'wcf-thml-v1': extractWcf,
  'hc-thml-v1': extractHc,
  'dort-thml-v1': extractDort,
  'fc-thml-v1': extractFc,
  'sc-thml-v1': extractSc,
  'remon-thml-v1': extractRemon,
  'aug-pred-txt-v1': extractAugPred,
  'aug-conf-txt-v1': extractAugConf,
  'trent-html-v1': extractTrent,
  'ccc-ref-v1': extractCcc,
  'inst-txt-v1': extractInst,
  'carthage-txt-v1': extractCarthage,
  'sh-encyc-txt-v1': extractShEncyc,
  'bsb-tsv-v1': extractBsb,
};

/* ═══════════════════ checks on an extraction ═══════════════════ */

function checkExtraction(id, result, wanted) {
  const problems = [];
  const fail = (loc, why) => problems.push(`FAIL ${id} ${loc} ${why}`);
  const { sections, stats } = result;
  if (id === 'wcf') {
    if (stats.chapters !== 33) fail('-', `expected 33 chapters, found ${stats.chapters}`);
    if (stats.perChapter[3] !== 8) fail('-', `expected 8 sections in chapter 3, found ${stats.perChapter[3]}`);
    if (stats.perChapter[5] !== 7) fail('-', `expected 7 sections in chapter 5, found ${stats.perChapter[5]}`);
  }
  if (id === 'hc') {
    if (stats.questions !== 129) fail('-', `expected 129 questions, found ${stats.questions}`);
    for (const key of stats.empty) fail(key, 'has no question text or no answer text');
  }
  if (id === 'dort') {
    const want = { I: 18, II: 9, 'III/IV': 17, V: 15 };
    for (const [head, n] of Object.entries(want)) {
      if (stats.perHead[head] !== n) fail('-', `expected ${n} articles in head ${head}, found ${stats.perHead[head]}`);
    }
  }
  if (id === 'fc') {
    if (stats.articles !== 12) fail('-', `expected 12 articles in the Epitome, found ${stats.articles}`);
    if (stats.sections !== 14) fail('-', `expected 14 affirmative sections in Article XI, found ${stats.sections}`);
  }
  if (id === 'sc') {
    if (stats.commandments !== 10) fail('-', `expected 10 commandments, found ${stats.commandments}`);
    if (stats.creed !== 3) fail('-', `expected 3 articles of the Creed, found ${stats.creed}`);
  }
  if (id === 'aug-pred') {
    if (stats.chapters !== 43) fail('-', `expected 43 chapters in the first book, found ${stats.chapters}`);
    for (const [loc, s] of sections) if (!s.text) fail(loc, 'chapter has no text');
  }
  if (id === 'aug-conf') {
    if (stats.books !== 13) fail('-', `expected 13 books in the Confessions, found ${stats.books}`);
    CONF_CHAPTERS.forEach((n, i) => {
      if (stats.perBook[i] !== n) fail('-', `expected ${n} chapters in book ${ROMAN_BOOKS[i]}, found ${stats.perBook[i]}`);
    });
    for (const [loc, s] of sections) if (!s.text) fail(loc, 'chapter has no text');
  }
  if (id === 'remon') {
    if (stats.articles !== 5) fail('-', `expected 5 articles in the Remonstrance, found ${stats.articles}`);
    for (const [loc, s] of sections) if (!s.text) fail(loc, 'article has no text');
  }
  if (id === 'trent') {
    if (stats.chapters !== 16) fail('-', `expected 16 chapters in the Decree on Justification, found ${stats.chapters}`);
    if (stats.canons !== 33) fail('-', `expected 33 canons on justification, found ${stats.canons}`);
    for (const [loc, s] of sections) if (!s.text) fail(loc, 'section has no text');
  }
  if (id === 'carthage') {
    if (stats.canons !== 8) fail('-', `expected 8 Pelagian canons (CIX to CXVI), found ${stats.canons}`);
    for (const [loc, s] of sections) if (!s.text) fail(loc, 'canon has no text');
  }
  if (id === 'sh-encyc') {
    if (stats.subsections !== 7) fail('-', `expected 7 subsections in Part I of the article, found ${stats.subsections}`);
    for (const [loc, s] of sections) if (!s.text) fail(loc, 'subsection has no text');
  }
  if (id === 'ccc') {
    // A copyrighted work: every record must be reference only and none may hold text (Pitfall 8).
    for (const [loc, s] of sections) {
      if (s.referenceOnly !== true) fail(loc, 'a record of the Catechism must be reference only');
      if ('text' in s) fail(loc, 'a record of the Catechism may not hold text');
    }
  }
  if (id === 'inst' && stats.chapters !== 25) fail('-', `expected 25 chapters in Book III, found ${stats.chapters}`);
  if (id === 'bsb' && !(stats.verses > 30000)) fail('-', `expected more than 30000 verses, found ${stats.verses}`);
  for (const [src, loc, run] of KNOWN) {
    if (src !== id) continue;
    const s = sections.get(loc);
    if (!s) fail(loc, 'known-answer section is missing');
    else if (!s.text.includes(fold(run))) fail(loc, 'known-answer run is not in the extracted section');
  }
  for (const loc of wanted) if (!sections.has(loc)) fail(loc, 'requested locator does not exist in the source');
  return problems;
}

/* ═══════════════════ download ═══════════════════ */

const safeId = (id) => {
  if (!/^[a-z-]+$/.test(id)) throw new Error(`unsafe source id "${id}"`);
  return id;
};

async function download(id, spec, dir) {
  const url = new URL(spec.url);
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname)) throw new Error(`${id}: URL is not on the https allowlist: ${spec.url}`);
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, redirect: 'error' });
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status} for ${spec.url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const file = path.join(dir, `${safeId(id)}.raw`);
  writeFileSync(file, buf);
  return {
    text: readFileSync(file, 'utf8'),
    rawSha256: createHash('sha256').update(buf).digest('hex'),
    rawBytes: buf.length,
  };
}

/* ═══════════════════ stored files ═══════════════════ */

const sortKeys = (v) => {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]));
  return v;
};
const serialize = (v) => JSON.stringify(sortKeys(v), null, 2) + '\n';

// What a stored section holds besides its check date: the text, or for a copyrighted work only the reference.
const sectionBody = (s) =>
  s.referenceOnly === true
    ? { referenceOnly: true, url: s.url, note: s.note, flags: s.flags }
    : { text: s.text, flags: s.flags };

const readStored = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8').replace(/\r/g, '')) : null);

function writeIfChanged(file, content) {
  const before = existsSync(file) ? readFileSync(file, 'utf8').replace(/\r/g, '') : null;
  if (before === content) return false;
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content);
  return true;
}

function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/* ═══════════════════ main ═══════════════════ */

async function main(argv) {
  const check = argv.includes('--check');
  const extra = argv.filter((a) => a !== '--check');
  if (extra.length) throw new Error(`unknown argument: ${extra.join(' ')} (use --check or no argument)`);

  const { CITES, SOURCES } = await import(pathToFileURL(path.join(ROOT, 'src/content/questions.js')).href);
  const registryFile = path.join(SOURCES_DIR, 'registry.json');
  const storedRegistry = readStored(registryFile) ?? {};

  // Requested locators come from CITES, per source id, and from the ANCHORS table in the copy module: every
  // anchor that names a section of a registered source is requested too (ACC-01).
  const { ANCHORS } = await import(pathToFileURL(path.join(ROOT, 'src/content/copy.js')).href);
  const wanted = {};
  for (const [, c] of Object.entries(CITES)) (wanted[c.src] ??= new Set()).add(c.loc);
  for (const [id, a] of Object.entries(ANCHORS)) {
    for (const anchor of a.anchors) {
      const at = parseAnchor(anchor);
      if (!at) throw new Error(`ANCHORS ${id}: "${anchor}" is not a recognised source and section`);
      if (at.src) (wanted[at.src] ??= new Set()).add(at.loc);
    }
  }

  const problems = [];
  const lines = [];
  const date = today();
  const newRegistry = {};
  const newExtracts = {};

  // Manual records (copyrighted sources, reference only) are kept as they are.
  for (const [id, entry] of Object.entries(storedRegistry)) if (entry && entry.manual === true && wanted[id]) newRegistry[id] = entry;

  const dir = mkdtempSync(path.join(tmpdir(), 'ppp-sources-'));
  const downloads = new Map();
  try {
    for (const id of Object.keys(wanted).sort()) {
      if (newRegistry[id]) continue;
      safeId(id);
      const spec = SOURCE_SPECS[id];
      if (!spec) {
        problems.push(`FAIL ${id} - no pinned source is defined for this id`);
        continue;
      }
      const sourceDef = SOURCES[id];
      if (!sourceDef) {
        problems.push(`FAIL ${id} - SOURCES in questions.js has no entry for this id`);
        continue;
      }
      const locs = [...wanted[id]].sort();
      let dl;
      try {
        // wcf, hc and dort share one file; it is downloaded once.
        if (!downloads.has(spec.url)) downloads.set(spec.url, await download(id, spec, dir));
        dl = downloads.get(spec.url);
      } catch (err) {
        problems.push(`FAIL ${id} - ${err.message}`);
        continue;
      }
      const result = EXTRACTORS[spec.extractor](dl.text);
      problems.push(...checkExtraction(id, result, locs));
      for (const ch of result.stats.irregular ?? []) lines.push(`NOTE ${id} chapter ${ch} cannot be split into sections (OCR numbering), so none of its sections can be cited`);

      const oldReg = storedRegistry[id];
      if (check && oldReg && oldReg.rawSha256 !== dl.rawSha256) lines.push(`HASH CHANGED ${id}`);

      const keep = oldReg && oldReg.rawSha256 === dl.rawSha256;
      newRegistry[id] = {
        work: spec.work,
        edition: spec.edition,
        translator: spec.translator,
        year: spec.year,
        rights: spec.rights,
        url: spec.url,
        retrievedOn: keep && oldReg.retrievedOn ? oldReg.retrievedOn : date,
        rawSha256: dl.rawSha256,
        rawBytes: dl.rawBytes,
        extractor: spec.extractor,
        label: sourceDef.label,
        suffix: sourceDef.suffix,
        fold: FOLD_NAME,
        notes: spec.notes,
      };

      const storedExtract = readStored(path.join(SOURCES_DIR, 'extracts', `${safeId(id)}.json`));
      const out = { source: id, sections: {} };
      for (const loc of locs) {
        const fresh = result.sections.get(loc);
        const old = storedExtract?.sections?.[loc];
        if (!fresh) {
          lines.push(`MISSING ${id} ${loc}`);
          continue;
        }
        const same = old && JSON.stringify(sortKeys(sectionBody(old))) === JSON.stringify(sortKeys(sectionBody(fresh)));
        if (check) {
          if (!old) lines.push(`MISSING ${id} ${loc}`);
          else lines.push(`${same ? 'OK' : 'DIFF'} ${id} ${loc}`);
        }
        out.sections[loc] = { ...sectionBody(fresh), checkedOn: same ? old.checkedOn : date };
      }
      newExtracts[id] = out;
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  for (const l of lines) console.log(l);
  if (check) {
    for (const l of lines) if (l.startsWith('DIFF') || l.startsWith('MISSING')) problems.push(l);
  } else if (problems.length === 0) {
    if (writeIfChanged(registryFile, serialize(newRegistry))) console.log('wrote sources/registry.json');
    for (const id of Object.keys(newExtracts).sort()) {
      const file = path.join(SOURCES_DIR, 'extracts', `${safeId(id)}.json`);
      if (writeIfChanged(file, serialize(newExtracts[id]))) console.log(`wrote sources/extracts/${id}.json`);
    }
    console.log('sources are up to date');
  }

  const seen = new Set();
  for (const p of problems) {
    if (seen.has(p)) continue;
    seen.add(p);
    console.error(p);
  }
  if (problems.length) process.exitCode = 1;
}

const isMain = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main(process.argv.slice(2)).catch((err) => {
    console.error(`ERROR ${err.message}`);
    process.exitCode = 1;
  });
}
