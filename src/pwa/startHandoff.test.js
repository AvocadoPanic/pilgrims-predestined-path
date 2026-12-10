import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { saveStartHandoff, clearStartHandoff, consumeStartHandoff, handoffStart } from './startHandoff.js';

const KEY = 'ppp:start-after-update';

const memoryStorage = () => {
  const m = new Map();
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

describe('start handoff', () => {
  it('returns the saved pilgrim count once and nothing the second time', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3 }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 61000)).toEqual({ numP: 3, quiz: true });
    expect(consumeStartHandoff(s, () => 61000)).toBeNull();
  });

  it('stores under the ppp: key and removes it on read', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 2 }, s, () => 1000);
    expect(s.raw.has(KEY)).toBe(true);
    consumeStartHandoff(s, () => 2000);
    expect(s.raw.has(KEY)).toBe(false);
  });

  it('removes the key even when the value is rejected', () => {
    const s = memoryStorage();
    s.setItem(KEY, 'not json');
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
    expect(s.raw.has(KEY)).toBe(false);
  });

  it('ignores an entry older than 2 minutes', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 4 }, s, () => 0);
    expect(consumeStartHandoff(s, () => 2 * 60 * 1000 + 1)).toBeNull();
  });

  it('accepts an entry exactly 2 minutes old', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 4 }, s, () => 0);
    expect(consumeStartHandoff(s, () => 2 * 60 * 1000)).toEqual({ numP: 4, quiz: true });
  });

  it('ignores unparseable JSON', () => {
    const s = memoryStorage();
    s.setItem(KEY, '{oops');
    expect(consumeStartHandoff(s, () => 1000)).toBeNull();
  });

  it('ignores an entry with a missing or non-number at', () => {
    const s = memoryStorage();
    s.setItem(KEY, JSON.stringify({ settings: { numP: 3 } }));
    expect(consumeStartHandoff(s, () => 1000)).toBeNull();
    s.setItem(KEY, JSON.stringify({ at: '1000', settings: { numP: 3 } }));
    expect(consumeStartHandoff(s, () => 1000)).toBeNull();
  });

  it.each([[1], [5], ['3'], [undefined], [null]])('ignores numP %s', (numP) => {
    const s = memoryStorage();
    saveStartHandoff({ numP }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 1000)).toBeNull();
  });

  it('ignores an entry with no settings object', () => {
    const s = memoryStorage();
    s.setItem(KEY, JSON.stringify({ at: 1000 }));
    expect(consumeStartHandoff(s, () => 1000)).toBeNull();
  });

  it('clearStartHandoff removes a saved entry', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3 }, s, () => 1000);
    clearStartHandoff(s);
    expect(s.raw.has(KEY)).toBe(false);
  });

  it('never throws when storage is unavailable (private mode)', () => {
    const s = throwingStorage();
    expect(() => saveStartHandoff({ numP: 3 }, s, () => 1000)).not.toThrow();
    expect(() => clearStartHandoff(s)).not.toThrow();
    expect(consumeStartHandoff(s, () => 1000)).toBeNull();
  });
});

describe('start handoff with the default storage', () => {
  let original;

  beforeEach(() => {
    original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  });

  afterEach(() => {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original);
    else delete globalThis.sessionStorage;
  });

  const stubSessionStorage = (get) => {
    Object.defineProperty(globalThis, 'sessionStorage', { get, configurable: true });
  };

  it('never throws when reading sessionStorage itself throws (storage blocked)', () => {
    stubSessionStorage(() => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    });
    expect(() => saveStartHandoff({ numP: 3 })).not.toThrow();
    expect(() => clearStartHandoff()).not.toThrow();
    expect(() => consumeStartHandoff()).not.toThrow();
    expect(consumeStartHandoff()).toBeNull();
  });

  it('defaults to globalThis.sessionStorage when it can be read', () => {
    const s = memoryStorage();
    stubSessionStorage(() => s);
    saveStartHandoff({ numP: 3 });
    expect(consumeStartHandoff()).toEqual({ numP: 3, quiz: true });
    saveStartHandoff({ numP: 4 });
    clearStartHandoff();
    expect(consumeStartHandoff()).toBeNull();
  });

  it('returns null and never throws when there is no sessionStorage', () => {
    stubSessionStorage(() => undefined);
    expect(() => saveStartHandoff({ numP: 3 })).not.toThrow();
    expect(() => clearStartHandoff()).not.toThrow();
    expect(() => consumeStartHandoff()).not.toThrow();
    expect(consumeStartHandoff()).toBeNull();
  });
});

describe('start handoff with a seed', () => {
  it('returns the saved seed with the count once and nothing the second time', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, seed: '226K78' }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, seed: '226K78', quiz: true });
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
  });

  it.each([[' 226k78 '], ['226k78'], ['226K78']])('returns the seed %j trimmed and upper-case', (seed) => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, seed }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, seed: '226K78', quiz: true });
  });

  it.each([['4F2A'], ['0F2A9K'], [123], [null], [{}], ['x'.repeat(10000)], ['<b>x</b>'], ['']])(
    'drops the bad seed %j and still returns the count',
    (seed) => {
      const s = memoryStorage();
      saveStartHandoff({ numP: 3, seed }, s, () => 1000);
      const got = consumeStartHandoff(s, () => 2000);
      expect(got).toEqual({ numP: 3, quiz: true });
      expect('seed' in got).toBe(false);
    },
  );

  it('still returns exactly the count for an old entry with no seed', () => {
    const s = memoryStorage();
    s.setItem(KEY, JSON.stringify({ at: 1000, settings: { numP: 3 } }));
    const got = consumeStartHandoff(s, () => 2000);
    expect(got).toEqual({ numP: 3, quiz: true });
    expect('seed' in got).toBe(false);
  });

  it('keeps every rejection: a good seed does not rescue a bad count or an old entry', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 5, seed: '226K78' }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
    saveStartHandoff({ numP: 3, seed: '226K78' }, s, () => 0);
    expect(consumeStartHandoff(s, () => 2 * 60 * 1000 + 1)).toBeNull();
    s.setItem(KEY, JSON.stringify({ at: 1000, settings: { seed: '226K78' } }));
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
  });
});

describe('Quiz mode in the handoff (QUIZ-01, QUIZ-06, D-14)', () => {
  it('reads a saved { numP, quiz: true } back with the flag on, once', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, quiz: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, quiz: true });
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
  });

  it('reads a saved { numP, quiz: false } back as an explicit off', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, quiz: false }, s, () => 1000);
    const got = consumeStartHandoff(s, () => 2000);
    expect(got).toEqual({ numP: 3, quiz: false });
    expect(got.quiz).toBe(false);
  });

  it('reads the count, the seed and the flag together', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, seed: '226K78', quiz: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, seed: '226K78', quiz: true });
    saveStartHandoff({ numP: 3, seed: '226K78', quiz: false }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, seed: '226K78', quiz: false });
  });

  it('keeps the flag when the seed is bad and dropped', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, seed: '0F2A9K', quiz: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, quiz: true });
    saveStartHandoff({ numP: 3, seed: '0F2A9K', quiz: false }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, quiz: false });
  });

  // Only the exact boolean false turns Quiz mode off: another project on the shared origin may have written the value.
  it.each([['false'], [0], [{}], [null], [[false]], ['no'], ['off'], [''], ['true'], [1], [[true]], ['yes']])(
    'reads quiz %j back as on (only an exact false turns it off)',
    (quiz) => {
      const s = memoryStorage();
      saveStartHandoff({ numP: 3, quiz }, s, () => 1000);
      expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, quiz: true });
    },
  );

  it.each([['false'], [0], [{}], [null]])('reads quiz %j with a good seed as the seed result with Quiz mode on', (quiz) => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 4, seed: '226K78', quiz }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 4, seed: '226K78', quiz: true });
  });

  it('reads an absent quiz key (a handoff written by an older build) as on', () => {
    const s = memoryStorage();
    s.setItem(KEY, JSON.stringify({ at: 1000, settings: { numP: 3 } }));
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, quiz: true });
  });

  it('does not let a quiz flag rescue a bad count or an old entry', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 5, quiz: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
    saveStartHandoff({ numP: 3, quiz: false }, s, () => 0);
    expect(consumeStartHandoff(s, () => 2 * 60 * 1000 + 1)).toBeNull();
  });

  it('removes the key on the first read, so a second read of a quiz handoff returns nothing', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 2, quiz: true }, s, () => 1000);
    consumeStartHandoff(s, () => 2000);
    expect(s.raw.has(KEY)).toBe(false);
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
  });
});

describe('Large text in the handoff (LAY-03, D-18)', () => {
  it('reads a saved { numP, large: true } back with the flag, once', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, large: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, quiz: true, large: true });
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
  });

  it('reads the count, Quiz mode and Large text together', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, quiz: true, large: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, quiz: true, large: true });
  });

  it('reads the count, the seed and Large text together', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, seed: '226K78', large: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, seed: '226K78', quiz: true, large: true });
  });

  it('reads the count, the seed, Quiz mode and Large text together', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 4, seed: '226K78', quiz: true, large: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 4, seed: '226K78', quiz: true, large: true });
  });

  it('keeps Large text when the seed is bad and dropped', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, seed: '0F2A9K', large: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toEqual({ numP: 3, quiz: true, large: true });
  });

  // Another project on the shared origin may have written the value, so only the boolean true counts.
  it.each([
    ['the string true', 'true'],
    ['the number 1', 1],
    ['an object', {}],
    ['the string on', 'on'],
    ['null', null],
    ['false', false],
  ])('reads large as %s back with no large key', (_name, large) => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 3, large }, s, () => 1000);
    const got = consumeStartHandoff(s, () => 2000);
    expect(got).toEqual({ numP: 3, quiz: true });
    expect('large' in got).toBe(false);
  });

  it.each([['true'], [1], [{}], ['on'], [null], [false]])('reads large %j with a good seed and Quiz mode as those alone', (large) => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 4, seed: '226K78', quiz: true, large }, s, () => 1000);
    const got = consumeStartHandoff(s, () => 2000);
    expect(got).toEqual({ numP: 4, seed: '226K78', quiz: true });
    expect('large' in got).toBe(false);
  });

  it('reads an old-format { numP: 3 } with no large key', () => {
    const s = memoryStorage();
    s.setItem(KEY, JSON.stringify({ at: 1000, settings: { numP: 3 } }));
    const got = consumeStartHandoff(s, () => 2000);
    expect(got).toEqual({ numP: 3, quiz: true });
    expect('large' in got).toBe(false);
  });

  it('does not let a true Large text flag rescue a bad count, a missing settings object or an old entry', () => {
    const s = memoryStorage();
    saveStartHandoff({ numP: 5, large: true }, s, () => 1000);
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
    s.setItem(KEY, JSON.stringify({ at: 1000, large: true }));
    expect(consumeStartHandoff(s, () => 2000)).toBeNull();
    saveStartHandoff({ numP: 3, large: true }, s, () => 0);
    expect(consumeStartHandoff(s, () => 2 * 60 * 1000 + 1)).toBeNull();
  });
});

describe('handoffStart maps a handoff to begin arguments (QUIZ-01, D-14)', () => {
  it('uses the handoff seed and flag', () => {
    expect(handoffStart({ numP: 4, seed: 'ABCDEF', quiz: true }, null)).toEqual({ numP: 4, code: 'ABCDEF', quiz: true, large: false });
    expect(handoffStart({ numP: 4, seed: 'ABCDEF', quiz: false }, null)).toEqual({ numP: 4, code: 'ABCDEF', quiz: false, large: false });
  });

  it('falls back to the page seed and starts with Quiz mode on when the handoff has no quiz key', () => {
    expect(handoffStart({ numP: 2 }, '226K78')).toEqual({ numP: 2, code: '226K78', quiz: true, large: false });
  });

  it('prefers the handoff seed over the page seed', () => {
    expect(handoffStart({ numP: 3, seed: 'ABCDEF' }, '226K78')).toEqual({ numP: 3, code: 'ABCDEF', quiz: true, large: false });
  });

  it('maps an exact false to off and every other value to on', () => {
    expect(handoffStart({ numP: 3, quiz: false }, null).quiz).toBe(false);
    for (const quiz of ['false', 0, {}, null, undefined, true, 'true', 1]) {
      expect(handoffStart({ numP: 3, quiz }, null).quiz).toBe(true);
    }
  });

  it('turns Large text on for a handoff with large true (LAY-03)', () => {
    expect(handoffStart({ numP: 2, large: true }, null).large).toBe(true);
    expect(handoffStart({ numP: 2, quiz: true, large: true }, null)).toEqual({ numP: 2, code: null, quiz: true, large: true });
  });

  it('leaves Large text off for a handoff with no large key (LAY-03)', () => {
    expect(handoffStart({ numP: 2 }, null).large).toBe(false);
  });

  it.each([['true'], [1], [{}], ['on'], [null], [false]])('maps a Large text flag of %j to false', (large) => {
    expect(handoffStart({ numP: 3, large }, null).large).toBe(false);
  });
});
