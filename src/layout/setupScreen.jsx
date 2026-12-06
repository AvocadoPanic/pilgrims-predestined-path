import { Fragment } from "react";
import { SETUP, UPDATE, INSTALL, WAYSIDE, QUIZ_UI } from "../content/copy.js";
import { rootProps } from "./shell.js";

/* Renders a copy segment array: a string is text, {em} and {strong} become elements. Called as a function so the runs stay plain children. */
function rich(segs){return segs.map((g,i)=>typeof g==="string"?g:g.em!==undefined?<em key={i}>{g.em}</em>:<strong key={i}>{g.strong}</strong>);}

/* ═══════════════════ SETUP SCREEN ═══════════════════ */
/* A plain function that App calls and returns; it is never rendered as a component, so the hook harness
   and the recorded screen baselines read every text run of it straight from App's element tree.
   ui is { layout, large }. setup is { numP, quiz, applying, updateWaiting, installMode, replaySeed }.
   actions is { setNumP, toggleQuiz, onStart, promptInstall }.
   The root scrolls inside itself. Its key is its own, so the screen mounts a fresh element and opens at its
   start, and "safe center" keeps the start of a screen taller than the viewport in reach. */
export function setupScreen({ui,setup,actions}){
  const{numP,quiz,applying,updateWaiting,installMode,replaySeed}=setup;
  const{setNumP,toggleQuiz,onStart,promptInstall}=actions;
  const root=rootProps("setup",ui);
  return(
    <div key="setup" {...root} style={{...root.style,overflowY:"auto",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"safe center",padding:"24px 16px"}}>
      <div style={{textAlign:"center",maxWidth:"500px",width:"100%"}}>
        <div style={{fontSize:"42px",color:"#daa520",marginBottom:"4px"}}>✠</div>
        <h1 style={{fontSize:"clamp(24px,5vw,36px)",color:"#f0e6d3",fontWeight:700,lineHeight:1.1,margin:"0 0 4px"}}>{SETUP.titleLines[0]}<br/>{SETUP.titleLines[1]}</h1>
        <p style={{fontSize:"12px",color:"#daa520",letterSpacing:"3px",textTransform:"uppercase",margin:"0 0 18px"}}>{SETUP.tagline}</p>
        <div style={{background:"rgba(255,255,255,0.03)",borderRadius:"10px",border:"1px solid rgba(218,165,32,0.15)",padding:"16px",marginBottom:"14px",textAlign:"left"}}>
          <p style={{color:"#c4a85a",fontSize:"13px",fontStyle:"italic",lineHeight:1.6,margin:"0 0 6px"}}>{SETUP.epigraph.quote}</p>
          <p style={{color:"#6a5a4a",fontSize:"10px",margin:0,textAlign:"right"}}>{SETUP.epigraph.attribution}</p>
        </div>
        <div style={{background:"rgba(255,255,255,0.03)",borderRadius:"10px",border:"1px solid rgba(255,255,255,0.06)",padding:"14px",marginBottom:"14px",textAlign:"left"}}>
          <h3 style={{color:"#daa520",fontSize:"12px",letterSpacing:"2px",textTransform:"uppercase",margin:"0 0 8px"}}>{SETUP.howToPlay}</h3>
          <p style={{color:"#9a8a7a",fontSize:"11px",lineHeight:1.6,margin:"0 0 6px"}}>{rich(SETUP.rules[0])}</p>
          <p style={{color:"#9a8a7a",fontSize:"11px",lineHeight:1.6,margin:"0 0 6px"}}>{rich(SETUP.rules[1])}</p>
          <p style={{color:"#9a8a7a",fontSize:"11px",lineHeight:1.6,margin:"0 0 6px"}}>{SETUP.overshoot}</p>
          <p style={{color:"#9a8a7a",fontSize:"11px",lineHeight:1.6,margin:"0 0 6px"}}>{WAYSIDE.rulesLine}</p>
          <p style={{color:"#7a6a5a",fontSize:"10px",lineHeight:1.6,margin:0,fontStyle:"italic"}}>{SETUP.note}</p>
        </div>
        <div style={{background:"rgba(255,255,255,0.03)",borderRadius:"10px",border:"1px solid rgba(255,255,255,0.06)",padding:"10px 14px",marginBottom:"14px",textAlign:"left"}}>
          <h3 style={{color:"#daa520",fontSize:"12px",letterSpacing:"2px",textTransform:"uppercase",margin:"0 0 8px"}}>{SETUP.tulipLabel}</h3>
          <p style={{color:"#7a6a5a",fontSize:"10px",lineHeight:1.8,margin:0}}>
            {SETUP.tulip.map((t,i)=><Fragment key={t.letter}>{i>0&&<br/>}<b style={{color:"#9a8a7a"}}>{t.letter}</b>{` ${t.name}: ${t.gloss}`}</Fragment>)}
          </p>
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"10px",marginBottom:0}}>
          <span style={{color:"#9a8a7a",fontSize:"12px"}}>{SETUP.pilgrims}</span>
          {[2,3,4].map(n=>(
            <button key={n} disabled={applying} onClick={()=>setNumP(n)} style={{width:"38px",height:"38px",borderRadius:"50%",background:numP===n?"rgba(218,165,32,0.2)":"rgba(255,255,255,0.03)",border:numP===n?"2px solid #daa520":"1px solid rgba(255,255,255,0.1)",color:numP===n?"#daa520":"#6a5a4a",fontSize:"15px",fontFamily:"'EB Garamond',Georgia,serif",cursor:applying?"default":"pointer",fontWeight:600}}>{n}</button>
          ))}
        </div>
        <button type="button" role="switch" aria-checked={quiz?"true":"false"} aria-describedby="quiz-help" disabled={applying} onClick={()=>toggleQuiz()} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:"8px",minHeight:"48px",margin:"16px auto 0",padding:0,background:"transparent",border:"none",fontFamily:"'EB Garamond',Georgia,serif",cursor:applying?"default":"pointer"}}>
          <span style={{position:"relative",display:"inline-block",flex:"0 0 auto",width:"44px",height:"24px",boxSizing:"border-box",borderRadius:"12px",background:quiz?"rgba(218,165,32,0.2)":"rgba(255,255,255,0.03)",border:quiz?"2px solid #daa520":"1px solid #9a8a7a"}}><span style={{position:"absolute",top:"50%",marginTop:"-8px",left:quiz?"22px":"3px",width:"16px",height:"16px",borderRadius:"50%",background:quiz?"#daa520":"#9a8a7a"}}/></span>
          <span style={{fontSize:"14px",color:"#9a8a7a"}}>{QUIZ_UI.switchLabel}</span>
          <span aria-hidden="true" style={{fontSize:"14px",color:quiz?"#daa520":"#9a8a7a"}}>{quiz?QUIZ_UI.on:QUIZ_UI.off}</span>
        </button>
        <p id="quiz-help" style={{color:"#9a8a7a",fontSize:"14px",lineHeight:1.4,textAlign:"center",margin:"8px 0 16px",overflowWrap:"break-word"}}>{QUIZ_UI.helper}</p>
        <button onClick={onStart} disabled={applying} style={{padding:"11px 32px",borderRadius:"8px",background:"linear-gradient(135deg,#daa520,#c49520)",border:"none",cursor:applying?"wait":"pointer",opacity:applying?0.6:1,fontFamily:"'EB Garamond',Georgia,serif",fontSize:"14px",fontWeight:700,color:"#1a0a0a",letterSpacing:"2px",textTransform:"uppercase",boxShadow:"0 4px 12px rgba(218,165,32,0.3)"}}>{SETUP.start}</button>
        {updateWaiting&&<p style={{color:"#9a8a7a",fontSize:"11px",fontStyle:"italic",margin:"10px 0 0"}}>{applying?UPDATE.loading:UPDATE.waiting}</p>}
        {installMode==="prompt"&&<button onClick={promptInstall} style={{marginTop:"12px",padding:"7px 20px",borderRadius:"6px",background:"rgba(218,165,32,0.15)",border:"1px solid rgba(218,165,32,0.3)",cursor:"pointer",fontFamily:"'EB Garamond',Georgia,serif",fontSize:"12px",color:"#daa520",letterSpacing:"1px"}}>{INSTALL.button}</button>}
        {installMode==="ios"&&<p style={{color:"#9a8a7a",fontSize:"11px",margin:"12px 0 0"}}>{INSTALL.ios}</p>}
        {replaySeed&&<p style={{color:"#6a5a4a",fontSize:"10px",margin:"18px 0 0"}}>{SETUP.replaying(replaySeed)}</p>}
        <p style={{color:"#6a5a4a",fontSize:"10px",margin:"18px 0 0"}}>{__BUILD_ID__}</p>
      </div>
    </div>
  );
}
