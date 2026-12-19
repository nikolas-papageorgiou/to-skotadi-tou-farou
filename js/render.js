/* Το Σκοτάδι του Φάρου — render: layered Canvas 2D renderer (classic script; shares the global scope with the other js/ files).
   Layers, drawn every frame into <canvas id="cv"> (800x500 logical, scaled by devicePixelRatio ≤ 2):
     1. background  — the scene's SVG art (SC[scene].bg()) rasterised once per state change into offscreen canvases:
                      far (sky, sea) and front (everything after the <!--sea--> marker); the live sea is drawn between them
     2. mid / live  — drifting clouds over the moon, moving sea lines and moon glints, fog wisps, ghost silhouettes, ΑΡΓΟΣ eye
     3. depth pass  — NPC sprites, the hero and foreground occluders, sorted by their y-baseline (feet / ground line)
     4. light & fx  — additive lighthouse beam (hidden behind its tower when it points away), window light, darkness inside,
                      global tint, cave darkness centred on the lantern in Aris's hand (the CSS .vig on #stage is the vignette)
   Γ2 (generic, used by the harbour and the cape): the bg markup may also carry <!--far--> and <!--mid--> layers,
   rasterised in their own boxes (sc.par) and shifted a few px against Aris's x (parallax; never the front layer); sc.moon gives
   a live halo that dims under the clouds, a broken reflection column, glints; sc.refl warm reflections; sc.warm flicker;
   sc.touch objects that the lit beam «touches» as it sweeps (fill + edge + thrown shadow, masks derived once per sprite).
   Γ3β (the beach): sc.shore — the swash running up the wet sand and draining (baked lace/film along the waterline), the
   moon's broken reflection in the wet band and, lit, the beam's glint in it.
   Γ3α (inside the lighthouse): sc.shaft — moonlight through a window (baked once: body, floor pool, cuts, floor seams),
   ~50 dust motes drifting in it, and while lit the beam sweeping past the window every 8 s (touching sc.touch); sc.red and
   a 4th slot on sc.eye make ΑΡΓΟΣ breathe (3.2 s) instead of blink.
   The SVG #sv stays on top as the transparent input layer (hotspots, markers). Under an overlay (.ov.show) or a B5 close-up
   (#cu.art) it draws at ~15 fps.
   Γ5: the weather lives in js/atmo.js (ATMO): RND hands it one environment object per frame and calls it at fixed points —
   update, sea (rain rings, before the front layer), mouth (the cave: rain beyond the mouth), back (far/mid rain, splashes,
   fog bands, spray; inside: rain on the window), front (near rain + low mist after the figures), cave (dust in the lantern
   light) and post (the 2D fallback of the ΑΡΓΟΣ glitch / judgement warp while WebGL is off). The lamp's flare is capped
   on small stages (FS, Γ5α2 note 2); npcCover() reuses a padded read for 3 frames (Γ5α2 note 3). Exposes one global: RND. */
const RND=(()=>{
 const cv=document.getElementById('cv'),ctx=cv.getContext('2d',{alpha:false});
 const DEFS=document.querySelector('#sv defs').innerHTML+(typeof ART_DEFS==='string'?ART_DEFS:'');  // + the Γ2 art kit (js/art.js)
 const RMQ=RMOT;   // ΣΤ2: the shared reduced-motion switch (js/a11y.js)
 const NS='http://www.w3.org/2000/svg';
 let dpr=0,cur=null,bid=0,frame=0,dcap=2;
 const cache=new Map();   // markup+box+res -> sprite (small sprites and the last few backgrounds)
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};

 /* ---------- rasterising SVG markup into offscreen canvases ---------- */
 function sprite(markup,box,res){
  const k=res||dpr,key=k+'|'+box.join(',')+'|'+markup;
  const hit=cache.get(key);if(hit){cache.delete(key);cache.set(key,hit);return hit}
  const c=mk(box[2]*k,box[3]*k),o={c,box,ok:false,big:box[2]*box[3]>100000};
  const svg=`<svg xmlns="${NS}" width="${c.width}" height="${c.height}" viewBox="${box.join(' ')}" preserveAspectRatio="none"><defs>${DEFS}</defs>${markup}</svg>`;
  o.p=new Promise(done=>{const im=new Image();
   im.onload=()=>{c.getContext('2d').drawImage(im,0,0,c.width,c.height);o.ok=true;done(o)};
   im.onerror=()=>{console.warn('render: could not rasterise a layer');done(o)};
   im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)});
  cache.set(key,o);
  // keep the cache bounded: at most 7 full background layers and ~80 sprites
  let big=0;for(const v of cache.values())if(v.big)big++;
  for(const [kk,v] of cache){if(cache.size<=80&&big<=7)break;if(v===o)continue;if(v.big){if(big>7){cache.delete(kk);big--}}else if(cache.size>80)cache.delete(kk)}
  return o;
 }

 /* ---------- cached procedural textures & gradients ---------- */
 let T={};
 function seeded(s){return()=>(s=(s*9301+49297)%233280)/233280}
 function textures(){
  T={};
  // one wavy sea line, 900 x 8 logical, period 100 (same shape as the old SVG waves)
  const ws=mk(900*dpr,8*dpr),wx=ws.getContext('2d');wx.scale(dpr,dpr);wx.strokeStyle=PAL.sea3;wx.lineWidth=1.2;wx.beginPath();wx.moveTo(0,4);
  for(let x=0,u=-1;x<900;x+=50,u=-u)wx.quadraticCurveTo(x+25,4+u*4,x+50,4);wx.stroke();T.wave=ws;
  // fog (pale) and cloud (dark) bands that tile horizontally
  const band=(w,h,n,rgb,amax,seed)=>{const c=mk(w*dpr,h*dpr),x=c.getContext('2d'),r=seeded(seed);x.scale(dpr,dpr);
   for(let i=0;i<n;i++){const cx=r()*w,cy=h*(.35+r()*.3),rr=h*(.22+r()*.3),a=amax*(.5+r()*.5),sx=2+r()*2;
    for(const ox of [-w,0,w]){x.save();x.translate(cx+ox,cy);x.scale(sx,1);const g=x.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(-rr,-rr,rr*2,rr*2);x.restore()}}
   return c};
  T.fog=band(640,90,16,'176,202,204',.55,7);T.cloud=band(520,70,12,'5,9,11',.95,3);
  {const cx=T.cloud.getContext('2d'),W=T.cloud.width,g=cx.createLinearGradient(0,0,W,0);  // Γ2: feathered ends (a cloud never starts with a hard edge)
   g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.14,'rgba(0,0,0,1)');g.addColorStop(.86,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');
   cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='destination-in';cx.fillStyle=g;cx.fillRect(0,0,W,T.cloud.height);cx.globalCompositeOperation='source-over'}
  {const W=T.cloud.width,H=T.cloud.height,c=mk(W,H),x=c.getContext('2d');x.drawImage(T.cloud,0,0);x.globalCompositeOperation='source-in';x.fillStyle=PAL.moon;x.fillRect(0,0,W,H);T.cloudS=c}  // Γ2β: the cloud's moonlit edge
  T.veil=mk(VW*dpr,VH*dpr);
  // beam cone gradient in a unit space (x: 0 → 1 along the beam)
  const bg=ctx.createLinearGradient(0,0,1,0);bg.addColorStop(0,'rgba(255,242,200,.95)');bg.addColorStop(.45,'rgba(255,238,190,.35)');bg.addColorStop(1,'rgba(255,238,190,0)');T.beam=bg;
  // unit radial glows (scaled when drawn)
  const rg=(stops)=>{const g=ctx.createRadialGradient(0,0,0,0,0,1);stops.forEach(([o,c])=>g.addColorStop(o,c));return g};
  T.haze=rg([[0,rgba(PAL.ink1,.95)],[.6,rgba(PAL.ink1,.8)],[1,rgba(PAL.ink1,0)]]);  // Γ2β: the moon under a cloud
  T.flare=rg([[0,'rgba(255,244,210,1)'],[.25,'rgba(255,231,173,.55)'],[1,'rgba(255,211,122,0)']]);
  T.glow=rg([[0,rgba(PAL.lampHi,.9)],[1,rgba(PAL.lamp,0)]]);
  T.eye=rg([[0,'rgba(255,70,50,.9)'],[1,'rgba(255,40,30,0)']]);
  T.adv=rg([[0,rgba(PAL.argosAdv,.7)],[1,rgba(PAL.argosAdv,0)]]);   // Reviewer Γ3α note 3: the console's glow in advisor mode
  T.spot=rg([[0,'rgba(255,240,200,.8)'],[1,'rgba(255,240,200,0)']]);
  T.foam=rg([[0,rgba(PAL.salt,.9)],[.55,rgba(PAL.salt,.28)],[1,rgba(PAL.salt,0)]]);   // Ζ8β: the reef's white water
  // cave darkness: rendered ONCE, at half resolution, as a 2000x1200 (logical) sheet of .94 darkness with a soft hole in
  // its centre (Γ3γ: a wider, smoother falloff, r≈270); each frame it is simply drawn centred on the lantern (no per-frame clear/fill)
  const DK=mk(1000,600),dx=DK.getContext('2d');dx.fillStyle='rgba(3,2,5,.94)';dx.fillRect(0,0,1000,600);
  const h=dx.createRadialGradient(500,300,0,500,300,165);
  for(const [o,a] of [[0,1],[.22,.98],[.4,.84],[.58,.55],[.76,.24],[.9,.06],[1,0]])h.addColorStop(o,`rgba(0,0,0,${a})`);
  dx.globalCompositeOperation='destination-out';dx.fillStyle=h;dx.fillRect(335,135,330,330);
  // the lantern's warm falloff lives in the same sheet, under the darkness (one blit per frame for both): gold in the hole
  const wg=dx.createRadialGradient(500,300,0,500,300,165);for(const [o,a] of [[0,.36],[.3,.24],[.6,.09],[1,0]])wg.addColorStop(o,rgba(PAL.lamp,a));
  dx.globalCompositeOperation='destination-over';dx.fillStyle=wg;dx.fillRect(335,135,330,330);dx.globalCompositeOperation='source-over';T.dk=DK;
  T.flame=rg([[0,rgba(PAL.lampCore,1)],[.35,rgba(PAL.lamp,.5)],[1,rgba(PAL.lamp,0)]]);
  // glints under the moon
  const r=seeded(21);T.gl=Array.from({length:18},()=>[r()-.5,r(),r()*6.28,4+r()*10]);
  // Γ2: the same wave as a dark trough (drawn just under each bright line: it breaks the reflections), the moon's halo,
  // per-row seeds of the reflection columns, and the cloud band's alpha sampled once (so the moon can dim under a cloud)
  const wd=mk(900*dpr,8*dpr),wdx=wd.getContext('2d');wdx.scale(dpr,dpr);wdx.strokeStyle=PAL.ink0;wdx.lineWidth=2;wdx.beginPath();wdx.moveTo(0,4);
  for(let x=0,u=-1;x<900;x+=50,u=-u)wdx.quadraticCurveTo(x+25,4+u*4,x+50,4);wdx.stroke();T.waveDk=wd;
  T.halo=rg([[0,rgba(PAL.moon,.34)],[.35,rgba(PAL.moon,.1)],[1,rgba(PAL.moon,0)]]);
  T.warm=rg([[0,rgba(PAL.lamp,.9)],[.5,rgba(PAL.lamp,.25)],[1,rgba(PAL.lamp,0)]]);
  const r2=seeded(5);T.rows=Array.from({length:48},()=>Array.from({length:9},r2));
  try{const cw=T.cloud.width,ch=T.cloud.height,d=T.cloud.getContext('2d').getImageData(0,0,cw,ch).data,gx=104,gy=14,a=new Float32Array(gx*gy);
   for(let j=0;j<gy;j++)for(let i=0;i<gx;i++)a[j*gx+i]=d[((((j+.5)/gy*ch)|0)*cw+(((i+.5)/gx*cw)|0))*4+3]/255;T.cA={a,gx,gy}}catch(e){T.cA=null}
 }
 const rgba=(hex,a)=>`rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${a})`;
 const GHOST=new Path2D('M-9 0L-7 -60Q0 -66 7 -60L9 0Z M9 -72A9 9 0 1 1 -9 -72A9 9 0 1 1 9 -72Z');

 /* ---------- size ---------- */
 function resize(){
  const d=Math.min(dcap,Math.max(1,window.devicePixelRatio||1));   // ΣΤ3: dcap = 1 while WebGL runs at «low» (it shows a 1× frame anyway)
  if(d===dpr&&cv.width===800*d)return false;
  dpr=d;cv.width=800*d;cv.height=500*d;cache.clear();if(typeof SH!=='undefined'){SH.clear();SHO.clear()}textures();return true;   // ΣΤ3: full-stage sheets of the old ratio go too (memory)
 }

 /* ---------- building a scene's static layers (called from render()) ---------- */
 let builtAt=0;   // ΣΤ5: when the last scene was built (the GL governor ignores the frames right after it)
 function build(){builtAt=performance.now();
  if(!S)return;
  const sc=SC[S.scene],b={id:++bid,scene:S.scene,sc};
  // split at <!--sea--> so the live sea/clouds sit between the far background and everything standing in front of the water
  // Γ2: optional parallax layers before it: base <!--far--> far <!--mid--> mid <!--sea--> front (boxes and depth in sc.par)
  const parts=sc.bg().split(/<!--(far|mid|sea)-->/);
  b.bg=sprite(parts[0],[0,0,800,500]);b.front=null;b.par=[];
  for(let j=1;j<parts.length;j+=2){const tag=parts[j],mk2=parts[j+1];
   if(tag==='sea')b.front=sprite(mk2,[0,0,800,500]);
   else{const P=(sc.par&&sc.par[tag])||{k:0,box:[0,0,800,500]};b.par.push({tag,k:P.k,box:P.box,s:sprite(mk2,P.box)})}}
  b.touch=(sc.touch?sc.touch():[]).map(o=>({id:o.id,occ:o.occ||null,flat:!!o.flat,w:o.w||1,box:o.box,base:o.base,x:o.box[0]+o.box[2]/2,hw:o.box[2]/2,s:sprite(o.m,o.box),a:0}));
  b.npc=(sc.npc?sc.npc():[]).map(n=>{const o={id:n.id,x:n.x,base:n.y,box:n.box,k:n.k||1,br:n.br||.014,ph:n.x*.37,rig:n.rig||null,down:!!n.down};   /* Ζ8β: down — the head bowed (Nikos at dawn after «harsh») */   /* Ζ8α: k — a rig drawn bigger (the café is nearer the camera); its box is in world units */o.s=o.rig?rigSprite(o):sprite(n.m,n.box);return o});   // Γ4β: rigs (live) or SVG sprites
  b.occ=(sc.occ?sc.occ():[]).map(o=>({id:o.id,base:o.base,box:o.box,s:sprite(o.m,o.box),drift:o.drift||null}));   /* Ζ10: drift(t) → [dx,dy,k,ax,ay] — a sprite that moves (the doctor's boat leaving, Π1) */
  b.hero={id:'hero',base:0,h:1};
  b.list=[...b.npc.map(n=>({id:n.id,base:n.base,n})),...b.occ.map(o=>({id:o.id,base:o.base,o})),b.hero].sort(byBase);
  const all=[b.bg,...(b.front?[b.front]:[]),...b.par.map(p=>p.s),...b.npc.map(n=>n.s),...b.occ.map(o=>o.s)];
  const swap=()=>{if(!cur||b.id>cur.id)cur=b};
  if(all.every(s=>s.ok))swap();else Promise.all(all.map(s=>s.p)).then(swap);
 }

 /* ---------- per-frame drawing ---------- */
 function clouds(t){
  ctx.globalAlpha=DW?.28:.75;for(const [x,y,h,w] of bands(t))ctx.drawImage(T.cloud,x,y,w,h);   // Ζ8β: at dawn the night's clouds are thin
  ctx.globalAlpha=1;
 }
 function sea(t,y0,y1){
  const n=Math.floor((y1-y0-6)/11);
  for(let i=0;i<n;i++){const y=y0+6+i*11,k=i/(n-1||1),dir=i%2?1:-1,sp=7+k*20;
   const off=(((t*sp*dir+i*37)%100)+100)%100-100;
   ctx.globalAlpha=.12+k*.3;ctx.drawImage(T.wave,off,y-4+Math.sin(t*.9+i*1.3)*1.1,900,8)}
  // moon glints (under the moon: x=110 in the old skies, sc.moon where a scene sets its own)
  const mx=(cur.sc.moon||MOON0)[0];ctx.fillStyle=DW?PAL.lampHi:PAL.moon;   // Ζ8β: at dawn the glints are the low sun's
  for(const [dx,fy,ph,w] of T.gl){const a=Math.sin(t*2.6+ph);if(a<=.3)continue;
   const y=y0+4+fy*(y1-y0-8),x=mx+dx*(40+fy*70);ctx.globalAlpha=(a-.3)*.6*MG;ctx.fillRect(x-w/2,y,w,1.3)}
  ctx.globalAlpha=1;
 }
 /* Γ2 reflections: a column of short dashes that wobble and break with the waves (cheap: ~100 fillRects).
    col: colour, x: centre, (y0,y1): water rows, w: half-width at the waterline (widens towards us), a: strength */
 function column(t,col,x,y0,y1,w,a,seed,spread){
  const n=Math.min(T.rows.length,Math.floor((y1-y0-1)/2.6));ctx.fillStyle=col;
  for(let i=0;i<n;i++){const y=y0+1+i*2.6,k=(y-y0)/(y1-y0),p=T.rows[(i+seed)%T.rows.length],hw=w*(1+k*spread);
   for(let d=0;d<3;d++){const v=Math.sin(t*(1.1+p[d]*1.5)+i*.83+d*2.1+p[3+d]*6.28);if(v<.1)continue;
    const cx=x+(p[6+d]-.5)*1.7*hw+Math.sin(t*.9+i*.47+d)*(1+k*4),len=hw*(.35+p[d]*.7);
    ctx.globalAlpha=a*(v-.1)*(1-k*.55);ctx.fillRect(cx-len/2,y,len,1+k*.9)}}
 }
 function reflections(t,sc,y0,y1){
  ctx.globalCompositeOperation='lighter';
  if(sc.moon)column(t,DW?PAL.lampHi:PAL.moon,sc.moon[0],y0,y1,DW?9:5,(DW?.5:.62)*MG,0,4);   // Ζ8β: at dawn, the sun's path on the water
  if(sc.refl)for(const R of sc.refl)column(t*1.2,PAL.lamp,R.x+(R.layer?PX[R.layer]||0:0),R.y0,R.y1,R.w,R.a*(.9+.1*Math.sin(t*7.1+R.x)),(R.x|0)%17,3);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 function troughs(t,y0,y1){
  // dark wave troughs under each bright line: they cut the reflection columns as the waves move
  const n=Math.floor((y1-y0-6)/11);
  for(let i=0;i<n;i++){const y=y0+6+i*11,k=i/(n-1||1),dir=i%2?1:-1,sp=7+k*20,off=(((t*sp*dir+i*37)%100)+100)%100-100;
   ctx.globalAlpha=.25+k*.25;ctx.drawImage(T.waveDk,off,y-1+Math.sin(t*.9+i*1.3)*1.1,900,8)}
  ctx.globalAlpha=1;
 }
 /* the moon and the clouds: how much of the moon a cloud hides right now (clouds() draws two copies of the band).
    ML = cloud light (1 clear .. ~.15 hidden); MG = what the moon actually gives = ML, x.7 while the lighthouse burns
    (one key light per scene, §5.2: the beam takes over, the moon steps back) */
 const MOON0=[110,70],VW=200,VH=130;let ML=1,mlT=0,MG=1,LK=1;
 function bands(t){const w=520,x0=((t*5)%(w+800))-w;return [[x0,36,70,w],[x0-w-260,52,60,w]]}
 function cloudCover(t,mx,my){
  if(!T.cA)return 0;let clear=1;
  for(const [x,y,h,ww] of bands(t))for(const ox of [-12,0,12]){const u=(mx+ox-x)/ww,v=(my-y)/h;
   if(u>=0&&u<1&&v>=0&&v<1)clear*=1-.75*T.cA.a[((v*T.cA.gy)|0)*T.cA.gx+((u*T.cA.gx)|0)]/3}
  return 1-clear;
 }
 function moonHalo(sc,t){
  const [mx,my]=sc.moon,tg=1-.85*Math.min(1,cloudCover(t,mx,my)*1.25),d=Math.abs(t-mlT);mlT=t;ML=d>1?tg:ML+(tg-ML)*Math.min(1,d*2.5);  // eased: light fades, never snaps
  const lk=beamOn()&&sc.lamp?.7:1;LK=d>1?lk:LK+(lk-LK)*Math.min(1,d*1.5);MG=ML*LK;
  if(LK<.995){ctx.globalAlpha=(1-LK)*1.4;ctx.fillStyle=PAL.ink1;ctx.beginPath();ctx.arc(mx,my,23.4,0,6.283);ctx.fill()}  // the painted disc itself steps back
  ctx.globalAlpha=.4+.6*MG;ctx.save();ctx.translate(mx,my);ctx.scale(110,110);ctx.fillStyle=T.halo;ctx.fillRect(-1,-1,2,2);ctx.restore();ctx.globalAlpha=1;
 }
 /* a cloud over the moon (Reviewer Γ2α note 1): no disc — the band itself, re-drawn near the moon, darkens it softly, and
    its upper edge turns silver where the moon behind it leaks through. Both are composed in one small scratch canvas
    (VW x VH around the moon) with a radial falloff, only while a cloud is actually on the moon. */
 function moonVeil(sc,t){
  const v=1-ML;if(v<.02||!T.veil)return;
  const [mx,my]=sc.moon,x=T.veil.getContext('2d'),B=bands(t),ox=VW/2-mx,oy=VH/2-my;
  const mask=r=>{x.setTransform(dpr,0,0,dpr,0,0);x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(VW/2,VH/2,0,VW/2,VH/2,r);
   g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(0,0,0,.8)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,VW,VH);x.globalCompositeOperation='source-over'};
  // 1. the body: the band once more, darker over the moon, fading out with distance (no hard edge anywhere)
  x.setTransform(dpr,0,0,dpr,0,0);x.globalAlpha=1;x.clearRect(0,0,VW,VH);x.translate(ox,oy);
  for(const [bx,by,bh,bw] of B)x.drawImage(T.cloud,bx,by,bw,bh);
  mask(44);ctx.globalAlpha=Math.min(1,v*1.5);ctx.drawImage(T.veil,mx-VW/2,my-VH/2,VW,VH);
  ctx.globalAlpha=v*.6;ctx.save();ctx.translate(mx,my);ctx.scale(36,30);ctx.fillStyle=T.haze;ctx.fillRect(-1,-1,2,2);ctx.restore();  // a soft haze, wider than the disc: never an eclipse
  // 2. the silver lining: a moon-tinted copy nudged up, minus the body: only the top edge survives
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,VW,VH);x.translate(ox,oy);
  for(const [bx,by,bh,bw] of B)x.drawImage(T.cloudS,bx-1,by-3,bw,bh);
  x.globalCompositeOperation='destination-out';for(const [bx,by,bh,bw] of B)x.drawImage(T.cloud,bx,by+1,bw,bh);
  mask(64);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,v*1.6)*.75*LK;ctx.drawImage(T.veil,mx-VW/2,my-VH/2,VW,VH);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* ---------- Γ2 parallax: the far/mid layers drift a little against Aris's x (the front layer never moves) ---------- */
 const PX={far:0,mid:0};let pxs=0;
 function parallax(b,dt){
  const tgt=RMQ.matches?0:Math.max(-1,Math.min(1,(hx-400)/400));pxs+=(tgt-pxs)*Math.min(1,dt*1.6);
  for(const L of b.par){const dx=-L.k*pxs;PX[L.tag]=dx;if(L.s.ok)ctx.drawImage(L.s.c,L.box[0]+dx,L.box[1],L.box[2],L.box[3])}
 }
 /* ---------- Γ2 the beam «touches» (§5.2): additive lamp-hi fill (≤ .35), a white-gold edge on the lighthouse side,
    a shadow thrown away from the lighthouse; ~120 ms falloff. Generic: scene data touch:[{id,m,box,base,occ?}].
    The masks are derived ONCE from each touch sprite (tinted copies); per frame only 3 drawImage per lit object. ---------- */
 function touchPrep(o,L){
  if(o.fill)return true;if(!o.s.ok)return false;
  const D=o.s.touchD;if(D&&D.base===o.base&&D.lx===L.x){o.dir=D.dir;o.fill=D.fill;o.edge=D.edge;o.shadow=D.shadow;return true}  // derived once per sprite, not per build
  const c=o.s.c,W=c.width,H=c.height,k=W/o.box[2];o.dir=Math.sign(L.x-o.x)||1;
  const tint=col=>{const q=mk(W,H),x=q.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,W,H);return q};
  o.fill=tint(PAL.lampHi);
  {const fx=o.fill.getContext('2d'),g=fx.createLinearGradient(0,0,0,(o.base-o.box[1])*k);  // Γ2β: lit from above — the fill fades towards the ground line
   g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,.18)');fx.globalCompositeOperation='destination-in';fx.fillStyle=g;fx.fillRect(0,0,W,H)}
  const e=tint(PAL.lampCore),ex=e.getContext('2d');ex.globalCompositeOperation='destination-out';ex.drawImage(c,-2*o.dir*k,1.4*k);o.edge=e;
  const sh=tint(PAL.ink0),sx=sh.getContext('2d'),by=(o.base-o.box[1])*k,g=sx.createLinearGradient(0,0,0,by);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');sx.globalCompositeOperation='destination-in';sx.fillStyle=g;sx.fillRect(0,0,W,H);o.shadow=sh;
  o.s.touchD={base:o.base,lx:L.x,dir:o.dir,fill:o.fill,edge:o.edge,shadow:o.shadow};
  return true;
 }
 /* where the beam's light falls on the ground right now (Reviewer Γ2α note 2): a point ON the painted cone — a fraction
    L.q of its current length (1 = the tip, as the harbour's distant lamp; the cape's near lamp spills a third of the way
    out) — only while the beam faces us (s>0). Its half-width is the ground the point crosses in ~120 ms. spill() paints
    exactly this (a soft fall of light from the cone down to L.gy) and touchLevels() lights exactly what it covers. */
 const SP={x:0,w:1,a:0,len:0};
 function spillAt(L,bm,ox){const q=L.q||1,sp=L.r*q*.785*Math.max(bm.s,.05);SP.x=L.x+ox+bm.len*q;SP.w=Math.max(6,sp*.12);SP.a=bm.s>0?L.k*Math.min(1,bm.s*3):0;SP.len=bm.len;return SP}
 function touchLevels(b,L,bm,ox){
  const P=spillAt(L,bm,ox);
  for(const o of b.touch){if(P.a<=0){o.a=0;continue}
   const d=Math.max(0,Math.abs(P.x-o.x)-o.hw);o.a=Math.max(0,1-d/P.w)*P.a*o.w}
 }
 function spill(L,bm,ox){
  const P=spillAt(L,bm,ox);if(P.a<=.01||Math.abs(bm.len)<6)return;
  const gy=L.gy||500,h=gy-L.y,w=P.w*1.5+22;
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=.15*P.a;ctx.save();ctx.translate(P.x,L.y+h*.55);ctx.scale(w,h*.5);ctx.fillStyle=T.spot;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalAlpha=.22*P.a;ctx.save();ctx.translate(P.x,gy);ctx.scale(w*1.4,18);ctx.fillStyle=T.warm;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 function touchDraw(o){
  if(o.a<=.003||!o.fill)return;const b=o.box,a=o.a,q=.3,sk=-o.dir*.9,B=o.base;
  // the ground around it catches the beam too, so the thrown shadow reads as a cut in that light
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.28*a;ctx.save();ctx.translate(o.x-o.dir*o.hw*.6,B+8);ctx.scale(o.hw*1.9,26);ctx.fillStyle=T.warm;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalCompositeOperation='source-over';
  if(!o.flat){ctx.save();ctx.transform(1,0,-sk,-q,sk*B,(1+q)*B);ctx.globalAlpha=.7*a;ctx.drawImage(o.shadow,b[0],b[1],b[2],b[3]);ctx.restore()}
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35*a;ctx.drawImage(o.fill,b[0],b[1],b[2],b[3]);
  ctx.globalAlpha=Math.min(1,.9*a);ctx.drawImage(o.edge,b[0],b[1],b[2],b[3]);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 function beamGlint(bm,L,ox,y0,y1,t){
  // a bright strip on the water under the beam
  if(Math.abs(bm.len)<40)return;const x=L.x+ox+bm.len*.55,w=Math.min(60,Math.abs(bm.len)*.09);
  ctx.globalCompositeOperation='lighter';column(t*1.6,PAL.lampHi,x,y0,y1,w,L.k*(.35+.4*Math.max(0,bm.s)),11,1.5);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 function fog(t,list){
  for(const [y,a,sp] of list){const w=640,off=(((t*sp)%w)+w)%w-w;ctx.globalAlpha=a;
   for(let x=off;x<800;x+=w)ctx.drawImage(T.fog,x,y-45,w,90)}
  ctx.globalAlpha=1;
 }
 function ghosts(t,list,wet){
  // wet ghosts stand in the sea: drawn before the front layer and cut off at the waterline (14 units above their feet)
  const p=(t%27)/27*100;let a=0;
  if(p>=60&&p<62)a=(p-60)/2*.75;else if(p>=62&&p<64)a=.75;else if(p>=64&&p<66)a=(66-p)/2*.75;
  if(a<=0)return;
  ctx.fillStyle='#000';ctx.globalAlpha=a*(.85+.15*Math.sin(t*40));
  for(let i=0;i<list.length;i++){const g=list[i];if(!g[3]!==!wet)continue;const x=g[0],y=g[1],s=g[2];
   ctx.save();if(wet){ctx.beginPath();ctx.rect(x-20,y-90*s,40,90*s-14*s);ctx.clip()}
   ctx.translate(x,y);ctx.scale(s,s);ctx.fill(GHOST);ctx.restore()}
  ctx.globalAlpha=1;
 }
 function eye(t,e){
  if(S.f.argos==='kill')return;
  const p=(t%4)/4,br=e[3]?breath(t):1,a=e[3]?1:(p>=.9&&p<.94)?.15:1;  // e[3]: it breathes (3.2 s) instead of blinking
  const k=e[2]||1;  // e[2]: size (the cape's vent LED is a pin-prick)
  const adv=e[3]&&S.f.argos==='advisor';   // the console in advisor mode: its screen is green phosphor, so is its breath
  ctx.globalAlpha=a;ctx.fillStyle=adv?PAL.argosAdv:PAL.argos;ctx.beginPath();ctx.arc(e[0],e[1],3.5*k,0,6.283);ctx.fill();
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*(adv?.3:.5)*br;ctx.save();ctx.translate(e[0],e[1]);ctx.scale(16*k,16*k);ctx.fillStyle=adv?T.adv:T.eye;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* Ε1: the store's server LEDs (sc.leds: [x, y, period s, phase, duty, pair]) — pairs like eyes, each on a rhythm that never
    changes (a pure function of t: the same blink every lap); all on under reduced motion; dark once ΑΡΓΟΣ is shut down.
    A dot (fillRect) and a small additive halo per lit LED: ~80 rects, no allocation per frame. */
 const LED={n:0,total:0,sig:0};
 function leds(t,L){
  LED.total=L.length;LED.n=0;LED.sig=0;if(S.f.argos==='kill')return;
  const rm=RMQ.matches,adv=S.f.argos==='advisor';
  ctx.fillStyle=adv?PAL.argosAdv:PAL.argosHot;
  for(let i=0;i<L.length;i++){const d=L[i],on=rm||((t/d[2]+d[3])%1)<d[4];if(!on)continue;LED.n++;LED.sig=(LED.sig*31+i+1)%1000003;
   ctx.globalAlpha=d[5]?1:.7;if(d[5])ctx.fillRect(d[0]-1.6,d[1]-1.3,3.2,2.6);else ctx.fillRect(d[0]-1,d[1]-.8,2,1.6)}
  ctx.globalCompositeOperation='lighter';ctx.fillStyle=adv?T.adv:T.eye;
  for(let i=0;i<L.length;i++){const d=L[i];if(!(rm||((t/d[2]+d[3])%1)<d[4]))continue;
   ctx.globalAlpha=d[5]?.3:.12;ctx.save();ctx.translate(d[0],d[1]);ctx.scale(d[5]?10:6,d[5]?7:4);ctx.fillRect(-1,-1,2,2);ctx.restore()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* ΑΡΓΟΣ breathes (§5.2): 3.2 s, a small range, a hard falloff; steady under reduced motion */
 const breath=t=>RMQ.matches?.8:.62+.38*(.5+.5*Math.sin(t*1.9635));
 function redGlow(t,list){
  if(S.f.argos==='kill')return;const b=breath(t),adv=S.f.argos==='advisor';
  ctx.globalCompositeOperation='lighter';
  for(const g of list){ctx.globalAlpha=g.a*b*(adv?.6:1);ctx.save();ctx.translate(g.x,g.y);ctx.scale(g.r,g.r*(g.k||.8));ctx.fillStyle=adv?T.adv:T.eye;ctx.fillRect(-1,-1,2,2);ctx.restore()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* ---------- Γ3α light through a window (sc.shaft): the moon's shaft, its pool on the floor and the dust in it ----------
    The shaft is baked ONCE per scene/resolution into two tinted sheets (moon silver, lamp-hi): a soft body that fades from
    the window, a brighter pool on the floor, the cuts (shadows of what stands in it) erased. Per frame: one drawImage for
    the moon (it breathes a little as clouds pass outside), and while lit one skewed drawImage for the beam sweeping past
    the window every 8 s, plus ~50 dust motes as 1-2 px rects drifting along the shaft (frozen under reduced motion). */
 const SH=new Map(),SW={n:0,a:0,s:0,x:0};
 function shaftPrep(id,Q){
  const key=id+'|'+dpr;let o=SH.get(key);if(o)return o;
  const m=mk(800*dpr,500*dpr),x=m.getContext('2d');x.scale(dpr,dpr);
  const poly=P=>{x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)x.lineTo(P[i][0],P[i][1]);x.closePath()};
  const [A,B]=Q.axis,g=x.createLinearGradient(A[0],A[1],B[0],B[1]);
  g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(.25,'rgba(255,255,255,.3)');g.addColorStop(.75,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,.3)');
  x.filter='blur(5px)';x.fillStyle=g;poly(Q.poly);x.fill();
  x.filter='blur(3.5px)';x.fillStyle='rgba(255,255,255,.62)';poly(Q.pool);x.fill();
  x.filter='blur(6px)';x.fillStyle='rgba(255,255,255,.35)';poly(Q.pool.map(([px,py])=>[px+(px<450?-10:10),py+(py>440?8:-4)]));x.fill();
  x.filter='blur(3px)';x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.85)';for(const c of Q.cuts||[]){poly(c);x.fill()}
  x.filter='blur(.6px)';x.strokeStyle='rgba(0,0,0,.7)';x.lineWidth=1.6;for(const [a,b] of Q.lines||[]){x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}  // floor seams show through
  x.filter='none';x.globalCompositeOperation='source-over';
  const tint=col=>{const c=mk(m.width,m.height),cx=c.getContext('2d');cx.drawImage(m,0,0);cx.globalCompositeOperation='source-in';cx.fillStyle=col;cx.fillRect(0,0,c.width,c.height);return c};
  const r=seeded(Q.seed||1);
  o={m:tint(PAL.moon),w:tint(PAL.lampHi),ap:Q.ap?new Path2D(Q.ap):null,dust:Array.from({length:Q.motes||0},()=>({v:r(),u:r()-.5,sp:(r()-.5)*.012,ph:r()*6.283,f:.4+r()*.9,sz:.8+r()*1.1,b:.35+r()*.65}))};
  SH.set(key,o);return o;
 }
 /* Ζ4 (Κ1.Τ): the beam held still, facing the viewer (θ = π/2: no swing, the full flare) — «Και σταματά. Κοιτάζει.» RND.hold(true|false) */
 let BH=null;
 const bT=(t,L)=>BH==null?t:(Math.PI/2-((L&&L.ph)||0))/.785;
 function sweepAt(t){t=bT(t);const th=t*.785,s=Math.sin(th);if(RMQ.matches)return {g:.18+.12*Math.sin(t*.2),c:0};   // ΣΤ2: under reduced motion no sweep across the window, a slow glow (≈31 s) instead
  return {g:s>0?s*s*s:0,c:Math.cos(th)}}   // the same turn as beam(): 8 s
 function sweepLevels(t,b,Q){
  const W=sweepAt(t),px=Q.px+Q.k*W.c*(Q.py-Q.top);SW.x=px;
  for(const o of b.touch){if(!touchPrep(o,{x:Q.x})){o.a=0;continue}const d=Math.max(0,Math.abs(px-o.x)-o.hw);o.a=W.g*Math.max(0,1-d/Q.reach)*o.w}
 }
 function shaft(t,id,Q){
  const o=shaftPrep(id,Q),lt=beamOn(),tt=RMQ.matches?0:t;
  const am=Q.a*(lt?Q.litK:1)*(.86+.14*Math.sin(tt*.23)*Math.sin(tt*.11+1.7));SW.a=am;SW.s=0;
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=am;ctx.drawImage(o.m,0,0,800,500);
  if(o.ap){ctx.globalAlpha=.14*am;ctx.fillStyle=PAL.moon;ctx.fill(o.ap)}
  if(lt&&Q.sweep){const W=sweepAt(t),S2=Q.sweep;SW.s=W.g;
   if(W.g>.005){const k=S2.k*W.c;ctx.save();ctx.transform(1,0,k,1,-k*Q.top,0);ctx.globalAlpha=Math.min(1,W.g*S2.a);ctx.drawImage(o.w,0,0,800,500);ctx.restore();
    if(o.ap){ctx.globalAlpha=W.g*.3;ctx.fillStyle=PAL.lampHi;ctx.fill(o.ap)}/* .3 (was .7): the glass no longer washes flat white */}}
  // the dust: drifting slowly along the shaft, brightest in its middle, catching gold when the beam passes
  const [A,B]=Q.axis;let n=0;
  for(const d of o.dust){const v=(((d.v+tt*d.sp)%1)+1)%1,w=Q.w[0]+(Q.w[1]-Q.w[0])*v;
   const x=A[0]+(B[0]-A[0])*v+(d.u+.08*Math.sin(tt*d.f*.5+d.ph))*w,y=A[1]+(B[1]-A[1])*v+3*Math.sin(tt*d.f*.37+d.ph*2);
   const al=d.b*Math.sin(Math.PI*v)*(.55+.45*Math.sin(tt*d.f+d.ph))*Math.min(1,am*1.4+SW.s*.8);if(al<.04)continue;n++;
   ctx.globalAlpha=Math.min(1,al);ctx.fillStyle=SW.s>.3?PAL.lampHi:PAL.moon;ctx.fillRect(x,y,d.sz,d.sz)}
  SW.n=n;ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* ---------- Γ3β the shore (sc.shore): the swash on the wet sand, the moon in the wet sand, the beam's glint in it ----------
    Two sheets are baked ONCE per scene/resolution along the waterline (sc.shore.pts): the film (a thin moon-tinted sheet of
    water, brightest at its leading edge) and the lace (broken salt-white foam and bubbles). Per frame: the film and the lace
    drawn offset down the beach by the run-up (fast in, slow drain, period T), a faint copy of the lace left at the last
    wave's reach, a broken moon column in the wet band and, while lit, a lamp-hi column under the beam: ~6 drawImage + ~40
    fillRect. Under reduced motion the swash stands still (mid run-up) and the columns are frozen. */
 const SHO=new Map(),SWH={w:0,g:0,x:0};
 function shorePrep(id,Q){
  const key=id+'|'+dpr;let o=SHO.get(key);if(o)return o;
  const P=Q.pts,Y0=Math.min(...P.map(p=>p[1]))-4,H=Math.max(...P.map(p=>p[1]))-Y0+20,r=seeded(Q.seed||9);
  const line=(x,dy)=>{x.beginPath();x.moveTo(P[0][0],P[0][1]+dy);for(let i=1;i<P.length;i++)x.lineTo(P[i][0],P[i][1]+dy)};
  const sheet=draw=>{const c=mk(800*dpr,H*dpr),x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,-Y0*dpr);draw(x);
   // feather the left end, where the swash dies among the rocks at the foot of the cliff
   x.setTransform(dpr,0,0,dpr,0,0);x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(Q.x0,0,Q.x0+60,0);
   g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=g;x.fillRect(0,0,800,H);return c};
  const film=sheet(x=>{line(x,0);for(let i=P.length-1;i>=0;i--)x.lineTo(P[i][0],P[i][1]+11);x.closePath();
   const g=x.createLinearGradient(0,Y0+2,0,Y0+18);g.addColorStop(0,rgba(PAL.moon,0));g.addColorStop(.55,rgba(PAL.moon,.07));g.addColorStop(1,rgba(PAL.moon,.2));x.fillStyle=g;x.fill()});
  const lace=sheet(x=>{x.lineCap='round';
   for(const [dy,w,a,d] of [[11,1.3,.5,[14,5,6,3,22,4]],[9,.8,.28,[5,4,9,6]],[12.6,.7,.2,[3,7,2,9]]]){x.setLineDash(d.map(v=>v*(.7+r()*.6)));x.lineDashOffset=r()*30;x.strokeStyle=rgba(PAL.salt,a);x.lineWidth=w;line(x,dy);x.stroke()}
   x.setLineDash([]);x.fillStyle=PAL.salt;
   for(let i=0;i<110;i++){const j=(r()*(P.length-1))|0,f=r(),px=P[j][0]+(P[j+1][0]-P[j][0])*f,py=P[j][1]+(P[j+1][1]-P[j][1])*f+4+r()*8;x.globalAlpha=.15+r()*.4;x.fillRect(px,py,.7+r()*1.4,.7)}});
  o={film,lace,Y0,H};SHO.set(key,o);return o;
 }
 function shore(t,sc,Q,bm,L,ox){
  const o=shorePrep(cur.scene,Q),rm=RMQ.matches,tt=rm?Q.T*.2:t,ph=(tt%Q.T)/Q.T;
  const w=ph<.3?Math.sin(ph/.3*Math.PI/2):.5+.5*Math.cos((ph-.3)/.7*Math.PI),up=Q.run*w;SWH.w=w;   // runs up fast, drains slowly
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=.3+.7*w;ctx.drawImage(o.film,0,o.Y0+up-11,800,o.H);
  ctx.globalAlpha=.3+.6*w;ctx.drawImage(o.lace,0,o.Y0+up-11,800,o.H);
  ctx.globalAlpha=.16*(1-w);ctx.drawImage(o.lace,0,o.Y0+Q.run-11,800,o.H);   // where the last wave reached
  const [y0,y1]=Q.wet,ts=rm?0:t;
  if(sc.moon)column(ts*.45,PAL.moon,sc.moon[0],y0,y1,3.5,.3*MG,7,3);
  SWH.g=0;
  if(bm&&Math.abs(bm.len)>40){const x=L.x+ox+bm.len*.55;SWH.x=x;SWH.g=L.k*(.28+.4*Math.max(0,bm.s));column(ts*1.3,PAL.lampHi,x,y0,y1,Math.min(36,Math.abs(bm.len)*.06),SWH.g,13,1.6)}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 function scaleAt(y){const sc=SC[S.scene],w=sc.w,k=Math.max(0,Math.min(1,(y-w[2])/(w[3]-w[2])));return sc.s[0]+k*(sc.s[1]-sc.s[0])}
 function heroScale(){return scaleAt(hy)}
 function drawSprite(s,x,y){if(s&&s.ok)ctx.drawImage(s.c,x+s.box[0],y+s.box[1],s.box[2],s.box[3])}
 /* Ζ10: a sprite drawn where its drift puts it this frame (scaled about its anchor); DRIFT: tests read where it was last drawn */
 const DRIFT={};
 function driftSprite(t,o){const d=o.drift(t);if(!d){drawSprite(o.s,0,0);return}const[dx,dy,k,ax,ay]=d;
  ctx.save();ctx.translate(ax+dx,ay+dy);ctx.scale(k,k);ctx.translate(-ax,-ay);drawSprite(o.s,0,0);ctx.restore();
  DRIFT[o.id]={dx,dy,k,x:o.box[0]+o.box[2]/2+dx,t:performance.now()}}
 /* ---------- Γ4α Aris: an articulated rig, drawn live (no sprites) ----------
    §5.5: vertical, narrow, a little stooped forward (curiosity, guilt); a long coat with a cut hem, a satchel on a strap.
    Parts, back to front: far arm, far leg, near leg (thighs under the coat), the coat (torso + a hem panel that opens over
    the knees and lags behind the walk), satchel and strap, oxblood scarf with a trailing end, head (hair, a faint face only
    when lit), near arm (the lantern hand in the cave). Pose = idle (planted feet by 2-bone IK, breathing, weight shift,
    a glance back every ~6–9 s, seeded) blended with the gait (walk ↔ run: thigh swing, knee flex, heel strike / toe-off,
    counter-swinging arms, forward lean); the hip height comes from the lowest point of either shoe, so the body bobs and
    the feet never sink. The gait phase advances with the distance actually covered (no skating); start/stop are eased.
    Facing: engine.js keeps `face` = ±1 for logic; the drawing eases a visual facing through a squash in ~120 ms.
    Drawn per frame into one small offscreen canvas (HC, local units at a fixed resolution), lit there (moon rim, beam
    fill + edge, window shaft, lantern side warm / far side dark: tinted copies of his own alpha, added), then one blit. */
 const TAU=Math.PI*2;
 const rgb3=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 const mixA=(a,b,k)=>{const A=Array.isArray(a)?a:rgb3(a),B=Array.isArray(b)?b:rgb3(b);return A.map((v,i)=>v+(B[i]-v)*k)};
 const css=a=>`rgb(${a.map(v=>Math.round(v)).join(',')})`;
 const RC=(()=>{   // Aris's colours — every one mixed from PAL (§5.1): ink-teal coat, ink trousers, matte oxblood scarf, muted skin
  const skin=mixA(mixA(PAL.sand,PAL.stoneDk,.35),PAL.ink2,.3);
  return {coat:css(mixA(PAL.sea1,PAL.sea2,.3)),coatFar:css(mixA(PAL.sea0,PAL.ink1,.35)),coatHi:css(mixA(PAL.sea2,PAL.ink3,.4)),coatDk:css(mixA(PAL.sea0,PAL.ink0,.5)),
   sleeve:css(mixA(PAL.sea1,PAL.ink3,.3)),sleeveFar:css(mixA(PAL.ink2,PAL.sea0,.5)),
   trou:css(mixA(PAL.ink2,PAL.ink3,.25)),trouFar:css(mixA(PAL.ink1,PAL.ink2,.5)),shoe:PAL.ink0,shoeHi:css(mixA(PAL.ink3,PAL.ink2,.4)),
   skin:css(skin),skinDk:css(mixA(skin,PAL.ink1,.45)),hair:PAL.ink1,hairHi:css(mixA(PAL.ink3,PAL.ink2,.3)),
   // Γ4β (Reviewer Γ4α note 2): more ink and a little stone in the scarf — still oxblood, less saturated
   scarf:css(mixA(mixA(PAL.oxbloodDk,PAL.ink2,.45),PAL.stoneDk,.1)),scarfDk:css(mixA(mixA(PAL.oxbloodDk,PAL.ink0,.55),PAL.stoneDk,.06)),scarfHi:css(mixA(mixA(PAL.oxblood,PAL.oxbloodDk,.55),PAL.stoneDk,.22)),
   bag:css(mixA(PAL.bronzeDeep,PAL.ink2,.4)),bagDk:css(mixA(PAL.bronzeDeep,PAL.ink0,.5)),strap:css(mixA(PAL.bronzeDeep,PAL.ink1,.35)),buckle:css(mixA(PAL.bronzeDk,PAL.ink2,.45)),
   iron:css(mixA(PAL.ink3,PAL.bronzeDeep,.4)),ironDk:css(mixA(PAL.ink2,PAL.bronzeDeep,.3)),
   shadow:PAL.ink0};
 })();
 const LG={T:30,S:27.5,A:3};          // thigh, shin, ankle height (hip ≈ 60 units above the ground; he is ~126 tall)
 const HW=120,HH=156,OX=60,OY=146;     // the hero canvas, in local units (feet at OX,OY)
 let HC=null,HX=null,RC2=null,RX=null,HK=0;
 function heroCanvas(){const k=dpr;if(HC&&HK===k)return;HK=k;HC=mk(HW*k,HH*k);HX=HC.getContext('2d');RC2=mk(HW*k,HH*k);RX=RC2.getContext('2d')}
 const RIG={ph:0,sp:0,amp:0,au:0,run:0,ru:0,vf:1,f0:1,f1:1,ft:1,face:1,glance:0,gAt:0,gT:-9,hemX:0,hemV:0,px:null,py:null,ps:'',tl:-1,
  lit:{moon:0,beam:0,shaft:0,sweep:0,lamp:0,strip:0},cost:0,nc:0,P:null,dist:0};
 const grs=seeded(4242);   // glance timing: deterministic
 const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
 const sm=(a,b,k)=>a+(b-a)*k;
 /* one leg of the gait. phi: thigh = A·sin(phi) (phi=π/2 heel strike, π/2..3π/2 stance, 3π/2 toe-off, then swing) */
 function gait(phi,R,q){
  const A=(.4+.2*R)*q,Ksw=(1.05+.7*R)*q,Kst=(.16+.22*R)*q,p=((phi%TAU)+TAU)%TAU,th=A*Math.sin(p),w=(p+Math.PI/2)%TAU;
  let kn,fa;
  if(w<Math.PI){const u=w/Math.PI;kn=Ksw*Math.sin(Math.PI*(.15+.85*Math.pow(u,.75)));fa=(.6*(1-u)*(1-u)-.28*u*u)*q}     // swing: knee folds, the toe clears, the foot readies the heel
  else{const u=(w-Math.PI)/Math.PI;kn=Kst*Math.sin(Math.PI*Math.min(1,u/.5))+.45*Ksw*Math.pow(Math.max(0,(u-.6)/.4),2);  // stance: a soft give, then the push
   fa=(-.28*Math.max(0,1-u/.2)+.6*Math.pow(Math.max(0,(u-.6)/.4),1.6))*q}                                                   // heel strike → flat → heel rises (toe-off)
  return {th,kn,fa};
 }
 /* 2-bone IK: hip H → ankle target (x,y), knee forward */
 function ik(hx0,hy0,ax,ay){
  const dx=ax-hx0,dy=ay-hy0,d=Math.min(LG.T+LG.S-.05,Math.hypot(dx,dy)),a=Math.atan2(dx,dy);
  const b=Math.acos((LG.T*LG.T+d*d-LG.S*LG.S)/(2*LG.T*d)),kn=Math.PI-Math.acos((LG.T*LG.T+LG.S*LG.S-d*d)/(2*LG.T*LG.S));
  return {th:a+b,kn,fa:0};
 }
 const footLow=fa=>{const c=Math.cos(fa),s=Math.sin(fa);return Math.max(-3.5*s+3*c,10*s+3*c)};   // lowest of heel/toe below the ankle (y down)
 function legPts(H,L){const K=[H[0]+LG.T*Math.sin(L.th),H[1]+LG.T*Math.cos(L.th)],sa=L.th-L.kn,An=[K[0]+LG.S*Math.sin(sa),K[1]+LG.S*Math.cos(sa)];return {K,An,sa}}
 function pose(t,dt,rm){
  const R=RIG,tt=rm?0:t;
  // idle: planted feet, breathing (4.2 s), a slow weight shift (9 s); frozen under reduced motion
  const br=rm?0:Math.sin(t*TAU/4.2),ws=rm?0:Math.sin(t*TAU/9.3);
  const run=R.run,q=rm?.4:1,amp=R.amp;
  const gA=gait(R.ph,run,q),gB=gait(R.ph+Math.PI,run,q);
  const ihx=.9*ws-.4,ihy=-59.2+.25*br;
  const iA=ik(ihx,ihy,3.8,-LG.A),iB=ik(ihx,ihy,-3.6,-LG.A);
  const mixL=(i,g)=>({th:sm(i.th,g.th,amp),kn:sm(i.kn,g.kn,amp),fa:sm(i.fa,g.fa,amp)});
  const LA=mixL(iA,gA),LB=mixL(iB,gB);   // A = near leg, B = far leg
  const reach=L=>LG.T*Math.cos(L.th)+LG.S*Math.cos(L.th-L.kn)+footLow(L.fa);
  const wy=-Math.max(reach(gA),reach(gB))-(rm?0:run*amp*2.2*Math.max(0,Math.cos(2*R.ph)));   // geometric bob (+ a little flight in the run)
  const hip=[sm(ihx,-.5-1.5*run,amp),sm(ihy,wy,amp)];
  // the hip rides the lowest shoe exactly while walking; in the idle the IK keeps both feet planted
  const z=.1+amp*(.025+.15*run)+.006*br;   // stoop (§5.5) + lean into the walk / run
  const U=[Math.sin(z),-Math.cos(z)],F=[Math.cos(z),Math.sin(z)],tl=40+.45*br;
  const P=(u,v)=>[hip[0]+U[0]*u+F[0]*v,hip[1]+U[1]*u+F[1]*v];
  // arms: the near arm swings against the near leg; in the cave the near hand carries the lantern
  const lan=!!(cur&&cur.sc.lantern),Aa=(.34+.5*run)*q;
  const aw=s=>({ua:sm(-.03+.012*br,s*Aa,amp),ea:sm(.2,.22+.28*Math.max(0,s)+1.05*run,amp)});
  let aN=aw(-Math.sin(R.ph)),aF=aw(Math.sin(R.ph));
  if(lan)aN={ua:.16+amp*.1*Math.sin(R.ph+1),ea:.5+amp*.08};
  return {hip,z,U,F,P,tl,br,LA,LB,aN,aF,lan,ws,tt};
 }
 function armPts(Sh,a){const E=[Sh[0]+23*Math.sin(a.ua),Sh[1]+23*Math.cos(a.ua)],fa=a.ua+a.ea,Hn=[E[0]+20*Math.sin(fa),E[1]+20*Math.cos(fa)];return {E,Hn,fa}}
 function limb(c,pts,w0,w1,col){   // a tapered limb through the given joints (round ends), one fill
  c.fillStyle=col;c.beginPath();const n=pts.length,L=[],Rr=[];
  for(let i=0;i<n;i++){const p=pts[i],q=pts[Math.min(n-1,i+1)],o=pts[Math.max(0,i-1)],dx=(q[0]-o[0]),dy=(q[1]-o[1]),d=Math.hypot(dx,dy)||1,w=(w0+(w1-w0)*i/(n-1))/2;
   L.push([p[0]-dy/d*w,p[1]+dx/d*w]);Rr.push([p[0]+dy/d*w,p[1]-dx/d*w])}
  c.moveTo(L[0][0],L[0][1]);for(let i=1;i<n;i++)c.lineTo(L[i][0],L[i][1]);
  const e=pts[n-1],d0=Math.atan2(Rr[n-1][1]-e[1],Rr[n-1][0]-e[0]);c.arc(e[0],e[1],w1/2,d0+Math.PI,d0,true);
  for(let i=n-2;i>=0;i--)c.lineTo(Rr[i][0],Rr[i][1]);
  const s=pts[0],d1=Math.atan2(L[0][1]-s[1],L[0][0]-s[0]);c.arc(s[0],s[1],w0/2,d1+Math.PI,d1,true);c.fill();
 }
 function shoe(c,An,fa,col,hi){
  c.save();c.translate(An[0],An[1]);c.rotate(fa);c.fillStyle=col;c.beginPath();
  c.moveTo(-3.6,-2.2);c.lineTo(-3.8,2.6);c.lineTo(-3.2,3.1);c.lineTo(9.6,3.1);c.quadraticCurveTo(11.2,3,10.8,1.1);c.quadraticCurveTo(9.8,-1.2,5.2,-1.9);c.lineTo(2.6,-3.2);c.closePath();c.fill();
  if(hi){c.fillStyle=hi;c.fillRect(-3.4,2.3,13.6,.8)}   // the sole's edge
  c.restore();
 }
 function drawLeg(c,H,L,col,sh){const p=legPts(H,L);limb(c,[H,p.K,p.An],7.6,4.6,col);shoe(c,p.An,L.fa,RC.shoe,sh);return p}
 function drawArm(c,Sh,a,col,cuff){
  const p=armPts(Sh,a);limb(c,[Sh,p.E,p.Hn],6.4,4.8,col);
  // the cuff, then a hand (dark, a fist — no fingers at this size)
  c.fillStyle=cuff;c.beginPath();c.arc(p.Hn[0],p.Hn[1],2.5,0,TAU);c.fill();
  const h=[p.Hn[0]+2.4*Math.sin(p.fa),p.Hn[1]+2.4*Math.cos(p.fa)];c.fillStyle=RC.skinDk;c.beginPath();c.ellipse(h[0],h[1],2.1,2.7,-p.fa,0,TAU);c.fill();
  return {E:p.E,Hn:p.Hn,hand:h};
 }
 function drawHead(c,C,ang,yaw,eyeA){
  c.save();c.translate(C[0],C[1]);c.rotate(ang);const cy=Math.cos(yaw),ay=Math.abs(cy);
  // skull + face: the face's profile is pressed towards the centre as the head turns (yaw), the hair mass moves the other way
  c.fillStyle=RC.skinDk;c.beginPath();c.ellipse(0,-.5,6.9,7.6,0,0,TAU);c.fill();
  c.fillStyle=RC.skin;c.beginPath();const X=v=>v*cy;
  c.moveTo(X(2.6),-7.2);c.quadraticCurveTo(X(6.6),-6.4,X(6.9),-2.6);c.lineTo(X(8.4),.9);c.lineTo(X(6.9),1.7);c.lineTo(X(7.1),3.6);
  c.quadraticCurveTo(X(6.7),6.6,X(3.4),7);c.quadraticCurveTo(X(.2),7.1,X(-1),4.6);c.quadraticCurveTo(X(1.5),-1,X(2.6),-7.2);c.fill();
  c.fillStyle=RC.skinDk;c.globalAlpha=.55;c.beginPath();c.ellipse(X(4.2),3.2,1.6*ay+.4,2.6,0,0,TAU);c.fill();c.globalAlpha=1;   // the cheek's shadow
  // hair: a cap with a fringe falling forward, the mass at the back of the head and the nape
  c.fillStyle=RC.skinDk;c.beginPath();c.ellipse(X(-.6),.6,1.3*ay+.5,2.1,0,0,TAU);c.fill();   // the ear, in shadow
  // hair: uncut, a fringe falling over the brow, tufts on the crown, the mass at the back down to the collar
  c.fillStyle=RC.hair;c.beginPath();
  c.moveTo(X(6.8),-2.8);c.quadraticCurveTo(X(7.9),-6.6,X(5.6),-8.9);c.quadraticCurveTo(X(3.6),-11.6,X(.4),-10.4);c.quadraticCurveTo(X(-1.8),-12,X(-4.6),-9.6);
  c.quadraticCurveTo(X(-6.4),-9.4,X(-7.3),-7);c.quadraticCurveTo(X(-8.9),-2.6,X(-7.6),1.6);c.quadraticCurveTo(X(-7.4),4.6,X(-5.6),7.6);c.lineTo(X(-4.2),6.2);c.lineTo(X(-3.4),7.8);
  c.quadraticCurveTo(X(-2.2),4.2,X(-2.3),2.4);c.quadraticCurveTo(X(-2.2),-1.6,X(.6),-3);c.quadraticCurveTo(X(2.6),-4.4,X(4.2),-3.8);c.lineTo(X(5.2),-2.6);c.quadraticCurveTo(X(5.8),-3.6,X(6.8),-2.8);c.fill();
  c.strokeStyle=RC.hairHi;c.lineWidth=.55;c.globalAlpha=.6;c.beginPath();c.moveTo(X(-5.8),-7.4);c.quadraticCurveTo(X(-2),-10.6,X(3.6),-9.4);c.moveTo(X(-6.6),-3);c.quadraticCurveTo(X(-5.2),-6.6,X(-1.4),-8.4);c.stroke();c.globalAlpha=1;
  if(eyeA>.02){   // the eye shows only when light catches it (§5.5): a brow, a dark socket, a speck of the light
   c.globalAlpha=eyeA;c.strokeStyle=RC.hair;c.lineWidth=.9;c.beginPath();c.moveTo(X(3.2),-3.6);c.lineTo(X(6.2),-3.1);c.stroke();
   c.fillStyle=PAL.ink0;c.beginPath();c.ellipse(X(4.9),-1.6,.75*ay+.2,.7,0,0,TAU);c.fill();c.globalAlpha=1}
  c.restore();
 }
 function drawRig(c,K,o){
  const {P,LA,LB,aN,aF,hip,z,tl,br}=o,R=RIG;
  // joints
  const Sh=P(tl-1.5,1.2),Nk=P(tl+2.2,2.2),ShF=P(tl-2.2,-.4);
  const hz=z*1.7-.11*R.glance,Hc=[Nk[0]+9.6*Math.sin(hz)+1.4,Nk[1]-9.6*Math.cos(hz)];
  // 1. far arm, far leg (darker: they stand in his own shadow)
  drawArm(c,ShF,aF,RC.sleeveFar,RC.coatDk);
  const pB=drawLeg(c,[hip[0]-.6,hip[1]],LB,RC.trouFar,null);
  const pA=drawLeg(c,[hip[0]+.6,hip[1]],LA,RC.trou,RC.shoeHi);
  // 2. the coat: torso to the hip, then the hem panel — it opens over the knees, its back corner trails the walk (spring)
  const lag=R.hemX,kx0=Math.min(pA.K[0],pB.K[0]),kx1=Math.max(pA.K[0],pB.K[0]),gy=hip[1]+38;   // hem just below the knee (mid-shin)
  const hb=[Math.min(hip[0]-12.6,kx0-5.6)+lag*1.1,Math.min(-19.5,gy+1.5)],hf=[Math.max(hip[0]+11.4,kx1+5.4)+lag*.45,Math.min(-24,gy-3.2)];   // the long coat flares a little to its hem
  const vent=[(pA.K[0]+pB.K[0])/2+lag*.7,Math.min(hb[1],hf[1])+(-2-Math.min(9,(kx1-kx0)*.32))];
  const B0=P(1,-9.8),B1=P(19,-9.6),B2=P(31,-11.2),B3=P(tl-.6,-7.4),C0=P(tl+2.6,-2.6),C1=P(tl+1.6,5.4),F0=P(tl-9,8.4),F1=P(15,7.4),F2=P(1,8.6);
  c.fillStyle=RC.coat;c.beginPath();c.moveTo(hb[0],hb[1]);
  c.quadraticCurveTo(B0[0]-3.2+lag*.4,(B0[1]+hb[1])/2,B0[0],B0[1]);c.quadraticCurveTo(B1[0]-.4,B1[1]+2,B1[0],B1[1]);
  c.quadraticCurveTo(B2[0]-.5,B2[1]+3,B2[0],B2[1]);c.quadraticCurveTo(B3[0]-1.4,B3[1]-.8,B3[0],B3[1]);
  c.lineTo(C0[0],C0[1]);c.lineTo(C1[0],C1[1]);c.quadraticCurveTo(F0[0]+1.8,F0[1]+.6,F0[0],F0[1]);c.quadraticCurveTo(F1[0]+.6,F1[1]-2,F2[0],F2[1]);
  c.quadraticCurveTo(F2[0]+1.8+lag*.2,(F2[1]+hf[1])/2,hf[0],hf[1]);
  c.lineTo(vent[0]+1.2,vent[1]+2.4);c.lineTo(vent[0],vent[1]);c.lineTo(vent[0]-1.4,vent[1]+2.6);c.closePath();c.fill();
  // the coat's seams: back seam in shadow, the front edge and lapel catch a little light; a pocket flap
  c.lineWidth=.9;c.strokeStyle=RC.coatDk;c.beginPath();c.moveTo(B1[0]+1.2,B1[1]+1.2);c.quadraticCurveTo(B0[0]+1.4,B0[1]+1.8,hb[0]+2.6,hb[1]-1.2);c.stroke();
  c.strokeStyle=RC.coatHi;c.beginPath();c.moveTo(C1[0]-.4,C1[1]-1.2);c.quadraticCurveTo(F0[0]-1.4,F0[1]-.4,F1[0]-1.2,F1[1]-.4);c.lineTo(F2[0]-.8,F2[1]-.3);c.quadraticCurveTo(F2[0]+.6+lag*.2,(F2[1]+hf[1])/2,hf[0]-1.3,hf[1]-.6);c.stroke();
  const Pk=P(6,1.5);c.strokeStyle=RC.coatDk;c.beginPath();c.moveTo(Pk[0]-1,Pk[1]);c.lineTo(Pk[0]+5.4,Pk[1]+.4);c.stroke();
  c.fillStyle=RC.coatDk;c.globalAlpha=.6;c.beginPath();c.moveTo(hb[0],hb[1]);c.lineTo(vent[0]-1.4,vent[1]+2.6);c.lineTo(vent[0]+1.2,vent[1]+2.4);c.lineTo(hf[0],hf[1]);c.lineTo(hf[0]-.4,hf[1]-1.6);c.lineTo(hb[0]+.4,hb[1]-1.8);c.closePath();c.fill();c.globalAlpha=1;   // the hem's thickness, in shadow
  // the turned-up collar behind the neck (noir) and a half-belt across the back: they break the tube of the coat
  const Q0=P(tl-3.2,-7.6),Q1=P(tl+7,-5.4),Q2=P(tl+7,-2.2),Q3=P(tl+1,1.4);
  c.fillStyle=RC.coat;c.beginPath();c.moveTo(Q0[0],Q0[1]);c.quadraticCurveTo(Q1[0]-2.6,Q1[1]+.6,Q1[0],Q1[1]);c.lineTo(Q2[0],Q2[1]);c.quadraticCurveTo(Q3[0]+1,Q3[1]-2,Q3[0],Q3[1]);c.closePath();c.fill();
  c.strokeStyle=RC.coatDk;c.lineWidth=.8;c.beginPath();c.moveTo(Q2[0]-.4,Q2[1]+.4);c.quadraticCurveTo(Q3[0]+.4,Q3[1]-1.6,P(tl-4,-3.4)[0],P(tl-4,-3.4)[1]);c.stroke();
  const Bt0=P(13.5,-10.6),Bt1=P(13.5,-3.4),Bt2=P(10.8,-3.4),Bt3=P(10.8,-10.4);c.fillStyle=RC.coatDk;c.beginPath();c.moveTo(Bt0[0],Bt0[1]);c.lineTo(Bt1[0],Bt1[1]);c.lineTo(Bt2[0],Bt2[1]);c.lineTo(Bt3[0],Bt3[1]);c.closePath();c.fill();
  // 3. satchel at the back hip (it swings a little behind the walk), its strap across the chest from the near shoulder
  const bs=lag*.5+(RIG.amp>.01?RIG.amp*.7*Math.sin(RIG.ph*2+.6):0),bt=P(5,-12.4),bx=bt[0]+bs;
  c.strokeStyle=RC.strap;c.lineWidth=1.5;c.beginPath();c.moveTo(Sh[0]+2.6,Sh[1]-2.2);c.quadraticCurveTo(P(22,1)[0],P(22,1)[1],bx+3.8,bt[1]-1);c.stroke();
  c.fillStyle=RC.bag;c.beginPath();c.moveTo(bx-6.6,bt[1]-.6);c.lineTo(bx+5.4,bt[1]-1.4);c.quadraticCurveTo(bx+6.6,bt[1]+4.5,bx+5.8,bt[1]+9.6);c.lineTo(bx-5.2,bt[1]+10.2);c.quadraticCurveTo(bx-7.2,bt[1]+5,bx-6.6,bt[1]-.6);c.fill();
  c.fillStyle=RC.bagDk;c.beginPath();c.moveTo(bx-6.6,bt[1]-.6);c.lineTo(bx+5.4,bt[1]-1.4);c.lineTo(bx+5.6,bt[1]+3.6);c.quadraticCurveTo(bx,bt[1]+5.4,bx-6.8,bt[1]+4.2);c.fill();   // the flap
  c.fillStyle=RC.buckle;c.fillRect(bx-1,bt[1]+3.4,2,1.6);
  // 4. scarf: wound twice round the neck, one end hanging over the chest and trailing behind the walk
  const sc0=P(tl-2.4,-1),sc1=P(tl+3,3.4),tail=P(tl-15,7.8),tx=tail[0]+lag*.9+(RIG.amp>.01?.6*RIG.amp*Math.sin(RIG.ph*2):0);
  c.fillStyle=RC.scarf;c.beginPath();c.moveTo(sc0[0]-1.8,sc0[1]+1.4);c.quadraticCurveTo(Nk[0]-1,Nk[1]-4.4,sc1[0]+.6,sc1[1]-2.6);c.lineTo(sc1[0]+1.2,sc1[1]+1.6);
  c.quadraticCurveTo(sc1[0]+1.4,sc1[1]+6,tx+2.4,tail[1]);c.lineTo(tx+1.6,tail[1]+2);c.lineTo(tx-1.6,tail[1]+1.2);c.quadraticCurveTo(sc1[0]-2.6,sc1[1]+3.4,sc0[0]-1,sc0[1]+3.2);c.closePath();c.fill();
  c.strokeStyle=RC.scarfDk;c.lineWidth=.8;c.beginPath();c.moveTo(sc0[0]-1.2,sc0[1]+.2);c.quadraticCurveTo(Nk[0],Nk[1]-1.2,sc1[0]+.8,sc1[1]-.4);c.stroke();
  c.strokeStyle=RC.scarfHi;c.lineWidth=.6;c.globalAlpha=.7;c.beginPath();c.moveTo(sc1[0]+.4,sc1[1]+2);c.quadraticCurveTo(sc1[0]+.4,sc1[1]+6,tx+1.4,tail[1]-.6);c.stroke();c.globalAlpha=1;
  // 5. head, turned back over the shoulder during a glance
  const eyeA=Math.min(1,Math.max(0,(o.faceLit-.12)*2.2));
  drawHead(c,Hc,hz*.55-.06*R.glance,R.glance*Math.PI*.8,eyeA);
  // 6. near arm (sleeve over the coat)
  const aw=drawArm(c,Sh,aN,RC.sleeve,RC.coatDk);
  return {hand:aw.hand,neck:Nk,head:Hc,feet:[pA.An,pB.An],knees:[pA.K,pB.K]};
 }
 /* the light on Aris: a tinted copy of his own alpha (optionally only the edge facing the light), added to his pixels */
 function glaze(fill,a,ex,ey){
  if(a<=.004)return;const W=HC.width,H=HC.height;
  RX.setTransform(1,0,0,1,0,0);RX.globalAlpha=1;RX.globalCompositeOperation='copy';RX.drawImage(HC,0,0);
  RX.globalCompositeOperation='source-in';RX.fillStyle=fill;RX.fillRect(0,0,W,H);
  if(ex||ey){RX.globalCompositeOperation='destination-out';RX.drawImage(HC,-ex,-ey)}
  RX.globalCompositeOperation='source-over';
  HX.setTransform(1,0,0,1,0,0);HX.globalCompositeOperation='lighter';HX.globalAlpha=Math.min(1,a);HX.drawImage(RC2,0,0);HX.globalCompositeOperation='source-over';HX.globalAlpha=1;
 }
 const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const HL={LT:false,bm:null,ox:0};   // what the lighthouse does this frame (set in draw(), read by hero())
 function heroLight(t,dt,s){
  const sc=cur.sc,L=RIG.lit,dec=Math.exp(-dt/.12),cx=hx,cy=hy-62*s;
  // the beam's spill on the ground (the same point/width touchLevels uses): a warm fill, ~120 ms falloff
  let b=0;if(HL.LT&&HL.bm){const P=spillAt(sc.lamp,HL.bm,HL.ox);if(P.a>0){const d=Math.max(0,Math.abs(P.x-hx)-9*s);b=Math.max(0,1-d/P.w)*P.a}}
  L.beam=HL.LT?Math.max(b,L.beam*dec):0;
  // inside: the moon's shaft through the window, and the beam sweeping past it while lit
  let sh=0,sw=0;if(sc.shaft){const Q=sc.shaft;if(inPoly(cx,cy,Q.poly)||inPoly(hx,hy-6,Q.poly))sh=SW.a||Q.a;
   if(beamOn()&&Q.sweep){const W=sweepAt(t),px=Q.sweep.px+Q.sweep.k*W.c*(Q.sweep.py-Q.top);sw=W.g*Math.max(0,1-Math.abs(px-hx)/Q.sweep.reach)}}
  L.shaft=sh;L.sweep=Math.max(sw,L.sweep*dec);
  L.moon=sc.moon?MG:0;L.lamp=sc.lantern?1:0;L.fire=sc.fire?fireAt(sc,cx,cy,t).a:0;
  L.strip=sc.strip?sc.strip.a*Math.max(.35,1-Math.abs(hx-sc.strip.x)/520):0;   // Ε4: the vault's cold strip light overhead
 }
 function hero(t,dt){
  const t0=performance.now(),rm=RMQ.matches,R=RIG;heroCanvas();
  const s=heroScale();
  // distance actually covered this frame (teleports and scene changes do not count) → gait phase; eased start/stop
  const key=cur.scene;let d=0;if(R.px!=null&&R.ps===key){d=Math.hypot(hx-R.px,hy-R.py);if(d>40)d=0}else for(const k in R.lit)R.lit[k]=0;R.px=hx;R.py=hy;R.ps=key;   // a new scene: no light carried over
  const go=moving&&d>0?1:0;   // start ~.3 s, stop ~.4 s, run blend ~.3 s: linear ramps through smoothstep (eased, and done in finite time)
  R.au=Math.max(0,Math.min(1,R.au+(go?dt/.3:-dt/.4)));R.amp=ease(R.au);R.ru=Math.max(0,Math.min(1,R.ru+(running&&go?dt/.3:-dt/.3)));R.run=ease(R.ru);
  const cyc=4*(LG.T+LG.S)*Math.sin(.4+.2*R.run)*(rm?.4:1);   // one stride = what the stance foot covers twice: no skating
  /* Δ3: a footstep at every heel strike (leg A at phase π/2, leg B at 3π/2) while he really walks or runs; under reduced motion
     the stride drawn is shorter, so the steps keep their own phase (R.sp) at the full stride (the sound stays, at a natural pace) */
  const sp0=rm?R.sp:R.ph,dsp=go?d/s/(rm?cyc/.4:cyc)*TAU:0;
  if(dsp>0&&Math.floor((sp0+dsp-Math.PI/2)/Math.PI)>Math.floor((sp0-Math.PI/2)/Math.PI)&&typeof SND!=='undefined'&&SND.step){try{SND.step(SND.surfaceAt(key),{x:hx,run:running})}catch(e){}}
  R.sp=(sp0+dsp)%TAU;
  if(go)R.ph=(R.ph+d/s/cyc*TAU)%TAU;R.dist+=d;
  // visual facing: eased through a squash in ~120 ms (logic keeps `face` = ±1)
  if(face!==R.face){R.f0=R.vf;R.f1=face;R.ft=0;R.face=face}
  if(R.ft<1){R.ft=Math.min(1,R.ft+dt/.12);R.vf=R.f0+(R.f1-R.f0)*ease(R.ft)}else R.vf=R.f1;
  // glance back: every ~6–9 s while standing (seeded), never under reduced motion
  if(R.gAt===0)R.gAt=t+6+grs()*3;
  if(rm||R.amp>.15){R.glance=Math.max(0,R.glance-dt*3);if(R.gT<0&&R.gAt<t+2)R.gAt=t+2+grs()*2}
  else{if(R.gT<0&&t>=R.gAt){R.gT=t}
   if(R.gT>=0){const u=t-R.gT;R.glance=u<.38?ease(u/.38):u<1.3?1:ease(1-(u-1.3)/.5);if(u>=1.8){R.gT=-1;R.glance=0;R.gAt=t+6+grs()*3}}}
  // the coat's hem / scarf / satchel lag: a damped spring driven by his speed along his facing
  if(rm){R.hemX=0;R.hemV=0}else{const v=go?d/s/Math.max(dt,1e-3):0,tg=-Math.min(6,v*.014)-(go?.5*R.amp*Math.sin(R.ph*2):0);R.hemV+=(70*(tg-R.hemX)-9*R.hemV)*dt;R.hemX+=R.hemV*dt}
  heroLight(t,dt,s);
  const o=pose(t,dt,rm),L=R.lit;
  o.faceLit=Math.max(L.beam,L.sweep,L.shaft*.7,L.lamp*.75,L.moon*.25,L.strip*.8);
  // draw the rig into the hero canvas (local units, feet at OX,OY; mirrored by the visual facing)
  const K=HK,vs=Math.abs(R.vf)<.22?(R.vf<0?-.22:.22):R.vf;
  HX.setTransform(1,0,0,1,0,0);HX.globalAlpha=1;HX.globalCompositeOperation='source-over';HX.clearRect(0,0,HC.width,HC.height);
  HX.setTransform(K*vs,0,0,K,OX*K,OY*K);
  const J=drawRig(HX,K,o);
  // world positions of the joints that matter (hand → lantern, neck → tests)
  const W=p=>[hx+s*vs*p[0],hy+s*p[1]];
  R.P={hand:W(J.hand),neck:W(J.neck),head:W(J.head),feet:J.feet.map(W),knees:J.knees.map(W)};
  // the lantern (cave): hangs from the near hand, swings with the walk (pendulum, lagging) — steady under reduced motion
  let rot=0;
  if(o.lan){rot=(R.amp*.2*Math.sin(R.ph-.6)*(rm?0:1)+.05*Math.sin((rm?0:t)*1.3)+R.hemV*.004*(rm?0:1))*Math.sign(vs);const h=R.P.hand;
   R.lan=[h[0],h[1]+s*1.5,rot];lx=R.lan[0]-s*11*Math.sin(rot);ly=R.lan[1]+s*11*Math.cos(rot)}
  // light on him, in canvas pixels (world orientation: the mirror is already inside)
  const px=(wx,wy)=>[((wx-hx)/s+OX)*K,((wy-hy)/s+OY)*K],e=1.5*K;
  if(L.moon>0&&cur.sc.moon){const m=cur.sc.moon,dx=m[0]-hx,dy=Math.min(-60,m[1]-(hy-90*s)),n=Math.hypot(dx,dy);glaze(PAL.moon,.32*L.moon,dx/n*e,dy/n*e)}   // the moon's rim, on the edge facing it
  if(L.strip>.004&&cur.sc.strip){const Q=cur.sc.strip,dx=Q.x-hx,dy=Q.y-(hy-90*s),n=Math.hypot(dx,dy);   // Ε4: cold from above — a wash fading down him, a hard rim on the edge facing the tube
   const g=HX.createLinearGradient(0,(OY-130)*K,0,OY*K);g.addColorStop(0,PAL.moon);g.addColorStop(.6,rgba(PAL.moonDk,.25));g.addColorStop(1,rgba(PAL.moonDk,0));
   glaze(g,.16*L.strip,0,0);glaze(PAL.moon,.62*L.strip,dx/n*e,dy/n*e)}
  if(L.beam>.004&&cur.sc.lamp){const lp=cur.sc.lamp,dir=Math.sign(lp.x+HL.ox-hx)||1;
   const g=HX.createLinearGradient(0,0,0,HC.height);g.addColorStop(0,PAL.lampHi);g.addColorStop(1,rgba(PAL.lampHi,.3));
   glaze(g,.35*L.beam,0,0);glaze(PAL.lampCore,.85*L.beam,dir*e,-.4*e)}   // §5.2: lamp-hi fill ≤ .35 + a bright edge on the lighthouse side
  if(L.shaft>.01&&cur.sc.shaft){const Q=cur.sc.shaft,dx=Q.sweep.x-hx,dy=-140,n=Math.hypot(dx,dy);
   // Γ4β (Reviewer Γ4α note 1): the shaft's light fades down his legs, so trousers and shoes no longer wash out grey-white
   const g=HX.createLinearGradient(0,(OY-78)*K,0,(OY-6)*K);g.addColorStop(0,PAL.moon);g.addColorStop(.55,rgba(PAL.moon,.35));g.addColorStop(1,rgba(PAL.moon,0));
   glaze(g,.12*L.shaft,0,0);glaze(g,.42*L.shaft,dx/n*e,dy/n*e)}
  if(L.sweep>.004&&cur.sc.shaft){const Q=cur.sc.shaft,dx=Q.sweep.x-hx,n=Math.hypot(dx,140);glaze(PAL.lampHi,.3*L.sweep,0,0);glaze(PAL.lampCore,.7*L.sweep,dx/n*e,-140/n*e)}
  if(L.fire>.004&&cur.sc.fire){const F=fireAt(cur.sc,hx,hy-62*s,t);glaze(PAL.lamp,.1*L.fire,0,0);glaze(PAL.lampHi,.55*L.fire,F.dx*e,F.dy*e)}   // Ζ8α: the stove and the lamp, on the side that faces them
  if(o.lan){const [fx,fy]=px(lx,ly),g=HX.createRadialGradient(fx,fy,0,fx,fy,46*K);g.addColorStop(0,rgba(PAL.lampHi,.9));g.addColorStop(.45,rgba(PAL.lamp,.35));g.addColorStop(1,rgba(PAL.lamp,0));
   glaze(g,.24,0,0);glaze(PAL.lampHi,.42,(Math.sign(lx-hx)||vs)*e*.8,.25*e);   // lit from below and from the lantern's side
   // the far side (away from the flame) falls into his own shadow
   const sd=HX.createLinearGradient(fx,0,fx-Math.sign(lx-hx||1)*34*K,0);sd.addColorStop(0,rgba(PAL.ink0,0));sd.addColorStop(1,rgba(PAL.ink0,.7));
   HX.setTransform(1,0,0,1,0,0);HX.globalCompositeOperation='source-atop';HX.fillStyle=sd;HX.fillRect(0,0,HC.width,HC.height);
   const up=HX.createLinearGradient(0,fy,0,fy-70*K);up.addColorStop(0,rgba(PAL.ink0,0));up.addColorStop(1,rgba(PAL.ink0,.35));HX.fillStyle=up;HX.fillRect(0,0,HC.width,HC.height);   // the light falls off up his body
   HX.globalCompositeOperation='source-over'}
  // ground shadow, the figure, then the lantern in his hand
  ctx.fillStyle=RC.shadow;ctx.globalAlpha=.42;ctx.beginPath();ctx.ellipse(hx+((R.P.feet[0][0]+R.P.feet[1][0])/2-hx)*.5,hy,15*s,3.6*s,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
  ctx.drawImage(HC,hx-OX*s,hy-OY*s,HW*s,HH*s);
  heroDrawn=true;
  if(o.lan)lanternAt(R.lan[0],R.lan[1],rot,t,s);
  R.cost+=performance.now()-t0;R.nc++;
 }
 /* Γ4β (Reviewer Γ4α note 1): the window's shaft sheet is added over the whole frame after the depth pass; where Aris
    stands in it, his trousers and shoes would wash out grey-white. His own alpha, as ink fading in down his legs, takes
    that light back off them (skipped where something in front of him covers his feet). */
 function legShade(){
  const a=RIG.lit.shaft;if(!heroDrawn||a<=.01||!HC||covered(hx,hy-8))return;const s=heroScale(),K=HK,W=HC.width,H=HC.height;
  RX.setTransform(1,0,0,1,0,0);RX.globalAlpha=1;RX.globalCompositeOperation='copy';RX.drawImage(HC,0,0);
  const g=RX.createLinearGradient(0,(OY-62)*K,0,(OY-4)*K);g.addColorStop(0,rgba(PAL.ink0,0));g.addColorStop(.45,rgba(PAL.ink0,.7));g.addColorStop(1,rgba(PAL.ink0,1));
  RX.globalCompositeOperation='source-in';RX.fillStyle=g;RX.fillRect(0,0,W,H);RX.globalCompositeOperation='source-over';
  ctx.globalAlpha=Math.min(1,.62*a/(SW.a||a));ctx.drawImage(RC2,hx-OX*s,hy-OY*s,HW*s,HH*s);ctx.globalAlpha=1;
 }
 let lx=0,ly=0;
 function lanternAt(x,y,rot,t,s){
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);
  ctx.strokeStyle=RC.iron;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,3,3.6,Math.PI,0);ctx.stroke();   // bail
  ctx.fillStyle=RC.iron;ctx.fillRect(-4.6,3,9.2,2.8);                                                    // cap
  const tq=RMQ.matches?0:t,g=.82+.18*Math.sin(tq*17.3)*Math.sin(tq*5.1+1);                                // steady under reduced motion
  ctx.fillStyle=css(mixA(PAL.lamp,PAL.lampHi,g-.6));ctx.fillRect(-4.2,5.8,8.4,10.4);                    // glass
  ctx.fillStyle=PAL.lampCore;ctx.fillRect(-1.1,8.6+2*(1-g),2.2,4.8);                                     // flame
  ctx.strokeStyle=RC.ironDk;ctx.lineWidth=1.1;ctx.strokeRect(-4.2,5.8,8.4,10.4);ctx.beginPath();ctx.moveTo(0,5.8);ctx.lineTo(0,16.2);ctx.stroke();
  ctx.fillStyle=RC.ironDk;ctx.fillRect(-5.1,16.2,10.2,2.8);                                              // base
  ctx.restore();
 }
 function npc(t,n){
  if(!n.s.ok)return;
  const k=1+n.br*Math.sin(t*1.75+n.ph);
  ctx.save();ctx.translate(n.x,n.base);ctx.scale(1,k);drawSprite(n.s,0,0);ctx.restore();
 }
 /* ---------- Γ4β the islanders: Kyra-Maria, Nikos, Lefteris — light rigs on the same system as Aris ----------
    Each is drawn per frame as paths into its own small offscreen canvas (local units, feet at 0,0; the scene's npc box),
    lit there with tinted copies of its own alpha (moon rim, the beam's spill on the quay with a ~120 ms falloff, the
    lantern in the cave: warm side / dark far side / unlit back when the lantern is behind), then one drawImage.
    A static rest pose is baked once (n.s) for what needs an alpha mask: the cave's thrown shadows (sc.shadows).
    Idle: Maria breathes slowly, works her komboloi (a bead every ~1.5 s), now and then looks out to sea, turns her head
    to Aris when he is near or while she speaks; Nikos shivers in bursts, rubs his arms, glances at the cave mouth, looks
    at Aris while they talk; Lefteris breathes shallow and uneven, twitches rarely, lifts his head when he speaks or once
    the bag is back. Reduced motion: one static pose (no breath, glance, twitch, drip). Colours: PAL mixes only (§5.1). */
 const DLG=document.getElementById('dlg'),WHO=document.getElementById('who');
 const talking=name=>!DLG.classList.contains('idle')&&WHO.textContent===name;   // this NPC's line is on the dialogue box
 const inTalk=()=>typeof busy!=='undefined'&&busy&&!DLG.classList.contains('idle');
 const nearHero=(n,r)=>cur.scene===S.scene&&Math.abs(hx-n.x)<(r||170)&&Math.abs(hy-n.base)<90;
 const NCOL=(()=>{
  const skin=mixA(mixA(PAL.sand,PAL.stoneDk,.35),PAL.ink2,.3),old=mixA(skin,PAL.stoneDk,.22),boy=mixA(skin,PAL.sea2,.18);
  return {
   m:{dress:css(mixA(PAL.ink2,PAL.ink3,.5)),dressDk:css(mixA(PAL.ink1,PAL.ink2,.55)),fold:css(mixA(PAL.ink0,PAL.ink1,.5)),
    shawl:css(mixA(PAL.ink3,PAL.sea1,.35)),shawlDk:css(mixA(PAL.ink2,PAL.sea0,.4)),fringe:css(mixA(PAL.ink3,PAL.stoneDk,.3)),
    scarf:css(mixA(PAL.ink2,PAL.ink3,.62)),scarfDk:css(mixA(PAL.ink1,PAL.ink2,.45)),skin:css(old),skinDk:css(mixA(old,PAL.ink1,.5)),line:css(mixA(old,PAL.ink0,.72)),
    cane:css(mixA(PAL.bronzeDeep,PAL.ink2,.35)),bead:css(mixA(PAL.bronzeDk,PAL.ink2,.62)),beadHi:css(mixA(PAL.gold,PAL.ink3,.6)),cord:css(mixA(PAL.ink3,PAL.stoneDk,.3)),shoe:PAL.ink0},
   n:{vest:css(mixA(PAL.bronzeDk,PAL.ink2,.45)),vestDk:css(mixA(PAL.bronzeDeep,PAL.ink1,.4)),vestHi:css(mixA(PAL.bronze,PAL.ink3,.55)),strap:css(mixA(PAL.ink1,PAL.ink2,.5)),
    shirt:css(mixA(PAL.sea1,PAL.ink3,.4)),shirtDk:css(mixA(PAL.sea0,PAL.ink1,.5)),trou:css(mixA(PAL.ink2,PAL.sea0,.35)),trouFar:css(mixA(PAL.ink1,PAL.sea0,.3)),
    skin:css(boy),skinDk:css(mixA(boy,PAL.ink1,.5)),line:css(mixA(boy,PAL.ink0,.75)),hair:PAL.ink1,hairHi:css(mixA(PAL.sea2,PAL.ink3,.45)),shoe:PAL.ink0},
   l:{wrap:css(mixA(PAL.ink2,PAL.ink3,.4)),wrapDk:css(mixA(PAL.ink1,PAL.ink2,.45)),jacket:css(mixA(PAL.sea1,PAL.sea2,.4)),jacketDk:css(mixA(PAL.sea0,PAL.ink1,.4)),jacketHi:css(mixA(PAL.sea2,PAL.ink3,.25)),
    hood:css(mixA(PAL.sea1,PAL.ink3,.45)),hoodDk:css(mixA(PAL.ink1,PAL.sea0,.5)),skin:css(mixA(skin,PAL.ink2,.3)),skinDk:css(mixA(skin,PAL.ink1,.62)),hair:css(mixA(PAL.ink3,PAL.stoneDk,.35))},
   /* Ε4 Markos: four months under a strip light — skin gone grey, a cardigan that was once expensive, a shirt slept in; ΑΡΓΟΣ's
      shapes in a human body (§5.5): square shoulders, rectangular glasses */
   k:{skin:css(mixA(mixA(PAL.stone,PAL.stoneDk,.55),PAL.ink2,.28)),skinDk:css(mixA(mixA(PAL.stoneDk,PAL.ink2,.5),PAL.ink1,.3)),line:css(mixA(PAL.stoneDk,PAL.ink0,.75)),
    stub:css(mixA(PAL.ink2,PAL.stoneDk,.25)),hair:css(mixA(PAL.ink3,PAL.stoneDk,.3)),hairHi:css(mixA(PAL.stoneDk,PAL.moonDk,.3)),
    shirt:css(mixA(PAL.stone,PAL.ink3,.62)),shirtDk:css(mixA(PAL.stoneDk,PAL.ink2,.6)),card:css(mixA(PAL.ink3,PAL.sea1,.45)),cardDk:css(mixA(PAL.ink1,PAL.sea0,.5)),cardHi:css(mixA(PAL.sea2,PAL.ink3,.5)),
    trou:css(mixA(PAL.ink2,PAL.slate,.5)),trouFar:css(mixA(PAL.ink1,PAL.slate,.4)),sock:css(mixA(PAL.ink2,PAL.stoneDk,.2)),glass:css(mixA(PAL.ink0,PAL.slate,.3)),
    watch:PAL.ink0,pulse:PAL.sea3},
   grey:css(mixA(PAL.stoneDk,PAL.ink3,.5))};
 })();
 const NPR=new Map(),NPCD={probe:false,hide:null};   // rig state per NPC (kept across builds); tests: probe (pose checksums), hide
 const POSE={},DRAW={};
 /* a turn toward a target yaw: humans turn in ~120 ms (§5.5); Maria is old and slower */
 const turnTo=(R,yawT,chinT,dt,tau)=>{const a=1-Math.exp(-dt/tau);R.yaw+=(yawT-R.yaw)*a;R.chin+=(chinT-R.chin)*a};
 /* a glance: seeded timer, eased in, held, eased out; returns 0..1 */
 function glance(R,t,can,gap,hold){
  if(!R.glAt)R.glAt=t+gap[0]*.6+R.rs()*gap[1];
  if(R.glT<0&&t>=R.glAt){if(can)R.glT=t;else R.glAt=t+1.5}
  if(R.glT<0)return 0;const u=t-R.glT,g=u<.5?ease(u/.5):u<.5+hold?1:ease(1-(u-.5-hold)/.6);
  if(u>=1.1+hold){R.glT=-1;R.glAt=t+gap[0]+R.rs()*gap[1];return 0}return g;
 }
 POSE.maria=(n,t,dt,rm)=>{
  const R=n.R,tt=rm?0:t,br=rm?0:Math.sin(tt*TAU/5.2),sw=rm?0:Math.sin(tt*TAU/11.3);
  let yawT=-.35,chinT=0;   // eyes down to the cord in her fingers, turned a little to the sea side
  if(rm){R.yaw=yawT;R.chin=chinT}
  else{const att=talking('Κυρα-Μαρία')||(inTalk()&&nearHero(n,240))||nearHero(n,150);
   const g=glance(R,t,!att,[10,7],2.6);
   if(att){yawT=.8*(hx>=n.x?1:-1);chinT=.2}
   yawT=yawT*(1-g)-g;chinT=chinT*(1-g)+.9*g;   // out to sea: profile to the left, chin up
   turnTo(R,yawT,chinT,dt,.3)}
  const kb=tt/1.5,kf=kb-Math.floor(kb);
  return {br,sw,yaw:R.yaw,chin:R.chin,kb:Math.floor(kb)+ease(Math.min(1,kf/.3)),thumb:rm?0:(kf<.3?Math.sin(kf/.3*Math.PI):0),hw:15,cx:0,h:100};
 };
 DRAW.maria=(c,P)=>{
  const C=NCOL.m,b=P.br*.5,s=P.sw*.35,sy=-75+b,lean=-3+s;
  c.lineCap='round';c.lineJoin='round';
  // the cane, planted ahead of her on the sea side
  c.strokeStyle=C.cane;c.lineWidth=2.1;c.beginPath();c.moveTo(-21,-.5);c.lineTo(-17.5+s*.3,-50);c.quadraticCurveTo(-17+s*.3,-55.5,-12.5+s*.3,-54.5);c.stroke();
  // the skirt: a wide bell to the ground (§5.5: a triangle, base down — rooted), its far side in her own shade
  c.fillStyle=C.dress;c.beginPath();c.moveTo(-8.5+s,-60);c.quadraticCurveTo(-13.5,-33,-18.5,-2);c.quadraticCurveTo(-1,1.6,17.5,-2);c.quadraticCurveTo(12,-34,9+s,-60);c.closePath();c.fill();
  c.fillStyle=C.dressDk;c.beginPath();c.moveTo(1.5+s,-59);c.quadraticCurveTo(4.5,-30,8,-.4);c.quadraticCurveTo(14,-.8,17.5,-2);c.quadraticCurveTo(12,-34,9+s,-60);c.closePath();c.fill();
  c.strokeStyle=C.fold;c.lineWidth=1;c.beginPath();c.moveTo(-3.5+s,-57);c.quadraticCurveTo(-7,-30,-9.5,-1);c.moveTo(-9+s,-50);c.quadraticCurveTo(-12,-28,-15,-2);c.moveTo(5+s,-54);c.quadraticCurveTo(6.5,-26,11,-1.2);c.stroke();
  c.fillStyle=C.shoe;c.beginPath();c.ellipse(-9,-.6,4.2,1.6,0,0,TAU);c.fill();c.beginPath();c.ellipse(2.5,-.4,3.6,1.4,0,0,TAU);c.fill();
  // the bodice, stooped forward over the cane
  c.fillStyle=C.dress;c.beginPath();c.moveTo(-8.5+s,-60);c.quadraticCurveTo(-12.5+lean*.5,-67,-12+lean,sy+1.5);c.quadraticCurveTo(-1+lean,sy-3.5,9+lean*.6,sy+.5);c.quadraticCurveTo(11.5,-67,9+s,-60);c.closePath();c.fill();
  // the far arm, down to the cane's crook
  limb(c,[[-10+lean,sy+3],[-15+s*.6,-63],[-13.5+s*.3,-55.5]],4.6,3.4,C.dressDk);
  c.fillStyle=C.skinDk;c.beginPath();c.ellipse(-12.8+s*.3,-54.6,2.1,1.7,0,0,TAU);c.fill();
  // the shawl: over both shoulders, its point down her back, its ends gathered in her near hand at the chest
  const hx2=-3.5+lean*.6,hy2=-62+b*.6;
  c.fillStyle=C.shawl;c.beginPath();c.moveTo(-13+lean,sy+2);c.quadraticCurveTo(-3+lean,sy-5.5,10.5+lean*.6,sy-1);c.quadraticCurveTo(16+s*.5,-64,14.5+s,-51.5);
  c.lineTo(11.5+s,-46.5);c.quadraticCurveTo(6,-51,hx2+2.5,hy2+1.5);c.quadraticCurveTo(-7+lean,-66,-13+lean,sy+2);c.closePath();c.fill();
  c.fillStyle=C.shawlDk;c.beginPath();c.moveTo(4+lean*.6,sy-2.4);c.quadraticCurveTo(13+s*.5,-66,14.5+s,-51.5);c.lineTo(11.5+s,-46.5);c.quadraticCurveTo(9,-58,4+lean*.6,sy-2.4);c.fill();
  c.strokeStyle=C.fringe;c.lineWidth=.55;c.beginPath();
  for(let i=0;i<9;i++){const u=i/8,px=14.5+s+(hx2+2.5-14.5-s)*u,py=-51.5+(hy2+1.5+51.5)*u+(u<.35?u*12:4.2*(1-(u-.35)/.65));c.moveTo(px,py);c.lineTo(px-.4,py+2.6)}c.stroke();
  // her near hand at the chest, and the komboloi hanging from it: a bead slides through her fingers
  c.strokeStyle=C.cord;c.lineWidth=.4;c.beginPath();c.ellipse(hx2+.4,hy2+5.4,1.8,4,0,0,TAU);c.stroke();
  c.beginPath();c.moveTo(hx2+.4,hy2+9.4);c.lineTo(hx2+.5,hy2+12.2);c.stroke();
  for(let i=0;i<11;i++){const u=((i+P.kb)/11)%1,a=u*TAU,bx=hx2+.4+1.8*Math.sin(a),by=hy2+5.4-4*Math.cos(a);
   c.fillStyle=C.bead;c.beginPath();c.arc(bx,by,.62,0,TAU);c.fill();if(i%3===0){c.fillStyle=C.beadHi;c.fillRect(bx-.45,by-.5,.4,.4)}}
  c.fillStyle=C.bead;c.fillRect(hx2,hy2+11.8,.9,2);   // the tassel
  c.fillStyle=C.skin;c.beginPath();c.ellipse(hx2,hy2,2.6,2.1,-.3,0,TAU);c.fill();
  c.fillStyle=C.skinDk;c.beginPath();c.ellipse(hx2+1.2,hy2+1+P.thumb*1.3,1.1,.9,0,0,TAU);c.fill();   // the thumb, pushing a bead down
  // the head, forward of the shoulders (stooped), in a black headscarf tied at the nape
  const Y=P.yaw,ay=Math.abs(Y),h0=-6+lean+Y*.6,v0=sy-9.5-P.chin*.8;
  c.fillStyle=C.scarfDk;c.beginPath();c.moveTo(h0-Y*5,v0+3);c.quadraticCurveTo(h0-Y*8.5-1,v0+9,h0-Y*6.5-1,v0+14);c.lineTo(h0-Y*3,v0+11);c.closePath();c.fill();
  c.fillStyle=C.scarf;c.beginPath();c.ellipse(h0,v0,8.2,9.2,0,0,TAU);c.fill();
  const fx=h0+Y*3.3,fy=v0+1.8-P.chin*.7,fw=4.5*(1-.32*ay);
  c.fillStyle=C.skinDk;c.beginPath();c.ellipse(fx,fy,fw,5.7,Y*.12,0,TAU);c.fill();
  c.fillStyle=C.skin;c.beginPath();c.ellipse(fx+Y*.9-.5,fy-.3,fw*.72,4.9,Y*.12,0,TAU);c.fill();
  c.beginPath();c.moveTo(fx+Y*fw*.5,fy-2.4);c.lineTo(fx+Y*(fw+1.7)+(Y>=0?0:-.2),fy+1);c.lineTo(fx+Y*fw*.6,fy+1.6);c.closePath();c.fill();   // the nose
  c.strokeStyle=C.line;c.lineWidth=.6;c.beginPath();c.moveTo(fx+Y*1.6-1.6,fy-1.2);c.lineTo(fx+Y*1.6-.2,fy-1);c.moveTo(fx+Y*1.6+1.1,fy-1);c.lineTo(fx+Y*1.6+2.2,fy-1.3);   // eyes, lowered
  c.moveTo(fx+Y*1.2-1.4,fy+3.1);c.lineTo(fx+Y*1.2+1.4,fy+3.3);c.moveTo(fx+Y*.8-2.6,fy+1.4);c.quadraticCurveTo(fx+Y*.8-2.8,fy+3,fx+Y*.8-2,fy+4.3);c.stroke();   // a set mouth, a fold of the cheek
  // the scarf's brim, pulled low over the brow; its edge closing under the chin
  c.fillStyle=C.scarf;c.beginPath();c.moveTo(h0-8.2,v0+.5);c.quadraticCurveTo(fx-Y*.5,fy-11+P.chin*.4,h0+8.2,v0+.5);c.quadraticCurveTo(fx,fy-5.6,h0-8.2,v0+.5);c.fill();
  c.strokeStyle=C.scarfDk;c.lineWidth=1.2;c.beginPath();c.moveTo(fx-fw-.6,fy+3);c.quadraticCurveTo(fx,fy+7.6,fx+fw+.6,fy+3);c.stroke();
 };
 POSE.nikos=(n,t,dt,rm)=>{
  const R=n.R,tt=rm?0:t,br=rm?0:Math.sin(tt*TAU/3.1);
  const env=rm?0:Math.max(0,.65*Math.sin(tt*.83)+.45*Math.sin(tt*.31+1.2)),sh=rm?0:(Math.sin(tt*71)+Math.sin(tt*53+1))*.3*env;   // shivering, in bursts
  const rub=rm?0:Math.sin(tt*TAU/1.2)*(.35+.65*Math.max(0,Math.sin(tt*.57+2)));
  let yawT=-.15,chinT=-.5;   // head down, into his shoulders
  if(rm){R.yaw=yawT;R.chin=chinT}
  else{const att=talking('Νίκος')||(inTalk()&&nearHero(n,240))||nearHero(n,110);
   const g=glance(R,t,!att,[6,5],1.3);
   if(att){yawT=.85*(hx>=n.x?1:-1);chinT=-.1}
   yawT=yawT*(1-g)+g;chinT=chinT*(1-g)+.35*g;   // a look at the cave mouth (right), as if a boat might come
   turnTo(R,yawT,chinT,dt,.12)}
  const dp=rm?-1:(tt%2.3)/2.3;
  return {br,sh,rub,yaw:R.yaw,chin:R.chin,drop:dp,hw:12,cx:0,h:72};
 };
 DRAW.nikos=(c,P)=>{
  const C=NCOL.n,b=P.br*.5,sx=P.sh;
  c.lineCap='round';c.lineJoin='round';
  // legs: knees in, feet apart (cold), the trousers dark with water
  limb(c,[[-4,-31],[-2.6,-15.5],[-6.4,-3.2]],6.6,4.6,C.trouFar);
  limb(c,[[4.2,-31],[2.4,-15.5],[6,-3.2]],6.8,4.8,C.trou);
  c.fillStyle=C.shoe;c.beginPath();c.ellipse(-7.6,-1.6,4.2,1.9,0,0,TAU);c.fill();c.beginPath();c.ellipse(7.2,-1.6,4.2,1.9,0,0,TAU);c.fill();
  c.save();c.translate(sx,0);
  c.fillStyle=C.shirtDk;c.beginPath();c.moveTo(-9.5,-35);c.lineTo(9.5,-35);c.lineTo(9,-27.5);c.quadraticCurveTo(0,-25.5,-9,-27.5);c.closePath();c.fill();   // the wet shirt below the vest
  limb(c,[[-9,-49+b],[-11,-38+b*.5]],5.4,4.8,C.shirtDk);   // far upper arm
  limb(c,[[9,-49+b],[11,-38+b*.5]],5.4,4.8,C.shirt);       // near upper arm
  // the life vest (bronze: the one warm thing on him, §5.5): its collar pad behind the neck, two quilted panels, a strap
  c.fillStyle=C.vestDk;c.beginPath();c.ellipse(0,-52.5+b,8.6,3.4,0,0,TAU);c.fill();
  c.fillStyle=C.vest;c.beginPath();c.moveTo(-10.5,-51+b);c.quadraticCurveTo(-13,-40,-11,-28.5);c.quadraticCurveTo(0,-26,11,-28.5);c.quadraticCurveTo(13,-40,10.5,-51+b);
  c.quadraticCurveTo(6.5,-54+b,3.4,-50+b);c.lineTo(-3.4,-50+b);c.quadraticCurveTo(-6.5,-54+b,-10.5,-51+b);c.closePath();c.fill();
  c.strokeStyle=C.vestDk;c.lineWidth=.9;c.beginPath();c.moveTo(0,-50+b);c.lineTo(0,-27);c.moveTo(-11.6,-44+b*.6);c.quadraticCurveTo(-6,-43+b*.6,-1,-44+b*.6);c.moveTo(1,-44+b*.6);c.quadraticCurveTo(6,-43+b*.6,11.6,-44+b*.6);c.stroke();
  c.strokeStyle=C.vestHi;c.lineWidth=.6;c.globalAlpha=.7;c.beginPath();c.moveTo(-10.3,-50+b);c.quadraticCurveTo(-12.4,-40,-10.6,-30);c.stroke();c.globalAlpha=1;
  c.fillStyle=C.strap;c.fillRect(-11.5,-34.6,23,2.3);c.fillStyle=C.vestHi;c.fillRect(-1.4,-35,2.8,3);
  // arms crossed, hands rubbing the opposite upper arms
  limb(c,[[-11,-38+b*.5],[-1,-40.5],[7.6,-45.5+P.rub*2.2]],4.6,4,C.shirtDk);
  c.fillStyle=C.skinDk;c.beginPath();c.ellipse(8.2,-45.8+P.rub*2.2,2.3,1.8,.4,0,TAU);c.fill();
  limb(c,[[11,-38+b*.5],[0,-42],[-7.6,-46.4-P.rub*2.2]],4.8,4.2,C.shirt);
  c.fillStyle=C.skin;c.beginPath();c.ellipse(-8.2,-46.6-P.rub*2.2,2.4,1.9,-.4,0,TAU);c.fill();
  // the head (a child's: large), sunk between the shoulders; hair plastered flat by the sea
  const Y=P.yaw,ay=Math.abs(Y),h0=.6+Y*.8,v0=-61.5+b*.6-P.chin*1.4;
  c.fillStyle=C.skinDk;c.fillRect(-2.6,v0+6,5.2,5);
  c.beginPath();c.ellipse(h0,v0,8.4,9.2,0,0,TAU);c.fill();
  const fx=h0+Y*3.1,fy=v0+1.4-P.chin*.9,fw=5.2*(1-.3*ay);
  c.fillStyle=C.skin;c.beginPath();c.ellipse(fx+Y*.7-.4,fy,fw*.78,6,Y*.1,0,TAU);c.fill();
  c.beginPath();c.moveTo(fx+Y*fw*.45,fy-1.2);c.lineTo(fx+Y*(fw+1.1),fy+1.6);c.lineTo(fx+Y*fw*.55,fy+2.3);c.closePath();c.fill();
  c.fillStyle=C.skinDk;c.beginPath();c.ellipse(h0-Y*5.2,v0+1.4,1.2*ay+.4,2,0,0,TAU);c.fill();   // the ear, away from the face
  c.fillStyle=C.line;c.beginPath();c.ellipse(fx+Y*1.8-1.9,fy-.9,.95,.8,0,0,TAU);c.ellipse(fx+Y*1.8+2,fy-.9,.95*(1-.4*Math.max(0,-Y)),.8,0,0,TAU);c.fill();   // big dark eyes
  c.strokeStyle=C.line;c.lineWidth=.55;c.beginPath();c.moveTo(fx+Y*1.3-1.3,fy+3.6);c.lineTo(fx+Y*1.3+1.3,fy+3.5);c.stroke();
  c.fillStyle=C.hair;c.beginPath();c.moveTo(h0-8.7,v0+2.5);c.quadraticCurveTo(h0-9.4,v0-9.8,h0+.2,v0-10);c.quadraticCurveTo(h0+8.8,v0-9.6,h0+8.8,v0-1);
  for(let i=0;i<6;i++){const u=i/5,px=h0+8.6-u*14,dy=(i%2?1.2:3.6)+Y*u*.6;c.lineTo(px,v0-3.4+dy);c.lineTo(px-1.4,v0-4.6)}   // wet strands stuck to the brow
  c.lineTo(h0-8.7,v0+2.5);c.closePath();c.fill();
  c.strokeStyle=C.hairHi;c.lineWidth=.5;c.globalAlpha=.55;c.beginPath();c.moveTo(h0-6.5,v0-6.5);c.quadraticCurveTo(h0-1,v0-10.2,h0+5,v0-8);c.stroke();c.globalAlpha=1;
  if(P.drop>=0){const u=P.drop;if(u<.55){c.fillStyle=PAL.moonDk;c.globalAlpha=.5+.4*u;c.beginPath();c.ellipse(h0+4.6,v0-.6+u*2,.55,.6+u*.9,0,0,TAU);c.fill()}
   else{const v=(u-.55)/.45;c.fillStyle=PAL.moonDk;c.globalAlpha=.8*(1-v);c.fillRect(h0+4.3,v0+1+v*v*30,.8,1.8)}c.globalAlpha=1}   // a drop from his hair
  c.restore();
 };
 POSE.lefteris=(n,t,dt,rm)=>{
  const R=n.R,tt=rm?0:t;
  const p=tt*TAU/4.4,br=rm?.3:Math.max(0,(.5+.5*Math.sin(p))*(.7+.3*Math.sin(tt*.47))-.12*Math.max(0,Math.sin(tt*.19+.8)));   // shallow, uneven, with long pauses
  let tw=0;if(!rm){if(!R.twAt)R.twAt=t+6+R.rs()*8;if(t>=R.twAt){R.twT=t;R.twAt=t+9+R.rs()*9}const u=t-R.twT;tw=u>=0&&u<.24?Math.sin(u/.24*Math.PI)*(u<.12?1:.6):0}
  const awake=talking('Λευτέρης')||!!(S&&S.f.bagGiven);
  R.up=rm?(awake?1:0):R.up+((awake?1:0)-R.up)*(1-Math.exp(-dt/.6));
  return {br,tw,up:R.up,hw:70,cx:62,h:24};
 };
 DRAW.lefteris=(c,P)=>{
  const C=NCOL.l,b=P.br,up=P.up,tw=P.tw,ch=-19.5-b*1.3-up*1.2;
  c.lineCap='round';c.lineJoin='round';
  // the legs under the wrap: a long low mound tapering to the feet
  c.fillStyle=C.wrapDk;c.beginPath();c.moveTo(52,.5);c.quadraticCurveTo(60,-15,86,-13.5);c.quadraticCurveTo(114,-12,132,-8);c.quadraticCurveTo(145,-6,143,.5);c.closePath();c.fill();
  c.fillStyle=C.wrap;c.beginPath();c.ellipse(136,-6.2,4.6,4,-.3,0,TAU);c.fill();
  // the chest: it rises with each breath
  c.beginPath();c.moveTo(2,.5);c.quadraticCurveTo(-1,-13,10,-17.5);c.quadraticCurveTo(22,ch-1,38,ch);c.quadraticCurveTo(56,ch+1,66,-14);c.quadraticCurveTo(72,-6,70,.5);c.closePath();c.fill();
  // Nikos's jacket over him, from the shoulder to the knees
  c.fillStyle=C.jacket;c.beginPath();c.moveTo(11,-16.5-up);c.quadraticCurveTo(24,ch-.6,40,ch-.2);c.quadraticCurveTo(60,ch+.8,80,-14.6);c.quadraticCurveTo(99,-13.2,104,-9);c.lineTo(104.5,.5);c.lineTo(12,.5);c.quadraticCurveTo(6,-8,11,-16.5-up);c.closePath();c.fill();
  c.strokeStyle=C.jacketDk;c.lineWidth=1.3;c.beginPath();c.moveTo(27,ch+1.4);c.quadraticCurveTo(31,-9,27,0);c.moveTo(52,ch+1.6);c.quadraticCurveTo(58,-8,54,0);c.moveTo(78,-13.4);c.quadraticCurveTo(84,-6,82,0);c.stroke();
  c.strokeStyle=C.jacketHi;c.lineWidth=.7;c.globalAlpha=.6;c.beginPath();c.moveTo(13,-17-up);c.quadraticCurveTo(24,ch-.9,40,ch-.5);c.quadraticCurveTo(60,ch+.5,80,-15);c.stroke();c.globalAlpha=1;
  c.fillStyle=C.jacketDk;c.fillRect(102,-9.5,3,10);   // the jacket's hem
  // the shoulder, rounded, at the head end (the twitch runs through it)
  c.fillStyle=C.jacket;c.beginPath();c.ellipse(13.5+tw*.6,-12.5-up*1.4-tw*.9,7.4,6.8,-.25,0,TAU);c.fill();
  c.strokeStyle=C.jacketHi;c.lineWidth=.6;c.globalAlpha=.5;c.beginPath();c.ellipse(13.5+tw*.6,-12.5-up*1.4-tw*.9,7.4,6.8,-.25,3.6,5.4);c.stroke();c.globalAlpha=1;
  // the head in a round hood, face to the vault; raised a little when he wakes to speak
  c.save();c.translate(7,-8);c.rotate(-.3*up-tw*.03);c.translate(-7,8);
  c.fillStyle=C.hoodDk;c.beginPath();c.ellipse(-5.5,-9,11.4,10.6,-.15,0,TAU);c.fill();
  c.fillStyle=C.hood;c.beginPath();c.ellipse(-6,-9.6,10.4,9.8,-.15,0,TAU);c.fill();
  c.fillStyle=C.skinDk;c.beginPath();c.ellipse(-6.4,-11,6.8,6.2,-.2,0,TAU);c.fill();
  // the profile against the hood's opening: brow, nose, mouth, chin — eyes closed
  c.fillStyle=C.skin;c.beginPath();c.moveTo(-12.4,-12.6);c.quadraticCurveTo(-12.2,-16.2,-10.2,-16.6);c.lineTo(-8.6,-19.4);c.lineTo(-7.1,-17.1);c.quadraticCurveTo(-5.3,-16.9,-4.6,-16.2);
  c.quadraticCurveTo(-3.2,-15.9,-2,-14.2);c.lineTo(-2.4,-10.6);c.quadraticCurveTo(-7.5,-9,-12.4,-12.6);c.closePath();c.fill();
  c.strokeStyle=C.skinDk;c.lineWidth=.6;c.beginPath();c.moveTo(-11.2,-14.6);c.quadraticCurveTo(-10.2,-14,-9.2,-14.7);c.moveTo(-5.6,-14.6);c.lineTo(-3.8,-14.4);c.stroke();
  c.strokeStyle=C.hair;c.lineWidth=.6;c.globalAlpha=.55;c.beginPath();c.moveTo(-4.4,-13.6);c.lineTo(-2.4,-12.2);c.moveTo(-5.2,-12.6);c.lineTo(-3.4,-11.2);c.stroke();c.globalAlpha=1;   // grey stubble
  c.strokeStyle=C.hoodDk;c.lineWidth=1.6;c.beginPath();c.ellipse(-6,-9.6,10.4,9.8,-.15,3.5,6.1);c.stroke();   // the hood's rim
  // a faint cold rim on the hood's crown and along the brow and nose, so the shape reads as a head (no body detail)
  c.strokeStyle=PAL.moonDk;c.lineWidth=.6;c.globalAlpha=.32;c.beginPath();c.ellipse(-6,-9.6,10.8,10.2,-.15,3.75,4.9);c.stroke();
  c.beginPath();c.moveTo(-12.2,-13.2);c.quadraticCurveTo(-12,-16.4,-10.2,-16.9);c.lineTo(-8.6,-19.6);c.stroke();c.globalAlpha=1;
  c.restore();
 };
 /* Ζ8α the café (SCENARIO Κ1.Α, Κ2.Σ12, Κ2.Α): Nikos on the couch by the stove, wrapped to the ears in a grey wool blanket (no red
    in here: §10.9) — awake he shivers in bursts, looks at the window (the light), glances at the stove, turns to Aris when he is near
    or speaks; his palm stays shut under the blanket. Asleep (2.Α and after): head back against the wall, slow breath, the palm OPEN
    on his knee at last. Lefteris on the chair beside the stove, turned to it: a blanket on his shoulders, a cloth tied round his head,
    the cup in both hands; he lifts his head to Aris when he speaks. Reduced motion: one still pose each. */
 let NKC0=null;const nkC=()=>NKC0||(NKC0={wool:css(mixA(mixA(PAL.sand,PAL.bronzeDk,.3),PAL.ink2,.3)),woolDk:css(mixA(PAL.bronzeDeep,PAL.ink1,.35)),woolHi:css(mixA(PAL.gold,PAL.ink3,.55)),stripe:css(mixA(PAL.stone,PAL.sand,.5)),...NCOL.n});   // a sheep's-wool blanket: warm grey-brown
 POSE.nikosSit=(n,t,dt,rm)=>{
  const R=n.R,tt=rm?0:t,want=!n.down&&typeof cfNsleep==='function'&&cfNsleep()&&S.scene==='cafe'?1:0;
  R.sl=rm||R.sl==null?want:R.sl+(want-R.sl)*(1-Math.exp(-dt/1.4));
  const br=rm?0:Math.sin(tt*TAU/(3.1+1.8*R.sl));
  const env=rm?0:(1-R.sl)*Math.max(0,.55*Math.sin(tt*.83)+.4*Math.sin(tt*.31+1.2)),sh=rm?0:(Math.sin(tt*71)+Math.sin(tt*53+1))*.25*env;
  let yawT=.55,chinT=-.2;   // to the window: the light out there
  if(n.down){yawT=-.2;chinT=-1.6}   // Ζ8β: harsh — he does not lift his head (no glance, no turn to Aris)
  if(rm){R.yaw=R.sl>.5?-.35:yawT;R.chin=R.sl>.5?.6:chinT}
  else if(n.down)turnTo(R,yawT,chinT,dt,.6);
  else{if(R.sl>.5){yawT=-.35;chinT=.6}
   else{const att=talking('Νίκος')||(inTalk()&&nearHero(n,260))||nearHero(n,120),g=glance(R,t,!att,[7,6],1.6);
    if(att){yawT=.85*(hx>=n.x?1:-1);chinT=-.05}yawT=yawT*(1-g)-.75*g;chinT=chinT*(1-g)-.35*g}   // a glance at the stove's slits
   turnTo(R,yawT,chinT,dt,R.sl>.5?1.2:.14)}
  return {br,sh,yaw:R.yaw,chin:R.chin,sl:R.sl,hw:18,cx:0,h:58};
 };
 DRAW.nikosSit=(c,P)=>{   /* curled up on the couch's seat (feet at 0,0 = the seat): knees drawn up under the blanket, chin over them */
  const C=nkC(),b=P.br*(.55+.8*P.sl),sl=P.sl,sx=P.sh;   /* Ζ9β2: asleep, the slow breath lifts the blanket visibly */
  c.lineCap='round';c.lineJoin='round';
  c.save();c.translate(sx,0);
  // the shoes on the seat, peeping out under the blanket's fringe
  c.fillStyle=C.shoe;c.beginPath();c.ellipse(-6.5,-1.6,4.2,1.9,0,0,TAU);c.fill();c.beginPath();c.ellipse(6.8,-1.6,4.2,1.9,0,0,TAU);c.fill();
  c.fillStyle=C.trou;c.fillRect(-9,-6,5,4);c.fillRect(4.4,-6,5,4);
  // the blanket: one warm mound from the shoulders over the drawn-up knees to the seat; its far side in its own shade
  c.fillStyle=C.woolDk;c.beginPath();c.moveTo(-18,-3);c.quadraticCurveTo(-22,-22,-16,-36+b);c.quadraticCurveTo(-8,-44+b,0,-43+b);c.quadraticCurveTo(10,-44+b,16,-36+b);c.quadraticCurveTo(22,-22,18,-3);c.quadraticCurveTo(0,0,-18,-3);c.closePath();c.fill();
  c.fillStyle=C.wool;c.beginPath();c.moveTo(-15,-4);c.quadraticCurveTo(-18,-22,-13,-34+b);c.quadraticCurveTo(-6,-41+b,1,-40+b);c.quadraticCurveTo(9,-41+b,13,-34+b);c.quadraticCurveTo(16,-20,14,-4);c.quadraticCurveTo(0,-1.5,-15,-4);c.closePath();c.fill();
  // the knees under it: two soft rounds, lit on top
  c.fillStyle=C.wool;c.beginPath();c.ellipse(-5.2,-30+b*.6,6.4,5,0,0,TAU);c.ellipse(5.4,-30+b*.6,6.4,5,0,0,TAU);c.fill();
  c.strokeStyle=C.woolHi;c.lineWidth=.8;c.globalAlpha=.6;c.beginPath();c.ellipse(-5.2,-30+b*.6,6.4,5,0,3.5,5.6);c.ellipse(5.4,-30+b*.6,6.4,5,0,3.8,5.9);c.stroke();c.globalAlpha=1;
  c.strokeStyle=C.woolDk;c.lineWidth=.9;c.beginPath();c.moveTo(0,-26);c.quadraticCurveTo(-1,-15,.5,-4);c.moveTo(-10,-24);c.quadraticCurveTo(-12,-14,-11,-4);c.moveTo(10,-24);c.quadraticCurveTo(11.5,-14,10.5,-4);c.stroke();   // its folds
  c.strokeStyle=C.stripe;c.lineWidth=.6;c.globalAlpha=.55;c.beginPath();for(let i=0;i<11;i++){const x=-14+i*2.8;c.moveTo(x,-3.6);c.lineTo(x-.3,-1)}c.stroke();c.globalAlpha=1;   // the fringe
  // the life vest's collar, bronze, at his throat (§5.5: the one warm thing on him)
  c.fillStyle=C.vest;c.beginPath();c.ellipse(0,-41+b,6.4,2.4,0,0,TAU);c.fill();
  if(sl>.5){   // asleep: one hand out of the blanket, open on his knee — the palm, at last
   c.fillStyle=C.skin;c.beginPath();c.ellipse(5.6,-35.4+b*.6,3.8,2.1,-.2,0,TAU);c.fill();c.strokeStyle=C.line;c.lineWidth=.5;c.beginPath();
   for(let i=0;i<4;i++){c.moveTo(8.2-i*1.4,-36.4+b*.6);c.lineTo(10.2-i*1.1,-37.8+b*.6+i*.2)}c.stroke();c.fillStyle=C.skinDk;c.beginPath();c.ellipse(5,-35+b*.6,1.6,.8,0,0,TAU);c.fill()}
  else{c.fillStyle=C.skinDk;c.beginPath();c.ellipse(-1.6,-36.4+b*.6,2.6,2.1,0,0,TAU);c.fill();c.fillStyle=C.skin;c.beginPath();c.ellipse(-2,-36.9+b*.6,1.6,1.2,0,0,TAU);c.fill()}   // awake: a fist holding it shut at his chin
  // the head (a child's: large), awake turned to the light; asleep tipped back and aside against the wall
  c.save();c.translate(0,-42+b);c.rotate(sl*-.68);c.translate(-1.2*sl,42-b+2.2*sl);   /* Ζ8β (Reviewer Ζ8α note 3): asleep, the head tips further back; Ζ9β2: and sinks onto the shoulder, against the wall */
  const Y=P.yaw,ay=Math.abs(Y),h0=.4+Y*.8,v0=-51+b*.6-P.chin*1.2;
  if(sl>.5){c.fillStyle=C.wool;c.beginPath();c.ellipse(h0+.6,v0+9.6,10.6,3.6,0,0,TAU);c.fill();   /* Ζ8β: asleep — the blanket up to the chin (Ζ9β2: under it, not over the face) */
   c.strokeStyle=C.woolHi;c.lineWidth=.7;c.globalAlpha=.6;c.beginPath();c.ellipse(h0+.6,v0+9.6,10.6,3.6,0,3.3,6.1);c.stroke();c.globalAlpha=1}
  c.fillStyle=C.skinDk;c.beginPath();c.ellipse(h0,v0,8.4,9.2,0,0,TAU);c.fill();
  const fx=h0+Y*3.1,fy=v0+1.4-P.chin*.9,fw=5.2*(1-.3*ay);
  c.fillStyle=C.skin;c.beginPath();c.ellipse(fx+Y*.7-.4,fy,fw*.78,6,Y*.1,0,TAU);c.fill();
  c.beginPath();c.moveTo(fx+Y*fw*.45,fy-1.2);c.lineTo(fx+Y*(fw+1.1),fy+1.6);c.lineTo(fx+Y*fw*.55,fy+2.3);c.closePath();c.fill();
  if(sl>.5){c.strokeStyle=C.line;c.lineWidth=.6;c.beginPath();c.moveTo(fx+Y*1.8-2.8,fy-.6);c.quadraticCurveTo(fx+Y*1.8-1.9,fy+.2,fx+Y*1.8-1,fy-.6);c.moveTo(fx+Y*1.8+1.1,fy-.6);c.quadraticCurveTo(fx+Y*1.8+2,fy+.2,fx+Y*1.8+2.9,fy-.6);c.stroke()}   // eyes shut
  else{c.fillStyle=C.line;c.beginPath();c.ellipse(fx+Y*1.8-1.9,fy-.9,.95,.85,0,0,TAU);c.ellipse(fx+Y*1.8+2,fy-.9,.95*(1-.4*Math.max(0,-Y)),.85,0,0,TAU);c.fill()}
  if(sl>.5){c.fillStyle=C.line;c.globalAlpha=.75;c.beginPath();c.ellipse(fx+Y*1.3,fy+3.7,.9,.7+.25*P.br,0,0,TAU);c.fill();c.globalAlpha=1}   // Ζ9β2: asleep, the mouth a little open with the breath
  else{c.strokeStyle=C.line;c.lineWidth=.55;c.beginPath();c.moveTo(fx+Y*1.3-1.3,fy+3.6);c.lineTo(fx+Y*1.3+1.3,fy+3.5);c.stroke()}
  c.fillStyle=C.hair;c.beginPath();c.moveTo(h0-8.7,v0+2.5);c.quadraticCurveTo(h0-9.4,v0-9.8,h0+.2,v0-10);c.quadraticCurveTo(h0+8.8,v0-9.6,h0+8.8,v0-1);
  for(let i=0;i<6;i++){const u=i/5,px=h0+8.6-u*14,dy=(i%2?1.2:3.4)+Y*u*.6;c.lineTo(px,v0-3.6+dy);c.lineTo(px-1.4,v0-4.8)}c.lineTo(h0-8.7,v0+2.5);c.closePath();c.fill();   // drying now: the strands lift
  c.restore();
  // the blanket's edge pulled up over his shoulders behind the head
  c.fillStyle=C.wool;c.beginPath();c.moveTo(-13,-34+b);c.quadraticCurveTo(-16,-47+b,-9,-53+b);c.quadraticCurveTo(-11,-44+b,-6,-40+b);c.closePath();c.fill();
  c.fillStyle=C.woolDk;c.beginPath();c.moveTo(13,-34+b);c.quadraticCurveTo(16,-46+b,10,-52+b);c.quadraticCurveTo(11.5,-43+b,6.5,-40+b);c.closePath();c.fill();
  c.restore();
 };
 /* Ζ9β2 (Κριτής Ζ8α/Ζ8β): Κ2.Α — the call from Syros. From «Ο Λευτέρης παίρνει το ακουστικό» to «Κρατά το ακουστικό λίγο ακόμα» the
    black handset is at his ear in both hands, the cup set down, the head bowed to it (a resumed talk keeps it from where it went on) */
 const lefPhone=()=>{const c=typeof DLC!=='undefined'?DLC:null;if(!c||c.kind!=='say'||c.key!=='cafe:lef'||!S||S.scene!=='cafe')return 0;
  const L=c.lines,a=L.findIndex(l=>/παίρνει το ακουστικό/.test(l[1]||'')),b=L.findIndex(l=>/Κρατά το ακουστικό|σού δίνει το ακουστικό/.test(l[1]||''));   /* Ζ9δ1: Danae asks for Aris — the receiver goes to him */
  return (a<0||c.cur>=a)&&(b<0?a>=0:c.cur<=b)?1:0};
 POSE.lefSit=(n,t,dt,rm)=>{
  const R=n.R,tt=rm?0:t,p=tt*TAU/4.2,br=rm?.3:.5+.5*Math.sin(p),want=lefPhone();
  R.ph=rm||R.ph==null?want:R.ph+(want-R.ph)*(1-Math.exp(-dt/.35));
  let yawT=-.85,chinT=-.15;   // to the stove, in profile; the cup in both hands
  if(want){yawT=-.6;chinT=.55}   // on the phone: the head bowed to the receiver, away from the room
  if(rm){R.yaw=yawT;R.chin=chinT}
  else{const att=!want&&(talking('Λευτέρης')||(inTalk()&&nearHero(n,220)&&talking('Κυρα-Μαρία'))||nearHero(n,90));
   if(att){yawT=hx>=n.x?.55:-.9;chinT=.1}
   turnTo(R,yawT,chinT,dt,.45)}   // a tired man: slower than the boy
  const sip=rm||want?0:Math.max(0,Math.sin(tt*.21+1))**18;   // now and then he lifts the cup
  return {br,yaw:R.yaw,chin:R.chin,sip,ph:R.ph,hw:18,cx:-4,h:80};
 };
 DRAW.lefSit=(c,P)=>{
  const C=NCOL.l,b=P.br*.6,cw=nkC(),Y=P.yaw;
  c.lineCap='round';c.lineJoin='round';
  // the legs: thighs forward to the stove (left), shins down, old sea boots
  limb(c,[[6,-31],[-14,-30],[-16,-4]],9.4,6.6,C.jacketDk);limb(c,[[2,-29],[-20,-27],[-23,-4]],9.8,7,C.jacket);
  c.fillStyle=PAL.ink0;c.beginPath();c.ellipse(-19,-2.2,6,2.4,0,0,TAU);c.fill();c.beginPath();c.ellipse(-26,-2.2,6.2,2.5,0,0,TAU);c.fill();
  // the body, bent forward over the cup; the blanket on his shoulders falls behind him over the chair's back
  c.fillStyle=cw.woolDk;c.beginPath();c.moveTo(12,-70+b);c.quadraticCurveTo(22,-50,18,-30);c.lineTo(6,-30);c.quadraticCurveTo(10,-52,2,-66+b);c.closePath();c.fill();
  c.fillStyle=C.jacket;c.beginPath();c.moveTo(8,-30);c.quadraticCurveTo(-2,-46,-6,-64+b);c.quadraticCurveTo(2,-72+b,12,-68+b);c.quadraticCurveTo(16,-50,14,-30);c.closePath();c.fill();
  c.fillStyle=cw.wool;c.beginPath();c.moveTo(-9,-62+b);c.quadraticCurveTo(0,-74+b,14,-69+b);c.quadraticCurveTo(20,-56,16,-38);c.quadraticCurveTo(12,-50,8,-56+b);c.quadraticCurveTo(0,-60+b,-6,-54+b);c.closePath();c.fill();
  c.strokeStyle=cw.stripe;c.lineWidth=1;c.globalAlpha=.6;c.beginPath();c.moveTo(13,-64+b);c.quadraticCurveTo(18,-52,15,-40);c.stroke();c.globalAlpha=1;
  const ph=P.ph>.5;
  if(!ph){   // the arms to the cup, held low in both hands between his knees
  const cy=-42-P.sip*10+b*.4;
  limb(c,[[-3,-60+b],[-8,-48],[-14,cy+1]],5.4,4.4,C.jacketDk);limb(c,[[6,-60+b],[0,-46],[-11,cy+2]],5.8,4.6,C.jacket);
  c.fillStyle=PAL.paper;c.globalAlpha=.85;c.beginPath();c.moveTo(-17,cy-4);c.lineTo(-10,cy-4);c.lineTo(-10.6,cy+2);c.lineTo(-16.4,cy+2);c.closePath();c.fill();c.globalAlpha=1;
  c.fillStyle=C.skin;c.beginPath();c.ellipse(-12,cy,3,2.4,0,0,TAU);c.fill();c.fillStyle=C.skinDk;c.beginPath();c.ellipse(-16,cy+.6,2.4,2,0,0,TAU);c.fill()}
  else{   // Ζ9β2: the cup set down on the floor by the chair's leg
   c.fillStyle=PAL.paper;c.globalAlpha=.7;c.beginPath();c.moveTo(-34,-6);c.lineTo(-28,-6);c.lineTo(-28.5,-.5);c.lineTo(-33.5,-.5);c.closePath();c.fill();c.globalAlpha=1}
  // the head: profile to the stove, or turned to Aris; the cloth tied round it, its knot and two tails at the back
  const ay=Math.abs(Y),h0=-6+Y*1.2,v0=-77+b*.6-P.chin*1.4;
  c.fillStyle=C.skinDk;c.fillRect(h0-2.6,v0+6,5.4,6);
  c.fillStyle=C.hair;c.beginPath();c.ellipse(h0,v0,8.2,9,0,0,TAU);c.fill();
  const fx=h0+Y*3.4,fy=v0+1.6-P.chin*.8,fw=5.4*(1-.3*ay);
  c.fillStyle=C.skin;c.beginPath();c.ellipse(fx+Y*.8,fy+.4,fw*.82,6.6,Y*.1,0,TAU);c.fill();
  c.beginPath();c.moveTo(fx+Y*fw*.45,fy-1.4);c.lineTo(fx+Y*(fw+1.8),fy+2);c.lineTo(fx+Y*fw*.6,fy+2.8);c.closePath();c.fill();   // the nose
  c.strokeStyle=C.skinDk;c.lineWidth=.6;c.beginPath();c.moveTo(fx+Y*1.8-1.5,fy-1.2);c.lineTo(fx+Y*1.8-.2,fy-1.1);c.moveTo(fx+Y*1.8+1.2,fy-1.1);c.lineTo(fx+Y*1.8+2.3,fy-1.3);c.stroke();   // tired eyes
  c.strokeStyle=C.hair;c.globalAlpha=.6;c.lineWidth=.6;c.beginPath();for(let i=0;i<5;i++){const a=i/4*Math.PI;c.moveTo(fx+Y+Math.cos(a)*fw*.7,fy+3.4+Math.sin(a)*2.6);c.lineTo(fx+Y+Math.cos(a)*fw*.7+.4,fy+4+Math.sin(a)*2.6)}c.stroke();c.globalAlpha=1;   // grey stubble
  c.fillStyle=PAL.paper;c.globalAlpha=.82;c.beginPath();c.moveTo(h0-8.4,v0-2.4);c.quadraticCurveTo(h0,v0-7.4,h0+8.4,v0-2.6);c.lineTo(h0+8.2,v0+1);c.quadraticCurveTo(h0,v0-3.6,h0-8.2,v0+1.2);c.closePath();c.fill();
  const kx=h0-Y*7.6;c.beginPath();c.ellipse(kx,v0-1,2,1.6,0,0,TAU);c.fill();c.beginPath();c.moveTo(kx,v0);c.lineTo(kx-Y*2.6+1.2,v0+7);c.lineTo(kx-Y*2.6+3,v0+6.4);c.closePath();c.fill();c.globalAlpha=1;   // the cloth and its knot
  c.strokeStyle=PAL.stoneDk;c.lineWidth=.5;c.beginPath();c.moveTo(h0-7.8,v0-.8);c.quadraticCurveTo(h0,v0-5.2,h0+7.8,v0-1);c.stroke();
  if(ph){   /* Ζ9β2: the café's black bakelite handset at his ear, held in both hands; its coiled cord falls away to the counter */
   const ex=h0-Y*2.4,ey=v0+.6,mx=fx+Y*1.2,my=fy+8.4;   // the earpiece over the ear (behind the face), the mouthpiece at his chin
   c.strokeStyle=PAL.ink2;c.lineWidth=.8;c.beginPath();c.moveTo(mx+1,my+2.4);   // the cord: small coils, down past his knees and away right
   for(let i=1;i<=16;i++){const u=i/16,x=mx+1+u*34+Math.sin(u*TAU*5)*1.8,y=my+2.4+u*(40-u*14)+Math.cos(u*TAU*5)*1.6;c.lineTo(x,y)}c.stroke();
   limb(c,[[-3,-60+b],[-10,-52],[mx-1,my+3]],5.2,4.2,C.jacketDk);limb(c,[[6,-60+b],[4,-50],[ex+.5,ey+5]],5.6,4.4,C.jacket);   // both forearms up to it
   c.strokeStyle=PAL.ink0;c.lineWidth=3.2;c.lineCap='round';c.beginPath();c.moveTo(ex,ey);c.quadraticCurveTo((ex+mx)/2-Y*2.6,(ey+my)/2+1,mx,my);c.stroke();
   c.fillStyle=PAL.ink0;c.beginPath();c.ellipse(ex,ey,2.8,3.4,.2,0,TAU);c.fill();c.beginPath();c.ellipse(mx,my,3,2.4,-.3,0,TAU);c.fill();
   c.strokeStyle=PAL.moonDk;c.lineWidth=.5;c.globalAlpha=.45;c.beginPath();c.moveTo(ex+.6,ey-2.4);c.quadraticCurveTo((ex+mx)/2-Y*2.6+.8,(ey+my)/2-.4,mx+1.2,my-1.6);c.stroke();c.globalAlpha=1;   // a dull shine on the bakelite
   c.fillStyle=C.skin;c.beginPath();c.ellipse(ex+.8,ey+4.2,2.6,2.1,0,0,TAU);c.fill();c.fillStyle=C.skinDk;c.beginPath();c.ellipse(mx-1.4,my+2.2,2.4,2,0,0,TAU);c.fill()}   // his two hands on it
 };
 /* Ε4 Markos Alexiou, alive, behind the glass of the cell under the store. Standing: thin, square-shouldered, the cardigan hanging
    open; he breathes slowly, sways a little (four months of standing in one place), turns to Aris when he speaks or comes near, and
    then lifts his near hand flat against the glass; the smart watch on that wrist pulses with his heart (64 bpm) — the light ΑΡΓΟΣ
    reads him by. Sitting (before Aris has spoken): on the edge of the cot, forearms on his knees, head down. Reduced motion: still. */
 const MKC=()=>NCOL.k;
 function mkHead(c,C,P,h0,v0){
  const Y=P.yaw,ay=Math.abs(Y),fx=h0+Y*3,fy=v0+1.2-P.chin*.8,fw=5.6*(1-.3*ay);
  c.fillStyle=C.skinDk;c.fillRect(h0-2.4,v0+6,4.8,5.5);   // the neck
  c.beginPath();c.ellipse(h0,v0,7.2,8.8,0,0,TAU);c.fill();
  c.fillStyle=C.skin;c.beginPath();c.ellipse(fx+Y*.6-.3,fy,fw*.8,7.2,Y*.08,0,TAU);c.fill();
  c.beginPath();c.moveTo(fx+Y*fw*.4,fy-2);c.lineTo(fx+Y*(fw+1.5),fy+1.6);c.lineTo(fx+Y*fw*.5,fy+2.4);c.closePath();c.fill();   // the nose
  // four months of stubble: the jaw and the upper lip, darker, in dots
  c.fillStyle=C.stub;c.globalAlpha=.55;c.beginPath();c.ellipse(fx+Y*.6,fy+4.6,fw*.78,3.2,0,0,Math.PI);c.fill();c.globalAlpha=.4;
  for(let i=0;i<14;i++){const a=i/13*Math.PI,px=fx+Y*.6+Math.cos(a)*fw*.7,py=fy+3.6+Math.sin(a)*3.4;c.fillRect(px-.25,py-.25,.5,.5)}c.globalAlpha=1;
  c.strokeStyle=C.line;c.lineWidth=.55;c.beginPath();c.moveTo(fx+Y*1.2-1.5,fy+4.2);c.lineTo(fx+Y*1.2+1.6,fy+4.1);c.stroke();   // a thin mouth
  // the eyes, tired, and the rectangular glasses (ΑΡΓΟΣ's right angles on a human face) with a cold glint
  const ex=fx+Y*1.8,ey=fy-1.6;c.fillStyle=C.line;c.fillRect(ex-3.4,ey-.4,1.5,.9);c.fillRect(ex+1.9,ey-.4,1.4*(1-.4*Math.max(0,-Y)),.9);
  c.strokeStyle=C.glass;c.lineWidth=.8;c.strokeRect(ex-4.8,ey-2.1,4,3.6);c.strokeRect(ex+.8,ey-2.1,4*(1-.35*ay),3.6);c.beginPath();c.moveTo(ex-.8,ey-.6);c.lineTo(ex+.8,ey-.6);c.stroke();
  c.strokeStyle=PAL.moon;c.globalAlpha=.55;c.lineWidth=.45;c.beginPath();c.moveTo(ex-4.3,ey-1.7);c.lineTo(ex-2.6,ey-1.7);c.moveTo(ex+1.3,ey-1.7);c.lineTo(ex+3,ey-1.7);c.stroke();c.globalAlpha=1;
  // hair: grown out, pushed back by hand, uneven at the nape; greying at the temple
  c.fillStyle=C.hair;c.beginPath();c.moveTo(h0-7.4,v0+2);c.quadraticCurveTo(h0-8.4,v0-9.6,h0+.4,v0-10.4);c.quadraticCurveTo(h0+8.6,v0-9.8,h0+7.8,v0-1.4);
  c.lineTo(h0+5.6,v0-5.4);c.lineTo(h0+3,v0-6.6);c.lineTo(h0-1,v0-6.2);c.lineTo(h0-4.4,v0-4.6);c.lineTo(h0-6.2,v0+3.4);c.closePath();c.fill();
  c.beginPath();c.moveTo(h0-7.4,v0+1);c.lineTo(h0-8.6,v0+6.6);c.lineTo(h0-6,v0+4.4);c.closePath();c.fill();
  c.strokeStyle=C.hairHi;c.lineWidth=.6;c.globalAlpha=.6;c.beginPath();c.moveTo(h0-6.2,v0-5);c.quadraticCurveTo(h0-2,v0-9.4,h0+4,v0-8.2);c.moveTo(h0-6.8,v0-1);c.lineTo(h0-6.2,v0+2.4);c.stroke();c.globalAlpha=1;
 }
 function mkWatch(c,C,x,y,P){c.fillStyle=C.watch;c.fillRect(x-2,y-1.6,4,3.2);c.fillStyle=C.pulse;c.globalAlpha=.25+.75*P.pulse;c.fillRect(x-1.2,y-.8,2.4,1.6);c.globalAlpha=1}
 POSE.markos=(n,t,dt,rm)=>{
  const R=n.R,tt=rm?0:t,br=rm?0:Math.sin(tt*TAU/4.8),sw=rm?0:Math.sin(tt*TAU/13.1)*.6+Math.sin(tt*TAU/5.3)*.15;
  let yawT=-.25,chinT=-.25;
  const att=talking('Μάρκος')||(inTalk()&&nearHero(n,260))||nearHero(n,140);
  if(rm){R.yaw=att?.7:yawT;R.chin=att?0:chinT;R.up=att?1:0}
  else{if(att){yawT=.75*(hx>=n.x?1:-1);chinT=0}turnTo(R,yawT,chinT,dt,.14);R.up=R.up+((att?1:0)-R.up)*(1-Math.exp(-dt/.5))}
  const bpm=64/60,ph=(tt*bpm)%1,pulse=rm?.6:Math.max(0,1-ph*4);
  return {br,sw,yaw:R.yaw,chin:R.chin,up:R.up,pulse,hw:15,cx:0,h:106};
 };
 DRAW.markos=(c,P)=>{c.save();c.scale(MKS,MKS);DRAW.markos0(c,P);c.restore()};   // drawn at 100 units, shown a little taller (a grown man a step behind Aris)
 const MKS=1.06;
 DRAW.markos0=(c,P)=>{
  const C=MKC(),b=P.br*.5,s=P.sw,u=P.up;
  c.lineCap='round';c.lineJoin='round';
  // legs in slept-in trousers, socks (his shoes are somewhere else), the weight on one hip
  limb(c,[[-4.6+s*.4,-49],[-5.4+s*.2,-25],[-5.2,-3]],7.8,5.6,C.trouFar);
  limb(c,[[4.6+s*.4,-49],[5.6+s*.3,-25],[5.4,-3]],8,5.8,C.trou);
  c.fillStyle=C.sock;c.beginPath();c.ellipse(-6,-1.4,3.8,1.6,0,0,TAU);c.fill();c.beginPath();c.ellipse(6.4,-1.4,4,1.7,0,0,TAU);c.fill();
  const sy=-80+b,sx=s*.6;
  // the far arm hanging inside the cardigan's sleeve
  limb(c,[[-13+sx,sy+2],[-15.4+sx,sy+20],[-14+sx*.5,sy+35]],4.8,3.8,C.cardDk);
  c.fillStyle=C.skinDk;c.beginPath();c.ellipse(-14+sx*.5,sy+37,2,2.4,0,0,TAU);c.fill();
  // the shirt (pale, creased), then the cardigan hanging open over it — square shoulders, ΑΡΓΟΣ's shape on a man
  c.fillStyle=C.shirt;c.beginPath();c.moveTo(-12+sx,sy+1);c.lineTo(12+sx,sy+1);c.lineTo(10+sx*.6,-46);c.lineTo(-10+sx*.6,-46);c.closePath();c.fill();
  c.strokeStyle=C.shirtDk;c.lineWidth=.6;c.beginPath();c.moveTo(1+sx,sy+4);c.lineTo(.6+sx*.6,-47);c.moveTo(-6+sx,sy+12);c.quadraticCurveTo(-2,sy+16,-5+sx*.7,sy+22);c.moveTo(5+sx,sy+20);c.lineTo(8+sx*.7,sy+26);c.stroke();
  c.fillStyle=C.card;c.beginPath();c.moveTo(-14.5+sx,sy);c.lineTo(-4+sx,sy-.6);c.lineTo(-5.8+sx*.7,-38);c.quadraticCurveTo(-10,-36.6,-13.6+sx*.6,-37.4);c.closePath();c.fill();
  c.beginPath();c.moveTo(14.5+sx,sy);c.lineTo(5.4+sx,sy-.6);c.lineTo(7+sx*.7,-38);c.quadraticCurveTo(11,-36.6,13.8+sx*.6,-37.4);c.closePath();c.fill();
  c.fillStyle=C.cardDk;c.fillRect(-12.6+sx*.6,-50,5.4,7);c.fillRect(7.6+sx*.6,-50,5.4,7);   // sagging pockets
  c.strokeStyle=C.cardHi;c.lineWidth=.6;c.globalAlpha=.6;c.beginPath();c.moveTo(-14.5+sx,sy);c.lineTo(14.5+sx,sy);c.stroke();c.globalAlpha=1;
  c.strokeStyle=C.cardDk;c.lineWidth=.8;c.beginPath();c.moveTo(-4.6+sx,sy+2);c.lineTo(-5.8+sx*.7,-38);c.moveTo(5.2+sx,sy+2);c.lineTo(7+sx*.7,-38);c.stroke();
  // the near arm: hanging, or lifted with the palm flat against the glass (u), the watch on its wrist
  const eX=15.6+sx+u*2,eY=sy+19-u*9,hX=14.6+sx*.5+u*5,hY=sy+35-u*26;
  limb(c,[[13+sx,sy+2],[eX,eY],[hX,hY+2]],5,4,C.card);
  mkWatch(c,C,hX-.2,hY+3.2,P);
  c.fillStyle=C.skin;c.beginPath();c.ellipse(hX,hY-1.2*u,2.4+.8*u,2.6+1.8*u,0,0,TAU);c.fill();
  if(u>.5){c.strokeStyle=C.skinDk;c.lineWidth=.5;c.globalAlpha=(u-.5)*2;c.beginPath();for(let i=0;i<4;i++){c.moveTo(hX-1.8+i*1.2,hY-2.6);c.lineTo(hX-2+i*1.3,hY-5.4)}c.stroke();c.globalAlpha=1}   // spread fingers on the glass
  mkHead(c,C,P,.6+P.yaw*.8+sx,sy-13-P.chin*.8);
 };
 POSE.markosSit=(n,t,dt,rm)=>{
  const R=n.R,tt=rm?0:t,br=rm?0:Math.sin(tt*TAU/5.6);
  let yawT=-.1,chinT=-1;   // head down, looking at the floor between his socks
  const att=talking('Μάρκος')||nearHero(n,120);
  if(rm){R.yaw=yawT;R.chin=chinT}else{if(att){yawT=.6;chinT=-.3}turnTo(R,yawT,chinT,dt,.4)}
  const ph=(tt*64/60)%1;
  return {br,yaw:R.yaw,chin:R.chin,pulse:rm?.6:Math.max(0,1-ph*4),hw:26,cx:5,h:84};
 };
 DRAW.markosSit=(c,P)=>{c.save();c.scale(MKS,MKS);DRAW.markosSit0(c,P);c.restore()};
 DRAW.markosSit0=(c,P)=>{
  const C=MKC(),b=P.br*.6;
  c.lineCap='round';c.lineJoin='round';
  // thighs along the cot's edge, shins down to the floor
  limb(c,[[-6,-30],[12,-31],[12.6,-3]],7,5,C.trouFar);
  limb(c,[[-2,-28],[17,-28.6],[18,-3]],7.2,5.2,C.trou);
  c.fillStyle=C.sock;c.beginPath();c.ellipse(13.6,-1.4,3.8,1.6,0,0,TAU);c.fill();c.beginPath();c.ellipse(19.6,-1.2,4,1.7,0,0,TAU);c.fill();
  // the back bent forward over the knees, the cardigan over it
  c.fillStyle=C.shirt;c.beginPath();c.moveTo(-10,-31);c.quadraticCurveTo(-12,-48,0,-58+b);c.lineTo(10,-55+b);c.quadraticCurveTo(4,-42,4,-30);c.closePath();c.fill();
  c.fillStyle=C.card;c.beginPath();c.moveTo(-11,-30);c.quadraticCurveTo(-14,-49,-1,-60+b);c.lineTo(2,-58+b);c.quadraticCurveTo(-6,-46,-4,-30);c.closePath();c.fill();
  c.beginPath();c.moveTo(6,-31);c.quadraticCurveTo(6,-44,12,-55+b);c.lineTo(9,-57+b);c.quadraticCurveTo(1,-44,1,-31);c.closePath();c.fill();
  // forearms on the knees, hands hanging together; the watch
  limb(c,[[9,-55+b],[13,-42],[20,-32]],4.8,3.8,C.card);
  limb(c,[[2,-57+b],[8,-44],[16,-33]],4.6,3.6,C.cardDk);
  c.fillStyle=C.skin;c.beginPath();c.ellipse(21,-30,2.4,2.8,.4,0,TAU);c.fill();c.fillStyle=C.skinDk;c.beginPath();c.ellipse(17.4,-30.6,2.2,2.6,.4,0,TAU);c.fill();
  mkWatch(c,C,18.4,-33.6,P);
  mkHead(c,C,{...P,yaw:P.yaw},8+P.yaw,-66+b*.6-P.chin*2.2);
 };
 /* the rig's state and its static rest pose (an alpha mask for the cave's thrown shadow), once per NPC per resolution */
 function rigSprite(o){
  let R=NPR.get(o.id);
  if(!R){R={rs:seeded(((o.x*13)|0)+7),yaw:0,chin:0,glAt:0,glT:-1,twAt:0,twT:-9,up:0,lit:{moon:0,beam:0,lamp:0,fire:0},cost:0,nc:0,sig:0,k:0,pose:''};NPR.set(o.id,R)}
  o.R=R;
  if(R.k!==dpr||R.bw!==o.box.join()+o.rig){const k=dpr,b=o.box,q=o.k||1;R.k=k;R.bw=b.join()+o.rig;
   R.c=mk(b[2]*k,b[3]*k);R.cx=R.c.getContext('2d',{willReadFrequently:true});   // Γ5α2 (Γ5α1 note 3): npcCover reads it back: keep it on the CPU, no GPU stall
  R.r=mk(b[2]*k,b[3]*k);R.rx=R.r.getContext('2d');
   const st=mk(b[2]*k,b[3]*k),sx=st.getContext('2d');sx.setTransform(k*q,0,0,k*q,-b[0]*k,-b[1]*k);
   DRAW[o.rig](sx,POSE[o.rig]({...o,R:{...R,lit:{...R.lit}}},0,0,true),o);
   R.s={c:st,box:b,ok:true,p:Promise.resolve(null)}}
  return R.s;
 }
 /* a tinted copy of the figure's own alpha (optionally only its edge facing the light), composed onto it with `op` */
 function paint(R,fill,a,op,ex,ey){
  if(a<=.004)return;const W=R.c.width,H=R.c.height;
  R.rx.setTransform(1,0,0,1,0,0);R.rx.globalAlpha=1;R.rx.globalCompositeOperation='copy';R.rx.drawImage(R.c,0,0);
  R.rx.globalCompositeOperation='source-in';R.rx.fillStyle=fill;R.rx.fillRect(0,0,W,H);
  if(ex||ey){R.rx.globalCompositeOperation='destination-out';R.rx.drawImage(R.c,-ex,-ey)}
  R.rx.globalCompositeOperation='source-over';
  R.cx.setTransform(1,0,0,1,0,0);R.cx.globalCompositeOperation=op;R.cx.globalAlpha=Math.min(1,a);R.cx.drawImage(R.r,0,0);R.cx.globalCompositeOperation='source-over';R.cx.globalAlpha=1;
 }
 function shade(R,fill,a){if(a<=.004)return;const X=R.cx;X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='source-atop';X.globalAlpha=Math.min(1,a);X.fillStyle=fill;X.fillRect(0,0,R.c.width,R.c.height);X.globalCompositeOperation='source-over';X.globalAlpha=1}
 function rigSig(c){try{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s=0;for(let i=0;i<d.length;i+=3)s=(s*31+d[i])%1000000007;return s}catch(e){return -1}}
 function npcLight(n,dt,P){
  const sc=cur.sc,R=n.R,L=R.lit,K=R.k,b=n.box,W=R.c.width,H=R.c.height,e=1.4*K,dec=Math.exp(-dt/.12);
  const wx=n.x+P.cx,wy=n.base-P.h*.55,cpx=(X,Y)=>[(X-n.x-b[0])*K,(Y-n.base-b[1])*K];
  // the lantern (cave): the one light. Far from it the figure sinks to a desaturated silhouette — it must never read as a
  // second light source (Reviewer Γ3γ note 2); with the lantern behind him we see his unlit side (note 3)
  L.lamp=0;
  if(sc.lantern){const qx=lx||hx,qy=ly||hy-44,k=Math.max(0,1-Math.hypot(qx-wx,(qy-wy)*.8)/230),behind=hy<n.base-1;L.lamp=k;
   const f=Math.pow(1-k,1.4);paint(R,NCOL.grey,.15+.75*f,'saturation',0,0);
   shade(R,PAL.ink0,.5*f+(behind?.3:0));
   const [fx,fy]=cpx(qx,qy),dir=Math.sign(qx-wx)||1;
   if(!behind){const g=R.cx.createRadialGradient(fx,fy,0,fx,fy,120*K);g.addColorStop(0,rgba(PAL.lampHi,.9));g.addColorStop(.5,rgba(PAL.lamp,.35));g.addColorStop(1,rgba(PAL.lamp,0));
    paint(R,g,.16*k,'lighter',0,0);paint(R,PAL.lampHi,.5*k,'lighter',dir*e*.8,.2*e);
    const sd=R.cx.createLinearGradient(fx,0,fx-dir*60*K,0);sd.addColorStop(0,rgba(PAL.ink0,0));sd.addColorStop(1,rgba(PAL.ink0,.6));shade(R,sd,1)}
   else paint(R,PAL.lamp,.32*k,'lighter',dir*e*.7,-.5*e)}   // only a thin warm rim where the light behind him catches his edge
  // Ε4: the vault's strip light — a cold rim from above (and the cell's own caged lamp for Markos behind the glass)
  L.strip=sc.strip?sc.strip.a:0;
  if(L.strip>0){const Q=sc.strip,dx=Q.x-wx,dy=Math.min(-80,Q.y-(n.base-P.h)),d=Math.hypot(dx,dy);paint(R,PAL.moon,.55*L.strip,'lighter',dx/d*e,dy/d*e);
   const g=R.cx.createLinearGradient(0,0,0,H);g.addColorStop(0,rgba(PAL.moon,.9));g.addColorStop(.7,rgba(PAL.moonDk,.1));g.addColorStop(1,rgba(PAL.moonDk,0));paint(R,g,.14*L.strip,'lighter',0,0)}
  /* Ζ8α: the café's flames (sc.fire) warm the side that faces them; the beam's sweep through the window passes over them too */
  L.fire=0;if(sc.fire){const F=fireAt(sc,wx,wy,performance.now()/1000);L.fire=F.a;if(F.a>.004){paint(R,PAL.lamp,.1*F.a,'lighter',0,0);paint(R,PAL.lampHi,.5*F.a,'lighter',F.dx*e,F.dy*e)}}
  L.sweep=0;if(beamOn()&&sc.shaft&&sc.shaft.sweep){const W=sweepAt(performance.now()/1000),Q=sc.shaft.sweep,px=Q.px+Q.k*W.c*(Q.py-sc.shaft.top);L.sweep=W.g*Math.max(0,1-Math.abs(px-wx)/Q.reach);
   if(L.sweep>.004){paint(R,PAL.lampHi,.32*L.sweep,'lighter',0,0);paint(R,PAL.lampCore,.75*L.sweep,'lighter',Math.sign(Q.x-wx)*e,-e)}}
  // the moon's rim on the edge that faces it (§5.2)
  L.moon=sc.moon?MG:0;
  if(L.moon>0){const m=sc.moon,dx=m[0]-wx,dy=Math.min(-60,m[1]-(n.base-90)),d=Math.hypot(dx,dy);paint(R,PAL.moon,.3*L.moon,'lighter',dx/d*e,dy/d*e)}
  // the beam «touches» (Reviewer Γ2α note 4): its spill on the ground, the same point and width the touch objects use
  let bb=0;if(HL.LT&&HL.bm){const Q=spillAt(sc.lamp,HL.bm,HL.ox);if(Q.a>0){const d=Math.max(0,Math.abs(Q.x-wx)-P.hw);bb=Math.max(0,1-d/Q.w)*Q.a}}
  L.beam=HL.LT?Math.max(bb,L.beam*dec):0;
  if(L.beam>.004){const dir=Math.sign(sc.lamp.x+HL.ox-wx)||1,g=R.cx.createLinearGradient(0,0,0,H);g.addColorStop(0,PAL.lampHi);g.addColorStop(1,rgba(PAL.lampHi,.25));
   paint(R,g,.35*L.beam,'lighter',0,0);paint(R,PAL.lampCore,.85*L.beam,'lighter',dir*e,-.4*e)}
 }
 const NGS={maria:[0,19,4,.4],nikos:[0,15,4,.45],lefteris:[62,80,5.5,.5],markos:[0,17,3.4,.42],markosSit:[6,28,3.4,.36],nikosSit:[0,20,3,.3],lefSit:[-6,26,3.6,.42]};   // ground shadows: cx, rx, ry, alpha
 function npcRig(t,dt,n){
  const t0=performance.now(),rm=RMQ.matches;rigSprite(n);const R=n.R,b=n.box,K=R.k;
  const P=POSE[n.rig](n,t,dt,rm),X=R.cx;
  X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.clearRect(0,0,R.c.width,R.c.height);
  const q=n.k||1;X.setTransform(K*q,0,0,K*q,-b[0]*K,-b[1]*K);DRAW[n.rig](X,P,n);
  if(NPCD.probe)R.sig=rigSig(R.c);
  R.pose=[P.yaw,P.chin,P.br,P.sh,P.rub,P.kb,P.tw,P.up,P.drop].map(v=>v==null?'':(+v).toFixed(4)).join(',');
  npcLight(n,dt,P);
  if(NPCD.hide!==n.id){const g=NGS[n.rig];ctx.fillStyle=PAL.ink0;ctx.globalAlpha=g[3];ctx.beginPath();ctx.ellipse(n.x+g[0]*q,n.base,g[1]*q,g[2]*q,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
   ctx.drawImage(R.c,n.x+b[0],n.base+b[1],b[2],b[3])}
  R.cost+=performance.now()-t0;R.nc++;
 }
 // the depth pass: everything with a ground line, back to front. The hero wins ties.
 function order(y,b){
  b=b||cur;if(!b)return [];
  const L=[...b.npc.map(n=>({id:n.id,base:n.base,n})),...b.occ.map(o=>({id:o.id,base:o.base,o}))];
  if(y!=null)L.push({id:'hero',base:y+.001,h:1});
  return L.sort((a,c)=>a.base-c.base);
 }
 const byBase=(a,c)=>a.base-c.base;
 // per frame: one list per build (NPCs, occluders, hero), only the hero's base changes; insertion-sorted in place
 function depth(b,y,show){
  const L=b.list;b.hero.base=show?y+.001:-1e9;
  for(let i=1;i<L.length;i++){const v=L[i];let j=i-1;while(j>=0&&L[j].base>v.base){L[j+1]=L[j];j--}L[j+1]=v}
  return L;
 }
 function beam(t,L){t=bT(t,L);
  // the lamp turns once every 8 s; seen from the side its beam swings left/right and flares when it faces us
  const th=t*.785+(L.ph||0),c=Math.cos(th),s=Math.sin(th),len=L.r*c,k=L.k*(DW?.24:1);   // Ζ8β: in the daylight the beam is pale and weak
  ctx.globalCompositeOperation='lighter';
  // pointing away (s<0): the lamp is behind its own tower, so nothing of the beam may be drawn over the tower's silhouette
  const away=s<0&&L.tower;
  if(away){if(!L.clip)L.clip=new Path2D('M-10 -10H810V510H-10Z'+L.tower);ctx.save();ctx.clip(L.clip,'evenodd')}
  if(Math.abs(len)>6){const sp=L.w*(1+.7*Math.max(0,s));ctx.save();ctx.translate(L.x,L.y);ctx.scale(len,1);
   ctx.globalAlpha=k*(.34+.3*Math.max(0,s));ctx.fillStyle=T.beam;ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(1,-sp);ctx.lineTo(1,sp);ctx.lineTo(0,4);ctx.closePath();ctx.fill();ctx.restore()}
  const f=Math.max(0,s),f4=f*f*f*f,g=(1+s)/2;
  ctx.globalAlpha=k*(.03+.22*g*g+.75*f4)*(FS<1?.75:1);ctx.save();ctx.translate(L.x,L.y);const r=40+150*f4*FS;ctx.scale(r,r);ctx.fillStyle=T.flare;ctx.fillRect(-1,-1,2,2);ctx.restore();   // Γ5α2 note 2: smaller on phones (FS)
  if(away)ctx.restore();
  if(f4>.3){ctx.globalAlpha=k*(f4-.3)*(BH==null?.16:.3);ctx.fillStyle='#fff0c8';ctx.fillRect(-20,0,840,500)}   // Ζ4: held on the viewer, the place whitens
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  BM.c=c;BM.s=s;BM.len=len;return BM;
 }
 const BM={c:0,s:0,len:0};
 /* Ζ8β (SCENARIO Κ1.Σ3): the foam on the reef (sc.foam: [x, y, half-width, phase]) — a wave breaks every two beats of SND.pulse (read
    once a second): in a search, as the pulse tightens, the sea breaks more often; never brighter, never bigger (§0 Β: rhythm, not
    level). Under reduced motion it lies still, half-spent. FOAM: tests (n drawn, per = seconds between breaks). */
 const FOAM={n:0,bpm:60,per:2,ph:0,q:-9};let DW=false;
 function foamLive(t,dt,F){
  if(t-FOAM.q>1){FOAM.q=t;try{const p=SND.pulse.state();FOAM.bpm=p&&p.bpm>0?p.bpm:60}catch(e){FOAM.bpm=60}}
  const per=Math.max(1.1,Math.min(4,120/FOAM.bpm));FOAM.per=per;FOAM.ph=(FOAM.ph+dt/per)%1;FOAM.n=0;
  ctx.globalCompositeOperation='lighter';
  for(const [x,y,w,ph] of F){const u=RMQ.matches?.35:(FOAM.ph+ph)%1,a=u<.1?u/.1:Math.pow(1-(u-.1)/.9,2);if(a<.02)continue;FOAM.n++;
   ctx.globalAlpha=.34*a;ctx.save();ctx.translate(x,y-3*a);ctx.scale(w*(1+.6*u),w*.24*(1+.8*u));ctx.fillStyle=T.foam;ctx.fillRect(-1,-1,2,2);ctx.restore()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
 function beamAt(t,L){t=bT(t,L);const th=t*.785+(L.ph||0),c=Math.cos(th),s=Math.sin(th);return {c,s,len:L.r*c}}  // same angle as beam()
 /* Ε4: the vault's strip light — a cold glow under the tube and on the ceiling round it; now and then a fluorescent stutter
    (a pure function of t: two quick dips every ~11 s); steady under reduced motion. STP.k = its level this frame (tests) */
 const STP={k:0};
 function stripLive(t,Q){
  let k=1;if(!RMQ.matches){const u=t%11.3;if(u<.32)k=u<.06||(u>.14&&u<.2)?.35:.9}STP.k=k;
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=.22*k;ctx.save();ctx.translate(Q.x,Q.y+2);ctx.scale(150,22);ctx.fillStyle=T.halo;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalAlpha=.1*k;ctx.save();ctx.translate(Q.x,Q.y+60);ctx.scale(260,120);ctx.fillStyle=T.halo;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* ---------- Ζ8α the café (sc.fire, sc.farLamp, sc.clock) ----------
    fireAt: how much of the café's flames reaches a point, and from where (a flame breathes: never a bulb). farLamp: the lighthouse
    far out on its cape, seen through the window — while the light turns, its lantern flares every 8 s as the beam faces us (the same
    turn as the window's sweep, sweepAt) and, side-on, a faint ray swings across the glass; held (RND.hold, Κ1.Τ) it stares at full
    flare. clockLive: the wall clock shows the game's clock (S.t), the pendulum swings once a second (still under reduced motion). */
 const FIRE={a:0,dx:0,dy:0};
 function fireAt(sc,x,y,t){let a=0,dx=0,dy=0;
  for(const F of sc.fire){const d=Math.hypot(F.x-x,(F.y-y)*.6),k=Math.max(0,1-d/F.r)*F.a*(RMQ.matches?.9:.82+.18*Math.sin(t*9.3+F.x)*Math.sin(t*3.7+F.y));
   if(k>0){a+=k;dx+=(F.x-x)*k;dy+=(F.y-y)*k}}
  const n=Math.hypot(dx,dy)||1;FIRE.a=Math.min(1,a);FIRE.dx=dx/n;FIRE.dy=dy/n;return FIRE}
 /* Ζ11α (SCENARIO §3.0 Π0α): a screen's cold, steady light (sc.glow — null when off): [{x,y,rx,ry,a}] soft ellipses, and
    {rect:1,x,y,w,h,a} a soft-edged square (the phone face up on the night table throws one on the ceiling). Not a flicker, not red. */
 let GLR=null;const GLW={n:0,a:0};
 function glowLive(t,list){GLW.n=0;GLW.a=0;if(!list)return;ctx.globalCompositeOperation='lighter';
  for(const g of list){ctx.globalAlpha=Math.min(1,g.a);GLW.n++;GLW.a=Math.max(GLW.a,g.a);
   if(g.rect){if(!GLR){GLR=mk(160,100);const x=GLR.getContext('2d');x.filter='blur(9px)';x.fillStyle='#e8f0f2';x.fillRect(28,24,104,52)}
    ctx.drawImage(GLR,g.x-g.w*28/104,g.y-g.h*24/52,g.w*160/104,g.h*100/52)}
   else{ctx.save();ctx.translate(g.x,g.y);ctx.scale(g.rx,g.ry);const gr=ctx.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'rgba(232,240,242,1)');gr.addColorStop(1,'rgba(232,240,242,0)');ctx.fillStyle=gr;ctx.fillRect(-1,-1,2,2);ctx.restore()}}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
 const FL={g:0,ray:0};let FLP=null,FLs='';
 function farLamp(t,Q){FL.g=0;FL.ray=0;if(!beamOn())return;
  if(FLs!==Q.ap){FLs=Q.ap;FLP=new Path2D(Q.ap)}
  const W=sweepAt(t),g=BH!=null?1:W.g,c=BH!=null?0:W.c;FL.g=g;
  ctx.save();ctx.clip(FLP);ctx.globalCompositeOperation='lighter';
  // the ray, seen from the side: it swings out across the glass and shortens as it turns to us
  const ra=(1-g)*.22*Math.min(1,Math.abs(c)*1.6);FL.ray=ra;
  if(ra>.01){const L=Q.box[2]*1.2*c,gr=ctx.createLinearGradient(Q.x,Q.y,Q.x+L,Q.y);gr.addColorStop(0,rgba(PAL.lampHi,ra*2.2));gr.addColorStop(1,rgba(PAL.lampHi,0));
   ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(Q.x,Q.y-1.2);ctx.lineTo(Q.x+L,Q.y-9);ctx.lineTo(Q.x+L,Q.y+7);ctx.lineTo(Q.x,Q.y+1.2);ctx.closePath();ctx.fill()}
  // the lantern: a point that blooms when the beam faces the café
  const r=5+70*g*g,gr=ctx.createRadialGradient(Q.x,Q.y,0,Q.x,Q.y,r);gr.addColorStop(0,rgba(PAL.lampCore,.55+.45*g));gr.addColorStop(.25,rgba(PAL.lampHi,.35*g+.1));gr.addColorStop(1,rgba(PAL.lamp,0));
  ctx.fillStyle=gr;ctx.fillRect(Q.x-r,Q.y-r,r*2,r*2);
  if(g>.05){ctx.globalAlpha=g*.5;ctx.fillStyle=PAL.lampHi;ctx.fill(FLP)}   // the whole glass goes pale as it faces us
  ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
 const CLK={h:0,m:0,p:0};
 function clockLive(t,Q){const tm=S&&isFinite(S.t)?S.t:130,m=tm%60,h=(tm/60)%12,x=Q.x,y=Q.y;CLK.h=Math.floor(tm/60);CLK.m=Math.floor(m);
  const hand=(a,l,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-Math.sin(a)*l*.18,y+Math.cos(a)*l*.18);ctx.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l);ctx.stroke()};
  hand(h/12*TAU,Q.r*.52,1.8,PAL.paperInk);hand(m/60*TAU,Q.r*.8,1.1,PAL.paperInk);ctx.fillStyle=PAL.bronzeDk;ctx.beginPath();ctx.arc(x,y,1.4,0,TAU);ctx.fill();
  const [px,py,pl]=Q.pend,sw=RMQ.matches?0:.2*Math.sin(t*Math.PI);CLK.p=sw;   // one swing a second: the café's tick
  ctx.save();ctx.beginPath();ctx.rect(px-9,py-34,18,40);ctx.clip();ctx.translate(px,py-32);ctx.rotate(sw);ctx.strokeStyle=PAL.bronzeDeep;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,pl-6);ctx.stroke();
  ctx.fillStyle=PAL.bronzeDk;ctx.beginPath();ctx.arc(0,pl-4,4.2,0,TAU);ctx.fill();ctx.fillStyle=PAL.lampHi;ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(-1.2,pl-5.4,1.4,0,TAU);ctx.fill();ctx.restore();ctx.globalAlpha=1}
 function warm(t,list){
  // human light breathes: a flame behind glass, never a bulb
  ctx.globalCompositeOperation='lighter';
  for(const w of list){const f=.75+.25*Math.sin(t*9.3+w.x)*Math.sin(t*3.7+w.y);ctx.globalAlpha=w.a*f;
   ctx.save();ctx.translate(w.x+(w.layer?PX[w.layer]||0:0),w.y);ctx.scale(w.r,w.r);ctx.fillStyle=T.warm;ctx.fillRect(-1,-1,2,2);ctx.restore()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 function seaSpot(b,L,y0,y1,ox){
  // where the beam crosses the water, the sea lights up
  if(Math.abs(b.len)<40)return;
  const x=L.x+(ox||0)+b.len*.55,y=(y0+y1)/2,w=Math.min(260,Math.abs(b.len)*.4);
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=L.k*(.18+.2*Math.max(0,b.s));
  ctx.save();ctx.translate(x,y);ctx.scale(w,(y1-y0)*.35);ctx.fillStyle=T.spot;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 function windowLight(t,W){
  const s=Math.max(0,Math.sin(t*.785));const a=.04+.16*s*s;
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle=PAL.lampHi;
  ctx.beginPath();ctx.moveTo(W[0][0],W[0][1]);for(let i=1;i<W.length;i++)ctx.lineTo(W[i][0],W[i][1]);ctx.closePath();ctx.fill();
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* ---------- Ε2 the lamp room (sc.lens, sc.ship) ----------
    lensLive: the burner inside the Fresnel lens — dead; an ember that flickers once the board gives power (S.f.power); lit, its
    core breathing and the bull's eye that throws the beam travelling round the drum (8 s a turn, the same angle as beam(): at
    x = cx + r·cos θ, foreshortened by sin θ, bright on the near side, a faint ghost seen through the glass on the far side).
    shipLive (before the room is drawn: it is out on the sea): the next boat's masthead (white-gold) and starboard (green) lights,
    rising over the horizon from Q.t0 and coming in until 03:40; none once it is too late. ~10 fills, no allocation per frame. */
 const LNS={core:0,glint:0,gx:0,ember:0,ship:0,sx:0};
 function lensLive(t,Q){
  const lt=beamOn(),pw=lt||!!S.f.power,tt=RMQ.matches?0:t;LNS.core=LNS.glint=LNS.ember=0;
  ctx.globalCompositeOperation='lighter';
  if(lt){const th=t*.785,c=Math.cos(th),sn=Math.sin(th),x=Q.x+Q.r*c,w=Math.max(.08,Math.abs(sn));
   const br=.82+.18*Math.sin(tt*2.1);LNS.core=br;
   ctx.globalAlpha=.5*br;ctx.save();ctx.translate(Q.x,Q.y);ctx.scale(46,58);ctx.fillStyle=T.glow;ctx.fillRect(-1,-1,2,2);ctx.restore();
   const g=sn>0?.35+.65*sn:.12*(-sn);LNS.glint=g;LNS.gx=x;
   ctx.globalAlpha=g;ctx.save();ctx.translate(x,Q.y);ctx.scale(Q.pr*w*1.3,Q.pr*1.3);ctx.fillStyle=T.flare;ctx.fillRect(-1,-1,2,2);ctx.restore();
   ctx.globalAlpha=g*.7;ctx.strokeStyle=PAL.lampHi;ctx.lineWidth=1;
   for(let j=1;j<=4;j++){ctx.beginPath();ctx.ellipse(x,Q.y,Q.pr*w*j/4.4,Q.pr*j/4.4,0,0,6.283);ctx.stroke()}}
  else if(pw){const f=.5+.5*Math.sin(tt*23.3)*Math.sin(tt*7.1+1),a=.1+.22*f*f;LNS.ember=a;
   ctx.globalAlpha=a;ctx.save();ctx.translate(Q.x,Q.y);ctx.scale(12,12);ctx.fillStyle=T.warm;ctx.fillRect(-1,-1,2,2);ctx.restore()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 function shipLive(t,Q){
  LNS.ship=0;if(S.f.late===1||S.f.late===2||S.t<Q.t0)return;
  const p=Math.max(0,Math.min(1,(S.t-Q.t0)/(Q.t1-Q.t0))),tt=RMQ.matches?0:t,x=Q.x0+(Q.x1-Q.x0)*p+(PX.far||0),y=Q.y+p*4+Math.sin(tt*1.3)*.8;
  const a=Math.min(1,.35+p*.8)*(.85+.15*Math.sin(tt*5.1));LNS.ship=a;LNS.sx=x;
  ctx.globalCompositeOperation='lighter';
  const k=Q.k||1;   /* Ζ6: the cape sees it bigger (sc.ship.k) */
  ctx.globalAlpha=a*.35;ctx.save();ctx.translate(x,y-3*k);ctx.scale(7*k,7*k);ctx.fillStyle=T.warm;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalAlpha=a;ctx.fillStyle=PAL.lampHi;ctx.fillRect(x-.8*k,y-4*k,1.6*k,1.6*k);
  ctx.globalAlpha=a*.8;ctx.fillStyle=PAL.argosAdv;ctx.fillRect(x+1.2*k,y-.6*k,1.4*k,1.2*k);
  ctx.globalAlpha=a*.25;ctx.fillStyle=PAL.lampHi;for(let i=0;i<4;i++)ctx.fillRect(x-1*k+Math.sin(tt*2+i)*1.2*k,y+3*k+i*3*k,2*k,1);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* ---------- Ζ7 (SCENARIO Κ4.Σ1, Κ4.Σ3): the storm lamp in Nikos's raised hand, going up and down ----------
    signalLive: from the cape a small, far, warm point at the foot of the dark headland — up, down (~1.7 s a swing), a soft halo and a
    broken trace on the water below it (human light: gold, never red); on the beach the same lamp, near, over his head. k scales it
    (and on a narrow screen it grows ×1.7, so the point still reads at 390 px). Reduced motion: it stays still, at the top, visible.
    ~6 fills a frame, no allocation. */
 const SIG={y:0,a:0};
 function signalLive(t,Q){
  const tt=RMQ.matches?0:t,k=(Q.k||1)*(FS<1?1.7:1),ph=Math.sin(tt*3.7),y=Q.y-(Q.amp||6)*(RMQ.matches?1:ph),x=Q.x+(Q.layer?PX[Q.layer]||0:0);
  const fl=.85+.15*Math.sin(tt*11.3)*Math.sin(tt*4.1);SIG.y=y;SIG.a=fl;
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=.6*fl;ctx.save();ctx.translate(x,y);ctx.scale(8*k,8*k);ctx.fillStyle=T.warm;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalAlpha=.9*fl;ctx.fillStyle=PAL.lamp;ctx.fillRect(x-1.1*k,y-1.1*k,2.2*k,2.2*k);
  ctx.globalAlpha=fl;ctx.fillStyle=PAL.lampCore;ctx.fillRect(x-.55*k,y-.55*k,1.1*k,1.1*k);
  if(Q.sea){ctx.globalAlpha=.22*fl;ctx.fillStyle=PAL.lamp;for(let i=0;i<3;i++)ctx.fillRect(x-1.4*k+Math.sin(tt*2.3+i*1.7)*1.3*k,Q.sea+i*2.6*k,2.8*k,Math.max(1,.8*k))}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 /* ---------- Γ3γ the sea cave: the lantern is the one light ----------
    Per frame, into one small composite (DKC, 400x250 logical/2 — the darkness is soft, it needs no more): the baked darkness
    sheet centred on the lantern (one drawImage, 'copy'), then the shadows (SHC): each caster's alpha, baked once as a blurred
    ink sprite fading up its height, projected along the floor AWAY from the lantern (a skew/flip transform anchored on its
    ground line; longer the further it stands), its own silhouette cut out of it while the light is in front of it (or darkened
    while the light is behind it: we see its unlit side); then the mouth and the moonlit wedge lifted out (a mask baked once per
    scene). Before the depth pass: the sea's shimmer in the mouth, the tide pool's wobbling reflections and the drips (seeded,
    gravity, a glint near the lantern, ripples in the pool, a splash on stone). No per-pixel work per frame; ~12 drawImage. */
 const CVD={drops:0,rip:0,hang:0,ys:0,cov:false,lx:0,ly:0,sh:{},shadows:true,mouth:0,pool:0,fl:1,ncov:0};
 let DKC=null,SHC=null;const CVM=new Map();
 function caveMask(id,Q){
  const key=id;let m=CVM.get(key);if(m)return m;
  m=mk(400,250);const x=m.getContext('2d');x.scale(.5,.5);
  x.filter='blur(3px)';x.fillStyle='#000';x.fill(new Path2D(Q.d));
  x.filter='blur(14px)';x.globalAlpha=Q.wa;x.beginPath();Q.wedge.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();
  x.filter='none';x.globalAlpha=.34;const g=x.createRadialGradient(770,380,0,770,380,170);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(560,180,260,320);
  x.globalAlpha=.2;const g2=x.createRadialGradient(744,250,0,744,250,230);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(500,0,320,500);   // the night outside rims the stalactites by the mouth
  for(const [lx2,ly2,lr,la] of Q.lift||[]){x.globalAlpha=la;const g3=x.createRadialGradient(lx2,ly2,0,lx2,ly2,lr);g3.addColorStop(0,'rgba(0,0,0,1)');g3.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g3;x.fillRect(lx2-lr,ly2-lr,lr*2,lr*2)}   // eyes adapting: a faint silhouette, no detail
  const hard=mk(400,250),hx2=hard.getContext('2d');hx2.scale(.5,.5);hx2.fillStyle='#000';hx2.beginPath();hx2.rect(0,0,800,410);hx2.clip();hx2.fill(new Path2D(Q.d));m.hard=hard;   // the opening itself (shadows never fall on the sea)
  CVM.set(key,m);return m;
 }
 function casterShadow(s){   // baked once per sprite: an ink copy, blurred, fading from its ground line up its height
  if(s.shd)return s.shd;const c=s.c,W=c.width,H=c.height,q=mk(W+16,H+16),x=q.getContext('2d');
  x.filter=`blur(${(2.5*W/s.box[2]).toFixed(1)}px)`;x.drawImage(c,8,8);x.filter='none';
  x.globalCompositeOperation='source-in';x.fillStyle=PAL.ink0;x.fillRect(0,0,W+16,H+16);
  const g=x.createLinearGradient(0,H+8,0,8);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.5,'rgba(0,0,0,.7)');g.addColorStop(1,'rgba(0,0,0,.25)');
  x.globalCompositeOperation='destination-in';x.fillStyle=g;x.fillRect(0,0,W+16,H+16);
  s.shd={c:q,pad:8*s.box[2]/W};return s.shd;
 }
 function caveShadows(sc,cx,cy,gy){
  const x=SHC.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,400,250);
  x.setTransform(.5,0,0,.5,0,0);let any=false;
  for(const C of sc.shadows||[]){
   const o=C.npc?cur.npc.find(n=>n.id===C.id):cur.occ.find(n=>n.id===C.id);if(!o||!o.s.ok){CVD.sh[C.id]=null;continue}
   const s=o.s,b=s.box,ox=C.npc?o.x:0,oy=C.npc?o.base:0,bx=ox+b[0]+b[2]/2,B=C.sb,hO=Math.max(10,B-(oy+b[1]));
   const dx=bx-cx,dy=B-gy,D=Math.hypot(dx,dy*1.8)||1,a=(C.a||1)*.82*Math.min(1,D/40)*Math.max(0,1-D/560);
   CVD.sh[C.id]={a:+a.toFixed(3),len:0,behind:gy<B};if(a<.02)continue;
   const len=Math.min(300,hO*(1.1+D/150)),vx=dx/D*len,vy=dy*1.8/D*len*.5,ax=vx/hO,ay=vy/hO,sd=casterShadow(s),P=sd.pad;
   CVD.sh[C.id].len=+len.toFixed(1);CVD.sh[C.id].dx=+vx.toFixed(1);CVD.sh[C.id].dy=+vy.toFixed(1);
   x.save();x.transform(1,0,-ax,-ay,ax*B,B*(1+ay));x.globalAlpha=a;x.drawImage(sd.c,ox+b[0]-P,oy+b[1]-P,b[2]+2*P,b[3]+2*P);x.restore();any=true;
  }
  if(!any)return false;
  // the casters themselves: cut out of their own shadow while the light is in front of them, darkened while it is behind
  for(const C of sc.shadows||[]){const o=C.npc?cur.npc.find(n=>n.id===C.id):cur.occ.find(n=>n.id===C.id);if(!o||!o.s.ok||!CVD.sh[C.id])continue;
   const b=o.s.box,ox=C.npc?o.x:0,oy=C.npc?o.base:0;
   if(gy<C.sb){x.globalCompositeOperation='source-over';x.globalAlpha=.55*(C.a||1);x.drawImage(casterShadow(o.s).c,ox+b[0]-casterShadow(o.s).pad,oy+b[1]-casterShadow(o.s).pad,b[2]+2*casterShadow(o.s).pad,b[3]+2*casterShadow(o.s).pad)}
   else{x.globalCompositeOperation='destination-out';x.globalAlpha=1;x.drawImage(o.s.c,ox+b[0],oy+b[1],b[2],b[3])}}
  if(sc.mouth){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-out';x.drawImage(caveMask(cur.scene,sc.mouth).hard,0,0)}
  x.globalCompositeOperation='source-over';x.globalAlpha=1;return true;
 }
 function mouthLive(t,Q){
  const rm=RMQ.matches,tt=rm?0:t,[y0,y1]=Q.sea;
  ctx.save();ctx.beginPath();ctx.rect(Q.x0,y0-4,Q.x1-Q.x0,y1-y0+4);ctx.clip();
  const n=Math.floor((y1-y0)/9);
  for(let i=0;i<n;i++){const y=y0+3+i*9,k=i/(n-1||1),dir=i%2?1:-1,off=(((tt*(6+k*16)*dir+i*37)%100)+100)%100-100;
   ctx.globalAlpha=.1+k*.22;ctx.drawImage(T.wave,off+Q.x0-40,y-4+Math.sin(tt*.9+i*1.3)*1,900,8)}
  ctx.globalCompositeOperation='lighter';column(tt,PAL.moon,Q.mx,y0,y1,3,.5,4,3.4);
  if(beamOn()){const W=sweepAt(t);CVD.mouth=W.g;if(W.g>.01){ctx.globalAlpha=.3*W.g;ctx.save();ctx.translate(Q.mx-10+W.c*40,(y0+y1)/2);ctx.scale(70,(y1-y0)*.45);ctx.fillStyle=T.spot;ctx.fillRect(-1,-1,2,2);ctx.restore()}}else CVD.mouth=0;
  ctx.restore();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 const near=(x,y)=>cur.sc.lantern&&CVD.lx?Math.max(0,1-Math.hypot(x-CVD.lx,(y-CVD.ly)*.8)/240):0;   // how close to the lantern (0..1)
 function poolLive(t,Q,D){
  const rm=RMQ.matches,tt=rm?0:t;
  ctx.save();ctx.beginPath();ctx.ellipse(Q.x,Q.y,Q.rx,Q.ry,0,0,6.283);ctx.clip();ctx.globalCompositeOperation='lighter';
  column(tt*.8,PAL.moon,Q.mx,Q.y-Q.ry,Q.y+Q.ry,4,.34,9,2.2);   // the mouth's moonlight, held in the water
  let a=0;if(cur.sc.lantern&&CVD.lx){const lx=Math.max(Q.x-Q.rx+8,Math.min(Q.x+Q.rx-8,CVD.lx));
   a=Math.max(0,1-Math.abs(CVD.lx-lx)/120)*Math.max(0,1-Math.abs(CVD.ly+60-Q.y)/170);CVD.pool=a;
   if(a>.01){ctx.globalAlpha=.55*a;ctx.save();ctx.translate(lx,Q.y);ctx.scale(40,Q.ry*1.1);ctx.fillStyle=T.warm;ctx.fillRect(-1,-1,2,2);ctx.restore();
    column(tt*1.3,PAL.lampHi,lx,Q.y-Q.ry,Q.y+Q.ry,8,a,3,2)}}else CVD.pool=0;
  // ripples from the drips that fell into it
  for(const r of D)if(r.pool&&r.age<1.4){const k=r.age/1.4,R=2+r.age*15,g=near(r.x,r.y);
   ctx.globalAlpha=(1-k)*(.22+.55*g);ctx.strokeStyle=g>.25?PAL.lampHi:PAL.moon;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(r.x,r.y,R,R*.28,0,0,6.283);ctx.stroke();
   if(R>6){ctx.globalAlpha*=.5;ctx.beginPath();ctx.ellipse(r.x,r.y,R*.55,R*.55*.28,0,0,6.283);ctx.stroke()}}
  ctx.restore();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 const G=1500;   // px/s², gravity for the drips (the cave is ~3.5 m high: a drop falls in ~.6 s)
 function dripsLive(t,Q){
  if(!Q._p){const r=seeded(Q.seed||5);Q._p=Q.pts.map(p=>{const f=Math.sqrt(2*(p[2]-p[1])/G);return {x:p[0],y0:p[1],y1:p[2],pool:p[3],f,T:f+1.1+r()*2.4,ph:r()*9}})}
  const tt=RMQ.matches?Q.freeze:t,out=[];let drops=0,hang=0,ys=0;
  ctx.globalCompositeOperation='lighter';
  for(const d of Q._p){const u=(tt+d.ph)%d.T,hold=d.T-d.f,g=near(d.x,d.y0+40);
   if(u<hold){const k=u/hold,ry=.8+k*1.1;hang++;ys+=k;   // a bead swelling at the tip
    ctx.globalAlpha=.25+.3*k+.45*g;ctx.fillStyle=g>.3?PAL.lampHi:PAL.moon;ctx.beginPath();ctx.ellipse(d.x,d.y0+ry,.7+k*.5,ry,0,0,6.283);ctx.fill()}
   else{const v=u-hold,y=d.y0+.5*G*v*v,gg=near(d.x,y);drops++;ys+=y;   // falling: a short streak that glints near the lantern
    ctx.globalAlpha=Math.min(1,.3+.8*gg);ctx.fillStyle=gg>.25?PAL.lampHi:PAL.moon;ctx.fillRect(d.x-.6,y-5,1.2,5.5);
    if(gg>.2){ctx.globalAlpha=gg*.5;ctx.save();ctx.translate(d.x,y);ctx.scale(6,6);ctx.fillStyle=T.warm;ctx.fillRect(-1,-1,2,2);ctx.restore()}}
   const age=u;   // the last drop landed at the end of the previous cycle
   out.push({x:d.x,y:d.y1,pool:d.pool,age});
   if(!d.pool&&age<.22){const k=age/.22,gg=near(d.x,d.y1);ctx.globalAlpha=(1-k)*(.3+.6*gg);ctx.fillStyle=gg>.25?PAL.lampHi:PAL.moon;
    for(const s of [-1,1])ctx.fillRect(d.x+s*(1+k*5),d.y1-2-k*5+k*k*6,1,1);ctx.fillRect(d.x-1,d.y1-.6,2,1)}}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  CVD.drops=drops;CVD.hang=hang;CVD.ys=ys;CVD.rip=out.filter(r=>r.pool&&r.age<1.4).length;
  return out;
 }
 function cave(t,sc){
  // the light lives where the lantern is: in Aris's hand (lx,ly set by hero()); without him, roughly at his hand
  const cx=heroDrawn?lx:hx,cy=heroDrawn?ly:hy-44,tt=RMQ.matches?0:t;CVD.lx=cx;CVD.ly=cy;
  // warm, uneven flicker (a flame, not a bulb); steady under reduced motion
  const fl=1+.03*Math.sin(tt*13.1)+.02*Math.sin(tt*7.3+1)+.012*Math.sin(tt*23.7+2);CVD.fl=fl;CVD.ncov=0;   // Γ5α2: the GL stage reads the flicker
  // the hot core of the light around the flame (the wide warm falloff is baked into the darkness sheet: T.dk)
  ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=.2*fl;ctx.save();ctx.translate(cx,cy);ctx.scale(110*fl,110*fl);ctx.fillStyle=T.glow;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  // darkness: the baked sheet, the shadows, the mouth lifted out — composed small, drawn once
  if(!DKC){DKC=mk(400,250);SHC=mk(400,250)}
  const x=DKC.getContext('2d'),w=2000*fl,h=1560*fl;   // taller than wide: the flame lights the vault above more than the floor beside
  x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;
  x.globalCompositeOperation='copy';x.drawImage(T.dk,(cx-w/2)/2,(cy-h/2)/2,w/2,h/2);x.globalCompositeOperation='source-over';
  if(sc.mouth){x.globalCompositeOperation='destination-out';x.drawImage(caveMask(cur.scene,sc.mouth),0,0);x.globalCompositeOperation='source-over'}
  if(sc.shadows&&CVD.shadows&&caveShadows(sc,cx,cy,hy))x.drawImage(SHC,0,0);else if(!CVD.shadows||!sc.shadows)CVD.sh={};   // after the mouth: a shadow also cuts the moonlit wedge
  ctx.drawImage(DKC,0,0,800,500);
  // the flame itself glows through — unless an occluder standing in front of Aris covers it
  CVD.cov=covered(cx,cy);if(CVD.cov)return;
  const nk=npcCover(cx,cy,heroDrawn?hy:-1e9);CVD.ncov=nk;if(nk>=.98)return;   // Γ5α1: …or a figure standing in front of him (RND.order depth)
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55*fl*(1-nk);ctx.save();ctx.translate(cx,cy);ctx.scale(22*fl,22*fl);ctx.fillStyle=T.flame;ctx.fillRect(-1,-1,2,2);ctx.restore();
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 // Γ5α1 (Γ4β note 3): how much of the flame's glow at (x,y) is hidden by an NPC whose ground line is in front of the
 // hero's (by)? Reads this frame's rig sprite around the flame (a 5x5 grid, 6 px apart) — only when one stands there.
 function npcCover(x,y,by){
  if(!cur)return 0;let k=0;
  for(const n of cur.npc){const R=n.R,b=n.box;if(!R||!R.c||n.base<=by+.001||NPCD.hide===n.id)continue;
   const x0=n.x+b[0],y0=n.base+b[1];if(x<x0-12||y<y0-12||x>x0+b[2]+12||y>y0+b[3]+12)continue;
   // Γ5α2 (Γ5α1 note 3): read only the 25-point grid's box around the flame, once per frame per figure
   const gx0=Math.max(0,((x-12-x0)*R.k)|0),gy0=Math.max(0,((y-12-y0)*R.k)|0),gx1=Math.min(R.c.width,(((x+12-x0)*R.k)|0)+1),gy1=Math.min(R.c.height,(((y+12-y0)*R.k)|0)+1);
   if(gx1<=gx0||gy1<=gy0)continue;
   // Γ5 (Γ5α2 note 3): a padded box is read and reused for up to 3 frames while the 25-point box stays inside it
   let rd=R.rd;if(!rd||frame-rd.f>2||frame<rd.f||gx0<rd.x||gy0<rd.y||gx1>rd.x+rd.w||gy1>rd.y+rd.h){const pd=Math.ceil(8*R.k),ax=Math.max(0,gx0-pd),ay=Math.max(0,gy0-pd),bx=Math.min(R.c.width,gx1+pd),by=Math.min(R.c.height,gy1+pd);
    try{rd=R.rd={f:frame,x:ax,y:ay,w:bx-ax,h:by-ay,d:R.cx.getImageData(ax,ay,bx-ax,by-ay).data}}catch(e){continue}R.reads=(R.reads||0)+1}
   let hit=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const px=(((x+i*6-x0)*R.k)|0)-rd.x,py=(((y+j*6-y0)*R.k)|0)-rd.y;
    if(px>=0&&py>=0&&px<rd.w&&py<rd.h&&rd.d[(py*rd.w+px)*4+3]>128)hit++}
   k=Math.max(k,hit/25)}
  return k;
 }
 // is (x,y) covered by an opaque pixel of an occluder in front of the hero? (alpha masks read once per sprite)
 function covered(x,y,by){
  if(!cur)return false;if(by==null)by=hy;
  for(let i=0;i<cur.occ.length;i++){const o=cur.occ[i],b=o.box;
   if(o.base<=by+.001||x<b[0]||y<b[1]||x>=b[0]+b[2]||y>=b[1]+b[3]||!o.s.ok)continue;
   if(!o.s.mask){const c=o.s.c;try{o.s.mask={w:c.width,k:c.width/b[2],a:c.getContext('2d').getImageData(0,0,c.width,c.height).data}}catch(e){o.s.mask={none:1}}}
   if(o.s.mask.none)continue;
   const m=o.s.mask,px=((x-b[0])*m.k)|0,py=((y-b[1])*m.k)|0;
   if(m.a[(py*m.w+px)*4+3]>128)return o.id}
  return false;
 }
 // tests: which occluders in front of a hero standing at (x,y) cover his feet (a 9x6 grid over legs and shoes)?
 function feetCovered(x,y){
  const s=scaleAt(y),out=new Set();
  for(let i=0;i<9;i++)for(let j=0;j<6;j++){const id=covered(x+(i/8-.5)*32*s,y-(.5+j*9)*s,y);if(id)out.add(id)}
  return [...out];
 }
 /* Γ5: the environment handed to js/atmo.js each frame (one object, reused) */
 const HASA=typeof ATMO!=='undefined';let FS=1;
 const AE={ctx,cv:null,dpr:1,t:0,tt:0,dt:0,sc:null,scene:'',LT:false,bm:null,lamp:null,ox:0,mg:1,PX,thw:0,sweep:0,lx:0,ly:0,glOn:false,fs:1};
 function atmoEnv(t,dt,sc,LT,bm,ox){
  const E=AE;E.cv=cv;E.dpr=dpr;E.t=t;E.dt=dt;E.sc=sc;E.scene=cur.scene;E.LT=!!LT;E.bm=bm;E.lamp=sc.lamp||null;E.ox=ox;E.mg=sc.moon?MG:.6;E.fs=FS;
  E.thw=LT&&sc.lamp.tower?towerHW(sc.lamp):0;E.sweep=beamOn()&&sc.shaft&&sc.shaft.sweep?sweepAt(t).g:0;E.lx=0;E.ly=0;E.glOn=false;return E;
 }
 let lastT=0,heroDrawn=false;
 const OVS=document.getElementsByClassName('ov show');  // live collection: no per-frame querySelector
 const START=document.getElementById('start');
 const CUA=document.getElementsByClassName('cu art');  // B5: a close-up covers the whole scene
 function draw(now){
  if(document.hidden||!cur||!S)return;
  if(inDraw)return;inDraw=true;try{drawFrame(now)}finally{inDraw=false}
 }
 function drawFrame(now){
  if(START&&START.classList.contains('show'))return;   // ΣΤ3: the title / pause menu (#start) is opaque over the stage — nothing to draw under it
  frame++;
  if((OVS.length||CUA.length)&&frame%4)return; // an overlay or a close-up hides most of the scene: draw at ~15 fps
  const t=now/1000,dt=Math.max(0,Math.min(.1,lastT?t-lastT:0));lastT=t;
  const sc=cur.sc;DW=typeof dawnLit==='function'&&dawnLit();   // Ζ8β: the dawn's real light (js/art.js dawnLit)
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  /* 1. background */
  if(cur.bg.ok)ctx.drawImage(cur.bg.c,0,0,800,500);else{ctx.fillStyle='#000';ctx.fillRect(0,0,800,500)}
  if(sc.moon&&!DW)moonHalo(sc,t);else{ML=1;MG=1;LK=1}   // Ζ8β: no moon at dawn
  /* 2. mid / live: clouds cross the moon, then the parallax silhouettes, then the water with its reflections */
  if(sc.sea){clouds(t);if(sc.moon&&!DW)moonVeil(sc,t)}
  if(cur.par.length)parallax(cur,dt);
  const LT=beamOn()&&sc.lamp,ox=LT&&sc.lamp.par?PX[sc.lamp.par]||0:0;let bm=null;
  if(LT){bm=beamAt(t,sc.lamp);if(cur.touch.length){for(const o of cur.touch)touchPrep(o,sc.lamp);touchLevels(cur,sc.lamp,bm,ox)}}
  else if(beamOn()&&sc.shaft&&sc.shaft.sweep&&cur.touch.length)sweepLevels(t,cur,{...sc.shaft.sweep,top:sc.shaft.top});   // Γ3α: the beam through the window
  else for(const o of cur.touch)o.a=0;
  HL.LT=!!LT;HL.bm=bm;HL.ox=ox;   // Γ4α: the hero reads the beam's spill for his own light
  if(frame%30===1||!AE.cv){FS=cv.clientWidth&&cv.clientWidth<600?.55:1}   // Γ5 (Γ5α2 note 2): the lamp's flare is capped on small screens
  const E=atmoEnv(t,dt,sc,LT,bm,ox);if(HASA)ATMO.update(E);
  if(sc.sea){reflections(t,sc,sc.sea[0],sc.sea[1]);if(LT)beamGlint(bm,sc.lamp,ox,sc.sea[0],sc.sea[1],t);sea(t,sc.sea[0],sc.sea[1]);if(sc.moon||sc.refl)troughs(t,sc.sea[0],sc.sea[1]);if(HASA)ATMO.sea(E)}
  if(sc.ghosts)ghosts(t,sc.ghosts,true);
  if(sc.ship)shipLive(t,sc.ship);   // Ε2: the next boat, out beyond the lamp room's glass
  {const g=sc.signal;if(g&&!g.front)signalLive(t,g)}   // Ζ7: the storm lamp seen from the cape (far, behind the front layer)
  if(sc.mouth){mouthLive(t,sc.mouth);if(HASA)ATMO.mouth(E)}   // Γ3γ: the sea seen through the cave's mouth (behind the rock of the front layer)
  if(cur.front&&cur.front.ok)ctx.drawImage(cur.front.c,0,0,800,500);
  if(sc.drips){const D=dripsLive(t,sc.drips);if(sc.pool)poolLive(t,sc.pool,D)}
  if(sc.shore)shore(t,sc,sc.shore,bm,sc.lamp,ox);
  if(sc.foam)foamLive(t,dt,sc.foam);   // Ζ8β: the white water round the Ξέρες, on the pulse
  if(sc.warm)warm(t,sc.warm);
  if(sc.farLamp)farLamp(t,sc.farLamp);   // Ζ8α: the lighthouse's flash in the café's window (held: it stares)
  if(sc.clock)clockLive(t,sc.clock);     // Ζ8α: the café's wall clock — the night's own time, and its pendulum
  {const g=sc.signal;if(g&&g.front)signalLive(t,g)}   // Ζ7: the storm lamp in Nikos's hand on the beach (near: over the front layer)
  if(BH!=null&&beamOn()&&sc.holdGlow)for(const g of sc.holdGlow){ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,g.r);gr.addColorStop(0,'rgba(255,246,216,'+g.a+')');gr.addColorStop(1,'rgba(255,246,216,0)');ctx.fillStyle=gr;ctx.fillRect(g.x-g.r,g.y-g.r,g.r*2,g.r*2);ctx.globalCompositeOperation='source-over'}   // Ζ4: the stopped beam on the café's glass
  if(sc.strip)stripLive(t,sc.strip);
  if(sc.lens)lensLive(t,sc.lens);   // Ε2: the burner in the lens (an ember, or the lit core and its travelling bull's eye)
  for(const o of cur.touch)if(!o.occ)touchDraw(o);
  if(sc.ghosts)ghosts(t,sc.ghosts,false);
  if(sc.fog)fog(t,sc.fog);
  if(HASA)ATMO.back(E);   // Γ5: far/mid rain, splashes, fog bands, spray (outdoors); rain on the window (inside)
  if(sc.leds)leds(t,sc.leds);else LED.n=LED.total=0;   // Ε1: the store's racks
  if(sc.red)redGlow(t,sc.red);
  if(sc.eye)eye(t,sc.eye);
  /* 3. depth-sorted characters + foreground occluders */
  const showHero=cur.scene===S.scene,L=depth(cur,hy,showHero);heroDrawn=false;
  for(let i=0;i<L.length;i++){const it=L[i];if(it.h){if(showHero)hero(t,dt)}else if(it.n){if(it.n.rig)npcRig(t,dt,it.n);else npc(t,it.n)}else{if(it.o.drift)driftSprite(t,it.o);else drawSprite(it.o.s,0,0);if(cur.touch.length)for(const o of cur.touch)if(o.occ===it.o.id)touchDraw(o)}}
  if(HASA){E.mg=MG;ATMO.front(E)}   // Γ5: the near rain in front of the figures, a faint low sea-mist at the very bottom
  if(sc.moon&&ML<1){ctx.globalAlpha=(1-ML)*.2;ctx.fillStyle=PAL.ink0;ctx.fillRect(0,0,800,500);ctx.globalAlpha=1}  // a cloud on the moon: the night closes in
  /* 4. light & fx */
  if(beamOn()){if(sc.lamp){ctx.save();ctx.translate(ox,0);const b=beam(t,sc.lamp);ctx.restore();spill(sc.lamp,b,ox);if(sc.sea)seaSpot(b,sc.lamp,sc.sea[0],sc.sea[1],ox)}if(sc.win)windowLight(t,sc.win)}
  const dk=sc.dark&&sc.dark();if(dk){ctx.globalAlpha=dk;ctx.fillStyle='#000';ctx.fillRect(0,0,800,500)}
  if(sc.glow!==undefined)glowLive(t,sc.glow);else GLW.n=0;   // Ζ11α: the phone's screen in Aris's room (after the dark: the one light there)
  if(sc.shaft){shaft(t,cur.scene,sc.shaft);legShade()}else SW.n=0;
  ctx.globalAlpha=DW?.07:.22;ctx.fillStyle='#050101';ctx.fillRect(0,0,800,500);ctx.globalAlpha=1;   // Ζ8β: the night's wash lifts at dawn
  if(sc.lantern){cave(t,sc);if(HASA){E.lx=CVD.lx;E.ly=CVD.ly;ATMO.cave(E)}}
  if(NAV.debug)NAV.draw(ctx,cur.scene);  // walk mesh overlay (?nav)
  if(typeof GLX!=='undefined'){GLX.step(now);E.glOn=GLX.on;if(HASA)ATMO.post(E);GLX.light(lights(t,sc,LT,ox));GLX.frame(now)}   // Γ5: glitch/judgement levels every frame; their 2D fallback when GL is off   // Γ5α1: the WebGL post stage (js/gl.js) takes this finished 2D frame; Γ5α2: with its lights
 }
 /* Γ5α2: the light sources handed to the WebGL stage each frame, in 0..1 of the 800×500 stage with y UP (the GL texture is
    flipped). beam: lamp origin (with its parallax shift), signed length of the swinging beam /800, strength; beamB: half-width
    at its tip /500, facing (sin: >0 toward us), the tower's half-width /800 while it points away (nothing over the tower),
    the core's flare; lantern: Aris's lantern (lx,ly from the rig), strength × flicker, how much of the flame is visible; moon:
    sc.moon × MG (dims under cloud, steps back while the lamp burns) — inside, the window's moonlight; in the cave, the mouth. */
 const GLL={beam:[0,0,0,0],beamB:[0,0,0,0],lantern:[0,0,0,0],moon:[0,0,0,0]};
 function towerHW(L){
  if(L.thw!=null)return L.thw;let mn=L.x,mx=L.x,c='',a=[];
  const take=()=>{if((c==='M'||c==='L')&&a.length>=2){mn=Math.min(mn,a[0]);mx=Math.max(mx,a[0]);a=a.slice(2);return true}
   if(c==='H'&&a.length>=1){mn=Math.min(mn,a[0]);mx=Math.max(mx,a[0]);a=a.slice(1);return true}
   if(c==='V'&&a.length>=1){a=a.slice(1);return true}
   if(c==='Q'&&a.length>=4){mn=Math.min(mn,a[0],a[2]);mx=Math.max(mx,a[0],a[2]);a=a.slice(4);return true}return false};
  for(const tk of (L.tower||'').match(/[A-Za-z]|-?\d*\.?\d+/g)||[]){if(/[A-Za-z]/.test(tk)){c=tk.toUpperCase();a=[]}else{a.push(+tk);while(take());}}
  return L.thw=Math.max(L.x-mn,mx-L.x);
 }
 function lights(t,sc,LT,ox){
  const b=GLL.beam,bb=GLL.beamB,ln=GLL.lantern,mo=GLL.moon;b.fill(0);bb.fill(0);ln.fill(0);mo.fill(0);
  if(LT){const L=sc.lamp,a=beamAt(t,L),f=Math.max(0,a.s),f4=f*f*f*f,g=(1+a.s)/2;
   b[0]=(L.x+ox)/800;b[1]=1-L.y/500;b[2]=a.len/800;b[3]=L.k*(DW?.3:1);   // Ζ8β: pale in the daylight
   bb[0]=L.w*(1+.7*f)/500;bb[1]=a.s;bb[2]=a.s<0&&L.tower?towerHW(L)/800:0;bb[3]=Math.min(1,.03+.22*g*g+.75*f4)*(a.s<0&&L.tower?.15:1)*(FS<1?.6:1)}
  if(sc.lantern&&CVD.lx){ln[0]=CVD.lx/800;ln[1]=1-CVD.ly/500;ln[2]=CVD.fl||1;ln[3]=CVD.cov?0:1-(CVD.ncov||0)}
  if(sc.moon){mo[0]=sc.moon[0]/800;mo[1]=1-sc.moon[1]/500;mo[2]=MG}
  else if(sc.shaft){const c=sc.shaft.src||[590,186];mo[0]=c[0]/800;mo[1]=1-c[1]/500;mo[2]=.5*(beamOn()?sc.shaft.litK||.45:1)}   // Ε1: the store's moon comes in through its door (src)
  else if(sc.mouth){mo[0]=sc.mouth.mx/800;mo[1]=1-372/500;mo[2]=.32}
  else if(sc.strip){mo[0]=sc.strip.x/800;mo[1]=1-sc.strip.y/500;mo[2]=.36}   // Ε4: the vault's strip light is its cold key
  return GLL;
 }

 resize();
 window.addEventListener('resize',()=>{if(resize()&&S)build()});
 /* ΣΤ3: the 2D stage's pixel ratio cap — js/gl.js sets 1 while WebGL runs at «low» (its output is 1× and CSS scales it up), so a
    phone paints a quarter of the pixels and the GL stage uploads #cv as it is (no per-frame downscale copy); 2 otherwise */
 let inDraw=false;
 function dprCap(n){n=n===1||n===1.5?n:2;   /* ΣΤ5: «low» asks for 1.5× (1× was too soft on DPR 2–3 screens) */if(n===dcap)return dpr;dcap=n;if(resize()&&S){build();if(!inDraw&&cur){const f=frame;try{draw(performance.now())}catch(e){}frame=f}}return dpr}   // redrawn at once outside a frame: #cv is never left blank
 return {hold:v=>{BH=v?1:null;return BH!=null},get held(){return BH!=null},build,draw,heroScale,dprCap,get builtAt(){return builtAt},get dpr(){return dpr},get frames(){return frame},   // ΣΤ3 tests: frames really drawn (none under #start, none while hidden)
  ready:()=>!!(cur&&S&&cur.scene===S.scene&&cur.bg.ok),
  signal:()=>({y:SIG.y,a:SIG.a}),   // Ζ7 tests: the storm lamp's height and flicker now
  order:y=>order(y).map(i=>i.id),feetCovered,
  drift:id=>DRIFT[id]?{...DRIFT[id]}:null,   // Ζ10 tests: where a drifting sprite (the doctor's boat) was last drawn
  touch:id=>{const o=cur&&cur.touch.find(o=>o.id===id);return o?o.a:0},   // tests: how strongly the beam lights `id` now
  par:()=>({...PX}),moonLight:()=>ML,moonGlow:()=>MG,
  cafe:()=>({far:{...FL},clock:{...CLK},fire:{...FIRE},hero:RIG.lit.fire||0}),   // Ζ8α tests: the far lamp's flare / ray, the clock's hands and pendulum, the flames' reach
  spill:()=>({...SP}),
  glow:()=>({...GLW}),   // Ζ11α tests: how many screen lights were drawn last frame, and the strongest
  foam:()=>({n:FOAM.n,per:FOAM.per,bpm:FOAM.bpm}),dawn:()=>DW,   // Ζ8β tests
  motes:()=>({...SW}),
  leds:()=>({...LED}),
  lens:()=>({...LNS}),   // Ε2 tests: the burner (core, ember), the travelling bull's eye (glint, gx), the next boat's lights (ship, sx)   // Ε1 tests: LEDs lit in the last frame (n of total) and a signature of which (it changes as they blink)
  shore:()=>({...SWH}),
  strip:()=>({...STP}),   // Ε4 tests: the vault's strip light level this frame
  rig:()=>{const R=RIG,P=R.P||{};return JSON.parse(JSON.stringify({ph:R.ph,amp:R.amp,run:R.run,vf:R.vf,face:R.face,glance:R.glance,dist:R.dist,hemX:R.hemX,lit:R.lit,
   hand:P.hand,neck:P.neck,head:P.head,feet:P.feet,knees:P.knees,lantern:[lx,ly],cost:R.nc?R.cost/R.nc:0,frames:R.nc}))},   // Γ4α tests: gait phase / blend (amp, run), visual facing, glance, lights on him, joints in world px, ms per hero draw
  npcs:o=>{if(o&&'probe' in o)NPCD.probe=!!o.probe;if(o&&'hide' in o)NPCD.hide=o.hide||null;const out={};
   for(const n of (cur?cur.npc:[]))if(n.R)out[n.id]={sig:n.R.sig,pose:n.R.pose,lit:{...n.R.lit},cost:n.R.nc?n.R.cost/n.R.nc:0,frames:n.R.nc,x:n.x,base:n.base,box:n.box};
   return JSON.parse(JSON.stringify(out))},   // Γ4β tests: per NPC rig — pose signature, canvas checksum (probe), lights on it, ms per draw; hide: leave one out of the frame
  npcCost:()=>{const out={};for(const n of (cur?cur.npc:[]))if(n.R){out[n.id]=n.R.nc?n.R.cost/n.R.nc:0;n.R.cost=0;n.R.nc=0}return out},
  rigCost:()=>{const c=RIG.nc?RIG.cost/RIG.nc:0;RIG.cost=0;RIG.nc=0;return c},
  cave:o=>{if(o&&'shadows' in o)CVD.shadows=!!o.shadows;return JSON.parse(JSON.stringify(CVD))}};   // Γ3γ tests: drops falling / beads hanging / ripples in the pool, ys (moves), lantern (lx,ly), covered, shadows per caster {a,len,dx,dy,behind}; cave({shadows:false}) turns them off   // Γ3β tests: swash run-up (w 0..1), beam glint in the wet sand (g, x)   // Γ3α tests: dust motes drawn last frame (n), moon shaft strength (a), beam sweep through the window (s, x)
})();
