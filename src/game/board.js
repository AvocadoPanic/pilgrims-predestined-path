// Board structure with no text: which space has which color and kind. Names, icons and
// descriptions live in the view (and later the copy module) and are merged in by space index.

export const COLORS = ['red', 'green', 'blue', 'yellow', 'orange', 'purple'];
export const NAMED_IDX = [8, 24, 42, 74, 90, 108]; // ascending; fixes the location card order (D-05)
export const DOT_IDX = { 35: 'orange', 65: 'blue', 98: 'green' }; // trap space -> escape color
export const SHORTCUT_IDX = { 48: 60, 85: 97 }; // landing space -> destination
export const LANDMARK_IDX = [17, 55, 70, 80, 103, 118, 127];
export const FINAL_IDX = 133;
// Question spaces (Phase 5, QST-01) are an overlay flag, never a color or a type (D-05): a flagged space keeps its
// color and stays 'normal', so findNext, every card's movement and the deck are unchanged. The set is the 22
// busiest-per-slice spaces measured on the real reducer in 05-RESEARCH.md "Placement and density". Plan 05-03
// re-measures it with scripts/simulate.mjs and gates it in src/game/density.test.js.
export const QUESTION_IDX = [5, 11, 14, 20, 26, 30, 37, 44, 46, 52, 61, 63, 72, 77, 83, 87, 96, 101, 105, 110, 114, 120];

export function buildSpaces() {
  return Array.from({ length: FINAL_IDX + 1 }, (_, i) => {
    const s = { i, color: COLORS[i % 6], type: 'normal' };
    if (NAMED_IDX.includes(i)) {
      s.type = 'named';
      s.color = 'pink';
    } else if (i in DOT_IDX) {
      s.type = 'dot';
      s.color = DOT_IDX[i];
      s.trap = DOT_IDX[i];
    } else if (i in SHORTCUT_IDX) {
      s.type = 'shortcut';
      s.to = SHORTCUT_IDX[i];
    } else if (LANDMARK_IDX.includes(i)) {
      s.type = 'landmark';
    }
    if (QUESTION_IDX.includes(i) && s.type === 'normal') s.question = true;
    if (i === FINAL_IDX) s.type = 'final';
    return s;
  });
}

export const SPACES = buildSpaces();

// The Quiz mode bonus (QUIZ-04): a right answer moves the pilgrim up to this many plain spaces.
export const QUIZ_BONUS_STEPS = 2;

// The bonus walk (D-13, D-15). From `from`, count up to `steps` plain spaces ahead: type 'normal' with no question
// marker. Traps, shortcuts, named spaces, landmarks and question spaces are skipped without being counted, and the
// walk never reaches FINAL_IDX, so the bonus can never win a game or land on anything that opens a card. Returns the
// last counted space (or `from` when none was found) and how many were counted.
export function bonusWalk(from, steps = QUIZ_BONUS_STEPS) {
  let to = from;
  let counted = 0;
  for (let i = from + 1; i < FINAL_IDX && counted < steps; i++) {
    if (SPACES[i].type === 'normal' && !SPACES[i].question) {
      to = i;
      counted++;
    }
  }
  return { to, steps: counted };
}

// The next space after pos with the given color, skipping `skip` matches. When no space of that
// color is left ahead the answer is the final space (D-02, kept on purpose).
export function findNext(pos, color, skip) {
  let found = 0;
  for (let i = pos + 1; i <= FINAL_IDX; i++) {
    if (SPACES[i].color === color) {
      found++;
      if (found > skip) return i;
    }
  }
  return FINAL_IDX;
}
