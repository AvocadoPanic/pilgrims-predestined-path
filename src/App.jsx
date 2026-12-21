import { useState, useEffect, useRef, useCallback, useMemo, useReducer, useSyncExternalStore } from "react";
import { updates, installs } from "./pwa/store.js";
import { layoutStore, wake, soundStore, motionStore, presenter, graphicsStore, translationStore, largeTextStore, namesStore, offlineNoteStore, onlineStore } from "./ui/store.js";
import { uiCues } from "./ui/presenter.js";
import { finishAnimations } from "./ui/motion.js";
import { setupScreen } from "./layout/setupScreen.jsx";
import { playScreen } from "./layout/playScreen.jsx";
import { viewModel } from "./layout/viewModel.js";
import { handoffFor } from "./ui/turnView.js";
import { saveStartHandoff, consumeStartHandoff, clearStartHandoff, handoffStart } from "./pwa/startHandoff.js";
import { createStartWithUpdate } from "./pwa/startWithUpdate.js";
import { reducer, initialState } from "./game/engine.js";
import { POOL, POOL_CORE } from "./content/questions.js";
import { freshSeed, decodeSeed, readSeedParam, withoutSeedParam } from "./game/seedCode.js";
import { pickTier, probeWebGL2, stepDown } from "./board3d/tier.js";
import { finaleView } from "./board3d/finale.js";

/* Motion never blocks play (D-19, UI-SPEC "Motion" rule 4): every action handler first ends the presenter's timeline
   and finishes every finite CSS animation and transition, then acts at once. With no document (Node, the hook
   harness) only the presenter is settled. */
const settleView=()=>{presenter.skipAll();finishAnimations(typeof document!=="undefined"?document:undefined);};

/* The tier a new game draws on (D-02): the stored Graphics choice, a WebGL2 probe and the device signals, read only where
   a window and a document exist (Node and the hook harness always get Classic). A forced High or Low probes without the
   performance caveat, because the player asked for it; Auto probes with it, so a software renderer reads as no context.
   Runs on Start, before the 3D chunk is requested, and never throws. */
const pickSessionTier=(choice)=>{
  if(choice==="classic"||typeof window==="undefined"||typeof document==="undefined")return "classic";
  try{
    const probe=probeWebGL2({createCanvas:()=>document.createElement("canvas"),caveat:choice!=="high"&&choice!=="low"});
    const nav=globalThis.navigator||{};
    let coarse;
    try{coarse=typeof window.matchMedia==="function"?window.matchMedia("(pointer: coarse)").matches===true:undefined;}catch{coarse=undefined;}
    return pickTier({choice,probe,signals:{cores:nav.hardwareConcurrency,memory:nav.deviceMemory,coarse}});
  }catch{return "classic";}
};

/* ═══════════════════ MAIN GAME ═══════════════════ */
export default function App(){
  const[g,dispatch]=useReducer(reducer,undefined,initialState);
  const phase=g.phase,cur=g.cur,ts=g.ts;
  const[numP,setNumP]=useState(2);
  /* Every question card is multiple choice unless the table turns the quiz off (D-14). */
  const[quiz,setQuiz]=useState(true);
  /* Big type (LAY-03, D-15, D-16): view state outside the reducer, so switching it never touches the game. It is read once from the device
     before the first render (BIB-05, D-09), so a return visit paints the larger text on the first frame, and written by setLarge alone, the one
     setter the setup switch, the Settings switch and the start handoff all go through, so the store and the view never disagree. */
  const[large,setLargeState]=useState(()=>largeTextStore.readLarge());
  const setLarge=(on)=>{largeTextStore.writeLarge(on);setLargeState(on);};
  /* The translation the cards quote (D-09): view state like the big-type and Graphics settings, never seen by the reducer, the deck, the seed or the start handoff.
     It is read once from the device before the first render, so a reload, Start and Play Again all keep the pick, and written only when the player picks one (setTranslation). */
  const[translation,setTranslationChoice]=useState(()=>translationStore.readTranslation());
  /* Graphics (D-02, D-03): graphics is the stored choice, read once and written only when the player picks one (setGraphics), never by the game. tier is what this
     session draws: picked on each Start (pickSessionTier), lowered one step at a time by the board when frames stay slow
     (onSlowBoard) or to Classic when the 3D road cannot run (onLostBoard), and never raised inside a game. Before the
     first Start, and in Node, it is Classic. */
  const[graphics,setGraphicsChoice]=useState(()=>graphicsStore.readGraphics());
  const[tier,setTier]=useState("classic");
  /* Pilgrim names typed on setup: view state like the quiz and big-type switches, never seen by the reducer. The raw list (four strings,
     blank means the default) is read once from the device; a reload, including the update-on-Start one, reads it again here
     before begin() runs. */
  const[names,setNames]=useState(()=>namesStore.readNames());
  const setName=(i,value)=>{namesStore.writeNames(names.map((v,k)=>k===i?value:v));setNames(namesStore.readNames());};
  /* The tier a Start would draw on, for the Graphics control on the setup screen (its status line). Worked out once
     per choice, in a browser only; the session tier itself is still picked in begin(). */
  const setupTier=useMemo(()=>pickSessionTier(graphics),[graphics]);
  const onSlowBoard=useCallback(()=>setTier(v=>stepDown(v)),[]);
  const onLostBoard=useCallback(()=>setTier("classic"),[]);
  /* The idle prefetch (D-02): while the setup screen is up and a Start would draw the 3D road (setupTier high or low, which
     already means the choice and a WebGL2 probe agree), the lazy chunk is fetched once when the browser is idle, so it is
     usually there by the time a game starts. Never under Save-Data, never twice, and a failure is ignored: the play path
     handles a chunk that cannot load by drawing Classic. Start never waits for it. */
  const prefetched=useRef(false);
  useEffect(()=>{
    if(phase!=="setup"||prefetched.current||(setupTier!=="high"&&setupTier!=="low"))return;
    const nav=globalThis.navigator;
    if(nav&&nav.connection&&nav.connection.saveData===true)return;
    const load=()=>{prefetched.current=true;import("./board3d/Board3D.jsx").catch(()=>{});};
    const idle=globalThis.requestIdleCallback;
    if(typeof idle==="function"){const id=idle.call(globalThis,load,{timeout:5000});return()=>{if(typeof globalThis.cancelIdleCallback==="function")globalThis.cancelIdleCallback(id);};}
    const id=setTimeout(load,2000);
    return()=>clearTimeout(id);
  },[phase,setupTier]);
  const[replaySeed,setReplaySeed]=useState(()=>readSeedParam(globalThis.location?.search));
  /* Everything the play and end screens show, derived from the reducer state alone. */
  const game=useMemo(()=>viewModel(g,names),[g,names]);
  const lr=useRef(null);
  useEffect(()=>{if(lr.current)lr.current.scrollTop=lr.current.scrollHeight;},[game.log]);
  const updateWaiting=useSyncExternalStore(updates.subscribe,updates.getSnapshot,updates.getServerSnapshot);
  /* True once the game is known to be cached for offline play: the service worker finished its first install, or this page
     loads under a controlling worker (D-14). Always false in Node and the hook harness. */
  const offlineReady=useSyncExternalStore(updates.subscribe,updates.getOfflineReady,updates.getServerOfflineReady);
  /* Whether the browser reports a connection (D-15): an external link on a card is labeled while it does not. */
  const online=useSyncExternalStore(onlineStore.subscribe,onlineStore.getSnapshot,onlineStore.getServerSnapshot);
  const installMode=useSyncExternalStore(installs.subscribe,installs.getSnapshot,installs.getServerSnapshot);
  const layout=useSyncExternalStore(layoutStore.subscribe,layoutStore.getSnapshot,layoutStore.getServerSnapshot);
  /* Sound (D-20, D-21): "on", "off", or "none" when the browser has no Web Audio (and always in Node). */
  const sound=useSyncExternalStore(soundStore.subscribe,soundStore.getSnapshot,soundStore.getServerSnapshot);
  /* Motion (D-19, UI-SPEC "Motion"): the presenter shows the reducer's events on the board over time, and only the
     view waits for it. holding is computed here, during render, from the two store snapshots (never from state set in
     an effect), so wherever motion is reduced, and in Node and the hook harness, where the motion store answers
     "reduce", nothing is ever held and every surface shows its final state at once (rules 5 and 6). */
  const motion=useSyncExternalStore(motionStore.subscribe,motionStore.getSnapshot,motionStore.getServerSnapshot);
  const pres=useSyncExternalStore(presenter.subscribe,presenter.getSnapshot,presenter.getServerSnapshot);
  const holding=motion==="full"&&pres.done<g.events.length;
  /* The finale of Glorification (D-08, plan 06.1-20) is view state, never the game's: the reducer is at "end" the moment the
     game is won, and only the view waits. "none" until the winning move has been shown, "playing" from the token's arrival
     (the 3D road draws its finale; the end block waits), "done" once its 6.0 s are up or a tap ended it. Reduced motion and
     the Classic tier go straight to "done" (Classic keeps Phase 6's C6). finaleDone says how it got there: false, "timeline"
     or "skipped" (the end block fades up only after the timeline). Derived in render, so no frame shows the end block first. */
  const[finaleDone,setFinaleDone]=useState(false);
  const roadTier=tier==="high"||tier==="low";
  const finale=finaleView({phase,road:roadTier,motion,over:finaleDone!==false,holding});
  const finaleNow=useRef(finale);
  finaleNow.current=finale;
  const onFinaleDone=useCallback((info)=>setFinaleDone(info&&info.skipped===true?"skipped":"timeline"),[]);
  /* Motion never blocks play (see settleView): the finale is one more motion a tap finishes. */
  const[offlineNote,setOfflineNote]=useState(false);
  const onOfflineNoteDone=useCallback(()=>setOfflineNote(false),[]);
  /* Any tap that settles motion also removes the one-time offline note (UI-SPEC "Offline note"). */
  const settleMotion=useCallback(()=>{settleView();if(finaleNow.current==="playing")setFinaleDone("skipped");setOfflineNote(false);},[]);
  /* The spaces the presenter last saw. In the one render between a new reducer state and the effect that presents
     it, the board keeps the tokens there, so no token shows at its destination before it sets out. */
  const seen=useRef(null);
  useEffect(()=>{presenter.present(g.events,g.players);seen.current=g.players.map(p=>p.position);},[g.events.length]);
  const shown=!holding?null:pres.shown!==null?pres.shown:seen.current!==null&&seen.current.length===g.players.length?seen.current:null;
  /* While the board catches up, it follows the pilgrim whose turn it was in the events shown so far: a Continue
     passes the turn in the same tap as its move, and the mover keeps the light and the camera until it lands. */
  let mover=null;
  if(holding){
    for(let i=Math.min(pres.done,g.events.length)-1;i>=0&&mover===null;i--)if(g.events[i].type==="turn")mover=g.events[i].player;
    if(mover===null)mover=0;
  }
  /* The credits sheet for the translations (BIB-03, D-07): null, "setup" or "settings", naming the screen that opened it. It is its own piece of view state
     beside the sheet below, never a third value of it, because opened from Settings it stacks above that sheet and leaves it open. */
  const[credits,setCredits]=useState(null);
  const ui={layout,large,translation,online,credits,sound,graphics,tier:phase==='setup'?setupTier:tier,reduced:motion!=="full",finale,finaleFade:finaleDone==="timeline",motion:{holding,shown,focus:holding?pres.focus:null,tokenMs:pres.tokenMs,lift:pres.lift,ride:pres.ride,flip:pres.flip,effects:pres.effects,endHold:pres.endHold,active:mover}};
  /* The open sheet on the play and end screens: null or "journal". The Journal sheet belongs to the phone and the
     short wide layouts, so a window that becomes wide at full density closes it. */
  const[sheet,setSheet]=useState(null);
  useEffect(()=>{if(layout==="wide-full")setSheet(s=>s==="journal"?null:s);},[layout]);
  useEffect(()=>{updates.setSafeToReload(phase==="setup");},[phase]);
  /* The screen stays awake while a game is in progress (LAY-06, D-14): taken on play, given back on the end screen (when the
     finale is over and the end block shows, D-08), on Play Again and when the screen goes away. No control and no message;
     unsupported browsers do nothing. */
  const awake=phase==="play"||(phase==="end"&&finale!=="done");
  useEffect(()=>{if(!awake)return;wake.acquire();return()=>{wake.release();};},[awake]);
  const[applying,setApplying]=useState(false);
  const[startFlow]=useState(()=>createStartWithUpdate({updates,save:saveStartHandoff,clear:clearStartHandoff,onApplyingChange:setApplying}));
  useEffect(()=>()=>startFlow.cancel(),[startFlow]);

  const begin=(n,code=replaySeed,q=quiz)=>{const s=decodeSeed(code);setTier(pickSessionTier(graphics));setFinaleDone(false);setDismissedKey(0);presenter.reset();seen.current=null;dispatch({type:"START",numP:n,seed:s===null?freshSeed():s,quiz:q===true,pool:{size:POOL.length,core:Math.min(POOL_CORE,POOL.length)}});};
  const playAgain=()=>{
    settleMotion();
    setReplaySeed(null);
    try{
      const loc=globalThis.location,hist=globalThis.history;
      if(loc&&hist?.replaceState&&new URLSearchParams(loc.search).has("seed"))hist.replaceState(hist.state,"",withoutSeedParam(loc.href));
    }catch{/* a blocked history API leaves the address bar as it was */}
    setFinaleDone(false);
    dispatch({type:"RESET"});
  };
  useEffect(()=>{const h=consumeStartHandoff();if(h){const a=handoffStart(h,replaySeed);setNumP(a.numP);if(h.seed)setReplaySeed(h.seed);setQuiz(a.quiz);if(a.large)setLarge(true);begin(a.numP,a.code,a.quiz);}},[]);
  const onStart=()=>{soundStore.unlock();startFlow.start({waiting:updateWaiting,getNumP:()=>numP,getSeed:()=>replaySeed,getQuiz:()=>quiz,getLarge:()=>large,begin});};

  /* A Draw tap also brings a dragged board view back to the active pilgrim (snapKey below), and gives the wake lock
     another try, for engines that want a tap before they grant it (not awaited, never throws). The taps on Start,
     Draw and the handoff are where the sound store may make or resume its audio context; Draw then plays its cue. */
  const[snap,setSnap]=useState(0);
  const[dismissedKey,setDismissedKey]=useState(0);
  const draw=useCallback(()=>{settleMotion();wake.ensure();soundStore.unlock();soundStore.play("draw");setSnap(v=>v+1);dispatch({type:"DRAW"});},[]);
  const next=()=>{settleMotion();dispatch({type:"NEXT"});};
  const settle=()=>{settleMotion();dispatch({type:"CONTINUE"});};
  const answer=(pick)=>{settleMotion();dispatch({type:"ANSWER",pick});};
  /* One state for the setup switch and the Settings switch. During a game the new value also reaches the reducer, which
     applies it to the next card that opens and touches nothing else (D-14). */
  const toggleQuiz=()=>{settleMotion();const on=!quiz;setQuiz(on);if(phase==="play"||phase==="end")dispatch({type:"SET_QUIZ",on});};
  const toggleLarge=()=>{settleMotion();setLarge(!large);};
  const toggleSound=()=>{settleMotion();soundStore.toggle();};
  /* A Graphics pick (D-02) is stored and applies at once: on the setup screen it changes what the next Start draws; on a game
     on screen it sets the session tier now, from the same props, so nothing in the game changes. Only the four exact
     values are ever written; an unknown one leaves the stored choice as it was. */
  const setGraphics=(choice)=>{settleMotion();graphicsStore.writeGraphics(choice);const now=graphicsStore.readGraphics();setGraphicsChoice(now);if(phase==="play"||phase==="end")setTier(pickSessionTier(now));};
  /* A translation pick (D-06, D-09) is stored and applies at once: only a re-render, so the next card speaks it. Only the three
     exact ids are ever written; an unknown one leaves the stored pick as it was. */
  const setTranslation=(id)=>{settleMotion();translationStore.writeTranslation(id);setTranslationChoice(translationStore.readTranslation());};
  const openSheet=(name)=>{settleMotion();setSheet(name);};
  const closeSheet=()=>{settleMotion();setSheet(null);setCredits(null);};
  const openCredits=(from)=>{settleMotion();setCredits(from==="settings"?"settings":"setup");};
  const closeCredits=()=>setCredits(null);

  /* The handoff (D-11 to D-13) is view state: the turn key counts the reducer's deal and turn events, and the key of
     the last dismissed handoff is kept here, so the reducer and the deck stream never hear of it. Dismissing it also
     brings the camera back to the pilgrim whose turn it is. */
  const key=game.turnKey;
  /* The handoff waits while the board is still showing the move that ended the turn (rule 2). */
  const handoffDue=handoffFor({layout,phase,key,dismissedKey,player:game.players[cur],recap:game.recap});
  const handoff=holding?null:handoffDue;
  const dismissHandoff=()=>{settleMotion();wake.ensure();soundStore.unlock();setDismissedKey(key);setSnap(v=>v+1);};
  /* The handoff is how the right person takes the turn, so on a phone and in compact density the next pilgrim never
     draws past it. A tap on the deck while the view holds the move that ended the previous turn finishes that motion at
     once, and the handoff it was waiting for appears (the tap lands before it opens, so its tap guard still applies).
     Wide at full density has no handoff: there the tap draws at once. */
  /* The one-time offline note (D-14, D-16): shown when the game is ready for offline play, the screen is at rest and the
     flag is not set on this device. On setup nothing is ever open; on play and end a question card, a sheet, a handoff, a
     move still playing or the road's finale is not at rest, and the note waits (and its clock pauses). The flag is written the moment the note
     first shows, so a second visit, a reload or a second trigger never shows it again. */
  const atRest=credits===null&&(phase==="setup"||(game.question===null&&sheet===null&&!handoff&&!holding&&finale!=="playing"));
  useEffect(()=>{
    if(!offlineReady||!atRest||offlineNote||offlineNoteStore.readShown())return;
    offlineNoteStore.writeShown();
    setOfflineNote(true);
  },[offlineReady,atRest,offlineNote]);
  const offlineUi={offlineNote,offlineNotePaused:!atRest};
  const onDraw=ts!=="draw"?undefined:holding&&handoffDue?settleMotion:draw;
  /* Wide at full density has no handoff, so every turn there counts as dismissed: a handoff showing when the window
     becomes wide goes away with the deck ready, and a window that turns back mid-turn shows none until the next turn. */
  useEffect(()=>{if(layout==="wide-full")setDismissedKey(key);},[layout,key]);

  /* The cues the screen owns (D-20, S4, S8, S9): the question chime when a card is on screen (not while the board
     still holds the move that opens it), the right-answer notes when a quiz result turns correct, and one soft note
     when a handoff appears. A card on a trap space skips its chime: the landing has just sounded the trap cue. The
     effect runs only in a browser, so the recorded games and the hook harness never request a cue. */
  const cueQ=game.question!==null&&!holding?game.question:null;
  const cueQn=cueQ?cueQ.qn:null,cueResult=cueQ?cueQ.result:null,cueTrap=cueQ?cueQ.trapped===true:false;
  const cueHandoff=handoff?key:null;
  const cuesSeen=useRef(null);
  useEffect(()=>{const nextCues={qn:cueQn,result:cueResult,handoffKey:cueHandoff,trapCue:cueTrap};for(const id of uiCues(cuesSeen.current,nextCues))soundStore.play(id);cuesSeen.current=nextCues;},[cueQn,cueResult,cueHandoff,cueTrap]);

  /* Each screen sits on one root, fixed to the window, that carries the layout attributes and the two scale units
     (rootProps); the page never scrolls. The setup root scrolls inside itself; on the play and end root only the
     side panel and its journal do.
     The setup root and the play and end root have different keys so a new screen mounts a fresh element and
     opens at its own start (one shared element would keep the scroll position of the screen before it). */
  /* ─── SETUP ─── */
  if(phase==="setup")return setupScreen({ui:{...ui,...offlineUi},setup:{numP,names,quiz,large,applying,updateWaiting,installMode,replaySeed},actions:{setNumP,setName,toggleQuiz,toggleLarge,toggleSound,setGraphics,setTranslation,onOpenCredits:openCredits,onCloseCredits:closeCredits,onStart,onSetupTap:()=>soundStore.unlock(),promptInstall:installs.promptInstall,onOfflineNoteDone}});

  /* ─── PLAY/END ─── */
  return playScreen({game,ui:{...ui,...offlineUi,quiz,snapKey:snap+":"+cur,sheet,handoff},actions:{onDraw,onToggleQuiz:toggleQuiz,onNext:next,onContinue:settle,onAnswer:answer,onPlayAgain:playAgain,onOpenSheet:openSheet,onCloseSheet:closeSheet,onDismissHandoff:dismissHandoff,onToggleLarge:toggleLarge,onToggleSound:toggleSound,onSetGraphics:setGraphics,onSetTranslation:setTranslation,onOpenCredits:openCredits,onCloseCredits:closeCredits,onSlowBoard,onLostBoard,onFinaleDone,onOfflineNoteDone},refs:{journal:lr}});
}
