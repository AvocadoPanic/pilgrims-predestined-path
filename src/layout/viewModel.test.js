import { describe, it, expect } from 'vitest';
import { reducer, initialState } from '../game/engine.js';
import { POOL, POOL_CORE } from '../content/questions.js';
import { PLAYER_NAMES } from '../content/copy.js';
import { PILGRIMS } from '../ui/tokens.js';
import { viewModel, VIEW_SPACES } from './viewModel.js';
import { SPACES } from '../game/board.js';

// Pins on the view model (LAY-05, D-11, D-12). Every state here is built by the real reducer from a fixed seed: a game is
// started with the same START action the app sends, then played with the taps a player makes until the wanted moment.

const FULL_POOL = { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) };
// With no pool cards every question space is a rest stop, which writes a system line to the journal.
const NO_POOL = { size: 0, core: 0 };

const begin = (numP, seed, pool = FULL_POOL) => reducer(initialState(), { type: 'START', numP, seed, quiz: false, pool });

// One tap: Draw when a draw is due, Continue on an open card, otherwise Pass to.
const tap = (s) => reducer(s, { type: s.ts === 'draw' ? 'DRAW' : s.ts === 'question' ? 'CONTINUE' : 'NEXT' });

// Plays seed after seed (from 1) with numP pilgrims and returns the first state for which wanted(state, before) holds,
// with the seed it came from. Each game is played at most maxTaps taps, and only while it is in play.
function find(numP, wanted, { pool = FULL_POOL, seeds = 400, maxTaps = 600 } = {}) {
  for (let seed = 1; seed <= seeds; seed++) {
    let s = begin(numP, seed, pool);
    for (let n = 0; n < maxTaps && s.phase === 'play'; n++) {
      const before = s;
      s = tap(s);
      if (wanted(s, before)) return { seed, state: s };
    }
  }
  throw new Error('no seed gives the wanted state');
}

const added = (s, before) => s.events.slice(before.events.length);
const deepFreeze = (o) => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    Object.values(o).forEach(deepFreeze);
  }
  return o;
};

describe('viewModel on a fresh game', () => {
  const g = begin(2, 1);
  const vm = viewModel(g);

  it('has no recap and one system line in the journal', () => {
    expect(vm.recap).toBeNull();
    expect(vm.log).toHaveLength(1);
    expect(vm.log[0].type).toBe('system');
    expect(vm.msg.length).toBeGreaterThan(0);
  });

  it('lists the pilgrims in id order with name, token fill, ink, field, tint and no trap', () => {
    expect(vm.players).toEqual(
      [0, 1].map((id) => ({ id, position: 0, name: PLAYER_NAMES[id], color: PILGRIMS[id].fill, ink: PILGRIMS[id].ink, field: PILGRIMS[id].field, tint: PILGRIMS[id].tint, trap: null })),
    );
  });

  it('names pilgrim 1 as next, and carries phase, cur, ts and seed through', () => {
    expect(vm.next).toBe(vm.players[1]);
    expect(vm.phase).toBe('play');
    expect(vm.cur).toBe(0);
    expect(vm.ts).toBe('draw');
    expect(vm.seed).toBe(1);
    expect(vm.card).toBeNull();
    expect(vm.winner).toBeNull();
    expect(vm.question).toBeNull();
  });

  it('builds VIEW_SPACES from the board, one entry per space, in order', () => {
    expect(VIEW_SPACES).toHaveLength(SPACES.length);
    VIEW_SPACES.forEach((v, i) => {
      expect(v.i).toBe(i);
      expect(v.type).toBe(SPACES[i].type);
    });
  });
});

describe('the recap line (D-12)', () => {
  it('after a plain move by pilgrim 0 the last journal line is that pilgrim\'s and the recap equals it', () => {
    const { state } = find(2, (s, b) => b.cur === 0 && b.ts === 'draw' && s.ts === 'next' && added(s, b).some((e) => e.type === 'move'));
    const vm = viewModel(state);
    const last = vm.log[vm.log.length - 1];
    expect(last.player).toBe(0);
    expect(last.type).toBe('advance');
    expect(vm.recap).toEqual(last);
  });

  it('after a rest stop the recap is the move line, not the system rest line', () => {
    const { state } = find(2, (s, b) => added(s, b).some((e) => e.type === 'rest'), { pool: NO_POOL });
    const vm = viewModel(state);
    const last = vm.log[vm.log.length - 1];
    expect(last.type).toBe('system');
    expect(vm.recap).not.toEqual(last);
    expect(vm.recap.type).toBe('advance');
    expect(vm.recap.player).toBe(state.cur);
    expect(vm.recap).toEqual(vm.log[vm.log.length - 2]);
  });

  it('is the newest line that is not a system line in every state of a long game, rest stops and reshuffles included', () => {
    let s = begin(4, 7, NO_POOL);
    let systemLast = 0;
    for (let n = 0; n < 600 && s.phase === 'play'; n++) {
      s = tap(s);
      const vm = viewModel(s);
      const want = [...vm.log].reverse().find((e) => e.type !== 'system') ?? null;
      expect(vm.recap).toEqual(want);
      if (vm.log.length > 1 && vm.log[vm.log.length - 1].type === 'system') systemLast += 1;
    }
    expect(systemLast).toBeGreaterThan(0);
  });
});

describe('traps and line types', () => {
  it('a trapped pilgrim has trap set to its escape color, and the others have none', () => {
    const { state } = find(2, (s, b) => added(s, b).some((e) => e.type === 'trap'));
    const ev = state.events.findLast((e) => e.type === 'trap');
    const vm = viewModel(state);
    expect(vm.players[ev.player].trap).toBe(ev.color);
    expect(['orange', 'blue', 'green']).toContain(ev.color);
    vm.players.filter((p) => p.id !== ev.player).forEach((p) => expect(p.trap).toBe(state.stuck[p.id] || null));
  });

  it('a jump BACKWARD writes a setback line that belongs to the pilgrim', () => {
    const { state } = find(3, (s, b) => added(s, b).some((e) => e.type === 'jump' && e.dir === 'BACKWARD'));
    const vm = viewModel(state);
    const back = vm.log.filter((e) => e.type === 'setback');
    expect(back.length).toBeGreaterThan(0);
    expect(back[back.length - 1].player).toBe(state.cur);
    expect(back[back.length - 1].text).toContain('BACKWARD');
  });

  it('a draw that leaves a pilgrim trapped writes a stuck line that belongs to the pilgrim', () => {
    const { state } = find(2, (s, b) => added(s, b).some((e) => e.type === 'stillTrapped'));
    const vm = viewModel(state);
    const last = vm.log[vm.log.length - 1];
    expect(last.type).toBe('stuck');
    expect(last.player).toBe(state.cur);
    expect(vm.players[state.cur].trap).toBe(state.stuck[state.cur]);
    expect(vm.recap).toEqual(last);
  });
});

describe('the next pilgrim (D-11)', () => {
  it.each([2, 3, 4])('with %i pilgrims next is the pilgrim after cur, wrapping to the first, on every turn', (n) => {
    let s = begin(n, 11);
    const seen = new Set();
    for (let k = 0; k < 200 && s.phase === 'play'; k++) {
      const vm = viewModel(s);
      expect(vm.players).toHaveLength(n);
      expect(vm.next).toBe(vm.players[(s.cur + 1) % n]);
      seen.add(s.cur);
      s = tap(s);
    }
    expect(seen.size).toBe(n);
  });
});

describe('purity', () => {
  const { state } = find(4, (s, b) => added(s, b).some((e) => e.type === 'trap'));

  it('never mutates the reducer state', () => {
    const copy = structuredClone(state);
    deepFreeze(state);
    expect(() => viewModel(state)).not.toThrow();
    expect(state).toEqual(copy);
  });

  it('gives equal output for equal input', () => {
    expect(viewModel(state)).toEqual(viewModel(structuredClone(state)));
  });
});

describe('names typed on setup (quick 261213-ht7)', () => {
  const BLANKS = ['', '', '', ''];

  it('gives the same screen for no list, an undefined list and a list of blanks, fresh and played', () => {
    const fresh = begin(2, 1);
    const played = find(4, (s) => s.log === undefined && s.events.length > 40).state;
    [fresh, played].forEach((g) => {
      const plain = viewModel(g);
      expect(viewModel(g, undefined)).toEqual(plain);
      expect(viewModel(g, BLANKS)).toEqual(plain);
      expect(viewModel(g, ['  ', '', '\t', ''])).toEqual(plain);
      expect(plain.players.map((p) => p.name)).toEqual(PLAYER_NAMES.slice(0, g.players.length));
    });
  });

  it('names a typed pilgrim and keeps the default for a spaces-only field', () => {
    const vm = viewModel(begin(2, 1), ['Ann', '   ']);
    expect(vm.players.map((p) => p.name)).toEqual(['Ann', PLAYER_NAMES[1]]);
  });

  it('trims and collapses a typed name, and cuts it to the cap', () => {
    const vm = viewModel(begin(2, 1), ['  Mary  Ann ', 'M'.repeat(40)]);
    expect(vm.players[0].name).toBe('Mary Ann');
    expect(Array.from(vm.players[1].name)).toHaveLength(12);
  });

  it('starts the journal lines owned by pilgrim 0 with the typed name', () => {
    const { state } = find(2, (s) => s.events.length > 30);
    const vm = viewModel(state, ['Ann', '']);
    const owned = vm.log.filter((l) => l.player === 0);
    expect(owned.length).toBeGreaterThan(0);
    owned.forEach((l) => expect(l.text.startsWith('Ann')).toBe(true));
    vm.log.filter((l) => l.player === 1).forEach((l) => expect(l.text.startsWith(PLAYER_NAMES[1])).toBe(true));
  });

  it('puts the custom name in the turn message of pilgrim 0 and not the default', () => {
    const { state } = find(2, (s) => s.cur === 0 && s.ts === 'draw' && s.events.length > 4);
    const vm = viewModel(state, ['Ann', '']);
    expect(vm.msg).toContain('Ann');
    expect(vm.msg).not.toContain(PLAYER_NAMES[0]);
  });

  it('names the next pilgrim from the list when cur is 1', () => {
    const { state } = find(2, (s) => s.cur === 1 && s.ts === 'draw');
    expect(viewModel(state, ['Ann', '']).next.name).toBe('Ann');
    expect(viewModel(state, ['', 'Bo']).players[1].name).toBe('Bo');
  });

  it('gives an ended game the custom name of the winner', () => {
    const { state } = find(2, (s) => s.phase === 'end');
    const names = ['Ann', 'Bo'];
    expect(viewModel(state, names).winner.name).toBe(names[state.winner]);
    expect(viewModel(state).winner.name).toBe(PLAYER_NAMES[state.winner]);
  });

  it('carries the custom name in the pass prefix', () => {
    const { state } = find(2, (s) => viewModel(s).passPrefix !== null);
    const names = ['Ann', 'Bo'];
    const vm = viewModel(state, names);
    expect(vm.passPrefix.name).toBe(names[vm.passPrefix.id]);
  });
});
