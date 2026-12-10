import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TAGS, tagOf } from './tags.js';
import { QUESTIONS, POOL, CITES } from './questions.js';
import { QUIZ_UI } from './copy.js';

// D-15 and D-16: every quiz option has one of five tags, derived from the option's own fields. A named tag needs a
// name and a cite; the right answer and a tradition never carry one.

const named = (over) => ({ text: 'A wrong answer.', kind: 'error', label: 'Some label', note: ['A note.'], tag: 'heresy', name: 'Pelagianism', cite: 'dort-III/IV.10-pelagius', ...over });

describe('tagOf (D-15)', () => {
  it('lists the five tag words, the same keys as the copy labels', () => {
    expect(TAGS).toEqual(['answer', 'heresy', 'error', 'common', 'tradition']);
    expect(Object.keys(QUIZ_UI.tags)).toEqual(TAGS);
  });

  it('reads an option with no kind as the answer', () => {
    expect(tagOf({ text: 'The right one.' })).toBe('answer');
  });

  it('reads a tradition option as Another tradition whatever else it carries, so a tradition is never a heresy or an error', () => {
    expect(tagOf({ text: 'x', kind: 'tradition', tradition: 'arminian', note: ['n'] })).toBe('tradition');
    expect(tagOf({ text: 'x', kind: 'tradition', tradition: 'arminian', note: ['n'], tag: 'heresy', name: 'Arminianism', cite: 'remon-4-resist' })).toBe('tradition');
    expect(tagOf({ text: 'x', kind: 'tradition', tradition: 'catholic', tag: 'error', name: 'Anything', nameIn: 'Anything', cite: 'trent-1' })).toBe('tradition');
  });

  it('reads an error option with a tag, a name and a cite as a Named heresy or a Named error', () => {
    expect(tagOf(named({ tag: 'heresy' }))).toBe('heresy');
    expect(tagOf(named({ tag: 'error', name: 'Fatalism', cite: 'wcf-5.3' }))).toBe('error');
    expect(tagOf(named({ nameIn: 'Pelagius' }))).toBe('heresy');
  });

  it('reads an error option with anything missing as a Common error', () => {
    const { cite, ...noCite } = named();
    const { name, ...noName } = named();
    const { tag, ...noTag } = named();
    expect(tagOf(noCite)).toBe('common');
    expect(tagOf(noName)).toBe('common');
    expect(tagOf(noTag)).toBe('common');
    expect(tagOf(named({ name: '   ' }))).toBe('common');
    expect(tagOf(named({ cite: '' }))).toBe('common');
    expect(tagOf(named({ tag: 'schism' }))).toBe('common');
    expect(tagOf({ text: 'x', kind: 'error', label: 'Fatalism', note: ['n'] })).toBe('common');
  });

  it('never reads a malformed option as the answer', () => {
    for (const bad of [null, undefined, 'text', 7, [], { text: 'x', kind: 'other' }]) expect(tagOf(bad), JSON.stringify(bad)).toBe('common');
  });

  it('imports nothing, like copy.js and questions.js', () => {
    const src = readFileSync(fileURLToPath(new URL('./tags.js', import.meta.url)), 'utf8');
    expect(/^\s*import\s/m.test(src)).toBe(false);
    expect(/\bimport\s*\(/.test(src)).toBe(false);
  });
});

describe('the tag invariant over every quiz card (D-15, D-16, ACC-08)', () => {
  // 18 fixed cards and 40 pool cards carry a quiz. A change in this count means a card was added or lost; update it
  // with the data, never to make the test pass.
  const BLOCKS = [...Object.entries(QUESTIONS).map(([k, c]) => ({ key: `space ${k}`, card: c })), ...POOL.map((c, i) => ({ key: `pool ${c.id ?? i}`, card: c }))].filter((b) => b.card.quiz !== undefined);

  it('covers 58 quiz blocks: 18 fixed and 40 pool', () => {
    expect(BLOCKS).toHaveLength(58);
    expect(BLOCKS.filter((b) => b.key.startsWith('space '))).toHaveLength(18);
    expect(BLOCKS.filter((b) => b.key.startsWith('pool '))).toHaveLength(40);
  });

  it('gives every block three options with exactly one answer, and it is the first', () => {
    for (const { key, card } of BLOCKS) {
      const tags = card.quiz.options.map(tagOf);
      expect(tags, key).toHaveLength(3);
      expect(tags.every((t) => TAGS.includes(t)), key).toBe(true);
      expect(tags.filter((t) => t === 'answer'), key).toHaveLength(1);
      expect(tags[0], key).toBe('answer');
    }
  });

  it('maps every wrong option to exactly one tag, and no tradition option to heresy or error', () => {
    for (const { key, card } of BLOCKS) {
      card.quiz.options.forEach((option, i) => {
        const tag = tagOf(option);
        if (option.kind === 'tradition') expect(tag, `${key} option ${i}`).toBe('tradition');
        else if (i > 0) expect(['heresy', 'error', 'common'], `${key} option ${i}`).toContain(tag);
        // The label a tradition option wears never says heresy or error.
        if (tag === 'tradition') expect(QUIZ_UI.tags[tag], `${key} option ${i}`).not.toMatch(/heresy|error/i);
      });
    }
  });

  it('gives every named option a name and a cite that resolves to a quote (the V12 source check, read directly)', () => {
    let named = 0;
    for (const { key, card } of BLOCKS) {
      card.quiz.options.forEach((option, i) => {
        if (tagOf(option) !== 'heresy' && tagOf(option) !== 'error') return;
        named += 1;
        expect(typeof option.name, `${key} option ${i}`).toBe('string');
        expect(typeof CITES[option.cite]?.quote, `${key} option ${i}`).toBe('string');
      });
    }
    expect(named).toBeGreaterThanOrEqual(1);
  });

  it('keeps the one Named heresy of this plan: Pelagianism on Brother Adam', () => {
    const option = QUESTIONS[8].quiz.options[2];
    expect(tagOf(option)).toBe('heresy');
    expect(option.label).toBe('No grace needed');
    expect(option.name).toBe('Pelagianism');
  });
});
