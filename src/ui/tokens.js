/* Design tokens for Phase 6 (UI-SPEC) with the Phase 6.1 cinematic palette (06.1-UI-SPEC "Color"). This module depends on no other module.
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
export const RADIUS = { tag: u(4), button: u(8), card: u(12), panel: u(16), full: '9999px' };

/* Text units per board unit: the camera zoom, so board labels grow with the room and with the large-text setting. */
export const CAMERA_ZOOM = 1.75;

/* Text kept in the DOM for assistive technology but not shown. */
export const VISUALLY_HIDDEN = { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' };

/* ═══════════════════ SURFACES ═══════════════════ */
/* UI-SPEC "Color", Dominant and Secondary tables. BG sits behind everything. The four glass values paint over the 3D
   scene, so each is a CSS string for a style and a pair form for the contrast gate; every alpha is at or above the 0.88
   floor below which a muted word fails over a white lightning frame. */
export const BG = '#07060a';
export const SURFACE = 'rgba(12,10,16,0.88)';
export const SURFACE_LOW = 'rgba(7,6,10,0.92)';
export const SURFACE_HIGH = 'rgba(34,28,44,0.92)';
export const CARD = 'rgba(12,10,16,0.94)';
export const GLASS = {
  surface: { color: 'rgb(12,10,16)', alpha: 0.88, over: 'scene' },
  low: { color: 'rgb(7,6,10)', alpha: 0.92, over: 'scene' },
  high: { color: 'rgb(34,28,44)', alpha: 0.92, over: 'scene' },
  card: { color: 'rgb(12,10,16)', alpha: 0.94, over: 'scene' },
};

/* ═══════════════════ TEXT ═══════════════════ */
/* UI-SPEC "Color", Text and line colors. The darkness of the look is carried by backgrounds; no text is dim (D-17).
   MESSAGE keeps its value: the trace harness finds the turn message by that exact color. HALO is the outline behind
   Classic board labels and keeps its value. */
export const TEXT = '#f3ebdd';
export const TEXT_MUTED = '#c3b8a2';
export const ACCENT = '#d9b46a';
export const GOLD_BRIGHT = '#f3dca0';
export const MESSAGE = '#c4a85a';
export const SETBACK = '#ff9a8f';
export const STUCK = '#c9a27a';
export const CTA_INK = '#16120a';
export const HALO = '#0a0608';
export const DIVIDER = 'rgba(243,235,221,0.15)';
export const EDGE_GOLD = 'rgba(217,180,106,0.35)';
export const RING_DARK = 'rgba(7,6,10,0.9)';

/* ═══════════════════ ANSWER TAGS ═══════════════════ */
/* UI-SPEC "Tag and answer-reveal colors": each tag chip's text, fill (over the row) and border. The shape and the
   label carry the meaning and color is redundancy (WCAG 1.4.1); red appears only on the heresy chip. The five
   keys are the tag words of src/content/tags.js and the data-tag values on a revealed row. */
export const TAG = {
  answer: { text: '#a8f0c2', fill: 'rgba(60,190,110,0.20)', border: 'rgba(110,220,150,0.5)' },
  heresy: { text: '#ffb3b8', fill: 'rgba(200,50,60,0.22)', border: 'rgba(255,120,130,0.5)' },
  error: { text: '#ffd59a', fill: 'rgba(230,150,40,0.18)', border: 'rgba(255,190,100,0.45)' },
  common: { text: TEXT_MUTED, fill: 'rgba(255,255,255,0.06)', border: 'rgba(243,235,221,0.3)' },
  tradition: { text: '#c2d7ff', fill: 'rgba(90,140,230,0.20)', border: 'rgba(140,180,255,0.45)' },
};

/* The reveal rows. ROW_TINT is a plain option row, RIGHT_ROW_TINT and RIGHT_ROW_BORDER mark the right option, and
   PICKED_BORDER is the neutral border of the option the player picked when it was wrong (never red, so a picked
   answer from another tradition is not shown as condemned, ACC-06 and ACC-08). PICKED_ROW_TINT is the fill the UI-SPEC
   leaves open: its printed picked-row ratios only fit a red tint, which that rule forbids, so the picked row takes a
   warm neutral lift instead (settled in plan 06.1-03). SELECTED_ROW_TINT is a pressed or selected row. */
export const ROW_TINT = 'rgba(255,255,255,0.04)';
export const RIGHT_ROW_TINT = 'rgba(95,208,138,0.12)';
export const RIGHT_ROW_BORDER = '#5fd08a';
export const PICKED_ROW_TINT = 'rgba(243,235,221,0.08)';
export const PICKED_BORDER = 'rgba(243,235,221,0.6)';
export const SELECTED_ROW_TINT = 'rgba(217,180,106,0.18)';

/* ═══════════════════ FILLS ═══════════════════ */
/* UI-SPEC "Color" (the page gradient, the scrim), "Layout and restyle" (the gold button, the deck back, the standings
   bar). DECK_LIGHT is the lightest stop the contrast contract judges the deck text against; it is a little lighter than
   the stop DECK_BACK paints, so the table is conservative. GOLD_FILL runs through the three stops the contract names. */
const GOLD_DEEP = '#b8923f';
const DECK_LIGHT = '#221c34';
export const PAGE_GRADIENT = `linear-gradient(170deg,${BG},#0d0b14,${BG})`;
export const SCRIM_BG = 'rgba(4,3,8,0.72)';
export const HATCH = 'repeating-linear-gradient(45deg,transparent,transparent 8px,rgba(218,165,32,0.3) 8px,rgba(218,165,32,0.3) 9px)';
export const GOLD_FILL = `linear-gradient(180deg,${GOLD_BRIGHT},${ACCENT},${GOLD_DEEP})`;
export const DECK_BACK = 'linear-gradient(160deg,#1c1730,#0b0a14)';
export const PROGRESS_TRACK = 'rgba(243,235,221,0.12)';
export const PROGRESS_FILL = 'linear-gradient(90deg,#7f6a3d,#f3dca0)';

/* The keyboard focus ring: a 2px GOLD_BRIGHT outline, 2px off the control, flanked on both sides by a 6px RING_DARK
   spread so the gold is read against dark over any scene (the ring pair in CONTRAST_PAIRS). */
export const FOCUS_RING = { outline: `2px solid ${GOLD_BRIGHT}`, outlineOffset: '2px', boxShadow: `0 0 0 6px ${RING_DARK}` };

/* ═══════════════════ DEPTH ═══════════════════ */
export const ELEV_1 = `0 ${u(2)} ${u(8)} rgba(0,0,0,0.45)`;
export const ELEV_2 = `0 ${u(8)} ${u(32)} rgba(0,0,0,0.6)`;
export const GLOW_GOLD = `0 0 ${u(24)} rgba(217,180,106,0.35)`;
export const EDGE_LIGHT = 'inset 0 1px 0 rgba(240,230,211,0.10)';

/* ═══════════════════ PILGRIMS ═══════════════════ */
/* In pilgrim id order (Christian, Faithful, Hopeful, Christiana). fill is the token color on the board,
   unchanged. ink is the number on the token. field is the handoff background. tint is the pilgrim's color
   for text on dark glass, brightened in Phase 6.1 because the glass is translucent. */
export const PILGRIMS = [
  { fill: '#c0392b', ink: '#ffffff', field: '#a53125', tint: '#e08a7a' },
  { fill: '#2874a6', ink: '#ffffff', field: '#215f88', tint: '#7fb0d6' },
  { fill: '#1e8449', ink: '#ffffff', field: '#18683a', tint: '#6fbf8c' },
  { fill: '#b7950b', ink: '#1a0a0a', field: '#6c5806', tint: '#d4b030' },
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
/* Tinted fills: a color painted at an alpha over a backdrop. The gate flattens them, innermost first, before taking a
   ratio. A tint over glass is judged over the scene (over: 'scene' is inside GLASS). */
const CORRECT_TINT = { color: ACCENT, alpha: 0.08, over: GLASS.surface };
const SELECTED_ON_SURFACE = { color: ACCENT, alpha: 0.14, over: GLASS.surface };
const SELECTED_ON_HIGH = { color: ACCENT, alpha: 0.14, over: GLASS.high };
const SELECTED_ON_CARD = { color: ACCENT, alpha: 0.14, over: GLASS.card };
/* The deck back with the faint gold ray overlay painted over its lightest stop. */
const DECK_RAY = { color: ACCENT, alpha: 0.16, over: DECK_LIGHT };
/* The lightest drawn card face: the yellow card's tint over the lightest glass, judged over the scene. */
const CARD_FACE = { color: CHX.yellow, alpha: 0.2, over: GLASS.high };

/* The four glass backings in the order the UI-SPEC table prints them. */
const GLASSES = [['surface', GLASS.surface], ['low', GLASS.low], ['high', GLASS.high], ['card', GLASS.card]];
const onGlass = (name, fg) => GLASSES.map(([k, bg]) => ({ id: `${name}-on-${k}-scene`, fg, bg, min: 4.5 }));

/* An answer tag's text sits on its chip, the chip on a reveal row, the row on the CARD glass judged over the scene (the
   UI-SPEC's "card base white-behind"). A tint is read from its CSS string so the style and the gate share one value. */
const tintOf = (css) => {
  const m = /^rgba\((\d+),(\d+),(\d+),([\d.]+)\)$/.exec(css);
  return { color: `rgb(${m[1]},${m[2]},${m[3]})`, alpha: Number(m[4]) };
};
const ROWS = [['neutral', ROW_TINT], ['right', RIGHT_ROW_TINT], ['picked', PICKED_ROW_TINT], ['selected', SELECTED_ROW_TINT]];
const TAG_PAIRS = Object.keys(TAG).flatMap((tag) =>
  ROWS.map(([row, css]) => ({ id: `tag-${tag}-on-${row}-scene`, fg: TAG[tag].text, bg: { ...tintOf(TAG[tag].fill), over: { ...tintOf(css), over: GLASS.card } }, min: 4.5 })),
);

/* { id, fg, bg, min }: one entry per cell of the UI-SPEC contrast contract (the answer-tag rows were added by plan 06.1-03).
   bg is a color or a tinted fill; an id ending in -scene is judged by its worst case over a white and a black pixel.
   min is 4.5 for every word and number. Only the marks that are not text (trap dot, focus ring, switch) are held to 3. */
export const CONTRAST_PAIRS = [
  ...onGlass('text', TEXT),
  ...onGlass('muted', TEXT_MUTED),
  ...onGlass('accent', ACCENT),
  ...onGlass('message', MESSAGE),
  ...onGlass('setback', SETBACK),
  ...onGlass('stuck', STUCK),
  /* Pilgrim text tints on their lightest backdrop, the HIGH glass. */
  ...PILGRIMS.map((p, i) => ({ id: `pilgrim-${i}-tint-on-high-scene`, fg: p.tint, bg: GLASS.high, min: 4.5 })),
  { id: 'accent-on-selected-surface-scene', fg: ACCENT, bg: SELECTED_ON_SURFACE, min: 4.5 },
  { id: 'accent-on-selected-high-scene', fg: ACCENT, bg: SELECTED_ON_HIGH, min: 4.5 },
  { id: 'accent-on-selected-card-scene', fg: ACCENT, bg: SELECTED_ON_CARD, min: 4.5 },
  { id: 'muted-on-correct-tint-scene', fg: TEXT_MUTED, bg: CORRECT_TINT, min: 4.5 },
  /* Each answer tag's text on its chip over a neutral, right, picked and selected reveal row. */
  ...TAG_PAIRS,
  /* Opaque backdrops: the page color, and the Classic board label halo. */
  { id: 'text-on-bg', fg: TEXT, bg: BG, min: 4.5 },
  { id: 'muted-on-bg', fg: TEXT_MUTED, bg: BG, min: 4.5 },
  { id: 'accent-on-bg', fg: ACCENT, bg: BG, min: 4.5 },
  { id: 'setback-on-bg', fg: SETBACK, bg: BG, min: 4.5 },
  { id: 'message-on-bg', fg: MESSAGE, bg: BG, min: 4.5 },
  { id: 'stuck-on-bg', fg: STUCK, bg: BG, min: 4.5 },
  { id: 'text-on-halo', fg: TEXT, bg: HALO, min: 4.5 },
  { id: 'muted-on-halo', fg: TEXT_MUTED, bg: HALO, min: 4.5 },
  { id: 'accent-on-halo', fg: ACCENT, bg: HALO, min: 4.5 },
  { id: 'setback-on-halo', fg: SETBACK, bg: HALO, min: 4.5 },
  /* The deck back at its lightest stop, and with the gold ray over it. The trapped line is TEXT. */
  { id: 'text-on-deck-back', fg: TEXT, bg: DECK_LIGHT, min: 4.5 },
  { id: 'muted-on-deck-back', fg: TEXT_MUTED, bg: DECK_LIGHT, min: 4.5 },
  { id: 'accent-on-deck-back', fg: ACCENT, bg: DECK_LIGHT, min: 4.5 },
  { id: 'text-on-deck-ray', fg: TEXT, bg: DECK_RAY, min: 4.5 },
  { id: 'accent-on-deck-ray', fg: ACCENT, bg: DECK_RAY, min: 4.5 },
  { id: 'muted-on-deck-ray', fg: TEXT_MUTED, bg: DECK_RAY, min: 4.5 },
  /* The one text use of GOLD_BRIGHT (UI-SPEC "Text and line colors"): the deck's draw label, on the deck back and
     with the gold ray over it (plan 06.1-12). */
  { id: 'gold-bright-on-deck-back', fg: GOLD_BRIGHT, bg: DECK_LIGHT, min: 4.5 },
  { id: 'gold-bright-on-deck-ray', fg: GOLD_BRIGHT, bg: DECK_RAY, min: 4.5 },
  { id: 'text-on-card-face-scene', fg: TEXT, bg: CARD_FACE, min: 4.5 },
  /* Handoff text on each pilgrim's field, and the number on each token. */
  ...PILGRIMS.map((p, i) => ({ id: `text-on-pilgrim-${i}-field`, fg: TEXT, bg: p.field, min: 4.5 })),
  ...PILGRIMS.map((p, i) => ({ id: `pilgrim-${i}-ink-on-fill`, fg: p.ink, bg: p.fill, min: 4.5 })),
  /* The label on a gold-filled button, against the light, middle and deep stops of the fill. */
  { id: 'cta-ink-on-gold-light', fg: CTA_INK, bg: GOLD_BRIGHT, min: 4.5 },
  { id: 'cta-ink-on-gold-mid', fg: CTA_INK, bg: ACCENT, min: 4.5 },
  { id: 'cta-ink-on-gold-dark', fg: CTA_INK, bg: GOLD_DEEP, min: 4.5 },
  /* Non-text marks: the trap dot in its three board colors, on the active standings row (glass, worst case) and on
     the deck back beside the trapped line. */
  { id: 'dot-orange-on-high-scene', fg: CHX.orange, bg: GLASS.high, min: 3 },
  { id: 'dot-blue-on-high-scene', fg: CHX.blue, bg: GLASS.high, min: 3 },
  { id: 'dot-green-on-high-scene', fg: CHX.green, bg: GLASS.high, min: 3 },
  { id: 'dot-orange-on-deck-back', fg: CHX.orange, bg: DECK_LIGHT, min: 3 },
  { id: 'dot-blue-on-deck-back', fg: CHX.blue, bg: DECK_LIGHT, min: 3 },
  { id: 'dot-green-on-deck-back', fg: CHX.green, bg: DECK_LIGHT, min: 3 },
  /* The focus ring against its dark flank, and the switch border and knob on the HIGH glass over white. */
  { id: 'focus-ring-on-ring-dark', fg: GOLD_BRIGHT, bg: '#07060a', min: 3 },
  { id: 'switch-on-high-scene', fg: TEXT_MUTED, bg: GLASS.high, min: 3 },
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
export const TEXT_COLORS = [...new Set([TEXT, TEXT_MUTED, ACCENT, GOLD_BRIGHT, MESSAGE, SETBACK, STUCK, CTA_INK, ...PILGRIMS.map((p) => p.tint), ...PILGRIMS.map((p) => p.ink), ...Object.values(TAG).map((t) => t.text)])];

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
