import { describe, it, expect } from 'vitest';
import { canonicalDeck, initialState, reducer, SALT_OPTIONS } from './engine.js';
import { COLORS, NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX, QUESTION_IDX, SPACES, FINAL_IDX, QUIZ_BONUS_STEPS, findNext, bonusWalk } from './board.js';
import { nextFloat, saltedShuffle } from './rng.js';
import { decodeSeed } from './seedCode.js';

// No module mocks here: the real mulberry32 deals every deck.

const tag = (c) => (c.type === 'location' ? `l:${c.target}` : `${c.type[0]}:${c.color}`);

// The deck behind each shared code (D-05). A mismatch is a bug in the engine, never in these vectors.
const FROZEN_DECKS = [
  {
    code: '222222',
    seed: 0,
    first10: ['s:blue', 'd:blue', 'l:108', 'd:red', 's:yellow', 's:orange', 'l:8', 's:red', 's:blue', 'd:orange'],
    secondDeckFirst: 's:green',
    rngAfterDeal: 3591614129,
  },
  {
    code: '226K78',
    seed: 123456,
    first10: ['s:yellow', 's:green', 's:red', 's:red', 'd:purple', 's:purple', 's:blue', 's:green', 'l:108', 'd:orange'],
    secondDeckFirst: 'd:purple',
    rngAfterDeal: 3591737585,
  },
  {
    code: '4F2A9K',
    seed: 59137427,
    first10: ['s:yellow', 's:blue', 's:purple', 's:orange', 's:yellow', 's:green', 's:yellow', 's:blue', 's:purple', 's:orange'],
    secondDeckFirst: 's:yellow',
    rngAfterDeal: 3650751556,
  },
];

function deepFreeze(o) {
  if (o !== null && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    Object.values(o).forEach(deepFreeze);
  }
  return o;
}

const start = (numP = 2, seed = 0) => reducer(initialState(), { type: 'START', numP, seed });
const types = (events) => events.map((e) => e.type);
// A scripted state: START, then replace the parts a test cares about (state is plain data).
const scripted = (patch, numP = 2, seed = 0) => ({ ...start(numP, seed), ...patch });
const withTop = (state, card) => ({ ...state, deck: [card, ...state.deck.slice(1)], di: 0 });
const single = (color) => ({ type: 'single', color });
const double = (color) => ({ type: 'double', color });
const loc = (target) => ({ type: 'location', target });
const at = (positions) => positions.map((position, id) => ({ id, position }));
const newEvents = (before, after) => after.events.slice(before.events.length);

// The action that moves a game on from its current turn state.
const stepOf = (s) => (s.ts === 'draw' ? 'DRAW' : s.ts === 'question' ? 'CONTINUE' : 'NEXT');

function playOut(state, hook = (s) => s) {
  let s = state;
  for (let n = 0; s.phase === 'play'; n++) {
    if (n >= 3000) throw new Error('game did not finish in 3000 actions');
    s = reducer(hook(s), { type: stepOf(s) });
  }
  return s;
}

// Transcription of the legacy board (src/App.jsx at 04ee760: buildSpaces and line 91). It exists only to check board.js.
const LEGACY_ORACLE = (() => {
  const colors = ['red', 'green', 'blue', 'yellow', 'orange', 'purple'];
  const named = [8, 24, 42, 74, 90, 108];
  const dots = { 35: 'orange', 65: 'blue', 98: 'green' };
  const shortcuts = [48, 85];
  const landmarks = [17, 55, 70, 80, 103, 118, 127];
  const spaces = Array.from({ length: 134 }, (_, i) => {
    const s = { color: colors[i % 6], type: 'normal' };
    if (named.includes(i)) {
      s.type = 'named';
      s.color = 'pink';
    } else if (dots[i]) {
      s.type = 'dot';
      s.color = dots[i];
    } else if (shortcuts.includes(i)) s.type = 'shortcut';
    else if (landmarks.includes(i)) s.type = 'landmark';
    if (i === 133) s.type = 'final';
    return s;
  });
  const findNext = (pos, color, skip) => {
    let f = 0;
    for (let i = pos + 1; i < 134; i++) {
      if (spaces[i].color === color) {
        f++;
        if (f > skip) return i;
      }
    }
    return 133;
  };
  return { spaces, findNext };
})();

describe('board', () => {
  it('has 134 spaces whose color and type equal the legacy board', () => {
    expect(SPACES).toHaveLength(134);
    SPACES.forEach((s, i) => {
      expect({ i, color: s.color, type: s.type }, `space ${i}`).toEqual({ i, ...LEGACY_ORACLE.spaces[i] });
    });
  });

  it('carries trap colors and shortcut destinations and no text', () => {
    for (const [i, color] of Object.entries(DOT_IDX)) expect(SPACES[i]).toMatchObject({ type: 'dot', color, trap: color });
    for (const [i, to] of Object.entries(SHORTCUT_IDX)) expect(SPACES[i]).toMatchObject({ type: 'shortcut', to });
    SPACES.forEach((s) => expect(Object.keys(s).every((k) => ['i', 'color', 'type', 'to', 'trap', 'question'].includes(k))).toBe(true));
    expect(NAMED_IDX.every((i) => SPACES[i].type === 'named')).toBe(true);
    expect(LANDMARK_IDX.every((i) => SPACES[i].type === 'landmark')).toBe(true);
    expect(SPACES[133]).toMatchObject({ type: 'final', color: 'green' });
  });

  it('findNext equals the legacy rule for every position, color and skip', () => {
    for (let pos = 0; pos <= 133; pos++) {
      for (const color of COLORS) {
        for (const skip of [0, 1]) {
          expect(findNext(pos, color, skip), `${pos} ${color} ${skip}`).toBe(LEGACY_ORACLE.findNext(pos, color, skip));
        }
      }
    }
  });
});

describe('canonicalDeck', () => {
  const deck = canonicalDeck();

  it('has 78 cards: 10 singles and 2 doubles of each color, then the six location cards', () => {
    expect(deck).toHaveLength(78);
    for (const color of COLORS) {
      expect(deck.filter((c) => c.type === 'single' && c.color === color)).toHaveLength(10);
      expect(deck.filter((c) => c.type === 'double' && c.color === color)).toHaveLength(2);
    }
    expect(deck.slice(72).map(tag)).toEqual(['l:8', 'l:24', 'l:42', 'l:74', 'l:90', 'l:108']);
  });

  it('carries no text, only type, color or target', () => {
    deck.forEach((c) => expect(Object.keys(c).sort()).toEqual(c.type === 'location' ? ['target', 'type'] : ['color', 'type']));
  });

  it('returns a fresh array each call', () => {
    expect(canonicalDeck()).not.toBe(canonicalDeck());
    expect(canonicalDeck()).toEqual(canonicalDeck());
  });
});

describe('frozen decks (D-05)', () => {
  for (const f of FROZEN_DECKS) {
    describe(`code ${f.code}`, () => {
      it('is the code for the seed', () => {
        expect(decodeSeed(f.code)).toBe(f.seed);
      });

      it('deals the frozen first ten cards', () => {
        expect(start(2, f.seed).deck.slice(0, 10).map(tag)).toEqual(f.first10);
      });

      it('leaves the rng state after 77 draws', () => {
        expect(start(2, f.seed).rng).toBe(f.rngAfterDeal);
        let s = f.seed;
        for (let i = 0; i < 77; i++) s = nextFloat(s)[1];
        expect(s).toBe(f.rngAfterDeal);
      });

      it('starts its second deck with the frozen card', () => {
        const s = reducer({ ...start(2, f.seed), di: 76 }, { type: 'NEXT' });
        expect(tag(s.deck[0])).toBe(f.secondDeckFirst);
      });

      it('deals the same deck for 2, 3 and 4 pilgrims', () => {
        const d2 = start(2, f.seed).deck;
        expect(start(3, f.seed).deck).toEqual(d2);
        expect(start(4, f.seed).deck).toEqual(d2);
      });
    });
  }
});

describe('START', () => {
  it('deals a seeded game', () => {
    const s = start(3, 0);
    expect(s).toMatchObject({ phase: 'play', di: 0, cur: 0, card: null, ts: 'draw', stuck: {}, winner: null, seed: 0 });
    expect(s.players).toEqual(at([0, 0, 0]));
    expect(s.events).toEqual([{ type: 'deal', player: 0 }]);
    expect(s.deck).toHaveLength(78);
  });

  it('accepts the seed range boundaries', () => {
    expect(start(2, 0).phase).toBe('play');
    expect(start(2, 4294967295).phase).toBe('play');
  });

  it('makes two different decks from two different seeds', () => {
    expect(start(2, 1).deck.map(tag)).not.toEqual(start(2, 2).deck.map(tag));
  });

  it('is ignored for a pilgrim count other than 2, 3 or 4', () => {
    const s = initialState();
    for (const numP of [1, 5, 0, '3', 2.5, null, undefined]) {
      expect(reducer(s, { type: 'START', numP, seed: 0 }), String(numP)).toBe(s);
    }
  });

  it('is ignored for a seed that is not an integer from 0 to 2^32 - 1', () => {
    const s = initialState();
    for (const seed of [-1, 4294967296, 1.5, null, undefined, '5', NaN, Infinity]) {
      expect(reducer(s, { type: 'START', numP: 2, seed }), String(seed)).toBe(s);
    }
  });
});

describe('DRAW rules pinned from the code', () => {
  it("a character card naming the pilgrim's own space logs 'nowhere' and lands there", () => {
    const before = withTop(scripted({ players: at([42, 0]) }), loc(42));
    const after = reducer(before, { type: 'DRAW' });
    expect(newEvents(before, after)).toEqual([
      { type: 'jump', player: 0, card: loc(42), dir: 'nowhere', to: 42 },
      { type: 'land', player: 0, at: 42 },
    ]);
    expect(after.players[0].position).toBe(42);
    expect(after).toMatchObject({ ts: 'question', di: 1, card: loc(42), question: { at: 42, again: false, to: null } });
    expect(after.asked[42]).toBe(true);
  });

  it('a character card moves forward or BACKWARD to its space', () => {
    const fwd = reducer(withTop(scripted({ players: at([0, 0]) }), loc(24)), { type: 'DRAW' });
    expect(fwd.events.find((e) => e.type === 'jump')).toMatchObject({ dir: 'forward', to: 24 });
    const back = reducer(withTop(scripted({ players: at([100, 0]) }), loc(24)), { type: 'DRAW' });
    expect(back.events.find((e) => e.type === 'jump')).toMatchObject({ dir: 'BACKWARD', to: 24 });
    expect(back.players[0].position).toBe(24);
  });

  it('a trapped pilgrim drawing a character card stays trapped and does not move (D-04)', () => {
    const before = withTop(scripted({ players: at([35, 0]), stuck: { 0: 'orange' } }), loc(108));
    const after = reducer(before, { type: 'DRAW' });
    expect(newEvents(before, after)).toEqual([{ type: 'stillTrapped', player: 0, card: loc(108), need: 'orange' }]);
    expect(after.players[0].position).toBe(35);
    expect(after.stuck).toEqual({ 0: 'orange' });
    expect(after).toMatchObject({ ts: 'next', di: 1 });
  });

  it('a trapped pilgrim drawing the wrong color stays trapped, even with a double', () => {
    for (const card of [single('blue'), double('blue'), double('green')]) {
      const before = withTop(scripted({ players: at([35, 0]), stuck: { 0: 'orange' } }), card);
      const after = reducer(before, { type: 'DRAW' });
      expect(types(newEvents(before, after))).toEqual(['stillTrapped']);
      expect(after.stuck).toEqual({ 0: 'orange' });
      expect(after.players[0].position).toBe(35);
    }
  });

  it('a trapped pilgrim drawing the right color is freed and writes no move event', () => {
    const before = withTop(scripted({ players: at([35, 0]), stuck: { 0: 'orange' } }), single('orange'));
    const after = reducer(before, { type: 'DRAW' });
    expect(newEvents(before, after)).toEqual([
      { type: 'freed', player: 0, color: 'orange' },
      { type: 'land', player: 0, at: 40 },
    ]);
    expect(after.stuck).toEqual({});
    expect(after.players[0].position).toBe(40);
  });

  it('a freeing double still moves to the second next space of its color', () => {
    const before = withTop(scripted({ players: at([35, 0]), stuck: { 0: 'orange' } }), double('orange'));
    const after = reducer(before, { type: 'DRAW' });
    // Space 46 is a question space (QST-01); with no pool in this START it is a rest stop.
    expect(types(newEvents(before, after))).toEqual(['freed', 'land', 'rest']);
    expect(after.players[0].position).toBe(LEGACY_ORACLE.findNext(35, 'orange', 1));
  });

  it('a color with no space ahead moves to 133 and wins before any shortcut, trap or land (D-02)', () => {
    const before = withTop(scripted({ players: at([130, 0]) }), single('blue'));
    const after = reducer(before, { type: 'DRAW' });
    expect(newEvents(before, after)).toEqual([
      { type: 'move', player: 0, card: single('blue'), to: 133 },
      { type: 'win', player: 0 },
    ]);
    expect(after).toMatchObject({ phase: 'end', ts: 'done', winner: 0 });
    expect(after.players[0].position).toBe(133);
  });

  it('a winning draw by the second pilgrim records that pilgrim as the winner', () => {
    const before = withTop(scripted({ players: at([0, 130]), cur: 1 }), single('blue'));
    const after = reducer(before, { type: 'DRAW' });
    expect(after).toMatchObject({ phase: 'end', winner: 1 });
  });

  it('landing on 48 by a color card waits on 48 with a card open, then CONTINUE hops to 60 with a shortcut event', () => {
    const before = withTop(scripted({ players: at([40, 0]) }), single('red'));
    const after = reducer(before, { type: 'DRAW' });
    expect(newEvents(before, after)).toEqual([
      { type: 'move', player: 0, card: single('red'), to: 48 },
      { type: 'land', player: 0, at: 48 },
    ]);
    expect(after.players[0].position).toBe(48);
    expect(after).toMatchObject({ ts: 'question', question: { at: 48, again: false, to: 60 } });
    const hopped = reducer(after, { type: 'CONTINUE' });
    expect(newEvents(after, hopped)).toEqual([{ type: 'shortcut', player: 0, at: 48, to: 60 }]);
    expect(hopped.players[0].position).toBe(60);
    expect(hopped).toMatchObject({ ts: 'next', question: null });
  });

  it('landing on 85 ends on 97', () => {
    const from = 79;
    expect(LEGACY_ORACLE.findNext(from, 'green', 0)).toBe(85);
    const after = reducer(withTop(scripted({ players: at([from, 0]) }), single('green')), { type: 'DRAW' });
    expect(after.players[0].position).toBe(85);
    expect(reducer(after, { type: 'CONTINUE' }).players[0].position).toBe(97);
  });

  it('landing on 35 sets stuck to orange with a trap event and no land event', () => {
    const before = withTop(scripted({ players: at([34, 0]) }), single('orange'));
    const after = reducer(before, { type: 'DRAW' });
    expect(newEvents(before, after)).toEqual([
      { type: 'move', player: 0, card: single('orange'), to: 35 },
      { type: 'trap', player: 0, at: 35, color: 'orange' },
    ]);
    expect(after.stuck).toEqual({ 0: 'orange' });
    expect(after.players[0].position).toBe(35);
  });

  it('a freed pilgrim who lands in another trap is trapped again', () => {
    // From 35 (orange trap), an orange single lands on the next orange space, 40; use blue trap 65 instead.
    const from = 64;
    expect(LEGACY_ORACLE.findNext(from, 'blue', 0)).toBe(65);
    const before = withTop(scripted({ players: at([from, 0]), stuck: { 0: 'blue' } }), single('blue'));
    const after = reducer(before, { type: 'DRAW' });
    expect(types(newEvents(before, after))).toEqual(['freed', 'trap']);
    expect(after.stuck).toEqual({ 0: 'blue' });
  });

  it('a plain landing logs a land event on the drawn space', () => {
    const before = withTop(scripted({ players: at([0, 0]) }), single('red'));
    const after = reducer(before, { type: 'DRAW' });
    expect(newEvents(before, after)).toEqual([
      { type: 'move', player: 0, card: single('red'), to: 6 },
      { type: 'land', player: 0, at: 6 },
    ]);
  });

  it('moves only the current pilgrim and leaves the other player objects alone', () => {
    const before = withTop(scripted({ players: at([0, 7]) }), single('red'));
    const after = reducer(before, { type: 'DRAW' });
    expect(after.players[1]).toBe(before.players[1]);
    expect(after.players[0]).not.toBe(before.players[0]);
  });
});

describe('NEXT', () => {
  it('with 76 cards drawn emits reshuffle then turn, restarts the deck and advances rng by 77 draws (D-03)', () => {
    const before = scripted({ di: 76, ts: 'next' });
    const after = reducer(before, { type: 'NEXT' });
    expect(types(newEvents(before, after))).toEqual(['reshuffle', 'turn']);
    expect(after.di).toBe(0);
    let s = before.rng;
    for (let i = 0; i < 77; i++) s = nextFloat(s)[1];
    expect(after.rng).toBe(s);
    expect(after.deck).toHaveLength(78);
    expect(after.deck).not.toBe(before.deck);
  });

  it('with 75 cards drawn does not reshuffle (D-03)', () => {
    const before = scripted({ di: 75, ts: 'next' });
    const after = reducer(before, { type: 'NEXT' });
    expect(types(newEvents(before, after))).toEqual(['turn']);
    expect(after.deck).toBe(before.deck);
    expect(after.rng).toBe(before.rng);
    expect(after.di).toBe(75);
  });

  it('wraps from the last pilgrim to the first and clears the card', () => {
    const before = scripted({ cur: 1, card: single('red'), ts: 'next' });
    const after = reducer(before, { type: 'NEXT' });
    expect(after).toMatchObject({ cur: 0, card: null, ts: 'draw' });
    expect(after.players).toBe(before.players);
  });

  it("reports the next pilgrim's stuck color, or null", () => {
    const stuckNext = reducer(scripted({ cur: 1, stuck: { 0: 'blue' }, ts: 'next' }), { type: 'NEXT' });
    expect(stuckNext.events.at(-1)).toEqual({ type: 'turn', player: 0, need: 'blue' });
    const free = reducer(scripted({ cur: 0, stuck: { 0: 'blue' }, ts: 'next' }), { type: 'NEXT' });
    expect(free.events.at(-1)).toEqual({ type: 'turn', player: 1, need: null });
  });

  it('cycles through 3 and 4 pilgrims', () => {
    for (const numP of [3, 4]) {
      let s = start(numP);
      const seen = [];
      for (let i = 0; i < numP; i++) {
        s = reducer(s, { type: 'NEXT' });
        seen.push(s.cur);
      }
      expect(seen).toEqual([...Array(numP).keys()].map((i) => (i + 1) % numP));
    }
  });
});

describe('RESET', () => {
  it('returns to setup and changes nothing else', () => {
    const done = playOut(start(2, 5));
    const reset = reducer(done, { type: 'RESET' });
    expect(reset.phase).toBe('setup');
    expect({ ...reset, phase: done.phase }).toEqual(done);
  });

  it('allows a new START afterwards', () => {
    const reset = reducer(playOut(start(2, 5)), { type: 'RESET' });
    expect(reducer(reset, { type: 'START', numP: 3, seed: 9 })).toMatchObject({ phase: 'play', seed: 9 });
  });
});

describe('guards (an empty or finished game does nothing)', () => {
  it('DRAW while ts is next, done or with the deck exhausted returns the same object', () => {
    const next = scripted({ ts: 'next' });
    expect(reducer(next, { type: 'DRAW' })).toBe(next);
    const exhausted = scripted({ di: 78 });
    expect(reducer(exhausted, { type: 'DRAW' })).toBe(exhausted);
    const over = playOut(start(2, 3));
    expect(reducer(over, { type: 'DRAW' })).toBe(over);
  });

  it('DRAW before a game starts returns the same object', () => {
    const s = initialState();
    expect(reducer(s, { type: 'DRAW' })).toBe(s);
  });

  it('NEXT at phase end or setup returns the same object', () => {
    const over = playOut(start(2, 3));
    expect(over.phase).toBe('end');
    expect(reducer(over, { type: 'NEXT' })).toBe(over);
    const s = initialState();
    expect(reducer(s, { type: 'NEXT' })).toBe(s);
  });

  it('an unknown action returns the same object', () => {
    const s = start();
    expect(reducer(s, { type: 'NOPE' })).toBe(s);
  });
});

describe('question cards (QST-07, QST-08, QST-09, D-04, D-05)', () => {
  const draw = (state) => reducer(state, { type: 'DRAW' });
  const cont = (state) => reducer(state, { type: 'CONTINUE' });
  const nextTurn = (state) => reducer(state, { type: 'NEXT' });

  it('a first landing on a landmark opens a card with again: false and records the space as asked', () => {
    expect(LEGACY_ORACLE.findNext(100, 'green', 0)).toBe(103);
    const after = draw(withTop(scripted({ players: at([100, 100]) }), single('green')));
    expect(after).toMatchObject({ ts: 'question', question: { at: 103, again: false, to: null } });
    expect(after.asked).toEqual({ 103: true });
    expect(after.players[0].position).toBe(103);
  });

  it('a second pilgrim landing on an asked space later gets again: true, and the asked map is per game (QST-07)', () => {
    const first = draw(withTop(scripted({ players: at([100, 100]) }), single('green')));
    const handed = nextTurn(cont(first));
    expect(handed).toMatchObject({ ts: 'draw', cur: 1, question: null });
    const second = draw(withTop(handed, single('green')));
    expect(second).toMatchObject({ ts: 'question', question: { at: 103, again: true, to: null } });
    expect(second.asked).toEqual({ 103: true });
    // A new game starts with nothing asked.
    const fresh = reducer(second, { type: 'START', numP: 2, seed: 0 });
    expect(fresh.asked).toEqual({});
    expect(fresh.question).toBeNull();
    expect(initialState()).toMatchObject({ asked: {}, question: null });
  });

  it('the same pilgrim landing on an asked space again also gets again: true', () => {
    const before = withTop(scripted({ players: at([100, 0]), asked: { 103: true } }), single('green'));
    expect(draw(before).question).toMatchObject({ at: 103, again: true, to: null });
  });

  it('a plain space opens no card and asks nothing', () => {
    const before = withTop(scripted({ players: at([0, 0]) }), single('red'));
    expect(SPACES[findNext(0, 'red', 0)].type).toBe('normal');
    const after = draw(before);
    expect(after).toMatchObject({ ts: 'next', question: null });
    expect(after.asked).toEqual({});
  });

  it('a trap landing records move then trap, then opens its card once (QST-08)', () => {
    const before = withTop(scripted({ players: at([34, 0]) }), single('orange'));
    const after = draw(before);
    expect(types(newEvents(before, after))).toEqual(['move', 'trap']);
    expect(after).toMatchObject({ ts: 'question', stuck: { 0: 'orange' }, question: { at: 35, again: false, to: null } });
    const closed = cont(after);
    expect(closed).toMatchObject({ ts: 'next', question: null, stuck: { 0: 'orange' } });
    expect(closed.players[0].position).toBe(35);
  });

  it('stillTrapped draws open no card and go straight to waiting for the next pilgrim (QST-08)', () => {
    const before = withTop(scripted({ players: at([35, 0]), stuck: { 0: 'orange' }, asked: { 35: true } }), single('blue'));
    const after = draw(before);
    expect(types(newEvents(before, after))).toEqual(['stillTrapped']);
    expect(after).toMatchObject({ ts: 'next', question: null });
    expect(after.asked).toBe(before.asked);
    const character = draw(withTop(scripted({ players: at([35, 0]), stuck: { 0: 'orange' } }), loc(108)));
    expect(character).toMatchObject({ ts: 'next', question: null });
  });

  it('a pilgrim freed from one trap who lands on another gets that trap\'s card, and a later pilgrim gets the repeat view', () => {
    expect(LEGACY_ORACLE.findNext(64, 'blue', 0)).toBe(65);
    const freed = draw(withTop(scripted({ players: at([64, 0]), stuck: { 0: 'blue' } }), single('blue')));
    expect(freed).toMatchObject({ ts: 'question', stuck: { 0: 'blue' }, question: { at: 65, again: false, to: null } });
    const later = draw(withTop(scripted({ players: at([0, 64]), cur: 1, asked: { 65: true } }), single('blue')));
    expect(later.question).toMatchObject({ at: 65, again: true, to: null });
  });

  it('a shortcut keeps the pilgrim on 48 or 85 while the card is open, and CONTINUE hops even for the repeat view', () => {
    const open = draw(withTop(scripted({ players: at([40, 0]), asked: { 48: true } }), single('red')));
    expect(open).toMatchObject({ ts: 'question', question: { at: 48, again: true, to: 60 } });
    expect(open.players[0].position).toBe(48);
    const hopped = cont(open);
    expect(hopped.players[0].position).toBe(60);
    expect(hopped).toMatchObject({ ts: 'next', question: null });
    expect(hopped.events.at(-1)).toEqual({ type: 'shortcut', player: 0, at: 48, to: 60 });
  });

  it('shortcut destinations 60 and 97 are plain spaces, so the hop never opens a second card', () => {
    expect(SPACES[60].type).toBe('normal');
    expect(SPACES[97].type).toBe('normal');
    const hopped = cont(draw(withTop(scripted({ players: at([40, 0]) }), single('red'))));
    expect(hopped.question).toBeNull();
    expect(hopped.asked).toEqual({ 48: true });
  });

  it('a BACKWARD character card onto space 8 opens a card (D-05)', () => {
    const before = withTop(scripted({ players: at([100, 0]) }), loc(8));
    const after = draw(before);
    expect(newEvents(before, after)[0]).toMatchObject({ type: 'jump', dir: 'BACKWARD', to: 8 });
    expect(after.players[0].position).toBe(8);
    expect(after).toMatchObject({ ts: 'question', question: { at: 8, again: false, to: null } });
  });

  it('a nowhere character card onto a space that was already asked opens the repeat view (D-05)', () => {
    const before = withTop(scripted({ players: at([42, 0]), asked: { 42: true } }), loc(42));
    const after = draw(before);
    expect(newEvents(before, after)[0]).toMatchObject({ type: 'jump', dir: 'nowhere', to: 42 });
    expect(after.question).toMatchObject({ at: 42, again: true, to: null });
  });

  it('a winning draw opens no card', () => {
    const after = draw(withTop(scripted({ players: at([130, 0]) }), single('blue')));
    expect(after).toMatchObject({ phase: 'end', ts: 'done', question: null });
  });

  it('CONTINUE outside a question returns the same object', () => {
    const fresh = start();
    expect(cont(fresh)).toBe(fresh);
    const waiting = draw(withTop(scripted({ players: at([0, 0]) }), single('red')));
    expect(waiting.ts).toBe('next');
    expect(cont(waiting)).toBe(waiting);
    const setup = initialState();
    expect(cont(setup)).toBe(setup);
    const over = playOut(start(2, 3));
    expect(cont(over)).toBe(over);
  });

  it('CONTINUE with no question record returns the same object', () => {
    const odd = scripted({ ts: 'question', question: null });
    expect(cont(odd)).toBe(odd);
  });

  it('NEXT and DRAW while a card is open return the same object, and a second CONTINUE changes nothing', () => {
    const open = draw(withTop(scripted({ players: at([100, 0]) }), single('green')));
    expect(open.ts).toBe('question');
    expect(nextTurn(open)).toBe(open);
    expect(draw(open)).toBe(open);
    const closed = cont(open);
    expect(cont(closed)).toBe(closed);
  });
});

describe('purity and determinism (ENG-02)', () => {
  const equalTwice = (state, action) => {
    const a = reducer(state, action);
    const b = reducer(state, action);
    expect(b).toEqual(a);
    return a;
  };

  it('never mutates a deep-frozen input and gives equal results when applied twice', () => {
    for (const [numP, seed] of [[2, 11], [3, 22], [4, 33]]) {
      let s = deepFreeze(equalTwice(deepFreeze(initialState()), { type: 'START', numP, seed }));
      let steps = 0;
      while (s.phase === 'play') {
        s = deepFreeze(equalTwice(s, { type: stepOf(s) }));
        if (++steps > 3000) throw new Error('did not finish');
      }
      expect(s.phase).toBe('end');
    }
  });

  it('gives the same states and events for the same seed, pilgrim count and actions', () => {
    for (const numP of [2, 3, 4]) {
      const a = playOut(start(numP, 4242));
      const b = playOut(start(numP, 4242));
      expect(b).toEqual(a);
      expect(a.events.length).toBeGreaterThan(10);
    }
  });

  it('reproduces reshuffles from the seed alone', () => {
    // Some 4-pilgrim game in this range reshuffles (4 pilgrims draw the most cards); find one and check it twice.
    let found = null;
    for (let seed = 1; seed < 400 && found === null; seed++) {
      if (playOut(start(4, seed)).events.some((e) => e.type === 'reshuffle')) found = seed;
    }
    expect(found).not.toBeNull();
    const a = playOut(start(4, found));
    expect(playOut(start(4, found))).toEqual(a);
    expect(a.events.filter((e) => e.type === 'reshuffle').length).toBeGreaterThan(0);
  });

  it('gives different games for different seeds', () => {
    expect(playOut(start(2, 1)).events).not.toEqual(playOut(start(2, 2)).events);
  });

  it('always ends with a winner on 133 and every draw followed by a legal state', () => {
    for (let seed = 100; seed < 130; seed++) {
      const g = playOut(start(2 + (seed % 3), seed));
      expect(g.phase).toBe('end');
      expect(g.players[g.winner].position).toBe(133);
      expect(g.players.filter((p) => p.position === 133)).toHaveLength(1);
    }
  });
});

describe('the question pool (QST-03, D-04, D-07)', () => {
  const startPool = (size, core, numP = 2, seed = 0) => reducer(initialState(), { type: 'START', numP, seed, pool: { size, core } });
  const dr = (s) => reducer(s, { type: 'DRAW' });
  const cont = (s) => reducer(s, { type: 'CONTINUE' });
  const nx = (s) => reducer(s, { type: 'NEXT' });
  const sorted = (a) => [...a].sort((x, y) => x - y);
  // A pilgrim on 3 who draws purple lands on 5, and one on 5 who draws purple lands on 11; both are question spaces.
  const landFrom = (s, positions, cur = 0) => dr(withTop({ ...s, players: at(positions), cur }, single('purple')));

  it('every flagged space keeps its color and the type normal, and no other space carries the key', () => {
    expect(QUESTION_IDX).toHaveLength(22);
    SPACES.forEach((s) => {
      if (QUESTION_IDX.includes(s.i)) expect(s, `space ${s.i}`).toMatchObject({ question: true, type: 'normal' });
      else expect('question' in s, `space ${s.i}`).toBe(false);
    });
    expect(landFrom(startPool(0, 0), [3, 0]).players[0].position).toBe(5);
    expect(landFrom(startPool(0, 0), [5, 0]).players[0].position).toBe(11);
  });

  it('START with no pool gives an empty pool and qn 0', () => {
    const s = start();
    expect(s.pool).toEqual({ order: [], next: 0 });
    expect(s.qn).toBe(0);
  });

  it('START with a pool orders index 0 first, then the core indexes, then the rest', () => {
    const { order, next } = startPool(5, 3).pool;
    expect(next).toBe(0);
    expect(order).toHaveLength(5);
    expect(order[0]).toBe(0);
    expect(sorted(order.slice(1, 3))).toEqual([1, 2]);
    expect(sorted(order.slice(3))).toEqual([3, 4]);
  });

  it('the pool order depends only on the seed and the sizes, and varies with the seed', () => {
    expect(startPool(5, 3, 2, 77).pool.order).toEqual(startPool(5, 3, 4, 77).pool.order);
    const seen = new Set();
    for (let seed = 1; seed <= 200; seed++) seen.add(startPool(5, 3, 2, seed).pool.order[1]);
    expect([...seen].sort()).toEqual([1, 2]);
  });

  it.each([-1, 1.5, 'x', 5000])('an invalid pool size %j gives an empty pool', (size) => {
    expect(startPool(size, 4).pool).toEqual({ order: [], next: 0 });
  });

  it('a core above the size is clamped to the size', () => {
    const { order } = startPool(3, 10).pool;
    expect(order[0]).toBe(0);
    expect(sorted(order)).toEqual([0, 1, 2]);
  });

  it('a pool landing emits move, land and wayside and opens a pool card for the next pool index', () => {
    const s = startPool(8, 4);
    const after = landFrom(s, [3, 0]);
    const before = withTop({ ...s, players: at([3, 0]) }, single('purple'));
    expect(types(newEvents(before, after))).toEqual(['move', 'land', 'wayside']);
    expect(after.ts).toBe('question');
    expect(after.question).toMatchObject({ qn: 1, at: 5, kind: 'pool', pid: s.pool.order[0], again: false, to: null });
    expect(after.pool.next).toBe(1);
    expect(after.pool.order).toEqual(s.pool.order);
  });

  it('two pool landings in a row, by two pilgrims on one space, deal the next two entries of the order', () => {
    const s = startPool(8, 4, 2, 5);
    const first = landFrom(s, [3, 3], 0);
    const second = landFrom(nx(cont(first)), [5, 3], 1);
    expect(second.players[1].position).toBe(5);
    expect(first.question.pid).toBe(s.pool.order[0]);
    expect(second.question).toMatchObject({ qn: 2, kind: 'pool', pid: s.pool.order[1], again: false });
    expect(second.question.pid).not.toBe(first.question.pid);
    expect(second.pool.next).toBe(2);
  });

  it('two pool landings in a row by the same pilgrim deal two different questions', () => {
    const s = startPool(8, 4, 2, 9);
    const first = landFrom(s, [3, 0], 0);
    // Round the table: the other pilgrim draws a plain red from 0 (space 6), then the first pilgrim goes again from 5.
    const mid = nx(cont(first));
    const other = nx(dr(withTop(mid, single('red'))));
    const second = landFrom(other, [5, 6], 0);
    expect(second.players[0].position).toBe(11);
    expect(second.question).toMatchObject({ qn: 2, pid: s.pool.order[1] });
    expect(second.question.pid).not.toBe(first.question.pid);
  });

  it('CONTINUE on a pool card closes it with no event and no move', () => {
    const open = landFrom(startPool(8, 4), [3, 0]);
    const closed = cont(open);
    expect(closed).toMatchObject({ ts: 'next', question: null });
    expect(closed.events).toEqual(open.events);
    expect(closed.players).toEqual(open.players);
  });

  it('a pool of size 0 makes every question-space landing a rest stop with no card', () => {
    const s = startPool(0, 0);
    const before = withTop({ ...s, players: at([3, 0]) }, single('purple'));
    const after = dr(before);
    expect(types(newEvents(before, after))).toEqual(['move', 'land', 'rest']);
    expect(after).toMatchObject({ ts: 'next', question: null, qn: 0 });
    expect(after.players[0].position).toBe(5);
  });

  it('a pool of size 1 deals index 0 once and then rests, and the cursor never resets', () => {
    const s = startPool(1, 1);
    const first = landFrom(s, [3, 0]);
    expect(first.question).toMatchObject({ kind: 'pool', pid: 0 });
    const before = withTop({ ...nx(cont(first)), players: at([5, 0]), cur: 0 }, single('purple'));
    const second = dr(before);
    expect(types(newEvents(before, second))).toEqual(['move', 'land', 'rest']);
    expect(second).toMatchObject({ ts: 'next', question: null });
    expect(second.pool).toEqual({ order: [0], next: 1 });
  });

  it('a deck reshuffle leaves the pool order and cursor unchanged', () => {
    const open = landFrom(startPool(8, 4, 2, 3), [3, 0]);
    const settled = cont(open);
    const nearEnd = { ...settled, di: settled.deck.length - 2 };
    const after = nx(nearEnd);
    expect(types(newEvents(nearEnd, after))).toContain('reshuffle');
    expect(after.pool).toEqual(settled.pool);
    expect(after.pool.next).toBe(1);
  });

  it('qn counts fixed cards and pool cards, and not rests or plain landings', () => {
    let s = startPool(1, 1);
    s = landFrom(s, [3, 0]);
    expect(s.qn).toBe(1);
    s = nx(cont(s));
    // A plain landing: from 0 a red goes to space 6, which is not a question space.
    const plain = dr(withTop({ ...s, players: at([5, 0]), cur: 1 }, single('red')));
    expect(plain).toMatchObject({ qn: 1, ts: 'next' });
    // A rest: the pool is used up, so a landing on 11 opens no card.
    const rest = dr(withTop({ ...s, players: at([5, 0]), cur: 0 }, single('purple')));
    expect(rest).toMatchObject({ qn: 1, ts: 'next' });
    // A fixed card: a location card to Brother Adam on 8.
    const fixed = dr(withTop({ ...s, players: at([5, 0]), cur: 0 }, loc(8)));
    expect(fixed).toMatchObject({ qn: 2, ts: 'question' });
    expect(fixed.question).toMatchObject({ qn: 2, at: 8, kind: 'fixed', pid: null });
  });

  it('RESET then START resets the pool and qn', () => {
    const used = landFrom(startPool(8, 4), [3, 0]);
    expect(used.qn).toBe(1);
    const again = reducer(reducer(used, { type: 'RESET' }), { type: 'START', numP: 2, seed: 0 });
    expect(again.pool).toEqual({ order: [], next: 0 });
    expect(again.qn).toBe(0);
  });

  // The deck stream is untouched: the same seeds, with and without a 40-card pool, draw the same cards and
  // end up in the same places (FROZEN_DECKS seeds).
  it.each(FROZEN_DECKS)('FROZEN_DECKS seed $seed: a 40-card pool changes no card, position or rng', ({ seed }) => {
    const turns = (state) => {
      const out = [];
      let s = state;
      for (let n = 0; s.phase === 'play'; n++) {
        if (n >= 3000) throw new Error('game did not finish in 3000 turns');
        s = dr(s);
        const drawn = { card: s.card, positions: s.players.map((p) => p.position), di: s.di };
        if (s.ts === 'question') s = cont(s);
        if (s.phase !== 'play') {
          out.push({ ...drawn, end: true });
          break;
        }
        s = nx(s);
        out.push({ ...drawn, rng: s.rng, cur: s.cur });
      }
      return out;
    };
    const plain = turns(start(3, seed));
    const pooled = turns(startPool(40, 4, 3, seed));
    expect(plain.length).toBeGreaterThan(10);
    expect(pooled).toEqual(plain);
  });
});

describe('quiz records and ANSWER (QUIZ-02, QUIZ-03, QUIZ-05, D-09)', () => {
  const POOL_SIZE = { size: 8, core: 4 };
  const startQ = (quiz, seed = 0, numP = 2, pool = POOL_SIZE) => reducer(initialState(), { type: 'START', numP, seed, quiz, pool });
  const dr = (s) => reducer(s, { type: 'DRAW' });
  const cont = (s) => reducer(s, { type: 'CONTINUE' });
  const nx = (s) => reducer(s, { type: 'NEXT' });
  const answer = (s, pick) => reducer(s, { type: 'ANSWER', pick });
  const perm = (order) => [...order].sort();
  // A first landing on Brother Adam (8), a fixed card, for the pilgrim on 5.
  const fixedFrom = (s, positions = [5, 0], cur = 0) => dr(withTop({ ...s, players: at(positions), cur }, loc(8)));
  // A pilgrim on 3 who draws purple lands on 5, a question space that deals the next pool card.
  const poolFrom = (s) => dr(withTop({ ...s, players: at([3, 0]), cur: 0 }, single('purple')));
  const openQuiz = (seed = 0) => fixedFrom(startQ(true, seed));

  it('START with quiz true sets state.quiz, and only exactly true does', () => {
    expect(startQ(true).quiz).toBe(true);
    expect(startQ(false).quiz).toBe(false);
    ['true', 1, null, undefined, 'yes', {}].forEach((q) => expect(startQ(q).quiz, String(q)).toBe(false));
    expect(start().quiz).toBe(false);
    expect(initialState().quiz).toBe(false);
  });

  it('START takes quiz from its own action after RESET', () => {
    const on = startQ(true);
    const off = reducer(reducer(on, { type: 'RESET' }), { type: 'START', numP: 2, seed: 0 });
    expect(off.quiz).toBe(false);
    const back = reducer(reducer(off, { type: 'RESET' }), { type: 'START', numP: 2, seed: 0, quiz: true });
    expect(back.quiz).toBe(true);
  });

  it('a first fixed landing with quiz on opens a record with a seeded order of 0, 1, 2 and no pick or result', () => {
    const open = openQuiz(7);
    const q = open.question;
    expect(open.ts).toBe('question');
    expect(q).toMatchObject({ at: 8, kind: 'fixed', again: false, quiz: true, pick: null, result: null, trapped: false });
    expect(perm(q.order)).toEqual([0, 1, 2]);
    expect(q.order).toEqual(saltedShuffle([0, 1, 2], 7, (SALT_OPTIONS + q.qn) >>> 0));
  });

  it('a pool landing with quiz on opens a record with the same kind of order, salted by its own qn', () => {
    const open = poolFrom(startQ(true, 11));
    const q = open.question;
    expect(q).toMatchObject({ kind: 'pool', quiz: true, again: false, pick: null, result: null, trapped: false });
    expect(perm(q.order)).toEqual([0, 1, 2]);
    expect(q.order).toEqual(saltedShuffle([0, 1, 2], 11, (SALT_OPTIONS + q.qn) >>> 0));
  });

  it('a repeat landing has quiz false and no order, even with quiz on', () => {
    const first = fixedFrom(startQ(true, 3));
    expect(first.question.quiz).toBe(true);
    const second = fixedFrom(nx(cont(first)));
    expect(second.question).toMatchObject({ at: 8, again: true, quiz: false, order: null, pick: null, result: null });
  });

  it('a trap landing records trapped true and a space with no trap records false', () => {
    const trap = dr(withTop({ ...startQ(true, 5), players: at([34, 0]), cur: 0 }, single(SPACES[35].color)));
    expect(trap.players[0].position).toBe(35);
    expect(trap.question).toMatchObject({ at: 35, quiz: true, trapped: true });
    expect(perm(trap.question.order)).toEqual([0, 1, 2]);
    expect(openQuiz(5).question.trapped).toBe(false);
  });

  it('a shortcut landing opens a quiz record that still carries its destination', () => {
    const open = dr(withTop({ ...startQ(true, 5), players: at([47, 0]), cur: 0 }, single(SPACES[48].color)));
    expect(open.question).toMatchObject({ at: 48, to: 60, quiz: true, trapped: false });
    expect(perm(open.question.order)).toEqual([0, 1, 2]);
  });

  it('with quiz off every record has quiz false and order null', () => {
    const fixed = fixedFrom(startQ(false, 4));
    const pool = poolFrom(startQ(false, 4));
    [fixed, pool].forEach((s) => expect(s.question).toMatchObject({ quiz: false, order: null, pick: null, result: null }));
  });

  it('ANSWER with the right option gives correct, any other gives wrong, and pass gives pass', () => {
    const open = openQuiz(2);
    const right = open.question.order.indexOf(0);
    const ok = answer(open, right);
    expect(ok.question).toMatchObject({ pick: right, result: 'correct' });
    [0, 1, 2].filter((i) => i !== right).forEach((i) => expect(answer(open, i).question, 'pick ' + i).toMatchObject({ pick: i, result: 'wrong' }));
    expect(answer(open, 'pass').question).toMatchObject({ pick: 'pass', result: 'pass' });
  });

  it('ANSWER appends no event and changes nothing but the pick and the result', () => {
    const open = openQuiz(2);
    const after = answer(open, 1);
    expect(after.events).toBe(open.events);
    expect({ ...after, question: null }).toEqual({ ...open, question: null });
    expect({ ...after.question, pick: null, result: null }).toEqual(open.question);
  });

  it('a second ANSWER returns the same state object, whatever it carries', () => {
    const open = openQuiz(2);
    const once = answer(open, open.question.order.indexOf(0));
    [0, 1, 2, 'pass'].forEach((p) => expect(answer(once, p), 'second pick ' + p).toBe(once));
    const passed = answer(open, 'pass');
    expect(answer(passed, 0)).toBe(passed);
  });

  it.each([3, -1, 1.5, 'x', undefined, null, '1', NaN])('ANSWER with the invalid pick %j returns the same state', (pick) => {
    const open = openQuiz(2);
    expect(answer(open, pick)).toBe(open);
  });

  it('ANSWER outside a quiz card returns the same state', () => {
    const open = openQuiz(2);
    expect(answer({ ...open, ts: 'draw' }, 0)).toEqual({ ...open, ts: 'draw' });
    const drawing = { ...open, ts: 'draw' };
    expect(answer(drawing, 0)).toBe(drawing);
    const noQuiz = fixedFrom(startQ(false, 2));
    expect(answer(noQuiz, 0)).toBe(noQuiz);
    const settled = nx(cont(open));
    expect(answer(settled, 0)).toBe(settled);
    const setup = initialState();
    expect(answer(setup, 0)).toBe(setup);
    const repeat = fixedFrom(nx(cont(fixedFrom(startQ(true, 3)))));
    expect(answer(repeat, 0)).toBe(repeat);
  });

  it('a wrong answer or Pass costs nothing: positions and the stuck map are what CONTINUE would leave anyway', () => {
    const open = openQuiz(9);
    const base = cont(open);
    [answer(open, (open.question.order.indexOf(0) + 1) % 3), answer(open, 'pass')].forEach((a) => {
      const closed = cont(a);
      expect(closed.players).toEqual(base.players);
      expect(closed.stuck).toEqual(base.stuck);
      expect(closed.events).toEqual(base.events);
      expect(closed).toMatchObject({ ts: 'next', question: null });
    });
  });

  it('a wrong answer on a trap leaves the pilgrim trapped', () => {
    const trap = dr(withTop({ ...startQ(true, 5), players: at([34, 0]), cur: 0 }, single(SPACES[35].color)));
    expect(trap.stuck[0]).toBe('orange');
    const wrong = answer(trap, (trap.question.order.indexOf(0) + 1) % 3);
    const closed = cont(wrong);
    expect(closed.stuck).toEqual(trap.stuck);
    expect(closed.players[0].position).toBe(35);
  });

  it('CONTINUE with no answer closes the card', () => {
    const open = openQuiz(2);
    expect(open.question.result).toBeNull();
    expect(cont(open)).toMatchObject({ ts: 'next', question: null });
  });

  it('applying the same action twice to the same state gives deep-equal results, and a frozen state is not mutated', () => {
    const open = deepFreeze(openQuiz(2));
    const a = answer(open, 0);
    const b = answer(open, 0);
    expect(a).toEqual(b);
    expect(a).not.toBe(open);
    expect(open.question.result).toBeNull();
  });

  it('a whole quiz game replays exactly from its seed, answers included', () => {
    const play = () => {
      let s = startQ(true, 31, 3);
      for (let n = 0; s.phase === 'play'; n++) {
        if (n >= 3000) throw new Error('game did not finish in 3000 actions');
        if (s.ts === 'question' && s.question.quiz) s = answer(s, n % 4 === 0 ? 'pass' : n % 3);
        s = reducer(s, { type: stepOf(s) });
      }
      return s;
    };
    const a = play();
    expect(a.phase).toBe('end');
    expect(play()).toEqual(a);
  });

  it('over 3000 seeds the right option is shown in each of the three positions between 28% and 39% of the time', () => {
    const seen = [0, 0, 0];
    for (let seed = 1; seed <= 3000; seed++) seen[fixedFrom(startQ(true, seed)).question.order.indexOf(0)]++;
    seen.forEach((n, pos) => {
      expect(n / 3000, 'position ' + pos).toBeGreaterThan(0.28);
      expect(n / 3000, 'position ' + pos).toBeLessThan(0.39);
    });
  });

  it('the option order is the same for a fixed seed and the pool order is the same with quiz on and off', () => {
    expect(openQuiz(12).question.order).toEqual(openQuiz(12).question.order);
    for (const seed of [1, 2, 3, 99]) {
      const on = startQ(true, seed);
      const off = startQ(false, seed);
      expect(on.pool).toEqual(off.pool);
      expect(on.deck).toEqual(off.deck);
      expect(on.rng).toBe(off.rng);
    }
  });

  it('quiz on does not change a deck, a position or the stream across a whole game', () => {
    const run = (quiz) => {
      let s = startQ(quiz, 123456, 3);
      const out = [];
      for (let n = 0; s.phase === 'play'; n++) {
        if (n >= 3000) throw new Error('game did not finish in 3000 actions');
        const was = s.ts;
        s = reducer(s, { type: stepOf(s) });
        if (was === 'draw') out.push({ card: s.card, positions: s.players.map((p) => p.position), di: s.di, rng: s.rng });
      }
      return out;
    };
    expect(run(true)).toEqual(run(false));
  });
});

describe('the quiz bonus (QUIZ-04, D-13 to D-16)', () => {
  const POOL_SIZE = { size: 8, core: 4 };
  const startQ = (seed = 0, numP = 2) => reducer(initialState(), { type: 'START', numP, seed, quiz: true, pool: POOL_SIZE });
  const dr = (s) => reducer(s, { type: 'DRAW' });
  const cont = (s) => reducer(s, { type: 'CONTINUE' });
  const answer = (s, pick) => reducer(s, { type: 'ANSWER', pick });
  const right = (s) => answer(s, s.question.order.indexOf(0));
  const wrong = (s) => answer(s, (s.question.order.indexOf(0) + 1) % 3);
  const moved = (s, id = 0) => s.players[id].position;
  // A pilgrim on 3 who draws purple lands on 5, a question space that deals the first pool card.
  const plain = (seed = 0) => dr(withTop({ ...startQ(seed), players: at([3, 0]), cur: 0 }, single('purple')));
  // A pilgrim one space before `landing` who draws that space's color lands on it.
  const landOn = (from, landing, seed = 0) => dr(withTop({ ...startQ(seed), players: at([from, 0]), cur: 0 }, single(SPACES[landing].color)));
  const bonusEvents = (s) => s.events.filter((e) => e.type === 'bonus');

  it('bonusWalk counts 2 plain spaces and skips question spaces: from 4 it reaches 7, because 5 asks a question', () => {
    expect(SPACES[5].question).toBe(true);
    expect(bonusWalk(4)).toEqual({ to: 7, steps: 2 });
    expect(QUIZ_BONUS_STEPS).toBe(2);
    expect(bonusWalk(0)).toEqual({ to: 2, steps: 2 });
  });

  it('bonusWalk skips a trap space without counting it: from 33 it reaches 36 and from 97 it reaches 100', () => {
    expect(bonusWalk(33)).toEqual({ to: 36, steps: 2 });
    expect(bonusWalk(97)).toEqual({ to: 100, steps: 2 });
  });

  it('bonusWalk stops at 132: 2 steps from 130, 1 step from 131 and none from 132', () => {
    expect(bonusWalk(130)).toEqual({ to: 132, steps: 2 });
    expect(bonusWalk(131)).toEqual({ to: 132, steps: 1 });
    expect(bonusWalk(132)).toEqual({ to: 132, steps: 0 });
  });

  it('bonusWalk never lands on anything but a plain space, never passes 132, and takes at most 2 steps, from every space', () => {
    for (let from = 0; from <= FINAL_IDX; from++) {
      const w = bonusWalk(from);
      expect(w.steps, 'steps from ' + from).toBeGreaterThanOrEqual(0);
      expect(w.steps, 'steps from ' + from).toBeLessThanOrEqual(2);
      if (w.steps === 0) expect(w.to, 'to from ' + from).toBe(from);
      else {
        expect(w.to, 'to from ' + from).toBeGreaterThan(from);
        expect(w.to, 'to from ' + from).toBeLessThanOrEqual(132);
        expect(SPACES[w.to].type, 'type of ' + w.to).toBe('normal');
        expect(SPACES[w.to].question, 'question flag of ' + w.to).toBeUndefined();
      }
    }
  });

  it('the opened record carries the preview: a plain landing walks from where the pilgrim stands', () => {
    const open = plain();
    expect(open.question).toMatchObject({ at: 5, kind: 'pool', quiz: true, trapped: false });
    expect(open.question.bonus).toEqual({ trapped: false, hop: null, steps: 2, to: 7 });
  });

  it('a correct answer moves the pilgrim to bonus.to on CONTINUE with exactly one bonus event, and the turn goes on', () => {
    const open = plain();
    const done = cont(right(open));
    expect(moved(done)).toBe(open.question.bonus.to);
    expect(bonusEvents(done)).toEqual([{ type: 'bonus', player: 0, from: 5, to: 7, steps: 2 }]);
    expect(done.ts).toBe('next');
    expect(done.question).toBeNull();
    expect(done.phase).toBe('play');
    expect(done.winner).toBeNull();
    expect(moved(done, 1)).toBe(0);
  });

  it('the bonus is applied on CONTINUE and not before: answering moves no one and adds no event', () => {
    const open = plain();
    const answered = right(open);
    expect(moved(answered)).toBe(5);
    expect(bonusEvents(answered)).toEqual([]);
    expect(answered.events).toBe(open.events);
  });

  it('a wrong answer moves no one and adds no bonus event', () => {
    const done = cont(wrong(plain()));
    expect(moved(done)).toBe(5);
    expect(bonusEvents(done)).toEqual([]);
    expect(done.ts).toBe('next');
  });

  it('Pass moves no one and adds no bonus event', () => {
    const done = cont(answer(plain(), 'pass'));
    expect(moved(done)).toBe(5);
    expect(bonusEvents(done)).toEqual([]);
  });

  it('Continue with no answer at all moves no one', () => {
    const done = cont(plain());
    expect(moved(done)).toBe(5);
    expect(bonusEvents(done)).toEqual([]);
  });

  it('a correct answer on trap 35 moves no one: the record says trapped and the pilgrim stays and stays stuck', () => {
    const open = landOn(34, 35, 5);
    expect(moved(open)).toBe(35);
    expect(open.question.bonus).toEqual({ trapped: true, hop: null, steps: 0, to: 35 });
    const done = cont(right(open));
    expect(moved(done)).toBe(35);
    expect(bonusEvents(done)).toEqual([]);
    expect(done.stuck[0]).toBe(SPACES[35].trap);
  });

  it('a correct answer on traps 65 and 98 also moves no one', () => {
    [64, 97].forEach((from) => {
      const to = from + 1;
      const open = landOn(from, to, 3);
      expect(open.question.bonus.trapped, 'trapped at ' + to).toBe(true);
      const done = cont(right(open));
      expect(moved(done), 'position after ' + to).toBe(to);
      expect(bonusEvents(done)).toEqual([]);
    });
  });

  it('a repeat landing has quiz false and bonus null, and a correct-looking result there moves no one', () => {
    const first = dr(withTop({ ...startQ(3), players: at([5, 0]), cur: 0 }, loc(8)));
    expect(first.question.bonus).toMatchObject({ trapped: false });
    const again = dr(withTop({ ...reducer(cont(right(first)), { type: 'NEXT' }), players: at([5, 0]), cur: 0 }, loc(8)));
    expect(again.question).toMatchObject({ at: 8, again: true, quiz: false, bonus: null });
    // ANSWER is refused on a card with no quiz, and a forced result still earns nothing
    const forced = { ...again, question: { ...again.question, result: 'correct' } };
    expect(moved(cont(forced))).toBe(8);
    expect(newEvents(again, cont(forced))).toEqual([]);
  });

  it('with quiz off the record has bonus null and CONTINUE moves no one', () => {
    const off = reducer(initialState(), { type: 'START', numP: 2, seed: 0, quiz: false, pool: POOL_SIZE });
    const open = dr(withTop({ ...off, players: at([3, 0]), cur: 0 }, single('purple')));
    expect(open.question.bonus).toBeNull();
    expect(moved(cont(open))).toBe(5);
  });

  it('on 48 a correct answer hops to 60 first and then walks the bonus from 60: shortcut then bonus, ending on 64', () => {
    const open = landOn(47, 48, 5);
    expect(open.question).toMatchObject({ at: 48, to: 60 });
    expect(open.question.bonus).toEqual({ trapped: false, hop: 60, steps: 2, to: 64 });
    const done = cont(right(open));
    expect(newEvents(open, done)).toEqual([
      { type: 'shortcut', player: 0, at: 48, to: 60 },
      { type: 'bonus', player: 0, from: 60, to: 64, steps: 2 },
    ]);
    expect(moved(done)).toBe(64);
  });

  it('on 85 a correct answer hops to 97 first, and the walk from 97 skips trap 98', () => {
    const open = landOn(84, 85, 5);
    expect(open.question.bonus).toEqual({ trapped: false, hop: 97, steps: 2, to: 100 });
    const done = cont(right(open));
    expect(types(newEvents(open, done))).toEqual(['shortcut', 'bonus']);
    expect(moved(done)).toBe(100);
    expect(done.stuck[0]).toBeUndefined();
  });

  it('on a shortcut a wrong answer makes the hop and no bonus', () => {
    const open = landOn(47, 48, 5);
    const done = cont(wrong(open));
    expect(types(newEvents(open, done))).toEqual(['shortcut']);
    expect(moved(done)).toBe(60);
  });

  it('a pilgrim on 131 who answers correctly ends on 132 with 1 step, and the game does not end', () => {
    // 131 is not a card space, so the record is set by hand: a first quiz card with the walk bonusWalk gives from 131.
    const open = plain();
    const w = bonusWalk(131);
    const scriptedOpen = { ...open, players: at([131, 0]), question: { ...open.question, bonus: { trapped: false, hop: null, ...w } } };
    const done = cont(right(scriptedOpen));
    expect(moved(done)).toBe(132);
    expect(bonusEvents(done)).toEqual([{ type: 'bonus', player: 0, from: 131, to: 132, steps: 1 }]);
    expect(done.phase).toBe('play');
    expect(done.winner).toBeNull();
    expect(done.ts).toBe('next');
  });

  it('a pilgrim on 132 who answers correctly stays on 132 with no bonus event', () => {
    const open = plain();
    const scriptedOpen = { ...open, players: at([132, 0]), question: { ...open.question, bonus: { trapped: false, hop: null, ...bonusWalk(132) } } };
    const done = cont(right(scriptedOpen));
    expect(moved(done)).toBe(132);
    expect(bonusEvents(done)).toEqual([]);
    expect(done.phase).toBe('play');
  });

  it('the bonus never moves another pilgrim, and the other pilgrims keep their places', () => {
    const base = { ...plain(), players: at([5, 40]) };
    const done = cont(right(base));
    expect(moved(done, 0)).toBe(7);
    expect(moved(done, 1)).toBe(40);
  });

  it('does not mutate the state it is given', () => {
    const open = deepFreeze(right(plain()));
    expect(() => cont(open)).not.toThrow();
  });
});

describe('SET_QUIZ changes Quiz mode during a game (QUIZ-06, D-14)', () => {
  const POOL_SIZE = { size: 8, core: 4 };
  const startQ = (quiz, seed = 0) => reducer(initialState(), { type: 'START', numP: 2, seed, quiz, pool: POOL_SIZE });
  const setQuiz = (s, on) => reducer(s, { type: 'SET_QUIZ', on });
  const dr = (s) => reducer(s, { type: 'DRAW' });
  // A first landing on Brother Adam (8), a fixed card, for the pilgrim on 5.
  const fixedFrom = (s) => dr(withTop({ ...s, players: at([5, 0]), cur: 0 }, loc(8)));

  it('turns Quiz mode off in play and leaves the deck, the position in it, the stream, the events and the question alone', () => {
    const before = startQ(true, 9);
    const after = setQuiz(before, false);
    expect(after.quiz).toBe(false);
    expect(after.deck).toBe(before.deck);
    expect(after.di).toBe(before.di);
    expect(after.rng).toBe(before.rng);
    expect(after.events).toBe(before.events);
    expect(after.question).toBe(before.question);
    expect(after.pool).toBe(before.pool);
    expect(after.players).toBe(before.players);
    expect({ ...after, quiz: true }).toEqual(before);
  });

  it('turns Quiz mode on in play, and emits no event and reads no stream', () => {
    const before = startQ(false, 9);
    const after = setQuiz(before, true);
    expect(after.quiz).toBe(true);
    expect(after.events).toBe(before.events);
    expect(after.rng).toBe(before.rng);
    expect(after.deck).toBe(before.deck);
  });

  it('only an exact true turns it on', () => {
    const before = startQ(false);
    ['true', 1, null, undefined, 'yes', {}].forEach((on) => expect(setQuiz(before, on).quiz, String(on)).toBe(false));
    expect(setQuiz(startQ(true), 'true').quiz).toBe(false);
  });

  it('works on the end screen too', () => {
    const ended = { ...startQ(true), phase: 'end', winner: 0, ts: 'done' };
    expect(setQuiz(ended, false).quiz).toBe(false);
    expect(setQuiz(ended, false).phase).toBe('end');
  });

  it('is ignored in setup: the state comes back as the same object', () => {
    const setup = initialState();
    expect(setQuiz(setup, true)).toBe(setup);
    const reset = reducer(startQ(true), { type: 'RESET' });
    expect(setQuiz(reset, false)).toBe(reset);
  });

  it('after off, the next landing on a question space stores quiz false and no order; an open question keeps its own flag', () => {
    const open = fixedFrom(startQ(true, 4));
    expect(open.question).toMatchObject({ quiz: true });
    const toggled = setQuiz(open, false);
    expect(toggled.question).toBe(open.question);
    expect(toggled.question.quiz).toBe(true);
    const settled = reducer(reducer(toggled, { type: 'CONTINUE' }), { type: 'NEXT' });
    // pilgrim 1 lands on a first question space after the switch: no quiz
    const next = dr(withTop({ ...settled, players: at([5, 5]), cur: 1 }, loc(42)));
    expect(next.question).toMatchObject({ at: 42, again: false, quiz: false, order: null, pick: null, result: null });
  });

  it('after on, the next first landing on a question space stores a seeded quiz record', () => {
    const base = setQuiz(startQ(false, 4), true);
    const open = fixedFrom(base);
    expect(open.question).toMatchObject({ at: 8, again: false, quiz: true, pick: null, result: null });
    expect([...open.question.order].sort()).toEqual([0, 1, 2]);
    expect(open.question.order).toEqual(saltedShuffle([0, 1, 2], 4, (SALT_OPTIONS + open.question.qn) >>> 0));
  });

  it('never changes the deck stream: the same draws with and without toggles deal the same cards and leave the same stream', () => {
    const run = (toggle) => {
      let s = startQ(true, 21);
      for (let n = 0; s.phase === 'play' && n < 40; n++) {
        if (toggle && n % 3 === 0) s = setQuiz(s, n % 2 === 0);
        s = reducer(s, { type: stepOf(s) });
      }
      return s;
    };
    const plain = run(false);
    const toggled = run(true);
    expect(toggled.deck).toEqual(plain.deck);
    expect(toggled.rng).toBe(plain.rng);
    expect(toggled.di).toBe(plain.di);
    expect(toggled.players.map((p) => p.position)).toEqual(plain.players.map((p) => p.position));
  });

  it('does not mutate the state it is given', () => {
    const frozen = deepFreeze(startQ(true));
    expect(() => setQuiz(frozen, false)).not.toThrow();
  });
});
