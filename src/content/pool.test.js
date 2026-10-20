import { describe, it, expect } from 'vitest';
import { fileURLToPath } from 'node:url';
import { QUESTIONS, CITES, POOL, SOURCES } from './questions.js';
import { SETUP, ANCHORS } from './copy.js';
import { loadSources } from '../test-utils/sources.js';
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
export const POOL_IDS = [];

// The fixed spaces whose card must carry a quiz. Plans 05-12 and 05-13 grow this until all 18 are listed.
export const QUIZ_READY = [];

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
    for (const [name, rule] of Object.entries(RULES)) {
      expect(rule({}, CITES, [poolClone()]), name).toEqual([]);
    }
  });

  for (const [id, check] of Object.entries(VERIFY_CHECKS)) {
    it(`${id} ${check.name} finds nothing wrong with a context whose pool holds the clone`, () => {
      expect(check(ctxFor([poolClone()]))).toEqual([]);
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
