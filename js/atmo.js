/* Το Σκοτάδι του Φάρου — atmo: the weather of the night (Γ5; classic script, loaded right before js/render.js).
   Everything here is drawn by RND into the Canvas 2D frame (#cv), so the fallback (?gl=0 / «Εφέ: όχι») has it too, and the
   WebGL stage (js/gl.js) simply post-processes it. RND calls, every drawn frame, with one environment object E
   ({ctx,cv,dpr,t,dt,sc,scene,LT,bm,lamp,ox,mg,PX,thw,sweep,lx,ly,glOn}):
     update(E) — the levels: Ζ3: rain from the cycle's phase (CYC.rain(), js/cycle.js; before Ζ3: from the clock — drizzle .1 at the start, heavy
                 near the boat's hour; eased, never snapping when a hotspot ticks the clock), fog thickening a little with
                 it; at the judgement (#stage.judge, dawn) the rain dies to a drizzle and the mist closes in;
     sea(E)    — rain rings on the water (before the front layer: the quay / rocks cover them);
     mouth(E)  — the cave: rain seen only through the mouth, behind the rock of the front layer (none inside the cave);
     back(E)   — after the front layer, before the figures: far + mid rain, splashes on the ground, three fog bands at
                 three depths (horizon / sea / ground; parallax with the far/mid layers), salt spray motes; inside the
                 lighthouse, rain on the window glass only (clipped to the pane);
     front(E)  — after the figures: the near rain (long streaks) and one faint low sea-mist band at the very bottom;
     cave(E)   — after the cave's darkness: a few warm dust motes turning in the lantern's light;
     post(E)   — only while WebGL is not showing the frame: the 2D fallback of the ΑΡΓΟΣ glitch (torn strips, a thin red
                 and a teal edge, scanlines) and of the judgement (slow row-wave warp); GL does both itself when it is on.
   Colour (§5.1/5.2): rain and fog take the key light — moon silver (PAL.rain / PAL.mist) scaled by how much the moon gives
   (mg), and lamp-hi only where the lighthouse beam (or its flare) actually passes; they never light the scene themselves.
   Seeded (same drops every run), no per-pixel work: a few batched strokes per layer (≤ 300 drops), ~6 drawImage for fog.
   Scales with GLX.quality (high 1 · low .75 · off .85, or .5 when the governor turned it off) and reduced motion (half the
   drops, everything frozen: the information — how hard it rains — stays visible, nothing moves). Exposes one global: ATMO. */
const ATMO=(()=>{
 const RMQ=RMOT;   // ΣΤ2: the shared reduced-motion switch (js/a11y.js)
 const stage=document.getElementById('stage');
 const OUT={harbor:1,tower:1,beach:1,rocks:1};   // Ζ8β: the end of the breakwater is out in the weather
 const T0=130,T1=220,FROZEN=3.7;   // 02:10, 03:40 (engine: DEAD); the moment reduced motion freezes on
 const lcg=s=>()=>(s=(s*9301+49297)%233280)/233280;
 const RGBA=new Map();   // cached colour strings, alpha quantised to 1/100
 const rgba=(h,a)=>{const k=h+((a*100+.5)|0);let v=RGBA.get(k);if(!v){v=`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${(((a*100+.5)|0)/100)})`;if(RGBA.size>600)RGBA.clear();RGBA.set(k,v)}return v};
 const DBG={rain:true,fog:true,motes:true,fx2d:true};   // tests: ATMO.debug({...})
 const ST={scene:'',out:false,rain:-1,fog:-1,target:0,judge:0,drops:0,far:0,mid:0,near:0,lit:0,splash:0,rings:0,win:0,mouth:0,bands:0,motes:0,
  glx2d:0,warp2d:0,frozen:false,q:1,sig:0,hz:-1,cut:0};

 /* ---------- seeded material ---------- */
 const NMAX=300;
 // three depths: far (thin, faint, slow on screen, ends at the horizon), mid (ends at the ground line), near (long, falls past the frame)
 const LAY=[{sp:430,len:[6,10],w:.6,a:.22},{sp:640,len:[11,17],w:.85,a:.3},{sp:980,len:[20,32],w:1.3,a:.38}];
 const DROPS=(()=>{const r=lcg(97),a=[];for(let i=0;i<NMAX;i++){const u=r(),z=u<.46?0:u<.8?1:2,L=LAY[z];
  a.push({z,x:r(),ph:r(),len:L.len[0]+r()*(L.len[1]-L.len[0]),sp:L.sp*(.85+r()*.3)})}return a})();
 const SPL=(()=>{const r=lcg(53);return Array.from({length:64},()=>({u:r(),v:r(),T:.45+r()*.5,ph:r()}))})();
 const RING=(()=>{const r=lcg(61);return Array.from({length:56},()=>({u:r(),v:r(),T:.7+r()*.8,ph:r()}))})();
 const MOTE=(()=>{const r=lcg(29);return Array.from({length:30},()=>({u:r(),v:r(),sp:8+r()*16,f:.4+r()*.9,ph:r()*6.283,s:.8+r()*.9,b:.35+r()*.65}))})();
 const DUST=(()=>{const r=lcg(83);return Array.from({length:18},()=>({u:r()-.5,v:r(),sp:3+r()*7,f:.3+r()*.7,ph:r()*6.283,s:.7+r()*.8,b:.4+r()*.6}))})();
 const BEAD=(()=>{const r=lcg(71);return Array.from({length:9},()=>({u:r(),T:5+r()*7,ph:r(),s:.8+r()*.7}))})();
 let FT=null,FK=0,SCAN=null;
 // the fog tile: elongated soft blobs of mist (800 × 120 logical, tiles horizontally), baked once per resolution
 function fogTile(dpr){
  if(FT&&FK===dpr)return FT;FK=dpr;
  const W=800,H=120,c=document.createElement('canvas');c.width=W*dpr;c.height=H*dpr;const x=c.getContext('2d'),r=lcg(19);x.scale(dpr,dpr);
  for(let i=0;i<22;i++){const cx=r()*W,cy=H*(.38+r()*.24),rr=H*(.2+r()*.26),a=.35+r()*.65,sx=3+r()*3;
   for(const o of [-W,0,W]){x.save();x.translate(cx+o,cy);x.scale(sx,1);const g=x.createRadialGradient(0,0,0,0,0,rr);
    g.addColorStop(0,rgba(PAL.mist,a));g.addColorStop(.6,rgba(PAL.mist,a*.35));g.addColorStop(1,rgba(PAL.mist,0));x.fillStyle=g;x.fillRect(-rr,-rr,rr*2,rr*2);x.restore()}}
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,'rgba(0,0,0,1)');g.addColorStop(.75,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');
  x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,W,H);
  return FT=c;
 }

 /* ---------- levels ---------- */
 const clamp=v=>v<0?0:v>1?1:v;
 function targets(){
  if(typeof S==='undefined'||!S)return {rain:.1,fog:.85,p:0};
  const p=clamp((S.t-T0)/(T1-T0)),j=stage.classList.contains('judge');
  /* Ζ3: the rain follows the phase (js/cycle.js, §10.1: it thickens through a search, almost stops in a breath, comes back with a twist) */
  const r=typeof CYC!=='undefined'?CYC.rain():.1+.9*Math.pow(p,1.35);
  return {p,rain:j?.1:S.f.late&&!S.f.lit?1:r,fog:.85+.35*p+(j?.35:0),hz:clamp((S.t-180)/40)+(j?.5:0)};   // hz: the horizon thickens from 03:00
 }
 function qk(){if(typeof GLX==='undefined')return .85;const q=GLX.quality;return q==='high'?1:q==='low'?.75:GLX.auto?.5:.85}
 function update(E){
  const T=targets(),k=Math.min(1,E.dt*.6);
  if(ST.rain<0||ST.scene!==E.scene&&E.dt>.5){ST.rain=T.rain;ST.fog=T.fog}else{ST.rain+=(T.rain-ST.rain)*k;ST.fog+=(T.fog-ST.fog)*k}
  ST.hz=ST.hz==null||ST.hz<0?T.hz:ST.hz+(T.hz-ST.hz)*k;ST.target=T.rain;ST.scene=E.scene;ST.out=!!OUT[E.scene];
  ST.judge+=((stage.classList.contains('judge')?1:0)-ST.judge)*Math.min(1,E.dt*1.2);
  ST.frozen=RMQ.matches;ST.q=qk()*(ST.frozen?.5:1);
  ST.drops=ST.far=ST.mid=ST.near=ST.lit=ST.splash=ST.rings=ST.win=ST.mouth=ST.bands=ST.motes=ST.cut=0;ST.glx2d=ST.warp2d=0;
  E.tt=ST.frozen?FROZEN:E.t;
 }
 const nDrops=()=>Math.round(NMAX*ST.rain*ST.q);

 /* how strongly the lit beam (or its flare, while it faces us) passes through the point (x,y): 0..1 — the same geometry as
    RND's beam(): a cone from the lamp, its swinging signed length, its half-width growing to L.w·(1+.7·facing) */
 function beamK(E,x,y){
  if(!E.LT||!E.bm)return 0;const L=E.lamp,b=E.bm,Lx=L.x+E.ox,s=b.s;let k=0;
  if(s<0&&L.tower&&Math.abs(x-Lx)<E.thw+2&&y>L.y-30)return 0;   // pointing away: the tower stands between
  if(Math.abs(b.len)>6){const al=(x-Lx)/b.len;
   if(al>0&&al<1){const hw=4+(L.w*(1+.7*Math.max(0,s))-4)*al,dy=Math.abs(y-L.y);if(dy<hw)k=(1-dy/hw)*(1-.55*al)*(.45+.55*Math.max(0,s))}}
  const f=Math.max(0,s),f4=f*f*f*f;
  if(f4>.04){const r=(40+150*f4)*(E.fs||1),dd=Math.hypot(x-Lx,y-L.y);if(dd<r)k=Math.max(k,(1-dd/r)*f4)}
  return k*(L.k||1);
 }

 /* ---------- rain ---------- */
 const RB={n:new Int32Array(6),a:Array.from({length:6},()=>new Float32Array(NMAX*4))};
 function segs(c,b){const a=RB.a[b],n=RB.n[b]*4;c.beginPath();for(let j=0;j<n;j+=4){c.moveTo(a[j],a[j+1]);c.lineTo(a[j+2],a[j+3])}c.stroke()}
 function rain(E,layers,ends){
  const n=nDrops();if(!n||!DBG.rain)return;
  const c=E.ctx,tt=E.tt,sl=.2+(ST.frozen?0:.05*Math.sin(tt*.37)+.03*Math.sin(tt*1.13)),mg=E.mg;
  let cnt=0,sig=0;RB.n.fill(0);   // ΣΤ3: the drops' segments go into 6 reused buckets (3 depths × dark / beam-lit), no Path2D per frame
  for(let i=0;i<n;i++){const d=DROPS[i];if(!layers[d.z])continue;
   const H=ends[d.z]+60,f=((d.ph+tt*d.sp/H)%1+1)%1,y=-50+f*H,x=((d.x*880-y*sl-tt*14*(d.z+1))%880+880)%880-40;
   const x2=x+sl*d.len,y2=y-d.len,bk=E.LT?beamK(E,x,y-d.len*.5):0,b=d.z*2+(bk>.12?1:0),a=RB.a[b],j=RB.n[b]++*4;
   a[j]=x2;a[j+1]=y2;a[j+2]=x;a[j+3]=y;if(bk>.12)ST.lit++;
   cnt++;if(i<6)sig+=x*7+y;
   if(d.z===0)ST.far++;else if(d.z===1)ST.mid++;else ST.near++;}
  c.lineCap='round';
  for(let z=0;z<3;z++){const L=LAY[z];
   if(RB.n[z*2]){c.globalAlpha=1;c.strokeStyle=rgba(PAL.rain,L.a*(.45+.55*mg)*(.6+.4*ST.rain));c.lineWidth=L.w;segs(c,z*2)}
   if(RB.n[z*2+1]){c.globalCompositeOperation='lighter';c.strokeStyle=rgba(PAL.lampHi,.3+.14*z);c.lineWidth=L.w*1.15;segs(c,z*2+1);c.globalCompositeOperation='source-over'}}
  c.lineCap='butt';c.globalAlpha=1;ST.drops+=cnt;if(sig)ST.sig=Math.round(sig);
 }
 // splashes on the ground (the walked band) — tiny crowns of two beads, lit gold where the beam's spill reaches
 function splashes(E){
  if(!DBG.rain)return;const sc=E.sc,w=sc.w,c=E.ctx,n=Math.round(SPL.length*ST.rain*ST.q),tt=E.tt;if(!n)return;
  for(let i=0;i<n;i++){const s=SPL[i],age=((tt/s.T+s.ph)%1+1)%1;if(age>.3)continue;const k=age/.3;
   const x=w[0]+s.u*(w[1]-w[0]),y=w[2]+4+s.v*(w[3]-w[2]-4),bk=E.LT?beamK(E,x,y-20):0,dk=.55+.45*(y-w[2])/(w[3]-w[2]);
   c.globalAlpha=(1-k)*(.22+.25*E.mg)*dk+bk*.4;c.fillStyle=bk>.15?PAL.lampHi:PAL.rain;
   const sp=(1+k*4)*dk;c.fillRect(x-sp,y-1-k*4*dk+k*k*5*dk,1,1);c.fillRect(x+sp,y-1-k*4*dk+k*k*5*dk,1,1);c.fillRect(x-1.5*dk,y-.5,3*dk,.8);ST.splash++}
  c.globalAlpha=1;
 }
 // rain rings on the sea — before the front layer
 function sea(E){
  if(E.sc.glass)return glassView(E);   // Ε2: the lamp room — the weather is beyond the glass
  if(!ST.out||!E.sc.sea||!DBG.rain)return;const [y0,y1]=E.sc.sea,c=E.ctx,n=Math.round(RING.length*ST.rain*ST.q),tt=E.tt;if(!n)return;
  c.lineWidth=.7;
  for(let i=0;i<n;i++){const r=RING[i],age=((tt/r.T+r.ph)%1+1)%1;if(age>.6)continue;const k=age/.6;
   const y=y0+4+r.v*(y1-y0-6),dp=.35+.65*(y-y0)/(y1-y0),x=r.u*800,R=(1+k*7)*dp,bk=E.LT?beamK(E,x,y):0;
   c.globalAlpha=(1-k)*(.12+.16*E.mg)*dp+bk*.35*(1-k);c.strokeStyle=bk>.15?PAL.lampHi:PAL.moon;
   c.beginPath();c.ellipse(x,y,R,R*.24,0,0,6.283);c.stroke();ST.rings++}
  c.globalAlpha=1;
 }
 // the cave: the rain outside, framed by the mouth (the front layer's rock covers the rest)
 function mouth(E){
  const Q=E.sc.mouth;if(!Q||!DBG.rain)return;const n=Math.round(36*ST.rain*ST.q);if(!n)return;
  const c=E.ctx,tt=E.tt,x0=Q.x0,w=Q.x1-Q.x0,yb=Q.sea[1];
  c.save();c.beginPath();c.rect(x0,200,w,yb-200);c.clip();c.beginPath();   // ΣΤ3: the current path, not a new Path2D per frame
  for(let i=0;i<n;i++){const d=DROPS[i],H=yb-200,f=((d.ph+tt*d.sp*.8/H)%1+1)%1,y=200+f*H,x=x0+((d.x*w-y*.2)%w+w)%w,l=d.len*.6;c.moveTo(x+.2*l,y-l);c.lineTo(x,y);ST.mouth++}
  c.strokeStyle=rgba(PAL.rain,.2);c.lineWidth=.7;c.stroke();c.restore();
 }

 /* ---------- fog: three bands at three depths (+ one at the very front, in front()) ---------- */
 function band(E,y,h,a,sp,par){
  const c=E.ctx,tile=fogTile(E.dpr),ox=par&&E.PX?E.PX[par]||0:0,off=((E.tt*sp+ox)%800+800)%800-800;
  c.globalAlpha=Math.min(1,a);for(let x=off;x<800;x+=800)c.drawImage(tile,x,y-h/2,800,h);ST.bands++;
 }
 const CUT=new Map();
 function cutPath(sc){const d=sc.fogCut();let p=CUT.get(d);if(!p){p=new Path2D('M-20 -20H820V520H-20Z'+d);CUT.set(d,p)}return p}
 function fogBack(E){
  if(!DBG.fog)return;const sc=E.sc,c=E.ctx,F=ST.fog*(.55+.45*E.mg),yH=sc.sea[0],yS=sc.sea[1],yG=sc.w[2],hz=Math.max(0,ST.hz);
  // the bands lie behind the scene's near silhouettes (sc.fogCut: cafe, tower, cliff…) — cut out with an even-odd clip
  const cut=sc.fogCut?cutPath(sc):null;c.save();if(cut){c.clip(cut,'evenodd');ST.cut=1}
  band(E,yH+6+hz*4,56+hz*30,(.14+.05*hz)*F,2.5,'far');
  band(E,(yS+yG)/2+4,74,.11*F,-5,'mid');
  band(E,yG+22,64,.085*F,7,null);
  c.restore();c.globalAlpha=1;
 }
 // salt spray / mist motes carried by the wind off the sea (gold where the beam passes)
 function spray(E){
  if(!DBG.motes)return;const sc=E.sc,c=E.ctx,tt=E.tt,y0=sc.sea[0]-30,y1=500,n=Math.round(Math.min(MOTE.length,10+20*ST.rain)*(ST.frozen?.5:1));
  for(let i=0;i<n;i++){const m=MOTE[i],x=((m.u*840-tt*m.sp)%840+840)%840-20,y=y0+m.v*(y1-y0)+4*Math.sin(tt*m.f+m.ph);
   const tw=.55+.45*Math.sin(tt*m.f*1.7+m.ph),bk=E.LT?beamK(E,x,y):0,a=m.b*tw*(.12+.22*E.mg)+bk*.6;if(a<.04)continue;
   c.globalAlpha=Math.min(1,a);c.fillStyle=bk>.15?PAL.lampHi:PAL.salt;c.fillRect(x,y,m.s,m.s);ST.motes++}
  c.globalAlpha=1;
 }
 // inside the lighthouse: rain on the window only (streaks beyond the glass, beads sliding down it)
 let AP=null,APsrc='';
 function windowRain(E){
  const Q=E.sc.shaft;if(!Q||!Q.ap||!DBG.rain)return;if(APsrc!==Q.ap){APsrc=Q.ap;AP=new Path2D(Q.ap)}
  const c=E.ctx,tt=E.tt,[X,Y,W,H]=Q.apBox||[548,120,90,128],n=Math.round(40*ST.rain*ST.q);   // Ε1: apBox — the store's doorway
  c.save();c.clip(AP);
  if(n){c.beginPath();for(let i=0;i<n;i++){const d=DROPS[i],f=((d.ph+tt*d.sp*.6/H)%1+1)%1,y=Y-12+f*(H+16),x=X+((d.x*W-(y-Y)*.22)%W+W)%W,l=d.len*.55;c.moveTo(x+.22*l,y-l);c.lineTo(x,y);ST.win++}
   c.strokeStyle=rgba(PAL.rain,.22+.16*ST.rain);c.lineWidth=.7;c.stroke()}
  // beads on the glass: they wait, then run (more of them as the rain grows)
  const nb=Q.glass===false?0:Math.max(2,Math.round(BEAD.length*ST.rain));c.fillStyle=E.sweep>.2?PAL.lampHi:PAL.moon;
  for(let i=0;i<nb;i++){const b=BEAD[i],u=((tt/b.T+b.ph)%1+1)%1,run=u<.7?0:(u-.7)/.3,y=Y+18+run*run*(H-24)+b.u*30*(1-run),x=X+8+b.u*(W-16)+run*1.5;
   c.globalAlpha=.28+.25*E.sweep;c.fillRect(x,y,b.s,b.s*1.4);if(run>0){c.globalAlpha=.12;c.fillRect(x+.2,y-run*16,.6,run*16)}ST.win++}
  c.restore();c.globalAlpha=1;
 }
 /* Ε2: the lamp room (sc.glass: the panes' outline and box). Before the room is drawn: far and mid rain and the horizon's fog, only
    inside the panes (the room's frame then covers its own outline); after it: beads waiting and running on the glass. */
 let GP=null,GPs='';
 function glassPath(G){if(GPs!==G.ap){GPs=G.ap;GP=new Path2D(G.ap)}return GP}
 function glassView(E){
  const G=E.sc.glass,c=E.ctx;c.save();c.clip(glassPath(G));
  if(DBG.rain)rain(E,[1,1,0],[E.sc.sea[0]+40,E.sc.sea[1],0]);
  if(DBG.fog){const F=ST.fog*(.55+.45*E.mg),hz=Math.max(0,ST.hz);band(E,E.sc.sea[0]+6+hz*4,52+hz*26,(.15+.06*hz)*F,2.5,'far');ST.cut=1}
  c.restore();c.globalAlpha=1;
 }
 function glassBeads(E){
  const G=E.sc.glass;if(!DBG.rain)return;const c=E.ctx,tt=E.tt,[X,Y,W,H]=G.box,nb=Math.max(5,Math.round(BEAD.length*3*ST.rain*ST.q));
  c.save();c.clip(glassPath(G));c.fillStyle=E.LT&&E.bm&&E.bm.s>.2?PAL.lampHi:PAL.moon;
  for(let i=0;i<nb;i++){const b=BEAD[i%BEAD.length],j=Math.floor(i/BEAD.length),u=((tt/b.T+b.ph+j*.37)%1+1)%1,run=u<.7?0:(u-.7)/.3,
    x=X+10+((b.u+j*.31)%1)*(W-20)+run*1.5,y=Y+16+run*run*(H-30)+((b.u*7+j*.43)%1)*60*(1-run);
   c.globalAlpha=.24;c.fillRect(x,y,b.s,b.s*1.4);if(run>0){c.globalAlpha=.1;c.fillRect(x+.2,y-run*18,.6,run*18)}ST.win++}
  c.restore();c.globalAlpha=1;
 }
 function back(E){
  if(ST.out){rain(E,[1,1,0],[E.sc.sea[1]-(E.sc.sea[1]-E.sc.sea[0])*.3,E.sc.w[2]+14,0]);splashes(E);fogBack(E);spray(E)}
  else if(E.sc.glass)glassBeads(E);
  else if(E.sc.shaft)windowRain(E);
  E.ctx.globalAlpha=1;
 }
 function front(E){
  if(!ST.out)return;rain(E,[0,0,1],[0,0,500]);
  if(DBG.fog)band(E,504,84,.05*ST.fog*(.55+.45*E.mg),11,null);
  E.ctx.globalAlpha=1;
 }
 // the cave: dust turning in the lantern's light (drawn over the darkness, 'lighter', strongest near the flame)
 function cave(E){
  if(!DBG.motes||!E.lx)return;const c=E.ctx,tt=E.tt;c.globalCompositeOperation='lighter';c.fillStyle=PAL.lampHi;
  for(const m of DUST){const v=((m.v-tt*m.sp/240)%1+1)%1,x=E.lx+m.u*220+10*Math.sin(tt*m.f+m.ph),y=E.ly+70-v*200,d=Math.hypot(x-E.lx,(y-E.ly)*1.1);
   const a=m.b*Math.pow(Math.max(0,1-d/130),2)*(.6+.4*Math.sin(tt*m.f*1.9+m.ph))*Math.sin(Math.PI*v);if(a<.03)continue;
   c.globalAlpha=Math.min(1,a*.7);c.fillRect(x,y,m.s,m.s);ST.motes++}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
 }

 /* ---------- the 2D fallback of the ΑΡΓΟΣ glitch and of the judgement (only while WebGL does not show the frame) ---------- */
 function scan(c){if(SCAN)return SCAN;const s=document.createElement('canvas');s.width=4;s.height=4;const x=s.getContext('2d');x.fillStyle=PAL.ink0;x.fillRect(0,0,4,1);x.fillRect(0,2,4,1);
  SCAN=c.createPattern(s,'repeat');return SCAN}
 let PS=null;   // ΣΤ3: post()'s snapshot of #cv (made only while the 2D fallback tears or warps)
 function post(E){
  if(E.glOn||ST.frozen||!DBG.fx2d||typeof GLX==='undefined')return;
  const c=E.ctx,cv=E.cv,W=cv.width,H=cv.height,g=GLX.glitch(),J=GLX.warp;
  if(J<.01&&g<.02)return;
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  // ΣΤ3: one snapshot of the frame per frame (a canvas drawn onto itself is copied whole on every call: 12–25 full copies before)
  if(!PS)PS=document.createElement('canvas');if(PS.width!==W||PS.height!==H){PS.width=W;PS.height=H}
  const px=PS.getContext('2d',{alpha:false});px.globalCompositeOperation='copy';px.drawImage(cv,0,0);const src=PS;
  if(J>=.01){   // the judgement: the frame breathes in slow horizontal waves (a few px)
   const n=GLX.auto?12:25,sh=Math.ceil(H/n),t=E.t;   // fewer strips when the governor turned WebGL off (a slow device)
   for(let i=0;i<n;i++){const y=i*sh,o=(Math.sin(i*.52+t*1.25)*3.2+Math.sin(i*1.7-t*2.1)*.8)*J*E.dpr;if(Math.abs(o)<.25)continue;c.drawImage(src,0,y,W,sh,o,y,W,sh)}
   ST.warp2d=+J.toFixed(3)}
  const ag=GLX.argos||0,fr=Math.floor(E.t*24);
  // ΑΡΓΟΣ: torn strips, a thin red and a teal edge, scanlines; the judgement's own unrest tears only now and then, never red
  if(g>=.02&&(ag>=.02||(Math.floor(E.t*2.5)*2654435761>>>0)%7<2)){   // ΣΤ2: the judgement's tears come in 0.4 s spells (never > 3 flashes a second)
   const r=lcg(fr%9973*7+1),n=ag>=.02?2+Math.floor(g*6):1+Math.floor(g*3);
   for(let i=0;i<n;i++){const h=Math.max(2,(3+r()*16)*E.dpr*g),y=r()*(H-h),dx=Math.round((r()-.5)*2*(5+g*22)*E.dpr);
    c.drawImage(src,0,y,W,h,dx,y,W,h);
    if(i<2&&ag>=.02){c.globalCompositeOperation='lighter';c.globalAlpha=.25*g;c.fillStyle=i?PAL.sea3:PAL.argos;c.fillRect(0,i?y+h:y,W,Math.max(1,E.dpr*.8));c.globalCompositeOperation='source-over';c.globalAlpha=1}}
   c.globalAlpha=.28*g;c.fillStyle=scan(c);c.fillRect(0,0,W,H);c.globalAlpha=1;
   ST.glx2d=+g.toFixed(3)}
  c.restore();
 }

 return {update,sea,mouth,back,front,cave,post,
  // tests / tools: the levels from the clock now (target), and what was drawn last frame
  level:()=>targets(),
  state:()=>({...ST}),
  debug(o){if(o)for(const k in o)if(k in DBG)DBG[k]=!!o[k];return {...DBG}}};
})();
