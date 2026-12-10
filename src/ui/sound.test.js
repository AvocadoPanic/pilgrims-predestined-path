import { describe, it, expect, vi } from 'vitest';
import { createSound, CUES, MASTER_GAIN } from './sound.js';
import { RAIN, THUNDER, SUB_LEVEL } from './stormSound.js';

/* A recording fake of the Web Audio objects the engine uses. Every AudioParam call is kept with its arguments, every
   node keeps what it was connected to, and the context's currentTime is a number the test moves forward. */
function fakeAudio({ throwOnCreate = false, throwOnResume = false, rejectResume = false } = {}) {
  const log = { contexts: [], oscillators: [], gains: [], sources: [], filters: [], buffers: [] };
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
  class FakeContext {
    constructor() {
      if (throwOnCreate) throw new Error('no context for you');
      this.state = 'suspended';
      this.resumed = 0;
      this.destination = { name: 'destination' };
      this.sampleRate = 100;
      log.contexts.push(this);
    }
    get currentTime() {
      return clock.t;
    }
    resume() {
      this.resumed += 1;
      if (throwOnResume) throw new Error('not allowed');
      if (rejectResume) return Promise.reject(new Error('not allowed'));
      this.state = 'running';
      return Promise.resolve();
    }
    createGain() {
      const g = node({ gain: param(1) });
      log.gains.push(g);
      return g;
    }
    createOscillator() {
      const o = node({ type: 'sine', frequency: param(440), starts: [], stops: [] });
      o.start = (t) => o.starts.push(t);
      o.stop = (t) => o.stops.push(t);
      log.oscillators.push(o);
      return o;
    }
    createBuffer(channels, length, rate) {
      const data = new Float32Array(length);
      const b = { channels, length, rate, getChannelData: () => data };
      log.buffers.push(b);
      return b;
    }
    createBufferSource() {
      const s = node({ buffer: null, loop: false, starts: [], stops: [] });
      s.start = (...a) => s.starts.push(a);
      s.stop = (t) => s.stops.push(t);
      log.sources.push(s);
      return s;
    }
    createBiquadFilter() {
      const f = node({ type: 'lowpass', frequency: param(350), Q: param(1) });
      log.filters.push(f);
      return f;
    }
  }
  return { AudioCtx: FakeContext, log, clock };
}

const visible = { visibilityState: 'visible' };
const settingsWith = (muted) => {
  const writes = [];
  return { readMuted: () => muted, writeMuted: (b) => writes.push(b), writes };
};
const masterOf = (log) => log.gains.filter((g) => g.connected.includes(log.contexts[0]?.destination));
const voicesFor = (cue) => cue.notes.reduce((n, note) => n + 1 + (note.partials ? note.partials.length : 0), 0);

/* A store that has had its first tap, with a running fake context. */
function unlocked(opts = {}) {
  const audio = fakeAudio();
  const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible, ...opts });
  store.unlock();
  return { ...audio, store };
}

// The UI-SPEC "Sound" cue table, in seconds and hertz.
const TABLE = {
  draw: { wave: 'triangle', gain: 0.08, notes: [{ at: 0, dur: 0.07, sweep: [900, 1800] }] },
  step: { wave: 'triangle', gain: 0.06, notes: [{ at: 0, dur: 0.045, sweep: [392, 330] }] },
  flight: { wave: 'sine', gain: 0.06, notes: [{ at: 0, dur: 0.3, sweep: [400, 800, 400] }] },
  question: { wave: 'sine', gain: 0.09, notes: [{ at: 0, dur: 0.26, freq: 440 }, { at: 0.09, dur: 0.26, freq: 659 }] },
  trap: { wave: 'triangle', gain: 0.09, notes: [{ at: 0, dur: 0.38, freq: 220 }, { at: 0.18, dur: 0.38, freq: 165 }] },
  freed: {
    wave: 'sine',
    gain: 0.09,
    notes: [
      { at: 0, dur: 0.22, freq: 523 },
      { at: 0.08, dur: 0.22, freq: 659 },
      { at: 0.16, dur: 0.22, freq: 784 },
    ],
  },
  shortcut: {
    wave: 'sine',
    gain: 0.09,
    notes: [
      { at: 0, dur: 0.18, freq: 523 },
      { at: 0.06, dur: 0.18, freq: 587 },
      { at: 0.12, dur: 0.18, freq: 659 },
      { at: 0.18, dur: 0.18, freq: 784 },
      { at: 0.24, dur: 0.18, freq: 880 },
    ],
  },
  right: {
    wave: 'sine',
    gain: 0.11,
    notes: [
      { at: 0, dur: 0.42, freq: 659, partials: [{ ratio: 2, level: 0.3 }] },
      { at: 0.11, dur: 0.42, freq: 880, partials: [{ ratio: 2, level: 0.3 }] },
    ],
  },
  pass: { wave: 'sine', gain: 0.05, notes: [{ at: 0, dur: 0.2, freq: 392 }] },
  glory: {
    wave: 'sine',
    gain: 0.12,
    notes: [
      ...[349, 440, 523].map((freq) => ({ at: 0, dur: 0.9, freq, partials: [{ ratio: 2, level: 0.4 }, { ratio: 3, level: 0.2 }] })),
      ...[330, 392, 523].map((freq) => ({ at: 0.9, dur: 1.5, release: 0.6, freq, partials: [{ ratio: 2, level: 0.4 }, { ratio: 3, level: 0.2 }] })),
    ],
  },
};
const IDS = Object.keys(TABLE);

describe('the cue table (UI-SPEC "Sound")', () => {
  it('has exactly the ten cues', () => {
    expect(Object.keys(CUES).sort()).toEqual([...IDS].sort());
  });

  it.each(IDS)('cue %s matches the UI-SPEC row: wave, peak gain, notes, offsets, durations, partials', (id) => {
    expect(CUES[id]).toEqual(TABLE[id]);
  });

  it('the master gain is 0.5', () => {
    expect(MASTER_GAIN).toBe(0.5);
  });
});

describe('the first tap rule (D-20)', () => {
  it('makes no context and plays nothing before unlock', () => {
    const audio = fakeAudio();
    const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible });
    for (const id of IDS) store.play(id);
    expect(audio.log.contexts).toHaveLength(0);
    expect(audio.log.oscillators).toHaveLength(0);
  });

  it('unlock makes one context, resumes it, and a second unlock makes no second one', () => {
    const { log, store } = unlocked();
    expect(log.contexts).toHaveLength(1);
    expect(log.contexts[0].resumed).toBe(1);
    store.unlock();
    expect(log.contexts).toHaveLength(1);
    expect(log.contexts[0].resumed).toBe(1);
  });

  it('a second unlock resumes a context the browser suspended again', () => {
    const { log, store } = unlocked();
    log.contexts[0].state = 'suspended';
    store.unlock();
    expect(log.contexts[0].resumed).toBe(2);
  });

  it('routes every cue through one master gain at 0.5 that feeds the destination', () => {
    const { log, store, clock } = unlocked();
    for (const id of IDS) {
      store.play(id);
      clock.t += 5;
    }
    const masters = masterOf(log);
    expect(masters).toHaveLength(1);
    expect(masters[0].gain.value).toBe(0.5);
    for (const o of log.oscillators) {
      expect(o.connected).toHaveLength(1);
      expect(o.connected[0].connected).toEqual([masters[0]]);
    }
  });
});

describe('each cue as played', () => {
  it.each(IDS)('cue %s makes the oscillators its table row asks for', (id) => {
    const { log, store } = unlocked();
    store.play(id);
    const want = voicesFor(TABLE[id]);
    expect(log.oscillators).toHaveLength(want);
    expect(log.oscillators.every((o) => o.type === TABLE[id].wave)).toBe(true);
    // The first oscillator of each note is the note itself, at the table's frequency and start.
    let i = 0;
    for (const note of TABLE[id].notes) {
      const o = log.oscillators[i];
      const f0 = note.sweep ? note.sweep[0] : note.freq;
      expect(o.frequency.calls[0]).toEqual(['setValueAtTime', f0, note.at]);
      expect(o.starts).toEqual([note.at]);
      const peak = o.connected[0].gain.calls[1][1];
      expect(peak).toBeCloseTo(TABLE[id].gain, 10);
      for (const p of note.partials || []) {
        i += 1;
        const po = log.oscillators[i];
        expect(po.frequency.calls[0][1]).toBeCloseTo(f0 * p.ratio, 10);
        expect(po.connected[0].gain.calls[1][1]).toBeCloseTo(TABLE[id].gain * p.level, 10);
      }
      i += 1;
    }
  });

  it('a sweep ends on its last frequency at the end of the note', () => {
    const { log, store } = unlocked();
    store.play('flight');
    expect(log.oscillators[0].frequency.calls).toEqual([
      ['setValueAtTime', 400, 0],
      ['linearRampToValueAtTime', 800, 0.15],
      ['linearRampToValueAtTime', 400, 0.3],
    ]);
  });

  it('every gain envelope starts at 0.0001, peaks 5ms later and ends with an exponential ramp to 0.0001', () => {
    const { log, store, clock } = unlocked();
    for (const id of IDS) {
      store.play(id);
      clock.t += 5;
    }
    expect(log.oscillators.length).toBeGreaterThan(30);
    for (const o of log.oscillators) {
      const calls = o.connected[0].gain.calls;
      const s = o.starts[0];
      expect(calls[0]).toEqual(['setValueAtTime', 0.0001, s]);
      expect(calls[1][0]).toBe('linearRampToValueAtTime');
      expect(calls[1][2]).toBeCloseTo(s + 0.005, 10);
      const last = calls[calls.length - 1];
      expect(last[0]).toBe('exponentialRampToValueAtTime');
      expect(last[1]).toBe(0.0001);
      // The oscillator stops only after its envelope has decayed.
      expect(o.stops[0]).toBeGreaterThan(last[2]);
    }
  });

  it('no exponential ramp in any of the ten cues targets 0', () => {
    const { log, store, clock } = unlocked();
    for (const id of IDS) {
      store.play(id);
      clock.t += 5;
    }
    const ramps = log.gains.flatMap((g) => g.gain.calls).filter((c) => c[0] === 'exponentialRampToValueAtTime');
    expect(ramps.length).toBe(log.oscillators.length);
    expect(ramps.every((c) => c[1] > 0)).toBe(true);
  });

  it('the second glory chord holds its peak until its 600ms release', () => {
    const { log, store } = unlocked();
    store.play('glory');
    const second = log.oscillators.find((o) => o.starts[0] === 0.9);
    const calls = second.connected[0].gain.calls;
    expect(calls[2]).toEqual(['setValueAtTime', 0.12, 1.8]);
    expect(calls[3][2]).toBeCloseTo(2.4, 10);
  });
});

describe('mute (D-21)', () => {
  it('is on by default with no settings store', () => {
    const audio = fakeAudio();
    expect(createSound({ AudioCtx: audio.AudioCtx, doc: visible }).getSnapshot()).toBe('on');
  });

  it('reads the remembered choice once at creation', () => {
    const audio = fakeAudio();
    const settings = { readMuted: vi.fn(() => false), writeMuted: () => {} };
    const store = createSound({ AudioCtx: audio.AudioCtx, settings, doc: visible });
    store.unlock();
    store.play('draw');
    store.getSnapshot();
    expect(settings.readMuted).toHaveBeenCalledTimes(1);
  });

  it("starts 'off' when the settings read muted, and plays nothing", () => {
    const { log, store } = unlocked({ settings: settingsWith(true) });
    expect(store.getSnapshot()).toBe('off');
    store.play('draw');
    expect(log.oscillators).toHaveLength(0);
    expect(masterOf(log)[0].gain.value).toBe(0);
  });

  it('toggle writes the new choice to the settings store each time', () => {
    const settings = settingsWith(false);
    const { store } = unlocked({ settings });
    store.toggle();
    store.toggle();
    expect(settings.writes).toEqual([true, false]);
  });

  it('muting moves the master gain toward 0 with a 0.01 time constant and stops live oscillators', () => {
    const { log, store, clock } = unlocked({ settings: settingsWith(false) });
    store.play('glory');
    clock.t = 0.5;
    store.toggle();
    const master = masterOf(log)[0];
    expect(master.gain.calls).toEqual([
      ['cancelScheduledValues', 0.5],
      ['setTargetAtTime', 0, 0.5, 0.01],
    ]);
    // Every oscillator of the chord, sounding or still scheduled, is told to stop now.
    expect(log.oscillators.every((o) => o.stops.includes(0.5))).toBe(true);
    expect(store.getSnapshot()).toBe('off');
    store.play('draw');
    expect(log.oscillators).toHaveLength(voicesFor(TABLE.glory));
  });

  it('unmuting moves the master gain back toward 0.5 and plays again', () => {
    const { log, store, clock } = unlocked({ settings: settingsWith(true) });
    clock.t = 1;
    store.toggle();
    expect(masterOf(log)[0].gain.calls).toEqual([
      ['cancelScheduledValues', 1],
      ['setTargetAtTime', 0.5, 1, 0.01],
    ]);
    store.play('draw');
    expect(log.oscillators).toHaveLength(1);
  });

  it('a mute before the first tap is kept: the first context starts silent', () => {
    const audio = fakeAudio();
    const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible, settings: settingsWith(false) });
    store.toggle();
    store.unlock();
    expect(masterOf(audio.log)[0].gain.value).toBe(0);
    store.play('draw');
    expect(audio.log.oscillators).toHaveLength(0);
  });

  it('toggle works when passed around unbound', () => {
    const { store } = unlocked();
    const { toggle } = store;
    toggle();
    expect(store.getSnapshot()).toBe('off');
  });

  it('setMuted to the same value changes nothing and writes nothing', () => {
    const settings = settingsWith(false);
    const { store } = unlocked({ settings });
    const l = vi.fn();
    store.subscribe(l);
    store.setMuted(false);
    expect(l).not.toHaveBeenCalled();
    expect(settings.writes).toEqual([]);
  });
});

describe('when not to play', () => {
  it('plays nothing while the tab is hidden', () => {
    const audio = fakeAudio();
    const doc = { visibilityState: 'hidden' };
    const store = createSound({ AudioCtx: audio.AudioCtx, doc });
    store.unlock();
    for (const id of IDS) store.play(id);
    expect(audio.log.oscillators).toHaveLength(0);
    doc.visibilityState = 'visible';
    store.play('draw');
    expect(audio.log.oscillators).toHaveLength(1);
  });

  it('ignores a cue played again while its last instance is still sounding', () => {
    const { log, store, clock } = unlocked();
    store.play('question');
    const one = log.oscillators.length;
    clock.t = 0.2;
    store.play('question');
    expect(log.oscillators).toHaveLength(one);
    clock.t = 0.36;
    store.play('question');
    expect(log.oscillators).toHaveLength(one * 2);
  });

  it('a different cue may sound at the same time', () => {
    const { log, store } = unlocked();
    store.play('trap');
    store.play('draw');
    expect(log.oscillators).toHaveLength(voicesFor(TABLE.trap) + 1);
  });

  it("'step' twice 50ms apart plays once", () => {
    const { log, store, clock } = unlocked();
    store.play('step');
    clock.t = 0.05;
    store.play('step');
    expect(log.oscillators).toHaveLength(1);
  });

  it("'step' twice 70ms apart plays twice, and eight steps 70ms apart play eight times", () => {
    const { log, store, clock } = unlocked();
    store.play('step');
    clock.t = 0.07;
    store.play('step');
    expect(log.oscillators).toHaveLength(2);
    for (let i = 2; i < 8; i++) {
      clock.t = Math.round(i * 70) / 1000;
      store.play('step');
    }
    expect(log.oscillators).toHaveLength(8);
  });

  it('an unknown cue id plays nothing and does not throw', () => {
    const { log, store } = unlocked();
    expect(() => store.play('fanfare')).not.toThrow();
    expect(log.oscillators).toHaveLength(0);
  });
});

describe('browsers without Web Audio, or with a broken one', () => {
  it("with no AudioCtx the snapshot is 'none' and nothing throws", () => {
    const settings = settingsWith(false);
    const store = createSound({ AudioCtx: undefined, settings, doc: visible });
    const l = vi.fn();
    store.subscribe(l);
    expect(store.getSnapshot()).toBe('none');
    expect(() => {
      store.unlock();
      store.play('draw');
      store.toggle();
      store.setMuted(true);
    }).not.toThrow();
    expect(store.getSnapshot()).toBe('none');
    expect(l).not.toHaveBeenCalled();
    expect(settings.writes).toEqual([]);
  });

  it("the server snapshot is 'none'", () => {
    const audio = fakeAudio();
    expect(createSound({ AudioCtx: audio.AudioCtx }).getServerSnapshot()).toBe('none');
  });

  it('a constructor that throws leaves the store silent and never throws', () => {
    const audio = fakeAudio({ throwOnCreate: true });
    const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible });
    expect(() => {
      store.unlock();
      store.play('draw');
      store.toggle();
      store.toggle();
    }).not.toThrow();
    expect(audio.log.oscillators).toHaveLength(0);
    expect(store.getSnapshot()).toBe('on');
  });

  it('a resume() that throws leaves the store silent and never throws', () => {
    const audio = fakeAudio({ throwOnResume: true });
    const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible });
    expect(() => {
      store.unlock();
      store.play('draw');
    }).not.toThrow();
    expect(audio.log.oscillators).toHaveLength(0);
  });

  it('a resume() that rejects is caught and the store stays silent', async () => {
    const audio = fakeAudio({ rejectResume: true });
    const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible });
    store.unlock();
    await Promise.resolve();
    await Promise.resolve();
    store.play('draw');
    expect(audio.log.oscillators).toHaveLength(0);
  });
});

describe('subscribers', () => {
  it('are called once per toggle and not after unsubscribe', () => {
    const { store } = unlocked();
    const l = vi.fn();
    const off = store.subscribe(l);
    store.toggle();
    expect(l).toHaveBeenCalledTimes(1);
    store.toggle();
    expect(l).toHaveBeenCalledTimes(2);
    off();
    store.toggle();
    expect(l).toHaveBeenCalledTimes(2);
  });
});

/* ─── The storm (plan 06.1-18, D-06): thunder after the flash, inside the same mute and mix ─── */

const rand = () => 0.5;
const stormOpts = (extra = {}) => ({ random: rand, ...extra });
const mutableDoc = () => ({ visibilityState: 'visible' });

describe('thunder', () => {
  it('after unlock makes one buffer source through a 220 Hz low-pass and a 0.2 gain, starting 0.5 s from now, plus a 55 Hz oscillator', () => {
    const { log, store, clock } = unlocked(stormOpts());
    clock.t = 3;
    store.thunder(0.2, 500);
    expect(log.sources).toHaveLength(1);
    const src = log.sources[0];
    expect(src.loop).toBe(false);
    expect(src.starts[0][0]).toBeCloseTo(3.5, 6);
    const filter = src.connected[0];
    expect(filter.type).toBe('lowpass');
    expect(filter.frequency.value).toBe(THUNDER.lowpass);
    const gain = filter.connected[0];
    expect(gain.gain.calls.find((c) => c[0] === 'linearRampToValueAtTime')[1]).toBe(0.2);
    const sub = log.oscillators.filter((o) => o.frequency.value === 55);
    expect(sub).toHaveLength(1);
    expect(sub[0].starts[0]).toBeCloseTo(3.5, 6);
  });

  it('feeds the one master gain, so one mute covers it', () => {
    const { log, store } = unlocked(stormOpts());
    store.thunder(0.2, 500);
    const master = masterOf(log)[0];
    expect(log.sources[0].connected[0].connected[0].connected).toEqual([master]);
    expect(log.oscillators[0].connected[0].connected).toEqual([master]);
  });

  it('with no delay asked picks a seeded one from 400 to 1600 ms', () => {
    const { log, store } = unlocked({ random: () => 0 });
    store.thunder();
    expect(log.sources[0].starts[0][0]).toBeCloseTo(0.4, 6);
    expect(log.sources[0].connected[0].connected[0].gain.calls.find((c) => c[0] === 'linearRampToValueAtTime')[1]).toBe(THUNDER.peak);
  });

  it('makes nothing before unlock', () => {
    const audio = fakeAudio();
    const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible, random: rand });
    store.thunder(0.2, 500);
    expect(audio.log.contexts).toHaveLength(0);
    expect(audio.log.sources).toHaveLength(0);
    expect(audio.log.oscillators).toHaveLength(0);
  });

  it('makes nothing while muted, and again after the sound is back on', () => {
    const { log, store } = unlocked(stormOpts());
    store.setMuted(true);
    store.thunder(0.2, 500);
    expect(log.sources).toHaveLength(0);
    store.setMuted(false);
    store.thunder(0.2, 500);
    expect(log.sources).toHaveLength(1);
  });

  it('makes nothing while the tab is hidden', () => {
    const doc = mutableDoc();
    const { log, store } = unlocked(stormOpts({ doc }));
    doc.visibilityState = 'hidden';
    store.thunder(0.2, 500);
    expect(log.sources).toHaveLength(0);
    doc.visibilityState = 'visible';
    store.thunder(0.2, 500);
    expect(log.sources).toHaveLength(1);
  });

  it('makes nothing while a context the browser would not resume sits suspended', async () => {
    const audio = fakeAudio({ rejectResume: true });
    const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible, random: rand });
    store.unlock();
    await Promise.resolve();
    await Promise.resolve();
    store.thunder(0.2, 500);
    expect(audio.log.sources).toHaveLength(0);
  });

  it('does nothing, and does not throw, with no seeded generator or no Web Audio', () => {
    const noRandom = unlocked();
    expect(() => noRandom.store.thunder(0.2, 500)).not.toThrow();
    expect(noRandom.log.sources).toHaveLength(0);
    const none = createSound({ doc: visible, random: rand });
    expect(() => {
      none.unlock();
      none.thunder(0.2, 500);
      none.rain(1);
      none.stopRain();
    }).not.toThrow();
  });

  it('a mute stops a thunder that is still waiting', () => {
    const { log, store, clock } = unlocked(stormOpts());
    store.thunder(0.2, 1500);
    clock.t = 0.5;
    store.setMuted(true);
    expect(log.sources[0].stops.at(-1)).toBe(0.5);
    expect(log.oscillators[0].stops.at(-1)).toBe(0.5);
  });

  it('a scheduling error from a broken context is swallowed', () => {
    const { log, store } = unlocked(stormOpts());
    const ctx = log.contexts[0];
    ctx.createBufferSource = () => {
      throw new Error('closed');
    };
    expect(() => store.thunder(0.2, 500)).not.toThrow();
  });
});

describe('the rain bed, stopRain and the mute', () => {
  it('rain after unlock starts one looping buffer source through the master gain, and stopRain stops it', () => {
    const { log, store, clock } = unlocked(stormOpts());
    clock.t = 2;
    store.rain(1);
    expect(log.sources).toHaveLength(1);
    const bed = log.sources[0];
    expect(bed.loop).toBe(true);
    expect(bed.stops).toHaveLength(0);
    store.stopRain();
    expect(bed.stops).toHaveLength(1);
    expect(bed.stops[0]).toBeGreaterThanOrEqual(2);
    expect(bed.stops[0]).toBeLessThan(2.2);
  });

  it('muting stops the bed too, and the master gain goes to 0', () => {
    const { log, store, clock } = unlocked(stormOpts());
    store.rain(1);
    const bed = log.sources[0];
    clock.t = 4;
    store.setMuted(true);
    expect(bed.stops.length).toBeGreaterThanOrEqual(1);
    expect(bed.stops.at(-1)).toBeLessThan(4.2);
    const master = masterOf(log)[0];
    expect(master.gain.calls.at(-1)).toEqual(['setTargetAtTime', 0, 4, 0.01]);
  });

  it('keeps the same noise buffer for the bed and every thunder, made once', () => {
    const { log, store } = unlocked(stormOpts());
    store.rain(1);
    store.thunder(0.2, 500);
    store.thunder(0.2, 900);
    expect(log.buffers).toHaveLength(1);
    expect(log.sources.every((s) => s.buffer === log.buffers[0])).toBe(true);
  });

  it('holds the cue table as it was: the storm adds no cue and moves no cue', () => {
    expect(Object.keys(CUES)).toHaveLength(10);
    const { log, store } = unlocked(stormOpts());
    store.play('draw');
    expect(log.oscillators).toHaveLength(1);
    expect(log.sources).toHaveLength(0);
  });
});

describe('the Classic and no-generator paths keep the Phase 6 sound exactly', () => {
  it('a store with no random option plays the ten cues with no buffer, filter or looping source', () => {
    const { log, store, clock } = unlocked();
    for (const id of IDS) {
      store.play(id);
      clock.t += 5;
    }
    store.rain(1);
    store.thunder(0.2, 500);
    expect(log.sources).toHaveLength(0);
    expect(log.buffers).toHaveLength(0);
    expect(log.filters).toHaveLength(0);
    expect(log.oscillators).toHaveLength(IDS.reduce((n, id) => n + voicesFor(TABLE[id]), 0));
  });
});

/* --- The rain bed that follows the light, its stops, and the finale hook (plan 06.1-18, task 2) --- */

// The nodes of a bed: source -> band-pass -> sway gain -> level gain -> master.
const bedOf = (log, i = 0) => {
  const source = log.sources.filter((x) => x.loop)[i];
  const band = source.connected[0];
  const sway = band.connected[0];
  const level = sway.connected[0];
  return { source, band, sway, level };
};
// A document whose visibility a test can change and tell the store about.
function listenedDoc() {
  const listeners = [];
  const doc = {
    visibilityState: 'visible',
    addEventListener: (type, fn) => type === 'visibilitychange' && listeners.push(fn),
    set(state) {
      doc.visibilityState = state;
      listeners.forEach((fn) => fn());
    },
  };
  return doc;
}
const loops = (log) => log.sources.filter((x) => x.loop);

describe('the rain bed as built', () => {
  it('is the noise looped through a 900 to 3500 Hz band-pass, a slow sway and a level gain that feeds the master', () => {
    const { log, store } = unlocked(stormOpts());
    store.rain(1);
    const { source, band, sway, level } = bedOf(log);
    expect(source.loop).toBe(true);
    expect(band.type).toBe('bandpass');
    expect(band.frequency.value).toBeCloseTo(Math.sqrt(RAIN.low * RAIN.high), 6);
    expect(band.Q.value).toBeCloseTo(Math.sqrt(RAIN.low * RAIN.high) / (RAIN.high - RAIN.low), 6);
    expect(level.connected).toEqual([masterOf(log)[0]]);
    // the sway is a slow sine on the sway gain that can only lower the level: its top is 1
    const lfo = log.oscillators.find((o) => o.frequency.value < 1);
    expect(lfo.type).toBe('sine');
    expect(lfo.frequency.value).toBeLessThan(0.5);
    const depth = lfo.connected[0];
    expect(depth.connected).toContain(sway.gain);
    expect(sway.gain.value + depth.gain.value).toBeLessThanOrEqual(1);
    expect(sway.gain.value - depth.gain.value).toBeGreaterThan(0.5);
  });
});

describe('the bed follows the rain density', () => {
  it('rain(1) ramps the level from 0 to 0.04 over one second', () => {
    const { log, store, clock } = unlocked(stormOpts());
    clock.t = 5;
    store.rain(1);
    const { level } = bedOf(log);
    expect(level.gain.value).toBe(0);
    const calls = level.gain.calls;
    expect(calls.at(-2)).toEqual(['setValueAtTime', 0, 5]);
    expect(calls.at(-1)).toEqual(['linearRampToValueAtTime', RAIN.peak, 6]);
  });

  it('a lower density ramps to that share of the peak: 0.35 gives 0.014, from where the level had got to', () => {
    const { log, store, clock } = unlocked(stormOpts());
    clock.t = 5;
    store.rain(1);
    clock.t = 10;
    store.rain(0.35);
    const { level } = bedOf(log);
    expect(loops(log)).toHaveLength(1);
    expect(level.gain.calls.at(-2)).toEqual(['setValueAtTime', RAIN.peak, 10]);
    expect(level.gain.calls.at(-1)[0]).toBe('linearRampToValueAtTime');
    expect(level.gain.calls.at(-1)[1]).toBeCloseTo(0.014, 10);
    expect(level.gain.calls.at(-1)[2]).toBe(11);
  });

  it('a change in the middle of a ramp starts from the level it had reached', () => {
    const { log, store, clock } = unlocked(stormOpts());
    clock.t = 0;
    store.rain(1);
    clock.t = 0.5;
    store.rain(0.5);
    const { level } = bedOf(log);
    expect(level.gain.calls.at(-2)[1]).toBeCloseTo(0.02, 10);
  });

  it('the same density again changes nothing', () => {
    const { log, store } = unlocked(stormOpts());
    store.rain(0.6);
    const { level } = bedOf(log);
    const n = level.gain.calls.length;
    store.rain(0.6);
    store.rain(0.6);
    expect(level.gain.calls).toHaveLength(n);
    expect(log.sources).toHaveLength(1);
  });

  it('a density of 0 fades the bed out over a second and ends it; the next density starts a new one', () => {
    const { log, store, clock } = unlocked(stormOpts());
    clock.t = 2;
    store.rain(1);
    clock.t = 8;
    store.rain(0);
    const first = bedOf(log);
    expect(first.level.gain.calls.at(-1)).toEqual(['linearRampToValueAtTime', 0, 9]);
    expect(first.source.stops.at(-1)).toBeGreaterThan(9);
    expect(first.source.stops.at(-1)).toBeLessThan(9.1);
    clock.t = 20;
    store.rain(0.4);
    expect(loops(log)).toHaveLength(2);
  });

  it('clamps a density outside 0 to 1 and treats a bad one as 0', () => {
    const { log, store } = unlocked(stormOpts());
    store.rain(7);
    expect(bedOf(log).level.gain.calls.at(-1)[1]).toBe(RAIN.peak);
    store.rain(Number.NaN);
    expect(bedOf(log).level.gain.calls.at(-1)[1]).toBe(0);
  });
});

describe('the bed and the first tap, mute and hidden tab (D-20, D-21)', () => {
  it('makes nothing before unlock, and starts at the density asked for once a tap has made the context', () => {
    const audio = fakeAudio();
    const store = createSound({ AudioCtx: audio.AudioCtx, doc: visible, random: rand });
    store.rain(0.5);
    expect(audio.log.contexts).toHaveLength(0);
    expect(audio.log.sources).toHaveLength(0);
    store.unlock();
    expect(audio.log.sources).toHaveLength(1);
    expect(bedOf(audio.log).level.gain.calls.at(-1)[1]).toBeCloseTo(0.02, 10);
  });

  it('muting stops the bed at once, unmuting brings it back at the last density, and the mute is still the stored one', () => {
    const settings = settingsWith(false);
    const { log, store, clock } = unlocked(stormOpts({ settings }));
    store.rain(0.5);
    const { source } = bedOf(log);
    clock.t = 3;
    store.setMuted(true);
    expect(source.stops.at(-1)).toBeLessThan(3.1);
    expect(settings.writes).toEqual([true]);
    // a density asked for while muted is remembered but makes no sound
    store.rain(1);
    expect(loops(log)).toHaveLength(1);
    clock.t = 6;
    store.setMuted(false);
    expect(settings.writes).toEqual([true, false]);
    expect(loops(log)).toHaveLength(2);
    expect(bedOf(log, 1).level.gain.calls.at(-1)[1]).toBe(RAIN.peak);
  });

  it('a hidden tab stops the bed and a shown one brings it back at the last density', () => {
    const doc = listenedDoc();
    const { log, store, clock } = unlocked(stormOpts({ doc }));
    store.rain(0.5);
    const { source } = bedOf(log);
    clock.t = 4;
    doc.set('hidden');
    expect(source.stops.at(-1)).toBeLessThan(4.1);
    store.rain(0.5);
    expect(loops(log)).toHaveLength(1);
    doc.set('visible');
    expect(loops(log)).toHaveLength(2);
    expect(bedOf(log, 1).level.gain.calls.at(-1)[1]).toBeCloseTo(0.02, 10);
  });

  it('a hidden tab also stops a thunder still waiting', () => {
    const doc = listenedDoc();
    const { log, store, clock } = unlocked(stormOpts({ doc }));
    store.thunder(0.2, 1500);
    clock.t = 0.2;
    doc.set('hidden');
    expect(log.sources[0].stops.at(-1)).toBe(0.2);
  });

  it('listens for the tab only after the first tap, and once', () => {
    const doc = listenedDoc();
    const add = vi.spyOn(doc, 'addEventListener');
    const audio = fakeAudio();
    const store = createSound({ AudioCtx: audio.AudioCtx, doc, random: rand });
    expect(add).not.toHaveBeenCalled();
    store.unlock();
    expect(add).toHaveBeenCalledTimes(1);
    store.unlock();
    expect(add).toHaveBeenCalledTimes(1);
  });

  it('stopRain ends the bed for good: unmuting or showing the tab does not bring it back', () => {
    const doc = listenedDoc();
    const { log, store } = unlocked(stormOpts({ doc }));
    store.rain(1);
    store.stopRain();
    store.setMuted(true);
    store.setMuted(false);
    doc.set('hidden');
    doc.set('visible');
    expect(loops(log)).toHaveLength(1);
  });

  it('knows nothing of motion: the bed sounds the same level with reduced motion', () => {
    const { log, store } = unlocked(stormOpts());
    store.rain(0.35);
    expect(bedOf(log).level.gain.calls.at(-1)[1]).toBeCloseTo(0.014, 10);
  });
});

describe('finaleStorm', () => {
  it('fades the bed to 0 over 1.0 s and schedules one thunder at 0.10', () => {
    const { log, store, clock } = unlocked(stormOpts());
    store.rain(0.35);
    clock.t = 30;
    store.finaleStorm();
    const { level, source } = bedOf(log);
    expect(level.gain.calls.at(-1)).toEqual(['linearRampToValueAtTime', 0, 31]);
    expect(source.stops.at(-1)).toBeGreaterThan(31);
    expect(source.stops.at(-1)).toBeLessThan(31.1);
    const thunders = log.sources.filter((x) => !x.loop);
    expect(thunders).toHaveLength(1);
    expect(thunders[0].connected[0].connected[0].gain.calls.find((c) => c[0] === 'linearRampToValueAtTime')[1]).toBe(THUNDER.finalePeak);
    expect(thunders[0].starts[0][0]).toBeGreaterThan(30);
    expect(thunders[0].starts[0][0]).toBeLessThan(31.6);
  });

  it('does not let a later unmute bring the bed back', () => {
    const { log, store } = unlocked(stormOpts());
    store.rain(1);
    store.finaleStorm();
    store.setMuted(true);
    store.setMuted(false);
    expect(loops(log)).toHaveLength(1);
  });

  it('plays nothing while muted or before the first tap', () => {
    const audio = fakeAudio();
    const cold = createSound({ AudioCtx: audio.AudioCtx, doc: visible, random: rand });
    cold.finaleStorm();
    expect(audio.log.sources).toHaveLength(0);
    const { log, store } = unlocked(stormOpts());
    store.setMuted(true);
    store.finaleStorm();
    expect(log.sources).toHaveLength(0);
  });
});

describe('the mix ceiling (T-06.1-27)', () => {
  /* The loudest Phase 6 cue is measured as the most its voices can add up to at once before the master: the peak of each
     note, with its partials, summed over the notes sounding together (S10's three-note chord is the largest). */
  const cuePeak = (cue) =>
    Math.max(
      ...cue.notes.map((a) =>
        cue.notes
          .filter((n) => n.at <= a.at && a.at < n.at + n.dur)
          .reduce((sum, n) => sum + cue.gain * (1 + (n.partials || []).reduce((t, p) => t + p.level, 0)), 0),
      ),
    );
  const loudest = Math.max(...Object.values(CUES).map(cuePeak));

  it('the loudest cue is the closing chord, and bed plus thunder (read from the gains the engine schedules) stay below it', () => {
    expect(loudest).toBeCloseTo(cuePeak(CUES.glory), 10);
    const { log, store } = unlocked(stormOpts());
    store.rain(1);
    store.thunder(THUNDER.peak, 500);
    const bed = bedOf(log).level.gain.calls.at(-1)[1];
    const ramp = (gain) => gain.gain.calls.find((c) => c[0] === 'linearRampToValueAtTime')[1];
    const body = ramp(log.sources.find((x) => !x.loop).connected[0].connected[0]);
    const sub = ramp(log.oscillators.find((o) => o.frequency.value === THUNDER.sub).connected[0]);
    expect(bed).toBe(RAIN.peak);
    expect(body).toBe(THUNDER.peak);
    expect(sub).toBeCloseTo(THUNDER.peak * SUB_LEVEL, 10);
    expect(bed + body + sub).toBeLessThan(loudest);
  });

  it('thunder alone, sub included, is quieter than that chord too', () => {
    expect(THUNDER.peak * (1 + SUB_LEVEL)).toBeLessThan(loudest);
  });

  it('the bed alone is quieter than the quietest cue (pass, 0.05)', () => {
    expect(RAIN.peak).toBeLessThan(CUES.pass.gain);
  });

  it('the master is still the one gain at 0.5 with the storm running', () => {
    const { log, store } = unlocked(stormOpts());
    store.rain(1);
    store.thunder(0.2, 500);
    expect(masterOf(log)).toHaveLength(1);
    expect(masterOf(log)[0].gain.value).toBe(MASTER_GAIN);
  });
});
