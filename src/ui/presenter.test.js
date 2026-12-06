import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beatsFor, createPresenter } from './presenter.js';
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

  it('every event of real games has a place on the timeline; draw groups end by 1250ms; the same events give the same beats', () => {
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

  it('reduce mode: done jumps to the events length at once, shown stays null and no timer is scheduled', () => {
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

describe('the presenter module', () => {
  const source = readFileSync(fileURLToPath(new URL('./presenter.js', import.meta.url)), 'utf8');
  it('has no import, reads no clock and uses no unseeded randomness', () => {
    expect(/\bimport\b/.test(source)).toBe(false);
    expect(/\bDate\b|performance|Math\.random|crypto/.test(source)).toBe(false);
  });
});
