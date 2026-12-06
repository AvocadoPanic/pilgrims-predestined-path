import { Fragment } from "react";
import { PLAY, END } from "../content/copy.js";
import { encodeSeed } from "../game/seedCode.js";
import { CHX, SIZE, t, u, SURFACE, SURFACE_HIGH, HATCH, EDGE_LIGHT, GLOW_GOLD, GOLD_FILL, CTA_INK, MESSAGE, TEXT, TEXT_MUTED, ACCENT, VISUALLY_HIDDEN, journalStyle } from "../ui/tokens.js";
import { rootProps } from "./shell.js";
import { VIEW_SPACES } from "./viewModel.js";
import BoardViewport from "./BoardViewport.jsx";
import SVGBoard, { BOARD_POINTS } from "./SVGBoard.jsx";
import CardView from "./CardView.jsx";
import QuestionCard from "../QuestionCard.jsx";

/* ═══════════════════ SMALL PARTS ═══════════════════ */
/* The numbered token disc at the start of a standings row: the pilgrim's board color with the number in its ink.
   A component, so its digit is not a text run of the play screen. */
function TokenDisc({n,fill,ink}){
  return <span aria-hidden="true" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:u(24),height:u(24),borderRadius:"50%",background:fill,color:ink,fontSize:SIZE.label,fontWeight:700,lineHeight:1}}>{n}</span>;
}

/* The recap under the action area (D-12): the label, then the newest journal line that is not a system line, in its
   journal color. A component, so the recap adds no text run to the play screen and the journal is read once. */
function RecapLine({entry}){
  return(
    <div style={{marginTop:u(8),overflowWrap:"break-word"}}>
      <span style={{fontSize:SIZE.label,lineHeight:1.4,color:TEXT_MUTED,marginRight:u(8)}}>{PLAY.lastTurn}</span>
      <span style={{fontSize:SIZE.body,lineHeight:1.5,...journalStyle(entry)}}>{entry.text}</span>
    </div>
  );
}

/* The primary button: gold fill, dark ink, Body 700, sentence case, and a label that wraps rather than cuts.
   data-press marks it for the press motion. */
const PRIMARY={width:"100%",boxSizing:"border-box",padding:`${u(8)} ${u(16)}`,borderRadius:u(8),background:GOLD_FILL,border:"none",boxShadow:`${GLOW_GOLD}, ${EDGE_LIGHT}`,cursor:"pointer",fontFamily:"inherit",fontSize:SIZE.body,fontWeight:700,lineHeight:1.2,color:CTA_INK,whiteSpace:"normal",overflowWrap:"break-word"};

/* ═══════════════════ PLAY AND END SCREEN ═══════════════════ */
/* A plain function that App calls and returns, like setupScreen: the hook harness and the recorded games read
   every element it builds straight from App's element tree, so the turn message, the standings rows, the journal
   and the turn button must be built here and never inside a child component's own render.
   game is viewModel(g). ui is { layout, large, snapKey }. actions is { onDraw, onNext, onContinue, onAnswer,
   onPlayAgain }; onDraw is a function only while a draw is due. refs is { journal }.
   Wide (UI-SPEC "Layout: Wide"): the board viewport on the left, the side panel on the right, and nothing but the
   panel and the journal ever scrolls. A phone, until its own layout arrives, stacks the same two regions with the
   panel at 55% of the height. Its height is fixed, not "up to", so a new journal line or the recap line never
   resizes the board viewport, which would cut the camera's glide short. */
export function playScreen({game,ui,actions,refs}){
  const phone=ui.layout==="phone";
  const root=rootProps(game.phase,ui);
  const active=game.players[game.cur];
  const panel={
    position:"relative",isolation:"isolate",boxSizing:"border-box",background:SURFACE,boxShadow:EDGE_LIGHT,padding:u(16),
    display:"flex",flexDirection:"column",overflowY:"auto",overflowWrap:"break-word",
    ...(phone
      ?{flex:"0 0 55%",width:"100%",height:"55%",borderTop:"1px solid rgba(218,165,32,0.25)"}
      :{flex:"0 0 auto",width:`min(${u(340)}, 40vw)`,height:"100%",borderLeft:"1px solid rgba(218,165,32,0.25)"}),
  };
  return(
    <div key="game" {...root} style={{...root.style,display:"flex",flexDirection:phone?"column":"row",...(phone?{}:{paddingLeft:"env(safe-area-inset-left)",paddingRight:"env(safe-area-inset-right)"})}}>
      <h1 style={VISUALLY_HIDDEN}>{PLAY.header}</h1>
      {/* Board: a zoomed view that follows the active pilgrim, full bleed. */}
      <BoardViewport target={BOARD_POINTS[active.position]} targetIndex={active.position} snapKey={ui.snapKey} label={PLAY.boardLabel} style={phone?{flex:"1 1 auto",minHeight:0}:{flex:"1 1 auto",minWidth:0,height:"100%"}}>
        <SVGBoard spaces={VIEW_SPACES} players={game.players} cur={game.cur} pts={BOARD_POINTS}/>
      </BoardViewport>

      <aside style={panel}>
        <div aria-hidden="true" style={{position:"absolute",inset:0,zIndex:-1,opacity:0.04,background:HATCH,pointerEvents:"none"}}/>

        {/* Standings, in pilgrim id order (turn order), never sorted by position. */}
        <ul aria-label={PLAY.pilgrims} style={{listStyle:"none",margin:0,padding:0,display:"flex",flexDirection:"column",gap:u(4)}}>
          {game.players.map(p=>{
            const on=p.id===game.cur;
            return(
              <li key={p.id} aria-current={on?"true":undefined} style={{borderRadius:u(8),background:on?SURFACE_HIGH:"transparent",boxShadow:on?`0 0 0 2px ${ACCENT}`:"none"}}>
                <div key={p.id} style={{display:"grid",gridTemplateColumns:`${u(24)} minmax(0,1fr) auto`,columnGap:u(8),rowGap:u(2),alignItems:"center",minHeight:u(32),padding:`${u(4)} ${u(8)}`,boxSizing:"border-box"}}>
                  <TokenDisc n={p.id+1} fill={p.color} ink={p.ink}/>
                  <span style={{fontSize:SIZE.body,fontWeight:on?700:400,color:TEXT,lineHeight:1.5,minWidth:0}}>{p.name}</span>
                  <span style={{fontSize:SIZE.label,fontWeight:700,color:on?TEXT:TEXT_MUTED,lineHeight:1.4,textAlign:"right"}}>{`#${p.position}`}</span>
                  {p.trap&&<span style={{gridColumn:"1",gridRow:"2",justifySelf:"center",fontSize:SIZE.label,lineHeight:1.4,color:CHX[p.trap]}}>●</span>}
                  {p.trap&&<span style={{gridColumn:"2 / 4",gridRow:"2",fontSize:SIZE.label,lineHeight:1.4,color:TEXT}}>{PLAY.trapped(p.trap)}</span>}
                </div>
              </li>
            );
          })}
        </ul>

        {/* The one turn message (the harness finds it by its color). On the end screen it stays for screen readers only. */}
        <p aria-live="polite" style={{color:MESSAGE,fontSize:SIZE.body,fontStyle:"italic",lineHeight:1.5,minHeight:t(54),margin:`${u(16)} 0 ${u(8)}`,...(game.phase==="end"?VISUALLY_HIDDEN:{})}}>{game.msg}</p>

        {game.phase==="play"&&(
          <div style={{minHeight:u(160),display:"flex",flexDirection:"column",gap:u(8)}}>
            <CardView card={game.card} drawn={!!game.card} onDraw={actions.onDraw} stuckColor={active.trap}/>
            {game.ts==="next"&&<button data-press="" onClick={actions.onNext} style={{...PRIMARY,minHeight:u(56)}}>{PLAY.passTo(game.next.name)}</button>}
          </div>
        )}
        {game.phase==="play"&&game.recap&&<RecapLine entry={game.recap}/>}

        {/* The end block takes the place of the action area and the recap line; standings and journal stay. */}
        {game.phase==="end"&&game.winner&&(
          <div style={{textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:u(8)}}>
            <div aria-hidden="true" style={{fontSize:SIZE.display,fontWeight:400,lineHeight:1,color:ACCENT}}>✦</div>
            <p style={{color:ACCENT,fontSize:SIZE.heading,fontWeight:700,lineHeight:1.2,margin:0}}>{END.title}</p>
            <p style={{color:TEXT,fontSize:SIZE.body,lineHeight:1.5,margin:0}}>{END.winner(game.winner.name)}</p>
            <p style={{color:TEXT_MUTED,fontSize:SIZE.body,lineHeight:1.5,margin:0}}>{END.lines.map((l,i)=><Fragment key={i}>{i>0&&<br/>}{l}</Fragment>)}</p>
            <button data-press="" onClick={actions.onPlayAgain} style={{...PRIMARY,minHeight:u(48),marginTop:u(8)}}>{END.playAgain}</button>
            <p style={{color:TEXT_MUTED,fontSize:SIZE.label,lineHeight:1.4,margin:0}}>{END.deck(encodeSeed(game.seed))}</p>
          </div>
        )}

        {/* The journal: the first and only element here with a ref (the harness finds it so), pinned to its newest line. */}
        <div ref={refs.journal} data-journal="" style={{flex:"1 1 auto",minHeight:u(96),overflowY:"auto",marginTop:u(16)}}>
          <div style={{position:"sticky",top:0,background:SURFACE,fontSize:SIZE.label,fontWeight:700,lineHeight:1.4,color:TEXT_MUTED,letterSpacing:u(2),textTransform:"uppercase",paddingBottom:u(4)}}>{PLAY.logTitle}</div>
          {game.log.map((e,i)=>(
            <div key={i} style={{fontSize:SIZE.label,lineHeight:1.4,...journalStyle(e)}}>{e.text}</div>
          ))}
        </div>
      </aside>

      {game.question&&<QuestionCard key={"q"+game.question.qn} question={game.question} onContinue={actions.onContinue} onNext={actions.onNext} onAnswer={actions.onAnswer} layout={phone?"sheet":"overlay"}/>}
    </div>
  );
}
