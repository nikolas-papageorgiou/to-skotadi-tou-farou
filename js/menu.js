/* Το Σκοτάδι του Φάρου — menu (ΣΤ1): the title / pause menu, the save slots and the settings (classic script; shares the global scope)
   The menu lives on the #start card (#mm): «Συνέχεια» (the newest save), «Νέο παιχνίδι», «Φόρτωση», «Ρυθμίσεις»; opened from «Αρχή» in the
   middle of a night it is a pause menu: «Επιστροφή στο παιχνίδι», «Αποθήκευση», and «Νέο παιχνίδι» asks first. The game is autosaved before
   the menu shows.
   Slots: «Αυτόματη» is the old single save (KEY 'faros-ch1', written by save() in js/engine.js, its time in 'faros-auto-at', a picture in
   'faros-auto-thumb') — so a save from before ΣΤ1 is the autosave as it is, nothing to copy. Three manual slots 'faros-slot-1..3' hold the
   whole S (+ Aris's x/y, as save() does) and a few words about it: the place, the clock, the goal, the real date and a small fogged
   photograph of the scene (a JPEG of #cv; dropped first if the storage is full). Loading any of them goes through resume() (js/engine.js).
   Settings (#opts-ov): the master volume, mute and the mixer (#mix opens above everything), the text size and speed (OPT in js/engine.js),
   the hotspot marks and the WebGL effects. Keyboard: ↑/↓ move, Enter/Space choose, Esc goes back one level (from the pause menu: back to
   the game); no game shortcut reaches the game under the menu. */
/* Ζ3: the cycles changed what the flags mean (S.f.lit, S.cyc), so the saves moved to new keys ('faros-z', 'faros-z-at', 'faros-z-thumb',
   'faros-z-slot-1..3'); the nights saved before ('faros-ch1', 'faros-slot-1..3') still show in «Φόρτωση», faded, «από την προηγούμενη
   έκδοση» — a touch says why they do not load. Nothing is deleted. */
const MENU=(()=>{
 const N=3,SK=i=>'faros-z-slot-'+i,AT=KEY_AT,TH='faros-z-thumb';
 const OLD={auto:'faros-ch1',at:'faros-auto-at',thumb:'faros-auto-thumb',slot:i=>'faros-slot-'+i};
 const st=$('#start'),mm=$('#mm'),ask=$('#mmAsk'),slOv=$('#slots'),opOv=$('#opts-ov'),slList=$('#slList'),slMsg=$('#slMsg');
 const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 const lsDel=k=>{try{localStorage.removeItem(k)}catch(e){}};
 const snd=k=>{try{sfx(k)}catch(e){}};
 let pause=false,mode='load',thumbNow='',lastAuto=0,tickT=0,retEl=null;

 /* ---------- the slots ---------- */
 const sceneName=s=>{try{return s&&SC[s.scene]?SC[s.scene].name:''}catch(e){return ''}};
 const goalOf=s=>{const keep=S;try{S=Object.assign(fresh(),s);return goal()}catch(e){return ''}finally{S=keep}};
 let DTF=null;try{DTF=new Intl.DateTimeFormat('el-GR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})}catch(e){}
 const when=at=>!at?'χωρίς ημερομηνία':DTF?DTF.format(new Date(at)):new Date(at).toLocaleString();
 const clockOf=s=>hm(Math.max(0,Math.min(+s.t||0,599)));
 function read(i){
  if(i==='auto'){const s=load();return s&&s.scene?{s,at:+lsGet(AT)||0,thumb:lsGet(TH)||'',auto:true}:null}
  try{const o=JSON.parse(lsGet(SK(i))||'null');return o&&o.s&&o.s.scene?o:null}catch(e){return null}}
 function all(){const L=[{id:'auto',o:read('auto')}];for(let i=1;i<=N;i++)L.push({id:i,o:read(i)});return L}
 /* the previous version's nights (never loaded) */
 function readOld(){const L=[];try{const a=JSON.parse(lsGet(OLD.auto)||'null');if(a&&a.scene)L.push({id:'old-auto',o:{s:a,at:+lsGet(OLD.at)||0,thumb:lsGet(OLD.thumb)||''}})}catch(e){}
  for(let i=1;i<=N;i++)try{const o=JSON.parse(lsGet(OLD.slot(i))||'null');if(o&&o.s&&o.s.scene)L.push({id:'old-'+i,o})}catch(e){}
  return L}
 const OLDMSG='Αυτή η νύχτα παίχτηκε με άλλους κανόνες. Δεν φορτώνεται — ξεκίνα μια καινούργια.';
 function oldLi(x){const o=x.o,li=document.createElement('li');li.className='slot old';li.dataset.slot=x.id;
  li.innerHTML=`<button class="sl-main"><span class="sl-ph"><b class="sl-clk"></b></span><span class="sl-tx"><b class="sl-n"></b><span class="sl-sc"></span><span class="sl-dt"></span><span class="sl-g"></span></span></button>`;
  if(o.thumb&&/^data:image\/(jpeg|png);base64,/.test(o.thumb)){const im=new Image();im.alt='';im.src=o.thumb;li.querySelector('.sl-ph').prepend(im)}
  li.querySelector('.sl-n').textContent=x.id==='old-auto'?'Αυτόματη · προηγούμενη έκδοση':`Θέση ${x.id.slice(4)} · προηγούμενη έκδοση`;
  li.querySelector('.sl-clk').textContent=hm(Math.max(0,Math.min(+o.s.t||0,599)));li.querySelector('.sl-sc').textContent=sceneName(o.s);
  li.querySelector('.sl-dt').textContent=when(o.at);li.querySelector('.sl-g').textContent='Από την προηγούμενη έκδοση του παιχνιδιού.';
  li.querySelector('.sl-main').setAttribute('aria-label',`${li.querySelector('.sl-n').textContent}: ${sceneName(o.s)} — δεν φορτώνεται`);return li}
 function latest(){let b=null;for(const x of all())if(x.o&&(!b||(x.o.at||0)>(b.o.at||0)))b=x;return b}
 /* a small photograph of the scene as it is now: desaturated, lifted out of the dark, fogged at the edges (moon mist, §5.1) */
 function shot(){try{const c=$('#cv');if(!c||!c.width)return '';const t=document.createElement('canvas');t.width=192;t.height=120;const x=t.getContext('2d');
   x.filter='grayscale(.5) sepia(.18) contrast(1.05) brightness(1.55)';x.drawImage(c,0,0,t.width,t.height);x.filter='none';
   const g=x.createRadialGradient(96,58,26,96,60,120);g.addColorStop(0,'rgba(176,202,204,0)');g.addColorStop(1,'rgba(176,202,204,.34)');x.fillStyle=g;x.fillRect(0,0,192,120);
   const h=x.createLinearGradient(0,0,0,120);h.addColorStop(0,'rgba(207,226,232,.10)');h.addColorStop(.5,'rgba(207,226,232,0)');x.fillStyle=h;x.fillRect(0,0,192,120);
   return t.toDataURL('image/jpeg',.7)}catch(e){return ''}}
 function autoThumb(force){if(!started||!S||st.classList.contains('show'))return;const n=Date.now();if(!force&&n-lastAuto<12000)return;lastAuto=n;
  const d=shot();if(d)try{localStorage.setItem(TH,d)}catch(e){}}
 /* a new place → a new picture for the autosave (once it has been painted) */
 new MutationObserver(()=>setTimeout(()=>autoThumb(true),900)).observe($('#scn'),{childList:true,characterData:true,subtree:true});
 addEventListener('pagehide',()=>autoThumb(true));
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')autoThumb(true)});

 function write(i){
  if(!started||!S)return false;
  if(busy||RE_Q){msg('Τελείωσε πρώτα τον διάλογο — μετά αποθήκευσε.');return false}   /* Ζ1: also while a question waits, set aside */
  save();
  const s=JSON.parse(JSON.stringify(S));s.x=hx;s.y=hy;
  const o={v:1,at:Date.now(),scene:s.scene,name:sceneName(s),t:s.t,goal:goal(),thumb:thumbNow||shot(),s};
  try{localStorage.setItem(SK(i),JSON.stringify(o))}
  catch(e){o.thumb='';try{localStorage.setItem(SK(i),JSON.stringify(o))}catch(e2){msg('Δεν χωράει άλλη αποθήκευση σε αυτή τη συσκευή. Σβήσε μια θέση και ξαναδοκίμασε.');return false}}
  snd('shutter');renderSlots(i);msg(`Αποθηκεύτηκε στη θέση ${i}: ${o.name} · ${clockOf(o)}.`);sync();return true}
 function remove(i){lsDel(SK(i));snd('paper');renderSlots();msg(`Η θέση ${i} σβήστηκε.`);sync();
  const f=slList.querySelector(`[data-slot="${i}"] .sl-main`);if(f)f.focus({preventScroll:true})}
 function loadSlot(id){const o=read(id);if(!o)return;snd('key');closePanel(slOv,true);resume(o.s)}

 function msg(t){slMsg.textContent=t}
 function slotLi(x){
  const o=x.o,auto=x.id==='auto',li=document.createElement('li');
  li.className='slot'+(o?'':' empty')+(auto?' auto':'');li.dataset.slot=x.id;
  li.innerHTML=`<button class="sl-main"><span class="sl-ph"><b class="sl-clk"></b></span><span class="sl-tx"><b class="sl-n"></b><span class="sl-sc"></span><span class="sl-dt"></span><span class="sl-g"></span></span></button>`
   +(!auto&&o?`<button class="sl-del">Σβήσε</button>`:'')
   +`<div class="sl-ask" role="alertdialog" hidden><p></p><div class="row"><button class="btn sl-yes">Ναι</button><button class="btn g sl-no">Όχι</button></div></div>`;
  const name=auto?'Αυτόματη':`Θέση ${x.id}`,b=li.querySelector('.sl-main');
  li.querySelector('.sl-n').textContent=name;
  if(o){
   if(o.thumb&&/^data:image\/(jpeg|png);base64,/.test(o.thumb)){const im=new Image();im.alt='';im.src=o.thumb;li.querySelector('.sl-ph').prepend(im)}
   li.querySelector('.sl-clk').textContent=clockOf(o.s);
   li.querySelector('.sl-sc').textContent=sceneName(o.s)||o.name||'';
   li.querySelector('.sl-dt').textContent=when(o.at);
   li.querySelector('.sl-g').textContent=(o.goal||goalOf(o.s)||'').replace(/^Στόχος:\s*/,'');
  }else{li.querySelector('.sl-sc').textContent='Κενή θέση';li.querySelector('.sl-clk').textContent='—:—'}
  const sv=mode==='save';
  if(sv&&auto){b.disabled=true;li.querySelector('.sl-dt').textContent=(o?when(o.at)+' · ':'')+'γράφεται μόνη της'}
  if(!sv&&!o)b.disabled=true;
  b.setAttribute('aria-label',`${name}: `+(o?`${sceneName(o.s)}, ${clockOf(o.s)}, ${when(o.at)}`:'κενή')+(sv&&!auto?' — αποθήκευση εδώ':!sv&&o?' — φόρτωση':''));
  const d=li.querySelector('.sl-del');if(d)d.setAttribute('aria-label',`Σβήσε τη θέση ${x.id}`);
  return li}
 function renderSlots(flash){
  const sv=mode==='save';
  $('#slT').textContent=sv?'Αποθήκευση':'Φόρτωση';
  $('#slSub').textContent=sv?'Διάλεξε θέση. Η αυτόματη γράφεται μόνη της σε κάθε βήμα σου.':'Από πού θα συνεχίσεις τη νύχτα;';
  slList.textContent='';all().forEach(x=>slList.append(slotLi(x)));
  if(!sv)readOld().forEach(x=>slList.append(oldLi(x)));   /* Ζ3 */
  if(flash){const li=slList.querySelector(`[data-slot="${flash}"]`);if(li){li.classList.add('fresh');const b=li.querySelector('.sl-main');b&&b.focus({preventScroll:true})}}}
 function slotAsk(li,text,yes){
  const a=li.querySelector('.sl-ask');a.querySelector('p').textContent=text;a.hidden=false;li.classList.add('asking');
  a.querySelector('.sl-yes').onclick=e=>{e.stopPropagation();yes()};
  a.querySelector('.sl-no').onclick=e=>{e.stopPropagation();a.hidden=true;li.classList.remove('asking');const b=li.querySelector('.sl-main');b&&b.focus({preventScroll:true})};
  a.querySelector('.sl-no').focus({preventScroll:true})}
 slList.addEventListener('click',e=>{
  const li=e.target.closest('.slot');if(!li||e.target.closest('.sl-ask'))return;
  if(li.classList.contains('old')){snd('tick');msg(OLDMSG);return}   /* Ζ3: the previous version's nights do not load */
  const id=li.dataset.slot==='auto'?'auto':+li.dataset.slot,o=read(id);
  if(e.target.closest('.sl-del')){if(o)slotAsk(li,`Να σβηστεί η θέση ${id}; Δεν γυρίζει πίσω.`,()=>remove(id));return}
  if(!e.target.closest('.sl-main')||e.target.closest('.sl-main').disabled)return;
  if(mode==='load'){if(pause&&started)return slotAsk(li,'Να φορτωθεί; Η τωρινή νύχτα θα χαθεί.',()=>loadSlot(id));return loadSlot(id)}   /* ΣΤ2: in the middle of a night, ask first */
  if(id==='auto')return;
  if(o)slotAsk(li,`Να γραφτεί η νύχτα πάνω από τη θέση ${id};`,()=>write(id));else write(id);
 });

 /* ---------- the menu card ---------- */
 const vis=(id,on)=>{$(id).hidden=!on};
 function sync(){
  const L=latest(),any=!!L;
  st.classList.toggle('pause',pause);st.classList.toggle('saved',any);   // a returning player: on a phone the long pitch gives its room to the menu
  $('#kick').hidden=pause;const pk=$('#pzKick');pk.hidden=!pause;
  if(pause&&S)pk.textContent=`Παύση · ${sceneName(S)} · ${clockOf(S)}`;
  vis('#bResume',pause);vis('#bCont',!pause&&any);vis('#bSave',pause);vis('#bLoad',any||readOld().length>0);
  $('#mwCont').textContent=L?`${sceneName(L.o.s)} · ${clockOf(L.o.s)}`:'';
  const hb=busy||!!RE_Q;const bs=$('#bSave');bs.setAttribute('aria-disabled',String(!!(pause&&hb)));$('#mwSave').textContent=pause&&hb?'μετά τον διάλογο':'';
  ask.hidden=true;mm.hidden=false;
  [...mm.querySelectorAll('.mi')].forEach(b=>b.classList.remove('pri'));const p=mm.querySelector('.mi:not([hidden])');if(p)p.classList.add('pri');
  /* ΣΤ2: on a phone (two columns) an odd last line takes the whole row */
  mm.querySelectorAll('.mi').forEach(b=>b.classList.remove('wide'));const rest=[...mm.querySelectorAll('.mi:not([hidden]):not(.pri)')];if(rest.length%2)rest[rest.length-1].classList.add('wide');
 }
 function items(){return [...(ask.hidden?mm:ask).querySelectorAll('button')].filter(b=>!b.hidden&&b.offsetParent)}
 /* «Αρχή» / menu(): at the title before any night, or as the pause menu (autosaved first, a picture taken while the scene is still there) */
 function open(){
  $('#end').classList.remove('show');$('#nts').classList.remove('show');
  if(typeof bagIsOpen==='function'&&bagIsOpen())bagClose();if(SND.isOpen())SND.close();
  pause=!!(started&&S);if(!st.classList.contains('show'))retEl=document.activeElement;   /* ΣΤ2: Esc / «Επιστροφή» give the focus back where it was */
  if(pause){save();thumbNow=shot();if(thumbNow)try{localStorage.setItem(TH,thumbNow)}catch(e){}lastAuto=Date.now()}
  sync();st.classList.add('show');
  if(pause){const f=items()[0];f&&f.focus({preventScroll:true})}}
 function back(){if(!pause)return;st.classList.remove('show');const r=retEl;retEl=null;
  const b=r&&r!==document.body&&document.contains(r)&&r.getClientRects().length&&!st.contains(r)?r:$('#bMenu');b&&b.focus({preventScroll:true})}

 /* ---------- the panels (slots, settings): above the card; the mixer above them ---------- */
 let opener=null;
 function openPanel(ov){opener=document.activeElement;ov.classList.add('show');ov.setAttribute('aria-hidden','false');
  const f=focusables(ov)[0];f&&f.focus({preventScroll:true})}
 function closePanel(ov,quiet){ov.classList.remove('show');ov.setAttribute('aria-hidden','true');if(ov===opOv)prevStop();
  if(!quiet){const o=opener&&document.contains(opener)&&opener.offsetParent?opener:items()[0];o&&o.focus({preventScroll:true})}opener=null}
 function focusables(ov){return [...ov.querySelectorAll('button,input')].filter(b=>!b.disabled&&b.offsetParent&&!b.closest('[hidden]')&&(b.type!=='radio'||b.checked))}
 function openSlots(m){mode=m;msg('');renderSlots();openPanel(slOv);
  if(m==='load'){const L=latest(),b=L&&slList.querySelector(`[data-slot="${L.id}"] .sl-main`);b&&b.focus({preventScroll:true})}}

 /* settings */
 const opVol=$('#opVol');
 function opSync(){
  for(const r of opOv.querySelectorAll('input[name=opSize]'))r.checked=r.value===OPT.v.size;
  for(const r of opOv.querySelectorAll('input[name=opSpeed]'))r.checked=r.value===OPT.v.speed;
  for(const r of opOv.querySelectorAll('input[name=opMotion]'))r.checked=r.value===(RMOT.matches?'reduced':'full');   /* ΣΤ2 */
  const v=SND.get('master');if(v!=null){opVol.value=v;opVol.style.setProperty('--p',v+'%');$('#opVolO').textContent=v;opVol.setAttribute('aria-valuetext',v+' στα 100')}
  const on=!SND.muted(),m=$('#opMute');m.textContent='Ήχος: '+(on?'ναι':'όχι');m.setAttribute('aria-pressed',String(on));opOv.classList.toggle('muted',!on);
  const mk=$('#opMk');mk.textContent='Σημάδια: '+(OPT.v.marks?'ναι':'όχι');mk.setAttribute('aria-pressed',String(OPT.v.marks));
  const fx=$('#bFx'),of=$('#opFx');of.hidden=!fx||fx.hidden;if(fx&&!fx.hidden){of.textContent=fx.textContent;of.disabled=fx.disabled}}
 function openOpts(){opSync();openPanel(opOv);prevRun()}
 opOv.addEventListener('change',e=>{const r=e.target;if(r.name==='opSize'){OPT.set('size',r.value);snd('tick')}
  if(r.name==='opSpeed'){OPT.set('speed',r.value);snd('tick');prevRun()}
  if(r.name==='opMotion'){OPT.set('motion',r.value);snd('tick');opSync();prevRun()}});   /* ΣΤ2: live (RMOT, js/a11y.js); «μειωμένη» also sets «Άμεση» */
 opVol.addEventListener('input',()=>{SND.set('master',+opVol.value);opSync()});
 opVol.addEventListener('change',()=>snd('key'));
 $('#opMute').addEventListener('click',()=>{audio();SND.mute(!SND.muted());opSync()});
 $('#opMix').addEventListener('click',()=>{audio();SND.open()});
 $('#opMk').addEventListener('click',()=>{OPT.set('marks',!OPT.v.marks);opSync();snd('tick')});
 $('#opFx').addEventListener('click',()=>{const fx=$('#bFx');if(fx)fx.click();opSync()});
 /* the preview: one of Aris's lines, typed at the chosen speed on the dialogue's paper, again and again while the panel is open */
 const PREV='Ο φάρος έσβησε στις 23:10. Κανείς δεν τον έσβησε — τουλάχιστον κανένας άνθρωπος.';
 let prT=0,prR=0;
 function prevStop(){clearTimeout(prT);cancelAnimationFrame(prR);prT=prR=0}
 function prevRun(){prevStop();const p=$('#opPrevT'),cps=OPT.cps();
  if(!cps){p.textContent=PREV;return}
  p.textContent='';const sp=[...PREV].map(ch=>{const s=document.createElement('span');s.className='tw';s.textContent=ch;p.append(s);return s});
  const t0=performance.now();let i=0;
  const fr=now=>{const n=Math.min(sp.length,Math.floor((now-t0)*cps/1000)+1);while(i<n)sp[i++].className='tw v';
   if(i<sp.length)prR=requestAnimationFrame(fr);else prT=setTimeout(()=>{if(opOv.classList.contains('show'))prevRun()},2400)};
  prR=requestAnimationFrame(fr)}

 /* ---------- wiring ---------- */
 $('#bResume').addEventListener('click',()=>{snd('key');back()});
 $('#bCont').addEventListener('click',()=>{audio();snd('key');const L=latest();if(!L)return newGame();resume(L.o.s)});
 $('#bNew').addEventListener('click',()=>{audio();if(pause){mm.hidden=true;ask.hidden=false;$('#mmNo').focus({preventScroll:true});return}newGame()});
 $('#mmYes').addEventListener('click',()=>{audio();ask.hidden=true;mm.hidden=false;newGame()});
 $('#mmNo').addEventListener('click',()=>{ask.hidden=true;mm.hidden=false;$('#bNew').focus({preventScroll:true})});
 $('#bSave').addEventListener('click',()=>{audio();if(busy||RE_Q){snd('tick');$('#mwSave').textContent='τελείωσε πρώτα τον διάλογο';return}snd('paper');openSlots('save')});
 $('#bLoad').addEventListener('click',()=>{audio();snd('paper');openSlots('load')});
 $('#bOpts').addEventListener('click',()=>{audio();snd('key');openOpts()});
 $('#slClose').addEventListener('click',()=>closePanel(slOv));
 $('#opClose').addEventListener('click',()=>closePanel(opOv));
 [slOv,opOv].forEach(ov=>{ov.addEventListener('click',e=>{if(e.target===ov)closePanel(ov)});ov.addEventListener('contextmenu',e=>{if(e.target===ov){e.preventDefault();closePanel(ov)}})});
 $('#bMenu').addEventListener('click',menu);
 /* the mixer reports its changes through #bSnd's text: keep the settings panel in step */
 new MutationObserver(()=>{if(opOv.classList.contains('show'))opSync()}).observe($('#bSnd'),{childList:true,characterData:true,subtree:true});
 new MutationObserver(()=>{if(opOv.classList.contains('show'))opSync()}).observe($('#mix'),{attributes:true,attributeFilter:['class']});
 /* a soft tick when the mouse passes from one menu line to another (never with touch) */
 st.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.mi');if(!b||b===tickT)return;tickT=b;snd('tick')});
 st.addEventListener('pointerleave',()=>{tickT=0});

 const topLayer=()=>opOv.classList.contains('show')?opOv:slOv.classList.contains('show')?slOv:st.classList.contains('show')?st:null;
 addEventListener('keydown',e=>{
  if(SND.isOpen())return;   // the mixer (js/audio.js) has the keyboard
  const top=topLayer();if(!top)return;
  e.stopImmediatePropagation();   // no game shortcut (I, digits, Esc of a close-up…) under the menu
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();
   if(top===st){if(!ask.hidden){$('#mmNo').click();return}back();return}
   const a=top.querySelector('.slot.asking .sl-no');if(a){a.click();return}
   closePanel(top);return}
  const ae=document.activeElement,F=top===st?items():focusables(top);if(!F.length)return;
  if(e.key==='Tab'){const i=F.indexOf(ae);if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&(i===F.length-1||i<0)){e.preventDefault();F[0].focus()}return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   if(ae&&ae.tagName==='INPUT'&&(ae.type==='radio'||ae.type==='range'))return;   // the radios and the slider keep their arrows
   e.preventDefault();const i=F.indexOf(ae),n=e.key==='ArrowDown'?(i<0?0:(i+1)%F.length):(i<0?F.length-1:(i-1+F.length)%F.length);F[n].focus();snd('tick')}
 },true);

 return {open,back,sync,latest,read,all,write,remove,shot,autoThumb,openSlots,openOpts,
  get pause(){return pause},title(){pause=false;sync()},
  old:()=>readOld().map(x=>x.id),oldMsg:OLDMSG,
  state:()=>({pause,mode,slots:all().map(x=>x.o?{id:x.id,at:x.o.at||0,scene:x.o.s.scene,t:x.o.s.t,thumb:!!x.o.thumb}:{id:x.id}),
   open:{start:st.classList.contains('show'),slots:slOv.classList.contains('show'),opts:opOv.classList.contains('show'),mix:SND.isOpen()}})};
})();
/* «Αρχή» (and tests): the menu — at the title, or as the pause menu in the middle of a night */
function menu(){MENU.open()}
