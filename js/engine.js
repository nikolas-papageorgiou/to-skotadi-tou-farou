/* Το Σκοτάδι του Φάρου — engine: state, save/load, render/walk loop, input, dialogue, inventory, notes, clock, menus (classic script; shares the global scope with the other js/ files)
   B5: a dialogue line may carry a 3rd slot, a close-up cue ([who,text,cue]); say()/ask() hand every line to cuLine() (js/closeup.js).
   Walking, whispers and touch gestures stand still while a close-up (#cu) is open. Bug 11: idle() saves once the dialogue has really ended. */
const $=s=>document.querySelector(s);
const sv=$('#sv'),gBg=$('#bg'),gHero=$('#hero'),gHb=$('#hb'),gFx=$('#fx'),gHs=$('#hs');
const D=$('#dlg'),who=$('#who'),txt=$('#txt'),opts=$('#opts'),more=$('#more'),st=$('#st'),inv=$('#inv');
const KEY='faros-ch1';
let S,hx=400,hy=450,tx=0,ty=0,way=[],moving=false,running=false,arrive=null,face=1,busy=false,next=null,ft=0;
const fresh=()=>({scene:'harbor',inv:[],sel:null,f:{},notes:[],log:[],docs:[],eth:{h:0,c:0,r:0},t:130,x:400,y:450}); /* docs: the satchel's document folder (js/bag.js), in the order found */
const save=()=>{try{S.x=hx;S.y=hy;localStorage.setItem(KEY,JSON.stringify(S));localStorage.setItem('faros-auto-at',String(Date.now()))}catch(e){}};   /* ΣΤ1: KEY is the «Αυτόματη» slot (js/menu.js); its time beside it */
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
/* ΣΤ1: the player's settings ('faros-opts'): size = text size (n | l | xl → html.ts-l / html.ts-xl), speed = how a line appears
   (slow | normal | fast | instant), marks = the hotspot marks. Applied at once and at start-up; the panel is in js/menu.js. */
const OPT=(()=>{
 const K='faros-opts',SIZES=['n','l','xl'],SPEEDS=['slow','normal','fast','instant'],MOTIONS=['full','reduced'];   // ΣΤ2: motion (unset = the system's preference; RMOT in js/a11y.js)
 const rm=()=>{try{return RMOT.matches}catch(e){return false}};
 const DEF={size:'n',speed:rm()?'instant':'normal',marks:true};
 let v=Object.assign({},DEF);
 try{const o=JSON.parse(localStorage.getItem(K)||'null');if(o&&typeof o==='object'){if(SIZES.includes(o.size))v.size=o.size;if(SPEEDS.includes(o.speed))v.speed=o.speed;if(typeof o.marks==='boolean')v.marks=o.marks;if(MOTIONS.includes(o.motion))v.motion=o.motion}}catch(e){}
 function apply(){const h=document.documentElement;h.classList.toggle('ts-l',v.size==='l');h.classList.toggle('ts-xl',v.size==='xl');
  const st=document.getElementById('stage'),b=document.getElementById('bMk');if(st)st.classList.toggle('nomk',!v.marks);
  if(b){b.textContent='Σημάδια: '+(v.marks?'ναι':'όχι');b.setAttribute('aria-pressed',String(v.marks))}}
 function set(k,x){if(k==='size'&&!SIZES.includes(x))return;if(k==='speed'&&!SPEEDS.includes(x))return;if(k==='marks')x=!!x;
  if(k==='motion'){if(!MOTIONS.includes(x))return;RMOT.set(x);if(x==='reduced')v.speed='instant'}   /* ΣΤ2: reduced motion types nothing (the player may pick a speed again) */
  v[k]=x;try{localStorage.setItem(K,JSON.stringify(v))}catch(e){}apply();return v[k]}
 apply();
 return {get v(){return Object.assign({},v)},set,apply,defaults:()=>Object.assign({},DEF),SIZES,SPEEDS,MOTIONS,cps:()=>({slow:30,normal:60,fast:120})[v.speed]||0};
})();

const lit=()=>!!S.f.lit;
const powered=()=>!!(S.f.power||S.f.lit);   // Ε2: the board gives power (the lamp room's stair opens); an old save already lit counts as powered
/* ---------- engine ---------- */
const hsList=()=>SC[S.scene].hs();
function render(){
 const sc=SC[S.scene];
 ringOff();gBg.textContent='';gFx.textContent='';clock(); /* the scene is painted on <canvas id="cv"> by js/render.js; #sv is only the input layer */
 RND.build();
 /* data-k2 = action kind (look|take|use|talk|exit) for the context cursor; data-dir = exit arrow direction (L|R|U);
    data-sc = 1 on an exit whose go() really changes scene (double-click/tap jumps only there) */
 gHs.innerHTML=hsList().map(h=>{const[x,y,w,hh]=h.r,c=x+w/2;return `<rect class="hot" data-h="${h.id}" data-k2="${h.k||'look'}" data-sc="${h.k==='exit'&&h.sc?1:0}" data-dir="${c<200?'L':c>600?'R':'U'}" role="button" tabindex="-1" aria-label="${h.n}" x="${x}" y="${y}" width="${w}" height="${hh}"></rect><circle class="mk" cx="${x+w/2}" cy="${y+hh/2}" r="5"/>`}).join('');
 $('#scn').textContent=sc.name;
 if(!moving){const p=NAV.snap(S.scene,hx,hy);hx=p[0];hy=p[1]} /* never stand inside an obstacle (e.g. an old save) */
 place();
 if(typeof kbScene==='function')kbScene();   // ΣΤ2: the keyboard's way through the hotspots (js/keys.js)
 if(!busy)idle();
}
function place(){
 /* the canvas renderer reads hx/hy/face every frame; the invisible SVG #hero is kept in step for tests and accessibility */
 gHero.setAttribute('transform',`translate(${hx.toFixed(1)},${hy.toFixed(1)}) scale(${RND.heroScale().toFixed(3)})`);
 gHb.setAttribute('transform',`scale(${face},1)`);
}
function walkTo(x,y,cb){
 /* a path around the obstacles of the walk mesh (js/path.js): [start, ...corners, goal]; goal clamped into free space */
 const P=NAV.path(S.scene,[hx,hy],[x,y]);
 hx=P[0][0];hy=P[0][1];way=P.slice(1);running=false; /* a new walk is a walk; a double-click upgrades it to a run */
 const g=P[P.length-1];tx=g[0];ty=g[1];
 if(!way.length||Math.hypot(tx-hx,ty-hy)<3){way=[];moving=false;arrive=null;gHero.classList.remove('walking');place();cb&&cb();return}
 arrive=cb;moving=true;gHero.classList.add('walking');
}
let last=0,aimF=0;
function loop(t){
 const dt=Math.min(.05,last?(t-last)/1000:0);last=t;
 if(moving&&!bagIsOpen()&&!cuIsOpen()){let sp=200*dt*(running?2:1); /* Aris waits while the satchel or a close-up is open */
  /* follow the waypoints at constant speed (the leftover step carries over a corner); face the current segment */
  while(moving&&sp>0){const w=way[0],dx=w[0]-hx,dy=w[1]-hy,d=Math.hypot(dx,dy);
   if(Math.abs(dx)>1)face=dx<0?-1:1;
   if(d<=sp){hx=w[0];hy=w[1];sp-=d;way.shift();
    if(!way.length){moving=false;running=false;gHero.classList.remove('walking');const c=arrive;arrive=null;save();c&&c()}}
   else{hx+=dx/d*sp;hy+=dy/d*sp;sp=0}}
  place()}
 if(ptr&&!curQ&&++aimF%8===0)aim(); /* the cursor/label follow state changes (dialogue, scene, items) even with a still mouse */
 RND.draw(t);
 requestAnimationFrame(loop);
}
function pt(e){const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(sv.getScreenCTM().inverse())}
let clk={sc:null,id:null},touchT=-1e9;
sv.addEventListener('click',e=>{
 if(busy||e.detail>1||e.pointerType==='touch'||performance.now()-touchT<800)return; /* (a click that names its pointer as touch is always the browser's echo of a tap) touch taps are handled by the touch model below; the 2nd click of a double-click never repeats the action: 'dblclick' upgrades the walk instead */
 const h=e.target.closest('[data-h]');
 clk={sc:S.scene,id:h?h.dataset.h:null};
 if(h){hit(h.dataset.h);return}
 const p=pt(e);walkTo(p.x,p.y,null);
});
/* double-click = run (the walk started by the first click goes on at double speed); on an exit that really changes scene
   (hotspot flag `sc`, see art.js) = go there at once; any other exit (e.g. the cave mouth before the first visit) = a run */
function dblAct(id){
 if(busy||clk.sc!==S.scene)return;
 const h=id&&id===clk.id&&hsList().find(o=>o.id===id);
 if(h&&h.k==='exit'&&h.sc&&!S.sel){
  moving=false;running=false;arrive=null;way=[];gHero.classList.remove('walking');
  if(h.at){const c=h.r[0]+h.r[2]/2;face=c<hx?-1:1;place()}
  h.go();return}
 if(moving)running=true;
}
sv.addEventListener('dblclick',e=>{
 if(performance.now()-touchT<1200)return; /* touch has its own double tap (below) */
 const r=e.target.closest('[data-h]');dblAct(r?r.dataset.h:null);
});

/* ---------- context cursor + name label (mouse/pen only; touch keeps plain taps) ---------- */
const stage=$('#stage'),cl=$('#cl');
/* ΣΤ3 (Reviewer ΣΤ2 note 5): the cursor's label keeps no stale text — empty whenever it is not shown, and hidden as soon as an
   overlay or a close-up opens (the pointer or the keyboard brings it back) */
new MutationObserver(()=>{if(!cl.classList.contains('on')&&cl.textContent)cl.textContent=''}).observe(cl,{attributes:true,attributeFilter:['class']});
{const mo=new MutationObserver(()=>{if(cl.classList.contains('on')&&document.querySelector('.ov.show,#cu.on')){clTxt='';cl.classList.remove('on','kb')}});
 document.querySelectorAll('.ov,#cu').forEach(e=>mo.observe(e,{attributes:true,attributeFilter:['class']}))}
/* original gold-on-ink icon bodies (32x32), shared by the mouse cursors and the touch action ring */
const ICO=(()=>{
 const ink='#0b0f10',gold='#d8bd78';
 const sh=d=>`<path d="${d}" fill="${gold}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>`;
 const arrow=r=>`<g transform="rotate(${r} 16 16)">${sh('M3 12H16V5L29 16L16 27V20H3Z')}<path d="M6 16H17" stroke="${ink}" stroke-width="1.2" opacity=".5"/></g>`;
 return {
  /* walk: a ring on the ground and two bare footprints */
  walk:`<ellipse cx="16" cy="24" rx="11" ry="4.5" fill="none" stroke="${ink}" stroke-width="4"/><ellipse cx="16" cy="24" rx="11" ry="4.5" fill="none" stroke="${gold}" stroke-width="2"/><ellipse cx="12" cy="13" rx="3" ry="5" fill="${gold}" stroke="${ink}" stroke-width="1.5"/><ellipse cx="20" cy="8" rx="3" ry="5" fill="${gold}" stroke="${ink}" stroke-width="1.5"/>`,
  /* look: an almond eye with a lamp-gold iris */
  look:`<path d="M2 16Q16 3 30 16Q16 29 2 16Z" fill="${ink}" fill-opacity=".6" stroke="${ink}" stroke-width="4"/><path d="M2 16Q16 3 30 16Q16 29 2 16Z" fill="none" stroke="${gold}" stroke-width="2"/><circle cx="16" cy="16" r="5.2" fill="${gold}" stroke="${ink}" stroke-width="1.5"/><circle cx="16" cy="16" r="2" fill="${ink}"/>`,
  /* take: an open hand */
  take:sh('M9 21L6 15Q5 13 7 12.5Q8.5 12 10 14L12 17V8Q12 6 13.5 6Q15 6 15 8V15V5Q15 3 16.5 3Q18 3 18 5V15V6Q18 4 19.5 4Q21 4 21 6V15V9Q21 7 22.5 7Q24 7 24 9V20Q24 29 17 29H15Q11 29 9 21Z'),
  /* use: a hand pointing, about to press or turn something */
  use:sh('M10 20L7 16Q6 14 8 13.5Q9.5 13 11 15L13 17V5Q13 3 14.5 3Q16 3 16 5V15Q16 13 17.5 13Q19 13 19 15V16Q19 14 20.5 14Q22 14 22 16V17Q22 15 23.5 15Q25 15 25 17V21Q25 29 18 29H16Q12 29 10 20Z')+`<path d="M16 15V19M19 16V19M22 17V19" stroke="${ink}" stroke-width="1.1" opacity=".6"/>`,
  /* talk: a pair of Greek quotation marks « (how every spoken line in the game begins) */
  talk:sh('M14.5 7L5 16L14.5 25L17.5 22L11 16L17.5 10Z')+sh('M25 7L15.5 16L25 25L28 22L21.5 16L28 10Z'),
  exitL:arrow(180),exitR:arrow(0),exitU:arrow(-90),
  /* search (touch ring only: the full look, as opposed to a glance): a brass magnifier */
  search:`<path d="M19 19L27.5 27.5" stroke="${ink}" stroke-width="7" stroke-linecap="round"/><path d="M19.5 19.5L27 27" stroke="${gold}" stroke-width="3.6" stroke-linecap="round"/><circle cx="13.5" cy="13.5" r="8.5" fill="#5fa8a5" fill-opacity=".25" stroke="${ink}" stroke-width="6"/><circle cx="13.5" cy="13.5" r="8.5" fill="none" stroke="${gold}" stroke-width="3"/><path d="M9.5 11.5Q10.5 9 13 8.6" stroke="#f1e6c8" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
 };
})();
const CUR=(()=>{
 const url=(b,x=16,y=16,fb='pointer')=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${b}</svg>`)}") ${x} ${y}, ${fb}`;
 const o={};for(const k in ICO)if(k!=='search')o[k]=url(ICO[k],k==='walk'?16:16,k==='walk'?24:16,k==='walk'?'crosshair':'pointer');
 return o;
})();
const itemCur={};
function curItem(k){ /* a small version of the held item inside a gold ring (scaled to stay inside it: reviewer note 4) */
 const body=ITEMS[k].ic.replace(/<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
 return itemCur[k]||(itemCur[k]=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.6" fill="#0b0f10" fill-opacity=".78" stroke="#0b0f10" stroke-width="2.6"/><circle cx="20" cy="20" r="18" fill="none" stroke="#d8bd78" stroke-width="1.9"/><g transform="translate(20 20) scale(.9) translate(-20 -20)">${body}</g></svg>`)}") 16 16, pointer`);
}
let ptr=null,curQ=0,curK='',curCss='',clTxt='',clW=0;
function curOff(){ /* forget the pointer: plain cursor, no label */
 ptr=null;if(curK){curK='';delete stage.dataset.cur;sv.style.cursor=''}if(clTxt){clTxt='';cl.classList.remove('on')}
}
function aim(){
 curQ=0;if(!ptr)return;
 let k='none',css='default',lab='';
 const el=document.elementFromPoint(ptr.clientX,ptr.clientY);
 if(S&&!busy&&el&&sv.contains(el)&&!document.querySelector('.ov.show')&&!cuIsOpen()){
  const r=el.closest('[data-h]'),h=r&&hsList().find(o=>o.id===r.dataset.h);
  if(h){if(S.sel){k='item';css=curItem(S.sel);lab=`Χρήση: ${ITEMS[S.sel].n} σε ${h.n}`}
   else{k=r.dataset.k2;css=k==='exit'?CUR['exit'+r.dataset.dir]:CUR[k];lab=h.n}}
  else{const p=pt(ptr);if(NAV.free(S.scene,p.x,p.y)){k=S.sel?'item':'walk';css=S.sel?curItem(S.sel):CUR.walk}}
 }
 if(k!==curK){curK=k;stage.dataset.cur=k}
 if(css!==curCss){curCss=css;sv.style.cursor=css}
 if(!lab){if(clTxt){clTxt='';cl.classList.remove('on')}return}
 if(lab!==clTxt){clTxt=lab;cl.textContent=lab;cl.classList.add('on');clW=cl.offsetWidth} /* measured once per new text */
 const R=stage.getBoundingClientRect();
 let x=ptr.clientX-R.left+20,y=ptr.clientY-R.top+16;
 if(x+clW>R.width-6)x=ptr.clientX-R.left-clW-14; /* flip to the left of the cursor near the right edge */
 x=Math.max(6,Math.min(x,R.width-clW-6));y=Math.max(6,Math.min(y,R.height-30));
 cl.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`;
}
sv.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 ptr={clientX:e.clientX,clientY:e.clientY};if(!curQ)curQ=requestAnimationFrame(aim);
});
sv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')curOff()});
sv.addEventListener('pointerleave',curOff);
addEventListener('resize',curOff);
addEventListener('scroll',()=>{if(ptr&&!curQ)curQ=requestAnimationFrame(aim)},{passive:true});
/* ---------- touch (B3) — pointerType 'touch' only; mouse and pen keep the B2 behaviour above ----------
   tap = the hotspot's primary action (or the held item) / walk on the ground
   long press (LP ms, cancelled by moving > SLOP px or lifting) on a hotspot = action ring «Εξέτασε» + primary (+ «Χρήση: item»);
     a pure look hotspot with no item held has one meaning only, so it is examined at once (no ring)
   long press on the ground = every hotspot's name for ~2 s (a hint, like a lamp swept over the scene)
   double tap = dblAct(): run on the ground / jump through an exit that changes scene (flag `sc`), else run to it
   The browser's own click/dblclick that follow a touch are ignored (touchT); taps are handled on pointerup. */
const chg=$('#chg'),ring=$('#ring'),tags=$('#tags');
const LP=450,SLOP=10,TAPSLOP=24,DTAP=380;
let tp=null,lastTap=null,ringH=null,ringArm=0,tagT=0,dtapUntil=0;
const nowMs=()=>performance.now();
const clampN=(v,a,b)=>b<a?(a+b)/2:Math.max(a,Math.min(b,v));
const blocked=()=>busy||!!document.querySelector('.ov.show')||cuIsOpen();
function hsAt(cx,cy){const el=document.elementFromPoint(cx,cy),r=el&&sv.contains(el)&&el.closest('[data-h]');return r?r.dataset.h:null}
function chgOn(cx,cy){const R=stage.getBoundingClientRect();chg.style.transform=`translate(${(cx-R.left).toFixed(0)}px,${(cy-R.top).toFixed(0)}px)`;chg.classList.remove('on');void chg.offsetWidth;chg.classList.add('on')}
const chgOff=()=>chg.classList.remove('on');
function tpEnd(){if(tp){clearTimeout(tp.tm);tp=null}chgOff()}
sv.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 touchT=nowMs();
 if(tp){const stale=tp.id===e.pointerId||nowMs()-tp.t0>3000;tpEnd();if(!stale)return} /* a second finger: no gesture (a lost pointerup is forgotten) */
 if(blocked())return;
 const t={id:e.pointerId,x:e.clientX,y:e.clientY,t0:touchT,far:0,long:false};
 t.tm=setTimeout(()=>longPress(t),LP);tp=t;
 chgOn(e.clientX,e.clientY);
});
sv.addEventListener('pointermove',e=>{
 if(e.pointerType!=='touch'||!tp||e.pointerId!==tp.id)return;
 tp.far=Math.max(tp.far,Math.hypot(e.clientX-tp.x,e.clientY-tp.y));
 if(tp.far>SLOP&&!tp.long){clearTimeout(tp.tm);chgOff()}
});
sv.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch')return;
 touchT=nowMs();
 if(!tp||e.pointerId!==tp.id)return;
 const t=tp;tpEnd();
 if(t.long){ringArm=nowMs()+250;return} /* the click of the long press itself must not press a ring button */
 if(t.far>TAPSLOP)return; /* a drag (or a page scroll), not a tap */
 tap(t.x,t.y);
});
/* a slide after a long press makes the browser pan and send pointercancel instead of pointerup: arm the ring and end the gesture all the same */
sv.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')return;touchT=nowMs();if(!tp||e.pointerId!==tp.id)return;if(tp.long)ringArm=nowMs()+250;tpEnd()});
function tap(cx,cy){
 if(blocked())return;
 const id=hsAt(cx,cy),t=nowMs();
 if(t<dtapUntil){dtapUntil=t+DTAP;return} /* taps 3, 4… of a rapid burst are ignored, like the mouse's e.detail>1 */
 if(lastTap&&t-lastTap.t<DTAP&&lastTap.sc===S.scene&&Math.hypot(cx-lastTap.x,cy-lastTap.y)<40){lastTap=null;dtapUntil=t+DTAP;dblAct(id);return} /* the 2nd tap never repeats the action */
 lastTap={t,x:cx,y:cy,sc:S.scene};
 clk={sc:S.scene,id};
 if(id){hit(id);return}
 const p=pt({clientX:cx,clientY:cy});walkTo(p.x,p.y,null);
}
function longPress(t){
 if(tp!==t)return;
 t.long=true;chgOff();lastTap=null;
 if(blocked())return;
 const id=hsAt(t.x,t.y),h=id&&hsList().find(o=>o.id===id);
 if(!h)return showTags();
 if((h.k||'look')==='look'&&!S.sel)return examine(h);
 openRing(h,t.x,t.y);
}
/* «Εξέτασε»: walk to the hotspot and say one short line. Free: no tick(), no flags, no inventory, no ethics. */
function examine(h){
 if(blocked()||!h)return;
 flash(h.n);
 const line=h.ex||`${h.n}. Τίποτα περισσότερο απ' όσο δείχνει με την πρώτη ματιά.`;
 const act=()=>say([[A,line]]);
 if(h.at)walkTo(h.at[0],h.at[1],()=>{const c=h.r[0]+h.r[2]/2;face=c<hx?-1:1;place();act()});else act();
}
const VERB={look:'Ψάξε καλά',take:'Πάρε',use:'Άγγιξε',talk:'Μίλα',exit:'Πήγαινε'};
const svg32=b=>`<svg viewBox="0 0 32 32" aria-hidden="true">${b}</svg>`;
/* the ring: a lamp lens around the finger — ticks of a compass rose, a slow beam (one turn per 8 s, like the lighthouse) */
const LENS=(()=>{let t='';for(let i=0;i<48;i++){const a=i*Math.PI/24,r0=i%4?82:77,c=Math.cos(a),s=Math.sin(a);t+=`M${(100+c*r0).toFixed(1)} ${(100+s*r0).toFixed(1)}L${(100+c*86).toFixed(1)} ${(100+s*86).toFixed(1)}`}
 return `<svg class="lens" viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="rgGlow"><stop offset="0" stop-color="#d8bd78" stop-opacity=".34"/><stop offset=".55" stop-color="#d8bd78" stop-opacity=".08"/><stop offset="1" stop-color="#d8bd78" stop-opacity="0"/></radialGradient><radialGradient id="rgInk"><stop offset=".45" stop-color="#0b0f10" stop-opacity=".35"/><stop offset="1" stop-color="#0b0f10" stop-opacity=".86"/></radialGradient><linearGradient id="rgBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe7ad" stop-opacity=".42"/><stop offset="1" stop-color="#ffe7ad" stop-opacity="0"/></linearGradient></defs>
 <circle cx="100" cy="100" r="88" fill="url(#rgInk)"/><circle cx="100" cy="100" r="88" fill="url(#rgGlow)"/>
 <g class="beam"><path d="M100 100L188 86A88 88 0 0 1 188 114Z" fill="url(#rgBeam)"/></g>
 <circle cx="100" cy="100" r="88" fill="none" stroke="#0b0f10" stroke-width="4"/><circle cx="100" cy="100" r="87" fill="none" stroke="#d8bd78" stroke-width="1.4" opacity=".9"/>
 <path d="${t}" stroke="#d8bd78" stroke-width="1.1" opacity=".55"/>
 <circle cx="100" cy="100" r="40" fill="none" stroke="#5fa8a5" stroke-width="1" stroke-dasharray="2 5" opacity=".7"/>
 <path d="M100 86L103 97L114 100L103 103L100 114L97 103L86 100L97 97Z" fill="#d8bd78" stroke="#0b0f10" stroke-width="1"/><circle cx="100" cy="100" r="2" fill="#0b0f10"/></svg>`})();
function openRing(h,cx,cy){
 const k=h.k||'look',c=h.r[0]+h.r[2]/2,dir=c<200?'L':c>600?'R':'U';
 const acts=[{a:'ex',ic:svg32(ICO.look),t:'Εξέτασε'},{a:'go',ic:svg32(k==='exit'?ICO['exit'+dir]:k==='look'?ICO.search:ICO[k]),t:VERB[k]}];
 if(S.sel)acts.push({a:'use',ic:ITEMS[S.sel].ic,t:'Χρήση:',t2:ITEMS[S.sel].n});
 const R=stage.getBoundingClientRect(),sm=R.height<300||R.width<480; /* phone: a smaller lens (r≈69) that fits the ~230px stage; buttons stay 46px */
 ring.classList.toggle('sm',sm);
 const pos=sm?(acts.length===3?[[-53,-5],[0,-50],[53,-5]]:[[-48,-22],[48,-22]]):(acts.length===3?[[-68,-6],[0,-64],[68,-6]]:[[-62,-28],[62,-28]]),hb=sm?23:26;
 const x=sm?clampN(cx-R.left,104,R.width-104):clampN(cx-R.left,110,R.width-110),y=sm?clampN(cy-R.top,76,R.height-74):clampN(cy-R.top,94,R.height-90);
 ring.innerHTML=`<div class="rg" style="transform:translate(${x.toFixed(0)}px,${y.toFixed(0)}px)">${LENS}<b class="rt"></b>${acts.map((o,i)=>`<button class="ra" data-a="${o.a}" style="left:${pos[i][0]-hb}px;top:${pos[i][1]-hb}px;animation-delay:${i*45}ms"><span class="ri">${o.ic}</span><small>${o.t}${o.t2?'<br>'+o.t2:''}</small></button>`).join('')}</div>`;
 ring.querySelector('.rt').textContent=h.n;
 [...ring.querySelectorAll('.ra')].forEach((b,i)=>b.setAttribute('aria-label',acts[i].t+(acts[i].t2?' '+acts[i].t2:'')+' — '+h.n));
 ringH={id:h.id,sc:S.scene};ringArm=Infinity;ring.classList.add('on');
}
function ringOff(){if(ringH){ringH=null;ring.classList.remove('on');ring.innerHTML=''}}
ring.addEventListener('pointerdown',e=>{touchT=nowMs();if(!e.target.closest('.ra'))ringOff()}); /* a tap outside the buttons only closes the ring */
/* the finger that closed the ring stays captured by it: its lift must also hold off the browser's echo click on the scene below
   (under load that click can come > 800 ms after the touch began, and then it walked or acted — the outside tap must only close) */
['pointerup','pointercancel'].forEach(k=>ring.addEventListener(k,e=>{if(e.pointerType==='touch')touchT=nowMs()}));
ring.addEventListener('click',e=>{
 e.stopPropagation();const b=e.target.closest('.ra');
 if(!b||!ringH||nowMs()<ringArm)return;
 const a=b.dataset.a,{id,sc}=ringH;ringOff();
 if(blocked()||sc!==S.scene)return;
 const h=hsList().find(o=>o.id===id);if(!h)return;
 clk={sc:S.scene,id};lastTap=null;
 if(a==='ex')return examine(h);
 if(a==='go'&&S.sel){S.sel=null;drawInv()} /* the primary action, without the held item */
 hit(id); /* 'use' keeps S.sel: hit() applies the held item */
});
/* ground long press: the names of everything you can touch here, for a moment */
function showTags(){
 const R=stage.getBoundingClientRect(),m=sv.getScreenCTM(),L=hsList(),boxes=[];
 tags.innerHTML=L.map(h=>{const c=h.r[0]+h.r[2]/2,k=h.k||'look';return `<span class="tg" data-k="${k}">${svg32(k==='exit'?ICO['exit'+(c<200?'L':c>600?'R':'U')]:ICO[k])}<i></i></span>`}).join('');
 [...tags.children].forEach((el,i)=>{
  const h=L[i],[x,y,w,hh]=h.r;el.querySelector('i').textContent=h.n;
  const bw=el.offsetWidth,bh=el.offsetHeight;
  const cx=m.a*(x+w/2)+m.c*(y+hh/2)+m.e-R.left,cy=m.b*(x+w/2)+m.d*(y+hh/2)+m.f-R.top;
  /* nearest free slot: straight on the hotspot, then a row up/down, then sideways (labels never cover each other) */
  const free=(x,y)=>!boxes.some(b=>x<b.x+b.w+3&&x+bw+3>b.x&&y<b.y+b.h+2&&y+bh+2>b.y);
  let lx=clampN(cx-bw/2,4,R.width-bw-4),ty=clampN(cy-bh/2,4,R.height-bh-4);
  search:for(const sx of [0,-.6,.6,-1.1,1.1])for(const sy of [0,-1,1,-2,2,-3,3]){
   const x=clampN(cx-bw/2+sx*bw,4,R.width-bw-4),y=clampN(cy-bh/2+sy*(bh+3),4,R.height-bh-4);
   if(free(x,y)){lx=x;ty=y;break search}}
  boxes.push({x:lx,y:ty,w:bw,h:bh});el.style.transform=`translate(${lx.toFixed(0)}px,${ty.toFixed(0)}px)`;
 });
 tags.classList.remove('on');void tags.offsetWidth;tags.classList.add('on');
 clearTimeout(tagT);tagT=setTimeout(()=>tags.classList.remove('on'),2200);
}
/* no long-press callout / context menu / text selection on the scene and the ring (a right click with the mouse is untouched) */
[sv,ring].forEach(el=>el.addEventListener('contextmenu',e=>{if(tp||nowMs()-touchT<1500)e.preventDefault()}));
addEventListener('resize',()=>{ringOff();tpEnd()});
document.addEventListener('pointerdown',e=>{if(ringH&&!ring.contains(e.target))ringOff()},true); /* touching the pockets/dialogue also closes the ring */
function hit(id){
 const h=hsList().find(o=>o.id===id);if(!h)return;
 flash(h.n);if(typeof TNS==='undefined'||TNS.costs(h))tick(1);if(lateCheck())return;   /* ΣΤ5: a second look at the same thing is free (TNS.costs, js/tension.js) */
 const act=()=>{
  if(S.sel){const it=S.sel;S.sel=null;drawInv();const fn=h.use&&h.use[it];fn?fn():say([[A,'Δεν βλέπω πώς θα βοηθούσε αυτό εδώ.']])}
  else h.go();
 };
 if(h.at)walkTo(h.at[0],h.at[1],()=>{const c=h.r[0]+h.r[2]/2;face=c<hx?-1:1;place();act()});else act();
}
function goto(sc,x,y){const from=S&&S.scene,dr=k=>k==='inside'||k==='store';if((from==='tower'&&dr(sc))||(dr(from)&&sc==='tower'))sfx('door',{x:hx}); /* Δ3: the lighthouse door, where he stood (Ε1: and the store's) */
 else if((from==='inside'&&sc==='lamp')||(from==='lamp'&&sc==='inside'))sfx('stairs',{x:hx});   /* Ε2: the iron spiral stair */
 else if(from==='vault'||sc==='vault')sfx('ladder',{x:hx});   /* Ε4: the steel ladder under the store's hatch */
 tick(from==='lamp'||sc==='lamp'?1:3);S.scene=sc;SND.scene(sc);   /* Ε2: the stair to the lamp room is a minute; ΣΤ5: a walk between places is three, not four (difficulty balance) */hx=x;hy=y;moving=false;arrive=null;way=[];gHero.classList.remove('walking');face=x>400?-1:1;render();save()}

/* dialogue */
/* Γ5 (Γ5α2 note 5): #dlg[data-who] names who speaks as a key — argos | conscience | nar | person | idle — for the glitch
   and the judgement (js/gl.js reads it instead of the #who text) */
const whoKey=w=>!w?'nar':w==='ΑΡΓΟΣ'?'argos':typeof C==='string'&&w===C?'conscience':'person';
/* ΣΤ1: the text speed — a line comes in letter by letter (OPT.cps() letters a second; «Άμεση» = all at once, as before). The whole line is
   in the DOM from the start (each letter a span, the unread ones transparent), so the box keeps its size and its text; a click, tap,
   Enter or Space first completes the line, and only the next one moves the dialogue on (dlgNext). */
const TW={on:false,sp:null,i:0,t0:0,cps:0,raf:0,t:''};
function twStop(){if(TW.raf)cancelAnimationFrame(TW.raf);TW.raf=0;TW.on=false;TW.sp=null;D.classList.remove('typing')}
function twFinish(){if(!TW.on)return false;const t=TW.t;twStop();txt.textContent=t;return true}
function twFrame(now){if(!TW.on)return;const n=Math.min(TW.sp.length,Math.floor((now-TW.t0)*TW.cps/1000)+1);
 while(TW.i<n)TW.sp[TW.i++].className='tw v';
 if(TW.i>=TW.sp.length){const t=TW.t;twStop();txt.textContent=t;return}TW.raf=requestAnimationFrame(twFrame)}
/* ΣΤ2: while a line is typed, assistive tech gets it once and whole (a visually hidden copy); the letters themselves are aria-hidden */
function twStart(t){twStop();TW.t=t;const cps=OPT.cps(),L=[...t];
 if(!cps||L.length<3){txt.textContent=t;return}
 const f=document.createElement('span'),sp=[];f.setAttribute('aria-hidden','true');for(const ch of L){const s=document.createElement('span');s.className='tw';s.textContent=ch;f.append(s);sp.push(s)}
 const sr=document.createElement('span');sr.className='sr';sr.textContent=t;
 txt.textContent='';txt.append(sr,f);Object.assign(TW,{on:true,sp,i:0,t0:performance.now(),cps});D.classList.add('typing');TW.raf=requestAnimationFrame(twFrame)}
function dlgNext(){if(twFinish())return;if(next)next()}
function show(w,t,e){ringOff();D.className='dlg'+(w?'':' nar')+(w==='ΑΡΓΟΣ'?' ai':'');D.dataset.who=whoKey(w);who.textContent=w||'';twStart(t);opts.innerHTML='';more.hidden=false;if(typeof ptShow==='function')ptShow(w,t,e);if(typeof kbDlg==='function')kbDlg()}   // Γ4β: the speaker's portrait (js/portrait.js; e = optional expression)
function idle(){twStop();if(typeof ptHide==='function')ptHide();D.className='dlg idle';D.dataset.who='idle';who.textContent=SC[S.scene].name;txt.textContent='Στόχος: '+goal();opts.innerHTML='';more.hidden=true;next=null;bagSync(true);if(typeof kbIdle==='function')kbIdle();
 /* once the current handler has finished (a microtask: a say()'s done() may still give an item or start more dialogue):
    bug 11 — save what the end of a dialogue gave (e.g. Nikos's fuse); B5 — a passive close-up (monument, ARGOS screen) ends with its dialogue */
 queueMicrotask(()=>{if(!S||busy||$('#start').classList.contains('show'))return;save();if(cuIsOpen()&&!CU.act())cuClose();if(typeof TNS!=='undefined')TNS.idle()})}   /* ΣΤ5: the rhythm of dread may speak now (js/tension.js) */ /* never while the title card is up: the boot render() must not overwrite the saved game */
const glCue=(w,c)=>{if(typeof GLX!=='undefined')GLX.cue(w,c)};   // Γ5α2: ΑΡΓΟΣ's lines and console cues pulse the WebGL glitch (js/gl.js)
const voCue=(w,t,c)=>{try{if(typeof SND!=='undefined'&&SND.argos)SND.argos.line(w,t,c)}catch(e){}};   // Δ4: the same moment heard — ΑΡΓΟΣ's glitch, signature and voice (js/audio.js)
function say(lines,done){
 busy=true;let i=0;
 const step=()=>{if(i>=lines.length){next=null;busy=false;idle();save();done&&done();return}const[w,t,c,e]=lines[i++];show(w,t,e);cuLine(w,t,c);glCue(w,c);voCue(w,t,c);next=step};   // Γ4β: an optional 4th slot = the portrait's expression
 step();
}
function ask(w,t,list,pre){
 const go=()=>{busy=true;show(w,t);cuLine(w,t);glCue(w);voCue(w,t);more.hidden=true;next=null;
  const shown=list.filter(o=>o.when===undefined||o.when);opts.classList.toggle('many',shown.length>=5);   // ΣΤ4: 5+ short choices → two columns on wide screens (css .opts.many)
  shown.forEach(o=>{const b=document.createElement('button');b.className='opt'+(o.c?' '+o.c:'');b.textContent=o.t;   // Ε3: o.c = 'seen' (a question already asked: faded, still clickable)
   if(o.c==='seen')b.setAttribute('aria-description','ειπώθηκε ήδη');
   b.onclick=ev=>{ev.stopPropagation();busy=false;idle();o.fn();save()};opts.append(b)});
  dlgView();if(typeof kbOpts==='function')kbOpts()};
 pre?say(pre,go):go();
}
D.addEventListener('click',dlgNext);
/* bug 2: when choices appear below the fold (e.g. 1280x800), scroll the page just enough to show the whole dialogue box */
const RM=RMOT;   // ΣΤ2 (js/a11y.js)
function dlgView(){requestAnimationFrame(()=>{const r=D.getBoundingClientRect();if(r.bottom>innerHeight-4||r.top<0)D.scrollIntoView({block:'nearest',behavior:RM.matches?'auto':'smooth'})})}
D.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&(next||TW.on)){e.preventDefault();dlgNext()}});
/* Ε3: the digits 1–9 pick a choice — also while a close-up (ΑΡΓΟΣ's console) holds the keyboard; never inside the keypad, padlock or lens,
   whose own digits come first (js/closeup.js listens in the capture phase), nor under an overlay */
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!/^[1-9]$/.test(e.key))return;
 const k=typeof cuKind==='function'?cuKind():null;if(k==='pad'||k==='lock'||k==='lens'||k==='plot'||k==='dash'||document.querySelector('.ov.show'))return;
 const b=opts.querySelectorAll('.opt')[+e.key-1];if(b){e.preventDefault();b.click()}
});

/* state helpers */
const has=k=>S.inv.includes(k);
const give=k=>{if(!has(k))S.inv.push(k);drawInv()};
const take=k=>{S.inv=S.inv.filter(x=>x!==k);if(S.sel===k)S.sel=null;drawInv()};
const E=(h,c,r,l)=>{S.eth.h+=h;S.eth.c+=c;S.eth.r+=r;if(l)S.log.push(l)};
function note(t){if(!S.notes.includes(t)){S.notes.push(t);flash('Νέα σημείωση · δες τις Σημειώσεις')}}
function flash(t){st.textContent=t;clearTimeout(ft);ft=setTimeout(drawStatus,2600)}
function drawStatus(){st.textContent=S.sel?`Χρήση: ${ITEMS[S.sel].n} — πάτα πάνω σε κάτι στη σκηνή.`:''}
function drawInv(){
 bagSync();
 inv.innerHTML=S.inv.length?S.inv.map(k=>`<button class="it${S.sel===k?' on':''}" data-k="${k}" aria-label="${ITEMS[k].n}" title="${ITEMS[k].n}">${ITEMS[k].ic}</button>`).join(''):'<span class="empty">Άδειες τσέπες.</span>';
 drawStatus();
}
function hold(k){S.sel=S.sel===k?null:k;drawInv();if(S.sel)flash(`${ITEMS[k].n}: ${ITEMS[k].d} Πάτα κάπου στη σκηνή για να το χρησιμοποιήσεις.`)}
inv.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||busy)return;hold(b.dataset.k)});

/* ---------- dread: clock, whispers, sound ---------- */
const DEAD=220;
const hm=t=>`0${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
function clock(){const c=$('#clk');if(!c||!S)return;const left=DEAD-S.t;
 c.textContent=S.f.lit?hm(Math.min(S.t,999)):S.f.late?hm(S.t)+' · πολύ αργά':`${hm(S.t)} · επόμενο σκάφος ${hm(DEAD)}`;
 c.classList.toggle('hot',!S.f.lit&&!S.f.late&&left<=25);c.classList.toggle('crit',!S.f.lit&&!S.f.late&&left<=7)}   /* ΣΤ5: the last seven minutes */
function tick(n){if(!S||S.f.lit)return;const was=S.t;S.t+=n;if(was<DEAD-25&&S.t>=DEAD-25)whisper('Ακούγεται μια μηχανή. Κάπου στα ανοιχτά.');if(typeof TNS!=='undefined')TNS.tick(was,S.t);if(S.t>=DEAD&&!S.f.late)S.f.late=1;clock()}
function lateCheck(){if(S.f.late!==1)return false;S.f.late=2;sfx('beat');SND.moment('late');S.log.push('Άργησες: στις 03:40 ο «Άγιος Νικόλαος» χτύπησε στα βράχια, όσο εσύ έψαχνες ακόμα.');
 say([['','03:40. Από τα ανοιχτά, μια κόρνα. Μακριά. Μετά άλλη μία, πιο κοντά.'],['','Και μετά, ο ήχος από ξύλο που σπάει.'],[A,'Όχι. Όχι, όχι, όχι...'],['','Σιωπή. Μόνο το κύμα.']]);return true}
const pick=a=>a[Math.floor(Math.random()*a.length)];
let whT=0,idleS=0,nextW=14;
function whisper(t){const w=$('#wh');w.textContent=t;w.style.setProperty('--wn',typeof TNS!=='undefined'?TNS.near().toFixed(2):'0');   /* ΣΤ5: the words lean in as 03:40 nears */w.classList.add('show');sfx('whisper',{near:typeof TNS!=='undefined'?TNS.near():0});clearTimeout(whT);whT=setTimeout(()=>w.classList.remove('show'),3800)}
setInterval(()=>{if(!S||busy||moving||document.querySelector('.ov.show')||cuIsOpen()){idleS=0;return}
 if(++idleS>=nextW){idleS=0;nextW=typeof TNS!=='undefined'?TNS.gap():12+Math.floor(Math.random()*12);whisper(pick(whispers()))}},1000);   /* ΣΤ5: rarer in the quiet first minutes, closer and more often as 03:40 nears */
/* ---------- menus ---------- */
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.close).classList.remove('show')));
$('#bNotes').addEventListener('click',()=>{$('#ngoal').textContent='Στόχος: '+goal();{const nh=$('#nhint'),h=typeof TNS!=='undefined'?TNS.hint():'';if(nh){nh.textContent=h||'';nh.hidden=!h}}   /* ΣΤ5: a second, plainer thought once the player seems stuck */$('#nlist').innerHTML=S.notes.length?S.notes.map(()=>'<li></li>').join(''):'<li>Τίποτα ακόμα.</li>';if(S.notes.length)[...$('#nlist').children].forEach((li,i)=>li.textContent=S.notes[i]);$('#nts').classList.add('show')});
$('#bMk').addEventListener('click',()=>OPT.set('marks',$('#stage').classList.contains('nomk')));   // ΣΤ1: stored with the settings
$('#bAgain').addEventListener('click',()=>{$('#end').classList.remove('show');newGame()});
$('#bSnd').addEventListener('click',()=>{audio();SND.mute(sndOn)});   // Δ1: the mixer (js/audio.js) keeps the text «Ήχος: ναι/όχι», aria-pressed and the stored setting
/* ΣΤ1: one way back into a saved night — «Συνέχεια», a slot from «Φόρτωση», the autosave (js/menu.js). Story code that must run after a
   load (e.g. the report coming straight back, js/story.js) registers with onResume(fn); it runs once the game is on screen. */
let started=false;   // a night is under way (new game or a load): the menu opens as a pause menu
const RESUME=[];const onResume=f=>RESUME.push(f);
function resume(s){
 audio();cuClose(1);if(typeof bagIsOpen==='function'&&bagIsOpen())bagClose();if(typeof SND!=='undefined'&&SND.isOpen())SND.close();
 ['end','nts'].forEach(id=>$('#'+id).classList.remove('show'));
 if(typeof storyReset==='function')storyReset();
 S=Object.assign(fresh(),s);SND.scene(S.scene);hx=S.x;hy=S.y;moving=false;running=false;arrive=null;way=[];gHero.classList.remove('walking');
 busy=false;next=null;started=true;render();drawInv();$('#start').classList.remove('show');
 setTimeout(()=>RESUME.forEach(f=>{try{f()}catch(e){console.warn('onResume',e)}}),0);
}
