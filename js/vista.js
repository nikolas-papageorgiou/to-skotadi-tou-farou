/* Το Σκοτάδι του Φάρου — vista (Γ6): the living title scene behind the #start card and the three illustrated endings (#ePic)
   (classic script, loaded after js/art.js for PAL; shares the global scope with the other js/ files). Exposes one global: VISTA.

   Title (#start, canvas #tcv): a night Aegean cape, the dark lighthouse, the sea moving, rain and two fog bands. Every ~12 s
   the lamp tries to light — a stutter of flickers, then one weak sweep right → towards us → left that dies over the title
   (the beam's light runs across the letters: CSS vars --tb / --tx on #tTl) — and the ΑΡΓΟΣ eye in the keeper's-house window
   flares red as it fails. Its layout is parametric (portrait: lighthouse above the card; landscape: the card on the left).
   Endings (#ePic, one canvas, logical 800×400): one frame per verdict, each with its own composition, key light and mood —
     clean    «Καθαρή συνείδηση»: clear dawn, the lamp lit by human hands, the caique safe on a calm sea, Aris at the door;
     forgiven «Αξίζει συγχώρεση»: grey misty dawn, the lamp lit through fog, kyra-Maria offering a cup to Aris on the steps
              (if he refused the hand, she waits in the café's lit door instead);
     lost     «Βυθισμένος στη μιζέρια»: night and rain, Aris alone on the quay's end, the lighthouse dark, the ΑΡΓΟΣ eye in the fog.
   Flags: f.late → the overturned «Άγιος Νικόλαος» on the rocks; f.argos kill → no eye · advisor → a green eye · otherwise red.
   Cost (§5.3): static layers (sky, cape, figures, vignette) are baked once per size into offscreen canvases; each frame blits
   them and strokes a few batched paths (waves, rain) plus a handful of gradients; ≤30 fps; nothing runs while the overlay is
   hidden or the tab is in the background; under prefers-reduced-motion one still frame (all the information stays visible).
   Seeded everywhere (lcg): the same picture every time. Colours only from PAL (§5.1). */
const VISTA=(()=>{
 const RMQ=RMOT;   // ΣΤ2: the shared reduced-motion switch (js/a11y.js)
 const TAU=Math.PI*2;
 const lcg=s=>()=>(s=(s*9301+49297)%233280)/233280;
 const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
 const sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
 const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 const A=(h,a)=>{const c=rgb(h);return `rgba(${c[0]},${c[1]},${c[2]},${cl(a).toFixed(3)})`};
 const mix=(h1,h2,k)=>{const a=rgb(h1),b=rgb(h2);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('')};
 const lin=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,col])=>g.addColorStop(o,col));return g};
 const blob=(c,x,y,rx,ry,col,a)=>{if(!(rx>0)||!(ry>0)||a<=0)return;c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);
  g.addColorStop(0,A(col,a));g.addColorStop(.5,A(col,a*.42));g.addColorStop(1,A(col,0));c.fillStyle=g;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore()};
 const layer=(w,h)=>{const v=document.createElement('canvas');v.width=Math.max(1,w|0);v.height=Math.max(1,h|0);return v};
 const breath=t=>.5+.5*Math.sin(t*TAU/3.2);   // ΑΡΓΟΣ breathes in 3.2 s (§5.2)

 /* ---------- seeded material ---------- */
 const mkWaves=(n,seed)=>{const r=lcg(seed);return Array.from({length:n},()=>({x:r(),d:r(),l:r(),ph:r()}))};
 const RAIN=(()=>{const r=lcg(311);return Array.from({length:420},()=>({x:r(),ph:r(),z:r(),l:r()}))})();
 let FOG=null;   // one tileable fog strip (mist colour), reused by every scene
 const fogTex=()=>{if(FOG)return FOG;const w=1024,h=128,v=layer(w,h),c=v.getContext('2d'),r=lcg(77);
  for(let i=0;i<64;i++){const x=r()*w,y=h*(.32+r()*.36),rx=50+r()*130,ry=rx*(.14+r()*.16),a=.1+r()*.14;for(const dx of [-w,0,w])blob(c,x+dx,y,rx,ry,PAL.mist,a)}
  return FOG=v};
 // a jagged polyline through key points (seeded), for cliffs, rocks and quays
 const jag=(pts,amp,step,seed)=>{const r=lcg(seed),out=[];for(let i=0;i<pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1],n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/step));
  for(let k=0;k<n;k++){const u=k/n;out.push([x0+(x1-x0)*u+(k?(r()-.5)*amp*.6:0),y0+(y1-y0)*u+(k?(r()-.5)*amp:0)])}}out.push(pts[pts.length-1]);return out};
 const poly=(c,P)=>{c.beginPath();c.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)c.lineTo(P[i][0],P[i][1]);c.closePath()};
 const line=(c,P,i0=0,i1=P.length)=>{c.beginPath();c.moveTo(P[i0][0],P[i0][1]);for(let i=i0+1;i<i1;i++)c.lineTo(P[i][0],P[i][1])};

 /* ---------- painters ---------- */
 function stars(c,W,hz,n,seed,a){const r=lcg(seed);for(let i=0;i<n;i++){const x=r()*W,y=Math.pow(r(),1.5)*hz*.85,s=r(),z=s>.93?1.7:1;
  c.fillStyle=A(PAL.moon,a*(.2+.8*s)*(1-y/hz));c.fillRect(x,y,z,z)}}
 function clouds(c,x,y,w,h,col,a,seed){const r=lcg(seed);for(let i=0;i<14;i++)blob(c,x+(r()-.5)*w,y+(r()-.5)*h*.6,w*(.16+r()*.2),h*(.3+r()*.3),col,a*(.55+r()*.45))}
 function moon(c,x,y,r,a){blob(c,x,y,r*12,r*10,PAL.moon,.08*a);blob(c,x,y,r*3,r*3,PAL.moon,.2*a);
  c.fillStyle=A(PAL.moonDisc,.95*a);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  c.fillStyle=A(PAL.moonDk,.35*a);c.beginPath();c.arc(x+r*.3,y-r*.2,r*.28,0,TAU);c.arc(x-r*.35,y+r*.3,r*.18,0,TAU);c.fill()}
 // the sea's moving wave lines: depth d → perspective row, length, drift; glints = columns of reflected light [x, half-width, colour, alpha]
 function waves(c,WV,W,hz,H,t,o){const B=[[],[],[],[]],G=[],span=W*1.3,sc=o.sc||1;
  for(const w of WV){const d=w.d,y=hz+(H-hz)*(.015+.985*Math.pow(d,1.8)),L=sc*(3+44*d*d)*(.45+w.l);
   let x=(w.x*span+t*(o.sp||8)*sc*(.25+d)+Math.sin(t*.7+w.ph*TAU)*5*d*sc)%span;if(x<0)x+=span;x-=W*.15;
   if(o.x0!==undefined&&x<o.x0)continue;
   const fl=.5+.5*Math.sin(t*(.8+w.l)+w.ph*TAU);B[Math.min(3,(fl*4)|0)].push(x,y,L);
   if(o.glints)for(const g of o.glints){const q=Math.exp(-Math.pow((x-g[0])/(g[1]*(.35+d)),2));if(q>.06)G.push(x,y,L*(.5+.7*q),g[2],g[3]*q*(.3+.7*fl)*(.3+.7*d))}}
  c.lineCap='round';
  B.forEach((P,k)=>{if(!P.length)return;c.strokeStyle=A(o.col,o.a*(.25+.25*k));c.lineWidth=(o.lw||1)*sc;c.beginPath();
   for(let i=0;i<P.length;i+=3){c.moveTo(P[i]-P[i+2]/2,P[i+1]);c.lineTo(P[i]+P[i+2]/2,P[i+1])}c.stroke()});
  c.save();c.globalCompositeOperation='lighter';c.lineWidth=1.3*(o.lw||1)*sc;
  for(let i=0;i<G.length;i+=5){c.strokeStyle=A(G[i+3],G[i+4]);c.beginPath();c.moveTo(G[i]-G[i+2]/2,G[i+1]);c.lineTo(G[i]+G[i+2]/2,G[i+1]);c.stroke()}
  c.restore()}
 function rain(c,W,H,t,n,col,a,sl,sc,clip){const S=[[],[],[]];
  for(let i=0;i<n&&i<RAIN.length;i++){const d=RAIN[i],z=d.z<.5?0:d.z<.85?1:2,sp=(.75+z*.55)*H*1.05,len=(7+z*10+d.l*7)*sc,
   y=((d.ph*H*1.3+t*sp)%(H*1.3))-H*.15,x=d.x*W*1.25-W*.12+y*sl;S[z].push(x,y,len)}
  c.save();if(clip){clip(c);c.clip()}c.lineCap='butt';
  S.forEach((P,z)=>{c.strokeStyle=A(col,a*(.42+.32*z));c.lineWidth=(.55+.45*z)*sc;c.beginPath();
   for(let i=0;i<P.length;i+=3){c.moveTo(P[i],P[i+1]);c.lineTo(P[i]+P[i+2]*sl,P[i+1]+P[i+2])}c.stroke()});
  c.restore()}
 function fog(c,W,y,h,off,a){if(a<=0)return;const T=fogTex(),tw=Math.max(W*1.5,h*6);let o=off%tw;if(o<0)o+=tw;
  c.save();c.globalAlpha=cl(a);c.drawImage(T,-o,y-h/2,tw,h);c.drawImage(T,tw-o,y-h/2,tw,h);c.restore()}
 function vignette(c,W,H,k,left){const g=c.createRadialGradient(W/2,H*.48,Math.min(W,H)*.25,W/2,H*.5,Math.hypot(W,H)*.6);
  g.addColorStop(0,A(PAL.ink0,0));g.addColorStop(1,A(PAL.ink0,k));c.fillStyle=g;c.fillRect(0,0,W,H);
  if(left){c.fillStyle=lin(c,0,0,W*.55,0,[[0,A(PAL.ink0,left)],[1,A(PAL.ink0,0)]]);c.fillRect(0,0,W,H)}}

 /* the lighthouse: tower with matte oxblood bands (Γ1 note 1), gallery, lantern, dome; the keeper's house at its foot, whose
    window holds the ΑΡΓΟΣ eye. o: {hi,mid,lo,band,rim,rimA,glass,door,win}. Returns the lamp and window positions. */
 function tower(c,x,yb,h,o){const wb=h*.17,wt=h*.11,yt=yb-h*.74,ly0=yt-h*.135,ly1=yt-h*.028,R={};
  const lw=Math.max(.7,h*.006);
  {const hx0=x-wb*.5-h*.36,hx1=x-wb*.3,hy=yb-h*.13;
   c.fillStyle=lin(c,hx0,0,hx1,0,[[0,o.hi],[.45,o.mid],[1,o.lo]]);c.fillRect(hx0,hy,hx1-hx0,yb-hy);
   c.fillStyle=o.lo;c.fillRect(hx0-h*.012,hy-h*.016,hx1-hx0+h*.024,h*.02);
   const wx=hx0+(hx1-hx0)*.22,wy=hy+h*.032,ww=h*.05,wh=h*.05;c.fillStyle=o.win||PAL.ink0;c.fillRect(wx,wy,ww,wh);
   c.strokeStyle=o.lo;c.lineWidth=lw;c.strokeRect(wx,wy,ww,wh);
   const dx=hx0+(hx1-hx0)*.64,dw=h*.042,dh=h*.088;c.fillStyle=o.door||PAL.ink0;c.fillRect(dx,yb-dh,dw,dh);
   c.strokeStyle=A(o.rim,o.rimA*.8);c.lineWidth=lw;c.beginPath();c.moveTo(hx0-h*.012,hy-h*.016);c.lineTo(hx1,hy-h*.016);c.moveTo(hx0+lw/2,hy);c.lineTo(hx0+lw/2,yb);c.stroke();
   R.eye=[wx+ww/2,wy+wh/2,ww];R.door=[dx,yb-dh,dw,dh]}
  c.beginPath();c.moveTo(x-wb/2,yb);c.lineTo(x-wt/2,yt);c.lineTo(x+wt/2,yt);c.lineTo(x+wb/2,yb);c.closePath();
  c.fillStyle=lin(c,x-wb/2,0,x+wb/2,0,[[0,o.hi],[.38,o.mid],[1,o.lo]]);c.fill();
  c.save();c.clip();
  for(const [f0,f1] of [[.18,.3],[.52,.64]]){c.fillStyle=A(mix(PAL.oxbloodDk,PAL.ink2,.3),o.band);c.fillRect(x-wb,yt+(yb-yt)*f0,wb*2,(yb-yt)*(f1-f0))}
  c.fillStyle=lin(c,x-wb/2,0,x+wb/2,0,[[0,A(PAL.ink0,0)],[.5,A(PAL.ink0,.12)],[1,A(PAL.ink0,.6)]]);c.fillRect(x-wb,yt,wb*2,yb-yt);
  c.strokeStyle=A(PAL.ink0,.4);c.lineWidth=lw*.8;c.beginPath();for(let yy=yt;yy<yb;yy+=h*.02){c.moveTo(x+wt*.15,yy);c.lineTo(x+wb*.7,yy+h*.035)}c.stroke();
  c.restore();
  c.fillStyle=PAL.ink0;for(const f of [.4,.76])c.fillRect(x-h*.006,yt+(yb-yt)*f,h*.012,h*.032);
  c.strokeStyle=A(o.rim,o.rimA);c.lineWidth=lw*1.2;c.beginPath();c.moveTo(x-wb/2+lw*.6,yb);c.lineTo(x-wt/2+lw*.6,yt);c.stroke();
  // gallery and rail
  c.fillStyle=o.lo;c.fillRect(x-wt*.8,yt-h*.022,wt*1.6,h*.026);
  c.strokeStyle=o.lo;c.lineWidth=lw;c.beginPath();c.moveTo(x-wt*.74,yt-h*.06);c.lineTo(x+wt*.74,yt-h*.06);
  for(let k=-3;k<=3;k++){c.moveTo(x+k*wt*.245,yt-h*.06);c.lineTo(x+k*wt*.245,yt-h*.02)}c.stroke();
  // lantern room
  const gx=x-wt*.4,gw=wt*.8;c.fillStyle=o.glass;c.fillRect(gx,ly0,gw,ly1-ly0);
  c.strokeStyle=o.lo;c.lineWidth=lw*1.1;c.strokeRect(gx,ly0,gw,ly1-ly0);c.beginPath();c.moveTo(gx+gw/3,ly0);c.lineTo(gx+gw/3,ly1);c.moveTo(gx+gw*2/3,ly0);c.lineTo(gx+gw*2/3,ly1);c.stroke();
  c.fillStyle=o.lo;c.beginPath();c.ellipse(x,ly0,wt*.52,h*.058,0,Math.PI,TAU);c.fill();
  c.fillRect(x-h*.004,ly0-h*.095,h*.008,h*.04);c.beginPath();c.arc(x,ly0-h*.098,h*.008,0,TAU);c.fill();
  c.strokeStyle=A(o.rim,o.rimA*.9);c.lineWidth=lw;c.beginPath();c.ellipse(x,ly0,wt*.52,h*.058,0,Math.PI*1.05,Math.PI*1.45);c.stroke();
  c.beginPath();c.moveTo(x-wt*.8,yt-h*.022);c.lineTo(x-wt*.2,yt-h*.022);c.stroke();
  R.lx=x;R.ly=(ly0+ly1)/2;R.glass=[gx,ly0,gw,ly1-ly0];R.top=ly0-h*.1;return R}
 function lamp(c,R,I,r){if(I<=0)return;const [gx,gy,gw,gh]=R.glass;c.save();c.globalCompositeOperation='lighter';
  blob(c,R.lx,R.ly,r,r*.9,PAL.lamp,.32*I);blob(c,R.lx,R.ly,r*.32,r*.3,PAL.lampHi,.75*I);
  c.fillStyle=A(PAL.lampCore,.85*I);c.fillRect(gx+gw*.12,gy+gh*.12,gw*.76,gh*.76);c.restore()}
 /* the beam as a 2D wedge for a lens turning about a vertical axis: phi 0 = right, π/2 = towards us (a flare), π = left;
    pointing away it is dimmer (behind the tower). Returns the wedge polygon (for the gold rain inside it) or null. */
 function beam(c,lx,ly,phi,I,L,o={}){if(I<=.004)return null;const co=Math.cos(phi),si=Math.sin(phi),ac=Math.abs(co),side=co<0?-1:1;
  const len=L*(.08+.92*ac),back=si<0?.45:1,w0=L*.006,w1=L*(.028+.1*(1-ac)),dip=(o.dip||.03)*len,a=I*back*(.2+.3*(1-ac))*(o.k||1),ex=lx+side*len;
  const P=[[lx,ly-w0],[ex,ly-w1+dip],[ex,ly+w1+dip],[lx,ly+w0]];
  c.save();c.globalCompositeOperation='lighter';
  c.fillStyle=lin(c,lx,ly,ex,ly+dip,[[0,A(PAL.lampHi,a)],[.55,A(PAL.lampHi,a*.32)],[1,A(PAL.lampHi,0)]]);poly(c,P);c.fill();
  c.fillStyle=lin(c,lx,ly,ex,ly+dip,[[0,A(PAL.lampCore,a*.8)],[.4,A(PAL.lampHi,a*.15)],[1,A(PAL.lampHi,0)]]);
  poly(c,[[lx,ly-w0*.6],[ex,ly-w1*.35+dip],[ex,ly+w1*.35+dip],[lx,ly+w0*.6]]);c.fill();
  if(si>0){const f=I*Math.pow(si,8);blob(c,lx,ly,L*.2*f+1,L*.2*f+1,PAL.lampHi,.5*f);blob(c,lx,ly,L*.05+1,L*.05+1,PAL.lampCore,.75*f)}
  c.restore();return {P,ex,side,a}}
 function eye(c,x,y,s,col,a){if(!col||a<=0)return;c.save();c.globalCompositeOperation='lighter';
  blob(c,x,y,s*7,s*6,col,.22*a);blob(c,x,y,s*2.2,s*2,col,.55*a);c.fillStyle=A(col,cl(a*1.1));c.beginPath();c.arc(x,y,s*.5,0,TAU);c.fill();c.restore()}

 /* figures (§5.5): curves for people. Origin at the feet (or the seat), s = standing height in px, f = facing ±1 */
 function aris(c,x,y,s,f,col,rim,rimA){c.save();c.translate(x,y);c.scale(f*s/100,s/100);c.fillStyle=col;
  c.beginPath();c.moveTo(-9,0);c.lineTo(-7,-30);c.lineTo(8,-30);c.lineTo(9,0);c.lineTo(4,0);c.lineTo(1,-21);c.lineTo(-2,0);c.closePath();c.fill();
  c.beginPath();c.moveTo(-12,-25);c.quadraticCurveTo(-13,-60,-11,-78);c.quadraticCurveTo(-4,-85,6,-83);c.quadraticCurveTo(14,-79,13,-70);c.lineTo(15,-25);c.closePath();c.fill();
  c.beginPath();c.arc(6,-91,7.6,0,TAU);c.fill();c.fillRect(1,-86,7,6);c.fillRect(-16,-50,8,13);
  c.strokeStyle=col;c.lineWidth=2.2;c.beginPath();c.moveTo(-12,-48);c.lineTo(9,-80);c.stroke();
  if(rimA){c.strokeStyle=A(rim,rimA);c.lineWidth=2.2;c.beginPath();c.moveTo(-12,-27);c.quadraticCurveTo(-13,-60,-11,-78);c.quadraticCurveTo(-4,-85,4,-84);c.stroke();
   c.beginPath();c.arc(6,-91,7.6,Math.PI*.95,Math.PI*1.55);c.stroke()}
  c.restore()}
 // sitting, hunched, head bowed; legs: 'step' (feet on the step below) or 'hang' (over a quay edge)
 function arisSit(c,x,y,s,f,col,rim,rimA,legs){c.save();c.translate(x,y);c.scale(f*s/100,s/100);c.fillStyle=col;
  c.beginPath();c.moveTo(-10,1);c.lineTo(22,-3);c.quadraticCurveTo(29,-6,30,0);
  if(legs==='hang'){c.lineTo(28,30);c.lineTo(31,34);c.lineTo(22,34);c.lineTo(21,6)}else{c.lineTo(31,24);c.lineTo(36,27);c.lineTo(23,28);c.lineTo(21,6)}
  c.lineTo(-10,7);c.closePath();c.fill();
  c.beginPath();c.moveTo(-13,5);c.quadraticCurveTo(-17,-28,0,-45);c.quadraticCurveTo(12,-52,19,-41);c.quadraticCurveTo(23,-22,22,-6);c.lineTo(10,3);c.closePath();c.fill();
  c.beginPath();c.moveTo(9,-40);c.quadraticCurveTo(22,-27,27,-8);c.lineTo(20,-6);c.quadraticCurveTo(14,-22,3,-33);c.closePath();c.fill();
  c.beginPath();c.arc(19,-48,7.6,0,TAU);c.fill();
  if(rimA){c.strokeStyle=A(rim,rimA);c.lineWidth=2.2;c.beginPath();c.moveTo(-13,3);c.quadraticCurveTo(-17,-28,0,-45);c.quadraticCurveTo(10,-51,15,-50);c.stroke();
   c.beginPath();c.arc(19,-48,7.6,Math.PI*1.1,Math.PI*1.65);c.stroke()}
  c.restore()}
 // kyra-Maria: a triangle rooted in the ground (shawl, skirt, cane); reach 0..1 = the arm held out with a cup. Returns the cup.
 function maria(c,x,y,s,f,col,rim,rimA,reach,face){c.save();c.translate(x,y);c.scale(f*s/100,s/100);c.fillStyle=col;c.lineCap='round';
  // skirt (wide, rooted), the shawl over head and shoulders (a little stooped), the face only as a profile under it
  c.beginPath();c.moveTo(-21,0);c.quadraticCurveTo(-17,-24,-12,-44);c.lineTo(11,-44);c.quadraticCurveTo(15,-22,19,0);c.quadraticCurveTo(0,3,-21,0);c.fill();
  c.beginPath();c.moveTo(-13,-40);c.quadraticCurveTo(-19,-60,-10,-80);c.quadraticCurveTo(-4,-95,7,-92);c.quadraticCurveTo(15,-88,14,-78);
  c.lineTo(11,-74);c.quadraticCurveTo(15,-68,13,-58);c.lineTo(13,-40);c.closePath();c.fill();
  if(face){c.fillStyle=face;c.beginPath();c.moveTo(10,-86);c.quadraticCurveTo(14,-84,14.5,-80);c.lineTo(16,-78);c.lineTo(14,-77);c.quadraticCurveTo(13,-73,10,-73);c.closePath();c.fill();c.fillStyle=col}
  c.strokeStyle=col;c.lineWidth=2.6;c.beginPath();c.moveTo(-14,-46);c.lineTo(-23,0);c.stroke();
  c.lineWidth=6;c.beginPath();c.moveTo(8,-64);c.quadraticCurveTo(16,-58,8+26*reach,-56+2*reach);c.stroke();
  if(reach>0){c.fillRect(5+26*reach,-63+2*reach,7,7);c.fillRect(11+26*reach,-61+2*reach,2.5,3)}
  if(rimA){c.strokeStyle=A(rim,rimA);c.lineWidth=2;c.beginPath();c.moveTo(-13,-41);c.quadraticCurveTo(-19,-60,-10,-80);c.quadraticCurveTo(-4,-95,6,-92.5);c.stroke();
   c.beginPath();c.moveTo(-12,-42);c.quadraticCurveTo(-17,-24,-21,-1);c.stroke()}
  c.restore();return [x+f*(s/100)*(8.5+26*reach),y+(s/100)*(-63+2*reach)]}
 function caique(c,x,y,s,f,col,rim,rimA,rot=0,broken=false){c.save();c.translate(x,y);c.rotate(rot);c.scale(f*s/100,s/100);c.fillStyle=col;
  c.beginPath();c.moveTo(-50,-14);c.quadraticCurveTo(-30,-6,0,-6);c.quadraticCurveTo(32,-6,52,-21);c.lineTo(46,-2);c.quadraticCurveTo(20,8,-30,6);c.quadraticCurveTo(-46,2,-50,-14);c.closePath();c.fill();
  if(!broken){c.fillRect(-22,-20,17,15);c.fillRect(8,-46,2.4,40);c.strokeStyle=col;c.lineWidth=.9;c.beginPath();c.moveTo(9,-46);c.lineTo(-48,-14);c.moveTo(9,-46);c.lineTo(48,-19);c.stroke()}
  else{c.beginPath();c.moveTo(6,-6);c.lineTo(10,-24);c.lineTo(13,-21);c.lineTo(11,-6);c.fill();c.beginPath();c.moveTo(30,-8);c.lineTo(40,-14);c.lineTo(36,-3);c.fill()}
  if(rimA){c.strokeStyle=A(rim,rimA);c.lineWidth=1.6;c.beginPath();c.moveTo(-50,-14);c.quadraticCurveTo(-30,-6,0,-6);c.quadraticCurveTo(32,-6,52,-21);c.stroke()}
  c.restore()}
 function gull(c,x,y,s,fl,col,a){c.strokeStyle=A(col,a);c.lineWidth=Math.max(.8,s*.18);c.lineCap='round';c.beginPath();
  c.moveTo(x-s,y-fl*s*.5);c.quadraticCurveTo(x-s*.45,y-s*.45*(fl+.4),x,y);c.quadraticCurveTo(x+s*.45,y-s*.45*(fl+.4),x+s,y-fl*s*.5);c.stroke()}

 /* ---------- a scene runner: baked layers + a live frame, ≤30 fps, only while its overlay is shown ---------- */
 function runner(ov,canvas,setup,frame,aspect){
  const R={on:false,raf:0,t0:0,last:-1,W:0,H:0,dpr:1,L:null,still:3,hold:null};
  const ctx=canvas.getContext('2d');
  const size=()=>{const w=canvas.clientWidth,h=aspect?w/aspect:canvas.clientHeight;if(!w||!h)return false;
   const dpr=Math.min(window.devicePixelRatio||1,aspect?2:1.5),Wd=Math.round(w*dpr),Hd=Math.round(h*dpr);
   if(Wd!==canvas.width||Hd!==canvas.height||!R.L){canvas.width=Wd;canvas.height=Hd;R.W=w;R.H=h;R.dpr=dpr;R.L=setup(R)}return true};
  const draw=t=>{if(!size())return false;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);frame(ctx,R,t);ctx.setTransform(1,0,0,1,0,0);return true};
  const tick=now=>{R.raf=0;if(!R.on)return;
   if(R.hold!==null){draw(R.hold);return}            // tests: a fixed moment (VISTA.hold)
   if(RMQ.matches){draw(R.still);return}             // one still frame; redrawn on resize
   if(document.hidden){R.raf=requestAnimationFrame(tick);return}
   if(now-R.last>=32){R.last=now;if(!R.t0)R.t0=now;draw((now-R.t0)/1000)}
   R.raf=requestAnimationFrame(tick)};
  const start=()=>{if(R.on)return;R.on=true;R.t0=0;R.last=-1;R.raf=requestAnimationFrame(tick)};
  const stop=()=>{R.on=false;if(R.raf)cancelAnimationFrame(R.raf);R.raf=0};
  const sync=()=>ov.classList.contains('show')?start():stop();
  new MutationObserver(sync).observe(ov,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',()=>{if(R.on){R.L=null;if(!R.raf)R.raf=requestAnimationFrame(tick)}});   // a held / still frame is redrawn too
  RMQ.addEventListener&&RMQ.addEventListener('change',()=>{if(R.on){stop();start()}});
  R.sync=sync;R.redraw=()=>{R.L=null;if(R.on){stop();start()}};R.draw=draw;R.ctx=ctx;
  return R}

 /* =====================================================================================================================
    TITLE
    ===================================================================================================================== */
 const TWV=mkWaves(300,41);
 function tGeom(W,H){const P=W/H<.9,u=P?W/400:Math.min(W/1280,H/800);
  const hz=P?H*.32:H*.6,lx=P?W*.7:W*.74,th=P?Math.min(H*.2,W*.42):H*.37,ct=hz-th*(P?.2:.19),cw=P?W*.95:W*.5;
  return {P,u,hz,lx,th,ct,cw,moon:P?[W*.2,H*.075,7*u]:[W*.53,H*.13,11*u]}}
 function tSetup(R){const W=R.W,H=R.H,d=R.dpr,G=tGeom(W,H),mk=()=>{const v=layer(W*d,H*d),c=v.getContext('2d');c.setTransform(d,0,0,d,0,0);return [v,c]};
  const [back,b]=mk(),[front,f]=mk(),[vig,g]=mk(),u=G.u;
  // sky: ink above, a faint moon-teal haze at the horizon (one key light: the moon, half veiled)
  b.fillStyle=lin(b,0,0,0,G.hz,[[0,PAL.ink0],[.55,PAL.ink1],[.85,mix(PAL.ink2,PAL.sea1,.5)],[1,mix(PAL.sea1,PAL.sea2,.35)]]);b.fillRect(0,0,W,G.hz+1);
  stars(b,W,G.hz,G.P?70:150,7,.55);
  moon(b,G.moon[0],G.moon[1],G.moon[2],.9);
  clouds(b,G.moon[0]+G.moon[2]*4,G.moon[1]+G.moon[2]*2.4,W*(G.P?.7:.42),G.moon[2]*4.5,PAL.ink2,.7,13);
  clouds(b,W*.6,G.hz*.35,W*.9,G.hz*.25,PAL.ink1,.6,29);
  clouds(b,W*.3,G.hz*.8,W*.8,G.hz*.15,mix(PAL.ink3,PAL.sea2,.3),.22,31);
  // far islands on the horizon (left), sea base
  const isl=jag([[-10,G.hz+1],[W*.04,G.hz-8*u],[W*.12,G.hz-14*u],[W*.2,G.hz-5*u],[W*.28,G.hz-9*u],[W*.36,G.hz+1]],3*u,10*u,5);
  b.fillStyle=mix(PAL.ink2,PAL.sea1,.6);poly(b,isl);b.fill();
  b.fillStyle=lin(b,0,G.hz,0,H,[[0,mix(PAL.sea1,PAL.sea2,.5)],[.4,PAL.sea1],[1,PAL.ink0]]);b.fillRect(0,G.hz,W,H-G.hz);
  // the cape (front layer): climbs from the sea to the plateau, runs off the right edge and down to the foreground rocks
  const x0=G.lx-G.cw*.78,ct=G.ct,pts=[[x0,G.hz+2],[G.lx-G.cw*.55,G.hz-(G.hz-ct)*.45],[G.lx-G.cw*.36,ct+(G.hz-ct)*.18],[G.lx-G.cw*.2,ct],[G.lx+G.cw*.18,ct+2*u],
   [G.lx+G.cw*.34,ct+(G.hz-ct)*.25],[W+12,ct+(G.hz-ct)*.5],[W+12,H+12],[G.lx-G.cw*(G.P?.3:.05),H+12],[G.lx-G.cw*.45,G.hz+(H-G.hz)*.35],[x0-G.cw*.05,G.hz+6*u]];
  const C=jag(pts,7*u,9*u,19);
  f.fillStyle=lin(f,0,ct,0,H,[[0,PAL.ink2],[.3,PAL.ink1],[1,PAL.ink0]]);poly(f,C);f.fill();
  f.save();poly(f,C);f.clip();f.strokeStyle=A(PAL.sea2,.18);f.lineWidth=.8;f.beginPath();
  for(let k=-H;k<W;k+=6*u){f.moveTo(k,ct);f.lineTo(k+H*.6,ct+H*.6)}f.stroke();
  f.fillStyle=lin(f,0,ct,0,H,[[0,A(PAL.ink0,0)],[.4,A(PAL.ink0,.6)],[1,A(PAL.ink0,.95)]]);f.fillRect(0,ct,W,H);f.restore();
  const top=C.findIndex(p=>p[0]>=G.lx+G.cw*.3);f.strokeStyle=A(PAL.moon,.32);f.lineWidth=1.2*Math.max(1,u);line(f,C,0,Math.max(2,top));f.stroke();
  const T=tower(f,G.lx,ct+1,G.th,{hi:mix(PAL.stoneDk,PAL.ink3,.62),mid:mix(PAL.ink3,PAL.ink2,.6),lo:PAL.ink1,band:.6,rim:PAL.moon,rimA:.45,glass:mix(PAL.ink1,PAL.sea1,.5)});
  // vignette and the card side kept dark (§5.1.5)
  vignette(g,W,H,.78,G.P?0:.55);if(G.P){g.fillStyle=lin(g,0,H*.38,0,H,[[0,A(PAL.ink0,0)],[.5,A(PAL.ink0,.5)],[1,A(PAL.ink0,.8)]]);g.fillRect(0,H*.38,W,H*.62)}
  return {G,back,front,vig,T,ttl:document.getElementById('tTl')}}
 // the failing lamp: a 12 s cycle — dark · a stutter of flickers · one weak sweep that dies over the title · the eye flares
 function tLamp(t){const P=12.5,k=t%P;let I=0,phi=0,eyeA=.3+.18*breath(t),flick=0;
  if(k>6.2&&k<7.5){const n=Math.floor(k*15),h=((n*9301+49297)%233280)/233280;flick=h>.5?.25+h*.5:0}
  else if(k>=7.5&&k<10.5){const u=(k-7.5)/3;phi=-.05+u*Math.PI*1.12;   // right → towards us → left, over the title
   const stut=u<.3?(Math.sin(k*41)>.8?.4:1):u>.8?(Math.sin(k*63)>.3?.3:1):1;I=.75*sm(0,.1,u)*(1-sm(.86,1,u))*stut}
  if(k>=10.2&&k<12.2)eyeA+=.75*sm(10.2,10.6,k)*(1-sm(11,12.2,k));   // the machine wins: its eye flares as the lamp dies
  return {I,phi,flick,eyeA}}
 function tFrame(c,R,t){const L=R.L,G=L.G,W=R.W,H=R.H,d=R.dpr,u=G.u,S=tLamp(t),T=L.T;
  c.drawImage(L.back,0,0);c.setTransform(d,0,0,d,0,0);
  const bx=S.I>0?T.lx+Math.cos(S.phi)*G.th*1.6:null;
  waves(c,TWV,W,G.hz,H,t,{col:PAL.sea3,a:.42,sp:8,sc:Math.max(.6,u),glints:[[G.moon[0],30*u,PAL.moon,.9]].concat(bx!==null?[[bx,40*u,PAL.lampHi,S.I*.9]]:[])});
  fog(c,W,G.hz-4*u,70*u,t*5*u,.42);
  c.setTransform(1,0,0,1,0,0);c.drawImage(L.front,0,0);c.setTransform(d,0,0,d,0,0);
  lamp(c,T,Math.max(S.I*1.1,S.flick),G.th*.5);
  const B=beam(c,T.lx,T.ly,S.phi,S.I,Math.max(W,H)*.9,{dip:.04});
  eye(c,T.eye[0],T.eye[1],T.eye[2]*.3,PAL.argos,S.eyeA);
  fog(c,W,H*.93,170*u,t*12*u+300,.26);
  rain(c,W,H,t,G.P?170:280,PAL.rain,.2,.14,Math.max(.7,u));
  if(B)rain(c,W,H,t,G.P?170:280,PAL.lampHi,.55*S.I,.14,Math.max(.7,u),q=>poly(q,B.P));
  c.setTransform(1,0,0,1,0,0);c.drawImage(L.vig,0,0);
  // the beam catches the letters: where the light runs (--tx) and how much (--tb); a flicker only warms them a little
  if(L.ttl){const co=Math.cos(S.phi),tb=S.I>0?cl(S.I*1.7*cl(.3-co*1.1)):S.flick*.35,tx=S.I>0?130+(co+.2)*160:88;
   if(Math.abs(tb-(L.tb||0))>.01||Math.abs(tx-(L.tx||0))>.5){L.tb=tb;L.tx=tx;L.ttl.style.setProperty('--tb',tb.toFixed(3));L.ttl.style.setProperty('--tx',tx.toFixed(1)+'%')}}
  // Δ1: the failing lamp is heard too — a filament stutter, the sweep's breath, the eye's 50 Hz (SND.cue: only once the sound is unlocked)
  const k=t%12.5,ph=k>=10.2&&k<12.2?'eye':k>=7.5&&k<10.5?'sweep':k>6.2&&k<7.5?'flicker':'';
  if(R.hold===null&&R.ph!==undefined&&ph&&ph!==R.ph&&typeof SND!=='undefined')SND.cue('title-'+ph);
  R.ph=ph;
  R.state={I:S.I,eye:S.eyeA}}

 /* =====================================================================================================================
    ENDINGS (logical 800 × 400)
    ===================================================================================================================== */
 const EWV=mkWaves(240,58);
 const EYE={red:PAL.argos,green:PAL.argosAdv};
 const SC={
  clean:{   // clear dawn: the sun's glow at the horizon, the lamp lit by hand, the caique safe, Aris at the open door
   hz:262,
   back(b,o){b.fillStyle=lin(b,0,0,0,262,[[0,mix(PAL.ink1,PAL.sea1,.6)],[.38,mix(PAL.sea1,PAL.sea2,.7)],[.7,mix(PAL.sea4,PAL.moonDk,.45)],[.9,mix(PAL.moonDk,PAL.lampHi,.55)],[1,mix(PAL.lampHi,PAL.lime,.35)]]);b.fillRect(0,0,800,263);
    stars(b,800,170,40,9,.4);
    blob(b,240,262,380,150,PAL.lampHi,.4);blob(b,240,262,130,56,PAL.lampHi,.55);
    b.save();b.beginPath();b.rect(0,0,800,262);b.clip();b.fillStyle=A(PAL.lampCore,.95);b.beginPath();b.arc(240,268,17,0,TAU);b.fill();b.restore();
    const r=lcg(3);for(let i=0;i<5;i++){const y=150+r()*80,x=60+r()*520,w=90+r()*170;blob(b,x,y,w,6+r()*6,mix(PAL.sea2,PAL.moonDk,.4),.5);
     b.strokeStyle=A(PAL.lampHi,.28+.2*(y-150)/80);b.lineWidth=1;b.beginPath();b.moveTo(x-w*.55,y+4);b.quadraticCurveTo(x,y+7,x+w*.55,y+4);b.stroke()}
    b.fillStyle=mix(PAL.sea2,PAL.moonDk,.28);poly(b,jag([[0,263],[0,250],[40,246],[95,240],[150,248],[190,256],[230,263]],2,8,4));b.fill();
    b.fillStyle=lin(b,0,262,0,400,[[0,mix(PAL.sea4,PAL.moonDk,.35)],[.25,PAL.sea2],[1,PAL.sea0]]);b.fillRect(0,262,800,138)},
   front(f,o){const C=jag([[470,264],[520,236],[560,222],[600,207],[760,206],[812,214],[812,412],[640,412],[600,330],[540,300],[500,276]],5,8,23);
    f.fillStyle=lin(f,470,0,800,0,[[0,mix(PAL.ink3,PAL.sea2,.3)],[.4,PAL.ink2],[1,PAL.ink1]]);poly(f,C);f.fill();
    f.save();poly(f,C);f.clip();f.strokeStyle=A(PAL.ink0,.45);f.lineWidth=.8;f.beginPath();for(let k=420;k<820;k+=5){f.moveTo(k,200);f.lineTo(k+200,400)}f.stroke();f.restore();
    f.strokeStyle=A(PAL.lampHi,.45);f.lineWidth=1.4;line(f,C,0,9);f.stroke();
    const T=tower(f,668,208,172,{hi:mix(PAL.stone,PAL.lampHi,.25),mid:mix(PAL.stoneDk,PAL.sea2,.35),lo:mix(PAL.ink2,PAL.sea1,.4),band:.6,rim:PAL.lampHi,rimA:.6,
     glass:mix(PAL.ink2,PAL.bronzeDeep,.4),door:mix(PAL.lamp,PAL.bronzeDk,.35)});
    blob(f,T.door[0]+T.door[2]/2,208,26,8,PAL.lamp,.3);
    aris(f,T.door[0]-8,208,24,-1,PAL.ink1,PAL.lampHi,.55);
    if(o.late)wreck(f,PAL.lampHi,.4);
    return T},
   // the cape and the tower are in front of the waves and the boat: waves, boat, then the front layer, then the live light
   dyn(c,o,T,t){const L=E.R.L;
    waves(c,EWV,800,262,400,t,{col:mix(PAL.moonDk,PAL.lampHi,.35),a:.32,sp:5,glints:[[240,50,PAL.lampHi,.95]]});
    const bob=Math.sin(t*1.1)*1.2,bx=395+Math.sin(t*.07)*6;
    c.strokeStyle=A(PAL.lampHi,.3);c.lineWidth=1;for(let i=1;i<4;i++){const s=((t*.35+i/3)%1);c.globalAlpha=1-s;c.beginPath();c.moveTo(bx-40-s*70,306+s*5);c.lineTo(bx-26-s*50,305+s*4);c.stroke()}c.globalAlpha=1;
    caique(c,bx,304+bob,46,1,PAL.ink1,PAL.lampHi,.65);
    farLight(c,60,248,.9,mix(PAL.sea2,PAL.moonDk,.22),PAL.lampHi,.35,t);   // Ε4β: Κάβος Ντόρο, dark
    fog(c,800,258,40,t*4,.26);
    c.drawImage(L.front,0,0,800,400);
    for(let i=0;i<3;i++){const x=(300+i*58+t*(6+i)*.8)%900-50,y=88+i*22+Math.sin(t*.6+i)*4;gull(c,x,y,5+i,Math.sin(t*5+i*2),PAL.ink1,.75)}
    lamp(c,T,1,46);beam(c,T.lx,T.ly,t*.55+2.2,.5,520,{k:.55,dip:.02});
    eye(c,T.eye[0],T.eye[1],1.6,EYE[o.eye],.35*(.6+.4*breath(t)))}},
  forgiven:{ // grey misty dawn: the lamp lit through fog; on the café steps kyra-Maria holds out a cup to Aris (§5.5 shapes)
   hz:252,
   back(b,o){b.fillStyle=lin(b,0,0,0,252,[[0,mix(PAL.ink2,PAL.sea1,.5)],[.5,mix(PAL.sea2,PAL.moonDk,.3)],[1,mix(PAL.moonDk,PAL.mist,.45)]]);b.fillRect(0,0,800,253);
    clouds(b,400,80,900,120,PAL.ink3,.55,61);clouds(b,300,170,800,60,PAL.mist,.18,62);
    b.fillStyle=lin(b,0,252,0,400,[[0,mix(PAL.sea4,PAL.moonDk,.45)],[.3,mix(PAL.sea2,PAL.sea1,.4)],[1,PAL.ink1]]);b.fillRect(0,252,800,148);
    const C=jag([[-10,256],[-10,232],[70,226],[220,224],[262,236],[300,246],[340,256]],3,8,71);
    b.fillStyle=mix(PAL.sea2,PAL.ink3,.4);poly(b,C);b.fill();
    const T=tower(b,165,226,158,{hi:mix(PAL.moonDk,PAL.sea2,.55),mid:mix(PAL.sea2,PAL.ink3,.4),lo:mix(PAL.ink3,PAL.sea2,.3),band:.35,rim:PAL.mist,rimA:.35,glass:mix(PAL.sea2,PAL.ink3,.5)});
    return T},
   front(f,o){// the harbour path along the water, a low parapet, the café's raised step and its lit door (the warm light by the people)
    const Q=jag([[-10,412],[-10,360],[300,355],[560,350],[812,346],[812,412]],1.2,12,81);
    f.fillStyle=lin(f,0,346,0,400,[[0,mix(PAL.stoneDk,PAL.sea2,.55)],[.3,mix(PAL.ink3,PAL.ink2,.5)],[1,PAL.ink0]]);poly(f,Q);f.fill();
    f.strokeStyle=A(PAL.mist,.4);f.lineWidth=1.1;line(f,Q,1,Q.length-1);f.stroke();
    f.strokeStyle=A(PAL.ink0,.45);f.lineWidth=.8;f.beginPath();for(let x=20;x<540;x+=46){f.moveTo(x,358-x*.012);f.lineTo(x-14,412)}f.stroke();
    f.fillStyle=lin(f,0,330,0,350,[[0,mix(PAL.stoneDk,PAL.sea2,.45)],[.2,mix(PAL.ink3,PAL.sea2,.3)],[1,PAL.ink2]]);f.fillRect(528,330,290,20);
    f.strokeStyle=A(PAL.mist,.5);f.beginPath();f.moveTo(528,330.5);f.lineTo(812,330.5);f.moveTo(528.5,330);f.lineTo(528.5,350);f.stroke();
    f.fillStyle=lin(f,690,0,800,0,[[0,mix(PAL.stoneDk,PAL.sea2,.45)],[1,mix(PAL.ink3,PAL.sea1,.5)]]);f.fillRect(690,150,120,180);
    f.fillStyle=mix(PAL.ink3,PAL.ink2,.5);f.fillRect(684,142,130,10);
    f.strokeStyle=A(PAL.mist,.4);f.lineWidth=1.2;f.beginPath();f.moveTo(690.5,152);f.lineTo(690.5,330);f.stroke();
    f.fillStyle=lin(f,0,226,0,330,[[0,mix(PAL.lamp,PAL.bronzeDk,.2)],[1,mix(PAL.lampHi,PAL.lamp,.4)]]);f.fillRect(716,226,46,104);
    f.strokeStyle=PAL.ink2;f.lineWidth=3;f.strokeRect(714.5,224.5,49,106);
    f.fillStyle=mix(PAL.ink3,PAL.ink2,.4);f.fillRect(704,196,70,18);f.fillStyle=A(PAL.lime,.6);f.font='600 12px "Advent Pro","Noto Sans",sans-serif';
    f.textAlign='center';f.textBaseline='middle';f.fillText('ΚΑΦΕΝΕΙΟ',739,205.5,62);
    f.save();f.globalCompositeOperation='lighter';blob(f,739,300,90,70,PAL.lamp,.12);
    f.fillStyle=lin(f,739,330,640,346,[[0,A(PAL.lamp,.3)],[1,A(PAL.lamp,0)]]);poly(f,[[716,330],[762,330],[700,350],[600,350]]);f.fill();f.restore();
    const hand=o.hand==='yes'||o.hand===undefined,skin=mix(PAL.bronzeDeep,PAL.ink2,.3);
    if(hand){arisSit(f,546,332,86,1,PAL.ink1,PAL.mist,.45,'step');
     const cup=maria(f,622,331,98,-1,mix(PAL.ink2,PAL.ink1,.4),PAL.lamp,.7,1,skin);return {cup}}
    arisSit(f,546,332,86,1,PAL.ink1,PAL.mist,.45,'step');maria(f,738,330,92,-1,PAL.ink1,PAL.lamp,.6,0);return {}},
   dyn(c,o,F,t,T){waves(c,EWV,800,252,400,t,{col:PAL.mist,a:.24,sp:3,lw:1});
    if(o.late)wreck(c,PAL.mist,.4,318,252,.3);
    blob(c,T.lx,T.ly,150,120,PAL.lamp,.12);
    farLight(c,452,252,.9,mix(PAL.sea2,PAL.ink3,.5),PAL.mist,.25,t);   // Ε4β: Κάβος Ντόρο, dark
    lamp(c,T,.9,70);beam(c,T.lx,T.ly,t*.45+.6,.75,640,{k:.9,dip:.02});
    fog(c,800,222,90,t*6,.6);fog(c,800,268,70,t*9+200,.45);
    c.drawImage(F.layer,0,0,800,400);
    if(F.cup){const [x,y]=F.cup;c.strokeStyle=A(PAL.mist,.45);c.lineWidth=1.1;for(let i=0;i<3;i++){const p=(t*.5+i/3)%1;c.globalAlpha=1-p;c.beginPath();
     c.moveTo(x-2+i*3,y-2);c.bezierCurveTo(x-6+i*3,y-8-p*8,x+4+i*3,y-12-p*10,x+i*3+Math.sin(t+i)*2,y-18-p*14);c.stroke()}c.globalAlpha=1}
    fog(c,800,392,80,t*14+500,.3);
    rain(c,800,400,t,70,PAL.mist,.16,.08,1);
    eye(c,T.eye[0],T.eye[1],1.4,EYE[o.eye],.3*(.6+.4*breath(t)))}},
  lost:{     // night and rain: the quay's end, Aris alone; the lighthouse dark; only the machine's eye shines, in the fog
   hz:232,
   back(b,o){b.fillStyle=lin(b,0,0,0,232,[[0,PAL.ink0],[.6,PAL.ink1],[1,mix(PAL.ink2,PAL.sea1,.5)]]);b.fillRect(0,0,800,233);
    clouds(b,420,60,1000,140,PAL.ink2,.7,91);clouds(b,560,170,600,60,PAL.ink3,.35,92);
    b.fillStyle=lin(b,0,232,0,400,[[0,mix(PAL.sea1,PAL.sea2,.25)],[.4,PAL.sea0],[1,PAL.ink0]]);b.fillRect(0,232,800,168);
    const C=jag([[470,236],[520,224],[560,214],[680,212],[740,220],[812,226],[812,240],[470,240]],3,8,95);
    b.fillStyle=PAL.ink1;poly(b,C);b.fill();b.strokeStyle=A(PAL.moonDk,.14);b.lineWidth=1;line(b,C,0,5);b.stroke();
    const T=tower(b,610,214,126,{hi:mix(PAL.ink3,PAL.sea2,.25),mid:PAL.ink2,lo:PAL.ink1,band:.4,rim:PAL.moonDk,rimA:.2,glass:PAL.ink0,win:PAL.argosDeep});
    return T},
   front(f,o){// the wet quay running out to its end, a bollard; Aris sits at the edge, a bottle beside him
    const Q=jag([[-10,326],[150,320],[300,314],[440,308],[452,310],[452,412],[-10,412]],1.5,12,101);
    f.fillStyle=lin(f,0,306,0,400,[[0,mix(PAL.ink3,PAL.sea2,.45)],[.2,mix(PAL.ink3,PAL.ink2,.5)],[1,PAL.ink0]]);poly(f,Q);f.fill();
    f.fillStyle=PAL.ink0;f.fillRect(440,309,12,103);
    f.strokeStyle=A(PAL.moonDk,.22);f.lineWidth=1;line(f,Q,0,Q.length-3);f.stroke();
    f.strokeStyle=A(PAL.ink0,.6);f.lineWidth=.8;f.beginPath();for(let x=-10;x<450;x+=34){f.moveTo(x,322-x*.04);f.lineTo(x-30,412)}f.stroke();
    f.fillStyle=PAL.ink1;f.fillRect(392,292,12,16);f.beginPath();f.ellipse(398,292,8,3,0,0,TAU);f.fill();
    f.strokeStyle=A(PAL.moonDk,.25);f.beginPath();f.moveTo(392.5,293);f.lineTo(392.5,307);f.stroke();
    arisSit(f,342,311,66,1,PAL.ink0,PAL.moonDk,.5,'hang');
    f.fillStyle=PAL.ink0;f.fillRect(318,299,4,11);f.fillRect(319,295,2,5);
    return {}},
   dyn(c,o,F,t,T){const ec=EYE[o.eye],ea=.55+.45*breath(t);
    waves(c,EWV,800,232,400,t,{col:PAL.sea4,a:.26,sp:7,glints:ec?[[T.eye[0],10,ec,.55*ea]]:[]});
    if(ec){c.save();c.globalCompositeOperation='lighter';blob(c,430,318,120,10,ec,.07*ea);c.restore()}   // the machine's light on the wet stone (never on him)
    if(ec){c.save();c.globalCompositeOperation='lighter';c.fillStyle=lin(c,0,240,0,330,[[0,A(ec,.16*ea)],[1,A(ec,0)]]);c.fillRect(T.eye[0]-5,238,10,92);c.restore()}
    if(o.late)wreck(c,PAL.moonDk,.3,748,242,.3);
    fog(c,800,222,70,t*7,.5);
    farLight(c,150,233,1.25,PAL.ink0,PAL.moonDk,.55,t);   // Ε4β: Κάβος Ντόρο, dark — ΣΤ5: in front of the first fog band and a little larger (it was lost in it)
    if(ec){blob(c,T.eye[0],T.eye[1],90,52,ec,.12*ea);eye(c,T.eye[0],T.eye[1],2.8,ec,ea)}
    fog(c,800,246,50,t*10+300,.32);
    c.drawImage(F.layer,0,0,800,400);
    // rain rings on the quay
    const r=lcg(5);c.strokeStyle=A(PAL.rain,.35);c.lineWidth=.7;for(let i=0;i<14;i++){const x=r()*430,y=318+r()*80,ph=r(),p=(t*1.4+ph)%1;
     c.globalAlpha=1-p;c.beginPath();c.ellipse(x,y,1+p*6,.4+p*1.6,0,0,TAU);c.stroke()}c.globalAlpha=1;
    rain(c,800,400,t,360,PAL.rain,.3,.12,1);
    fog(c,800,396,70,t*16+700,.22)}}
 };
 /* Ε4β: Κάβος Ντόρο, far off on the horizon — a sliver of a tower on a rock, its lamp dark. Once every 14 s, three weak cold
    flashes, too quick and too close together: no lighthouse's signature. At t 6.5 (the held/reduced-motion frame) it is dark. */
 function farLight(c,x,y,s,col,rim,rimA,t){c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle=col;c.beginPath();c.moveTo(-9,1);c.quadraticCurveTo(-4,-3.4,0,-3.2);c.quadraticCurveTo(5,-3,10,1);c.closePath();c.fill();   // the rock
  c.beginPath();c.moveTo(-1.5,-3);c.lineTo(-1,-13);c.lineTo(1,-13);c.lineTo(1.5,-3);c.closePath();c.fill();                              // the tower
  c.fillRect(-1.6,-13.6,3.2,.8);c.fillRect(-1,-15.8,2,2.2);c.beginPath();c.moveTo(-1.3,-15.8);c.lineTo(0,-17);c.lineTo(1.3,-15.8);c.fill(); // gallery, lantern, dome
  c.strokeStyle=A(rim,rimA);c.lineWidth=.35;c.beginPath();c.moveTo(1.1,-12.8);c.lineTo(1.5,-3.2);c.stroke();c.restore();
  const k=((t%14)+14)%14;let I=0;for(const a of [9.2,9.55,9.9])I=Math.max(I,1-Math.abs(k-a)/.07);
  if(I>0){c.save();c.globalCompositeOperation='lighter';blob(c,x,y-14.7*s,7*s,5*s,PAL.moon,.42*I);blob(c,x,y-14.7*s,1.6*s,1.6*s,PAL.moon,.9*I);c.restore()}}
 // the overturned «Άγιος Νικόλαος» on the rocks, lower left (f.late) — a silhouette only, nothing else
 function wreck(c,rim,rimA,cx=100,cy=350,sc=1){c.save();c.translate(cx,cy);c.scale(sc,sc);c.translate(-100,-350);const R=jag([[-10,412],[-10,352],[30,340],[80,336],[130,346],[170,364],[200,386],[214,412]],5,8,111);
  c.save();c.translate(98,334);c.rotate(-.16);   // keel up, broken at the stern; planks only — nothing else
  c.fillStyle=mix(PAL.ink2,PAL.sea1,.5);c.beginPath();c.moveTo(-50,2);c.quadraticCurveTo(-14,-28,44,-8);c.lineTo(50,0);c.quadraticCurveTo(0,8,-50,2);c.fill();
  c.strokeStyle=A(rim,rimA);c.lineWidth=1.3;c.beginPath();c.moveTo(-48,1);c.quadraticCurveTo(-14,-28,44,-8);c.stroke();
  c.strokeStyle=mix(PAL.ink2,PAL.sea1,.5);c.lineWidth=2;c.beginPath();c.moveTo(-50,2);c.lineTo(-60,-6);c.moveTo(-46,0);c.lineTo(-58,6);c.moveTo(-8,4);c.lineTo(-24,24);c.stroke();c.restore();
  c.fillStyle=PAL.ink0;poly(c,R);c.fill();c.strokeStyle=A(rim,rimA*.8);c.lineWidth=1.2/sc;line(c,R,1,6);c.stroke();c.restore()}

 function eSetup(R){const W=R.W,d=R.dpr,s=W*d/800,o=E.o,D=SC[o.v];
  const mk=()=>{const v=layer(800*s,400*s),c=v.getContext('2d');c.setTransform(s,0,0,s,0,0);return [v,c]};
  const [back,b]=mk(),[front,f]=mk(),[vig,g]=mk();
  const T0=D.back(b,o)||null;const F=D.front(f,o)||{};F.layer=front;
  vignette(g,800,400,o.v==='lost'?.8:.6);
  return {s,back,front,vig,T:T0||F,F}}
 function eFrame(c,R,t){const L=R.L,v=E.o.v;c.drawImage(L.back,0,0);c.setTransform(L.s,0,0,L.s,0,0);
  SC[v].dyn(c,E.o,v==='clean'?L.T:L.F,t,L.T);
  c.setTransform(1,0,0,1,0,0);c.drawImage(L.vig,0,0)}

 const E={o:{v:'clean'},R:null};
 /* ΣΤ2: the frame's words for assistive tech, built from what is really drawn (the hand taken or refused, the eye's colour, or none) */
 const EYEW={green:'πράσινο',red:'κόκκινο'};
 function desc(v,eyeK,hand){const ew=eyeK&&EYEW[eyeK];
  if(v==='clean')return 'Ξημέρωμα. Ο φάρος αναμμένος, το καΐκι ασφαλές στη γαλήνια θάλασσα, ο Άρης στην πόρτα του φάρου.'+(ew?` Ψηλά, ένα μικρό ${ew} φως μηχανής.`:'');
  if(v==='forgiven')return 'Γκρίζο, ομιχλώδες ξημέρωμα. Ο φάρος φέγγει μέσα από την ομίχλη· '+(hand?'η κυρα-Μαρία απλώνει ένα φλιτζάνι στον Άρη.':'η κυρα-Μαρία περιμένει στη φωτισμένη πόρτα του καφενείου· ο Άρης δεν πλησιάζει.')+(ew?` Ψηλά, ένα μικρό ${ew} φως μηχανής.`:'');
  return 'Νύχτα και βροχή. Ο Άρης μόνος στην άκρη του μόλου· ο φάρος σβηστός'+(ew?`, και μέσα στην ομίχλη ένα ${ew} μάτι μηχανής.`:', και στην ομίχλη τίποτα δεν κοιτάζει πια.')}
 function show(v,f,R){const el=document.getElementById('ePic');if(!el)return;v=SC[v]?v:'lost';f=f||{};
  const eyeK=f.argos==='kill'?null:f.argos==='advisor'?'green':'red';
  E.o={v,eye:eyeK,late:!!f.late,hand:R&&R.hand};
  el.dataset.v=v;el.dataset.eye=eyeK||'none';el.dataset.late=f.late?'1':'0';
  el.setAttribute('role','img');el.setAttribute('aria-label',desc(v,eyeK,!(R&&R.hand&&R.hand!=='yes'))+(f.late?' Στα βράχια, ένα αναποδογυρισμένο καΐκι.':'')+' Μακριά στον ορίζοντα, ένας άλλος φάρος, σβηστός.');el.dataset.far='1';   // Ε4β
  if(!E.R||!el.contains(E.R.cv)){el.innerHTML='<canvas class="epc" aria-hidden="true"></canvas>';const cv=el.firstChild;
   E.R=runner(document.getElementById('end'),cv,eSetup,eFrame,2);E.R.cv=cv;E.R.still=6.5}
  E.R.redraw()}

 /* ---------- boot: the title runs whenever #start is shown ---------- */
 let TR=null;
 const tcv=document.getElementById('tcv'),st=document.getElementById('start');
 if(tcv&&st){TR=runner(st,tcv,tSetup,tFrame,0);TR.still=9.4;TR.sync()}
 // the café sign is baked into a layer: bake again once the Google Fonts have arrived
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(E.R&&E.o.v==='forgiven')E.R.redraw()});
 return {show,title:TR,ending:()=>E.R,
  // tests: draw one frame of the title / ending at time t now (also under reduced motion)
  frame(which,t){const R=which==='title'?TR:E.R;return R?R.draw(t):false},
  hold(which,t){const R=which==='title'?TR:E.R;if(!R)return false;if(t===null){R.hold=null;R.redraw();return true}R.hold=t;return R.draw(t)}};
})();
