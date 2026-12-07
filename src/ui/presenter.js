/* The view-only motion timeline (D-19, UI-SPEC "Motion" M2 to M5 and sequencing rules 1 to 6, RESEARCH Pattern 4).
   The reducer has already applied every event; this module only decides when the board shows it. It reads the event
   list and writes nothing but its own snapshot: no seeded stream, no reducer action, no clock and no randomness.
   It depends on no other module. The caller hands in the timing (the MOTION numbers plus a distance function over
   the board points) and the scheduler (setTimeout and clearTimeout in the app, fake timers in the tests). */

const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
const range = (a, b) => (b < a ? [] : Array.from({ length: b - a + 1 }, (_, i) => a + i));

/* The events a DRAW appends start with one of these; the flip of the drawn card belongs to that first event. */
const DRAW_HEADS = ['move', 'jump', 'freed', 'stillTrapped'];
/* Events that end a DRAW group: never the start of one. */
const DRAW_TAILS = ['land', 'trap', 'wayside', 'rest', 'win'];
/* The events a CONTINUE appends start with one of these (a shortcut ride, or a quiz bonus with no shortcut). */
const CONTINUE_HEADS = ['shortcut', 'bonus'];
/* Events that always open a new group: a deal (START), a draw, a shortcut hop (CONTINUE), a reshuffle (NEXT). */
const OPENERS = ['deal', ...DRAW_HEADS, 'shortcut', 'reshuffle'];

/* Whether e opens a new group, given the event before it. A bonus after a shortcut is the same CONTINUE, a turn
   after a reshuffle the same NEXT. */
function opensGroup(e, prev) {
  if (prev === undefined) return true;
  if (OPENERS.includes(e.type)) return true;
  if (e.type === 'bonus') return prev.type !== 'shortcut';
  if (e.type === 'turn') return prev.type !== 'reshuffle';
  return false;
}

/* The board's last space when the timing does not name it. */
const LAST_SPACE = 133;
const lastSpaceOf = (timing) => (typeof timing.lastSpace === 'number' ? timing.lastSpace : LAST_SPACE);

/* Turns reducer events into timed beats.
   events: the events to show, in order. positions: the displayed space of each pilgrim (by id) before them.
   timing: { flip, step: { perSpace, min, max }, flight: { perUnit, min, max }, ride, cardWait, turnEndHold,
   distance(fromIndex, toIndex) in board units, optional isPlain(index) and lastSpace }.
   Returns [{ kind, event, player, path, ms, at, group, cue? }]: kind is flip, steps, flight, ride, hold or none; event
   is the index in events; path the spaces the token visits; at the ms offset from the start of its group; cue the
   sound that starts with the beat (D-20): step on a walk (one tick per step, see cuePlan), flight on a character
   card's flight, shortcut on a ride, freed on the flip of the escape card, trap and glory on the arrival. Every event
   has at least one beat. Groups are the events of one DRAW, of one CONTINUE and of one turn change (and the deal);
   they play one after another, and a DRAW group ends by timing.cardWait at the latest (rule 1). A CONTINUE group ends
   by timing.turnEndCap (rule 2): when its ride and bonus steps run longer back to back, the later beats start earlier
   and overlap the ride, and a beat still running at the cap is cut there. */
export function beatsFor(events, positions, timing) {
  const pos = [...positions];
  const out = [];
  const plain = typeof timing.isPlain === 'function' ? timing.isPlain : () => true;
  const distance = typeof timing.distance === 'function' ? timing.distance : () => 0;
  const last = typeof timing.lastSpace === 'number' ? timing.lastSpace : LAST_SPACE;
  const stepsMs = (n) => (n === 0 ? 0 : Math.round(clamp(timing.step.min, timing.step.perSpace * n, timing.step.max)));
  const flightMs = (d) => Math.round(clamp(timing.flight.min, timing.flight.perUnit * d, timing.flight.max));

  let group = -1;
  let cursor = 0;
  let moved = false;
  let movedBefore = false;
  const drawGroups = new Set();
  const continueGroups = new Set();

  // cue, when given, is the sound that starts with the beat (D-20); a beat that shows nothing has none.
  const beat = (kind, event, player, path, ms, at, cue) => out.push({ kind, event, player, path, ms, at, group, ...(cue ? { cue } : {}) });
  const token = (kind, event, player, path, ms, cue) => {
    beat(kind, event, player, path, ms, cursor, path.length > 0 && (kind === 'steps' || ms > 0) ? cue : undefined);
    cursor += ms;
    if (path.length > 0) pos[player] = path[path.length - 1];
    if (path.length > 0 && ms > 0) moved = true;
  };
  const flip = (event, player, cue) => {
    beat('flip', event, player, [], timing.flip, 0, cue);
    cursor = Math.floor(timing.flip / 2);
  };

  events.forEach((e, i) => {
    if (opensGroup(e, events[i - 1])) {
      group += 1;
      cursor = 0;
      movedBefore = moved;
      moved = false;
      if (DRAW_HEADS.includes(e.type)) drawGroups.add(group);
      if (CONTINUE_HEADS.includes(e.type)) continueGroups.add(group);
    }
    const p = typeof e.player === 'number' ? e.player : null;
    switch (e.type) {
      case 'stillTrapped':
        flip(i, p);
        break;
      case 'move':
        flip(i, p);
        token('steps', i, p, range(pos[p] + 1, e.to), stepsMs(range(pos[p] + 1, e.to).length), 'step');
        break;
      case 'freed': {
        flip(i, p, 'freed');
        // A freed pilgrim walks by color, but its move event is not written: the landing that follows says where.
        const end = events.slice(i + 1).find((x) => x.player === p && (x.type === 'land' || x.type === 'trap' || x.type === 'win'));
        const to = end === undefined ? pos[p] : end.type === 'win' ? last : end.at;
        const path = range(pos[p] + 1, to);
        token('steps', i, p, path, stepsMs(path.length), 'step');
        break;
      }
      case 'jump':
        flip(i, p);
        token('flight', i, p, [e.to], e.to === pos[p] ? 0 : flightMs(distance(pos[p], e.to)), 'flight');
        break;
      case 'shortcut':
        token('ride', i, p, [e.to], timing.ride, 'shortcut');
        break;
      case 'bonus': {
        const path = range(e.from + 1, e.to).filter(plain);
        token('steps', i, p, path, stepsMs(path.length), 'step');
        break;
      }
      case 'turn':
        // The view holds after a move it has just shown (rule 2); after no move the turn passes at once (rule 3).
        beat('hold', i, p, [], movedBefore ? timing.turnEndHold : 0, cursor);
        break;
      default:
        // deal, land, trap, wayside, rest, win, reshuffle: nothing moves; placed where the motion before it ends. A trap
        // and the win sound as the token arrives.
        beat('none', i, p, [], 0, cursor, e.type === 'trap' ? 'trap' : e.type === 'win' ? 'glory' : undefined);
    }
  });

  // Rule 1: the card opens at most cardWait after the draw, so a longer draw group is compressed to fit.
  for (const g of drawGroups) {
    const own = out.filter((b) => b.group === g);
    const end = Math.max(...own.map((b) => b.at + b.ms));
    if (end <= timing.cardWait) continue;
    const k = timing.cardWait / end;
    for (const b of own) {
      b.at = Math.floor(b.at * k);
      b.ms = Math.floor(b.ms * k);
    }
  }
  // Rule 2: the move after a Continue plays in at most turnEndCap. Beats after the first move up by the overrun, each
  // keeping its length; anything still running at the cap is cut there.
  const cap = timing.turnEndCap;
  if (typeof cap === 'number') {
    for (const g of continueGroups) {
      const own = out.filter((b) => b.group === g);
      const end = Math.max(...own.map((b) => b.at + b.ms));
      if (end <= cap) continue;
      const over = end - cap;
      for (const b of own) {
        if (b.at > 0) b.at = Math.max(0, b.at - over);
        b.ms = Math.min(b.ms, cap - b.at);
      }
    }
  }
  return out;
}

/* The sound cues (D-20, UI-SPEC "Sound" S2 to S7 and S10). A walk ticks once per step, at most STEP_CUES times and
   never closer than STEP_CUE_GAP ms together; the engine refuses a tick that comes sooner anyway, so a tick here that
   would come too soon is left out rather than lost. The draw cue (S1) belongs to the Draw tap, and the question,
   right answer and handoff cues (S4, S8, S9) to the screen (uiCues). */
export const STEP_CUES = 8;
export const STEP_CUE_GAP = 70;

/* The cues of beats with motion: [{ t, id }] in ms from now, groupStart being each group's start from now. */
function cuePlan(beats, groupStart) {
  const plan = [];
  for (const b of beats) {
    if (!b.cue) continue;
    const t = groupStart[b.group] + b.at;
    if (b.cue !== 'step') {
      plan.push({ t, id: b.cue });
      continue;
    }
    const each = b.ms / b.path.length;
    let ticks = 0;
    let lastTick = -Infinity;
    for (let k = 0; k < b.path.length && ticks < STEP_CUES; k++) {
      const at = t + Math.round(k * each);
      if (at - lastTick < STEP_CUE_GAP) continue;
      plan.push({ t: at, id: 'step' });
      ticks += 1;
      lastTick = at;
    }
  }
  return plan;
}

/* The cues of beats with reduced motion: each once, in order, and a single step tick for a whole walk (UI-SPEC
   "Sound": reduced motion does not mute sound). */
const stillCues = (beats) => beats.filter((b) => b.cue).map((b) => b.cue);

/* The cues the screen itself owns (D-20, S4, S8, S9), from what it showed before (prev) and shows now (next), each
   { qn, result, handoffKey, trapCue }: qn is the open question card's counter or null, result its quiz result or
   null, handoffKey the turn key of the handoff on screen or null, and trapCue true when the card's own landing already
   sounded the trap cue. Returns the cue ids to play: question when a card opens (unless the trap cue just sounded for
   it), right when the quiz result becomes correct, pass when a handoff appears. A wrong answer, a pass, a closing card
   and no change give nothing. */
export function uiCues(prev, next) {
  const a = prev || {};
  const b = next || {};
  const out = [];
  if (typeof b.qn === 'number' && b.qn !== a.qn && b.trapCue !== true) out.push('question');
  if (b.result === 'correct' && a.result !== 'correct') out.push('right');
  if (typeof b.handoffKey === 'number' && b.handoffKey !== a.handoffKey) out.push('pass');
  return out;
}

/* The snapshot at rest: done events presented, the true positions shown, nothing moving, no celebration showing. */
const rest = (done) => ({ done, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: false });
const isRestAt = (s, done) =>
  s.done === done && s.shown === null && s.focus === null && s.tokenMs === 0 && s.lift === null && s.ride === null && s.flip === null && s.effects.length === 0 && s.endHold === false;

/* The celebrations (D-19, UI-SPEC "Celebrations" C1 and C3 to C6): how long each effect stays on the board, in ms.
   An effect is plain data, { id, kind, at, player?, n?, still? }; the board draws it and app.css moves it. Each one
   is removed by its own timer when its time is up, so none piles up over a long game. */
export const EFFECT_MS = { ring: 500, ringSmall: 250, floater: 900, burst: 500, hop: 300, pulse: 800, rays: 2400, still: 600 };
/* Glorification (C6): three rings this far apart, and the end block held this long after the token arrives. */
export const WIN_RINGS = 3;
export const WIN_RINGS_APART = 300;
export const END_HOLD_MS = 1200;

/* Plans the effects of fresh events from their beats, with motion. groupStart is each group's start from now and
   capOf(group) the time from now by which that group's effects must be gone (rule 2: a Continue's move and its
   celebration end by turnEndCap; an effect still running then is cut there). before is each pilgrim's displayed
   space before the events. Returns { plan: [{ start, ms, effect }], holdUntil } with times in ms from now; effect
   lacks its id; holdUntil is when the end block may show, or null when nobody won. */
function effectsFor(fresh, beats, groupStart, capOf, before, last) {
  const plan = [];
  let holdUntil = null;
  const pos = [...before];
  for (const b of beats) {
    const t = groupStart[b.group] + b.at;
    const cap = capOf(b.group);
    const add = (start, ms, effect) => {
      if (start < cap) plan.push({ start, ms: Math.min(ms, cap - start), effect });
    };
    const e = fresh[b.event];
    const p = b.player;
    if (b.kind === 'ride') {
      // C1: when the ride along a shortcut ends, a gold ring bursts where the token lands.
      add(t + b.ms, EFFECT_MS.ring, { kind: 'ring', at: b.path[0] });
    } else if (b.kind === 'steps' && e.type === 'bonus' && b.path.length > 0) {
      // C3: the step count floats up from the token from its first step, and each space it reaches gets a small ring.
      add(t, EFFECT_MS.floater, { kind: 'floater', at: b.path[b.path.length - 1], player: p, n: e.steps });
      const each = b.ms / b.path.length;
      b.path.forEach((space, k) => add(t + Math.round((k + 1) * each), EFFECT_MS.ringSmall, { kind: 'ring-small', at: space }));
    } else if (b.kind === 'flip' && e.type === 'freed' && typeof pos[p] === 'number') {
      // C4: as the escape card is drawn, the trap space's ring bursts outward and the token hops, before it steps away.
      add(t, EFFECT_MS.burst, { kind: 'burst', at: pos[p] });
      add(t, EFFECT_MS.hop, { kind: 'hop', at: pos[p], player: p });
    } else if (b.kind === 'none' && e.type === 'trap') {
      // C5: gentle, not a celebration: the trap space's ring pulses twice when the token arrives.
      add(t, EFFECT_MS.pulse, { kind: 'pulse', at: e.at });
    } else if (b.kind === 'none' && e.type === 'win') {
      // C6: rays behind the castle and three rings at the last space from the arrival; the end block waits.
      add(t, EFFECT_MS.rays, { kind: 'rays', at: last });
      for (let k = 0; k < WIN_RINGS; k++) add(t + k * WIN_RINGS_APART, EFFECT_MS.ring, { kind: 'ring', at: last });
      holdUntil = Math.max(holdUntil ?? 0, t + END_HOLD_MS);
    }
    if (b.path.length > 0 && typeof p === 'number') pos[p] = b.path[b.path.length - 1];
  }
  return { plan, holdUntil };
}

/* Plans the effects of fresh events with reduced motion (UI-SPEC "Celebrations", reduced): nothing moves, so a group
   with a shortcut, a bonus or an escape shows one still ring where its last such move ends, removed after 600ms by a
   timer and never animated; a win shows still rays that stay until the game is settled or reset; a trap shows
   nothing. The end block is never held. */
function stillEffectsFor(fresh, beats, last) {
  const plan = [];
  const lastOf = new Map();
  for (const b of beats) {
    const e = fresh[b.event];
    if (['shortcut', 'bonus', 'freed'].includes(e.type) && b.path.length > 0) lastOf.set(b.group, b.path[b.path.length - 1]);
  }
  for (const at of lastOf.values()) plan.push({ start: 0, ms: EFFECT_MS.still, effect: { kind: 'ring', at, still: true } });
  if (fresh.some((e) => e.type === 'win')) plan.push({ start: 0, ms: null, effect: { kind: 'rays', at: last, still: true } });
  return { plan, holdUntil: null };
}

/* The timeline as an external store (useSyncExternalStore: subscribe, getSnapshot, getServerSnapshot).
   present(events, players) shows the events not yet presented, starting from where the last ones left the tokens;
   players are the reducer's (true) pilgrims. skipAll() ends every running motion at once (rule 4); reset() forgets
   the game. With isReduced() true every plan resolves at once with no timer, so every surface renders in its final
   state (rules 5 and 6). The snapshot is replaced on each change, never mutated:
   { done, shown, focus, tokenMs, lift, ride, flip, effects, endHold }.
   The celebrations run on timers of their own beside the motion timers: an effect may outlast the move it marks
   (the ring after a ride is still fading when the token is at rest), and it never holds play back. skipAll() and
   reset() remove every effect at once.
   onCue(id) is called as each sounding beat starts (with reduced motion, once per cue at present()); a cue not yet
   reached when skipAll() or reset() runs is never called. */
export function createPresenter({ schedule, clear, timing, isReduced = () => true, onCue = () => {} }) {
  const INITIAL = rest(0);
  let snap = INITIAL;
  let planned = 0;
  let base = null;
  let timers = [];
  // The effects on the board now, whether the end block is held, the timers that add and remove them, and the next
  // effect id (unique per presenter, so unique within a game).
  let fx = [];
  let held = false;
  let fxTimers = [];
  let nextId = 1;
  const listeners = new Set();

  const emit = () => [...listeners].forEach((l) => l());
  // A cue is a side effect on the same timeline; a failing sound never breaks the board.
  const cue = (id) => {
    try {
      onCue(id);
    } catch {
      // the sound is lost, the motion goes on
    }
  };
  // The motion part of next with the live effects and the end hold in place.
  const withFx = (next) =>
    (next.effects === fx || (next.effects.length === 0 && fx.length === 0)) && next.endHold === held ? next : { ...next, effects: fx, endHold: held };
  const replace = (next) => {
    snap = withFx(next);
    emit();
  };
  const stop = () => {
    const live = timers;
    timers = [];
    live.forEach((h) => clear(h));
  };
  const stopFx = () => {
    const live = fxTimers;
    fxTimers = [];
    live.forEach((h) => clear(h));
    fx = [];
    held = false;
  };
  const settle = () => {
    stop();
    stopFx();
    if (!isRestAt(snap, planned)) replace(rest(planned));
  };
  // Runs fn after ms on an effect timer.
  const later = (fn, ms) => {
    const h = schedule(() => {
      fxTimers = fxTimers.filter((x) => x !== h);
      fn();
    }, ms);
    fxTimers.push(h);
  };
  // Shows each planned effect from its start for its ms (ms null: until settled), then removes it, and holds the end
  // block until holdUntil. Changes due now are made at once with no emit: the caller's next replace() publishes them.
  function showEffects({ plan, holdUntil }) {
    for (const { start, ms, effect } of plan) {
      const e = { id: nextId++, ...effect };
      if (start <= 0) fx = [...fx, e];
      else
        later(() => {
          fx = [...fx, e];
          replace(snap);
        }, start);
      if (ms !== null)
        later(() => {
          fx = fx.filter((x) => x !== e);
          replace(snap);
        }, Math.max(0, start) + ms);
    }
    if (holdUntil !== null) {
      held = true;
      later(() => {
        held = false;
        replace(snap);
      }, holdUntil);
    }
  }
  const reduced = () => {
    try {
      return isReduced() !== false;
    } catch {
      return true;
    }
  };

  /* Runs beats for fresh (the events after the first offset ones), from the displayed positions before. */
  function run(fresh, offset, before) {
    const beats = beatsFor(fresh, before, timing);
    const groupEnd = [];
    for (const b of beats) groupEnd[b.group] = Math.max(groupEnd[b.group] ?? 0, b.at + b.ms);
    const groupStart = [];
    groupEnd.forEach((end, g) => {
      groupStart[g] = g === 0 ? 0 : groupStart[g - 1] + (groupEnd[g - 1] ?? 0);
    });

    // Changes to the snapshot, each at a time from now: [t, change(draft)].
    const changes = [];
    const at = (t, change) => changes.push([t, change]);
    const endOf = fresh.map(() => 0);
    for (const b of beats) {
      const t = groupStart[b.group] + b.at;
      endOf[b.event] = Math.max(endOf[b.event], t + b.ms);
      const p = b.player;
      if (b.kind === 'flip') {
        at(t, (d) => (d.flip = 'out'));
        at(t + Math.floor(b.ms / 2), (d) => (d.flip = 'in'));
        at(t + b.ms, (d) => (d.flip = null));
      } else if (b.kind === 'steps' && b.path.length > 0) {
        const each = b.ms / b.path.length;
        const dest = b.path[b.path.length - 1];
        b.path.forEach((space, k) =>
          at(t + Math.round(k * each), (d) => {
            d.shown[p] = space;
            d.tokenMs = Math.round(each);
            d.focus = dest;
          }),
        );
      } else if (b.kind === 'flight' || b.kind === 'ride') {
        const dest = b.path[0];
        const shortcutAt = fresh[b.event].at;
        at(t, (d) => {
          d.shown[p] = dest;
          d.tokenMs = b.ms;
          d.focus = dest;
          if (b.kind === 'flight' && b.ms > 0) d.lift = p;
          if (b.kind === 'ride') d.ride = shortcutAt;
        });
        at(t + b.ms, (d) => {
          if (b.kind === 'flight') d.lift = null;
          if (b.kind === 'ride') d.ride = null;
        });
      }
    }
    // done counts the events fully shown, in order.
    let upTo = 0;
    endOf.forEach((end, i) => {
      upTo = Math.max(upTo, end);
      at(upTo, (d) => (d.done = Math.max(d.done, offset + i + 1)));
    });
    const total = Math.max(0, ...changes.map(([t]) => t));
    // A Continue group's effects end by turnEndCap from its start (rule 2); other groups' effects run their length.
    const firstOf = [];
    for (const b of beats) if (firstOf[b.group] === undefined) firstOf[b.group] = fresh[b.event].type;
    const capOf = (g) => (typeof timing.turnEndCap === 'number' && CONTINUE_HEADS.includes(firstOf[g]) ? groupStart[g] + timing.turnEndCap : Infinity);
    showEffects(effectsFor(fresh, beats, groupStart, capOf, before, lastSpaceOf(timing)));
    // Each cue starts with its beat; the timers are motion timers, so skipAll() drops the ones not yet heard.
    for (const { t, id } of cuePlan(beats, groupStart)) {
      if (t <= 0) {
        cue(id);
        continue;
      }
      const h = schedule(() => {
        timers = timers.filter((x) => x !== h);
        cue(id);
      }, t);
      timers.push(h);
    }

    if (total === 0) {
      replace(rest(planned));
      return;
    }
    const byTime = new Map();
    for (const [t, change] of changes) {
      if (!byTime.has(t)) byTime.set(t, []);
      byTime.get(t).push(change);
    }
    const apply = (list, from) => {
      const d = { ...from, shown: [...from.shown] };
      list.forEach((change) => change(d));
      return d;
    };
    const start = { ...rest(offset), shown: [...before] };
    replace(apply(byTime.get(0) ?? [], start));
    for (const t of [...byTime.keys()].filter((t) => t > 0).sort((a, b) => a - b)) {
      const list = byTime.get(t);
      const h = schedule(() => {
        timers = timers.filter((x) => x !== h);
        if (t === total) replace(rest(planned));
        else replace(apply(list, snap));
      }, t);
      timers.push(h);
    }
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => snap,
    getServerSnapshot: () => INITIAL,
    present(events, players) {
      if (!Array.isArray(events) || !Array.isArray(players)) return;
      if (events.length < planned) {
        // A new game: forget the old one and present from its first event.
        stop();
        stopFx();
        planned = 0;
        base = null;
        snap = rest(0);
      }
      if (events.length === planned) return;
      // A tap raced the timeline: the group still playing is finished first, so the new events start from where it ends.
      if (timers.length > 0) settle();
      const now = [];
      players.forEach((pl) => {
        now[pl.id] = pl.position;
      });
      if (base === null || base.length !== now.length) base = now.map(() => 0);
      const before = base;
      const offset = planned;
      planned = events.length;
      base = now;
      stop();
      if (reduced()) {
        const fresh = events.slice(offset);
        const beats = beatsFor(fresh, before, timing);
        showEffects(stillEffectsFor(fresh, beats, lastSpaceOf(timing)));
        if (!isRestAt(snap, planned) || snap.effects !== fx) replace(rest(planned));
        stillCues(beats).forEach(cue);
        return;
      }
      run(events.slice(offset), offset, before);
    },
    skipAll: settle,
    reset() {
      stop();
      stopFx();
      planned = 0;
      base = null;
      if (snap !== INITIAL) replace(INITIAL);
    },
  };
}
