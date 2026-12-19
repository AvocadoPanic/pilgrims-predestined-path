import { describe, it, expect } from 'vitest';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { QUESTIONS, CITES, POOL, POOL_CORE, SOURCES } from './questions.js';
import { SETUP, ANCHORS, QUIZ_UI } from './copy.js';
import { reducer, initialState } from '../game/engine.js';
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX } from '../game/board.js';
import { QuestionView, cardCiteLabel } from '../QuestionCard.jsx';
import { normalize } from '../test-utils/bannedPhrases.js';
import { POOL_SIZE_GATE } from '../test-utils/poolGate.js';
import { loadSources } from '../test-utils/sources.js';
import { gradeRounded, READABILITY_MAX } from '../test-utils/readability.js';
import { BATCHES } from '../../scripts/signoff.mjs';
import {
  shapeOffenders,
  quizOffenders,
  readabilityOffenders,
  toneOffenders,
  fairnessOffenders,
  voiceOffenders,
  compareOffenders,
  quoteCountOffenders,
  retiredPhraseOffenders,
} from '../test-utils/contentRules.js';
import {
  registryOffenders,
  sectionOffenders,
  quoteOffenders,
  rightsOffenders,
  editionOffenders,
  verseOffenders,
  segmentOffenders,
  lengthOffenders,
  misattributionOffenders,
  epigraphOffenders,
  anchorOffenders,
} from '../test-utils/verify.js';

// Phase 5: the pool cards and the quiz on every card pass the same gates as a Phase 4 card (QUIZ-03, QST-03).
// Every rule here reads a pool record and a quiz option the way it reads a fixed card. The negative controls
// further down are test-local clones: no fake record is ever added to QUESTIONS or POOL.

// Each pool id written so far, in POOL order. Later plans append each id as they write the card.
export const POOL_IDS = ['pool.fatalism', 'pool.pray-for-others', 'pool.share-the-gospel', 'pool.know-chosen', 'pool.blame-me', 'pool.mirror-images', 'pool.foreseen-faith', 'pool.died-for-whom', 'pool.irresistible-grace', 'pool.total-depravity', 'pool.individual-or-church', 'pool.why-the-cross', 'pool.limited-seats', 'pool.hyper-calvinism', 'pool.sin-freely', 'pool.who-else-is-elect', 'pool.arrogant-calvinists', 'pool.depressing', 'pool.which-card-i-draw', 'pool.why-make-plans', 'pool.god-changes-mind', 'pool.christians-still-sin', 'pool.adam-fall', 'pool.hell-for-no-reason', 'pool.want-all-saved', 'pool.not-elect', 'pool.babies-who-die', 'pool.pharaoh', 'pool.judas', 'pool.love-for-the-not-chosen', 'pool.many-called', 'pool.lutherans', 'pool.arminians', 'pool.catholics-predestination', 'pool.trent-assurance', 'pool.foreknew', 'pool.synod-of-dort', 'pool.calvinists-argue', 'pool.common-grace', 'pool.angels'];

// The core set after fatalism: each new core card and the fixed space whose question it must not repeat (RESEARCH
// Pitfall 13). Sea of Providence (103) asks why pray, John Knox (24) why tell anyone, Slough of Despond (35) how to know.
export const CORE_COUNTERPARTS = { 'pool.pray-for-others': 103, 'pool.share-the-gospel': 24, 'pool.know-chosen': 35 };

// The pool cards that must read warm: every line-up row of weight heavy, and the core assurance card (ACC-07). A
// later batch appends its heavy rows here as it writes them; an id not yet in POOL is skipped by the test.
export const WARM_POOL = [
  'pool.know-chosen',
  'pool.adam-fall',
  'pool.hell-for-no-reason',
  'pool.not-elect',
  'pool.babies-who-die',
  'pool.judas',
  'pool.love-for-the-not-chosen',
];

// The fixed spaces whose card must carry a quiz: all 18 special spaces of the board, derived from board.js (the
// character, trap, shortcut and landmark lists), so a board that gains a special space fails here until its card has
// a quiz. Plans 05-12 and 05-13 wrote the quizzes; before the last of them this was a growing list.
export const QUIZ_READY = [...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX].sort((a, b) => a - b);

// A well-formed pool record built from card 103, with a quiz: the right answer, an error option and an Arminian
// tradition option. Every control below edits a deep copy of this.
export function poolClone() {
  const card = structuredClone(QUESTIONS[103]);
  card.id = 'pool.test-clone';
  card.quiz = {
    options: [
      { text: 'Yes. Prayer is one of the ways God carries out his plan.' },
      {
        text: 'No. If God has decided everything, praying changes nothing.',
        kind: 'error',
        label: 'Fatalism',
        note: ['Fatalism says what will be will be, whatever anyone does. The Confession teaches that God ordains the means as well as the end ', { cite: 'wcf-3.6' }, '.'],
      },
      {
        text: 'God answers prayer because he waits to see who will ask.',
        kind: 'tradition',
        tradition: 'arminian',
        note: ['This is the view of the Remonstrants, who set out their teaching on grace in ', { cite: 'remon-4' }, '.'],
      },
    ],
  };
  return card;
}

const RULES = {
  shapeOffenders: (q, c, p) => shapeOffenders(q, c, p),
  quizOffenders: (q, c, p) => quizOffenders(q, c, p, { fixedRequired: QUIZ_READY }),
  readabilityOffenders: (q, c, p) => readabilityOffenders(q, p),
  toneOffenders: (q, c, p) => toneOffenders(q, c, p),
  fairnessOffenders: (q, c, p) => fairnessOffenders(q, c, p),
  voiceOffenders: (q, c, p) => voiceOffenders(q, c, p),
  compareOffenders: (q, c, p) => compareOffenders(q, c, p),
  quoteCountOffenders: (q, c, p) => quoteCountOffenders(q, c, p),
  retiredPhraseOffenders: (q, c, p) => retiredPhraseOffenders(q, c, p),
};

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const loaded = loadSources(ROOT);
const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const TODAY = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const ctxFor = (pool) => ({ cites: CITES, questions: QUESTIONS, pool, sources: SOURCES, registry: loaded.registry, extracts: loaded.extracts, today: TODAY, setup: SETUP });

const VERIFY_CHECKS = {
  V1: registryOffenders,
  V2: sectionOffenders,
  V3: quoteOffenders,
  V4: rightsOffenders,
  V5: editionOffenders,
  V6: verseOffenders,
  V7: segmentOffenders,
  V8: lengthOffenders,
  V9: misattributionOffenders,
  V10: epigraphOffenders,
};

describe('the pool list', () => {
  it('POOL_IDS lists the pool in order', () => {
    expect(POOL.map((p) => p.id)).toEqual(POOL_IDS);
  });
});

describe('every content rule passes on the shipped cards and the shipped pool', () => {
  for (const [name, rule] of Object.entries(RULES)) {
    it(`${name} finds nothing wrong`, () => {
      expect(rule(QUESTIONS, CITES, POOL)).toEqual([]);
    });
  }
});

describe('every fixed card carries a quiz (QUIZ-03)', () => {
  it('QUIZ_READY is the 18 special spaces of the board, and each record in QUESTIONS has a quiz of three options', () => {
    expect(QUIZ_READY).toHaveLength(18);
    expect(Object.keys(QUESTIONS).map(Number).sort((a, b) => a - b)).toEqual(QUIZ_READY);
    for (const at of QUIZ_READY) expect(QUESTIONS[at].quiz?.options, `space ${at}`).toHaveLength(3);
  });

  it('the quiz rule fails on a fixed card that loses its quiz, because every board space is required', () => {
    const q = structuredClone(QUESTIONS);
    delete q[127].quiz;
    expect(RULES.quizOffenders(q, CITES, POOL)).toEqual(['space 127 quiz: is missing']);
  });
});

describe('a clean pool record with a quiz passes every gate a Phase 4 card passes', () => {
  it('the clone is a pool record with three options', () => {
    const c = poolClone();
    expect(c.id).toBe('pool.test-clone');
    expect(c.voice).toBe('plain');
    expect(c.compare).toBeNull();
    expect(c.quiz.options).toHaveLength(3);
  });

  for (const [name, rule] of Object.entries(RULES)) {
    it(`${name} finds nothing wrong with the clone beside the fixed cards`, () => {
      expect(rule(QUESTIONS, CITES, [poolClone()])).toEqual([]);
    });
  }

  it('the clone alone, with no fixed cards, is still read by every rule', () => {
    // QUIZ_READY names fixed spaces and this call has none, so the quiz rule runs here without a required list.
    const alone = { ...RULES, quizOffenders: (q, c, p) => quizOffenders(q, c, p) };
    for (const [name, rule] of Object.entries(alone)) {
      expect(rule({}, CITES, [poolClone()]), name).toEqual([]);
    }
  });

  for (const [id, check] of Object.entries(VERIFY_CHECKS)) {
    it(`${id} ${check.name} finds nothing wrong with a context whose pool holds the clone`, () => {
      expect(check(ctxFor([...POOL, poolClone()]))).toEqual([]);
    });
  }

  it('V11 finds nothing wrong in the anchors table beside the clone', () => {
    expect(anchorOffenders(ANCHORS, loaded)).toEqual([]);
  });

  it('a rule given an empty set of records is an offender, so no rule passes by reading nothing', () => {
    for (const [name, rule] of Object.entries(RULES)) {
      expect(rule({}, CITES, []), name).toEqual(['questions: there are no cards to check']);
    }
  });
});

/* ═══════════════════ negative controls ═══════════════════ */

// Each control edits a deep copy of the clone and runs one rule over it, so the rule fails on the mistake it
// exists to catch. A gap in a gate shows up here as a failing control, never as a silent pass.
const ID = 'pool pool.test-clone';
const pc = (edit) => {
  const c = poolClone();
  edit(c);
  return c;
};
const quizList = (edit) => quizOffenders(QUESTIONS, CITES, [pc(edit)]);
const ruleList = (rule, edit) => RULES[rule](QUESTIONS, CITES, [pc(edit)]);
const joined = (list) => list.join('\n');
const APPROVED = { why: 'long domain words', approvedOn: '2026-10-18' };
const HARD = 'Predestination, sanctification and justification are interrelated soteriological categories within systematic theology.';

describe('negative controls: pool records and quiz options', () => {
  it('the control text really is above the reading limit', () => {
    expect(gradeRounded(HARD)).toBeGreaterThan(READABILITY_MAX);
  });

  /* quiz shape (QUIZ-03) */

  it('a quiz with 2 options is reported', () => {
    expect(quizList((c) => c.quiz.options.pop())).toEqual([`${ID} quiz: has 2 options, it needs exactly 3`]);
  });

  it('a quiz with 4 options is reported', () => {
    expect(quizList((c) => c.quiz.options.push(structuredClone(c.quiz.options[1])))).toEqual([`${ID} quiz: has 4 options, it needs exactly 3`]);
  });

  it('a quiz that is not { options } is reported', () => {
    expect(joined(quizList((c) => (c.quiz = [])))).toContain(`${ID} quiz: must be { options`);
    expect(joined(quizList((c) => (c.quiz = { options: c.quiz.options, extra: 1 })))).toContain(`${ID} quiz: must be { options`);
  });

  it('a right option that carries a kind is reported', () => {
    expect(quizList((c) => (c.quiz.options[0].kind = 'error'))).toEqual([`${ID} quiz.0: the right answer is { text } only`]);
  });

  it('a right option with no text is reported', () => {
    expect(joined(quizList((c) => (c.quiz.options[0].text = '')))).toContain(`${ID} quiz.0.text: is empty`);
  });

  it('a wrong option whose kind is opinion, or that has no kind, is reported', () => {
    expect(joined(quizList((c) => (c.quiz.options[1].kind = 'opinion')))).toContain(`${ID} quiz.1.kind: kind must be error or tradition`);
    expect(joined(quizList((c) => delete c.quiz.options[2].kind))).toContain(`${ID} quiz.2.kind: kind must be error or tradition`);
  });

  it('an error option with no label key is reported', () => {
    const list = quizList((c) => delete c.quiz.options[1].label);
    expect(joined(list)).toContain(`${ID} quiz.1.label: is empty`);
    expect(joined(list)).toContain(`${ID} quiz.1: an error option is { text, kind, label, note } only`);
  });

  it('an error option with an empty label is reported', () => {
    expect(quizList((c) => (c.quiz.options[1].label = '  '))).toEqual([`${ID} quiz.1.label: is empty; an error option is named`]);
  });

  it('an error label of five words is reported', () => {
    expect(quizList((c) => (c.quiz.options[1].label = 'A very long label here'))).toEqual([`${ID} quiz.1.label: is 5 words, a label is one to four words`]);
  });

  it('an error label that ends in a period or a colon is reported', () => {
    expect(quizList((c) => (c.quiz.options[1].label = 'Fatalism.'))).toEqual([`${ID} quiz.1.label: may not end with a period or a colon`]);
    expect(quizList((c) => (c.quiz.options[1].label = 'Fatalism:'))).toEqual([`${ID} quiz.1.label: may not end with a period or a colon`]);
  });

  it('a tradition option that names no tradition, or an unknown one, is reported', () => {
    expect(joined(quizList((c) => delete c.quiz.options[2].tradition))).toContain(`${ID} quiz.2.tradition: must be one of catholic, lutheran, arminian`);
    expect(joined(quizList((c) => (c.quiz.options[2].tradition = 'orthodox')))).toContain(`${ID} quiz.2.tradition`);
  });

  it('an error option that carries a tradition key is reported', () => {
    expect(quizList((c) => (c.quiz.options[1].tradition = 'arminian'))).toEqual([`${ID} quiz.1: an error option is { text, kind, label, note } only`]);
  });

  it('an empty note, or a note that is not a paragraph, is reported', () => {
    expect(quizList((c) => (c.quiz.options[1].note = []))).toEqual([`${ID} quiz.1.note: is not a non-empty paragraph`]);
    expect(joined(quizList((c) => (c.quiz.options[2].note = 'A string, not a paragraph.')))).toContain(`${ID} quiz.2.note: is not a non-empty paragraph`);
  });

  it('two options with the same text, however the case, spacing or quote style differs, are reported', () => {
    const list = quizList((c) => {
      c.quiz.options[1].text = "It's the same text.";
      c.quiz.options[2].text = 'IT’S  the same   TEXT.';
    });
    expect(list).toEqual([`${ID} quiz: two options have the same text (options 1 and 2)`]);
  });

  it('an option that repeats the right answer is reported', () => {
    const list = quizList((c) => (c.quiz.options[2].text = c.quiz.options[0].text.toUpperCase()));
    expect(joined(list)).toContain('two options have the same text (options 0 and 2)');
  });

  it('an option equal to the question is reported', () => {
    const list = quizList((c) => (c.quiz.options[1].text = c.question.toLowerCase()));
    expect(list).toEqual([`${ID} quiz.1.text: repeats the card's question`]);
  });

  it('an option of 31 words, or one with a line break, is reported', () => {
    expect(quizList((c) => (c.quiz.options[0].text = Array(31).fill('word').join(' ')))).toEqual([`${ID} quiz.0.text: is 31 words, over the limit of 30`]);
    expect(joined(quizList((c) => (c.quiz.options[0].text = 'One line.\nAnother line.')))).toContain(`${ID} quiz.0.text: is not one line`);
  });

  it('a fixed card with a malformed quiz is read too, and the list of required fixed spaces is enforced', () => {
    const q = structuredClone(QUESTIONS);
    q[103].quiz = { options: poolClone().quiz.options.slice(0, 2) };
    expect(quizOffenders(q, CITES, [])).toEqual(['space 103 quiz: has 2 options, it needs exactly 3']);
    delete q[103].quiz;
    expect(quizOffenders(q, CITES, [], { fixedRequired: [103] })).toEqual(['space 103 quiz: is missing']);
    expect(quizOffenders(q, CITES, [], { fixedRequired: [] })).toEqual([]);
    expect(quizOffenders(q, CITES, [], { fixedRequired: [999] })).toEqual(['space 999 quiz: is missing']);
  });

  it('a list of required fixed spaces that includes a card with no quiz fails, so QUIZ_READY cannot run ahead of the cards', () => {
    const q = structuredClone(QUESTIONS);
    for (const k of Object.keys(q)) delete q[k].quiz;
    const list = quizOffenders(q, CITES, [], { fixedRequired: [103, 35] });
    expect(list).toEqual(['space 103 quiz: is missing', 'space 35 quiz: is missing']);
  });

  /* citations in option notes (D-11, QST-06, ACC-08) */

  it('an arminian note with no Remonstrance cite is reported', () => {
    const list = quizList((c) => (c.quiz.options[2].note = ['This is simply what some believe.']));
    expect(list).toEqual([`${ID} quiz.2.note: a tradition note (arminian) must cite at least one of its own sources (remon)`]);
  });

  it('an arminian note that cites only Scripture is reported', () => {
    const list = quizList((c) => (c.quiz.options[2].note = ['Scripture is the ground ', { cite: 'bsb-acts-27-22' }, '.']));
    expect(joined(list)).toContain('must cite at least one of its own sources');
  });

  it('a catholic note that cites the Remonstrance is reported', () => {
    const list = quizList((c) => {
      c.quiz.options[2].tradition = 'catholic';
      c.quiz.options[2].note = ['The Church teaches this ', { cite: 'trent-6-5' }, ' and the Remonstrants say otherwise ', { cite: 'remon-4' }, '.'];
    });
    expect(list).toEqual([`${ID} quiz.2.note: remon-4 is from "remon", which is neither a catholic source nor Scripture`]);
  });

  it('a tradition note may cite Scripture beside its own sources', () => {
    const list = quizList((c) => (c.quiz.options[2].note = ['The Remonstrants read it so ', { cite: 'remon-4' }, ' and point to ', { cite: 'bsb-acts-27-22' }, '.']));
    expect(list).toEqual([]);
  });

  it('an error note that cites a tradition source is reported', () => {
    const list = quizList((c) => (c.quiz.options[1].note = ['Some say this ', { cite: 'fc-xi-3' }, '.']));
    expect(list).toEqual([`${ID} quiz.1.note: fc-xi-3 is from "fc", a tradition's own source; an error note may not cite it (D-11)`]);
  });

  it('an error note that quotes a tradition source is reported', () => {
    const list = quizList((c) => (c.quiz.options[1].note = ['Some say ', { quote: 'fc-xi-4' }, '.']));
    expect(joined(list)).toContain('an error note may not cite it');
  });

  it('a note that names a cite id that does not exist is reported with its segment', () => {
    const list = quizList((c) => (c.quiz.options[1].note = ['Fatalism is wrong ', { cite: 'wcf-9.9' }, '.']));
    expect(list).toEqual([`${ID} quiz.1.note.1: names a cite id that does not resolve ("wcf-9.9")`]);
  });

  it('a note quote segment on a cite with no quote is reported', () => {
    const list = quizList((c) => (c.quiz.options[1].note = ['Fatalism is wrong ', { quote: 'wcf-3.6' }, '.']));
    expect(list).toEqual([`${ID} quiz.1.note.1: is a quote segment but cite wcf-3.6 has no quote`]);
  });

  /* pool record shape */

  it('a pool record whose id starts with fixed is reported', () => {
    const list = ruleList('shapeOffenders', (c) => (c.id = 'fixed.x'));
    expect(list).toEqual(['pool fixed.x id: must look like pool.some-name ("fixed.x")']);
  });

  it('a pool record with an id that is not a string is reported with its position', () => {
    const list = ruleList('shapeOffenders', (c) => delete c.id);
    expect(list).toEqual(['pool #0 id: must look like pool.some-name (undefined)']);
  });

  it('a duplicate pool id is reported on the second record', () => {
    const list = shapeOffenders(QUESTIONS, CITES, [poolClone(), poolClone()]);
    expect(list).toEqual([`${ID} id: pool.test-clone is already used by ${ID}`]);
  });

  it('a fixed record whose id looks like a pool id is reported, so the two id spaces cannot collide', () => {
    const q = structuredClone(QUESTIONS);
    q[104] = structuredClone(q[103]);
    q[104].id = 'pool.test-clone';
    expect(shapeOffenders(q, CITES, [poolClone()])).toEqual(['space 104 id: must look like fixed.some-name ("pool.test-clone")']);
  });

  it('a pool record that is not an object is reported', () => {
    expect(shapeOffenders(QUESTIONS, CITES, [null])).toEqual(['pool #0 record: is not an object']);
  });

  it('a pool that is not an array is reported by the shape and quiz rules', () => {
    expect(shapeOffenders(QUESTIONS, CITES, {})).toEqual(['pool: POOL is not an array']);
    expect(quizOffenders(QUESTIONS, CITES, {})).toEqual(['pool: POOL is not an array']);
  });

  it('a pool record in a voice other than plain is reported by the shape and voice rules', () => {
    expect(joined(ruleList('shapeOffenders', (c) => (c.voice = 'narrated')))).toContain(`${ID} voice: a pool card speaks in the plain voice`);
    expect(ruleList('voiceOffenders', (c) => (c.voice = 'narrated'))).toEqual([`${ID} voice: expected plain, found "narrated"`]);
    expect(ruleList('voiceOffenders', (c) => (c.voice = 'first-person'))).toEqual([`${ID} voice: expected plain, found "first-person"`]);
  });

  it('a pool record with a comparison block is reported by the shape and comparison rules', () => {
    const edit = (c) => (c.compare = { tradition: 'lutheran', body: [['Some words ', { cite: 'wcf-3.6' }, '.']] });
    expect(ruleList('shapeOffenders', edit)).toEqual([`${ID} compare: a pool card carries no comparison block (compare must be null)`]);
    expect(ruleList('compareOffenders', edit)).toEqual([`${ID} compare: a pool card carries no comparison block`]);
  });

  it('a pool record with no quiz is reported by the shape and quiz rules', () => {
    expect(ruleList('shapeOffenders', (c) => delete c.quiz)).toEqual([`${ID} quiz: is missing; every pool card has a quiz`]);
    expect(ruleList('quizOffenders', (c) => delete c.quiz)).toEqual([`${ID} quiz: is missing`]);
  });

  it('a tradition source cited in the Go deeper layer of a pool record is reported', () => {
    const list = ruleList('compareOffenders', (c) => c.deeper.body[0].push(' and ', { cite: 'trent-6-5' }));
    expect(joined(list)).toContain(`${ID} deeper.body[0].`);
    expect(joined(list)).toContain('trent-6-5 is from "trent"');
  });

  it('a pool record with no quotation, or three, in Go deeper is reported', () => {
    const none = ruleList('quoteCountOffenders', (c) => (c.deeper.body = [c.deeper.body[0]]));
    expect(none).toEqual([`${ID} deeper.body: 0 quotations from a confession or theologian, it needs one or two`]);
    const three = ruleList('quoteCountOffenders', (c) => c.deeper.body.push(['More ', { quote: 'wcf-3.6-means' }, '.']));
    expect(three).toEqual([`${ID} deeper.body: 3 quotations from a confession or theologian, it needs one or two`]);
  });

  /* reading level and tone */

  it('an option text above grade 8 with no exception is reported with its field', () => {
    const list = ruleList('readabilityOffenders', (c) => (c.quiz.options[1].text = HARD));
    expect(list).toHaveLength(1);
    expect(list[0]).toContain(`${ID} quiz.1.text: grade ${gradeRounded(HARD).toFixed(1)} is above 8.0`);
  });

  it('a right option text and a wrong option note above grade 8 are reported on their own fields', () => {
    expect(joined(ruleList('readabilityOffenders', (c) => (c.quiz.options[0].text = HARD)))).toContain(`${ID} quiz.0.text`);
    expect(joined(ruleList('readabilityOffenders', (c) => (c.quiz.options[2].note = [HARD, ' ', { cite: 'remon-4' }])))).toContain(`${ID} quiz.2.note`);
  });

  it('a dated exception for quiz.1.text lets the option pass', () => {
    const list = ruleList('readabilityOffenders', (c) => {
      c.quiz.options[1].text = HARD;
      c.exceptions = { readability: { 'quiz.1.text': { allow: gradeRounded(HARD), ...APPROVED } } };
    });
    expect(list).toEqual([]);
  });

  it('an exception on a quiz field with no approval date is reported', () => {
    const list = ruleList('readabilityOffenders', (c) => {
      c.quiz.options[1].text = HARD;
      c.exceptions = { readability: { 'quiz.1.text': { allow: gradeRounded(HARD), why: 'long domain words' } } };
    });
    expect(joined(list)).toContain(`${ID} quiz.1.text: exception approvedOn`);
  });

  it('a stale exception on a quiz field is reported', () => {
    const list = ruleList('readabilityOffenders', (c) => (c.exceptions = { readability: { 'quiz.1.text': { allow: 9.5, ...APPROVED } } }));
    expect(list).toHaveLength(1);
    expect(list[0]).toContain(`${ID} quiz.1.text: exception is stale`);
  });

  it('an exception for a field that is not gated, such as the right option note, is reported', () => {
    const list = ruleList('readabilityOffenders', (c) => (c.exceptions = { readability: { 'quiz.0.note': { allow: 9, ...APPROVED } } }));
    expect(joined(list)).toContain(`${ID} exceptions.readability.quiz.0.note: is not a gated field`);
  });

  it('a heavy-topic word in a note or an option text is reported, and an approved allowance for that field exempts it', () => {
    const note = (c) => (c.quiz.options[1].note = ['Nobody goes to hell by praying. ', { cite: 'wcf-3.6' }]);
    expect(ruleList('toneOffenders', note)).toEqual([`${ID} quiz.1.note: heavy-topic word "hell" needs a tone allowance the user approved`]);
    const text = (c) => (c.quiz.options[0].text = 'Yes. Praying does not send anyone to hell.');
    expect(joined(ruleList('toneOffenders', text))).toContain(`${ID} quiz.0.text: heavy-topic word "hell"`);
    const allowed = (c) => {
      note(c);
      c.exceptions = { tone: { allow: [{ word: 'hell', field: 'quiz.1.note', why: 'the note names what the error claims', approvedOn: '2026-10-18' }] } };
    };
    expect(ruleList('toneOffenders', allowed)).toEqual([]);
    const wrongField = (c) => {
      note(c);
      c.exceptions = { tone: { allow: [{ word: 'hell', field: 'quiz.2.note', why: 'x', approvedOn: '2026-10-18' }] } };
    };
    expect(joined(ruleList('toneOffenders', wrongField))).toContain(`${ID} quiz.1.note: heavy-topic word "hell"`);
  });

  it('an exclamation mark or a satire word in an option of a warm card is reported, and a wry card may keep them', () => {
    const bang = (c) => {
      c.tone = 'warm';
      c.quiz.options[1].text = 'No. Praying changes nothing!';
    };
    expect(ruleList('toneOffenders', bang)).toEqual([`${ID} quiz.1.text: a warm option may not use an exclamation mark`]);
    const satire = (c) => {
      c.tone = 'warm';
      c.quiz.options[2].note = ['A smug view held by some ', { cite: 'remon-4' }, '.'];
    };
    expect(ruleList('toneOffenders', satire)).toEqual([`${ID} quiz.2.note: a warm option may not use the satire word "smug"`]);
    const wry = (c) => (c.quiz.options[1].text = 'No. Praying changes nothing!');
    expect(ruleList('toneOffenders', wry)).toEqual([]);
  });

  it('a Catholic-denylist word in an error label, an option text or a note is reported', () => {
    expect(ruleList('fairnessOffenders', (c) => (c.quiz.options[1].label = 'Papal Fatalism'))).toEqual([`${ID} quiz.1.label: "papal" is on the Catholic denylist (ACC-08)`]);
    expect(joined(ruleList('fairnessOffenders', (c) => (c.quiz.options[0].text = 'Yes. Even the Pope prays.')))).toContain(`${ID} quiz.0.text: "pope"`);
    expect(joined(ruleList('fairnessOffenders', (c) => (c.quiz.options[2].note = ['Some call it idolatry ', { cite: 'remon-4' }, '.'])))).toContain(`${ID} quiz.2.note.0: "idolatry"`);
  });

  it('a retired phrase in a note or an option text is reported', () => {
    const note = ruleList('retiredPhraseOffenders', (c) => (c.quiz.options[1].note = ['The decree is sealed, they say. ', { cite: 'wcf-3.6' }]));
    expect(note).toEqual([`${ID} quiz.1.note.0: holds the retired phrase "the decree is sealed"`]);
    const text = ruleList('retiredPhraseOffenders', (c) => (c.quiz.options[0].text = 'Yes. There are no decisions you cannot pray about.'));
    expect(text).toEqual([`${ID} quiz.0.text: holds the retired phrase "there are no decisions"`]);
  });

  it('a single quote in an option of a narrated fixed card is reported', () => {
    const q = structuredClone(QUESTIONS);
    q[42].quiz = poolClone().quiz;
    q[42].quiz.options[0].text = "He said 'grace alone' and meant it.";
    const list = voiceOffenders(q, CITES, []);
    expect(list).toEqual(['space 42 quiz.0.text: a narrated card may not hold an opening single quote; real words go in a { quote } segment']);
  });
});

/* ═══════════════════ the fatalism tracer card (P01) ═══════════════════ */

// The first pool landing of a game: the open pool card record, or null when the game ends before any pilgrim lands
// on a question space with a pool card left. Fixed cards are closed with CONTINUE and the turn is passed with NEXT.
function firstPoolLanding(numP, seed, pool) {
  let s = reducer(initialState(), { type: 'START', numP, seed, pool });
  for (let step = 0; step < 2000 && s.phase === 'play'; step += 1) {
    if (s.ts === 'draw') s = reducer(s, { type: 'DRAW' });
    else if (s.ts === 'question') {
      if (s.question.kind === 'pool') return s.question;
      s = reducer(s, { type: 'CONTINUE' });
    } else s = reducer(s, { type: 'NEXT' });
  }
  return null;
}

// The HTML of a view with React's text-node markers removed and its entities decoded, tags kept.
const decoded = (html) =>
  html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const NOOP = () => {};
const poolView = (over) =>
  decoded(
    renderToString(
      createElement(QuestionView, {
        at: 5,
        card: POOL[0],
        kind: 'pool',
        translation: 'bsb',
        again: false,
        shortcut: false,
        revealed: false,
        deeperOpen: false,
        onReveal: NOOP,
        onToggleDeeper: NOOP,
        onContinue: NOOP,
        quiz: true,
        order: [2, 0, 1],
        pick: null,
        result: null,
        ...over,
      }),
    ),
  );

describe('the fatalism tracer card (P01)', () => {
  const sizes = [
    { size: POOL.length, core: Math.min(POOL_CORE, POOL.length) },
    { size: 40, core: POOL_CORE },
  ];

  it('is POOL[0], and the first pool landing of 50 seeded games with 2 to 4 pilgrims deals it', () => {
    expect(POOL[0].id).toBe('pool.fatalism');
    for (const pool of sizes) {
      let landed = 0;
      for (let seed = 1; seed <= 50; seed += 1) {
        const numP = 2 + (seed % 3);
        const q = firstPoolLanding(numP, seed, pool);
        if (q === null) continue;
        landed += 1;
        expect(q, `seed ${seed}, ${numP} pilgrims, pool ${pool.size}`).toMatchObject({ kind: 'pool', pid: 0, again: false });
      }
      expect(landed, `pool ${pool.size}: games that reached a pool landing`).toBeGreaterThanOrEqual(45);
    }
  });

  it('renders the prompt and its three options in the stored order, with no quip, while the pilgrim picks', () => {
    const html = poolView({});
    const card = POOL[0];
    expect(html).toContain(card.question);
    expect(html).toContain(QUIZ_UI.prompt);
    const at = [2, 0, 1].map((src) => html.indexOf(card.quiz.options[src].text));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect(at).toEqual([...at].sort((a, b) => a - b));
    expect(html).not.toContain(card.quip);
    expect(html).not.toContain(card.answer);
    expect(html).toContain('data-card-state="pick"');
  });

  it('reveals the right option with the quip, both labels, both notes with their citations, and one Your pick', () => {
    const html = poolView({ result: 'correct', pick: 1 });
    const card = POOL[0];
    const blocks = html.split('<li').slice(1);
    expect(blocks).toHaveLength(3);
    // The right block is the one tagged as the answer (D-15); the old right-answer heading is no longer on the card.
    const right = blocks.filter((b) => b.includes('data-tag="answer"'));
    expect(right).toHaveLength(1);
    expect(right[0]).toContain(QUIZ_UI.tags.answer);
    expect(right[0]).toContain(card.quiz.options[0].text);
    expect(right[0]).toContain(card.quip);
    expect(card.quiz.options[1].label).toBe('Fatalism');
    expect(card.quiz.options[2].label).toBe('Author of sin');
    expect(html).toContain(card.quiz.options[1].label);
    expect(html).toContain(card.quiz.options[2].label);
    for (const opt of [card.quiz.options[1], card.quiz.options[2]]) {
      const cites = opt.note.filter((x) => typeof x !== 'string');
      expect(cites.length).toBeGreaterThan(0);
      for (const seg of cites) expect(html).toContain('(' + cardCiteLabel(seg.cite) + ')');
    }
    expect(html.split(QUIZ_UI.yourPick)).toHaveLength(2);
    expect(html).toContain(card.answer);
  });

  it('differs from every fixed card in question, quip and plain answer, and its verse block is not the providence card verse', () => {
    const p = POOL[0];
    for (const [k, q] of Object.entries(QUESTIONS)) {
      expect(normalize(p.question), `space ${k} question`).not.toBe(normalize(q.question));
      expect(normalize(p.quip), `space ${k} quip`).not.toBe(normalize(q.quip));
      expect(normalize(p.answer), `space ${k} answer`).not.toBe(normalize(q.answer));
    }
    expect(p.deeper.verse).toBe('bsb-philippians-2-13');
    expect(p.deeper.verse).not.toBe(QUESTIONS[103].deeper.verse);
  });
});

/* ═══════════════════ the core set (QST-03, D-04) ═══════════════════ */

// The pool ids dealt on each pool landing of one game, in order, until the game ends or `limit` landings are seen.
function poolLandingOrder(numP, seed, pool, limit = 4) {
  const seen = [];
  let s = reducer(initialState(), { type: 'START', numP, seed, pool });
  for (let step = 0; step < 2000 && s.phase === 'play' && seen.length < limit; step += 1) {
    if (s.ts === 'draw') s = reducer(s, { type: 'DRAW' });
    else if (s.ts === 'question') {
      if (s.question.kind === 'pool') seen.push(s.question.pid);
      s = reducer(s, { type: 'CONTINUE' });
    } else s = reducer(s, { type: 'NEXT' });
  }
  return seen;
}

// The sources a card's Go deeper body rests on, as "src loc" strings (quotations and bare citations alike).
function deeperSections(card) {
  const out = new Set();
  for (const para of card.deeper.body) {
    for (const seg of para) {
      if (typeof seg === 'string') continue;
      const rec = CITES[seg.quote ?? seg.cite];
      out.add(`${rec.src} ${rec.loc}`);
    }
  }
  return out;
}

describe('the core set (QST-03, D-04)', () => {
  const coreIds = POOL_IDS.slice(0, POOL_CORE);

  it('the first POOL_CORE pool cards are the line-up core rows in order, with the fatalism card first', () => {
    expect(coreIds).toEqual(['pool.fatalism', 'pool.pray-for-others', 'pool.share-the-gospel', 'pool.know-chosen']);
    expect(POOL.slice(0, POOL_CORE).map((p) => p.id)).toEqual(coreIds);
    expect(POOL[0].id).toBe('pool.fatalism');
  });

  for (const [id, space] of Object.entries(CORE_COUNTERPARTS)) {
    describe(`${id} beside the fixed card on space ${space}`, () => {
      const card = POOL.find((p) => p.id === id);
      const fixed = QUESTIONS[space];

      it('both records exist', () => {
        expect(card, id).toBeDefined();
        expect(fixed, `space ${space}`).toBeDefined();
      });

      it('asks a different question, with a different quip and plain answer', () => {
        expect(normalize(card.question)).not.toBe(normalize(fixed.question));
        expect(normalize(card.quip)).not.toBe(normalize(fixed.quip));
        expect(normalize(card.answer)).not.toBe(normalize(fixed.answer));
      });

      it('uses a different verse block', () => {
        expect(card.deeper.verse).not.toBe(fixed.deeper.verse);
        expect(`${CITES[card.deeper.verse].src} ${CITES[card.deeper.verse].loc}`).not.toBe(`${CITES[fixed.deeper.verse].src} ${CITES[fixed.deeper.verse].loc}`);
      });

      it('rests its Go deeper layer on none of the sections the fixed card rests on', () => {
        const mine = deeperSections(card);
        const theirs = deeperSections(fixed);
        expect([...mine].filter((s) => theirs.has(s))).toEqual([]);
      });

      it('has no quiz option worded as an option of the fixed card, when the fixed card has a quiz', () => {
        if (fixed.quiz === undefined) return;
        const theirs = fixed.quiz.options.map((o) => normalize(o.text));
        for (const o of card.quiz.options) expect(theirs, o.text).not.toContain(normalize(o.text));
      });
    });
  }

  it('the core sign-off batch prints exactly the three new core cards, each beside the counterpart the tests compare it with', () => {
    expect(BATCHES['p5-core'].pool).toEqual(coreIds.slice(1));
    expect(BATCHES['p5-core'].counterparts).toEqual(CORE_COUNTERPARTS);
  });

  it('every WARM_POOL id that is in the pool has tone warm, and the assurance card is among them', () => {
    expect(WARM_POOL).toContain('pool.know-chosen');
    expect(POOL.find((p) => p.id === 'pool.know-chosen').tone).toBe('warm');
    for (const id of WARM_POOL) {
      const card = POOL.find((p) => p.id === id);
      if (card) expect(card.tone, id).toBe('warm');
    }
  });

  it('the warm assurance card keeps reprobation and hell out of its quip, answer and options, and points to a trusted person', () => {
    const card = POOL.find((p) => p.id === 'pool.know-chosen');
    const gated = [card.quip, card.answer, ...card.quiz.options.map((o) => o.text), ...card.quiz.options.slice(1).map((o) => o.note.filter((s) => typeof s === 'string').join(''))];
    for (const text of gated) expect(text, text).not.toMatch(/\b(reprobat\w*|hell|damn\w*|doom\w*|perish\w*|burn\w*|torment\w*|not chosen|not elect)\b/i);
    expect(normalize(card.answer)).toMatch(/talk with someone you trust/);
    expect(normalize(card.answer)).toContain('christ');
  });

  it('with the app pool, every game deals the fatalism card first and the other three core cards on the next three pool landings', () => {
    const pool = { size: POOL.length, core: POOL_CORE };
    const second = new Set();
    let full = 0;
    for (let seed = 1; seed <= 200; seed += 1) {
      const numP = 2 + (seed % 3);
      const order = poolLandingOrder(numP, seed, pool);
      if (order.length >= 1) expect(order[0], `seed ${seed}, ${numP} pilgrims`).toBe(0);
      if (order.length >= 2) second.add(order[1]);
      if (order.length === 4) {
        full += 1;
        expect([...order.slice(1)].sort(), `seed ${seed}, ${numP} pilgrims`).toEqual([1, 2, 3]);
      } else {
        for (const pid of order.slice(1)) expect([1, 2, 3], `seed ${seed}`).toContain(pid);
      }
    }
    expect(full).toBeGreaterThan(150);
    expect([...second].sort()).toEqual([1, 2, 3]);
  });

  it('with a pool of 40 and a core of 4, the same order holds', () => {
    for (let seed = 1; seed <= 60; seed += 1) {
      const order = poolLandingOrder(2 + (seed % 3), seed, { size: 40, core: POOL_CORE });
      if (order.length >= 1) expect(order[0]).toBe(0);
      if (order.length === 4) expect([...order.slice(1)].sort()).toEqual([1, 2, 3]);
    }
  });
});

// Plan 05-27: the release gates. The pool size is the approved line-up's number (src/test-utils/poolGate.js, the same
// value the exhaustion simulation in src/game/density.test.js starts its games at), the core set leads with the
// fatalism card, and every question record carries a valid three-option quiz that passes the shared verifier.
describe('release gates (QST-03, QST-04, QUIZ-03)', () => {
  it('the pool holds at least POOL_SIZE_GATE cards', () => {
    expect(POOL.length).toBeGreaterThanOrEqual(POOL_SIZE_GATE);
  });

  it('the core set is four cards and the fatalism card is dealt first', () => {
    expect(POOL_CORE).toBe(4);
    expect(POOL[0].id).toBe('pool.fatalism');
    expect(POOL.slice(0, POOL_CORE).map((p) => p.id)).toEqual(['pool.fatalism', 'pool.pray-for-others', 'pool.share-the-gospel', 'pool.know-chosen']);
  });

  it('all 18 fixed cards and every pool card carry a quiz that passes the verifier', () => {
    expect(QUIZ_READY).toHaveLength(18);
    expect(quizOffenders(QUESTIONS, CITES, POOL, { fixedRequired: QUIZ_READY })).toEqual([]);
  });

  it('every pool record has a quiz of three options', () => {
    for (const card of POOL) expect(card.quiz?.options, card.id).toHaveLength(3);
  });
});
