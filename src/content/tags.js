// The answer tags (Phase 6.1, D-15, D-16). Data only: this module imports nothing, and game modules never import it.
// Every revealed quiz option wears one of five tags, derived from the option's own fields and never stored on the
// right answer or on a tradition. A wrong option is a Named heresy or a Named error only when it carries a tag, a
// name and a citation; anything less is a Common error. Check V12 (src/test-utils/verify.js) proves the sources.

// The five tag words, also the data-tag values on a revealed row.
export const TAGS = ['answer', 'heresy', 'error', 'common', 'tradition'];

// The tag of one quiz option record.
//   no kind          -> 'answer'    (the right option is { text } only)
//   kind 'tradition' -> 'tradition' (whatever else the record carries; a tradition is never called a heresy or an error)
//   kind 'error'     -> 'heresy' or 'error' when tag says so, the name is a non-empty string and cite is a non-empty
//                       string; otherwise 'common'
// Anything that is not a record is 'common', so a malformed option never reads as the right answer.
export function tagOf(option) {
  if (option === null || typeof option !== 'object' || Array.isArray(option)) return 'common';
  if (option.kind === undefined) return 'answer';
  if (option.kind === 'tradition') return 'tradition';
  if (option.kind !== 'error') return 'common';
  const named = typeof option.name === 'string' && option.name.trim().length > 0 && typeof option.cite === 'string' && option.cite.length > 0;
  if (named && (option.tag === 'heresy' || option.tag === 'error')) return option.tag;
  return 'common';
}
