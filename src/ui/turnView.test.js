import { describe, it, expect } from 'vitest';
import { reducer, initialState } from '../game/engine.js';
import { SPACES } from '../game/board.js';
import { POOL, POOL_CORE } from '../content/questions.js';
import { viewModel } from '../layout/viewModel.js';
import { turnKey, passPrefixPlayer, handoffFor, createTapGuard, createPaintedTapGuard } from './turnView.js';

// The turn rules behind the handoff and the wide turn-message cue (LAY-05, D-11 to D-13). Every event list is made by
// the real reducer from a fixed seed, played with the taps a player makes.

const POOL_SIZES = { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) };
const NO_POOL = { size: 0, core: 0 }; // every question space is a rest stop
const begin = (numP, seed, { quiz = false, pool = POOL_SIZES } = {}) => reducer(initialState(), { type: 'START', numP, seed, quiz, pool });
const act = (s, type, extra = {}) => reducer(s, { type, ...extra });
const added = (s, before) => s.events.slice(before.events.length);

// Plays games over seeds from 1 until wanted(after, before) holds for a DRAW. Every open card is settled with
// Continue, and every turn is passed with NEXT. Returns { drawn, before } (the state right after that DRAW).
function findDraw(numP, wanted, opts = {}) {
  for (let seed = 1; seed <= 400; seed++) {
    let s = begin(numP, seed, opts);
    for (let n = 0; n < 2000 && s.phase === 'play'; n++) {
      if (s.ts === 'draw') {
        const before = s;
        s = act(s, 'DRAW');
        if (wanted(s, before)) return { drawn: s, before, seed };
      } else if (s.ts === 'question') s = act(s, 'CONTINUE');
      else s = act(s, 'NEXT');
    }
  }
  throw new Error('no seed gives the wanted draw');
}

// The state after the turn that drawn belongs to has been passed: Continue on an open card (after answer, when given),
// then NEXT, which is what one Continue tap or one tap on the turn button does.
function passOn(drawn, { answer = null } = {}) {
  let s = drawn;
  if (s.ts === 'question') {
    if (answer !== null) s = act(s, 'ANSWER', { pick: answer(s) });
    s = act(s, 'CONTINUE');
  }
  return act(s, 'NEXT');
}

const landsOn = (types) => (s, b) => added(s, b).some((e) => e.type === 'land' && types.includes(SPACES[e.at].type));
const adds = (type) => (s, b) => added(s, b).some((e) => e.type === type);
const nextOf = (s) => (s.cur + 1) % s.players.length;

describe('turnKey counts the deal and every turn event', () => {
  it('is 1 right after the deal', () => {
    expect(turnKey(begin(2, 1).events)).toBe(1);
  });
  it('is 3 after two NEXT actions', () => {
    let s = act(begin(2, 1), 'DRAW');
    s = s.ts === 'question' ? act(s, 'CONTINUE') : s;
    s = act(s, 'NEXT');
    s = act(s, 'DRAW');
    s = s.ts === 'question' ? act(s, 'CONTINUE') : s;
    s = act(s, 'NEXT');
    expect(turnKey(s.events)).toBe(3);
  });
  it('does not count a reshuffle event', () => {
    const { drawn } = findDraw(2, (s) => s.di >= s.deck.length - 2 && s.ts === 'next');
    const after = passOn(drawn);
    expect(added(after, drawn).map((e) => e.type)).toEqual(['reshuffle', 'turn']);
    expect(turnKey(after.events)).toBe(turnKey(drawn.events) + 1);
  });
  it('is 0 for no events at all', () => {
    expect(turnKey([])).toBe(0);
  });
});

describe('passPrefixPlayer is null when the turn ended without a card', () => {
  it('is null for the deal alone', () => {
    expect(passPrefixPlayer(begin(2, 1).events, SPACES)).toBeNull();
  });
  it('is null after a plain landing passed with NEXT', () => {
    const { drawn, before } = findDraw(2, (s, b) => s.ts === 'next' && adds('move')(s, b) && !adds('rest')(s, b));
    expect(added(drawn, before).map((e) => e.type)).toEqual(['move', 'land']);
    expect(passPrefixPlayer(passOn(drawn).events, SPACES)).toBeNull();
  });
  it('is null after a rest stop', () => {
    const { drawn } = findDraw(2, adds('rest'), { pool: NO_POOL });
    expect(drawn.ts).toBe('next');
    expect(passPrefixPlayer(passOn(drawn).events, SPACES)).toBeNull();
  });
  it('is null after a still-trapped draw', () => {
    const { drawn } = findDraw(2, adds('stillTrapped'));
    expect(passPrefixPlayer(passOn(drawn).events, SPACES)).toBeNull();
  });
});

describe('passPrefixPlayer names the new current pilgrim after a turn whose draw opened a card', () => {
  it('after a wayside landing', () => {
    const { drawn } = findDraw(2, adds('wayside'));
    const after = passOn(drawn);
    expect(passPrefixPlayer(after.events, SPACES)).toBe(after.cur);
    expect(after.cur).toBe(nextOf(drawn));
  });
  it('after a trap landing', () => {
    const { drawn } = findDraw(2, adds('trap'));
    const after = passOn(drawn);
    expect(passPrefixPlayer(after.events, SPACES)).toBe(after.cur);
  });
  it('after a named or landmark landing', () => {
    const named = passOn(findDraw(2, landsOn(['named'])).drawn);
    const landmark = passOn(findDraw(2, landsOn(['landmark'])).drawn);
    expect(passPrefixPlayer(named.events, SPACES)).toBe(named.cur);
    expect(passPrefixPlayer(landmark.events, SPACES)).toBe(landmark.cur);
  });
  it('after a shortcut landing with its hop', () => {
    const { drawn } = findDraw(2, landsOn(['shortcut']));
    const after = passOn(drawn);
    expect(after.events.some((e) => e.type === 'shortcut')).toBe(true);
    expect(passPrefixPlayer(after.events, SPACES)).toBe(after.cur);
  });
  it('after a right answer with a bonus', () => {
    const { drawn } = findDraw(2, (s) => s.ts === 'question' && s.question.quiz === true && s.question.bonus !== null && s.question.bonus.steps > 0, { quiz: true });
    const after = passOn(drawn, { answer: (s) => s.question.order.indexOf(0) });
    expect(added(after, drawn).some((e) => e.type === 'bonus')).toBe(true);
    expect(passPrefixPlayer(after.events, SPACES)).toBe(after.cur);
  });
  it('when a reshuffle event sits between the turn\'s events and the turn event', () => {
    const { drawn } = findDraw(2, (s) => s.ts === 'question' && s.di >= s.deck.length - 2);
    const after = passOn(drawn);
    expect(added(after, drawn).slice(-2).map((e) => e.type)).toEqual(['reshuffle', 'turn']);
    expect(passPrefixPlayer(after.events, SPACES)).toBe(after.cur);
  });
  it.each([2, 3, 4])('with %i pilgrims, the named pilgrim is the next in turn order', (numP) => {
    const { drawn } = findDraw(numP, (s) => s.ts === 'question' && s.cur === numP - 1);
    const after = passOn(drawn);
    expect(after.cur).toBe(0);
    expect(passPrefixPlayer(after.events, SPACES)).toBe(0);
    const { drawn: mid } = findDraw(numP, (s) => s.ts === 'question' && s.cur === 0);
    const afterMid = passOn(mid);
    expect(passPrefixPlayer(afterMid.events, SPACES)).toBe(1);
  });
  it('is null again as soon as that pilgrim draws', () => {
    const after = passOn(findDraw(2, adds('wayside')).drawn);
    expect(passPrefixPlayer(after.events, SPACES)).toBe(after.cur);
    const drew = act(after, 'DRAW');
    expect(passPrefixPlayer(drew.events, SPACES)).toBeNull();
  });
});

describe('handoffFor', () => {
  const player = { id: 1, name: 'Faithful' };
  const recap = { text: 'a line', type: 'advance' };
  const base = { layout: 'phone', phase: 'play', key: 3, dismissedKey: 2, player, recap };
  it('returns the player and recap it was given on a phone and in compact density', () => {
    expect(handoffFor(base)).toEqual({ player, recap });
    expect(handoffFor({ ...base, layout: 'wide-compact' })).toEqual({ player, recap });
  });
  it('is null in wide full density', () => {
    expect(handoffFor({ ...base, layout: 'wide-full' })).toBeNull();
  });
  it('is null on the setup and end screens', () => {
    expect(handoffFor({ ...base, phase: 'setup' })).toBeNull();
    expect(handoffFor({ ...base, phase: 'end' })).toBeNull();
  });
  it('is null once this turn has been dismissed', () => {
    expect(handoffFor({ ...base, dismissedKey: 3 })).toBeNull();
  });
  it('gives a null recap before the first turn', () => {
    expect(handoffFor({ ...base, key: 1, dismissedKey: 0, recap: null })).toEqual({ player, recap: null });
  });
});

describe('createTapGuard', () => {
  const clock = () => {
    let now = 1000;
    return { now: () => now, at: (ms) => (now = 1000 + ms) };
  };
  it('refuses a tap at 0ms', () => {
    const c = clock();
    const g = createTapGuard({ now: c.now });
    expect(g.accepts()).toBe(false);
  });
  it('refuses a tap at 399ms', () => {
    const c = clock();
    const g = createTapGuard({ now: c.now });
    c.at(399);
    expect(g.accepts()).toBe(false);
  });
  it('accepts a tap at 400ms', () => {
    const c = clock();
    const g = createTapGuard({ now: c.now });
    c.at(400);
    expect(g.accepts()).toBe(true);
  });
  it('accepts a tap at 401ms', () => {
    const c = clock();
    const g = createTapGuard({ now: c.now });
    c.at(401);
    expect(g.accepts()).toBe(true);
  });
});

// User decision 2A (2026-12-07): the handoff's 400ms start at its first painted frame. A fake requestAnimationFrame
// runs one frame per flush(): every callback queued before the flush, in order.
describe('createPaintedTapGuard', () => {
  const setup = () => {
    let now = 1000;
    let id = 0;
    let queue = [];
    const cancelled = [];
    const raf = (cb) => {
      id += 1;
      queue.push({ id, cb });
      return id;
    };
    const cancel = (n) => {
      cancelled.push(n);
      queue = queue.filter((q) => q.id !== n);
    };
    const flush = (ms = 16) => {
      now += ms;
      const due = queue;
      queue = [];
      due.forEach((q) => q.cb(now));
    };
    return { now: () => now, wait: (ms) => (now += ms), raf, cancel, flush, cancelled, pending: () => queue.length };
  };

  it('refuses a tap before the guard starts, even long after the handoff opened', () => {
    const c = setup();
    const g = createPaintedTapGuard({ now: c.now, raf: c.raf, cancel: c.cancel });
    expect(g.started()).toBe(false);
    expect(g.accepts()).toBe(false);
    c.wait(600);
    expect(g.accepts()).toBe(false);
    c.flush();
    expect(g.started()).toBe(false);
    expect(g.accepts()).toBe(false);
  });

  it('starts in the second animation frame, the one after the first painted frame', () => {
    const c = setup();
    const g = createPaintedTapGuard({ now: c.now, raf: c.raf, cancel: c.cancel });
    c.flush(300);
    expect(g.started()).toBe(false);
    c.flush(16);
    expect(g.started()).toBe(true);
    expect(c.pending()).toBe(0);
  });

  it('refuses a tap at 399ms after it starts and accepts one at 400ms', () => {
    const c = setup();
    const g = createPaintedTapGuard({ now: c.now, raf: c.raf, cancel: c.cancel });
    c.flush(300);
    c.flush(16);
    c.wait(399);
    expect(g.accepts()).toBe(false);
    c.wait(1);
    expect(g.accepts()).toBe(true);
  });

  it('a tap 400ms after the dialog opened is refused when the first frame came late', () => {
    const c = setup();
    const g = createPaintedTapGuard({ now: c.now, raf: c.raf, cancel: c.cancel });
    c.flush(300);
    c.flush(16);
    c.wait(84);
    expect(g.accepts()).toBe(false);
  });

  it('stop() before the first frame cancels the start', () => {
    const c = setup();
    const g = createPaintedTapGuard({ now: c.now, raf: c.raf, cancel: c.cancel });
    g.stop();
    expect(c.cancelled).toEqual([1]);
    c.flush();
    c.flush();
    expect(g.started()).toBe(false);
    expect(g.accepts()).toBe(false);
  });

  it('stop() between the two frames cancels the inner one', () => {
    const c = setup();
    const g = createPaintedTapGuard({ now: c.now, raf: c.raf, cancel: c.cancel });
    c.flush();
    g.stop();
    expect(c.cancelled).toEqual([2]);
    c.flush();
    expect(g.started()).toBe(false);
  });

  it('without requestAnimationFrame it starts at once', () => {
    const c = setup();
    const g = createPaintedTapGuard({ now: c.now, raf: null, cancel: null });
    expect(g.started()).toBe(true);
    c.wait(399);
    expect(g.accepts()).toBe(false);
    c.wait(1);
    expect(g.accepts()).toBe(true);
    g.stop();
  });

  it('takes its window length from ms', () => {
    const c = setup();
    const g = createPaintedTapGuard({ now: c.now, raf: c.raf, cancel: c.cancel, ms: 100 });
    c.flush();
    c.flush();
    c.wait(100);
    expect(g.accepts()).toBe(true);
  });
});

describe('the view model carries the turn key and the cue pilgrim', () => {
  it('turnKey equals turnKey(g.events)', () => {
    const after = passOn(findDraw(2, adds('wayside')).drawn);
    expect(viewModel(after).turnKey).toBe(turnKey(after.events));
    expect(viewModel(begin(3, 2)).turnKey).toBe(1);
  });
  it('passPrefix is the players entry for passPrefixPlayer, or null', () => {
    const after = passOn(findDraw(3, adds('trap')).drawn);
    const vm = viewModel(after);
    expect(vm.passPrefix).toBe(vm.players[after.cur]);
    expect(viewModel(begin(3, 2)).passPrefix).toBeNull();
    expect(viewModel(act(after, 'DRAW')).passPrefix).toBeNull();
  });
});
