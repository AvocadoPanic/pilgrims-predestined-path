import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import BoardViewport from './BoardViewport.jsx';
import { PLAY } from '../content/copy.js';
import { BG, MOTION } from '../ui/tokens.js';

// The server render: no size is known yet, so the stage sits at its default place.
const html = (props = {}) =>
  renderToString(
    <BoardViewport target={[75, 1015]} targetIndex={0} label={PLAY.boardLabel} {...props}>
      <svg data-probe="board" />
    </BoardViewport>,
  );

// Splits the markup into the viewport's opening tag, the stage's opening tag and what the stage holds.
function parts(markup) {
  const m = markup.match(/^<div([^>]*)><div([^>]*)>(.*)<\/div><\/div>$/s);
  if (!m) throw new Error(`unexpected markup: ${markup}`);
  return { view: m[1], stage: m[2], inside: m[3] };
}
const styleOf = (tag) => (tag.match(/style="([^"]*)"/) || [null, ''])[1];

describe('BoardViewport, rendered with no measured size (UI-SPEC "Board Camera")', () => {
  it('is a focusable group named by the label it is given', () => {
    const { view } = parts(html());
    expect(view).toContain('role="group"');
    expect(view).toContain(`aria-label="${PLAY.boardLabel}"`);
    expect(view).toContain('tabindex="0"');
  });

  it('says which space it is centered on', () => {
    expect(parts(html()).view).toContain('data-camera-target="0"');
    expect(parts(html({ target: [480, 60], targetIndex: 133 })).view).toContain('data-camera-target="133"');
  });

  it('clips the stage, paints the page background behind it and leaves pinch zoom to the browser', () => {
    const style = styleOf(parts(html()).view);
    expect(style).toContain('position:relative');
    expect(style).toContain('overflow:hidden');
    expect(style).toContain(`background:${BG}`);
    expect(style).toContain('touch-action:pinch-zoom');
  });

  it('keeps a drag from selecting the board text', () => {
    expect(styleOf(parts(html()).view)).toContain('user-select:none');
  });

  it('renders the same with a snapKey, which only matters once the view is measured', () => {
    expect(parts(html({ snapKey: '3:1' }))).toEqual(parts(html()));
  });

  it("merges the caller's style into the viewport", () => {
    const style = styleOf(parts(html({ style: { height: '300px', borderRadius: '12px' } })).view);
    expect(style).toContain('height:300px');
    expect(style).toContain('border-radius:12px');
    expect(style).toContain('overflow:hidden');
  });

  it('sizes the stage in text units, 1.75 per board unit', () => {
    const style = styleOf(parts(html()).stage);
    expect(style).toContain('width:calc(920 * 1.75 * var(--t))');
    expect(style).toContain('height:calc(1080 * 1.75 * var(--t))');
  });

  it('places the stage at translate(0px, 0px) until the view is measured', () => {
    expect(styleOf(parts(html()).stage)).toContain('transform:translate(0px, 0px)');
    expect(styleOf(parts(html({ target: [480, 60], targetIndex: 133 })).stage)).toContain('transform:translate(0px, 0px)');
  });

  it('moves the stage with a transition on transform only, and with none before the first measurement', () => {
    expect(styleOf(parts(html()).stage)).toContain(`transition:transform 0ms ${MOTION.glide.ease}`);
  });

  it('keeps the stage on its own compositor layer, the remedy the glide spike measured', () => {
    expect(styleOf(parts(html()).stage)).toContain('will-change:transform');
  });

  it('puts its children inside the stage', () => {
    expect(parts(html()).inside).toBe('<svg data-probe="board"></svg>');
  });
});
