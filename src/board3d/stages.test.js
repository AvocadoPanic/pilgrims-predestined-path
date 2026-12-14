import { describe, it, expect } from 'vitest';
import { FRAME_WAIT_MS, runStages, yieldToMain } from './stages.js';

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

  it('runs a stage that a running stage adds to the list, and measures a stage under the name it has after it ran', async () => {
    const log = [];
    const measured = [];
    let left = 2;
    const again = {
      name: 'start',
      run: () => {
        log.push('again');
        again.name = `section-${left}`;
        if (left > 0) {
          left -= 1;
          stages.push(again);
        } else {
          stages.push({ name: 'tail', run: () => log.push('tail') });
        }
      },
    };
    const stages = [again];
    const done = await runStages(stages, { pause: recorder(log), measure: (name) => measured.push(name) });
    expect(done).toBe(true);
    expect(log).toEqual(['pause', 'again', 'pause', 'again', 'pause', 'again', 'pause', 'tail']);
    expect(measured).toEqual(['section-2', 'section-1', 'section-0', 'tail']);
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
  // an env with a manual frame clock and timers: nothing runs until the test runs it
  const manual = () => {
    const frames = [];
    const timers = [];
    return {
      frames,
      timers,
      requestAnimationFrame: (fn) => frames.push(fn),
      setTimeout: (fn, ms) => timers.push([fn, ms]),
    };
  };

  it('waits for the next animation frame and then a zero-delay timer', async () => {
    const env = manual();
    let done = false;
    const p = yieldToMain(env).then(() => {
      done = true;
    });
    await Promise.resolve();
    expect(done).toBe(false);
    expect(env.frames).toHaveLength(1);
    env.frames[0]();
    // the timer queued by the frame callback is the zero-delay one
    const zero = env.timers.find(([, ms]) => ms === 0);
    expect(zero).toBeDefined();
    expect(done).toBe(false);
    zero[0]();
    await p;
    expect(done).toBe(true);
  });

  it('ends the wait by a timer when no frame comes (a hidden tab), and settles once', async () => {
    const env = manual();
    let count = 0;
    const p = yieldToMain(env).then(() => {
      count += 1;
    });
    const guard = env.timers.find(([, ms]) => ms === FRAME_WAIT_MS);
    expect(guard).toBeDefined();
    guard[0]();
    await p;
    // a late frame and its timer change nothing
    env.frames[0]();
    for (const [fn] of env.timers) fn();
    await Promise.resolve();
    expect(count).toBe(1);
  });

  it('falls back to a zero-delay setTimeout when there is no requestAnimationFrame', async () => {
    const delays = [];
    const env = {
      scheduler: { yield: () => Promise.resolve() },
      setTimeout: (fn, ms) => {
        delays.push(ms);
        fn();
      },
    };
    await yieldToMain(env);
    expect(delays).toEqual([0]);
  });
});
