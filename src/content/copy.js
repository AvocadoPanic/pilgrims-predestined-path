// Every player-facing string lives in this file. Game modules never import it, and it imports nothing:
// no React, no engine, no board. The view merges this text with the board structure by space index.
// ANCHORS and EPIGRAPH_SOURCE (below) are data for the Phase 4 verification pipeline and are never
// rendered. Do not quote retired lines in comments, because the source scan would flag them.

export const PLAYER_NAMES = ['Christian', 'Faithful', 'Hopeful', 'Christiana'];

// Text for the special spaces, keyed by space index. The structure lives in game/board.js.
export const SPACE_TEXT = {
  named: {
    8: { name: 'Brother Adam', icon: '🍎', desc: 'Total Depravity — in Adam all die.' },
    24: { name: 'John Knox', icon: '🔥', desc: 'The Word preached is the means of grace.' },
    42: { name: 'Martin Luther', icon: '📜', desc: 'Here I stand. Sola fide.' },
    74: { name: 'Augustine', icon: '📖', desc: 'Doctor of Grace, hammer of Pelagius.' },
    90: { name: 'Lady Geneva', icon: '⛪', desc: "Calvin's city on a hill." },
    108: { name: 'Queen Wisdom', icon: '👑', desc: 'The fear of the Lord is the beginning.' },
  },
  dot: {
    35: { name: 'Slough of\nDespond', desc: 'Need orange to escape.' },
    65: { name: 'Dark Night\nof the Soul', desc: 'Need blue to escape.' },
    98: { name: 'Valley of\nthe Shadow', desc: 'Need green to escape.' },
  },
  shortcut: { 48: { name: 'The Narrow Way' }, 85: { name: 'Path of Election' } },
  landmark: {
    17: { name: 'Forest of\nScripture', icon: '🌲' },
    55: { name: 'Mount\nSinai', icon: '⛰️' },
    70: { name: 'The\nCloister', icon: '🏛️' },
    80: { name: 'The Dark\nWood', icon: '🌑' },
    103: { name: 'Sea of\nProvidence', icon: '🌊' },
    118: { name: 'Castle of\nRome', icon: '🏰' },
    127: { name: 'Celestial\nCity', icon: '✨' },
  },
  final: { name: 'Glorification', icon: '✠' },
};

export const FLAVORS = {
  red: 'The blood of the covenant.',
  green: 'Common grace — rain on just and unjust.',
  blue: 'Baptismal waters of the covenant.',
  yellow: 'Light of divine illumination.',
  orange: 'Tongues of fire at Pentecost.',
  purple: 'Royal priesthood of believers.',
};

export function cardLabel(c) {
  if (c.type === 'location') return SPACE_TEXT.named[c.target].name;
  const n = c.color[0].toUpperCase() + c.color.slice(1);
  return c.type === 'double' ? `Double ${n}` : n;
}

// The text record for one space index, or null for a plain colored space.
function specialAt(at) {
  return SPACE_TEXT.named[at] || SPACE_TEXT.dot[at] || SPACE_TEXT.shortcut[at] || SPACE_TEXT.landmark[at] || null;
}

// Wording for each engine event. Returns { msg, log }; either may be null.
export function narrate(e, names) {
  const n = names[e.player];
  switch (e.type) {
    case 'deal':
      return { msg: `The deck is shuffled. ${n}, submit to Providence, and then actually draw.`, log: { text: '⸭ The pilgrims set out. ⸭', type: 'system' } };
    case 'stillTrapped':
      return { msg: `${n} draws ${cardLabel(e.card)} — needs ${e.need}. Still trapped.`, log: { text: `${n}: ${cardLabel(e.card)} — stuck (need ${e.need})`, type: 'stuck' } };
    case 'freed':
      return { msg: null, log: { text: `${n}: ${e.color} — freed!`, type: 'advance' } };
    case 'jump':
      return { msg: null, log: { text: `${n}: ${cardLabel(e.card)} → ${e.dir} to #${e.to}`, type: e.dir === 'BACKWARD' ? 'setback' : 'advance' } };
    case 'move':
      return { msg: null, log: { text: `${n}: ${cardLabel(e.card)} → #${e.to}`, type: 'advance' } };
    case 'win':
      return { msg: `${n} reaches Glorification! SOLI DEO GLORIA.`, log: { text: `✦ ${n} reaches GLORIFICATION ✦`, type: 'victory' } };
    case 'shortcut': {
      const nm = SPACE_TEXT.shortcut[e.at].name;
      return { msg: `${n} finds "${nm}" — shortcut to #${e.to}!`, log: { text: `  ↗ ${nm} → #${e.to}`, type: 'shortcut' } };
    }
    case 'trap':
      return { msg: `${n} trapped! "${SPACE_TEXT.dot[e.at].name.replace(/\n/g, ' ')}" — need ${e.color}.`, log: null };
    case 'land': {
      const sp = specialAt(e.at);
      const nm = sp?.name?.replace(/\n/g, ' ') || `space #${e.at}`;
      return { msg: `${n} → ${nm}. ${sp?.desc || ''}`, log: null };
    }
    case 'reshuffle':
      return { msg: null, log: { text: '⸭ Deck reshuffled. ⸭', type: 'system' } };
    case 'turn':
      return { msg: `${names[e.player]}, the road awaits.${e.need ? ` (stuck — need ${e.need})` : ''}`, log: null };
    default:
      return { msg: null, log: null };
  }
}

// Card face and draw button.
export const CARD = {
  draw: 'Draw Card',
  submit: 'Submit to Providence',
  needToEscape: (color) => `Need ${color} to escape`,
  goTo: (name) => `Go to ${name}`,
  nextColor: (card) => (card.type === 'double' ? '2nd next ' + card.color : 'Next ' + card.color),
};

// Labels on the board itself.
export const BOARD = { start: 'START', glorification: 'GLORIFICATION' };

// Setup screen. A Segment is a plain string or a one-key object, { em } or { strong }; the view renders
// the objects as elements, so this file holds no markup.
export const SETUP = {
  titleLines: ["The Pilgrim's", 'Predestined Path'],
  tagline: 'A Game of Reformed Theology',
  epigraph: {
    quote: '"God preordained, for his own glory and the display of His attributes of mercy and justice, a part of the human race, without any merit of their own, to eternal salvation, and another part, in just punishment of their sin, to eternal damnation."',
    attribution: '— Calvin, Institutes III.21.5',
  },
  howToPlay: 'How to Play',
  rules: [
    ['Draw a card. Move to the next space of that color. Double cards skip to the ', { em: 'second' }, ' next. Character cards teleport you — forward ', { em: 'or backward' }, '.'],
    ['Land on a ', { strong: '● dot space' }, " and you're trapped until you draw its color. Two shortcuts exist for those Providence favors."],
  ],
  note: 'The deck was shuffled before you sat down, but you are not a pawn. Grace does not treat people like blocks of wood; the pawns are the little wooden ones.',
  tulip: [
    { letter: 'T', rest: ' — Total Depravity: You cannot choose your path.' },
    { letter: 'U', rest: ' — Unconditional Election: The deck chose you.' },
    { letter: 'L', rest: ' — Limited Atonement: Not every pilgrim reaches Glory.' },
    { letter: 'I', rest: ' — Irresistible Grace: When drawn forward, you must go.' },
    { letter: 'P', rest: ' — Perseverance: The elect cannot fall away.' },
  ],
  pilgrims: 'Pilgrims:',
  start: 'Submit to Providence',
  replaying: (code) => 'Replaying deck ' + code,
};

// Update lines (Phase 2, D-12): plain instructions, exact wording.
export const UPDATE = {
  waiting: 'A new version will load when you start.',
  loading: 'Loading the new version...',
};

// Install lines (Phase 2, D-12): plain instructions, exact wording.
export const INSTALL = {
  button: 'Install this game',
  ios: 'On iPhone or iPad: tap Share, then Add to Home Screen',
};

// Play screen.
export const PLAY = {
  header: "✠ The Pilgrim's Predestined Path ✠",
  next: 'Next Pilgrim →',
  logTitle: "The Pilgrim's Journal",
};

// End screen. `lines` render one under the other.
export const END = {
  title: 'SOLI DEO GLORIA',
  winner: (name) => `${name} has reached Glorification.`,
  lines: ["A pilgrim's progress is not a race. (It is, however, a board game, and someone has to win.)"],
  playAgain: 'Play Again (God ordains the means; you are the means)',
  deck: (code) => 'Deck ' + code,
};

// Doctrinal anchors for every rewritten or added line, keyed by line id. Never rendered: an on-screen
// citation needs a Phase 4 verification record. Phase 4 reads this table. Anchor wording follows the
// Schaff, Creeds of Christendom vol. 3 text recorded in the Phase 3 research notes.
export const ANCHORS = {
  names: { anchors: [], why: 'plain: the four pilgrims of Bunyan, so no player is labeled with a status word.' },
  'deal.msg': { anchors: ['WCF 5.3'], why: 'God uses means. The start line tells players to submit to Providence and then actually draw.' },
  'deal.log': { anchors: [], why: 'plain: the log line says the pilgrims set out and nothing about the outcome.' },
  'turn.msg': { anchors: [], why: 'plain: the road awaits; no verdict on the player.' },
  'setup.note': { anchors: ['WCF 3.1', 'WCF 9.1', 'Dort III/IV.16'], why: 'Creatures are not pawns: the will is not forced, and grace does not treat people as senseless blocks. Paraphrase only, no quotation on screen.' },
  'end.lines': { anchors: [], why: 'plain: speaks about the road, not about the other players. The joke is aimed at the game being a race.' },
  'end.playAgain': { anchors: ['WCF 3.6'], why: 'God ordains the means as well as the end. Sign-off alternative: Play Again (the means are still available).' },
  'play.logTitle': { anchors: [], why: 'plain: a neutral title, so the log is no longer named after the heavenly register.' },
};
