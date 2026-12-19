import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createTranslationStore, TRANSLATION_KEY } from './translationStore.js';
import { TRANSLATION_IDS, DEFAULT_TRANSLATION } from '../content/translations.js';

const memoryStorage = (initial = {}) => {
  const m = new Map(Object.entries(initial));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => {
      m.set(k, String(v));
    },
    removeItem: (k) => {
      m.delete(k);
    },
    raw: m,
  };
};

const throwingStorage = () => ({
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
});

// A storage that reads but refuses writes, as a full quota would.
const fullStorage = (initial = {}) => {
  const s = memoryStorage(initial);
  s.setItem = () => {
    throw new DOMException('quota', 'QuotaExceededError');
  };
  return s;
};

describe('translation store: the remembered Bible translation (D-09, BIB-05)', () => {
  it('keeps the pick under ppp:translation, a key in the project namespace, and the default is the NET', () => {
    expect(TRANSLATION_KEY).toBe('ppp:translation');
    expect(DEFAULT_TRANSLATION).toBe('net');
  });

  it('reads the default when nothing is stored', () => {
    expect(createTranslationStore({ storage: memoryStorage() }).readTranslation()).toBe('net');
  });

  it.each(TRANSLATION_IDS)('reads the exact stored id %j back', (id) => {
    expect(createTranslationStore({ storage: memoryStorage({ [TRANSLATION_KEY]: id }) }).readTranslation()).toBe(id);
  });

  it.each(['bsb', 'kjv'])('writes %j under ppp:translation and a later store reads it (a reload)', (id) => {
    const storage = memoryStorage();
    createTranslationStore({ storage }).writeTranslation(id);
    expect(storage.raw.get(TRANSLATION_KEY)).toBe(id);
    expect(createTranslationStore({ storage }).readTranslation()).toBe(id);
  });

  it('never writes the default: picking the NET stores nothing and clears an earlier pick', () => {
    const storage = memoryStorage();
    const s = createTranslationStore({ storage });
    s.writeTranslation('net');
    expect(storage.raw.size).toBe(0);
    expect(s.readTranslation()).toBe('net');
    s.writeTranslation('kjv');
    expect(storage.raw.get(TRANSLATION_KEY)).toBe('kjv');
    s.writeTranslation('net');
    expect(storage.raw.has(TRANSLATION_KEY)).toBe(false);
    expect(createTranslationStore({ storage }).readTranslation()).toBe('net');
  });

  // Edge BIB-05 boundary and encoding: only the three exact strings mean anything.
  it.each(['esv', 'ESV', 'BSB', 'KJV', 'NET', 'Net', ' net', 'net ', 'net\n', 'bsb,kjv', '', '0', '1', '{"id":"net"}', '"kjv"', 'ultra', 'toString', '__proto__', 'constructor', 'hasOwnProperty'])(
    'reads the default for the stored value %j',
    (v) => {
      expect(createTranslationStore({ storage: memoryStorage({ [TRANSLATION_KEY]: v }) }).readTranslation()).toBe('net');
    },
  );

  it('reads the default when the stored value is missing or empty', () => {
    expect(createTranslationStore({ storage: memoryStorage({}) }).readTranslation()).toBe('net');
    expect(createTranslationStore({ storage: memoryStorage({ [TRANSLATION_KEY]: '' }) }).readTranslation()).toBe('net');
  });

  it('stores nothing for a write outside the three ids', () => {
    const storage = memoryStorage();
    const s = createTranslationStore({ storage });
    for (const bad of ['esv', 'BSB', ' net', '', null, undefined, 7, true, { id: 'kjv' }, ['kjv'], 'toString', '__proto__']) s.writeTranslation(bad);
    expect(storage.raw.size).toBe(0);
    expect(s.readTranslation()).toBe('net');
  });

  it('a rejected write leaves the earlier pick in place', () => {
    const storage = memoryStorage();
    const s = createTranslationStore({ storage });
    s.writeTranslation('kjv');
    s.writeTranslation('esv');
    expect(storage.raw.get(TRANSLATION_KEY)).toBe('kjv');
    expect(s.readTranslation()).toBe('kjv');
  });

  it('writes nothing but the one key', () => {
    const storage = memoryStorage();
    const s = createTranslationStore({ storage });
    s.writeTranslation('bsb');
    s.writeTranslation('kjv');
    expect([...storage.raw.keys()]).toEqual([TRANSLATION_KEY]);
  });

  it('never throws when every storage call throws, reads the default, and keeps the pick for the visit', () => {
    const s = createTranslationStore({ storage: throwingStorage() });
    expect(() => s.readTranslation()).not.toThrow();
    expect(s.readTranslation()).toBe('net');
    expect(() => s.writeTranslation('kjv')).not.toThrow();
    expect(s.readTranslation()).toBe('kjv');
    s.writeTranslation('bsb');
    expect(s.readTranslation()).toBe('bsb');
    s.writeTranslation('net');
    expect(s.readTranslation()).toBe('net');
  });

  it('keeps the pick for the visit when a write fails on a full storage', () => {
    const s = createTranslationStore({ storage: fullStorage() });
    expect(() => s.writeTranslation('bsb')).not.toThrow();
    expect(s.readTranslation()).toBe('bsb');
  });

  it('works in memory when there is no storage at all', () => {
    const s = createTranslationStore({ storage: null });
    expect(s.readTranslation()).toBe('net');
    s.writeTranslation('kjv');
    expect(s.readTranslation()).toBe('kjv');
  });

  it('loads in Node, where the default storage is absent, and works in memory', () => {
    const s = createTranslationStore();
    expect(s.readTranslation()).toBe('net');
    s.writeTranslation('bsb');
    expect(s.readTranslation()).toBe('bsb');
  });

  // Edge BIB-05 precision: nothing numeric is ever read from storage, so there is no value to round or overflow.
  it('never parses a stored value: the module text has no JSON.parse, Number( or parseInt', () => {
    const text = readFileSync(fileURLToPath(new URL('./translationStore.js', import.meta.url)), 'utf8');
    expect(text.includes('JSON.parse')).toBe(false);
    expect(text.includes('Number(')).toBe(false);
    expect(text.includes('parseInt')).toBe(false);
    expect(text.includes('parseFloat')).toBe(false);
  });
});
