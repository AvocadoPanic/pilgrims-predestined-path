// Test support, not app source: the source scan skips src/test-utils, and the app never imports this file.
// The pure citation checks behind npm test (ACC-01 to ACC-03, QST-10). Every check takes one context
//   ctx = { cites, questions, pool, sources, registry, extracts, today, setup }
// questions is QUESTIONS (the fixed cards, keyed by space index) and pool is POOL (the pool cards, default []);
// every check reads both, and walks a card's quiz notes and option strings as well as its other layers.
// and returns a list of offender strings, empty when the content is clean. Each string names the check, the
// cite id (or source id, or card) and the reason. The list is sorted, so two runs can be compared line by
// line. A check never passes by checking nothing: empty input is itself an offender.
import { fold, matchQuote, parseAnchor, sectionOf } from './sources.js';
import { normalize } from './bannedPhrases.js';

const sorted = (list) => [...list].sort();
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const hasOwn = (o, k) => isObject(o) && Object.hasOwn(o, k);
const citeIds = (ctx) => Object.keys(isObject(ctx.cites) ? ctx.cites : {}).sort();
const hasQuote = (cite) => hasOwn(cite, 'quote');

function isIsoDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}

/* ═══════════════════ walking a card ═══════════════════ */

// Every paragraph of a card's Go deeper body, comparison body and quiz notes, as { where, segs }. A quiz note is
// one paragraph, at quiz.<i>.note.
function paragraphsOf(card) {
  const out = [];
  const take = (where, body) => {
    if (!Array.isArray(body)) return;
    body.forEach((segs, i) => out.push({ where: `${where}[${i}]`, segs: Array.isArray(segs) ? segs : [segs] }));
  };
  take('deeper.body', card?.deeper?.body);
  take('compare.body', card?.compare?.body);
  quizOptions(card).forEach(({ i, option }) => {
    if (Array.isArray(option.note)) out.push({ where: `quiz.${i}.note`, segs: option.note });
  });
  return out;
}

// The options of a card's quiz that are records, as { i, option }.
function quizOptions(card) {
  if (!Array.isArray(card?.quiz?.options)) return [];
  return card.quiz.options.map((option, i) => ({ i, option })).filter((o) => isObject(o.option));
}

// Every plain string a card shows: question, quip, answer, discussion prompt, the plain segments, and each quiz
// option text and error label (the plain segments of a note come with the paragraphs).
function plainStringsOf(card) {
  const out = [];
  const add = (where, v) => {
    if (typeof v === 'string') out.push({ where, text: v });
  };
  add('question', card?.question);
  add('quip', card?.quip);
  add('answer', card?.answer);
  add('deeper.discuss', card?.deeper?.discuss);
  for (const p of paragraphsOf(card)) p.segs.forEach((s, i) => add(`${p.where}.${i}`, s));
  quizOptions(card).forEach(({ i, option }) => {
    add(`quiz.${i}.text`, option.text);
    add(`quiz.${i}.label`, option.label);
    add(`quiz.${i}.name`, option.name);
  });
  return out;
}

// Every card the checks read, as { key, card }: the fixed cards by numeric key, then the pool cards in array order
// (keyed by id, or #index when the card has none). Messages read "card <key>".
function cardRecords(ctx) {
  const out = [];
  const questions = isObject(ctx.questions) ? ctx.questions : {};
  for (const k of Object.keys(questions).sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))) out.push({ key: k, card: questions[k] });
  (Array.isArray(ctx.pool) ? ctx.pool : []).forEach((card, i) => out.push({ key: typeof card?.id === 'string' ? card.id : `#${i}`, card }));
  return out;
}

// Cite ids that a card uses as its full-verse block.
function verseIds(ctx) {
  const ids = new Set();
  for (const { card } of cardRecords(ctx)) {
    const v = card?.deeper?.verse;
    if (typeof v === 'string') ids.add(v);
  }
  return ids;
}

/* ═══════════════════ V1: registry completeness ═══════════════════ */

const REGISTRY_FIELDS = ['work', 'edition', 'translator', 'year', 'rights', 'url', 'retrievedOn', 'rawSha256', 'rawBytes', 'extractor', 'label', 'suffix', 'fold', 'notes'];
const NON_EMPTY_STRING_FIELDS = ['work', 'edition', 'translator', 'rights', 'extractor'];

export function registryOffenders(ctx) {
  const out = [];
  const registry = isObject(ctx.registry) ? ctx.registry : {};
  const ids = citeIds(ctx);
  if (Object.keys(registry).length === 0) out.push('V1 registry: the registry has no entries');
  if (ids.length === 0) out.push('V1 cites: there are no citations to check');

  const used = new Set();
  for (const id of ids) {
    const c = ctx.cites[id];
    if (!isObject(c) || typeof c.src !== 'string' || !c.src || typeof c.loc !== 'string' || !c.loc) {
      out.push(`V1 ${id}: a cite needs a src and a loc`);
      continue;
    }
    used.add(c.src);
    if (!hasOwn(registry, c.src)) out.push(`V1 ${id}: source "${c.src}" has no registry entry`);
  }

  for (const src of sorted(used)) {
    const e = registry[src];
    if (!isObject(e)) continue;
    for (const f of REGISTRY_FIELDS) if (!hasOwn(e, f)) out.push(`V1 ${src}: registry field "${f}" is missing`);
    for (const f of NON_EMPTY_STRING_FIELDS) {
      if (hasOwn(e, f) && (typeof e[f] !== 'string' || !e[f].trim())) out.push(`V1 ${src}: registry field "${f}" is empty`);
    }
    if (hasOwn(e, 'notes') && typeof e.notes !== 'string') out.push(`V1 ${src}: registry field "notes" must be a string`);
    if (hasOwn(e, 'year') && !(Number.isInteger(e.year) && e.year > 0)) out.push(`V1 ${src}: registry year must be a positive whole number`);
    if (hasOwn(e, 'rights') && !['public-domain', 'copyrighted'].includes(e.rights)) out.push(`V1 ${src}: registry rights must be public-domain or copyrighted`);
    if (hasOwn(e, 'url') && !(typeof e.url === 'string' && e.url.startsWith('https://') && e.url.length > 'https://'.length)) {
      out.push(`V1 ${src}: registry url must start with https://`);
    }
    if (hasOwn(e, 'retrievedOn') && !isIsoDate(e.retrievedOn)) out.push(`V1 ${src}: retrievedOn is not an ISO date`);
    if (hasOwn(e, 'rawSha256') && !(typeof e.rawSha256 === 'string' && /^[0-9a-f]{64}$/.test(e.rawSha256))) out.push(`V1 ${src}: rawSha256 is not 64 hex characters`);
    if (hasOwn(e, 'rawBytes') && !(Number.isInteger(e.rawBytes) && e.rawBytes > 0)) out.push(`V1 ${src}: rawBytes must be a positive whole number`);
    if (hasOwn(e, 'fold') && e.fold !== 'fold-v1') out.push(`V1 ${src}: fold must be fold-v1`);
    const def = hasOwn(ctx.sources, src) ? ctx.sources[src] : undefined;
    if (!def) out.push(`V1 ${src}: SOURCES has no entry for this source`);
    else {
      if (hasOwn(e, 'label') && e.label !== def.label) out.push(`V1 ${src}: registry label does not equal SOURCES label`);
      if (hasOwn(e, 'suffix') && e.suffix !== def.suffix) out.push(`V1 ${src}: registry suffix does not equal SOURCES suffix`);
    }
  }
  for (const src of Object.keys(registry).sort()) if (!used.has(src)) out.push(`V1 ${src}: registry entry is not used by any cite`);
  return sorted(out);
}

/* ═══════════════════ V2: the cited section exists ═══════════════════ */

// A section of a public-domain source holds its text. A section of a copyrighted source (the Catechism of the
// Catholic Church) is a reference-only record: { referenceOnly: true, url, note, checkedOn } with no text, so no
// copyrighted text is kept in the repository (Pitfall 8). A reference-only record on a public-domain source, and
// stored text on a copyrighted one, are both offenders.
export function sectionOffenders(ctx) {
  const out = [];
  const ids = citeIds(ctx);
  if (ids.length === 0) out.push('V2 cites: there are no citations to check');
  if (!isObject(ctx.extracts) || Object.keys(ctx.extracts).length === 0) out.push('V2 extracts: there are no stored extracts');
  if (!isIsoDate(ctx.today)) out.push('V2 today: the context has no ISO date for today');
  const limit = isIsoDate(ctx.today) ? Date.parse(`${ctx.today}T00:00:00Z`) + 86400000 : null;
  for (const id of ids) {
    const c = ctx.cites[id];
    const s = sectionOf(ctx, c?.src, c?.loc);
    if (!s) {
      out.push(`V2 ${id}: section ${c?.src} ${c?.loc} is not in the stored extracts`);
      continue;
    }
    const reg = hasOwn(ctx.registry, c.src) ? ctx.registry[c.src] : undefined;
    const copyrighted = reg?.rights === 'copyrighted';
    if (hasOwn(s, 'referenceOnly')) {
      if (s.referenceOnly !== true) out.push(`V2 ${id}: section ${c.src} ${c.loc} has referenceOnly set to something other than true`);
      else if (!copyrighted) out.push(`V2 ${id}: section ${c.src} ${c.loc} is reference only, but "${c.src}" is not a copyrighted source`);
      if (hasOwn(s, 'text')) out.push(`V2 ${id}: reference-only section ${c.src} ${c.loc} stores text`);
      if (!(typeof s.url === 'string' && s.url.startsWith('https://') && s.url.length > 'https://'.length)) out.push(`V2 ${id}: reference-only section ${c.src} ${c.loc} has no https url`);
      if (typeof s.note !== 'string' || !s.note.trim()) out.push(`V2 ${id}: reference-only section ${c.src} ${c.loc} has no note`);
    } else if (copyrighted) {
      out.push(`V2 ${id}: "${c.src}" is copyrighted, so section ${c.src} ${c.loc} must be a reference-only record and may not store text`);
    } else if (typeof s.text !== 'string' || !s.text.trim()) {
      out.push(`V2 ${id}: section ${c.src} ${c.loc} has no text`);
    }
    if (!isIsoDate(s.checkedOn)) out.push(`V2 ${id}: section ${c.src} ${c.loc} has no ISO checkedOn date`);
    else if (limit !== null && Date.parse(`${s.checkedOn}T00:00:00Z`) > limit) out.push(`V2 ${id}: checkedOn ${s.checkedOn} is later than today`);
  }
  return sorted(out);
}

/* ═══════════════════ V3: every quote matches its section ═══════════════════ */

export function quoteOffenders(ctx) {
  const out = [];
  const ids = citeIds(ctx);
  if (ids.length === 0) out.push('V3 cites: there are no citations to check');
  let checked = 0;
  for (const id of ids) {
    const c = ctx.cites[id];
    if (!hasQuote(c)) continue;
    checked += 1;
    const s = sectionOf(ctx, c.src, c.loc);
    const r = matchQuote(c.quote, s?.text ?? '');
    if (r.ok) continue;
    if (r.failedRun !== undefined) out.push(`V3 ${id}: the words "${r.failedRun}" are not in ${c.src} ${c.loc}`);
    else out.push(`V3 ${id}: ${r.reason} (${c.src} ${c.loc})`);
  }
  if (ids.length > 0 && checked === 0) out.push('V3 quotes: no quotation was checked');
  return sorted(out);
}

/* ═══════════════════ V4: no quotation from a copyrighted source ═══════════════════ */

export function rightsOffenders(ctx) {
  const out = [];
  for (const id of citeIds(ctx)) {
    const c = ctx.cites[id];
    if (!hasQuote(c)) continue;
    const e = hasOwn(ctx.registry, c.src) ? ctx.registry[c.src] : undefined;
    if (!e) out.push(`V4 ${id}: source "${c.src}" has no registry entry, so its rights are unknown`);
    else if (e.rights !== 'public-domain') out.push(`V4 ${id}: source "${c.src}" is not public-domain, so it may not be quoted`);
  }
  return sorted(out);
}

/* ═══════════════════ V5: the named editions (ACC-03) ═══════════════════ */

// What each cited source must say about itself in the registry.
const EDITION_RULES = {
  wcf: [['edition', '1647'], ['edition', 'Schaff']],
  hc: [['work', 'Heidelberg Catechism'], ['edition', 'Schaff']],
  dort: [['work', 'Synod of Dort'], ['edition', 'Schaff'], ['edition', 'Reformed (Dutch) Church in America']],
  fc: [['work', 'Formula of Concord'], ['edition', 'Schaff']],
  sc: [['work', 'Small Catechism'], ['edition', 'Schaff']],
  'aug-pred': [['work', 'Predestination of the Saints'], ['edition', 'Nicene and Post-Nicene Fathers'], ['edition', 'CCEL']],
  'aug-conf': [['work', 'Confessions'], ['edition', 'Nicene and Post-Nicene Fathers'], ['edition', 'CCEL']],
  trent: [['work', 'Council of Trent'], ['edition', 'Waterworth'], ['edition', '1848']],
  remon: [['work', 'Remonstrance'], ['edition', 'Schaff']],
  ccc: [['work', 'Catechism of the Catholic Church'], ['edition', 'vatican.va']],
  inst: [['translator', 'Beveridge']],
  bsb: [['work', 'Berean Standard Bible']],
};

export function editionOffenders(ctx) {
  const out = [];
  let wcf = 0;
  for (const id of citeIds(ctx)) {
    const c = ctx.cites[id];
    if (c?.src === 'wcf') {
      wcf += 1;
      const s = sectionOf(ctx, 'wcf', c.loc);
      if (Array.isArray(s?.flags) && s.flags.includes('americanAlteration')) out.push(`V5 ${id}: wcf ${c.loc} is an American alteration, not the 1647 text`);
      if (c.loc === '25.6') out.push(`V5 ${id}: wcf 25.6 may not be cited (D-14)`);
    }
  }
  if (wcf === 0) out.push('V5 wcf: no Westminster citation was checked');
  const srcs = new Set(citeIds(ctx).map((id) => ctx.cites[id]?.src));
  for (const src of sorted(srcs)) {
    const e = hasOwn(ctx.registry, src) ? ctx.registry[src] : undefined;
    if (!e) {
      out.push(`V5 ${src}: no edition is on record for this source`);
      continue;
    }
    for (const [field, word] of EDITION_RULES[src] ?? []) {
      if (typeof e[field] !== 'string' || !e[field].includes(word)) out.push(`V5 ${src}: registry ${field} does not name "${word}"`);
    }
  }
  return sorted(out);
}

/* ═══════════════════ V6: the verse block is the whole verse ═══════════════════ */

export function verseOffenders(ctx) {
  const out = [];
  let checked = 0;
  for (const { key: k, card } of cardRecords(ctx)) {
    const v = card?.deeper?.verse;
    if (typeof v !== 'string') continue;
    checked += 1;
    const c = hasOwn(ctx.cites, v) ? ctx.cites[v] : undefined;
    if (!c) {
      out.push(`V6 ${v}: card ${k} names a verse cite that does not exist`);
      continue;
    }
    if (c.src !== 'bsb') out.push(`V6 ${v}: the verse block must come from the BSB, not "${c.src}"`);
    if (!hasQuote(c)) {
      out.push(`V6 ${v}: the verse block has no quote`);
      continue;
    }
    const s = sectionOf(ctx, c.src, c.loc);
    if (!s || fold(c.quote) !== fold(s.text ?? '')) out.push(`V6 ${v}: the verse block is not the whole verse ${c.loc}`);
  }
  if (checked === 0) out.push('V6 verses: no verse block was checked');
  return sorted(out);
}

/* ═══════════════════ V7: segment integrity ═══════════════════ */

const LABELS = 'WCF|Dort|Canons of Dort|Heidelberg Catechism|Institutes|Trent|Remonstrance|Formula of Concord|Small Catechism';
const QUALIFIER = '(?:(?:Session|Arts?\\.?|Articles?|Head|Chapter|Question|Q\\.?)\\s*)?';
const TYPED_CITATION = new RegExp(`\\b(?:${LABELS})\\s+${QUALIFIER}(?:\\d|[IVXLC]{2,}\\b|[IVXLC](?:\\.\\d|\\s+\\d))`);
const BIBLE_REFERENCE = /\b(?:[1-3] )?[A-Z][a-z]+(?: of [A-Z][a-z]+)? \d{1,3}:\d{1,3}\b/;

export function segmentOffenders(ctx) {
  const out = [];
  const records = cardRecords(ctx);
  if (records.length === 0) out.push('V7 questions: there are no cards to check');
  const used = new Set();
  const verses = verseIds(ctx);

  for (const { key: k, card } of records) {
    for (const p of paragraphsOf(card)) {
      p.segs.forEach((seg, i) => {
        if (typeof seg === 'string') return;
        const kind = isObject(seg) && Object.keys(seg).length === 1 ? Object.keys(seg)[0] : null;
        if (kind !== 'cite' && kind !== 'quote') {
          out.push(`V7 card ${k}: ${p.where}.${i} is not a string, { cite } or { quote }`);
          return;
        }
        const id = seg[kind];
        if (typeof id !== 'string' || !hasOwn(ctx.cites, id)) {
          out.push(`V7 ${id}: card ${k} ${p.where}.${i} names a cite that does not exist`);
          return;
        }
        used.add(id);
        const quoted = hasQuote(ctx.cites[id]);
        if (kind === 'quote' && !quoted) out.push(`V7 ${id}: card ${k} ${p.where}.${i} is a quote segment but the cite has no quote`);
        // A reference may point at the card's own verse cite: the verse block and its reference are one verse.
        if (kind === 'cite' && quoted && !verses.has(id)) out.push(`V7 ${id}: card ${k} ${p.where}.${i} is a cite segment but the cite carries a quote`);
      });
    }
    const verse = card?.deeper?.verse;
    if (typeof verse === 'string') {
      if (!hasOwn(ctx.cites, verse)) out.push(`V7 ${verse}: card ${k} deeper.verse names a cite that does not exist`);
      else used.add(verse);
    }
    // An answer tag's cite (V12) is a use: the record backs a Named heresy or Named error and shows on the reveal row.
    for (const { option } of quizOptions(card)) {
      if (typeof option.cite === 'string' && hasOwn(ctx.cites, option.cite)) used.add(option.cite);
    }
    for (const s of plainStringsOf(card)) {
      const f = fold(s.text);
      if (f.includes('"')) out.push(`V7 card ${k}: ${s.where} holds a double quote; quotation marks come only from a { quote } segment`);
      if (TYPED_CITATION.test(f) || BIBLE_REFERENCE.test(f)) out.push(`V7 card ${k}: ${s.where} holds a typed citation; use a { cite } segment`);
    }
  }
  for (const id of citeIds(ctx)) if (id !== 'epigraph' && !used.has(id)) out.push(`V7 ${id}: orphan cite, no card uses it`);
  return sorted(out);
}

/* ═══════════════════ V10: the setup-screen epigraph ═══════════════════ */

export function epigraphOffenders(ctx) {
  const out = [];
  const c = hasOwn(ctx.cites, 'epigraph') ? ctx.cites.epigraph : undefined;
  if (!c) return ['V10 epigraph: CITES has no epigraph record'];
  if (!isObject(ctx.setup)) return ['V10 epigraph: the context has no SETUP'];
  if (c.src !== 'inst' || c.loc !== 'III.24.5') out.push('V10 epigraph: the cite must be inst III.24.5');
  if (!hasQuote(c)) out.push('V10 epigraph: the cite has no quote');
  const e = ctx.setup?.epigraph;
  if (!e || typeof e.quote !== 'string' || typeof e.attribution !== 'string') return sorted([...out, 'V10 epigraph: SETUP.epigraph needs a quote and an attribution']);

  const q = e.quote;
  if (!(q.length >= 2 && q.startsWith('"') && q.endsWith('"'))) out.push('V10 epigraph: SETUP.epigraph.quote must be wrapped in straight double quotes');
  else if (hasQuote(c) && q.slice(1, -1) !== c.quote) out.push('V10 epigraph: SETUP.epigraph.quote is not the sentence in the cite record');
  if (hasQuote(c)) {
    const r = matchQuote(c.quote, sectionOf(ctx, c.src, c.loc)?.text ?? '');
    if (!r.ok) out.push('V10 epigraph: the sentence does not match inst III.24.5');
  }
  const reg = hasOwn(ctx.registry, c.src) ? ctx.registry[c.src] : undefined;
  const need = [reg?.label, c.loc, reg?.translator, reg?.year === undefined ? undefined : String(reg.year)];
  for (const word of need) {
    if (typeof word !== 'string' || !word || !e.attribution.includes(word)) out.push(`V10 epigraph: the attribution does not contain "${word}"`);
  }
  return sorted(out);
}

/* ═══════════════════ V8: quotes stay short ═══════════════════ */

// D-07 asks for "short key phrases". The number is a design choice (RESEARCH A1); the sign-off can change it.
export const MAX_QUOTE_WORDS = 40;

export function lengthOffenders(ctx) {
  const out = [];
  const verses = verseIds(ctx); // a full verse block is exempt (D-08)
  for (const id of citeIds(ctx)) {
    const c = ctx.cites[id];
    if (!hasQuote(c) || verses.has(id)) continue;
    const words = fold(c.quote).split(' ').filter(Boolean).length;
    if (words > MAX_QUOTE_WORDS) out.push(`V8 ${id}: the quote is ${words} words, over the limit of ${MAX_QUOTE_WORDS}`);
  }
  return sorted(out);
}

/* ═══════════════════ V9: no saying that is wrongly credited to a real person ═══════════════════ */

// Lower case. Sayings that are often credited to Luther, Calvin, Spurgeon and others without a source
// (PITFALLS, Pitfall 7). A card may not carry one inside any string or quote. Add to this list when a new
// one turns up; this is a denylist, so an empty hit list proves only that these were absent.
export const BANNED_QUOTES = [
  'here i stand',
  'i can do no other',
  'plant my apple tree',
  'sin boldly',
  'trace his hand',
  'in essentials unity',
  'pray as if everything depended',
  'work as if everything depended',
  'loyal servant of god',
  'whoever drinks beer',
  'competent turk',
];

export function misattributionOffenders(ctx, extraStrings = []) {
  const out = [];
  const hits = (text) => {
    const n = normalize(text);
    return BANNED_QUOTES.filter((b) => n.includes(b));
  };
  const records = cardRecords(ctx);
  if (records.length === 0) out.push('V9 questions: there are no cards to read');
  for (const { key: k, card } of records) {
    const strings = plainStringsOf(card);
    if (strings.length === 0) out.push(`V9 card ${k}: no text was read from this card`);
    for (const s of strings) for (const b of hits(s.text)) out.push(`V9 card ${k}: ${s.where} holds "${b}"`);
  }
  for (const id of citeIds(ctx)) {
    const c = ctx.cites[id];
    if (hasQuote(c) && typeof c.quote === 'string') for (const b of hits(c.quote)) out.push(`V9 ${id}: the quote holds "${b}"`);
  }
  (Array.isArray(extraStrings) ? extraStrings : []).forEach((s, i) => {
    for (const b of hits(String(s))) out.push(`V9 extra string ${i}: holds "${b}"`);
  });
  return sorted(out);
}

/* ═══════════════════ V11: every doctrinal anchor resolves ═══════════════════ */

// The ANCHORS table in the copy module is never rendered, but it ships in the bundle and it names the sections
// the shipped lines rest on. Each anchor string is read by parseAnchor into a source and a section (or a
// registered work) and must exist in the stored extracts (or the registry). Any string parseAnchor cannot read is an
// offender, and so is a parsed anchor whose section is missing. `anchors` is the ANCHORS table, `loaded` is
// { registry, extracts }. Empty input is an offender, so the check cannot pass by reading nothing.
export function anchorOffenders(anchors, loaded) {
  const out = [];
  const entries = isObject(anchors) ? Object.entries(anchors) : [];
  if (entries.length === 0) out.push('V11 anchors: there are no anchors to check');
  let seen = 0;
  for (const [id, a] of entries) {
    const list = isObject(a) && Array.isArray(a.anchors) ? a.anchors : null;
    if (!list) {
      out.push(`V11 ${id}: the entry has no anchors list`);
      continue;
    }
    for (const anchor of list) {
      seen += 1;
      const at = parseAnchor(anchor);
      if (!at) {
        out.push(`V11 ${id}: anchor "${anchor}" is not a recognised source and section`);
      } else if (at.work) {
        const e = hasOwn(loaded?.registry, at.work) ? loaded.registry[at.work] : undefined;
        if (!e) out.push(`V11 ${id}: anchor "${anchor}" names work "${at.work}", which has no registry entry`);
        else if (!hasOwn(loaded?.extracts, at.work)) out.push(`V11 ${id}: anchor "${anchor}" names work "${at.work}", which has no stored extract`);
      } else {
        const s = sectionOf(loaded, at.src, at.loc);
        if (!s) out.push(`V11 ${id}: anchor "${anchor}" is section ${at.src} ${at.loc}, which is not in the stored extracts`);
        else if (typeof s.text !== 'string' || !s.text.trim()) out.push(`V11 ${id}: anchor "${anchor}" is section ${at.src} ${at.loc}, which has no text`);
      }
    }
  }
  if (entries.length > 0 && seen === 0) out.push('V11 anchors: no entry names an anchor');
  return sorted(out);
}

/* ═══════════════════ V12: answer tags carry checked sources ═══════════════════ */

// A wrong quiz option is a Named heresy or a Named error only with a source (D-15, D-16). The fields, only on a
// `kind: 'error'` option: tag ('heresy' or 'error'), name (shown), nameIn (the word the source uses when it differs
// from name) and cite (a CITES id whose record carries a quote, which V3 proves against the stored extract). A Named
// heresy must cite a record of a church council or synod (SOURCES[src].assembly). A Named error's quote must contain
// nameIn, or name when there is no nameIn, ignoring case and typography. A wrong option with none of these fields is a
// Common error and needs nothing. The right answer and a tradition option carry none of them. The check fails when it
// reads no quiz option at all, and when it finds no tagged option, so it cannot pass by checking nothing.
const TAG_FIELDS = ['tag', 'name', 'nameIn', 'cite'];
const ASSEMBLIES = ['council', 'synod'];

export function tagOffenders(ctx) {
  const out = [];
  const cites = isObject(ctx.cites) ? ctx.cites : {};
  const sources = isObject(ctx.sources) ? ctx.sources : {};
  let read = 0;
  let tagged = 0;
  for (const { key: k, card } of cardRecords(ctx)) {
    for (const { i, option } of quizOptions(card)) {
      read += 1;
      const at = `V12 card ${k} quiz.${i}`;
      const present = TAG_FIELDS.filter((f) => hasOwn(option, f));
      if (option.kind === 'tradition' || option.kind === undefined) {
        if (present.length > 0) out.push(`${at}: ${option.kind === 'tradition' ? 'a tradition option' : 'the right answer'} may not carry ${present.join(', ')}`);
        continue;
      }
      if (option.kind !== 'error' || present.length === 0) continue;
      if (!hasOwn(option, 'tag')) {
        out.push(`${at}: ${present.join(', ')} without a tag; a wrong option with no verified source is a Common error`);
        continue;
      }
      tagged += 1;
      if (option.tag !== 'heresy' && option.tag !== 'error') {
        out.push(`${at}: tag "${option.tag}" is not heresy or error`);
        continue;
      }
      const word = option.tag === 'heresy' ? 'Named heresy' : 'Named error';
      if (typeof option.name !== 'string' || !option.name.trim()) out.push(`${at}: a ${word} needs a name`);
      if (hasOwn(option, 'nameIn') && (typeof option.nameIn !== 'string' || !option.nameIn.trim())) out.push(`${at}: nameIn must be a non-empty string`);
      if (typeof option.cite !== 'string' || !option.cite) {
        out.push(`${at}: a ${word} needs a cite`);
        continue;
      }
      if (!hasOwn(cites, option.cite)) {
        out.push(`${at}: cite "${option.cite}" does not exist`);
        continue;
      }
      const c = cites[option.cite];
      if (!hasQuote(c) || typeof c.quote !== 'string' || !c.quote.trim()) {
        out.push(`${at}: cite "${option.cite}" has no quote, so the ${word} has no checkable source`);
        continue;
      }
      if (option.tag === 'heresy') {
        const assembly = hasOwn(sources, c.src) ? sources[c.src]?.assembly : undefined;
        if (!ASSEMBLIES.includes(assembly)) out.push(`${at}: a Named heresy must cite a council or synod record, and "${c.src}" is not one`);
      } else {
        const sought = typeof option.nameIn === 'string' && option.nameIn.trim() ? option.nameIn : option.name;
        if (typeof sought === 'string' && sought.trim() && !fold(c.quote).toLowerCase().includes(fold(sought).toLowerCase())) {
          out.push(`${at}: the quote in "${option.cite}" does not contain "${sought}"`);
        }
      }
    }
  }
  if (read === 0) out.push('V12 questions: there is no quiz option to read');
  else if (tagged === 0) out.push('V12 tags: no tagged option was checked');
  return sorted(out);
}
