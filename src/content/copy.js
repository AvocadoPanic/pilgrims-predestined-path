// Every player-facing string lives in this file. Game modules never import it, and it imports nothing:
// no React, no engine, no board. The view merges this text with the board structure by space index.
// Anchors for rewritten lines will live in an unrendered export added by a later plan. Do not quote
// retired lines in comments, because the source scan would flag them.

export const PLAYER_NAMES = ['The Elect', 'The Pilgrim', 'The Saint', 'The Vessel'];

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
      return { msg: `The deck is shuffled. The outcome is fixed. ${n}, submit to Providence.`, log: { text: '⸭ The decree is sealed. ⸭', type: 'system' } };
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
      return { msg: `${names[e.player]}, the decree awaits.${e.need ? ` (stuck — need ${e.need})` : ''}`, log: null };
    default:
      return { msg: null, log: null };
  }
}
