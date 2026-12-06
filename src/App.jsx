import { Fragment, useState, useEffect, useRef, useCallback, useMemo, useReducer, useSyncExternalStore } from "react";
import { updates, installs } from "./pwa/store.js";
import { layoutStore } from "./ui/store.js";
import { CHX } from "./ui/tokens.js";
import { rootProps } from "./layout/shell.js";
import { setupScreen } from "./layout/setupScreen.jsx";
import BoardViewport from "./layout/BoardViewport.jsx";
import SVGBoard, { BOARD_POINTS } from "./layout/SVGBoard.jsx";
import { saveStartHandoff, consumeStartHandoff, clearStartHandoff, handoffStart } from "./pwa/startHandoff.js";
import { createStartWithUpdate } from "./pwa/startWithUpdate.js";
import { SPACES } from "./game/board.js";
import { reducer, initialState } from "./game/engine.js";
import { PLAYER_NAMES, SPACE_TEXT, FLAVORS, cardLabel, narrate, CARD, PLAY, END } from "./content/copy.js";
import { POOL, POOL_CORE } from "./content/questions.js";
import { freshSeed, encodeSeed, decodeSeed, readSeedParam, withoutSeedParam } from "./game/seedCode.js";
import QuestionCard from "./QuestionCard.jsx";

/* Board structure plus text, in the shape SVGBoard reads. */
const VIEW_SPACES=SPACES.map(s=>{
  let special=null;
  if(s.type==="named")special=SPACE_TEXT.named[s.i];
  else if(s.type==="dot")special={color:s.trap,...SPACE_TEXT.dot[s.i]};
  else if(s.type==="shortcut")special={to:s.to,...SPACE_TEXT.shortcut[s.i]};
  else if(s.type==="landmark")special=SPACE_TEXT.landmark[s.i];
  else if(s.type==="final")special=SPACE_TEXT.final;
  return {i:s.i,color:s.color,type:s.type,special,question:s.question===true};
});

/* ═══════════════════ CARD COMPONENT ═══════════════════ */
function CardView({card,drawn,onDraw,stuckColor}){
  if(!drawn)return(
    <button id="draw-card" onClick={onDraw} style={{width:"100%",maxWidth:"190px",minHeight:"150px",background:"linear-gradient(135deg,#1a0a1a,#2a1a2a)",border:"2px solid #4a3a42",borderRadius:"12px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"6px",boxShadow:"0 4px 12px rgba(0,0,0,0.5)",fontFamily:"'EB Garamond',Georgia,serif",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,opacity:0.05,background:"repeating-linear-gradient(45deg,transparent,transparent 8px,rgba(218,165,32,0.3) 8px,rgba(218,165,32,0.3) 9px)"}}/>
      <span style={{fontSize:"26px",color:"#daa520"}}>✠</span>
      <span style={{fontSize:"11px",color:"#8a7a6a",letterSpacing:"2px",textTransform:"uppercase"}}>{CARD.draw}</span>
      <span style={{fontSize:"9px",color:"#5a4a3a",fontStyle:"italic"}}>{CARD.submit}</span>
      {stuckColor&&<span style={{fontSize:"10px",color:CHX[stuckColor],fontWeight:600}}>{CARD.needToEscape(stuckColor)}</span>}
    </button>
  );
  const bg=card.type==="location"?CHX.pink:CHX[card.color]||"#555";
  return(
    <div style={{width:"100%",maxWidth:"190px",minHeight:"150px",background:`linear-gradient(160deg,${bg}33,#0a0a0a,${bg}22)`,border:`2px solid ${bg}aa`,borderRadius:"12px",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"14px 10px",gap:"6px",boxShadow:`0 4px 12px ${bg}33`,fontFamily:"'EB Garamond',Georgia,serif",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,opacity:0.04,background:"repeating-linear-gradient(45deg,transparent,transparent 8px,rgba(218,165,32,0.3) 8px,rgba(218,165,32,0.3) 9px)"}}/>
      {card.type==="location"?(
        <><span style={{fontSize:"24px"}}>{card.icon}</span><span style={{fontSize:"14px",fontWeight:700,color:"#f0e6d3",textAlign:"center"}}>{card.name}</span><span style={{fontSize:"10px",color:"#9a8a7a",fontStyle:"italic"}}>{CARD.goTo(card.name)}</span></>
      ):(
        <><div style={{display:"flex",gap:"5px"}}><div style={{width:"24px",height:"24px",borderRadius:"4px",background:bg,border:"2px solid rgba(255,255,255,0.3)"}}/>{card.type==="double"&&<div style={{width:"24px",height:"24px",borderRadius:"4px",background:bg,border:"2px solid rgba(255,255,255,0.3)"}}/>}</div><span style={{fontSize:"14px",fontWeight:700,color:"#f0e6d3"}}>{cardLabel(card)}</span><span style={{fontSize:"10px",color:"#9a8a7a",fontStyle:"italic",textAlign:"center"}}>{FLAVORS[card.color]}</span><span style={{fontSize:"10px",color:"#bbb"}}>{CARD.nextColor(card)}</span></>
      )}
    </div>
  );
}

/* ═══════════════════ MAIN GAME ═══════════════════ */
const PC=["#c0392b","#2874a6","#1e8449","#b7950b"];

const COLORED=["stillTrapped","freed","jump","move","bonus"];

export default function App(){
  const[g,dispatch]=useReducer(reducer,undefined,initialState);
  const phase=g.phase,cur=g.cur,ts=g.ts,stuck=g.stuck;
  const[numP,setNumP]=useState(2);
  const[quiz,setQuiz]=useState(false);
  const[replaySeed,setReplaySeed]=useState(()=>readSeedParam(globalThis.location?.search));
  const players=useMemo(()=>g.players.map(p=>({...p,color:PC[p.id],name:PLAYER_NAMES[p.id]})),[g.players]);
  const card=g.card&&g.card.type==="location"?{...g.card,name:SPACE_TEXT.named[g.card.target].name,icon:SPACE_TEXT.named[g.card.target].icon}:g.card;
  const winner=g.winner!==null?players[g.winner]:null;
  const{msg,log}=useMemo(()=>{
    let m="";const l=[];
    g.events.forEach(e=>{
      const t=narrate(e,PLAYER_NAMES);
      if(t.msg!==null)m=t.msg;
      if(t.log)l.push(COLORED.includes(e.type)?{...t.log,color:PC[e.player]}:t.log);
    });
    return{msg:m,log:l};
  },[g.events]);
  const lr=useRef(null);
  useEffect(()=>{if(lr.current)lr.current.scrollTop=lr.current.scrollHeight;},[log]);
  const updateWaiting=useSyncExternalStore(updates.subscribe,updates.getSnapshot,updates.getServerSnapshot);
  const installMode=useSyncExternalStore(installs.subscribe,installs.getSnapshot,installs.getServerSnapshot);
  const layout=useSyncExternalStore(layoutStore.subscribe,layoutStore.getSnapshot,layoutStore.getServerSnapshot);
  const ui={layout,large:false};
  useEffect(()=>{updates.setSafeToReload(phase==="setup");},[phase]);
  const[applying,setApplying]=useState(false);
  const[startFlow]=useState(()=>createStartWithUpdate({updates,save:saveStartHandoff,clear:clearStartHandoff,onApplyingChange:setApplying}));
  useEffect(()=>()=>startFlow.cancel(),[startFlow]);

  const begin=(n,code=replaySeed,q=quiz)=>{const s=decodeSeed(code);dispatch({type:"START",numP:n,seed:s===null?freshSeed():s,quiz:q===true,pool:{size:POOL.length,core:Math.min(POOL_CORE,POOL.length)}});};
  const playAgain=()=>{
    setReplaySeed(null);
    try{
      const loc=globalThis.location,hist=globalThis.history;
      if(loc&&hist?.replaceState&&new URLSearchParams(loc.search).has("seed"))hist.replaceState(hist.state,"",withoutSeedParam(loc.href));
    }catch{/* a blocked history API leaves the address bar as it was */}
    dispatch({type:"RESET"});
  };
  useEffect(()=>{const h=consumeStartHandoff();if(h){const a=handoffStart(h,replaySeed);setNumP(a.numP);if(h.seed)setReplaySeed(h.seed);if(a.quiz)setQuiz(true);begin(a.numP,a.code,a.quiz);}},[]);
  const onStart=()=>startFlow.start({waiting:updateWaiting,getNumP:()=>numP,getSeed:()=>replaySeed,getQuiz:()=>quiz,begin});

  /* A Draw tap also brings a dragged board view back to the active pilgrim (snapKey below). */
  const[snap,setSnap]=useState(0);
  const draw=useCallback(()=>{setSnap(v=>v+1);dispatch({type:"DRAW"});},[]);
  const next=()=>dispatch({type:"NEXT"});
  const settle=()=>dispatch({type:"CONTINUE"});
  const answer=(pick)=>dispatch({type:"ANSWER",pick});
  const toggleQuiz=()=>setQuiz(v=>!v);

  /* Each screen sits on one root, fixed to the window, that carries the layout attributes and the two scale units
     (rootProps) and scrolls inside itself; the page never scrolls.
     The setup root and the play and end root have different keys so a new screen mounts a fresh element and
     opens at its own start (one shared element would keep the scroll position of the screen before it). */
  /* ─── SETUP ─── */
  if(phase==="setup")return setupScreen({ui,setup:{numP,quiz,applying,updateWaiting,installMode,replaySeed},actions:{setNumP,toggleQuiz,onStart,promptInstall:installs.promptInstall}});

  /* ─── PLAY/END ─── */
  const root=rootProps(phase,ui);
  return(
    <div key="game" {...root} style={{...root.style,overflowY:"auto",padding:"8px",display:"flex",flexDirection:"column",gap:"6px"}}>
      <div style={{textAlign:"center"}}>
        <h1 style={{fontSize:"15px",color:"#f0e6d3",margin:0}}>{PLAY.header}</h1>
      </div>
      <div style={{display:"flex",justifyContent:"center",gap:"6px",flexWrap:"wrap"}}>
        {players.map(p=>(
          <div key={p.id} style={{display:"flex",alignItems:"center",gap:"4px",padding:"3px 8px",borderRadius:"14px",background:cur===p.id?`${p.color}22`:"transparent",border:cur===p.id?`1px solid ${p.color}66`:"1px solid rgba(255,255,255,0.04)"}}>
            <div style={{width:"9px",height:"9px",borderRadius:"50%",background:p.color}}/>
            <span style={{fontSize:"10px",color:cur===p.id?"#f0e6d3":"#5a4a3a"}}>{p.name}</span>
            <span style={{fontSize:"8px",color:"#3a2a1a"}}>#{p.position}</span>
            {stuck[p.id]&&<span style={{fontSize:"8px",color:CHX[stuck[p.id]]}}>●</span>}
          </div>
        ))}
      </div>

      <div style={{display:"flex",gap:"10px",flex:1,flexWrap:"wrap",justifyContent:"center",alignItems:"flex-start"}}>
        {/* Board: a zoomed view that follows the active pilgrim. The height is a stand-in until the phone and wide layouts give the board its box. */}
        <BoardViewport target={BOARD_POINTS[players[cur].position]} targetIndex={players[cur].position} snapKey={snap+":"+cur} label={PLAY.boardLabel} style={{flex:"1 1 400px",minWidth:"300px",height:"min(60dvh, calc(100dvh - 140px))",borderRadius:"12px",border:"1px solid rgba(218,165,32,0.12)"}}>
          <SVGBoard spaces={VIEW_SPACES} players={players} cur={cur} pts={BOARD_POINTS}/>
        </BoardViewport>

        {/* Controls */}
        <div style={{flex:"0 1 210px",display:"flex",flexDirection:"column",gap:"8px",alignItems:"center",minWidth:"190px"}}>
          <div style={{background:"rgba(255,255,255,0.03)",borderRadius:"8px",border:"1px solid rgba(218,165,32,0.1)",padding:"7px 10px",width:"100%",boxSizing:"border-box"}}>
            <p style={{color:"#c4a85a",fontSize:"10px",fontStyle:"italic",margin:0,lineHeight:1.4,textAlign:"center"}}>{msg}</p>
          </div>

          {phase==="play"&&<>
            <CardView card={card} drawn={!!card} onDraw={ts==="draw"?draw:undefined} stuckColor={stuck[cur]||null}/>
            {ts==="next"&&<button onClick={next} style={{padding:"7px 20px",borderRadius:"6px",background:"rgba(218,165,32,0.15)",border:"1px solid rgba(218,165,32,0.3)",cursor:"pointer",fontFamily:"'EB Garamond',Georgia,serif",fontSize:"11px",color:"#daa520",letterSpacing:"1px"}}>{PLAY.next}</button>}
          </>}

          {phase==="end"&&winner&&(
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:"30px",color:"#daa520",marginBottom:"4px"}}>✦</div>
              <p style={{color:"#daa520",fontSize:"15px",fontWeight:700,margin:"0 0 4px"}}>{END.title}</p>
              <p style={{color:"#9a8a7a",fontSize:"11px",fontStyle:"italic",margin:"0 0 3px"}}>{END.winner(winner.name)}</p>
              <p style={{color:"#6a5a4a",fontSize:"10px",margin:"0 0 10px"}}>{END.lines.map((l,i)=><Fragment key={i}>{i>0&&<br/>}{l}</Fragment>)}</p>
              <button onClick={playAgain} style={{padding:"8px 18px",borderRadius:"6px",background:"linear-gradient(135deg,#daa520,#c49520)",border:"none",cursor:"pointer",fontFamily:"'EB Garamond',Georgia,serif",fontSize:"11px",fontWeight:700,color:"#1a0a0a",letterSpacing:"1px"}}>{END.playAgain}</button>
              <p style={{color:"#6a5a4a",fontSize:"10px",margin:"18px 0 0"}}>{END.deck(encodeSeed(g.seed))}</p>
            </div>
          )}

          <div ref={lr} style={{width:"100%",flex:1,minHeight:"80px",maxHeight:"150px",background:"rgba(0,0,0,0.3)",borderRadius:"8px",border:"1px solid rgba(255,255,255,0.05)",padding:"5px",overflowY:"auto",boxSizing:"border-box"}}>
            <div style={{fontSize:"8px",color:"#4a3a2a",letterSpacing:"2px",textTransform:"uppercase",marginBottom:"3px"}}>{PLAY.logTitle}</div>
            {log.map((e,i)=>(
              <div key={i} style={{fontSize:"9px",lineHeight:1.4,color:e.type==="victory"?"#daa520":e.type==="system"?"#6a5a4a":e.type==="setback"?"#c0392b":e.type==="stuck"?"#8a6a4a":e.type==="shortcut"?"#daa520":e.color?`${e.color}cc`:"#7a6a5a",fontStyle:e.type==="system"?"italic":"normal"}}>{e.text}</div>
            ))}
          </div>
        </div>
      </div>
      {phase==="play"&&ts==="question"&&g.question&&<QuestionCard key={"q"+g.question.qn} question={g.question} onContinue={settle} onNext={next} onAnswer={answer}/>}
    </div>
  );
}
