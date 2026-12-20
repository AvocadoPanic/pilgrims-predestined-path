// Every player-facing string lives in this file. Game modules never import it, and it imports nothing:
// no React, no engine, no board. The view merges this text with the board structure by space index.
// ANCHORS (below) is data for the verification pipeline and is never rendered. The epigraph's verification
// record lives with every other quotation in sources/. Do not quote retired lines in comments, because
// the source scan would flag them.

export const PLAYER_NAMES = ['Christian', 'Faithful', 'Hopeful', 'Christiana'];

// Text for the special spaces, keyed by space index. The structure lives in game/board.js.
export const SPACE_TEXT = {
  named: {
    8: { name: 'Brother Adam', icon: '🍎', desc: 'Total Depravity — in Adam all die.' },
    24: { name: 'John Knox', icon: '🔥', desc: 'The Word preached is the means of grace.' },
    42: { name: 'Martin Luther', icon: '📜', desc: 'Sola fide: by faith alone.' },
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

// The wayside question space (Phase 5, D-05 to D-07). The wording settles at the tracer sign-off (plan 05-09).
export const WAYSIDE = {
  name: 'A Wayside Question',
  markerLabel: (n, color) => `Space ${n}, ${color}, question space`,
  rulesLine: 'A gold ? on a space is a wayside question. Land there and the game asks one of the hard questions people put to Calvinists, then answers it.',
  landMsg: (name, at) => `${name} → space #${at}: a wayside question.`,
  landLog: (name) => `${name}: A Wayside Question`,
  restMsg: (name) => `${name} stops at a wayside space. A quiet stretch of road. Rest a moment.`,
  restLog: 'A quiet stretch of road. Rest a moment.',
};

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
    case 'wayside':
      return { msg: WAYSIDE.landMsg(n, e.at), log: { text: WAYSIDE.landLog(n), type: 'wayside' } };
    case 'rest':
      return { msg: WAYSIDE.restMsg(n), log: { text: WAYSIDE.restLog, type: 'system' } };
    case 'bonus':
      return { msg: QUIZ_UI.bonusMsg(n, e.steps), log: { text: QUIZ_UI.bonusLog(n, e.steps, e.to), type: 'bonus' } };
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
  names: 'Names:',
  nameLabels: ['Pilgrim 1', 'Pilgrim 2', 'Pilgrim 3', 'Pilgrim 4'],
  namesHelper: 'Type a name, or leave a box blank to keep the name shown.',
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

// The one-time note that the game now works offline (Phase 7, D-14, D-16): plain fact first, then the joke. Plain periods
// and no exclamation mark. needsInternet is the label shown beside an external link while the browser is offline (D-15):
// lower case in parentheses, with the leading space added where it is shown.
export const OFFLINE = {
  note: 'Ready to play offline. The road no longer depends on the Wi-Fi.',
  needsInternet: '(needs internet)',
};

// Play screen.
export const PLAY = {
  header: "✠ The Pilgrim's Predestined Path ✠",
  logTitle: "The Pilgrim's Journal",
  // Phase 6 (D-11, D-12, D-15, D-21): the Pass-to button and handoff, the recap, the journal sheet, the standings and the board name.
  passTo: (name) => `Pass to ${name}`,
  // Ends with one space: the reducer's turn message follows it.
  passPrefix: (name) => `Pass to ${name}. `,
  handoffHint: 'Tap to see the board.',
  lastTurn: 'Last turn',
  journal: 'Journal',
  pilgrims: 'Pilgrims',
  trapped: (color) => `Trapped: needs ${color}`,
  chipName: (name, at, trap) => (trap ? `${name}, space ${at}, trapped, needs ${trap}` : `${name}, space ${at}`),
  closeSheet: 'Back to the board',
  boardLabel: 'Game board. Drag or use the arrow keys to look around.',
  floater: (n) => `+${n}`,
};

// Settings sheet and the setup switches (Phase 6, D-15, D-21). Strings only.
export const SETTINGS = {
  title: 'Settings',
  on: 'On',
  off: 'Off',
  large: 'Large text',
  largeHelper: 'Bigger words everywhere, on the board too.',
  sound: 'Sound',
  soundHelper: 'Soft sound effects. No music.',
};

// The Graphics choice on the setup screen and in Settings (Phase 6.1, D-02). nowShowing takes the name of the tier the
// session draws (one of the three options after Auto), so the line reads the same wherever it shows.
export const GRAPHICS = {
  label: 'Graphics',
  options: { auto: 'Auto', high: 'High', low: 'Low', classic: 'Classic' },
  helper: 'Auto picks what suits this device. Classic is the flat map.',
  nowShowing: (tierName) => 'Now showing: ' + tierName,
};

// The Bible translation choice on the setup screen (Phase 7, D-05), and the read-in-context link wording (D-08). helper takes the full name of the picked translation
// (Berean Standard Bible, King James Version or NET Bible), so the line reads the same wherever it shows. The button names
// come from the translation registry, not from here.
export const BIBLE = {
  label: 'Bible translation',
  helper: (fullName) => 'Verses show in the ' + fullName + '. Change it any time.',
  // The link to the whole chapter on the translation's reader (D-08). The accessible name holds the visible words (WCAG 2.5.3).
  readInContext: 'Read in context',
  readInContextName: (ref, host) => 'Read in context: ' + ref + ', on ' + host,
  // The credits panel (BIB-03, D-07). The notices themselves are legal text and live in translations.js (NOTICES).
  credits: {
    button: 'Bible credits',
    title: 'Bible credits',
    intro: 'Notices for the three translations. This page works with no internet.',
    headings: { bsb: 'Berean Standard Bible (BSB)', kjv: 'King James Version (KJV)', net: 'NET Bible (NET)' },
    esvSentence: 'This game does not include the ESV.',
    esvLink: 'Read the ESV on esv.org',
    close: 'Close credits',
  },
};

// The "Where translations differ" notes in Go deeper (Phase 7, BIB-06, D-10, D-11, D-21). One note per verse where the
// wording of the key phrase matters. A group is the phrase in quotes and the abbreviations of the translations that use
// it, in picker order (BSB, KJV, NET). The wording is fixed and the same whichever translation is picked; the lines are
// approved on the D-13 sheet. This module has no import statement, so parts() takes the abbreviations as plain strings
// and marks the NET designation with the object { net: true }; the card turns that marker into the linked "(NET)" that
// the NET's terms ask for after every NET quotation (BIB-04). line() writes the same line as plain text.
function joinAbbrs(abbrs) {
  if (abbrs.length < 2) return abbrs.join('');
  return abbrs.slice(0, -1).join(', ') + ' and ' + abbrs[abbrs.length - 1];
}

export const DIFFERENCES = {
  heading: 'Where translations differ',
  notes: [
    {
      ref: 'Acts 13:48',
      groups: [
        { phrase: 'appointed', abbrs: ['BSB', 'NET'] },
        { phrase: 'ordained', abbrs: ['KJV'] },
      ],
      why: 'The old word sounds like a decree and the newer word like a schedule, so it pays to hear both.',
    },
    {
      ref: 'Romans 9:22',
      groups: [
        { phrase: 'prepared for destruction', abbrs: ['BSB', 'NET'] },
        { phrase: 'fitted to destruction', abbrs: ['KJV'] },
      ],
      why: 'None of these wordings says who does the preparing, so read the verses around it before you decide.',
    },
    {
      ref: '1 Timothy 2:4',
      groups: [
        { phrase: 'everyone', abbrs: ['BSB'] },
        { phrase: 'all men', abbrs: ['KJV'] },
        { phrase: 'all people', abbrs: ['NET'] },
      ],
      why: 'Each word can be heard as every single person or as people of every kind, which is the very thing this card is about.',
    },
  ],
  // The phrase line as a list of strings and { net: true } markers: the reference, a colon, then each group as the phrase
  // in straight double quotes, " in " and the members; a space and the marker follow a group that has NET among its members.
  parts: (note) => {
    const out = [note.ref + ': '];
    const add = (piece) => {
      if (typeof piece === 'string' && typeof out[out.length - 1] === 'string') out[out.length - 1] += piece;
      else out.push(piece);
    };
    note.groups.forEach((g, i) => {
      if (i > 0) add('; ');
      add('"' + g.phrase + '" in ' + joinAbbrs(g.abbrs));
      if (g.abbrs.includes('NET')) {
        add(' ');
        add({ net: true });
      }
    });
    add('.');
    return out;
  },
  // The same line as plain text, with each marker written "(NET)".
  line: (note) => DIFFERENCES.parts(note).map((p) => (typeof p === 'string' ? p : '(NET)')).join(''),
};

// The plate that shows when the 3D road takes more than a moment to load (Phase 6.1). Three plain periods, no ellipsis glyph.
export const BOARD_LOADING = 'Laying the road...';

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

// Phase 5 quiz labels (strings only in this plan; the wording settles at the tracer sign-off). The trapped lines are
// keyed by the trap space (35, 65, 98). Nothing here speaks about the player's own standing before God (ACC-06): a
// result line speaks only about the answer.
export const QUIZ_UI = {
  switchLabel: 'Quiz mode',
  on: 'On',
  off: 'Off',
  helper: 'Pick one of three answers before the answer is shown. Talk it over if you like; the pilgrim whose turn it is makes the call. A right answer moves your pilgrim 2 plain spaces ahead. A wrong answer or Pass has no penalty.',
  prompt: 'Which would Reformed Christians say?',
  letters: ['A', 'B', 'C'],
  pass: 'Pass and show the answer',
  trapped: {
    35: 'No bonus from the Slough, but give it a try.',
    65: 'No bonus from the Dark Night, but give it a try.',
    98: 'No bonus from the Valley, but give it a try.',
  },
  result: { correct: 'Correct.', wrong: 'Not this time. No penalty.', pass: 'Passed. No penalty.' },
  // correct and notReformed left the reveal in Phase 6.1 (the tags below replace them). They stay here because
  // scripts/signoff.mjs prints the signed-off Phase 5 sheets from them and src/content/signoff.test.js fails if that text changes.
  correct: 'Correct answer',
  yourPick: 'Your pick',
  notReformed: 'Not the Reformed answer',
  // The answer tags (Phase 6.1, D-15). Every revealed option wears one. Another tradition is never called a heresy or
  // an error (ACC-08). traditionName is the name line of a tradition option; tagLegend is the How to Play rule
  // (UI-SPEC wording, set as short sentences so it holds grade 8, ACC-07).
  tags: { answer: 'The answer', heresy: 'Named heresy', error: 'Named error', common: 'Common error', tradition: 'Another tradition' },
  traditionName: { arminian: 'Arminian', catholic: 'Roman Catholic', lutheran: 'Lutheran' },
  tagLegend: 'After you answer, each wrong choice wears a tag. Named heresy: a church council or synod condemned it. Named error: it has a well-known name. Common error: no famous name. Another tradition: never called a heresy.',
  // The bonus (QUIZ-04, D-13 to D-16): a game reward for a right answer, told only as steps on the road. The card
  // footer shows the note before Continue; the journal gets bonusLog after it.
  bonusNote: (steps, to) => (steps === 1 ? `Continue, and your pilgrim moves ahead 1 space, to space ${to}.` : `Continue, and your pilgrim moves ahead ${steps} spaces, to space ${to}.`),
  noRoom: 'The road ahead is too short for a bonus.',
  shortcutBonus: (hop, steps, to) => `Continue, and your pilgrim takes the shortcut to space ${hop}, then moves ahead ${steps} ${steps === 1 ? 'space' : 'spaces'}, to space ${to}.`,
  trappedCorrect: 'No bonus from here, but well answered.',
  bonusMsg: (name, steps) => `${name} moves ahead ${steps} ${steps === 1 ? 'space' : 'spaces'}.`,
  bonusLog: (name, steps, to) => `${name}: right answer, +${steps} to #${to}`,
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
  epigraph: { anchors: ['Calvin, Institutes III.24.5 (Beveridge 1845)'], why: 'Verified word for word against the CCEL text of the Beveridge translation; its verification record is the inst III.24.5 extract in sources/. A pastoral line about where to look for assurance.' },
  'tulip.label': { anchors: ['Dort, the five heads of doctrine'], why: 'The five points are the Canons of Dort answering the Arminians, so the label names Dort and not Calvin.' },
  'tulip.T': { anchors: ['Dort III/IV.3', 'WCF 9.1', 'Remonstrance Art. III'], why: 'Dort III/IV.3 says that without the regenerating grace of the Holy Spirit people are neither able nor willing to return to God. Remonstrance Art. III also says that a person in the state of apostasy and sin can of himself neither think, will nor do anything truly good, and that he must be born again, so the two statements share much of the claim. The gloss follows the Dort wording and does not say the Remonstrance denies it. The card joke is aimed at the game.' },
  'tulip.U': { anchors: ['WCF 3.5', 'Remonstrance Art. I'], why: 'WCF 3.5 puts election without any foresight of faith or good works. Remonstrance Art. I speaks of God saving those who, through the grace of the Holy Ghost, shall believe and shall persevere in this faith to the end, and of leaving the incorrigible and unbelieving in sin and under wrath. It does not use the word foreseen. The gloss line about faith God saw coming is our reading of that wording, set against the WCF 3.5 denial.' },
  'tulip.L': { anchors: ['Dort II.3', 'Dort II.8', 'Remonstrance Art. II'], why: 'Dort II.3 calls the death of Christ sufficient to expiate the sins of the whole world, and Dort II.8 says its saving efficacy extends to the elect alone, those given to Christ by the Father. Remonstrance Art. II says Christ died for all men and for every man and obtained for them all redemption and the forgiveness of sins, yet that no one actually enjoys this forgiveness except the believer. The distinctive claim is the Dort II.8 one: the saving efficacy of his death is for those given to him.' },
  'tulip.I': { anchors: ['WCF 10.1', 'Dort III/IV.16', 'Remonstrance Art. IV'], why: 'WCF 10.1 says God effectually calls those he has predestinated and that they come most freely, being made willing by his grace; Dort III/IV.16 says regeneration does not treat people as senseless stocks and blocks. Remonstrance Art. IV says all good is to be ascribed to the grace of God in Christ, but that as respects the mode of the operation of this grace it is not irresistible, since it is written of many that they have resisted the Holy Ghost. The distinctive claim is that the call of WCF 10.1 is effectual.' },
  'tulip.P': { anchors: ['WCF 17.1', 'WCF 17.3', 'Remonstrance Art. V'], why: 'WCF 17.1 says those whom God has accepted and effectually called can neither totally nor finally fall away, and WCF 17.3 says they may fall into grievous sins and for a time continue therein. Remonstrance Art. V says Christ keeps believers from falling, on the condition it names (that they are ready for the conflict, desire his help and are not inactive), so that they cannot be plucked out of his hands. It adds that whether they are capable, through negligence, of forsaking the first beginnings of their life in Christ must be more particularly determined out of the Holy Scripture. So Art. V leaves that question open and does not affirm a fall from grace. The distinctive claim is the WCF 17.1 one: they shall certainly persevere to the end.' },
  'rules.shortcuts': { anchors: ['WCF 3.5'], why: 'Nobody earns the shortcuts, which matches election without conditions. Replaces a line that implied some pilgrims are favored.' },
  'rules.overshoot': { anchors: [], why: 'plain: states the overshoot rule (D-02) so the game explains what the engine does.' },
  'space.42.desc': { anchors: [], why: 'plain: the line names the Reformation slogan sola fide (faith alone) instead of a saying that scholars doubt Luther ever spoke. No quotation of Luther is on the board or on his card.' },
  'play.logTitle': { anchors: [], why: 'plain: a neutral title, so the log is no longer named after the heavenly register.' },
};
