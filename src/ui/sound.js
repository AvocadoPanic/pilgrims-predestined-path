/* The game's sound (D-20, D-21; UI-SPEC "Sound"): every cue is synthesized with Web Audio oscillators, so there is no
   audio file, no noise buffer and nothing to download or precache. Sound is on by default.

   Rules this module keeps:
   - The audio context is made, or resumed, only in unlock(), which the app calls from a tap handler (Start, the
     handoff tap, Draw). Before the first tap there is no context, so nothing can play.
   - Every cue runs through one master gain fixed at MASTER_GAIN. There is no volume control.
   - Each note starts at FLOOR, rises to its peak in ATTACK seconds and falls with an exponential ramp back to FLOOR
     (an exponential ramp can never target 0), and its oscillator stops TAIL seconds after that, so nothing clicks.
   - Muting moves the master gain to 0 (time constant 0.01s, about 30ms to silence) and stops every live or
     scheduled oscillator.
   - Nothing plays while muted, before unlock, while the tab is hidden, or while the same cue is still sounding.

   Times in CUES are seconds from the cue's start: at is when the note begins and dur is how long it takes to decay.
   A note has freq (Hz) or sweep (Hz values reached at even steps across dur), optional partials (extra oscillators at
   ratio times the frequency, peak scaled by level) and an optional release: the note holds its peak until release
   seconds before its end, then decays.

   Browser objects are injected (AudioCtx, doc), so the same code runs against a recording fake in Node. The module
   imports nothing. */

export const MASTER_GAIN = 0.5;
const ATTACK = 0.005;
const FLOOR = 0.0001;
const TAIL = 0.02;
const MUTE_TIME_CONSTANT = 0.01;
const EPSILON = 1e-6;

export const CUES = {
  draw: { wave: 'triangle', gain: 0.08, notes: [{ at: 0, dur: 0.07, sweep: [900, 1800] }] },
};

/* Seconds from a cue's start until its last note has decayed. */
const cueLength = (cue) => cue.notes.reduce((m, n) => Math.max(m, n.at + n.dur), 0);

export function createSound({ AudioCtx, doc, now } = {}) {
  const supported = typeof AudioCtx === 'function';
  let muted = false;
  let ctx = null;
  let master = null;
  const live = [];
  const nextFree = {};
  const listeners = new Set();
  const emit = () => listeners.forEach((l) => l());
  const clock = () => (now ? now() : ctx.currentTime);

  /* One oscillator and its gain node for a note (or one of its partials), scheduled from start. */
  function voice(cue, note, start, ratio, level) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = cue.wave;
    const s = start + note.at;
    const end = s + note.dur;
    if (note.sweep) {
      const last = note.sweep.length - 1;
      osc.frequency.setValueAtTime(note.sweep[0] * ratio, s);
      for (let i = 1; i <= last; i++) osc.frequency.linearRampToValueAtTime(note.sweep[i] * ratio, s + (note.dur * i) / last);
    } else {
      osc.frequency.setValueAtTime(note.freq * ratio, s);
    }
    const peak = cue.gain * level;
    env.gain.setValueAtTime(FLOOR, s);
    env.gain.linearRampToValueAtTime(peak, s + ATTACK);
    if (note.release && note.release < note.dur - ATTACK) env.gain.setValueAtTime(peak, end - note.release);
    env.gain.exponentialRampToValueAtTime(FLOOR, end);
    osc.connect(env);
    env.connect(master);
    osc.start(s);
    osc.stop(end + TAIL);
    live.push({ osc, end: end + TAIL });
  }

  function stopAll(t) {
    for (const v of live.splice(0)) {
      try {
        v.osc.stop(t);
      } catch {
        // an oscillator that already ended (or an engine that refuses a second stop) is already silent
      }
    }
    for (const k of Object.keys(nextFree)) delete nextFree[k];
  }

  function setMuted(value) {
    if (!supported) return;
    const next = value === true;
    if (next === muted) return;
    muted = next;
    if (ctx && master) {
      try {
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(muted ? 0 : MASTER_GAIN, t, MUTE_TIME_CONSTANT);
        if (muted) stopAll(t);
      } catch {
        // a closed context cannot be scheduled; it makes no sound either, and the choice below still holds
      }
    }
    emit();
  }

  /* Closure functions only, so every method can be passed around unbound (onClick={soundStore.toggle}). */
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => (supported ? (muted ? 'off' : 'on') : 'none'),
    getServerSnapshot: () => 'none',

    /* Call only from a tap handler: makes the context on the first call and resumes a suspended one. */
    unlock() {
      if (!supported) return;
      if (!ctx) {
        try {
          const c = new AudioCtx();
          const g = c.createGain();
          g.gain.value = muted ? 0 : MASTER_GAIN;
          g.connect(c.destination);
          ctx = c;
          master = g;
        } catch {
          // the engine refused a context (too many open, or blocked by policy); stay silent and try again on the next tap
          return;
        }
      }
      try {
        if (ctx.state === 'suspended') {
          const r = ctx.resume();
          if (r && typeof r.catch === 'function') r.catch(() => {});
        }
      } catch {
        // resume() can throw outside a gesture on some engines; the next tap calls unlock again
      }
    },

    play(id) {
      const cue = CUES[id];
      if (!cue || !ctx || !master || muted) return;
      if (doc && doc.visibilityState === 'hidden') return;
      try {
        const t = clock();
        if (nextFree[id] !== undefined && t < nextFree[id] - EPSILON) return;
        for (let i = live.length - 1; i >= 0; i--) if (live[i].end < t) live.splice(i, 1);
        const start = ctx.currentTime;
        for (const note of cue.notes) {
          voice(cue, note, start, 1, 1);
          for (const p of note.partials || []) voice(cue, note, start, p.ratio, p.level);
        }
        nextFree[id] = t + cueLength(cue);
      } catch {
        // a closed or broken context throws on scheduling; a missing cue sound is better than a broken tap
      }
    },

    setMuted,
    toggle: () => setMuted(!muted),
  };
}
