/* The storm's sound (plan 06.1-18, D-06; UI-SPEC "Sound (additions to Phase 6)"): a rain bed and thunder, both made in
   code from one short noise buffer. The Phase 6 rule "no noise buffer, nothing loops" is amended here on purpose: the
   noise is generated once from a seeded generator the caller injects (never the global random call, never a file), and
   the rain bed is the one sound that loops.

   - S11, the rain bed: the noise buffer looped through a band-pass (RAIN.low to RAIN.high Hz) with a slow level sway,
     at RAIN.peak times the rain density the light gives (1 at the darkest, 0.35 when the sky has lifted).
   - S12, thunder: the noise through a low-pass at THUNDER.lowpass Hz with a THUNDER.attack attack and a THUNDER.decay
     exponential decay, plus a THUNDER.sub Hz sine at half the level. It starts 0.4 to 1.6 s after the flash.

   Everything goes to the destination the caller gives (the sound engine's master gain), so one mute silences it. This
   module makes no context and checks no mute: sound.js owns those rules and calls in only when sound is allowed. It
   imports nothing; the context and the random source are injected, so a recording fake runs it in Node. */

export const RAIN = { low: 900, high: 3500, peak: 0.04 };
export const THUNDER = { lowpass: 220, attack: 0.01, decay: 1.8, sub: 55, peak: 0.2, finalePeak: 0.1 };

/* The share of a thunder's peak the sub carries (the noise carries all of it), and the longest a thunder can be asked to wait. */
export const SUB_LEVEL = 0.5;
export const DELAY_MIN = 0.4;
export const DELAY_MAX = 1.6;

const NOISE_SECONDS = 2;
const FLOOR = 0.0001;
const TAIL = 0.02;
/* The bed's level moves to a new density over this long, and is gone this fast when it must stop at once. */
const RAMP = 1;
const STOP_TIME_CONSTANT = 0.01;
const STOP_AFTER = 0.06;
/* The sway: a slow sine on the bed's level, about one swell every six seconds, between 0.7 and 1 of the level. */
const SWAY_HZ = 0.17;
const SWAY_BASE = 0.85;
const SWAY_DEPTH = 0.15;
/* A thunder starts a little way into the noise, so no two sound the same. */
const OFFSET_MAX = 0.15;

const clamp01 = (x) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/* count samples in [-1, 1) from the injected generator (it returns floats in [0, 1)). */
export function noiseSamples(count, random) {
  const out = new Float32Array(count);
  for (let i = 0; i < count; i++) out[i] = random() * 2 - 1;
  return out;
}

const tryStop = (node, t) => {
  try {
    node.stop(t);
  } catch {
    // a node that already ended (or an engine that refuses a second stop) is already silent
  }
};

export function createStorm({ ctx, destination, random }) {
  let buffer = null;
  let bed = null;
  /* A bed that is fading out on its own and thunders waiting or sounding: kept so a mute or a hidden tab can stop them. */
  const retired = [];
  const thunders = [];

  /* The one noise buffer, made on first use and reused for the bed and every thunder. */
  function noise() {
    if (buffer === null) {
      const rate = ctx.sampleRate || 44100;
      const count = Math.round(rate * NOISE_SECONDS);
      const b = ctx.createBuffer(1, count, rate);
      b.getChannelData(0).set(noiseSamples(count, random));
      buffer = b;
    }
    return buffer;
  }

  /* Where a bed's level is at time t, from the ramp it is on. */
  const levelAt = (b, t) => {
    const r = b.ramp;
    if (t >= r.t1 || r.t1 <= r.t0) return r.to;
    if (t <= r.t0) return r.from;
    return r.from + ((r.to - r.from) * (t - r.t0)) / (r.t1 - r.t0);
  };

  function retarget(b, target, seconds) {
    const t = ctx.currentTime;
    const from = levelAt(b, t);
    const gain = b.level.gain;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(from, t);
    gain.linearRampToValueAtTime(target, t + seconds);
    b.ramp = { from, to: target, t0: t, t1: t + seconds };
    b.target = target;
  }

  function startBed() {
    const t = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = noise();
    source.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    const centre = Math.sqrt(RAIN.low * RAIN.high);
    band.frequency.value = centre;
    band.Q.value = centre / (RAIN.high - RAIN.low);
    const sway = ctx.createGain();
    sway.gain.value = SWAY_BASE;
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = SWAY_HZ;
    const depth = ctx.createGain();
    depth.gain.value = SWAY_DEPTH;
    const level = ctx.createGain();
    level.gain.value = 0;
    lfo.connect(depth);
    depth.connect(sway.gain);
    source.connect(band);
    band.connect(sway);
    sway.connect(level);
    level.connect(destination);
    source.start(t);
    lfo.start(t);
    bed = { source, lfo, level, target: 0, ramp: { from: 0, to: 0, t0: t, t1: t } };
    return bed;
  }

  /* The bed goes to this share of the rain density's full level over RAMP seconds, started if it is not running. */
  function setRain(level) {
    const share = clamp01(level);
    if (share <= 0) {
      fadeRain(RAMP);
      return;
    }
    const b = bed || startBed();
    const target = RAIN.peak * share;
    if (b.target === target) return;
    retarget(b, target, RAMP);
  }

  /* The bed fades to nothing over seconds and its nodes end with it; a later setRain makes a new one. */
  function fadeRain(seconds) {
    const b = bed;
    if (b === null) return;
    bed = null;
    retarget(b, 0, seconds);
    const now = ctx.currentTime;
    for (let i = retired.length - 1; i >= 0; i--) if (retired[i].end < now) retired.splice(i, 1);
    const end = now + seconds + TAIL;
    tryStop(b.source, end);
    tryStop(b.lfo, end);
    retired.push({ ...b, end });
  }

  /* The bed is silent at once (a mute, a hidden tab, the board going away). */
  function stopRain() {
    const b = bed;
    if (b === null) return;
    bed = null;
    stopBed(b, ctx.currentTime);
  }

  function stopBed(b, t) {
    try {
      b.level.gain.cancelScheduledValues(t);
      b.level.gain.setTargetAtTime(0, t, STOP_TIME_CONSTANT);
    } catch {
      // a closed context cannot be scheduled; it makes no sound either
    }
    tryStop(b.source, t + STOP_AFTER);
    tryStop(b.lfo, t + STOP_AFTER);
  }

  /* One thunder, gain at its peak, starting delaySec from now (a seeded 0.4 to 1.6 s when none is given). */
  function thunder(gain, delaySec) {
    const t = ctx.currentTime;
    for (let i = thunders.length - 1; i >= 0; i--) if (thunders[i].end < t) thunders.splice(i, 1);
    const wait = Number.isFinite(delaySec) ? Math.max(0, delaySec) : DELAY_MIN + (DELAY_MAX - DELAY_MIN) * random();
    const peak = Number.isFinite(gain) ? Math.max(FLOOR, gain) : THUNDER.peak;
    const s = t + wait;
    const end = s + THUNDER.attack + THUNDER.decay;
    const envelope = (g, top) => {
      g.gain.setValueAtTime(FLOOR, s);
      g.gain.linearRampToValueAtTime(top, s + THUNDER.attack);
      g.gain.exponentialRampToValueAtTime(FLOOR, end);
    };

    const source = ctx.createBufferSource();
    source.buffer = noise();
    source.loop = false;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = THUNDER.lowpass;
    const body = ctx.createGain();
    envelope(body, peak);
    source.connect(low);
    low.connect(body);
    body.connect(destination);
    source.start(s, random() * OFFSET_MAX);
    source.stop(end + TAIL);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = THUNDER.sub;
    const subEnv = ctx.createGain();
    envelope(subEnv, peak * SUB_LEVEL);
    sub.connect(subEnv);
    subEnv.connect(destination);
    sub.start(s);
    sub.stop(end + TAIL);

    thunders.push({ source, sub, end: end + TAIL });
  }

  /* Everything goes quiet now: the bed, a bed still fading, and every thunder waiting or sounding. */
  function silence() {
    const t = ctx.currentTime;
    stopRain();
    for (const b of retired.splice(0)) stopBed(b, t);
    for (const th of thunders.splice(0)) {
      tryStop(th.source, t);
      tryStop(th.sub, t);
    }
  }

  return {
    setRain,
    fadeRain,
    stopRain,
    thunder,
    silence,
    /* Whether a bed is running or fading, for the tests. */
    running: () => bed !== null,
  };
}
