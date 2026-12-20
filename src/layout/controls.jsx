import { SIZE, FONT, MOTION, RADIUS, u, TEXT, TEXT_MUTED, ACCENT } from "../ui/tokens.js";
import { GRAPHICS, BIBLE } from "../content/copy.js";
import { TRANSLATION_IDS, TRANSLATIONS, DEFAULT_TRANSLATION, isTranslation } from "../content/translations.js";

/* ═══════════════════ SHARED CONTROLS ═══════════════════ */
/* Plain functions that return elements, never components: the hook harness and the recorded screen baselines walk
   App's element tree, and a component would hide the switch and the count buttons from them.
   The setup screen uses the switch rows, the count buttons, the Graphics choice and the translation choice; the settings
   sheet builds its switch rows from switchRow. */

/* A disabled control (while an update is being applied) keeps the 0.6 opacity of Phase 2; WCAG exempts it. */
const DISABLED_OPACITY = 0.6;
const SELECTED_TINT = "rgba(218,165,32,0.2)";
const OFF_TRACK = "rgba(255,255,255,0.03)";
const GRAPHICS_TINT = "rgba(218,165,32,0.14)";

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

/* The Graphics choice (UI-SPEC "Settings sheet and the Graphics control", D-02): a label, a role group named by it, four
   equal 44u buttons (Auto, High, Low, Classic) with aria-pressed, a helper linked to the group by aria-describedby, and a
   status line naming the tier the session draws. The grid is auto-fit with an 88u minimum, so it becomes 2 by 2 on a
   narrow screen and with big type. The helper and the status wrap (overflow-wrap break-word) and have no fixed
   height, so a long line grows its row and is never cut. The status line is aria-live off: a step-down is never announced.
   value is the stored choice (an unknown value reads as auto); tier is the tier the session draws ('high', 'low' or
   'classic'; anything else reads as classic). idPrefix keeps the ids of the setup and Settings copies apart.
   Returns an array: [label, group, helper, status]. */
export function graphicsControl({ value, tier, idPrefix, onPick, disabled = false }) {
  const choice = Object.prototype.hasOwnProperty.call(GRAPHICS.options, value) ? value : "auto";
  const shown = tier === "high" || tier === "low" ? tier : "classic";
  const labelId = `${idPrefix}-graphics-label`;
  const helpId = `${idPrefix}-graphics-help`;
  return [
    <p key="label" id={labelId} style={{margin:0,fontSize:SIZE.body,fontWeight:400,lineHeight:1.5,color:TEXT,overflowWrap:"break-word"}}>{GRAPHICS.label}</p>,
    <div key="group" role="group" aria-labelledby={labelId} aria-describedby={helpId} data-graphics-group="" style={{display:"grid",gridTemplateColumns:`repeat(auto-fit, minmax(${u(88)}, 1fr))`,gap:u(8)}}>
      {Object.keys(GRAPHICS.options).map((k) => {
        const picked = choice === k;
        return (
          <button key={k} type="button" data-graphics-option={k} aria-pressed={picked ? "true" : "false"} disabled={disabled} onClick={() => onPick(k)}
            style={{minWidth:0,minHeight:u(44),boxSizing:"border-box",padding:`${u(4)} ${u(8)}`,borderRadius:RADIUS.button,background:picked?GRAPHICS_TINT:"transparent",border:picked?`2px solid ${ACCENT}`:`1px solid ${TEXT_MUTED}`,color:picked?ACCENT:TEXT,fontFamily:FONT,fontSize:SIZE.body,fontWeight:700,lineHeight:1.2,overflowWrap:"break-word",cursor:disabled?"default":"pointer",opacity:disabled?DISABLED_OPACITY:1}}>{GRAPHICS.options[k]}</button>
        );
      })}
    </div>,
    <p key="help" id={helpId} style={{margin:0,fontSize:SIZE.label,fontWeight:400,lineHeight:1.4,color:TEXT_MUTED,overflowWrap:"break-word"}}>{GRAPHICS.helper}</p>,
    <p key="status" aria-live="off" data-graphics-status="" style={{margin:0,fontSize:SIZE.label,fontWeight:400,lineHeight:1.4,color:TEXT_MUTED,overflowWrap:"break-word"}}>{GRAPHICS.nowShowing(GRAPHICS.options[shown])}</p>,
  ];
}

/* The translation choice (UI-SPEC "Translation picker", D-05 as amended by D-21): a label, a role group named by it,
   three buttons in the fixed order BSB, KJV, NET with aria-pressed, and a helper linked to the group by aria-describedby
   that names the picked translation in full. The grid is always three equal columns (minmax 0, so a long name never widens
   a column) with an 8u gap, at 320px and with big type too; the helper wraps and has no fixed height. Each button shows its
   abbreviation and is named "ABBR, Full name", so the accessible name contains the visible text. The helper is not a live
   region: the pressed state is what a screen reader announces. value is the picked id (anything else reads as the default).
   idPrefix keeps the ids of the setup and Settings copies apart. The fourth element is the credits button (BIB-03, D-07):
   outlined and muted like the Install button, never gold-filled, so the picked translation stays the one accent in the block;
   it opens the credits sheet through onCredits, which the caller binds to its own source, and it stays enabled while an update
   applies because reading the notices changes nothing. Returns an array: [label, group, helper, credits button]. */
export function translationControl({ value, idPrefix, onPick, onCredits, disabled = false }) {
  const picked = isTranslation(value) ? value : DEFAULT_TRANSLATION;
  const labelId = `${idPrefix}-translation-label`;
  const helpId = `${idPrefix}-translation-help`;
  return [
    <p key="label" id={labelId} style={{margin:0,fontSize:SIZE.body,fontWeight:400,lineHeight:1.5,color:TEXT,overflowWrap:"break-word"}}>{BIBLE.label}</p>,
    <div key="group" role="group" aria-labelledby={labelId} aria-describedby={helpId} data-translation-group="" style={{display:"grid",gridTemplateColumns:"repeat(3, minmax(0, 1fr))",gap:u(8)}}>
      {TRANSLATION_IDS.map((id) => {
        const on = picked === id;
        const t = TRANSLATIONS[id];
        return (
          <button key={id} type="button" data-translation-option={id} aria-label={`${t.abbr}, ${t.name}`} aria-pressed={on ? "true" : "false"} disabled={disabled} onClick={() => onPick(id)}
            style={{minWidth:0,minHeight:u(44),boxSizing:"border-box",padding:`${u(4)} ${u(8)}`,borderRadius:RADIUS.button,background:on?GRAPHICS_TINT:"transparent",border:on?`2px solid ${ACCENT}`:`1px solid ${TEXT_MUTED}`,color:on?ACCENT:TEXT,fontFamily:FONT,fontSize:SIZE.body,fontWeight:700,lineHeight:1.2,overflowWrap:"break-word",cursor:disabled?"default":"pointer",opacity:disabled?DISABLED_OPACITY:1}}>{t.abbr}</button>
        );
      })}
    </div>,
    <p key="help" id={helpId} style={{margin:0,fontSize:SIZE.label,fontWeight:400,lineHeight:1.4,color:TEXT_MUTED,overflowWrap:"break-word"}}>{BIBLE.helper(TRANSLATIONS[picked].name)}</p>,
    <button key="credits" type="button" id={`${idPrefix}-credits-link`} data-credits-link="" aria-haspopup="dialog" onClick={() => { if (typeof onCredits === "function") onCredits(); }}
      style={{alignSelf:"flex-start",marginTop:u(4),minHeight:u(44),boxSizing:"border-box",padding:`${u(8)} ${u(16)}`,borderRadius:RADIUS.button,background:"transparent",border:`1px solid ${TEXT_MUTED}`,color:TEXT,fontFamily:FONT,fontSize:SIZE.label,fontWeight:400,lineHeight:1.4,textAlign:"left",whiteSpace:"normal",overflowWrap:"break-word",cursor:"pointer"}}>{BIBLE.credits.button}</button>,
  ];
}
