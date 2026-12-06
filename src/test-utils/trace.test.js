import { describe, it, expect } from 'vitest';
import { compareTrace, compareScreens, validateColorMap } from './trace.js';

// Unit tests for the two comparator options (plan 06-03) on small made-up traces and screens. The recorded
// fixture is not read here: the characterization suite covers it, with both options off.

const OLD = '#6a5a4a';
const NEW = '#9a8a7a';
const OTHER = '#c0392b';

const line = (over = {}) => ({ text: 'Anna: Red to #3', color: OLD, italic: true, ...over });

// One step shaped like a recorded step.
const step = (over = {}) => ({
  act: 'draw',
  phase: 'play',
  cur: 0,
  positions: [3, 0],
  card: { type: 'single', color: 'red' },
  stuck: {},
  msg: 'Anna moves.',
  log: [line()],
  cardText: ['Red'],
  ...over,
});

describe('compareTrace with no colorMap (the default)', () => {
  it('finds no difference between two equal traces', () => {
    expect(compareTrace([step()], [step()])).toEqual([]);
    expect(compareTrace([step()], [step()], {})).toEqual([]);
  });

  it('reports a journal color difference with the message it has always used', () => {
    const current = [step({ log: [line({ color: NEW })] })];
    expect(compareTrace([step()], current)).toEqual([`step 0 log[0].color: legacy ${OLD} vs current ${NEW}`]);
    expect(compareTrace([step()], current, { colorMap: null })).toEqual([`step 0 log[0].color: legacy ${OLD} vs current ${NEW}`]);
  });
});

describe('compareTrace with a colorMap', () => {
  const colorMap = { [OLD]: NEW };

  it('matches a recorded color with its mapped current color', () => {
    const out = compareTrace([step()], [step({ log: [line({ color: NEW })] })], { colorMap });
    expect(out.length, out.join('; ')).toBe(0);
  });

  it('reports a current line still in the recorded color, naming the recorded, wanted and current colors', () => {
    const out = compareTrace([step()], [step()], { colorMap });
    expect(out).toEqual([`step 0 log[0].color: legacy ${OLD} wants ${NEW} vs current ${OLD}`]);
  });

  it('reports a current color that is neither the recorded nor the mapped one', () => {
    const out = compareTrace([step()], [step({ log: [line({ color: OTHER })] })], { colorMap });
    expect(out).toEqual([`step 0 log[0].color: legacy ${OLD} wants ${NEW} vs current ${OTHER}`]);
  });

  it('makes a recorded color with no entry match exactly', () => {
    const legacy = [step({ log: [line({ color: OTHER })] })];
    expect(compareTrace(legacy, [step({ log: [line({ color: OTHER })] })], { colorMap })).toEqual([]);
    expect(compareTrace(legacy, [step({ log: [line({ color: NEW })] })], { colorMap })).toEqual([
      `step 0 log[0].color: legacy ${OTHER} wants ${OTHER} vs current ${NEW}`,
    ]);
  });

  it('reads only own keys of the map', () => {
    const inherited = Object.create({ [OLD]: NEW });
    const out = compareTrace([step()], [step({ log: [line({ color: NEW })] })], { colorMap: inherited });
    expect(out).toEqual([`step 0 log[0].color: legacy ${OLD} wants ${OLD} vs current ${NEW}`]);
  });

  it('maps each line by its own recorded color', () => {
    const legacy = [step({ log: [line(), line({ text: 'Bea: stuck', color: OTHER, italic: false })] })];
    const current = [step({ log: [line({ color: NEW }), line({ text: 'Bea: stuck', color: OTHER, italic: false })] })];
    expect(compareTrace(legacy, current, { colorMap })).toEqual([]);
  });

  it('still reports an italic difference and a text difference on the same line', () => {
    const current = [step({ log: [line({ text: 'Anna: Blue to #3', color: NEW, italic: false })] })];
    expect(compareTrace([step()], current, { colorMap })).toEqual([
      'step 0 log[0].text: legacy "Anna: Red to #3" vs current "Anna: Blue to #3"',
      'step 0 log[0].italic: legacy true vs current false',
    ]);
  });

  it('still reports a structure difference and a message difference', () => {
    const current = [step({ positions: [4, 0], msg: 'Anna rests.', log: [line({ color: NEW })] })];
    const out = compareTrace([step()], current, { colorMap });
    expect(out).toHaveLength(2);
    expect(out[0].startsWith('step 0 structure: ')).toBe(true);
    expect(out[1]).toBe('step 0 msg: legacy "Anna moves." vs current "Anna rests."');
  });
});

describe('compareScreens with no unordered option (the default)', () => {
  it('compares runs by index', () => {
    expect(compareScreens({ board: ['a', 'b', 'c'] }, { board: ['a', 'b', 'c'] })).toEqual([]);
    expect(compareScreens({ board: ['a', 'b', 'c'] }, { board: ['c', 'a', 'b'] })).toEqual([
      'screen board run 0: legacy "a" vs current "c"',
      'screen board run 1: legacy "b" vs current "a"',
      'screen board run 2: legacy "c" vs current "b"',
    ]);
    expect(compareScreens({ board: ['a', 'b', 'c'] }, { board: ['c', 'a', 'b'] }, { unordered: [] })).toHaveLength(3);
  });
});

describe('compareScreens with an unordered screen', () => {
  const unordered = ['board'];

  it('matches the same runs in another order', () => {
    expect(compareScreens({ board: ['a', 'b', 'c'] }, { board: ['c', 'a', 'b'] }, { unordered })).toEqual([]);
  });

  it('reports a run that differs', () => {
    expect(compareScreens({ board: ['a', 'b'] }, { board: ['a', 'c'] }, { unordered })).toEqual([
      'screen board sorted run 1: legacy "b" vs current "c"',
    ]);
  });

  it('counts repeated runs, so a lost or doubled run is reported', () => {
    expect(compareScreens({ board: ['a', 'a', 'b'] }, { board: ['a', 'b', 'b'] }, { unordered })).toEqual([
      'screen board sorted run 1: legacy "a" vs current "b"',
    ]);
    expect(compareScreens({ board: ['a', 'b'] }, { board: ['b', 'a', 'b'] }, { unordered })[0]).toBe('screen board: legacy 2 runs vs current 3 runs');
  });

  it('still compares a screen not named in unordered by index', () => {
    const legacy = { board: ['a', 'b'], setup: ['x', 'y'] };
    const current = { board: ['b', 'a'], setup: ['y', 'x'] };
    expect(compareScreens(legacy, current, { unordered })).toEqual([
      'screen setup run 0: legacy "x" vs current "y"',
      'screen setup run 1: legacy "y" vs current "x"',
    ]);
  });

  it('drops exempt runs before sorting, as the ordered path does', () => {
    const changes = [{ id: 'made-up', where: 'screen', legacy: /^old line$/, current: /^new line$/ }];
    const legacy = { board: ['b', 'old line', 'a'] };
    const current = { board: ['a', 'b', 'new line'] };
    expect(compareScreens(legacy, current, { changes, unordered })).toEqual([]);
    expect(compareScreens(legacy, current, { unordered })).not.toEqual([]);
  });

  it('normalizes player names before sorting', () => {
    const legacy = { board: ['Xavier wins', 'Quiet'] };
    const current = { board: ['Quiet', 'Abel wins'] };
    expect(compareScreens(legacy, current, { legacyNames: ['Xavier'], currentNames: ['Abel'], unordered })).toEqual([]);
  });

  it('still reports a screen present on only one side', () => {
    expect(compareScreens({ board: ['a'] }, {}, { unordered })).toEqual(['screen board: present in only one side']);
  });
});

describe('validateColorMap', () => {
  it('reports a current color that two recorded colors map to', () => {
    const out = validateColorMap({ a: 'x', b: 'x' }, ['a', 'b']);
    expect(out).toHaveLength(1);
    expect(out[0]).toContain('x');
    expect(out[0]).toContain('a');
    expect(out[0]).toContain('b');
  });

  it('reports a key that no recorded journal line uses', () => {
    const out = validateColorMap({ z: 'y' }, ['a']);
    expect(out).toHaveLength(1);
    expect(out[0]).toContain('z');
  });

  it('returns no problem for a one-to-one map over the recorded colors', () => {
    expect(validateColorMap({ a: 'x', b: 'y' }, ['a', 'b'])).toEqual([]);
    // An entry may keep its color, and a recorded color may have no entry.
    expect(validateColorMap({ a: 'x', b: 'b' }, ['a', 'b', 'c'])).toEqual([]);
    // A recorded color listed once per journal line is still one color.
    expect(validateColorMap({ a: 'x' }, ['a', 'a', 'b', 'a'])).toEqual([]);
  });

  it('reports a mapped color that lands on a recorded color with no entry', () => {
    // b has no entry, so it must match exactly: a and b would both want the current color b.
    const out = validateColorMap({ a: 'b' }, ['a', 'b']);
    expect(out).toHaveLength(1);
    expect(out[0]).toContain('b');
  });

  it('reports both kinds of problem together', () => {
    expect(validateColorMap({ a: 'x', b: 'x', z: 'y' }, ['a', 'b'])).toHaveLength(2);
  });

  it('accepts no map at all', () => {
    expect(validateColorMap(null, ['a'])).toEqual([]);
    expect(validateColorMap({}, ['a'])).toEqual([]);
  });
});
