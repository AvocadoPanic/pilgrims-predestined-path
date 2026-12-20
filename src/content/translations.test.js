import { describe, it, expect } from 'vitest';
import { TRANSLATION_IDS, DEFAULT_TRANSLATION, TRANSLATIONS, NET_LINK, READERS, READER_HOSTS, isTranslation, verseText, readLink } from './translations.js';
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
