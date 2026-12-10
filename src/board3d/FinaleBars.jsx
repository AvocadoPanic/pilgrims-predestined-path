import { BG } from '../ui/tokens.js';

/* The letterbox bars of the finale (plan 06.1-20, D-08): two bars, each 8 percent of the board rectangle's height, one at
   the top and one at the bottom, sliding in over the finale's bars span and staying. They are decoration (aria-hidden, no
   pointer events, no text) and take the page's own background color.
   How far in they are is one custom property, --bars (0 out, 1 in), on the holder: Board3D writes it each frame the world
   reports (finale.js says the number), so this component never re-renders to move them. The holder starts at `start`, 1 when
   the finale is already over (a world made after it, a tap), so no bar ever slides in after a skip. Rendered only on the 3D
   tiers while the finale plays and after it, never under reduced motion; elsewhere nothing of it is in the page. */
const BAR = {
  position: 'absolute',
  left: 0,
  right: 0,
  height: '8%',
  background: BG,
  pointerEvents: 'none',
  willChange: 'transform',
};

export default function FinaleBars({ holderRef, start }) {
  return (
    <div ref={holderRef} aria-hidden="true" data-finale-bars="" style={{ position: 'absolute', inset: 0, zIndex: 10, overflow: 'hidden', pointerEvents: 'none', '--bars': String(start) }}>
      <div data-finale-bar="top" style={{ ...BAR, top: 0, transform: 'translateY(calc(var(--bars) * 100% - 100%))' }} />
      <div data-finale-bar="bottom" style={{ ...BAR, bottom: 0, transform: 'translateY(calc(100% - var(--bars) * 100%))' }} />
    </div>
  );
}
