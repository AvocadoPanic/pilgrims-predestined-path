/* Which space-name plates the 3D road shows (GFX-05). Pure: no DOM, no three.js. PlateLayer measures the plates and the
   board rectangle and calls choosePlates once a frame; this file only knows which spaces have a plate, what each says,
   and which few of them fit on screen at once (UI-SPEC "Labels and markers over the scene"). */
import { NAMED_IDX, DOT_IDX, SHORTCUT_IDX, LANDMARK_IDX, FINAL_IDX } from '../game/board.js';
import { BOARD, SPACE_TEXT } from '../content/copy.js';
import { TEXT, TEXT_MUTED, ACCENT, SETBACK } from '../ui/tokens.js';

/* Space 0, the 6 named, the 3 trap, the 2 shortcut and the 7 landmark spaces, and Glorification: the spaces the Classic
   board labels. Ascending. */
export const PLATE_SPACES = [0, ...NAMED_IDX, ...Object.keys(DOT_IDX).map(Number), ...Object.keys(SHORTCUT_IDX).map(Number), ...LANDMARK_IDX, FINAL_IDX].sort((a, b) => a - b);

const oneLine = (name) => name.replace(/\n/g, ' ');

/* What a plate says: { text, color, icon } for a plate space, or null for any other index. Colors are those of the
   Classic board's labels: START in SETBACK, named and trap names in TEXT, landmark names in TEXT_MUTED, shortcut names and
   Glorification in ACCENT. Only a named space has an icon. */
export function plateText(i) {
  if (i === 0) return { text: BOARD.start, color: SETBACK, icon: null };
  if (i === FINAL_IDX) return { text: BOARD.glorification, color: ACCENT, icon: null };
  const named = SPACE_TEXT.named[i];
  if (named) return { text: oneLine(named.name), color: TEXT, icon: named.icon };
  const dot = SPACE_TEXT.dot[i];
  if (dot) return { text: oneLine(dot.name), color: TEXT, icon: null };
  const shortcut = SPACE_TEXT.shortcut[i];
  if (shortcut) return { text: oneLine(shortcut.name), color: ACCENT, icon: null };
  const landmark = SPACE_TEXT.landmark[i];
  if (landmark) return { text: oneLine(landmark.name), color: TEXT_MUTED, icon: null };
  return null;
}

/* True when two { x, y, w, h } boxes share area (boxes that only touch at an edge do not overlap). */
export function overlaps(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/* The top edge for a box, starting at rect.y, that overlaps none of the obstacles: each obstacle it meets lifts it until
   its bottom is gap above that obstacle's top. Only moves up, so it ends after at most one lift per obstacle. */
export function liftClear(rect, obstacles, gap) {
  let y = rect.y;
  for (let pass = 0; pass <= obstacles.length; pass++) {
    const box = { x: rect.x, y, w: rect.w, h: rect.h };
    const hit = obstacles.find((o) => overlaps(box, o));
    if (!hit) return y;
    y = hit.y - gap - rect.h;
  }
  return y;
}

/* Picks the plates to show, as space indexes in priority order. candidates is [{ i, rect: { x, y, w, h }, inBoard }]:
   rect is where the plate would stand and inBoard says it lies wholly inside the board rectangle. Only in-board
   candidates are considered. Priority: GLORIFICATION, then START, then the active space, then the plate spaces ahead of
   the active space, nearest first, then those behind it, nearest first. A candidate whose box overlaps one already chosen
   is dropped, and at most max are returned. */
export function choosePlates({ active, candidates, max = 4 }) {
  if (!Array.isArray(candidates) || !(max > 0)) return [];
  const at = Number.isFinite(active) ? active : 0;
  const seen = new Set();
  const ranked = [];
  for (const c of candidates) {
    if (!c || c.inBoard !== true || seen.has(c.i)) continue;
    seen.add(c.i);
    let group;
    let dist = 0;
    if (c.i === FINAL_IDX) group = 0;
    else if (c.i === 0) {
      group = 0;
      dist = 1;
    } else if (c.i === at) group = 1;
    else if (c.i > at) {
      group = 2;
      dist = c.i - at;
    } else {
      group = 3;
      dist = at - c.i;
    }
    ranked.push({ c, group, dist });
  }
  ranked.sort((a, b) => a.group - b.group || a.dist - b.dist);
  const chosen = [];
  for (const { c } of ranked) {
    if (chosen.length >= max) break;
    if (chosen.some((k) => overlaps(k.rect, c.rect))) continue;
    chosen.push(c);
  }
  return chosen.map((c) => c.i);
}
