import { describe, it, expect, vi } from 'vitest';
import { createUpdateController } from './updates.js';

const MIN = 60 * 1000;

const setup = (opts = {}) => {
  const clock = { t: 0 };
  const reload = vi.fn();
  const doc = Object.assign(new EventTarget(), { visibilityState: 'visible' });
  const updateSW = vi.fn(() => Promise.resolve());
  let captured = null;
  const registerSW = vi.fn((o) => {
    captured = o;
    return updateSW;
  });
  const c = createUpdateController({ reload, doc, now: () => clock.t, ...opts });
  return { c, clock, reload, doc, updateSW, registerSW, cb: () => captured };
};

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('update controller: waiting state', () => {
  it('onNeedRefresh makes the snapshot true and notifies subscribers', () => {
    const { c, registerSW, cb } = setup();
    c.start(registerSW);
    const l = vi.fn();
    c.subscribe(l);
    expect(c.getSnapshot()).toBe(false);
    cb().onNeedRefresh();
    expect(c.getSnapshot()).toBe(true);
    expect(l).toHaveBeenCalledTimes(1);
  });

  it('unsubscribe stops notifications', () => {
    const { c, registerSW, cb } = setup();
    c.start(registerSW);
    const l = vi.fn();
    const off = c.subscribe(l);
    off();
    cb().onNeedRefresh();
    expect(l).not.toHaveBeenCalled();
  });

  it('server snapshot is always false', () => {
    const { c, registerSW, cb } = setup();
    c.start(registerSW);
    cb().onNeedRefresh();
    expect(c.getServerSnapshot()).toBe(false);
  });
});

describe('update controller: never reloads a game in progress', () => {
  it('onNeedReload with safe-to-reload false does not reload and marks a pending reload', () => {
    const { c, registerSW, cb, reload } = setup();
    c.start(registerSW);
    c.setSafeToReload(false);
    cb().onNeedReload();
    expect(reload).not.toHaveBeenCalled();
    expect(c.getSnapshot()).toBe(true);
    expect(c.isReloading()).toBe(false);
  });

  it('a later apply() reloads once after a pending reload', () => {
    const { c, registerSW, cb, reload, updateSW } = setup();
    c.start(registerSW);
    c.setSafeToReload(false);
    cb().onNeedReload();
    c.apply();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(updateSW).not.toHaveBeenCalled();
    expect(c.isReloading()).toBe(true);
  });

  it('onNeedReload with safe-to-reload true reloads once', () => {
    const { c, registerSW, cb, reload } = setup();
    c.start(registerSW);
    c.setSafeToReload(true);
    cb().onNeedReload();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(c.isReloading()).toBe(true);
  });

  it('isReloading is false until a reload is requested', () => {
    const { c, registerSW, cb } = setup();
    c.start(registerSW);
    cb().onNeedRefresh();
    expect(c.isReloading()).toBe(false);
  });
});

describe('update controller: apply', () => {
  it('with only a waiting worker, calls the function registerSW returned once', () => {
    const { c, registerSW, cb, updateSW, reload } = setup();
    c.start(registerSW);
    cb().onNeedRefresh();
    c.apply();
    expect(updateSW).toHaveBeenCalledTimes(1);
    expect(reload).not.toHaveBeenCalled();
  });

  it('before start() resolves without throwing', async () => {
    const { c } = setup();
    await expect(c.apply()).resolves.toBeUndefined();
  });
});

describe('update controller: visibility check (D-05)', () => {
  const withRegistration = (update) => {
    const s = setup();
    s.c.start(s.registerSW);
    s.cb().onRegisteredSW('/sw.js', { update });
    return s;
  };
  const show = (s, minutes) => {
    s.clock.t = minutes * MIN;
    s.doc.visibilityState = 'visible';
    s.doc.dispatchEvent(new Event('visibilitychange'));
  };

  it('checks at most once per 30 minutes', () => {
    const update = vi.fn(() => Promise.resolve());
    const s = withRegistration(update);
    show(s, 10);
    expect(update).toHaveBeenCalledTimes(0);
    show(s, 31);
    expect(update).toHaveBeenCalledTimes(1);
    show(s, 40);
    expect(update).toHaveBeenCalledTimes(1);
    show(s, 62);
    expect(update).toHaveBeenCalledTimes(2);
  });

  it('never checks while the page is hidden', () => {
    const update = vi.fn(() => Promise.resolve());
    const s = withRegistration(update);
    s.clock.t = 90 * MIN;
    s.doc.visibilityState = 'hidden';
    s.doc.dispatchEvent(new Event('visibilitychange'));
    expect(update).not.toHaveBeenCalled();
  });

  it('does nothing before a registration is known', () => {
    const s = setup();
    s.c.start(s.registerSW);
    expect(() => show(s, 90)).not.toThrow();
  });

  it('swallows a rejecting update() (offline)', async () => {
    const update = vi.fn(() => Promise.reject(new Error('offline')));
    const s = withRegistration(update);
    show(s, 31);
    await tick();
    expect(update).toHaveBeenCalledTimes(1);
  });
});

describe('update controller: activation progress (G-03-2)', () => {
  const withReg = (reg) => {
    const s = setup();
    s.c.start(s.registerSW);
    s.cb().onRegisteredSW('/sw.js', reg);
    return s;
  };

  it('is false before any registration is known', () => {
    const { c, registerSW } = setup();
    c.start(registerSW);
    expect(c.isActivationPending()).toBe(false);
  });

  it('is false when onRegisteredSW passes undefined', () => {
    expect(withReg(undefined).c.isActivationPending()).toBe(false);
  });

  it('is true while a worker is waiting', () => {
    const { c } = withReg({ waiting: { state: 'installed' }, active: { state: 'activated' } });
    expect(c.isActivationPending()).toBe(true);
  });

  it('is true while the active worker is activating', () => {
    const { c } = withReg({ waiting: null, active: { state: 'activating' } });
    expect(c.isActivationPending()).toBe(true);
  });

  it.each([
    [{ waiting: null, active: { state: 'activated' } }],
    [{ waiting: null, active: null }],
  ])('is false for a settled registration %j', (reg) => {
    expect(withReg(reg).c.isActivationPending()).toBe(false);
  });

  it('reads the registration live on every call', () => {
    const reg = { waiting: { state: 'installed' }, active: { state: 'activated' } };
    const { c } = withReg(reg);
    expect(c.isActivationPending()).toBe(true);
    reg.waiting = null;
    reg.active = { state: 'activating' };
    expect(c.isActivationPending()).toBe(true);
    reg.active.state = 'activated';
    expect(c.isActivationPending()).toBe(false);
  });

  it('has no side effects: no notification, no reload, no snapshot change', () => {
    const { c, reload } = withReg({ waiting: { state: 'installed' }, active: null });
    const l = vi.fn();
    c.subscribe(l);
    const before = c.getSnapshot();
    c.isActivationPending();
    c.isActivationPending();
    expect(l).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
    expect(c.getSnapshot()).toBe(before);
  });
});

describe('update controller: offline-ready snapshot (PWA-05, D-14)', () => {
  const controlled = { serviceWorker: { controller: {} } };

  it('is false at the start and on the server, whatever happens', () => {
    const { c, registerSW, cb } = setup();
    expect(c.getOfflineReady()).toBe(false);
    c.start(registerSW);
    expect(c.getOfflineReady()).toBe(false);
    cb().onOfflineReady();
    expect(c.getServerOfflineReady()).toBe(false);
  });

  it('flips on the plugin callback and notifies subscribers once', () => {
    const { c, registerSW, cb } = setup();
    c.start(registerSW);
    const l = vi.fn();
    c.subscribe(l);
    cb().onOfflineReady();
    expect(c.getOfflineReady()).toBe(true);
    expect(l).toHaveBeenCalledTimes(1);
    cb().onOfflineReady();
    expect(l).toHaveBeenCalledTimes(1);
  });

  it('flips at start when the page loads already controlled by a worker', () => {
    const { c, registerSW } = setup({ nav: controlled });
    expect(c.getOfflineReady()).toBe(false);
    const l = vi.fn();
    c.subscribe(l);
    c.start(registerSW);
    expect(c.getOfflineReady()).toBe(true);
    expect(l).toHaveBeenCalledTimes(1);
  });

  it('notifies once when both triggers fire', () => {
    const { c, registerSW, cb } = setup({ nav: controlled });
    const l = vi.fn();
    c.subscribe(l);
    c.start(registerSW);
    cb().onOfflineReady();
    expect(l).toHaveBeenCalledTimes(1);
  });

  it('stays false with no navigator, no serviceWorker or a null controller', () => {
    for (const nav of [undefined, {}, { serviceWorker: {} }, { serviceWorker: { controller: null } }]) {
      const { c, registerSW } = setup({ nav });
      c.start(registerSW);
      expect(c.getOfflineReady()).toBe(false);
    }
  });

  it('leaves the update-waiting snapshot alone in both directions', () => {
    const a = setup({ nav: controlled });
    a.c.start(a.registerSW);
    expect(a.c.getOfflineReady()).toBe(true);
    expect(a.c.getSnapshot()).toBe(false);
    const b = setup();
    b.c.start(b.registerSW);
    b.cb().onNeedRefresh();
    expect(b.c.getSnapshot()).toBe(true);
    expect(b.c.getOfflineReady()).toBe(false);
  });

  it('adds no worker takeover: only the callbacks are passed to registerSW', () => {
    const { c, registerSW, cb } = setup({ nav: controlled });
    c.start(registerSW);
    expect(Object.keys(cb()).sort()).toEqual(['onNeedRefresh', 'onNeedReload', 'onOfflineReady', 'onRegisteredSW']);
  });
});
