import { describe, it, expect } from 'vitest';
import { READABILITY_MAX, OVERRIDES, syllables, heuristicSyllables, fkGrade, gradeRounded } from './readability.js';

const one = () => 1;

describe('the Flesch-Kincaid formula, tested through an injected counter (ACC-07)', () => {
  it('two sentences of two one-syllable words score -3.01', () => {
    expect(fkGrade('God knew. You asked.', one)).toBeCloseTo(-3.01, 2);
  });

  it('one sentence of six one-syllable words scores -1.45', () => {
    expect(fkGrade('Pray and then go and work.', one)).toBeCloseTo(-1.45, 2);
  });

  it('empty text, and text with no words, score 0', () => {
    expect(fkGrade('', one)).toBe(0);
    expect(fkGrade('   ', one)).toBe(0);
    expect(fkGrade('1647 ... ???', one)).toBe(0);
  });

  it('the counter decides the syllable term: two syllables a word moves the score by 11.8', () => {
    const two = () => 2;
    expect(fkGrade('God knew. You asked.', two) - fkGrade('God knew. You asked.', one)).toBeCloseTo(11.8, 5);
  });

  it('without a counter it uses the shipped one', () => {
    const text = 'Prayer is one of the ways he works.';
    expect(fkGrade(text)).toBeCloseTo(fkGrade(text, syllables), 10);
  });
});

describe('the rounded score the build gates on', () => {
  it('the limit is grade 8.0', () => {
    expect(READABILITY_MAX).toBe(8.0);
  });

  it('is the formula rounded to one decimal', () => {
    const text = 'God plans how things happen as well as what happens.';
    expect(gradeRounded(text)).toBe(Math.round(fkGrade(text) * 10) / 10);
    expect(Number.isInteger(gradeRounded(text) * 10)).toBe(true);
  });

  it('is never negative zero', () => {
    expect(Object.is(gradeRounded(''), 0)).toBe(true);
  });

  it('a harder text scores higher than an easier one', () => {
    const easy = 'God knew. You asked.';
    const hard = 'Predestination, sanctification and justification are interrelated soteriological categories.';
    expect(gradeRounded(hard)).toBeGreaterThan(READABILITY_MAX);
    expect(gradeRounded(easy)).toBeLessThan(gradeRounded(hard));
  });
});

// Dictionary counts. Domain words first; the heuristic is allowed help from OVERRIDES on these.
const GOLD_DOMAIN = {
  predestination: 5,
  predestined: 4,
  providence: 3,
  catechism: 4,
  westminster: 3,
  christiana: 4,
  celestial: 4,
  sinai: 2,
  slough: 1,
  prayer: 1,
  heidelberg: 3,
  augustine: 3,
  geneva: 3,
  remonstrance: 3,
  atonement: 3,
};

// Ordinary words with one unambiguous count. The heuristic alone must get at least 80% of these.
const GOLD_ORDINARY = {
  pray: 1,
  decided: 3,
  already: 3,
  answer: 2,
  question: 2,
  people: 2,
  because: 2,
  little: 2,
  table: 2,
  promise: 2,
  remember: 3,
  beautiful: 3,
  creation: 3,
  idea: 3,
  pilgrim: 2,
  shortcut: 2,
  mountain: 2,
  valley: 2,
  shadow: 2,
  courage: 2,
  comfort: 2,
  invited: 3,
  election: 3,
  unconditional: 5,
  irresistible: 5,
  // Words the cards use all the time.
  the: 1,
  knew: 1,
  ask: 1,
  trust: 1,
  plans: 1,
  works: 1,
  teaches: 2,
  happen: 2,
  praying: 2,
  things: 1,
  made: 1,
  named: 1,
  makes: 1,
  places: 2,
  wanted: 2,
  agreed: 2,
};

describe('the syllable counter against a gold word list', () => {
  const entries = [...Object.entries(GOLD_DOMAIN), ...Object.entries(GOLD_ORDINARY)];

  it('the gold list holds at least 40 words, 15 domain words and 25 ordinary words the heuristic can be judged on', () => {
    expect(entries.length).toBeGreaterThanOrEqual(40);
    expect(Object.keys(GOLD_DOMAIN).length).toBeGreaterThanOrEqual(15);
    const judged = Object.keys(GOLD_ORDINARY).filter((w) => !(w in OVERRIDES));
    expect(judged.length).toBeGreaterThanOrEqual(25);
  });

  it('syllables matches every gold word exactly', () => {
    const wrong = entries.filter(([w, n]) => syllables(w) !== n).map(([w, n]) => `${w}: expected ${n}, got ${syllables(w)}`);
    expect(wrong).toEqual([]);
  });

  it('the heuristic alone, ignoring OVERRIDES, gets at least 80% of the ordinary gold words', () => {
    const judged = Object.entries(GOLD_ORDINARY).filter(([w]) => !(w in OVERRIDES));
    const right = judged.filter(([w, n]) => heuristicSyllables(w) === n);
    expect(right.length / judged.length).toBeGreaterThanOrEqual(0.8);
  });

  it('OVERRIDES win over the heuristic, in any case', () => {
    expect(syllables('Predestined')).toBe(4);
    expect(syllables('PRAYER')).toBe(1);
    expect(syllables('prayer')).toBe(1);
  });

  it('punctuation and apostrophes do not change a count, and a word is never fewer than one syllable', () => {
    expect(syllables("God's")).toBe(1);
    expect(syllables('"pray,"')).toBe(1);
    for (const w of ['a', 'I', 'the', 'strengths', 'rhythm', 'sky']) expect(syllables(w), w).toBeGreaterThanOrEqual(1);
  });

  it('a string with no letters has no syllables', () => {
    expect(syllables('')).toBe(0);
    expect(syllables('1647')).toBe(0);
  });

  it('every override is a lower-case word with a count of at least one', () => {
    for (const [w, n] of Object.entries(OVERRIDES)) {
      expect(w, w).toMatch(/^[a-z]+$/);
      expect(Number.isInteger(n) && n >= 1, w).toBe(true);
    }
  });
});
