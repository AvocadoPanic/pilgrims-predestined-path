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
    quote: '"Christ, then, is the mirror in which we ought, and in which, without deception, we may contemplate our election."',
    attribution: 'Calvin, Institutes III.24.5, trans. Henry Beveridge (1845)',
  },
  howToPlay: 'How to Play',
  rules: [
    ['Draw a card. Move to the next space of that color. Double cards skip to the ', { em: 'second' }, ' next. Character cards teleport you — forward ', { em: 'or backward' }, '.'],
    ['Land on a ', { strong: '● dot space' }, " and you're trapped until you draw its color. Two shortcuts, the Narrow Way and the Path of Election, skip you ahead when you land on them. Nobody earns them; you just walk in."],
  ],
  overshoot: 'No space of your color ahead? Straight to Glorification.',
  note: 'The deck was shuffled before you sat down, but you are not a pawn. Grace does not treat people like blocks of wood; the pawns are the little wooden ones.',
  tulipLabel: 'TULIP: a summary of the Canons of Dort',
  tulip: [
    { letter: 'T', name: 'Total Depravity', gloss: 'Sin reaches every part of us. Left alone, no pilgrim is willing or able to turn back to God. Drawing your own card does not count.' },
    { letter: 'U', name: 'Unconditional Election', gloss: 'Not a lottery and not earned, not even by faith God saw coming. (The deck, on the other hand, is just shuffled.)' },
    { letter: 'L', name: 'Limited Atonement', gloss: "Christ's death is enough for the whole world and effective for all who are given to him." },
    { letter: 'I', name: 'Irresistible Grace', gloss: "God's call changes the heart and does not fail. You come gladly; nobody is dragged." },
    { letter: 'P', name: 'Perseverance', gloss: 'God keeps his people. They may stumble badly and for a while, and he still brings them home.' },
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

// Labels on the question card (Phase 4). Strings only. The card text itself lives in questions.js.
export const QUESTION_UI = {
  continue: 'Continue',
  showAnswer: 'Show the answer',
  showAnswerAgain: 'Show answer again',
  goDeeper: 'Go deeper',
  showLess: 'Show less',
  frame: 'What Reformed Christians say',
  talkItOver: 'Talk it over',
  shortcutNote: 'Continue, and your pilgrim takes the shortcut.',
  tradition: {
    catholic: 'What Catholic Christians say',
    lutheran: 'What Lutheran Christians say',
    arminian: 'What Arminian Christians say',
  },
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
  epigraph: { anchors: ['Calvin, Institutes III.24.5 (Beveridge 1845)'], why: 'Verified word for word against the CCEL text of the Beveridge translation; see EPIGRAPH_SOURCE. A pastoral line about where to look for assurance.' },
  'tulip.label': { anchors: ['Dort, the five heads of doctrine'], why: 'The five points are the Canons of Dort answering the Arminians, so the label names Dort and not Calvin.' },
  'tulip.T': { anchors: ['Dort III/IV.3', 'WCF 9.1'], why: 'Dort says people are neither willing nor able to return to God without regenerating grace. Inability is partly shared with other traditions, so the edge is the Dort claim that people are unwilling as well as unable, and the card joke is aimed at the game.' },
  'tulip.U': { anchors: ['WCF 3.5'], why: 'Election is without any foresight of faith or good works. The Remonstrants held that foreseen faith matters, which is the point Dort denies, so the gloss names it.' },
  'tulip.L': { anchors: ['Dort II.3', 'Dort II.8'], why: 'Sufficient for the world and effective for those given to Christ. The Remonstrants said it is effective for all who believe, so "given to him" is the distinctive claim.' },
  'tulip.I': { anchors: ['WCF 10.1', 'Dort III/IV.16'], why: 'The call is effectual and also free: made willing, not forced. The Remonstrants said grace can be resisted, so "does not fail" is the distinctive claim.' },
  'tulip.P': { anchors: ['WCF 17.1', 'WCF 17.3'], why: 'God keeps his people through real falls. Others hold that a believer may finally fall away, so "brings them home" is the distinctive claim.' },
  'rules.shortcuts': { anchors: ['WCF 3.5'], why: 'Nobody earns the shortcuts, which matches election without conditions. Replaces a line that implied some pilgrims are favored.' },
  'rules.overshoot': { anchors: [], why: 'plain: states the overshoot rule (D-02) so the game explains what the engine does.' },
  'play.logTitle': { anchors: [], why: 'plain: a neutral title, so the log is no longer named after the heavenly register.' },
};

// Where the epigraph was checked. Never rendered. Phase 4's pipeline re-verifies it mechanically.
export const EPIGRAPH_SOURCE = {
  work: 'John Calvin, Institutes of the Christian Religion',
  location: 'Book III, chapter 24, section 5',
  translation: 'Henry Beveridge (Calvin Translation Society, 1845)',
  rights: 'Public domain',
  textUrl: 'https://www.ccel.org/ccel/calvin/institutes/cache/institutes.txt',
  readerUrl: 'https://www.ccel.org/ccel/calvin/institutes.v.xxv.html',
  dateChecked: '2026-10-04',
  match: 'exact, 1 occurrence after collapsing whitespace, institutes.txt lines 40007-40008',
};
