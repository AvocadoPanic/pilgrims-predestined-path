/* The board path: the waypoints of the road and the 134 space centers spaced evenly along it, in board units
   (the board is 920 by 1080). Plain data and arithmetic, so the board, the camera and the motion timeline can
   all read it, in the browser and in Node. */
const WAYPOINTS=[
  [75,1015],[160,1015],[280,1020],[400,1015],[520,1020],[640,1012],[760,1018],[840,1000],
  [860,940],[855,880],[830,830],[790,800],
  [700,790],[580,800],[460,810],[340,800],[240,785],[160,760],[110,710],[100,650],[120,595],
  [170,560],[250,540],[370,530],[480,540],[580,555],[670,540],[730,505],[750,450],[730,395],
  [680,360],[600,340],[490,330],[380,345],[280,360],[200,340],[150,295],[140,240],[170,190],
  [230,160],[320,145],[420,130],[480,105],[480,60],
];

function interpPath(wps,n){
  const segs=[];let total=0;
  for(let i=1;i<wps.length;i++){
    const dx=wps[i][0]-wps[i-1][0],dy=wps[i][1]-wps[i-1][1],l=Math.sqrt(dx*dx+dy*dy);
    segs.push(l);total+=l;
  }
  const sp=total/(n-1),pts=[[...wps[0]]];
  let si=0,dis=0,need=sp;
  while(pts.length<n&&si<segs.length){
    const rem=segs[si]-dis;
    if(rem>=need){
      dis+=need;const t=dis/segs[si];
      pts.push([wps[si][0]+t*(wps[si+1][0]-wps[si][0]),wps[si][1]+t*(wps[si+1][1]-wps[si][1])]);
      need=sp;
    }else{need-=rem;si++;dis=0;}
  }
  while(pts.length<n)pts.push([...wps[wps.length-1]]);
  return pts;
}

/* The 134 space centers in board units, index 0 (start) to 133 (Glorification). Computed once. */
export const BOARD_POINTS=interpPath(WAYPOINTS,134);
