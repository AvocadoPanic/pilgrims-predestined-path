// Prints and checks the sign-off sheets for the question cards (Phase 4, D-15 and D-16).
//
//   node scripts/signoff.mjs <batch> [--check]
//
// A batch is a named set of spaces the user reviews together (see BATCHES). The sheet is printed from the
// modules the app ships, src/content/questions.js and src/content/copy.js, and from the pinned extracts under
// sources/, so what the user approves is what ships. With --check nothing is written: the sheet is rebuilt in
// memory and the script exits 1 with "out of date" when the committed sheet no longer matches the data.
//
// The generated body sits between the two markers below. The title above them and the reply and Status lines
// below them are written once, when the file is created, and are never rewritten.
//
// Built-ins and the repo's own modules only.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

import { QUESTIONS, CITES, citeLabel } from '../src/content/questions.js';
import { SPACE_TEXT, QUESTION_UI, SETUP, CARD, PLAY, PLAYER_NAMES } from '../src/content/copy.js';
import { SHORTCUT_IDX } from '../src/game/board.js';
import { reducer, initialState } from '../src/game/engine.js';
import { encodeSeed } from '../src/game/seedCode.js';
import { fold, loadSources, sectionOf } from '../src/test-utils/sources.js';
import { gradeRounded, READABILITY_MAX } from '../src/test-utils/readability.js';
import {
  shapeOffenders,
  readabilityOffenders,
  toneOffenders,
  fairnessOffenders,
  voiceOffenders,
  compareOffenders,
  quoteCountOffenders,
  retiredPhraseOffenders,
} from '../src/test-utils/contentRules.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PHASE_DIR = join(ROOT, '.planning', 'phases', '04-hard-questions-on-the-special-spaces');
export const MARK_START = '<!-- signoff:generated:start -->';
export const MARK_END = '<!-- signoff:generated:end -->';

const PREVIEW_URL = 'http://localhost:5173/pilgrims-predestined-path/';
const PREVIEW_SEEDS = 5000;

// The questions every sheet asks about the card behavior. Later batches add their own after these.
const CARD_QUESTIONS = [
  'Q1. Continue is one tap. One tap on Continue closes the card, makes the shortcut hop if the space has one, and passes the turn to the next pilgrim (UI-SPEC decision 1). Keep that, or change it to two taps (Continue, then Next Pilgrim)?',
  'Q2. Go deeper appears only after the answer is shown (UI-SPEC decision 2). Keep that?',
  'Q3. Comparison blocks sit inside Go deeper, under their own tradition label, after the Reformed explanation and before the Bible verse, on three cards: Martin Luther (42), Path of Election (85) and Castle of Rome (118) (UI-SPEC decision 3). This card has none. Keep that placement for those three?',
  'Q4. Citation style as printed on the card: WCF 5.3; Calvin, Institutes III.20.3 (Beveridge); Acts 27:31 (BSB). Keep that style, or change it?',
  'Q5. Any wording change on the card? Give the exact new wording for each line, or say none. If a line should score above grade 8.0, say so and give the reason, and it is recorded as an exception with the date you approve it.',
];

// The questions on the trap sheet. The card-behavior decisions (Q1 to Q4 of the tracer sheet) were settled when
// the tracer was approved, so this sheet asks only about what is new in this batch.
const TRAP_QUESTIONS = [
  "Q1. The Heidelberg Catechism is quoted from the English column of Schaff's parallel text (Creeds of Christendom, vol. III, 1877), and Schaff does not name its translator. The Canons of Dort are quoted from the English of the Reformed (Dutch) Church in America that Schaff appends, which holds only the positive articles. Keep both as they are, or name another public-domain translation to open first?",
  'Q2. The Dark Night of the Soul card credits John of the Cross by name, as a Spanish Carmelite friar of the 1500s who is not a Reformed writer (Go deeper, paragraph 4). Keep that credit line as worded?',
  'Q3. Any wording change on the three cards? These carry the heaviest questions in the game, so read each quip and plain answer as an anxious child or adult would hear it. Give the exact new wording for each line, or say none. If a line should score above grade 8.0, say so and give the reason, and it is recorded as an exception with the date you approve it.',
];

// A batch is { n, spaces, file, title, questions, defaults }. Later plans add characters and places.
export const BATCHES = {
  tracer: {
    n: 1,
    spaces: [103],
    file: '04-SIGNOFF-1-tracer.md',
    title: 'Phase 4 Sign-Off 1: the tracer card (Sea of Providence)',
    questions: CARD_QUESTIONS,
    defaults: 'keep all three card decisions (Q1 to Q3); keep the citation style (Q4); no wording change (Q5)',
  },
  traps: {
    n: 2,
    spaces: [35, 65, 98],
    file: '04-SIGNOFF-2-traps.md',
    title: 'Phase 4 Sign-Off 2: the trap cards (Slough of Despond, Dark Night of the Soul, Valley of the Shadow)',
    questions: TRAP_QUESTIONS,
    wordingQ: 'Q3',
    lastItem: '4. The answers to the three questions at the end. The card behavior and the citation style were settled when the tracer was approved and apply here unchanged.',
    defaults: "keep Schaff's English for the Heidelberg Catechism and the Canons of Dort (Q1); keep the John of the Cross credit line (Q2); no wording change on any of the three cards (Q3)",
  },
};

/* ═══════════════════ small helpers ═══════════════════ */

const oneLine = (s) => String(s).replace(/\s*\n\s*/g, ' ').trim();
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
const grade = (text) => gradeRounded(text).toFixed(1);

function spaceRecord(at) {
  return SPACE_TEXT.named[at] || SPACE_TEXT.dot[at] || SPACE_TEXT.shortcut[at] || SPACE_TEXT.landmark[at] || null;
}
const spaceName = (at) => (spaceRecord(at) ? oneLine(spaceRecord(at).name) : '#' + at);
const spaceIcon = (at) => spaceRecord(at)?.icon || '';

// A paragraph as players read it: strings as written, a quotation in straight quotes followed by its derived
// citation, a bare citation in parentheses. The same joining rules as the card.
function renderSegs(segs) {
  return segs
    .map((seg) => {
      if (typeof seg === 'string') return seg;
      const id = seg.quote !== undefined ? seg.quote : seg.cite;
      const rec = CITES[id];
      if (!rec) return `[MISSING CITE ${id}]`;
      const label = citeLabel(id);
      const tag = label ? `(${label})` : '';
      if (seg.quote !== undefined) return rec.quote ? `"${rec.quote}"` + (tag ? ' ' + tag : '') : tag;
      return tag;
    })
    .join('');
}

const idsOf = (segs) => segs.filter((s) => typeof s !== 'string').map((s) => (s.quote !== undefined ? s.quote : s.cite));

// The folded section text with each matched run of the quotation in bold.
function boldRuns(sectionText, quote) {
  const hay = fold(sectionText);
  const runs = fold(quote).split(/\s*\.\.\.\s*/).filter(Boolean);
  let out = '';
  let from = 0;
  for (const run of runs) {
    const at = hay.indexOf(run, from);
    if (at < 0) return `[QUOTE NOT FOUND: ${run}] ` + hay;
    out += hay.slice(from, at) + '**' + run + '**';
    from = at + run.length;
  }
  return out + hay.slice(from);
}

/* ═══════════════════ the sources beside the text ═══════════════════ */

function makeSourceView(sources) {
  // One entry for a cite id: its label, edition line, the full section text (quoted words in bold) and flags.
  function entry(id) {
    const rec = CITES[id];
    const reg = sources.registry[rec.src];
    const sec = sectionOf(sources, rec.src, rec.loc);
    if (!reg || !sec) return { text: `**${citeLabel(id)}**: NO STORED SECTION. Run npm run sources:refresh.`, flags: [] };
    const body = rec.quote ? boldRuns(sec.text, rec.quote) : fold(sec.text);
    const head = `**${citeLabel(id)}** (${oneLine(reg.edition)}; retrieved ${reg.retrievedOn}; section checked ${sec.checkedOn})`;
    const kind = rec.quote ? 'quoted words in bold' : 'cited as support; full section';
    return { text: `${head}, ${kind}: ${body}`, flags: Array.isArray(sec.flags) ? sec.flags : [] };
  }
  return { entry };
}

// A table of card text beside the full text of every section it cites or quotes (D-09).
function sourceTable(card, view, flagsOut) {
  const rows = [];
  const add = (left, ids) => {
    const seen = [];
    for (const id of ids) if (!seen.includes(id)) seen.push(id);
    if (seen.length === 0) {
      rows.push(`| ${cell(left)} | No source: plain wording. |`);
      return;
    }
    const parts = seen.map((id) => {
      const e = view.entry(id);
      e.flags.forEach((f) => flagsOut.add(`${citeLabel(id)}: ${f}`));
      return e.text;
    });
    rows.push(`| ${cell(left)} | ${cell(parts.join('\n\n'))} |`);
  };
  card.deeper.body.forEach((para) => add(renderSegs(para), idsOf(para)));
  if (card.compare) card.compare.body.forEach((para) => add(`[${QUESTION_UI.tradition[card.compare.tradition]}] ` + renderSegs(para), idsOf(para)));
  add(`[Bible verse block] ${CITES[card.deeper.verse].quote} [reference line: ${citeLabel(card.deeper.verse)}]`, [card.deeper.verse]);
  return ['| What the card says | The section it quotes or cites, in full |', '|---|---|', ...rows];
}

/* ═══════════════════ one card ═══════════════════ */

function exceptionLine(card, field) {
  const ex = card.exceptions?.readability?.[field];
  if (!ex) return 'none';
  return `allow ${Number(ex.allow).toFixed(1)}, because "${ex.why}", approved ${ex.approvedOn}`;
}

function checksFor(at, card) {
  const one = { [at]: card };
  return [
    ['Record shape', shapeOffenders(one, CITES)],
    ['Reading level', readabilityOffenders(one)],
    ['Tone, heavy-topic words and warm traps', toneOffenders(one)],
    ['Fairness (Catholic denylist)', fairnessOffenders(one)],
    ['Voice', voiceOffenders(one)],
    ['Comparison block', compareOffenders(one, CITES)],
    ['Quotations in Go deeper', quoteCountOffenders(one, CITES)],
    ['Retired phrases', retiredPhraseOffenders(one, CITES)],
  ];
}

function cardSection(number, at, view, wordingQ) {
  const card = QUESTIONS[at];
  if (!card) throw new Error(`no card record for space ${at}`);
  const name = spaceName(at);
  const icon = spaceIcon(at);
  const header = (icon ? icon + ' ' : '') + name;
  const L = [];
  L.push(`## Card ${number}: ${name} (space ${at})`);
  L.push('');
  L.push(`Voice: ${card.voice}. Tone: ${card.tone}. Record id: ${card.id}.`);
  L.push('');
  L.push('### How the card reads, as players see it');
  L.push('');
  const shortcut = Object.hasOwn(SHORTCUT_IDX, at) ? `Above Continue: ${QUESTION_UI.shortcutNote}` : null;
  L.push('**First view** (the first time any pilgrim lands here this game)');
  L.push('');
  L.push(`- Space: ${header}`);
  L.push(`- Frame label: ${QUESTION_UI.frame}`);
  L.push(`- Question: ${card.question}`);
  L.push(`- Quip: ${card.quip}`);
  L.push(`- Buttons: [${QUESTION_UI.showAnswer}] [${QUESTION_UI.continue}]`);
  if (shortcut) L.push(`- ${shortcut}`);
  L.push('');
  L.push(`**After "${QUESTION_UI.showAnswer}"**`);
  L.push('');
  L.push(`- Plain answer: ${card.answer}`);
  L.push(`- Buttons: [${QUESTION_UI.goDeeper}] [${QUESTION_UI.continue}]`);
  L.push('');
  L.push(`**After "${QUESTION_UI.goDeeper}"** (everything above stays; this opens below the buttons)`);
  L.push('');
  card.deeper.body.forEach((para, i) => L.push(`- Paragraph ${i + 1}: ${renderSegs(para)}`));
  if (card.compare) {
    L.push(`- ${QUESTION_UI.tradition[card.compare.tradition]}:`);
    card.compare.body.forEach((para, i) => L.push(`  - Paragraph ${i + 1}: ${renderSegs(para)}`));
  }
  L.push(`- Bible verse, the whole verse: ${CITES[card.deeper.verse].quote}`);
  L.push(`- Reference line under the verse: ${citeLabel(card.deeper.verse)}`);
  L.push(`- ${QUESTION_UI.talkItOver}: ${card.deeper.discuss}`);
  L.push(`- Buttons: [${QUESTION_UI.showLess}] [${QUESTION_UI.continue}]`);
  L.push('');
  L.push('**Repeat landing** (any later landing on this space in the same game, by any pilgrim)');
  L.push('');
  L.push(`- Space: ${header}; frame label; quip only: ${card.quip}`);
  L.push(`- Buttons: [${QUESTION_UI.showAnswerAgain}] [${QUESTION_UI.continue}]. The answer and Go deeper then open as above.`);
  L.push('');
  L.push('### Reading level (quip and plain answer, Flesch-Kincaid, rounded to one decimal)');
  L.push('');
  L.push(`- Quip: grade ${grade(card.quip)}. Limit ${READABILITY_MAX.toFixed(1)}. Exception: ${exceptionLine(card, 'quip')}.`);
  L.push(`- Plain answer: grade ${grade(card.answer)}. Limit ${READABILITY_MAX.toFixed(1)}. Exception: ${exceptionLine(card, 'answer')}.`);
  L.push('- Go deeper and the discussion prompt are not scored (D-17).');
  L.push(`- Short texts are noisy: a score of 7.9 is not safer than 8.1. If you want a line kept that scores above 8.0, say so in ${wordingQ} and it is recorded as an exception.`);
  L.push('');
  L.push('### Check the meaning: card text beside the section it quotes or cites');
  L.push('');
  L.push('Read each row. The left cell is what the card says; the right cell is the whole section it rests on, with any quoted words in bold. You are the check on whether the plain wording says what the section says (D-09). The build has already proved that every quotation is word for word.');
  L.push('');
  const flags = new Set();
  L.push(...sourceTable(card, view, flags));
  L.push('');
  L.push('### Flags and automatic checks');
  L.push('');
  const american = [...flags].filter((f) => f.endsWith('americanAlteration'));
  const noted = [...flags].filter((f) => !f.endsWith('americanAlteration'));
  L.push(`- American alteration flags: ${american.length ? american.join('; ') : 'none'}.`);
  L.push(`- Other section flags (information only): ${noted.length ? noted.join('; ') : 'none'}.`);
  const lexicon = [...toneOffenders({ [at]: card }), ...fairnessOffenders({ [at]: card })];
  L.push(`- Tone-lexicon hits (heavy-topic words, satire words, Catholic denylist): ${lexicon.length ? lexicon.join(' | ') : 'none'}.`);
  const tone = card.exceptions?.tone?.allow;
  L.push(`- Tone allowances you have approved on this card: ${Array.isArray(tone) && tone.length ? tone.map((a) => `"${a.word}" in the ${a.field} (${a.approvedOn})`).join('; ') : 'none'}.`);
  for (const [label, list] of checksFor(at, card)) {
    L.push(`- ${label}: ${list.length ? 'FAILS: ' + list.join(' | ') : 'pass'}.`);
  }
  return L;
}

/* ═══════════════════ the preview seed ═══════════════════ */

// Plays seeds 1 to PREVIEW_SEEDS for 2, 3 and 4 pilgrims through the real reducer and returns the game in which a
// batch space is first landed on in the fewest draws. Deterministic, so --check reproduces it.
export function findPreview(spaces) {
  let best = null;
  for (const numP of [2, 3, 4]) {
    for (let seed = 1; seed <= PREVIEW_SEEDS; seed++) {
      let s = reducer(initialState(), { type: 'START', numP, seed });
      let draws = 0;
      while (s.phase === 'play') {
        if (best && draws >= best.draws) break; // this game can no longer beat the fewest draws found
        if (s.ts === 'draw') {
          s = reducer(s, { type: 'DRAW' });
          draws += 1;
          if (s.ts === 'question' && spaces.includes(s.question.at)) {
            if (!best || draws < best.draws) best = { numP, seed, draws, space: s.question.at, pilgrim: s.cur };
            break;
          }
        } else if (s.ts === 'question') {
          s = reducer(s, { type: 'CONTINUE' });
        } else if (s.ts === 'next') {
          s = reducer(s, { type: 'NEXT' });
        } else {
          break;
        }
      }
    }
  }
  return best;
}

/* ═══════════════════ the sheet ═══════════════════ */

export function buildBody(batch) {
  const sources = loadSources(ROOT);
  const view = makeSourceView(sources);
  const L = [];
  const names = batch.spaces.map(spaceName);

  L.push(`Sheet ${batch.n}: ${names.join(', ')}. Printed by \`node scripts/signoff.mjs ${batchName(batch)}\` from \`src/content/questions.js\`, \`src/content/copy.js\` and the pinned extracts under \`sources/\`. Nothing has been pushed (D-18): the release comes once all 18 cards are signed off and the phase is verified, and it needs your separate go-ahead.`);
  L.push('');
  L.push('## What you are approving');
  L.push('');
  L.push('For each card below:');
  L.push('');
  L.push('1. The wording of every layer: the question, the quip, the plain answer, and Go deeper (its paragraphs, the Bible verse and the talk-it-over line).');
  L.push('2. That each paraphrase says what the section it cites says. The table under each card prints the whole of every cited section next to the sentence that relies on it, so you judge the meaning yourself. Nobody else has checked the meaning, and a model reading it would not count (D-09).');
  L.push('3. That each quotation is word for word. The build already proves this against the pinned edition; the matched words are in bold so you can see it.');
  L.push(batch.lastItem ?? '4. The card behavior and citation style in the questions at the end.');
  L.push('');
  L.push('The sheet is regenerated from the shipped data. `node scripts/signoff.mjs ' + batchName(batch) + ' --check` fails if this text no longer matches it, and it is run before every sign-off is offered.');
  L.push('');
  L.push('## How to answer');
  L.push('');
  L.push('Reply in chat with one of:');
  L.push('');
  L.push(`- \`approve\`: the card ships as written and the defaults stand: ${batch.defaults}.`);
  L.push('- `edit:` followed by the exact new wording for each line you want changed, and your answers to the questions.');
  L.push('');
  L.push('Edits are applied word for word to `src/content/questions.js` and must still pass `npm test`. A quotation that no longer matches its source is refused by the build and comes back to you. A line that scores above grade 8.0 needs an exception that you approve here; it is recorded on the card with your reason and the date.');
  L.push('');
  batch.spaces.forEach((at, i) => {
    L.push(...cardSection(i + 1, at, view, batch.wordingQ ?? 'Q5'));
    L.push('');
  });
  L.push('## Questions');
  L.push('');
  batch.questions.forEach((q) => {
    L.push(q);
    L.push('');
  });
  L.push(`Defaults if you reply \`approve\`: ${batch.defaults}.`);
  L.push('');
  L.push('## Preview locally');
  L.push('');
  const p = findPreview(batch.spaces);
  if (!p) {
    L.push(`No game with seeds 1 to ${PREVIEW_SEEDS} landed on these spaces, so there is no preview link. Run \`npm run dev\` and play until a pilgrim lands on one.`);
  } else {
    const code = encodeSeed(p.seed);
    L.push(`Of the games with seeds 1 to ${PREVIEW_SEEDS} for 2, 3 and 4 pilgrims, this one reaches ${spaceName(p.space)} (space ${p.space}) in the fewest draws. It is fixed, so it is the same each time this sheet is printed.`);
    L.push('');
    L.push('1. In the project folder run `npm run dev`.');
    L.push(`2. Open ${PREVIEW_URL}?seed=${code}`);
    L.push(`3. Choose ${p.numP} pilgrims and tap "${SETUP.start}". The setup screen says "${SETUP.replaying(code)}".`);
    L.push(`4. Tap "${CARD.draw}" ${p.draws} time${p.draws === 1 ? '' : 's'}, tapping "${PLAY.next}" after each draw that does not open a card. Draw number ${p.draws} (${PLAYER_NAMES[p.pilgrim]}) lands on ${spaceName(p.space)} and opens this card. A card that opens before then closes with "${QUESTION_UI.continue}", which also passes the turn; until the other cards are written, those spaces open only their name and "${QUESTION_UI.continue}".`);
    L.push(`5. Deck code ${code}, ${p.numP} pilgrims, draw ${p.draws}.`);
  }
  return L.join('\n');
}

const batchName = (batch) => Object.keys(BATCHES).find((k) => BATCHES[k] === batch);

/* ═══════════════════ files ═══════════════════ */

const lf = (s) => String(s).replace(/\r\n/g, '\n');

function sheetPath(batch) {
  return join(PHASE_DIR, batch.file);
}

// The text between the markers, or null when the file has no markers.
function regionOf(text) {
  const a = text.indexOf(MARK_START);
  const b = text.indexOf(MARK_END);
  if (a < 0 || b < a) return null;
  return { before: text.slice(0, a + MARK_START.length), region: text.slice(a + MARK_START.length, b), after: text.slice(b) };
}

function freshFile(batch, body) {
  return `# ${batch.title}\n\n${MARK_START}\n${body}\n${MARK_END}\n\n## Your reply\n\nStatus: awaiting sign-off\n`;
}

export function run(argv) {
  const args = argv.filter((a) => !a.startsWith('--'));
  const check = argv.includes('--check');
  const name = args[0];
  if (!name) {
    console.error(`usage: node scripts/signoff.mjs <${Object.keys(BATCHES).join('|')}> [--check]`);
    return 2;
  }
  const batch = Object.hasOwn(BATCHES, name) ? BATCHES[name] : null;
  if (!batch) {
    console.error(`unknown batch "${name}". Defined: ${Object.keys(BATCHES).join(', ')}. Later plans add traps, characters and places.`);
    return 2;
  }
  const body = buildBody(batch);
  const file = sheetPath(batch);

  if (check) {
    if (!existsSync(file)) {
      console.error(`out of date: ${batch.file} does not exist. Run node scripts/signoff.mjs ${name}`);
      return 1;
    }
    const parts = regionOf(lf(readFileSync(file, 'utf8')));
    if (!parts) {
      console.error(`out of date: ${batch.file} has no generated markers. Run node scripts/signoff.mjs ${name}`);
      return 1;
    }
    if (parts.region !== `\n${body}\n`) {
      console.error(`out of date: ${batch.file} no longer matches the shipped data. Run node scripts/signoff.mjs ${name}`);
      return 1;
    }
    console.log(`up to date: ${batch.file}`);
    return 0;
  }

  if (!existsSync(file)) {
    writeFileSync(file, freshFile(batch, body), 'utf8');
    console.log(`created ${batch.file}`);
    return 0;
  }
  const parts = regionOf(lf(readFileSync(file, 'utf8')));
  if (!parts) {
    console.error(`${batch.file} exists but has no generated markers; refusing to overwrite it.`);
    return 1;
  }
  writeFileSync(file, `${parts.before}\n${body}\n${parts.after}`, 'utf8');
  console.log(`updated the generated region of ${batch.file}`);
  return 0;
}

// Run only as a command, never when another module imports it. Paths are compared as the OS spells them.
const samePath = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);
if (process.argv[1] && samePath(resolve(process.argv[1]), resolve(fileURLToPath(import.meta.url)))) {
  process.exitCode = run(process.argv.slice(2));
}
