import { describe, it, expect } from 'vitest';
import { QUESTIONS, CITES } from './questions.js';
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../game/board.js';
import { words, sentences, shapeOffenders } from '../test-utils/contentRules.js';

// The spaces that open a real card so far. Each batch plan extends this list; plan 04-13 replaces it with the
// list derived from board.js, so that all 18 special spaces must have a record.
const READY = [103];

const BOARD_SPECIAL = [...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX].sort((a, b) => a - b);

// A doctored deep copy: the callback edits the copy, never the real records.
function doctored(edit) {
  const questions = structuredClone(QUESTIONS);
  const cites = structuredClone(CITES);
  edit(questions, cites);
  return shapeOffenders(questions, cites);
}

describe('which spaces open a card (QST-02)', () => {
  it('the written cards are exactly the READY spaces, compared as whole numbers', () => {
    const written = Object.keys(QUESTIONS).map(Number).sort((a, b) => a - b);
    expect(written).toEqual(READY);
  });

  it('the board has the 18 special spaces', () => {
    expect(BOARD_SPECIAL).toHaveLength(18);
  });

  it('every READY space is a special space on the board', () => {
    expect(READY.length).toBeGreaterThan(0);
    READY.forEach((at) => expect(BOARD_SPECIAL, `space ${at}`).toContain(at));
  });

  it('no two cards share an id', () => {
    const ids = Object.values(QUESTIONS).map((c) => c.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('the record shape gate (QST-02, QST-05)', () => {
  it('every written card is well formed', () => {
    expect(shapeOffenders(QUESTIONS, CITES)).toEqual([]);
  });

  it('the tracer card asks the planned question', () => {
    expect(QUESTIONS[103].question).toBe('If God has already decided everything, why pray?');
  });

  it('an empty set of cards is itself an offender', () => {
    expect(shapeOffenders({}, CITES)).toEqual(['questions: there are no cards to check']);
  });

  it('the offender list is sorted', () => {
    const list = doctored((q) => {
      q[103].quip = '';
      q[103].answer = 'One sentence only.';
      q[103].tone = 'loud';
    });
    expect(list.length).toBeGreaterThan(2);
    expect(list).toEqual([...list].sort());
  });
});

describe('negative controls: each rule fails on the mistake it exists to catch', () => {
  it('an empty quip is reported with the space and the field', () => {
    const list = doctored((q) => {
      q[103].quip = '';
    });
    expect(list).toEqual(['space 103 quip: is empty']);
  });

  it('a quip with a line break, or over 30 words, is reported', () => {
    expect(doctored((q) => (q[103].quip = 'One line.\nAnd another.')).join('\n')).toContain('space 103 quip: is not one line');
    expect(doctored((q) => (q[103].quip = Array(31).fill('word').join(' '))).join('\n')).toContain('space 103 quip: is 31 words');
  });

  it('a four-sentence answer, and a one-sentence answer, are reported', () => {
    const four = doctored((q) => {
      q[103].answer = 'One thing. Two things. Three things. Four things.';
    });
    expect(four).toEqual(['space 103 answer: has 4 sentences, it needs two or three']);
    const one = doctored((q) => {
      q[103].answer = 'Only one sentence here.';
    });
    expect(one).toEqual(['space 103 answer: has 1 sentence, it needs two or three']);
  });

  it('a quote id that is not in CITES is reported', () => {
    const list = doctored((q) => {
      q[103].deeper.body[1][1] = { quote: 'wcf-9.9' };
    });
    expect(list).toHaveLength(1);
    expect(list[0]).toContain('space 103 deeper.body');
    expect(list[0]).toContain('wcf-9.9');
  });

  it('a quote segment whose cite has no quote is reported', () => {
    const list = doctored((q) => {
      q[103].deeper.body[1][1] = { quote: 'wcf-3.6' };
    });
    expect(list).toEqual(['space 103 deeper.body: [1].1 is a quote segment but cite wcf-3.6 has no quote']);
  });

  it('an empty Go deeper body, and an empty paragraph, are reported', () => {
    expect(doctored((q) => (q[103].deeper.body = [])).join('\n')).toContain('space 103 deeper.body: is not a non-empty list of paragraphs');
    expect(doctored((q) => (q[103].deeper.body[0] = [])).join('\n')).toContain('space 103 deeper.body: [0] is not a non-empty paragraph');
  });

  it('a segment with two keys is reported', () => {
    const list = doctored((q) => {
      q[103].deeper.body[0][1] = { cite: 'wcf-3.6', quote: 'wcf-5.3' };
    });
    expect(list).toEqual(['space 103 deeper.body: [0].1 is not a string, { cite } or { quote }']);
  });

  it('a duplicated id is reported on the second card', () => {
    const list = doctored((q) => {
      q[104] = structuredClone(q[103]);
    });
    expect(list).toEqual(['space 104 id: fixed.providence is already used by space 103']);
  });

  it('a verse that is missing, unresolved, or not a BSB cite with a quote is reported', () => {
    expect(doctored((q) => delete q[103].deeper.verse).join('\n')).toContain('space 103 deeper.verse: is missing');
    expect(doctored((q) => (q[103].deeper.verse = 'bsb-acts-1-1')).join('\n')).toContain('does not resolve');
    expect(doctored((q) => (q[103].deeper.verse = 'wcf-5.3')).join('\n')).toContain('must be a BSB cite with a quote');
    expect(doctored((q) => (q[103].deeper.verse = 'bsb-acts-27-22')).join('\n')).toContain('must be a BSB cite with a quote');
  });

  it('a discussion prompt that is empty, has a line break or is too long is reported', () => {
    expect(doctored((q) => (q[103].deeper.discuss = '')).join('\n')).toContain('space 103 deeper.discuss: is empty');
    expect(doctored((q) => (q[103].deeper.discuss = 'First?\nSecond?')).join('\n')).toContain('deeper.discuss: is not one line');
    expect(doctored((q) => (q[103].deeper.discuss = Array(31).fill('word').join(' '))).join('\n')).toContain('deeper.discuss: is 31 words');
  });

  it('a bad id, voice or tone is reported', () => {
    expect(doctored((q) => (q[103].id = 'providence')).join('\n')).toContain('space 103 id: must look like fixed.some-name');
    expect(doctored((q) => (q[103].voice = 'shouting')).join('\n')).toContain('space 103 voice');
    expect(doctored((q) => (q[103].tone = 'loud')).join('\n')).toContain('space 103 tone');
  });

  it('a malformed comparison block is reported, and a well formed one is accepted', () => {
    expect(doctored((q) => (q[103].compare = { tradition: 'orthodox', body: [['text']] })).join('\n')).toContain('space 103 compare.tradition');
    expect(doctored((q) => (q[103].compare = { tradition: 'lutheran', body: [] })).join('\n')).toContain('space 103 compare.body');
    expect(doctored((q) => (q[103].compare = 'lutheran')).join('\n')).toContain('space 103 compare: must be null or');
    expect(doctored((q) => (q[103].compare = { tradition: 'lutheran', body: [['Some words ', { cite: 'wcf-3.6' }, '.']] }))).toEqual([]);
  });

  it('a card keyed by something other than a whole number is reported', () => {
    expect(doctored((q) => (q.sea = structuredClone(q[103]))).join('\n')).toContain('space sea key');
  });
});

describe('the helpers behind the rule', () => {
  it('words counts letters with apostrophes and hyphens', () => {
    expect(words("God's well-known plan, in 3 steps")).toEqual(["God's", 'well-known', 'plan', 'in', 'steps']);
    expect(words('')).toEqual([]);
  });

  it('sentences splits after a stop followed by a capital, quote or parenthesis', () => {
    expect(sentences('One. Two! Three? Four.')).toHaveLength(4);
    expect(sentences('He said it. "Then" he left. (Really.)')).toHaveLength(3);
    expect(sentences('Version 1.5 works. It is fine')).toHaveLength(2);
    expect(sentences('')).toEqual([]);
  });
});
