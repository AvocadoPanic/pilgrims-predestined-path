/* The game's sound (D-20, D-21; UI-SPEC "Sound"): every cue is synthesized with Web Audio oscillators, so there is no
   audio file and nothing to download or precache. Sound is on by default.

   The 3D road's storm (plan 06.1-18, D-06) amends one old rule on purpose: the storm adds one noise buffer, generated in
   code from a seeded generator the app injects (the random option; never the global random call and never a file), and
   the rain bed is the only sound that loops. Rain and thunder live in stormSound.js and go through the same master gain,
   the same mute and the same hidden-tab and first-tap rules as the cues. rain(level), stopRain(), thunder(gain, delayMs)
   and finaleStorm() are the storm's methods; with no random option (or no Web Audio) they do nothing.

   Rules this module keeps:
   - The audio context is made, or resumed, only in unlock(), which the app calls from a tap handler (the first click
     on the setup screen, Start, the handoff tap, Draw). Before the first tap there is no context, so nothing can play.
   - Every cue runs through one master gain fixed at MASTER_GAIN. There is no volume control.
   - Each note starts at FLOOR, rises to its peak in ATTACK seconds and falls with an exponential ramp back to FLOOR
     (an exponential ramp can never target 0), and its oscillator stops TAIL seconds after that, so nothing clicks.
   - Muting moves the master gain to 0 (time constant 0.01s, about 30ms to silence) and stops every live or
     scheduled oscillator.
   - Nothing plays while muted, before unlock, while the tab is hidden, while a context the browser would not resume
     sits suspended, or while the same cue is still sounding. The step cue also keeps STEP_GAP between ticks (the
     limit of 8 ticks per move belongs to the code that plays the move).
   - The mute is read once from the settings store at creation and written back on every change.

   Times in CUES are seconds from the cue's start: at is when the note begins and dur is how long it takes to decay.
   A note has freq (Hz) or sweep (Hz values reached at even steps across dur), optional partials (extra oscillators at
   ratio times the frequency, peak scaled by level) and an optional release: the note holds its peak until release
   seconds before its end, then decays.

   Browser objects and the settings store are injected (AudioCtx, settings, doc, now, a clock in seconds that defaults
   to the context's own currentTime, and random, the seeded generator for the storm's noise), so the same code runs
   against a recording fake in Node. The module imports only stormSound.js, which imports nothing. */

import { createStorm, THUNDER } from './stormSound.js';

export const MASTER_GAIN = 0.5;
const ATTACK = 0.005;
const FLOOR = 0.0001;
const TAIL = 0.02;
const MUTE_TIME_CONSTANT = 0.01;
const EPSILON = 1e-6;
const STEP_GAP = 0.07;
/* The last soft thunder of the finale waits this long after the finale starts, and the bed fades out over FINALE_FADE. */
const FINALE_DELAY = 0.6;
const FINALE_FADE = 1.0;

// The organ-like voice of the closing chords: the note, its octave at 0.4 and its twelfth at 0.2.
const ORGAN = [{ ratio: 2, level: 0.4 }, { ratio: 3, level: 0.2 }];
const OCTAVE = [{ ratio: 2, level: 0.3 }];

/* The ten cues of the UI-SPEC "Sound" table (S1 to S10). Peak gains are before the master gain. */
export const CUES = {
  // S1: Draw tapped. A short upward sweep.
  draw: { wave: 'triangle', gain: 0.08, notes: [{ at: 0, dur: 0.07, sweep: [900, 1800] }] },
  // S2: each token step. A falling tick.
  step: { wave: 'triangle', gain: 0.06, notes: [{ at: 0, dur: 0.045, sweep: [392, 330] }] },
  // S3: a character card moves a pilgrim. Up an octave and back.
  flight: { wave: 'sine', gain: 0.06, notes: [{ at: 0, dur: 0.3, sweep: [400, 800, 400] }] },
  // S4: a question card opens. A4 then E5.
  question: {
    wave: 'sine',
    gain: 0.09,
    notes: [
      { at: 0, dur: 0.26, freq: 440 },
      { at: 0.09, dur: 0.26, freq: 659 },
    ],
  },
  // S5: landing on a trap. A3 then E3, low and gentle.
  trap: {
    wave: 'triangle',
    gain: 0.09,
    notes: [
      { at: 0, dur: 0.38, freq: 220 },
      { at: 0.18, dur: 0.38, freq: 165 },
    ],
  },
  // S6: drawing the escape color. C5, E5, G5 rising.
  freed: {
    wave: 'sine',
    gain: 0.09,
    notes: [
      { at: 0, dur: 0.22, freq: 523 },
      { at: 0.08, dur: 0.22, freq: 659 },
      { at: 0.16, dur: 0.22, freq: 784 },
    ],
  },
  // S7: a shortcut ride. C5, D5, E5, G5, A5.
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
  // S8: a right quiz answer. E5 then A5, each with its octave at 0.3.
  right: {
    wave: 'sine',
    gain: 0.11,
    notes: [
      { at: 0, dur: 0.42, freq: 659, partials: OCTAVE },
      { at: 0.11, dur: 0.42, freq: 880, partials: OCTAVE },
    ],
  },
  // S9: the handoff appears. One soft G4.
  pass: { wave: 'sine', gain: 0.05, notes: [{ at: 0, dur: 0.2, freq: 392 }] },
  // S10: Glorification. F major (F4, A4, C5) for 900ms, then C major (E4, G4, C5) for 1500ms, held until its 600ms
  // release: an Amen cadence.
  glory: {
    wave: 'sine',
    gain: 0.12,
    notes: [
      { at: 0, dur: 0.9, freq: 349, partials: ORGAN },
      { at: 0, dur: 0.9, freq: 440, partials: ORGAN },
      { at: 0, dur: 0.9, freq: 523, partials: ORGAN },
      { at: 0.9, dur: 1.5, release: 0.6, freq: 330, partials: ORGAN },
      { at: 0.9, dur: 1.5, release: 0.6, freq: 392, partials: ORGAN },
      { at: 0.9, dur: 1.5, release: 0.6, freq: 523, partials: ORGAN },
    ],
  },
};

/* The shortest time between two starts of the same cue, beyond its own length. */
const MIN_GAP = { step: STEP_GAP };

/* Seconds from a cue's start until its last note has decayed. */
const cueLength = (cue) => cue.notes.reduce((m, n) => Math.max(m, n.at + n.dur), 0);

export function createSound({ AudioCtx, settings, doc, now, random } = {}) {
  const supported = typeof AudioCtx === 'function';
  let muted = false;
  if (supported && settings) {
    try {
      muted = settings.readMuted() === true;
    } catch {
      // a settings store that fails to read leaves sound on, the default
    }
  }
  let ctx = null;
  // True when the browser refused to resume the context: it stays suspended, so nothing is scheduled into it.
  let blocked = false;
  let master = null;
  // The storm (rain bed and thunder), made with the context when the app gave a seeded generator for its noise.
  let storm = null;
  // The rain density last asked for (0 to 1). It is kept while muted or hidden, so the bed comes back at that level.
  let wanted = 0;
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
    if (note.release && note.release < note.dur - ATTACK) env.gain.setValueAtTime(peak, s + (note.dur - note.release));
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

  /* True when a cue (or the storm) may sound now: a context exists and is not refused, sound is on and the tab is shown. */
  const audible = () => ctx !== null && master !== null && !muted && !(doc && doc.visibilityState === 'hidden') && !(blocked && ctx.state === 'suspended');

  /* The storm's calls never reach the caller as an error: a missing sound is better than a broken turn. */
  const withStorm = (fn) => {
    if (storm === null) return;
    try {
      fn(storm);
    } catch {
      // a closed or broken context throws on scheduling
    }
  };

  /* A tab that goes hidden stops the storm at once; one that comes back brings the bed back at the level last asked for. */
  function onVisibility() {
    if (!doc) return;
    if (doc.visibilityState === 'hidden') withStorm((s) => s.silence());
    else if (audible() && wanted > 0) withStorm((s) => s.setRain(wanted));
  }

  function setMuted(value) {
    if (!supported) return;
    const next = value === true;
    if (next === muted) return;
    muted = next;
    if (settings) {
      try {
        settings.writeMuted(muted);
      } catch {
        // the settings store keeps its own copy for the visit; a failing one must not block the switch
      }
    }
    if (ctx && master) {
      try {
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(muted ? 0 : MASTER_GAIN, t, MUTE_TIME_CONSTANT);
        if (muted) stopAll(t);
      } catch {
        // a closed context cannot be scheduled; it makes no sound either, and the choice below still holds
      }
      // The bed stops at once on a mute and comes back at the level last asked for when sound returns.
      if (muted) withStorm((s) => s.silence());
      else if (audible() && wanted > 0) withStorm((s) => s.setRain(wanted));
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
          storm = typeof random === 'function' && typeof c.createBufferSource === 'function' ? createStorm({ ctx: c, destination: g, random }) : null;
          // Registered with the context, so nothing listens before the first tap.
          if (storm !== null && doc && typeof doc.addEventListener === 'function') doc.addEventListener('visibilitychange', onVisibility);
        } catch {
          // the engine refused a context (too many open, or blocked by policy); stay silent and try again on the next tap
          return;
        }
      }
      try {
        if (ctx.state === 'suspended') {
          blocked = false;
          const r = ctx.resume();
          if (r && typeof r.catch === 'function') {
            r.catch(() => {
              // the browser refused to start the audio; stay silent until a later tap resumes it
              blocked = true;
            });
          }
        }
      } catch {
        // resume() can throw outside a gesture on some engines; stay silent until the next tap calls unlock again
        blocked = true;
      }
      // A bed asked for before the first tap (the 3D board can mount first) starts now that a tap has made the context.
      if (wanted > 0 && audible()) withStorm((s) => s.setRain(wanted));
    },

    /* The rain bed at this density (0 to 1 of its full level, RAIN.peak): started on the first call and moved to the new
       level over a second. The level is remembered, so a mute or a hidden tab that stops the bed lets it come back. A
       density of 0 fades the bed out. Nothing sounds before the first tap, while muted or while the tab is hidden. */
    rain(level) {
      wanted = Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 0;
      if (audible()) withStorm((s) => s.setRain(wanted));
    },

    /* The bed stops at once and is no longer wanted (the 3D board went away). */
    stopRain() {
      wanted = 0;
      withStorm((s) => s.stopRain());
    },

    /* One thunder at this peak gain (before the master), delayMs from now (a seeded 400 to 1600 ms when none is given).
       It never plays before the first tap, while muted or while the tab is hidden. Callers play it only after a flash. */
    thunder(gain = THUNDER.peak, delayMs) {
      if (!audible()) return;
      withStorm((s) => s.thunder(gain, Number.isFinite(delayMs) ? Math.max(0, delayMs) / 1000 : undefined));
    },

    /* The finale (plan 06.1-20 calls it at the finale's 0 s): the bed fades to nothing over a second and one last soft
       thunder sounds. The bed is no longer wanted, so nothing brings it back. The caller keeps it silent under reduced
       motion, where there is no flash for the thunder to follow. */
    finaleStorm() {
      wanted = 0;
      if (!audible()) {
        withStorm((s) => s.stopRain());
        return;
      }
      withStorm((s) => {
        s.fadeRain(FINALE_FADE);
        s.thunder(THUNDER.finalePeak, FINALE_DELAY);
      });
    },

    play(id) {
      const cue = CUES[id];
      if (!cue || !ctx || !master || muted) return;
      if (doc && doc.visibilityState === 'hidden') return;
      if (blocked && ctx.state === 'suspended') return;
      try {
        const t = clock();
        if (nextFree[id] !== undefined && t < nextFree[id] - EPSILON) return;
        for (let i = live.length - 1; i >= 0; i--) if (live[i].end < t) live.splice(i, 1);
        const start = ctx.currentTime;
        for (const note of cue.notes) {
          voice(cue, note, start, 1, 1);
          for (const p of note.partials || []) voice(cue, note, start, p.ratio, p.level);
        }
        nextFree[id] = t + Math.max(cueLength(cue), MIN_GAP[id] || 0);
      } catch {
        // a closed or broken context throws on scheduling; a missing cue sound is better than a broken tap
      }
    },

    setMuted,
    toggle: () => setMuted(!muted),
  };
}
