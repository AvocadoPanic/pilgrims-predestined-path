import { describe, it, expect } from 'vitest';
import { createSettingsStore, SOUND_KEY } from './settingsStore.js';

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

describe('settings store: the remembered mute (D-21)', () => {
  it('keeps the mute under ppp:sound, a key in the project namespace', () => {
    expect(SOUND_KEY).toBe('ppp:sound');
  });

  it('reads sound on when nothing is stored', () => {
    expect(createSettingsStore({ storage: memoryStorage() }).readMuted()).toBe(false);
  });

  it("reads muted only for the exact stored string 'off'", () => {
    expect(createSettingsStore({ storage: memoryStorage({ [SOUND_KEY]: 'off' }) }).readMuted()).toBe(true);
  });

  // Another project on the same origin may write this key: anything but the exact 'off' means sound on.
  it.each(['OFF', 'Off', ' off', '0', 'false', 'true', '{"muted":true}', 'on', ''])('reads sound on for the stored value %j', (v) => {
    expect(createSettingsStore({ storage: memoryStorage({ [SOUND_KEY]: v }) }).readMuted()).toBe(false);
  });

  it("writes 'off' when muted and 'on' when not, under ppp:sound", () => {
    const storage = memoryStorage();
    const s = createSettingsStore({ storage });
    s.writeMuted(true);
    expect(storage.raw.get(SOUND_KEY)).toBe('off');
    expect(s.readMuted()).toBe(true);
    s.writeMuted(false);
    expect(storage.raw.get(SOUND_KEY)).toBe('on');
    expect(s.readMuted()).toBe(false);
  });

  it('a later store on the same storage reads the choice back (a reload)', () => {
    const storage = memoryStorage();
    createSettingsStore({ storage }).writeMuted(true);
    expect(createSettingsStore({ storage }).readMuted()).toBe(true);
  });

  it('writes nothing but the one key', () => {
    const storage = memoryStorage();
    const s = createSettingsStore({ storage });
    s.writeMuted(true);
    s.writeMuted(false);
    expect([...storage.raw.keys()]).toEqual([SOUND_KEY]);
  });

  it('never throws when every storage call throws, and keeps the choice for the visit', () => {
    const s = createSettingsStore({ storage: throwingStorage() });
    expect(() => s.readMuted()).not.toThrow();
    expect(s.readMuted()).toBe(false);
    expect(() => s.writeMuted(true)).not.toThrow();
    expect(s.readMuted()).toBe(true);
    s.writeMuted(false);
    expect(s.readMuted()).toBe(false);
  });

  it('keeps the choice for the visit when a write fails on a full storage', () => {
    const s = createSettingsStore({ storage: fullStorage() });
    expect(() => s.writeMuted(true)).not.toThrow();
    expect(s.readMuted()).toBe(true);
  });

  it('works in memory when there is no storage at all', () => {
    const s = createSettingsStore({ storage: null });
    expect(s.readMuted()).toBe(false);
    s.writeMuted(true);
    expect(s.readMuted()).toBe(true);
    s.writeMuted(false);
    expect(s.readMuted()).toBe(false);
  });

  it('stores only a real boolean true as muted', () => {
    const storage = memoryStorage();
    const s = createSettingsStore({ storage });
    s.writeMuted('yes');
    expect(storage.raw.get(SOUND_KEY)).toBe('on');
    expect(s.readMuted()).toBe(false);
  });

  it('loads in Node, where the default storage is absent, and works in memory', () => {
    const s = createSettingsStore();
    expect(s.readMuted()).toBe(false);
    s.writeMuted(true);
    expect(s.readMuted()).toBe(true);
  });
});
