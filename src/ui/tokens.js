/* Design tokens for Phase 6 (UI-SPEC). This module depends on no other module.
   It is the one place a screen reads a size, a color, a shadow or a duration from. Every text color and the
   backdrop it sits on is one entry of CONTRAST_PAIRS, and src/ui/contrast.test.js fails the build when an entry
   falls under its minimum (LAY-04, D-17). */

/* ═══════════════════ SCALE UNITS ═══════════════════ */
/* --u is one layout unit (spacing, control sizes, radii) and --t is one text unit (font sizes, camera zoom).
   Both are set inline on the app root by rootScaleStyle and inherited by everything, dialogs included.
   "18t" in the UI-SPEC is t(18); "16u" is u(16). */
export const FONT = "'Alegreya Sans','Segoe UI',system-ui,sans-serif";
export const FONT_DISPLAY = "Cinzel,Georgia,serif";
export const t = (n) => `calc(${n} * var(--t))`;
export const u = (n) => `calc(${n} * var(--u))`;

/* Both formulas use dvh, so a phone on its side follows the visible height while browser toolbars show
   (RESEARCH Pitfall 7). On a desktop dvh equals vh, so the UI-SPEC table values are unchanged. */
export const SCALE = {
  phone: 'max(1px, min(100vw / 400, 100dvh / 700))',
  wide: 'max(1px, min(100vw / 960, 100dvh / 600))',
};

/* layout is 'phone' or a wide layout name; any string other than 'phone' takes the wide formula.
   The large-text setting multiplies the text unit only (D-16). */
export const rootScaleStyle = (layout, large) => ({
  '--u': layout === 'phone' ? SCALE.phone : SCALE.wide,
  '--t': large ? 'calc(var(--u) * 1.3333)' : 'var(--u)',
});

/* ═══════════════════ TYPE ═══════════════════ */
/* Exactly four sizes and two weights for all HTML text. */
export const SIZE = { label: t(14), body: t(18), heading: t(24), display: t(32) };
export const FONT_SIZES = [SIZE.label, SIZE.body, SIZE.heading, SIZE.display];
export const FONT_WEIGHTS = [400, 700];

/* ═══════════════════ SPACING ═══════════════════ */
export const SPACE = { xs: u(4), sm: u(8), md: u(16), lg: u(24), xl: u(32), xxl: u(48), xxxl: u(64) };
export const RADIUS = { tag: u(4), button: u(8), card: u(12), full: '9999px' };

/* Text units per board unit: the camera zoom, so board labels grow with the room and with the large-text setting. */
export const CAMERA_ZOOM = 1.75;

/* Text kept in the DOM for assistive technology but not shown. */
export const VISUALLY_HIDDEN = { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' };

/* ═══════════════════ SURFACES ═══════════════════ */
export const BG = '#0a0608';
export const SURFACE = '#1a0e16';
export const SURFACE_LOW = '#140a10';
export const SURFACE_HIGH = '#24141f';

/* ═══════════════════ TEXT ═══════════════════ */
/* The darkness of the look is carried by backgrounds; no text is dim (D-17). */
export const TEXT = '#f0e6d3';
export const TEXT_MUTED = '#9a8a7a';
export const ACCENT = '#daa520';
export const MESSAGE = '#c4a85a';
export const SETBACK = '#e07a6e';
export const STUCK = '#c9a27a';
export const CTA_INK = '#1a0a0a';
export const HALO = '#0a0608';
export const DIVIDER = 'rgba(240,230,211,0.15)';

/* ═══════════════════ FILLS ═══════════════════ */
const PAGE_END = '#0a0a12';
const GOLD_DEEP = '#c49520';
const DECK_DARK = '#1a0a1a';
const DECK_LIGHT = '#2a1a2a';
export const PAGE_GRADIENT = `linear-gradient(170deg,${BG},${SURFACE},${PAGE_END})`;
export const SCRIM_BG = 'rgba(10,6,8,0.72)';
export const HATCH = 'repeating-linear-gradient(45deg,transparent,transparent 8px,rgba(218,165,32,0.3) 8px,rgba(218,165,32,0.3) 9px)';
export const GOLD_FILL = `linear-gradient(135deg,${ACCENT},${GOLD_DEEP})`;
export const DECK_BACK = `linear-gradient(135deg,${DECK_DARK},${DECK_LIGHT})`;

/* ═══════════════════ DEPTH ═══════════════════ */
export const ELEV_1 = `0 ${u(2)} ${u(8)} rgba(0,0,0,0.45)`;
export const ELEV_2 = `0 ${u(8)} ${u(32)} rgba(0,0,0,0.6)`;
export const GLOW_GOLD = `0 0 ${u(24)} rgba(218,165,32,0.35)`;
export const EDGE_LIGHT = 'inset 0 1px 0 rgba(240,230,211,0.10)';

/* ═══════════════════ PILGRIMS ═══════════════════ */
/* In pilgrim id order (Christian, Faithful, Hopeful, Christiana). fill is the token color on the board,
   unchanged. ink is the number on the token. field is the handoff background. tint is the pilgrim's color
   for text on dark surfaces, because the fills are too dark to read there. */
export const PILGRIMS = [
  { fill: '#c0392b', ink: '#ffffff', field: '#a53125', tint: '#cf6f5f' },
  { fill: '#2874a6', ink: '#ffffff', field: '#215f88', tint: '#588fb1' },
  { fill: '#1e8449', ink: '#ffffff', field: '#18683a', tint: '#4a9966' },
  { fill: '#b7950b', ink: '#1a0a0a', field: '#6c5806', tint: '#b7950b' },
];

/* ═══════════════════ BOARD SPACE COLORS ═══════════════════ */
/* Copied character for character from src/App.jsx. Card movement and reachability depend on these names and
   values, so they never change (D-19). */
export const CHX = {red:"#D94F4F",green:"#3EA55E",blue:"#4A90D9",yellow:"#E8C840",orange:"#E07830",purple:"#9055C8",pink:"#D98AAA"};
export const CDK = {red:"#A03030",green:"#2A7A3A",blue:"#2A5A9A",yellow:"#AA8A10",orange:"#A05010",purple:"#6030A0"};

/* ═══════════════════ MOTION ═══════════════════ */
/* Milliseconds, from the UI-SPEC motion table. glide and flight scale with distance in board units
   (perUnit ms per unit, clamped to min and max); step scales with the number of spaces. */
export const MOTION = {
  glide: { min: 450, max: 1100, perUnit: 0.9, ease: 'cubic-bezier(0.22,1,0.36,1)' },
  flip: 350,
  step: { perSpace: 110, min: 300, max: 900 },
  flight: { min: 500, max: 1000, perUnit: 0.6, ease: 'cubic-bezier(0.45,0,0.55,1)' },
  ride: 600,
  sheet: 240,
  handoff: 300,
  press: 80,
  pulse: 1600,
  knob: 120,
  cardWait: 1250,
  turnEndCap: 1400,
  turnEndHold: 400,
  tapGuard: 400,
};

/* ═══════════════════ CONTRAST CONTRACT ═══════════════════ */
/* Tinted fills: a color painted at an alpha over a backdrop. The gate flattens them before taking a ratio. */
const CORRECT_TINT = { color: ACCENT, alpha: 0.08, over: SURFACE };
const SELECTED_ON_SURFACE = { color: ACCENT, alpha: 0.2, over: SURFACE };
const SELECTED_ON_HIGH = { color: ACCENT, alpha: 0.2, over: SURFACE_HIGH };
/* The lightest drawn card face: the yellow card's tint over the lightest surface. */
const CARD_FACE = { color: CHX.yellow, alpha: 0.2, over: SURFACE_HIGH };

/* { id, fg, bg, min }: one entry per row of the UI-SPEC contrast contract. bg is a color or a tinted fill.
   min is 4.5 for every word and number. Only the trap dot, a mark and not text, is held to 3. */
export const CONTRAST_PAIRS = [
  { id: 'text-on-bg', fg: TEXT, bg: BG, min: 4.5 },
  { id: 'text-on-surface', fg: TEXT, bg: SURFACE, min: 4.5 },
  { id: 'text-on-low', fg: TEXT, bg: SURFACE_LOW, min: 4.5 },
  { id: 'text-on-high', fg: TEXT, bg: SURFACE_HIGH, min: 4.5 },
  { id: 'muted-on-bg', fg: TEXT_MUTED, bg: BG, min: 4.5 },
  { id: 'muted-on-surface', fg: TEXT_MUTED, bg: SURFACE, min: 4.5 },
  { id: 'muted-on-low', fg: TEXT_MUTED, bg: SURFACE_LOW, min: 4.5 },
  { id: 'muted-on-high', fg: TEXT_MUTED, bg: SURFACE_HIGH, min: 4.5 },
  { id: 'accent-on-bg', fg: ACCENT, bg: BG, min: 4.5 },
  { id: 'accent-on-surface', fg: ACCENT, bg: SURFACE, min: 4.5 },
  { id: 'accent-on-low', fg: ACCENT, bg: SURFACE_LOW, min: 4.5 },
  { id: 'accent-on-high', fg: ACCENT, bg: SURFACE_HIGH, min: 4.5 },
  { id: 'message-on-surface', fg: MESSAGE, bg: SURFACE, min: 4.5 },
  { id: 'message-on-low', fg: MESSAGE, bg: SURFACE_LOW, min: 4.5 },
  { id: 'message-on-high', fg: MESSAGE, bg: SURFACE_HIGH, min: 4.5 },
  { id: 'muted-on-deck-back', fg: TEXT_MUTED, bg: DECK_LIGHT, min: 4.5 },
  /* The trapped line on the deck of a trapped pilgrim. */
  { id: 'text-on-deck-back', fg: TEXT, bg: DECK_LIGHT, min: 4.5 },
  { id: 'muted-on-correct-tint', fg: TEXT_MUTED, bg: CORRECT_TINT, min: 4.5 },
  { id: 'accent-on-deck-back', fg: ACCENT, bg: DECK_LIGHT, min: 4.5 },
  { id: 'accent-on-selected-surface', fg: ACCENT, bg: SELECTED_ON_SURFACE, min: 4.5 },
  { id: 'accent-on-selected-high', fg: ACCENT, bg: SELECTED_ON_HIGH, min: 4.5 },
  { id: 'setback-on-surface', fg: SETBACK, bg: SURFACE, min: 4.5 },
  { id: 'setback-on-low', fg: SETBACK, bg: SURFACE_LOW, min: 4.5 },
  { id: 'setback-on-high', fg: SETBACK, bg: SURFACE_HIGH, min: 4.5 },
  { id: 'stuck-on-surface', fg: STUCK, bg: SURFACE, min: 4.5 },
  { id: 'stuck-on-low', fg: STUCK, bg: SURFACE_LOW, min: 4.5 },
  { id: 'stuck-on-high', fg: STUCK, bg: SURFACE_HIGH, min: 4.5 },
  /* Pilgrim text tints on their lightest backdrop. */
  ...PILGRIMS.map((p, i) => ({ id: `pilgrim-${i}-tint-on-high`, fg: p.tint, bg: SURFACE_HIGH, min: 4.5 })),
  /* The label on a gold-filled button, against both ends of the fill. */
  { id: 'cta-ink-on-gold-light', fg: CTA_INK, bg: ACCENT, min: 4.5 },
  { id: 'cta-ink-on-gold-dark', fg: CTA_INK, bg: GOLD_DEEP, min: 4.5 },
  { id: 'text-on-card-face', fg: TEXT, bg: CARD_FACE, min: 4.5 },
  /* Handoff text on each pilgrim's field, and the number on each token. */
  ...PILGRIMS.map((p, i) => ({ id: `text-on-pilgrim-${i}-field`, fg: TEXT, bg: p.field, min: 4.5 })),
  ...PILGRIMS.map((p, i) => ({ id: `pilgrim-${i}-ink-on-fill`, fg: p.ink, bg: p.fill, min: 4.5 })),
  /* Board labels over their dark halo. The START label is the SETBACK entry. */
  { id: 'text-on-halo', fg: TEXT, bg: HALO, min: 4.5 },
  { id: 'muted-on-halo', fg: TEXT_MUTED, bg: HALO, min: 4.5 },
  { id: 'accent-on-halo', fg: ACCENT, bg: HALO, min: 4.5 },
  { id: 'setback-on-halo', fg: SETBACK, bg: HALO, min: 4.5 },
  /* Non-text marks: the trap dot in its three board colors, in the standings and on the deck back beside the
     trapped line. */
  { id: 'dot-orange-on-high', fg: CHX.orange, bg: SURFACE_HIGH, min: 3 },
  { id: 'dot-blue-on-high', fg: CHX.blue, bg: SURFACE_HIGH, min: 3 },
  { id: 'dot-green-on-high', fg: CHX.green, bg: SURFACE_HIGH, min: 3 },
  { id: 'dot-orange-on-deck-back', fg: CHX.orange, bg: DECK_LIGHT, min: 3 },
  { id: 'dot-blue-on-deck-back', fg: CHX.blue, bg: DECK_LIGHT, min: 3 },
  { id: 'dot-green-on-deck-back', fg: CHX.green, bg: DECK_LIGHT, min: 3 },
];

/* Pairs the contract rules out: each stays under 4.5, which is why only TEXT may sit on a drawn card face
   or a pilgrim field. The test keeps them visible so the rule is not forgotten. */
export const FORBIDDEN_PAIRS = [
  { id: 'muted-on-card-face', fg: TEXT_MUTED, bg: CARD_FACE },
  { id: 'muted-on-pilgrim-0-field', fg: TEXT_MUTED, bg: PILGRIMS[0].field },
  { id: 'accent-on-pilgrim-0-field', fg: ACCENT, bg: PILGRIMS[0].field },
];

/* The only glyphs exempt from the contrast rule as pure ornament (D-17): the cross and the star. */
export const ORNAMENTS = ['\u2720', '\u2726'];

/* Every color a text style may use. */
export const TEXT_COLORS = [...new Set([TEXT, TEXT_MUTED, ACCENT, MESSAGE, SETBACK, STUCK, CTA_INK, ...PILGRIMS.map((p) => p.tint), ...PILGRIMS.map((p) => p.ink)])];

/* Retired as text colors everywhere; a source scan fails the build if one returns as a color or a text fill. */
export const RETIRED_TEXT_COLORS = ['#3a2a1a', '#4a3a2a', '#5a4a3a', '#6a5a4a', '#7a6a5a', '#8a7a6a', '#8a6a4a', '#bbb', '#c0392b'];

/* ═══════════════════ JOURNAL ═══════════════════ */
/* A journal entry { type, player } -> { color, fontStyle }. The type decides first; any other line that
   belongs to a pilgrim takes that pilgrim's tint; everything else is muted. */
export function journalStyle(entry) {
  const type = entry ? entry.type : undefined;
  const player = entry ? entry.player : undefined;
  if (type === 'system') return { color: TEXT_MUTED, fontStyle: 'italic' };
  let color = TEXT_MUTED;
  if (type === 'victory' || type === 'shortcut') color = ACCENT;
  else if (type === 'setback') color = SETBACK;
  else if (type === 'stuck') color = STUCK;
  else if (Number.isInteger(player) && player >= 0 && player < PILGRIMS.length) color = PILGRIMS[player].tint;
  return { color, fontStyle: 'normal' };
}
