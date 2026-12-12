/* Το Σκοτάδι του Φάρου — path: walkable polygons + pathfinding (classic script; shares the global scope with the other js/ files).
   Each scene in SC (js/art.js) has
     walk  : the outer walkable polygon [[x,y],...] (the ground of the scene art; `w` stays as its bounding box for heroScale)
     holes : obstacle polygons — thin bands around the ground line (feet zone) of occluders and NPCs, so Aris can pass
             behind (smaller y) and in front (larger y) of them while the depth sort / occlusion still works.
   Pathfinding: a visibility graph over the hole vertices (inflated) and the outer polygon's vertices (pushed inwards),
   searched with A*. A click outside the walkable area is clamped to the nearest free point; a start inside an obstacle
   (e.g. an old save) is snapped out. Exposes one global: NAV.
   Debug: NAV.debug=true (or ?nav in the URL) draws the polygons, the graph and the last path on the canvas. */
const NAV=(()=>{
 const M=4,       // clearance: the hero's feet stay this far from a hole's band (obstacle test polygons)
       MN=7,      // graph nodes sit this far out from a hole (3 units outside the test polygon: no grazing)
       MO=5;      // outer-polygon nodes are pushed this far inwards
 const cache={};
 let lastPath=null;

 /* ---------- geometry ---------- */
 const area=P=>{let a=0;for(let i=0,n=P.length;i<n;i++){const p=P[i],q=P[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1]}return a/2};
 function inside(P,x,y){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
 const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
 const onSeg=(p,q,r)=>Math.min(p[0],r[0])-1e-9<=q[0]&&q[0]<=Math.max(p[0],r[0])+1e-9&&Math.min(p[1],r[1])-1e-9<=q[1]&&q[1]<=Math.max(p[1],r[1])+1e-9;
 // closed segment intersection (touching counts)
 function segX(p1,p2,p3,p4){
  const d1=cross(p3,p4,p1),d2=cross(p3,p4,p2),d3=cross(p1,p2,p3),d4=cross(p1,p2,p4);
  if(((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0)))return true;
  const e=1e-9;
  return (Math.abs(d1)<e&&onSeg(p3,p1,p4))||(Math.abs(d2)<e&&onSeg(p3,p2,p4))||(Math.abs(d3)<e&&onSeg(p1,p3,p2))||(Math.abs(d4)<e&&onSeg(p1,p4,p2));
 }
 function polyX(P,a,b){for(let i=0,n=P.length;i<n;i++)if(segX(a,b,P[i],P[(i+1)%n]))return true;return false}
 // offset every vertex of polygon P by d along the bisector of its edge normals (d>0: outwards; mitre capped)
 function offset(P,d){
  const s=area(P)>0?1:-1,n=P.length,out=[];
  for(let i=0;i<n;i++){const a=P[(i+n-1)%n],p=P[i],b=P[(i+1)%n];
   const e1=[p[0]-a[0],p[1]-a[1]],e2=[b[0]-p[0],b[1]-p[1]],l1=Math.hypot(...e1)||1,l2=Math.hypot(...e2)||1;
   // outward normal of an edge (for area>0, i.e. clockwise on screen with y down, outward is (dy,-dx))
   const n1=[s*e1[1]/l1,-s*e1[0]/l1],n2=[s*e2[1]/l2,-s*e2[0]/l2];
   let bx=n1[0]+n2[0],by=n1[1]+n2[1];const bl=Math.hypot(bx,by)||1;bx/=bl;by/=bl;
   const c=Math.max(.34,bx*n1[0]+by*n1[1]);out.push([p[0]+bx*d/c,p[1]+by*d/c])}
  return out;
 }
 function nearestOn(P,x,y){ // nearest point on polygon boundary
  let best=null,bd=1e18;
  for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;
   const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L)),px=a[0]+t*dx,py=a[1]+t*dy,d=(px-x)**2+(py-y)**2;
   if(d<bd){bd=d;best=[px,py]}}
  return best;
 }

 /* ---------- per-scene navigation data ---------- */
 function prep(id){
  /* Ζ8β: sc.holes may be a getter that changes with the story (Nikos on the beach's rock, at the lamp's pin, on the quay at dawn):
     the mesh is cached per scene AND per set of holes */
  const sc=SC[id],HL=sc.holes||[],key=id+'|'+HL.map((h,i)=>h.id||'hole'+i).join(',');
  if(cache[key])return cache[key];
  const w=sc.w;
  const outer=sc.walk||[[w[0],w[2]],[w[1],w[2]],[w[1],w[3]],[w[0],w[3]]];
  const raw=HL.map(h=>h.p||h);
  const test=raw.map(P=>offset(P,M));
  const N={id,outer,raw,ids:HL.map((h,i)=>h.id||'hole'+i),test,nodes:[],adj:null};
  N.free=(x,y)=>inside(outer,x,y)&&!test.some(P=>inside(P,x,y));
  // strictly free: also clear of every boundary by half a unit, so segments from here never just touch an edge
  const clear=(P,x,y)=>{const q=nearestOn(P,x,y);return Math.hypot(q[0]-x,q[1]-y)>.5};
  N.ok=(x,y)=>N.free(x,y)&&clear(outer,x,y)&&test.every(P=>clear(P,x,y));
  N.vis=(a,b)=>!polyX(outer,a,b)&&!test.some(P=>polyX(P,a,b));
  for(const P of raw)for(const p of offset(P,MN))if(N.free(p[0],p[1]))N.nodes.push(p);
  for(const p of offset(outer,-MO))if(N.free(p[0],p[1]))N.nodes.push(p);
  const n=N.nodes.length;N.adj=Array.from({length:n},()=>[]);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(N.vis(N.nodes[i],N.nodes[j])){const d=Math.hypot(N.nodes[i][0]-N.nodes[j][0],N.nodes[i][1]-N.nodes[j][1]);N.adj[i].push([j,d]);N.adj[j].push([i,d])}
  return cache[key]=N;
 }

 // nearest free point to (x,y): itself if free, else the nearest projection on the outer boundary / an obstacle band
 function snap(id,x,y){
  const N=prep(id);if(N.ok(x,y))return [x,y];
  const cand=[];
  const push=(p,ix,iy)=>{for(const k of [1,2,4,8]){const q=[p[0]+ix*k,p[1]+iy*k];if(N.ok(q[0],q[1])){cand.push(q);return}}};
  // projections on the outer edge, nudged inwards
  const po=nearestOn(N.outer,x,y);{const c=centroid(N.outer),dx=c[0]-po[0],dy=c[1]-po[1],l=Math.hypot(dx,dy)||1;push(po,dx/l,dy/l)}
  for(const P of N.test){const p=nearestOn(P,x,y),c=centroid(P),dx=p[0]-c[0],dy=p[1]-c[1],l=Math.hypot(dx,dy)||1;push(p,dx/l,dy/l)}
  for(const p of N.nodes)cand.push(p);
  let best=null,bd=1e18;for(const p of cand){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<bd){bd=d;best=p}}
  if(best&&bd>36){ // a projection far away can miss a closer free spot near a corner: refine with a small ring search
   for(let r=2;r*r<bd;r+=2)for(let a=0;a<24;a++){const q=[x+r*Math.cos(a*Math.PI/12),y+r*Math.sin(a*Math.PI/12)];if(N.ok(q[0],q[1])){const d=r*r;if(d<bd){bd=d;best=q}}}
  }
  return best?[best[0],best[1]]:[x,y];
 }
 function centroid(P){let x=0,y=0;for(const p of P){x+=p[0];y+=p[1]}return [x/P.length,y/P.length]}

 // A* from a to b over the visibility graph; returns [start, ...waypoints, goal] (start/goal snapped to free space)
 function path(id,a,b){
  const N=prep(id),s=snap(id,a[0],a[1]),g=snap(id,b[0],b[1]);
  if(N.vis(s,g))return lastPath=[s,g];
  const P=[...N.nodes,s,g],n=P.length,S_=n-2,G=n-1;
  const h=i=>Math.hypot(P[i][0]-g[0],P[i][1]-g[1]);
  const edges=i=>{
   if(i===S_)return N.nodes.map((p,j)=>[j,p]).filter(([,p])=>N.vis(s,p)).map(([j,p])=>[j,Math.hypot(p[0]-s[0],p[1]-s[1])]);
   const e=i<N.nodes.length?N.adj[i].slice():[];
   if(i<N.nodes.length&&N.vis(P[i],g))e.push([G,Math.hypot(P[i][0]-g[0],P[i][1]-g[1])]);
   return e;
  };
  const dist=new Array(n).fill(Infinity),prev=new Array(n).fill(-1),done=new Array(n).fill(false);
  dist[S_]=0;const open=[S_];
  while(open.length){
   let bi=0;for(let k=1;k<open.length;k++)if(dist[open[k]]+h(open[k])<dist[open[bi]]+h(open[bi]))bi=k;
   const u=open.splice(bi,1)[0];if(done[u])continue;done[u]=true;if(u===G)break;
   for(const [v,d] of edges(u)){const nd=dist[u]+d;if(nd<dist[v]){dist[v]=nd;prev[v]=u;open.push(v)}}
  }
  if(dist[G]===Infinity)return lastPath=[s]; // unreachable: stay put
  const out=[];for(let u=G;u!==-1;u=prev[u])out.push(P[u]);out.reverse();
  return lastPath=out.map(p=>[p[0],p[1]]);
 }

 // tests: does segment a-b cross any raw (un-inflated) obstacle band of the scene?
 function crossesHole(id,a,b){const N=prep(id);return N.raw.some(P=>polyX(P,a,b)||inside(P,a[0],a[1])||inside(P,b[0],b[1]))}

 function draw(ctx,id){
  const N=prep(id);
  const poly=(P,fill,stroke)=>{ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}};
  ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.lineWidth=1.5;
  poly(N.outer,'rgba(60,220,120,.12)','rgba(60,220,120,.9)');
  N.test.forEach(P=>poly(P,null,'rgba(255,120,60,.6)'));
  N.raw.forEach(P=>poly(P,'rgba(255,60,60,.35)','rgba(255,60,60,.95)'));
  ctx.lineWidth=.5;ctx.strokeStyle='rgba(120,180,255,.18)';
  N.adj.forEach((e,i)=>e.forEach(([j])=>{if(j>i){ctx.beginPath();ctx.moveTo(...N.nodes[i]);ctx.lineTo(...N.nodes[j]);ctx.stroke()}}));
  ctx.fillStyle='#7ab8ff';N.nodes.forEach(p=>ctx.fillRect(p[0]-1.5,p[1]-1.5,3,3));
  if(lastPath&&lastPath.length>1){ctx.lineWidth=2;ctx.strokeStyle='#ffe066';ctx.beginPath();lastPath.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()}
  ctx.restore();
 }

 let debug=false;try{debug=/[?&]nav\b/.test(location.search)}catch(e){}
 return {debug,prep,snap,path,crossesHole,draw,
  free:(id,x,y)=>prep(id).free(x,y),
  last:()=>lastPath};
})();
