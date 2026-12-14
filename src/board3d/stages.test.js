import { describe, it, expect } from 'vitest';
import { runStages, yieldToMain } from './stages.js';

// A pause that records each call and resolves at once.
const recorder = (log) => () => {
  log.push('pause');
  return Promise.resolve();
};

describe('runStages', () => {
  it('runs the stages in order, pauses before the first and between stages, never after the last', async () => {
    const log = [];
    const stages = [
      { name: 'a', run: () => log.push('a') },
      { name: 'b', run: () => log.push('b') },
      { name: 'c', run: () => log.push('c') },
    ];
    const done = await runStages(stages, { pause: recorder(log) });
    expect(done).toBe(true);
    expect(log).toEqual(['pause', 'a', 'pause', 'b', 'pause', 'c']);
    expect(log.filter((x) => x === 'pause')).toHaveLength(stages.length);
  });

  it('awaits a stage that returns a promise before the next pause', async () => {
    const log = [];
    const stages = [
      {
        name: 'slow',
        run: () =>
          new Promise((resolve) => {
            setTimeout(() => {
              log.push('slow done');
              resolve();
            }, 15);
          }),
      },
      { name: 'next', run: () => log.push('next') },
    ];
    await runStages(stages, { pause: recorder(log) });
    expect(log).toEqual(['pause', 'slow done', 'pause', 'next']);
  });

  it('stops when the signal aborts during the pause before a stage', async () => {
    const controller = new AbortController();
    const ran = [];
    const measured = [];
    let pauses = 0;
    const pause = () => {
      pauses += 1;
      // The abort arrives during the pause before the second stage.
      if (pauses === 2) controller.abort();
      return Promise.resolve();
    };
    const stages = [
      { name: 'a', run: () => ran.push('a') },
      { name: 'b', run: () => ran.push('b') },
      { name: 'c', run: () => ran.push('c') },
    ];
    const done = await runStages(stages, {
      signal: controller.signal,
      pause,
      measure: (name) => measured.push(name),
    });
    expect(done).toBe(false);
    expect(ran).toEqual(['a']);
    expect(measured).toEqual(['a']);
  });

  it('runs nothing when the signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    const ran = [];
    const done = await runStages([{ name: 'a', run: () => ran.push('a') }], {
      signal: controller.signal,
      pause: () => Promise.resolve(),
    });
    expect(done).toBe(false);
    expect(ran).toEqual([]);
  });

  it('stops when a stage itself aborts the signal', async () => {
    const controller = new AbortController();
    const ran = [];
    const stages = [
      {
        name: 'a',
        run: () => {
          ran.push('a');
          controller.abort();
        },
      },
      { name: 'b', run: () => ran.push('b') },
    ];
    const done = await runStages(stages, { signal: controller.signal, pause: () => Promise.resolve() });
    expect(done).toBe(false);
    expect(ran).toEqual(['a']);
  });

  it('calls measure once per stage that ran, with a start no later than its end', async () => {
    const calls = [];
    let t = 100;
    const now = () => (t += 5);
    const stages = [
      { name: 'a', run: () => {} },
      { name: 'b', run: () => {} },
    ];
    await runStages(stages, {
      pause: () => Promise.resolve(),
      measure: (name, start, end) => calls.push([name, start, end]),
      now,
    });
    expect(calls.map((c) => c[0])).toEqual(['a', 'b']);
    for (const [, start, end] of calls) {
      expect(typeof start).toBe('number');
      expect(start).toBeLessThanOrEqual(end);
    }
  });

  it('rejects when a stage throws and runs no later stage', async () => {
    const ran = [];
    const stages = [
      {
        name: 'a',
        run: () => {
          throw new Error('boom');
        },
      },
      { name: 'b', run: () => ran.push('b') },
    ];
    await expect(runStages(stages, { pause: () => Promise.resolve() })).rejects.toThrow('boom');
    expect(ran).toEqual([]);
  });

  it('rejects when a stage returns a promise that rejects', async () => {
    const stages = [{ name: 'a', run: () => Promise.reject(new Error('late')) }];
    await expect(runStages(stages, { pause: () => Promise.resolve() })).rejects.toThrow('late');
  });

  it('works with no options at all (real yield, real clock)', async () => {
    const ran = [];
    const done = await runStages([{ name: 'a', run: () => ran.push('a') }]);
    expect(done).toBe(true);
    expect(ran).toEqual(['a']);
  });
});

describe('yieldToMain', () => {
  it('uses scheduler.yield when it is a function', async () => {
    let yielded = 0;
    const env = {
      scheduler: {
        yield: () => {
          yielded += 1;
          return Promise.resolve();
        },
      },
      setTimeout: () => {
        throw new Error('setTimeout must not be used');
      },
    };
    await yieldToMain(env);
    expect(yielded).toBe(1);
  });

  it('falls back to a zero-delay setTimeout otherwise', async () => {
    const delays = [];
    const env = {
      scheduler: {},
      setTimeout: (fn, ms) => {
        delays.push(ms);
        fn();
      },
    };
    await yieldToMain(env);
    expect(delays).toEqual([0]);
  });

  it('falls back to setTimeout when there is no scheduler at all', async () => {
    const delays = [];
    const env = {
      setTimeout: (fn, ms) => {
        delays.push(ms);
        fn();
      },
    };
    await yieldToMain(env);
    expect(delays).toEqual([0]);
  });
});
