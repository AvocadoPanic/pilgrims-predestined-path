import { CARD, FLAVORS, cardLabel } from "../content/copy.js";
import { CHX, FONT, FONT_DISPLAY, SIZE, u, TEXT, TEXT_MUTED, ACCENT, GOLD_BRIGHT, DECK_BACK, EDGE_GOLD, ELEV_2, EDGE_LIGHT, GLOW_GOLD, RADIUS } from "../ui/tokens.js";

/* ═══════════════════ CARD ═══════════════════ */
/* The deck while a draw is due, the drawn card after it. Moved out of App.jsx with its structure, its text runs
   and their order kept: the recorded games compare the runs one by one (src/App.characterization.test.jsx).
   Both faces fill the width of the action area and are at least 96u tall. Only TEXT sits on a drawn card face.
   The look (D-19): the deck is a card back, gold-edged, glowing while a draw is the expected action; the drawn card
   is a face in the card's color. Each lays its content out in one row: a mark (the cross, the swatches or the
   character's emoji), then a column of text. */
const FRAME={width:"100%",minHeight:u(96),boxSizing:"border-box",borderRadius:RADIUS.card,display:"flex",flexDirection:"row",alignItems:"center",justifyContent:"center",gap:u(16),padding:`${u(12)} ${u(16)}`,fontFamily:FONT,position:"relative",overflow:"hidden",overflowWrap:"break-word",textAlign:"left"};
const COLUMN={display:"flex",flexDirection:"column",alignItems:"flex-start",minWidth:0,flex:"0 1 auto"};
/* The gem highlight of the board's spaces, as a CSS layer over the swatch color. */
const GEM="radial-gradient(circle at 32% 30%,rgba(255,255,255,0.4),rgba(255,255,255,0) 45%,rgba(0,0,0,0) 45%,rgba(0,0,0,0.28))";
const SWATCH={width:u(32),height:u(32),borderRadius:RADIUS.tag,border:"2px solid rgba(255,255,255,0.3)",boxSizing:"border-box",flex:"0 0 auto"};

/* The deck's frame style and its content: the button while a draw is due, and the picture of the deck that narrows
   away in the first half of the flip. */
const deckStyle=glow=>({...FRAME,background:DECK_BACK,border:`2px solid ${ACCENT}`,cursor:"pointer",boxShadow:glow?`${ELEV_2}, ${EDGE_LIGHT}, ${GLOW_GOLD}`:`${ELEV_2}, ${EDGE_LIGHT}`});
/* The faint gold rays over the card back (UI-SPEC "Deck, drawn card and controls"): wedges 5 degrees wide every 15, gold at
   0.16 (the DECK_RAY the contrast contract judges), fanning up from below the deck's middle. And the thin gold outline
   4u inside its edge. Both are decoration on their own layers, hidden from assistive technology, under the words. */
const RAYS="repeating-conic-gradient(from 0deg at 50% 140%,rgba(217,180,106,0.16) 0deg 5deg,transparent 5deg 15deg)";
const OVERLAY={position:"absolute",pointerEvents:"none"};
/* The words sit above the overlays: a positioned layer would otherwise paint over unpositioned text. */
const ABOVE={position:"relative"};
const deckContent=stuckColor=>(
  <>
    <div aria-hidden="true" data-deck-rays="" style={{...OVERLAY,inset:0,background:RAYS}}/>
    <div aria-hidden="true" data-deck-outline="" style={{...OVERLAY,inset:u(4),border:`1px solid ${EDGE_GOLD}`,borderRadius:u(8)}}/>
    <span aria-hidden="true" style={{...ABOVE,flex:"0 0 auto",fontSize:SIZE.display,color:GOLD_BRIGHT,lineHeight:1}}>✠</span>
    <span style={{...COLUMN,...ABOVE}}>
      <span style={{fontFamily:FONT_DISPLAY,fontSize:SIZE.body,fontWeight:700,color:GOLD_BRIGHT,letterSpacing:u(2),textTransform:"uppercase"}}>{CARD.draw}</span>
      <span style={{fontSize:SIZE.label,color:TEXT_MUTED,fontStyle:"italic"}}>{CARD.submit}</span>
      {stuckColor&&<span style={{display:"flex",alignItems:"center",gap:u(8)}}><span aria-hidden="true" style={{flex:"0 0 auto",width:u(12),height:u(12),borderRadius:"50%",background:CHX[stuckColor]}}/><span style={{fontSize:SIZE.label,fontWeight:700,color:TEXT}}>{CARD.needToEscape(stuckColor)}</span></span>}
    </span>
  </>
);

/* flip (D-19 M2, from the presenter): null when nothing turns over; 'out' while the deck narrows to an edge after a
   draw, so the deck's picture shows (not a control, hidden from assistive technology, with no id); 'in' while the
   drawn face widens from that edge. src/app.css animates both by the data-flip attribute. */
export default function CardView({card,drawn,onDraw,stuckColor,flip}){
  if(!drawn){
    return(
      <button id="draw-card" data-press="" onClick={onDraw} style={deckStyle(typeof onDraw==="function")}>
        {deckContent(stuckColor)}
      </button>
    );
  }
  if(flip==="out"){
    return(
      <div data-flip="out" aria-hidden="true" style={{...deckStyle(false),cursor:"default"}}>
        {deckContent(stuckColor)}
      </div>
    );
  }
  const bg=card.type==="location"?CHX.pink:CHX[card.color]||"#555";
  /* The face is narrower than the deck (the turn button sits beside it on a phone), so its padding and the gap after the
     mark are tighter, and a double card's two swatches stack: the text column keeps the width that lets every color
     card stay inside the phone action row, sized by ACTION_ROW_H in playScreen.jsx, at both text sizes
     on a 390px phone and at the normal size on a 320px one. Measured in plan 06-18. */
  const swatch=<div data-swatch="" style={{...SWATCH,background:`${GEM}, ${bg}`}}/>;
  return(
    <div data-drawn="" data-flip={flip==="in"?"in":undefined} style={{...FRAME,padding:u(12),gap:u(8),background:`linear-gradient(160deg,${bg}33,#0c0a10 55%,${bg}22)`,border:`2px solid ${bg}aa`,boxShadow:`${ELEV_2}, ${EDGE_LIGHT}`}}>
      {card.type==="location"?(
        <><span style={{flex:"0 0 auto",fontSize:SIZE.display,lineHeight:1}}>{card.icon}</span><span style={COLUMN}><span style={{fontSize:SIZE.body,fontWeight:700,color:TEXT}}>{card.name}</span><span style={{fontSize:SIZE.label,color:TEXT}}>{CARD.goTo(card.name)}</span></span></>
      ):(
        <><div style={{display:"flex",flexDirection:"column",gap:u(8),flex:"0 0 auto"}}>{swatch}{card.type==="double"&&swatch}</div><span style={COLUMN}><span style={{fontSize:SIZE.body,fontWeight:700,color:TEXT}}>{cardLabel(card)}</span><span style={{fontSize:SIZE.label,color:TEXT,fontStyle:"italic"}}>{FLAVORS[card.color]}</span><span style={{fontSize:SIZE.label,color:TEXT}}>{CARD.nextColor(card)}</span></span></>
      )}
    </div>
  );
}
