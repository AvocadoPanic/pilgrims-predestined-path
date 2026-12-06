/* Design tokens for Phase 6 (UI-SPEC "Color" and "Contrast contract"). This module depends on no other module.
   Every text color and the backdrop it sits on is one entry of CONTRAST_PAIRS, and src/ui/contrast.test.js
   fails the build when an entry falls under its minimum (LAY-04, D-17). */

/* ═══════════════════ SURFACES ═══════════════════ */
export const BG = '#0a0608';
export const SURFACE = '#1a0e16';
export const SURFACE_LOW = '#140a10';
export const SURFACE_HIGH = '#24141f';

/* ═══════════════════ TEXT ═══════════════════ */
export const TEXT = '#f0e6d3';
export const TEXT_MUTED = '#9a8a7a';
export const ACCENT = '#daa520';
export const MESSAGE = '#c4a85a';
export const SETBACK = '#e07a6e';
export const STUCK = '#c9a27a';
export const CTA_INK = '#1a0a0a';
export const HALO = '#0a0608';

/* ═══════════════════ CONTRAST CONTRACT ═══════════════════ */
/* { id, fg, bg, min }. min is 4.5 for words and numbers. */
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
];
