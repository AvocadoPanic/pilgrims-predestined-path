import { describe, it, expect } from 'vitest';
import { DIFFERENCES } from './copy.js';
import { TRANSLATION_IDS, TRANSLATIONS, verseText } from './translations.js';

/* "Where translations differ" (Phase 7, BIB-06, D-10, D-11, D-21).
   Each difference note names the phrase that BSB, KJV and NET use for one key word of a verse. The claim is checkable, so
   this test proves every phrase against the verse text that ships in the stores: a phrase that is not in the stored verse
   fails the build, and the fix is to correct the stored text or the note, never to relax this test.
   Failure messages name the reference, the translation id and the phrase only. They never print a verse. */

const ABBR_TO_ID = Object.fromEntries(TRANSLATION_IDS.map((id) => [TRANSLATIONS[id].abbr, id]));
const ABBRS = TRANSLATION_IDS.map((id) => TRANSLATIONS[id].abbr);

// Reports, by reference, translation id and phrase only, every group that cannot be proved against the stores.
function phraseOffenders(notes) {
  const out = [];
  for (const note of notes) {
    for (const g of note.groups) {
      for (const abbr of g.abbrs) {
        const id = ABBR_TO_ID[abbr];
        if (id === undefined) {
          out.push(`${note.ref}: "${abbr}" is not a translation in the registry`);
          continue;
        }
        const text = verseText(id, note.ref);
        if (text === null) out.push(`${note.ref}: ${id} has no stored text`);
        else if (!text.toLowerCase().includes(g.phrase.toLowerCase())) out.push(`${note.ref}: "${g.phrase}" is not in the ${id} text`);
      }
    }
  }
  return out;
}

describe('the Acts 13:48 note (BIB-06, D-10)', () => {
  const note = DIFFERENCES.notes.find((n) => n.ref === 'Acts 13:48');

  it('exists and reads exactly as approved, with the linked designation after the NET group', () => {
    expect(note).toBeDefined();
    expect(DIFFERENCES.line(note)).toBe('Acts 13:48: "appointed" in BSB and NET (NET); "ordained" in KJV.');
  });

  it('maps every abbreviation to a registry id and partitions the three ids', () => {
    const ids = note.groups.flatMap((g) => g.abbrs.map((a) => ABBR_TO_ID[a]));
    expect(ids.every((id) => id !== undefined)).toBe(true);
    expect([...ids].sort()).toEqual([...TRANSLATION_IDS].sort());
  });

  it('each phrase is in the stored verse of every member', () => {
    expect(phraseOffenders([note])).toEqual([]);
  });
});

describe('the phrase check can fail (doctored note)', () => {
  it('reports a phrase that is not in the stored verse, by reference, translation and phrase only', () => {
    const bad = { ref: 'Acts 13:48', groups: [{ phrase: 'foreordained', abbrs: ['BSB', 'KJV'] }, { phrase: 'ordained', abbrs: ['NET'] }] };
    expect(phraseOffenders([bad])).toEqual([
      'Acts 13:48: "foreordained" is not in the bsb text',
      'Acts 13:48: "foreordained" is not in the kjv text',
      'Acts 13:48: "ordained" is not in the net text',
    ]);
  });
});
