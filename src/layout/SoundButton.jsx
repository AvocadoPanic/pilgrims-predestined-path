import { SETTINGS } from "../content/copy.js";
import { u, TEXT, ELEV_1, SURFACE_LOW, EDGE_GOLD } from "../ui/tokens.js";

/* The floating round icon button (UI-SPEC "Deck, drawn card and controls"): a 44u disc of LOW glass with a 1px gold edge
   and the small depth, the icon stroked in TEXT. The Settings button on the play screen uses the same style and carries
   the same data-glass hook (ICON_BUTTON_HOOK), so the blur rule in app.css reaches both. */
export const ICON_BUTTON={display:"flex",alignItems:"center",justifyContent:"center",width:u(44),height:u(44),boxSizing:"border-box",margin:0,padding:0,borderRadius:"50%",background:SURFACE_LOW,border:`1px solid ${EDGE_GOLD}`,boxShadow:ELEV_1,color:TEXT,cursor:"pointer"};
export const ICON_BUTTON_HOOK={"data-glass":""};

/* The speaker icon (UI-SPEC "Design System", icon row): 24 by 24 viewBox, stroke currentColor, width 2, no fill,
   hidden from assistive technology. On: the speaker with two waves. Off: the speaker with a diagonal slash, so the
   state shows by shape and never by color alone. */
function SpeakerIcon({on}){
  return(
    <svg data-icon={on?"sound-on":"sound-off"} aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{display:"block",width:u(24),height:u(24)}}>
      <path d="M4 9h4l5-4v14l-5-4H4z"/>
      {on
        ?<><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5"/><path d="M19 7a7 7 0 0 1 0 10"/></>
        :<line data-slash="" x1={3} y1={3} x2={21} y2={21}/>}
    </svg>
  );
}

/* Where a dialog's own copy of the button sits (D-21, UI-SPEC "Sheets and Overlays"): fixed to the window, over the
   board's own Sound button, so muting while a card, a sheet or the handoff is open is a tap on the same spot. On the
   board the Sound button is the first of two 44u discs 8u apart, 8u from the board's top right corner (Sound, then
   Settings), so its right edge is 60u in from the board's right edge. On a phone the board starts below the chip
   strip, 56u under the top safe area when the strip is one row; on a wide screen the board ends where the side panel,
   min(340u, 40vw) wide, begins. */
const PLACEMENT={
  "dialog-phone":{position:"fixed",top:`calc(env(safe-area-inset-top) + ${u(56)})`,right:u(60)},
  "dialog-wide":{position:"fixed",top:u(8),right:`calc(min(${u(340)}, 40vw) + ${u(60)} + env(safe-area-inset-right))`},
};

/* The Sound switch (D-21): one button with role switch, named by the copy module's Sound label, aria-checked true while
   sound is on. state is the sound store's snapshot; for 'none' (no Web Audio) or anything else it renders nothing, so
   a browser without sound shows no control. An icon and an accessible name, no text, so it adds no text run.
   placement is 'board' (the default: its caller places it with style), 'dialog-phone' or 'dialog-wide' (a dialog's
   own copy, fixed at the spot above). A dialog copy never carries an id, so the board's button keeps its id alone. */
export default function SoundButton({id,state,onToggle,style,placement="board"}){
  if(state!=="on"&&state!=="off")return null;
  const on=state==="on";
  const fixed=PLACEMENT[placement];
  return(
    <button id={fixed?undefined:id} type="button" role="switch" aria-checked={on?"true":"false"} aria-label={SETTINGS.sound} onClick={onToggle} {...ICON_BUTTON_HOOK} style={{...ICON_BUTTON,...fixed,...style}}>
      <SpeakerIcon on={on}/>
    </button>
  );
}
