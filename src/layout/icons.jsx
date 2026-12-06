import { u } from "../ui/tokens.js";

/* ═══════════════════ ICONS ═══════════════════ */
/* Inline icons (UI-SPEC "Design System", icon row): 24 by 24 viewBox, stroke currentColor, stroke width 2, no fill,
   hidden from assistive technology (the button that holds one carries the accessible name). Components, so they add
   no text run to the screens the harness reads. */

/* The gear on the Settings button: a hub, a rim and eight short teeth around it. */
export function GearIcon(){
  const teeth=[];
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
    const r=(n)=>Math.round(n*100)/100;
    teeth.push(<line key={i} x1={r(12+7*c)} y1={r(12+7*s)} x2={r(12+10*c)} y2={r(12+10*s)}/>);
  }
  return(
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={{display:"block",width:u(24),height:u(24)}}>
      <circle cx={12} cy={12} r={3}/>
      <circle cx={12} cy={12} r={7}/>
      {teeth}
    </svg>
  );
}
