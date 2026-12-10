import { QUIZ_UI } from '../content/copy.js';
import { TAG, SIZE, RADIUS, u } from '../ui/tokens.js';

/* One answer tag chip on a revealed quiz option (Phase 6.1, D-15; UI-SPEC "Question card and answer tags", chip
   anatomy). The shape and the label carry the meaning and color is redundancy (WCAG 1.4.1): a check mark for the right
   answer, a filled diamond for a heresy, a filled triangle for a named error, an open circle for a common error and an
   open square for another tradition. The shape is decorative and aria-hidden, so the chip's accessible text is its
   label. The label comes from QUIZ_UI.tags and the colors from TAG; no wording is typed here. */

// The glyph of each tag on a 16 by 16 box, painted in currentColor. The check is a polyline so the correct-answer
// draw-in animation (app.css, ppp-check) finds it inside the right row.
const SHAPES = {
  answer: <polyline points="3,8.5 6.5,12 13,4.5" fill="none" stroke="currentColor" strokeWidth="2" />,
  heresy: <polygon points="8,1 15,8 8,15 1,8" fill="currentColor" />,
  error: <polygon points="8,2 15,14 1,14" fill="currentColor" />,
  common: <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="2" />,
  tradition: <rect x="2" y="2" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" />,
};

export default function TagChip({ tag }) {
  const key = Object.hasOwn(SHAPES, tag) ? tag : 'common';
  const colors = TAG[key];
  return (
    <span
      data-tag-chip={key}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: u(4),
        minHeight: u(24),
        padding: u(4) + ' ' + u(8),
        boxSizing: 'border-box',
        borderRadius: RADIUS.full,
        border: '1px solid ' + colors.border,
        background: colors.fill,
        color: colors.text,
        fontSize: SIZE.label,
        lineHeight: 1.4,
        fontWeight: 700,
        overflowWrap: 'break-word',
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" style={{ flex: '0 0 auto', width: u(12), height: u(12) }}>
        {SHAPES[key]}
      </svg>
      {QUIZ_UI.tags[key]}
    </span>
  );
}
