import { createHash } from 'node:crypto';
import { find, findAll, textRuns, renderIsolated } from './hookHarness.js';

// Token colors of the stuck marker, mapped back to color names (legacy CHX table).
const HEX_TO_COLOR = {
  '#D94F4F': 'red',
  '#3EA55E': 'green',
  '#4A90D9': 'blue',
  '#E8C840': 'yellow',
  '#E07830': 'orange',
  '#9055C8': 'purple',
  '#D98AAA': 'pink',
};

const MSG_COLOR = '#c4a85a';

function kidsOf(el) {
  const c = el.props.children;
  return Array.isArray(c) ? c.flat(Infinity) : [c];
}

function isEl(x) {
  return x !== null && typeof x === 'object' && 'props' in x && 'type' in x;
}

// Reads only the rendered element tree, never hook slot positions, so it keeps working when App
// moves to a reducer.
export function extractStep(tree, { CardViewType, SVGBoardType }) {
  const startButton = find(
    tree,
    (e) => e.type === 'button' && textRuns(e).join('') === 'Submit to Providence'
  );
  if (startButton) {
    return { phase: 'setup', cur: null, positions: [], card: null, stuck: {}, msg: '', log: [], cardText: [] };
  }

  const cardView = find(tree, (e) => e.type === CardViewType);
  let phase = null;
  if (cardView) phase = 'play';
  else if (textRuns(tree).includes('SOLI DEO GLORIA')) phase = 'end';
  if (phase === null) throw new Error('extractStep: unrecognized screen');

  const board = find(tree, (e) => e.type === SVGBoardType);
  const players = [...board.props.players].sort((a, b) => a.id - b.id);
  const positions = players.map((p) => p.position);

  let card = null;
  const c = cardView ? cardView.props.card : null;
  if (c) card = c.type === 'location' ? { type: c.type, target: c.target } : { type: c.type, color: c.color };

  // Player chips: the divs that hold a "#<position>" span; the stuck marker is the span with the bullet.
  const stuck = {};
  const chips = findAll(
    tree,
    (e) => e.type === 'div' && kidsOf(e).some((k) => isEl(k) && k.type === 'span' && /^#\d+$/.test(textRuns(k).join('')))
  );
  chips.forEach((chip, i) => {
    const id = chip.key === null || chip.key === undefined ? i : Number(chip.key);
    const marker = kidsOf(chip).find((k) => isEl(k) && k.type === 'span' && textRuns(k).join('') === '●');
    if (marker) stuck[id] = HEX_TO_COLOR[marker.props.style.color] || marker.props.style.color;
  });
  const sortedStuck = {};
  Object.keys(stuck)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach((k) => {
      sortedStuck[k] = stuck[k];
    });

  const msgEl = find(tree, (e) => e.type === 'p' && e.props.style && e.props.style.color === MSG_COLOR);
  const msg = msgEl ? (typeof msgEl.props.children === 'string' ? msgEl.props.children : textRuns(msgEl).join('')) : '';

  const logEl = find(tree, (e) => 'ref' in e.props && e.props.ref);
  const log = logEl
    ? kidsOf(logEl)
        .slice(1)
        .map((e) => ({
          text: typeof e.props.children === 'string' ? e.props.children : textRuns(e).join(''),
          color: e.props.style.color,
          italic: e.props.style.fontStyle === 'italic',
        }))
    : [];

  const cardText = cardView ? textRuns(renderIsolated(CardViewType, cardView.props)) : [];

  return { phase, cur: board.props.cur, positions, card, stuck: sortedStuck, msg, log, cardText };
}

export function structureOf(step) {
  return {
    cur: step.cur,
    card: step.phase === 'play' ? step.card : null,
    positions: step.positions,
    stuck: step.stuck,
    phase: step.phase,
  };
}

export function digest(structures) {
  return createHash('sha256').update(JSON.stringify(structures)).digest('hex');
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Player names -> P1..P4. Longest name first; a name must not touch a letter or an apostrophe-s.
export function normalizeNames(text, names) {
  const order = names.map((n, i) => ({ n, i })).sort((a, b) => b.n.length - a.n.length);
  let out = text;
  for (const { n, i } of order) {
    const re = new RegExp(`(^|[^A-Za-z])${escapeRe(n)}(?![A-Za-z'])`, 'g');
    out = out.replace(re, (m, pre) => `${pre}P${i + 1}`);
  }
  return out;
}

function matches(re, s) {
  if (!re) return false;
  re.lastIndex = 0;
  const r = re.test(s);
  re.lastIndex = 0;
  return r;
}

// Exact JavaScript string equality after name normalization; no trimming, no Unicode normalization.
function compareText(out, where, field, legacyStr, currentStr, opts) {
  const { legacyNames, currentNames, changes } = opts;
  if (typeof legacyStr !== 'string' || typeof currentStr !== 'string') {
    if (legacyStr !== currentStr) out.push(`${where} ${field}: legacy ${JSON.stringify(legacyStr)} vs current ${JSON.stringify(currentStr)}`);
    return;
  }
  // trace-pair: a legacy string and a current string that both match one entry (the plain-landing message and the
  // wayside or rest message that replaces it). A current string that does not match falls through to the equality check.
  if (changes.some((ch) => ch.where === 'trace-pair' && matches(ch.legacy, legacyStr) && matches(ch.current, currentStr))) return;
  const exempt = changes.some((ch) => ch.where === 'trace' && matches(ch.legacy, legacyStr));
  if (exempt) {
    if (currentStr.length === 0) out.push(`${where} ${field}: exempt legacy line has an empty current line`);
    return;
  }
  const ls = normalizeNames(legacyStr, legacyNames);
  const cs = normalizeNames(currentStr, currentNames);
  if (ls !== cs) out.push(`${where} ${field}: legacy ${JSON.stringify(legacyStr)} vs current ${JSON.stringify(currentStr)}`);
}

// A reviewed color map must not be able to hide a difference (plan 06-03, T-06-06). The journal color is the only
// trace of a line's type, so two recorded colors may not end up wanting one current color, and every key must be a
// color some recorded journal line uses. A recorded color with no entry wants itself. Returns a list of problems,
// [] when the map is sound.
export function validateColorMap(map, recordedColors) {
  const problems = [];
  if (!map) return problems;
  const recorded = [...new Set(recordedColors)];
  const keys = Object.keys(map);
  const sources = new Map();
  for (const color of [...recorded, ...keys.filter((k) => !recorded.includes(k))]) {
    const wanted = Object.hasOwn(map, color) ? map[color] : color;
    sources.set(wanted, [...(sources.get(wanted) || []), color]);
  }
  for (const [wanted, from] of sources) {
    if (from.length > 1) problems.push(`color map: recorded colors ${from.join(', ')} all want the current color ${wanted}`);
  }
  for (const k of keys) {
    if (!recorded.includes(k)) problems.push(`color map: key ${k} is not a color of any recorded journal line`);
  }
  return problems;
}

// Returns [] when the traces agree, else a list of mismatch descriptions.
// colorMap (off by default) maps a recorded journal color to the current journal color that replaces it. Only own
// keys are read; a recorded color with no entry must match exactly. Check a map with validateColorMap before use.
export function compareTrace(legacy, current, { legacyNames = [], currentNames = [], changes = [], colorMap = null } = {}) {
  const out = [];
  const opts = { legacyNames, currentNames, changes };
  if (legacy.length !== current.length) out.push(`step count: legacy ${legacy.length} vs current ${current.length}`);
  const n = Math.min(legacy.length, current.length);
  for (let i = 0; i < n; i++) {
    const l = legacy[i];
    const c = current[i];
    const where = `step ${i}`;
    if (l.act !== c.act) out.push(`${where} act: legacy ${l.act} vs current ${c.act}`);
    if (JSON.stringify(structureOf(l)) !== JSON.stringify(structureOf(c))) {
      out.push(`${where} structure: legacy ${JSON.stringify(structureOf(l))} vs current ${JSON.stringify(structureOf(c))}`);
    }
    compareText(out, where, 'msg', l.msg, c.msg, opts);
    // trace-added-log: current lines the new rules add (the wayside and rest journal lines) are dropped before the
    // comparison. The entry may only add lines, so a legacy line that matches one is itself a mismatch.
    const added = changes.filter((ch) => ch.where === 'trace-added-log');
    let curLog = c.log;
    if (added.length > 0) {
      l.log.forEach((line, j) => {
        const hit = added.find((ch) => matches(ch.current, line.text));
        if (hit) out.push(`${where} log[${j}].text: legacy line matches added-log exemption ${hit.id}`);
      });
      curLog = c.log.filter((line) => !added.some((ch) => matches(ch.current, line.text)));
    }
    if (l.log.length !== curLog.length) {
      out.push(`${where} new log lines: legacy ${l.log.length} vs current ${curLog.length}`);
    } else {
      l.log.forEach((line, j) => {
        compareText(out, where, `log[${j}].text`, line.text, curLog[j].text, opts);
        if (colorMap) {
          const wanted = Object.hasOwn(colorMap, line.color) ? colorMap[line.color] : line.color;
          if (wanted !== curLog[j].color) out.push(`${where} log[${j}].color: legacy ${line.color} wants ${wanted} vs current ${curLog[j].color}`);
        } else if (line.color !== curLog[j].color) {
          out.push(`${where} log[${j}].color: legacy ${line.color} vs current ${curLog[j].color}`);
        }
        if (line.italic !== curLog[j].italic) out.push(`${where} log[${j}].italic: legacy ${line.italic} vs current ${curLog[j].italic}`);
      });
    }
    if (l.cardText.length !== c.cardText.length) {
      out.push(`${where} cardText runs: legacy ${JSON.stringify(l.cardText)} vs current ${JSON.stringify(c.cardText)}`);
    } else {
      l.cardText.forEach((t, j) => compareText(out, where, `cardText[${j}]`, t, c.cardText[j], opts));
    }
  }
  return out;
}

// legacy and current are objects of text-run arrays keyed by screen name.
// unordered (off by default) names screens whose runs are compared as sorted lists: every run is still compared and
// repeated runs are counted, but the order on screen is not.
export function compareScreens(legacy, current, { legacyNames = [], currentNames = [], changes = [], unordered = [] } = {}) {
  const out = [];
  const screenChanges = changes.filter((ch) => ch.where === 'screen');
  const keys = [...new Set([...Object.keys(legacy), ...Object.keys(current)])];
  for (const key of keys) {
    if (!(key in legacy) || !(key in current)) {
      out.push(`screen ${key}: present in only one side`);
      continue;
    }
    const l = legacy[key]
      .filter((r) => !screenChanges.some((ch) => matches(ch.legacy, r)))
      .map((r) => normalizeNames(r, legacyNames));
    const c = current[key]
      .filter((r) => !screenChanges.some((ch) => matches(ch.current, r)))
      .map((r) => normalizeNames(r, currentNames));
    const sorted = unordered.includes(key);
    if (sorted) {
      l.sort();
      c.sort();
    }
    const run = sorted ? 'sorted run' : 'run';
    if (l.length !== c.length) {
      out.push(`screen ${key}: legacy ${l.length} runs vs current ${c.length} runs`);
    }
    const n = Math.min(l.length, c.length);
    for (let i = 0; i < n; i++) {
      if (l[i] !== c[i]) out.push(`screen ${key} ${run} ${i}: legacy ${JSON.stringify(l[i])} vs current ${JSON.stringify(c[i])}`);
    }
  }
  return out;
}
