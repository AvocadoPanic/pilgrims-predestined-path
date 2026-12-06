import { rootScaleStyle, PAGE_GRADIENT, FONT, TEXT } from '../ui/tokens.js';

/* Props for the one app root, shared by every screen (UI-SPEC "Verification Hooks").
   screen is 'setup', 'play' or 'end'. ui is { layout, large }: layout is the layout store's snapshot
   ('phone', 'wide-full' or 'wide-compact') and large is the big-type setting.
   The root is fixed to the viewport and sets the two scale units, --u and --t, that every size below it is
   written in; dialogs inherit them through the DOM. It does not scroll by itself: a screen that may be taller
   than the viewport adds overflowY to the style it spreads from here.
   data-density is present for a wide layout only. Each call returns a fresh style object. */
export function rootProps(screen, ui) {
  const wide = ui.layout !== 'phone';
  return {
    'data-screen': screen,
    'data-layout': wide ? 'wide' : 'phone',
    ...(wide ? { 'data-density': ui.layout === 'wide-compact' ? 'compact' : 'full' } : {}),
    'data-large-text': ui.large ? 'on' : 'off',
    style: {
      ...rootScaleStyle(ui.layout, ui.large),
      position: 'fixed',
      inset: 0,
      height: '100dvh',
      boxSizing: 'border-box',
      overflow: 'hidden',
      background: PAGE_GRADIENT,
      fontFamily: FONT,
      color: TEXT,
    },
  };
}
