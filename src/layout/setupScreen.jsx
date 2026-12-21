import { SETUP, PLAYER_NAMES, UPDATE, INSTALL, OFFLINE, WAYSIDE, QUIZ_UI, SETTINGS } from "../content/copy.js";
import { SIZE, FONT, FONT_DISPLAY, u, RADIUS, SURFACE, SURFACE_LOW, EDGE_GOLD, EDGE_LIGHT, ELEV_2, GLOW_GOLD, GOLD_FILL, CTA_INK, TEXT, TEXT_MUTED, ACCENT, MESSAGE, VISUALLY_HIDDEN } from "../ui/tokens.js";
import { rootProps } from "./shell.js";
import { switchRow, countButtons, graphicsControl, translationControl } from "./controls.jsx";
import SoundButton from "./SoundButton.jsx";
import OfflineNote from "./OfflineNote.jsx";
import CreditsSheet from "./CreditsSheet.jsx";
import SetupBackdrop from "./SetupBackdrop.jsx";
import { MAX_NAME_LENGTH } from "../ui/namesStore.js";

/* Renders a copy segment array: a string is text, {em} and {strong} become elements. Called as a function so the runs stay plain children. */
function rich(segs){return segs.map((g,i)=>typeof g==="string"?g:g.em!==undefined?<em key={i}>{g.em}</em>:<strong key={i}>{g.strong}</strong>);}

/* ═══════════════════ TYPE AND FRAMES ═══════════════════ */
/* The four sizes, two weights and the palette of the UI-SPEC (LAY-04, D-17). Every line wraps; nothing is cut. */
const BODY={fontSize:SIZE.body,fontWeight:400,lineHeight:1.5,overflowWrap:"break-word"};
const LABEL={fontSize:SIZE.label,fontWeight:400,lineHeight:1.4,overflowWrap:"break-word"};
const SECTION_LABEL={...LABEL,fontWeight:700,textTransform:"uppercase",letterSpacing:u(2),color:ACCENT,margin:`0 0 ${u(8)}`};
/* A setup block: SURFACE glass over the storm, radius 16u, a 1px gold edge, the inner top light and the raised shadow.
   No hatch (D-07). */
const BLOCK={boxSizing:"border-box",background:SURFACE,borderRadius:RADIUS.panel,border:`1px solid ${EDGE_GOLD}`,boxShadow:`${EDGE_LIGHT}, ${ELEV_2}`,padding:u(24),textAlign:"left"};
/* The phone bottom bar is LOW glass with a 1px gold top edge. */
const BAR={position:"relative",flex:"0 0 auto",boxSizing:"border-box",background:SURFACE_LOW,borderTop:`1px solid ${EDGE_GOLD}`,boxShadow:`0 ${u(-4)} ${u(16)} rgba(0,0,0,0.5), ${EDGE_LIGHT}`,padding:u(8),paddingBottom:`max(${u(8)}, env(safe-area-inset-bottom))`,display:"flex",flexDirection:"column",gap:u(8),textAlign:"center"};

/* ═══════════════════ SETUP SCREEN ═══════════════════ */
/* A plain function that App calls and returns; it is never rendered as a component, so the hook harness
   and the recorded screen baselines read every text run of it straight from App's element tree.
   ui is { layout, large, sound, graphics, translation, tier, reduced, offlineNote, offlineNotePaused }; tier here is the tier a Start would draw on.
   offlineNote is true while the one-time note of D-14 shows. setup is { numP, names, quiz, large,
   applying, updateWaiting, installMode, replaySeed }; names is the raw list of four typed names (blank means the default
   name, shown as the placeholder) and may be missing.
   actions is { setNumP, setName, toggleQuiz, toggleLarge, toggleSound, setGraphics, setTranslation, onOpenCredits, onCloseCredits, onStart, promptInstall, onOfflineNoteDone }.
   ui.credits is "setup" while the credits sheet (BIB-03) is open over this screen; it is the last child of the root, a
   dialog the translation block's credits button opens, with the root's own Sound button as its extra.
   The one-time note is the first row of the phone bottom bar and of the wide footer, in normal flow. Both roots hold
   one persistent, visually hidden status region (polite) that is empty until the note shows, so the note is announced
   once; the visible pill is hidden from assistive technology.
   The controls block holds three switch rows, the quiz switch first, then the Graphics choice; the third (Sound) and, on a phone, the round Sound
   button floating at the top right of the screen show only while ui.sound is on or off. Both flip the one sound
   store, so they always agree. The floating button comes last in the document, after the bar, so it never becomes
   the first switch of the screen.
   SetupBackdrop (the CSS storm, no text) is the root's first child and the content sits above it; each arrangement's
   content wrapper is positioned so it paints over the backdrop.
   Seven blocks: title, controls, translation, epigraph, rules, TULIP, footer lines. In both arrangements the document
   order is the visual order.
   Phone: one scrolling column with the controls and then the translation block before the reading text, and a bottom bar
   that keeps Start (and the update line, when an update waits) on screen. Wide: two columns; the reading column on the
   left scrolls on its own and holds the translation block after the names block, the controls column on the right holds
   Start at the bottom of the controls block and does not scroll, and is as tall as before the translation choice. The
   wide order (title, names, translation, epigraph, rules, TULIP, controls, Start, footer) is the order the recorded
   baselines read.
   The Graphics choice made the controls column about 130u taller, and it must still fit a 650px high laptop window and a
   1080p projector without scrolling, so the wide arrangement spends less on air: 8u gaps in the controls block and the
   controls column, 8u above and below the columns, and a reading column only 1.1 times the controls column.
   The root keeps overflowY auto as a last resort and "safe center", so the start of the screen is never out of
   reach. Its key is its own, so the screen mounts a fresh element and opens at its start.
   The first click anywhere on the setup screen makes the audio context (actions.onSetupTap, in the capture phase, so it
   runs before the control's own handler and never stops or changes the click; WR-04), so a Start that follows another
   tap does not pay for it. */
const NO_NAMES=["","","",""];
export function setupScreen({ui,setup,actions}){
  const{numP,names=NO_NAMES,quiz,large=false,applying,updateWaiting,installMode,replaySeed}=setup;
  const{setNumP,setName,toggleQuiz,toggleLarge,toggleSound,setGraphics,setTranslation,onOpenCredits,onCloseCredits,onStart,promptInstall,onSetupTap,onOfflineNoteDone}=actions;
  const root=rootProps("setup",ui);
  const wide=ui.layout!=="phone";
  /* The Sound controls exist only while the sound store reports on or off; with no Web Audio ('none', and always in
     Node) there is no trace of them. */
  const hasSound=ui.sound==="on"||ui.sound==="off";
  /* The one-time offline note and its announcement (D-14). The status region is always mounted, so the text arriving in it is announced. */
  const noteShowing=ui.offlineNote===true;
  const notePill=noteShowing&&<OfflineNote key="offline-note" paused={ui.offlineNotePaused===true} reduced={ui.reduced===true} onDone={onOfflineNoteDone}/>;
  const noteStatus=<p key="offline-status" role="status" aria-live="polite" data-offline-status="" style={VISUALLY_HIDDEN}>{noteShowing?OFFLINE.note:null}</p>;

  const title=(
    <div key="title" data-setup-block="title" style={{textAlign:"center"}}>
      <div aria-hidden="true" style={{fontSize:SIZE.display,fontWeight:400,lineHeight:1,color:ACCENT}}>✠</div>
      <h1 style={{fontFamily:FONT_DISPLAY,fontSize:SIZE.display,fontWeight:700,lineHeight:1.2,letterSpacing:u(1),color:TEXT,margin:`${u(8)} 0`,overflowWrap:"break-word"}}>{SETUP.titleLines[0]}<br/>{SETUP.titleLines[1]}</h1>
      <p style={{...LABEL,fontWeight:700,textTransform:"uppercase",letterSpacing:u(2),color:ACCENT,margin:0}}>{SETUP.tagline}</p>
    </div>
  );

  const start=(
    <button key="start" type="button" data-press="" data-setup-start="" onClick={onStart} disabled={applying}
      style={{width:"100%",minHeight:u(48),boxSizing:"border-box",padding:`${u(8)} ${u(16)}`,borderRadius:RADIUS.button,background:GOLD_FILL,border:"none",boxShadow:`${GLOW_GOLD}, ${EDGE_LIGHT}`,cursor:applying?"wait":"pointer",opacity:applying?0.6:1,fontFamily:FONT,fontSize:SIZE.body,fontWeight:700,lineHeight:1.2,color:CTA_INK,letterSpacing:u(2),textTransform:"uppercase",whiteSpace:"normal",overflowWrap:"break-word"}}>{SETUP.start}</button>
  );

  /* One labeled text field per chosen pilgrim, the default name as its placeholder. Names render only as text children and
     attribute values. On a phone the group sits in the controls block; wide, it is its own block in the reading column. */
  const nameFields=(
    <div role="group" aria-labelledby="pilgrim-names-label" data-setup-names="" style={{display:"flex",flexDirection:"column",gap:u(8)}}>
      <p id="pilgrim-names-label" style={{...BODY,color:TEXT,margin:0}}>{SETUP.names}</p>
      <div style={{display:"grid",gridTemplateColumns:`repeat(auto-fit, minmax(${u(140)}, 1fr))`,gap:u(8)}}>
        {Array.from({length:numP},(_,i)=>(
          <div key={i} style={{display:"flex",flexDirection:"column",gap:u(4),minWidth:0}}>
            <label htmlFor={`pilgrim-name-${i+1}`} style={{...LABEL,color:TEXT_MUTED}}>{SETUP.nameLabels[i]}</label>
            <input id={`pilgrim-name-${i+1}`} data-pilgrim-name="" type="text" value={names[i]||""} placeholder={PLAYER_NAMES[i]} maxLength={MAX_NAME_LENGTH} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" aria-describedby="pilgrim-names-help" disabled={applying}
              onChange={event=>{if(typeof setName==="function")setName(i,event.target.value);}}
              style={{width:"100%",minWidth:0,minHeight:u(48),boxSizing:"border-box",padding:`${u(8)} ${u(16)}`,borderRadius:RADIUS.button,background:"transparent",border:`1px solid ${TEXT_MUTED}`,color:TEXT,fontFamily:FONT,fontSize:SIZE.body,fontWeight:400,lineHeight:1.2,opacity:applying?0.6:1}}/>
          </div>
        ))}
      </div>
      <p id="pilgrim-names-help" style={{...LABEL,color:TEXT_MUTED,margin:0,overflowWrap:"break-word"}}>{SETUP.namesHelper}</p>
    </div>
  );
  const namesBlock=<div key="names" data-setup-block="names" style={BLOCK}>{nameFields}</div>;

  const controls=(
    <div key="controls" data-setup-block="controls" style={{...BLOCK,display:"flex",flexDirection:"column",gap:wide?u(8):u(16)}}>
      <div style={{display:"flex",alignItems:"center",flexWrap:"wrap",gap:u(8)}}>
        <span style={{...BODY,color:TEXT,marginRight:u(8)}}>{SETUP.pilgrims}</span>
        {countButtons({value:numP,disabled:applying,onPick:setNumP})}
      </div>
      {!wide&&nameFields}
      <div>
        {switchRow({label:QUIZ_UI.switchLabel,on:quiz,onWord:QUIZ_UI.on,offWord:QUIZ_UI.off,helper:QUIZ_UI.helper,helperId:"quiz-help",disabled:applying,onToggle:toggleQuiz})}
      </div>
      <div>
        {switchRow({label:SETTINGS.large,on:large,onWord:SETTINGS.on,offWord:SETTINGS.off,helper:SETTINGS.largeHelper,helperId:"large-help",disabled:applying,onToggle:toggleLarge})}
      </div>
      {hasSound&&(
        <div>
          {switchRow({label:SETTINGS.sound,on:ui.sound==="on",onWord:SETTINGS.on,offWord:SETTINGS.off,helper:SETTINGS.soundHelper,helperId:"sound-help",onToggle:toggleSound})}
        </div>
      )}
      <div style={{display:"flex",flexDirection:"column",gap:u(4)}}>
        {graphicsControl({value:ui.graphics,tier:ui.tier,idPrefix:"setup",disabled:applying,onPick:setGraphics})}
      </div>
      {wide&&start}
    </div>
  );

  /* The translation choice is its own block (UI-SPEC defaults 1 and 4): on a phone it follows the controls block, wide it
     follows the names block in the reading column, so the controls column is as tall as it was. */
  const translationBlock=(
    <div key="translation" data-setup-block="translation" style={{...BLOCK,display:"flex",flexDirection:"column",gap:u(4)}}>
      {translationControl({value:ui.translation,idPrefix:"setup",disabled:applying,onPick:setTranslation,onCredits:()=>{if(typeof onOpenCredits==="function")onOpenCredits("setup");}})}
    </div>
  );

  /* The credits sheet (BIB-03, D-07): a dialog above the screen, with the screen's Sound button as its extra, fixed at the
     same corner and with no id, so the setup button keeps its id alone. */
  const creditsSheet=ui.credits==="setup"&&(
    <CreditsSheet key="credits" from="setup" variant={wide?"center":"bottom"} online={ui.online!==false} onClose={onCloseCredits}
      extra={hasSound?<SoundButton state={ui.sound} onToggle={toggleSound} style={{position:"fixed",top:`calc(${u(8)} + env(safe-area-inset-top))`,right:`calc(${u(8)} + env(safe-area-inset-right))`}}/>:null}/>
  );

  const epigraph=(
    <div key="epigraph" data-setup-block="epigraph" style={BLOCK}>
      <p style={{...BODY,fontStyle:"italic",color:MESSAGE,margin:0}}>{SETUP.epigraph.quote}</p>
      <p style={{...LABEL,color:TEXT_MUTED,textAlign:"right",margin:`${u(8)} 0 0`}}>{SETUP.epigraph.attribution}</p>
    </div>
  );

  const rule={...BODY,color:TEXT,margin:`0 0 ${u(8)}`};
  const howToPlay=(
    <div key="how" data-setup-block="how" style={BLOCK}>
      <h2 style={SECTION_LABEL}>{SETUP.howToPlay}</h2>
      <p style={rule}>{rich(SETUP.rules[0])}</p>
      <p style={rule}>{rich(SETUP.rules[1])}</p>
      <p style={rule}>{SETUP.overshoot}</p>
      <p style={rule}>{WAYSIDE.rulesLine}</p>
      <p style={rule}>{QUIZ_UI.tagLegend}</p>
      <p style={{...BODY,fontStyle:"italic",color:TEXT_MUTED,margin:0}}>{SETUP.note}</p>
    </div>
  );

  /* Each row is three runs: the letter (700, gold), " name:" (700, TEXT) and " gloss" (400, muted). */
  const tulip=(
    <div key="tulip" data-setup-block="tulip" style={BLOCK}>
      <h2 style={SECTION_LABEL}>{SETUP.tulipLabel}</h2>
      {SETUP.tulip.map((r,i)=>(
        <p key={r.letter} style={{...BODY,color:TEXT,margin:i>0?`${u(8)} 0 0`:0}}>
          <b style={{fontWeight:700,color:ACCENT}}>{r.letter}</b>
          <b style={{fontWeight:700,color:TEXT}}>{` ${r.name}:`}</b>
          <span style={{color:TEXT_MUTED}}>{` ${r.gloss}`}</span>
        </p>
      ))}
    </div>
  );

  const footLine={...LABEL,color:TEXT_MUTED,margin:0};
  const updateLine=updateWaiting&&<p key="update" data-setup-update="" style={{...footLine,fontStyle:"italic"}}>{applying?UPDATE.loading:UPDATE.waiting}</p>;
  const footer=(
    <div key="footer" data-setup-block="footer" style={{display:"flex",flexDirection:"column",alignItems:"center",gap:u(8),textAlign:"center"}}>
      {wide&&notePill}
      {wide&&updateLine}
      {installMode==="prompt"&&<button type="button" onClick={promptInstall} style={{...LABEL,minHeight:u(44),boxSizing:"border-box",padding:`${u(8)} ${u(16)}`,borderRadius:RADIUS.button,background:"transparent",border:`1px solid ${TEXT_MUTED}`,color:TEXT,fontFamily:FONT,cursor:"pointer"}}>{INSTALL.button}</button>}
      {installMode==="ios"&&<p style={footLine}>{INSTALL.ios}</p>}
      {replaySeed&&<p style={footLine}>{SETUP.replaying(replaySeed)}</p>}
      <p style={footLine}>{__BUILD_ID__}</p>
    </div>
  );

  if(!wide){
    return(
      <div key="setup" {...root} onClickCapture={onSetupTap} style={{...root.style,overflowY:"auto",display:"flex",flexDirection:"column",justifyContent:"safe center"}}>
        <SetupBackdrop/>
        {noteStatus}
        <div data-setup-scroll="" style={{position:"relative",flex:"1 1 auto",minHeight:0,overflowY:"auto",overscrollBehavior:"contain",boxSizing:"border-box",padding:u(16),paddingTop:`calc(${u(16)} + env(safe-area-inset-top))`}}>
          <div style={{maxWidth:u(560),margin:"0 auto",display:"flex",flexDirection:"column",gap:u(16)}}>
            {title}{controls}{translationBlock}{epigraph}{howToPlay}{tulip}{footer}
          </div>
        </div>
        <div data-setup-bar="" style={BAR}>
          {notePill}
          {updateLine}
          {start}
        </div>
        <SoundButton id="setup-sound-button" state={ui.sound} onToggle={toggleSound} style={{position:"fixed",top:`calc(${u(8)} + env(safe-area-inset-top))`,right:`calc(${u(8)} + env(safe-area-inset-right))`}}/>
        {creditsSheet}
      </div>
    );
  }

  return(
    <div key="setup" {...root} onClickCapture={onSetupTap} style={{...root.style,overflowY:"auto",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"safe center",padding:`${u(8)} ${u(32)}`,paddingLeft:`calc(${u(32)} + env(safe-area-inset-left))`,paddingRight:`calc(${u(32)} + env(safe-area-inset-right))`}}>
      <SetupBackdrop/>
      {noteStatus}
      <div data-setup-columns="" style={{position:"relative",flex:"0 1 auto",minHeight:0,width:"100%",maxWidth:u(1120),display:"flex",flexDirection:"row",gap:u(48)}}>
        <div data-setup-reading="" style={{flex:"1.1 1 0",minWidth:0,overflowY:"auto",overscrollBehavior:"contain",display:"flex",flexDirection:"column",gap:u(16)}}>
          {title}{namesBlock}{translationBlock}{epigraph}{howToPlay}{tulip}
        </div>
        <div data-setup-side="" style={{flex:"1 1 0",minWidth:0,display:"flex",flexDirection:"column",gap:u(8)}}>
          {controls}{footer}
        </div>
      </div>
      {creditsSheet}
    </div>
  );
}
