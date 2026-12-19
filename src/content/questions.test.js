import { describe, it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { QUESTIONS, CITES, citeLabel } from './questions.js';
import { QUESTION_UI } from './copy.js';
import { verseText } from './translations.js';
import { QuestionView } from '../QuestionCard.jsx';
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../game/board.js';
import {
  words,
  sentences,
  shapeOffenders,
  readabilityOffenders,
  toneOffenders,
  fairnessOffenders,
  voiceOffenders,
  compareOffenders,
  quoteCountOffenders,
  retiredPhraseOffenders,
  VOICES,
  WARM,
  COMPARE_HOMES,
} from '../test-utils/contentRules.js';
import { gradeRounded, READABILITY_MAX } from '../test-utils/readability.js';

// The special spaces on the board, derived from board.js: the character, trap, shortcut and landmark lists. Every
// one must open its own card, so no board can ship where only some special spaces ask a question (D-18).
const BOARD_SPECIAL = [...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX].sort((a, b) => a - b);
const READY = BOARD_SPECIAL;

// A doctored deep copy: the callback edits the copy, never the real records.
function doctored(edit) {
  const questions = structuredClone(QUESTIONS);
  const cites = structuredClone(CITES);
  edit(questions, cites);
  return shapeOffenders(questions, cites);
}

describe('which spaces open a card (QST-02)', () => {
  it('the written cards are exactly the special spaces of the board, compared as whole numbers (D-18)', () => {
    const written = Object.keys(QUESTIONS).map(Number).sort((a, b) => a - b);
    expect(written).toEqual(READY);
  });

  it('the board has the 18 special spaces: 6 characters, 3 traps, 2 shortcuts and 7 landmarks', () => {
    expect(NAMED_IDX).toHaveLength(6);
    expect(Object.keys(DOT_IDX)).toHaveLength(3);
    expect(Object.keys(SHORTCUT_IDX)).toHaveLength(2);
    expect(LANDMARK_IDX).toHaveLength(7);
    expect(BOARD_SPECIAL).toHaveLength(18);
    expect(new Set(BOARD_SPECIAL).size).toBe(18);
  });

  it('fails if a special space has no card or a card sits on an ordinary space', () => {
    const written = new Set(Object.keys(QUESTIONS).map(Number));
    expect(BOARD_SPECIAL.filter((at) => !written.has(at))).toEqual([]);
    expect([...written].filter((at) => !BOARD_SPECIAL.includes(at))).toEqual([]);
    // The check is real: drop one record and it reports that space.
    const missing = Object.keys(QUESTIONS).map(Number).filter((at) => at !== 127);
    expect(BOARD_SPECIAL.filter((at) => !missing.includes(at))).toEqual([127]);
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

// A line that is far above grade 8 for any counter, used to build the controls below.
const HARD = 'Predestination, sanctification and justification are interrelated soteriological categories within systematic theology.';
const APPROVED = { why: 'long domain words', approvedOn: '2026-10-18' };

// Runs the reading-level rule on a deep copy that the callback has edited.
function readingList(edit) {
  const questions = structuredClone(QUESTIONS);
  edit(questions);
  return readabilityOffenders(questions);
}

describe('the reading-level gate (ACC-07, D-17)', () => {
  it('every written card passes', () => {
    expect(readabilityOffenders(QUESTIONS)).toEqual([]);
  });

  it('the tracer card is under the limit with no exception', () => {
    expect(gradeRounded(QUESTIONS[103].quip)).toBeLessThanOrEqual(READABILITY_MAX);
    expect(gradeRounded(QUESTIONS[103].answer)).toBeLessThanOrEqual(READABILITY_MAX);
    expect(QUESTIONS[103].exceptions.readability).toBeUndefined();
  });

  it('an empty set of cards is itself an offender', () => {
    expect(readabilityOffenders({})).toEqual(['questions: there are no cards to check']);
  });

  it('the control text really is above the limit', () => {
    expect(gradeRounded(HARD)).toBeGreaterThan(READABILITY_MAX);
  });

  it('an answer above the limit with no exception is reported with its score', () => {
    const list = readingList((q) => (q[103].answer = HARD));
    expect(list).toHaveLength(1);
    expect(list[0]).toContain('space 103 answer');
    expect(list[0]).toContain(String(gradeRounded(HARD)));
    expect(list[0]).toContain('8');
  });

  it('a quip above the limit with no exception is reported on the quip', () => {
    const list = readingList((q) => (q[103].quip = HARD));
    expect(list).toHaveLength(1);
    expect(list[0]).toContain('space 103 quip');
  });

  it('an approved exception that covers the score lets the line pass', () => {
    const allow = gradeRounded(HARD);
    const list = readingList((q) => {
      q[103].answer = HARD;
      q[103].exceptions = { readability: { answer: { allow, ...APPROVED } } };
    });
    expect(list).toEqual([]);
  });

  it('an exception whose approval date is null, missing or not an ISO date is reported', () => {
    for (const approvedOn of [null, undefined, '', '18/10/2026', '2026-13-40', 20261018]) {
      const list = readingList((q) => {
        q[103].answer = HARD;
        q[103].exceptions = { readability: { answer: { allow: gradeRounded(HARD), why: 'long domain words', approvedOn } } };
      });
      expect(list.join('\n'), String(approvedOn)).toContain('space 103 answer');
      expect(list.join('\n'), String(approvedOn)).toContain('approvedOn');
    }
  });

  it('an exception with no reason, or with an allowance that is not a number, is reported', () => {
    const noWhy = readingList((q) => {
      q[103].answer = HARD;
      q[103].exceptions = { readability: { answer: { allow: gradeRounded(HARD), why: '  ', approvedOn: '2026-10-18' } } };
    });
    expect(noWhy.join('\n')).toContain('why');
    const noAllow = readingList((q) => {
      q[103].answer = HARD;
      q[103].exceptions = { readability: { answer: { allow: '9', why: 'x', approvedOn: '2026-10-18' } } };
    });
    expect(noAllow.join('\n')).toContain('allow');
  });

  it('a stale exception on a line at or below the limit is reported', () => {
    const list = readingList((q) => (q[103].exceptions = { readability: { answer: { allow: 9.5, ...APPROVED } } }));
    expect(list).toHaveLength(1);
    expect(list[0]).toContain('space 103 answer');
    expect(list[0]).toContain('stale');
  });

  it('a line above its recorded allowance is reported', () => {
    const allow = gradeRounded(HARD) - 0.5;
    const list = readingList((q) => {
      q[103].answer = HARD;
      q[103].exceptions = { readability: { answer: { allow, ...APPROVED } } };
    });
    expect(list).toHaveLength(1);
    expect(list[0]).toContain('space 103 answer');
    expect(list[0]).toContain('allow');
  });

  it('an exception for a field the gate does not read is reported', () => {
    const list = readingList((q) => (q[103].exceptions = { readability: { anwser: { allow: 9, ...APPROVED } } }));
    expect(list.join('\n')).toContain('anwser');
  });

  it('the offender list is sorted', () => {
    const list = readingList((q) => {
      q[103].quip = HARD;
      q[103].answer = HARD;
    });
    expect(list).toHaveLength(2);
    expect(list).toEqual([...list].sort());
  });
});

/* ═══════════════════ tone, voice, fairness and comparison (ACC-07, ACC-08, QST-06, QST-10) ═══════════════════ */

// Test-local fixtures. Cards that are not written yet are never faked in QUESTIONS; a control clones card 103
// into the space it needs and edits the copy.
function lab(edit) {
  const questions = structuredClone(QUESTIONS);
  const cites = structuredClone(CITES);
  edit(questions, cites);
  return { questions, cites };
}
function run(rule, edit) {
  const { questions, cites } = lab(edit);
  return rule(questions, cites);
}
const at = (q, index) => (q[index] = structuredClone(q[103]));
const APPROVED_ON = '2026-10-18';

// Cites that stand in for each tradition's own sources.
function addTraditionCites(cites) {
  cites['trent-a'] = { src: 'trent', loc: 'VI.12', quote: 'except by special revelation' };
  cites['trent-b'] = { src: 'trent', loc: 'VI.can.17', quote: 'predestined unto evil' };
  cites['trent-c'] = { src: 'trent', loc: 'VI.can.4', quote: 'moved and excited by God' };
  cites['ccc-1037'] = { src: 'ccc', loc: '1037' };
  cites['sc-3'] = { src: 'sc', loc: 'Creed.3', quote: 'my own reason or strength' };
  cites['fc-xi4'] = { src: 'fc', loc: 'Ep.XI.4', quote: 'extends only to the good and beloved children of God' };
  cites['remon-1'] = { src: 'remon', loc: 'Art.I', quote: 'shall believe' };
}
const block = (tradition, ...segs) => ({ tradition, body: [segs] });
const ALL_RULES = { toneOffenders, fairnessOffenders, voiceOffenders, compareOffenders, quoteCountOffenders, retiredPhraseOffenders };

describe('the fixed tables', () => {
  it('voices: Adam, Geneva and Wisdom speak, Luther, Augustine and Knox are narrated', () => {
    expect(VOICES[8]).toBe('first-person');
    expect(VOICES[90]).toBe('first-person');
    expect(VOICES[108]).toBe('first-person');
    expect(VOICES[24]).toBe('narrated');
    expect(VOICES[42]).toBe('narrated');
    expect(VOICES[74]).toBe('narrated');
    expect(Object.keys(VOICES)).toHaveLength(6);
  });

  it('the three traps are warm', () => {
    expect(WARM).toEqual([35, 65, 98]);
  });

  it('the comparison homes are Castle of Rome, Martin Luther and Path of Election', () => {
    expect(COMPARE_HOMES).toEqual({ 118: 'catholic', 42: 'lutheran', 85: 'arminian' });
  });
});

describe('every tone, voice, fairness and comparison rule passes on the written cards', () => {
  for (const [name, rule] of Object.entries(ALL_RULES)) {
    it(`${name} finds nothing wrong`, () => {
      expect(rule(QUESTIONS, CITES)).toEqual([]);
    });
    it(`${name} treats an empty set of cards as an offender`, () => {
      expect(rule({}, CITES)).toEqual(['questions: there are no cards to check']);
    });
  }
});

describe('tone: warm traps and heavy topics (ACC-07)', () => {
  it('a trap card whose tone is wry is reported', () => {
    const list = run(toneOffenders, (q) => (at(q, 35).tone = 'wry'));
    expect(list.join('\n')).toContain('space 35 tone');
  });

  it('a warm quip with an exclamation mark is reported', () => {
    const list = run(toneOffenders, (q) => {
      at(q, 65).tone = 'warm';
      q[65].quip = 'Hold on, friend!';
    });
    expect(list).toHaveLength(1);
    expect(list[0]).toContain('space 65 quip');
    expect(list[0]).toContain('exclamation');
  });

  it('a warm quip with a satire word is reported, whatever the case and ending', () => {
    for (const quip of ['Do not cage the pilgrim.', 'Such a smug little swamp.', 'A Lecture on mud.', 'The stoic pilgrim sinks.', 'A surprise party for one.']) {
      const list = run(toneOffenders, (q) => {
        at(q, 98).tone = 'warm';
        q[98].quip = quip;
      });
      expect(list.join('\n'), quip).toContain('space 98 quip');
    }
  });

  it('a warm card that is not a trap is held to the same quip rules', () => {
    const list = run(toneOffenders, (q) => {
      q[103].tone = 'warm';
      q[103].quip = 'Pray anyway!';
    });
    expect(list.join('\n')).toContain('space 103 quip');
  });

  it('a wry quip may use an exclamation mark', () => {
    expect(run(toneOffenders, (q) => (q[103].quip = 'God knew you would ask!'))).toEqual([]);
  });

  it('a heavy-topic word in a quip or a plain answer is reported with the word', () => {
    const quip = run(toneOffenders, (q) => (q[103].quip = 'Not even damnation changes this.'));
    expect(quip.join('\n')).toContain('space 103 quip');
    expect(quip.join('\n')).toContain('damnation');
    const answer = run(toneOffenders, (q) => (q[103].answer = 'Nobody goes to hell by praying. God tells us to pray.'));
    expect(answer.join('\n')).toContain('space 103 answer');
    expect(answer.join('\n')).toContain('hell');
  });

  it('every heavy-topic word on the list is caught', () => {
    for (const w of ['hell', 'damned', 'doomed', 'burning', 'torment', 'perishing', 'killing', 'suicide', 'abuse']) {
      const list = run(toneOffenders, (q) => (q[103].answer = `A plain answer about ${w}. It stays short.`));
      expect(list.join('\n'), w).toContain(w);
    }
  });

  it('a word that only looks heavy is not reported', () => {
    expect(run(toneOffenders, (q) => (q[103].answer = 'Hello there. The shell is a skill, and the Hellenic world is old.'))).toEqual([]);
  });

  it('an approved allowance exempts that word in that field on that card only', () => {
    const allow = [{ word: 'hell', field: 'answer', why: 'the card is about the creed line', approvedOn: APPROVED_ON }];
    const exempt = run(toneOffenders, (q) => {
      q[103].answer = 'Christ descended into hell, says the creed. God tells us to pray.';
      q[103].exceptions = { tone: { allow } };
    });
    expect(exempt).toEqual([]);
    const otherField = run(toneOffenders, (q) => {
      q[103].quip = 'Hell is not the point here.';
      q[103].exceptions = { tone: { allow } };
    });
    expect(otherField.join('\n')).toContain('space 103 quip');
    const otherWord = run(toneOffenders, (q) => {
      q[103].answer = 'Christ descended into hell, and doom does not follow.';
      q[103].exceptions = { tone: { allow } };
    });
    expect(otherWord.join('\n')).toContain('doom');
    const otherCard = run(toneOffenders, (q) => {
      at(q, 8).answer = 'Christ descended into hell, says the creed. God tells us to pray.';
    });
    expect(otherCard.join('\n')).toContain('space 8 answer');
  });

  it('an allowance with no approval date, or a bad one, is reported and exempts nothing', () => {
    for (const approvedOn of [undefined, null, '', 'yesterday', '2026-02-30']) {
      const list = run(toneOffenders, (q) => {
        q[103].answer = 'Christ descended into hell, says the creed. God tells us to pray.';
        q[103].exceptions = { tone: { allow: [{ word: 'hell', field: 'answer', why: 'the creed line', approvedOn }] } };
      });
      const text = list.join('\n');
      expect(text, String(approvedOn)).toContain('approvedOn');
      expect(text, String(approvedOn)).toContain('hell');
    }
  });

  it('an allowance with no reason, or for a field the rule does not read, is reported', () => {
    const noWhy = run(toneOffenders, (q) => (q[103].exceptions = { tone: { allow: [{ word: 'hell', field: 'answer', why: '', approvedOn: APPROVED_ON }] } }));
    expect(noWhy.join('\n')).toContain('why');
    const badField = run(toneOffenders, (q) => (q[103].exceptions = { tone: { allow: [{ word: 'hell', field: 'deeper', why: 'x', approvedOn: APPROVED_ON }] } }));
    expect(badField.join('\n')).toContain('field');
  });
});

describe('fairness: Catholic ribbing limits (ACC-08, D-14)', () => {
  const PLACES = [
    ['question', (c, t) => (c.question = t)],
    ['quip', (c, t) => (c.quip = t)],
    ['answer', (c, t) => (c.answer = t)],
    ['deeper.discuss', (c, t) => (c.deeper.discuss = t)],
    ['deeper.body', (c, t) => c.deeper.body[0].push(t)],
    ['compare.body', (c, t) => (c.compare = block('lutheran', t))],
  ];

  it('each denylist word is reported in every layer of a card', () => {
    for (const [place, put] of PLACES) {
      const list = run(fairnessOffenders, (q) => put(q[103], 'A joke about the Pope.'));
      expect(list.join('\n'), place).toContain(`space 103 ${place}`);
      expect(list.join('\n'), place).toContain('pope');
    }
  });

  it('every word on the denylist is caught, in any case and with an ending', () => {
    for (const w of ['Mass', 'masses', 'Eucharist', 'Eucharistic', 'Mary', 'Marian', 'popes', 'papal', 'papist', 'Romanist', 'Antichrist', 'idolatry', 'idolaters', 'whore', 'whoredom', 'Inquisition']) {
      const list = run(fairnessOffenders, (q) => (q[103].quip = `A line with ${w} in it.`));
      expect(list.join('\n'), w).toContain('space 103 quip');
    }
  });

  it('a word that only looks like a denylist word is not reported', () => {
    expect(run(fairnessOffenders, (q) => (q[103].quip = 'A massive map of Maryland, a hello and a papyrus.'))).toEqual([]);
  });

  it('purgatory and indulgences are reported in the Castle of Rome quip and answer, and nowhere else', () => {
    const quip = run(fairnessOffenders, (q) => (at(q, 118).quip = 'Skip the queue to purgatory.'));
    expect(quip.join('\n')).toContain('space 118 quip');
    const answer = run(fairnessOffenders, (q) => (at(q, 118).answer = 'Nobody buys indulgences here. God gives grace freely.'));
    expect(answer.join('\n')).toContain('space 118 answer');
    const elsewhere = run(fairnessOffenders, (q) => (q[103].quip = 'Purgatory is not on this card.'));
    expect(elsewhere).toEqual([]);
  });
});

describe('voice: who speaks (QST-10, D-12)', () => {
  it('a card in a voice other than its fixed one is reported, and an unlisted space must be plain', () => {
    expect(run(voiceOffenders, (q) => (q[103].voice = 'narrated')).join('\n')).toContain('space 103 voice');
    expect(run(voiceOffenders, (q) => (at(q, 8).voice = 'plain')).join('\n')).toContain('space 8 voice');
    expect(run(voiceOffenders, (q) => (at(q, 42).voice = 'first-person')).join('\n')).toContain('space 42 voice');
  });

  it('a first-person card for Brother Adam passes', () => {
    expect(run(voiceOffenders, (q) => (at(q, 8).voice = 'first-person'))).toEqual([]);
  });

  it('an opening single quote in any string of a narrated card is reported', () => {
    for (const [place, put] of [
      ['quip', (c) => (c.quip = "Luther says 'here is my note' and nails it.")],
      ['answer', (c) => (c.answer = "He wrote 'grace alone'. Then he went home.")],
      ['question', (c) => (c.question = "Did he say 'faith'?")],
      ['deeper.discuss', (c) => (c.deeper.discuss = "What would you put on 'the door'?")],
      ['deeper.body', (c) => c.deeper.body[0].push(" ('quoted')")],
    ]) {
      const list = run(voiceOffenders, (q) => {
        at(q, 42).voice = 'narrated';
        put(q[42]);
      });
      expect(list.join('\n'), place).toContain(`space 42 ${place}`);
      expect(list.join('\n'), place).toContain('single quote');
    }
  });

  it('apostrophes in a narrated card are fine', () => {
    const list = run(voiceOffenders, (q) => {
      at(q, 24).voice = 'narrated';
      q[24].quip = "Knox's sermons were long, and the pilgrims' feet were tired.";
    });
    expect(list).toEqual([]);
  });

  it('a single quote in a card that is not narrated is not this rule', () => {
    expect(run(voiceOffenders, (q) => (q[103].quip = "He said 'wait' and sat."))).toEqual([]);
  });
});

describe('comparison blocks: homes, own sources, one or two quotations (QST-06, D-13)', () => {
  const catholic = () => block('catholic', 'The Council of Trent taught that no one can know this without special revelation ', { quote: 'trent-a' }, '. See also ', { cite: 'ccc-1037' }, ' and ', { cite: 'bsb-acts-27-22' }, '.');

  it('a good block on each home passes', () => {
    const list = run(compareOffenders, (q, c) => {
      addTraditionCites(c);
      at(q, 118).compare = catholic();
      at(q, 42).compare = block('lutheran', 'Luther taught in the Catechism ', { quote: 'sc-3' }, ' and the Formula of Concord says ', { quote: 'fc-xi4' }, '.');
      at(q, 85).compare = block('arminian', 'The Remonstrance says ', { quote: 'remon-1' }, '.');
    });
    expect(list).toEqual([]);
  });

  it('a block on a space that is not a home is reported', () => {
    const list = run(compareOffenders, (q, c) => {
      addTraditionCites(c);
      q[103].compare = block('catholic', 'x ', { quote: 'trent-a' });
    });
    expect(list.join('\n')).toContain('space 103 compare');
    expect(list.join('\n')).toContain('home');
  });

  it('a block whose tradition is not the one for its home is reported', () => {
    const list = run(compareOffenders, (q, c) => {
      addTraditionCites(c);
      at(q, 118).compare = block('lutheran', 'x ', { quote: 'sc-3' });
    });
    expect(list.join('\n')).toContain('space 118 compare.tradition');
  });

  it('a segment from another tradition, or from a Reformed source, is reported', () => {
    for (const other of [{ quote: 'fc-xi4' }, { cite: 'wcf-3.6' }]) {
      const list = run(compareOffenders, (q, c) => {
        addTraditionCites(c);
        at(q, 118).compare = block('catholic', 'x ', { quote: 'trent-a' }, ' and ', other);
      });
      expect(list.join('\n')).toContain('space 118 compare.body');
    }
  });

  it('a block with no quotation from its tradition is reported, even with a Scripture quotation', () => {
    const none = run(compareOffenders, (q, c) => {
      addTraditionCites(c);
      at(q, 118).compare = block('catholic', 'Only a reference ', { cite: 'ccc-1037' }, '.');
    });
    expect(none.join('\n')).toContain('space 118 compare.body');
    expect(none.join('\n')).toContain('quotation');
    const scriptureOnly = run(compareOffenders, (q, c) => {
      addTraditionCites(c);
      at(q, 118).compare = block('catholic', 'Only Scripture ', { quote: 'bsb-acts-27-31' }, '.');
    });
    expect(scriptureOnly.join('\n')).toContain('quotation');
  });

  it('a block with more than two quotations from its tradition is reported', () => {
    const list = run(compareOffenders, (q, c) => {
      addTraditionCites(c);
      at(q, 118).compare = block('catholic', { quote: 'trent-a' }, ' ', { quote: 'trent-b' }, ' ', { quote: 'trent-c' });
    });
    expect(list.join('\n')).toContain('space 118 compare.body');
    expect(list.join('\n')).toContain('3 quotations');
  });

  it("a tradition's source cited outside its compare block is reported", () => {
    for (const id of ['trent-a', 'ccc-1037', 'sc-3', 'fc-xi4', 'remon-1']) {
      const list = run(compareOffenders, (q, c) => {
        addTraditionCites(c);
        q[103].deeper.body[0].push({ cite: id });
      });
      expect(list.join('\n'), id).toContain('space 103 deeper.body');
    }
    const home = run(compareOffenders, (q, c) => {
      addTraditionCites(c);
      at(q, 118).compare = catholic();
      q[118].deeper.body[0].push({ cite: 'ccc-1037' });
    });
    expect(home.join('\n')).toContain('space 118 deeper.body');
  });

  it('a block that is not well formed is reported instead of crashing', () => {
    const list = run(compareOffenders, (q) => (at(q, 118).compare = { tradition: 'catholic', body: 'text' }));
    expect(list.join('\n')).toContain('space 118 compare.body');
  });
});

describe('Reformed Go deeper: one or two quotations (D-07, D-08)', () => {
  it('a Go deeper body with no quotation from a confession or theologian is reported', () => {
    const list = run(quoteCountOffenders, (q) => {
      q[103].deeper.body = [['Plain words only ', { cite: 'wcf-3.6' }, '.']];
    });
    expect(list.join('\n')).toContain('space 103 deeper.body');
    expect(list.join('\n')).toContain('0 quotations');
  });

  it('more than two quotations is reported', () => {
    const list = run(quoteCountOffenders, (q, c) => {
      c['wcf-3.6'].quote = 'foreordained all the means thereunto';
      q[103].deeper.body[0].push(' ', { quote: 'wcf-3.6' });
    });
    expect(list.join('\n')).toContain('3 quotations');
  });

  it('the Bible verse is separate from the count', () => {
    const list = run(quoteCountOffenders, (q) => q[103].deeper.body[3].push(' ', { quote: 'bsb-acts-27-31' }));
    expect(list).toEqual([]);
  });
});

describe('retired phrases in card text (Pitfall 4)', () => {
  it('a retired phrase is reported in every layer, whatever its case or quote style', () => {
    const PLACES = [
      ['question', (c, t) => (c.question = t)],
      ['quip', (c, t) => (c.quip = t)],
      ['answer', (c, t) => (c.answer = t)],
      ['deeper.discuss', (c, t) => (c.deeper.discuss = t)],
      ['deeper.body', (c, t) => c.deeper.body[0].push(t)],
      ['compare.body', (c, t) => (c.compare = block('lutheran', t))],
    ];
    for (const [place, put] of PLACES) {
      const list = run(retiredPhraseOffenders, (q) => put(q[103], 'Nothing is settled: The  Decree   Is Sealed.'));
      expect(list.join('\n'), place).toContain(`space 103 ${place}`);
      expect(list.join('\n'), place).toContain('the decree is sealed');
    }
  });

  it('a retired phrase inside a cite quote is reported by cite id', () => {
    const list = run(retiredPhraseOffenders, (q, c) => (c['wcf-5.3'].quote += ' and the elect cannot fall away'));
    expect(list.join('\n')).toContain('cite wcf-5.3');
    expect(list.join('\n')).toContain('the elect cannot fall away');
  });

  it('the old player-facing lines that are only similar are not reported', () => {
    expect(run(retiredPhraseOffenders, (q) => (q[103].quip = 'The decree of God is wise, and the deck is shuffled.'))).toEqual([]);
  });
});

describe('the six character cards (QST-02, QST-10, D-05, D-11)', () => {
  const CHARACTERS = [8, 24, 42, 74, 90, 108];
  const idsIn = (card) => card.deeper.body.flat().filter((s) => typeof s === 'object').map((s) => Object.values(s)[0]);

  it('all six character spaces open their own card, in the decided voice', () => {
    for (const at of CHARACTERS) expect(Object.keys(QUESTIONS).map(Number), `space ${at}`).toContain(at);
    expect(CHARACTERS.map((at) => QUESTIONS[at].voice)).toEqual(['first-person', 'narrated', 'narrated', 'narrated', 'first-person', 'first-person']);
    expect(voiceOffenders(QUESTIONS)).toEqual([]);
  });

  it('Lady Geneva explains that the visible church in WCF 25.2 is not one denomination, and nothing cites WCF 25.6', () => {
    const cited = idsIn(QUESTIONS[90]).map((id) => CITES[id]);
    expect(cited.some((c) => c.src === 'wcf' && c.loc === '25.2')).toBe(true);
    const text = QUESTIONS[90].deeper.body.flat().filter((s) => typeof s === 'string').join(' ');
    expect(text).toContain('visible church');
    expect(text).toContain('does not name a denomination');
    expect(Object.values(CITES).filter((c) => c.src === 'wcf' && c.loc === '25.6')).toEqual([]);
  });

  it('Augustine is quoted from the NPNF text and the confessions only, with no Aquinas or Calvin on his card', () => {
    const cited = idsIn(QUESTIONS[74]).map((id) => CITES[id].src);
    expect(cited).toContain('aug-pred');
    for (const src of cited) expect(['aug-pred', 'wcf', 'dort'], src).toContain(src);
    const text = JSON.stringify(QUESTIONS[74]);
    expect(text).not.toMatch(/Aquinas|Summa/);
  });

  it('Queen Wisdom cites Westminster 3.8 and Dort I.14 and III/IV.7, and not Institutes III.21', () => {
    const cited = idsIn(QUESTIONS[108]).map((id) => `${CITES[id].src} ${CITES[id].loc}`);
    expect(cited).toEqual(expect.arrayContaining(['wcf 3.8', 'dort I.14', 'dort III/IV.7']));
    expect(Object.values(CITES).filter((c) => c.src === 'inst' && c.loc.startsWith('III.21.'))).toEqual([]);
  });
});

// The card as the player sees it with Go deeper open, rendered from props alone (the view is pure).
const NOOP = () => {};
function seen(at, shortcut) {
  const props = { at, card: QUESTIONS[at], translation: 'bsb', again: false, shortcut, revealed: true, deeperOpen: true, onReveal: NOOP, onToggleDeeper: NOOP, onContinue: NOOP };
  return renderToString(createElement(QuestionView, props))
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"');
}

describe('the Castle of Rome card (QST-06, ACC-08, D-13, D-14)', () => {
  const card = QUESTIONS[118];
  const segsOf = (body) => body.flat().filter((s) => typeof s === 'object');
  const idOf = (s) => s.quote ?? s.cite;
  const allText = (c) => JSON.stringify({ q: c.question, quip: c.quip, a: c.answer, d: c.deeper, c: c.compare });

  it('compares the Catholic position with quotations from the Council of Trent, in the Waterworth translation', () => {
    expect(card.compare.tradition).toBe('catholic');
    const quoted = segsOf(card.compare.body).filter((s) => 'quote' in s);
    expect(quoted.length).toBeGreaterThanOrEqual(1);
    expect(quoted.length).toBeLessThanOrEqual(2);
    for (const s of quoted) expect(CITES[s.quote].src, s.quote).toBe('trent');
    const locs = segsOf(card.compare.body).filter((s) => CITES[idOf(s)].src === 'trent').map((s) => CITES[idOf(s)].loc);
    expect(locs).toEqual(expect.arrayContaining(['Session VI, ch. XII', 'Session VI, canon XVII', 'Session VI, canon IV']));
  });

  it('cites the Catechism of the Catholic Church 1037 by reference only, and quotes nothing from it', () => {
    const ccc = segsOf(card.compare.body).filter((s) => CITES[idOf(s)].src === 'ccc');
    expect(ccc).toEqual([{ cite: 'ccc-1037' }]);
    for (const c of Object.values(CITES).filter((x) => x.src === 'ccc')) expect(Object.hasOwn(c, 'quote')).toBe(false);
  });

  it('never cites WCF 25.6, and keeps the denylist words and the hell word out of the card', () => {
    expect(Object.values(CITES).filter((c) => c.src === 'wcf' && c.loc === '25.6')).toEqual([]);
    expect(fairnessOffenders(QUESTIONS).filter((l) => l.startsWith('space 118 '))).toEqual([]);
    expect(card.quip).not.toMatch(/\bhell\b/i);
    expect(card.answer).not.toMatch(/\bhell\b/i);
  });

  it('states the shared ground as well as the differences, in the Reformed layer and in the comparison', () => {
    const reformed = card.deeper.body.flat().filter((s) => typeof s === 'string').join(' ');
    const catholic = card.compare.body.flat().filter((s) => typeof s === 'string').join(' ');
    expect(reformed).toContain('share more than the old arguments suggest');
    expect(reformed).toContain('The first difference');
    expect(reformed).toContain('The second difference');
    expect(catholic).toContain('Catholic teaching puts grace first');
    expect(catholic).toContain('stand together');
    expect(catholic).toContain('part ways');
  });

  it('quotes no Luther and no Small Catechism, and stores no Catechism wording in its own text', () => {
    const srcs = segsOf([...card.deeper.body, ...card.compare.body]).map((s) => CITES[idOf(s)].src);
    expect(srcs).not.toContain('sc');
    expect(srcs).not.toContain('fc');
    expect(allText(card)).not.toMatch(/Luther/);
  });

  it('is plain, wry and a landmark: the shortcut note does not appear on it', () => {
    expect(card.voice).toBe('plain');
    expect(card.tone).toBe('wry');
    const html = seen(118, false);
    expect(html).toContain('Castle of Rome');
    expect(html).toContain(QUESTION_UI.tradition.catholic);
    expect(html).not.toContain(QUESTION_UI.shortcutNote);
  });

  it('opens the comparison after the Reformed explanation and before the verse', () => {
    const html = seen(118, false);
    const at = (s) => html.indexOf(s);
    expect(at(QUESTION_UI.tradition.catholic)).toBeGreaterThan(at('The second difference'));
    expect(at(QUESTION_UI.tradition.catholic)).toBeLessThan(at(verseText('bsb', CITES[card.deeper.verse].loc)));
  });
});

describe('the Path of Election and The Narrow Way cards (QST-06, QST-09, ACC-07, ACC-08, D-13)', () => {
  const segsOf = (body) => body.flat().filter((s) => typeof s === 'object');
  const idOf = (s) => s.quote ?? s.cite;

  it('Path of Election states the Arminian position from the Remonstrance, fairly, including salvation by grace', () => {
    const card = QUESTIONS[85];
    expect(card.compare.tradition).toBe('arminian');
    const quoted = segsOf(card.compare.body).filter((s) => 'quote' in s).map((s) => CITES[s.quote]);
    expect(quoted.length).toBeGreaterThanOrEqual(1);
    expect(quoted.length).toBeLessThanOrEqual(2);
    for (const c of quoted) expect(c.src).toBe('remon');
    expect(quoted.map((c) => c.loc)).toEqual(['Art. I', 'Art. IV']);
    const cited = segsOf(card.compare.body).map((s) => CITES[idOf(s)].loc);
    expect(cited).toContain('Art. III');
    const text = card.compare.body.flat().filter((s) => typeof s === 'string').join(' ');
    expect(text).toContain('no one is saved without grace');
    expect(text).toContain('agree that no one comes to God without grace');
  });

  it('Path of Election answers from Dort and the Confession, and cites WCF 3.7 only in Go deeper', () => {
    const card = QUESTIONS[85];
    const deeper = segsOf(card.deeper.body).map((s) => `${CITES[idOf(s)].src} ${CITES[idOf(s)].loc}`);
    expect(deeper).toEqual(expect.arrayContaining(['dort I.1', 'dort I.7', 'dort I.18', 'wcf 3.5', 'wcf 3.7']));
    const shown = JSON.stringify([card.question, card.quip, card.answer]);
    expect(shown).not.toMatch(/3\.7|reprobat|dishonor|wrath/i);
  });

  it('The Narrow Way keeps the Confession condemnation line out of the card and cites WCF 10.3 for what it says', () => {
    const card = QUESTIONS[48];
    expect(card.compare).toBe(null);
    const cited = segsOf(card.deeper.body).map((s) => CITES[idOf(s)]);
    expect(cited.some((c) => c.src === 'wcf' && c.loc === '10.4')).toBe(false);
    expect(cited.some((c) => c.src === 'wcf' && c.loc === '10.3')).toBe(true);
    expect(Object.values(CITES).filter((c) => c.src === 'wcf' && c.loc === '10.4' && Object.hasOwn(c, 'quote'))).toEqual([]);
    expect(JSON.stringify(card)).not.toMatch(/detested|pernicious/);
  });

  it('The Narrow Way names Christ alone and the sending of messengers, and avoids heavy-topic words in its quip and answer', () => {
    const card = QUESTIONS[48];
    expect(card.answer).toContain('through Christ alone');
    expect(card.answer).toContain('send messengers');
    expect(toneOffenders(QUESTIONS).filter((l) => l.startsWith('space 48 '))).toEqual([]);
  });

  it('both shortcut cards show the shortcut note above Continue, and the Castle of Rome does not', () => {
    for (const at of [48, 85]) {
      const html = seen(at, true);
      expect(html, `space ${at}`).toContain(QUESTION_UI.shortcutNote);
      expect(html.indexOf(QUESTION_UI.shortcutNote), `space ${at}`).toBeLessThan(html.indexOf('>' + QUESTION_UI.continue + '<'));
      expect(seen(at, false), `space ${at}`).not.toContain(QUESTION_UI.shortcutNote);
    }
    expect(seen(118, false)).not.toContain(QUESTION_UI.shortcutNote);
  });

  it('Path of Election opens its Arminian comparison under the Arminian label, after the Reformed explanation', () => {
    const html = seen(85, true);
    expect(html).toContain(QUESTION_UI.tradition.arminian);
    expect(html.indexOf(QUESTION_UI.tradition.arminian)).toBeGreaterThan(html.indexOf('Paul raises this very objection'));
    expect(html.indexOf(QUESTION_UI.tradition.arminian)).toBeLessThan(html.indexOf(verseText('bsb', CITES['bsb-romans-9-16'].loc)));
  });
});

describe('the landmark cards: Mount Sinai, Forest of Scripture and The Cloister (QST-02, ACC-03, ACC-07, ACC-08)', () => {
  const segsOf = (body) => body.flat().filter((s) => typeof s === 'object');
  const idOf = (s) => s.quote ?? s.cite;
  const shownOf = (card) => card.deeper.body.flat().filter((s) => typeof s === 'string').join(' ');

  it('Mount Sinai asks why God gave a law we cannot keep and is a plain, wry, unshortcut landmark', () => {
    const card = QUESTIONS[55];
    expect(card.id).toBe('fixed.law');
    expect(card.question).toBe("If we can't keep God's law, why did he give it?");
    expect(card.voice).toBe('plain');
    expect(card.tone).toBe('wry');
    expect(card.compare).toBe(null);
  });

  it('Mount Sinai quotes the Confessions in the 1886 NPNF wording, never the edited New Advent wording', () => {
    const card = QUESTIONS[55];
    const quoted = segsOf(card.deeper.body).filter((s) => 'quote' in s).map((s) => CITES[s.quote]);
    const aug = quoted.filter((c) => c.src === 'aug-conf');
    expect(aug).toHaveLength(1);
    expect(aug[0].loc).toBe('X.29');
    expect(aug[0].quote).toBe('Give what Thou commandest, and command what Thou wilt.');
    expect(JSON.stringify(card)).not.toMatch(/Give what You command/);
    expect(citeLabel('aug-conf-x-29')).toBe('Augustine, Confessions X.29 (NPNF)');
  });

  it('Mount Sinai rests on the Confession (19.2, 19.5, 19.6, 19.7, 9.3), Romans 3:20 by reference, and Galatians 3:24 in full', () => {
    const card = QUESTIONS[55];
    const cited = segsOf(card.deeper.body).map((s) => `${CITES[idOf(s)].src} ${CITES[idOf(s)].loc}`);
    expect(cited).toEqual(expect.arrayContaining(['wcf 19.2', 'wcf 19.5', 'wcf 19.6', 'wcf 19.7', 'wcf 9.3', 'bsb Romans 3:20']));
    const romans = segsOf(card.deeper.body).find((s) => CITES[idOf(s)].loc === 'Romans 3:20');
    expect('cite' in romans).toBe(true);
    expect(CITES[card.deeper.verse].loc).toBe('Galatians 3:24');
    const sources = new Set(segsOf(card.deeper.body).map((s) => CITES[idOf(s)].src));
    for (const src of sources) expect(['wcf', 'aug-conf', 'bsb'], src).toContain(src);
  });

  it('Forest of Scripture asks whether predestination is only a couple of proof texts, and quotes one verse in full', () => {
    const card = QUESTIONS[17];
    expect(card.id).toBe('fixed.scripture');
    expect(card.question).toBe('Is predestination really in the Bible, or just a couple of proof texts?');
    expect(card.voice).toBe('plain');
    expect(card.compare).toBe(null);
    // Exactly one Bible verse is shown in full: the verse block. Every other verse is a reference with no quotation.
    const ids = [...segsOf(card.deeper.body).map(idOf), card.deeper.verse];
    const bibleWithQuote = ids.filter((id) => CITES[id].src === 'bsb' && 'quote' in CITES[id]);
    expect(bibleWithQuote).toEqual([card.deeper.verse]);
    expect(CITES[card.deeper.verse].loc).toBe('Romans 8:29');
    const refs = segsOf(card.deeper.body).filter((s) => 'cite' in s && CITES[s.cite].src === 'bsb').map((s) => CITES[s.cite].loc);
    expect(refs).toEqual(['Ephesians 1:4', 'John 6:37', 'John 6:44', 'Acts 13:48']);
  });

  it('Forest of Scripture rests on Westminster 1.6 and 1.7 and Dort I.6 and I.10, and leaves the Acts 13:48 translation note to Phase 7', () => {
    const card = QUESTIONS[17];
    const cited = segsOf(card.deeper.body).map((s) => `${CITES[idOf(s)].src} ${CITES[idOf(s)].loc}`);
    expect(cited).toEqual(expect.arrayContaining(['wcf 1.6', 'wcf 1.7', 'dort I.6', 'dort I.10']));
    for (const src of new Set(segsOf(card.deeper.body).map((s) => CITES[idOf(s)].src))) expect(['bsb', 'wcf', 'dort'], src).toContain(src);
    expect(JSON.stringify(card)).not.toMatch(/translation|Septuagint|\bNET\b|\bESV\b|\bKJV\b|ordained/);
    expect(Object.values(CITES).filter((c) => c.src === 'bsb' && c.loc === 'Acts 13:48').every((c) => !('quote' in c))).toBe(true);
  });

  it('The Cloister answers from the Confession and the Heidelberg Catechism, and aims its joke at Calvinists', () => {
    const card = QUESTIONS[70];
    expect(card.id).toBe('fixed.works');
    expect(card.question).toBe('If grace is free, do good works count for anything?');
    expect(card.voice).toBe('plain');
    expect(card.compare).toBe(null);
    const cited = segsOf(card.deeper.body).map((s) => `${CITES[idOf(s)].src} ${CITES[idOf(s)].loc}`);
    expect(cited).toEqual(expect.arrayContaining(['wcf 16.2', 'wcf 16.4', 'wcf 16.5', 'wcf 16.6', 'wcf 13.1', 'hc Q86', 'hc Q64']));
    expect(CITES[card.deeper.verse].loc).toBe('Ephesians 2:10');
    expect(card.quip).toContain('Calvinists');
    for (const src of new Set(segsOf(card.deeper.body).map((s) => CITES[idOf(s)].src))) expect(['wcf', 'hc', 'bsb'], src).toContain(src);
  });

  it('The Cloister cites no tradition source and says nothing about Catholic teaching (D-13, ACC-08)', () => {
    const card = QUESTIONS[70];
    const sources = new Set(segsOf(card.deeper.body).map((s) => CITES[idOf(s)].src));
    for (const src of ['trent', 'ccc', 'fc', 'sc', 'remon']) expect(sources.has(src), src).toBe(false);
    expect(fairnessOffenders({ 70: card })).toEqual([]);
    const shown = JSON.stringify([card.question, card.quip, card.answer, card.deeper.discuss]) + shownOf(card);
    expect(shown).not.toMatch(/Catholic|Rome|Roman|Trent|monk|nun\b|priest|pope|merit system/i);
  });
  it('Mount Sinai names no Catholic teaching and none of its words is on a Catholic source', () => {
    const card = QUESTIONS[55];
    expect(shownOf(card)).not.toMatch(/Catholic|Rome|Roman|Trent/);
    expect(JSON.stringify([card.quip, card.answer])).not.toMatch(/Catholic|Rome|Roman/);
  });
});

describe('the last two landmark cards: The Dark Wood and Celestial City (QST-02, ACC-02, ACC-07, D-13, D-18)', () => {
  const segsOf = (body) => body.flat().filter((s) => typeof s === 'object');
  const idOf = (s) => s.quote ?? s.cite;
  const locsOf = (card) => segsOf(card.deeper.body).map((s) => `${CITES[idOf(s)].src} ${CITES[idOf(s)].loc}`);

  it('The Dark Wood asks whether God is the author of sin, plain and wry, with no comparison', () => {
    const card = QUESTIONS[80];
    expect(card.id).toBe('fixed.author-of-sin');
    expect(card.question).toBe('Is God the author of sin?');
    expect(card.voice).toBe('plain');
    expect(card.tone).toBe('wry');
    expect(card.compare).toBe(null);
    expect(card.quip).toContain('semicolon');
  });

  it('The Dark Wood rests on WCF 3.1, 5.4 and 6.1 and Dort I.5 and I.15, with Acts 2:23 in full and James 1:13 by reference', () => {
    const card = QUESTIONS[80];
    expect(locsOf(card)).toEqual(expect.arrayContaining(['wcf 3.1', 'wcf 5.4', 'wcf 6.1', 'dort I.5', 'dort I.15', 'bsb James 1:13']));
    expect(CITES[card.deeper.verse].loc).toBe('Acts 2:23');
    const james = segsOf(card.deeper.body).find((s) => CITES[idOf(s)].loc === 'James 1:13');
    expect('cite' in james).toBe(true);
    for (const src of new Set(segsOf(card.deeper.body).map((s) => CITES[idOf(s)].src))) expect(['wcf', 'dort', 'bsb'], src).toContain(src);
  });

  it('The Dark Wood says that the sinfulness of sin comes from the creature and that God is not the author, and does not hide reprobation', () => {
    const card = QUESTIONS[80];
    const text = JSON.stringify(card);
    expect(card.answer).toMatch(/not the author of sin/);
    expect(text).toMatch(/proceeds only from the creature/);
    expect(text).toMatch(/blasphemy/);
    expect(text).toMatch(/reprobation/);
  });

  it('Celestial City asks whether a real Christian can lose their salvation, plain and wry, with no comparison', () => {
    const card = QUESTIONS[127];
    expect(card.id).toBe('fixed.perseverance');
    expect(card.question).toBe('Can a real Christian lose their salvation?');
    expect(card.voice).toBe('plain');
    expect(card.tone).toBe('wry');
    expect(card.compare).toBe(null);
  });

  it('Celestial City answers from WCF 17 and Dort V only, with Hebrews 6 and 1 John 2:19 as references and John 10:28 in full', () => {
    const card = QUESTIONS[127];
    const locs = locsOf(card);
    expect(locs).toEqual(expect.arrayContaining(['wcf 17.1', 'wcf 17.2', 'wcf 17.3', 'dort V.3', 'dort V.6', 'dort V.7', 'dort V.8', 'bsb Hebrews 6:4', 'bsb Hebrews 6:6', 'bsb Hebrews 6:9', 'bsb 1 John 2:19']));
    for (const src of new Set(segsOf(card.deeper.body).map((s) => CITES[idOf(s)].src))) expect(['wcf', 'dort', 'bsb'], src).toContain(src);
    for (const s of segsOf(card.deeper.body).filter((x) => CITES[idOf(x)].src === 'bsb')) expect('cite' in s, CITES[idOf(s)].loc).toBe(true);
    expect(CITES[card.deeper.verse].loc).toBe('John 10:28');
    // No Council of Trent, Catechism or other tradition source in any approved layer of the card (FEATURES F18's canon 16
    // note moved out under D-13). The quiz is not a layer: its Catholic wrong option is stated from Trent (plan 05-13, D-11).
    const { quiz, ...layers } = card;
    expect(JSON.stringify(layers)).not.toMatch(/trent|catechism of the catholic/i);
  });

  it('Celestial City keeps the qualifiers: not totally or finally, and the grievous falls the Confession allows', () => {
    const card = QUESTIONS[127];
    expect(card.answer).toMatch(/totally or finally/);
    expect(card.answer).toMatch(/grievous sins/);
    expect(CITES['wcf-17.1-persevere'].quote).toBe('can neither totally nor finally fall away from the state of grace');
  });

  it('both cards are under the reading limit with no exception, and carry no Catholic or Lutheran or Arminian source', () => {
    for (const at of [80, 127]) {
      const card = QUESTIONS[at];
      expect(card.exceptions).toEqual({});
      expect(gradeRounded(card.quip), `${at} quip`).toBeLessThanOrEqual(READABILITY_MAX);
      expect(gradeRounded(card.answer), `${at} answer`).toBeLessThanOrEqual(READABILITY_MAX);
      expect(locsOf(card).filter((l) => /^(trent|ccc|fc|sc|remon) /.test(l))).toEqual([]);
    }
    expect(readabilityOffenders(QUESTIONS)).toEqual([]);
    expect(fairnessOffenders(QUESTIONS)).toEqual([]);
  });

  it('comparison blocks exist on the Castle of Rome, Martin Luther and the Path of Election only (QST-06)', () => {
    const withBlock = Object.keys(QUESTIONS)
      .filter((k) => QUESTIONS[k].compare !== null)
      .map(Number)
      .sort((a, b) => a - b);
    expect(withBlock).toEqual([42, 85, 118]);
    expect(compareOffenders(QUESTIONS, CITES)).toEqual([]);
  });

  it('every one of the 18 special spaces has a card that asks a question', () => {
    for (const at of BOARD_SPECIAL) {
      expect(QUESTIONS[at], `space ${at}`).toBeTruthy();
      expect(QUESTIONS[at].question.length, `space ${at}`).toBeGreaterThan(0);
    }
    expect(BOARD_SPECIAL).toHaveLength(18);
  });
});

describe('every rule returns a sorted list', () => {
  it('two offenders come back in order', () => {
    const { questions, cites } = lab((q) => {
      at(q, 35).tone = 'wry';
      q[103].quip = 'Not even damnation changes this.';
    });
    const list = toneOffenders(questions, cites);
    expect(list.length).toBeGreaterThan(1);
    expect(list).toEqual([...list].sort());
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
