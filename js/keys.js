/* Το Σκοτάδι του Φάρου — ΣΤ2: playing by keyboard (classic script, loaded after menu.js; shares the global scope)
   The scene: every hotspot is a focusable <rect role=button> (render() in js/engine.js) with ONE tab stop (a roving tabindex).
     Tab / Shift+Tab walk the hotspots from left to right and then leave the scene; ← → ↑ ↓ go round them. The focused one is ringed in
     lamp light (CSS .hot.kb) and named by the cursor's own label (#cl) — «Χρήση: <item> σε <hotspot>» while an item is held.
     Enter / Space = the click (walk there and act; an exit changes scene; a held item is used on it), E or Shift+Enter = «Εξέτασε»
     (the long press), N = the notes, I = the satchel (js/bag.js), Esc = drop the held item, else the pause menu.
   Dialogue: when a line starts from the keyboard the focus goes to the dialogue box (#dlg: Enter/Space hurry the line — Ζ1: it moves on by itself; js/engine.js); choices take
     the focus (↑/↓ move, Enter picks, 1–9 as before); when the talk is over the focus comes back to the hotspot.
   Overlays: the notes (#nts) and the end card (#end) take the focus when shown, keep Tab inside, and give it back when closed
     (the menu, the panels, the mixer, the satchel and the close-ups already do so in their own files).
   KB.on: the last input was the keyboard (a pointer press turns it off) — only then does the focus follow the game by itself. */
/* KB (KB.on, KB.cur) is made in js/a11y.js, the first script, so that its key listener runs before the menu's and the mixer's */

const kbBlocked=()=>!S||!!document.querySelector('.ov.show')||cuIsOpen();
/* the hotspots now, left to right (then top to bottom) by the centre of their area */
function kbList(){const L=hsList();
 return [...gHs.querySelectorAll('.hot')].map(r=>{const h=L.find(o=>o.id===r.dataset.h),q=h?h.r:[0,0,0,0];return {r,id:r.dataset.h,h,cx:q[0]+q[2]/2,cy:q[1]+q[3]/2}})
  .sort((a,b)=>a.cx-b.cx||a.cy-b.cy)}
const kbNear=L=>L.reduce((b,o)=>!b||Math.abs(o.cx-hx)+.3*Math.abs(o.cy-hy)<Math.abs(b.cx-hx)+.3*Math.abs(b.cy-hy)?o:b,null);
function kbFocus(r){if(r&&document.contains(r))r.focus({preventScroll:true})}
function kbRove(r){gHs.querySelectorAll('.hot').forEach(x=>x.setAttribute('tabindex',x===r?'0':'-1'))}
/* after every render(): one tab stop (the hotspot last focused, or the first); a scene change made by the keyboard lands on the
   hotspot nearest to Aris (usually the way he came in) */
function kbScene(){const L=kbList();if(!L.length)return;
 const keep=KB.cur&&L.find(o=>o.id===KB.cur);kbRove((keep||L[0]).r);
 if(!KB.on||kbBlocked()||busy)return;const ae=document.activeElement;
 if(!ae||ae===document.body||!document.contains(ae))kbFocus((keep||kbNear(L)).r)}
/* the label: the cursor's name tag, above the hotspot (below it near the top edge) */
function kbLabel(r){const h=hsList().find(o=>o.id===r.dataset.h);if(!h)return;
 curOff();const lab=S.sel&&ITEMS[S.sel]?`Χρήση: ${ITEMS[S.sel].n} σε ${h.n}`:h.n;
 clTxt=lab;cl.textContent=lab;cl.classList.add('on','kb');clW=cl.offsetWidth;
 const R=stage.getBoundingClientRect(),b=r.getBoundingClientRect();
 let x=b.left-R.left+b.width/2-clW/2,y=b.top-R.top-30;if(y<6)y=b.bottom-R.top+8;
 x=Math.max(6,Math.min(x,R.width-clW-6));y=Math.max(6,Math.min(y,R.height-30));
 cl.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`}
function kbUnlabel(){if(cl.classList.contains('kb')){cl.classList.remove('on','kb');clTxt=''}}
/* Ζ9β2 (§0 Γ, Κριτής Ζ8α note 4): a player who steps into the scene while a talk runs (←/→, Tab) stays there — the next line no
   longer pulls the focus back to the strip (KB.away); the talk goes on by itself, and Enter on another thing walks away from it */
gHs.addEventListener('focusin',e=>{const r=e.target.closest&&e.target.closest('.hot');if(!r)return;KB.cur=r.dataset.h;kbRove(r);if(KB.on&&(busy||DLC))KB.away=true;
 if(KB.on){r.classList.add('kb');kbLabel(r)}});
gHs.addEventListener('focusout',e=>{const r=e.target.closest&&e.target.closest('.hot');if(r)r.classList.remove('kb');kbUnlabel()});
/* the held item changes the label */
new MutationObserver(()=>{const ae=document.activeElement;if(ae&&ae.classList&&ae.classList.contains('kb')&&gHs.contains(ae))kbLabel(ae)}).observe(inv,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

/* dialogue (called by show() / ask() / idle() in js/engine.js) */
const kbGone=ae=>!ae||ae===document.body||ae===document.documentElement||!document.contains(ae)||!ae.getClientRects().length||!!(ae.closest&&ae.closest('.ov:not(.show)'));   // nothing, or a thing no longer shown
const kbFree=ae=>kbGone(ae)||ae===sv||(ae.classList&&ae.classList.contains('hot'))||!!(ae.closest&&ae.closest('#inv'));
/* the focus's way home after an overlay closed and left it on nothing: the choices, the dialogue, or a hotspot */
function kbHome(){if(!KB.on||kbBlocked())return;const b=opts.querySelector('.opt');if(b)return b.focus({preventScroll:true});
 if(busy||next||TW.on)return D.focus({preventScroll:true});const L=kbList();const o=L.find(x=>x.id===KB.cur)||kbNear(L);o&&kbFocus(o.r)}
/* the title / pause card going away (a new night, a load, «Συνέχεια») leaves the focus on a hidden menu line: bring it into the game */
new MutationObserver(()=>{if($('#start').classList.contains('show'))return;setTimeout(()=>{if(kbGone(document.activeElement))kbHome()},0)})
 .observe($('#start'),{attributes:true,attributeFilter:['class']});
function kbDlg(){if(!KB.on||cuIsOpen()||document.querySelector('.ov.show'))return;const ae=document.activeElement;
 if(ae===D||D.contains(ae))return;if(KB.away&&ae&&ae.classList&&ae.classList.contains('hot')&&gHs.contains(ae))return;if(kbFree(ae))D.focus({preventScroll:true})}
function kbOpts(){if(!KB.on||document.querySelector('.ov.show'))return;const ae=document.activeElement;
 if(cuIsOpen()&&cuKind()!=='argos')return;
 if(ae!==D&&!kbFree(ae)&&!(ae&&ae.closest&&ae.closest('#cu')))return;
 if(KB.away&&ae&&ae.classList&&ae.classList.contains('hot')&&gHs.contains(ae))return;   /* Ζ9β2: roaming the scene — the choices wait on the strip (Tab), Enter stays the hotspot's */
 const b=opts.querySelector('.opt');b&&b.focus({preventScroll:true})}
function kbIdle(){setTimeout(()=>{if(!busy&&!DLC)KB.away=false},0);   /* Ζ9β2: the talk is really over (not a say turning into its question) */
 if(!KB.on)return;setTimeout(()=>{
 if(!KB.on||busy||!D.classList.contains('idle')||kbBlocked())return;const ae=document.activeElement;
 if(!kbGone(ae)&&ae!==D&&!D.contains(ae))return;
 const L=kbList();const o=L.find(x=>x.id===KB.cur)||kbNear(L);o&&kbFocus(o.r)},0)}

/* keep Tab inside an overlay */
function kbTrap(e,ov){const F=[...ov.querySelectorAll('button,[href],input')].filter(b=>!b.disabled&&b.getClientRects().length);if(!F.length)return;
 const i=F.indexOf(document.activeElement);
 if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus({preventScroll:true})}else if(!e.shiftKey&&(i<0?false:i===F.length-1)){e.preventDefault();F[0].focus({preventScroll:true})}
 else if(i<0&&!ov.contains(document.activeElement)){e.preventDefault();F[0].focus({preventScroll:true})}}
/* the notes and the end card: focus in on show, back out on close */
['nts','end'].forEach(id=>{const ov=$('#'+id);let ret=null,was=false;
 new MutationObserver(()=>{const on=ov.classList.contains('show');if(on===was)return;was=on;
  if(on){ret=document.activeElement;setTimeout(()=>{if(!ov.classList.contains('show'))return;
    const f=id==='nts'?ov.querySelector('[data-close]'):ov.querySelector('.card');ov.querySelector('.card').scrollTop=0;f&&f.focus({preventScroll:true})},0)}
  else{const r=ret;ret=null;if(document.querySelector('.ov.show'))return;
   if(!kbGone(r))r.focus({preventScroll:true});else kbHome()}
 }).observe(ov,{attributes:true,attributeFilter:['class']})});

document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return;
 const ae=document.activeElement,k=e.key,tag=ae&&ae.tagName;
 if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;
 const nts=$('#nts'),end=$('#end');
 if(nts.classList.contains('show')){
  if(k==='Escape'||(/^[nNνΝ]$/.test(k)&&!e.repeat)){e.preventDefault();nts.classList.remove('show');return}
  if(k==='Tab')kbTrap(e,nts);return}
 if(end.classList.contains('show')){if(k==='Tab')kbTrap(e,end);return}
 if(kbBlocked())return;
 const onHot=!!(ae&&ae.classList&&ae.classList.contains('hot')&&gHs.contains(ae));
 if(k==='Escape'){e.preventDefault();
  if(ringH){ringOff();return}
  if(S.sel){S.sel=null;drawInv();flash('Το άφησες πίσω στην τσέπη.');if(onHot)kbLabel(ae);return}
  if(started)menu();return}
 if(/^[nNνΝ]$/.test(k)&&!e.repeat){e.preventDefault();$('#bNotes').click();return}
 if(onHot){
  const L=kbList(),i=L.findIndex(o=>o.r===ae),o=L[i];if(!o)return;
  if(k==='Tab'){const j=i+(e.shiftKey?-1:1);if(j>=0&&j<L.length){e.preventDefault();kbFocus(L[j].r)}return}   // past the ends: out of the scene
  if(/^Arrow(Left|Right|Up|Down)$/.test(k)){e.preventDefault();const d=k==='ArrowRight'||k==='ArrowDown'?1:-1;kbFocus(L[(i+d+L.length)%L.length].r);return}
  /* Ζ1: Enter on the one who speaks hurries the line (hit() knows); on anything else it walks away from the talk and acts */
  if((k==='Enter'&&e.shiftKey)||/^[eEεΕ]$/.test(k)){e.preventDefault();if(!e.repeat)examine(o.h);return}
  if(k==='Enter'||k===' '){e.preventDefault();if(e.repeat)return;KB.away=false;clk={sc:S.scene,id:o.id};hit(o.id);return}
  return}
 /* the choices: ↑/↓ go round them (Tab works too: they are buttons) */
 if(ae&&ae.classList&&ae.classList.contains('opt')&&opts.contains(ae)&&(k==='ArrowDown'||k==='ArrowUp')){
  const B=[...opts.querySelectorAll('.opt')],i=B.indexOf(ae);e.preventDefault();B[(i+(k==='ArrowDown'?1:-1)+B.length)%B.length].focus({preventScroll:true});return}
 /* Ζ9β2 (§0 Γ): a question waits for its answer, never holds him — ←/→ on the choices step into the scene (the question stays on
    the strip; Enter on another thing walks away from it and it is asked again on his return) */
 if(ae&&ae.classList&&ae.classList.contains('opt')&&opts.contains(ae)&&(k==='ArrowLeft'||k==='ArrowRight')&&!$('#stage').classList.contains('dark')){
  const L=kbList();if(L.length){e.preventDefault();kbFocus(kbNear(L).r)}return}
 if(ae===D&&(k==='ArrowDown'||k==='ArrowUp')){const B=[...opts.querySelectorAll('.opt')];if(B.length){e.preventDefault();B[k==='ArrowDown'?0:B.length-1].focus({preventScroll:true})}return}
 /* nothing in particular has the focus (the page): Enter/Space go on with the dialogue, ←/→ enter the scene */
 /* Ζ8β (Reviewer Ζ8α note 4, §0 Γ): ←/→ step into the scene even while a line runs or a question waits (from the page or from the
    dialogue strip) — the player is never held: the next Enter on a hotspot walks away from the talk (Ζ1). Not in a black cut. */
 const free=kbGone(ae)||ae===sv;
 if((k==='ArrowLeft'||k==='ArrowRight')&&(free||ae===D)&&!$('#stage').classList.contains('dark')){const L=kbList();if(L.length){e.preventDefault();kbFocus(kbNear(L).r)}return}
 if(!free)return;
 if((k==='Enter'||k===' ')&&(next||TW.on)){e.preventDefault();dlgNext();return}
});
/* ΑΡΓΟΣ's console: «Πίσω» is faded while he holds the talk — say why (Κριτής Ε3, note 3) */
new MutationObserver(()=>{const c=$('#cu'),b=$('#cuBack');if(!c||!b)return;const l=c.classList.contains('lock');
 const t=l?'Ο ΑΡΓΟΣ δεν σε αφήνει να φύγεις στη μέση. Πες «Φτάνει.»':'Πίσω (Esc, δεξί κλικ ή κλικ έξω)';if(b.title!==t){b.title=t;b.setAttribute('aria-disabled',String(l))}})
 .observe($('#cu'),{attributes:true,attributeFilter:['class']});
/* a resize moves the scene under the label: put it back on the focused hotspot */
addEventListener('resize',()=>{const ae=document.activeElement;if(ae&&ae.classList&&ae.classList.contains('kb')&&gHs.contains(ae))requestAnimationFrame(()=>kbLabel(ae));else kbUnlabel()});
