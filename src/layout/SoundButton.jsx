import { SETTINGS } from "../content/copy.js";
import { u, TEXT, ELEV_1 } from "../ui/tokens.js";

/* The floating round icon button (UI-SPEC "Controls" and the play layouts): a 44u disc on a dark backing with a thin
   light border and the small depth. The Settings button on the play screen uses the same style. */
export const ICON_BUTTON={display:"flex",alignItems:"center",justifyContent:"center",width:u(44),height:u(44),boxSizing:"border-box",margin:0,padding:0,borderRadius:"50%",background:"rgba(20,10,16,0.85)",border:"1px solid rgba(240,230,211,0.25)",boxShadow:ELEV_1,color:TEXT,cursor:"pointer"};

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

/* The Sound switch (D-21): one button with role switch, named by the copy module's Sound label, aria-checked true while
   sound is on. state is the sound store's snapshot; for 'none' (no Web Audio) or anything else it renders nothing, so
   a browser without sound shows no control. An icon and an accessible name, no text, so it adds no text run. */
export default function SoundButton({id,state,onToggle,style}){
  if(state!=="on"&&state!=="off")return null;
  const on=state==="on";
  return(
    <button id={id} type="button" role="switch" aria-checked={on?"true":"false"} aria-label={SETTINGS.sound} onClick={onToggle} style={{...ICON_BUTTON,...style}}>
      <SpeakerIcon on={on}/>
    </button>
  );
}
