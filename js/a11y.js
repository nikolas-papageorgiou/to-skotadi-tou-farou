/* Το Σκοτάδι του Φάρου — ΣΤ2: the one reduced-motion switch (classic script, loaded FIRST; shares the global scope with the other js/ files)
   RMOT stands in for matchMedia('(prefers-reduced-motion: reduce)') everywhere (render.js, atmo.js, gl.js, vista.js, closeup.js,
   engine.js): RMOT.matches is the player's choice in the settings («Κίνηση: πλήρης / μειωμένη», OPT.motion in js/engine.js, stored in
   'faros-opts') or, while the player has not chosen, the system's preference. It keeps html.rm in step (the CSS rules that stop
   animations hang on html.rm, not on the media query, so «πλήρης» on a reduced-motion system really is full) and tells its
   listeners (addEventListener('change')) when it flips — live, without a reload. */
const RMOT=(()=>{
 let mq=null;try{mq=matchMedia('(prefers-reduced-motion: reduce)')}catch(e){}
 const L=[];let pref=null;   // 'full' | 'reduced' | null (= follow the system)
 try{const o=JSON.parse(localStorage.getItem('faros-opts')||'null');if(o&&(o.motion==='full'||o.motion==='reduced'))pref=o.motion}catch(e){}
 const sys=()=>!!(mq&&mq.matches);
 const get=()=>pref?pref==='reduced':sys();
 let last=get();
 function sync(){const v=get();document.documentElement.classList.toggle('rm',v);
  if(v!==last){last=v;L.slice().forEach(f=>{try{f({matches:v})}catch(e){console.warn('RMOT',e)}})}}
 if(mq){const h=()=>sync();if(mq.addEventListener)mq.addEventListener('change',h);else if(mq.addListener)mq.addListener(h)}
 sync();
 return {get matches(){return get()},get pref(){return pref},system:sys,
  set(p){pref=p==='full'||p==='reduced'?p:null;sync();return get()},
  addEventListener(t,f){if(t==='change'&&typeof f==='function')L.push(f)},
  removeEventListener(t,f){const i=L.indexOf(f);if(i>=0)L.splice(i,1)}};
})();
/* ΣΤ2: KB.on — the last input was the keyboard (a pointer press turns it off); KB.cur — the hotspot last focused (js/keys.js).
   Made here, in the first script, so this window listener runs before the menu's and the mixer's (they stop the event). */
const KB={on:false,cur:null,away:false};   // Ζ9β2: away — stepped into the scene during a talk (js/keys.js)
addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&(e.key==='Tab'||/^Arrow/.test(e.key)||e.key==='Enter'||e.key===' '||e.key==='Escape'||/^[eEεΕnNνΝiIιΙ1-9]$/.test(e.key)))KB.on=true},true);
addEventListener('pointerdown',()=>{KB.on=false;KB.away=false},true);
