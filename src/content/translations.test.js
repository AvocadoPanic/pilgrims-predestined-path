import { describe, it, expect } from 'vitest';
import { TRANSLATION_IDS, DEFAULT_TRANSLATION, TRANSLATIONS, NET_LINK, isTranslation, verseText } from './translations.js';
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
