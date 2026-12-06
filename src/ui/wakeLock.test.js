import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createWakeLock } from './wakeLock.js';

// A lock the fake browser hands out: release() frees it and fires its release event; drop() is the browser letting
// go of it on its own (the tab was hidden).
function fakeSentinel() {
  const s = new EventTarget();
  s.type = 'screen';
  s.released = false;
  s.release = vi.fn(async () => {
    if (s.released) return;
    s.released = true;
    s.dispatchEvent(new Event('release'));
  });
  s.drop = () => {
    s.released = true;
    s.dispatchEvent(new Event('release'));
  };
  return s;
}

// A navigator whose wakeLock.request returns a promise the test settles: grant() resolves the oldest open request
// with a new sentinel, refuse() rejects it. auto: true grants every request at once.
function fakeNav({ auto = false } = {}) {
  const open = [];
  const sentinels = [];
  const request = vi.fn((type) => {
    if (auto) {
      const s = fakeSentinel();
      sentinels.push(s);
      return Promise.resolve(s);
    }
    return new Promise((resolve, reject) => open.push({ type, resolve, reject }));
  });
  return {
    nav: { wakeLock: { request } },
    request,
    sentinels,
    async grant() {
      const r = open.shift();
      const s = fakeSentinel();
      sentinels.push(s);
      r.resolve(s);
      await flush();
      return s;
    },
    async refuse() {
      open.shift().reject(new Error('NotAllowedError'));
      await flush();
    },
  };
}

// A document whose visibility the test sets; show() and hide() fire visibilitychange.
function fakeDoc(state = 'visible') {
  const doc = Object.assign(new EventTarget(), { visibilityState: state });
  vi.spyOn(doc, 'addEventListener');
  vi.spyOn(doc, 'removeEventListener');
  const set = (v) => {
    doc.visibilityState = v;
    doc.dispatchEvent(new Event('visibilitychange'));
  };
  return { doc, show: () => set('visible'), hide: () => set('hidden') };
}

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

describe('wake lock: one lock at a time', () => {
  it('two acquire() calls in a row make one request, and a third after it resolved makes none', async () => {
    const f = fakeNav();
    const { doc } = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc });
    w.acquire();
    w.acquire();
    expect(f.request).toHaveBeenCalledTimes(1);
    expect(f.request).toHaveBeenCalledWith('screen');
    await f.grant();
    await w.acquire();
    expect(f.request).toHaveBeenCalledTimes(1);
  });

  it('acquire() adds one visibilitychange listener however often it is called', async () => {
    const f = fakeNav({ auto: true });
    const { doc } = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc });
    await w.acquire();
    await w.acquire();
    const adds = doc.addEventListener.mock.calls.filter(([type]) => type === 'visibilitychange');
    expect(adds).toHaveLength(1);
  });
});

describe('wake lock: back after the tab was hidden', () => {
  it('after the browser drops the lock, the tab becoming visible makes a second request', async () => {
    const f = fakeNav({ auto: true });
    const v = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc: v.doc });
    await w.acquire();
    f.sentinels[0].drop();
    v.hide();
    await flush();
    expect(f.request).toHaveBeenCalledTimes(1);
    v.show();
    await flush();
    expect(f.request).toHaveBeenCalledTimes(2);
    expect(f.sentinels[1].released).toBe(false);
  });

  it('the tab becoming visible while the lock is still held makes no request', async () => {
    const f = fakeNav({ auto: true });
    const v = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc: v.doc });
    await w.acquire();
    v.show();
    await flush();
    expect(f.request).toHaveBeenCalledTimes(1);
  });

  it('acquire() while the document is hidden makes no request; becoming visible then makes one', async () => {
    const f = fakeNav({ auto: true });
    const v = fakeDoc('hidden');
    const w = createWakeLock({ nav: f.nav, doc: v.doc });
    await w.acquire();
    expect(f.request).not.toHaveBeenCalled();
    v.show();
    await flush();
    expect(f.request).toHaveBeenCalledTimes(1);
  });
});

describe('wake lock: release', () => {
  it('release() frees the held lock and removes the visibilitychange listener', async () => {
    const f = fakeNav({ auto: true });
    const v = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc: v.doc });
    await w.acquire();
    await w.release();
    expect(f.sentinels[0].release).toHaveBeenCalledTimes(1);
    expect(f.sentinels[0].released).toBe(true);
    const removes = v.doc.removeEventListener.mock.calls.filter(([type]) => type === 'visibilitychange');
    expect(removes).toHaveLength(1);
  });

  it('after release(), the tab becoming visible makes no request', async () => {
    const f = fakeNav({ auto: true });
    const v = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc: v.doc });
    await w.acquire();
    await w.release();
    v.hide();
    v.show();
    await flush();
    expect(f.request).toHaveBeenCalledTimes(1);
  });

  it('release() while a request is in flight frees that lock as soon as it resolves', async () => {
    const f = fakeNav();
    const { doc } = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc });
    w.acquire();
    await w.release();
    const late = await f.grant();
    expect(late.release).toHaveBeenCalledTimes(1);
    expect(late.released).toBe(true);
    // Nothing is held: a new acquire() asks again.
    w.acquire();
    expect(f.request).toHaveBeenCalledTimes(2);
  });

  it('release(), then acquire() again before the first request resolves, keeps that one lock and makes no second request', async () => {
    const f = fakeNav();
    const { doc } = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc });
    w.acquire();
    w.release();
    w.acquire();
    const s = await f.grant();
    expect(f.request).toHaveBeenCalledTimes(1);
    expect(s.released).toBe(false);
    await w.ensure();
    expect(f.request).toHaveBeenCalledTimes(1);
  });

  it('a second release() does nothing', async () => {
    const f = fakeNav({ auto: true });
    const { doc } = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc });
    await w.acquire();
    await w.release();
    await expect(w.release()).resolves.toBeUndefined();
    expect(f.sentinels[0].release).toHaveBeenCalledTimes(1);
  });
});

describe('wake lock: refused', () => {
  it('a request that rejects is swallowed, and ensure() can try again', async () => {
    const f = fakeNav();
    const { doc } = fakeDoc();
    const w = createWakeLock({ nav: f.nav, doc });
    const first = w.acquire();
    await f.refuse();
    await expect(first).resolves.toBeUndefined();
    w.ensure();
    expect(f.request).toHaveBeenCalledTimes(2);
    const s = await f.grant();
    expect(s.released).toBe(false);
  });

  it('a request that throws at once is swallowed too', async () => {
    const nav = {
      wakeLock: {
        request: vi.fn(() => {
          throw new Error('SecurityError');
        }),
      },
    };
    const w = createWakeLock({ nav, doc: fakeDoc().doc });
    await expect(w.acquire()).resolves.toBeUndefined();
    await expect(w.ensure()).resolves.toBeUndefined();
    expect(nav.wakeLock.request).toHaveBeenCalledTimes(2);
  });

  it('a lock whose release() rejects still lets release() resolve', async () => {
    const f = fakeNav({ auto: true });
    const w = createWakeLock({ nav: f.nav, doc: fakeDoc().doc });
    await w.acquire();
    f.sentinels[0].release.mockImplementation(() => Promise.reject(new Error('InvalidStateError')));
    await expect(w.release()).resolves.toBeUndefined();
  });
});

describe('wake lock: ensure()', () => {
  it('does nothing before acquire()', async () => {
    const f = fakeNav({ auto: true });
    const w = createWakeLock({ nav: f.nav, doc: fakeDoc().doc });
    await w.ensure();
    expect(f.request).not.toHaveBeenCalled();
  });

  it('does nothing after release()', async () => {
    const f = fakeNav({ auto: true });
    const w = createWakeLock({ nav: f.nav, doc: fakeDoc().doc });
    await w.acquire();
    await w.release();
    await w.ensure();
    expect(f.request).toHaveBeenCalledTimes(1);
  });

  it('between them, requests only when no lock is held or pending', async () => {
    const f = fakeNav();
    const w = createWakeLock({ nav: f.nav, doc: fakeDoc().doc });
    w.acquire();
    w.ensure();
    expect(f.request).toHaveBeenCalledTimes(1);
    const s = await f.grant();
    await w.ensure();
    expect(f.request).toHaveBeenCalledTimes(1);
    s.drop();
    w.ensure();
    expect(f.request).toHaveBeenCalledTimes(2);
  });
});

describe('wake lock: no API', () => {
  const calls = async (w) => {
    await expect(w.acquire()).resolves.toBeUndefined();
    await expect(w.ensure()).resolves.toBeUndefined();
    await expect(w.release()).resolves.toBeUndefined();
  };

  it('with no navigator at all it is unsupported and every call resolves', async () => {
    const w = createWakeLock({ nav: null, doc: fakeDoc().doc });
    expect(w.supported).toBe(false);
    await calls(w);
  });

  it('with a navigator that has no wakeLock (Node 24) it is unsupported and every call resolves', async () => {
    expect(createWakeLock().supported).toBe(false);
    const w = createWakeLock({ nav: {}, doc: fakeDoc().doc });
    expect(w.supported).toBe(false);
    await calls(w);
    await calls(createWakeLock());
  });

  it('with no document it still takes the lock and every call resolves', async () => {
    const f = fakeNav({ auto: true });
    const w = createWakeLock({ nav: f.nav, doc: null });
    expect(w.supported).toBe(true);
    await calls(w);
    expect(f.request).toHaveBeenCalledTimes(1);
    expect(f.sentinels[0].released).toBe(true);
  });

  it('reports supported when navigator.wakeLock.request is a function', () => {
    expect(createWakeLock({ nav: fakeNav().nav, doc: null }).supported).toBe(true);
  });
});

describe('wake lock: source', () => {
  it('imports nothing and never writes to the console', () => {
    const src = readFileSync(new URL('./wakeLock.js', import.meta.url), 'utf8');
    expect(src).not.toMatch(/^\s*import\s/m);
    expect(src).not.toMatch(/\bconsole\s*\./);
  });
});
