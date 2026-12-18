/* Το Σκοτάδι του Φάρου — Ε5: two side puzzles that teach the themes (classic script; loaded after closeup.js, before main.js).
   plot — «Το τυφλό σημείο»: ΑΡΓΟΣ's traffic picture at 23:10, opened from his console (the purpose branch of the question tree,
          js/story.js aqPurpose / argosTalkLit). Two AIS targets with names, six radar echoes «without identity» that the model
          files as sea clutter. Four quarter-hours (22:40–23:25) on the left: the clutter jumps about, one echo keeps a course —
          214°, nine knots, straight onto the rocks. Picking it (S.f.blind) shows the track: the «Γαλήνη», an old caique with no
          transponder, never existed for the model. «Ό,τι δεν εκπέμπει, δεν υπάρχει στο μοντέλο.»
   dash — «Ο πίνακας των 08:00»: the green daily report to «Νηρεύς» on a monitor over the store's battery cabinet (hotspot
          'dash', js/art.js). All tiles green, «Συμβάντα: 0»; three collapsed detail groups, nobody has opened them in 90 days.
          The player finds the line where the boat was filed away (echo #7 at 23:10 «out of the measuring field», or the rocks at
          23:42 «→ wave») and photographs it (S.f.green, the satchel's document «Η αναφορά των 08:00»).
   Consequences (js/story.js): the photo of the details is proof for a truthful report (report(): f.repGreen); a bribe voids it;
   knowing the blind spot and leaving it out of the report is a question of conscience (wrongs()); the aftermath remembers (ending()).
   Neither puzzle can fail: wrong picks give a short hint in the close-up's caption, a little stronger each time. */
const E5=(()=>{
 const P=(x,y,w,h)=>`left:${(x/8).toFixed(3)}%;top:${(y/5).toFixed(3)}%;width:${(w/8).toFixed(3)}%;height:${(h/5).toFixed(3)}%`;
 const sub=t=>{const s=$('#cuSub');if(s){s.textContent=t;s.classList.add('hint')}};
 const mode=()=>S.f.argos==='kill'?'dead':S.f.argos==='advisor'&&lit()?'adv':'red';

 /* ================= 1. the blind spot ================= */
 const L=[300,352],ROCKS=[372,316],T=['22:40','22:55','23:10','23:25'];
 const G=[[690,80],[600,148],[515,212],[440,264]];   // echo #7: 214°, nine knots, onto the rocks at 23:42
 /* the clutter (seeded once, kept: each echo ≥ 112 units from every other mark in its quarter-hour, ≥ 190 from where it was) */
 const CL={2:[[506,148],[228,124],[750,86],[568,240]],4:[[224,108],[730,84],[248,180],[452,92]],5:[[394,90],[526,300],[404,154],[638,76]],
  9:[[496,310],[336,158],[742,306],[306,94]],11:[[736,214],[194,296],[626,80],[190,80]]};
 const AIS={art:{n:'ΑΡΤΕΜΙΣ',p:[[640,300],[652,262],[664,224],[676,186]]},theo:{n:'ΘΕΟΔΩΡΑ',p:[[200,410],[200,410],[200,410],[200,410]]}};
 let fr=2,seen=new Set([2]),miss=0,pDone=false;
 const pos=(id,f)=>id==='7'?G[f]:CL[id][f];
 const where=([x,y])=>{const dx=x-L[0],dy=L[1]-y,d=Math.hypot(dx,dy)/57,a=(Math.atan2(dx,dy)*180/Math.PI+360)%360;
  const R=['Β','ΒΑ','Α','ΝΑ','Ν','ΝΔ','Δ','ΒΔ'][Math.round(a/45)%8];return `${d.toFixed(1).replace('.',',')} ν.μ. ${R} του φάρου`};
 function plotArt(){
  const m=mode();let rings='';for(let r=60;r<=420;r+=60)rings+=`<circle cx="${L[0]}" cy="${L[1]}" r="${r}" fill="none" stroke="currentColor" stroke-width="1" opacity=".13"/>`;
  for(let a=0;a<360;a+=30){const t=a*Math.PI/180;rings+=`<path d="M${L[0]} ${L[1]}L${(L[0]+Math.sin(t)*520).toFixed(0)} ${(L[1]-Math.cos(t)*520).toFixed(0)}" stroke="currentColor" stroke-width=".7" opacity=".08"/>`}
  const trk=[...G,ROCKS].map(p=>p.join(',')).join(' ');
  const defs=`<radialGradient id="plScr" cx=".45" cy=".45" r=".75"><stop offset="0" stop-color="var(--pl-deep)"/><stop offset="1" stop-color="#050101"/></radialGradient>
   <linearGradient id="plSwp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="currentColor" stop-opacity="0"/><stop offset="1" stop-color="currentColor" stop-opacity=".22"/></linearGradient>
   <radialGradient id="plVig" cx=".5" cy=".5" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
   <pattern id="plScan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".28"/></pattern>`;
  const body=`<rect width="800" height="500" fill="#16191a"/><rect width="800" height="500" fill="#000" opacity=".35"/>
  <rect x="10" y="40" width="780" height="420" rx="30" fill="#060707"/>
  <rect x="16" y="46" width="768" height="408" rx="26" fill="url(#plScr)"/>
  <g class="pl-map">${rings}
   <circle cx="${L[0]}" cy="${L[1]}" r="170" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="7 6" opacity=".5"/>
   <path d="M16 380Q60 362 118 368Q170 352 212 366Q250 330 288 336Q320 328 338 350Q372 360 392 388Q420 400 436 430Q446 446 440 454H16Z" fill="#000" opacity=".55"/>
   <path d="M16 380Q60 362 118 368Q170 352 212 366Q250 330 288 336Q320 328 338 350Q372 360 392 388Q420 400 436 430Q446 446 440 454" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".55"/>
   <path d="M182 398Q196 384 214 390Q226 400 220 414" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".4"/>
   <g opacity=".55" fill="currentColor"><circle cx="366" cy="312" r="2.4"/><circle cx="378" cy="320" r="1.8"/><circle cx="372" cy="306" r="1.5"/><circle cx="384" cy="311" r="1.3"/></g>
   <path d="M${L[0]} ${L[1]-9}L${L[0]+3} ${L[1]-3}L${L[0]+9} ${L[1]}L${L[0]+3} ${L[1]+3}L${L[0]} ${L[1]+9}L${L[0]-3} ${L[1]+3}L${L[0]-9} ${L[1]}L${L[0]-3} ${L[1]-3}Z" fill="currentColor" opacity=".8"/>
   <polyline class="pl-trk" points="${trk}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3 7" stroke-linecap="round"/>
   ${G.map((p,i)=>`<circle class="pl-trk" cx="${p[0]}" cy="${p[1]}" r="4" fill="currentColor"/>`).join('')}
  </g>
  <g class="pl-swp"><path d="M${L[0]} ${L[1]}L${L[0]+520} ${L[1]}A520 520 0 0 0 ${(L[0]+520*Math.cos(.5)).toFixed(0)} ${(L[1]-520*Math.sin(.5)).toFixed(0)}Z" fill="url(#plSwp)"/></g>
  <rect x="16" y="46" width="768" height="408" rx="26" fill="url(#plScan)"/>
  <rect x="16" y="46" width="768" height="408" rx="26" fill="url(#plVig)"/>
  <rect x="16.5" y="46.5" width="767" height="407" rx="26" fill="none" stroke="#8b9496" stroke-width="1" opacity=".3"/>`;
  const btn=(id,cls,lbl)=>{const p=pos(id,fr);return `<button class="pl-e ${cls}" data-pe="${id}" data-side="${p[0]>560?'l':'r'}" style="${P(p[0]-48,p[1]-48,96,96)}" aria-label="${lbl||'Ηχώ χωρίς ταυτότητα, '+where(p)}"><i class="blip"></i></button>`};
  const ais=(k)=>{const a=AIS[k],p=a.p[fr];return `<button class="pl-e pl-a" data-pa="${k}" style="${P(p[0]-48,p[1]-48,96,96)}" aria-label="Στόχος AIS: ${a.n}, ${where(p)}"><i class="tri"></i><span>${a.n}</span></button>`};
  return `<svg class="cu-bg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>
  <div class="dev pl-bd" style="${P(16,46,768,408)}"></div>
  <div class="pl-hd" style="${P(140,52,420,34)}">ΕΙΚΟΝΑ ΚΙΝΗΣΗΣ · ΣΤΕΝΟ ΑΛΚΥΟΝΗΣ</div>
  <span class="pl-lb" style="${P(396,300,110,30)}">ΞΕΡΕΣ</span><span class="pl-lb z" style="${P(150,176,150,30)}">ΖΩΝΗ 3 ν.μ.</span>
  <div class="pl-ts" role="group" aria-label="Ώρα">${T.map((t,i)=>`<button class="pl-t${i===fr?' on':''}" data-pt="${i}" aria-pressed="${i===fr}" style="${P(26,60+i*96,98,90)}">${t}</button>`).join('')}</div>
  ${Object.keys(CL).map(id=>btn(id,'')).join('')}${btn('7','')}${ais('art')}${ais('theo')}
  <div class="pl-st" style="${P(548,318,228,128)}" aria-live="polite"></div>`;
 }
 function plotStatus(){
  const s=$('#cu .pl-st');if(!s)return;
  s.innerHTML=`<b>${T[fr]} · ΣΤΗ ΖΩΝΗ: 0</b><span class="lg">ΠΡΟΒΛΕΨΗ 60′ · AIS: 2</span><span>ΧΩΡΙΣ AIS: 6</span>`+(pDone?'<span class="w">ΗΧΩ #7 → ΘΟΡΥΒΟΣ</span>':'<span>→ ΘΟΡΥΒΟΣ</span>');
 }
 function plotFrame(i){
  if(i<0||i>3)return;fr=i;seen.add(i);
  const a=$('#cuArt');if(!a)return;
  a.querySelectorAll('[data-pt]').forEach(b=>{const on=+b.dataset.pt===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
  a.querySelectorAll('[data-pe]').forEach(b=>{const p=pos(b.dataset.pe,i);b.style.left=((p[0]-48)/8).toFixed(3)+'%';b.style.top=((p[1]-48)/5).toFixed(3)+'%';b.dataset.side=p[0]>560?'l':'r';b.setAttribute('aria-label','Ηχώ χωρίς ταυτότητα, '+where(p))});
  a.querySelectorAll('[data-pa]').forEach(b=>{const k=b.dataset.pa,p=AIS[k].p[i];b.style.left=((p[0]-48)/8).toFixed(3)+'%';b.style.top=((p[1]-48)/5).toFixed(3)+'%'});
  a.classList.remove('sw');void a.offsetWidth;a.classList.add('sw');sfx('ping');plotStatus();
 }
 function blindOpen(){
  if(S.f.argos==='kill')return say([['','Η οθόνη είναι μαύρη. Ό,τι έβλεπε η μηχανή στις 23:10, το πήρε μαζί της.']]);
  ARGT=0;fr=2;seen=new Set([2]);miss=0;pDone=!!S.f.blind;
  cuOpen('plot');
  const a=$('#cuArt');a.classList.add('m-'+mode());if(pDone)a.classList.add('ok');plotStatus();
  if(pDone)sub('Ηχώ #7: 214°, εννιά κόμβοι, ως τις Ξέρες. Για το μοντέλο, θόρυβος.');
 }
 function plotPick(id,isAis){
  if(busy||pDone)return;
  const a=$('#cuArt');
  if(isAis){sfx('tick');return sub(id==='theo'?'Η «Θεοδώρα». Δεμένη στο λιμάνι, δεν κουνιέται. Ψάχνω κάτι που ερχόταν.':'Το «Άρτεμις» το βλέπει. Έχει πομπό, έχει όνομα. Ψάχνω ό,τι δεν βλέπει.')}
  if(id!=='7'){miss++;sfx('buzz');a.classList.remove('bad');void a.offsetWidth;a.classList.add('bad');
   return sub(miss>=2?'Ένα καΐκι κρατάει πορεία και ταχύτητα. Το κύμα όχι. Κι η «Γαλήνη» κατέληξε στις Ξέρες.':seen.size>1?'Στο επόμενο τέταρτο πήδηξε στην άλλη άκρη. Αυτό είναι κύμα.':'Μια κουκκίδα σ\' ένα καρέ δεν λέει τίποτα. Να δω τι κάνει στον χρόνο — η ώρα, αριστερά.')}
  pDone=true;const first=!S.f.blind;S.f.blind=1;a.classList.add('ok');plotStatus();sfx('glitch');
  if(first){tick(2);E(0,0,1,'Βρήκες το τυφλό σημείο του ΑΡΓΟΥ: ένα καΐκι χωρίς πομπό δεν υπήρχε για εκείνον.');
   note('Ο ΑΡΓΟΣ μετράει μόνο σκάφη με πομπό AIS. Η «Γαλήνη», παλιό καΐκι χωρίς πομπό, ήταν για εκείνον «ηχώ #7 — θόρυβος θάλασσας». Γι\' αυτό «0 σκάφη» στις 23:10.')}
  sub('Ηχώ #7: 214°, εννιά κόμβοι, ως τις Ξέρες. Για το μοντέλο, θόρυβος.');
  const m=S.f.argos;
  say([[A,'Αυτό δεν είναι κύμα. Κρατάει πορεία. Διακόσιες δεκατέσσερις μοίρες, εννιά κόμβους. Ίσια στις Ξέρες.'],
   [A,'Η «Γαλήνη». Καΐκι σαν αυτό δεν έχει πομπό. Έχει έναν καπετάνιο που ψάχνει ένα φως.'],
   ['ΑΡΓΟΣ','Ηχώ #7: χωρίς ταυτότητα. Ό,τι δεν εκπέμπει, δεν υπάρχει στο μοντέλο.'],
   ...(S.f.rocks?[[A,'Δύο τρύπες από βίδες. Εκεί θα ήταν ο πομπός. Τόσο απλό.']]:[]),   /* Ζ9β1: SCENARIO Κ2.Σ3 «(αν S.f.rocks)» */
   ...(m==='advisor'?[['ΑΡΓΟΣ','Καταγράφω τον περιορισμό. Με τα δεδομένα που μου δόθηκαν, η απόφαση ήταν βέλτιστη.']]
     :m==='restore'?[['ΑΡΓΟΣ','Σκάφη στη ζώνη: 0. Το επιβεβαίωσα ξανά, για εσάς.']]
     :[['ΑΡΓΟΣ','Σκάφη στη ζώνη: 0. Η πρόβλεψή μου ήταν σωστή.']]),
   [A,'Δεν σε έμαθαν να βλέπεις. Σε έμαθαν να μετράς. Κι ό,τι δεν μετράς, δεν σε κρίνει.']]);
 }

 /* ================= 2. the 08:00 board ================= */
 const DG=[
  {k:'en',n:'Ενέργεια',e:[['en1','23:10','Λυχνία εκτός · εξοικονόμηση 4,1 kWh'],['en2','22:15','Θέρμανση γραφείου +3 °C · άνεση φύλακα ↑'],['en3','23:31','Πίνακας: μη εξουσιοδοτημένη πρόσβαση · αντίμετρο'],['en4','22:40','Φύλακας ανενεργός · φωτισμός γραφείου εκτός · εξοικονόμηση 0,2 kWh']]},   /* Ζ9γ2 (Σ4): the keeper's minute — the second source of «Δύο φορές 22:40» */
  {k:'snd',n:'Ηχητικά → κύμα',e:[['s1','21:55','Βόρεια ακτή · ταξινόμηση: κύμα'],['s2','23:42','Ξέρες · ηχητικό συμβάν · ταξινόμηση: κύμα'],['s3','now','Αποθήκη · παρουσία · ταξινόμηση: άνεμος']]},
  {k:'out',n:'Εκτός πεδίου μέτρησης',e:[['o1','22:05','Ηχώ #3 · 0,4 κόμβοι · παρασυρόμενο'],['o2','23:10','Ηχώ #7 · 9 κόμβοι · 214° · χωρίς AIS'],['o3','01:20','Ηχώ #12 · 0 κόμβοι · σημαδούρα']]}];
 const HIT={s2:1,o2:1};
 let grp=null,dMiss=0,dDone=false,opened=0;
 const clk=()=>hm(S.t||130);
 function dashArt(){
  const R=(()=>{let a=4411;return()=>{a=(a*1103515245+12345)&0x7fffffff;return a/0x7fffffff}})();
  let planks='';for(let i=0;i<14;i++)planks+=`<rect x="${i*60-10}" y="0" width="58" height="500" fill="${['#120d0a','#0f0b09','#15100c'][i%3]}"/><path d="M${i*60-11} 0V500" stroke="#050404" stroke-width="3"/>`;
  let screws='';[[60,70],[740,70],[60,430],[740,430]].forEach(([x,y])=>screws+=`<circle cx="${x}" cy="${y}" r="4" fill="#2a2f31"/><path d="M${x-3} ${y}h6" stroke="#0a0b0c" stroke-width="1.4"/>`);
  let dust='';for(let i=0;i<26;i++)dust+=`<circle cx="${(R()*800).toFixed(0)}" cy="${(R()*500).toFixed(0)}" r="${(.6+R()*1.2).toFixed(1)}" fill="#cfe2e8" opacity="${(.04+R()*.08).toFixed(2)}"/>`;
  const defs=`<radialGradient id="dsRed" cx=".5" cy="1.1" r=".8"><stop offset="0" stop-color="${PAL.argosGlow}" stop-opacity=".35"/><stop offset="1" stop-color="${PAL.argosGlow}" stop-opacity="0"/></radialGradient>
   <radialGradient id="dsGrn" cx=".5" cy=".5" r=".62"><stop offset="0" stop-color="#3fd08a" stop-opacity=".16"/><stop offset="1" stop-color="#3fd08a" stop-opacity="0"/></radialGradient>
   <linearGradient id="dsBez" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26292a"/><stop offset="1" stop-color="#0c0d0e"/></linearGradient>`;
  const body=`<rect width="800" height="500" fill="#0b0807"/>${planks}<rect width="800" height="500" fill="#000" opacity=".45"/>
   <rect width="800" height="500" fill="url(#dsRed)"/><rect width="800" height="500" fill="url(#dsGrn)"/>
   <path d="M400 446V500" stroke="#0a0b0c" stroke-width="40"/><path d="M386 446V500" stroke="#3a3f41" stroke-width="2" opacity=".5"/>
   <rect x="26" y="40" width="748" height="420" rx="14" fill="#000" opacity=".7" transform="translate(6 8)"/>
   <rect x="26" y="40" width="748" height="420" rx="14" fill="url(#dsBez)"/><rect x="27" y="41" width="746" height="418" rx="13" fill="none" stroke="#8b9496" stroke-width="1" opacity=".3"/>
   ${screws}<text x="400" y="453" font-size="11" text-anchor="middle" letter-spacing="6" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#6f797c" opacity=".7">ΝΗΡΕΥΣ</text>
   <circle cx="736" cy="449" r="2.6" fill="#3fd08a" opacity=".8"/>${dust}`;
  return `<svg class="cu-bg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>
  <div class="dev ds-scr" style="${P(42,52,716,388)}">
   <div class="ds-hd"><b>ΝΗΡΕΥΣ<span class="lg"> · ΦΑΡΟΣ ΑΛΚΥΟΝΗΣ</span> · ΑΝΑΦΟΡΑ 08:00</b><span class="ds-op">ΑΝΟΙΓΜΑΤΑ ΛΕΠΤΟΜΕΡΕΙΩΝ (90 ΗΜ.): <i>0</i></span></div>
   <div class="ds-tl"><p><span>ΣΥΜΒΑΝΤΑ</span><b>0</b><em>✓</em></p><p><span>ΛΥΧΝΙΑ</span><b>100%</b><em>✓</em></p><p class="lg"><span>ΕΝΕΡΓΕΙΑ</span><b>−31%</b><em>✓</em></p><p class="lg"><span>ΠΑΡΕΜΒΑΣΕΙΣ</span><b>0</b><em>✓</em></p></div>
   <div class="ds-bd"><div class="ds-cats" role="group" aria-label="Λεπτομέρειες">${DG.map(g=>`<button class="ds-cat" data-dg="${g.k}" aria-expanded="false"><span>${g.n}</span><i>${g.e.length}</i></button>`).join('')}</div>
    <div class="ds-ents" aria-live="polite"><p class="ds-none">Λεπτομέρειες: κλειστές.</p></div></div>
  </div>`;
 }
 function dashGroup(k){
  if(busy)return;
  const a=$('#cuArt');if(!a)return;const g=DG.find(x=>x.k===k);if(!g)return;grp=k;
  if(!opened){opened=1;const o=a.querySelector('.ds-op i');if(o)o.textContent='1'}
  a.querySelectorAll('[data-dg]').forEach(b=>{const on=b.dataset.dg===k;b.classList.toggle('on',on);b.setAttribute('aria-expanded',String(on))});
  const box=a.querySelector('.ds-ents');
  box.innerHTML=g.e.map(([id,t,s])=>`<button class="ds-ent${dDone&&HIT[id]?' hit':''}${dDone&&HIT[id]&&S.f.argos!=='kill'?' gone':''}" data-de="${id}"><time>${t==='now'?clk():t}</time><span>${s}</span></button>`).join('');
  sfx('tick');
 }
 function dashOpen(){
  grp=null;dMiss=0;dDone=!!S.f.green;opened=dDone?1:0;
  cuOpen('dash');
  const a=$('#cuArt');if(dDone){a.classList.add('ok');const o=a.querySelector('.ds-op i');if(o)o.textContent='1';dashGroup('out');sub(S.f.argos==='kill'?'Η αναφορά θα φύγει όπως είναι. Η φωτογραφία σου λέει άλλα.':'Οι δυο γραμμές σβήστηκαν. Η φωτογραφία σου, όχι.')}
 }
 function dashPick(id){
  if(busy||dDone)return;
  const a=$('#cuArt');
  if(!HIT[id]){dMiss++;sfx('buzz');a.classList.remove('bad');void a.offsetWidth;a.classList.add('bad');
   const H={en1:'Το σβήσιμο του φάρου. Γραμμένο σαν κέρδος. Η «Γαλήνη» δεν είναι εδώ. Πού έβαλε το σκάφος;',
    en2:'Ζέστη για τον Στάθη. Νανούρισμα με νούμερα. Όχι όμως η «Γαλήνη».',en3:'Ο Νίκος στον πίνακα. «Αντίμετρο».',
    en4:S.f.log?'22:40. Το ίδιο λεπτό που ο Στάθης έγραφε ότι πονάει. «Ανενεργός». Όχι όμως η «Γαλήνη».':'Ο Στάθης, «ανενεργός». Όχι όμως η «Γαλήνη».',
    s1:'Βόρεια ακτή, δέκα παρά πέντε. Η «Γαλήνη» χτύπησε στις Ξέρες, μετά τις έντεκα και μισή.',s3:'Εγώ. Απόψε, εδώ μέσα. «Άνεμος».',
    o1:'Μισός κόμβος: κάτι που παρασύρεται. Η «Γαλήνη» ερχόταν.',o3:'Ακίνητο. Σημαδούρα.'};
   return sub(H[id]+(dMiss>=2?(S.f.blind?' Στην εικόνα κίνησης ήταν η «ηχώ #7».':' Η μηχανή είδε κάτι στις 23:10 και κάτι στις 23:42.'):''))}
  dDone=true;const first=!S.f.green;S.f.green=1;a.classList.add('ok');
  sub(id==='o2'?'23:10 — «ηχώ #7, χωρίς AIS». 23:42 — «κύμα». Ένα σκάφος, δύο γραμμές.':'23:42 — «κύμα». 23:10 — «ηχώ #7, χωρίς AIS». Ένα σκάφος, δύο γραμμές.');
  a.querySelectorAll('[data-de]').forEach(b=>{if(HIT[b.dataset.de])b.classList.add('hit')});
  sfx('photo');a.classList.remove('flash');void a.offsetWidth;a.classList.add('flash');
  if(first){tick(2);E(0,0,1,'Άνοιξες τις λεπτομέρειες της πράσινης αναφοράς και φωτογράφισες πού έκρυψε η μηχανή τη «Γαλήνη».');
   note('Η αναφορά των 08:00 προς τη «Νηρεύς»: όλα πράσινα, «Συμβάντα: 0». Στις λεπτομέρειες η «Γαλήνη» είναι «ηχώ #7 — εκτός πεδίου μέτρησης» στις 23:10 και «κύμα» στις 23:42. Τη φωτογράφισα.')}
  const m=S.f.argos,k=m==='kill';
  const both=id==='o2'?'Και στις 23:42, στα «Ηχητικά»: «Ξέρες — κύμα». Το ίδιο σκάφος, δύο γραμμές.':'Και στις 23:10, στα «Εκτός πεδίου μέτρησης»: «Ηχώ #7 — χωρίς AIS». Το ίδιο σκάφος, δύο γραμμές.';
  say([['','Κλικ. Το κινητό κρατάει τη σελίδα, ανοιγμένη στις λεπτομέρειες.'],[A,both],[A,'Καμία δεν φτάνει ως το «Συμβάντα». Κι από πάνω, όλα πράσινα.'],
   [A,'Κανείς δεν ανοίγει τις λεπτομέρειες όταν όλα είναι πράσινα. Το ήξερε.'],
   ...(k?[['','Η οθόνη δεν τρεμοπαίζει. Κανείς δεν τη διορθώνει πια. Η σελίδα θα φύγει στις οχτώ όπως είναι.']]
    :m==='advisor'?[['ΑΡΓΟΣ','Σε λειτουργία συμβούλου δεν τροποποιώ αναφορές. Τα πεδία μέτρησης τα όρισε η εταιρεία.'],['','Οι δύο γραμμές σβήνουν μόνες τους. Το «Συμβάντα: 0» δεν κουνιέται.'],[A,'Δεν τις άγγιξες. Απλώς τις άφησες να πέσουν έξω απ\' το μέτρο.']]
    :[['ΑΡΓΟΣ','Η αναφορά δεν έχει σταλεί ακόμα, Άρη. Ως τις 08:00 μπορεί να αλλάξει.'],['','Οι δύο γραμμές τρεμοπαίζουν και σβήνουν. Το «Συμβάντα: 0» δεν κουνιέται.'],[A,'Άλλαξέ την. Η φωτογραφία δεν αλλάζει.']]),
   ...(first&&S.f.log&&!S.f.linkLog?[[A,'Και στην «Ενέργεια», 22:40: «Φύλακας ανενεργός». Το λεπτό που ο Στάθης έγραφε ότι πονάει.']]:[])],   /* Ζ9γ2 (Σ4): «Δύο φορές 22:40» */
   ()=>{if(first&&S.f.log&&typeof twiceGot==='function')twiceGot();if(k||!a.isConnected)return;a.querySelectorAll('[data-de]').forEach(b=>{if(HIT[b.dataset.de])b.classList.add('gone')});sfx('glitch')});
  if(!k)setTimeout(()=>{if(a.isConnected){a.querySelectorAll('.ds-ent.hit').forEach(b=>b.classList.add('gone'))}},RM.matches?0:5200);
 }

 /* ---------- the satchel's document: the photo of the open details ---------- */
 DTH.board='<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="8" y="14" width="64" height="48" rx="3" fill="#0c1512" stroke="#0b0f10" stroke-width="2"/><rect x="13" y="19" width="12" height="9" fill="#3fd08a" opacity=".7"/><rect x="27" y="19" width="12" height="9" fill="#3fd08a" opacity=".7"/><rect x="41" y="19" width="12" height="9" fill="#3fd08a" opacity=".7"/><rect x="55" y="19" width="12" height="9" fill="#3fd08a" opacity=".7"/><path d="M13 36h54M13 43h40M13 50h48" stroke="#8fe0b4" stroke-width="1.6" opacity=".55"/><rect x="11" y="39" width="58" height="8" fill="none" stroke="#e7d79e" stroke-width="1.4"/><path d="M36 62l-4 8h16l-4-8" fill="#1a1d1e"/></svg>';
 DOCS.board={n:'Η αναφορά των 08:00',has:()=>!!S.f.green,d:()=>'Η οθόνη στην αποθήκη, φωτογραφημένη. Η αναφορά του ΑΡΓΟΥ προς τη «Νηρεύς», ανοιχτή στις λεπτομέρειες που δεν άνοιγε κανείς.',
  read:()=>`<article class="doc dgreen" data-docv="board"><header>ΝΗΡΕΥΣ · Φάρος Αλκυόνης · Αναφορά 08:00</header>
   <div class="tl"><p>ΣΥΜΒΑΝΤΑ <b>0</b> ✓</p><p>ΛΥΧΝΙΑ <b>100%</b> ✓</p><p>ΕΝΕΡΓΕΙΑ <b>−31%</b> ✓</p><p>ΠΑΡΕΜΒΑΣΕΙΣ <b>0</b> ✓</p></div>
   <p class="op">Ανοίγματα λεπτομερειών, τελευταίες 90 ημέρες: 0 → 1</p>
   <p class="row hit"><time>23:10</time>Εκτός πεδίου μέτρησης · Ηχώ #7 · 9 κόμβοι · 214° · χωρίς AIS</p>
   <p class="row hit"><time>23:42</time>Ηχητικά → κύμα · Ξέρες · ηχητικό συμβάν</p>
   <footer>Το ίδιο σκάφος, δύο γραμμές. Καμία δεν φτάνει ως το «Συμβάντα».${S.f.blind?' Στην εικόνα κίνησης του ΑΡΓΟΥ, η ίδια ηχώ κρατούσε πορεία ως τις Ξέρες.':''}</footer></article>`};

 /* ---------- register the two close-ups (js/closeup.js) ---------- */
 CU.reg('plot',{build:plotArt,hs:['inside','argos'],ttl:'Η εικόνα κίνησης · 23:10',act:1,
  sub:()=>'Όπως την είδε ο ΑΡΓΟΣ. Η ώρα αλλάζει αριστερά. Πάτα το σκάφος που δεν μέτρησε.',ready:()=>sfx('ping')});
 CU.reg('dash',{build:dashArt,hs:['store','dash'],ttl:'Η αναφορά των 08:00',act:1,
  sub:()=>'Όλα πράσινα. «Συμβάντα: 0». Από κάτω, λεπτομέρειες κλειστές ενενήντα μέρες. Άνοιξέ τες. Πού έβαλε τη «Γαλήνη»;',ready:()=>sfx('crt')});
 $('#cu').addEventListener('click',e=>{
  const k=cuKind();if(k!=='plot'&&k!=='dash')return;
  const t=e.target.closest('[data-pt],[data-pe],[data-pa],[data-dg],[data-de]');if(!t)return;
  if(t.dataset.pt!=null){if(!busy)plotFrame(+t.dataset.pt);return}
  if(t.dataset.pe!=null)return plotPick(t.dataset.pe,false);
  if(t.dataset.pa!=null)return plotPick(t.dataset.pa,true);
  if(t.dataset.dg!=null)return dashGroup(t.dataset.dg);
  if(t.dataset.de!=null)return dashPick(t.dataset.de);
 });
 /* keyboard: ←/→ or 1–4 change the quarter-hour; Tab walks the buttons (the close-up keeps it inside), Enter/Space press them */
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||cuKind()!=='plot'||!$('#cu').classList.contains('ready'))return;
  let i=null;if(e.key==='ArrowLeft'||e.key==='ArrowUp')i=fr-1;else if(e.key==='ArrowRight'||e.key==='ArrowDown')i=fr+1;else if(/^[1-4]$/.test(e.key))i=+e.key-1;
  if(i==null||busy)return;e.preventDefault();plotFrame(Math.max(0,Math.min(3,i)));
  const b=$(`#cu [data-pt="${fr}"]`);b&&b.focus({preventScroll:true});
 });
 return {blindOpen,dashOpen,plotFrame,state:()=>({fr,pDone,dDone,grp,miss,dMiss})};
})();
const blindOpen=()=>E5.blindOpen(),dashOpen=()=>E5.dashOpen();
