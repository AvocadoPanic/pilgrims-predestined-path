import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beatsFor, createPresenter, uiCues, STEP_CUES, STEP_CUE_GAP } from './presenter.js';
import { finishAnimations } from './motion.js';
import { MOTION } from './tokens.js';
import { reducer, initialState } from '../game/engine.js';
import { SPACES, FINAL_IDX, bonusWalk } from '../game/board.js';
import { POOL, POOL_CORE } from '../content/questions.js';

// The view-only timeline (plan 06-21, D-19 M2 to M5, UI-SPEC "Motion" sequencing rules 1 to 6). The reducer has
// already applied every event; the presenter only decides when the board shows it. The distance here is 10 board
// units per space, so a flight's time is easy to read off.
const distance = (a, b) => Math.abs(b - a) * 10;
const isPlain = (i) => SPACES[i].type === 'normal' && SPACES[i].question !== true;
const TIMING = { ...MOTION, distance, isPlain, lastSpace: FINAL_IDX };

const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
const stepMs = (n) => clamp(300, 110 * n, 900);
const flightMs = (d) => Math.round(clamp(500, 0.6 * d, 1000));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const red = { type: 'single', color: 'red' };
const loc = (target) => ({ type: 'location', target });
const end = (beats, group) => Math.max(...beats.filter((b) => group === undefined || b.group === group).map((b) => b.at + b.ms));

describe('beatsFor: one place on the timeline for every event type', () => {
  it('deal: nothing moves', () => {
    expect(beatsFor([{ type: 'deal', player: 0 }], [0, 0], TIMING)).toMatchObject([{ kind: 'none', event: 0, ms: 0, at: 0 }]);
  });

  it('move: a 350ms flip at 0, then steps over every space from 4 to 7 starting at the flip midpoint, 440ms shared evenly', () => {
    const beats = beatsFor([{ type: 'move', player: 0, card: red, to: 7 }, { type: 'land', player: 0, at: 7 }], [3, 0], TIMING);
    expect(beats).toMatchObject([
      { kind: 'flip', event: 0, player: 0, ms: 350, at: 0 },
      { kind: 'steps', event: 0, player: 0, path: [4, 5, 6, 7], ms: 440, at: 175 },
      { kind: 'none', event: 1, player: 0, ms: 0, at: 615 },
    ]);
  });

  it('move: one space takes 300ms and twelve spaces take 900ms', () => {
    const one = beatsFor([{ type: 'move', player: 1, card: red, to: 11 }], [0, 10], TIMING).find((b) => b.kind === 'steps');
    expect([one.path, one.ms, one.player]).toEqual([[11], 300, 1]);
    const twelve = beatsFor([{ type: 'move', player: 0, card: red, to: 32 }], [20, 0], TIMING).find((b) => b.kind === 'steps');
    expect([twelve.path, twelve.ms]).toEqual([range(21, 32), 900]);
  });

  it('jump: a flip, then a flight straight to the space, clamp(500, 0.6 x distance, 1000)', () => {
    const fwd = beatsFor([{ type: 'jump', player: 0, card: loc(108), dir: 'forward', to: 108 }, { type: 'land', player: 0, at: 108 }], [0, 0], TIMING);
    expect(fwd).toMatchObject([
      { kind: 'flip', event: 0, ms: 350, at: 0 },
      { kind: 'flight', event: 0, player: 0, path: [108], ms: flightMs(1080), at: 175 },
      { kind: 'none', event: 1, at: 175 + flightMs(1080) },
    ]);
    expect(fwd[1].ms).toBe(648);
    const back = beatsFor([{ type: 'jump', player: 0, card: loc(8), dir: 'BACKWARD', to: 8 }], [12, 0], TIMING);
    expect(back[1]).toMatchObject({ kind: 'flight', path: [8], ms: 500 });
    const far = beatsFor([{ type: 'jump', player: 0, card: loc(108), dir: 'forward', to: 108 }], [0, 0], { ...TIMING, distance: () => 5000 });
    expect(far[1].ms).toBe(1000);
  });

  it('jump to the space the pilgrim stands on: a flip and a flight of no time', () => {
    const beats = beatsFor([{ type: 'jump', player: 0, card: loc(24), dir: 'nowhere', to: 24 }, { type: 'land', player: 0, at: 24 }], [24, 0], TIMING);
    expect(beats.map((b) => [b.kind, b.ms])).toEqual([['flip', 350], ['flight', 0], ['none', 0]]);
  });

  it('stillTrapped: the flip and no token beat', () => {
    const beats = beatsFor([{ type: 'stillTrapped', player: 1, card: red, need: 'blue' }], [0, 65], TIMING);
    expect(beats).toMatchObject([{ kind: 'flip', event: 0, player: 1, ms: 350, at: 0 }]);
    expect(beats.length).toBe(1);
  });

  it('freed: the flip, then the steps of its move to where the pilgrim lands', () => {
    const beats = beatsFor([{ type: 'freed', player: 0, color: 'orange' }, { type: 'land', player: 0, at: 40 }], [35, 0], TIMING);
    expect(beats).toMatchObject([
      { kind: 'flip', event: 0, ms: 350, at: 0 },
      { kind: 'steps', event: 0, path: range(36, 40), ms: stepMs(5), at: 175 },
      { kind: 'none', event: 1, at: 175 + stepMs(5) },
    ]);
  });

  it('land, trap, wayside and rest: no motion of their own, a none at the end of the move', () => {
    for (const tail of [
      [{ type: 'land', player: 0, at: 5 }, { type: 'wayside', player: 0, at: 5 }],
      [{ type: 'land', player: 0, at: 5 }, { type: 'rest', player: 0, at: 5 }],
      [{ type: 'trap', player: 0, at: 5, color: 'orange' }],
    ]) {
      const beats = beatsFor([{ type: 'move', player: 0, card: red, to: 5 }, ...tail], [0, 0], TIMING);
      const moveEnd = 175 + stepMs(5);
      expect(beats.slice(2).map((b) => [b.kind, b.at, b.ms]), tail.map((e) => e.type).join()).toEqual(tail.map(() => ['none', moveEnd, 0]));
      expect(beats.slice(2).map((b) => b.event)).toEqual(tail.map((_, i) => i + 1));
    }
  });

  it('trap: a freed pilgrim that walks into another trap steps there', () => {
    const beats = beatsFor([{ type: 'freed', player: 0, color: 'orange' }, { type: 'trap', player: 0, at: 65, color: 'blue' }], [60, 0], TIMING);
    expect(beats[1]).toMatchObject({ kind: 'steps', path: range(61, 65) });
  });

  it('win: the move to the last space, then a none', () => {
    const beats = beatsFor([{ type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }], [0, 130], TIMING);
    expect(beats.map((b) => [b.kind, b.path])).toEqual([['flip', []], ['steps', [131, 132, 133]], ['none', []]]);
    const freedWin = beatsFor([{ type: 'freed', player: 0, color: 'green' }, { type: 'win', player: 0 }], [130, 0], TIMING);
    expect(freedWin[1].path).toEqual([131, 132, 133]);
  });

  it('shortcut: a ride of 600ms from the shortcut space to its destination', () => {
    const beats = beatsFor([{ type: 'shortcut', player: 0, at: 48, to: 60 }], [48, 0], TIMING);
    expect(beats).toMatchObject([{ kind: 'ride', event: 0, player: 0, path: [60], ms: 600, at: 0 }]);
  });

  it('bonus: steps over the plain spaces from its from to its to', () => {
    const w = bonusWalk(1);
    expect(w.steps).toBe(2);
    const beats = beatsFor([{ type: 'bonus', player: 0, from: 1, to: w.to, steps: w.steps }], [1, 0], TIMING);
    expect(beats.length).toBe(1);
    expect(beats[0]).toMatchObject({ kind: 'steps', at: 0, ms: stepMs(2) });
    expect(beats[0].path.length).toBe(2);
    expect(beats[0].path[1]).toBe(w.to);
    expect(beats[0].path.every(isPlain)).toBe(true);
  });

  it('shortcut then bonus: both, in order, in one group', () => {
    const w = bonusWalk(60);
    const beats = beatsFor([{ type: 'shortcut', player: 0, at: 48, to: 60 }, { type: 'bonus', player: 0, from: 60, to: w.to, steps: w.steps }], [48, 0], TIMING);
    expect(beats.map((b) => [b.kind, b.at, b.ms, b.group])).toEqual([['ride', 0, 600, 0], ['steps', 600, stepMs(w.steps), 0]]);
    expect(beats[1].path[beats[1].path.length - 1]).toBe(w.to);
  });

  it('turn: a 400ms hold after a group that moved a token, a beat of 0ms after one that did not', () => {
    const moved = beatsFor([{ type: 'move', player: 0, card: red, to: 3 }, { type: 'land', player: 0, at: 3 }, { type: 'turn', player: 1, need: null }], [0, 0], TIMING);
    expect(moved[3]).toMatchObject({ kind: 'hold', event: 2, ms: 400, at: 0, group: 1 });
    const rode = beatsFor([{ type: 'shortcut', player: 0, at: 48, to: 60 }, { type: 'turn', player: 1, need: null }], [48, 0], TIMING);
    expect(rode[1]).toMatchObject({ kind: 'hold', ms: 400, group: 1 });
    const still = beatsFor([{ type: 'stillTrapped', player: 0, card: red, need: 'blue' }, { type: 'turn', player: 1, need: null }], [65, 0], TIMING);
    expect(still[1]).toMatchObject({ kind: 'hold', ms: 0 });
    expect(beatsFor([{ type: 'turn', player: 1, need: null }], [3, 0], TIMING)).toMatchObject([{ kind: 'hold', ms: 0, at: 0 }]);
  });

  it('reshuffle: nothing of its own; the turn after it is in the same group', () => {
    const beats = beatsFor([{ type: 'reshuffle' }, { type: 'turn', player: 0, need: null }], [3, 4], TIMING);
    expect(beats.map((b) => [b.kind, b.ms, b.group, b.player])).toEqual([['none', 0, 0, null], ['hold', 0, 0, 0]]);
  });

  it('the 1250ms cap: a draw group never ends later than cardWait after it starts; a longer plan is compressed', () => {
    const slow = { ...TIMING, step: { perSpace: 500, min: 300, max: 5000 } };
    const beats = beatsFor([{ type: 'move', player: 0, card: red, to: 10 }, { type: 'land', player: 0, at: 10 }], [0, 0], slow);
    expect(end(beats)).toBeLessThanOrEqual(MOTION.cardWait);
    expect(end(beats)).toBeGreaterThan(MOTION.cardWait - 5);
    expect(beats.map((b) => b.kind)).toEqual(['flip', 'steps', 'none']);
    expect(beats[1].at).toBeGreaterThan(0);
    expect(beats[1].at).toBeLessThan(beats[0].ms);
    expect(beats[1].path).toEqual(range(1, 10));
  });

  it('every event of real games has a place on the timeline; draw groups end by 1250ms and continue groups by 1400ms; the same events give the same beats', () => {
    const seen = new Set();
    // Four pilgrims, so that seed 3 runs through the deck and reshuffles it.
    for (const seed of [1, 3, 7, 19, 123, 4567]) {
      for (const quiz of [false, true]) {
        let s = reducer(initialState(), { type: 'START', numP: 4, seed, quiz, pool: { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) } });
        let shown = s.players.map(() => 0);
        let from = 0;
        for (let n = 0; n < 2000 && s.phase === 'play'; n++) {
          if (s.ts === 'draw') s = reducer(s, { type: 'DRAW' });
          else if (s.ts === 'question') {
            if (s.question.quiz === true && s.question.result === null) s = reducer(s, { type: 'ANSWER', pick: s.question.order.indexOf(0) });
            s = reducer(s, { type: 'CONTINUE' });
            s = reducer(s, { type: 'NEXT' });
          } else s = reducer(s, { type: 'NEXT' });
          const events = s.events.slice(from);
          const beats = beatsFor(events, shown, TIMING);
          expect(beatsFor(events, shown, TIMING)).toEqual(beats);
          events.forEach((e, i) => {
            seen.add(e.type);
            expect(beats.some((b) => b.event === i), `${e.type} has a beat`).toBe(true);
          });
          for (const b of beats) expect(['flip', 'steps', 'flight', 'ride', 'hold', 'none']).toContain(b.kind);
          for (const g of new Set(beats.map((b) => b.group))) {
            const first = events[beats.find((b) => b.group === g).event].type;
            if (['move', 'jump', 'freed', 'stillTrapped'].includes(first)) expect(end(beats, g)).toBeLessThanOrEqual(MOTION.cardWait);
            if (['shortcut', 'bonus'].includes(first)) expect(end(beats, g)).toBeLessThanOrEqual(MOTION.turnEndCap);
          }
          // Each token beat ends where the reducer put that pilgrim.
          const lastOf = new Map();
          for (const b of beats) if (b.path.length > 0) lastOf.set(b.player, b.path[b.path.length - 1]);
          for (const [p, at] of lastOf) expect(at, `pilgrim ${p}`).toBe(s.players[p].position);
          shown = s.players.map((p) => p.position);
          from = s.events.length;
        }
      }
    }
    for (const t of ['deal', 'move', 'jump', 'stillTrapped', 'freed', 'land', 'trap', 'wayside', 'win', 'shortcut', 'bonus', 'reshuffle', 'turn']) expect(seen.has(t), t).toBe(true);
  }, 60000);
});

// A scheduler over vitest's fake timers that also counts what is still pending.
function fakeScheduler() {
  const live = new Set();
  return {
    live,
    schedule: (fn, ms) => {
      const h = setTimeout(() => {
        live.delete(h);
        fn();
      }, ms);
      live.add(h);
      return h;
    },
    clear: (h) => {
      clearTimeout(h);
      live.delete(h);
    },
  };
}

const START = [{ type: 'deal', player: 0 }];
const pl = (...positions) => positions.map((position, id) => ({ id, position }));
const moveTo = (player, to) => [{ type: 'move', player, card: red, to }, { type: 'land', player, at: to }];

describe('createPresenter', () => {
  let sched;
  beforeEach(() => {
    vi.useFakeTimers();
    sched = fakeScheduler();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const full = () => createPresenter({ schedule: sched.schedule, clear: sched.clear, timing: TIMING, isReduced: () => false });

  it('starts at rest: nothing presented, the true positions shown', () => {
    const p = full();
    expect(p.getSnapshot()).toEqual({ done: 0, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: false });
    expect(p.getServerSnapshot()).toEqual(p.getSnapshot());
  });

  it('full mode: done waits for time, shown walks one space per step, focus is the destination, then everything rests', () => {
    const p = full();
    p.present(START, pl(0, 0));
    expect(p.getSnapshot().done).toBe(1);
    const events = [...START, ...moveTo(0, 4)];
    p.present(events, pl(4, 0));
    let s = p.getSnapshot();
    expect([s.done, s.shown, s.flip]).toEqual([1, [0, 0], 'out']);
    vi.advanceTimersByTime(174);
    expect(p.getSnapshot().shown).toEqual([0, 0]);
    vi.advanceTimersByTime(1);
    s = p.getSnapshot();
    // Four spaces take clamp(300, 440, 900) = 440ms, 110ms a step.
    expect([s.done, s.shown, s.focus, s.tokenMs, s.flip]).toEqual([1, [1, 0], 4, 110, 'in']);
    vi.advanceTimersByTime(110);
    expect(p.getSnapshot().shown).toEqual([2, 0]);
    vi.advanceTimersByTime(65);
    expect([p.getSnapshot().flip, p.getSnapshot().shown]).toEqual([null, [2, 0]]);
    vi.advanceTimersByTime(45);
    expect(p.getSnapshot().shown).toEqual([3, 0]);
    vi.advanceTimersByTime(110);
    s = p.getSnapshot();
    expect([s.done, s.shown, s.focus]).toEqual([1, [4, 0], 4]);
    vi.advanceTimersByTime(109);
    expect(p.getSnapshot().done).toBe(1);
    vi.advanceTimersByTime(1);
    s = p.getSnapshot();
    expect(s).toEqual({ done: 3, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: false });
    expect(sched.live.size).toBe(0);
  });

  it('jump: the token is lifted for the flight', () => {
    const p = full();
    p.present(START, pl(0, 0));
    p.present([...START, { type: 'jump', player: 1, card: loc(24), dir: 'forward', to: 24 }, { type: 'land', player: 1, at: 24 }], pl(0, 24));
    vi.advanceTimersByTime(175);
    const s = p.getSnapshot();
    expect([s.lift, s.shown, s.tokenMs, s.focus]).toEqual([1, [0, 24], 500, 24]);
    vi.advanceTimersByTime(500);
    expect([p.getSnapshot().lift, p.getSnapshot().done]).toEqual([null, 3]);
  });

  it('shortcut: the line is ridden for 600ms, then a bonus steps on, then the turn holds 400ms', () => {
    const p = full();
    p.present(START, pl(0, 0));
    p.present([...START, ...moveTo(0, 48)], pl(48, 0));
    p.skipAll();
    const w = bonusWalk(60);
    const events = [...START, ...moveTo(0, 48), { type: 'shortcut', player: 0, at: 48, to: 60 }, { type: 'bonus', player: 0, from: 60, to: w.to, steps: w.steps }, { type: 'turn', player: 1, need: null }];
    p.present(events, pl(w.to, 0));
    let s = p.getSnapshot();
    expect([s.ride, s.shown, s.tokenMs, s.focus, s.done]).toEqual([48, [60, 0], 600, 60, 3]);
    vi.advanceTimersByTime(600);
    s = p.getSnapshot();
    expect([s.ride, s.done]).toEqual([null, 4]);
    vi.advanceTimersByTime(stepMs(w.steps));
    expect(p.getSnapshot().done).toBe(5);
    vi.advanceTimersByTime(399);
    expect(p.getSnapshot().done).toBe(5);
    vi.advanceTimersByTime(1);
    expect(p.getSnapshot()).toMatchObject({ done: 6, shown: null });
  });

  it('a win group ends with done at the events length', () => {
    const p = full();
    p.present(START, pl(0, 130));
    const events = [...START, { type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }];
    p.present(events, pl(0, 133));
    expect(p.getSnapshot().shown).toEqual([0, 130]);
    vi.advanceTimersByTime(5000);
    expect(p.getSnapshot()).toMatchObject({ done: events.length, shown: null, focus: null });
  });

  // A plain move has no celebration, so here no timer at all is scheduled; in reduce mode there is never a motion timer,
  // only the removal timer of a still effect (see the celebrations cases below).
  it('reduce mode: done jumps to the events length at once, shown stays null and a plain move schedules no timer', () => {
    const schedule = vi.fn();
    const p = createPresenter({ schedule, clear: vi.fn(), timing: TIMING, isReduced: () => true });
    const events = [...START, ...moveTo(0, 9), { type: 'turn', player: 1, need: null }];
    p.present(events, pl(9, 0));
    expect(p.getSnapshot()).toEqual({ done: 4, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: false });
    expect(schedule).not.toHaveBeenCalled();
  });

  it('skipAll clears every timer and puts the snapshot in its final state', () => {
    const p = full();
    p.present(START, pl(0, 0));
    const events = [...START, ...moveTo(0, 12)];
    p.present(events, pl(12, 0));
    vi.advanceTimersByTime(300);
    expect(sched.live.size).toBeGreaterThan(0);
    p.skipAll();
    expect(sched.live.size).toBe(0);
    expect(p.getSnapshot()).toEqual({ done: 3, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: false });
    const after = p.getSnapshot();
    vi.advanceTimersByTime(5000);
    expect(p.getSnapshot()).toBe(after);
  });

  it('starts the next move from where the last one left the token', () => {
    const p = full();
    p.present(START, pl(0, 0));
    const one = [...START, ...moveTo(0, 3)];
    p.present(one, pl(3, 0));
    vi.advanceTimersByTime(5000);
    const two = [...one, { type: 'turn', player: 1, need: null }, ...moveTo(1, 2)];
    p.present(two, pl(3, 2));
    expect(p.getSnapshot().shown).toEqual([3, 0]);
    vi.advanceTimersByTime(175);
    expect(p.getSnapshot().shown).toEqual([3, 1]);
  });

  it('presenting the same events again changes nothing', () => {
    const p = full();
    p.present(START, pl(0, 0));
    const events = [...START, ...moveTo(0, 5)];
    p.present(events, pl(5, 0));
    const s = p.getSnapshot();
    const timers = sched.live.size;
    p.present(events, pl(5, 0));
    expect(p.getSnapshot()).toBe(s);
    expect(sched.live.size).toBe(timers);
  });

  it('a new game (fewer events than done) resets and presents from zero; reset() does the same on request', () => {
    const p = full();
    p.present(START, pl(0, 0, 0));
    p.present([...START, ...moveTo(0, 6)], pl(6, 0, 0));
    vi.advanceTimersByTime(5000);
    expect(p.getSnapshot().done).toBe(3);
    p.present(START, pl(0, 0));
    expect(p.getSnapshot()).toMatchObject({ done: 1, shown: null });
    p.present([...START, ...moveTo(1, 2)], pl(0, 2));
    expect(p.getSnapshot().shown).toEqual([0, 0]);
    p.reset();
    expect(sched.live.size).toBe(0);
    expect(p.getSnapshot()).toMatchObject({ done: 0, shown: null, focus: null });
    p.present([...START, ...moveTo(1, 2)], pl(0, 2));
    expect(p.getSnapshot()).toMatchObject({ done: 1, shown: [0, 0] });
  });

  it('getSnapshot returns the same object until something changes, and tells subscribers about each change', () => {
    const p = full();
    const heard = vi.fn();
    const off = p.subscribe(heard);
    const a = p.getSnapshot();
    expect(p.getSnapshot()).toBe(a);
    p.present(START, pl(0, 0));
    const b = p.getSnapshot();
    expect(b).not.toBe(a);
    expect(p.getSnapshot()).toBe(b);
    const calls = heard.mock.calls.length;
    expect(calls).toBeGreaterThan(0);
    p.present([...START, ...moveTo(0, 2)], pl(2, 0));
    const c = p.getSnapshot();
    expect(c).not.toBe(b);
    expect(b.shown).toBe(null);
    vi.advanceTimersByTime(175);
    expect(p.getSnapshot()).not.toBe(c);
    expect(c.shown).toEqual([0, 0]);
    expect(heard.mock.calls.length).toBeGreaterThan(calls);
    off();
    const n = heard.mock.calls.length;
    vi.advanceTimersByTime(5000);
    expect(heard.mock.calls.length).toBe(n);
  });
});

// The turn-end beat and the skip rule (plan 06-23, UI-SPEC "Motion" sequencing rules 2, 3 and 4). A bonus walks at
// most 2 plain spaces, so with the real numbers a ride and its bonus end well inside 1400ms; slow steps make the
// plain sum longer than the cap.
const SLOW = { ...TIMING, step: { perSpace: 500, min: 300, max: 5000 } };
const W60 = bonusWalk(60);
const SHORTCUT_BONUS = [{ type: 'shortcut', player: 0, at: 48, to: 60 }, { type: 'bonus', player: 0, from: 60, to: W60.to, steps: W60.steps }];

describe('beatsFor: the continue group ends by turnEndCap', () => {
  it('the 1400ms cap: a ride and slow bonus steps longer than 1400ms back to back overlap and end at 1400ms; each keeps its length', () => {
    const steps = clamp(300, 500 * W60.steps, 5000);
    expect(MOTION.ride + steps).toBeGreaterThan(MOTION.turnEndCap);
    const beats = beatsFor([...SHORTCUT_BONUS, { type: 'turn', player: 1, need: null }], [48, 0], SLOW);
    expect(end(beats, 0)).toBe(MOTION.turnEndCap);
    const [ride, walk, hold] = beats;
    expect([ride.kind, ride.at, ride.ms]).toEqual(['ride', 0, MOTION.ride]);
    expect([walk.kind, walk.ms]).toEqual(['steps', steps]);
    expect(walk.at).toBe(MOTION.turnEndCap - steps);
    expect(walk.at).toBeLessThan(ride.at + ride.ms);
    expect(hold).toMatchObject({ kind: 'hold', ms: MOTION.turnEndHold, at: 0, group: 1 });
  });

  it('a continue group inside the cap keeps its plain back-to-back layout', () => {
    const beats = beatsFor(SHORTCUT_BONUS, [48, 0], TIMING);
    expect(beats.map((b) => [b.kind, b.at, b.ms])).toEqual([['ride', 0, 600], ['steps', 600, stepMs(W60.steps)]]);
  });

  it('a bonus alone longer than the cap is cut to end at 1400ms', () => {
    const slower = { ...TIMING, step: { perSpace: 1000, min: 300, max: 5000 } };
    const beats = beatsFor([{ type: 'bonus', player: 0, from: 60, to: W60.to, steps: W60.steps }], [60, 0], slower);
    expect(end(beats)).toBe(MOTION.turnEndCap);
    expect(beats[0]).toMatchObject({ kind: 'steps', at: 0, ms: MOTION.turnEndCap });
  });
});

describe('createPresenter: the turn-end beat and the skip rule', () => {
  let sched;
  beforeEach(() => {
    vi.useFakeTimers();
    sched = fakeScheduler();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const make = (timing = TIMING) => createPresenter({ schedule: sched.schedule, clear: sched.clear, timing, isReduced: () => false });
  // A game where pilgrim 0 has landed on the shortcut space 48 and its card is open (the draw already shown).
  const atShortcut = (p) => {
    const events = [...START, ...moveTo(0, 48)];
    p.present(START, pl(0, 0));
    p.present(events, pl(48, 0));
    p.skipAll();
    return events;
  };

  it('the 400ms hold: a continue group with a move ends by 1400ms, holds 400ms, then done reaches the events length; focus stays on the destination until then', () => {
    const p = make(SLOW);
    const before = atShortcut(p);
    const events = [...before, ...SHORTCUT_BONUS, { type: 'turn', player: 1, need: null }];
    p.present(events, pl(W60.to, 0));
    vi.advanceTimersByTime(MOTION.turnEndCap - 1);
    let s = p.getSnapshot();
    expect(s.done).toBeLessThan(events.length - 1);
    expect(s.focus).toBe(W60.to);
    vi.advanceTimersByTime(1);
    s = p.getSnapshot();
    expect([s.done, s.focus, s.shown]).toEqual([events.length - 1, W60.to, [W60.to, 0]]);
    vi.advanceTimersByTime(MOTION.turnEndHold - 1);
    s = p.getSnapshot();
    expect([s.done, s.focus]).toEqual([events.length - 1, W60.to]);
    vi.advanceTimersByTime(1);
    expect(p.getSnapshot()).toEqual({ done: events.length, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: false });
    expect(sched.live.size).toBe(0);
  });

  it('the no-move case: a Continue with no move (no event of its own) followed by the turn passes it at once', () => {
    const p = make();
    p.present(START, pl(0, 0));
    const landed = [...START, ...moveTo(0, 14)];
    p.present(landed, pl(14, 0));
    vi.advanceTimersByTime(5000);
    const events = [...landed, { type: 'turn', player: 1, need: null }];
    p.present(events, pl(14, 0));
    expect(p.getSnapshot()).toMatchObject({ done: events.length, shown: null, focus: null });
    expect(sched.live.size).toBe(0);
  });

  it('a NEXT after a plain landing: the turn passes with no delay, even while the landing is still showing', () => {
    const p = make();
    p.present(START, pl(0, 0));
    const landed = [...START, ...moveTo(0, 6)];
    p.present(landed, pl(6, 0));
    vi.advanceTimersByTime(100);
    const events = [...landed, { type: 'turn', player: 1, need: null }];
    p.present(events, pl(6, 0));
    expect(p.getSnapshot()).toMatchObject({ done: events.length, shown: null, focus: null });
    expect(sched.live.size).toBe(0);
  });

  it('skipAll mid-group: in the middle of the continue group done is the events length at once, shown and focus are null and no timer remains', () => {
    const p = make();
    const before = atShortcut(p);
    const events = [...before, ...SHORTCUT_BONUS, { type: 'turn', player: 1, need: null }];
    p.present(events, pl(W60.to, 0));
    vi.advanceTimersByTime(300);
    expect(p.getSnapshot().done).toBeLessThan(events.length);
    p.skipAll();
    expect(p.getSnapshot()).toEqual({ done: events.length, shown: null, focus: null, tokenMs: 0, lift: null, ride: null, flip: null, effects: [], endHold: false });
    expect(sched.live.size).toBe(0);
  });

  it('a racing present(): new events while a group still plays finish the old group first, then play from where it ends', () => {
    const p = make();
    const before = atShortcut(p);
    const cont = [...before, ...SHORTCUT_BONUS, { type: 'turn', player: 1, need: null }];
    p.present(cont, pl(W60.to, 0));
    vi.advanceTimersByTime(200);
    const heard = [];
    const off = p.subscribe(() => heard.push(p.getSnapshot()));
    const events = [...cont, ...moveTo(1, 3)];
    p.present(events, pl(W60.to, 3));
    off();
    // The old group is finished: every one of its events is done and pilgrim 0 stands on its bonus destination.
    expect(heard.length).toBeGreaterThan(0);
    expect(heard[0].done).toBe(cont.length);
    expect(heard.every((s) => s.shown === null || s.shown[0] === W60.to)).toBe(true);
    const s = p.getSnapshot();
    expect([s.done, s.shown, s.flip]).toEqual([cont.length, [W60.to, 0], 'out']);
    vi.advanceTimersByTime(5000);
    expect(p.getSnapshot()).toMatchObject({ done: events.length, shown: null, focus: null });
    expect(sched.live.size).toBe(0);
  });
});

// The celebrations (plan 06-25, D-19, UI-SPEC "Celebrations" C1 and C3 to C6). Effects are plain data in the snapshot;
// each is removed by its own timer. kinds(p) lists the effects showing now as [kind, at] pairs, in the order added.
const kinds = (p) => p.getSnapshot().effects.map((e) => [e.kind, e.at]);
// Every snapshot a presenter publishes from now on, for checks over a whole timeline.
const heardAll = (p) => {
  const all = [];
  p.subscribe(() => all.push(p.getSnapshot()));
  return all;
};

describe('createPresenter: celebrations', () => {
  let sched;
  beforeEach(() => {
    vi.useFakeTimers();
    sched = fakeScheduler();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const make = (reduced = false) => createPresenter({ schedule: sched.schedule, clear: sched.clear, timing: TIMING, isReduced: () => reduced });
  // Pilgrim 0 has walked to space at and every motion is finished.
  const standing = (p, at) => {
    const events = [...START, ...moveTo(0, at)];
    p.present(START, pl(0, 0));
    p.present(events, pl(at, 0));
    p.skipAll();
    return events;
  };
  // Pilgrim 0 has walked into the trap on space 35 (orange) and every motion is finished.
  const trapped = (p) => {
    const events = [...START, { type: 'move', player: 0, card: red, to: 35 }, { type: 'trap', player: 0, at: 35, color: 'orange' }];
    p.present(START, pl(0, 0));
    p.present(events, pl(35, 0));
    p.skipAll();
    return events;
  };
  const W14 = bonusWalk(14);
  const bonusFrom14 = { type: 'bonus', player: 0, from: 14, to: W14.to, steps: W14.steps };

  it('shortcut: a gold ring at the destination when the ride ends, removed 500ms later', () => {
    const p = make();
    const before = standing(p, 48);
    p.present([...before, { type: 'shortcut', player: 0, at: 48, to: 60 }, { type: 'turn', player: 1, need: null }], pl(60, 0));
    vi.advanceTimersByTime(599);
    expect(kinds(p)).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(kinds(p)).toEqual([['ring', 60]]);
    vi.advanceTimersByTime(499);
    expect(kinds(p)).toEqual([['ring', 60]]);
    vi.advanceTimersByTime(1);
    expect(kinds(p)).toEqual([]);
    expect(sched.live.size).toBe(0);
  });

  it('bonus: a floater with the step count from the first step for 900ms, and a small ring on each stepped space as the token reaches it, 250ms each', () => {
    const p = make();
    const before = standing(p, 14);
    const path = range(15, W14.to).filter(isPlain);
    expect(path.length).toBe(W14.steps);
    const each = stepMs(path.length) / path.length;
    p.present([...before, bonusFrom14, { type: 'turn', player: 1, need: null }], pl(W14.to, 0));
    const floater = p.getSnapshot().effects[0];
    expect(floater).toMatchObject({ kind: 'floater', at: W14.to, player: 0, n: W14.steps });
    expect(kinds(p)).toEqual([['floater', W14.to]]);
    vi.advanceTimersByTime(each - 1);
    expect(kinds(p)).toEqual([['floater', W14.to]]);
    vi.advanceTimersByTime(1);
    expect(kinds(p)).toEqual([['floater', W14.to], ['ring-small', path[0]]]);
    vi.advanceTimersByTime(each);
    expect(kinds(p)).toEqual([['floater', W14.to], ['ring-small', path[0]], ['ring-small', path[1]]]);
    vi.advanceTimersByTime(250 - each);
    expect(kinds(p)).toEqual([['floater', W14.to], ['ring-small', path[1]]]);
    vi.advanceTimersByTime(each);
    expect(kinds(p)).toEqual([['floater', W14.to]]);
    vi.advanceTimersByTime(900 - 250 - 2 * each - 1);
    expect(kinds(p)).toEqual([['floater', W14.to]]);
    vi.advanceTimersByTime(1);
    expect(kinds(p)).toEqual([]);
    expect(sched.live.size).toBe(0);
  });

  it('freed: a burst on the trap space for 500ms and a 300ms hop of the token, both before the steps begin', () => {
    const p = make();
    const before = trapped(p);
    p.present([...before, { type: 'freed', player: 0, color: 'orange' }, { type: 'land', player: 0, at: 40 }], pl(40, 0));
    expect(kinds(p)).toEqual([['burst', 35], ['hop', 35]]);
    expect(p.getSnapshot().effects[1]).toMatchObject({ kind: 'hop', player: 0 });
    expect(p.getSnapshot().shown).toEqual([35, 0]);
    vi.advanceTimersByTime(MOTION.flip / 2);
    expect(p.getSnapshot().shown).toEqual([36, 0]);
    vi.advanceTimersByTime(300 - MOTION.flip / 2);
    expect(kinds(p)).toEqual([['burst', 35]]);
    vi.advanceTimersByTime(200);
    expect(kinds(p)).toEqual([]);
  });

  it('trap: one gentle pulse on the trap space when the token arrives, removed after 800ms, and nothing else', () => {
    const p = make();
    p.present(START, pl(0, 0));
    const all = heardAll(p);
    p.present([...START, { type: 'move', player: 0, card: red, to: 35 }, { type: 'trap', player: 0, at: 35, color: 'orange' }], pl(35, 0));
    const arrive = 175 + stepMs(35);
    vi.advanceTimersByTime(arrive - 1);
    expect(kinds(p)).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(kinds(p)).toEqual([['pulse', 35]]);
    vi.advanceTimersByTime(799);
    expect(kinds(p)).toEqual([['pulse', 35]]);
    vi.advanceTimersByTime(1);
    expect(kinds(p)).toEqual([]);
    vi.advanceTimersByTime(5000);
    expect(new Set(all.flatMap((s) => s.effects.map((e) => e.kind)))).toEqual(new Set(['pulse']));
    expect(all.every((s) => s.endHold === false)).toBe(true);
  });

  it('win: focus on 133; rays for 2400ms and three rings at 133 300ms apart from the arrival; the end block held until 1200ms after it', () => {
    const p = make();
    p.present(START, pl(0, 130));
    const all = heardAll(p);
    const events = [...START, { type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }];
    p.present(events, pl(0, 133));
    expect(p.getSnapshot().endHold).toBe(true);
    const arrive = 175 + stepMs(3);
    vi.advanceTimersByTime(175);
    expect(p.getSnapshot().focus).toBe(133);
    vi.advanceTimersByTime(arrive - 175 - 1);
    expect(kinds(p)).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(kinds(p)).toEqual([['rays', 133], ['ring', 133]]);
    vi.advanceTimersByTime(1200 - 1);
    expect(p.getSnapshot().endHold).toBe(true);
    vi.advanceTimersByTime(1);
    expect(p.getSnapshot().endHold).toBe(false);
    vi.advanceTimersByTime(2400 - 1200 - 1);
    expect(kinds(p)).toEqual([['rays', 133]]);
    vi.advanceTimersByTime(1);
    expect(kinds(p)).toEqual([]);
    expect(sched.live.size).toBe(0);
    // Each ring is first seen 300ms after the one before it.
    const firstSeen = new Map();
    all.forEach((s, k) => s.effects.forEach((e) => firstSeen.has(e.id) || firstSeen.set(e.id, { kind: e.kind, k })));
    const rings = [...firstSeen.values()].filter((e) => e.kind === 'ring');
    expect(rings.length).toBe(3);
    expect(p.getSnapshot()).toMatchObject({ done: events.length, endHold: false, effects: [] });
  });

  it('win: the three rings start at the arrival, 300ms and 600ms after it, each for 500ms', () => {
    const p = make();
    p.present(START, pl(0, 130));
    p.present([...START, { type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }], pl(0, 133));
    const arrive = 175 + stepMs(3);
    const ringsAt = (t) => {
      vi.advanceTimersByTime(t - now);
      now = t;
      return p.getSnapshot().effects.filter((e) => e.kind === 'ring').length;
    };
    let now = 0;
    expect([ringsAt(arrive), ringsAt(arrive + 299), ringsAt(arrive + 300), ringsAt(arrive + 499), ringsAt(arrive + 500), ringsAt(arrive + 600), ringsAt(arrive + 800), ringsAt(arrive + 1100)]).toEqual([1, 1, 2, 2, 1, 2, 1, 0]);
  });

  it('stillTrapped, rest, a landing on a plain space and wayside: no effect', () => {
    for (const tail of [
      [{ type: 'stillTrapped', player: 0, card: red, need: 'blue' }],
      [...moveTo(0, 6)],
      [{ type: 'move', player: 0, card: red, to: 5 }, { type: 'land', player: 0, at: 5 }, { type: 'rest', player: 0, at: 5 }],
      [{ type: 'move', player: 0, card: red, to: 5 }, { type: 'land', player: 0, at: 5 }, { type: 'wayside', player: 0, at: 5 }],
    ]) {
      const p = make();
      p.present(START, pl(0, 0));
      const all = heardAll(p);
      p.present([...START, ...tail], pl(tail[0].type === 'stillTrapped' ? 0 : tail[0].to, 0));
      vi.advanceTimersByTime(5000);
      expect(all.every((s) => s.effects.length === 0 && s.endHold === false), tail.map((e) => e.type).join()).toBe(true);
      expect(sched.live.size).toBe(0);
    }
  });

  it('reduce mode: a shortcut, a bonus and a freed pilgrim each show one still ring at the destination for 600ms; done is at once', () => {
    const cases = [
      [(p) => standing(p, 48), [{ type: 'shortcut', player: 0, at: 48, to: 60 }], 60],
      [(p) => standing(p, 14), [bonusFrom14], W14.to],
      [trapped, [{ type: 'freed', player: 0, color: 'orange' }, { type: 'land', player: 0, at: 40 }], 40],
    ];
    for (const [setup, added, dest] of cases) {
      const p = make(true);
      const before = setup(p);
      const events = [...before, ...added, { type: 'turn', player: 1, need: null }];
      p.present(events, pl(dest, 0));
      const s = p.getSnapshot();
      expect([s.done, s.shown, s.endHold], added[0].type).toEqual([events.length, null, false]);
      expect(s.effects.map(({ kind, at, still }) => ({ kind, at, still })), added[0].type).toEqual([{ kind: 'ring', at: dest, still: true }]);
      // No motion timer: the only timer left is the still ring's removal.
      expect(sched.live.size).toBe(1);
      vi.advanceTimersByTime(599);
      expect(p.getSnapshot().effects.length).toBe(1);
      vi.advanceTimersByTime(1);
      expect(p.getSnapshot().effects).toEqual([]);
      expect(sched.live.size).toBe(0);
    }
  });

  it('reduce mode: a shortcut and a bonus in one Continue show a single still ring, at the bonus destination', () => {
    const p = make(true);
    const before = standing(p, 48);
    const W60 = bonusWalk(60);
    p.present([...before, ...SHORTCUT_BONUS, { type: 'turn', player: 1, need: null }], pl(W60.to, 0));
    expect(kinds(p)).toEqual([['ring', W60.to]]);
  });

  it('reduce mode: a trap shows nothing; a win shows still rays that stay, and the end block is never held', () => {
    const p = make(true);
    p.present(START, pl(0, 0));
    p.present([...START, { type: 'move', player: 0, card: red, to: 35 }, { type: 'trap', player: 0, at: 35, color: 'orange' }], pl(35, 0));
    expect(p.getSnapshot().effects).toEqual([]);
    expect(sched.live.size).toBe(0);
    const q = make(true);
    q.present(START, pl(0, 130));
    const all = heardAll(q);
    const events = [...START, { type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }];
    q.present(events, pl(0, 133));
    expect(q.getSnapshot()).toMatchObject({ done: events.length, endHold: false });
    expect(q.getSnapshot().effects.map(({ kind, at, still }) => ({ kind, at, still }))).toEqual([{ kind: 'rays', at: 133, still: true }]);
    vi.advanceTimersByTime(10000);
    expect(kinds(q)).toEqual([['rays', 133]]);
    expect(all.every((s) => s.endHold === false)).toBe(true);
  });

  it('skipAll() and reset() leave no effect, no end hold and no timer', () => {
    for (const end of ['skipAll', 'reset']) {
      const p = make();
      p.present(START, pl(0, 130));
      p.present([...START, { type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }], pl(0, 133));
      vi.advanceTimersByTime(175 + stepMs(3) + 100);
      expect(p.getSnapshot().effects.length).toBeGreaterThan(0);
      expect(p.getSnapshot().endHold).toBe(true);
      p[end]();
      expect(p.getSnapshot()).toMatchObject({ effects: [], endHold: false });
      expect(sched.live.size).toBe(0);
    }
    const q = make(true);
    q.present(START, pl(0, 130));
    q.present([...START, { type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }], pl(0, 133));
    q.skipAll();
    expect(q.getSnapshot().effects).toEqual([]);
  });

  it('a whole game: every effect id is unique, every kind is known and every effect is at a board space', () => {
    for (const reduced of [false, true]) {
      const p = make(reduced);
      const all = heardAll(p);
      let s = reducer(initialState(), { type: 'START', numP: 2, seed: 7, quiz: true, pool: { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) } });
      p.present(s.events, s.players);
      for (let n = 0; n < 2000 && s.phase === 'play'; n++) {
        if (s.ts === 'draw') s = reducer(s, { type: 'DRAW' });
        else if (s.ts === 'question') {
          if (s.question.quiz === true && s.question.result === null) s = reducer(s, { type: 'ANSWER', pick: s.question.order.indexOf(0) });
          s = reducer(reducer(s, { type: 'CONTINUE' }), { type: 'NEXT' });
        } else s = reducer(s, { type: 'NEXT' });
        p.present(s.events, s.players);
        vi.advanceTimersByTime(3000);
      }
      expect(s.phase).toBe('end');
      const seen = new Map();
      for (const snap of all) for (const e of snap.effects) seen.set(e.id, e);
      const ids = [...seen.keys()];
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeGreaterThan(reduced ? 1 : 5);
      for (const e of seen.values()) {
        expect(['ring', 'ring-small', 'floater', 'burst', 'hop', 'pulse', 'rays']).toContain(e.kind);
        expect(Number.isInteger(e.at) && e.at >= 0 && e.at <= FINAL_IDX, JSON.stringify(e)).toBe(true);
      }
    }
  });
});

// Sound cues on the timeline (plan 06-26, D-20, UI-SPEC "Sound" S2 to S7 and S10). onCue records each cue id with the
// fake clock's time since the presenter was made.
describe('createPresenter: sound cues', () => {
  let sched;
  let t0;
  beforeEach(() => {
    vi.useFakeTimers();
    sched = fakeScheduler();
    t0 = Date.now();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  const make = (reduced = false) => {
    const heard = [];
    const p = createPresenter({ schedule: sched.schedule, clear: sched.clear, timing: TIMING, isReduced: () => reduced, onCue: (id) => heard.push([id, Date.now() - t0]) });
    return { p, heard };
  };
  const ids = (heard) => heard.map(([id]) => id);
  const timesOf = (heard, id) => heard.filter(([x]) => x === id).map(([, t]) => t);
  // Pilgrim 0 stands on space at with every motion finished and nothing heard yet.
  const standing = (p, heard, at) => {
    const events = [...START, ...moveTo(0, at)];
    p.present(START, pl(0, 0));
    p.present(events, pl(at, 0));
    p.skipAll();
    heard.length = 0;
    return events;
  };
  const trappedAt35 = (p, heard) => {
    const events = [...START, { type: 'move', player: 0, card: red, to: 35 }, { type: 'trap', player: 0, at: 35, color: 'orange' }];
    p.present(START, pl(0, 0));
    p.present(events, pl(35, 0));
    p.skipAll();
    heard.length = 0;
    return events;
  };
  const W14 = bonusWalk(14);

  it('move: a 4-space move ticks step four times, one as each step begins', () => {
    const { p, heard } = make();
    p.present(START, pl(0, 0));
    expect(heard).toEqual([]);
    p.present([...START, ...moveTo(0, 4)], pl(4, 0));
    vi.advanceTimersByTime(174);
    expect(heard).toEqual([]);
    vi.advanceTimersByTime(5000);
    expect(heard).toEqual([['step', 175], ['step', 285], ['step', 395], ['step', 505]]);
    expect(sched.live.size).toBe(0);
  });

  it('long move: a 12-space move ticks step 8 times, the first 8 steps, at least 70ms apart', () => {
    const { p, heard } = make();
    const before = standing(p, heard, 20);
    p.present([...before, { type: 'move', player: 0, card: red, to: 32 }, { type: 'land', player: 0, at: 32 }], pl(32, 0));
    vi.advanceTimersByTime(5000);
    const ticks = timesOf(heard, 'step');
    expect(ticks.length).toBe(STEP_CUES);
    expect(ids(heard)).toEqual(ticks.map(() => 'step'));
    // 900ms over 12 steps is 75ms a step, from the flip midpoint.
    expect(ticks).toEqual([0, 1, 2, 3, 4, 5, 6, 7].map((k) => 175 + Math.round(k * 75)));
    ticks.slice(1).forEach((t, k) => expect(t - ticks[k]).toBeGreaterThanOrEqual(STEP_CUE_GAP));
  });

  it('long move: a walk whose steps come faster than 70ms leaves ticks out rather than crowding them', () => {
    const { p, heard } = make();
    p.present(START, pl(0, 0));
    p.present([...START, ...moveTo(0, 30)], pl(30, 0));
    vi.advanceTimersByTime(5000);
    const ticks = timesOf(heard, 'step');
    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks.length).toBeLessThanOrEqual(STEP_CUES);
    ticks.slice(1).forEach((t, k) => expect(t - ticks[k]).toBeGreaterThanOrEqual(STEP_CUE_GAP));
  });

  it('jump: a character card calls flight once, at the start of the flight', () => {
    const { p, heard } = make();
    p.present(START, pl(0, 0));
    p.present([...START, { type: 'jump', player: 1, card: loc(24), dir: 'forward', to: 24 }, { type: 'land', player: 1, at: 24 }], pl(0, 24));
    vi.advanceTimersByTime(5000);
    expect(heard).toEqual([['flight', 175]]);
  });

  it('jump to the space the pilgrim stands on: no flight, so no cue', () => {
    const { p, heard } = make();
    p.present(START, pl(24, 0));
    p.present([...START, { type: 'jump', player: 0, card: loc(24), dir: 'nowhere', to: 24 }, { type: 'land', player: 0, at: 24 }], pl(24, 0));
    vi.advanceTimersByTime(5000);
    expect(heard).toEqual([]);
  });

  it('shortcut: the ride calls shortcut once, as it starts', () => {
    const { p, heard } = make();
    const before = standing(p, heard, 48);
    p.present([...before, { type: 'shortcut', player: 0, at: 48, to: 60 }, { type: 'turn', player: 1, need: null }], pl(60, 0));
    expect(heard).toEqual([['shortcut', 0]]);
    vi.advanceTimersByTime(5000);
    expect(heard).toEqual([['shortcut', 0]]);
  });

  it('freed: the escape card calls freed once as it is drawn, then the walk out ticks its steps', () => {
    const { p, heard } = make();
    const before = trappedAt35(p, heard);
    p.present([...before, { type: 'freed', player: 0, color: 'orange' }, { type: 'land', player: 0, at: 40 }], pl(40, 0));
    expect(heard).toEqual([['freed', 0]]);
    vi.advanceTimersByTime(5000);
    expect(timesOf(heard, 'freed')).toEqual([0]);
    expect(timesOf(heard, 'step')).toEqual([0, 1, 2, 3, 4].map((k) => 175 + Math.round(k * (stepMs(5) / 5))));
  });

  it('trap: landing in a trap calls trap once, when the token arrives', () => {
    const { p, heard } = make();
    p.present(START, pl(0, 0));
    p.present([...START, { type: 'move', player: 0, card: red, to: 9 }, { type: 'trap', player: 0, at: 9, color: 'orange' }], pl(9, 0));
    const arrive = 175 + stepMs(9);
    vi.advanceTimersByTime(arrive - 1);
    expect(timesOf(heard, 'trap')).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(timesOf(heard, 'trap')).toEqual([arrive]);
    vi.advanceTimersByTime(5000);
    expect(timesOf(heard, 'trap')).toEqual([arrive]);
    expect(new Set(ids(heard))).toEqual(new Set(['step', 'trap']));
  });

  it('bonus: a quiz bonus ticks step once per bonus step', () => {
    const { p, heard } = make();
    const before = standing(p, heard, 14);
    p.present([...before, { type: 'bonus', player: 0, from: 14, to: W14.to, steps: W14.steps }, { type: 'turn', player: 1, need: null }], pl(W14.to, 0));
    vi.advanceTimersByTime(5000);
    expect(ids(heard)).toEqual(Array.from({ length: W14.steps }, () => 'step'));
    const each = stepMs(W14.steps) / W14.steps;
    expect(timesOf(heard, 'step')).toEqual(Array.from({ length: W14.steps }, (_, k) => Math.round(k * each)));
  });

  it('win: reaching Glorification calls glory once, when the token arrives', () => {
    const { p, heard } = make();
    p.present(START, pl(0, 130));
    p.present([...START, { type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }], pl(0, 133));
    vi.advanceTimersByTime(5000);
    expect(timesOf(heard, 'glory')).toEqual([175 + stepMs(3)]);
    expect(ids(heard)).toEqual(['step', 'step', 'step', 'glory']);
  });

  it('silent events: still trapped, a rest stop, a plain landing, a wayside, a deal, a reshuffle and a turn add no cue of their own', () => {
    const { p, heard } = make();
    p.present(START, pl(0, 0));
    p.present([...START, { type: 'stillTrapped', player: 0, card: red, need: 'blue' }, { type: 'turn', player: 1, need: null }], pl(0, 0));
    vi.advanceTimersByTime(5000);
    expect(heard).toEqual([]);
    for (const tail of [
      [{ type: 'land', player: 0, at: 5 }],
      [{ type: 'land', player: 0, at: 5 }, { type: 'rest', player: 0, at: 5 }],
      [{ type: 'land', player: 0, at: 5 }, { type: 'wayside', player: 0, at: 5 }],
      [{ type: 'land', player: 0, at: 5 }, { type: 'reshuffle' }, { type: 'turn', player: 1, need: null }],
    ]) {
      const q = make();
      q.p.present(START, pl(0, 0));
      q.p.present([...START, { type: 'move', player: 0, card: red, to: 5 }, ...tail], pl(5, 0));
      vi.advanceTimersByTime(5000);
      expect(ids(q.heard), tail.map((e) => e.type).join()).toEqual(['step', 'step', 'step', 'step', 'step']);
    }
  });

  it('reduce mode: each cue is called exactly once at present(), one step for a whole move, and no cue timer is made', () => {
    const run = (setup, added, players) => {
      const { p, heard } = make(true);
      const before = setup(p, heard);
      const at = Date.now() - t0;
      p.present([...before, ...added], players);
      const now = [...heard];
      vi.advanceTimersByTime(5000);
      expect(heard).toEqual(now);
      expect(heard.every(([, t]) => t === at)).toBe(true);
      return ids(heard);
    };
    const fresh = (p, heard) => {
      p.present(START, pl(0, 0));
      heard.length = 0;
      return START;
    };
    expect(run(fresh, moveTo(0, 4), pl(4, 0))).toEqual(['step']);
    expect(run(fresh, moveTo(0, 30), pl(30, 0))).toEqual(['step']);
    expect(run(fresh, [{ type: 'jump', player: 1, card: loc(24), dir: 'forward', to: 24 }, { type: 'land', player: 1, at: 24 }], pl(0, 24))).toEqual(['flight']);
    expect(run((p, h) => standing(p, h, 48), [...SHORTCUT_BONUS, { type: 'turn', player: 1, need: null }], pl(W60.to, 0))).toEqual(['shortcut', 'step']);
    expect(run(trappedAt35, [{ type: 'freed', player: 0, color: 'orange' }, { type: 'land', player: 0, at: 40 }], pl(40, 0))).toEqual(['freed', 'step']);
    expect(run(fresh, [{ type: 'move', player: 0, card: red, to: 9 }, { type: 'trap', player: 0, at: 9, color: 'orange' }], pl(9, 0))).toEqual(['step', 'trap']);
    expect(run((p, h) => standing(p, h, 14), [{ type: 'bonus', player: 0, from: 14, to: W14.to, steps: W14.steps }], pl(W14.to, 0))).toEqual(['step']);
    expect(run(fresh, [{ type: 'stillTrapped', player: 0, card: red, need: 'blue' }], pl(0, 0))).toEqual([]);
    // A reduced win: its still rays stay until settled, so no timer at all is made, for the cues or anything else.
    const heard = [];
    const schedule = vi.fn();
    const q = createPresenter({ schedule, clear: vi.fn(), timing: TIMING, isReduced: () => true, onCue: (id) => heard.push([id, 0]) });
    q.present(START, pl(0, 130));
    q.present([...START, { type: 'move', player: 1, card: red, to: 133 }, { type: 'win', player: 1 }], pl(0, 133));
    expect(ids(heard)).toEqual(['step', 'glory']);
    expect(schedule).not.toHaveBeenCalled();
  });

  it('skipAll() in the middle of a move: the ticks already heard are not replayed and the rest are never heard', () => {
    const { p, heard } = make();
    p.present(START, pl(0, 0));
    p.present([...START, ...moveTo(0, 4)], pl(4, 0));
    vi.advanceTimersByTime(290);
    expect(heard).toEqual([['step', 175], ['step', 285]]);
    p.skipAll();
    vi.advanceTimersByTime(5000);
    expect(heard).toEqual([['step', 175], ['step', 285]]);
    expect(sched.live.size).toBe(0);
  });

  it('a new present() while a walk is ticking drops the old ticks and plays the new group', () => {
    const { p, heard } = make();
    p.present(START, pl(0, 0));
    const events = [...START, ...moveTo(0, 4)];
    p.present(events, pl(4, 0));
    vi.advanceTimersByTime(180);
    p.present([...events, { type: 'turn', player: 1, need: null }, { type: 'jump', player: 1, card: loc(24), dir: 'forward', to: 24 }, { type: 'land', player: 1, at: 24 }], pl(4, 24));
    vi.advanceTimersByTime(5000);
    expect(ids(heard)).toEqual(['step', 'flight']);
  });

  it('a cue that throws does not stop the motion', () => {
    const p = createPresenter({ schedule: sched.schedule, clear: sched.clear, timing: TIMING, isReduced: () => false, onCue: () => { throw new Error('no sound'); } });
    p.present(START, pl(0, 0));
    const events = [...START, ...moveTo(0, 4)];
    expect(() => p.present(events, pl(4, 0))).not.toThrow();
    vi.advanceTimersByTime(5000);
    expect(p.getSnapshot().done).toBe(events.length);
  });

  it('beats carry the cue ids: step on walks, flight, shortcut, freed on the escape flip, trap and glory on arrival', () => {
    const cueOf = (events, positions) => beatsFor(events, positions, TIMING).map((b) => [b.kind, b.cue ?? null]);
    expect(cueOf(moveTo(0, 4), [0, 0])).toEqual([['flip', null], ['steps', 'step'], ['none', null]]);
    expect(cueOf([{ type: 'freed', player: 0, color: 'orange' }, { type: 'trap', player: 0, at: 65, color: 'blue' }], [60, 0])).toEqual([['flip', 'freed'], ['steps', 'step'], ['none', 'trap']]);
    expect(cueOf([{ type: 'move', player: 0, card: red, to: 133 }, { type: 'win', player: 0 }], [130, 0])).toEqual([['flip', null], ['steps', 'step'], ['none', 'glory']]);
    expect(cueOf(SHORTCUT_BONUS, [48, 0])).toEqual([['ride', 'shortcut'], ['steps', 'step']]);
  });
});

describe('uiCues: the cues the screen owns (S4 question, S8 right answer, S9 handoff)', () => {
  const none = { qn: null, result: null, handoffKey: null, trapCue: false };
  it('a card opening gives question', () => {
    expect(uiCues(none, { ...none, qn: 3 })).toEqual(['question']);
    expect(uiCues({ ...none, qn: 3 }, { ...none, qn: 4 })).toEqual(['question']);
  });
  it('a card opening on a trap space, whose landing already sounded the trap cue, gives nothing', () => {
    expect(uiCues(none, { ...none, qn: 3, trapCue: true })).toEqual([]);
  });
  it('a result changing to correct gives right', () => {
    expect(uiCues({ ...none, qn: 3 }, { ...none, qn: 3, result: 'correct' })).toEqual(['right']);
  });
  it('a result changing to wrong or pass gives nothing', () => {
    expect(uiCues({ ...none, qn: 3 }, { ...none, qn: 3, result: 'wrong' })).toEqual([]);
    expect(uiCues({ ...none, qn: 3 }, { ...none, qn: 3, result: 'pass' })).toEqual([]);
  });
  it('a new handoff key gives pass', () => {
    expect(uiCues(none, { ...none, handoffKey: 1 })).toEqual(['pass']);
    expect(uiCues({ ...none, handoffKey: 1 }, { ...none, handoffKey: 2 })).toEqual(['pass']);
  });
  it('closing a card, a handoff going away and the same values twice give nothing', () => {
    expect(uiCues({ ...none, qn: 3, result: 'correct' }, none)).toEqual([]);
    expect(uiCues({ ...none, handoffKey: 2 }, none)).toEqual([]);
    const v = { qn: 5, result: 'correct', handoffKey: 4, trapCue: false };
    expect(uiCues(v, { ...v })).toEqual([]);
    expect(uiCues(none, none)).toEqual([]);
  });
  it('a missing prev counts as nothing shown', () => {
    expect(uiCues(undefined, { ...none, handoffKey: 1 })).toEqual(['pass']);
  });
});

// finishAnimations (src/ui/motion.js): the second half of the skip rule, against a fake document (RESEARCH Pitfall 3).
const fakeAnimation = (endTime, { throws = false } = {}) => ({
  effect: { getComputedTiming: () => ({ endTime }) },
  finish: vi.fn(() => {
    if (throws) throw new Error('InvalidStateError');
  }),
});

describe('finishAnimations', () => {
  it('finishes every animation with a finite end time and never a looping one', () => {
    const glide = fakeAnimation(512);
    const pulse = fakeAnimation(Infinity);
    const flip = fakeAnimation(175);
    finishAnimations({ getAnimations: () => [glide, pulse, flip] });
    expect(glide.finish).toHaveBeenCalledTimes(1);
    expect(flip.finish).toHaveBeenCalledTimes(1);
    expect(pulse.finish).not.toHaveBeenCalled();
  });

  it('an animation whose finish() throws does not stop the others', () => {
    const bad = fakeAnimation(300, { throws: true });
    const good = fakeAnimation(300);
    expect(() => finishAnimations({ getAnimations: () => [bad, good] })).not.toThrow();
    expect(bad.finish).toHaveBeenCalledTimes(1);
    expect(good.finish).toHaveBeenCalledTimes(1);
  });

  it('an animation with no effect, or whose timing cannot be read, is left alone', () => {
    const bare = { effect: null, finish: vi.fn() };
    const odd = { effect: { getComputedTiming: () => { throw new Error('gone'); } }, finish: vi.fn() };
    const good = fakeAnimation(80);
    expect(() => finishAnimations({ getAnimations: () => [bare, odd, good] })).not.toThrow();
    expect(bare.finish).not.toHaveBeenCalled();
    expect(odd.finish).not.toHaveBeenCalled();
    expect(good.finish).toHaveBeenCalledTimes(1);
  });

  it('a document without getAnimations, one whose getAnimations throws, or no document does nothing', () => {
    expect(() => finishAnimations({})).not.toThrow();
    expect(() => finishAnimations({ getAnimations: () => { throw new Error('no'); } })).not.toThrow();
    expect(() => finishAnimations(undefined)).not.toThrow();
    expect(() => finishAnimations(null)).not.toThrow();
  });

  it('the motion module imports nothing', () => {
    const src = readFileSync(fileURLToPath(new URL('./motion.js', import.meta.url)), 'utf8');
    expect(/^\s*import\b/m.test(src)).toBe(false);
  });
});

describe('the presenter module', () => {
  const source = readFileSync(fileURLToPath(new URL('./presenter.js', import.meta.url)), 'utf8');
  it('has no import, reads no clock and uses no unseeded randomness', () => {
    expect(/\bimport\b/.test(source)).toBe(false);
    expect(/\bDate\b|performance|Math\.random|crypto/.test(source)).toBe(false);
  });
});
