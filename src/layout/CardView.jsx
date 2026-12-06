import { CARD, FLAVORS, cardLabel } from "../content/copy.js";
import { CHX, FONT, SIZE, u, TEXT, TEXT_MUTED, ACCENT, HATCH, DECK_BACK, ELEV_2, EDGE_LIGHT, RADIUS } from "../ui/tokens.js";

/* ═══════════════════ CARD ═══════════════════ */
/* The deck while a draw is due, the drawn card after it. Moved out of App.jsx with its structure, its text runs
   and their order kept: the recorded games compare the runs one by one (src/App.characterization.test.jsx).
   Both faces fill the width of the action area and are at least 96u tall. Only TEXT sits on a drawn card face. */
const FRAME={width:"100%",minHeight:u(96),boxSizing:"border-box",borderRadius:RADIUS.card,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:u(4),padding:`${u(12)} ${u(16)}`,fontFamily:FONT,position:"relative",overflow:"hidden",overflowWrap:"break-word",textAlign:"center"};
const SWATCH={width:u(32),height:u(32),borderRadius:RADIUS.tag,border:"2px solid rgba(255,255,255,0.3)",boxSizing:"border-box"};

export default function CardView({card,drawn,onDraw,stuckColor}){
  if(!drawn)return(
    <button id="draw-card" onClick={onDraw} style={{...FRAME,background:DECK_BACK,border:"2px solid rgba(218,165,32,0.7)",cursor:"pointer",boxShadow:`${ELEV_2}, ${EDGE_LIGHT}`}}>
      <div aria-hidden="true" style={{position:"absolute",inset:0,opacity:0.05,background:HATCH,pointerEvents:"none"}}/>
      <span style={{fontSize:SIZE.body,color:ACCENT,lineHeight:1}}>✠</span>
      <span style={{fontSize:SIZE.body,fontWeight:700,color:ACCENT,letterSpacing:u(2),textTransform:"uppercase"}}>{CARD.draw}</span>
      <span style={{fontSize:SIZE.label,color:TEXT_MUTED,fontStyle:"italic"}}>{CARD.submit}</span>
      {stuckColor&&<span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:u(8)}}><span aria-hidden="true" style={{flex:"0 0 auto",width:u(12),height:u(12),borderRadius:"50%",background:CHX[stuckColor]}}/><span style={{fontSize:SIZE.label,fontWeight:700,color:TEXT}}>{CARD.needToEscape(stuckColor)}</span></span>}
    </button>
  );
  const bg=card.type==="location"?CHX.pink:CHX[card.color]||"#555";
  return(
    <div style={{...FRAME,background:`linear-gradient(160deg,${bg}33,#0a0a0a 55%,${bg}22)`,border:`2px solid ${bg}aa`,boxShadow:`${ELEV_2}, ${EDGE_LIGHT}`}}>
      <div aria-hidden="true" style={{position:"absolute",inset:0,opacity:0.04,background:HATCH,pointerEvents:"none"}}/>
      {card.type==="location"?(
        <><span style={{fontSize:SIZE.body}}>{card.icon}</span><span style={{fontSize:SIZE.body,fontWeight:700,color:TEXT}}>{card.name}</span><span style={{fontSize:SIZE.label,color:TEXT,fontStyle:"italic"}}>{CARD.goTo(card.name)}</span></>
      ):(
        <><div style={{display:"flex",gap:u(8)}}><div style={{...SWATCH,background:bg}}/>{card.type==="double"&&<div style={{...SWATCH,background:bg}}/>}</div><span style={{fontSize:SIZE.body,fontWeight:700,color:TEXT}}>{cardLabel(card)}</span><span style={{fontSize:SIZE.label,color:TEXT,fontStyle:"italic"}}>{FLAVORS[card.color]}</span><span style={{fontSize:SIZE.label,color:TEXT}}>{CARD.nextColor(card)}</span></>
      )}
    </div>
  );
}
