import { describe, it, expect } from 'vitest';
import { fileURLToPath } from 'node:url';
import { QUESTIONS, POOL } from './questions.js';
import { WAYSIDE, QUIZ_UI } from './copy.js';
import { loadSources } from '../test-utils/sources.js';
import { BATCHES, P5_DIR, buildBody, checkBatch, findPoolPreview, makeSourceView, poolCardSection, quizBlock } from '../../scripts/signoff.mjs';

// Review finding WR-03: a sign-off sheet is printed from the shipped data, and what the user approved must be what
// ships. This runs the same comparison as `node scripts/signoff.mjs <batch> --check` for every committed sheet, so
// npm test (and with it the deploy) fails when a signed-off sheet no longer matches the text it was printed from.
// It also covers the Phase 5 printing: pool cards, quiz options, their sources and their reading scores.

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PHASE_4_SHEETS = ['tracer', 'traps', 'characters', 'places'];

// A pool record with a quiz, built here from card 103 (never added to QUESTIONS or POOL).
function sheetClone() {
  const card = structuredClone(QUESTIONS[103]);
  card.id = 'pool.sheet-clone';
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

const view = makeSourceView(loadSources(ROOT));
const text = (lines) => lines.join('\n');

describe('every committed sign-off sheet matches the shipped data (WR-03)', () => {
  it('each sheet that exists is up to date, and the four Phase 4 sheets are among them', () => {
    const results = Object.keys(BATCHES).map((name) => [name, checkBatch(name)]);
    const checked = results.filter(([, status]) => status !== 'missing');
    expect(checked.length).toBeGreaterThanOrEqual(4);
    expect(checked.map(([name]) => name)).toEqual(expect.arrayContaining(PHASE_4_SHEETS));
    expect(checked.filter(([, status]) => status !== 'ok')).toEqual([]);
  }, 120000);

  it('a name that is not a batch is reported as unknown', () => {
    expect(checkBatch('no-such-batch')).toBe('unknown batch');
  });

  it('every batch names its sheet file and the sheets sit in a phase folder', () => {
    for (const [name, batch] of Object.entries(BATCHES)) {
      expect(typeof batch.file, name).toBe('string');
      expect(batch.file.endsWith('.md'), name).toBe(true);
    }
    expect(P5_DIR.replace(/\\/g, '/')).toContain('.planning/phases/05-a-question-every-third-draw');
  });
});

describe('a pool card and its quiz options print on a Phase 5 sheet', () => {
  const card = sheetClone();
  const lines = poolCardSection(1, card, view);
  const all = text(lines);

  it('the card is headed by the wayside name and its id, and its first view shows the ? and the wayside name', () => {
    expect(lines[0]).toBe(`## Card 1: ${WAYSIDE.name} (pool.sheet-clone)`);
    expect(all).toContain(`- Space: ? ${WAYSIDE.name}`);
    expect(all).toContain(`- Question: ${card.question}`);
  });

  it('a pool card has no repeat landing and no shortcut line', () => {
    expect(all).not.toContain('Repeat landing');
    expect(all).not.toContain('Above Continue');
  });

  it('the quiz options print in authored order with their role, label, tradition and text', () => {
    expect(all).toContain('### Quiz options (authored order; the game shuffles the order shown)');
    expect(all).toContain('**Option 1. Right answer**');
    expect(all).toContain('**Option 2. Wrong, error: Fatalism**');
    expect(all).toContain('**Option 3. Wrong, tradition: arminian**');
    for (const option of card.quiz.options) expect(all).toContain(`- Text: ${option.text}`);
    expect(all.indexOf('Option 1.')).toBeLessThan(all.indexOf('Option 2.'));
    expect(all.indexOf('Option 2.')).toBeLessThan(all.indexOf('Option 3.'));
  });

  it('each wrong option prints its note as players read it, beside the full cited section', () => {
    const block = text(quizBlock(card, view));
    expect(block).toContain('- Note, as players read it: Fatalism says what will be will be');
    expect(block).toContain('| What the note says | The section it quotes or cites, in full |');
    expect(block).toContain('**WCF 3.6** (');
    expect(block).toContain('foreordained all the means thereunto');
    expect(block).toContain('**Remonstrance Art. IV** (');
    expect(block).toContain('it is not irresistible');
  });

  it('a reading score prints for each option text and each note', () => {
    const block = text(quizBlock(card, view));
    expect(block.match(/- Reading level of the text: grade -?\d+\.\d\. Limit 8\.0\. Exception: none\./g)).toHaveLength(3);
    expect(block.match(/- Reading level of the note: grade -?\d+\.\d\. Limit 8\.0\. Exception: none\./g)).toHaveLength(2);
  });

  it('an exception on a quiz field prints beside its score', () => {
    const doctored = sheetClone();
    doctored.exceptions = { readability: { 'quiz.1.note': { allow: 9.4, why: 'long domain words', approvedOn: '2026-10-18' } } };
    expect(text(quizBlock(doctored, view))).toContain('Exception: allow 9.4, because "long domain words", approved 2026-10-18.');
  });

  it('the automatic checks include the quiz row, and it passes on a clean record', () => {
    expect(all).toContain('- Quiz options: pass.');
    expect(all).toContain('- Record shape: pass.');
    expect(all).toContain('- Reading level: pass.');
  });

  it('the pick view and the reveal after a right answer print with the prompt, the pass label and each block', () => {
    expect(all).toContain('### Pick view (Quiz mode on)');
    expect(all).toContain('authored order');
    expect(all).toContain(`- Prompt: ${QUIZ_UI.prompt}`);
    expect(all).toContain(`[${QUIZ_UI.pass}]`);
    expect(all).toContain('### Reveal after a right answer (Quiz mode on)');
    expect(all).toContain(`- Result line: ${QUIZ_UI.result.correct}`);
    expect(all).toContain(`[check mark] ${QUIZ_UI.correct} [${QUIZ_UI.yourPick}]`);
    expect(all).toContain('- Heading: Fatalism');
    expect(all).toContain(`- Heading: ${QUIZ_UI.notReformed}`);
    expect(all.indexOf('### Pick view')).toBeGreaterThan(all.indexOf('**After "Go deeper"**'));
    expect(all.indexOf('### Pick view')).toBeLessThan(all.indexOf('### Reading level'));
  });

  it('the shipped fatalism card prints the order and the continue note of its preview game, the same each time', () => {
    const real = text(poolCardSection(1, POOL[0], view));
    expect(real).toContain('in the order the game shows at the landing in "Preview locally"');
    expect(real).toMatch(/- Footer note above Continue, for this landing: Continue, and your pilgrim moves ahead [12] spaces?, to space \d+\./);
    expect(text(poolCardSection(1, POOL[0], view))).toBe(real);
  });

  it('a Phase 4 sheet prints no pick or reveal view', () => {
    expect(buildBody(BATCHES.tracer)).not.toContain('Pick view');
  });

  it('a card with no quiz prints a marker rather than failing', () => {
    // Every shipped fixed card has a quiz, so the card with none is a copy with the quiz taken off.
    const { quiz, ...phase4 } = structuredClone(QUESTIONS[103]);
    expect(text(quizBlock(phase4, view))).toContain('[MISSING: this card has no quiz]');
  });

  it('a broken quiz shows as a failing check on the sheet', () => {
    const broken = sheetClone();
    broken.quiz.options.pop();
    expect(text(poolCardSection(1, broken, view))).toContain('- Quiz options: FAILS: pool pool.sheet-clone quiz: has 2 options, it needs exactly 3.');
  });
});

describe('a Phase 5 sheet is built from a batch that names pool ids or quiz spaces', () => {
  const batch = (extra) => ({ n: 9, name: 'p5-test', phase: 5, file: 'x.md', title: 'x', questions: ['Q1. Keep the wording?'], defaults: 'keep the wording (Q1)', ...extra });
  const withQuiz = () => {
    const questions = structuredClone(QUESTIONS);
    questions[103].quiz = sheetClone().quiz;
    return questions;
  };

  it('a pool batch prints each pool card, the intro, the reading-score caveat and a preview', () => {
    const body = buildBody(batch({ pool: ['pool.sheet-clone'] }), { pool: [sheetClone()] });
    expect(body).toContain(`${WAYSIDE.name} (pool.sheet-clone)`);
    expect(body).toContain(`## Card 1: ${WAYSIDE.name} (pool.sheet-clone)`);
    expect(body).toContain('Nothing has been pushed (D-01)');
    expect(body).toContain('known to undercount syllables (review WR-04)');
    expect(body).toContain('The three quiz options');
    expect(body).toContain('## Preview locally');
    expect(body).toContain('Keep "Quiz mode" off');
    expect(body).toMatch(/Open http:\/\/localhost:5173\/pilgrims-predestined-path\/\?seed=[2-9A-Z]{6}/);
  });

  it('a pool batch that names an id that is not in the pool is refused', () => {
    expect(() => buildBody(batch({ pool: ['pool.nope'] }), { pool: [sheetClone()] })).toThrow('no pool record with id pool.nope');
  });

  it('a pool batch with no core card says so instead of printing a preview link', () => {
    const pool = [1, 2, 3, 4, 5].map((n) => ({ ...sheetClone(), id: `pool.clone-${'abcde'[n - 1]}` }));
    const body = buildBody(batch({ pool: ['pool.clone-e'] }), { pool });
    expect(body).toContain('the rest are dealt in each game');
    expect(body).not.toContain('?seed=');
  });

  it('the pool preview finds a game that deals a core card, the same game each time', () => {
    const first = findPoolPreview(['pool.sheet-clone'], [sheetClone()]);
    expect(first).not.toBeNull();
    expect(first.id).toBe('pool.sheet-clone');
    expect(first.draws).toBeGreaterThan(0);
    expect(findPoolPreview(['pool.sheet-clone'], [sheetClone()])).toEqual(first);
    expect(findPoolPreview(['pool.sheet-clone'], [])).toBeNull();
  });

  it('a quizFor batch prints the name, the question and the quiz of each fixed space', () => {
    const body = buildBody(batch({ quizFor: [103] }), { questions: withQuiz() });
    expect(body).toContain('## Card 1: Sea of Providence (space 103)');
    expect(body).toContain(`- Question: ${QUESTIONS[103].question}`);
    expect(body).toContain('**Option 2. Wrong, error: Fatalism**');
    expect(body).toContain('- Quiz options: pass.');
  });

  it('a quizFor batch whose card has no quiz is refused', () => {
    const questions = structuredClone(QUESTIONS);
    delete questions[103].quiz;
    expect(() => buildBody(batch({ quizFor: [103] }), { questions })).toThrow('space 103 has no quiz to print');
  });

  it('a Phase 4 sheet prints no quiz block even when the card has a quiz, so the approved sheets never change', () => {
    const body = buildBody(BATCHES.tracer, { questions: withQuiz() });
    expect(body).not.toContain('Quiz options');
    expect(body).toContain('## Card 1: Sea of Providence (space 103)');
  });
});
