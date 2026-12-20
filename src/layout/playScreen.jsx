import { Fragment, Suspense, lazy, useEffect, useRef, useState } from "react";
import { PLAY, END, SETTINGS, QUIZ_UI, BOARD_LOADING, OFFLINE } from "../content/copy.js";
import { encodeSeed } from "../game/seedCode.js";
import { BG, CHX, SIZE, t, u, RADIUS, FONT_DISPLAY, SURFACE, SURFACE_LOW, SURFACE_HIGH, CARD, DIVIDER, EDGE_GOLD, EDGE_LIGHT, ELEV_1, ELEV_2, GLOW_GOLD, GOLD_FILL, GOLD_BRIGHT, CTA_INK, PROGRESS_TRACK, PROGRESS_FILL, MESSAGE, TEXT, TEXT_MUTED, ACCENT, VISUALLY_HIDDEN, journalStyle } from "../ui/tokens.js";
import { FINAL_IDX } from "../game/board.js";
import { rootProps } from "./shell.js";
import { VIEW_SPACES } from "./viewModel.js";
import BoardViewport from "./BoardViewport.jsx";
import SVGBoard, { BOARD_POINTS } from "./SVGBoard.jsx";
import CardView from "./CardView.jsx";
import Sheet from "./Sheet.jsx";
import CreditsSheet from "./CreditsSheet.jsx";
import SetupBackdrop from "./SetupBackdrop.jsx";
import Handoff from "./Handoff.jsx";
import OfflineNote from "./OfflineNote.jsx";
import { GearIcon } from "./icons.jsx";
import SoundButton, { ICON_BUTTON, ICON_BUTTON_HOOK } from "./SoundButton.jsx";
import { switchRow, graphicsControl, translationControl } from "./controls.jsx";
import QuestionCard from "../QuestionCard.jsx";

/* The 3D road (GFX-01, D-04): its own lazily loaded chunk, so three.js is fetched only when the tier is High or Low.
   Nothing under src/layout, src/ui or App.jsx imports three or board3d/world.js statically; this dynamic import is
   the only way in. */
const Board3D=lazy(()=>import("../board3d/Board3D.jsx").catch(()=>({default:LostBoard})));

/* What the lazy import resolves to when the chunk cannot be fetched (offline, blocked, a stale cache): a board that
   draws nothing and tells the session so, so App switches to Classic. Nothing is thrown and nothing is logged by us. */
function LostBoard({onLost}){
  useEffect(()=>{if(onLost)onLost();},[onLost]);
  return null;
}

/* What the board area shows while the 3D chunk loads (UI-SPEC "Loading and failure"): the storm backdrop of the setup
   screen, never the SVG board, so nothing flashes. After 800ms of waiting a plate with the loading line shows over it as
   a polite status; a chunk that arrives sooner never shows it. Start never waits for any of this. A component, because
   it holds a timer. The plate is LOW glass with a gold edge, centered, kept inside the area (max-width 100% of the
   padded host) and given no height of its own, so its one fixed line wraps and the plate grows. */
function BoardLoading({style}){
  const[plate,setPlate]=useState(false);
  useEffect(()=>{const id=setTimeout(()=>setPlate(true),800);return()=>clearTimeout(id);},[]);
  return(
    <div data-board-loading="" style={{...style,position:"relative",isolation:"isolate",display:"flex",alignItems:"center",justifyContent:"center",boxSizing:"border-box",padding:u(16),overflow:"hidden",background:BG}}>
      <SetupBackdrop/>
      {plate&&<div role="status" style={{position:"relative",boxSizing:"border-box",maxWidth:"100%",padding:`${u(8)} ${u(16)}`,borderRadius:RADIUS.card,background:SURFACE_LOW,border:`1px solid ${EDGE_GOLD}`,boxShadow:`${EDGE_LIGHT}, ${ELEV_1}`,fontSize:SIZE.label,fontWeight:400,lineHeight:1.4,color:TEXT,textAlign:"center",overflowWrap:"break-word"}}>{BOARD_LOADING}</div>}
    </div>
  );
}

/* The one-time offline note on a play root (D-14, D-16): the pill, which each layout puts first in its chrome slot (in
   normal flow, so it covers neither the board nor a card), and the persistent visually hidden status region, mounted
   on every play root so the text arriving in it is announced once. The region is empty while the note is off. It is a div,
   not a paragraph: the browser checks find the turn message as the first p with aria-live polite in the root. */
function noteParts(ui,actions){
  const showing=ui.offlineNote===true;
  return{
    pill:showing&&<OfflineNote key="offline-note" paused={ui.offlineNotePaused===true} reduced={ui.reduced===true} onDone={actions.onOfflineNoteDone}/>,
    status:<div key="offline-status" role="status" aria-live="polite" data-offline-status="" style={VISUALLY_HIDDEN}>{showing?OFFLINE.note:null}</div>,
  };
}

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

/* The primary button: the gold gradient, CTA_INK, Body 700, sentence case, and a label that wraps rather than cuts.
   data-press marks it for the press motion. */
const PRIMARY={width:"100%",boxSizing:"border-box",padding:`${u(8)} ${u(16)}`,borderRadius:u(8),background:GOLD_FILL,border:"none",boxShadow:`${GLOW_GOLD}, ${EDGE_LIGHT}`,cursor:"pointer",fontFamily:"inherit",fontSize:SIZE.body,fontWeight:700,lineHeight:1.2,color:CTA_INK,whiteSpace:"normal",overflowWrap:"break-word"};

/* The one turn message (the harness finds it by its color). On the end screen it stays for screen readers only. */
const messageStyle=(game,margin)=>({color:MESSAGE,fontSize:SIZE.body,fontStyle:"italic",lineHeight:1.5,minHeight:t(54),margin,...(game.phase==="end"?VISUALLY_HIDDEN:{})});

/* The end block: it takes the place of the action area (and on a phone of the message row too), a CARD glass panel with
   a gold edge and the title in Cinzel Heading ACCENT (UI-SPEC "End block"). It sits inside the side panel or the bottom
   bar, which are glass already, so it carries no data-glass of its own: a blur inside a blur costs and adds nothing. */
function endBlock(game,actions,ui){
  return(
    <div data-end-block="" data-end-fade={ui&&ui.finaleFade===true?"":undefined} style={{boxSizing:"border-box",padding:u(16),borderRadius:RADIUS.panel,background:CARD,border:`1px solid ${EDGE_GOLD}`,boxShadow:`${ELEV_2}, ${EDGE_LIGHT}`,textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center",gap:u(8)}}>
      <div aria-hidden="true" style={{fontSize:SIZE.display,fontWeight:400,lineHeight:1,color:ACCENT}}>✦</div>
      <p style={{fontFamily:FONT_DISPLAY,color:ACCENT,fontSize:SIZE.heading,fontWeight:700,lineHeight:1.2,letterSpacing:u(1),margin:0}}>{END.title}</p>
      <p style={{color:TEXT,fontSize:SIZE.body,lineHeight:1.5,margin:0}}>{END.winner(game.winner.name)}</p>
      <p style={{color:TEXT_MUTED,fontSize:SIZE.body,lineHeight:1.5,margin:0}}>{END.lines.map((l,i)=><Fragment key={i}>{i>0&&<br/>}{l}</Fragment>)}</p>
      <button data-press="" onClick={actions.onPlayAgain} style={{...PRIMARY,minHeight:u(48),marginTop:u(8)}}>{END.playAgain}</button>
      <p style={{color:TEXT_MUTED,fontSize:SIZE.label,lineHeight:1.4,margin:0}}>{END.deck(encodeSeed(game.seed))}</p>
    </div>
  );
}

/* How far along the road a pilgrim is, as the width of the standings bar: position over the last space, held to 0 to 100
   percent and to two decimals (66 of 133 is 49.62%). */
const progressWidth=position=>`${Math.round(Math.max(0,Math.min(1,position/FINAL_IDX))*10000)/100}%`;

/* The standings list, in pilgrim id order (turn order), never sorted by position: one row per pilgrim with the
   token disc, the name, the position, and for a trapped pilgrim the trap dot and the trapped line, and under it a 4u
   bar of how far the pilgrim has come (UI-SPEC "Deck, drawn card and controls"): a track and a fill, both hidden from
   assistive technology because the position is already the row's text. app.css eases the fill's width over 600ms and
   not at all under reduced motion. The wide panel and the Journal sheet build it with this same code. */
function standings(game){
  return(
    <ul aria-label={PLAY.pilgrims} style={{listStyle:"none",margin:0,padding:0,display:"flex",flexDirection:"column",gap:u(4)}}>
      {game.players.map(p=>{
        const on=p.id===game.cur;
        return(
          <li key={p.id} aria-current={on?"true":undefined} style={{borderRadius:u(8),background:on?SURFACE_HIGH:"transparent",boxShadow:on?`0 0 0 2px ${GOLD_BRIGHT}`:"none"}}>
            <div key={p.id} style={{display:"grid",gridTemplateColumns:`${u(24)} minmax(0,1fr) auto`,columnGap:u(8),rowGap:u(2),alignItems:"center",minHeight:u(32),padding:`${u(4)} ${u(8)}`,boxSizing:"border-box"}}>
              <TokenDisc n={p.id+1} fill={p.color} ink={p.ink}/>
              <span style={{fontSize:SIZE.body,fontWeight:on?700:400,color:TEXT,lineHeight:1.5,minWidth:0}}>{p.name}</span>
              <span style={{fontSize:SIZE.label,fontWeight:700,color:on?TEXT:TEXT_MUTED,lineHeight:1.4,textAlign:"right"}}>{`#${p.position}`}</span>
              {p.trap&&<span style={{gridColumn:"1",gridRow:"2",justifySelf:"center",fontSize:SIZE.label,lineHeight:1.4,color:CHX[p.trap]}}>●</span>}
              {p.trap&&<span style={{gridColumn:"2 / 4",gridRow:"2",fontSize:SIZE.label,lineHeight:1.4,color:TEXT}}>{PLAY.trapped(p.trap)}</span>}
            </div>
            <div aria-hidden="true" data-progress-track="" style={{height:u(4),margin:`0 ${u(8)} ${u(4)}`,borderRadius:RADIUS.full,background:PROGRESS_TRACK,overflow:"hidden"}}>
              <div data-progress="" style={{height:"100%",width:progressWidth(p.position),borderRadius:RADIUS.full,background:PROGRESS_FILL}}/>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* The floating icon buttons at the top right of the board (UI-SPEC "Controls"): 44u discs on a dark backing with a
   thin light border, 8u apart and 8u from the board's edges, Sound to the left of Settings. Both have an icon and an
   accessible name and no text, so they add no text run to the screens. Sound is absent when the browser has no Web
   Audio (ui.sound 'none'). */
function boardButtons(ui,actions){
  return(
    <div style={{position:"absolute",top:u(8),right:u(8),display:"flex",gap:u(8)}}>
      <SoundButton id="sound-button" state={ui.sound} onToggle={actions.onToggleSound}/>
      <button id="settings-button" type="button" aria-label={SETTINGS.title} onClick={()=>actions.onOpenSheet("settings")} {...ICON_BUTTON_HOOK} style={ICON_BUTTON}><GearIcon/></button>
    </div>
  );
}

/* The side panel is flush with the screen's edges, so only its two left corners are rounded, 16u (UI-SPEC "Surfaces":
   panels have radius 16u). */
const PANEL_RADIUS=`${RADIUS.panel} 0 0 ${RADIUS.panel}`;

/* The motion a screen shows (D-19): App's ui.motion, or for a caller that passes none (the render tests, the render
   matrix) the board at rest, holding nothing back. */
const AT_REST={holding:false,shown:null,focus:null,tokenMs:0,lift:null,ride:null,flip:null,effects:[],endHold:false,active:null};
const motionOf=ui=>ui.motion||AT_REST;
/* Glorification (C6): the end block waits while the winning move plays and until 1200ms after the token arrives
   (ui.motion.endHold), so the table sees the arrival first. On the 3D road it also waits while ui.finale is "playing"
   (the finale's 6.0 s, plan 06.1-20); a caller that passes no finale, and every other value, holds nothing. With reduced
   motion, in the test harness and under renderToString nothing is held and it shows at once. */
const endHeld=ui=>{const mo=motionOf(ui);return mo.holding===true||mo.endHold===true||ui.finale==="playing";};

/* The board viewport: a zoomed view that follows the active pilgrim, full bleed. It sits in a positioned holder that
   takes the place the viewport had in the screen (style) and carries the floating buttons over its top right corner.
   While a move plays (ui.motion.holding) the tokens stand where the timeline shows them (players stays the true
   positions), and the camera glides to the moving token's destination over the time the move has left: the step
   time for each space still to walk, or the whole flight or ride (UI-SPEC "Board Camera": the camera glides to the
   destination over the same time). At rest it follows the active pilgrim as before. */
function board(game,ui,actions,style){
  const mo=motionOf(ui);
  const cur=mo.holding&&typeof mo.active==="number"?mo.active:game.cur;
  const shown=mo.holding&&Array.isArray(mo.shown)?mo.shown:null;
  const at=shown&&typeof shown[cur]==="number"?shown[cur]:game.players[cur].position;
  const moving=mo.holding&&typeof mo.focus==="number";
  const target=moving?mo.focus:at;
  const glide=moving&&mo.tokenMs>0?mo.tokenMs*(Math.abs(mo.focus-at)+1):null;
  /* The deck waits for the active pilgrim: the game is in play, nothing is drawn yet and no move is being shown (M9). */
  const waiting=game.phase==="play"&&game.ts==="draw"&&!mo.holding;
  const grow={flex:"1 1 auto",minWidth:0,minHeight:0};
  /* High and Low draw the 3D road with the same values the Classic board gets; every other tier, and a caller that
     passes none (the render tests, renderToString in Node), draws the Phase 6 board unchanged (D-13). While the chunk
     loads the area shows BoardLoading: the storm backdrop and, after 800ms, a plate. */
  const road=ui.tier==="high"||ui.tier==="low";
  return(
    <div style={{position:"relative",display:"flex",...style}}>
      {road?(
        <Suspense fallback={<BoardLoading style={grow}/>}>
          <Board3D tier={ui.tier} layout={ui.layout} large={ui.large===true} reduced={ui.reduced===true} onSlow={actions.onSlowBoard} onLost={actions.onLostBoard} players={game.players} cur={cur} shownPositions={shown} tokenMs={mo.tokenMs} lift={mo.lift} ride={mo.ride} focus={moving?mo.focus:null} pulse={waiting} effects={mo.effects} snapKey={ui.snapKey} glide={glide} targetIndex={target} label={PLAY.boardLabel} finale={ui.finale} onFinaleDone={actions.onFinaleDone} style={grow}/>
        </Suspense>
      ):(
        <BoardViewport target={BOARD_POINTS[target]} targetIndex={target} snapKey={ui.snapKey} glide={glide} label={PLAY.boardLabel} style={grow}>
          <SVGBoard spaces={VIEW_SPACES} players={game.players} cur={cur} pts={BOARD_POINTS} shownPositions={shown} tokenMs={mo.tokenMs} lift={mo.lift} ride={mo.ride} focus={moving?mo.focus:null} pulse={waiting} effects={mo.effects}/>
        </BoardViewport>
      )}
      {boardButtons(ui,actions)}
    </div>
  );
}

/* The Sound button every dialog carries (D-21, UI-SPEC "Sheets and Overlays", Sound stays reachable): built here and
   passed as the extra of the question card, the Journal and Settings sheets and the handoff, so each renders it last
   in its own tab order, after (never inside) its other controls. It toggles the one sound store, like the board's
   button. null when the browser has no Web Audio (ui.sound 'none'). */
function dialogSound(ui,actions){
  if(ui.sound!=="on"&&ui.sound!=="off")return null;
  return <SoundButton state={ui.sound} onToggle={actions.onToggleSound} placement={ui.layout==="phone"?"dialog-phone":"dialog-wide"}/>;
}

/* The Settings sheet (UI-SPEC "Settings sheet", D-14, D-15, D-21): the quiz switch row first, with the helper the setup
   screen shows, then the big-type switch row and its helper, then the Sound switch row (no helper; absent when the
   browser has no Web Audio), then the pinned footer. The quiz switch shares one state with the setup switch and takes
   effect from the next card that opens; the big-type switch takes effect at once and never touches the game; the Sound
   row and the Sound button flip the one sound store. The Graphics choice follows Sound (D-02): a pick is stored and takes
   effect at once, and its status line names ui.tier, the tier this session draws. The translation choice follows Graphics
   in its own wrapper with a 16u top margin (D-05, UI-SPEC default 2): it is the same control as on setup and shares its
   one state through actions.onSetTranslation, so a pick changes only the verses of the next card that opens (the sheet
   cannot open while a card or the handoff is open, so a card on screen never changes). variant is 'bottom' on a phone and
   'center' in a wide window. */
function settingsSheet(ui,actions,variant){
  if(ui.sheet!=="settings")return null;
  return(
    <Sheet name="settings" title={SETTINGS.title} variant={variant} openerId="settings-button" onClose={actions.onCloseSheet} closeLabel={PLAY.closeSheet} extra={dialogSound(ui,actions)}>
      <div style={{display:"flex",flexDirection:"column",gap:u(4)}}>
        {switchRow({label:QUIZ_UI.switchLabel,on:!!ui.quiz,onWord:QUIZ_UI.on,offWord:QUIZ_UI.off,helper:QUIZ_UI.helper,helperId:"settings-quiz-help",onToggle:actions.onToggleQuiz})}
        {switchRow({label:SETTINGS.large,on:!!ui.large,onWord:SETTINGS.on,offWord:SETTINGS.off,helper:SETTINGS.largeHelper,helperId:"settings-large-help",onToggle:actions.onToggleLarge})}
        {(ui.sound==="on"||ui.sound==="off")&&switchRow({label:SETTINGS.sound,on:ui.sound==="on",onWord:SETTINGS.on,offWord:SETTINGS.off,onToggle:actions.onToggleSound})}
        <div style={{display:"flex",flexDirection:"column",gap:u(4),marginTop:u(12)}}>
          {graphicsControl({value:ui.graphics,tier:ui.tier,idPrefix:"settings",onPick:actions.onSetGraphics})}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:u(4),marginTop:u(16)}}>
          {translationControl({value:ui.translation,idPrefix:"settings",onPick:actions.onSetTranslation,onCredits:()=>{if(typeof actions.onOpenCredits==="function")actions.onOpenCredits("settings");}})}
        </div>
      </div>
    </Sheet>
  );
}

/* The credits sheet opened from Settings (BIB-03, D-07): built after the Settings sheet in each tree, so it is the later modal
   dialog and stacks above it. Settings stays open beneath it (ui.sheet is untouched; ui.credits is its own state), so Escape, a
   scrim tap or Close shuts the credits sheet alone and focus goes back to settings-credits-link. It carries the same dialog Sound
   button as every dialog. Setup builds its own copy for ui.credits "setup"; here only "settings" counts. */
function creditsSheet(ui,actions,variant){
  if(ui.credits!=="settings")return null;
  return <CreditsSheet from="settings" variant={variant} online={ui.online!==false} onClose={actions.onCloseCredits} extra={dialogSound(ui,actions)}/>;
}

/* The question card, a bottom sheet on a phone and a centered overlay on a wide screen. After a draw it waits for
   the token to arrive (UI-SPEC "Motion" rule 1, at most 1250ms after the tap); until then the bar or panel shows the
   drawn card. Nothing else waits: the deck, the turn button and the chips show the new state at once. */
function question(game,ui,actions,phone){
  return game.question&&!motionOf(ui).holding&&<QuestionCard key={"q"+game.question.qn} question={game.question} onContinue={actions.onContinue} onNext={actions.onNext} onAnswer={actions.onAnswer} layout={phone?"sheet":"overlay"} translation={ui.translation} online={ui.online!==false} spaceColor={VIEW_SPACES[game.question.at]?.color} extra={dialogSound(ui,actions)}/>;
}

/* The handoff (D-11 to D-13): on a phone and in compact density, at the start of every turn. ui.handoff is null or
   { player, recap }; keyed by the turn, so each turn opens a fresh dialog with a fresh tap guard. */
function handoff(game,ui,actions){
  return ui.handoff&&<Handoff key={"h"+game.turnKey} player={ui.handoff.player} recap={ui.handoff.recap?ui.handoff.recap.text:null} onDismiss={actions.onDismissHandoff} extra={dialogSound(ui,actions)}/>;
}

/* ═══════════════════ PHONE PARTS ═══════════════════ */
/* The pilgrim chips (UI-SPEC "Layout: Phone"): one per pilgrim in turn order, each the keyed row shape of a
   standings row (token disc, position, trap dot) without the name and the trapped line, which the chip's
   accessible name carries instead. They wrap to a second row when they do not fit. padY is the list's padding above
   and below: 4u in the phone's strip, none in the compact panel, whose own padding already spaces it. */
function chips(game,padY=u(4)){
  return(
    <ul aria-label={PLAY.pilgrims} style={{listStyle:"none",margin:0,padding:`${padY} 0`,display:"flex",flexWrap:"wrap",justifyContent:"center",alignItems:"center",gap:u(4)}}>
      {game.players.map(p=>{
        const on=p.id===game.cur;
        return(
          <li key={p.id} aria-label={PLAY.chipName(p.name,p.position,p.trap)} aria-current={on?"true":undefined} style={{boxSizing:"border-box",padding:u(4),borderRadius:RADIUS.full,border:`1px solid ${on?"transparent":EDGE_GOLD}`,background:on?SURFACE_HIGH:SURFACE,boxShadow:on?`0 0 0 2px ${GOLD_BRIGHT}, 0 0 ${u(16)} ${p.color}66, ${ELEV_1}`:ELEV_1}}>
            <div key={p.id} style={{display:"flex",alignItems:"center",gap:u(4)}}>
              <TokenDisc n={p.id+1} fill={p.color} ink={p.ink}/>
              <span style={{fontSize:SIZE.label,fontWeight:700,color:on?TEXT:TEXT_MUTED,lineHeight:1.4,paddingRight:u(4)}}>{`#${p.position}`}</span>
              {p.trap&&<span style={{fontSize:SIZE.label,lineHeight:1.4,color:CHX[p.trap],paddingRight:u(4)}}>●</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* The Journal row (D-02): one full-width secondary button holding the word Journal and the latest journal line in
   its journal color. Two Label lines are reserved, so a longer line arriving with a draw does not change the
   bar's height. A tap opens the Journal sheet. */
const JOURNAL_ROW_H=`max(${u(44)}, calc(${u(8)} + 2px + ${t(39.2)}))`;
function journalRow(game,actions){
  const latest=game.log.length>0?game.log[game.log.length-1]:null;
  return(
    <button id="journal-row" type="button" onClick={()=>actions.onOpenSheet("journal")} style={{display:"block",width:"100%",boxSizing:"border-box",minHeight:JOURNAL_ROW_H,padding:`${u(4)} ${u(8)}`,borderRadius:RADIUS.button,background:"transparent",border:`1px solid ${TEXT_MUTED}`,textAlign:"left",fontFamily:"inherit",lineHeight:1.4,cursor:"pointer",whiteSpace:"normal",overflowWrap:"break-word"}}>
      <span style={{fontSize:SIZE.label,fontWeight:700,color:ACCENT,letterSpacing:u(2),textTransform:"uppercase",marginRight:u(4)}}>{PLAY.journal}</span>
      {latest&&" "}
      {latest&&<span style={{fontSize:SIZE.label,...journalStyle(latest)}}>{latest.text}</span>}
    </button>
  );
}

/* The journal lines inside the Journal sheet: a region with its own scroll that opens on the newest line and
   follows new lines. A component with its own ref, so App's journal ref stays on the wide panel's journal alone. */
function JournalLines({log}){
  const ref=useRef(null);
  useEffect(()=>{if(ref.current)ref.current.scrollTop=ref.current.scrollHeight;},[log.length]);
  return(
    <div ref={ref} data-journal-lines="" style={{flex:"1 1 auto",minHeight:u(96),overflowY:"auto",overscrollBehavior:"contain"}}>
      {log.map((e,i)=>(
        <div key={i} style={{fontSize:SIZE.label,lineHeight:1.4,...journalStyle(e)}}>{e.text}</div>
      ))}
    </div>
  );
}

/* The Journal sheet (UI-SPEC "Journal sheet"): the standings under the label Pilgrims, a divider, then the journal.
   variant is 'bottom' on a phone and 'center' in a short wide window. */
function journalSheet(game,ui,actions,variant){
  if(ui.sheet!=="journal")return null;
  return(
    <Sheet name="journal" title={PLAY.logTitle} variant={variant} openerId="journal-row" onClose={actions.onCloseSheet} closeLabel={PLAY.closeSheet} extra={dialogSound(ui,actions)}>
      <div style={{fontSize:SIZE.label,fontWeight:700,lineHeight:1.4,color:TEXT_MUTED,letterSpacing:u(2),textTransform:"uppercase",paddingBottom:u(8)}}>{PLAY.pilgrims}</div>
      {standings(game)}
      <div aria-hidden="true" style={{flex:"0 0 auto",height:"1px",background:DIVIDER,margin:`${u(16)} 0`}}/>
      <JournalLines log={game.log}/>
    </Sheet>
  );
}

/* The phone action row is reserved at the height of its tallest state, a drawn color card whose flavor line wraps
   to two lines: 4px of border, 68u of padding, swatch and gaps, and 78t of text at line height 1.3 (one Body line,
   three Label lines). The deck, the drawn card and the turn button then share one height, so the bar keeps its
   size through a turn and the board viewport never resizes under a camera glide (a resize cuts the glide short). */
const ACTION_ROW_H=`max(${u(96)}, calc(${u(68)} + ${t(78)} + 4px))`;

/* The action row: the deck while a draw is due; after a draw with no question the drawn card and the turn button
   side by side, both stretched to the row height; the drawn card alone while a question is open. */
function actionRow(game,ui,actions){
  const active=game.players[game.cur];
  return(
    <div data-action-row="" style={{display:"flex",gap:u(8),minHeight:ACTION_ROW_H,lineHeight:1.3}}>
      <div style={{flex:"1 1 0",minWidth:0,display:"flex"}}>
        <CardView card={game.card} drawn={!!game.card} onDraw={actions.onDraw} stuckColor={active.trap} flip={motionOf(ui).flip}/>
      </div>
      {game.ts==="next"&&<button data-press="" onClick={actions.onNext} style={{...PRIMARY,width:"auto",flex:"0 0 40%",minWidth:u(112),minHeight:u(48)}}>{PLAY.passTo(game.next.name)}</button>}
    </div>
  );
}

/* Phone (UI-SPEC "Layout: Phone", D-01): a slim strip of pilgrim chips at the top, the board viewport filling the
   middle, and a fixed bottom bar holding everything a turn needs, so a whole turn takes no scrolling. The strip
   adds the top safe area above its chips; the bar pads its bottom edge with the bottom safe area.
   On the end screen the end block takes the place of the message and action rows under the Journal row, and the
   bar may grow to 60% of the screen height, scrolling inside past that. */
function phoneScreen({game,ui,actions}){
  const root=rootProps(game.phase,ui);
  const ended=game.phase==="end";
  const note=noteParts(ui,actions);
  return(
    <div key="game" {...root} style={{...root.style,display:"flex",flexDirection:"column"}}>
      <h1 style={VISUALLY_HIDDEN}>{PLAY.header}</h1>
      {note.status}
      <div data-strip="" data-glass="" style={{flex:"0 0 auto",boxSizing:"content-box",minHeight:u(48),paddingTop:"env(safe-area-inset-top)",paddingLeft:u(8),paddingRight:u(8),background:SURFACE_LOW,boxShadow:EDGE_LIGHT,borderBottom:`1px solid ${EDGE_GOLD}`,display:"flex",alignItems:"center",justifyContent:"center"}}>
        {chips(game)}
      </div>
      {board(game,ui,actions,{flex:"1 1 auto",minHeight:0})}
      <div data-bar="" data-glass="" style={{flex:"0 0 auto",position:"relative",boxSizing:"border-box",background:SURFACE_LOW,borderTop:`1px solid ${EDGE_GOLD}`,boxShadow:`0 ${u(-4)} ${u(16)} rgba(0,0,0,0.5), ${EDGE_LIGHT}`,padding:u(8),paddingBottom:`max(${u(8)}, env(safe-area-inset-bottom))`,display:"flex",flexDirection:"column",gap:u(8),overflowWrap:"break-word",...(ended?{maxHeight:"60dvh",overflowY:"auto",overscrollBehavior:"contain"}:{})}}>
        {note.pill}
        {journalRow(game,actions)}
        <p aria-live="polite" style={messageStyle(game,0)}>{game.msg}</p>
        {game.phase==="play"&&actionRow(game,ui,actions)}
        {/* While the end block waits, an empty row keeps the bar at its play height, so the board does not resize
            under the camera's glide to Glorification. */}
        {ended&&game.winner&&(endHeld(ui)?<div aria-hidden="true" data-end-wait="" style={{minHeight:ACTION_ROW_H}}/>:endBlock(game,actions,ui))}
      </div>
      {question(game,ui,actions,true)}
      {journalSheet(game,ui,actions,"bottom")}
      {settingsSheet(ui,actions,"bottom")}
      {creditsSheet(ui,actions,"bottom")}
      {handoff(game,ui,actions)}
    </div>
  );
}

/* Compact density (UI-SPEC "Layout: Wide", a wide window under 540px high such as a phone on its side): the board
   viewport on the left and the panel on the right, holding 8u apart and 8u from its edges the chip strip, the turn
   message, the action row (or the end block) and then the Journal row. There is no recap line: the Journal sheet,
   centered here, holds the whole history. The action row is the phone's, card and turn button side by side, so a
   turn fits the 360px minimum height. As in the wide panel, the deck and the turn button come before the journal:
   with big type, four pilgrims and the tallest drawn card they end about 75px above the bottom of a 390px high
   window (room for a second row of chips), and the panel scrolls, as a last resort, only to reach the Journal row. */
function compactScreen({game,ui,actions}){
  const root=rootProps(game.phase,ui);
  const note=noteParts(ui,actions);
  const panel={
    position:"relative",boxSizing:"border-box",background:SURFACE,boxShadow:EDGE_LIGHT,padding:u(8),
    display:"flex",flexDirection:"column",gap:u(8),overflowY:"auto",overflowWrap:"break-word",
    flex:"0 0 auto",width:`min(${u(340)}, 40vw)`,height:"100%",borderLeft:`1px solid ${EDGE_GOLD}`,borderRadius:PANEL_RADIUS,
  };
  return(
    <div key="game" {...root} style={{...root.style,display:"flex",flexDirection:"row",paddingLeft:"env(safe-area-inset-left)",paddingRight:"env(safe-area-inset-right)"}}>
      <h1 style={VISUALLY_HIDDEN}>{PLAY.header}</h1>
      {note.status}
      {board(game,ui,actions,{flex:"1 1 auto",minWidth:0,height:"100%"})}
      <aside data-glass="" style={panel}>
        {note.pill}
        <div data-strip="" style={{flex:"0 0 auto",minHeight:u(44),display:"flex",alignItems:"center",justifyContent:"center"}}>
          {chips(game,0)}
        </div>
        <p aria-live="polite" style={messageStyle(game,0)}>{game.msg}</p>
        {game.phase==="play"&&actionRow(game,ui,actions)}
        {game.phase==="end"&&game.winner&&!endHeld(ui)&&endBlock(game,actions,ui)}
        {journalRow(game,actions)}
      </aside>
      {question(game,ui,actions,false)}
      {journalSheet(game,ui,actions,"center")}
      {settingsSheet(ui,actions,"center")}
      {creditsSheet(ui,actions,"center")}
      {handoff(game,ui,actions)}
    </div>
  );
}

/* ═══════════════════ PLAY AND END SCREEN ═══════════════════ */
/* A plain function that App calls and returns, like setupScreen: the hook harness and the recorded games read
   every element it builds straight from App's element tree, so the turn message, the standings rows, the journal
   and the turn button must be built here and never inside a child component's own render.
   game is viewModel(g). ui is { layout, quiz, large, sound, graphics, translation, tier, snapKey, sheet, handoff, motion }; graphics is the
   stored choice and tier is "high", "low" or "classic" (a caller that passes none gets the Classic board); sheet is null, "journal" or
   "settings"; sound is the sound store's snapshot, "on", "off" or "none"; motion (optional) is
   { holding, shown, focus, tokenMs, lift, ride, flip, effects, endHold, active } from App's presenter.
   ui also carries credits (null, "setup" or "settings"; only "settings" builds the credits sheet here, above the Settings sheet), offlineNote (true while the one-time note of D-14 shows), offlineNotePaused (true while the screen is not at
   rest, which stops the note's clock) and reduced (reduced motion).
   actions is { onDraw, onNext, onContinue, onAnswer, onPlayAgain, onOpenSheet, onCloseSheet, onDismissHandoff,
   onToggleQuiz, onToggleLarge, onToggleSound, onSetGraphics, onSetTranslation, onOpenCredits, onCloseCredits, onOfflineNoteDone }; onDraw is a function only while a draw is due. refs is { journal }.
   The harness has no matchMedia, so it always sees the wide layout at full density; the phone and compact trees
   are built by phoneScreen and compactScreen above and are checked by their render tests and the phone e2e group.
   Wide (UI-SPEC "Layout: Wide"): the board viewport on the left, the side panel on the right, and nothing but the
   panel and the journal ever scrolls. */
export function playScreen({game,ui,actions,refs}){
  if(ui.layout==="phone")return phoneScreen({game,ui,actions});
  if(ui.layout==="wide-compact")return compactScreen({game,ui,actions});
  const root=rootProps(game.phase,ui);
  const panel={
    position:"relative",boxSizing:"border-box",background:SURFACE,boxShadow:EDGE_LIGHT,padding:u(16),
    display:"flex",flexDirection:"column",overflowY:"auto",overflowWrap:"break-word",
    flex:"0 0 auto",width:`min(${u(340)}, 40vw)`,height:"100%",borderLeft:`1px solid ${EDGE_GOLD}`,borderRadius:PANEL_RADIUS,
  };
  const active=game.players[game.cur];
  const note=noteParts(ui,actions);
  return(
    <div key="game" {...root} style={{...root.style,display:"flex",flexDirection:"row",paddingLeft:"env(safe-area-inset-left)",paddingRight:"env(safe-area-inset-right)"}}>
      <h1 style={VISUALLY_HIDDEN}>{PLAY.header}</h1>
      {note.status}
      {board(game,ui,actions,{flex:"1 1 auto",minWidth:0,height:"100%"})}

      <aside data-glass="" style={panel}>
        {/* The one-time offline note: the first row of the panel, in normal flow, with the panel's own 16u rhythm below it. */}
        {note.pill&&<div style={{flex:"0 0 auto",display:"flex",flexDirection:"column",marginBottom:u(16)}}>{note.pill}</div>}
        {/* Standings, in pilgrim id order (turn order), never sorted by position. */}
        {standings(game)}

        {/* After a turn that ended on a question card the message first names the pilgrim whose turn it is now,
            until that pilgrim draws (LAY-05); one paragraph either way. */}
        <p aria-live="polite" style={messageStyle(game,`${u(16)} 0 ${u(8)}`)}>{game.passPrefix&&PLAY.passPrefix(game.passPrefix.name)}{game.msg}</p>

        {game.phase==="play"&&(
          <div style={{minHeight:u(160),display:"flex",flexDirection:"column",gap:u(8)}}>
            <CardView card={game.card} drawn={!!game.card} onDraw={actions.onDraw} stuckColor={active.trap} flip={motionOf(ui).flip}/>
            {game.ts==="next"&&<button data-press="" onClick={actions.onNext} style={{...PRIMARY,minHeight:u(56)}}>{PLAY.passTo(game.next.name)}</button>}
          </div>
        )}
        {game.phase==="play"&&game.recap&&<RecapLine entry={game.recap}/>}

        {/* The end block takes the place of the action area and the recap line; standings and journal stay. */}
        {game.phase==="end"&&game.winner&&!endHeld(ui)&&endBlock(game,actions,ui)}

        {/* The journal: the first and only element here with a ref (the harness finds it so), pinned to its newest line. */}
        <div ref={refs.journal} data-journal="" style={{flex:"1 1 auto",minHeight:u(96),overflowY:"auto",marginTop:u(16)}}>
          <div style={{position:"sticky",top:0,background:CARD,fontSize:SIZE.label,fontWeight:700,lineHeight:1.4,color:TEXT_MUTED,letterSpacing:u(2),textTransform:"uppercase",paddingBottom:u(4)}}>{PLAY.logTitle}</div>
          {game.log.map((e,i)=>(
            <div key={i} style={{fontSize:SIZE.label,lineHeight:1.4,...journalStyle(e)}}>{e.text}</div>
          ))}
        </div>
      </aside>

      {question(game,ui,actions,false)}
      {settingsSheet(ui,actions,"center")}
      {creditsSheet(ui,actions,"center")}
    </div>
  );
}
