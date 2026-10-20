import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import QuestionMarker from './QuestionMarker.jsx';
import { WAYSIDE } from './content/copy.js';
import { SPACES } from './game/board.js';

// Render tests for the question-space marker (QST-01, D-05). It is a pure graphic, so it renders from props
// alone under renderToString in the node environment; there is no jsdom.

const FILLS = { red: '#D94F4F', green: '#3EA55E', blue: '#4A90D9', yellow: '#E8C840', orange: '#E07830', purple: '#9055C8' };
const html = (color, n = 5) => renderToString(<QuestionMarker x={100} y={50} fill={FILLS[color]} label={WAYSIDE.markerLabel(n, color)} />);

describe('the question marker on each of the six colors', () => {
  it('names the space, its color and that it is a question space', () => {
    expect(html('purple')).toContain('role="img"');
    expect(html('purple')).toContain('aria-label="Space 5, purple, question space"');
  });

  it.each(Object.keys(FILLS))('%s: a radius-9 circle in the space color and a hidden gold ? with a dark halo', (color) => {
    const out = html(color);
    expect(out).toContain(`aria-label="${WAYSIDE.markerLabel(5, color)}"`);
    expect(out).toMatch(new RegExp(`<circle[^>]*r="9"[^>]*fill="${FILLS[color]}"`));
    expect(out).toMatch(/<circle[^>]*r="10"[^>]*fill="rgba\(0,0,0,0\.3\)"/);
    const text = out.match(/<text[^>]*>([^<]*)<\/text>/);
    expect(text).not.toBeNull();
    expect(text[1]).toBe('?');
    expect(text[0]).toContain('aria-hidden="true"');
    expect(text[0]).toContain('fill="#daa520"');
    expect(text[0]).toContain('stroke="#1a0e16"');
    expect(text[0]).toContain('paint-order="stroke"');
  });

  it('is centered on the space and carries no words of its own', () => {
    const out = html('red');
    expect(out).toMatch(/<circle[^>]*cx="100"[^>]*cy="50"/);
    expect(out).toMatch(/<text[^>]*x="100"[^>]*y="54.5"/);
    expect(out.replace(/<[^>]+>/g, '')).toBe('?');
  });

  it('takes its label from the copy module for every flagged space', () => {
    const flagged = SPACES.filter((s) => s.question);
    expect(flagged.length).toBeGreaterThan(0);
    flagged.forEach((s) => {
      expect(html(s.color, s.i)).toContain(`aria-label="Space ${s.i}, ${s.color}, question space"`);
    });
  });
});
