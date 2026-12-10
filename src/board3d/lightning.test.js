import { describe, it, expect } from 'vitest';
import {
  RISE_MS,
  DECAY_MS,
  SECOND_PULSE_MS,
  SECOND_PULSE_GAIN,
  MIN_GAP_MS,
  GAP_MIN_MS,
  GAP_MAX_MS,
  BOLT_SPAN_MS,
  STORM_LOOP_MS,
  MAX_STEP_MS,
  boltLevel,
  boltSchedule,
  envelope,
  opposingTransitions,
  createFlasher,
} from './lightning.js';
import { boltsAllowed } from './lightCurve.js';

/* The lightning is pure, so it runs in Node. The tests are the safety case for GFX-04 and D-06: they run the generated
   envelope itself, not the intent, through the WCAG 2.3.1 definition of a flash. */

const series = (schedule, durationMs, stepMs) => {
  const n = Math.floor(durationMs / stepMs);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = envelope(i * stepMs, schedule);
  return out;
};

describe('constants', () => {
  it('hold the spec values', () => {
    expect(RISE_MS).toBe(60);
    expect(DECAY_MS).toBe(380);
    expect(SECOND_PULSE_MS).toBe(420);
    expect(SECOND_PULSE_GAIN).toBe(0.55);
    expect(MIN_GAP_MS).toBe(2500);
    expect(GAP_MIN_MS).toBe(4000);
    expect(GAP_MAX_MS).toBe(9000);
  });
});

describe('envelope (D-06)', () => {
  const one = [{ at: 1000, second: false, distance: 0.5 }];
  const two = [{ at: 1000, second: true, distance: 0.5 }];

  it('is dark before a bolt and peaks at 1 exactly RISE_MS after it starts', () => {
    expect(envelope(0, one)).toBe(0);
    expect(envelope(1000, one)).toBe(0);
    expect(envelope(1000 + RISE_MS, one)).toBeCloseTo(1, 12);
    for (let dt = 1; dt <= RISE_MS; dt++) expect(envelope(1000 + dt, one)).toBeGreaterThanOrEqual(envelope(1000 + dt - 1, one));
    for (let dt = 0; dt <= 2500; dt++) expect(envelope(1000 + dt, one)).toBeLessThanOrEqual(1 + 1e-12);
  });

  it('falls below 0.05 by about 1.2 s and never rises again without a second pulse', () => {
    expect(envelope(1000 + 1200, one)).toBeLessThan(0.05);
    expect(envelope(1000 + 1200, one)).toBeGreaterThan(0.04);
    for (let dt = RISE_MS + 1; dt <= 3000; dt++) expect(envelope(1000 + dt, one)).toBeLessThanOrEqual(envelope(1000 + dt - 1, one) + 1e-12);
    expect(envelope(1000 + 3000, one)).toBe(0);
  });

  it('puts a second pulse 420 ms later, peaking at 0.55 of the first', () => {
    const peak = 1000 + SECOND_PULSE_MS + RISE_MS;
    expect(envelope(peak, two)).toBeCloseTo(SECOND_PULSE_GAIN, 12);
    // it is a local peak: lower a little before and after, and higher than the first pulse's tail there
    expect(envelope(peak - 10, two)).toBeLessThan(envelope(peak, two));
    expect(envelope(peak + 10, two)).toBeLessThan(envelope(peak, two));
    // with the second pulse withheld the same bolt just falls
    expect(boltLevel(SECOND_PULSE_MS + RISE_MS, false)).toBeLessThan(0.4);
    // the level never goes above 1 and returns to 0
    for (let dt = 0; dt <= 3500; dt++) expect(envelope(1000 + dt, two)).toBeLessThanOrEqual(1 + 1e-12);
    expect(envelope(1000 + BOLT_SPAN_MS + 5, two)).toBe(0);
  });

  it('is 0 for a bad time and for no bolts', () => {
    expect(envelope(-5, one)).toBe(0);
    expect(envelope(Number.NaN, one)).toBe(0);
    expect(envelope(5000, [])).toBe(0);
  });
});

describe('boltSchedule (D-06)', () => {
  it('gives the same storm for the same seed and a different one for another', () => {
    expect(boltSchedule(0x7a1c3b09, 600000)).toEqual(boltSchedule(0x7a1c3b09, 600000));
    expect(boltSchedule(1, 60000)).not.toEqual(boltSchedule(2, 60000));
  });

  it('is sorted, with gaps of 4 to 9 seconds (never under MIN_GAP_MS) and the first bolt that long after the start', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const s = boltSchedule(seed, 120000);
      expect(s.length).toBeGreaterThan(8);
      expect(s[0].at).toBeGreaterThanOrEqual(GAP_MIN_MS);
      expect(s[0].at).toBeLessThanOrEqual(GAP_MAX_MS);
      for (let i = 1; i < s.length; i++) {
        const gap = s[i].at - s[i - 1].at;
        expect(gap).toBeGreaterThanOrEqual(GAP_MIN_MS);
        expect(gap).toBeLessThanOrEqual(GAP_MAX_MS);
        expect(gap).toBeGreaterThanOrEqual(MIN_GAP_MS);
      }
      for (const b of s) {
        expect(typeof b.second).toBe('boolean');
        expect(b.distance).toBeGreaterThanOrEqual(0);
        expect(b.distance).toBeLessThan(1);
        expect(b.at + BOLT_SPAN_MS).toBeLessThanOrEqual(120000);
      }
    }
  });

  it('keeps the gap across the join at least 4 s when the storm plays again from its start', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = boltSchedule(seed, 40000);
      const across = 40000 - s[s.length - 1].at + s[0].at;
      expect(across).toBeGreaterThanOrEqual(GAP_MIN_MS + BOLT_SPAN_MS);
    }
  });
});

describe('opposingTransitions (WCAG 2.3.1)', () => {
  const step = 10;
  it('is 0 for nothing, for a steady light and for ripple under 10% of the maximum', () => {
    expect(opposingTransitions([], { sampleMs: step })).toBe(0);
    expect(opposingTransitions(new Array(500).fill(0.3), { sampleMs: step })).toBe(0);
    const ripple = Array.from({ length: 500 }, (_, i) => 0.3 + 0.01 * Math.sin(i));
    expect(opposingTransitions(ripple, { sampleMs: step })).toBe(0);
  });

  it('counts one flash for one pulse and two for a pulse and its answer', () => {
    const lone = new Float64Array(300);
    for (let i = 100; i < 110; i++) lone[i] = (i - 99) / 10;
    for (let i = 110; i < 200; i++) lone[i] = Math.max(0, 1 - (i - 109) / 40);
    expect(opposingTransitions(lone, { sampleMs: step })).toBe(1);
    expect(opposingTransitions(series([{ at: 1000, second: true, distance: 0 }], 4000, step), { sampleMs: step })).toBe(2);
  });

  it('does not count a change whose darker side is at or above 0.8 (a bright light that only shimmers)', () => {
    const bright = Array.from({ length: 500 }, (_, i) => (Math.floor(i / 5) % 2 === 0 ? 0.85 : 1));
    expect(opposingTransitions(bright, { sampleMs: step })).toBe(0);
    const dim = Array.from({ length: 500 }, (_, i) => (Math.floor(i / 5) % 2 === 0 ? 0.05 : 0.6));
    expect(opposingTransitions(dim, { sampleMs: step })).toBeGreaterThan(3);
  });

  it('does not count the long tail of a fall into a window it hardly moves in', () => {
    // a flash with a slow tail, then 3 s of nothing and a second flash: the tail must not join the second flash's window
    const s = new Float64Array(1200);
    for (let i = 0; i < 1200; i++) s[i] = 0.05 + 0.5 * Math.exp(-Math.max(0, i - 50) / 100) * (i >= 50 ? 1 : 0);
    for (let i = 450; i < 1200; i++) s[i] = 0.05 + 0.002 * Math.sin(i);
    for (let i = 700; i < 760; i++) s[i] = 0.05 + 0.5 * Math.min(1, (i - 699) / 6);
    for (let i = 760; i < 1200; i++) s[i] = 0.05 + 0.5 * Math.exp(-(i - 760) / 100);
    expect(opposingTransitions(s, { sampleMs: step })).toBe(1);
  });

  it('counts a slow ramp of 10% or more once, not as a flash train', () => {
    const ramp = Array.from({ length: 2000 }, (_, i) => 0.05 + (0.5 * i) / 2000);
    expect(opposingTransitions(ramp, { sampleMs: step })).toBe(1);
  });

  it('sees a 10 Hz strobe (the failure the envelope exists to prevent)', () => {
    const strobe = Array.from({ length: 1000 }, (_, i) => (Math.floor(i / 5) % 2 === 0 ? 0.05 : 0.6));
    expect(opposingTransitions(strobe, { sampleMs: step })).toBeGreaterThanOrEqual(5);
  });

  it('can fail: a doctored schedule with bolts 300 ms apart exceeds 3 flashes in a second', () => {
    const doctored = Array.from({ length: 40 }, (_, k) => ({ at: 1000 + k * 300, second: false, distance: 0 }));
    expect(opposingTransitions(series(doctored, 14000, step), { sampleMs: step })).toBeGreaterThan(3);
    const doubled = Array.from({ length: 20 }, (_, k) => ({ at: 1000 + k * 600, second: true, distance: 0 }));
    expect(opposingTransitions(series(doubled, 14000, step), { sampleMs: step })).toBeGreaterThan(3);
  });

  it('reads bolts 100 ms apart as a steady glow, not a flash (the level never falls by 10%)', () => {
    const close = Array.from({ length: 80 }, (_, k) => ({ at: 1000 + k * 100, second: false, distance: 0 }));
    const s = series(close, 8000, step);
    expect(opposingTransitions(s, { sampleMs: step })).toBeLessThanOrEqual(1);
  });
});

describe('the generated storm stays under the three-flash limit (GFX-04, D-06, T-06.1-26)', () => {
  it('has at most 3 flashes in any one second for seeds 1 to 10000 (60 s each, sampled every 10 ms)', () => {
    let worst = 0;
    for (let seed = 1; seed <= 10000; seed++) {
      const s = boltSchedule(seed, 60000);
      const n = opposingTransitions(series(s, 60000, 10), { sampleMs: 10 });
      if (n > worst) worst = n;
      if (n > 3) throw new Error(`seed ${seed} has ${n} flashes in one second`);
    }
    // by construction a bolt is a flash and its answer: two
    expect(worst).toBe(2);
  }, 60000);

  it('holds at a 1 ms sampling too (500 seeds)', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const s = boltSchedule(seed * 7919, 60000);
      expect(opposingTransitions(series(s, 60000, 1), { sampleMs: 1 })).toBeLessThanOrEqual(2);
    }
  }, 60000);

  it('holds across the join where the storm plays again from its start', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const d = 40000;
      const s = boltSchedule(seed, d);
      const samples = [];
      for (let t = d - 9000; t < d; t += 10) samples.push(envelope(t, s));
      for (let t = 0; t < 9000; t += 10) samples.push(envelope(t, s));
      expect(opposingTransitions(samples, { sampleMs: 10 })).toBeLessThanOrEqual(2);
    }
  });
});

describe('the flasher (what the world plays)', () => {
  const FRAME = 1000 / 60;
  const run = (flasher, ms, { allowed = () => true, reduced = () => false, frame = FRAME, pulses = null } = {}) => {
    const out = [];
    for (let t = 0; t < ms; t += frame) out.push(flasher.step(frame, allowed(t), reduced(t), pulses));
    return out;
  };

  it('is the envelope over the same clock', () => {
    const s = boltSchedule(11, 60000);
    const f = createFlasher(s, 60000);
    let clock = 0;
    for (let i = 0; i < 3600; i++) {
      clock += FRAME;
      expect(f.step(FRAME, true, false)).toBeCloseTo(envelope(clock, s), 6);
    }
  });

  it('fires one pulse event for each pulse it starts and counts them', () => {
    const s = boltSchedule(5, 60000);
    const f = createFlasher(s, 60000);
    const events = [];
    run(f, 59000, { pulses: (b, second) => events.push({ at: b.at, second }) });
    const expected = s.filter((b) => b.at <= 59000).reduce((n, b) => n + 1 + (b.second && b.at + SECOND_PULSE_MS <= 59000 ? 1 : 0), 0);
    expect(events.length).toBe(expected);
    expect(f.count).toBe(expected);
    expect(events.filter((e) => e.second).every((e) => s.some((b) => b.at === e.at && b.second))).toBe(true);
  });

  it('shows nothing and fires nothing under reduced motion', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const f = createFlasher(boltSchedule(seed, 60000), 60000);
      let fired = 0;
      const levels = run(f, 90000, { reduced: () => true, pulses: () => fired++ });
      expect(Math.max(...levels)).toBe(0);
      expect(fired).toBe(0);
      expect(f.count).toBe(0);
      expect(opposingTransitions(levels, { sampleMs: FRAME })).toBe(0);
    }
  });

  it('cancels a bolt sounding when motion becomes reduced, and goes on from where the clock was', () => {
    const s = [{ at: 1000, second: true, distance: 0 }];
    const f = createFlasher(s, 30000);
    run(f, 1200);
    expect(f.level).toBeGreaterThan(0.3);
    expect(f.step(FRAME, true, true)).toBe(0);
    expect(f.step(FRAME, true, false)).toBe(0);
    for (let i = 0; i < 200; i++) expect(f.step(FRAME, true, false)).toBe(0);
  });

  it('fires nothing while the gate is closed, and never a second pulse once it closes (a sounding bolt just falls)', () => {
    // a gate closed from the start: nothing
    const closed = createFlasher(boltSchedule(3, 60000), 60000);
    expect(Math.max(...run(closed, 59000, { allowed: () => false }))).toBe(0);
    expect(closed.count).toBe(0);
    // a gate that closes just after a first pulse starts: the second pulse is not fired, the level falls smoothly
    const s = [{ at: 1000, second: true, distance: 0 }];
    const f = createFlasher(s, 30000);
    const levels = run(f, 5000, { allowed: (t) => t < 1200 });
    expect(f.count).toBe(1);
    for (let i = 1; i < levels.length; i++) {
      if (i * FRAME > 1000 + RISE_MS + 20) expect(levels[i]).toBeLessThanOrEqual(levels[i - 1] + 1e-12);
    }
  });

  it('stays under the limit when the gate closes at any moment (500 seeds, gate closed at a seeded time)', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const s = boltSchedule(seed, 60000);
      const f = createFlasher(s, 60000);
      const closeAt = 5000 + ((seed * 977) % 50000);
      const levels = run(f, 59000, { allowed: (t) => t < closeAt });
      expect(opposingTransitions(levels, { sampleMs: FRAME })).toBeLessThanOrEqual(2);
    }
  });

  it('keeps the limit when frames are slow or irregular (the clock moves at most MAX_STEP_MS a frame)', () => {
    expect(MAX_STEP_MS).toBe(100);
    for (const frame of [16.7, 33, 100, 250, 1000]) {
      const f = createFlasher(boltSchedule(9, 60000), 60000);
      const levels = [];
      for (let t = 0; t < 600000; t += frame) levels.push(f.step(frame, true, false));
      // judged over the frames as they would be shown (a shown frame lasts until the next)
      const shown = [];
      for (const l of levels) for (let k = 0; k < Math.max(1, Math.round(frame / 10)); k++) shown.push(l);
      expect(opposingTransitions(shown, { sampleMs: 10 })).toBeLessThanOrEqual(3);
    }
  });

  it('plays the schedule again from its start without a bolt close to the last', () => {
    const s = boltSchedule(4, 40000);
    const f = createFlasher(s, 40000);
    const at = [];
    for (let t = 0; t < 130000; t += 20) {
      const c = f.count;
      f.step(20, true, false);
      if (f.count > c) at.push(t);
    }
    for (let i = 1; i < at.length; i++) expect(at[i] - at[i - 1]).toBeGreaterThan(300);
    expect(f.count).toBeGreaterThan(s.length * 2);
  });

  it('is shut by the light curve: no bolt starts at a daylight above 0.40 or in the finale', () => {
    const s = boltSchedule(8, 60000);
    for (const [daylight, finale] of [[0.41, false], [0.5, false], [0.9, true], [0.08, true]]) {
      const f = createFlasher(s, 60000);
      const gate = boltsAllowed(daylight, finale);
      expect(gate).toBe(false);
      run(f, 59000, { allowed: () => gate });
      expect(f.count).toBe(0);
    }
    const open = createFlasher(s, 60000);
    run(open, 59000, { allowed: () => boltsAllowed(0.08, false) });
    expect(open.count).toBeGreaterThan(5);
  });

  it('has a loop long enough for a long game', () => {
    expect(STORM_LOOP_MS).toBeGreaterThanOrEqual(10 * 60 * 1000);
    expect(boltSchedule(0x7a1c3b09, STORM_LOOP_MS).length).toBeGreaterThan(100);
  });
});
