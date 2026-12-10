/* The lightning of the 3D road (D-06, WCAG 2.3.1), as a pure and seeded envelope. The danger of a storm on a screen is a
   flash that comes too often, so nothing here is left to chance in the frame: every bolt is placed ahead of time from the
   weather stream (prng.js) and drawn as one smooth envelope, a 60 ms rise to the peak and an exponential fall, with at most
   one second pulse 420 ms later at 55% of the peak. Bolts are 4 to 9 seconds apart (never under MIN_GAP_MS), so any one
   second holds at most 2 flashes. There is no per-frame flicker: the world only reads the level this file gives for the
   time it is at. opposingTransitions counts flashes the way the WCAG definition does, so the tests can prove the limit on
   the generated curve and the browser checks can prove it on pixels. This module imports prng.js and nothing else, and
   reads no browser global, so Node runs all of it. */
import { makeRng } from './prng.js';

/* A pulse rises over RISE_MS to its peak (1) and then falls with the time constant DECAY_MS. */
export const RISE_MS = 60;
export const DECAY_MS = 380;
/* A bolt may carry one second pulse, this long after the first starts, at this share of the peak. */
export const SECOND_PULSE_MS = 420;
export const SECOND_PULSE_GAIN = 0.55;
/* The least time between two bolts (the schedule's gaps are longer still: GAP_MIN_MS to GAP_MAX_MS). */
export const MIN_GAP_MS = 2500;
export const GAP_MIN_MS = 4000;
export const GAP_MAX_MS = 9000;
/* The chance that a bolt carries a second pulse. */
export const SECOND_PULSE_CHANCE = 0.5;
/* A pulse is taken as over this long after it starts (its level is under 0.002 by then), and a bolt, second pulse and all,
   is over BOLT_SPAN_MS after it starts. */
export const PULSE_END_MS = 2500;
export const BOLT_SPAN_MS = SECOND_PULSE_MS + PULSE_END_MS;
/* The schedule the world plays and then plays again from the start. A bolt is never placed within BOLT_SPAN_MS of its end,
   so the gap across the join is at least GAP_MIN_MS plus that span. */
export const STORM_LOOP_MS = 20 * 60 * 1000;
/* The longest step of the storm's own clock: a frame that took longer moves it this far only, so a stalled frame never
   turns a rise into one jump (and a slow machine gets a slower storm, never a faster one). */
export const MAX_STEP_MS = 100;

/* The level of one pulse, dt ms after it started: 0 before, a smooth rise to 1 at RISE_MS, then an exponential fall. */
function pulse(dt) {
  if (dt <= 0 || dt > PULSE_END_MS) return 0;
  if (dt < RISE_MS) {
    const t = dt / RISE_MS;
    return t * t * (3 - 2 * t);
  }
  return Math.exp(-(dt - RISE_MS) / DECAY_MS);
}

/* The level, 0 to 1, of one bolt dt ms after it started. second says its second pulse has been fired (the larger of the two
   pulses is taken, so the level never goes above 1). */
export function boltLevel(dtMs, second = false) {
  const a = pulse(dtMs);
  if (second !== true) return a;
  const b = SECOND_PULSE_GAIN * pulse(dtMs - SECOND_PULSE_MS);
  return a > b ? a : b;
}

/* The bolts of a storm of durationMs, sorted by time: [{ at, second, distance }]. at is when the bolt starts (ms from the
   storm's start, whole), second whether it carries a second pulse, distance from 0 (close) to 1 (far), which the sound of
   thunder reads. Gaps are GAP_MIN_MS to GAP_MAX_MS and the first bolt comes that long after the start. The same seed gives
   the same storm. */
export function boltSchedule(seed, durationMs) {
  const rng = makeRng(seed);
  const gap = () => GAP_MIN_MS + rng() * (GAP_MAX_MS - GAP_MIN_MS);
  const out = [];
  let at = Math.round(gap());
  while (at + BOLT_SPAN_MS <= durationMs) {
    out.push({ at, second: rng() < SECOND_PULSE_CHANCE, distance: rng() });
    at += Math.round(gap());
  }
  return out;
}

/* The level of the storm at tMs, 0 to 1: the largest level of any bolt still sounding (one, for a schedule with the gaps
   above; scanning back covers a schedule that is not). Every bolt is taken to fire its second pulse when it has one. */
export function envelope(tMs, schedule) {
  if (!(tMs >= 0) || schedule.length === 0) return 0;
  let lo = 0;
  let hi = schedule.length - 1;
  let k = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (schedule[mid].at <= tMs) {
      k = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  let level = 0;
  for (; k >= 0 && tMs - schedule[k].at <= BOLT_SPAN_MS; k--) {
    const l = boltLevel(tMs - schedule[k].at, schedule[k].second);
    if (l > level) level = l;
  }
  return level;
}

/* The flashes in a series of luminance samples (relative luminance, 0 to 1, one every sampleMs), as WCAG 2.3.1 defines
   them: an increase or a decrease of at least `threshold` of the maximum, where the darker side is below darkLimit (0.8),
   is a change; two opposing changes in a row are a flash. Changes are the runs between the series' turning points (a turn
   counts once it has moved by the threshold). A change is taken to happen between the moments it has covered 5% and 95% of
   its own size (the rest is a tail that moves under a tenth of the maximum, which is no change by itself), so a slow fade
   or a long exponential tail is not counted into a window it hardly moves in. For every one-second window this counts the
   changes that touch it, in whole flashes rounded up (a change and its answer are a flash, and a lone change counts as
   one), and returns the largest.
   The maximum is the largest sample unless `reference` names it. 0 for a series with nothing in it. */
export function opposingTransitions(samples, { sampleMs, threshold = 0.1, darkLimit = 0.8, reference } = {}) {
  const n = samples.length;
  if (n < 2 || !(sampleMs > 0)) return 0;
  let top = 0;
  for (let i = 0; i < n; i++) if (samples[i] > top) top = samples[i];
  const ref = reference ?? top;
  if (!(ref > 0)) return 0;
  const delta = threshold * ref;

  // The changes: [first, last index] of the part of each run that is moving (from 5% to 95% of its size), for each run whose
  // size reaches delta and whose darker side is under darkLimit.
  const starts = [];
  const ends = [];
  const keep = (a, b, va, vb) => {
    if (Math.min(va, vb) >= darkLimit) return;
    const eps = 0.05 * Math.abs(vb - va);
    let from = a;
    while (from < b && Math.abs(samples[from] - va) < eps) from++;
    let to = b;
    while (to > from && Math.abs(samples[to] - vb) < eps) to--;
    starts.push(from);
    ends.push(to);
  };
  // The current turning point candidate: its value and the first and last sample index at that value.
  let dir = 0;
  let hi = samples[0];
  let hiFirst = 0;
  let hiLast = 0;
  let lo = samples[0];
  let loFirst = 0;
  let loLast = 0;
  let pivotValue = samples[0];
  let pivotLast = 0;
  for (let i = 1; i < n; i++) {
    const v = samples[i];
    if (dir === 0) {
      if (v > hi) {
        hi = v;
        hiFirst = hiLast = i;
      } else if (v === hi) hiLast = i;
      if (v < lo) {
        lo = v;
        loFirst = loLast = i;
      } else if (v === lo) loLast = i;
      if (hi - lo >= delta) {
        if (loFirst <= hiFirst) {
          dir = 1;
          pivotValue = lo;
          pivotLast = loLast;
        } else {
          dir = -1;
          pivotValue = hi;
          pivotLast = hiLast;
        }
      }
    } else if (dir === 1) {
      if (v > hi) {
        hi = v;
        hiFirst = hiLast = i;
      } else if (v === hi) hiLast = i;
      else if (hi - v >= delta) {
        keep(pivotLast, hiFirst, pivotValue, hi);
        dir = -1;
        pivotValue = hi;
        pivotLast = hiLast;
        lo = v;
        loFirst = loLast = i;
      }
    } else {
      if (v < lo) {
        lo = v;
        loFirst = loLast = i;
      } else if (v === lo) loLast = i;
      else if (v - lo >= delta) {
        keep(pivotLast, loFirst, pivotValue, lo);
        dir = 1;
        pivotValue = lo;
        pivotLast = loLast;
        hi = v;
        hiFirst = hiLast = i;
      }
    }
  }
  // the run still going when the series ends
  if (dir === 1 && hi - pivotValue >= delta) keep(pivotLast, hiFirst, pivotValue, hi);
  else if (dir === -1 && pivotValue - lo >= delta) keep(pivotLast, loFirst, pivotValue, lo);

  const m = starts.length;
  if (m === 0) return 0;
  // A window is a second long. The most changes that touch any window is found at a window that begins where a change
  // begins or ends where a change ends.
  const W = 1000 / sampleMs;
  let most = 0;
  const count = (from) => {
    let c = 0;
    for (let j = 0; j < m; j++) if (starts[j] <= from + W && ends[j] >= from) c++;
    return c;
  };
  for (let j = 0; j < m; j++) {
    const a = count(starts[j]);
    const b = count(ends[j] - W);
    if (a > most) most = a;
    if (b > most) most = b;
  }
  return Math.ceil(most / 2);
}

/* The storm's flasher: the whole of what the world does with the schedule, kept here so it can be tested in Node. It owns
   the storm's clock (advanced by the frame's step, at most MAX_STEP_MS, and held still while motion is reduced), walks the
   schedule, and answers each step with the level to show. A bolt is fired only if the gate is open at the moment it starts;
   a second pulse only if it is open when that pulse starts. Closing the gate fires nothing new and lets a bolt already
   sounding fall away on its own (no sudden drop). Reduced motion shows nothing at all and cancels a bolt sounding. The
   schedule is played again from its start once its loopMs is passed. */
export function createFlasher(schedule, loopMs = STORM_LOOP_MS) {
  const state = new Uint8Array(schedule.length);
  /* Where a bolt is: not reached, first pulse fired with its second still to come, both pulses fired, the first pulse only
     (no second, or one the gate refused), or not fired at all. */
  const IDLE = 0;
  const WAITING = 1;
  const BOTH = 2;
  const FIRST_ONLY = 3;
  const SKIPPED = 4;
  let clock = 0;
  let cursor = -1;
  const flasher = {
    level: 0,
    count: 0,
    /* Moves the storm by dtMs and sets level. allowed is the gate (boltsAllowed and the like), reduced the motion setting;
       onPulse(bolt, second) is told as each pulse starts. */
    step(dtMs, allowed, reduced, onPulse) {
      if (reduced === true) {
        if (cursor >= 0) state[cursor] = SKIPPED;
        flasher.level = 0;
        return 0;
      }
      clock += dtMs > 0 ? Math.min(dtMs, MAX_STEP_MS) : 0;
      if (clock >= loopMs) {
        clock -= loopMs;
        cursor = -1;
        state.fill(IDLE);
      }
      while (cursor + 1 < schedule.length && schedule[cursor + 1].at <= clock) {
        cursor += 1;
        if (allowed === true) {
          state[cursor] = WAITING;
          flasher.count += 1;
          if (typeof onPulse === 'function') onPulse(schedule[cursor], false);
        } else state[cursor] = SKIPPED;
      }
      if (cursor < 0 || state[cursor] === SKIPPED) {
        flasher.level = 0;
        return 0;
      }
      const bolt = schedule[cursor];
      if (state[cursor] === WAITING) {
        if (!bolt.second) state[cursor] = FIRST_ONLY;
        else if (clock >= bolt.at + SECOND_PULSE_MS) {
          if (allowed === true) {
            state[cursor] = BOTH;
            flasher.count += 1;
            if (typeof onPulse === 'function') onPulse(bolt, true);
          } else state[cursor] = FIRST_ONLY;
        }
      }
      flasher.level = boltLevel(clock - bolt.at, state[cursor] === BOTH);
      return flasher.level;
    },
  };
  return flasher;
}
