import { PAGE_GRADIENT, BG, TEXT, ACCENT } from "../ui/tokens.js";

/* The CSS-only storm picture behind setup, and (plan 06.1-09) behind the 3D chunk while it loads (UI-SPEC "Setup").
   Five layers, back to front: the page gradient; a storm-blue wash high on the left; a gold glow low at center right
   (the city on the horizon); a thin rain at 8 degrees; a vignette to BG. No image, no texture, no text, and it has no
   loading and no empty state: it is plain CSS that paints with the first frame.
   The host must be positioned. The backdrop fills it, never scrolls and never takes a pointer event. The rain layer
   is one tall strip that app.css drifts over 900ms by [data-backdrop-rain]; under reduced motion it stands still. */

/* A low-alpha tint of a hex token, as an rgba() string. */
const tint = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const FILL = { position: "absolute", inset: 0, pointerEvents: "none" };

const LAYERS = [
  { key: "page", style: { background: PAGE_GRADIENT } },
  { key: "storm", style: { background: "radial-gradient(ellipse 70% 55% at 18% 12%,rgba(64,94,150,0.30),transparent 72%)" } },
  { key: "city", style: { background: `radial-gradient(ellipse 55% 30% at 68% 94%,${tint(ACCENT, 0.32)},transparent 72%)` } },
  {
    key: "rain",
    rain: true,
    /* The streaks are 12px apart along the gradient line, which runs 8 degrees off the horizontal, so the drift in
       app.css moves the picture one period (12px across) and loops without a seam. The layer is wider than the root
       by more than that, so the shift never shows an edge. */
    style: {
      left: "-5%",
      right: "-5%",
      background: `repeating-linear-gradient(98deg,transparent 0,transparent 11px,${tint(TEXT, 0.05)} 11px,${tint(TEXT, 0.05)} 12px)`,
    },
  },
  { key: "vignette", style: { background: `radial-gradient(ellipse 85% 85% at 50% 50%,transparent 45%,${tint(BG, 0.85)} 100%)` } },
];

export default function SetupBackdrop() {
  return (
    <div aria-hidden="true" data-setup-backdrop="" style={{ ...FILL, overflow: "hidden" }}>
      {LAYERS.map((l) => (
        <div key={l.key} data-backdrop-layer={l.key} {...(l.rain ? { "data-backdrop-rain": "" } : {})} style={{ ...FILL, ...l.style }} />
      ))}
    </div>
  );
}
