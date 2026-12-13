import { SPACES } from '../game/board.js';
import { PLAYER_NAMES, SPACE_TEXT, narrate } from '../content/copy.js';
import { PILGRIMS } from '../ui/tokens.js';
import { turnKey, passPrefixPlayer } from '../ui/turnView.js';
import { resolveNames } from '../ui/namesStore.js';

/* ═══════════════════ VIEW MODEL ═══════════════════ */
/* Everything the play and end screens show, derived from the reducer state alone. Pure: no React, no browser
   global, no state of its own, so the same reducer state always gives the same screen. */

/* Board structure plus text, in the shape SVGBoard reads. */
export const VIEW_SPACES = SPACES.map((s) => {
  let special = null;
  if (s.type === 'named') special = SPACE_TEXT.named[s.i];
  else if (s.type === 'dot') special = { color: s.trap, ...SPACE_TEXT.dot[s.i] };
  else if (s.type === 'shortcut') special = { to: s.to, ...SPACE_TEXT.shortcut[s.i] };
  else if (s.type === 'landmark') special = SPACE_TEXT.landmark[s.i];
  else if (s.type === 'final') special = SPACE_TEXT.final;
  return { i: s.i, color: s.color, type: s.type, special, question: s.question === true };
});

/* Events whose journal line belongs to a pilgrim: the line carries that pilgrim's id, and journalStyle gives it
   the pilgrim's tint unless its type decides the color first. */
const OWNED_EVENTS = ['stillTrapped', 'freed', 'jump', 'move', 'bonus'];

/* g is the reducer state. names is the optional raw list from the setup fields: a blank entry, or no list at all,
   gives the default name from PLAYER_NAMES, so a call with one argument gives the screen it always gave. Returns
   { phase, cur, ts, seed, players, card, winner, msg, log, recap, next, question, turnKey, passPrefix }:
   players are [{ id, position, name, color, ink, field, tint, trap }] in id order, which is turn order, with
   color the token fill and trap the color that frees a trapped pilgrim (null when free); log entries are
   { text, type, player? }; recap is the newest log entry that is not a system line (null before the first draw);
   next is the pilgrim who plays after cur; question is the open question card, or null; turnKey counts the deal and
   turn events (the handoff is keyed by it); passPrefix is the players entry the wide turn message names before the
   reducer's message, from the start of a turn that follows a question card until that pilgrim draws, else null. */
export function viewModel(g, names) {
  const shown = resolveNames(names, PLAYER_NAMES);
  const players = g.players.map((p) => {
    const look = PILGRIMS[p.id];
    return {
      id: p.id,
      position: p.position,
      name: shown[p.id],
      color: look.fill,
      ink: look.ink,
      field: look.field,
      tint: look.tint,
      trap: g.stuck[p.id] || null,
    };
  });

  let card = g.card;
  if (card && card.type === 'location') {
    const place = SPACE_TEXT.named[card.target];
    card = { ...card, name: place.name, icon: place.icon };
  }

  let msg = '';
  const log = [];
  g.events.forEach((e) => {
    const t = narrate(e, shown);
    if (t.msg !== null) msg = t.msg;
    if (t.log) log.push(OWNED_EVENTS.includes(e.type) ? { ...t.log, player: e.player } : t.log);
  });

  let recap = null;
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i].type !== 'system') {
      recap = log[i];
      break;
    }
  }

  const count = players.length;
  const next = count > 0 ? players[(g.cur + 1) % count] : null;
  const question = g.phase === 'play' && g.ts === 'question' && g.question ? g.question : null;
  const cue = passPrefixPlayer(g.events, SPACES);

  return {
    phase: g.phase,
    cur: g.cur,
    ts: g.ts,
    seed: g.seed,
    players,
    card,
    winner: g.winner !== null && g.winner !== undefined ? players[g.winner] : null,
    msg,
    log,
    recap,
    next,
    question,
    turnKey: turnKey(g.events),
    passPrefix: cue === null ? null : players[cue] || null,
  };
}
