/* Το Σκοτάδι του Φάρου — engine: state, save/load, render/walk loop, input, dialogue, inventory, notes, clock, menus (classic script; shares the global scope with the other js/ files)
   B5: a dialogue line may carry a 3rd slot, a close-up cue ([who,text,cue]); say()/ask() hand every line to cuLine() (js/closeup.js).
   Walking, whispers and touch gestures stand still while a close-up (#cu) is open. Bug 11: idle() saves once the dialogue has really ended.
   Ζ1: dialogue never holds the player — lines run by themselves as subtitles over the speaker, Aris walks freely, walking away ends the
   talk at once and the next touch picks it up (see «Ζ1» below, above say()). `busy` = a talk is on screen; it no longer blocks input. */
const $=s=>document.querySelector(s);
const sv=$('#sv'),gBg=$('#bg'),gHero=$('#hero'),gHb=$('#hb'),gFx=$('#fx'),gHs=$('#hs');
const D=$('#dlg'),who=$('#who'),txt=$('#txt'),opts=$('#opts'),st=$('#st'),inv=$('#inv');
const KEY='faros-z',KEY_AT='faros-z-at';   /* Ζ3: a new key — the cycles changed what the flags mean (S.f.lit, S.cyc); the old 'faros-ch1' saves are shown in the menu as from the previous version and not loaded (js/menu.js) */
let S,hx=400,hy=450,tx=0,ty=0,way=[],moving=false,running=false,arrive=null,face=1,busy=false,next=null,ft=0;
const fresh=()=>({scene:'harbor',inv:[],sel:null,f:{},notes:[],log:[],docs:[],eth:{h:0,c:0,r:0},t:130,x:400,y:450,cyc:{id:'0.Π',t0:130,rt:0,bt:0}});   /* Ζ3: S.cyc — the cycle and its phase (js/cycle.js) */ /* docs: the satchel's document folder (js/bag.js), in the order found */
const save=()=>{try{S.x=hx;S.y=hy;localStorage.setItem(KEY,JSON.stringify(S));localStorage.setItem(KEY_AT,String(Date.now()))}catch(e){}};   /* ΣΤ1: KEY is the «Αυτόματη» slot (js/menu.js); its time beside it */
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
/* Ζ3: the light turning right now (S.f.beam: on at each resolution, off at a twist) — what js/render.js and js/art.js draw; S.f.lit is the
   night's final light (the clock stops, the endings). A save from before S.f.beam with the lamp lit counts as turning. */
const beamOn=()=>!!(S&&S.f&&(S.f.beam||(S.f.lit&&S.f.beam===undefined)));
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
 if(typeof CYC!=='undefined')CYC.frame(t);   // Ζ3: the phase's real time, the breath's end, the prologue's end
 dlTick(t);   // Ζ1: the line's own clock, the subtitle over the speaker, a question set aside coming back
 RND.draw(t);
 requestAnimationFrame(loop);
}
function pt(e){const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(sv.getScreenCTM().inverse())}
let clk={sc:null,id:null},touchT=-1e9,JUMP=false;
sv.addEventListener('click',e=>{
 if(!S||e.detail>1||e.pointerType==='touch'||performance.now()-touchT<800)return; /* (a click that names its pointer as touch is always the browser's echo of a tap) touch taps are handled by the touch model below; the 2nd click of a double-click never repeats the action: 'dblclick' upgrades the walk instead */
 const h=e.target.closest('[data-h]');
 clk={sc:S.scene,id:h?h.dataset.h:null};
 if(h){hit(h.dataset.h);return}
 dlAway();   // Ζ1: a click on the ground walks away from the talk — it vanishes at once
 const p=pt(e);walkTo(p.x,p.y,null);
});
/* double-click = run (the walk started by the first click goes on at double speed); on an exit that really changes scene
   (hotspot flag `sc`, see art.js) = go there at once; any other exit (e.g. the cave mouth before the first visit) = a run */
function dblAct(id){
 if(!S||clk.sc!==S.scene)return;   // Ζ1: no longer held by a talk
 const h=id&&id===clk.id&&hsList().find(o=>o.id===id);
 if(h&&h.k==='exit'&&h.sc&&!S.sel){
  moving=false;running=false;arrive=null;way=[];gHero.classList.remove('walking');
  if(h.at){const c=h.r[0]+h.r[2]/2;face=c<hx?-1:1;place()}
  JUMP=true;try{h.go()}finally{JUMP=false}return}   /* Ζ4: a jump never stops for a beat on the way (Π3 waits for another time) */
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
 const ck=k+':'+body.length;   /* Ζ9γ1: an item drawn in two states (the lantern, dry or burning) gets a cursor for each */
 return itemCur[ck]||(itemCur[ck]=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18.6" fill="#0b0f10" fill-opacity=".78" stroke="#0b0f10" stroke-width="2.6"/><circle cx="20" cy="20" r="18" fill="none" stroke="#d8bd78" stroke-width="1.9"/><g transform="translate(20 20) scale(.9) translate(-20 -20)">${body}</g></svg>`)}") 16 16, pointer`);
}
let ptr=null,curQ=0,curK='',curCss='',clTxt='',clW=0;
function curOff(){ /* forget the pointer: plain cursor, no label */
 ptr=null;if(curK){curK='';delete stage.dataset.cur;sv.style.cursor=''}if(clTxt){clTxt='';cl.classList.remove('on')}
}
function aim(){
 curQ=0;if(!ptr)return;
 let k='none',css='default',lab='';
 const el=document.elementFromPoint(ptr.clientX,ptr.clientY);
 if(S&&el&&sv.contains(el)&&!document.querySelector('.ov.show')&&!cuIsOpen()){   // Ζ1: the cursor works while people talk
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
const blocked=()=>!S||!!document.querySelector('.ov.show')||cuIsOpen();   // Ζ1: a talk no longer blocks the touch model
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
 dlAway();   // Ζ1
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
 if(DLC&&!DLC.key&&DLC.kind==='say')return;   // Ζ1: a cinematic line is on — a glance can wait for it
 dlAway();DEFER=null;
 flash(h.n);
 const line=h.ex||`${h.n}. Τίποτα περισσότερο απ' όσο δείχνει με την πρώτη ματιά.`;
 const act=()=>say([[A,line]],null,{key:S.scene+':'+h.id+':ex',drop:1});   /* Ζ1: a glance just vanishes if he walks on */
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
 const key=S.scene+':'+id;
 /* Ζ1: touching the one who speaks hurries the line; a cinematic (a talk with no thing behind it) goes on — Aris walks there and
    acts when it is over (DEFER); anything else ends the talk on screen at once, and it waits for the next touch (dlAway) */
 if(DLC){if(DLC.key===key&&!S.sel)return dlgNext();
  if(!DLC.key&&DLC.kind==='say'){DEFER={id,sc:S.scene};DLC.fast=1;DLC.left=Math.min(DLC.left,1300);flash(h.n);   /* the cinematic hurries (≤ 1.3 s a line) so the touch is not kept waiting */if(h.at)walkTo(h.at[0],h.at[1],()=>{const c=h.r[0]+h.r[2]/2;face=c<hx?-1:1;place()});return}
  dlAway()}
 DEFER=null;
 flash(h.n);if(typeof TNS==='undefined'||TNS.costs(h))tick(h.k==='exit'&&typeof CYC!=='undefined'&&CYC.is('4.Σ')?.5:1);   /* Ζ7 (Κριτής): in the last search a way out is half a minute (he runs) */if(lateCheck())return;   /* ΣΤ5: a second look at the same thing is free (TNS.costs, js/tension.js) */
 const act=()=>{CTX=key;try{   /* Ζ1: whatever this touch says belongs to this thing (its key) */
  if(S.sel){const it=S.sel;S.sel=null;drawInv();const fn=h.use&&h.use[it];fn?fn():it==='pen'&&typeof penUse==='function'?penUse(null):say([[A,'Δεν βλέπω πώς θα βοηθούσε αυτό εδώ.']],null,{drop:1})}   /* Ζ9ε2 (Κ1.Σ): her pen anywhere else — the one half line */
  else if(!dlResume(key))h.go();   /* Ζ1: a talk left in the middle is picked up where it stopped */
 }finally{CTX=null}};
 if(h.at)walkTo(h.at[0],h.at[1],()=>{const c=h.r[0]+h.r[2]/2;face=c<hx?-1:1;place();act()});else act();
}
function goto(sc,x,y){const from=S&&S.scene,dr=k=>k==='inside'||k==='store';if((from==='tower'&&dr(sc))||(dr(from)&&sc==='tower')||(from==='harbor'&&sc==='cafe')||(from==='cafe'&&sc==='harbor'))sfx('door',{x:hx}); /* Ζ8α: and the café's */ /* Δ3: the lighthouse door, where he stood (Ε1: and the store's) */
 else if((from==='inside'&&sc==='lamp')||(from==='lamp'&&sc==='inside'))sfx('stairs',{x:hx});   /* Ε2: the iron spiral stair */
 else if(from==='vault'||sc==='vault')sfx('ladder',{x:hx});   /* Ε4: the steel ladder under the store's hatch */
 tick(typeof CYC!=='undefined'&&CYC.is('4.Σ')?0:from==='lamp'||sc==='lamp'?1:3);   /* Ζ7: in the last search Aris runs — a way between places (and the stair) costs only its touch's minute (the cliff's bait costs four) */if(CHAIN)CHAIN=null;CTX=null;S.scene=sc;   /* Ζ1: a talk that changes place no longer belongs to the thing that started it */SND.scene(sc);   /* Ε2: the stair to the lamp room is a minute; ΣΤ5: a walk between places is three, not four (difficulty balance) */hx=x;hy=y;moving=false;arrive=null;way=[];gHero.classList.remove('walking');face=x>400?-1:1;render();save();if(typeof CYC!=='undefined'&&CYC.moved)CYC.moved()}   /* Ζ9ε2: the VHF after Κ3.Τ (js/cycle.js moved) */

/* dialogue */
/* Γ5 (Γ5α2 note 5): #dlg[data-who] names who speaks as a key — argos | conscience | nar | person | idle — for the glitch
   and the judgement (js/gl.js reads it instead of the #who text) */
const whoKey=w=>!w?'nar':w==='ΑΡΓΟΣ'?'argos':typeof C==='string'&&w===C?'conscience':'person';
/* ---------- Ζ1: dialogue that never holds the player (PROGRESS.md §0 Γ; docs/SCENARIO.md §0 «Συμβάσεις διαλόγου», §10.2) ----------
   A line runs by itself: its subtitle (#sub) floats over whoever speaks and stays for a time that follows its length and the
   «Ταχύτητα κειμένου» setting (lineMs); a tap on it (or on #dlg, Enter, Space) hurries it — it completes the typing, then moves on.
   No line waits for a click. The one exception is a question (ask()): it stops and waits for the player's choice — no timer, no
   answer given for him. #dlg (the paper strip under the scene) keeps the speaker's portrait and name, the goal, the question and its
   choices; its #txt holds the whole line for assistive tech (visually hidden while a line runs: the subtitle shows it).
   Aris walks freely all the time. A talk started by touching something belongs to it — key '<scene>:<hotspot id>' (also inherited by
   what its done()/choices say next, CHAIN, and taken from the speaker when nothing started it, dlKey). A click on the ground, on another
   hotspot or outside a close-up ends it on screen at once (dlAway): what was left unsaid is kept (PEND; in the save as S.f.dl[key]) and
   the next touch of the same thing picks it up after a «↩» line (dlBack, js/story.js) — its done() (flags, items) runs only then, so
   nothing is lost. A question comes back with its «↺» line (o.re lines before it / o.reT instead of it; o.redo = the story function
   that asks it again after a load); a [ΘΕΜΑΤΑ] list (o.topics) just goes and comes back on the next visit.
   A talk with nothing behind it (the opening, narration after a puzzle, the night's turns) is a «cinematic»: it goes on while Aris walks;
   a touch on a hotspot meanwhile walks him there, hurries it (≤ 1.3 s a line) and acts when it is over (DEFER). A question with nothing behind it (the phone, the
   report, the conscience) is set aside when he walks (RE_Q) and asked again, with its ↺, once he has stood still for a moment.
   Tests only: window.__FAROS_HOLD = 1 makes a line wait for a click as before Ζ1 (tests/playthrough.py; the walkaway suite plays without). */
const subE=$('#sub'),subW=$('#subW'),subT=$('#subT'),dlP=$('#dlP'),dlG=$('#dlG');
const dlHeld=()=>!!window.__FAROS_HOLD;
let DLC=null,CHAIN,CTX=null,RE_Q=null,DEFER=null,DLRE=false,stillT=0,dlT0=0;
const PEND=new Map();
/* who speaks → the hotspot he stands at (the subtitle's anchor, and the owner of a talk nothing else started) */
const DLSPK={'Κυρα-Μαρία':'maria','Νίκος':'nikos','Λευτέρης':'lef','Μάρκος':'markos','ΑΡΓΟΣ':'argos','Στάθης':'phone','Δανάη':'phone','Βλάχου':'phone','Ελένη':'phone'};   /* Ζ9δ2: the doctor too, from the café's telephone (in the harbour, at the quay or the dawn, there is no phone: over Aris) */   /* Ζ9δ1: Danae and the harbour master speak from the café's telephone (elsewhere: over Aris, who holds the phone) */   /* Ζ8α: the «voice» in the café's receiver speaks from the telephone */
function spkHs(w){const id=DLSPK[String(w).replace(/ \((?!από μακριά).*\)$/,'')];   /* Ζ8α: «Κυρα-Μαρία (από την πόρτα)» is still over her, where she stands */return id&&S&&SC[S.scene]?hsList().find(h=>h.id===id)||null:null}
function dlKey(o,ws){if(o&&'key' in o)return o.key;if(CHAIN)return CHAIN;if(CTX)return CTX;
 for(const w of ws){const h=w&&spkHs(w);if(h)return S.scene+':'+h.id}return null}
/* how long a line stays: ~19 letters a second to read, 2.3 s at least, 12 s at most (slower «Αργή», quicker «Γρήγορη»), plus the typing */
function lineMs(t){const n=[...String(t)].length,k={slow:1.3,fast:.75}[OPT.v.speed]||1,c=OPT.cps();
 return Math.round(Math.min(12000,Math.max(2300,1500+55*n))*k+(c?n*1000/c:0))}
function dlMark(key,v){if(!S||!key)return;if(!S.f.dl||typeof S.f.dl!=='object')S.f.dl={};if(v==null)delete S.f.dl[key];else S.f.dl[key]=v}
const dlPaused=()=>document.hidden||!!document.querySelector('.ov.show')||(typeof bagIsOpen==='function'&&bagIsOpen());
/* ΣΤ1: the text speed — a line comes in letter by letter (OPT.cps() letters a second; «Άμεση» = all at once). The whole line is in
   the subtitle from the start (each letter a span, the unread ones transparent), so it keeps its size; a tap completes it. */
const TW={on:false,sp:null,i:0,t0:0,cps:0,raf:0,t:''};
function twStop(){if(TW.raf)cancelAnimationFrame(TW.raf);TW.raf=0;TW.on=false;TW.sp=null;D.classList.remove('typing')}
function twFinish(){if(!TW.on)return false;const t=TW.t;twStop();subT.textContent=t;return true}
function twFrame(now){if(!TW.on)return;const n=Math.min(TW.sp.length,Math.floor((now-TW.t0)*TW.cps/1000)+1);
 while(TW.i<n)TW.sp[TW.i++].className='tw v';
 if(TW.i>=TW.sp.length){const t=TW.t;twStop();subT.textContent=t;return}TW.raf=requestAnimationFrame(twFrame)}
function twStart(t){twStop();TW.t=t;const cps=OPT.cps(),L=[...t];
 if(!cps||L.length<3){subT.textContent=t;return}
 const f=document.createDocumentFragment(),sp=[];for(const ch of L){const s=document.createElement('span');s.className='tw';s.textContent=ch;f.append(s);sp.push(s)}
 subT.textContent='';subT.append(f);Object.assign(TW,{on:true,sp,i:0,t0:performance.now(),cps});D.classList.add('typing');TW.raf=requestAnimationFrame(twFrame)}
/* the subtitle: over the speaker (Aris, the Conscience and voices on the phone over Aris; ΑΡΓΟΣ over his console, else from the
   ceiling: the top of the scene; narration at the top), at the foot of a close-up while one is open; always inside the stage */
const SUB={on:false,w:'',ph:false,bw:0,bh:0,rw:0,dirty:true};
function subShow(w,t,q){
 const long=q&&[...t].length>170;   /* a long question is read in the strip below, beside its choices */
 subE.className='sub'+(w?'':' nar')+(w==='ΑΡΓΟΣ'?' ai':'')+(typeof C==='string'&&w===C?' cs':'')+(q?' q':'')+(farV(w)?' far':'');
 subW.textContent=w||'';
 if(long){subHide();return}
 if(q){twStop();subT.textContent=t}else twStart(t);
 Object.assign(SUB,{on:true,w,ph:!!(DLC&&DLC.o&&DLC.o.phone),dirty:true});subE.classList.add('on');subPlace()}
function subHide(){SUB.on=false;subE.classList.remove('on','tail');twStop()}
/* Ζ4 (Ζ3 leftover ε): a voice from far away («Κυρα-Μαρία (από μακριά)») is not a bubble over Aris: it hangs at the top, in italics */
const farV=w=>!!w&&/\((από μακριά|ασύρματος)\)$/.test(w);   /* Ζ9ε2: and a voice on the VHF (js/story.js eleRadio) */
const heroTop=()=>[hx,hy-132*(typeof RND!=='undefined'&&RND.heroScale?RND.heroScale():1)];
function subPlace(){if(!SUB.on)return;const R=stage.getBoundingClientRect();if(!R.width)return;
 if(SUB.dirty||SUB.rw!==R.width){SUB.dirty=false;SUB.rw=R.width;SUB.bw=subE.offsetWidth;SUB.bh=subE.offsetHeight}
 const bw=SUB.bw,bh=SUB.bh,top0=Math.min(34,R.height*.12),w=SUB.w;let x,y,ax=null;
 const cuK=cuIsOpen()?cuKind():null;subE.classList.toggle('cub',cuK==='argos'||cuK==='phone');
 /* in a close-up (Κριτής Ζ1): never over its caption or the thing itself — under the top bar (the stone's inscription starts lower and
    the fresh «Λ. Μ.» is low on it; the notes, the devices), at the console below the screen, over the bottom bar whose caption fades */
 if(cuK){const bt=document.querySelector('#cu .cu-bar.t');x=(R.width-bw)/2;
  y=cuK==='argos'||cuK==='phone'?R.height-bh-4:(bt?bt.offsetHeight:R.height*.09)+4}   /* Ζ6 (Κριτής Ζ5 note 1): the phone's lines start at its top — the subtitle goes to the foot */
 else{let p=null;
  if(w&&(w===A||(typeof C==='string'&&w===C)||SUB.ph))p=heroTop();
  else if(w&&!farV(w)){const h=spkHs(w),ea=w==='Ελένη'&&typeof eleAnchor==='function'?eleAnchor():null;   /* Ζ10: at the dawn, over her figure on the deck */
   if(ea)p=ea;else if(h)p=[h.r[0]+h.r[2]/2,h.r[1]];else if(w!=='ΑΡΓΟΣ')p=heroTop()}
  if(p){const m=sv.getScreenCTM();if(m){ax=m.a*p[0]+m.c*p[1]+m.e-R.left;const ay=m.b*p[0]+m.d*p[1]+m.f-R.top;x=ax-bw/2;y=ay-bh-12}}
  if(x==null){x=(R.width-bw)/2;y=top0}}
 x=Math.max(6,Math.min(x,R.width-bw-6));const yc=Math.max(top0,Math.min(y,R.height-bh-6));
 const tail=ax!=null&&Math.abs(yc-y)<1;subE.classList.toggle('tail',tail);
 if(tail)subE.style.setProperty('--tx',Math.max(16,Math.min(bw-16,ax-x)).toFixed(0)+'px');
 subE.style.transform=`translate(${x.toFixed(0)}px,${yc.toFixed(0)}px)`}
addEventListener('resize',()=>{SUB.dirty=true});
new MutationObserver(()=>{SUB.dirty=true}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});   /* the text size (html.ts-l / ts-xl) */
function show(w,t,e,q){ringOff();D.className='dlg '+(q?'ask':'line')+(w?'':' nar')+(w==='ΑΡΓΟΣ'?' ai':'');D.dataset.who=whoKey(w);D.dataset.st=q?'ask':'line';
 who.textContent=w||(q?'':SC[S.scene].name);txt.textContent=t;dlG.dataset.g=q?'':'Στόχος: '+goal();   /* the goal is drawn by CSS (::before): not part of the strip's text */   /* narration: the place's name over the goal, as at rest */opts.innerHTML='';dlP.style.transform='scaleX(0)';subShow(w,t,q);
 if(typeof ptShow==='function')ptShow(w,t,e);if(typeof kbDlg==='function')kbDlg()}   // Γ4β: the speaker's portrait (js/portrait.js; e = optional expression)
function idle(){DLC=null;twStop();subHide();   /* Ζ1: at rest no talk is on screen (story and tests may end one by setting busy = false) */
 if(typeof ptHide==='function')ptHide();D.className='dlg idle';D.dataset.who='idle';D.dataset.st='idle';who.textContent=SC[S.scene].name;txt.textContent='Στόχος: '+goal();dlG.dataset.g='';opts.innerHTML='';next=null;bagSync(true);if(typeof kbIdle==='function')kbIdle();
 /* once the current handler has finished (a microtask: a say()'s done() may still give an item or start more dialogue):
    bug 11 — save what the end of a dialogue gave (e.g. Nikos's fuse); B5 — a passive close-up (monument, ARGOS screen) ends with its dialogue */
 queueMicrotask(()=>{if(!S||busy||$('#start').classList.contains('show'))return;save();if(cuIsOpen()&&!CU.act())cuClose();if(typeof TNS!=='undefined')TNS.idle();
  if(DEFER){const d=DEFER;DEFER=null;if(d.sc===S.scene)setTimeout(()=>{if(!DLC&&S.scene===d.sc&&!cuIsOpen())hit(d.id)},0)}})}   /* Ζ1: the touch that waited for a cinematic */ /* ΣΤ5: the rhythm of dread may speak now (js/tension.js) */ /* never while the title card is up: the boot render() must not overwrite the saved game */
const glCue=(w,c)=>{if(typeof GLX!=='undefined')GLX.cue(w,c)};   // Γ5α2: ΑΡΓΟΣ's lines and console cues pulse the WebGL glitch (js/gl.js)
const voCue=(w,t,c,e)=>{try{if(typeof SND!=='undefined'&&SND.argos)SND.argos.line(w,t,c,e)}catch(e){}};   // Ζ9δ1: e = the line's 4th slot ('fake': ΑΡΓΟΣ in a woman's voice)   // Δ4: the same moment heard — ΑΡΓΟΣ's glitch, signature and voice (js/audio.js)
/* say(lines, done, o) — lines [[who, text, cue, expr]…]; o: {key, drop (nothing kept if he walks away: a glance), phone (over Aris)} */
function say(lines,done,o){
 o=o||{};const key=dlKey(o,lines.map(l=>l[0]));
 DLC=null;next=null;   /* story code never stacks two talks: a new one replaces the old */
 DLC={kind:'say',key,lines,extra:o.extra||0,i:0,cur:0,done,o,cu:cuKind(),ms:0,left:0};busy=true;sayStep()}
/* what a cut talk must still do when it ends, in a form the save can keep: a named story function ({fn}), or one that asks a question
   again ({fn, re}); null = nothing; undefined = a closure the save cannot keep (after a load the story function then runs afresh) */
function dlFin(done){if(!done)return null;if(done.fin)return done.fin;const n=done.name;return n&&typeof window[n]==='function'&&window[n]===done?{fn:n}:undefined}
function dlRun(f){const d=()=>{const g=window[f.fn];if(typeof g!=='function')return;if(f.re){DLRE=true;try{g()}finally{DLRE=false}}else g()};d.fin=f;return d}
function sayStep(){const c=DLC;if(!c||c.kind!=='say')return;
 if(c.i>=c.lines.length)return sayEnd(c);
 c.cur=c.i;const[w,t,cue,e]=c.lines[c.i++];c.ms=c.left=c.fast?Math.min(1300,lineMs(t)):lineMs(t);
 show(w,t,e);cuLine(w,t,cue);glCue(w,cue);voCue(w,t,cue,e);if(cue==='ring')sfx('ring',{x:676});if(cue==='race')try{SND.pulse.race(1)}catch(e){}if(typeof loveCue==='function')loveCue(cue,w);next=sayStep}   /* Ζ9ε2: the love story's rhythm cues (js/story.js loveCue) */   /* Ζ9ε1: 'race' — one bar of Aris's pulse hurries (Π1, «Εκατόν δέκα»), the same level */   /* Ζ8α: 'ring' — the café's telephone rings as the line shows */   // Γ4β: an optional 4th slot = the portrait's expression
function sayEnd(c){DLC=null;next=null;busy=false;if(c.key){PEND.delete(c.key);if(S.f.dl&&S.f.dl[c.key])dlMark(c.key,null)}
 idle();save();CHAIN=c.key||null;try{c.done&&c.done()}finally{CHAIN=undefined}}
/* ask(who, question, choices, pre, o) — waits for the player; o: {key, topics ([ΘΕΜΑΤΑ]: just goes if he walks away), re (↺ lines
   said before it when it comes back), reT (↺: the question in other words), redo (the story function that asks it again), phone} */
function ask(w,t,list,pre,o){
 o=o||{};const re=DLRE;DLRE=false;
 if(re){if(o.re)pre=o.re;else pre=null;if(o.reT)t=o.reT}
 const key=dlKey(o,[w].concat((pre||[]).map(l=>l[0])));
 const go=()=>{DLC=null;
  const c=DLC={kind:'ask',key,w,t,list,o,cu:cuKind()};busy=true;next=null;
  show(w,t,undefined,true);cuLine(w,t);glCue(w);voCue(w,t);
  const shown=list.filter(x=>x.when===undefined||x.when);opts.classList.toggle('many',shown.length>=5);   // ΣΤ4: 5+ short choices → two columns on wide screens (css .opts.many)
  shown.forEach(x=>{const b=document.createElement('button');b.className='opt'+(x.c?' '+x.c:'');b.textContent=x.t;   // Ε3: x.c = 'seen' (a question already asked: faded, still clickable)
   if(x.c==='seen')b.setAttribute('aria-description','ειπώθηκε ήδη');
   b.onclick=ev=>{ev.stopPropagation();if(DLC===c)dlPick(c,x)};opts.append(b)});
  dlgView();if(typeof kbOpts==='function')kbOpts();
  if(typeof o.onAsk==='function')try{o.onAsk()}catch(e){console.warn('onAsk',e)}};   /* Ζ9ε3: what the world does as the question itself shows (her pulse with her voice) */
 if(o.redo)go.fin={fn:o.redo,re:1};   /* a cut before the question: after a load the question is asked again (with its ↺) */
 pre&&pre.length?say(pre,go,{key,phone:o.phone,onLeave:o.onLeave}):go();   /* Ζ9ε2: what the world does if he walks off during the lines before it */
}
function dlPick(c,x){DLC=null;next=null;busy=false;RE_Q=null;
 if(c.key){PEND.delete(c.key);dlMark(c.key,null)}if(S.f.dl&&c.o.redo&&S.f.dl._q===c.o.redo)dlMark('_q',null);
 idle();CHAIN=c.key||null;try{x.fn()}finally{CHAIN=undefined}save()}
/* the player walks away (a click elsewhere, a close-up closed by hand): the talk on screen vanishes at once */
function dlAway(){const c=DLC;if(!c)return;
 if(!c.key){if(c.kind!=='ask')return;   /* a cinematic line goes on while he walks */
  DLC=null;next=null;busy=false;RE_Q=Object.assign({},c,{sc:S.scene});stillT=0;if(c.o.redo)dlMark('_q',c.o.redo);idle();return}
 DLC=null;next=null;busy=false;
 if(c.kind==='say'){if(!c.o.drop){let i=c.cur+(c.ms-c.left>c.ms*.6?1:0);   /* a line mostly heard counts as said */
   const i0=i;if(i>0&&i<c.lines.length&&c.lines[i][0]===A&&c.lines[i-1][0]&&c.lines[i-1][0]!==A)i--;   /* Ζ4: never pick up on Aris's answer — from what he answers */
   if(i<c.lines.length||c.done){const rest=c.lines.slice(Math.max(i,c.extra));   /* never the «↩» itself: it is said again on return */
    const said=i0>0||c.extra>0||!!c.o.resumed;PEND.set(c.key,{kind:'say',lines:rest,done:c.done,o:c.o,cu:c.cu,said});
    /* Ζ1 (Κριτής): the unsaid lines themselves go into the save, with what must happen at their end — a load replays them as they
       were, without running the story function again (which may already have moved on: flags set before the talk) */
    const f=dlFin(c.done);dlMark(c.key,f===undefined?null:{lines:rest.map(l=>l.slice(0,4)),fin:f,cu:c.cu||null,said})}}}
 else if(!c.o.topics){PEND.set(c.key,{kind:'ask',w:c.w,t:c.t,list:c.list,o:c.o,cu:c.cu});dlMark(c.key,c.o.redo?{q:c.o.redo}:null)}
 const cu=cuIsOpen()&&c.cu&&cuKind()===c.cu&&!CU.act();idle();if(cu)cuClose();
 /* Ζ9ε1: o.onLeave — what the world does once he has walked off (Π1: her boat unties and leaves); after this click has been handled */
 const lf=c.o&&c.o.onLeave;if(typeof lf==='function')setTimeout(()=>{try{lf()}catch(e){console.warn('onLeave',e)}},0)}
/* the next touch of the same thing: what was left unsaid (after ↩), or the question again (after ↺) */
function dlResume(key){
 const p=PEND.get(key);
 if(!p){const m=S.f.dl&&S.f.dl[key];if(!m)return false;
  if(m.q&&typeof window[m.q]==='function'){dlMark(key,null);DLRE=true;try{window[m.q]()}finally{DLRE=false}return true}
  if(Array.isArray(m.lines)){dlMark(key,null);if(m.cu&&!cuIsOpen())cuOpen(m.cu);const b=m.said!==false&&typeof dlBack==='function'?dlBack(key,m.lines):null;   /* a talk cut before a load */
   say((b?[b]:[]).concat(m.lines),m.fin?dlRun(m.fin):null,{key,resumed:1,extra:b?1:0});return true}
  dlMark(key,null);return false}
 PEND.delete(key);dlMark(key,null);
 if(p.cu&&!cuIsOpen())cuOpen(p.cu);
 if(p.kind==='say'){const b=p.said&&typeof dlBack==='function'?dlBack(key,p.lines):null;   /* Ζ9δ2: dlBack sees what is left (whose line comes next) */
  say((b?[b]:[]).concat(p.lines),p.done,Object.assign({},p.o,{key,resumed:1,extra:b?1:0}));return true}
 dlReask(p,key);return true}
function dlReask(p,key){
 if(p.o&&p.o.away&&typeof window[p.o.away]==='function'&&window[p.o.away]())return;   /* Ζ5: a question whose moment passed while he was away (the log purged, Κ2.Σ1) */
 if(p.redo&&!p.list){if(typeof window[p.redo]==='function'){DLRE=true;try{window[p.redo]()}finally{DLRE=false}}return}
 const o=p.o||{},w=p.w,t=o.reT||p.t;
 let re=o.re;if(!re&&!o.reT)re=w&&w!==A&&!(typeof C==='string'&&w===C)?[[w,w==='ΑΡΓΟΣ'?'Αναμένω την απάντησή σας, Άρη.':'Λοιπόν; Δεν μου απάντησες.']]:null;
 ask(w,t,p.list,re,Object.assign({},o,{key}))}
/* every frame (engine loop): the line's clock (stopped under an overlay, the satchel or a hidden page; an ΑΡΓΟΣ line also waits for
   his voice to finish: #dlg.speak), the subtitle following its speaker, a question set aside coming back once Aris stands still */
function dlTick(now){const dt=dlT0?Math.min(250,now-dlT0):0;dlT0=now;
 if(SUB.on)subPlace();
 const c=DLC;
 if(c&&c.kind==='say'&&!dlHeld()&&!dlPaused()){c.left-=dt;dlP.style.transform=`scaleX(${Math.max(0,Math.min(1,1-c.left/c.ms)).toFixed(3)})`;
  if(c.left<=0&&!(D.classList.contains('speak')&&c.left>-15000))sayStep()}
 if(RE_Q&&!DLC&&!moving&&!dlPaused()&&!cuIsOpen()&&S&&!$('#start').classList.contains('show')){if(!stillT)stillT=now;
  if(now-stillT>(RE_Q.sc!==S.scene?700:2600)){const q=RE_Q;RE_Q=null;stillT=0;dlReask(q,null)}}else stillT=0}
function dlReset(){DLC=null;next=null;PEND.clear();RE_Q=null;DEFER=null;CHAIN=undefined;CTX=null;DLRE=false;subHide()}
/* a close-up closed by the player takes its talk with it (js/closeup.js) */
function dlCuClosed(){if(DLC&&(DLC.key||DLC.kind==='ask'))dlAway()}
/* tap = hurry: complete the typing, then the next line (a question waits for its choice) */
function dlgNext(){if(twFinish()){if(DLC&&DLC.kind==='say')DLC.left=Math.min(DLC.left,DLC.ms*.5);return}if(DLC&&DLC.kind==='say')sayStep()}
D.addEventListener('click',dlgNext);
subE.addEventListener('click',e=>{e.stopPropagation();dlgNext()});
subE.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchT=nowMs()});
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
inv.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;dlAway();hold(b.dataset.k)});   /* Ζ1: a pocket touched in the middle of a talk is a step away from it, like any other click */

/* ---------- dread: clock, whispers, sound ---------- */
const DEAD=220;
const hm=t=>{t=Math.floor(t);return `0${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`};   // Ζ3: the clock runs in quarters in a breath
function clock(){const c=$('#clk');if(!c||!S)return;const left=DEAD-S.t;
 const p0=typeof CYC!=='undefined'&&CYC.is('0.Π0');   /* Ζ11α: before the island the corner shows the scene's hour — no deadline yet */
 c.textContent=p0?hm(S.t):S.f.lit?hm(Math.min(S.t,999)):S.f.late?hm(S.t)+' · πολύ αργά':`${hm(S.t)} · επόμενο σκάφος ${hm(DEAD)}`;
 const dl=typeof CYC==='undefined'||CYC.deadline();   /* Ζ3: .hot / .crit only in the search that has the real deadline */
 c.classList.toggle('hot',dl&&!S.f.lit&&!S.f.late&&left<=25);c.classList.toggle('crit',dl&&!S.f.lit&&!S.f.late&&left<=7)}   /* ΣΤ5: the last seven minutes */
/* Ζ3: an action's minutes × the phase's rate (×1 search, ×¼ breath, 0 a resolution/twist beat; soft limits in cycles 1–3 — js/cycle.js);
   the clock stops only with S.f.lit; 03:40 (S.f.late) and its whispers belong only to the search with the real deadline */
function tick(n){if(!S||S.f.lit)return;const was=S.t,C=typeof CYC!=='undefined'?CYC:null;S.t=C?C.clampT(S.t+n*C.rate()):S.t+n;S.t=Math.round(S.t*100)/100;
 const dl=!C||C.deadline();
 if(dl&&was<DEAD-25&&S.t>=DEAD-25)whisper('Ακούγεται μια μηχανή. Κάπου στα ανοιχτά.');if(typeof TNS!=='undefined')TNS.tick(was,S.t);if(dl&&S.t>=DEAD&&!S.f.late)S.f.late=1;clock()}
function lateCheck(){if(S.f.late!==1)return false;S.f.late=2;try{const p=SND.pulse.state();SND.pulse.cut(p.bpm,p.meter)}catch(e){}try{SND.far('late')}catch(e){}   /* Ζ8β: the horn and the breaking wood, far, at the ambience's level (no stinger) */   /* Ζ7 (SCENARIO Κ4.Λ «αν late»): ΚΟΨΙΜΟ at the same tempo — no stinger, no doubling */S.log.push('Άργησες: στις 03:40 ο «Άγιος Νικόλαος» χτύπησε στα βράχια, όσο εσύ έψαχνες ακόμα.');
 say([['','03:40. Από τα ανοιχτά, μια κόρνα. Μακριά. Μετά άλλη μία, πιο κοντά.'],['','Και μετά, ο ήχος από ξύλο που σπάει.'],[A,'Όχι. Όχι, όχι…']],null,{key:null});return true}
const pick=a=>a[Math.floor(Math.random()*a.length)];
let whT=0,idleS=0,nextW=14;
function whisper(t){const w=$('#wh');w.textContent=t;w.style.setProperty('--wn',typeof TNS!=='undefined'?TNS.near().toFixed(2):'0');   /* ΣΤ5: the words lean in as 03:40 nears */w.classList.add('show');sfx('whisper',{near:typeof TNS!=='undefined'?TNS.near():0});clearTimeout(whT);whT=setTimeout(()=>w.classList.remove('show'),3800)}
setInterval(()=>{if(!S||busy||moving||document.querySelector('.ov.show')||cuIsOpen()||(typeof CYC!=='undefined'&&!CYC.wh())){idleS=0;return}   /* Ζ3: whispers only in a search */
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
 dlReset();busy=false;next=null;started=true;if(typeof CYC!=='undefined')CYC.resume();render();drawInv();$('#start').classList.remove('show');
 if(S.f.dl&&S.f.dl._q&&typeof window[S.f.dl._q]==='function')RE_Q={redo:S.f.dl._q,sc:S.scene};   /* Ζ1: a question with nobody behind it, set aside before the save (the phone…) */
 setTimeout(()=>RESUME.forEach(f=>{try{f()}catch(e){console.warn('onResume',e)}}),0);
}
