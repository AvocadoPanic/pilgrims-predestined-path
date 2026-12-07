import { useMemo } from "react";
import { CHX, TEXT, TEXT_MUTED, ACCENT, SETBACK, HALO, PILGRIMS, MOTION } from "../ui/tokens.js";
import { BOARD, WAYSIDE, PLAY } from "../content/copy.js";
import QuestionMarker from "../QuestionMarker.jsx";
import { BOARD_POINTS } from "./boardPoints.js";

/* Every board label below is drawn over a dark halo: a 2.5-unit stroke in HALO painted under the fill (paintOrder
   stroke), with round joins, the technique of the Phase 5 "?" marker. A label then stays readable over a neighboring
   space, the road or the glow, and each fill is a contrast pair on HALO (D-17). */

/* ═══════════════════ PATH GEOMETRY ═══════════════════ */
/* The road and the space centers live in boardPoints.js (plain JavaScript, so Node can read them too). */
export { BOARD_POINTS };

function getAngle(pts,i){
  const a=i>0?i-1:0,b=i<pts.length-1?i+1:i;
  return Math.atan2(pts[b][1]-pts[a][1],pts[b][0]-pts[a][0]);
}

/* ═══════════════════ THE LOOK (D-19) ═══════════════════ */
/* Light and depth are paint over the same board: no space color, position or type changes, and the art adds no
   text. Nothing here uses an SVG filter: a blur or drop shadow inside the camera layer is too slow on phones.
   The lantern is a square of darkness with a clear center, drawn between the background art and the road and
   moved by a CSS transform onto the active token, so it travels with the camera glide. It is 2900 units on a
   side, so it covers the 920 by 1080 board from any space. While a move plays it takes the token's own time and
   easing, step by step, so it travels with the token and reaches the destination when the camera does; at rest (a
   new turn, a snap-back) it glides 700ms in the camera's easing. */
const LANTERN_HALF=1450;
const LANTERN_MS=700;
/* A token's center: the pi-th pilgrim on a space sits up and to the right of the one before. */
const tokenAt=(p,pi)=>[p[0]-6+pi*12,p[1]-12-pi*4];

/* ═══════════════════ TOKEN MOTION (D-19, M3 to M5) ═══════════════════ */
/* Tokens are one layer drawn over every space and label. Each is a persistent group, keyed by its pilgrim, drawn
   around its own origin and placed by a CSS transform, so a change of space is a transition of that transform:
   a glide in place of a jump. Under prefers-reduced-motion the app.css rule cuts every transition to 0.01ms, so
   the token jumps. TOKEN_MS is the glide when no timeline says otherwise; linear, as the steps of M3 are. A tokenMs
   of 0 (the timeline at rest) means no transition at all, so the token is drawn at its place in the very frame of
   the change: even reduced motion's 0.01ms transition starts only once Chrome has committed a frame, and on a
   projector a token read two or three frames after a Draw was still at its old place.
   The easing of a move (UI-SPEC "Motion"): steps are linear and the last step, the one onto the focus space, eases
   out (M3); a flight takes the flight curve (M4); a ride eases in and out (M5). */
const TOKEN_MS=240;
const STEP_LAST_EASE="ease-out";
const RIDE_EASE="ease-in-out";
/* A token in flight on a character card is drawn at this scale (M4). */
const LIFT_SCALE=1.25;

/* ═══════════════════ CELEBRATIONS (D-19, C1 to C6) ═══════════════════ */
/* The presenter's effects, drawn over the tokens in one group that is hidden from assistive technology and takes no
   pointer events. Each effect is one element marked data-effect with its kind, drawn at its start size and place;
   app.css moves it. A still effect (reduced motion) carries data-still and is drawn at its final look, with no
   animation. With no effects the group is empty, so a board at rest draws nothing more. The kinds: ring (gold, C1
   and C6), ring-small (gold, each bonus step, C3), floater (the "+{n}" of a bonus over the dark halo, C3), burst (the
   trap space's white ring, C4) and pulse (the same ring, gently, C5). rays (C6) sit behind the castle in a group of
   their own, and hop (C4) is no shape: it marks the pilgrim's token group with data-hop. */
function effectShape(fx,pts){
  const p=pts[fx.at];
  if(!p)return null;
  const still=fx.still===true;
  if(fx.kind==="ring")return <circle key={fx.id} data-effect="ring" data-still={still?"":undefined} cx={p[0]} cy={p[1]} r={still?16:10} fill="none" stroke={ACCENT} strokeWidth={2} opacity={still?0.8:undefined}/>;
  if(fx.kind==="ring-small")return <circle key={fx.id} data-effect="ring-small" cx={p[0]} cy={p[1]} r={4} fill="none" stroke={ACCENT} strokeWidth={1.5}/>;
  if(fx.kind==="burst")return <circle key={fx.id} data-effect="burst" cx={p[0]} cy={p[1]} r={9} fill="none" stroke="#fff" strokeWidth={2}/>;
  if(fx.kind==="pulse")return <circle key={fx.id} data-effect="pulse" cx={p[0]} cy={p[1]} r={9} fill="none" stroke="#fff" strokeWidth={2.5} opacity={0.9}/>;
  if(fx.kind==="floater"){
    const xy=tokenAt(p,0);
    return <text key={fx.id} data-effect="floater" x={xy[0]} y={xy[1]-14} textAnchor="middle" fontSize="10" fontWeight="700" fill={ACCENT} stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round" fontFamily="'EB Garamond',Georgia,serif">{PLAY.floater(fx.n)}</text>;
  }
  return null;
}

/* Twelve thin gold wedges around the castle's center (C6), 120 units long and 6 degrees wide. They are symmetric
   about the center, so app.css can turn them about their own box's center. */
const RAY_CENTER=[440,30];
const RAYS=Array.from({length:12},(_,k)=>{
  const a=k*Math.PI/6,half=3*Math.PI/180,len=120;
  const pt=b=>`${(RAY_CENTER[0]+Math.cos(b)*len).toFixed(1)},${(RAY_CENTER[1]+Math.sin(b)*len).toFixed(1)}`;
  return `${RAY_CENTER[0]},${RAY_CENTER[1]} ${pt(a-half)} ${pt(a+half)}`;
});
function raysShape(fx){
  const still=fx.still===true;
  return <g key={fx.id} data-effect="rays" data-still={still?"":undefined} opacity={still?0.5:0.7}>
    {RAYS.map((pts,k)=><polygon key={k} points={pts} fill={ACCENT}/>)}
  </g>;
}

/* ═══════════════════ SVG BOARD ═══════════════════ */
/* The board art, drawn in a 920 by 1080 box. It fills whatever box it is placed in and never moves itself:
   BoardViewport sizes the box and moves it to follow the active pilgrim.
   players holds the true positions (the reducer's); the trace harness reads them from this prop. The optional
   shownPositions (one space index per pilgrim id) is where the timeline shows each token while a move plays;
   tokenMs is the transition for the current token update, lift the pilgrim id in flight, ride the shortcut
   space whose line is being ridden and focus the space the moving token is bound for. With none of them the board
   draws the true positions. pulse, while the deck waits, rings the active token in gold (M9): the ring sits after
   the token's own circles, so a query for the token's first circle still finds its disc, and app.css makes it pulse.
   effects is the presenter's list of celebrations showing now (absent or empty at rest).
   The test harness calls this function directly with faked hooks, so useMemo is the only hook it may use. */
export default function SVGBoard({spaces,players,cur,pts,shownPositions=null,tokenMs=TOKEN_MS,lift=null,ride=null,focus=null,pulse=false,effects}){
  const fxList=Array.isArray(effects)?effects:[];
  const hops=new Set(fxList.filter(fx=>fx.kind==="hop").map(fx=>fx.player));
  /* background trees */
  const trees=useMemo(()=>{
    const t=[];
    const seed=[30,120,180,290,380,500,620,710,800,870,50,150,250,350,450,550,650,750,850,400,200,600,100,300,700,160,440,560,680,820];
    seed.forEach((x,i)=>{
      const y=200+i*28+Math.sin(i*3)*40;
      if(y>180&&y<1040)t.push({x,y:y+10,h:18+i%12,c:i%3===0?"#1a3a1a":i%3===1?"#1a2a15":"#0f2a1a"});
    });
    return t;
  },[]);

  /* mountains */
  const mtns=useMemo(()=>[
    {x:700,y:520,w:120,h:80,c:"#2a2035"},{x:760,y:540,w:90,h:60,c:"#352540"},
    {x:140,y:680,w:100,h:70,c:"#1a2520"},{x:80,y:700,w:80,h:50,c:"#1a3025"},
    {x:400,y:300,w:140,h:100,c:"#2a1a30"},{x:480,y:320,w:100,h:70,c:"#352040"},
  ],[]);

  const pathD=useMemo(()=>{
    let d=`M ${pts[0][0]} ${pts[0][1]}`;
    for(let i=1;i<pts.length;i++)d+=` L ${pts[i][0]} ${pts[i][1]}`;
    return d;
  },[pts]);

  /* Where each token is drawn: its displayed space, and its place in the fan of pilgrims sharing that space
     (their order in players, as before). */
  const shown=Array.isArray(shownPositions);
  const placeOf=pl=>shown&&pts[shownPositions[pl.id]]!==undefined?shownPositions[pl.id]:pl.position;
  const placed=players.map(pl=>{
    const at=placeOf(pl);
    return {pl,xy:tokenAt(pts[at],players.filter(o=>placeOf(o)===at).indexOf(pl))};
  });

  /* The easing of each token's next change: the flight curve while it flies, the ride curve on the space a ridden
     shortcut leads to, ease-out on its last step (the focus space), else linear. */
  const rideTo=ride!==null&&spaces[ride]&&spaces[ride].special?spaces[ride].special.to:null;
  const easeOf=(pl,at)=>!shown?"linear":lift===pl.id?MOTION.flight.ease:rideTo!==null&&at===rideTo?RIDE_EASE:focus!==null&&at===focus?STEP_LAST_EASE:"linear";

  /* The lantern's center: the active pilgrim's token where it is drawn, or the start when no pilgrim is active.
     While a move plays it moves with that token, in the token's time and easing. */
  const active=placed.find(t=>t.pl.id===cur);
  const lamp=active?active.xy:pts[0];
  const lampMove=shown&&active?`${tokenMs}ms ${easeOf(active.pl,placeOf(active.pl))}`:`${LANTERN_MS}ms ${MOTION.glide.ease}`;

  /* The spaces and their labels depend only on the board data and the ridden shortcut, so a token update does not
     rebuild them. */
  const spaceLayer=useMemo(()=>pts.map((p,i)=>{
        const sp=spaces[i];
        const bg=sp.color==="pink"?CHX.pink:sp.type==="final"?"#daa520":CHX[sp.color]||"#555";
        const r=sp.type==="normal"?8:sp.type==="dot"?9:sp.type==="final"?11:9;
        const sw=sp.type==="dot"?2.5:sp.type==="final"?2:sp.type==="shortcut"?1.5:0.8;

        return <g key={i}>
          {/* Space circle */}
          {sp.question&&<QuestionMarker x={p[0]} y={p[1]} fill={bg} label={WAYSIDE.markerLabel(i,sp.color)}/>}
          {!sp.question&&<circle cx={p[0]} cy={p[1]} r={r+1} fill="rgba(0,0,0,0.3)"/>}
          {!sp.question&&<circle data-space={i} cx={p[0]} cy={p[1]} r={r} fill={bg}
            stroke={sp.type==="dot"?"#fff":sp.type==="final"?"#f5d76e":sp.type==="shortcut"?"rgba(255,255,255,0.6)":"rgba(0,0,0,0.25)"}
            strokeWidth={sw}
            strokeDasharray={sp.type==="shortcut"?"3,2":"none"}
          />}
          {/* Gem highlight over the disc, inside its stroke; the disc below keeps its color */}
          {!sp.question&&<circle cx={p[0]} cy={p[1]} r={r-sw/2} fill="url(#gem)"/>}

          {/* Dot indicator */}
          {sp.type==="dot"&&<circle cx={p[0]} cy={p[1]} r={3} fill="#fff"/>}

          {/* Start label */}
          {i===0&&<text x={p[0]} y={p[1]-16} textAnchor="middle" fontSize="10" fontWeight="700" fill={SETBACK} stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round" fontFamily="'EB Garamond',Georgia,serif">{BOARD.start}</text>}

          {/* Final */}
          {sp.type==="final"&&<text x={p[0]} y={p[1]+4} textAnchor="middle" fontSize="12" fill="#3a2a00">✠</text>}

          {/* Named location labels */}
          {sp.type==="named"&&<g>
            <circle cx={p[0]} cy={p[1]} r={14} fill="rgba(217,138,170,0.2)" stroke="#D98AAA" strokeWidth="1" strokeDasharray="2,2"/>
            <text x={p[0]} y={p[1]-20} textAnchor="middle" fontSize="16">{sp.special.icon}</text>
            {sp.special.name.split(" ").length <= 2 ? (
              <text x={p[0]} y={p[1]+26} textAnchor="middle" fontSize="8.5" fontWeight="600" fill={TEXT} stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round" fontFamily="'EB Garamond',Georgia,serif">{sp.special.name}</text>
            ) : (
              sp.special.name.split(" ").map((w,wi)=>(
                <text key={wi} x={p[0]} y={p[1]+24+wi*10} textAnchor="middle" fontSize="8" fontWeight="600" fill={TEXT} stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round" fontFamily="'EB Garamond',Georgia,serif">{w}</text>
              ))
            )}
          </g>}

          {/* Landmark labels */}
          {sp.type==="landmark"&&<g>
            <text x={p[0]} y={p[1]-14} textAnchor="middle" fontSize="12">{sp.special.icon}</text>
            {sp.special.name.split("\n").map((line,li)=>(
              <text key={li} x={p[0]} y={p[1]+20+li*9} textAnchor="middle" fontSize="7" fill={TEXT_MUTED} stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round" fontFamily="'EB Garamond',Georgia,serif">{line}</text>
            ))}
          </g>}

          {/* Dot space labels */}
          {sp.type==="dot"&&<g>
            {sp.special.name.split("\n").map((line,li)=>(
              <text key={li} x={p[0]} y={p[1]+18+li*9} textAnchor="middle" fontSize="7" fontWeight="600" fill={TEXT} stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round" fontFamily="'EB Garamond',Georgia,serif">{line}</text>
            ))}
          </g>}

          {/* Shortcut indicators */}
          {sp.type==="shortcut"&&<g>
            <text x={p[0]} y={p[1]+18} textAnchor="middle" fontSize="7" fill={ACCENT} stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round" fontFamily="'EB Garamond',Georgia,serif">{sp.special.name}</text>
            {/* Draw line to destination, at full opacity while a token rides it (M5) */}
            <line data-shortcut-line={i} x1={p[0]} y1={p[1]} x2={pts[sp.special.to][0]} y2={pts[sp.special.to][1]}
              stroke="#daa520" strokeWidth="1.5" strokeDasharray="4,3" opacity={ride===i?"1":"0.5"}/>
          </g>}
        </g>;
  }),[spaces,pts,ride]);

  return(
    <svg viewBox="0 0 920 1080" style={{width:"100%",height:"100%",display:"block"}}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a0a2a"/>
          <stop offset="30%" stopColor="#1a1530"/>
          <stop offset="60%" stopColor="#15201a"/>
          <stop offset="100%" stopColor="#0a1510"/>
        </linearGradient>
        <radialGradient id="glow" cx="480" cy="50" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#daa520" stopOpacity="0.5"/>
          <stop offset="100%" stopColor="#daa520" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="startglow" cx="75" cy="1015" r="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8b0000" stopOpacity="0.25"/>
          <stop offset="100%" stopColor="#8b0000" stopOpacity="0"/>
        </radialGradient>
        {/* The gem highlight shared by every space disc and token: white at the upper left fading out by 45%,
            then darkening to the rim, so the middle of the disc keeps its own color. */}
        <radialGradient id="gem" cx="0.5" cy="0.5" r="0.5" fx="0.32" fy="0.3">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.4"/>
          <stop offset="45%" stopColor="#fff" stopOpacity="0"/>
          <stop offset="45%" stopColor="#000" stopOpacity="0"/>
          <stop offset="100%" stopColor="#000" stopOpacity="0.28"/>
        </radialGradient>
        {/* The lantern, in the lantern square's own units: clear at its center, the page color at 0.6 from 260
            units out (the pad spread holds that value to the square's edge). */}
        <radialGradient id="lantern" cx="0" cy="0" r="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0a0608" stopOpacity="0"/>
          <stop offset="15%" stopColor="#0a0608" stopOpacity="0"/>
          <stop offset="100%" stopColor="#0a0608" stopOpacity="0.6"/>
        </radialGradient>
      </defs>

      {/* Background */}
      <rect width="920" height="1080" fill="url(#sky)"/>
      {/* The Glorification glow breathes between 0.7 and 1 of its gradient (0.35 to 0.5) through app.css; at rest,
          and under reduced motion, it stays at 0.7. */}
      <rect data-breathe="" x="0" y="0" width="920" height="300" fill="url(#glow)" opacity="0.7"/>
      <circle cx="75" cy="1015" r="80" fill="url(#startglow)"/>

      {/* Stars */}
      {[...Array(40)].map((_,i)=><circle key={i} cx={20+i*23} cy={10+Math.sin(i*7)*60+Math.cos(i*3)*30} r={0.5+i%3*0.5} fill="#f0e6d3" opacity={0.15+i%4*0.1}/>)}

      {/* Mountains */}
      {mtns.map((m,i)=><polygon key={i} points={`${m.x},${m.y+m.h} ${m.x+m.w/2},${m.y} ${m.x+m.w},${m.y+m.h}`} fill={m.c} opacity="0.5"/>)}

      {/* Trees */}
      {trees.map((t,i)=><g key={i} opacity="0.3">
        <rect x={t.x-1.5} y={t.y} width="3" height={t.h*0.4} fill="#2a1a0a"/>
        <polygon points={`${t.x},${t.y-t.h} ${t.x-t.h*0.45},${t.y} ${t.x+t.h*0.45},${t.y}`} fill={t.c}/>
      </g>)}

      {/* Celebrations behind the castle: the Glorification rays */}
      <g data-effects="back" aria-hidden="true" pointerEvents="none">
        {fxList.filter(fx=>fx.kind==="rays").map(raysShape)}
      </g>

      {/* Castle at top */}
      <g transform="translate(440,15)" opacity="0.9">
        <rect x="-25" y="10" width="50" height="40" fill="#8a7520" rx="2"/>
        <rect x="-30" y="42" width="60" height="8" fill="#6a5510"/>
        <rect x="-20" y="0" width="12" height="15" fill="#8a7520"/>
        <rect x="8" y="0" width="12" height="15" fill="#8a7520"/>
        <polygon points="-14,0 -8,-10 -2,0" fill="#daa520"/>
        <polygon points="14,0 20,-10 26,0" fill="#daa520"/>
        <rect x="-5" y="28" width="10" height="14" fill="#3a2a00" rx="5" ry="5"/>
        <text x="0" y="-14" textAnchor="middle" fontSize="14" fill="#daa520">✠</text>
      </g>

      {/* Church at Geneva area */}
      <g transform="translate(50,560)" opacity="0.4">
        <rect x="0" y="10" width="30" height="25" fill="#3a3020"/>
        <polygon points="0,10 15,-5 30,10" fill="#4a3a20"/>
        <rect x="12" y="20" width="6" height="15" fill="#1a1510"/>
        <line x1="15" y1="-3" x2="15" y2="-12" stroke="#daa520" strokeWidth="1.5"/>
        <line x1="11" y1="-7" x2="19" y2="-7" stroke="#daa520" strokeWidth="1.5"/>
      </g>

      {/* Cross near start */}
      <g transform="translate(40,980)" opacity="0.3">
        <line x1="0" y1="-20" x2="0" y2="5" stroke="#5a3a2a" strokeWidth="3"/>
        <line x1="-8" y1="-12" x2="8" y2="-12" stroke="#5a3a2a" strokeWidth="3"/>
      </g>

      {/* Lantern light, between the background art and the road */}
      <rect data-lantern="" aria-hidden="true" pointerEvents="none" x={-LANTERN_HALF} y={-LANTERN_HALF} width={LANTERN_HALF*2} height={LANTERN_HALF*2} fill="url(#lantern)"
        style={{transform:`translate(${lamp[0]}px, ${lamp[1]}px)`,transition:`transform ${lampMove}`}}/>

      {/* Road: shadow, body, center highlight */}
      <path d={pathD} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round"/>
      <path d={pathD} fill="none" stroke="#2b1f27" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round"/>
      <path d={pathD} fill="none" stroke="rgba(240,230,211,0.06)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round"/>

      {/* Individual spaces */}
      {spaceLayer}

      {/* Title at top */}
      <text x="460" y="78" textAnchor="middle" fontSize="10" letterSpacing="3" fill={ACCENT} stroke={HALO} strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round" fontFamily="'EB Garamond',Georgia,serif">{BOARD.glorification}</text>

      {/* Player tokens, over every space and label: a soft shadow below (no filter), the token, its gem highlight,
          its number, all drawn around the group's origin. The group's transform places it and scales it while in
          flight; its transition is the glide between spaces. */}
      {placed.map(({pl,xy})=>{
        const tw=cur===pl.id?2.5:1.5;
        const scale=lift===pl.id?LIFT_SCALE:1;
        return <g key={pl.id} data-token={pl.id} data-active={cur===pl.id?"true":undefined} data-hop={hops.has(pl.id)?"":undefined}
          style={{transform:`translate(${xy[0]}px, ${xy[1]}px) scale(${scale})`,transition:tokenMs>0?`transform ${tokenMs}ms ${easeOf(pl,placeOf(pl))}`:"none"}}>
          <ellipse cx={0} cy={9} rx={8} ry={3} fill="rgba(0,0,0,0.45)"/>
          <circle cx={0} cy={0} r={8}
            fill={pl.color} stroke={cur===pl.id?"#fff":"rgba(0,0,0,0.4)"}
            strokeWidth={tw}/>
          <circle cx={0} cy={0} r={8-tw/2} fill="url(#gem)"/>
          {pulse&&cur===pl.id&&<circle data-pulse="" aria-hidden="true" cx={0} cy={0} r={11} fill="none" stroke={ACCENT} strokeWidth={1.5} opacity={0.6}/>}
          <text x={0} y={3} textAnchor="middle" fontSize="9" fontWeight="bold" fill={PILGRIMS[pl.id].ink}>{pl.id+1}</text>
        </g>;
      })}

      {/* Celebrations, over the tokens */}
      <g data-effects="front" aria-hidden="true" pointerEvents="none">
        {fxList.map(fx=>effectShape(fx,pts))}
      </g>
    </svg>
  );
}
