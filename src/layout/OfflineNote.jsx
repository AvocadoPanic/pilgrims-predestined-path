import { useEffect, useRef, useState } from "react";
import { OFFLINE } from "../content/copy.js";
import { SIZE, u, RADIUS, SURFACE_LOW, EDGE_GOLD, EDGE_LIGHT, ELEV_1, TEXT } from "../ui/tokens.js";

/* The one-time offline note (D-14, D-16, UI-SPEC "Offline note"): a pill in a chrome slot, in normal flow, so it covers
   nothing. It has the look of the board loading plate (LOW glass, a gold edge, the card radius) and wraps to a second
   line at 320px or when the type is enlarged; it is never cut off and never wider than its slot.
   The pill is aria-hidden and not focusable: the persistent status region of the screen announces the text once, so it
   is not read twice. A pointer tap on it removes it (onDone).
   Its clock counts visible milliseconds only: it stops while paused is true (a dialog covers the pill) and while the
   tab is hidden. At 8 seconds it fades out over 400ms (120ms when reduced is true, Phase 6 motion rule 5) and then calls
   onDone. It appears at once, with no fade in, and adds no motion id and no keyframe.
   A component, so its text is not a text run of the screen that holds it. */
export const HOLD_MS = 8000;
export const FADE_MS = 400;
export const FADE_REDUCED_MS = 120;

const tabHidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";

export default function OfflineNote({ paused = false, reduced = false, onDone }) {
  const [fading, setFading] = useState(false);
  const [hidden, setHidden] = useState(tabHidden);
  const elapsed = useRef(0);
  const done = useRef(onDone);
  done.current = onDone;
  const fadeMs = reduced ? FADE_REDUCED_MS : FADE_MS;
  const stopped = paused || hidden;

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const onChange = () => setHidden(tabHidden());
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  // The visible-time clock: each run counts down what is left of the 8 seconds, and its cleanup banks what it used.
  useEffect(() => {
    if (stopped || fading) return undefined;
    const started = Date.now();
    const id = setTimeout(() => setFading(true), Math.max(0, HOLD_MS - elapsed.current));
    return () => {
      clearTimeout(id);
      elapsed.current += Date.now() - started;
    };
  }, [stopped, fading]);

  useEffect(() => {
    if (!fading) return undefined;
    const id = setTimeout(() => {
      if (typeof done.current === "function") done.current();
    }, fadeMs);
    return () => clearTimeout(id);
  }, [fading, fadeMs]);

  return (
    <div
      data-offline-note=""
      aria-hidden="true"
      onClick={() => {
        if (typeof done.current === "function") done.current();
      }}
      style={{
        alignSelf: "center",
        boxSizing: "border-box",
        maxWidth: "100%",
        padding: `${u(8)} ${u(16)}`,
        borderRadius: RADIUS.card,
        background: SURFACE_LOW,
        border: `1px solid ${EDGE_GOLD}`,
        boxShadow: `${EDGE_LIGHT}, ${ELEV_1}`,
        fontSize: SIZE.label,
        fontWeight: 400,
        lineHeight: 1.4,
        color: TEXT,
        textAlign: "center",
        overflowWrap: "break-word",
        opacity: fading ? 0 : 1,
        transition: `opacity ${fadeMs}ms linear`,
      }}
    >
      {OFFLINE.note}
    </div>
  );
}
