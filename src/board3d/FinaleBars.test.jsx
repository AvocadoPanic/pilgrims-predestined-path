import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import FinaleBars from './FinaleBars.jsx';

// The letterbox bars of the Glorification finale (GFX-03, plan 06.1-20, D-08). Pure decoration: hidden from assistive
// technology, no pointer events, no text, and the slide is one custom property so the component never re-renders to move.

const html = (start) => renderToString(<FinaleBars holderRef={{ current: null }} start={start} />);

describe('FinaleBars', () => {
  it('is aria-hidden, click-through and holds no text', () => {
    const h = html(0);
    expect(h).toContain('aria-hidden="true"');
    expect(h).toContain('pointer-events:none');
    expect(h.replace(/<[^>]*>/g, '')).toBe('');
  });

  it('has a top and a bottom bar, each 8 percent of the board', () => {
    const h = html(0);
    expect(h).toContain('data-finale-bar="top"');
    expect(h).toContain('data-finale-bar="bottom"');
    expect(h.match(/height:8%/g)).toHaveLength(2);
  });

  it('starts at the given slide, 0 out and 1 in, so a skipped finale never slides a bar in late', () => {
    expect(html(0)).toContain('--bars:0');
    expect(html(1)).toContain('--bars:1');
  });

  it('moves the bars by the --bars property alone', () => {
    const h = html(0);
    expect(h).toContain('translateY(calc(var(--bars) * 100% - 100%))');
    expect(h).toContain('translateY(calc(100% - var(--bars) * 100%))');
  });
});
