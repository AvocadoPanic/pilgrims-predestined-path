import { describe, it, expect } from 'vitest';
import { createNamesStore, NAMES_KEY, MAX_NAME_LENGTH, sanitizeName, tidyName, resolveNames } from './namesStore.js';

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

const BLANKS = ['', '', '', ''];
const DEFAULTS = ['Christian', 'Faithful', 'Hopeful', 'Christiana'];

describe('names store: the pilgrim names kept between visits (quick 261213-ht7)', () => {
  it('keeps the names under ppp:names, a key in the project namespace, and caps a name at 12 characters', () => {
    expect(NAMES_KEY).toBe('ppp:names');
    expect(MAX_NAME_LENGTH).toBe(12);
  });

  it('reads four blanks when nothing is stored', () => {
    expect(createNamesStore({ storage: memoryStorage() }).readNames()).toEqual(BLANKS);
  });

  it('writes under ppp:names and a later store reads the same four values (a reload)', () => {
    const storage = memoryStorage();
    createNamesStore({ storage }).writeNames(['Ann', '', 'Cy', 'Di Di']);
    expect(JSON.parse(storage.raw.get(NAMES_KEY))).toEqual(['Ann', '', 'Cy', 'Di Di']);
    expect(createNamesStore({ storage }).readNames()).toEqual(['Ann', '', 'Cy', 'Di Di']);
  });

  it('writes only the one key', () => {
    const storage = memoryStorage();
    createNamesStore({ storage }).writeNames(['Ann', '', '', '']);
    expect([...storage.raw.keys()]).toEqual([NAMES_KEY]);
  });

  // Another project on the same origin may write this key: anything that is not a short list reads as blank.
  it.each(['', 'Ann', '"Ann"', '{"0":"Ann"}', 'null', '42', 'not json', 'x'.repeat(513)])('reads four blanks from the stored value %j', (v) => {
    expect(createNamesStore({ storage: memoryStorage({ [NAMES_KEY]: v }) }).readNames()).toEqual(BLANKS);
  });

  it('turns non-string entries into blanks', () => {
    const raw = JSON.stringify([1, null, {}, ['x']]);
    expect(createNamesStore({ storage: memoryStorage({ [NAMES_KEY]: raw }) }).readNames()).toEqual(BLANKS);
  });

  it('keeps the first four entries of a longer list and pads a shorter one', () => {
    const long = JSON.stringify(['a', 'b', 'c', 'd', 'e']);
    expect(createNamesStore({ storage: memoryStorage({ [NAMES_KEY]: long }) }).readNames()).toEqual(['a', 'b', 'c', 'd']);
    const short = JSON.stringify(['a']);
    expect(createNamesStore({ storage: memoryStorage({ [NAMES_KEY]: short }) }).readNames()).toEqual(['a', '', '', '']);
  });

  it('cuts an over-long stored name to the cap, by code points so an emoji is never split', () => {
    const raw = JSON.stringify(['A'.repeat(40), '\u{1F600}'.repeat(20), '', '']);
    const read = createNamesStore({ storage: memoryStorage({ [NAMES_KEY]: raw }) }).readNames();
    expect(Array.from(read[0])).toHaveLength(MAX_NAME_LENGTH);
    expect(Array.from(read[1])).toHaveLength(MAX_NAME_LENGTH);
    expect(read[1]).toBe('\u{1F600}'.repeat(MAX_NAME_LENGTH));
    expect(read[1]).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/);
  });

  it.each(['\u202E', '\u2066', '\u200F', '\u0007', '\uFEFF', '\u202A', '\u2069', '\u007F', '\u0085'])('removes the unsafe character U+%s', (ch) => {
    expect(sanitizeName(`A${ch}n${ch}n`)).toBe('Ann');
    const raw = JSON.stringify([`A${ch}nn`, '', '', '']);
    expect(createNamesStore({ storage: memoryStorage({ [NAMES_KEY]: raw }) }).readNames()[0]).toBe('Ann');
  });

  it('removes the key when every name is blank or only spaces', () => {
    const storage = memoryStorage();
    const store = createNamesStore({ storage });
    store.writeNames(['Ann', '', '', '']);
    expect(storage.raw.has(NAMES_KEY)).toBe(true);
    store.writeNames(['', '  ', '', '   ']);
    expect(storage.raw.has(NAMES_KEY)).toBe(false);
    store.writeNames(BLANKS);
    expect(storage.raw.has(NAMES_KEY)).toBe(false);
  });

  it('cleans what it writes: the list is sanitized and capped before it is stored', () => {
    const storage = memoryStorage();
    createNamesStore({ storage }).writeNames(['B\u202Eo'.padEnd(30, 'x'), 7, null, 'ok']);
    const stored = JSON.parse(storage.raw.get(NAMES_KEY));
    expect(stored).toHaveLength(4);
    expect(Array.from(stored[0]).length).toBeLessThanOrEqual(MAX_NAME_LENGTH);
    expect(stored[0]).not.toContain('\u202E');
    expect(stored.slice(1)).toEqual(['', '', 'ok']);
  });

  it('never throws on a blocked storage, reads blanks and keeps the written names for the visit', () => {
    const store = createNamesStore({ storage: throwingStorage() });
    expect(store.readNames()).toEqual(BLANKS);
    expect(() => store.writeNames(['Ann', '', '', ''])).not.toThrow();
    expect(store.readNames()).toEqual(['Ann', '', '', '']);
  });

  it('keeps the names for the visit when storage is full', () => {
    const store = createNamesStore({ storage: fullStorage() });
    expect(() => store.writeNames(['Ann', 'Bo', '', ''])).not.toThrow();
    expect(store.readNames()).toEqual(['Ann', 'Bo', '', '']);
  });

  it('works in memory with storage null and with the Node default', () => {
    const none = createNamesStore({ storage: null });
    expect(none.readNames()).toEqual(BLANKS);
    none.writeNames(['Ann', '', '', '']);
    expect(none.readNames()).toEqual(['Ann', '', '', '']);
    const node = createNamesStore();
    expect(() => node.writeNames(['', '', '', ''])).not.toThrow();
    expect(node.readNames()).toEqual(BLANKS);
  });

  it('hands back a fresh array each read, so a caller cannot change the stored list', () => {
    const store = createNamesStore({ storage: null });
    store.writeNames(['Ann', '', '', '']);
    store.readNames()[0] = 'Mallory';
    expect(store.readNames()[0]).toBe('Ann');
  });
});

describe('names store: tidyName and resolveNames', () => {
  it('trims and collapses whitespace', () => {
    expect(tidyName('  Mary   Ann ')).toBe('Mary Ann');
    expect(tidyName('   ')).toBe('');
    // tabs and newlines are control characters, removed like the rest; a text field cannot hold them anyway
    expect(tidyName('a\tb\nc')).toBe('abc');
    expect(tidyName('a   b')).toBe('a b');
  });

  it('gives a blank for anything that is not a string', () => {
    [undefined, null, 5, {}, ['x']].forEach((v) => expect(tidyName(v)).toBe(''));
  });

  it('does not trim in sanitizeName, so a player can type the space before the next word', () => {
    expect(sanitizeName('Mary ')).toBe('Mary ');
  });

  it('gives the default for a blank or spaces-only entry and the typed name otherwise', () => {
    expect(resolveNames(['Ann', '', '   ', ' Bo '], DEFAULTS)).toEqual(['Ann', 'Faithful', 'Hopeful', 'Bo']);
  });

  it('always gives as many entries as there are defaults, and a fresh array for a non-array', () => {
    expect(resolveNames(['Ann'], DEFAULTS)).toEqual(['Ann', 'Faithful', 'Hopeful', 'Christiana']);
    [undefined, null, 'Ann', {}, 4].forEach((raw) => {
      const out = resolveNames(raw, DEFAULTS);
      expect(out).toEqual(DEFAULTS);
      expect(out).not.toBe(DEFAULTS);
    });
  });

  it('cuts a typed name to the cap', () => {
    const out = resolveNames(['M'.repeat(40)], DEFAULTS);
    expect(Array.from(out[0])).toHaveLength(MAX_NAME_LENGTH);
  });
});
