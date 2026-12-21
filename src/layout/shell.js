import { rootScaleStyle, PAGE_GRADIENT, FONT, TEXT } from '../ui/tokens.js';

/* Props for the one app root, shared by every screen (UI-SPEC "Verification Hooks").
   screen is 'setup', 'play' or 'end'. ui is { layout, large, sound }: layout is the layout store's snapshot
   ('phone', 'wide-full' or 'wide-compact') and large is the big-type setting.
   The root is fixed to the viewport and sets the two scale units, --u and --t, that every size below it is
   written in; dialogs inherit them through the DOM. It does not scroll by itself: a screen that may be taller
   than the viewport adds overflowY to the style it spreads from here.
   data-density is present for a wide layout only. data-sound reports the sound store's snapshot ('on', 'off', or
   'none' when the browser has no Web Audio) and is present only when ui.sound is defined. data-tier is the graphics tier
   this session draws ('high', 'low' or 'classic') and data-graphics the stored Graphics choice ('auto', 'high', 'low'
   or 'classic'); each is present only when ui.tier or ui.graphics is defined. data-translation is the translation in use ('bsb', 'kjv' or 'net') and is present only when ui.translation is defined. data-online is 'true' or 'false' from the online store and is present only when ui.online is defined. Each call returns a fresh style object. */
export function rootProps(screen, ui) {
  const wide = ui.layout !== 'phone';
  return {
    'data-screen': screen,
    'data-layout': wide ? 'wide' : 'phone',
    ...(wide ? { 'data-density': ui.layout === 'wide-compact' ? 'compact' : 'full' } : {}),
    'data-large-text': ui.large ? 'on' : 'off',
    ...(ui.translation !== undefined ? { 'data-translation': ui.translation } : {}),
    ...(ui.online !== undefined ? { 'data-online': ui.online ? 'true' : 'false' } : {}),
    ...(ui.sound !== undefined ? { 'data-sound': ui.sound } : {}),
    ...(ui.tier !== undefined ? { 'data-tier': ui.tier } : {}),
    ...(ui.graphics !== undefined ? { 'data-graphics': ui.graphics } : {}),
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
