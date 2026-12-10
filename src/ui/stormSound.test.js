import { describe, it, expect } from 'vitest';
import { noiseSamples, createStorm, RAIN, THUNDER, SUB_LEVEL } from './stormSound.js';

/* A recording fake of the Web Audio objects the storm uses: every AudioParam call is kept, every node keeps what it was
   connected to, and currentTime is a number the test moves. */
function fakeContext(sampleRate = 100) {
  const log = { buffers: [], sources: [], filters: [], gains: [], oscillators: [] };
  const clock = { t: 0 };
  const param = (value) => {
    const p = { value, calls: [] };
    for (const m of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues']) {
      p[m] = (...a) => {
        p.calls.push([m, ...a]);
        return p;
      };
    }
    return p;
  };
  const node = (extra) => ({
    connected: [],
    connect(n) {
      this.connected.push(n);
      return n;
    },
    ...extra,
  });
  const ctx = {
    sampleRate,
    get currentTime() {
      return clock.t;
    },
    createBuffer(channels, length, rate) {
      const data = new Float32Array(length);
      const b = { channels, length, rate, data, getChannelData: () => data };
      log.buffers.push(b);
      return b;
    },
    createBufferSource() {
      const s = node({ buffer: null, loop: false, starts: [], stops: [] });
      s.start = (...a) => s.starts.push(a);
      s.stop = (t) => s.stops.push(t);
      log.sources.push(s);
      return s;
    },
    createBiquadFilter() {
      const f = node({ type: 'lowpass', frequency: param(350), Q: param(1) });
      log.filters.push(f);
      return f;
    },
    createGain() {
      const g = node({ gain: param(1) });
      log.gains.push(g);
      return g;
    },
    createOscillator() {
      const o = node({ type: 'sine', frequency: param(440), starts: [], stops: [] });
      o.start = (t) => o.starts.push(t);
      o.stop = (t) => o.stops.push(t);
      log.oscillators.push(o);
      return o;
    },
  };
  return { ctx, log, clock, destination: { name: 'destination' } };
}

/* A repeatable stand-in for the seeded generator. */
const counter = (values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

/* The gain chain a source feeds: source -> filter -> gain -> destination. */
const chainOf = (source, destination) => {
  const filter = source.connected[0];
  const gain = filter.connected[0];
  return { filter, gain, ends: gain.connected.includes(destination) };
};
const peakOf = (gain) => gain.gain.calls.find((c) => c[0] === 'linearRampToValueAtTime')[1];

describe('noiseSamples', () => {
  it('turns the generator into samples in [-1, 1): 0 gives -1, 0.5 gives 0, 0.75 gives 0.5', () => {
    const out = noiseSamples(4, counter([0, 0.5, 0.75, 0.25]));
    expect(out).toBeInstanceOf(Float32Array);
    expect(Array.from(out)).toEqual([-1, 0, 0.5, -0.5]);
  });

  it('stays within [-1, 1] for any generator output in [0, 1)', () => {
    let state = 12345;
    const lcg = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const out = noiseSamples(5000, lcg);
    expect(out).toHaveLength(5000);
    expect(Math.min(...out)).toBeGreaterThanOrEqual(-1);
    expect(Math.max(...out)).toBeLessThanOrEqual(1);
  });

  it('is the same for the same generator and never calls anything else', () => {
    const a = noiseSamples(50, counter([0.1, 0.9, 0.4]));
    const b = noiseSamples(50, counter([0.1, 0.9, 0.4]));
    expect(Array.from(a)).toEqual(Array.from(b));
  });
});

describe('the constants of the UI-SPEC "Sound (additions to Phase 6)" table', () => {
  it('rain is the 900 to 3500 Hz band at peak 0.04', () => {
    expect(RAIN).toEqual({ low: 900, high: 3500, peak: 0.04 });
  });

  it('thunder is a 220 Hz low-pass, 10 ms attack, 1.8 s decay and a 55 Hz sub at peak 0.20 (finale 0.10)', () => {
    expect(THUNDER).toEqual({ lowpass: 220, attack: 0.01, decay: 1.8, sub: 55, peak: 0.2, finalePeak: 0.1 });
  });
});

describe('thunder', () => {
  it('is one noise source through a 220 Hz low-pass and a gain peaking at 0.2, starting after the delay, with a 55 Hz sub', () => {
    const { ctx, log, clock, destination } = fakeContext();
    clock.t = 10;
    const storm = createStorm({ ctx, destination, random: counter([0.5]) });
    storm.thunder(0.2, 0.5);
    expect(log.buffers).toHaveLength(1);
    expect(log.sources).toHaveLength(1);
    const src = log.sources[0];
    expect(src.loop).toBe(false);
    expect(src.buffer).toBe(log.buffers[0]);
    expect(src.starts).toHaveLength(1);
    expect(src.starts[0][0]).toBeCloseTo(10.5, 6);
    const { filter, gain, ends } = chainOf(src, destination);
    expect(filter.type).toBe('lowpass');
    expect(filter.frequency.value).toBe(220);
    expect(ends).toBe(true);
    expect(peakOf(gain)).toBe(0.2);
    // starts at the floor, 10 ms to the peak, exponential decay of 1.8 s after it
    expect(gain.gain.calls[0]).toEqual(['setValueAtTime', 0.0001, 10.5]);
    expect(gain.gain.calls[1][2]).toBeCloseTo(10.51, 6);
    const decay = gain.gain.calls.find((c) => c[0] === 'exponentialRampToValueAtTime');
    expect(decay[1]).toBe(0.0001);
    expect(decay[2]).toBeCloseTo(12.31, 6);
    expect(src.stops[0]).toBeGreaterThan(12.31);
    // the sub
    expect(log.oscillators).toHaveLength(1);
    const sub = log.oscillators[0];
    expect(sub.type).toBe('sine');
    expect(sub.frequency.value).toBe(55);
    expect(sub.starts[0]).toBeCloseTo(10.5, 6);
    const subGain = sub.connected[0];
    expect(subGain.connected).toContain(destination);
    expect(peakOf(subGain)).toBeCloseTo(0.2 * SUB_LEVEL, 10);
    expect(sub.stops[0]).toBeGreaterThan(12.31);
  });

  it('with no delay given picks a seeded one from 0.4 to 1.6 s', () => {
    // a generator that always answers r makes the delay 0.4 + 1.2 r
    for (const [r, want] of [[0, 0.4], [0.5, 1.0], [0.999999, 1.6]]) {
      const { ctx, log, destination } = fakeContext();
      const storm = createStorm({ ctx, destination, random: () => r });
      storm.thunder(0.2);
      expect(log.sources[0].starts[0][0]).toBeCloseTo(want, 4);
    }
  });

  it('makes one 2 second noise buffer, once, from the injected generator, and reuses it', () => {
    const { ctx, log, destination } = fakeContext(100);
    const values = [0.25, 0.75];
    const storm = createStorm({ ctx, destination, random: counter(values) });
    storm.thunder(0.2, 0.5);
    storm.thunder(0.2, 0.5);
    expect(log.buffers).toHaveLength(1);
    expect(log.buffers[0].length).toBe(200);
    expect(log.buffers[0].channels).toBe(1);
    expect(Array.from(log.buffers[0].data.slice(0, 4))).toEqual([-0.5, 0.5, -0.5, 0.5]);
    expect(log.sources.every((s) => s.buffer === log.buffers[0])).toBe(true);
  });

  it('gives each thunder its own place in the noise, from the generator', () => {
    const { ctx, log, destination } = fakeContext(10);
    const storm = createStorm({ ctx, destination, random: counter([0.5]) });
    storm.thunder(0.2, 0.5);
    const offset = log.sources[0].starts[0][1];
    expect(offset).toBeGreaterThanOrEqual(0);
    expect(offset).toBeLessThan(0.2);
  });

  it('silence() stops a thunder that is waiting or sounding', () => {
    const { ctx, log, clock, destination } = fakeContext();
    const storm = createStorm({ ctx, destination, random: counter([0.5]) });
    storm.thunder(0.2, 1.5);
    clock.t = 0.5;
    storm.silence();
    expect(log.sources[0].stops.at(-1)).toBe(0.5);
    expect(log.oscillators[0].stops.at(-1)).toBe(0.5);
  });

  it('a finished thunder is forgotten, so silence() does not stop it again', () => {
    const { ctx, log, clock, destination } = fakeContext();
    const storm = createStorm({ ctx, destination, random: counter([0.5]) });
    storm.thunder(0.2, 0.1);
    clock.t = 30;
    storm.thunder(0.2, 0.1);
    storm.silence();
    expect(log.sources[0].stops).toHaveLength(1);
    expect(log.sources[1].stops).toHaveLength(2);
  });
});
