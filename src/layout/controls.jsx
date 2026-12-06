import { SIZE, FONT, MOTION, u, TEXT, TEXT_MUTED, ACCENT } from "../ui/tokens.js";

/* ═══════════════════ SHARED CONTROLS ═══════════════════ */
/* Plain functions that return elements, never components: the hook harness and the recorded screen baselines walk
   App's element tree, and a component would hide the switch and the count buttons from them.
   The setup screen uses both; the settings sheet builds its switch rows from switchRow. */

/* A disabled control (while an update is being applied) keeps the 0.6 opacity of Phase 2; WCAG exempts it. */
const DISABLED_OPACITY = 0.6;
const SELECTED_TINT = "rgba(218,165,32,0.2)";
const OFF_TRACK = "rgba(255,255,255,0.03)";

/* One switch row (UI-SPEC "Controls", Switch): the whole row is one button with role switch, holding the track,
   the label (Body, TEXT) and the state word (Label; gold when on, muted when off; hidden from assistive technology,
   which reads aria-checked). The helper paragraph follows it and is linked by aria-describedby; it is left out
   when helper is undefined. The knob sits 4u in from the outer edge of the 44u by 24u track, so its offset inside
   the border is 4u less the border width. Returns an array: [button, helper paragraph]. */
export function switchRow({ label, on, onWord, offWord, helper, helperId, disabled = false, onToggle }) {
  const border = on ? 2 : 1;
  const track = {
    position: "relative",
    display: "inline-block",
    flex: "0 0 auto",
    width: u(44),
    height: u(24),
    boxSizing: "border-box",
    borderRadius: u(12),
    background: on ? SELECTED_TINT : OFF_TRACK,
    border: `${border}px solid ${on ? ACCENT : TEXT_MUTED}`,
  };
  const knob = {
    position: "absolute",
    top: "50%",
    marginTop: u(-8),
    left: on ? `calc(${u(24)} - ${border}px)` : `calc(${u(4)} - ${border}px)`,
    width: u(16),
    height: u(16),
    borderRadius: "50%",
    background: on ? ACCENT : TEXT_MUTED,
    transition: `left ${MOTION.knob}ms ease`,
  };
  const key = helperId || label;
  const button = (
    <button key={`${key}-switch`} type="button" role="switch" aria-checked={on ? "true" : "false"} aria-describedby={helperId} disabled={disabled} onClick={() => onToggle()}
      style={{display:"flex",alignItems:"center",gap:u(8),minHeight:u(48),margin:0,padding:0,background:"transparent",border:"none",fontFamily:FONT,textAlign:"left",cursor:disabled?"default":"pointer",opacity:disabled?DISABLED_OPACITY:1}}>
      <span style={track}><span data-knob="" style={knob}/></span>
      <span style={{fontSize:SIZE.body,fontWeight:400,lineHeight:1.5,color:TEXT,overflowWrap:"break-word"}}>{label}</span>
      <span aria-hidden="true" style={{fontSize:SIZE.label,fontWeight:400,lineHeight:1.4,color:on?ACCENT:TEXT_MUTED}}>{on ? onWord : offWord}</span>
    </button>
  );
  if (helper === undefined) return [button];
  return [
    button,
    <p key={`${key}-helper`} id={helperId} style={{fontSize:SIZE.label,fontWeight:400,lineHeight:1.4,color:TEXT_MUTED,margin:0,overflowWrap:"break-word"}}>{helper}</p>,
  ];
}

/* The three round pilgrim-count buttons, 2, 3 and 4 (UI-SPEC "Layout: Setup and End"): 44u discs with the number in
   Body 700 and aria-pressed. Selected: gold tint, 2px gold ring, gold number. Unselected: 1px muted ring, muted number. */
export function countButtons({ value, disabled, onPick }) {
  return [2, 3, 4].map((n) => {
    const picked = value === n;
    return (
      <button key={n} type="button" aria-pressed={picked ? "true" : "false"} disabled={disabled} onClick={() => onPick(n)}
        style={{flex:"0 0 auto",width:u(44),height:u(44),boxSizing:"border-box",padding:0,borderRadius:"50%",background:picked?SELECTED_TINT:OFF_TRACK,border:picked?`2px solid ${ACCENT}`:`1px solid ${TEXT_MUTED}`,color:picked?ACCENT:TEXT_MUTED,fontFamily:FONT,fontSize:SIZE.body,fontWeight:700,lineHeight:1,cursor:disabled?"default":"pointer",opacity:disabled?DISABLED_OPACITY:1}}>{n}</button>
    );
  });
}
