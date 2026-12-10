import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createStartWithUpdate, UPDATE_FALLBACK_MS, UPDATE_MAX_WAIT_MS, UPDATE_RECHECK_MS } from './startWithUpdate.js';
import { saveStartHandoff, clearStartHandoff } from './startHandoff.js';

const setup = (opts = {}) => {
  const updates = {
    apply: vi.fn(() => Promise.resolve()),
    isReloading: vi.fn(() => false),
    setSafeToReload: vi.fn(),
    isActivationPending: vi.fn(() => false),
  };
  const save = vi.fn();
  const clear = vi.fn();
  const begin = vi.fn();
  const onApplyingChange = vi.fn();
  const flow = createStartWithUpdate({ updates, save, clear, onApplyingChange, ...opts });
  return { updates, save, clear, begin, onApplyingChange, flow };
};

describe('start with update', () => {
  let original;

  beforeEach(() => {
    vi.useFakeTimers();
    original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  });

  afterEach(() => {
    vi.useRealTimers();
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original);
    else delete globalThis.sessionStorage;
  });

  it('begins at once with the current count when no update is waiting', () => {
    const { flow, updates, save, begin, onApplyingChange } = setup();
    flow.start({ waiting: false, getNumP: () => 3, begin });
    expect(begin).toHaveBeenCalledTimes(1);
    expect(begin).toHaveBeenCalledWith(3);
    expect(save).not.toHaveBeenCalled();
    expect(updates.apply).not.toHaveBeenCalled();
    expect(onApplyingChange).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('saves the count, applies once and leaves the page to reload when a reload has started', () => {
    const { flow, updates, save, clear, begin, onApplyingChange } = setup();
    updates.isReloading.mockReturnValue(true);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ numP: 3, quiz: false });
    expect(updates.apply).toHaveBeenCalledTimes(1);
    expect(onApplyingChange).toHaveBeenCalledTimes(1);
    expect(onApplyingChange).toHaveBeenCalledWith(true);
    expect(flow.isApplying()).toBe(true);
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(updates.setSafeToReload).not.toHaveBeenCalled();
    expect(flow.isApplying()).toBe(true);
  });

  it('falls back to beginning the game when no reload has started, marking the page unsafe first', () => {
    const { flow, updates, clear, begin, onApplyingChange } = setup();
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS - 1);
    expect(clear).not.toHaveBeenCalled();
    expect(updates.setSafeToReload).not.toHaveBeenCalled();
    expect(begin).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(clear).toHaveBeenCalledTimes(1);
    expect(updates.setSafeToReload).toHaveBeenCalledTimes(1);
    expect(updates.setSafeToReload).toHaveBeenCalledWith(false);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(begin).toHaveBeenCalledWith(3);
    expect(updates.setSafeToReload.mock.invocationCallOrder[0]).toBeLessThan(begin.mock.invocationCallOrder[0]);
    expect(flow.isApplying()).toBe(false);
    expect(onApplyingChange).toHaveBeenLastCalledWith(false);
  });

  it('saves the count at the press but begins with the count current at fallback time', () => {
    const { flow, save, begin } = setup();
    let n = 2;
    flow.start({ waiting: true, getNumP: () => n, begin });
    n = 4;
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(save).toHaveBeenCalledWith({ numP: 2, quiz: false });
    expect(begin).toHaveBeenCalledWith(4);
  });

  it('ignores extra presses while an update is being applied (one save, one apply, one timer)', () => {
    const { flow, updates, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, begin });
    flow.start({ waiting: true, getNumP: () => 3, begin });
    flow.start({ waiting: true, getNumP: () => 3, begin });
    expect(save).toHaveBeenCalledTimes(1);
    expect(updates.apply).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('is not wedged: a start after the fallback began the game runs the flow again', () => {
    const { flow, updates, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(flow.isApplying()).toBe(false);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    expect(save).toHaveBeenCalledTimes(2);
    expect(updates.apply).toHaveBeenCalledTimes(2);
  });

  it('does not throw and still begins after the fallback when saving the handoff throws', () => {
    const { flow, updates, save, begin } = setup();
    save.mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => flow.start({ waiting: true, getNumP: () => 3, begin })).not.toThrow();
    expect(updates.apply).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('does not throw and still begins after the fallback when apply throws synchronously', () => {
    const { flow, updates, begin } = setup();
    updates.apply.mockImplementation(() => {
      throw new Error('apply failed');
    });
    expect(() => flow.start({ waiting: true, getNumP: () => 3, begin })).not.toThrow();
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('does not throw and still begins after the fallback when apply returns a non-promise', () => {
    const { flow, updates, begin } = setup();
    updates.apply.mockImplementation(() => undefined);
    expect(() => flow.start({ waiting: true, getNumP: () => 3, begin })).not.toThrow();
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('does not throw, leaves no unhandled rejection and still begins when apply rejects', async () => {
    const { flow, updates, begin } = setup();
    updates.apply.mockImplementation(() => Promise.reject(new Error('apply rejected')));
    expect(() => flow.start({ waiting: true, getNumP: () => 3, begin })).not.toThrow();
    await vi.advanceTimersByTimeAsync(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('cancel clears the pending timer so begin never runs after unmount', () => {
    const { flow, clear, begin, onApplyingChange } = setup();
    flow.start({ waiting: true, getNumP: () => 3, begin });
    expect(onApplyingChange).toHaveBeenCalledTimes(1);
    flow.cancel();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(flow.isApplying()).toBe(false);
    expect(onApplyingChange).toHaveBeenCalledTimes(1);
  });

  it('waits UPDATE_FALLBACK_MS (4000 ms) by default', () => {
    expect(UPDATE_FALLBACK_MS).toBe(4000);
    const { flow, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(3999);
    expect(begin).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('still begins the game when sessionStorage access throws (storage blocked, real handoff)', () => {
    Object.defineProperty(globalThis, 'sessionStorage', {
      get: () => {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
      configurable: true,
    });
    const { flow, begin } = setup({ save: saveStartHandoff, clear: clearStartHandoff });
    expect(() => flow.start({ waiting: true, getNumP: () => 4, begin })).not.toThrow();
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(begin).toHaveBeenCalledWith(4);
  });
});

describe('start with update carrying a seed', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('saves {numP, seed} once when an update is waiting and getSeed returns a code', () => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, getSeed: () => '226K78', begin });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ numP: 3, seed: '226K78', quiz: false });
  });

  it.each([[() => null], [() => undefined], [() => ''], [undefined]])('saves exactly { numP, quiz } when getSeed is %s', (getSeed) => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, getSeed, begin });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0][0]).toEqual({ numP: 3, quiz: false });
    expect('seed' in save.mock.calls[0][0]).toBe(false);
  });

  it('still calls begin with exactly one argument at the fallback when there is a seed', () => {
    const { flow, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, getSeed: () => '226K78', begin });
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(begin.mock.calls[0]).toEqual([3]);
  });

  it('begins at once with one argument and does not need getSeed when no update is waiting', () => {
    const getSeed = vi.fn(() => '226K78');
    const { flow, save, begin } = setup();
    flow.start({ waiting: false, getNumP: () => 3, getSeed, begin });
    expect(begin.mock.calls).toEqual([[3]]);
    expect(getSeed).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it('still begins after the fallback when getSeed throws', () => {
    const { flow, begin } = setup();
    expect(() =>
      flow.start({
        waiting: true,
        getNumP: () => 3,
        getSeed: () => {
          throw new Error('boom');
        },
        begin,
      }),
    ).not.toThrow();
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
  });
});

describe('start with update: slow activation (G-03-2)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps waiting past the first check while the new worker is activating, so a reload at 5 s still lands', () => {
    const { flow, updates, save, clear, begin } = setup();
    updates.isActivationPending.mockReturnValue(true);
    flow.start({ waiting: true, getNumP: () => 3, getSeed: () => '226K78', begin });
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(updates.setSafeToReload).not.toHaveBeenCalled();
    expect(flow.isApplying()).toBe(true);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(1000);
    updates.isReloading.mockReturnValue(true);
    vi.advanceTimersByTime(UPDATE_MAX_WAIT_MS + 1000);
    expect(begin).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(updates.setSafeToReload).not.toHaveBeenCalled();
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ numP: 3, seed: '226K78', quiz: false });
    expect(updates.apply).toHaveBeenCalledTimes(1);
  });

  it('begins once the worker is gone mid-wait, marking the page unsafe first', () => {
    const { flow, updates, clear, begin, onApplyingChange } = setup();
    let t = 0;
    updates.isActivationPending.mockImplementation(() => t < 6000);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    for (; t < 5999; t += 1) vi.advanceTimersByTime(1);
    expect(begin).not.toHaveBeenCalled();
    t = 6000;
    vi.advanceTimersByTime(1000);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(begin).toHaveBeenCalledWith(3);
    expect(clear).toHaveBeenCalledTimes(1);
    expect(updates.setSafeToReload).toHaveBeenCalledWith(false);
    expect(updates.setSafeToReload.mock.invocationCallOrder[0]).toBeLessThan(begin.mock.invocationCallOrder[0]);
    expect(flow.isApplying()).toBe(false);
    expect(onApplyingChange).toHaveBeenLastCalledWith(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('begins at exactly the cap when the worker never finishes, with the count current at that moment', () => {
    const { flow, updates, save, clear, begin } = setup();
    updates.isActivationPending.mockReturnValue(true);
    let n = 2;
    flow.start({ waiting: true, getNumP: () => n, begin });
    vi.advanceTimersByTime(10000);
    expect(vi.getTimerCount()).toBe(1);
    n = 4;
    vi.advanceTimersByTime(UPDATE_MAX_WAIT_MS - 10000 - 1);
    expect(begin).not.toHaveBeenCalled();
    expect(updates.setSafeToReload).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(begin).toHaveBeenCalledWith(4);
    expect(save).toHaveBeenCalledWith({ numP: 2, quiz: false });
    expect(clear).toHaveBeenCalledTimes(1);
    expect(updates.setSafeToReload).toHaveBeenCalledWith(false);
    expect(updates.setSafeToReload.mock.invocationCallOrder[0]).toBeLessThan(begin.mock.invocationCallOrder[0]);
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(60000);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('stops polling and leaves the page alone when a reload starts during the wait', () => {
    const { flow, updates, clear, begin } = setup();
    updates.isActivationPending.mockReturnValue(true);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(7000);
    updates.isReloading.mockReturnValue(true);
    vi.advanceTimersByTime(UPDATE_RECHECK_MS);
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(UPDATE_MAX_WAIT_MS);
    expect(begin).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(updates.setSafeToReload).not.toHaveBeenCalled();
    expect(flow.isApplying()).toBe(true);
  });

  it('does not extend the wait when apply throws synchronously', () => {
    const { flow, updates, begin } = setup();
    updates.isActivationPending.mockReturnValue(true);
    updates.apply.mockImplementation(() => {
      throw new Error('apply failed');
    });
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS - 1);
    expect(begin).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not extend the wait when apply rejects', async () => {
    const { flow, updates, begin } = setup();
    updates.isActivationPending.mockReturnValue(true);
    updates.apply.mockImplementation(() => Promise.reject(new Error('apply rejected')));
    flow.start({ waiting: true, getNumP: () => 3, begin });
    await vi.advanceTimersByTimeAsync(UPDATE_FALLBACK_MS - 1);
    expect(begin).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('falls back at the first check when the progress check throws', () => {
    const { flow, updates, begin } = setup();
    updates.isActivationPending.mockImplementation(() => {
      throw new Error('boom');
    });
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('falls back at the first check when the updates object has no progress check', () => {
    const { flow, updates, begin } = setup();
    delete updates.isActivationPending;
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each([[1], ['yes']])('falls back at the first check when the progress check returns %j (not exactly true)', (value) => {
    const { flow, updates, begin } = setup();
    updates.isActivationPending.mockReturnValue(value);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cancel during the wait clears the timer and nothing begins afterwards', () => {
    const { flow, updates, clear, begin } = setup();
    updates.isActivationPending.mockReturnValue(true);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(6000);
    flow.cancel();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(30000);
    expect(begin).not.toHaveBeenCalled();
    expect(clear).not.toHaveBeenCalled();
    expect(flow.isApplying()).toBe(false);
  });

  it('ignores a second press during the wait', () => {
    const { flow, updates, save, begin } = setup();
    updates.isActivationPending.mockReturnValue(true);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(6000);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    expect(save).toHaveBeenCalledTimes(1);
    expect(updates.apply).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(1);
  });

  it('honours custom timings and clamps the last delay to the cap', () => {
    const { flow, updates, begin } = setup({ timeoutMs: 4000, recheckMs: 1500, maxWaitMs: 8000 });
    updates.isActivationPending.mockReturnValue(true);
    flow.start({ waiting: true, getNumP: () => 3, begin });
    vi.advanceTimersByTime(7999);
    expect(begin).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(begin).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('pins the default timings', () => {
    expect(UPDATE_MAX_WAIT_MS).toBe(15000);
    expect(UPDATE_RECHECK_MS).toBe(500);
  });
});

describe('start with update carrying the Quiz mode flag (QUIZ-01, QUIZ-06, D-14)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('saves { numP, quiz: true } when getQuiz returns true', () => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, getQuiz: () => true, begin });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ numP: 3, quiz: true });
  });

  it('saves the seed and the flag together', () => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, getSeed: () => '226K78', getQuiz: () => true, begin });
    expect(save).toHaveBeenCalledWith({ numP: 3, seed: '226K78', quiz: true });
  });

  it('saves { numP: 2, quiz: false } when the switch is off, so an explicit off survives the reload', () => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 2, getQuiz: () => false, begin });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ numP: 2, quiz: false });
    expect(save.mock.calls[0][0].quiz).toBe(false);
  });

  it('saves { numP: 2, quiz: true } when the switch is on', () => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 2, getQuiz: () => true, begin });
    expect(save).toHaveBeenCalledWith({ numP: 2, quiz: true });
  });

  it.each([[() => false], [() => undefined], [() => 'true'], [() => 1], [() => ({})], ['true'], [undefined]])(
    'saves quiz as the boolean false when getQuiz is %s (only an exact true saves true)',
    (getQuiz) => {
      const { flow, save, begin } = setup();
      flow.start({ waiting: true, getNumP: () => 3, getQuiz, begin });
      expect(save.mock.calls[0][0]).toEqual({ numP: 3, quiz: false });
    },
  );

  it('still begins after the fallback when getQuiz throws', () => {
    const { flow, begin } = setup();
    expect(() =>
      flow.start({
        waiting: true,
        getNumP: () => 3,
        getQuiz: () => {
          throw new Error('boom');
        },
        begin,
      }),
    ).not.toThrow();
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('calls begin with exactly one argument at the fallback, with the flag on or off', () => {
    for (const on of [true, false]) {
      const { flow, begin } = setup();
      flow.start({ waiting: true, getNumP: () => 3, getSeed: () => '226K78', getQuiz: () => on, begin });
      vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
      expect(begin.mock.calls).toEqual([[3]]);
    }
  });

  it('calls begin with exactly one argument at once when no update is waiting, and never reads the flag', () => {
    const getQuiz = vi.fn(() => true);
    const { flow, save, begin } = setup();
    flow.start({ waiting: false, getNumP: () => 3, getQuiz, begin });
    expect(begin.mock.calls).toEqual([[3]]);
    expect(getQuiz).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it('never saves a key other than numP, seed and quiz (per-game memory only)', () => {
    const allowed = new Set(['numP', 'seed', 'quiz']);
    const combos = [
      {},
      { getSeed: () => '226K78' },
      { getQuiz: () => true },
      { getSeed: () => '226K78', getQuiz: () => true },
      { getSeed: () => null, getQuiz: () => false },
      { getSeed: () => '226K78', getQuiz: () => ({ asked: [1, 2, 3], right: 2 }) },
    ];
    const saved = [];
    for (const extra of combos) {
      const { flow, save, begin } = setup();
      flow.start({ waiting: true, getNumP: () => 4, begin, ...extra });
      saved.push(...save.mock.calls.map((c) => c[0]));
    }
    expect(saved).toHaveLength(combos.length);
    for (const s of saved) {
      expect(Object.keys(s).filter((k) => !allowed.has(k))).toEqual([]);
      expect(s.numP).toBe(4);
    }
  });
});

describe('start with update carrying Large text (LAY-03, D-18)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('saves { numP, large: true } when getLarge returns true', () => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, getLarge: () => true, begin });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ numP: 3, quiz: false, large: true });
  });

  it('saves the seed, Quiz mode and Large text together', () => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 3, getSeed: () => '226K78', getQuiz: () => true, getLarge: () => true, begin });
    expect(save).toHaveBeenCalledWith({ numP: 3, seed: '226K78', quiz: true, large: true });
  });

  it.each([[() => false], [() => undefined], [() => 'true'], [() => 1], [() => ({})], ['true'], [undefined]])(
    'saves exactly { numP, quiz } when getLarge is %s',
    (getLarge) => {
      const { flow, save, begin } = setup();
      flow.start({ waiting: true, getNumP: () => 3, getLarge, begin });
      expect(save.mock.calls[0][0]).toEqual({ numP: 3, quiz: false });
      expect('large' in save.mock.calls[0][0]).toBe(false);
    },
  );

  it('leaves the seed and Quiz mode as they were when getLarge returns false', () => {
    const { flow, save, begin } = setup();
    flow.start({ waiting: true, getNumP: () => 2, getSeed: () => '226K78', getQuiz: () => true, getLarge: () => false, begin });
    expect(save.mock.calls[0][0]).toEqual({ numP: 2, seed: '226K78', quiz: true });
  });

  it('still begins after the fallback when getLarge throws', () => {
    const { flow, begin } = setup();
    expect(() =>
      flow.start({
        waiting: true,
        getNumP: () => 3,
        getLarge: () => {
          throw new Error('boom');
        },
        begin,
      }),
    ).not.toThrow();
    vi.advanceTimersByTime(UPDATE_FALLBACK_MS);
    expect(begin).toHaveBeenCalledTimes(1);
  });

  it('calls begin with exactly one argument at once when no update is waiting, and never reads Large text', () => {
    const getLarge = vi.fn(() => true);
    const { flow, save, begin } = setup();
    flow.start({ waiting: false, getNumP: () => 3, getLarge, begin });
    expect(begin.mock.calls).toEqual([[3]]);
    expect(getLarge).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });

  it('never saves a key other than numP, seed, quiz and large', () => {
    const allowed = new Set(['numP', 'seed', 'quiz', 'large']);
    const combos = [
      { getLarge: () => true },
      { getSeed: () => '226K78', getQuiz: () => true, getLarge: () => true },
      { getLarge: () => ({ size: 'huge' }) },
    ];
    for (const extra of combos) {
      const { flow, save, begin } = setup();
      flow.start({ waiting: true, getNumP: () => 4, begin, ...extra });
      const s = save.mock.calls[0][0];
      expect(Object.keys(s).filter((k) => !allowed.has(k))).toEqual([]);
      if ('large' in s) expect(s.large).toBe(true);
    }
  });
});
