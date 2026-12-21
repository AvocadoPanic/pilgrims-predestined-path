import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TRANSLATION_IDS, DEFAULT_TRANSLATION, TRANSLATIONS, NET_LINK, READERS, READER_HOSTS, NOTICES, CREDIT_LINKS, ESV_LINK, isTranslation, verseText, readLink } from './translations.js';
import { BOOKS } from './verses/books.js';
import { CITES } from './questions.js';
import { verses as bsb } from './verses/bsb.js';
import { verses as net } from './verses/net.js';

describe('the translation registry (BIB-02, D-06, D-21)', () => {
  it('lists bsb, kjv and net in picker order and defaults to net', () => {
    expect(TRANSLATION_IDS).toEqual(['bsb', 'kjv', 'net']);
    expect(DEFAULT_TRANSLATION).toBe('net');
  });

  it('names each translation and its abbreviation', () => {
    expect(TRANSLATIONS.bsb).toEqual({ id: 'bsb', abbr: 'BSB', name: 'Berean Standard Bible' });
    expect(TRANSLATIONS.kjv).toEqual({ id: 'kjv', abbr: 'KJV', name: 'King James Version' });
    expect(TRANSLATIONS.net).toEqual({ id: 'net', abbr: 'NET', name: 'NET Bible' });
    expect(Object.keys(TRANSLATIONS)).toEqual(TRANSLATION_IDS);
  });

  it('never calls the NET the New English Translation, and has no ESV entry', () => {
    expect(JSON.stringify(TRANSLATIONS)).not.toMatch(/New English/i);
    expect('esv' in TRANSLATIONS).toBe(false);
    expect(JSON.stringify(TRANSLATIONS)).not.toMatch(/esv/i);
  });

  it('links the NET label to netbible.org', () => {
    expect(NET_LINK).toBe('https://netbible.org');
  });

  it('isTranslation accepts the three ids and nothing else', () => {
    for (const id of TRANSLATION_IDS) expect(isTranslation(id), id).toBe(true);
    for (const bad of ['esv', 'NET', ' net', '', undefined, null, 3, 'toString', '__proto__', 'constructor']) {
      expect(isTranslation(bad), String(bad)).toBe(false);
    }
  });
});

describe('verseText', () => {
  const loc = 'Romans 9:22';

  it('returns the stored string, unchanged, for a known translation and reference', () => {
    expect(verseText('bsb', loc)).toBe(bsb[loc]);
    expect(verseText('net', loc)).toBe(net[loc]);
    expect(typeof verseText('kjv', loc)).toBe('string');
    expect(verseText('kjv', loc)).not.toBe(verseText('net', loc));
  });

  it('returns null for an unknown id, an unknown reference or a non-string reference', () => {
    expect(verseText('esv', loc)).toBeNull();
    expect(verseText('toString', loc)).toBeNull();
    expect(verseText('net', 'Hezekiah 1:1')).toBeNull();
    expect(verseText('net', 'toString')).toBeNull();
    expect(verseText('net', '__proto__')).toBeNull();
    expect(verseText('net', undefined)).toBeNull();
  });
});

describe('readLink: the Read in context chapter links (BIB-02, D-08, D-22, T-07-17)', () => {
  const REFS = [...new Set(Object.values(CITES).filter((c) => c.src === 'bsb').map((c) => c.loc))];
  const SHAPE = {
    bsb: /^https:\/\/biblehub\.com\/bsb\/[a-z0-9_]+\/[1-9]\d*\.htm$/,
    kjv: /^https:\/\/ebible\.org\/kjv\/[0-9A-Z]{3}\d{2,3}\.htm$/,
    net: /^https:\/\/netbible\.org\/bible\/[A-Za-z0-9+]+\+[1-9]\d*$/,
  };

  it('the table covers exactly the 28 books of the 99 references, and each book has a USFM code', () => {
    expect(Object.keys(READERS).sort()).toEqual(Object.keys(BOOKS).sort());
    expect(Object.keys(READERS)).toHaveLength(28);
    expect(REFS).toHaveLength(99);
  });

  it('the table and the hosts have no esv key (D-21)', () => {
    expect(Object.keys(READER_HOSTS)).toEqual(['bsb', 'kjv', 'net']);
    expect(JSON.stringify(READERS)).not.toMatch(/esv/i);
    expect(readLink('esv', 'Romans 9:22')).toBeNull();
  });

  for (const id of TRANSLATION_IDS) {
    it(`${id}: every one of the 99 references gives a link of the right shape on ${READER_HOSTS[id]}`, () => {
      const bad = REFS.filter((loc) => {
        const url = readLink(id, loc);
        return typeof url !== 'string' || !SHAPE[id].test(url) || new URL(url).host !== READER_HOSTS[id];
      });
      expect(bad).toEqual([]);
    });
  }

  it('Romans 9:22 links to chapter 9 on each reader', () => {
    expect(readLink('bsb', 'Romans 9:22')).toBe('https://biblehub.com/bsb/romans/9.htm');
    expect(readLink('kjv', 'Romans 9:22')).toBe('https://ebible.org/kjv/ROM09.htm');
    expect(readLink('net', 'Romans 9:22')).toBe('https://netbible.org/bible/Romans+9');
  });

  it('1 Timothy 2:4 keeps the leading number: 1_timothy, 1TI02, 1+Timothy', () => {
    expect(readLink('bsb', '1 Timothy 2:4')).toBe('https://biblehub.com/bsb/1_timothy/2.htm');
    expect(readLink('kjv', '1 Timothy 2:4')).toBe('https://ebible.org/kjv/1TI02.htm');
    expect(readLink('net', '1 Timothy 2:4')).toBe('https://netbible.org/bible/1+Timothy+2');
  });

  it('a Psalm uses psalms, a three-digit KJV chapter and Psalms on the NET', () => {
    expect(readLink('bsb', 'Psalm 23:4')).toBe('https://biblehub.com/bsb/psalms/23.htm');
    expect(readLink('kjv', 'Psalm 23:4')).toBe('https://ebible.org/kjv/PSA023.htm');
    expect(readLink('net', 'Psalm 23:4')).toBe('https://netbible.org/bible/Psalms+23');
    expect(readLink('kjv', 'Psalm 110:3')).toBe('https://ebible.org/kjv/PSA110.htm');
  });

  it('Ezekiel uses the code EZK on the KJV reader', () => {
    expect(readLink('kjv', 'Ezekiel 33:11')).toBe('https://ebible.org/kjv/EZK33.htm');
    expect(readLink('bsb', 'Ezekiel 33:11')).toBe('https://biblehub.com/bsb/ezekiel/33.htm');
    expect(readLink('net', 'Ezekiel 33:11')).toBe('https://netbible.org/bible/Ezekiel+33');
  });

  it('gives no link for an unknown id, an unknown book, chapter 0 or a non-numeric chapter', () => {
    for (const id of ['esv', 'ESV', 'toString', '__proto__', '', undefined, null, 3]) expect(readLink(id, 'Romans 9:22'), String(id)).toBeNull();
    for (const loc of ['Hezekiah 1:1', 'toString 9:22', '__proto__ 9:22', 'constructor 9:22', 'Romans 0:1', 'Romans x:1', 'Romans -1:1', 'Romans 09:1', 'Romans', '9:22', '', undefined, null, 9]) {
      for (const id of TRANSLATION_IDS) expect(readLink(id, loc), id + ' ' + String(loc)).toBeNull();
    }
  });

  it('puts no part of the reference into the link except a validated chapter number and table entries', () => {
    const url = readLink('net', 'Romans 9:22');
    expect(url).not.toMatch(/22/);
    expect(readLink('bsb', 'Romans 9:22" onmouseover="x')).toBeNull();
    expect(readLink('net', 'Romans 9:22/../../evil')).toBeNull();
  });
});

// The credits panel's text (BIB-03, D-07 as amended by D-21, D-22, D-23). The expected strings are written out here on
// purpose: they are the publishers' wording (07-RESEARCH Item 2) and a change to them is a decision, not a refactor.
const here = (rel) => fileURLToPath(new URL(rel, import.meta.url));

describe('NOTICES, CREDIT_LINKS and ESV_LINK (BIB-03, D-07, D-21, D-22, D-23)', () => {
  it('holds one notice per translation, in picker order, verbatim', () => {
    expect(Object.keys(NOTICES)).toEqual(TRANSLATION_IDS);
    expect(NOTICES.bsb).toBe("The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain.");
    expect(NOTICES.kjv).toBe('King James Version (1769 text). Public domain in the United States and most of the world. In the United Kingdom the Authorized Version is under Crown letters patent administered by Cambridge University Press. Text courtesy of the Crosswire Bible Society and eBible.org.');
    expect(NOTICES.net).toBe('Scripture quoted by permission. Quotations designated (NET) are from the NET Bible\u00AE copyright \u00A91996, 2019 by Biblical Studies Press, L.L.C. http://netbible.com All rights reserved');
  });

  it('keeps the UK Crown patent sentence in the KJV notice and the registered and copyright signs in the NET notice', () => {
    expect(NOTICES.kjv).toContain('In the United Kingdom the Authorized Version is under Crown letters patent administered by Cambridge University Press.');
    expect(NOTICES.net).toContain('NET Bible\u00AE');
    expect(NOTICES.net).toContain('\u00A91996, 2019');
  });

  it('has no notice that is empty, and no notice outside the three translations', () => {
    for (const id of TRANSLATION_IDS) expect(NOTICES[id].trim().length, id).toBeGreaterThan(0);
    expect(Object.keys(CREDIT_LINKS)).toEqual(TRANSLATION_IDS);
  });

  it('gives each translation its link rows, berean.bible staying with the BSB (D-22)', () => {
    expect(CREDIT_LINKS).toEqual({
      bsb: [{ text: 'berean.bible', href: 'https://berean.bible' }],
      kjv: [{ text: 'ebible.org', href: 'https://ebible.org/kjv/' }],
      net: [
        { text: 'netbible.org', href: 'https://netbible.org' },
        { text: 'netbible.com', href: 'https://netbible.com' },
      ],
    });
    for (const id of TRANSLATION_IDS) expect(CREDIT_LINKS[id].length, id).toBeGreaterThanOrEqual(1);
  });

  it('links the NET row to the same address as the NET label (BIB-04)', () => {
    expect(CREDIT_LINKS.net[0].href).toBe(NET_LINK);
  });

  it('is the esv.org home page, the one ESV address in the module (D-23)', () => {
    expect(ESV_LINK).toBe('https://www.esv.org/');
    const text = readFileSync(here('./translations.js'), 'utf8');
    expect(text.match(/esv\.org/gi)).toHaveLength(1);
  });
});

describe('no ESV text, notice, option or fetch step anywhere (D-21, T-07-23)', () => {
  it('has no esv id, no ESV notice and no ESV credit row', () => {
    expect(TRANSLATION_IDS).not.toContain('esv');
    expect('esv' in NOTICES).toBe(false);
    expect('esv' in CREDIT_LINKS).toBe(false);
    expect(JSON.stringify(NOTICES)).not.toMatch(/esv|crossway/i);
    expect(JSON.stringify(CREDIT_LINKS)).not.toMatch(/esv|crossway/i);
  });

  it('has no ESV verse store: no src/content/verses file is named for it', () => {
    expect(existsSync(here('./verses/esv.js'))).toBe(false);
    expect(readdirSync(here('./verses/')).filter((f) => /esv/i.test(f))).toEqual([]);
  });

  it('keeps the verse fetch script off the Crossway host and free of an Authorization header', () => {
    const text = readFileSync(here('../../scripts/fetch-verses.mjs'), 'utf8');
    expect(text).not.toMatch(/esv\.org/i);
    expect(text).not.toMatch(/crossway/i);
    // A header is a key in a headers object; the script's own comment names the word, so the check looks for the key.
    expect(text).not.toMatch(/['"]?authorization['"]?\s*:/i);
    const headerObjects = [...text.matchAll(/headers:\s*\{([^}]*)\}/g)].map((m) => m[1]);
    expect(headerObjects.length).toBeGreaterThan(0);
    for (const h of headerObjects) expect(h.replace(/\s/g, ''), h).toBe("'User-Agent':USER_AGENT");
  });
});
